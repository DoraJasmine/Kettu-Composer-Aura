/**
 * Layer 5: Outer Composer Coverage & Multi-Directional Outer Particles (`perimeter`)
 *
 * Mounts strictly OUTSIDE `.ui-ccc__write` so it NEVER collides with:
 *   - Layer 1 (`backgrounds.composer` static scenic backdrop)
 *   - Layer 2 (`.ui-ccc__write` inner transparent animated particle/aurora background)
 *   - Layer 3 (`.ui-ccc__write::after` 4-state responsive border beam)
 *   - Layer 4 (`.ui-ccc__write::before` 4-state pixel companion sprite)
 *
 * Mounted outer pseudo-elements (all `pointer-events: none`):
 *   - Cap (when `hasCap`): `[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before`
 *   - Top Outer Particles: `[data-kettu-region='composer'] .ui-ccc::before`
 *   - Side / 360° Surround Outer Particles: `[data-kettu-region='composer'] .ui-ccc::after`
 *
 * 100% compliant with Kettu's `theme-css.ts` CSS allowlist:
 *   - ZERO external URLs, ZERO `attr()`, ZERO non-empty `content`
 *   - Package-relative `url('assets/perimeter/...')`, `@keyframes`, `@media`, `@container style(...)`
 */

import fs from 'node:fs';
import path from 'node:path';

export const STUDIO_PERIMETER_TOKEN_MAP = [
  {
    id: 'snow-crown',
    value: 'snow-crown',
    easingToken: 'cubic-bezier(0.22, 1, 0.36, 1)',
    hasCap: true,
    surround360: false,
    zh: '冬日覆雪落雪（立体厚雪覆顶 + 上方与两侧飘雪）',
    en: 'Winter Snow Crown & Snowfall',
    swatch: { light: '#7cb2e8', dark: '#a8d6ff' }
  },
  {
    id: 'sakura-eave',
    value: 'sakura-eave',
    easingToken: 'cubic-bezier(0.22, 1, 0.35, 1)',
    hasCap: true,
    surround360: false,
    zh: '春樱覆檐飘瓣（框顶柔粉积瓣 + 上方与两侧飘樱）',
    en: 'Spring Sakura Eave & Drifting Petals',
    swatch: { light: '#e288a6', dark: '#f6aec6' }
  },
  {
    id: 'firefly-surround',
    value: 'firefly-surround',
    easingToken: 'cubic-bezier(0.22, 1, 0.37, 1)',
    hasCap: false,
    surround360: true,
    zh: '夏夜四周流萤（框外上左右下 360° 萤火游弋）',
    en: '360° Orbiting Summer Fireflies',
    swatch: { light: '#d8a638', dark: '#f6d46c' }
  },
  {
    id: 'rain-eave',
    value: 'rain-eave',
    easingToken: 'cubic-bezier(0.21, 1, 0.36, 1)',
    hasCap: true,
    surround360: false,
    zh: '雨夜檐露滴落（框顶晶莹水珠 + 檐外雨滴滑落）',
    en: 'Rain Dew Eave & Falling Droplets',
    swatch: { light: '#5492c2', dark: '#88c6f4' }
  },
  {
    id: 'stardust-orbit',
    value: 'stardust-orbit',
    easingToken: 'cubic-bezier(0.23, 1, 0.36, 1)',
    hasCap: false,
    surround360: true,
    zh: '星尘光晕环绕（框外四周星芒轻盈悬浮闪烁）',
    en: '360° Floating Stardust Halo',
    swatch: { light: '#767ec8', dark: '#b0baff' }
  },
  {
    id: 'none',
    value: 'none',
    easingToken: 'cubic-bezier(0.24, 1, 0.36, 1)',
    hasCap: false,
    surround360: false,
    zh: '关闭外围覆盖与粒子（收敛于框内）',
    en: 'Off (No Outer Particles)',
    swatch: { light: '#cbd5e1', dark: '#334155' }
  }
];

const PERIMETER_DESCRIPTIONS = {
  'snow-crown': '立体多层积雪柔覆框顶与双肩，六瓣雪花与轻雪在框外上方与左右两侧静静飘落。',
  'sakura-eave': '柔粉樱瓣与小朵春樱轻覆输入框顶檐，樱瓣沿上方与左右外侧轻盈拂落。',
  'firefly-surround': '暖金与森青萤火在输入框外侧上、右、下、左 360° 环绕游弋，框内完全通透无遮挡。',
  'rain-eave': '晶莹水膜与悬垂露珠凝结于框顶檐边，斜织细雨在上方与框外两侧静谧滑落。',
  'stardust-orbit': '柔和星芒与微光星尘在输入框外围 360° 环带轻盈悬浮闪烁，不侵入输入区域。',
  none: '关闭所有框外覆盖层与外围粒子，视觉完全收敛在输入框内部。'
};

export const BUILTIN_PERIMETER_PACKS = STUDIO_PERIMETER_TOKEN_MAP.map((item) => ({
  id: item.id,
  slot: 'perimeter',
  source: 'builtin',
  name: { 'zh-CN': item.zh, en: item.en },
  description: PERIMETER_DESCRIPTIONS[item.id] || item.zh,
  perimeter: {
    kind: item.id === 'none' ? 'none' : 'builtin-perimeter',
    presetId: item.id,
    hasCap: item.hasCap,
    surround360: item.surround360
  }
}));

export function getBuiltinPerimeterPack(id) {
  return BUILTIN_PERIMETER_PACKS.find((p) => p.id === id) || null;
}

export function getStudioPerimeterToken(id) {
  return STUDIO_PERIMETER_TOKEN_MAP.find((p) => p.id === id) || null;
}

/**
 * Pure-CSS metadata catalog (zero `url(...)`, zero `node:fs` dependency)
 * so third-party Custom CSS exporters & QuickJS bundles can mirror Layer 5 cleanly.
 */
