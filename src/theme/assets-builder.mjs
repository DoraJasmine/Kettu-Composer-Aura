/**
 * Seamless Animated Tile SVGs + Restrained Composer Corner Motifs + Plugin Icon
 * Every tile SVG is mathematically seamless (wrap-around coordinates) so CSS
 * background-position animations loop at 60fps with zero seam jumps!
 * Strictly conforms to Kettu's static SVG security allowlist.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function tinyHexFlake(cx, cy, r, stroke, opacity) {
  const segs = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    segs.push(
      `<line x1="${cx}" y1="${cy}" x2="${(cx + r * Math.cos(a)).toFixed(1)}" y2="${(cy + r * Math.sin(a)).toFixed(1)}" />`
    );
  }
  return `<g stroke="${stroke}" stroke-width="0.9" stroke-linecap="round" stroke-opacity="${opacity}">${segs.join('')}</g>`;
}

/** Seamless tileable SVGs animated via CSS @keyframes inside [data-kettu-region="composer"]::before */
export function buildAnimatedTileSvgs() {
  // 1. Rain tile (160x160 seamless diagonal streaks — shifts by -40px, +160px cleanly)
  const tileRain = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <g stroke="#5b98bf" stroke-width="1" stroke-linecap="round" fill="none">
    <line x1="22" y1="8" x2="15" y2="36" stroke-opacity="0.44" />
    <line x1="68" y1="42" x2="60" y2="74" stroke-opacity="0.34" />
    <line x1="118" y1="14" x2="110" y2="46" stroke-opacity="0.40" />
    <line x1="148" y1="78" x2="141" y2="106" stroke-opacity="0.32" />
    <line x1="42" y1="102" x2="34" y2="134" stroke-opacity="0.38" />
    <line x1="96" y1="116" x2="89" y2="144" stroke-opacity="0.30" />
    <line x1="12" y1="142" x2="8" y2="158" stroke-opacity="0.28" />
    <line x1="132" y1="136" x2="127" y2="156" stroke-opacity="0.34" />
  </g>
</svg>`;

  // 2. Snow tile (200x200 seamless dual-size hexagonal frost crystals & fine dust)
  const tileSnow = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  ${tinyHexFlake(36, 34, 5.5, '#7db4d9', 0.56)}
  ${tinyHexFlake(148, 72, 4.5, '#7db4d9', 0.48)}
  ${tinyHexFlake(84, 146, 6.0, '#7db4d9', 0.52)}
  ${tinyHexFlake(174, 168, 4.0, '#7db4d9', 0.42)}
  <g fill="#8ec2e6">
    <circle cx="96" cy="24" r="1.6" fill-opacity="0.48" />
    <circle cx="18" cy="112" r="1.4" fill-opacity="0.42" />
    <circle cx="128" cy="126" r="1.8" fill-opacity="0.46" />
    <circle cx="54" cy="184" r="1.3" fill-opacity="0.38" />
    <circle cx="182" cy="28" r="1.5" fill-opacity="0.42" />
  </g>
</svg>`;

  // 3. Clear / Sun dust tile (240x160 gentle drifting warm motes)
  const tileClear = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="240" height="160">
  <defs>
    <radialGradient id="sunMote" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#e3ad54" stop-opacity="0.52" />
      <stop offset="100%" stop-color="#e3ad54" stop-opacity="0" />
    </radialGradient>
  </defs>
  <circle cx="44" cy="40" r="14" fill="url(#sunMote)" />
  <circle cx="164" cy="64" r="18" fill="url(#sunMote)" />
  <circle cx="102" cy="122" r="12" fill="url(#sunMote)" />
  <circle cx="212" cy="126" r="10" fill="url(#sunMote)" />
  <g fill="#dfa74c">
    <circle cx="44" cy="40" r="1.6" fill-opacity="0.58" />
    <circle cx="164" cy="64" r="1.8" fill-opacity="0.52" />
    <circle cx="102" cy="122" r="1.4" fill-opacity="0.48" />
    <circle cx="212" cy="126" r="1.2" fill-opacity="0.44" />
  </g>
</svg>`;

  // 4. Cloudy / Mist drift tile (320x160 seamless horizontal airy waves)
  const tileCloudy = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160" width="320" height="160">
  <g fill="none" stroke="#7c98b3" stroke-linecap="round">
    <path d="M0,48 C80,32 160,64 240,48 C280,40 300,44 320,48" stroke-width="1" stroke-opacity="0.30" />
    <path d="M0,96 C80,112 160,80 240,96 C280,104 300,100 320,96" stroke-width="0.9" stroke-opacity="0.24" />
    <path d="M0,136 C80,124 160,148 240,136 C280,130 300,133 320,136" stroke-width="0.8" stroke-opacity="0.20" />
  </g>
  <ellipse cx="110" cy="68" rx="56" ry="14" fill="#8ca6bf" fill-opacity="0.10" />
  <ellipse cx="260" cy="116" rx="50" ry="12" fill="#8ca6bf" fill-opacity="0.09" />
</svg>`;

  // 5. Mist tile (320x160 serene horizontal ink haze bands)
  const tileMist = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160" width="320" height="160">
  <defs>
    <linearGradient id="mistBand" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7c9a9c" stop-opacity="0" />
      <stop offset="50%" stop-color="#7c9a9c" stop-opacity="0.20" />
      <stop offset="100%" stop-color="#7c9a9c" stop-opacity="0" />
    </linearGradient>
  </defs>
  <ellipse cx="160" cy="52" rx="140" ry="18" fill="url(#mistBand)" />
  <ellipse cx="160" cy="118" rx="150" ry="20" fill="url(#mistBand)" />
  <path d="M0,134 C80,122 240,146 320,134" fill="none" stroke="#7c9a9c" stroke-width="0.8" stroke-opacity="0.24" />
</svg>`;

  // 6. Storm tile (180x160 rain + soft twilight violet accents)
  const tileStorm = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 160" width="180" height="160">
  <g stroke="#8e7dc2" stroke-width="1" stroke-linecap="round" fill="none">
    <line x1="28" y1="10" x2="18" y2="44" stroke-opacity="0.42" />
    <line x1="92" y1="36" x2="81" y2="74" stroke-opacity="0.34" />
    <line x1="148" y1="16" x2="138" y2="52" stroke-opacity="0.40" />
    <line x1="56" y1="98" x2="45" y2="134" stroke-opacity="0.36" />
    <line x1="126" y1="108" x2="116" y2="144" stroke-opacity="0.32" />
  </g>
</svg>`;

  // 7. Summer Firefly tile (240x160 gentle glowing warm-gold & teal specks)
  const tileFirefly = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="240" height="160">
  <defs>
    <radialGradient id="ffGold" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#e8c166" stop-opacity="0.72" />
      <stop offset="45%" stop-color="#e8c166" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#e8c166" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="ffTeal" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#6ac2c4" stop-opacity="0.56" />
      <stop offset="100%" stop-color="#6ac2c4" stop-opacity="0" />
    </radialGradient>
  </defs>
  <circle cx="38" cy="48" r="11" fill="url(#ffGold)" />
  <circle cx="38" cy="48" r="1.7" fill="#f0cf7a" fill-opacity="0.82" />
  <circle cx="146" cy="34" r="9" fill="url(#ffTeal)" />
  <circle cx="146" cy="34" r="1.4" fill="#7fd4d6" fill-opacity="0.72" />
  <circle cx="198" cy="112" r="12" fill="url(#ffGold)" />
  <circle cx="198" cy="112" r="1.8" fill="#f0cf7a" fill-opacity="0.78" />
  <circle cx="92" cy="126" r="8" fill="url(#ffTeal)" />
  <circle cx="92" cy="126" r="1.3" fill="#7fd4d6" fill-opacity="0.68" />
</svg>`;

  // 8. Spotkit minimal architectural dot-grid tile (120x120)
  const tileMinimal = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <g stroke="#7a93a6" stroke-width="0.55" stroke-opacity="0.22" fill="none">
    <line x1="0" y1="60" x2="120" y2="60" />
    <line x1="60" y1="0" x2="60" y2="120" />
  </g>
  <circle cx="60" cy="60" r="1.6" fill="#7a93a6" fill-opacity="0.34" />
</svg>`;

  return {
    'tile-rain.svg': tileRain,
    'tile-snow.svg': tileSnow,
    'tile-clear.svg': tileClear,
    'tile-cloudy.svg': tileCloudy,
    'tile-mist.svg': tileMist,
    'tile-storm.svg': tileStorm,
    'tile-firefly.svg': tileFirefly,
    'tile-minimal.svg': tileMinimal
  };
}

