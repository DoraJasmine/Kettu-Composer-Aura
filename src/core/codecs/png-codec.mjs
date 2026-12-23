/**
 * Zero-Dependency Pure-Node PNG Decoder & Encoder (`node:zlib`)
 *
 * Supports 8-bit PNGs across all standard color types:
 *   0 = Grayscale
 *   2 = Truecolor (RGB)
 *   3 = Indexed-color (PLTE + optional tRNS transparency)
 *   4 = Grayscale + Alpha
 *   6 = Truecolor + Alpha (RGBA)
 * Supports all 5 scanline filters: None (0), Sub (1), Up (2), Average (3), Paeth (4).
 */
import zlib from 'node:zlib';

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function isPngBuffer(buf) {
  return Buffer.isBuffer(buf) && buf.length >= 24 && buf.subarray(0, 8).equals(PNG_SIG);
}

export function decodePng(buf) {
  if (!isPngBuffer(buf)) {
    throw new Error('Invalid PNG signature');
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  let plte = null;
  let trns = null;
  const idatChunks = [];

  while (offset + 12 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buf.length) break;
    const data = buf.subarray(dataStart, dataEnd);

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      const compression = data[10];
      const filter = data[11];
      interlace = data[12];
      if (compression !== 0 || filter !== 0) {
        throw new Error(`Unsupported PNG compression/filter (${compression}/${filter})`);
      }
      if (interlace !== 0) {
        throw new Error('Interlaced (Adam7) PNG is not supported yet; export as non-interlaced PNG');
      }
      if (bitDepth !== 8 && !(colorType === 3 && (bitDepth === 1 || bitDepth === 2 || bitDepth === 4))) {
        throw new Error(`Unsupported PNG bitDepth=${bitDepth} for colorType=${colorType}`);
      }
    } else if (type === 'PLTE') {
      plte = data;
    } else if (type === 'tRNS') {
      trns = data;
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }

    offset = dataEnd + 4;
  }

  if (width <= 0 || height <= 0 || idatChunks.length === 0) {
    throw new Error('Malformed PNG: missing IHDR or IDAT');
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const channelsMap = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
  const channels = channelsMap[colorType];
  if (!channels) {
    throw new Error(`Unsupported PNG colorType=${colorType}`);
  }

  const bitsPerPixel = channels * bitDepth;
  const stride = Math.ceil((width * bitsPerPixel) / 8);
  const bpp = Math.max(1, Math.ceil(bitsPerPixel / 8));
  const recon = new Uint8Array(height * stride);

  let srcPos = 0;
  for (let y = 0; y < height; y++) {
    const filterType = raw[srcPos++];
    const rowOff = y * stride;
    const prevOff = (y - 1) * stride;

    for (let x = 0; x < stride; x++) {
      const byte = raw[srcPos++] || 0;
      const a = x >= bpp ? recon[rowOff + x - bpp] : 0;
      const b = y > 0 ? recon[prevOff + x] : 0;
      const c = y > 0 && x >= bpp ? recon[prevOff + x - bpp] : 0;

      let val = byte;
      if (filterType === 1) val = (byte + a) & 0xff;
      else if (filterType === 2) val = (byte + b) & 0xff;
      else if (filterType === 3) val = (byte + ((a + b) >> 1)) & 0xff;
      else if (filterType === 4) val = (byte + paethPredictor(a, b, c)) & 0xff;
      recon[rowOff + x] = val;
    }
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const rowOff = y * stride;
    for (let x = 0; x < width; x++) {
      const dst = (y * width + x) * 4;
      if (colorType === 6) {
        const s = rowOff + x * 4;
        rgba[dst] = recon[s];
        rgba[dst + 1] = recon[s + 1];
        rgba[dst + 2] = recon[s + 2];
        rgba[dst + 3] = recon[s + 3];
      } else if (colorType === 2) {
        const s = rowOff + x * 3;
        const r = recon[s];
        const g = recon[s + 1];
        const b = recon[s + 2];
        let a = 255;
        if (trns && trns.length >= 6) {
          const tr = trns.readUInt16BE(0) & 0xff;
          const tg = trns.readUInt16BE(2) & 0xff;
          const tb = trns.readUInt16BE(4) & 0xff;
          if (r === tr && g === tg && b === tb) a = 0;
        }
        rgba[dst] = r;
        rgba[dst + 1] = g;
        rgba[dst + 2] = b;
        rgba[dst + 3] = a;
      } else if (colorType === 4) {
        const s = rowOff + x * 2;
        const v = recon[s];
        rgba[dst] = v;
        rgba[dst + 1] = v;
        rgba[dst + 2] = v;
        rgba[dst + 3] = recon[s + 1];
      } else if (colorType === 0) {
        const v = recon[rowOff + x];
        let a = 255;
        if (trns && trns.length >= 2 && v === (trns.readUInt16BE(0) & 0xff)) {
          a = 0;
        }
        rgba[dst] = v;
        rgba[dst + 1] = v;
        rgba[dst + 2] = v;
        rgba[dst + 3] = a;
      } else if (colorType === 3) {
        let idx = 0;
        if (bitDepth === 8) {
          idx = recon[rowOff + x];
        } else {
          const perByte = 8 / bitDepth;
          const byte = recon[rowOff + Math.floor(x / perByte)];
          const shift = 8 - bitDepth * ((x % perByte) + 1);
          idx = (byte >> shift) & ((1 << bitDepth) - 1);
        }
        const pOff = idx * 3;
        rgba[dst] = plte && pOff < plte.length ? plte[pOff] : 0;
        rgba[dst + 1] = plte && pOff + 1 < plte.length ? plte[pOff + 1] : 0;
        rgba[dst + 2] = plte && pOff + 2 < plte.length ? plte[pOff + 2] : 0;
        rgba[dst + 3] = trns && idx < trns.length ? trns[idx] : 255;
      }
    }
  }

  return { width, height, rgba };
}

