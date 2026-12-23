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
    zh: '冬日雪地冰晶（静态雪坡与霜花）',
    en: 'Winter Snowfield & Frost Crystals',
    desc: '框底起伏银白雪地缓坡与四角羽毛状六角冰晶霜花，中央打字区清澈留白，绝配框内飘雪与框顶覆雪。',
    swatch: { light: '#6ba3dc', dark: '#8ec6fc' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'center'
  },
  {
    id: 'sakura-mist',
    zh: '春樱粉雾花影（静态垂樱留白）',
    en: 'Spring Sakura Blossom Wash',
    desc: '右上与左下角落柔美粉樱花枝与散落花瓣静影，温润淡雅。',
    swatch: { light: '#d884a0', dark: '#f2a6c0' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'right'
  },
  {
    id: 'rainy-window',
    zh: '深夜雨窗微光（静态窗景散景）',
    en: 'Cozy Rainy Window Bokeh',
    desc: '静谧窗框剪影与远处暖橘/靛蓝街灯柔焦光斑，适合搭配细雨动态效果与像素狐狸。',
    swatch: { light: '#4e84b0', dark: '#7cb8e8' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'right'
  },
  {
    id: 'firefly-meadow',
    zh: '夏夜草木微岚（静态草影暮色）',
    en: 'Summer Twilight Meadow',
    desc: '底缘轻柔摇曳的夏夜细草剪影与青靛暮色微晕，适合搭配流萤动态效果与三花猫。',
    swatch: { light: '#4a8a78', dark: '#84ccb4' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'bottom'
  },
  {
    id: 'aurora-frost-glass',
    zh: '极光柔雾磨砂（静态流彩底纹）',
    en: 'Aurora Frosted Glass Wash',
    desc: '现代极简弥散蓝紫与青翠柔光玻璃底纹，通透克制。',
    swatch: { light: '#5c8ee6', dark: '#86b4ff' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'center'
  },
  {
    id: 'washi-paper',
    zh: '温润宣纸和纸（静态纤维肌理）',
    en: 'Warm Washi Linen Texture',
    desc: '细腻低对比度东方和纸交叉纤维纹理，书卷气息浓厚。',
    swatch: { light: '#b8aa96', dark: '#6e665c' },
    scrimLight: 0.58,
    scrimDark: 0.68,
    position: 'center'
  },
  {
    id: 'dot-matrix',
    zh: '极简微点阵纸纹（静态几何底纹）',
    en: 'Minimal Micro-Dot Grid',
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
  const baseBg = isDark ? '#1e222b' : '#f8fbff';

  if (id === 'snowfield-frost') {
    const rng = mulberry32(20261225);
    const skyBg = isDark ? '#1a2230' : '#f3f8ff';
    const wash = isDark ? '#6eb4f8' : '#6ca6e2';
    const hillBack = isDark ? '#324966' : '#cbe1f8';
    const hillFront = isDark ? '#436287' : '#b4d4f4';
    const hillRim = isDark ? '#9cd0ff' : '#69a2dc';
    const crystal = isDark ? '#a8d6ff' : '#538ec9';
    const dust = isDark ? '#cbe6ff' : '#6aa3dc';

    const branches = [
      buildFrostBranchSvg(798, 3, 54, Math.PI * 0.74, crystal, 0.88),
      buildFrostBranchSvg(780, 0, 40, Math.PI * 0.63, crystal, 0.76),
      buildFrostBranchSvg(800, 26, 42, Math.PI * 0.88, crystal, 0.74),
      buildFrostBranchSvg(750, 0, 28, Math.PI * 0.56, crystal, 0.62),
      buildFrostBranchSvg(798, 130, 48, -Math.PI * 0.76, crystal, 0.82),
      buildFrostBranchSvg(774, 132, 34, -Math.PI * 0.62, crystal, 0.68),
      buildFrostBranchSvg(4, 130, 44, -Math.PI * 0.24, crystal, 0.78),
      buildFrostBranchSvg(28, 132, 30, -Math.PI * 0.36, crystal, 0.64),
      buildFrostBranchSvg(2, 4, 34, Math.PI * 0.25, crystal, 0.64)
    ].join('\n  ');

    const dots = [];
    for (let i = 0; i < 120; i++) {
      const right = i < 78;
      const x = right ? 800 - Math.pow(rng(), 1.75) * 185 : Math.pow(rng(), 1.7) * 140;
      const y = rng() * 132;
      const r = 0.7 + rng() * 1.25;
      const op = 0.35 + rng() * 0.5;
      dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${dust}" opacity="${op.toFixed(2)}"/>`);
    }

    const crystals = [
      drawSixPointCrystal(736, 26, 5.5, crystal, 0.72),
      drawSixPointCrystal(768, 64, 4.5, crystal, 0.65),
      drawSixPointCrystal(52, 108, 5.0, crystal, 0.68),
      drawSixPointCrystal(714, 106, 4.2, crystal, 0.62)
    ].join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="sfTR" cx="100%" cy="0%" r="36%">
      <stop offset="0%" stop-color="${wash}" stop-opacity="0.46"/>
      <stop offset="65%" stop-color="${wash}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${wash}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sfBL" cx="0%" cy="100%" r="32%">
      <stop offset="0%" stop-color="${wash}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${wash}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="${skyBg}"/>
  <rect width="800" height="132" fill="url(#sfTR)"/>
  <rect width="800" height="132" fill="url(#sfBL)"/>
  <path d="M 0 132 L 0 112 C 95 102, 210 118, 340 122 C 510 126, 650 98, 800 106 L 800 132 Z" fill="${hillBack}" opacity="0.72"/>
  <path d="M 0 132 L 0 120 C 130 112, 250 126, 420 125 C 585 124, 695 108, 800 114 L 800 132 Z" fill="${hillFront}" opacity="0.82"/>
  <path d="M 0 120 C 130 112, 250 126, 420 125 C 585 124, 695 108, 800 114" fill="none" stroke="${hillRim}" stroke-width="1.3" opacity="0.76"/>
  ${dots.join('\n  ')}
  ${crystals}
  ${branches}
</svg>\n`;
  }

  if (id === 'sakura-mist') {
    const bg = isDark ? '#211c24' : '#fff9fb';
    const glow = isDark ? '#e888ac' : '#eb94b2';
    const branch = isDark ? '#c68e9e' : '#8c586a';
    const petal = isDark ? '#f7b2ca' : '#e47fa2';
    const petalSoft = isDark ? '#ffd0e0' : '#f4adc6';

    const blossoms = [
      [748, 26, 9], [776, 44, 7.5], [716, 18, 7], [684, 34, 6], [764, 88, 6.5],
      [34, 110, 7], [64, 118, 5.5]
    ]
      .map(([cx, cy, r]) => {
        const ps = [];
        for (let i = 0; i < 5; i++) {
          const a = (i * 72 - 18) * (Math.PI / 180);
          const px = cx + Math.cos(a) * r * 0.72;
          const py = cy + Math.sin(a) * r * 0.72;
          ps.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${petal}" opacity="0.76"/>`);
        }
        ps.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.24).toFixed(1)}" fill="${petalSoft}" opacity="0.95"/>`);
        return ps.join('');
      })
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="skGlowR" cx="96%" cy="14%" r="36%">
      <stop offset="0%" stop-color="${glow}" stop-opacity="0.44"/>
      <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="skGlowL" cx="4%" cy="96%" r="28%">
      <stop offset="0%" stop-color="${glow}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="${bg}"/>
  <rect width="800" height="132" fill="url(#skGlowR)"/>
  <rect width="800" height="132" fill="url(#skGlowL)"/>
  <path d="M 804 8 C 762 14, 724 22, 668 38" fill="none" stroke="${branch}" stroke-width="1.8" stroke-linecap="round" opacity="0.74"/>
  <path d="M 744 20 C 756 34, 770 42, 792 52" fill="none" stroke="${branch}" stroke-width="1.3" stroke-linecap="round" opacity="0.68"/>
  ${blossoms}
