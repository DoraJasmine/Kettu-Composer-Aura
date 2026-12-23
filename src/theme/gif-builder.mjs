/**
 * Zero-Dependency Serene Soft Animated GIF89a Composer Backdrop Generator (v4.0)
 *
 * Tuned for ultra-soft, meditative, low-saturation ambient motion:
 *  - Slow 4.5s - 6.4s exact seamless loops (32 frames × 140-200ms) so nothing ever feels rushed
 *  - Wide soft Gaussian falloff + pastel palettes calibrated for Kettu's WCAG scrim
 *    (`overlayOpacity: 0.64` light / `0.72` dark)
 *  - 10 switchable scenes (all selectable IN-PLACE in Kettu Theme Home!):
 *      1. aurora-soft  (Antigravity 柔光极光雾 — drifting 4-tone pastel mesh nebula)
 *      2. rain         (丝雨轻雾 — slow gossamer silk drizzle & calm ripples)
 *      3. snow         (慢飘初雪 — lazy dreamy bokeh snowfall)
 *      4. clear        (暖曦浮光 — slow sunrise breath & floating sunlit dust)
 *      5. firefly      (静夜流萤 — tranquil breathing bokeh fireflies)
 *      6. cloudy       (云霭轻岚 — slow watercolor cloud ribbons)
 *      7. pixel-rain   (像素雨窗 — cozy slow Lo-Fi pixel rain & warm glowing puddles)
 *      8. pixel-star   (像素星夜 — retro tranquil twinkling pixel night sky)
 *      9. pixel-sakura (像素落樱 — slow drifting pastel pixel petals)
 *     10. minimal      (霜序极简 — ultra-quiet hairline grid & slow light sweep)
 *     (+ mist & storm for live weather sync)
 */
import fs from 'node:fs';
import path from 'node:path';

const WIDTH = 240;
const HEIGHT = 90;
const FRAMES = 32;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function lerpRgb(a, b, t) {
  return [
    clampByte(a[0] + (b[0] - a[0]) * t),
    clampByte(a[1] + (b[1] - a[1]) * t),
    clampByte(a[2] + (b[2] - a[2]) * t)
  ];
}

/**
 * Analytical 32-color (5-bit) dual-ramp palette:
 *   0..15 : smooth anti-aliased ramp from base -> primary accent
 *  16..31 : smooth anti-aliased ramp from base -> secondary accent
 * 5-bit LZW keeps 32-frame 5-second loops remarkably compact (~14-35 KB)!
 */
function buildDualRamp32(baseRgb, primaryRgb, secondaryRgb) {
  const pal = new Uint8Array(32 * 3);
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const [r, g, b] = lerpRgb(baseRgb, primaryRgb, t);
    pal[i * 3] = r;
    pal[i * 3 + 1] = g;
    pal[i * 3 + 2] = b;
  }
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const [r, g, b] = lerpRgb(baseRgb, secondaryRgb, t);
    const idx = 16 + i;
    pal[idx * 3] = r;
    pal[idx * 3 + 1] = g;
    pal[idx * 3 + 2] = b;
  }
  return pal;
}

/**
 * 32-color quad-hue pastel palette for Antigravity aurora nebula (4 gentle ramps of 8 steps each).
 */
function buildQuadRamp32(baseRgb, c1, c2, c3, c4) {
  const pal = new Uint8Array(32 * 3);
  const colors = [c1, c2, c3, c4];
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const [r, g, b] = lerpRgb(baseRgb, colors[k], t);
      const idx = k * 8 + i;
      pal[idx * 3] = r;
      pal[idx * 3 + 1] = g;
      pal[idx * 3 + 2] = b;
    }
  }
  return pal;
}