export const PERIMETER_PURE_CSS_CATALOG = {
  'snow-crown': {
    hasCap: true,
    surround360: false,
    topDurationSec: 9.2,
    sideDurationSec: 10.8,
    timing: 'linear',
    capLight: 'linear-gradient(180deg, rgb(255 255 255 / 96%) 0%, rgb(228 240 253 / 92%) 56%, rgb(186 215 246 / 82%) 100%)',
    capDark: 'linear-gradient(180deg, rgb(242 248 255 / 92%) 0%, rgb(184 218 252 / 86%) 56%, rgb(126 180 234 / 76%) 100%)',
    capBorderLight: 'rgb(122 174 226 / 74%)',
    capBorderDark: 'rgb(158 208 255 / 68%)',
    dotsLight: ['rgb(92 150 208 / 86%)', 'rgb(124 178 232 / 74%)', 'rgb(148 196 244 / 68%)'],
    dotsDark: ['rgb(220 240 255 / 90%)', 'rgb(166 212 255 / 78%)', 'rgb(198 228 255 / 72%)']
  },
  'sakura-eave': {
    hasCap: true,
    surround360: false,
    topDurationSec: 10.4,
    sideDurationSec: 11.8,
    timing: 'linear',
    capLight: 'linear-gradient(180deg, rgb(255 236 243 / 94%) 0%, rgb(246 202 218 / 88%) 58%, rgb(226 146 176 / 74%) 100%)',
    capDark: 'linear-gradient(180deg, rgb(255 220 234 / 88%) 0%, rgb(242 170 198 / 80%) 58%, rgb(214 128 162 / 68%) 100%)',
    capBorderLight: 'rgb(218 124 156 / 72%)',
    capBorderDark: 'rgb(246 174 198 / 68%)',
    dotsLight: ['rgb(226 122 158 / 84%)', 'rgb(242 162 190 / 76%)', 'rgb(212 108 146 / 68%)'],
    dotsDark: ['rgb(255 186 212 / 88%)', 'rgb(248 156 190 / 78%)', 'rgb(255 214 228 / 72%)']
  },
  'firefly-surround': {
    hasCap: false,
    surround360: true,
    topDurationSec: 9.8,
    sideDurationSec: 11.6,
    timing: 'ease-in-out',
    dotsLight: ['rgb(216 166 56 / 90%)', 'rgb(138 194 94 / 76%)', 'rgb(236 188 76 / 84%)'],
    dotsDark: ['rgb(252 220 112 / 94%)', 'rgb(166 238 134 / 82%)', 'rgb(255 234 156 / 88%)']
  },
  'rain-eave': {
    hasCap: true,
    surround360: false,
    topDurationSec: 4.4,
    sideDurationSec: 5.0,
    timing: 'linear',
    capLight: 'linear-gradient(180deg, rgb(224 244 255 / 86%) 0%, rgb(156 208 242 / 78%) 58%, rgb(96 164 214 / 68%) 100%)',
    capDark: 'linear-gradient(180deg, rgb(186 230 255 / 80%) 0%, rgb(120 188 236 / 70%) 58%, rgb(78 148 202 / 60%) 100%)',
    capBorderLight: 'rgb(84 146 194 / 72%)',
    capBorderDark: 'rgb(136 198 244 / 68%)',
    dotsLight: ['rgb(74 138 192 / 84%)', 'rgb(104 168 218 / 74%)', 'rgb(64 128 180 / 68%)'],
    dotsDark: ['rgb(154 214 255 / 88%)', 'rgb(122 192 246 / 78%)', 'rgb(186 230 255 / 72%)']
  },
  'stardust-orbit': {
    hasCap: false,
    surround360: true,
    topDurationSec: 10.6,
    sideDurationSec: 12.4,
    timing: 'ease-in-out',
    dotsLight: ['rgb(110 120 202 / 86%)', 'rgb(148 140 222 / 76%)', 'rgb(96 154 224 / 74%)'],
    dotsDark: ['rgb(188 198 255 / 92%)', 'rgb(226 232 255 / 86%)', 'rgb(156 198 255 / 82%)']
  }
};

/* ==========================================================================
   SVG Art Helpers (100% static vector, ZERO scripts/events/external URLs)
   ========================================================================== */

