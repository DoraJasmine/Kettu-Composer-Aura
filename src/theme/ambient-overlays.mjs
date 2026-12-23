/**
 * Layer 2 (`ambient`): Inner Composer Animated Background Effects Engine (v6.0)
 *
 * COMPLETELY DECOUPLED from Layer 1 (`backdrop`)!
 * Renders 100% transparent-background vector SVG particle/shader tiles onto
 * `[data-kettu-region='composer'] .ui-ccc__write` (and Theme Home `.mx-tweak-mock__composer`),
 * allowing users to freely combine ANY static backdrop (e.g. Winter Snowfield) with
 * ANY inner animated effect (e.g. Falling Snowflakes inside the input box)!
 *
 * In `composer-studio`, hot-switches live via `@container style(--composer-shadow: ...)`.
 */
import fs from 'node:fs';
import path from 'node:path';

export const STUDIO_AMBIENT_TOKEN_MAP = [
  {
    id: 'snowfall',
    shadowToken: '0 1px 1px rgb(0 0 0 / 1%)',
    zh: '漫天飘雪（框内双层景深落雪）',
    en: 'Inner Snowfall (Dual-Depth Flakes)',
    swatch: { light: '#6aa6e2', dark: '#9ad0ff' }
  },
  {
    id: 'sakura-fall',
    shadowToken: '0 1px 2px rgb(0 0 0 / 1%)',
    zh: '落樱缤纷（框内柔粉花瓣缓飘）',
    en: 'Inner Falling Sakura Petals',
    swatch: { light: '#de82a0', dark: '#f4a6c0' }
  },
  {
    id: 'rain-drops',
    shadowToken: '0 1px 3px rgb(0 0 0 / 1%)',
    zh: '细雨微澜（框内轻柔斜雨丝）',
    en: 'Inner Gentle Rain Streaks',
    swatch: { light: '#4e8ab8', dark: '#7ec0ee' }
  },
  {
    id: 'firefly-glow',
    shadowToken: '0 1px 4px rgb(0 0 0 / 1%)',
    zh: '夏夜流萤（框内暖金微光浮游）',
    en: 'Inner Floating Fireflies',
    swatch: { light: '#d4a238', dark: '#f6d26a' }
  },
  {
    id: 'aurora-flow',
    shadowToken: '0 1px 5px rgb(0 0 0 / 1%)',
    zh: '极光流雾（框内柔彩流光呼吸）',
    en: 'Inner Aurora Mist Flow',
    swatch: { light: '#6094ec', dark: '#86b6ff' }
  },
  {
    id: 'starlight',
    shadowToken: '0 1px 6px rgb(0 0 0 / 1%)',
    zh: '星夜微闪（框内星芒轻盈闪烁）',
    en: 'Inner Twinkling Starlight',
    swatch: { light: '#6c74c2', dark: '#a6b2f8' }
  },
  {
    id: 'pixel-rain',
    shadowToken: '0 1px 7px rgb(0 0 0 / 1%)',
    zh: '像素细雨（框内复古像素雨点）',
    en: 'Inner Cozy Pixel Rain',
    swatch: { light: '#4886b2', dark: '#7cbae8' }
  },
  {
    id: 'none',
    shadowToken: 'none',
    zh: '关闭框内动态效果（仅保留静态底纹）',
    en: 'Off (Static Backdrop Only)',
    swatch: { light: '#cbd5e1', dark: '#334155' }
  }
];

function svgCrystal(cx, cy, r, color, op) {
  const lines = [];
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const dx = Math.cos(a) * r;
    const dy = Math.sin(a) * r;
    lines.push(`<line x1="${(cx - dx).toFixed(1)}" y1="${(cy - dy).toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${(cy + dy).toFixed(1)}" stroke="${color}" stroke-width="1.05" stroke-linecap="round" opacity="${op}"/>`);
  }
  lines.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.28).toFixed(1)}" fill="${color}" opacity="${op}"/>`);
  return lines.join('');
}

function svgPetal(cx, cy, rx, ry, rot, fill, stroke, op) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${fill}" stroke="${stroke}" stroke-width="0.55" opacity="${op}"/>`;
}