export function lzwEncodeGif(indices, minCodeSize = 5) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let nextCode = eoiCode + 1;
  let codeSize = minCodeSize + 1;
  let maxCode = (1 << codeSize) - 1;

  const TABLE_SIZE = 8192;
  const keys = new Int32Array(TABLE_SIZE).fill(-1);
  const vals = new Int32Array(TABLE_SIZE);

  const outBytes = [];
  let bitBuf = 0;
  let bitCount = 0;

  function emit(code) {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      outBytes.push(bitBuf & 0xff);
      bitBuf >>>= 8;
      bitCount -= 8;
    }
  }

  function resetTable() {
    keys.fill(-1);
    nextCode = eoiCode + 1;
    codeSize = minCodeSize + 1;
    maxCode = (1 << codeSize) - 1;
  }

  emit(clearCode);
  let prefix = indices[0];

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    let slot = ((key * 2654435761) >>> 19) & (TABLE_SIZE - 1);
    let found = -1;
    while (keys[slot] !== -1) {
      if (keys[slot] === key) {
        found = vals[slot];
        break;
      }
      slot = (slot + 1) & (TABLE_SIZE - 1);
    }

    if (found !== -1) {
      prefix = found;
    } else {
      emit(prefix);
      if (nextCode < 4096) {
        keys[slot] = key;
        vals[slot] = nextCode++;
        if (nextCode - 1 > maxCode && codeSize < 12) {
          codeSize++;
          maxCode = (1 << codeSize) - 1;
        }
      } else {
        emit(clearCode);
        resetTable();
      }
      prefix = k;
    }
  }

  emit(prefix);
  emit(eoiCode);
  if (bitCount > 0) outBytes.push(bitBuf & 0xff);

  const blocks = [minCodeSize];
  for (let i = 0; i < outBytes.length; i += 255) {
    const len = Math.min(255, outBytes.length - i);
    blocks.push(len);
    for (let j = 0; j < len; j++) blocks.push(outBytes[i + j]);
  }
  blocks.push(0);
  return Buffer.from(blocks);
}

export function encodeAnimatedGif({
  width,
  height,
  palette,
  colorBits = 5,
  frames,
  delayCs = 15,
  transparentIndex = -1
}) {
  const parts = [];
  parts.push(Buffer.from('GIF89a', 'ascii'));

  const lsd = Buffer.alloc(7);
  lsd.writeUInt16LE(width, 0);
  lsd.writeUInt16LE(height, 2);
  lsd[4] = 0x80 | (7 << 4) | (colorBits - 1);
  lsd[5] = 0;
  lsd[6] = 0;
  parts.push(lsd);

  parts.push(Buffer.from(palette));

  // NETSCAPE2.0 Infinite Loop
  parts.push(
    Buffer.from([
      0x21, 0xff, 0x0b,
      0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00
    ])
  );

  const minCodeSize = Math.max(2, colorBits);
  const hasTrans = transparentIndex >= 0;
  // When transparent, disposal=2 (restore to bg) prevents ghosting across frames!
  const gceFlags = hasTrans ? 0x09 : 0x04;

  for (const frame of frames) {
    const gce = Buffer.alloc(8);
    gce[0] = 0x21;
    gce[1] = 0xf9;
    gce[2] = 0x04;
    gce[3] = gceFlags;
    gce.writeUInt16LE(delayCs, 4);
    gce[6] = hasTrans ? transparentIndex : 0;
    gce[7] = 0;
    parts.push(gce);

    const desc = Buffer.alloc(10);
    desc[0] = 0x2c;
    desc.writeUInt16LE(0, 1);
    desc.writeUInt16LE(0, 3);
    desc.writeUInt16LE(width, 5);
    desc.writeUInt16LE(height, 7);
    desc[9] = 0;
    parts.push(desc);

    parts.push(lzwEncodeGif(frame, minCodeSize));
  }

  parts.push(Buffer.from([0x3b]));
  return Buffer.concat(parts);
}

// ============================================================================
// Soft Gaussian & Pixel-Art Primitives
// ============================================================================

function createDualBuf(w, h) {
  return { w, h, c1: new Float32Array(w * h), c2: new Float32Array(w * h) };
}

