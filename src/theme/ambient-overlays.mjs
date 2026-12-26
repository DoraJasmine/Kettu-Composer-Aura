/**
 * Layer 2 (`ambient`): Inner Composer Animated Background Effects Engine (v6.1)
 *
 * COMPLETELY DECOUPLED from Layer 1 (`backdrop`)!
 * Renders 100% transparent-background minimalist vector SVG particle tiles onto
 * `[data-kettu-region='composer'] .ui-ccc__write` (and Theme Home `.mx-tweak-mock__composer`),
 * using a spacious primary tile (`near`) + an ultra-sparse soft depth tile (`far`) so inner
 * motion is clearly visible at a glance yet airy, poetic, and never cluttered.
 *
 * In `composer-studio`, hot-switches live via 1-bit subpixel `@container style(--composer-send-fg: ...)`
 * (proven 100% reliable in Kettu Theme Home & live composer, zero contrast impact, frees `--composer-shadow`).
 */
import fs from 'node:fs';
import path from 'node:path';

export const STUDIO_AMBIENT_TOKEN_MAP = [
  {
    id: 'snowfall',
    lightSendFg: '#ffffff',
    darkSendFg: '#14171c',
    zh: '漫天飘雪 · 框内落雪',
    shortZh: '飘雪',
    en: 'Snowfall · Dual Flakes',
    shortEn: 'Snow',
    swatch: { light: '#5c9ee0', dark: '#9ad0ff' }
  },
  {
    id: 'sakura-fall',
    lightSendFg: '#fffffe',
    darkSendFg: '#14171d',
    zh: '落樱缤纷 · 框内花瓣',
    shortZh: '落樱',
    en: 'Sakura · Falling Petals',
    shortEn: 'Sakura',
    swatch: { light: '#e0789c', dark: '#f4a6c0' }
  },
  {
    id: 'rain-drops',
    lightSendFg: '#feffff',
    darkSendFg: '#14181c',
    zh: '细雨微澜 · 框内斜雨',
    shortZh: '细雨',
    en: 'Rain · Soft Streaks',
    shortEn: 'Rain',
    swatch: { light: '#4a86b8', dark: '#7ec0ee' }
  },
  {
    id: 'firefly-glow',
    lightSendFg: '#fffeff',
    darkSendFg: '#15171c',
    zh: '夏夜流萤 · 框内浮光',
    shortZh: '流萤',
    en: 'Firefly · Warm Glow',
    shortEn: 'Fireflies',
    swatch: { light: '#d69824', dark: '#f6d26a' }
  },
  {
    id: 'aurora-flow',
    lightSendFg: '#fdfeff',
    darkSendFg: '#13171c',
    zh: '极光流雾 · 框内柔彩',
    shortZh: '极光',
    en: 'Aurora · Mist Flow',
    shortEn: 'Aurora',
    swatch: { light: '#5a90ec', dark: '#86b6ff' }
  },
  {
    id: 'starlight',
    lightSendFg: '#fefdff',
    darkSendFg: '#14161c',
    zh: '星夜微闪 · 框内星芒',
    shortZh: '星芒',
    en: 'Starlight · Sparkle',
    shortEn: 'Stars',
    swatch: { light: '#6470c4', dark: '#a6b2f8' }
  },
  {
    id: 'pixel-rain',
    lightSendFg: '#fefffe',
    darkSendFg: '#15181c',
    zh: '像素细雨 · 复古雨点',
    shortZh: '像素雨',
    en: 'Pixel Rain · Lo-Fi',
    shortEn: 'Pixel Rain',
    swatch: { light: '#4482b4', dark: '#7cbae8' }
  },
  {
    id: 'none',
    lightSendFg: '#fdfefe',
    darkSendFg: '#13181c',
    zh: '关闭动效 · 仅留底纹',
    shortZh: '关',
    en: 'Off · Static Only',
    shortEn: 'Off',
    swatch: { light: '#cbd5e1', dark: '#334155' }
  }
];

