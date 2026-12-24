/**
 * Built-in 6-Style × 24 Solar Terms Minimalist SVG Backdrop Generator (v5.1)
 *
 * All 6 styles are 100% pure static Kettu-safe SVG (zero scripts, zero event handlers,
 * zero external URLs, ~1.2–2.5 KB each) designed specifically for Kettu's wide horizontal
 * Composer ratio (~640×110), keeping 80–85% of the typing center completely clear!
 *
 * Styles:
 *  1. minimal-line     : 极简角落细线留白（自研纯矢量）
 *  2. shuimo           : 留白水墨山水与四君子（借鉴 JobinJia/shuimo-core）
 *  3. jieqi-minimal    : 极简几何剪影（借鉴 gentpan/jieqi.dev minimal）
 *  4. jieqi-watercolor : 淡彩宣纸水彩晕染（借鉴 gentpan/jieqi.dev watercolor）
 *  5. museum-scroll    : 博物馆数字长卷展签（借鉴 zaichek/solar-terms-scroll）
 *  6. botanical        : 植物学精致枝叶剪影（借鉴 genart-dev/plugin-plants）
 */
import fs from 'node:fs';
import path from 'node:path';
import { SOLAR_TERM_CATALOG } from './palette/solar-terms.mjs';

export const SOLAR_BACKDROP_STYLES = [
  {
    key: 'minimal-line',
    id: 'solar-minimal-line',
    zh: '节气 · 极简角落细线留白',
    en: 'Solar Term: Minimal Line',
    desc: '85% 中央打字区纯净留白，右侧角落 1px 细腻物候线稿，自动适配深浅色。',
    scrimLight: 0.58,
    scrimDark: 0.68
  },
  {
    key: 'shuimo',
    id: 'solar-shuimo',
    zh: '节气 · 留白水墨山水四君子',
    en: 'Solar Term: Shuimo Ink',
    desc: '借鉴 shuimo-core 留白水墨构图：远山淡墨云岚 + 角落物候 + 朱砂微印。',
    scrimLight: 0.58,
    scrimDark: 0.68
  },
  {
    key: 'jieqi-minimal',
    id: 'solar-jieqi-minimal',
    zh: '节气 · 极简几何剪影',
    en: 'Solar Term: Minimal Geometric',
    desc: '借鉴 jieqi.dev minimal 低饱和日轮与山弧几何构图，现代清雅。',
    scrimLight: 0.58,
    scrimDark: 0.68
  },
  {
    key: 'jieqi-watercolor',
    id: 'solar-jieqi-watercolor',
    zh: '节气 · 淡彩宣纸水彩晕染',
    en: 'Solar Term: Soft Watercolor',
    desc: '借鉴 jieqi.dev watercolor 柔和弥散水彩晕染，温润通透。',
    scrimLight: 0.58,
    scrimDark: 0.68
  },
  {
    key: 'museum-scroll',
    id: 'solar-museum-scroll',
    zh: '节气 · 博物馆数字长卷展签',
    en: 'Solar Term: Museum Scroll',
    desc: '借鉴 solar-terms-scroll 竖排节气微水印与展签细线，东方书卷气。',
    scrimLight: 0.58,
    scrimDark: 0.68
  },
  {
    key: 'botanical',
    id: 'solar-botanical',
    zh: '节气 · 植物学精致枝叶剪影',
    en: 'Solar Term: Botanical Silhouette',
    desc: '借鉴 plugin-plants 贴底生长枝叶剪影，天然避让右上角四态精灵。',
    scrimLight: 0.58,
    scrimDark: 0.68
  }
];

const TERM_KIND_MAP = {
  lichun: 'willow',
  yushui: 'rain',
  jingzhe: 'bamboo',
  chunfen: 'swallow',
  qingming: 'willow',
  guyu: 'leaf',
  lixia: 'plum',
  xiaoman: 'wheat',
  mangzhong: 'wheat',
  xiazhi: 'lotus',
  xiaoshu: 'wave',
  dashu: 'firefly',
  liqiu: 'leaf',
  chushu: 'cloud',
  bailu: 'dew',
  qiufen: 'osmanthus',
  hanlu: 'chrysanthemum',
  shuangjiang: 'maple',
  lidong: 'plum',
  xiaoxue: 'snow',
  daxue: 'snow',
  dongzhi: 'plum',
  xiaohan: 'plum',
  dahan: 'lantern'
};