function addSoftPixel(buf, ch, x, y, a) {
  if (x < 0 || x >= buf.w || y < 0 || y >= buf.h || a <= 0.003) return;
  const arr = ch === 2 ? buf.c2 : buf.c1;
  const idx = y * buf.w + x;
  arr[idx] = Math.min(1, arr[idx] + a * (1 - arr[idx] * 0.55));
}

function drawGaussianDisc(buf, ch, cx, cy, radius, strength) {
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(buf.w - 1, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const y1 = Math.min(buf.h - 1, Math.ceil(cy + radius + 1));
  const invR = 1 / Math.max(0.5, radius);
  for (let y = y0; y <= y1; y++) {
    const dy = (y - cy) * invR;
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) * invR;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        const g = Math.exp(-d2 * 2.8) * (1 - d2);
        addSoftPixel(buf, ch, x, y, g * strength);
      }
    }
  }
}

function drawSilkLine(buf, ch, x1, y1, x2, y2, thickness, strength) {
  const minX = Math.max(0, Math.floor(Math.min(x1, x2) - thickness - 1));
  const maxX = Math.min(buf.w - 1, Math.ceil(Math.max(x1, x2) + thickness + 1));
  const minY = Math.max(0, Math.floor(Math.min(y1, y2) - thickness - 1));
  const maxY = Math.min(buf.h - 1, Math.ceil(Math.max(y1, y2) + thickness + 1));
  const vx = x2 - x1;
  const vy = y2 - y1;
  const len2 = vx * vx + vy * vy || 1;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const t = clamp01(((x - x1) * vx + (y - y1) * vy) / len2);
      const dist = Math.hypot(x - (x1 + t * vx), y - (y1 + t * vy));
      if (dist < thickness + 0.85) {
        const taper = Math.sin(t * Math.PI) ** 0.85;
        const aa = clamp01(1 - dist / (thickness + 0.85));
        addSoftPixel(buf, ch, x, y, aa * aa * taper * strength);
      }
    }
  }
}

function drawSoftRing(buf, ch, cx, cy, rx, ry, strength) {
  const x0 = Math.max(0, Math.floor(cx - rx - 2));
  const x1 = Math.min(buf.w - 1, Math.ceil(cx + rx + 2));
  const y0 = Math.max(0, Math.floor(cy - ry - 2));
  const y1 = Math.min(buf.h - 1, Math.ceil(cy + ry + 2));
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) / Math.max(1, ry);
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / Math.max(1, rx);
      const d = Math.abs(Math.hypot(nx, ny) - 1) * Math.min(rx, ry);
      if (d < 1.5) {
        const aa = 1 - d / 1.5;
        addSoftPixel(buf, ch, x, y, aa * aa * strength);
      }
    }
  }
}

/** Crisp integer pixel block for retro pixel-art backdrop scenes (block = 3px on 240x90 => 80x30 grid!) */
function drawPixelBlock(buf, ch, gx, gy, strength, blockSize = 3) {
  const px = gx * blockSize;
  const py = gy * blockSize;
  for (let dy = 0; dy < blockSize; dy++) {
    for (let dx = 0; dx < blockSize; dx++) {
      addSoftPixel(buf, ch, px + dx, py + dy, strength);
    }
  }
}

function quantizeDual32(buf) {
  const n = buf.w * buf.h;
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const v1 = buf.c1[i];
    const v2 = buf.c2[i];
    if (v2 >= v1 && v2 > 0.02) {
      out[i] = 16 + Math.min(15, Math.round(clamp01(v2) * 15));
    } else {
      out[i] = Math.min(15, Math.round(clamp01(v1) * 15));
    }
  }
  return out;
}

function hash(i, salt = 1) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// ============================================================================
// Calibrated Ultra-Soft Low-Saturation Scene Palettes
// ============================================================================

