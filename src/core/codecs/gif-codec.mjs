/**
 * Zero-Dependency GIF89a Codec:
 *  1. High-quality RGBA -> GIF89a encoder (up to 256 colors, 100% lossless for <=255-color pixel art,
 *     popularity-bucketed quantization for full-color illustrations, disposal=2 transparency, per-frame delays).
 *  2. Lossless GIF89a Inspector & Frame-Delay Re-Timer (slows down fast external GIFs without re-encoding pixels!).
 */

function lzwEncodeGif(indices, minCodeSize) {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;

  const bytes = [];
  let bitBuf = 0;
  let bitCount = 0;

  function emit(code) {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  }

  let dict = new Map();
  function resetDict() {
    dict = new Map();
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  }

  emit(clearCode);
  if (indices.length > 0) {
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
      } else {
        emit(prefix);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          emit(clearCode);
          resetDict();
        }
        prefix = k;
      }
    }
    emit(prefix);
  }
  emit(endCode);
  if (bitCount > 0) bytes.push(bitBuf & 0xff);

  const subBlocks = [];
  for (let i = 0; i < bytes.length; i += 255) {
    const chunk = bytes.slice(i, i + 255);
    subBlocks.push(chunk.length, ...chunk);
  }
  subBlocks.push(0);
  return Buffer.from(subBlocks);
}

/**
 * Quantize an array of RGBA frames into a shared <=256-color GIF palette.
 * - If total unique opaque colors <= maxColors (default 255), preserves colors 100% losslessly!
 * - Otherwise uses weighted 5-bit RGB histogram clustering + nearest-color LUT.
 */
export function quantizeFramesToGifPalette(rgbaFrames, options = {}) {
  const transparent = options.transparent !== false;
  const alphaThreshold = options.alphaThreshold ?? 96;
  const maxColors = transparent ? 255 : 256;

  // Step 1: Collect exact unique opaque colors
  const exactCounts = new Map();
  for (const frame of rgbaFrames) {
    for (let i = 0; i < frame.length; i += 4) {
      if (transparent && frame[i + 3] < alphaThreshold) continue;
      const key = (frame[i] << 16) | (frame[i + 1] << 8) | frame[i + 2];
      exactCounts.set(key, (exactCounts.get(key) || 0) + 1);
    }
  }

  let paletteRgb = [];
  let exactMap = null;

  if (exactCounts.size <= maxColors) {
    // 100% lossless path (covers nearly all pixel art!)
    exactMap = new Map();
    for (const key of exactCounts.keys()) {
      const idx = transparent ? paletteRgb.length + 1 : paletteRgb.length;
      exactMap.set(key, idx);
      paletteRgb.push([(key >> 16) & 0xff, (key >> 8) & 0xff, key & 0xff]);
    }
  } else {
    // Popularity bucket quantization (5-5-5 RGB buckets -> average color per bucket)
    const buckets = new Map();
    for (const [key, count] of exactCounts.entries()) {
      const r = (key >> 16) & 0xff;
      const g = (key >> 8) & 0xff;
      const b = key & 0xff;
      const bKey = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      let entry = buckets.get(bKey);
      if (!entry) {
        entry = { rSum: 0, gSum: 0, bSum: 0, count: 0 };
        buckets.set(bKey, entry);
      }
      entry.rSum += r * count;
      entry.gSum += g * count;
      entry.bSum += b * count;
      entry.count += count;
    }

    const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count).slice(0, maxColors);
    paletteRgb = sorted.map((e) => [
      Math.round(e.rSum / e.count),
      Math.round(e.gSum / e.count),
      Math.round(e.bSum / e.count)
    ]);
  }

  const totalUsed = (transparent ? 1 : 0) + paletteRgb.length;
  let bits = 2;
  while ((1 << bits) < Math.max(4, totalUsed) && bits < 8) bits++;
  const tableSize = 1 << bits;
  const palette = new Uint8Array(tableSize * 3);

  const offset = transparent ? 1 : 0;
  for (let i = 0; i < paletteRgb.length; i++) {
    const p = (i + offset) * 3;
    palette[p] = paletteRgb[i][0];
    palette[p + 1] = paletteRgb[i][1];
    palette[p + 2] = paletteRgb[i][2];
  }

  const nearestCache = new Map();
  function findNearest(r, g, b) {
    const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    const cached = nearestCache.get(key);
    if (cached !== undefined) return cached;
    let bestIdx = offset;
    let bestDist = Infinity;
    for (let i = 0; i < paletteRgb.length; i++) {
      const dr = r - paletteRgb[i][0];
      const dg = g - paletteRgb[i][1];
      const db = b - paletteRgb[i][2];
      const d = dr * dr * 2 + dg * dg * 4 + db * db;
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i + offset;
      }
    }
    nearestCache.set(key, bestIdx);
    return bestIdx;
  }

  const indexedFrames = rgbaFrames.map((frame) => {
    const pxCount = frame.length / 4;
    const out = new Uint8Array(pxCount);
    for (let p = 0; p < pxCount; p++) {
      const o = p * 4;
      if (transparent && frame[o + 3] < alphaThreshold) {
        out[p] = 0;
        continue;
      }
      if (exactMap) {
        const key = (frame[o] << 16) | (frame[o + 1] << 8) | frame[o + 2];
        out[p] = exactMap.get(key) ?? offset;
      } else {
        out[p] = findNearest(frame[o], frame[o + 1], frame[o + 2]);
      }
    }
    return out;
  });

  return {
    palette,
    colorBits: bits,
    transparentIndex: transparent ? 0 : null,
    indexedFrames
  };
}