function renderMotifPath(kind, stroke, accent, isLineOnly) {
  switch (kind) {
    case 'willow':
      return `
  <path d="M510 -4 C535 16, 565 18, 646 8" stroke="${stroke}" stroke-width="1.3" fill="none" opacity="0.58"/>
  <path d="M548 12 Q540 52 526 94" stroke="${stroke}" stroke-width="1.05" fill="none" opacity="0.48"/>
  <path d="M582 14 Q576 58 564 102" stroke="${stroke}" stroke-width="1.15" fill="none" opacity="0.54"/>
  <path d="M614 11 Q610 48 602 88" stroke="${stroke}" stroke-width="1.0" fill="none" opacity="0.44"/>
  <ellipse cx="534" cy="48" rx="2.2" ry="6.5" transform="rotate(14 534 48)" fill="${isLineOnly ? stroke : accent}" opacity="${isLineOnly ? 0.30 : 0.42}"/>
  <ellipse cx="571" cy="64" rx="2.3" ry="7" transform="rotate(10 571 64)" fill="${isLineOnly ? stroke : accent}" opacity="${isLineOnly ? 0.30 : 0.46}"/>
  <ellipse cx="606" cy="54" rx="2" ry="6" transform="rotate(8 606 54)" fill="${isLineOnly ? stroke : accent}" opacity="${isLineOnly ? 0.28 : 0.38}"/>`;
    case 'rain':
      return `
  <g stroke="${stroke}" stroke-linecap="round" opacity="0.50">
    <line x1="518" y1="14" x2="508" y2="42" stroke-width="1.1"/>
    <line x1="556" y1="8" x2="544" y2="46" stroke-width="1.1"/>
    <line x1="596" y1="18" x2="586" y2="50" stroke-width="1.0"/>
    <line x1="622" y1="10" x2="612" y2="38" stroke-width="0.95"/>
  </g>
  <ellipse cx="540" cy="88" rx="28" ry="6.5" fill="none" stroke="${accent}" stroke-width="1.1" opacity="0.50"/>
  <ellipse cx="540" cy="88" rx="14" ry="3.2" fill="none" stroke="${accent}" stroke-width="1" opacity="0.65"/>
  <ellipse cx="602" cy="96" rx="18" ry="4.2" fill="none" stroke="${stroke}" stroke-width="0.95" opacity="0.38"/>`;
    case 'bamboo':
      return `
  <path d="M594 114 L584 4 M618 114 L624 18" stroke="${stroke}" stroke-width="1.45" stroke-linecap="round" opacity="0.52"/>
  <path d="M582 68 L592 67 M586 38 L594 37 M616 74 L625 74" stroke="${stroke}" stroke-width="1.7" opacity="0.62"/>
  <path d="M586 44 Q556 36 538 48 Q560 52 586 44Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.34" stroke="${stroke}" stroke-width="1.05" opacity="0.54"/>
  <path d="M589 66 Q564 74 548 88 Q570 82 589 66Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.30" stroke="${stroke}" stroke-width="1.05" opacity="0.48"/>
  <path d="M620 46 Q596 28 576 32 Q596 42 620 46Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.32" stroke="${stroke}" stroke-width="1.0" opacity="0.50"/>`;
    case 'swallow':
      return `
  <path d="M522 36 Q534 26 544 35 Q555 24 568 33 Q554 34 544 41 Q535 35 522 36Z" fill="${isLineOnly ? 'none' : stroke}" fill-opacity="0.36" stroke="${stroke}" stroke-width="1.15" opacity="0.58"/>
  <path d="M578 58 Q587 50 595 57 Q604 49 614 55 Q603 57 595 62 Q588 57 578 58Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.34" stroke="${accent}" stroke-width="1.1" opacity="0.52"/>
  <path d="M494 94 Q556 76 644 88" fill="none" stroke="${stroke}" stroke-width="0.9" stroke-dasharray="3 5" opacity="0.32"/>`;
    case 'lotus':
      return `
  <path d="M566 114 Q572 78 576 58" stroke="${stroke}" stroke-width="1.25" fill="none" opacity="0.50"/>
  <path d="M518 74 C522 50, 566 44, 594 58 C610 66, 608 82, 578 86 C546 90, 516 86, 518 74Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.20" stroke="${stroke}" stroke-width="1.15" opacity="0.62"/>
  <path d="M560 66 L532 68 M560 66 L546 56 M560 66 L584 62 M560 66 L578 78" stroke="${stroke}" stroke-width="0.85" opacity="0.40"/>
  <path d="M610 56 C604 38, 616 28, 620 42 C626 28, 636 38, 628 56 C622 62, 614 62, 610 56Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="1.1" opacity="0.66"/>`;
    case 'wheat':
      return `
  <path d="M548 112 Q568 62 606 18" stroke="${stroke}" stroke-width="1.2" fill="none" opacity="0.56"/>
  <g stroke="${stroke}" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.30" stroke-width="1" opacity="0.62">
    <ellipse cx="574" cy="58" rx="3.2" ry="7" transform="rotate(-24 574 58)"/>
    <ellipse cx="584" cy="46" rx="3.2" ry="7" transform="rotate(-20 584 46)"/>
    <ellipse cx="594" cy="34" rx="3" ry="6.5" transform="rotate(-16 594 34)"/>
    <ellipse cx="585" cy="64" rx="3" ry="6.8" transform="rotate(34 585 64)"/>
    <ellipse cx="596" cy="50" rx="3" ry="6.5" transform="rotate(36 596 50)"/>
  </g>
  <path d="M582 112 Q598 76 626 42" stroke="${accent}" stroke-width="1.05" fill="none" opacity="0.44"/>`;
    case 'wave':
      return `
  <path d="M474 88 Q506 72 538 88 T602 88 T652 88" fill="none" stroke="${stroke}" stroke-width="1.15" opacity="0.48"/>
  <path d="M498 100 Q530 84 562 100 T626 100" fill="none" stroke="${accent}" stroke-width="1.1" opacity="0.54"/>
  <circle cx="596" cy="36" r="15" fill="none" stroke="${stroke}" stroke-width="1" stroke-dasharray="2 3" opacity="0.40"/>`;
    case 'firefly':
      return `
  <path d="M518 112 Q536 74 526 42 M554 112 Q566 80 578 54" stroke="${stroke}" stroke-width="1.05" fill="none" opacity="0.40"/>
  <circle cx="548" cy="34" r="3" fill="${accent}" opacity="0.80"/>
  <circle cx="548" cy="34" r="9" fill="${accent}" opacity="0.18"/>
  <circle cx="598" cy="48" r="2.5" fill="${accent}" opacity="0.74"/>
  <circle cx="598" cy="48" r="8" fill="${accent}" opacity="0.16"/>
  <circle cx="574" cy="76" r="2.2" fill="${stroke}" opacity="0.55"/>
  <circle cx="622" cy="28" r="2" fill="${accent}" opacity="0.64"/>`;
    case 'cloud':
      return `
  <path d="M496 68 Q514 50 538 56 Q556 40 584 52 Q606 46 626 60 Q638 68 624 74 L504 74 Q488 74 496 68Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.15" stroke="${stroke}" stroke-width="1.15" opacity="0.52"/>
  <path d="M532 92 Q566 82 606 90 T648 88" fill="none" stroke="${accent}" stroke-width="1" opacity="0.42"/>`;
    case 'dew':
      return `
  <path d="M512 110 Q556 72 628 46" fill="none" stroke="${stroke}" stroke-width="1.2" opacity="0.52"/>
  <path d="M562 76 C562 66, 570 58, 570 58 C570 58, 578 66, 578 76 A8 8 0 0 1 562 76Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.24" stroke="${accent}" stroke-width="1.15" opacity="0.66"/>
  <circle cx="604" cy="58" r="3.5" fill="${isLineOnly ? 'none' : stroke}" fill-opacity="0.22" stroke="${stroke}" stroke-width="1.05" opacity="0.55"/>`;
    case 'osmanthus':
      return `
  <path d="M648 36 C604 42, 568 58, 524 88" fill="none" stroke="${stroke}" stroke-width="1.3" opacity="0.56"/>
  <path d="M578 58 Q562 42 544 46 Q558 58 578 58Z" fill="${isLineOnly ? 'none' : stroke}" fill-opacity="0.16" stroke="${stroke}" stroke-width="1" opacity="0.50"/>
  <g fill="${accent}" opacity="0.76">
    <circle cx="564" cy="64" r="2.2"/><circle cx="570" cy="68" r="2"/><circle cx="559" cy="70" r="1.9"/>
    <circle cx="598" cy="48" r="2.2"/><circle cx="604" cy="52" r="2"/><circle cx="601" cy="43" r="1.8"/>
    <circle cx="540" cy="80" r="1.9"/><circle cx="546" cy="83" r="1.8"/>
  </g>`;
    case 'chrysanthemum':
      return `
  <g transform="translate(588 54)" stroke="${accent}" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.16" stroke-width="1.05" opacity="0.66">
    <ellipse cx="0" cy="-14" rx="3.2" ry="11"/><ellipse cx="0" cy="14" rx="3.2" ry="11"/>
    <ellipse cx="-14" cy="0" rx="11" ry="3.2"/><ellipse cx="14" cy="0" rx="11" ry="3.2"/>
    <ellipse cx="-10" cy="-10" rx="3" ry="10" transform="rotate(-45 -10 -10)"/>
    <ellipse cx="10" cy="10" rx="3" ry="10" transform="rotate(-45 10 10)"/>
    <ellipse cx="10" cy="-10" rx="3" ry="10" transform="rotate(45 10 -10)"/>
    <ellipse cx="-10" cy="10" rx="3" ry="10" transform="rotate(45 -10 10)"/>
    <circle cx="0" cy="0" r="4" fill="${accent}" opacity="0.45"/>
  </g>
  <path d="M588 80 Q582 96 574 112" stroke="${stroke}" stroke-width="1.15" fill="none" opacity="0.46"/>`;
    case 'maple':
      return `
  <path d="M590 78 L590 112" stroke="${stroke}" stroke-width="1.15" opacity="0.46"/>
  <path d="M590 76 L568 70 L576 62 L556 50 L574 48 L572 30 L586 42 L590 22 L596 42 L610 30 L608 48 L624 50 L604 62 L612 70 Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="1.15" stroke-linejoin="round" opacity="0.68"/>
  <path d="M532 42 L542 36 L538 48 Z" fill="${accent}" opacity="0.40"/>`;
    case 'snow':
      return `
  <g transform="translate(588 52)" stroke="${accent}" stroke-width="1.15" stroke-linecap="round" opacity="0.66">
    <line x1="0" y1="-20" x2="0" y2="20"/>
    <line x1="-17.3" y1="-10" x2="17.3" y2="10"/>
    <line x1="-17.3" y1="10" x2="17.3" y2="-10"/>
    <path d="M-4 -14 L0 -10 L4 -14 M-4 14 L0 10 L4 14" fill="none"/>
    <path d="M-14 -3 L-9 -5 L-10 -10 M14 3 L9 5 L10 10" fill="none"/>
  </g>
  <circle cx="536" cy="34" r="2.2" fill="${stroke}" opacity="0.40"/>
  <circle cx="550" cy="78" r="2.8" fill="${accent}" opacity="0.36"/>
  <circle cx="624" cy="82" r="2" fill="${stroke}" opacity="0.38"/>`;
    case 'lantern':
      return `
  <line x1="592" y1="0" x2="592" y2="24" stroke="${stroke}" stroke-width="1.15" opacity="0.54"/>
  <ellipse cx="592" cy="48" rx="18" ry="22" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.20" stroke="${accent}" stroke-width="1.25" opacity="0.72"/>
  <path d="M592 26 C582 38, 582 58, 592 70 M592 26 C602 38, 602 58, 592 70" fill="none" stroke="${accent}" stroke-width="0.95" opacity="0.50"/>
  <rect x="584" y="23" width="16" height="4" rx="1.5" fill="${stroke}" opacity="0.58"/>
  <rect x="585" y="69" width="14" height="4" rx="1.5" fill="${stroke}" opacity="0.58"/>
  <line x1="592" y1="73" x2="592" y2="92" stroke="${accent}" stroke-width="1.1" opacity="0.58"/>`;
    case 'leaf':
      return `
  <path d="M536 96 C552 54, 592 32, 626 30 C618 68, 582 96, 536 96Z" fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.20" stroke="${stroke}" stroke-width="1.15" opacity="0.62"/>
  <path d="M524 106 Q574 68 622 33" fill="none" stroke="${stroke}" stroke-width="1.1" opacity="0.52"/>`;
    default: // plum
      return `
  <path d="M648 22 C602 32, 572 52, 532 78 C516 88, 502 92, 486 94" fill="none" stroke="${stroke}" stroke-width="2.1" stroke-linecap="round" opacity="0.88"/>
  <path d="M584 48 Q564 30 542 26" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" opacity="0.82"/>
  <g fill="${isLineOnly ? 'none' : accent}" fill-opacity="0.48" stroke="${accent}" stroke-width="1.6" opacity="0.94">
    <circle cx="556" cy="29" r="6"/><circle cx="596" cy="44" r="7"/>
    <circle cx="536" cy="76" r="5.5"/><circle cx="622" cy="30" r="5"/>
  </g>`;
  }
}