const SCENE_PALETTES = {
  'aurora-soft': {
    quad: true,
    light: {
      base: [248, 250, 255],
      c: [
        [68, 136, 240],  // vibrant soft cobalt
        [224, 102, 146], // luminous soft rose
        [238, 166, 62],  // warm golden amber
        [58, 176, 132]   // crisp soft jade
      ]
    },
    dark: {
      base: [24, 27, 34],
      c: [
        [104, 172, 255],
        [236, 132, 178],
        [248, 194, 98],
        [98, 214, 172]
      ]
    }
  },
  rain: {
    light: { base: [244, 249, 254], primary: [36, 106, 164], secondary: [46, 146, 152] },
    dark: { base: [24, 29, 36], primary: [122, 194, 240], secondary: [112, 206, 208] }
  },
  snow: {
    light: { base: [244, 248, 254], primary: [54, 114, 176], secondary: [98, 152, 202] },
    dark: { base: [24, 28, 36], primary: [168, 214, 248], secondary: [222, 240, 255] }
  },
  clear: {
    light: { base: [254, 251, 244], primary: [204, 128, 44], secondary: [232, 168, 72] },
    dark: { base: [30, 28, 24], primary: [244, 192, 104], secondary: [252, 222, 152] }
  },
  firefly: {
    light: { base: [244, 251, 248], primary: [204, 142, 32], secondary: [42, 144, 140] },
    dark: { base: [20, 27, 30], primary: [250, 210, 104], secondary: [110, 218, 210] }
  },
  cloudy: {
    light: { base: [245, 249, 253], primary: [72, 110, 152], secondary: [108, 142, 178] },
    dark: { base: [26, 29, 36], primary: [142, 176, 212], secondary: [118, 152, 188] }
  },
  mist: {
    light: { base: [244, 250, 249], primary: [58, 118, 116], secondary: [96, 148, 146] },
    dark: { base: [24, 30, 31], primary: [132, 190, 188], secondary: [106, 162, 168] }
  },
  storm: {
    light: { base: [245, 244, 252], primary: [92, 74, 168], secondary: [58, 112, 172] },
    dark: { base: [26, 25, 36], primary: [172, 150, 244], secondary: [122, 178, 236] }
  },
  'pixel-rain': {
    light: { base: [242, 247, 253], primary: [40, 108, 168], secondary: [212, 134, 42] },
    dark: { base: [22, 27, 38], primary: [118, 192, 244], secondary: [248, 196, 98] }
  },
  'pixel-star': {
    light: { base: [244, 245, 253], primary: [76, 86, 174], secondary: [198, 138, 48] },
    dark: { base: [20, 22, 34], primary: [168, 182, 248], secondary: [250, 216, 116] }
  },
  'pixel-sakura': {
    light: { base: [254, 247, 250], primary: [214, 96, 134], secondary: [148, 112, 192] },
    dark: { base: [30, 25, 32], primary: [246, 162, 192], secondary: [200, 166, 232] }
  },
  minimal: {
    light: { base: [249, 250, 252], primary: [96, 132, 156], secondary: [132, 162, 182] },
    dark: { base: [27, 29, 33], primary: [138, 176, 200], secondary: [176, 204, 222] }
  }
};

function renderAuroraQuadFrame(fIdx, totalFrames) {
  const n = WIDTH * HEIGHT;
  const out = new Uint8Array(n);
  const p = fIdx / totalFrames;
  const tau = Math.PI * 2;

  // 4 slow drifting dreamy Gaussian blobs (calibrated to remain vivid through 0.58 scrim!)
  const blobs = [
    { ch: 0, x: 0.22 + 0.14 * Math.cos(tau * p), y: 0.28 + 0.18 * Math.sin(tau * p), r: 0.50, s: 0.92 },
    { ch: 1, x: 0.52 + 0.16 * Math.sin(tau * p + 1.1), y: 0.72 + 0.16 * Math.cos(tau * p + 1.1), r: 0.48, s: 0.86 },
    { ch: 2, x: 0.80 + 0.12 * Math.cos(tau * p + 2.3), y: 0.25 + 0.20 * Math.sin(tau * p + 2.3), r: 0.49, s: 0.88 },
    { ch: 3, x: 0.68 + 0.14 * Math.sin(tau * p + 4.1), y: 0.66 + 0.18 * Math.cos(tau * p + 4.1), r: 0.46, s: 0.84 }
  ];

  for (let y = 0; y < HEIGHT; y++) {
    const ny = y / HEIGHT;
    for (let x = 0; x < WIDTH; x++) {
      const nx = x / WIDTH;
      let bestCh = 0;
      let bestVal = 0;
      for (const b of blobs) {
        const dx = (nx - b.x) / b.r;
        const dy = (ny - b.y) / (b.r * 1.15);
        const d2 = dx * dx + dy * dy;
        if (d2 < 2.2) {
          const val = Math.exp(-d2 * 1.9) * b.s;
          if (val > bestVal) {
            bestVal = val;
            bestCh = b.ch;
          }
        }
      }
      const step = Math.min(7, Math.round(clamp01(bestVal) * 7));
      out[y * WIDTH + x] = bestCh * 8 + step;
    }
  }
  return out;
}