// CRC32 table for PNG encoding
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([lenBuf, body, crcBuf]);
}

export function encodePngRgba(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const dstOff = y * (stride + 1);
    raw[dstOff] = 0; // None filter
    const srcOff = y * stride;
    for (let i = 0; i < stride; i++) {
      raw[dstOff + 1 + i] = rgba[srcOff + i];
    }
  }
  const compressed = zlib.deflateSync(raw, { level: 6 });

  return Buffer.concat([
    PNG_SIG,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

export function cropRgba(rgba, srcW, srcH, x, y, w, h) {
  const out = new Uint8Array(w * h * 4);
  for (let row = 0; row < h; row++) {
    const sy = y + row;
    if (sy < 0 || sy >= srcH) continue;
    for (let col = 0; col < w; col++) {
      const sx = x + col;
      if (sx < 0 || sx >= srcW) continue;
      const s = (sy * srcW + sx) * 4;
      const d = (row * w + col) * 4;
      out[d] = rgba[s];
      out[d + 1] = rgba[s + 1];
      out[d + 2] = rgba[s + 2];
      out[d + 3] = rgba[s + 3];
    }
  }
  return out;
}

export function resizeRgba(rgba, srcW, srcH, dstW, dstH, mode = 'pixelated') {
  if (srcW === dstW && srcH === dstH) return new Uint8Array(rgba);
  const out = new Uint8Array(dstW * dstH * 4);
  if (mode === 'pixelated') {
    for (let y = 0; y < dstH; y++) {
      const sy = Math.min(srcH - 1, Math.floor((y * srcH) / dstH));
      for (let x = 0; x < dstW; x++) {
        const sx = Math.min(srcW - 1, Math.floor((x * srcW) / dstW));
        const s = (sy * srcW + sx) * 4;
        const d = (y * dstW + x) * 4;
        out[d] = rgba[s];
        out[d + 1] = rgba[s + 1];
        out[d + 2] = rgba[s + 2];
        out[d + 3] = rgba[s + 3];
      }
    }
    return out;
  }

  // Smooth bilinear resize (alpha-safe)
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;
  for (let y = 0; y < dstH; y++) {
    const fy = (y + 0.5) * scaleY - 0.5;
    const y0 = Math.max(0, Math.min(srcH - 1, Math.floor(fy)));
    const y1 = Math.max(0, Math.min(srcH - 1, y0 + 1));
    const ty = Math.max(0, Math.min(1, fy - y0));
    for (let x = 0; x < dstW; x++) {
      const fx = (x + 0.5) * scaleX - 0.5;
      const x0 = Math.max(0, Math.min(srcW - 1, Math.floor(fx)));
      const x1 = Math.max(0, Math.min(srcW - 1, x0 + 1));
      const tx = Math.max(0, Math.min(1, fx - x0));

      const i00 = (y0 * srcW + x0) * 4;
      const i10 = (y0 * srcW + x1) * 4;
      const i01 = (y1 * srcW + x0) * 4;
      const i11 = (y1 * srcW + x1) * 4;
      const w00 = (1 - tx) * (1 - ty);
      const w10 = tx * (1 - ty);
      const w01 = (1 - tx) * ty;
      const w11 = tx * ty;

      const d = (y * dstW + x) * 4;
      for (let c = 0; c < 4; c++) {
        out[d + c] = Math.round(
          rgba[i00 + c] * w00 +
          rgba[i10 + c] * w10 +
          rgba[i01 + c] * w01 +
          rgba[i11 + c] * w11
        );
      }
    }
  }
  return out;
}

/**
 * Fit an RGBA frame inside a target bounding box while preserving aspect ratio (centered bottom).
 */
export function fitRgbaInBox(rgba, srcW, srcH, boxW, boxH, mode = 'pixelated') {
  const scale = Math.min(boxW / srcW, boxH / srcH);
  const drawW = Math.max(1, Math.round(srcW * scale));
  const drawH = Math.max(1, Math.round(srcH * scale));
  const resized = resizeRgba(rgba, srcW, srcH, drawW, drawH, mode);
  if (drawW === boxW && drawH === boxH) return resized;

  const out = new Uint8Array(boxW * boxH * 4);
  const offX = Math.floor((boxW - drawW) / 2);
  const offY = boxH - drawH; // align feet to bottom of sprite slot
  for (let y = 0; y < drawH; y++) {
    for (let x = 0; x < drawW; x++) {
      const s = (y * drawW + x) * 4;
      const d = ((offY + y) * boxW + (offX + x)) * 4;
      out[d] = resized[s];
      out[d + 1] = resized[s + 1];
      out[d + 2] = resized[s + 2];
      out[d + 3] = resized[s + 3];
    }
  }
  return out;
}