function svgCrystal(cx, cy, r, color, op, detailed = false) {
  const parts = [];
  const sw = detailed ? '1.25' : '1.15';
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const dx = Math.cos(a) * r;
    const dy = Math.sin(a) * r;
    parts.push(
      `<line x1="${(cx - dx).toFixed(1)}" y1="${(cy - dy).toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${(cy + dy).toFixed(1)}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`
    );
    if (detailed) {
      const bx = Math.cos(a) * r * 0.62;
      const by = Math.sin(a) * r * 0.62;
      const tLen = r * 0.28;
      for (const sign of [-1, 1]) {
        const px = cx + sign * bx;
        const py = cy + sign * by;
        const a1 = a + (sign > 0 ? 0.62 : Math.PI - 0.62);
        const a2 = a + (sign > 0 ? -0.62 : Math.PI + 0.62);
        parts.push(
          `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px + Math.cos(a1) * tLen).toFixed(1)}" y2="${(py + Math.sin(a1) * tLen).toFixed(1)}" stroke="${color}" stroke-width="0.95" stroke-linecap="round" opacity="${(op * 0.86).toFixed(2)}"/>`,
          `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px + Math.cos(a2) * tLen).toFixed(1)}" y2="${(py + Math.sin(a2) * tLen).toFixed(1)}" stroke="${color}" stroke-width="0.95" stroke-linecap="round" opacity="${(op * 0.86).toFixed(2)}"/>`
        );
      }
    }
  }
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.22).toFixed(1)}" fill="${color}" opacity="${Math.min(1, op + 0.1).toFixed(2)}"/>`);
  return parts.join('');
}

/** Minimalist notched sakura petal silhouette (clean organic teardrop with delicate V-notch). */
function svgSakuraPetal(cx, cy, scale, rot, fill, highlight, stroke, op) {
  return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${scale})" opacity="${op}">
    <path d="M 0 -6.2 C 3.4 -4.6 4.4 -0.6 2.8 3.2 C 1.8 5.2 0.8 5.8 0 4.5 C -0.8 5.8 -1.8 5.2 -2.8 3.2 C -4.4 -0.6 -3.4 -4.6 0 -6.2 Z" fill="${fill}" stroke="${stroke}" stroke-width="0.65" stroke-linejoin="round"/>
    <path d="M -0.2 -3.8 C 1.1 -2.2 1.3 0.4 0.4 2.4" fill="none" stroke="${highlight}" stroke-width="0.8" stroke-linecap="round" opacity="0.65"/>
  </g>`;
}

function svgStar(cx, cy, r, fill, op) {
  const rIn = (r * 0.26).toFixed(1);
  const d = `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`;
  return `<path d="${d}" fill="${fill}" opacity="${op}"/><circle cx="${cx}" cy="${cy}" r="${rIn}" fill="${fill}" opacity="${Math.min(1, op + 0.14).toFixed(2)}"/>`;
}

/**
 * Render seamless tileable transparent SVG particle sheet (`280x150`) for Layer 2 inner motion.
 * `depth = 'near'`: crisp, sparse hero motifs clearly visible yet minimalist.
 * `depth = 'far'`: ultra-sparse, subtle background accents for gentle parallax depth without clutter.
 */
export function renderInnerAmbientTileSvg(effectId, mode = 'light', depth = 'near') {
  const isDark = mode === 'dark';
  const isFar = depth === 'far';

  if (effectId === 'snowfall') {
    const c1 = isDark ? '#bfe2ff' : '#5896d6';
    const c2 = isDark ? '#98ccfa' : '#78b0e6';
    if (isFar) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  <circle cx="52" cy="36" r="2.0" fill="${c2}" opacity="${isDark ? 0.36 : 0.32}"/>
  <circle cx="164" cy="24" r="1.7" fill="${c2}" opacity="${isDark ? 0.32 : 0.28}"/>
  <circle cx="242" cy="86" r="2.1" fill="${c2}" opacity="${isDark ? 0.36 : 0.32}"/>
  <circle cx="104" cy="118" r="1.8" fill="${c2}" opacity="${isDark ? 0.32 : 0.28}"/>
</svg>\n`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  ${svgCrystal(38, 28, 6.2, c1, isDark ? 0.68 : 0.56, true)}
  ${svgCrystal(154, 64, 5.0, c1, isDark ? 0.58 : 0.48, false)}
  ${svgCrystal(244, 34, 6.0, c1, isDark ? 0.66 : 0.54, true)}
  ${svgCrystal(92, 122, 5.2, c1, isDark ? 0.60 : 0.50, false)}
  <circle cx="110" cy="24" r="2.2" fill="${c2}" opacity="${isDark ? 0.52 : 0.44}"/>
  <circle cx="204" cy="108" r="2.4" fill="${c2}" opacity="${isDark ? 0.54 : 0.46}"/>
  <circle cx="22" cy="96" r="1.9" fill="${c2}" opacity="${isDark ? 0.46 : 0.38}"/>