function renderDualSceneFrame(scene, fIdx, totalFrames) {
  const buf = createDualBuf(WIDTH, HEIGHT);
  const p = fIdx / totalFrames;
  const tau = Math.PI * 2;

  if (scene === 'rain' || scene === 'storm') {
    const count = scene === 'storm' ? 24 : 20;
    const dx = -12;
    const dy = 22;
    for (let i = 0; i < count; i++) {
      const baseX = hash(i, 1) * WIDTH;
      const baseY = hash(i, 2) * HEIGHT;
      const lenScale = 0.75 + hash(i, 3) * 0.52;
      const str = 0.62 + hash(i, 4) * 0.34;
      const ch = i % 3 === 0 ? 2 : 1;
      // Gentle single wrap per 4.8s cycle = ultra serene slow silk rain!
      const x = ((baseX - p * 48) % WIDTH + WIDTH) % WIDTH;
      const y = ((baseY + p * HEIGHT) % HEIGHT + HEIGHT) % HEIGHT;
      for (const ox of [-WIDTH, 0, WIDTH]) {
        for (const oy of [-HEIGHT, 0, HEIGHT]) {
          const sx = x + ox;
          const sy = y + oy;
          if (sx > -24 && sx < WIDTH + 24 && sy > -24 && sy < HEIGHT + 24) {
            drawSilkLine(buf, ch, sx, sy, sx + dx * lenScale, sy + dy * lenScale, 0.75, str);
          }
        }
      }
    }
    // Calm slow ripple in bottom-right
    for (let r = 0; r < 2; r++) {
      const rp = (p + r * 0.5) % 1;
      const alpha = Math.sin(rp * Math.PI) * 0.76;
      drawSoftRing(buf, 2, 198 - r * 34, 72 + r * 6, 5 + rp * 22, 2.2 + rp * 5.5, alpha);
    }
    if (scene === 'storm') {
      const flash = Math.max(0, 1 - Math.abs(p - 0.72) * 10);
      if (flash > 0.02) drawGaussianDisc(buf, 1, 185, 18, 95, flash * 0.58);
    }
  } else if (scene === 'snow') {
    // Ultra-lazy dreamy bokeh snow drifting gently
    for (let i = 0; i < 18; i++) {
      const bx = hash(i, 11) * WIDTH;
      const by = hash(i, 12) * HEIGHT;
      const sway = Math.sin(tau * (p + hash(i, 13))) * 12;
      const x = ((bx + sway) % WIDTH + WIDTH) % WIDTH;
      const y = (by + p * HEIGHT) % HEIGHT;
      const r = 2.4 + hash(i, 14) * 3.8;
      const ch = i % 2 === 0 ? 1 : 2;
      for (const oy of [-HEIGHT, 0, HEIGHT]) {
        const sy = y + oy;
        if (sy > -10 && sy < HEIGHT + 10) {
          drawGaussianDisc(buf, ch, x, sy, r, 0.62);
          drawGaussianDisc(buf, ch, x, sy, r * 0.38, 0.76);
        }
      }
    }
  } else if (scene === 'clear') {
    // Slow meditative warm sunlight breath in top-right corner
    const breath = 0.72 + 0.28 * Math.sin(tau * p);
    drawGaussianDisc(buf, 1, 214, 8, 118, 0.54 * breath);
    drawGaussianDisc(buf, 2, 206, 14, 68, 0.48 * breath);
    for (let i = 0; i < 12; i++) {
      const bx = hash(i, 31) * WIDTH;
      const by = hash(i, 32) * HEIGHT;
      const ph = hash(i, 33);
      const x = (bx + Math.sin(tau * (p + ph)) * 10 + WIDTH) % WIDTH;
      const y = (by + Math.cos(tau * (p + ph)) * 6 + HEIGHT) % HEIGHT;
      const glow = 0.35 + 0.65 * Math.sin(tau * (p + ph * 1.5)) ** 2;
      drawGaussianDisc(buf, i % 2 === 0 ? 2 : 1, x, y, 5 + hash(i, 34) * 4, glow * 0.45);
      drawGaussianDisc(buf, 2, x, y, 1.8, glow * 0.72);
    }
  } else if (scene === 'firefly') {
    // Slow, dreamy bokeh fireflies with smooth sin^2 breath
    for (let i = 0; i < 13; i++) {
      const cx = 18 + hash(i, 41) * (WIDTH - 36);
      const cy = 14 + hash(i, 42) * (HEIGHT - 28);
      const rx = 10 + hash(i, 43) * 18;
      const ry = 6 + hash(i, 44) * 11;
      const ph = hash(i, 45) * tau;
      const x = cx + Math.cos(tau * p + ph) * rx;
      const y = cy + Math.sin(tau * p + ph * 1.3) * ry;
      const pulse = 0.18 + 0.82 * Math.sin(Math.PI * ((p + hash(i, 46)) % 1)) ** 2;
      const ch = i % 3 === 0 ? 2 : 1;
      drawGaussianDisc(buf, ch, x, y, 9 + hash(i, 47) * 5, pulse * 0.58);
      drawGaussianDisc(buf, ch, x, y, 2.0, pulse * 0.88);
    }
  } else if (scene === 'cloudy' || scene === 'mist') {
    // Soft watercolor mist & airy cloud puffs drifting smoothly
    for (let i = 0; i < 8; i++) {
      const x = (hash(i, 51) * WIDTH + p * WIDTH * (i % 2 === 0 ? 1 : -1) + WIDTH * 2) % WIDTH;
      const y = 16 + hash(i, 52) * (HEIGHT - 32);
      const r = 34 + hash(i, 53) * 26;
      const ch = i % 2 === 0 ? 1 : 2;
      for (const ox of [-WIDTH, 0, WIDTH]) {
        drawGaussianDisc(buf, ch, x + ox, y, r, 0.34);
      }
    }
  } else if (scene === 'pixel-rain') {
    // Cozy Lo-Fi pixel-art window rain (80x30 crisp pixel grid, 3px blocks, scrim-compensated!)
    const gw = Math.floor(WIDTH / 3);
    const gh = Math.floor(HEIGHT / 3);
    // Warm cozy lantern halo + pixel sill line in right/bottom zone
    drawGaussianDisc(buf, 2, WIDTH - 32, HEIGHT - 14, 56, 0.58 + 0.12 * Math.sin(tau * p));
    drawGaussianDisc(buf, 1, 52, 24, 54, 0.32);
    // Subtle pixel window sill & vertical mullion accent on right
    for (let gx = 0; gx < gw; gx++) {
      drawPixelBlock(buf, 1, gx, gh - 1, 0.36, 3);
    }
    for (let gy = 0; gy < gh - 1; gy++) {
      drawPixelBlock(buf, 1, gw - 22, gy, 0.24, 3);
    }
    // 26 slow falling crisp pixel rain streaks (3-pixel vertical diagonal tail)
    for (let i = 0; i < 26; i++) {
      const bx = Math.floor(hash(i, 61) * gw);
      const by = hash(i, 62) * gh;
      const gy = Math.floor((by + p * gh) % gh);
      const gx = ((bx - Math.floor(p * 6)) % gw + gw) % gw;
      drawPixelBlock(buf, 1, gx, gy, 0.92, 3);
      drawPixelBlock(buf, 1, (gx + 1) % gw, (gy - 1 + gh) % gh, 0.66, 3);
      drawPixelBlock(buf, 1, (gx + 1) % gw, (gy - 2 + gh) % gh, 0.38, 3);
    }
    // Warm amber pixel splashes bouncing along the bottom window sill
    for (let s = 0; s < 3; s++) {
      const sp = (fIdx + s * 10) % 12;
      const sx = (16 + s * 22 + Math.floor(p * 6) * 2) % (gw - 4);
      if (sp < 6) {
        drawPixelBlock(buf, 2, sx, gh - 2, 0.88, 3);
        drawPixelBlock(buf, 2, sx + 2, gh - 2, 0.74, 3);
        if (sp < 3) drawPixelBlock(buf, 2, sx + 1, gh - 3, 0.64, 3);
      }
    }
  } else if (scene === 'pixel-star') {
    // Tranquil retro pixel twilight sky with gentle twinkling pixel plus-stars
    const gw = Math.floor(WIDTH / 3);
    const gh = Math.floor(HEIGHT / 3);
    drawGaussianDisc(buf, 1, 56, 22, 68, 0.42);
    drawGaussianDisc(buf, 2, 196, 68, 58, 0.36);
    for (let i = 0; i < 22; i++) {
      const gx = Math.floor(2 + hash(i, 71) * (gw - 4));
      const gy = Math.floor(2 + hash(i, 72) * (gh - 4));
      const ph = hash(i, 73);
      const tw = 0.32 + 0.68 * Math.sin(Math.PI * ((p + ph) % 1)) ** 2;
      const ch = i % 3 === 0 ? 2 : 1;
      drawPixelBlock(buf, ch, gx, gy, tw * 0.96, 3);
      // Plus-shaped pixel sparkle at peak brightness
      if (tw > 0.68 && i % 2 === 0) {
        drawPixelBlock(buf, ch, gx - 1, gy, tw * 0.58, 3);
        drawPixelBlock(buf, ch, gx + 1, gy, tw * 0.58, 3);
        drawPixelBlock(buf, ch, gx, gy - 1, tw * 0.58, 3);
        drawPixelBlock(buf, ch, gx, gy + 1, tw * 0.58, 3);
      }
    }
    // One serene slow pixel shooting star passing gently once per loop
    if (p > 0.52 && p < 0.86) {
      const sp = (p - 0.52) / 0.34;
      const sx = Math.floor(68 - sp * 30);
      const sy = Math.floor(4 + sp * 12);
      drawPixelBlock(buf, 2, sx, sy, 1.0, 3);
      drawPixelBlock(buf, 2, sx + 1, sy - 1, 0.72, 3);
      drawPixelBlock(buf, 2, sx + 2, sy - 1, 0.44, 3);
    }
  } else if (scene === 'pixel-sakura') {
    // Slow drifting pastel pixel sakura petals (crisp 2-block blossoms + right corner bloom)
    const gw = Math.floor(WIDTH / 3);
    const gh = Math.floor(HEIGHT / 3);
    drawGaussianDisc(buf, 1, 206, 20, 74, 0.52);
    drawGaussianDisc(buf, 2, 168, 72, 52, 0.32);
    for (let i = 0; i < 22; i++) {
      const bx = hash(i, 81) * gw;
      const by = hash(i, 82) * gh;
      const ph = hash(i, 83);
      const gx = Math.floor(((bx - p * 12 + Math.sin(tau * (p + ph)) * 3) % gw + gw) % gw);
      const gy = Math.floor((by + p * gh) % gh);
      const ch = i % 4 === 0 ? 2 : 1;
      drawPixelBlock(buf, ch, gx, gy, 0.92, 3);
      drawPixelBlock(buf, ch, (gx + 1) % gw, gy, 0.68, 3);
      if (i % 3 === 0) {
        drawPixelBlock(buf, ch, gx, (gy + 1) % gh, 0.56, 3);
      }
    }
  } else {
    // minimal (ultra-quiet architectural hairline grid + slow dreamy diagonal light sweep)
    const step = 30;
    for (let x = 0; x < WIDTH; x += step) {
      for (let y = 0; y < HEIGHT; y++) addSoftPixel(buf, 2, x, y, 0.20);
    }
    for (let y = 0; y < HEIGHT; y += step) {
      for (let x = 0; x < WIDTH; x++) addSoftPixel(buf, 2, x, y, 0.20);
    }
    const sweepCenter = -90 + p * (WIDTH + 180);
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const d = Math.abs(x - y * 0.75 - sweepCenter);
        if (d < 48) {
          const glow = Math.cos((d / 48) * (Math.PI / 2)) ** 2;
          addSoftPixel(buf, 1, x, y, glow * 0.36);
        }
      }
    }
  }

  return quantizeDual32(buf);
}