export function encodeRgbaFramesToGif({
  width,
  height,
  rgbaFrames,
  delaysCs,
  defaultDelayCs = 22,
  transparent = true,
  alphaThreshold = 96
}) {
  if (!rgbaFrames || rgbaFrames.length === 0) {
    throw new Error('encodeRgbaFramesToGif requires at least 1 frame');
  }
  const { palette, colorBits, transparentIndex, indexedFrames } = quantizeFramesToGifPalette(rgbaFrames, {
    transparent,
    alphaThreshold
  });

  const gctFlag = 0x80 | ((colorBits - 1) << 4) | (colorBits - 1);
  const parts = [];

  // Header + Logical Screen Descriptor
  const header = Buffer.alloc(13);
  header.write('GIF89a', 0, 6, 'ascii');
  header.writeUInt16LE(width, 6);
  header.writeUInt16LE(height, 8);
  header[10] = gctFlag;
  header[11] = transparentIndex !== null ? transparentIndex : 0;
  header[12] = 0;
  parts.push(header);
  parts.push(Buffer.from(palette));

  // NETSCAPE2.0 infinite loop
  parts.push(
    Buffer.from([
      0x21, 0xff, 0x0b,
      0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00
    ])
  );

  const minCodeSize = Math.max(2, colorBits);
  const hasTransparency = transparentIndex !== null;
  const gcePacked = hasTransparency ? 0x09 : 0x04; // disposal=2 for transparent sprites

  for (let f = 0; f < indexedFrames.length; f++) {
    const rawDelay = Array.isArray(delaysCs) && delaysCs[f] != null ? delaysCs[f] : defaultDelayCs;
    const delayCs = Math.max(4, Math.min(600, Math.round(rawDelay)));

    const gce = Buffer.alloc(8);
    gce[0] = 0x21;
    gce[1] = 0xf9;
    gce[2] = 0x04;
    gce[3] = gcePacked;
    gce.writeUInt16LE(delayCs, 4);
    gce[6] = hasTransparency ? transparentIndex : 0;
    gce[7] = 0x00;
    parts.push(gce);

    const imgDesc = Buffer.alloc(10);
    imgDesc[0] = 0x2c;
    imgDesc.writeUInt16LE(0, 1);
    imgDesc.writeUInt16LE(0, 3);
    imgDesc.writeUInt16LE(width, 5);
    imgDesc.writeUInt16LE(height, 7);
    imgDesc[9] = 0x00;
    parts.push(imgDesc);

    parts.push(Buffer.from([minCodeSize]));
    parts.push(lzwEncodeGif(indexedFrames[f], minCodeSize));
  }

  parts.push(Buffer.from([0x3b]));
  return Buffer.concat(parts);
}

export function isGifBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 14) return false;
  const sig = buf.subarray(0, 6).toString('ascii');
  return sig === 'GIF89a' || sig === 'GIF87a';
}