</svg>\n`;
  }

  if (effectId === 'sakura-fall') {
    const fill = isDark ? '#f8aec8' : '#e67ea4';
    const hi = isDark ? '#ffe4ee' : '#ffd8e6';
    const stroke = isDark ? '#ffd0e2' : '#d2628c';
    if (isFar) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  ${svgSakuraPetal(74, 42, 0.72, 26, fill, hi, stroke, isDark ? 0.34 : 0.30)}
  ${svgSakuraPetal(198, 28, 0.68, -32, fill, hi, stroke, isDark ? 0.32 : 0.28)}
  ${svgSakuraPetal(138, 118, 0.74, 18, fill, hi, stroke, isDark ? 0.34 : 0.30)}
</svg>\n`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  ${svgSakuraPetal(38, 30, 1.05, -28, fill, hi, stroke, isDark ? 0.72 : 0.64)}
  ${svgSakuraPetal(132, 54, 0.92, 22, fill, hi, stroke, isDark ? 0.64 : 0.56)}
  ${svgSakuraPetal(232, 34, 1.12, -38, fill, hi, stroke, isDark ? 0.74 : 0.66)}
  ${svgSakuraPetal(84, 116, 0.96, 30, fill, hi, stroke, isDark ? 0.66 : 0.58)}
  ${svgSakuraPetal(194, 112, 1.00, -18, fill, hi, stroke, isDark ? 0.68 : 0.60)}
</svg>\n`;
  }

  if (effectId === 'rain-drops') {
    const c = isDark ? '#88c8fa' : '#4684bc';
    const gradId = `rg-${mode}-${depth}`;
    if (isFar) {
      const streaks = [
        [68, 24, 18], [186, 62, 16], [254, 102, 18]
      ]
        .map(([x, y, len]) => `<line x1="${x}" y1="${y}" x2="${(x - len * 0.26).toFixed(1)}" y2="${y + len}" stroke="url(#${gradId})" stroke-width="1.05" stroke-linecap="round" opacity="${isDark ? 0.36 : 0.32}"/>`)
        .join('\n  ');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  <defs><linearGradient id="${gradId}" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c}" stop-opacity="0"/><stop offset="100%" stop-color="${c}" stop-opacity="1"/></linearGradient></defs>
  ${streaks}
</svg>\n`;
    }
    const streaks = [
      [34, 14, 28, 0.64],
      [112, 42, 24, 0.56],
      [194, 18, 30, 0.66],
      [256, 54, 22, 0.54],
      [74, 96, 26, 0.60],
      [162, 100, 24, 0.58]
    ]
      .map(([x, y, len, op]) => {
        const finalOp = isDark ? Math.min(0.78, op + 0.08) : op;
        return `<line x1="${x}" y1="${y}" x2="${(x - len * 0.26).toFixed(1)}" y2="${y + len}" stroke="url(#${gradId})" stroke-width="1.45" stroke-linecap="round" opacity="${finalOp.toFixed(2)}"/>`;
      })
      .join('\n  ');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  <defs><linearGradient id="${gradId}" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c}" stop-opacity="0"/><stop offset="65%" stop-color="${c}" stop-opacity="0.78"/><stop offset="100%" stop-color="${c}" stop-opacity="1"/></linearGradient></defs>
  ${streaks}