export function renderSolarTermBackdropSvg(styleKey, termId = 'dongzhi', mode = 'light') {
  const term =
    SOLAR_TERM_CATALOG.find((t) => t.id === termId) ||
    SOLAR_TERM_CATALOG.find((t) => t.id === 'dongzhi');
  const isDark = mode === 'dark';
  const col = isDark ? term.dark : term.light;
  const sec = isDark ? term.dotDark : term.dotLight;
  const ink = isDark ? '#cfd7e3' : '#2f3744';
  const softInk = isDark ? '#8b97a8' : '#7b8798';
  const bgFill = isDark ? '#252527' : '#ffffff';
  const paperFill = isDark ? '#242529' : '#fbf9f4';
  const kind = TERM_KIND_MAP[term.id] || 'plum';

  let body = '';
  if (styleKey === 'minimal-line') {
    body = `  <rect width="640" height="110" fill="${bgFill}"/>\n${renderMotifPath(kind, ink, col, true)}`;
  } else if (styleKey === 'shuimo') {
    body = `  <defs>
    <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${ink}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${ink}" stop-opacity="0.04"/>
    </linearGradient>
    <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${col}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${col}" stop-opacity="0.02"/>
    </linearGradient>
  </defs>
  <rect width="640" height="110" fill="${bgFill}"/>
  <path d="M330 112 Q410 62 482 82 T600 54 L646 70 L646 112 Z" fill="url(#m1)"/>
  <path d="M418 112 Q492 72 556 86 T646 62 L646 112 Z" fill="url(#m2)"/>
${renderMotifPath(kind, ink, col, false)}
  <rect x="612" y="78" width="18" height="18" rx="3" fill="${sec}" fill-opacity="0.14" stroke="${sec}" stroke-width="1.3" opacity="0.78"/>
  <text x="621" y="91" text-anchor="middle" font-size="10.5" fill="${sec}" opacity="0.88" font-family="serif">${term.zh[0]}</text>`;
  } else if (styleKey === 'jieqi-minimal') {
    body = `  <rect width="640" height="110" fill="${bgFill}"/>
  <circle cx="580" cy="54" r="36" fill="${col}" opacity="${isDark ? 0.34 : 0.28}"/>
  <circle cx="624" cy="94" r="42" fill="${sec}" opacity="${isDark ? 0.26 : 0.22}"/>
  <path d="M450 110 Q522 74 586 92 T646 76 L646 112 Z" fill="${col}" opacity="${isDark ? 0.24 : 0.20}"/>
${renderMotifPath(kind, col, sec, false)}`;
  } else if (styleKey === 'jieqi-watercolor') {
    body = `  <defs>
    <radialGradient id="wc1" cx="82%" cy="30%" r="40%">
      <stop offset="0%" stop-color="${col}" stop-opacity="${isDark ? 0.48 : 0.42}"/>
      <stop offset="65%" stop-color="${col}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${col}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="wc2" cx="92%" cy="86%" r="36%">
      <stop offset="0%" stop-color="${sec}" stop-opacity="${isDark ? 0.40 : 0.36}"/>
      <stop offset="100%" stop-color="${sec}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="wc3" cx="14%" cy="90%" r="32%">
      <stop offset="0%" stop-color="${col}" stop-opacity="${isDark ? 0.24 : 0.20}"/>
      <stop offset="100%" stop-color="${col}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="110" fill="${paperFill}"/>
  <rect width="640" height="110" fill="url(#wc1)"/>
  <rect width="640" height="110" fill="url(#wc2)"/>
  <rect width="640" height="110" fill="url(#wc3)"/>
${renderMotifPath(kind, col, sec, false)}`;
  } else if (styleKey === 'museum-scroll') {
    body = `  <rect width="640" height="110" fill="${bgFill}"/>
  <line x1="484" y1="14" x2="484" y2="96" stroke="${softInk}" stroke-width="1" opacity="0.48"/>
  <text x="500" y="42" font-size="23" font-weight="600" font-family="Georgia, serif" fill="${ink}" opacity="0.34">${term.zh[0]}</text>
  <text x="500" y="70" font-size="23" font-weight="600" font-family="Georgia, serif" fill="${ink}" opacity="0.34">${term.zh[1]}</text>
  <text x="500" y="92" font-size="9.5" fill="${col}" opacity="0.72" letter-spacing="1">${term.motif}</text>
${renderMotifPath(kind, ink, col, true)}
  <circle cx="540" cy="24" r="2.2" fill="${col}" opacity="0.62"/>
  <circle cx="566" cy="86" r="1.9" fill="${sec}" opacity="0.56"/>`;
  } else {
    // botanical
    body = `  <rect width="640" height="110" fill="${bgFill}"/>
  <path d="M442 112 C494 88, 556 80, 646 94 L646 114 L442 114 Z" fill="${col}" opacity="${isDark ? 0.26 : 0.20}"/>
  <g transform="translate(8, 6)">
${renderMotifPath(kind, col, col, false)}
  </g>
  <path d="M464 104 Q508 88 550 102" fill="none" stroke="${col}" stroke-width="1.5" opacity="0.68"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 110" preserveAspectRatio="xMaxYMid slice">\n${body}\n</svg>\n`;
}

export const EVERGREEN_FOUR_SEASONS = [
  {
    id: 'season-spring',
    styleKey: 'jieqi-watercolor',
    termId: 'lichun',
    zh: '春分 · 淡彩垂柳',
    shortZh: '春柳',
    en: 'Spring · Willow Watercolor',
    shortEn: 'Willow',
    swatch: { light: '#4a8c74', dark: '#84ccb2' }
  },
  {
    id: 'season-summer',
    styleKey: 'shuimo',
    termId: 'xiazhi',
    zh: '夏至 · 留白荷墨',
    shortZh: '夏荷',
    en: 'Summer · Lotus Ink Wash',
    shortEn: 'Lotus',
    swatch: { light: '#1d6b6e', dark: '#68c8cc' }
  },
  {
    id: 'season-autumn',
    styleKey: 'botanical',
    termId: 'shuangjiang',
    zh: '霜降 · 丹枫枝影',
    shortZh: '秋枫',
    en: 'Autumn · Maple Botanical',
    shortEn: 'Maple',
    swatch: { light: '#9a4c32', dark: '#e89c7e' }
  },
  {
    id: 'season-winter',
    styleKey: 'minimal-line',
    termId: 'dongzhi',
    zh: '冬至 · 寒梅细线',
    shortZh: '冬梅',
    en: 'Winter · Plum Hairline',
    shortEn: 'Plum',
    swatch: { light: '#325d73', dark: '#7db8d1' }
  }
];

export function writeEvergreenFourSeasonsBackdrops(themeOutDir) {
  const bgDir = path.join(themeOutDir, 'assets', 'backgrounds');
  fs.mkdirSync(bgDir, { recursive: true });
  const written = [];
  for (const item of EVERGREEN_FOUR_SEASONS) {
    for (const mode of ['light', 'dark']) {
      const rel = `assets/backgrounds/${item.id}-${mode}.svg`;
      fs.writeFileSync(
        path.join(themeOutDir, rel),
        renderSolarTermBackdropSvg(item.styleKey, item.termId, mode),
        'utf8'
      );
    }
    written.push({
      ...item,
      lightSrc: `assets/backgrounds/${item.id}-light.svg`,
      darkSrc: `assets/backgrounds/${item.id}-dark.svg`
    });
  }
  return written;
}

export function writeSolarStyleBackdrops(themeOutDir, termId, styleKeys = null) {
  const bgDir = path.join(themeOutDir, 'assets', 'backgrounds');
  fs.mkdirSync(bgDir, { recursive: true });
  const list = Array.isArray(styleKeys) && styleKeys.length > 0
    ? SOLAR_BACKDROP_STYLES.filter((s) => styleKeys.includes(s.key))
    : SOLAR_BACKDROP_STYLES;

  const written = [];
  for (const st of list) {
    for (const mode of ['light', 'dark']) {
      const rel = `assets/backgrounds/solar-${st.key}-${mode}.svg`;
      fs.writeFileSync(path.join(themeOutDir, rel), renderSolarTermBackdropSvg(st.key, termId, mode), 'utf8');
    }
    written.push(st);
  }
  return written;
}

export function parseSolarBackdropId(id) {
  if (!id || typeof id !== 'string') return null;
  for (const st of SOLAR_BACKDROP_STYLES) {
    if (id === st.id) return { style: st, termId: null };
    if (id.startsWith(`${st.id}-`)) {
      const suffix = id.slice(st.id.length + 1);
      const term = SOLAR_TERM_CATALOG.find((t) => t.id === suffix);
      if (term) return { style: st, termId: term.id };
    }
  }
  return null;
}