/**
 * Walk a GIF89a/GIF87a binary stream, reporting dimensions, frame count, and GCE delay offsets.
 */
export function inspectGif(buf) {
  if (!isGifBuffer(buf)) throw new Error('Invalid GIF header');

  const width = buf.readUInt16LE(6);
  const height = buf.readUInt16LE(8);
  const packed = buf[10];
  let pos = 13;
  if (packed & 0x80) {
    const gctSize = 3 * (1 << ((packed & 0x07) + 1));
    pos += gctSize;
  }
  const afterGctPos = pos;

  let hasLoopExtension = false;
  let frameCount = 0;
  const delaysCs = [];
  const gceDelayOffsets = [];

  while (pos < buf.length) {
    const intro = buf[pos];
    if (intro === 0x3b) break; // Trailer

    if (intro === 0x21) {
      // Extension block
      const label = buf[pos + 1];
      if (label === 0xf9 && pos + 8 <= buf.length && buf[pos + 2] === 4) {
        // Graphic Control Extension: delay at pos + 4 (UInt16LE)
        const d = buf.readUInt16LE(pos + 4);
        delaysCs.push(d);
        gceDelayOffsets.push(pos + 4);
        pos += 8;
        continue;
      }
      if (label === 0xff && pos + 14 <= buf.length) {
        const appId = buf.subarray(pos + 3, pos + 14).toString('ascii');
        if (appId === 'NETSCAPE2.0' || appId === 'ANIMEXTS1.0') {
          hasLoopExtension = true;
        }
      }
      // Skip generic extension sub-blocks
      pos += 2;
      while (pos < buf.length) {
        const subLen = buf[pos++];
        if (subLen === 0) break;
        pos += subLen;
      }
    } else if (intro === 0x2c) {
      // Image Descriptor
      frameCount++;
      if (pos + 10 > buf.length) break;
      const imgPacked = buf[pos + 9];
      pos += 10;
      if (imgPacked & 0x80) {
        const lctSize = 3 * (1 << ((imgPacked & 0x07) + 1));
        pos += lctSize;
      }
      if (pos >= buf.length) break;
      pos += 1; // LZW minimum code size
      while (pos < buf.length) {
        const subLen = buf[pos++];
        if (subLen === 0) break;
        pos += subLen;
      }
    } else {
      // Unknown byte, stop cleanly
      break;
    }
  }

  const totalDurationMs = delaysCs.reduce((sum, cs) => sum + (cs === 0 ? 10 : cs) * 10, 0);
  return {
    width,
    height,
    frameCount,
    delaysCs,
    gceDelayOffsets,
    totalDurationMs,
    hasLoopExtension,
    afterGctPos
  };
}

/**
 * Losslessly adjusts GIF89a frame delays (e.g., slowing down fast community GIFs by 1.5x)
 * and ensures a NETSCAPE2.0 infinite loop block exists — zero pixel re-encoding!
 */
export function retimeGifLossless(buf, options = {}) {
  const slowFactor = Number(options.slowFactor ?? 1.0);
  const minDelayCs = Number(options.minDelayCs ?? 8);
  const maxDelayCs = Number(options.maxDelayCs ?? 120);
  const ensureLoop = options.ensureLoop !== false;

  const info = inspectGif(buf);
  const out = Buffer.from(buf);

  if (slowFactor !== 1.0 || minDelayCs > 0) {
    for (const off of info.gceDelayOffsets) {
      const cur = out.readUInt16LE(off);
      const base = cur <= 2 ? 10 : cur;
      const next = Math.max(minDelayCs, Math.min(maxDelayCs, Math.round(base * slowFactor)));
      out.writeUInt16LE(next, off);
    }
  }

  if (ensureLoop && info.frameCount > 1 && !info.hasLoopExtension) {
    // Upgrade GIF87a header to GIF89a if needed
    out.write('GIF89a', 0, 6, 'ascii');
    const netscape = Buffer.from([
      0x21, 0xff, 0x0b,
      0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00
    ]);
    return Buffer.concat([
      out.subarray(0, info.afterGctPos),
      netscape,
      out.subarray(info.afterGctPos)
    ]);
  }

  return out;
}