/** Static subtle corner motifs for the Theme Home composer-motif option */
export function buildComposerMotifSvgs() {
  return {
    'composer-paper.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160" width="600" height="160">
  <g stroke="#a89984" stroke-width="0.6" stroke-opacity="0.22">
    <line x1="0" y1="32" x2="600" y2="32" />
    <line x1="0" y1="74" x2="600" y2="74" />
    <line x1="0" y1="116" x2="600" y2="116" />
  </g>
</svg>`,
    'composer-ripple.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160" width="600" height="160">
  <g fill="none" stroke="#5b98bf" stroke-width="0.9">
    <ellipse cx="524" cy="122" rx="48" ry="10" stroke-opacity="0.24" />
    <ellipse cx="524" cy="122" rx="24" ry="5" stroke-opacity="0.34" />
  </g>
</svg>`,
    'composer-grid.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160" width="600" height="160">
  <g fill="none" stroke="#7c98b0" stroke-width="0.6" stroke-opacity="0.24">
    <line x1="470" y1="0" x2="470" y2="160" />
    <line x1="530" y1="0" x2="530" y2="160" />
    <line x1="430" y1="80" x2="600" y2="80" />
    <circle cx="530" cy="80" r="10" stroke-opacity="0.32" />
  </g>
</svg>`,
    'composer-plum.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160" width="600" height="160">
  <path d="M600,136 C562,126 538,112 510,92" fill="none" stroke="#7d8f9e" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.32" />
  <circle cx="534" cy="108" r="3.4" fill="#c76977" fill-opacity="0.40" />
  <circle cx="514" cy="95" r="2.6" fill="#c76977" fill-opacity="0.36" />
</svg>`,
    'composer-willow.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160" width="600" height="160">
  <g fill="none" stroke="#5d9e7a" stroke-width="1" stroke-linecap="round" stroke-opacity="0.28">
    <path d="M550,0 Q556,50 540,112" />
    <path d="M574,0 Q578,42 568,88" />
  </g>
</svg>`,
    'composer-moon.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160" width="600" height="160">
  <circle cx="542" cy="112" r="22" fill="none" stroke="#cc924b" stroke-width="1" stroke-opacity="0.28" />
  <circle cx="510" cy="126" r="2" fill="#cc924b" fill-opacity="0.34" />
</svg>`
  };
}