</svg>\n`;
  }

  if (effectId === 'firefly-glow') {
    const core = isDark ? '#fff7c4' : '#d68c14';
    const halo = isDark ? '#f6d25a' : '#eab034';
    const gId = `fg-${mode}-${depth}`;
    const pts = isFar
      ? [[102, 34, 8.5], [228, 96, 8.0]]
      : [[46, 36, 12.0], [148, 28, 10.0], [238, 56, 13.0], [96, 114, 11.0], [198, 112, 10.5]];
    const circles = pts
      .map(([x, y, r]) => {
        const hOp = isFar ? (isDark ? 0.34 : 0.28) : (isDark ? 0.62 : 0.48);
        const cOp = isFar ? (isDark ? 0.52 : 0.44) : (isDark ? 0.90 : 0.78);
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${gId})" opacity="${hOp}"/><circle cx="${x}" cy="${y}" r="${(r * 0.22).toFixed(1)}" fill="${core}" opacity="${cOp}"/>`;
      })
      .join('\n  ');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  <defs>
    <radialGradient id="${gId}">
      <stop offset="0%" stop-color="${halo}" stop-opacity="0.92"/>
      <stop offset="48%" stop-color="${halo}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${halo}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${circles}
</svg>\n`;
  }

  if (effectId === 'starlight') {
    const s1 = isDark ? '#c8d4ff' : '#5866be';
    const s2 = isDark ? '#f4c6e6' : '#b26aa8';
    if (isFar) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  <circle cx="76" cy="36" r="1.6" fill="${s1}" opacity="${isDark ? 0.48 : 0.40}"/>
  <circle cx="186" cy="72" r="1.5" fill="${s2}" opacity="${isDark ? 0.46 : 0.38}"/>
  <circle cx="244" cy="124" r="1.6" fill="${s1}" opacity="${isDark ? 0.48 : 0.40}"/>
</svg>\n`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150">
  ${svgStar(42, 32, 6.8, s1, isDark ? 0.76 : 0.62)}
  ${svgStar(146, 52, 5.4, s2, isDark ? 0.68 : 0.56)}
  ${svgStar(238, 34, 7.2, s1, isDark ? 0.78 : 0.64)}
  ${svgStar(96, 116, 6.0, s1, isDark ? 0.70 : 0.58)}
  ${svgStar(202, 114, 5.8, s2, isDark ? 0.70 : 0.58)}
</svg>\n`;
  }

  // pixel-rain: crisp minimalist 3-step faded integer pixel droplets (shape-rendering: crispEdges)
  const p = isDark ? '#88c8fa' : '#4080b8';
  const pMid = isDark ? '#68aee8' : '#649ed0';
  const drops = isFar
    ? [[84, 34], [214, 88]]
    : [[34, 18], [116, 46], [198, 22], [254, 62], [74, 102], [164, 108]];
  const rects = drops
    .map(([x, y]) => {
      const opH = isFar ? (isDark ? 0.42 : 0.36) : (isDark ? 0.74 : 0.64);
      const opM = isFar ? (isDark ? 0.28 : 0.24) : (isDark ? 0.50 : 0.44);
      const opT = isFar ? (isDark ? 0.16 : 0.14) : (isDark ? 0.28 : 0.24);
      return `<rect x="${x}" y="${y}" width="2" height="3" fill="${pMid}" opacity="${opT}"/><rect x="${x}" y="${y + 3}" width="2" height="3" fill="${pMid}" opacity="${opM}"/><rect x="${x}" y="${y + 6}" width="2" height="3" fill="${p}" opacity="${opH}"/>`;
    })
    .join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 150" width="280" height="150" shape-rendering="crispEdges">
  ${rects}
</svg>\n`;
}

const TILE_BASED_AMBIENT_IDS = ['snowfall', 'sakura-fall', 'rain-drops', 'firefly-glow', 'starlight', 'pixel-rain'];

