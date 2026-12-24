/**
 * Layer 1 (`backdrop`): Static Composer Canvas & Scenic Texture Engine (v6.0)
 *
 * Strictly responsible ONLY for static canvas artwork & surface textures mounted in
 * Kettu's native `backgrounds.composer` (`.kettu-theme-bg`), where users get native
 * Softness Veil (`overlayOpacity`) and Blur (`blur`) sliders!
 *
 * Completely decoupled from:
 *  - Layer 2 (`ambient`): Inner animated snowfall / rain / petals / aurora
 *  - Layer 3 (`border`): State-responsive border glow
 *  - Layer 5 (`perimeter`): Outer overhanging snow cap & outer falling particles
 *
 * Reverse-contrast calibrated for Kettu's WCAG >= 4.5:1 scrim (`0.58` light / `0.68` dark),
 * while keeping the central 82% typing zone serene and clutter-free.
 */
import fs from 'node:fs';
import path from 'node:path';

export const SCENIC_STATIC_BACKDROPS = [
  {
    id: 'snowfield-frost',
    zh: '冬日雪地 · 雪坡霜花',
    shortZh: '雪坡',
    en: 'Winter Snowfield · Frost',
    shortEn: 'Snow',
    desc: '框底起伏银白雪地缓坡与四角羽毛状六角冰晶霜花，中央打字区清澈留白，绝配框内飘雪与框顶覆雪。',
    swatch: { light: '#6ba3dc', dark: '#8ec6fc' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'center'
  },
  {
    id: 'sakura-mist',
    zh: '春樱粉雾 · 垂樱留白',
    shortZh: '樱雾',
    en: 'Spring Sakura · Wash',
    shortEn: 'Sakura',
    desc: '右上与左下角落柔美粉樱花枝与散落花瓣静影，温润淡雅。',
    swatch: { light: '#d884a0', dark: '#f2a6c0' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'right'
  },
  {
    id: 'rainy-window',
    zh: '深夜雨窗 · 窗景散景',
    shortZh: '雨窗',
    en: 'Rainy Window · Bokeh',
    shortEn: 'Rain',
    desc: '静谧窗框剪影与远处暖橘/靛蓝街灯柔焦光斑，适合搭配细雨动态效果与像素狐狸。',
    swatch: { light: '#4e84b0', dark: '#7cb8e8' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'right'
  },
  {
    id: 'firefly-meadow',
    zh: '夏夜草木 · 草影暮色',
    shortZh: '夏草',
    en: 'Summer Meadow · Dusk',
    shortEn: 'Meadow',
    desc: '底缘轻柔摇曳的夏夜细草剪影与青靛暮色微晕，适合搭配流萤动态效果与三花猫。',
    swatch: { light: '#4a8a78', dark: '#84ccb4' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'bottom'
  },
  {
    id: 'aurora-frost-glass',
    zh: '极光磨砂 · 弥散流彩',
    shortZh: '极光',
    en: 'Aurora Glass · Mist',
    shortEn: 'Aurora',
    desc: '现代极简弥散蓝紫与青翠柔光玻璃底纹，通透克制。',
    swatch: { light: '#5c8ee6', dark: '#86b4ff' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'center'
  },
  {
    id: 'washi-paper',
    zh: '温润和纸 · 纤维肌理',
    shortZh: '和纸',
    en: 'Washi Linen · Paper',
    shortEn: 'Washi',
    desc: '细腻低对比度东方和纸交叉纤维纹理，书卷气息浓厚。',
    swatch: { light: '#b8aa96', dark: '#6e665c' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'center'
  },
  {
    id: 'dot-matrix',
    zh: '微点阵纸 · 几何底纹',
    shortZh: '点阵',
    en: 'Micro-Dot · Minimal',
    shortEn: 'Dots',
    desc: '清爽现代的等距微点阵工程手账底纹，百搭耐看。',
    swatch: { light: '#8ea0b8', dark: '#64768c' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'center'
  }
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildFrostBranchSvg(x0, y0, len, ang, stroke, opacity, depth = 0) {
  const x1 = x0 + Math.cos(ang) * len;
  const y1 = y0 + Math.sin(ang) * len;
  const w = Math.max(0.55, 1.45 - depth * 0.38);
  let out = `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${stroke}" stroke-width="${w.toFixed(2)}" stroke-linecap="round" opacity="${opacity.toFixed(2)}"/>`;

  if (depth < 2 && len > 6) {
    const steps = depth === 0 ? 4 : 2;
    for (let i = 1; i <= steps; i++) {
      const t = i / (steps + 0.42);
      const bx = x0 + (x1 - x0) * t;
      const by = y0 + (y1 - y0) * t;
      const subLen = len * (0.5 - t * 0.15);
      out += buildFrostBranchSvg(bx, by, subLen, ang + 0.56, stroke, opacity * 0.84, depth + 1);
      out += buildFrostBranchSvg(bx, by, subLen, ang - 0.56, stroke, opacity * 0.84, depth + 1);
    }
  }
  return out;
}

function drawSixPointCrystal(cx, cy, r, stroke, op) {
  const parts = [];
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3;
    const dx = Math.cos(a) * r;
    const dy = Math.sin(a) * r;
    parts.push(`<line x1="${(cx - dx).toFixed(1)}" y1="${(cy - dy).toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${(cy + dy).toFixed(1)}" stroke="${stroke}" stroke-width="1.05" stroke-linecap="round" opacity="${op}"/>`);
  }
  return parts.join('');
}

export function renderScenicStaticBackdropSvg(id, mode = 'light') {
  const isDark = mode === 'dark';

  if (id === 'snowfield-frost') {
    const rng = mulberry32(20261225);
    const wash = isDark ? '#7ec0ff' : '#8cbce8';
    const hillBack = isDark ? '#3a5578' : '#e4f0fc';
    const hillFront = isDark ? '#4a6b94' : '#d8eafb';
    const hillRim = isDark ? '#9ed2ff' : '#a4caee';
    const crystal = isDark ? '#b2dcff' : '#88b8e4';
    const dust = isDark ? '#d2eaff' : '#9cc4e8';

    const branches = [
      buildFrostBranchSvg(798, 3, 46, Math.PI * 0.74, crystal, isDark ? 0.56 : 0.38),
      buildFrostBranchSvg(780, 0, 34, Math.PI * 0.63, crystal, isDark ? 0.46 : 0.30),
      buildFrostBranchSvg(800, 24, 36, Math.PI * 0.88, crystal, isDark ? 0.44 : 0.28),
      buildFrostBranchSvg(754, 0, 24, Math.PI * 0.56, crystal, isDark ? 0.36 : 0.24),
      buildFrostBranchSvg(798, 130, 42, -Math.PI * 0.76, crystal, isDark ? 0.50 : 0.34),
      buildFrostBranchSvg(774, 132, 30, -Math.PI * 0.62, crystal, isDark ? 0.42 : 0.26),
      buildFrostBranchSvg(4, 130, 38, -Math.PI * 0.24, crystal, isDark ? 0.46 : 0.30),
      buildFrostBranchSvg(28, 132, 26, -Math.PI * 0.36, crystal, isDark ? 0.36 : 0.22),
      buildFrostBranchSvg(2, 4, 28, Math.PI * 0.25, crystal, isDark ? 0.36 : 0.22)
    ].join('\n  ');

    const dots = [];
    for (let i = 0; i < 84; i++) {
      const right = i < 56;
      const x = right ? 800 - Math.pow(rng(), 1.85) * 165 : Math.pow(rng(), 1.8) * 120;
      const y = rng() * 132;
      const r = 0.65 + rng() * 1.05;
      const op = (isDark ? 0.20 : 0.14) + rng() * (isDark ? 0.26 : 0.18);
      dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${dust}" opacity="${op.toFixed(2)}"/>`);
    }

    const crystals = [
      drawSixPointCrystal(742, 24, 5.0, crystal, isDark ? 0.48 : 0.34),
      drawSixPointCrystal(772, 62, 4.0, crystal, isDark ? 0.42 : 0.28),
      drawSixPointCrystal(48, 110, 4.4, crystal, isDark ? 0.42 : 0.28),
      drawSixPointCrystal(716, 108, 3.8, crystal, isDark ? 0.38 : 0.26)
    ].join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="sfTR" cx="100%" cy="0%" r="32%">
      <stop offset="0%" stop-color="${wash}" stop-opacity="${isDark ? '0.24' : '0.16'}"/>
      <stop offset="62%" stop-color="${wash}" stop-opacity="${isDark ? '0.07' : '0.04'}"/>
      <stop offset="100%" stop-color="${wash}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sfBL" cx="0%" cy="100%" r="28%">
      <stop offset="0%" stop-color="${wash}" stop-opacity="${isDark ? '0.18' : '0.12'}"/>
      <stop offset="100%" stop-color="${wash}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="url(#sfTR)"/>
  <rect width="800" height="132" fill="url(#sfBL)"/>
  <path d="M 0 132 L 0 116 C 105 108, 220 122, 355 124 C 520 126, 655 104, 800 112 L 800 132 Z" fill="${hillBack}" opacity="${isDark ? '0.36' : '0.42'}"/>
  <path d="M 0 132 L 0 122 C 135 116, 260 127, 425 126 C 590 125, 695 112, 800 118 L 800 132 Z" fill="${hillFront}" opacity="${isDark ? '0.44' : '0.46'}"/>
  <path d="M 0 122 C 135 116, 260 127, 425 126 C 590 125, 695 112, 800 118" fill="none" stroke="${hillRim}" stroke-width="1.0" opacity="${isDark ? '0.46' : '0.38'}"/>
  ${dots.join('\n  ')}
  ${crystals}
  ${branches}
</svg>\n`;
  }

  if (id === 'sakura-mist') {
    const glow = isDark ? '#e888ac' : '#f0a6c0';
    const branch = isDark ? '#c68e9e' : '#a8788a';
    const petal = isDark ? '#f7b2ca' : '#eba0ba';
    const petalSoft = isDark ? '#ffd0e0' : '#f8c8da';

    const blossoms = [
      [748, 26, 8.5], [776, 44, 7.0], [716, 18, 6.5], [684, 34, 5.5], [764, 88, 6.0],
      [34, 110, 6.5], [64, 118, 5.0]
    ]
      .map(([cx, cy, r]) => {
        const ps = [];
        for (let i = 0; i < 5; i++) {
          const a = (i * 72 - 18) * (Math.PI / 180);
          const px = cx + Math.cos(a) * r * 0.72;
          const py = cy + Math.sin(a) * r * 0.72;
          ps.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${petal}" opacity="${isDark ? '0.48' : '0.38'}"/>`);
        }
        ps.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.24).toFixed(1)}" fill="${petalSoft}" opacity="${isDark ? '0.68' : '0.58'}"/>`);
        return ps.join('');
      })
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="skGlowR" cx="96%" cy="14%" r="34%">
      <stop offset="0%" stop-color="${glow}" stop-opacity="${isDark ? '0.24' : '0.16'}"/>
      <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="skGlowL" cx="4%" cy="96%" r="26%">
      <stop offset="0%" stop-color="${glow}" stop-opacity="${isDark ? '0.18' : '0.12'}"/>
      <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="url(#skGlowR)"/>
  <rect width="800" height="132" fill="url(#skGlowL)"/>
  <path d="M 804 8 C 762 14, 724 22, 668 38" fill="none" stroke="${branch}" stroke-width="1.4" stroke-linecap="round" opacity="${isDark ? '0.46' : '0.34'}"/>
  <path d="M 744 20 C 756 34, 770 42, 792 52" fill="none" stroke="${branch}" stroke-width="1.0" stroke-linecap="round" opacity="${isDark ? '0.42' : '0.30'}"/>
  ${blossoms}
</svg>\n`;
  }

  if (id === 'rainy-window') {
    const pane = isDark ? '#5c84ad' : '#96b6d6';
    const warmBokeh = isDark ? '#f4b46a' : '#eab06e';
    const coolBokeh = isDark ? '#6ab4f2' : '#84b8e6';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="rwWarm" cx="88%" cy="76%" r="22%">
      <stop offset="0%" stop-color="${warmBokeh}" stop-opacity="${isDark ? '0.26' : '0.16'}"/>
      <stop offset="100%" stop-color="${warmBokeh}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="rwCool" cx="94%" cy="22%" r="30%">
      <stop offset="0%" stop-color="${coolBokeh}" stop-opacity="${isDark ? '0.24' : '0.16'}"/>
      <stop offset="100%" stop-color="${coolBokeh}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="url(#rwCool)"/>
  <rect width="800" height="132" fill="url(#rwWarm)"/>
  <line x1="688" y1="0" x2="688" y2="132" stroke="${pane}" stroke-width="1.1" opacity="${isDark ? '0.28' : '0.22'}"/>
  <line x1="628" y1="68" x2="800" y2="68" stroke="${pane}" stroke-width="1.0" opacity="${isDark ? '0.22' : '0.18'}"/>
  <circle cx="734" cy="92" r="14" fill="${warmBokeh}" opacity="${isDark ? '0.18' : '0.12'}"/>
  <circle cx="764" cy="42" r="18" fill="${coolBokeh}" opacity="${isDark ? '0.16' : '0.11'}"/>
  <circle cx="656" cy="102" r="9" fill="${warmBokeh}" opacity="${isDark ? '0.14' : '0.10'}"/>
</svg>\n`;
  }

  if (id === 'firefly-meadow') {
    const mist = isDark ? '#4ea894' : '#7ec2ae';
    const amber = isDark ? '#f2cf68' : '#e6c05e';
    const blade = isDark ? '#66a892' : '#6aa692';

    const blades = [
      'M 18 132 Q 26 98 38 82',
      'M 32 132 Q 30 104 18 90',
      'M 54 132 Q 62 106 74 94',
      'M 726 132 Q 716 96 698 80',
      'M 748 132 Q 754 94 770 74',
      'M 772 132 Q 764 102 746 88',
      'M 786 132 Q 792 104 798 86'
    ]
      .map((d) => `<path d="${d}" fill="none" stroke="${blade}" stroke-width="1.35" stroke-linecap="round" opacity="${isDark ? '0.46' : '0.32'}"/>`)
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="fmMist" cx="92%" cy="88%" r="34%">
      <stop offset="0%" stop-color="${mist}" stop-opacity="${isDark ? '0.24' : '0.15'}"/>
      <stop offset="100%" stop-color="${mist}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="fmGlow" cx="84%" cy="36%" r="22%">
      <stop offset="0%" stop-color="${amber}" stop-opacity="${isDark ? '0.22' : '0.14'}"/>
      <stop offset="100%" stop-color="${amber}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="url(#fmMist)"/>
  <rect width="800" height="132" fill="url(#fmGlow)"/>
  ${blades}
</svg>\n`;
  }

  if (id === 'aurora-frost-glass') {
    const c1 = isDark ? '#6ca8ff' : '#7eaef6';
    const c2 = isDark ? '#5ed6b4' : '#6ed0b4';
    const c3 = isDark ? '#e48cc2' : '#e49cc8';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="ag1" cx="92%" cy="16%" r="40%">
      <stop offset="0%" stop-color="${c1}" stop-opacity="${isDark ? '0.24' : '0.15'}"/>
      <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ag2" cx="76%" cy="94%" r="34%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="${isDark ? '0.20' : '0.13'}"/>
      <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ag3" cx="8%" cy="92%" r="28%">
      <stop offset="0%" stop-color="${c3}" stop-opacity="${isDark ? '0.16' : '0.10'}"/>
      <stop offset="100%" stop-color="${c3}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="url(#ag1)"/>
  <rect width="800" height="132" fill="url(#ag2)"/>
  <rect width="800" height="132" fill="url(#ag3)"/>
</svg>\n`;
  }

  if (id === 'washi-paper') {
    const fiber = isDark ? '#9c9282' : '#b4a896';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <pattern id="washiPat" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 0 14 L 28 14 M 14 0 L 14 28" stroke="${fiber}" stroke-width="0.6" opacity="${isDark ? '0.16' : '0.14'}"/>
      <path d="M 0 0 L 28 28 M 28 0 L 0 28" stroke="${fiber}" stroke-width="0.45" opacity="${isDark ? '0.10' : '0.09'}"/>
    </pattern>
  </defs>
  <rect width="800" height="132" fill="url(#washiPat)"/>
</svg>\n`;
  }

  // dot-matrix
  const dot = isDark ? '#8a99ad' : '#94a3b8';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <pattern id="dotPat" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="8" r="1.0" fill="${dot}" opacity="${isDark ? '0.24' : '0.20'}"/>
    </pattern>
  </defs>
  <rect width="800" height="132" fill="url(#dotPat)"/>
</svg>\n`;
}

/**
 * Write requested static scenic backdrop SVG pairs (`light` & `dark`) into `themeOutDir/assets/backgrounds/`.
 */
export function writeScenicStaticBackdrops(themeOutDir, filterIds = null) {
  const outDir = path.join(themeOutDir, 'assets', 'backgrounds');
  fs.mkdirSync(outDir, { recursive: true });
  const targets = filterIds
    ? SCENIC_STATIC_BACKDROPS.filter((b) => filterIds.includes(b.id))
    : SCENIC_STATIC_BACKDROPS;

  for (const item of targets) {
    fs.writeFileSync(
      path.join(outDir, `static-${item.id}-light.svg`),
      renderScenicStaticBackdropSvg(item.id, 'light'),
      'utf8'
    );
    fs.writeFileSync(
      path.join(outDir, `static-${item.id}-dark.svg`),
      renderScenicStaticBackdropSvg(item.id, 'dark'),
      'utf8'
    );
  }
  return targets;
}