const gifCache = new Map();

export function renderAnimatedSceneGif(scene, mode) {
  const key = `${scene}:${mode}`;
  if (gifCache.has(key)) return gifCache.get(key);

  const spec = SCENE_PALETTES[scene] || SCENE_PALETTES.cloudy;
  const palSpec = spec[mode === 'dark' ? 'dark' : 'light'];
  const palette = spec.quad
    ? buildQuadRamp32(palSpec.base, palSpec.c[0], palSpec.c[1], palSpec.c[2], palSpec.c[3])
    : buildDualRamp32(palSpec.base, palSpec.primary, palSpec.secondary);

  const frames = [];
  for (let f = 0; f < FRAMES; f++) {
    frames.push(spec.quad ? renderAuroraQuadFrame(f, FRAMES) : renderDualSceneFrame(scene, f, FRAMES));
  }

  // Slow meditative frame delays (140ms - 190ms/frame => 4.5s - 6.1s per cycle!)
  const delayByScene = {
    'aurora-soft': 18, // 5.76s silky nebula
    rain: 15,          // 4.80s gentle silk rain
    snow: 18,          // 5.76s lazy dreamy snow
    clear: 19,         // 6.08s warm sunrise breath
    firefly: 18,       // 5.76s tranquil fireflies
    cloudy: 19,        // 6.08s soft clouds
    mist: 19,          // 6.08s ink mist
    storm: 13,         // 4.16s soft twilight storm
    'pixel-rain': 16,  // 5.12s cozy pixel rain
    'pixel-star': 18,  // 5.76s twinkling pixel stars
    'pixel-sakura': 18,// 5.76s slow pixel sakura
    minimal: 17        // 5.44s quiet sheen
  };

  const buf = encodeAnimatedGif({
    width: WIDTH,
    height: HEIGHT,
    palette,
    colorBits: 5,
    frames,
    delayCs: delayByScene[scene] || 16
  });
  gifCache.set(key, buf);
  return buf;
}

export const FEATURED_ANIMATED_SCENES = [
  'aurora-soft',
  'rain',
  'snow',
  'clear',
  'firefly',
  'cloudy',
  'pixel-rain',
  'pixel-star',
  'pixel-sakura',
  'minimal'
];

export function writeAnimatedComposerGifs(themeOutDir, extraScenes = [], sceneSubset = null) {
  const bgDir = path.join(themeOutDir, 'assets', 'backgrounds');
  fs.mkdirSync(bgDir, { recursive: true });
  const baseList = Array.isArray(sceneSubset) && sceneSubset.length > 0 ? sceneSubset : FEATURED_ANIMATED_SCENES;
  const scenes = Array.from(new Set([...baseList, ...extraScenes]));

  for (const scene of scenes) {
    for (const mode of ['light', 'dark']) {
      const fileName = `anim-${scene}-${mode}.gif`;
      const buf = renderAnimatedSceneGif(scene, mode);
      fs.writeFileSync(path.join(bgDir, fileName), buf);
    }
  }
  return scenes;
}