</svg>\n`;
  }

  if (id === 'rainy-window') {
    const bg = isDark ? '#18202c' : '#f2f7fc';
    const pane = isDark ? '#5c84ad' : '#78a2ca';
    const warmBokeh = isDark ? '#f4b46a' : '#e89d4c';
    const coolBokeh = isDark ? '#6ab4f2' : '#5b9ed9';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="rwWarm" cx="88%" cy="76%" r="24%">
      <stop offset="0%" stop-color="${warmBokeh}" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="${warmBokeh}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="rwCool" cx="94%" cy="22%" r="32%">
      <stop offset="0%" stop-color="${coolBokeh}" stop-opacity="0.44"/>
      <stop offset="100%" stop-color="${coolBokeh}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="${bg}"/>
  <rect width="800" height="132" fill="url(#rwCool)"/>
  <rect width="800" height="132" fill="url(#rwWarm)"/>
  <line x1="688" y1="0" x2="688" y2="132" stroke="${pane}" stroke-width="1.4" opacity="0.44"/>
  <line x1="628" y1="68" x2="800" y2="68" stroke="${pane}" stroke-width="1.2" opacity="0.36"/>
  <circle cx="734" cy="92" r="14" fill="${warmBokeh}" opacity="0.28"/>
  <circle cx="764" cy="42" r="18" fill="${coolBokeh}" opacity="0.25"/>
  <circle cx="656" cy="102" r="9" fill="${warmBokeh}" opacity="0.22"/>
</svg>\n`;
  }

  if (id === 'firefly-meadow') {
    const bg = isDark ? '#172326' : '#f3faf7';
    const mist = isDark ? '#4ea894' : '#64b5a0';
    const amber = isDark ? '#f2cf68' : '#dfb040';
    const blade = isDark ? '#66a892' : '#4b8a76';

    const blades = [
      'M 18 132 Q 26 98 38 82',
      'M 32 132 Q 30 104 18 90',
      'M 54 132 Q 62 106 74 94',
      'M 726 132 Q 716 96 698 80',
      'M 748 132 Q 754 94 770 74',
      'M 772 132 Q 764 102 746 88',
      'M 786 132 Q 792 104 798 86'
    ]
      .map((d) => `<path d="${d}" fill="none" stroke="${blade}" stroke-width="1.65" stroke-linecap="round" opacity="0.72"/>`)
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="fmMist" cx="92%" cy="88%" r="36%">
      <stop offset="0%" stop-color="${mist}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${mist}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="fmGlow" cx="84%" cy="36%" r="22%">
      <stop offset="0%" stop-color="${amber}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${amber}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="${bg}"/>
  <rect width="800" height="132" fill="url(#fmMist)"/>
  <rect width="800" height="132" fill="url(#fmGlow)"/>
  ${blades}
</svg>\n`;
  }

  if (id === 'aurora-frost-glass') {
    const bg = isDark ? '#1a1f2c' : '#f6f9ff';
    const c1 = isDark ? '#6ca8ff' : '#5e96f2';
    const c2 = isDark ? '#5ed6b4' : '#4ec4a2';
    const c3 = isDark ? '#e48cc2' : '#dc80b8';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="ag1" cx="92%" cy="16%" r="42%">
      <stop offset="0%" stop-color="${c1}" stop-opacity="0.46"/>
      <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ag2" cx="76%" cy="94%" r="36%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ag3" cx="8%" cy="92%" r="30%">
      <stop offset="0%" stop-color="${c3}" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="${c3}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="132" fill="${bg}"/>
  <rect width="800" height="132" fill="url(#ag1)"/>
  <rect width="800" height="132" fill="url(#ag2)"/>
  <rect width="800" height="132" fill="url(#ag3)"/>
</svg>\n`;
  }

  if (id === 'washi-paper') {
    const bg = isDark ? '#22211f' : '#fcfaf5';
    const fiber = isDark ? '#9c9282' : '#a89984';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <pattern id="washiPat" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 0 14 L 28 14 M 14 0 L 14 28" stroke="${fiber}" stroke-width="0.6" opacity="0.26"/>
      <path d="M 0 0 L 28 28 M 28 0 L 0 28" stroke="${fiber}" stroke-width="0.45" opacity="0.18"/>
    </pattern>
  </defs>
  <rect width="800" height="132" fill="${bg}"/>
  <rect width="800" height="132" fill="url(#washiPat)"/>
</svg>\n`;
  }

  // dot-matrix
  const dot = isDark ? '#8a99ad' : '#73849a';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 132" preserveAspectRatio="xMidYMid slice">
  <defs>
    <pattern id="dotPat" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="8" r="1.05" fill="${dot}" opacity="0.42"/>
    </pattern>
  </defs>
  <rect width="800" height="132" fill="${baseBg}"/>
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