function svgStar(cx, cy, r, fill, op) {
  const rIn = (r * 0.34).toFixed(1);
  const d = `M ${cx} ${cy - r} L ${cx + Number(rIn)} ${cy - Number(rIn)} L ${cx + r} ${cy} L ${cx + Number(rIn)} ${cy + Number(rIn)} L ${cx} ${cy + r} L ${cx - Number(rIn)} ${cy + Number(rIn)} L ${cx - r} ${cy} L ${cx - Number(rIn)} ${cy - Number(rIn)} Z`;
  return `<path d="${d}" fill="${fill}" opacity="${op}"/>`;
}

/**
 * Render seamless tileable transparent SVG particle sheet (`240x140`) for Layer 2 inner motion.
 */
export function renderInnerAmbientTileSvg(effectId, mode = 'light') {
  const isDark = mode === 'dark';

  if (effectId === 'snowfall') {
    const c1 = isDark ? '#d8ecff' : '#8cbce8';
    const c2 = isDark ? '#a8d4ff' : '#a4ccf0';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140" width="240" height="140">
  ${svgCrystal(28, 22, 3.8, c1, isDark ? 0.42 : 0.28)}
  ${svgCrystal(114, 58, 3.2, c1, isDark ? 0.36 : 0.24)}
  ${svgCrystal(196, 30, 4.0, c1, isDark ? 0.44 : 0.30)}
  ${svgCrystal(72, 112, 3.4, c1, isDark ? 0.38 : 0.25)}
  ${svgCrystal(168, 102, 3.6, c1, isDark ? 0.40 : 0.26)}
  <circle cx="62" cy="34" r="1.7" fill="${c2}" opacity="${isDark ? 0.38 : 0.24}"/>
  <circle cx="148" cy="18" r="1.4" fill="${c2}" opacity="${isDark ? 0.32 : 0.20}"/>
  <circle cx="222" cy="78" r="1.8" fill="${c2}" opacity="${isDark ? 0.38 : 0.25}"/>
  <circle cx="20" cy="86" r="1.5" fill="${c2}" opacity="${isDark ? 0.32 : 0.20}"/>
  <circle cx="132" cy="126" r="1.6" fill="${c2}" opacity="${isDark ? 0.34 : 0.22}"/>
  <circle cx="208" cy="124" r="1.3" fill="${c2}" opacity="${isDark ? 0.30 : 0.18}"/>
</svg>\n`;
  }

  if (effectId === 'sakura-fall') {
    const fill = isDark ? '#f7b2ca' : '#e688a8';
    const stroke = isDark ? '#ffd6e5' : '#d46e92';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140" width="240" height="140">
  ${svgPetal(32, 24, 4.8, 2.5, -24, fill, stroke, isDark ? 0.52 : 0.46)}
  ${svgPetal(108, 46, 4.0, 2.1, 18, fill, stroke, isDark ? 0.44 : 0.40)}
  ${svgPetal(188, 28, 5.2, 2.6, -34, fill, stroke, isDark ? 0.54 : 0.48)}
  ${svgPetal(64, 96, 4.4, 2.3, 28, fill, stroke, isDark ? 0.46 : 0.42)}
  ${svgPetal(154, 108, 4.8, 2.4, -18, fill, stroke, isDark ? 0.50 : 0.44)}
  ${svgPetal(220, 84, 3.8, 2.0, 22, fill, stroke, isDark ? 0.42 : 0.38)}
</svg>\n`;
  }

  if (effectId === 'rain-drops') {
    const c = isDark ? '#8ec8f6' : '#5290c4';
    const streaks = [
      [26, 12], [78, 38], [134, 16], [192, 44], [52, 88], [112, 98], [168, 82], [222, 104]
    ]
      .map(([x, y], idx) => {
        const len = idx % 2 === 0 ? 15 : 11;
        const op = isDark ? (idx % 2 === 0 ? 0.46 : 0.34) : (idx % 2 === 0 ? 0.40 : 0.30);
        return `<line x1="${x}" y1="${y}" x2="${x - 4}" y2="${y + len}" stroke="${c}" stroke-width="1.15" stroke-linecap="round" opacity="${op}"/>`;
      })
      .join('\n  ');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140" width="240" height="140">
  ${streaks}
</svg>\n`;
  }

  if (effectId === 'firefly-glow') {
    const core = isDark ? '#fff4b8' : '#e6a820';
    const halo = isDark ? '#f4cf58' : '#f0be42';
    const pts = [
      [38, 32, 5.5], [118, 24, 4.5], [196, 48, 6.0], [74, 104, 5.0], [164, 96, 5.5], [220, 118, 4.2]
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="${halo}" opacity="${isDark ? 0.24 : 0.22}"/><circle cx="${x}" cy="${y}" r="${(r * 0.38).toFixed(1)}" fill="${core}" opacity="${isDark ? 0.72 : 0.62}"/>`
      )
      .join('\n  ');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140" width="240" height="140">
  ${pts}
</svg>\n`;
  }

  if (effectId === 'starlight') {
    const s1 = isDark ? '#c8d2ff' : '#6c78c8';
    const s2 = isDark ? '#f4c8e8' : '#b87ab0';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140" width="240" height="140">
  ${svgStar(34, 26, 4.2, s1, isDark ? 0.60 : 0.48)}
  ${svgStar(126, 44, 3.4, s2, isDark ? 0.52 : 0.42)}
  ${svgStar(198, 28, 4.5, s1, isDark ? 0.62 : 0.50)}
  ${svgStar(76, 104, 3.8, s1, isDark ? 0.54 : 0.44)}
  ${svgStar(172, 98, 4.0, s2, isDark ? 0.56 : 0.46)}
  <circle cx="88" cy="22" r="1.2" fill="${s1}" opacity="0.44"/>
  <circle cx="156" cy="68" r="1.3" fill="${s1}" opacity="0.44"/>
  <circle cx="222" cy="112" r="1.2" fill="${s2}" opacity="0.42"/>
</svg>\n`;
  }

  // pixel-rain: crisp integer 2x6 pixel blocks
  const p = isDark ? '#88c6f8' : '#4a88bc';
  const drops = [
    [24, 14], [68, 44], [116, 20], [164, 52], [212, 26], [44, 96], [96, 108], [146, 88], [194, 114]
  ]
    .map(([x, y], i) => `<rect x="${x}" y="${y}" width="2" height="${i % 2 === 0 ? 7 : 5}" fill="${p}" opacity="${isDark ? 0.48 : 0.40}"/>`)
    .join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140" width="240" height="140" shape-rendering="crispEdges">
  ${drops}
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
    fs.writeFileSync(path.join(dir, `inner-${id}-light.svg`), renderInnerAmbientTileSvg(id, 'light'), 'utf8');
    fs.writeFileSync(path.join(dir, `inner-${id}-dark.svg`), renderInnerAmbientTileSvg(id, 'dark'), 'utf8');
  }
  return ids;
}