export function writeInnerAmbientAssets(themeOutDir, filterIds = null) {
  const dir = path.join(themeOutDir, 'assets', 'ambient');
  fs.mkdirSync(dir, { recursive: true });
  const ids = filterIds
    ? TILE_BASED_AMBIENT_IDS.filter((id) => filterIds.includes(id))
    : TILE_BASED_AMBIENT_IDS;

  for (const id of ids) {
    fs.writeFileSync(path.join(dir, `inner-${id}-light.svg`), renderInnerAmbientTileSvg(id, 'light', 'near'), 'utf8');
    fs.writeFileSync(path.join(dir, `inner-${id}-dark.svg`), renderInnerAmbientTileSvg(id, 'dark', 'near'), 'utf8');
    fs.writeFileSync(path.join(dir, `inner-${id}-far-light.svg`), renderInnerAmbientTileSvg(id, 'light', 'far'), 'utf8');
    fs.writeFileSync(path.join(dir, `inner-${id}-far-dark.svg`), renderInnerAmbientTileSvg(id, 'dark', 'far'), 'utf8');
  }
  return ids;
}

export function buildInnerAmbientKeyframesCss() {
  return `/* === Layer 2: Inner Animated Background Keyframes (Transparent over Layer 1 Static Backdrop) === */
@keyframes ca-inner-snow {
  0% { background-position: 0 0, 0px 0px, 110px -75px, var(--ca-l1-pos, center); }
  50% { background-position: 0 0, 18px 75px, 98px 0px, var(--ca-l1-pos, center); }
  100% { background-position: 0 0, 0px 150px, 110px 75px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-sakura {
  0% { background-position: 0 0, 0px 0px, 120px -75px, var(--ca-l1-pos, center); }
  100% { background-position: 0 0, -90px 150px, 60px 75px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-rain {
  0% { background-position: 0 0, 0px 0px, 130px -75px, var(--ca-l1-pos, center); }
  100% { background-position: 0 0, -39px 150px, 91px 75px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-firefly {
  0%, 100% { background-position: 0 0, 0px 0px, 110px 45px, var(--ca-l1-pos, center); }
  50% { background-position: 0 0, 28px -20px, 84px 20px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-aurora {
  0%, 100% { background-position: 0 0, 0% 50%, 100% 50%, var(--ca-l1-pos, center); }
  50% { background-position: 0 0, 100% 50%, 0% 50%, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-star {
  0%, 100% { background-position: 0 0, 0px 0px, 130px 65px, var(--ca-l1-pos, center); }
  50% { background-position: 0 0, -18px -12px, 146px 52px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-pixel-rain {
  0% { background-position: 0 0, 0px 0px, 130px -75px, var(--ca-l1-pos, center); }
  100% { background-position: 0 0, 0px 150px, 130px 75px, var(--ca-l1-pos, center); }
}`;
}

/**
 * Generate the inner CSS variable declarations for a single Layer 2 `ambient` effect
 * (orthogonally layered above Layer 1 `--ca-l1-img` on `.ui-ccc__write`).
 */
export function buildInnerAmbientRuleBody(effectId, selectorPrefix = '') {
  if (!effectId || effectId === 'none' || effectId === 'off') return '';

  const selLight = `${selectorPrefix}[data-kettu-region='composer'] .ui-ccc__write,
${selectorPrefix}.mx-tweak-stage .mx-tweak-mock__composer`;
  const selDark = `${selectorPrefix}html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write,
${selectorPrefix}.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer`;

  if (effectId === 'aurora-flow') {
    return `${selLight} {
  --ca-l2-img-a: radial-gradient(ellipse 68% 88% at 22% 24%, rgb(78 142 246 / 20%) 0%, transparent 72%);
  --ca-l2-img-b: radial-gradient(ellipse 66% 84% at 80% 78%, rgb(58 196 164 / 17%) 0%, transparent 72%);
  --ca-l2-size-a: 185% 185%;
  --ca-l2-size-b: 185% 185%;
  animation: ca-inner-aurora calc(11s * var(--ca-motion)) ease-in-out infinite;
}
${selDark} {
  --ca-l2-img-a: radial-gradient(ellipse 68% 88% at 22% 24%, rgb(104 168 255 / 26%) 0%, transparent 72%);
  --ca-l2-img-b: radial-gradient(ellipse 66% 84% at 80% 78%, rgb(84 214 178 / 22%) 0%, transparent 72%);
}`;
  }

  const animMap = {
    snowfall: { name: 'ca-inner-snow', sec: 9.6, sizeA: '280px 150px', sizeB: '280px 150px', timing: 'linear' },
    'sakura-fall': { name: 'ca-inner-sakura', sec: 10.2, sizeA: '280px 150px', sizeB: '280px 150px', timing: 'linear' },
    'rain-drops': { name: 'ca-inner-rain', sec: 3.4, sizeA: '280px 150px', sizeB: '280px 150px', timing: 'linear' },
    'firefly-glow': { name: 'ca-inner-firefly', sec: 9.8, sizeA: '280px 150px', sizeB: '280px 150px', timing: 'ease-in-out' },
    starlight: { name: 'ca-inner-star', sec: 10.5, sizeA: '280px 150px', sizeB: '280px 150px', timing: 'ease-in-out' },
    'pixel-rain': { name: 'ca-inner-pixel-rain', sec: 3.8, sizeA: '280px 150px', sizeB: '280px 150px', timing: 'linear' }
  };

  const cfg = animMap[effectId];
  if (!cfg) return '';

  return `${selLight} {
  --ca-l2-img-a: url('assets/ambient/inner-${effectId}-light.svg');
  --ca-l2-img-b: url('assets/ambient/inner-${effectId}-far-light.svg');
  --ca-l2-size-a: ${cfg.sizeA};
  --ca-l2-size-b: ${cfg.sizeB};
  animation: ${cfg.name} calc(${cfg.sec}s * var(--ca-motion)) ${cfg.timing} infinite;
}
${selDark} {
  --ca-l2-img-a: url('assets/ambient/inner-${effectId}-dark.svg');
  --ca-l2-img-b: url('assets/ambient/inner-${effectId}-far-dark.svg');
}`;
}