export function buildSendIconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 18V6" />
  <path d="M6.5 11.5L12 6l5.5 5.5" />
</svg>`;
}

// Pure Node PNG encoder for square 512x512 plugin icon
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}
function encodeRgbaPng(width, height, pixelFn) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const off = y * stride;
    raw[off] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelFn(x, y, width, height);
      const p = off + 1 + x * 4;
      raw[p] = r;
      raw[p + 1] = g;
      raw[p + 2] = b;
      raw[p + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}
const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

export function writePluginIcon(pluginOutDir) {
  const pluginAssets = path.join(pluginOutDir, 'assets');
  fs.mkdirSync(pluginAssets, { recursive: true });
  const iconPng = encodeRgbaPng(512, 512, (x, y, w, h) => {
    const nx = x / w;
    const ny = y / h;
    let r = 24 + 16 * (1 - ny);
    let g = 33 + 26 * (1 - ny);
    let b = 43 + 34 * (1 - ny);

    // Centered glowing composer capsule icon
    const cx = Math.max(0, Math.abs(nx - 0.5) - 0.24);
    const cy = Math.max(0, Math.abs(ny - 0.54) - 0.10);
    const dc = Math.hypot(cx, cy);
    if (dc < 0.12) {
      const isEdge = Math.abs(dc - 0.112) < 0.008;
      if (isEdge) {
        r = 128; g = 186; b = 212;
      } else {
        const fill = 0.16;
        r = r * (1 - fill) + 235 * fill;
        g = g * (1 - fill) + 245 * fill;
        b = b * (1 - fill) + 252 * fill;
      }
    }
    // Top subtle aurora rail above the capsule
    if (Math.abs(ny - 0.428) < 0.008 && Math.abs(nx - 0.5) < 0.22) {
      const k = 1 - Math.abs(nx - 0.5) / 0.22;
      r = r * (1 - k) + 125 * k;
      g = g * (1 - k) + 194 * k;
      b = b * (1 - k) + 219 * k;
    }
    return [clamp(r), clamp(g), clamp(b), 255];
  });
  fs.writeFileSync(path.join(pluginAssets, 'icon.png'), iconPng);
}

export function writeThemeSvgAssets(themeOutDir) {
  const bgDir = path.join(themeOutDir, 'assets', 'backgrounds');
  const iconDir = path.join(themeOutDir, 'assets', 'icons');
  fs.mkdirSync(bgDir, { recursive: true });
  fs.mkdirSync(iconDir, { recursive: true });

  const svgs = {
    ...buildAnimatedTileSvgs(),
    ...buildComposerMotifSvgs()
  };
  for (const [name, content] of Object.entries(svgs)) {
    fs.writeFileSync(path.join(bgDir, name), content, 'utf8');
  }
  fs.writeFileSync(path.join(iconDir, 'ui-send.svg'), buildSendIconSvg(), 'utf8');
}