function drawSnowflakeSvg(cx, cy, r, stroke, coreFill, opacity, rotDeg = 0) {
  const barbs = [];
  for (let i = 0; i < 6; i++) {
    const rad = ((i * 60 + rotDeg) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const x2 = cx + cos * r;
    const y2 = cy + sin * r;
    barbs.push(
      `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${(r >= 5.2 ? 0.95 : 0.8).toFixed(2)}" stroke-linecap="round"/>`
    );

    // Side crystalline V-barbs at 58% out along each arm
    const bx = cx + cos * (r * 0.58);
    const by = cy + sin * (r * 0.58);
    const blen = r * 0.36;
    for (const sign of [-1, 1]) {
      const brad = rad + sign * 0.68;
      const vx = bx + Math.cos(brad) * blen;
      const vy = by + Math.sin(brad) * blen;
      barbs.push(
        `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${vx.toFixed(1)}" y2="${vy.toFixed(1)}" stroke="${stroke}" stroke-width="${(r >= 5.2 ? 0.72 : 0.62).toFixed(2)}" stroke-linecap="round"/>`
      );
    }
  }
  return `<g opacity="${opacity.toFixed(2)}">
    ${barbs.join('\n    ')}
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.22).toFixed(2)}" fill="${coreFill}"/>
  </g>`;
}

function drawSakuraPetalSvg(cx, cy, sz, fill, stroke, vein, opacity, rotDeg = 0) {
  const s = sz;
  // Classic notched sakura petal centered on (cx, cy)
  const d = [
    `M ${(cx).toFixed(1)} ${(cy + s * 0.85).toFixed(1)}`,
    `C ${(cx - s * 0.92).toFixed(1)} ${(cy + s * 0.25).toFixed(1)}, ${(cx - s * 0.86).toFixed(1)} ${(cy - s * 0.75).toFixed(1)}, ${(cx - s * 0.26).toFixed(1)} ${(cy - s * 0.88).toFixed(1)}`,
    `L ${(cx).toFixed(1)} ${(cy - s * 0.52).toFixed(1)}`,
    `L ${(cx + s * 0.26).toFixed(1)} ${(cy - s * 0.88).toFixed(1)}`,
    `C ${(cx + s * 0.86).toFixed(1)} ${(cy - s * 0.75).toFixed(1)}, ${(cx + s * 0.92).toFixed(1)} ${(cy + s * 0.25).toFixed(1)}, ${(cx).toFixed(1)} ${(cy + s * 0.85).toFixed(1)} Z`
  ].join(' ');
  return `<g transform="rotate(${rotDeg} ${cx.toFixed(1)} ${cy.toFixed(1)})" opacity="${opacity.toFixed(2)}">
    <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="0.65" stroke-linejoin="round"/>
    <line x1="${cx.toFixed(1)}" y1="${(cy + s * 0.58).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy - s * 0.28).toFixed(1)}" stroke="${vein}" stroke-width="0.45" stroke-linecap="round" opacity="0.65"/>
  </g>`;
}

function drawSakuraBlossomSvg(cx, cy, r, fill, stroke, centerColor, opacity, rotDeg = 0) {
  const petals = [];
  for (let i = 0; i < 5; i++) {
    const a = i * 72 + rotDeg;
    const rad = (a * Math.PI) / 180;
    const px = cx + Math.cos(rad) * (r * 0.52);
    const py = cy + Math.sin(rad) * (r * 0.52);
    petals.push(
      `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.52).toFixed(1)}" ry="${(r * 0.34).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="0.55" transform="rotate(${a.toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})"/>`
    );
  }
  return `<g opacity="${opacity.toFixed(2)}">
    ${petals.join('\n    ')}
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.24).toFixed(2)}" fill="${centerColor}"/>
  </g>`;
}

function drawStar4Svg(cx, cy, r, fill, haloFill, opacity) {
  const ir = r * 0.18;
  const d = [
    `M ${cx.toFixed(1)} ${(cy - r).toFixed(1)}`,
    `Q ${(cx + ir).toFixed(1)} ${(cy - ir).toFixed(1)} ${(cx + r).toFixed(1)} ${cy.toFixed(1)}`,
    `Q ${(cx + ir).toFixed(1)} ${(cy + ir).toFixed(1)} ${cx.toFixed(1)} ${(cy + r).toFixed(1)}`,
    `Q ${(cx - ir).toFixed(1)} ${(cy + ir).toFixed(1)} ${(cx - r).toFixed(1)} ${cy.toFixed(1)}`,
    `Q ${(cx - ir).toFixed(1)} ${(cy - ir).toFixed(1)} ${cx.toFixed(1)} ${(cy - r).toFixed(1)} Z`
  ].join(' ');
  return `<g opacity="${opacity.toFixed(2)}">
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 1.15).toFixed(1)}" fill="${haloFill}"/>
    <path d="${d}" fill="${fill}"/>
  </g>`;
}

/* ==========================================================================
   1. Dimensional Top Cap SVG Renderer (`viewBox="0 0 840 32"`)
   ========================================================================== */

export function renderPerimeterCapSvg(id, mode = 'light') {
  const isDark = mode === 'dark';

  if (id === 'snow-crown') {
    const mainStop0 = isDark ? '#f7fbff' : '#ffffff';
    const mainStop1 = isDark ? '#cfe6fd' : '#e6f2fe';
    const mainStop2 = isDark ? '#92c4f4' : '#bedaf8';

    const backTop = isDark ? '#b4dafb' : '#cde3fa';
    const backBot = isDark ? '#78b0e6' : '#a8ccf0';
    const backOp = isDark ? '0.62' : '0.78';

    const topStroke = isDark ? '#bce0ff' : '#86b6e6';
    const topStrokeOp = isDark ? '0.76' : '0.72';
    const shadowCol = isDark ? '#2c629e' : '#78ace0';
    const shadowOp = isDark ? '0.36' : '0.28';

    const glintFill = '#ffffff';
    const cyanGlint = isDark ? '#d0f0ff' : '#6caee8';

    // Soft background snow pillows (no harsh wire stroke — pure plush volume!)
    const backRidgePath = [
      'M 14 19.2',
      'C 36 11.2, 68 6.8, 106 8.6',
      'C 146 10.2, 182 4.8, 232 6.8',
      'C 282 8.8, 326 4.2, 378 6.4',
      'C 430 8.6, 476 4.4, 528 6.4',
      'C 580 8.4, 628 4.6, 682 7.0',
      'C 734 9.2, 786 6.8, 826 19.2 Z'
    ].join(' ');

    // Foreground plump snowbank resting flush along y = 19.0 with gentle organic overhangs
    const mainDriftPath = [
      'M 4.0 19.5',
      'C 10.0 12.6, 30.0 8.8, 62.0 9.4',
      'C 96.0 10.0, 128.0 5.4, 172.0 6.8',
      'C 216.0 8.2, 254.0 10.8, 296.0 7.4',
      'C 338.0 4.2, 382.0 9.6, 428.0 6.6',
      'C 474.0 3.8, 518.0 9.8, 566.0 6.8',
      'C 614.0 4.0, 658.0 9.6, 706.0 7.2',
      'C 752.0 5.0, 804.0 9.6, 836.0 19.5',
      // Soft draped snow lip along the top rim (y = 19.2..25.6)
      'C 818.0 20.4, 790.0 19.2, 756.0 19.4',
      'C 724.0 19.6, 704.0 24.8, 686.0 24.8',
      'C 668.0 24.8, 652.0 19.4, 612.0 19.4',
      'C 548.0 19.4, 466.0 19.4, 444.0 19.8',
      'C 434.0 20.2, 431.0 26.2, 422.0 26.2',
      'C 413.0 26.2, 409.0 20.0, 396.0 19.4',
      'C 332.0 19.4, 232.0 19.4, 196.0 19.8',
      'C 184.0 20.2, 180.0 24.6, 170.0 24.6',
      'C 160.0 24.6, 155.0 19.8, 140.0 19.4',
      'C 92.0 19.2, 34.0 20.2, 4.0 19.5 Z'
    ].join(' ');

    const upperSilhouettePath = [
      'M 4.0 19.2',
      'C 10.0 12.6, 30.0 8.8, 62.0 9.4',
      'C 96.0 10.0, 128.0 5.4, 172.0 6.8',
      'C 216.0 8.2, 254.0 10.8, 296.0 7.4',
      'C 338.0 4.2, 382.0 9.6, 428.0 6.6',
      'C 474.0 3.8, 518.0 9.8, 566.0 6.8',
      'C 614.0 4.0, 658.0 9.6, 706.0 7.2',
      'C 752.0 5.0, 804.0 9.6, 836.0 19.2'
    ].join(' ');

    const crestHighlights = [
      'M 134 8.2 C 158 6.4, 184 7.2, 208 8.8',
      'M 312 7.6 C 340 5.6, 366 6.8, 392 8.6',
      'M 454 6.8 C 484 5.0, 510 6.4, 536 8.4',
      'M 594 6.8 C 624 5.2, 650 6.6, 676 8.6'
    ]
      .map(
        (d) =>
          `<path d="${d}" fill="none" stroke="${glintFill}" stroke-width="2.2" stroke-linecap="round" opacity="${isDark ? '0.68' : '0.95'}"/>`
      )
      .join('\n  ');

    const sparkles = [
      [164, 8.2, 2.2, cyanGlint, 0.85],
      [336, 7.2, 2.5, glintFill, 0.95],
      [422, 23.2, 1.8, glintFill, 0.90],
      [482, 6.8, 2.4, cyanGlint, 0.85],
      [686, 22.2, 1.8, glintFill, 0.88],
      [716, 8.2, 2.2, glintFill, 0.92]
    ]
      .map(([x, y, r, fill, op]) => {
        const d = `M ${x} ${(y - r).toFixed(1)} Q ${x} ${y} ${(x + r).toFixed(1)} ${y} Q ${x} ${y} ${x} ${(y + r).toFixed(1)} Q ${x} ${y} ${(x - r).toFixed(1)} ${y} Q ${x} ${y} ${x} ${(y - r).toFixed(1)} Z`;
        return `<path d="${d}" fill="${fill}" opacity="${op}"/>`;
      })
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 32" preserveAspectRatio="none">
  <defs>
    <linearGradient id="snowBack" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${backTop}" stop-opacity="${backOp}"/>
      <stop offset="100%" stop-color="${backBot}" stop-opacity="${backOp}"/>
    </linearGradient>
    <linearGradient id="snowMain" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${mainStop0}" stop-opacity="0.99"/>
      <stop offset="52%" stop-color="${mainStop1}" stop-opacity="0.98"/>
      <stop offset="100%" stop-color="${mainStop2}" stop-opacity="0.96"/>
    </linearGradient>
    <linearGradient id="snowShadow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${shadowCol}" stop-opacity="${shadowOp}"/>
      <stop offset="100%" stop-color="${shadowCol}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <path d="M 10 19.0 L 830 19.0 L 830 24.5 L 10 24.5 Z" fill="url(#snowShadow)"/>
  <path d="${backRidgePath}" fill="url(#snowBack)"/>
  <path d="${mainDriftPath}" fill="url(#snowMain)"/>
  ${crestHighlights}
  <path d="${upperSilhouettePath}" fill="none" stroke="${topStroke}" stroke-width="1.05" stroke-linecap="round" opacity="${topStrokeOp}"/>
  ${sparkles}
</svg>
`;
  }

  if (id === 'sakura-eave') {
    const driftTop = isDark ? '#ffe2ee' : '#fff2f7';
    const driftMid = isDark ? '#f6b2cc' : '#f7cbd9';
    const driftBot = isDark ? '#d882a4' : '#e69ab6';
    const rim = isDark ? '#f8b4ce' : '#d67898';
    const petalA = isDark ? '#ffd6e6' : '#fce0ea';
    const petalB = isDark ? '#f49ebe' : '#eeaac2';
    const vein = isDark ? '#d8769a' : '#cc688a';
    const stamen = isDark ? '#ffe494' : '#e8b648';

    const cushionPath = [
      'M 4 27.2',
      'C 4 20.5, 11 13.5, 26 11.2',
      'C 52 8.2, 92 10.6, 140 8.8',
      'C 192 7.0, 246 10.8, 306 8.4',
      'C 368 6.4, 426 10.6, 488 8.2',
      'C 548 6.2, 608 10.8, 672 8.6',
      'C 732 6.8, 782 9.4, 814 11.2',
      'C 829 13.5, 836 20.5, 836 27.2',
      'C 831 27.6, 825 23.2, 816 18.8',
      'C 806 18.2, 796 18.2, 784 18.2',
      'L 56 18.2',
      'C 44 18.2, 34 18.2, 24 18.8',
      'C 15 23.2, 9 27.6, 4 27.2 Z'
    ].join(' ');

    const blossoms = [
      [34, 15.2, 6.2, -12],
      [196, 12.2, 5.8, 18],
      [388, 11.8, 6.4, -8],
      [574, 12.4, 5.6, 22],
      [796, 14.8, 6.2, -16]
    ]
      .map(([x, y, r, rot]) => drawSakuraBlossomSvg(x, y, r, petalA, rim, stamen, isDark ? 0.90 : 0.94, rot))
      .join('\n  ');

    const petals = [
      [14, 22.8, 4.4, -36],
      [96, 13.4, 5.4, 24],
      [148, 15.6, 4.6, -22],
      [272, 13.6, 5.6, 32],
      [332, 16.0, 4.4, -28],
      [464, 13.2, 5.4, 18],
      [518, 15.4, 4.8, -32],
      [648, 13.4, 5.5, 26],
      [718, 14.6, 5.0, -18],
      [824, 22.4, 4.5, 34]
    ]
      .map(([x, y, sz, rot], idx) =>
        drawSakuraPetalSvg(x, y, sz, idx % 2 === 0 ? petalB : petalA, rim, vein, isDark ? 0.86 : 0.92, rot)
      )
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 32" preserveAspectRatio="none">
  <defs>
    <linearGradient id="sakuraGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${driftTop}" stop-opacity="${isDark ? '0.88' : '0.94'}"/>
      <stop offset="55%" stop-color="${driftMid}" stop-opacity="${isDark ? '0.82' : '0.90'}"/>
      <stop offset="100%" stop-color="${driftBot}" stop-opacity="${isDark ? '0.72' : '0.84'}"/>
    </linearGradient>
  </defs>
  <path d="${cushionPath}" fill="url(#sakuraGrad)" stroke="${rim}" stroke-width="1.05" stroke-opacity="${isDark ? '0.68' : '0.76'}"/>
  ${petals}
  ${blossoms}
</svg>
`;
  }

  if (id === 'rain-eave') {
    const filmTop = isDark ? '#cbeaff' : '#e6f5ff';
    const filmMid = isDark ? '#88c6f2' : '#96ccf0';
    const filmBot = isDark ? '#549ad0' : '#64a6d8';
    const rim = isDark ? '#9cd4fc' : '#508ec0';
    const spec = '#ffffff';

    const waterFilmPath = [
      'M 3 26.8',
      'C 3 20.6, 10 14.2, 24 12.6',
      'C 118 9.8, 300 9.6, 420 10.2',
      'C 540 9.6, 722 9.8, 816 12.6',
      'C 830 14.2, 837 20.6, 837 26.8',
      'C 833 27.2, 827 22.8, 818 18.6',
      'L 22 18.6',
      'C 13 22.8, 7 27.2, 3 26.8 Z'
    ].join(' ');

    // Glossy dewdrops beaded along the top water film
    const beads = [
      [54, 14.2, 7.2, 3.3],
      [142, 13.6, 5.8, 2.8],
      [246, 13.4, 8.0, 3.6],
      [356, 13.8, 6.2, 2.9],
      [472, 13.2, 8.2, 3.7],
      [584, 13.8, 6.0, 2.8],
      [682, 13.5, 7.6, 3.4],
      [776, 14.4, 6.4, 3.0]
    ]
      .map(
        ([x, y, rx, ry]) => `<g>
    <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#dewBead)" stroke="${rim}" stroke-width="0.8" opacity="${isDark ? '0.88' : '0.92'}"/>
    <ellipse cx="${(x - rx * 0.28).toFixed(1)}" cy="${(y - ry * 0.34).toFixed(1)}" rx="${(rx * 0.34).toFixed(1)}" ry="${(ry * 0.26).toFixed(1)}" fill="${spec}" opacity="${isDark ? '0.82' : '0.94'}"/>
  </g>`
      )
      .join('\n  ');

    // Hanging glistening teardrop beads below the top rim
    const hangingDrops = [
      [118, 18.2, 25.8],
      [314, 18.2, 26.8],
      [536, 18.2, 26.2],
      [726, 18.2, 25.4]
    ]
      .map(([x, y0, y1]) => {
        const d = `M ${x} ${y0} C ${x + 1.8} ${(y0 + 3.4).toFixed(1)}, ${x + 3.4} ${(y1 - 2.0).toFixed(1)}, ${x} ${y1} C ${x - 3.4} ${(y1 - 2.0).toFixed(1)}, ${x - 1.8} ${(y0 + 3.4).toFixed(1)}, ${x} ${y0} Z`;
        return `<g>
    <path d="${d}" fill="url(#dewBead)" stroke="${rim}" stroke-width="0.75" opacity="${isDark ? '0.88' : '0.92'}"/>
    <circle cx="${(x - 0.9).toFixed(1)}" cy="${(y1 - 2.4).toFixed(1)}" r="0.85" fill="${spec}" opacity="0.92"/>
  </g>`;
      })
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 32" preserveAspectRatio="none">
  <defs>
    <linearGradient id="rainFilm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${filmTop}" stop-opacity="${isDark ? '0.78' : '0.88'}"/>
      <stop offset="55%" stop-color="${filmMid}" stop-opacity="${isDark ? '0.68' : '0.80'}"/>
      <stop offset="100%" stop-color="${filmBot}" stop-opacity="${isDark ? '0.54' : '0.68'}"/>
    </linearGradient>
    <linearGradient id="dewBead" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="${isDark ? '0.90' : '0.96'}"/>
      <stop offset="52%" stop-color="${filmMid}" stop-opacity="${isDark ? '0.82' : '0.88'}"/>
      <stop offset="100%" stop-color="${filmBot}" stop-opacity="${isDark ? '0.76' : '0.84'}"/>
    </linearGradient>
  </defs>
  <path d="${waterFilmPath}" fill="url(#rainFilm)" stroke="${rim}" stroke-width="1.15" stroke-opacity="${isDark ? '0.74' : '0.80'}"/>
  <path d="M 32 13.6 C 210 11.4, 630 11.4, 808 13.6" fill="none" stroke="${spec}" stroke-width="1.2" stroke-linecap="round" opacity="${isDark ? '0.52' : '0.84'}"/>
  ${beads}
  ${hangingDrops}
</svg>
`;
  }

  // Styles without a cap (`firefly-surround`, `stardust-orbit`, `none`)
  return '';
}

/* ==========================================================================
   2. Tileable Outer Particle Sheet SVG Renderer (`260x120`)
   ========================================================================== */

export function renderPerimeterParticlesSvg(id, mode = 'light') {
  const isDark = mode === 'dark';

  if (id === 'snow-crown') {
    const flakeMain = isDark ? '#d8eeff' : '#5c96d0';
    const flakeSoft = isDark ? '#a2d2ff' : '#7cb2e8';
    const core = isDark ? '#ffffff' : '#eef7ff';

    const flakes = [
      [26, 20, 6.2, flakeMain, 0.90, 10],
      [96, 68, 5.4, flakeSoft, 0.84, 24],
      [158, 28, 6.4, flakeMain, 0.92, -14],
      [226, 84, 5.6, flakeSoft, 0.86, 18],
      [62, 102, 4.4, flakeMain, 0.80, 32],
      [196, 52, 4.6, flakeSoft, 0.82, -26]
    ]
      .map(([x, y, r, col, op, rot]) => drawSnowflakeSvg(x, y, r, col, core, op, rot))
      .join('\n  ');

    const pellets = [
      [14, 78, 2.4, flakeSoft, 0.72],
      [54, 42, 2.0, flakeMain, 0.66],
      [124, 18, 2.8, flakeSoft, 0.76],
      [136, 98, 2.1, flakeMain, 0.68],
      [184, 106, 2.6, flakeSoft, 0.74],
      [244, 30, 2.2, flakeMain, 0.70],
      [78, 26, 1.8, flakeSoft, 0.64],
      [212, 16, 2.9, flakeSoft, 0.74]
    ]
      .map(
        ([x, y, r, col, op]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${op}"/>`
      )
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="120" viewBox="0 0 260 120">
  ${pellets}
  ${flakes}
</svg>
`;
  }

  if (id === 'sakura-eave') {
    const p1 = isDark ? '#ffd4e4' : '#f4b4ca';
    const p2 = isDark ? '#f6a4c2' : '#e688a8';
    const stroke = isDark ? '#ffbed6' : '#cf6e90';
    const vein = isDark ? '#e07ea2' : '#c05e80';

    const petals = [
      [28, 24, 6.2, p1, 0.90, -24],
      [88, 72, 5.4, p2, 0.84, 34],
      [148, 30, 6.4, p2, 0.88, -18],
      [208, 86, 5.8, p1, 0.88, 28],
      [58, 102, 4.8, p2, 0.80, 46],
      [182, 48, 5.0, p1, 0.84, -38],
      [242, 26, 4.6, p2, 0.78, 18],
      [118, 108, 4.5, p1, 0.76, -28]
    ]
      .map(([x, y, sz, fill, op, rot]) => drawSakuraPetalSvg(x, y, sz, fill, stroke, vein, op, rot))
      .join('\n  ');

    const flecks = [
      [12, 66, 1.9, p2, 0.62],
      [74, 18, 1.6, p1, 0.58],
      [134, 68, 2.0, p2, 0.60],
      [226, 54, 1.7, p1, 0.62]
    ]
      .map(([x, y, r, col, op]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${op}"/>`)
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="120" viewBox="0 0 260 120">
  ${flecks}
  ${petals}
</svg>
`;
  }

  if (id === 'firefly-surround') {
    const goldHalo = isDark ? '#ffe078' : '#e0a82e';
    const mintHalo = isDark ? '#a6f488' : '#7cb854';
    const coreWarm = isDark ? '#fffbe0' : '#fff8cc';
    const coreRim = isDark ? '#ffd452' : '#c88c18';

    const flies = [
      [30, 26, 8.2, 2.3, 'ffGold', 0.94],
      [104, 78, 7.2, 2.1, 'ffMint', 0.88],
      [166, 24, 8.4, 2.4, 'ffGold', 0.96],
      [228, 72, 7.4, 2.2, 'ffGold', 0.90],
      [64, 102, 6.4, 1.9, 'ffMint', 0.84],
      [194, 104, 6.8, 2.0, 'ffGold', 0.86],
      [136, 48, 6.0, 1.8, 'ffMint', 0.82],
      [16, 86, 6.2, 1.9, 'ffGold', 0.80]
    ]
      .map(
        ([x, y, rh, rc, gradId, op]) => `<g opacity="${op}">
    <circle cx="${x}" cy="${y}" r="${rh}" fill="url(#${gradId})"/>
    <circle cx="${x}" cy="${y}" r="${(rc * 1.35).toFixed(1)}" fill="${coreRim}" opacity="${isDark ? '0.68' : '0.78'}"/>
    <circle cx="${x}" cy="${y}" r="${rc}" fill="${coreWarm}"/>
  </g>`
      )
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="120" viewBox="0 0 260 120">
  <defs>
    <radialGradient id="ffGold" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${goldHalo}" stop-opacity="${isDark ? '0.92' : '0.88'}"/>
      <stop offset="48%" stop-color="${goldHalo}" stop-opacity="${isDark ? '0.42' : '0.40'}"/>
      <stop offset="100%" stop-color="${goldHalo}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ffMint" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${mintHalo}" stop-opacity="${isDark ? '0.88' : '0.82'}"/>
      <stop offset="48%" stop-color="${mintHalo}" stop-opacity="${isDark ? '0.38' : '0.36'}"/>
      <stop offset="100%" stop-color="${mintHalo}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${flies}
</svg>
`;
  }

  if (id === 'rain-eave') {
    const dropMain = isDark ? '#96d4ff' : '#4684b8';
    const dropSoft = isDark ? '#c4e8ff' : '#64a4d6';
    const glint = '#ffffff';

    const drops = [
      [24, 18, 12, 1.45, dropMain, 0.86],
      [72, 64, 10, 1.25, dropSoft, 0.78],
      [118, 28, 13, 1.5, dropMain, 0.88],
      [164, 78, 11, 1.3, dropSoft, 0.80],
      [208, 22, 12, 1.4, dropMain, 0.86],
      [246, 68, 10, 1.25, dropSoft, 0.78],
      [48, 98, 9, 1.2, dropSoft, 0.72],
      [142, 104, 10, 1.3, dropMain, 0.76],
      [192, 54, 9, 1.2, dropSoft, 0.74]
    ]
      .map(([x, y, len, sw, col, op]) => {
        const dx = -len * 0.25;
        const dy = len;
        return `<g opacity="${op}">
    <line x1="${x}" y1="${y}" x2="${(x + dx).toFixed(1)}" y2="${(y + dy).toFixed(1)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>
    <circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${(sw * 0.85).toFixed(2)}" fill="${col}"/>
    <circle cx="${(x + dx * 0.85 - 0.3).toFixed(1)}" cy="${(y + dy * 0.85 - 0.3).toFixed(1)}" r="0.55" fill="${glint}" opacity="0.82"/>
  </g>`;
      })
      .join('\n  ');

    const mistBeads = [
      [38, 52, 1.6],
      [96, 94, 1.8],
      [154, 46, 1.5],
      [228, 98, 1.7]
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="${dropSoft}" fill-opacity="0.32" stroke="${dropMain}" stroke-width="0.65" opacity="0.72"/>`
      )
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="120" viewBox="0 0 260 120">
  ${mistBeads}
  ${drops}
</svg>
`;
  }

  if (id === 'stardust-orbit') {
    const starA = isDark ? '#dce4ff' : '#5f68be';
    const starB = isDark ? '#b4c0ff' : '#7e86d6';
    const haloA = isDark ? 'url(#sdHaloDark)' : 'url(#sdHaloLight)';
    const dotCol = isDark ? '#eef2ff' : '#6c76cc';

    const stars = [
      [32, 24, 5.8, starA, 0.92],
      [108, 76, 4.8, starB, 0.86],
      [172, 26, 6.0, starA, 0.94],
      [232, 82, 5.0, starB, 0.88],
      [66, 102, 4.2, starB, 0.82],
      [198, 54, 4.4, starA, 0.84]
    ]
      .map(([x, y, r, fill, op]) => drawStar4Svg(x, y, r, fill, haloA, op))
      .join('\n  ');

    const dustDots = [
      [14, 72, 1.8, 0.74],
      [56, 44, 1.4, 0.66],
      [88, 22, 2.0, 0.78],
      [138, 102, 1.6, 0.70],
      [144, 52, 1.3, 0.64],
      [216, 20, 1.9, 0.76],
      [246, 46, 1.5, 0.68],
      [176, 106, 1.7, 0.72]
    ]
      .map(
        ([x, y, r, op]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="${dotCol}" opacity="${op}"/>`
      )
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="120" viewBox="0 0 260 120">
  <defs>
    <radialGradient id="sdHaloLight" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#848ee0" stop-opacity="0.44"/>
      <stop offset="100%" stop-color="#848ee0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sdHaloDark" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#b8c4ff" stop-opacity="0.54"/>
      <stop offset="100%" stop-color="#b8c4ff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${dustDots}
  ${stars}
</svg>
`;
  }

  return '';
}

/* ==========================================================================
   3. Asset Writer (`assets/perimeter/cap-*-{light,dark}.svg` & `particles-*`)
   ========================================================================== */

export function writePerimeterAssets(themeOutDir, filterIds = null) {
  const filterSet = filterIds ? new Set(Array.from(filterIds)) : null;
  const targets = STUDIO_PERIMETER_TOKEN_MAP.filter(
    (item) => item.id !== 'none' && (!filterSet || filterSet.has(item.id))
  );

  if (targets.length === 0) return [];

  const outDir = path.join(themeOutDir, 'assets', 'perimeter');
  fs.mkdirSync(outDir, { recursive: true });

  const written = [];
  for (const item of targets) {
    for (const mode of ['light', 'dark']) {
      const particlesSvg = renderPerimeterParticlesSvg(item.id, mode);
      if (particlesSvg) {
        const rel = `assets/perimeter/particles-${item.id}-${mode}.svg`;
        fs.writeFileSync(path.join(themeOutDir, rel), particlesSvg, 'utf8');
        written.push(rel);
      }
      if (item.hasCap) {
        const capSvg = renderPerimeterCapSvg(item.id, mode);
        if (capSvg) {
          const rel = `assets/perimeter/cap-${item.id}-${mode}.svg`;
          fs.writeFileSync(path.join(themeOutDir, rel), capSvg, 'utf8');
          written.push(rel);
        }
      }
    }
  }
  return written;
}

/* ==========================================================================
   4. Layer 5 Keyframes & Full Kettu-Safe CSS Generator
   ========================================================================== */

const PERIMETER_ANIMATION_CONFIG = {
  'snow-crown': {
    topAnim: 'ca-peri-snow-fall',
    sideAnim: 'ca-peri-snow-fall',
    topSec: 8.8,
    sideSec: 10.6,
    timing: 'linear'
  },
  'sakura-eave': {
    topAnim: 'ca-peri-sakura-drift',
    sideAnim: 'ca-peri-sakura-drift',
    topSec: 10.2,
    sideSec: 11.8,
    timing: 'linear'
  },
  'firefly-surround': {
    topAnim: 'ca-peri-firefly-float',
    sideAnim: 'ca-peri-firefly-float',
    topSec: 9.6,
    sideSec: 11.4,
    timing: 'ease-in-out'
  },
  'rain-eave': {
    topAnim: 'ca-peri-rain-fall',
    sideAnim: 'ca-peri-rain-fall',
    topSec: 3.8,
    sideSec: 4.4,
    timing: 'linear'
  },
  'stardust-orbit': {
    topAnim: 'ca-peri-stardust-drift',
    sideAnim: 'ca-peri-stardust-drift',
    topSec: 10.4,
    sideSec: 12.2,
    timing: 'ease-in-out'
  }
};

export function buildPerimeterKeyframesCss() {
  return `/* === Layer 5: Outer Perimeter Coverage & Multi-Directional Particle Keyframes === */
@keyframes ca-peri-snow-fall {
  0% { background-position: 0px 0px, 84px -45px; }
  50% { background-position: 14px 60px, 70px 45px; }
  100% { background-position: 0px 120px, 84px 135px; }
}

@keyframes ca-peri-sakura-drift {
  0% { background-position: 0px 0px, 112px -45px; }
  50% { background-position: -22px 60px, 92px 45px; }
  100% { background-position: -48px 120px, 68px 135px; }
}

@keyframes ca-peri-rain-fall {
  0% { background-position: 0px 0px, 96px -45px; }
  100% { background-position: -30px 120px, 72px 135px; }
}

@keyframes ca-peri-firefly-float {
  0% { background-position: 0px 0px, 108px 46px; opacity: 0.78; }
  33% { background-position: 22px -16px, 88px 24px; opacity: 1; }
  66% { background-position: -14px -26px, 126px 12px; opacity: 0.84; }
  100% { background-position: 0px 0px, 108px 46px; opacity: 0.78; }
}

@keyframes ca-peri-stardust-drift {
  0% { background-position: 0px 0px, 118px 54px; opacity: 0.74; }
  50% { background-position: -18px -18px, 136px 36px; opacity: 0.98; }
  100% { background-position: 0px 0px, 118px 54px; opacity: 0.74; }
}

@media (prefers-reduced-motion: reduce) {
  [data-kettu-region='composer'] .ui-ccc::before,
  [data-kettu-region='composer'] .ui-ccc::after,
  .mx-tweak-stage .mx-tweak-mock__composer-inner::after {
    animation: none;
  }
}

:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc::before,
:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc::after,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc::before,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc::after {
  animation: none;
}`;
}

export function buildPerimeterCss(id, includePreviewMock = true) {
  const item = getStudioPerimeterToken(id);
  if (!item || item.id === 'none') return '';

  const anim = PERIMETER_ANIMATION_CONFIG[item.id];
  if (!anim) return '';

  const blocks = [];

  // 1. Ensure outer composer containers allow overhanging cap & outer particles without clipping
  blocks.push(`/* === Layer 5: Outer Coverage & Multi-Directional Outer Particles (${item.id}) === */
[data-kettu-region='composer'],
[data-kettu-region='composer'] .ui-ccc,
[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body {
  position: relative;
  overflow: visible;
}`);

  if (includePreviewMock) {
    blocks.push(`.mx-tweak-stage .mx-tweak-mock__composer,
.mx-tweak-stage .mx-tweak-mock__composer-inner {
  position: relative;
  overflow: visible;
}`);
  }

  // 2. Dimensional Top Cap (`.ui-ccc > .ui-ccc__body::before`, plus Theme Home preview mirror)
  if (item.hasCap) {
    const capSelLight = includePreviewMock
      ? `[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before,
.mx-tweak-stage .mx-tweak-mock__composer-inner::before`
      : `[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before`;
    const capSelDark = includePreviewMock
      ? `html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before,
.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer-inner::before`
      : `html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before`;

    blocks.push(`${capSelLight} {
  content: '';
  position: absolute;
  left: 10px;
  right: 10px;
  top: -13px;
  height: 24px;
  z-index: 7;
  pointer-events: none;
  filter: drop-shadow(0 -1px 2px rgb(92 146 206 / 18%));
  background-image: url('assets/perimeter/cap-${item.id}-light.svg');
  background-size: 100% 100%;
  background-repeat: no-repeat;
}

${capSelDark} {
  background-image: url('assets/perimeter/cap-${item.id}-dark.svg');
}`);
  }

  // 3. Top Outer Particle Zone (`.ui-ccc::before`) — dual parallax above top rim
  blocks.push(`[data-kettu-region='composer'] .ui-ccc::before {
  content: '';
  position: absolute;
  bottom: calc(100% + 1px);
  left: -16px;
  right: -16px;
  height: 38px;
  z-index: 4;
  pointer-events: none;
  background-image:
    url('assets/perimeter/particles-${item.id}-light.svg'),
    url('assets/perimeter/particles-${item.id}-light.svg');
  background-repeat: repeat, repeat;
  background-size: 260px 120px, 195px 90px;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #ffffff 30%, #ffffff 80%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, #ffffff 30%, #ffffff 80%, transparent 100%);
  animation: ${anim.topAnim} calc(${anim.topSec}s * var(--ca-motion)) ${anim.timing} infinite;
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::before {
  background-image:
    url('assets/perimeter/particles-${item.id}-dark.svg'),
    url('assets/perimeter/particles-${item.id}-dark.svg');
}`);

  // 4. Side & Bottom Multi-Directional Outer Surround Particle Zone (`.ui-ccc::after`)
  if (item.surround360) {
    // True 360° 26px outer ring (TOP + RIGHT + BOTTOM + LEFT) with composer interior 100% punched out
    const ringSelLight = includePreviewMock
      ? `[data-kettu-region='composer'] .ui-ccc::after,
.mx-tweak-stage .mx-tweak-mock__composer-inner::after`
      : `[data-kettu-region='composer'] .ui-ccc::after`;
    const ringSelDark = includePreviewMock
      ? `html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::after,
.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer-inner::after`
      : `html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::after`;

    blocks.push(`${ringSelLight} {
  content: '';
  position: absolute;
  top: -26px;
  bottom: -26px;
  left: -26px;
  right: -26px;
  padding: 26px;
  border-radius: calc(var(--composer-radius, 18px) + 26px);
  z-index: 3;
  pointer-events: none;
  background-image:
    url('assets/perimeter/particles-${item.id}-light.svg'),
    url('assets/perimeter/particles-${item.id}-light.svg');
  background-repeat: repeat, repeat;
  background-size: 260px 120px, 195px 90px;
  -webkit-mask:
    linear-gradient(#ffffff 0 0) content-box,
    linear-gradient(#ffffff 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#ffffff 0 0) content-box,
    linear-gradient(#ffffff 0 0);
  mask-composite: exclude;
  animation: ${anim.sideAnim} calc(${anim.sideSec}s * var(--ca-motion)) ${anim.timing} infinite;
}

${ringSelDark} {
  background-image:
    url('assets/perimeter/particles-${item.id}-dark.svg'),
    url('assets/perimeter/particles-${item.id}-dark.svg');
}`);
  } else {
    // Left 26px + Right 26px outer flanks (with vertical soft fade) — never enters composer interior!
    blocks.push(`[data-kettu-region='composer'] .ui-ccc::after {
  content: '';
  position: absolute;
  top: -14px;
  bottom: -14px;
  left: -28px;
  right: -28px;
  z-index: 3;
  pointer-events: none;
  opacity: 0.92;
  background-image:
    url('assets/perimeter/particles-${item.id}-light.svg'),
    url('assets/perimeter/particles-${item.id}-light.svg');
  background-repeat: repeat, repeat;
  background-size: 260px 120px, 195px 90px;
  -webkit-mask-image:
    linear-gradient(
      to right,
      transparent 0px,
      #ffffff 6px,
      #ffffff 23px,
      transparent 28px,
      transparent calc(100% - 28px),
      #ffffff calc(100% - 23px),
      #ffffff calc(100% - 6px),
      transparent 100%
    ),
    linear-gradient(to bottom, transparent 0%, #ffffff 14%, #ffffff 86%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(
      to right,
      transparent 0px,
      #ffffff 6px,
      #ffffff 23px,
      transparent 28px,
      transparent calc(100% - 28px),
      #ffffff calc(100% - 23px),
      #ffffff calc(100% - 6px),
      transparent 100%
    ),
    linear-gradient(to bottom, transparent 0%, #ffffff 14%, #ffffff 86%, transparent 100%);
  mask-composite: intersect;
  animation: ${anim.sideAnim} calc(${anim.sideSec}s * var(--ca-motion)) ${anim.timing} infinite;
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::after {
  background-image:
    url('assets/perimeter/particles-${item.id}-dark.svg'),
    url('assets/perimeter/particles-${item.id}-dark.svg');
}`);

    if (includePreviewMock) {
      blocks.push(`.mx-tweak-stage .mx-tweak-mock__composer-inner::after {
  content: '';
  position: absolute;
  top: -32px;
  bottom: -10px;
  left: -22px;
  right: -22px;
  padding: 32px 22px 10px 22px;
  z-index: 4;
  pointer-events: none;
  background-image:
    url('assets/perimeter/particles-${item.id}-light.svg'),
    url('assets/perimeter/particles-${item.id}-light.svg');
  background-repeat: repeat, repeat;
  background-size: 260px 120px, 195px 90px;
  -webkit-mask:
    linear-gradient(#ffffff 0 0) content-box,
    linear-gradient(#ffffff 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#ffffff 0 0) content-box,
    linear-gradient(#ffffff 0 0);
  mask-composite: exclude;
  animation: ${anim.topAnim} calc(${anim.topSec}s * var(--ca-motion)) ${anim.timing} infinite;
}

.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer-inner::after {
  background-image:
    url('assets/perimeter/particles-${item.id}-dark.svg'),
    url('assets/perimeter/particles-${item.id}-dark.svg');
}`);
    }
  }

  return blocks.join('\n\n');
}

/* ==========================================================================
   5. Pure-CSS Zero-Asset Fallback (for 3rd-party Theme Custom CSS & QuickJS)
   ========================================================================== */

function buildPureCssParticleLayers(dots, isRain = false) {
  const [c0, c1, c2] = dots;
  if (isRain) {
    return `
    linear-gradient(104deg, transparent 47%, ${c0} 49%, ${c0} 51%, transparent 53%),
    linear-gradient(104deg, transparent 47%, ${c1} 49%, ${c1} 51%, transparent 53%),
    radial-gradient(circle 1.6px at 32% 68%, ${c2} 0%, transparent 100%)`;
  }
  return `
    radial-gradient(circle 2.6px at 14% 24%, ${c0} 0%, transparent 100%),
    radial-gradient(circle 2.0px at 38% 66%, ${c1} 0%, transparent 100%),
    radial-gradient(circle 2.8px at 64% 30%, ${c0} 0%, transparent 100%),
    radial-gradient(circle 1.8px at 84% 72%, ${c2} 0%, transparent 100%),
    radial-gradient(circle 2.2px at 52% 86%, ${c1} 0%, transparent 100%)`;
}

export function buildPureCssPerimeterFallback(id) {
  const spec = PERIMETER_PURE_CSS_CATALOG[id];
  if (!spec) return '';

  const isRain = id === 'rain-eave';
  const animName =
    id === 'rain-eave'
      ? 'ca-peri-rain-fall'
      : id === 'sakura-eave'
        ? 'ca-peri-sakura-drift'
        : id === 'firefly-surround'
          ? 'ca-peri-firefly-float'
          : id === 'stardust-orbit'
            ? 'ca-peri-stardust-drift'
            : 'ca-peri-snow-fall';

  const lightDots = buildPureCssParticleLayers(spec.dotsLight, isRain);
  const darkDots = buildPureCssParticleLayers(spec.dotsDark, isRain);
  const bgSize = isRain ? '42px 32px, 58px 44px, 120px 60px' : '160px 80px, 160px 80px, 160px 80px, 160px 80px, 160px 80px';

  const parts = [
    `/* === Layer 5 Pure-CSS Perimeter Fallback (${id}, zero external assets) === */
[data-kettu-region='composer'],
[data-kettu-region='composer'] .ui-ccc,
[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body {
  position: relative;
  overflow: visible;
}`
  ];

  if (spec.hasCap) {
    parts.push(`[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before {
  content: '';
  position: absolute;
  left: 10px;
  right: 10px;
  top: -11px;
  height: 14px;
  z-index: 7;
  pointer-events: none;
  border-radius: 999px 999px 4px 4px;
  background: ${spec.capLight};
  border-top: 1.5px solid ${spec.capBorderLight};
  box-shadow: 0 3px 8px -2px ${spec.capBorderLight};
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before {
  background: ${spec.capDark};
  border-top-color: ${spec.capBorderDark};
  box-shadow: 0 3px 10px -2px ${spec.capBorderDark};
}`);
  }

  parts.push(`[data-kettu-region='composer'] .ui-ccc::before {
  content: '';
  position: absolute;
  bottom: calc(100% + 1px);
  left: -14px;
  right: -14px;
  height: 36px;
  z-index: 4;
  pointer-events: none;
  background-image: ${lightDots};
  background-size: ${bgSize};
  background-repeat: repeat;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #ffffff 32%, #ffffff 80%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, #ffffff 32%, #ffffff 80%, transparent 100%);
  animation: ${animName} calc(${spec.topDurationSec}s * var(--ca-motion)) ${spec.timing} infinite;
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::before {
  background-image: ${darkDots};
}`);

  if (spec.surround360) {
    parts.push(`[data-kettu-region='composer'] .ui-ccc::after {
  content: '';
  position: absolute;
  top: -24px;
  bottom: -24px;
  left: -24px;
  right: -24px;
  padding: 24px;
  border-radius: calc(var(--composer-radius, 18px) + 24px);
  z-index: 3;
  pointer-events: none;
  background-image: ${lightDots};
  background-size: ${bgSize};
  background-repeat: repeat;
  -webkit-mask:
    linear-gradient(#ffffff 0 0) content-box,
    linear-gradient(#ffffff 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#ffffff 0 0) content-box,
    linear-gradient(#ffffff 0 0);
  mask-composite: exclude;
  animation: ${animName} calc(${spec.sideDurationSec}s * var(--ca-motion)) ${spec.timing} infinite;
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::after {
  background-image: ${darkDots};
}`);
  } else {
    parts.push(`[data-kettu-region='composer'] .ui-ccc::after {
  content: '';
  position: absolute;
  top: -14px;
  bottom: -14px;
  left: -26px;
  right: -26px;
  z-index: 3;
  pointer-events: none;
  background-image: ${lightDots};
  background-size: ${bgSize};
  background-repeat: repeat;
  -webkit-mask-image:
    linear-gradient(
      to right,
      transparent 0px,
      #ffffff 6px,
      #ffffff 21px,
      transparent 26px,
      transparent calc(100% - 26px),
      #ffffff calc(100% - 21px),
      #ffffff calc(100% - 6px),
      transparent 100%
    ),
    linear-gradient(to bottom, transparent 0%, #ffffff 14%, #ffffff 86%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(
      to right,
      transparent 0px,
      #ffffff 6px,
      #ffffff 21px,
      transparent 26px,
      transparent calc(100% - 26px),
      #ffffff calc(100% - 21px),
      #ffffff calc(100% - 6px),
      transparent 100%
    ),
    linear-gradient(to bottom, transparent 0%, #ffffff 14%, #ffffff 86%, transparent 100%);
  mask-composite: intersect;
  animation: ${animName} calc(${spec.sideDurationSec}s * var(--ca-motion)) ${spec.timing} infinite;
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::after {
  background-image: ${darkDots};
}`);
  }

  return parts.join('\n\n');
}