/**
 * Pure-CSS zero-asset fallback for Third-Party Theme Custom CSS export (no external SVG files needed!).
 */
export function buildPureCssInnerAmbientFallback(effectId) {
  if (!effectId || effectId === 'none' || effectId === 'off') return '';
  if (effectId === 'aurora-flow') {
    return `${buildInnerAmbientKeyframesCss()}\n${buildInnerAmbientRuleBody('aurora-flow')}`;
  }
  const dotColors = {
    snowfall: { l: '88 150 214', d: '188 224 255', anim: 'ca-inner-snow', sec: 9.2 },
    'sakura-fall': { l: '226 122 162', d: '248 176 202', anim: 'ca-inner-sakura', sec: 9.8 },
    'rain-drops': { l: '70 132 188', d: '142 200 246', anim: 'ca-inner-rain', sec: 3.4 },
    'firefly-glow': { l: '214 148 30', d: '248 216 104', anim: 'ca-inner-firefly', sec: 9.6 },
    starlight: { l: '92 104 194', d: '184 196 255', anim: 'ca-inner-star', sec: 10.5 },
    'pixel-rain': { l: '64 128 184', d: '136 198 248', anim: 'ca-inner-pixel-rain', sec: 3.8 }
  };
  const c = dotColors[effectId] || dotColors.snowfall;
  return `${buildInnerAmbientKeyframesCss()}
[data-kettu-region='composer'] .ui-ccc__write {
  background-image:
    radial-gradient(circle 2.4px at 18% 24%, rgb(${c.l} / 56%) 0%, transparent 100%),
    radial-gradient(circle 1.8px at 54% 62%, rgb(${c.l} / 46%) 0%, transparent 100%),
    radial-gradient(circle 2.6px at 82% 36%, rgb(${c.l} / 58%) 0%, transparent 100%),
    radial-gradient(circle 1.8px at 36% 84%, rgb(${c.l} / 44%) 0%, transparent 100%);
  background-size: 260px 150px;
  background-repeat: repeat;
  animation: ${c.anim} calc(${c.sec}s * var(--ca-motion)) linear infinite;
}
html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write {
  background-image:
    radial-gradient(circle 2.4px at 18% 24%, rgb(${c.d} / 64%) 0%, transparent 100%),
    radial-gradient(circle 1.8px at 54% 62%, rgb(${c.d} / 52%) 0%, transparent 100%),
    radial-gradient(circle 2.6px at 82% 36%, rgb(${c.d} / 66%) 0%, transparent 100%),
    radial-gradient(circle 1.8px at 36% 84%, rgb(${c.d} / 50%) 0%, transparent 100%);
}`;
}