export function buildInnerAmbientKeyframesCss() {
  return `/* === Layer 2: Inner Animated Background Keyframes (Transparent over Layer 1 Static Backdrop) === */
@keyframes ca-inner-snow {
  0% { background-position: 0px 0px, 90px -70px, var(--ca-l1-pos, center); }
  50% { background-position: 18px 70px, 76px 0px, var(--ca-l1-pos, center); }
  100% { background-position: 0px 140px, 90px 70px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-sakura {
  0% { background-position: 0px 0px, 110px -70px, var(--ca-l1-pos, center); }
  100% { background-position: -80px 140px, 50px 70px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-rain {
  0% { background-position: 0px 0px, 120px -70px, var(--ca-l1-pos, center); }
  100% { background-position: -36px 140px, 92px 70px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-firefly {
  0%, 100% { background-position: 0px 0px, 100px 40px, var(--ca-l1-pos, center); }
  50% { background-position: 26px -22px, 76px 18px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-aurora {
  0%, 100% { background-position: 0% 50%, 100% 50%, var(--ca-l1-pos, center); }
  50% { background-position: 100% 50%, 0% 50%, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-star {
  0%, 100% { background-position: 0px 0px, 120px 60px, var(--ca-l1-pos, center); }
  50% { background-position: -18px -12px, 134px 48px, var(--ca-l1-pos, center); }
}

@keyframes ca-inner-pixel-rain {
  0% { background-position: 0px 0px, 120px -70px, var(--ca-l1-pos, center); }
  100% { background-position: 0px 140px, 120px 70px, var(--ca-l1-pos, center); }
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
  --ca-l2-img-a: radial-gradient(ellipse 68% 85% at 22% 20%, rgb(86 148 246 / 10%) 0%, transparent 72%);
  --ca-l2-img-b: radial-gradient(ellipse 65% 80% at 82% 80%, rgb(72 198 164 / 9%) 0%, transparent 72%);
  --ca-l2-size-a: 185% 185%;
  --ca-l2-size-b: 185% 185%;
  animation: ca-inner-aurora calc(11s * var(--ca-motion)) ease-in-out infinite;
}
${selDark} {
  --ca-l2-img-a: radial-gradient(ellipse 68% 85% at 22% 20%, rgb(104 168 255 / 16%) 0%, transparent 72%);
  --ca-l2-img-b: radial-gradient(ellipse 65% 80% at 82% 80%, rgb(84 214 178 / 14%) 0%, transparent 72%);
}`;
  }

  const animMap = {
    snowfall: { name: 'ca-inner-snow', sec: 9.2, sizeA: '240px 140px', sizeB: '180px 105px', timing: 'linear' },
    'sakura-fall': { name: 'ca-inner-sakura', sec: 9.6, sizeA: '240px 140px', sizeB: '190px 110px', timing: 'linear' },
    'rain-drops': { name: 'ca-inner-rain', sec: 3.6, sizeA: '240px 140px', sizeB: '180px 105px', timing: 'linear' },
    'firefly-glow': { name: 'ca-inner-firefly', sec: 9.8, sizeA: '240px 140px', sizeB: '190px 110px', timing: 'ease-in-out' },
    starlight: { name: 'ca-inner-star', sec: 10.5, sizeA: '240px 140px', sizeB: '185px 108px', timing: 'ease-in-out' },
    'pixel-rain': { name: 'ca-inner-pixel-rain', sec: 4.0, sizeA: '240px 140px', sizeB: '240px 140px', timing: 'linear' }
  };

  const cfg = animMap[effectId];
  if (!cfg) return '';

  return `${selLight} {
  --ca-l2-img-a: url('assets/ambient/inner-${effectId}-light.svg');
  --ca-l2-img-b: url('assets/ambient/inner-${effectId}-light.svg');
  --ca-l2-size-a: ${cfg.sizeA};
  --ca-l2-size-b: ${cfg.sizeB};
  animation: ${cfg.name} calc(${cfg.sec}s * var(--ca-motion)) ${cfg.timing} infinite;
}
${selDark} {
  --ca-l2-img-a: url('assets/ambient/inner-${effectId}-dark.svg');
  --ca-l2-img-b: url('assets/ambient/inner-${effectId}-dark.svg');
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
    snowfall: { l: '110 162 222', d: '188 224 255', anim: 'ca-inner-snow', sec: 8.5 },
    'sakura-fall': { l: '226 136 168', d: '248 176 202', anim: 'ca-inner-sakura', sec: 9.2 },
    'rain-drops': { l: '84 148 202', d: '142 200 246', anim: 'ca-inner-rain', sec: 3.4 },
    'firefly-glow': { l: '224 172 48', d: '248 216 104', anim: 'ca-inner-firefly', sec: 9.6 },
    starlight: { l: '116 126 206', d: '184 196 255', anim: 'ca-inner-star', sec: 10.5 },
    'pixel-rain': { l: '78 140 192', d: '136 198 248', anim: 'ca-inner-pixel-rain', sec: 3.8 }
  };
  const c = dotColors[effectId] || dotColors.snowfall;
  return `${buildInnerAmbientKeyframesCss()}
[data-kettu-region='composer'] .ui-ccc__write {
  background-image:
    radial-gradient(circle 2px at 18% 24%, rgb(${c.l} / 42%) 0%, transparent 100%),
    radial-gradient(circle 1.6px at 54% 62%, rgb(${c.l} / 34%) 0%, transparent 100%),
    radial-gradient(circle 2.2px at 82% 36%, rgb(${c.l} / 44%) 0%, transparent 100%),
    radial-gradient(circle 1.5px at 36% 84%, rgb(${c.l} / 32%) 0%, transparent 100%);
  background-size: 220px 140px;
  background-repeat: repeat;
  animation: ${c.anim} calc(${c.sec}s * var(--ca-motion)) linear infinite;
}
html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write {
  background-image:
    radial-gradient(circle 2px at 18% 24%, rgb(${c.d} / 48%) 0%, transparent 100%),
    radial-gradient(circle 1.6px at 54% 62%, rgb(${c.d} / 38%) 0%, transparent 100%),
    radial-gradient(circle 2.2px at 82% 36%, rgb(${c.d} / 50%) 0%, transparent 100%),
    radial-gradient(circle 1.5px at 36% 84%, rgb(${c.d} / 36%) 0%, transparent 100%);
}`;
}
