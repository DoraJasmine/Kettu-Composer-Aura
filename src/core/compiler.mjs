/**
 * Modular 5-Layer Composer Theme Compiler (v0.1.0)
 *
 * Compiles:
 *  1. `compileStudioTheme`: The All-in-One 5-Layer Live Custom Studio Theme (`composer-studio`),
 *     where all 5 orthogonal layers (Static Backdrop / Inner Animated Effect / 4-State Border Beam /
 *     4-State Pet Companion / Outer Coverage & Multi-Directional Perimeter Particles) hot-switch
 *     independently in Kettu Theme Home with zero reload!
 *  2. `compileModularProfile`: Curated out-of-the-box Flagship Presets & user `aura compose` profiles,
 *     with clean, uncluttered Theme Home fine-tuning sliders (Clarity, Blur, Motion Pace, Radius).
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  COMPOSER_BASE_TOKENS,
  buildComposerColorsForTerm,
  buildComposerMotionOption
} from '../theme/composer-palette.mjs';
import {
  SCENIC_STATIC_BACKDROPS,
  writeScenicStaticBackdrops
} from '../theme/backdrop-presets.mjs';
import {
  STUDIO_AMBIENT_TOKEN_MAP,
  writeInnerAmbientAssets,
  buildInnerAmbientKeyframesCss,
  buildInnerAmbientRuleBody
} from '../theme/ambient-overlays.mjs';
import { STUDIO_BORDER_TOKEN_MAP } from '../theme/border-presets.mjs';
import {
  STUDIO_PERIMETER_TOKEN_MAP,
  writePerimeterAssets,
  buildPerimeterKeyframesCss,
  buildPerimeterCss
} from '../theme/perimeter-presets.mjs';
import { writePixelCompanionSprites } from '../theme/pixel-sprites.mjs';
import { generateAdditiveComposerCss } from '../theme/overlay/additive-css.mjs';
import { getBuiltinIconPack } from '../theme/icon-presets.mjs';
import { SOLAR_TERM_CATALOG } from '../theme/palette/solar-terms.mjs';
import { writeSolarStyleBackdrops } from '../theme/solar-backdrop-builder.mjs';
import {
  generateStudioThemeCss,
  STUDIO_COMPANION_TOKEN_MAP
} from '../theme/overlay/studio-css.mjs';
import { COMPANION_STATES, sanitizeSvgContent } from './pack-schema.mjs';

function hexToRgbTriplet(hex) {
  const clean = hex.replace('#', '');
  return `${parseInt(clean.slice(0, 2), 16)} ${parseInt(clean.slice(2, 4), 16)} ${parseInt(clean.slice(4, 6), 16)}`;
}

function buildColorsFromAccentPack(accentPack) {
  if (!accentPack || accentPack.id === 'kettu-native' || accentPack.accent?.kind === 'native') {
    return {
      defaultSolarChoice: 'kettu-native',
      accentLight: '#1f2328',
      accentDark: '#e6e8ec',
      colors: {
        light: {
          'composer-bg': '#ffffff',
          'composer-tray-bg': '#f5f5f5',
          'composer-border': 'rgb(0 0 0 / 8%)',
          'composer-fg': '#181c24',
          'composer-send-bg': '#1f2328',
          'composer-send-fg': '#ffffff'
        },
        dark: {
          'composer-bg': '#252527',
          'composer-tray-bg': '#1f2023',
          'composer-border': 'rgb(255 255 255 / 10%)',
          'composer-fg': '#eef0f4',
          'composer-send-bg': '#e6e8ec',
          'composer-send-fg': '#14171c'
        }
      }
    };
  }

  if (accentPack.accent?.term) {
    const term = accentPack.accent.term;
    return {
      defaultSolarChoice: term.id,
      accentLight: term.light,
      accentDark: term.dark,
      colors: buildComposerColorsForTerm(term)
    };
  }

  const light = accentPack.accent?.light || '#325d73';
  const dark = accentPack.accent?.dark || '#7db8d1';
  const lRgb = hexToRgbTriplet(light);
  const dRgb = hexToRgbTriplet(dark);
  return {
    defaultSolarChoice: 'kettu-native',
    accentLight: light,
    accentDark: dark,
    colors: {
      light: {
        'composer-bg': '#ffffff',
        'composer-tray-bg': '#f4f5f7',
        'composer-border': `rgb(${lRgb} / 18%)`,
        'composer-fg': '#181c24',
        'composer-send-bg': light,
        'composer-send-fg': '#ffffff'
      },
      dark: {
        'composer-bg': '#252527',
        'composer-tray-bg': '#1f2023',
        'composer-border': `rgb(${dRgb} / 20%)`,
        'composer-fg': '#eef0f4',
        'composer-send-bg': dark,
        'composer-send-fg': '#14171c'
      }
    }
  };
}

function buildMediaBackgroundSpec(relPath, mode, opts = {}) {
  if (!relPath) return null;
  const isDark = mode === 'dark';
  return {
    src: relPath,
    fit: opts.fit || 'cover',
    position: opts.position || 'center',
    opacity: 1,
    blur: Number(opts.blur || 0),
    overlay: isDark ? '#1e2026' : '#ffffff',
    overlayOpacity: Number(isDark ? (opts.scrimDark ?? 0.68) : (opts.scrimLight ?? 0.58))
  };
}

function copyPackMedia(srcAbs, outDir, targetRelWithoutExt) {
  const ext = path.extname(srcAbs).toLowerCase() || '.png';
  const destRel = `${targetRelWithoutExt}${ext}`;
  const destAbs = path.join(outDir, destRel);
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  if (ext === '.svg') {
    const clean = sanitizeSvgContent(fs.readFileSync(srcAbs, 'utf8'));
    fs.writeFileSync(destAbs, clean + '\n', 'utf8');
  } else {
    fs.copyFileSync(srcAbs, destAbs);
  }
  return destRel.replace(/\\/g, '/');
}

/**
 * Compile a curated Preset Theme or user-composed 5-Layer Profile into a Kettu Theme directory.
 * Cleanly layers:
 *   1. backdrop  -> native `backgrounds.composer` (`.kettu-theme-bg`)
 *   2. ambient   -> `.ui-ccc__write` transparent inner animation (never overwrites Layer 1!)
 *   3. border    -> `.ui-ccc__write::after` 4-state responsive border glow
 *   4. companion -> `.ui-ccc__write::before` 4-state pet sprite
 *   5. perimeter -> `.ui-ccc__body::before` + `.ui-ccc::before/::after` outer cap & perimeter particles
 */
export function compileModularProfile({
  profile,
  registry,
  outDir,
  liveSolarId,
  liveWeather = 'cloudy',
  pluginVersion = '0.1.0'
}) {
  fs.mkdirSync(path.join(outDir, 'assets', 'icons'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'assets', 'backgrounds'), { recursive: true });

  const slots = profile.slots || {};
  const opts = profile.options || {};

  // 1. Resolve all 5 core visual layers + accent & icon
  const backdropId = slots.backdrop || 'none';
  const rawAmbientId = slots.ambient === 'live'
    ? (liveWeather === 'snow' ? 'snowfall' : liveWeather === 'rain' || liveWeather === 'storm' ? 'rain-drops' : 'aurora-flow')
    : (slots.ambient || 'none');
  const borderId = slots.border || 'none';
  const companionId = slots.companion || 'none';
  const perimeterId = slots.perimeter || 'none';
  const rawAccentId = slots.accent === 'live' ? liveSolarId : (slots.accent || 'kettu-native');
  const iconId = slots.icon || 'kubai-line';

  const backdropPack = registry.get('backdrop', backdropId) || registry.get('backdrop', 'none');
  const baseAmbientPack = registry.get('ambient', rawAmbientId) || registry.get('ambient', 'none');
  const ambientPack = baseAmbientPack?.aliasedTo
    ? (registry.get('ambient', baseAmbientPack.aliasedTo) || baseAmbientPack)
    : baseAmbientPack;
  const borderPack = registry.get('border', borderId) || registry.get('border', 'none');
  const companionPack = registry.get('companion', companionId) || registry.get('companion', 'none');
  const perimeterPack = registry.get('perimeter', perimeterId) || registry.get('perimeter', 'none');
  const accentPack = registry.get('accent', rawAccentId) || registry.get('accent', 'kettu-native');
  const iconPack = registry.get('icon', iconId) || getBuiltinIconPack('kubai-line');

  // 2. Write Send Button Icon
  if (iconPack.resolvedAssets?.send) {
    const cleanSvg = sanitizeSvgContent(fs.readFileSync(iconPack.resolvedAssets.send, 'utf8'));
    fs.writeFileSync(path.join(outDir, 'assets', 'icons', 'ui-send.svg'), cleanSvg + '\n', 'utf8');
  } else if (typeof iconPack.renderSvg === 'function') {
    fs.writeFileSync(path.join(outDir, 'assets', 'icons', 'ui-send.svg'), iconPack.renderSvg(), 'utf8');
  } else {
    fs.writeFileSync(path.join(outDir, 'assets', 'icons', 'ui-send.svg'), getBuiltinIconPack('kubai-line').renderSvg(), 'utf8');
  }

  // 3. Layer 1: Static Backdrop (`backdrop`)
  const activeTermObj = SOLAR_TERM_CATALOG.find((t) => t.id === liveSolarId) || SOLAR_TERM_CATALOG[23];
  let defaultBgLight = null;
  let defaultBgDark = null;
  let backdropCss = '';

  if (backdropPack && backdropPack.id !== 'none' && backdropPack.backdrop?.kind !== 'none') {
    const b = backdropPack.backdrop || {};
    if (b.kind === 'scenic-svg') {
      writeScenicStaticBackdrops(outDir, [b.presetId]);
      defaultBgLight = buildMediaBackgroundSpec(`assets/backgrounds/static-${b.presetId}-light.svg`, 'light', b);
      defaultBgDark = buildMediaBackgroundSpec(`assets/backgrounds/static-${b.presetId}-dark.svg`, 'dark', b);
    } else if (b.kind === 'solar-svg') {
      const targetTerm = b.termId || liveSolarId;
      writeSolarStyleBackdrops(outDir, targetTerm, [b.styleKey]);
      defaultBgLight = buildMediaBackgroundSpec(`assets/backgrounds/solar-${b.styleKey}-light.svg`, 'light', {
        fit: 'cover',
        position: 'right',
        scrimLight: b.scrimLight,
        scrimDark: b.scrimDark
      });
      defaultBgDark = buildMediaBackgroundSpec(`assets/backgrounds/solar-${b.styleKey}-dark.svg`, 'dark', {
        fit: 'cover',
        position: 'right',
        scrimLight: b.scrimLight,
        scrimDark: b.scrimDark
      });
    } else if (b.kind === 'css-pattern' && b.css) {
      backdropCss = b.css;
    } else if (backdropPack.resolvedAssets?.light) {
      const relL = copyPackMedia(backdropPack.resolvedAssets.light, outDir, `assets/backgrounds/backdrop-${backdropPack.id}-light`);
      const relD = backdropPack.resolvedAssets.dark === backdropPack.resolvedAssets.light
        ? relL
        : copyPackMedia(backdropPack.resolvedAssets.dark, outDir, `assets/backgrounds/backdrop-${backdropPack.id}-dark`);
      defaultBgLight = buildMediaBackgroundSpec(relL, 'light', b);
      defaultBgDark = buildMediaBackgroundSpec(relD, 'dark', b);
    }
  }

  // 4. Layer 2: Inner Animated Background Effect (`ambient` — 100% independent of Layer 1!)
  let customAmbientCss = '';
  let resolvedAmbientId = 'none';
  if (ambientPack && ambientPack.id !== 'none' && ambientPack.ambient?.kind !== 'none') {
    resolvedAmbientId = ambientPack.id;
    const amb = ambientPack.ambient || {};
    if (amb.kind === 'svg-parallax') {
      const targetPreset = amb.presetId || ambientPack.id;
      writeInnerAmbientAssets(outDir, [targetPreset]);
      customAmbientCss = `${buildInnerAmbientKeyframesCss()}\n\n${buildInnerAmbientRuleBody(targetPreset)}`;
    } else if (amb.kind === 'css-overlay' && amb.css) {
      customAmbientCss = amb.css;
    } else if (ambientPack.resolvedAssets?.light) {
      // User-imported animated GIF/WebP ambient pack: layer transparently or softly on .ui-ccc__write (or backgrounds.composer if Layer 1 is none!)
      const relL = copyPackMedia(ambientPack.resolvedAssets.light, outDir, `assets/ambient/user-${ambientPack.id}-light`);
      const relD = ambientPack.resolvedAssets.dark === ambientPack.resolvedAssets.light
        ? relL
        : copyPackMedia(ambientPack.resolvedAssets.dark, outDir, `assets/ambient/user-${ambientPack.id}-dark`);

      if (!defaultBgLight) {
        defaultBgLight = buildMediaBackgroundSpec(relL, 'light', amb);
        defaultBgDark = buildMediaBackgroundSpec(relD, 'dark', amb);
      } else {
        customAmbientCss = `[data-kettu-region='composer'] .ui-ccc__write,
.mx-tweak-stage .mx-tweak-mock__composer {
  background-image: url('${relL}');
  background-size: cover;
  background-position: center;
}
html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write,
.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer {
  background-image: url('${relD}');
}`;
      }
    }
  }

  // 5. Layer 4: 4-State Companion Sprites (`companion`)
  let activeCompanionId = null;
  let companionSpec = null;
  if (companionPack && companionPack.id !== 'none' && companionPack.companion?.kind !== 'none') {
    activeCompanionId = companionPack.id;
    const spritesDir = path.join(outDir, 'assets', 'sprites');
    fs.mkdirSync(spritesDir, { recursive: true });

    if (companionPack.companion?.kind === 'procedural') {
      writePixelCompanionSprites(outDir, companionPack.companion.proceduralId);
    } else if (companionPack.resolvedAssets) {
      for (const st of COMPANION_STATES) {
        const srcFile = companionPack.resolvedAssets[st] || companionPack.resolvedAssets.idle;
        if (srcFile && fs.existsSync(srcFile)) {
          fs.copyFileSync(srcFile, path.join(spritesDir, `${activeCompanionId}-${st}.gif`));
        }
      }
    }

    companionSpec = {
      width: companionPack.companion?.width || 40,
      height: companionPack.companion?.height || 30,
      rendering: companionPack.companion?.rendering || 'pixelated',
      position: opts.companionPosition || companionPack.companion?.defaultPosition || 'top-right',
      scale: opts.companionScale ?? companionPack.companion?.defaultScale ?? 1,
      opacity: opts.companionOpacity ?? 0.92
    };
  }

  // 6. Layer 5: Outer Coverage & Multi-Directional Perimeter Particles (`perimeter`)
  let perimeterCss = '';
  let resolvedPerimeterId = 'none';
  if (perimeterPack && perimeterPack.id !== 'none' && perimeterPack.perimeter?.kind !== 'none') {
    resolvedPerimeterId = perimeterPack.id;
    const pm = perimeterPack.perimeter || {};
    if (pm.kind === 'builtin-perimeter') {
      const presetId = pm.presetId || perimeterPack.id;
      writePerimeterAssets(outDir, [presetId]);
      perimeterCss = `${buildPerimeterKeyframesCss()}\n\n${buildPerimeterCss(presetId, true)}`;
    } else if (pm.css) {
      perimeterCss = pm.css;
    } else if (perimeterPack.resolvedAssets) {
      const rules = [
        `[data-kettu-region='composer'], [data-kettu-region='composer'] .ui-ccc, [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body { position: relative; overflow: visible; }`
      ];
      if (perimeterPack.resolvedAssets.capLight) {
        const capL = copyPackMedia(perimeterPack.resolvedAssets.capLight, outDir, `assets/perimeter/user-${perimeterPack.id}-cap-light`);
        const capD = perimeterPack.resolvedAssets.capDark
          ? copyPackMedia(perimeterPack.resolvedAssets.capDark, outDir, `assets/perimeter/user-${perimeterPack.id}-cap-dark`)
          : capL;
        rules.push(`[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before { content: ''; position: absolute; left: -2px; right: -2px; top: -14px; height: 26px; pointer-events: none; z-index: 7; background-image: url('${capL}'); background-size: 100% 100%; background-repeat: no-repeat; }`);
        rules.push(`html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before { background-image: url('${capD}'); }`);
      }
      if (perimeterPack.resolvedAssets.particlesLight) {
        const partL = copyPackMedia(perimeterPack.resolvedAssets.particlesLight, outDir, `assets/perimeter/user-${perimeterPack.id}-part-light`);
        const partD = perimeterPack.resolvedAssets.particlesDark
          ? copyPackMedia(perimeterPack.resolvedAssets.particlesDark, outDir, `assets/perimeter/user-${perimeterPack.id}-part-dark`)
          : partL;
        rules.push(`${buildPerimeterKeyframesCss()}`);
        rules.push(`[data-kettu-region='composer'] .ui-ccc::before { content: ''; position: absolute; bottom: calc(100% + 2px); left: -14px; right: -14px; height: 36px; pointer-events: none; z-index: 4; background-image: url('${partL}'); background-repeat: repeat; background-size: 240px 120px; }`);
        rules.push(`html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::before { background-image: url('${partD}'); }`);
      }
      perimeterCss = rules.join('\n');
    }
  }

  // 7. Accent Colors & Clean Preset Fine-Tuning Options (no cross-theme clutter!)
  const accentInfo = buildColorsFromAccentPack(accentPack);
  const defaultShape = opts.shape || 'balanced';
  const shapeRadius = defaultShape === 'crisp' ? 12 : defaultShape === 'capsule' ? 22 : 18;
  const shapeShadow =
    defaultShape === 'crisp'
      ? 'none'
      : defaultShape === 'capsule'
        ? '0 8px 24px -10px rgb(0 0 0 / 11%), 0 1px 3px rgb(0 0 0 / 4%)'
        : COMPOSER_BASE_TOKENS['composer-shadow'];

  const themeOptions = [];
  if (defaultBgLight) {
    themeOptions.push(
      {
        id: 'backdrop-scrim',
        type: 'range',
        label: { 'zh-CN': '底纹通透度（柔和遮罩）', en: 'Backdrop Softness Veil' },
        description: {
          'zh-CN': '向左拉底纹更清晰鲜明，向右拉更轻淡护眼。',
          en: 'Lower makes the static backdrop crisper; higher makes it softer.'
        },
        default: Number(defaultBgLight.overlayOpacity ?? 0.58),
        min: 0.42,
        max: 0.86,
        step: 0.04,
        target: 'backgrounds.composer.overlayOpacity'
      },
      {
        id: 'backdrop-blur',
        type: 'range',
        label: { 'zh-CN': '底纹柔焦模糊', en: 'Backdrop Soft Blur' },
        description: {
          'zh-CN': '给静态底纹施加柔和景深模糊（0px 为最清晰）。',
          en: 'Apply subtle depth-of-field blur to the static backdrop.'
        },
        default: Number(backdropPack?.backdrop?.blur || 0),
        min: 0,
        max: 8,
        step: 1,
        unit: 'px',
        target: 'backgrounds.composer.blur'
      }
    );
  }
  themeOptions.push(
    buildComposerMotionOption(),
    {
      id: 'composer-radius-fine',
      type: 'range',
      label: { 'zh-CN': '输入框圆角微调', en: 'Composer Corner Radius' },
      default: shapeRadius,
      min: 10,
      max: 26,
      step: 2,
      unit: 'px',
      target: 'tokens.composer-radius'
    }
  );

  // 8. Generate theme.json
  const manifest = {
    kettuTheme: 2,
    name: profile.name,
    author: profile.author || 'Si-Shi Aura Studio',
    version: pluginVersion,
    license: 'MIT',
    description: profile.description || `灵框五层预制：${backdropId} + ${resolvedAmbientId} + ${borderId} + ${resolvedPerimeterId}`,
    preview: 'assets/preview-light.png',
    previews: {
      light: 'assets/preview-light.png',
      dark: 'assets/preview-dark.png'
    },
    tokens: {
      ...COMPOSER_BASE_TOKENS,
      'composer-radius': shapeRadius,
      'composer-shadow': shapeShadow
    },
    icons: {
      ui: {
        send: 'assets/icons/ui-send.svg'
      }
    },
    options: themeOptions,
    light: defaultBgLight
      ? { colors: accentInfo.colors.light, backgrounds: { composer: defaultBgLight } }
      : { colors: accentInfo.colors.light },
    dark: defaultBgDark
      ? { colors: accentInfo.colors.dark, backgrounds: { composer: defaultBgDark } }
      : { colors: accentInfo.colors.dark }
  };
  fs.writeFileSync(path.join(outDir, 'theme.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  // 9. Generate theme.css combining all 5 orthogonal layers
  const liveTerm =
    SOLAR_TERM_CATALOG.find((t) => t.id === (accentInfo.defaultSolarChoice !== 'kettu-native' ? accentInfo.defaultSolarChoice : liveSolarId)) ||
    SOLAR_TERM_CATALOG[23];

  const themeCss = generateAdditiveComposerCss({
    mode: 'mix-combo',
    effect: resolvedAmbientId,
    beamStyle: borderId,
    borderSpec: borderPack?.border || null,
    pixelCompanion: activeCompanionId,
    companionSpec,
    backdropCss,
    customAmbientCss,
    perimeterCss,
    perimeterStyle: resolvedPerimeterId,
    intensity: opts.intensity || 'balanced',
    stateEffects: opts.stateEffects !== false,
    accentSource: opts.accentSource || 'theme',
    solarTerm: liveTerm,
    motionTempo: opts.motionTempo || 'serene'
  });
  fs.writeFileSync(path.join(outDir, 'theme.css'), themeCss, 'utf8');

  return {
    slug: profile.slug,
    name: profile.name,
    studio: false,
    description: manifest.description,
    resolvedSlots: {
      backdrop: backdropPack.id,
      ambient: resolvedAmbientId,
      border: borderPack.id,
      companion: activeCompanionId || 'none',
      perimeter: resolvedPerimeterId,
      accent: accentPack.id,
      icon: iconPack.id
    },
    previewMeta: {
      badgeZh: profile.badgeZh || `${borderPack.name?.['zh-CN'] || borderId}`,
      accentLight: accentInfo.accentLight === '#1f2328' ? '#4e84dc' : accentInfo.accentLight,
      accentDark: accentInfo.accentDark === '#e6e8ec' ? '#88b8ff' : accentInfo.accentDark,
      backdropId: backdropPack.id,
      ambientId: resolvedAmbientId,
      bgLightRel: defaultBgLight?.src || null,
      bgDarkRel: defaultBgDark?.src || null,
      beamStyle: borderId,
      perimeterId: resolvedPerimeterId,
      pixelCompanion: activeCompanionId
    }
  };
}

/**
 * Compile the All-in-One 5-Layer Live-Customizable Studio Theme (`composer-studio`, v0.1.0).
 * Exposes all 8 native Kettu Theme Home options mapped 1-to-1 to the 5 orthogonal layers + 3 fine tuners:
 *   1. ① 底纹静态背景 (12 choices -> backgrounds.composer)
 *   2. ② 输入框动态背景 (8 choices -> tokens.composer-shadow)
 *   3. ③ 边框状态流光 (7 choices -> tokens.composer-border-width)
 *   4. ④ 四态精灵宠物 (4 choices -> tokens.composer-min)
 *   5. ⑤ 外围覆盖与粒子 (6 choices -> tokens.motion-easing)
 *   6. ⑥ 动效节奏与开关 (4 choices -> tokens.motion-scale / motion-none)
 *   7. ⑦ 底纹通透度（柔和遮罩） (range -> backgrounds.composer.overlayOpacity)
 *   8. ⑧ 底纹柔焦模糊 (range -> backgrounds.composer.blur)
 */
export function compileStudioTheme({
  profile,
  outDir,
  liveSolarId,
  pluginVersion = '0.1.0'
}) {
  fs.mkdirSync(path.join(outDir, 'assets', 'icons'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'assets', 'backgrounds'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'assets', 'sprites'), { recursive: true });

  const slots = profile.slots || {};
  fs.writeFileSync(path.join(outDir, 'assets', 'icons', 'ui-send.svg'), getBuiltinIconPack('sparkle-arrow').renderSvg(), 'utf8');

  // Layer 4 assets: Bundle all 3 built-in 4-state pixel companions
  for (const compId of ['fox', 'cat', 'cloud']) {
    writePixelCompanionSprites(outDir, compId);
  }

  // Layer 1 assets: 7 Scenic Static Backdrops + 4 Curated Solar Term Static Backdrops + 1 Off = 12 choices!
  const activeTermObj = SOLAR_TERM_CATALOG.find((t) => t.id === liveSolarId) || SOLAR_TERM_CATALOG[23];
  const writtenScenic = writeScenicStaticBackdrops(outDir);
  const studioSolarKeys = ['shuimo', 'jieqi-watercolor', 'minimal-line', 'botanical'];
  const writtenSolar = writeSolarStyleBackdrops(outDir, liveSolarId, studioSolarKeys);

  // Layer 2 assets: All built-in transparent inner animated SVG tiles
  writeInnerAmbientAssets(outDir);

  // Layer 5 assets: All built-in outer perimeter caps & multi-directional particle sheets
  writePerimeterAssets(outDir);

  // Build Option ①: 12 Static Backdrops (7 scenic + 4 solar + 1 none = 12!)
  const backdropChoices = [];
  for (const sc of writtenScenic) {
    const lSpec = buildMediaBackgroundSpec(`assets/backgrounds/static-${sc.id}-light.svg`, 'light', sc);
    const dSpec = buildMediaBackgroundSpec(`assets/backgrounds/static-${sc.id}-dark.svg`, 'dark', sc);
    backdropChoices.push({
      value: sc.id,
      label: { 'zh-CN': sc.zh, en: sc.en },
      swatch: sc.swatch,
      patch: {
        light: { backgrounds: { composer: lSpec } },
        dark: { backgrounds: { composer: dSpec } }
      }
    });
  }
  for (const st of writtenSolar) {
    const lSpec = buildMediaBackgroundSpec(`assets/backgrounds/solar-${st.key}-light.svg`, 'light', {
      fit: 'cover',
      position: 'right',
      scrimLight: st.scrimLight,
      scrimDark: st.scrimDark
    });
    const dSpec = buildMediaBackgroundSpec(`assets/backgrounds/solar-${st.key}-dark.svg`, 'dark', {
      fit: 'cover',
      position: 'right',
      scrimLight: st.scrimLight,
      scrimDark: st.scrimDark
    });
    backdropChoices.push({
      value: st.id,
      label: { 'zh-CN': `${st.zh}（${activeTermObj.zh}）`, en: `${st.en} (${activeTermObj.zh})` },
      swatch: { light: activeTermObj.light, dark: activeTermObj.dark },
      patch: {
        light: { backgrounds: { composer: lSpec } },
        dark: { backgrounds: { composer: dSpec } }
      }
    });
  }
  backdropChoices.push({
    value: 'none',
    label: { 'zh-CN': '无静态底纹（纯净原底）', en: 'None (Clean Native Surface)' },
    swatch: { light: '#e2e8f0', dark: '#27303d' },
    patch: {
      light: { backgrounds: { composer: null } },
      dark: { backgrounds: { composer: null } }
    }
  });

  const defaultBackdropId = slots.backdrop || 'snowfield-frost';
  const defaultAmbientId = slots.ambient || 'snowfall';
  const defaultBorderId = slots.border || 'ice-crystal';
  const defaultCompanionId = slots.companion || 'fox';
  const defaultPerimeterId = slots.perimeter || 'snow-crown';

  const defaultBgChoice = backdropChoices.find((c) => c.value === defaultBackdropId) || backdropChoices[0];
  const defaultBgLight = defaultBgChoice.patch.light.backgrounds.composer;
  const defaultBgDark = defaultBgChoice.patch.dark.backgrounds.composer;

  const defaultAmbientEntry = STUDIO_AMBIENT_TOKEN_MAP.find((a) => a.id === defaultAmbientId) || STUDIO_AMBIENT_TOKEN_MAP[0];
  const defaultBorderEntry = STUDIO_BORDER_TOKEN_MAP.find((b) => (b.id || b.value) === defaultBorderId) || STUDIO_BORDER_TOKEN_MAP[0];
  const defaultCompanionEntry = STUDIO_COMPANION_TOKEN_MAP.find((c) => c.value === defaultCompanionId) || STUDIO_COMPANION_TOKEN_MAP[0];
  const defaultPerimeterEntry = STUDIO_PERIMETER_TOKEN_MAP.find((p) => p.id === defaultPerimeterId) || STUDIO_PERIMETER_TOKEN_MAP[0];

  const nativeColors = buildColorsFromAccentPack(null);

  const options = [
    {
      id: 'backdrop-style',
      type: 'choice',
      label: { 'zh-CN': '① 底纹静态背景（雪地 / 节气 / 肌理）', en: '1. Static Backdrop Canvas' },
      description: {
        'zh-CN': '独立设置输入框静态底图（如冬日雪地冰晶、春樱花影、二十四节气水墨或和纸肌理），可与②框内动态自由叠加。',
        en: 'Independent static canvas layer; freely combines with Layer 2 inner animated effects.'
      },
      default: defaultBgChoice.value,
      choices: backdropChoices.slice(0, 12)
    },
    {
      id: 'ambient-style',
      type: 'choice',
      label: { 'zh-CN': '② 输入框动态背景（框内飘雪 / 细雨 / 落樱）', en: '2. Inner Animated Effect' },
      description: {
        'zh-CN': '独立叠加在静态底纹之上的框内透明动态效果（如在雪地底纹上叠加漫天飘雪）。',
        en: 'Transparent animated layer inside the input box, independent of the static backdrop.'
      },
      default: defaultAmbientEntry.id,
      choices: STUDIO_AMBIENT_TOKEN_MAP.map((a) => ({
        value: a.id,
        label: { 'zh-CN': a.zh, en: a.en },
        swatch: a.swatch,
        patch: { tokens: { 'composer-shadow': a.shadowToken } }
      }))
    },
    {
      id: 'border-style',
      type: 'choice',
      label: { 'zh-CN': '③ 边框流光效果（随四态自动切换）', en: '3. State-Responsive Border Beam' },
      description: {
        'zh-CN': '跟随空闲静候、聚焦输入、内容就绪、AI 工作输出四种状态自动切换流速与光感。',
        en: 'Automatically transitions across Idle, Typing, Ready, and Working states.'
      },
      default: defaultBorderEntry.id || defaultBorderEntry.value,
      choices: STUDIO_BORDER_TOKEN_MAP.map((b) => ({
        value: b.id || b.value,
        label: { 'zh-CN': b.zh, en: b.en },
        patch: { tokens: { 'composer-border-width': b.width } }
      }))
    },
    {
      id: 'companion-style',
      type: 'choice',
      label: { 'zh-CN': '④ 四态精灵宠物（随输入与工作联动）', en: '4. 4-State Pet Companion' },
      description: {
        'zh-CN': '输入框右上角小宠物：空闲打盹、输入竖耳注视、待发冒星、AI 工作时敲键盘冒火花。',
        en: 'Interactive pet inside the input box responding to Idle, Typing, Ready, and Working.'
      },
      default: defaultCompanionEntry.value,
      choices: STUDIO_COMPANION_TOKEN_MAP.map((c) => ({
        value: c.value,
        label: { 'zh-CN': c.zh, en: c.en },
        patch: { tokens: { 'composer-min': c.minHeight } }
      }))
    },
    {
      id: 'perimeter-style',
      type: 'choice',
      label: { 'zh-CN': '⑤ 输入框外围粒子效果（覆雪落雪 / 四周流萤）', en: '5. Outer Coverage & Perimeter Particles' },
      description: {
        'zh-CN': '在输入框外部上方、左右两侧及四周渲染立体厚雪覆盖、飘落六角雪花、春樱或 360° 环绕流萤。',
        en: 'Overhanging 3D snow cap and falling/orbiting particles around the outside of the composer.'
      },
      default: defaultPerimeterEntry.id,
      choices: STUDIO_PERIMETER_TOKEN_MAP.map((p) => ({
        value: p.id,
        label: { 'zh-CN': p.zh, en: p.en },
        swatch: p.swatch,
        patch: { tokens: { 'motion-easing': p.easingToken } }
      }))
    },
    buildComposerMotionOption(),
    {
      id: 'backdrop-scrim',
      type: 'range',
      label: { 'zh-CN': '底纹通透度（柔和遮罩）', en: 'Backdrop Softness Veil' },
      default: 0.58,
      min: 0.42,
      max: 0.86,
      step: 0.04,
      target: 'backgrounds.composer.overlayOpacity'
    },
    {
      id: 'backdrop-blur',
      type: 'range',
      label: { 'zh-CN': '底纹柔焦模糊', en: 'Backdrop Soft Blur' },
      default: 0,
      min: 0,
      max: 8,
      step: 1,
      unit: 'px',
      target: 'backgrounds.composer.blur'
    }
  ];

  const manifest = {
    kettuTheme: 2,
    name: profile.name,
    author: 'Si-Shi Aura Studio',
    version: pluginVersion,
    license: 'MIT',
    description: profile.description,
    preview: 'assets/preview-light.png',
    previews: {
      light: 'assets/preview-light.png',
      dark: 'assets/preview-dark.png'
    },
    tokens: {
      ...COMPOSER_BASE_TOKENS,
      'composer-shadow': defaultAmbientEntry.shadowToken,
      'composer-border-width': defaultBorderEntry.width,
      'composer-min': defaultCompanionEntry.minHeight,
      'motion-easing': defaultPerimeterEntry.easingToken,
      'composer-radius': 18
    },
    icons: {
      ui: {
        send: 'assets/icons/ui-send.svg'
      }
    },
    options,
    light: defaultBgLight
      ? { colors: nativeColors.colors.light, backgrounds: { composer: defaultBgLight } }
      : { colors: nativeColors.colors.light },
    dark: defaultBgDark
      ? { colors: nativeColors.colors.dark, backgrounds: { composer: defaultBgDark } }
      : { colors: nativeColors.colors.dark }
  };
  fs.writeFileSync(path.join(outDir, 'theme.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const themeCss = generateStudioThemeCss({ solarTerm: activeTermObj });
  fs.writeFileSync(path.join(outDir, 'theme.css'), themeCss, 'utf8');

  return {
    slug: profile.slug,
    name: profile.name,
    studio: true,
    description: manifest.description,
    resolvedSlots: {
      backdrop: `${defaultBgChoice.value} (12选)`,
      ambient: `${defaultAmbientEntry.id} (8选)`,
      border: `${defaultBorderEntry.id || defaultBorderEntry.value} (7选)`,
      companion: `${defaultCompanionEntry.value} (4选)`,
      perimeter: `${defaultPerimeterEntry.id} (6选)`,
      accent: 'kettu-native',
      icon: 'sparkle-arrow'
    },
    previewMeta: {
      badgeZh: profile.badgeZh || '五层独立实时热切 · 自由定制工作室',
      accentLight: '#4e88d6',
      accentDark: '#8cc4ff',
      backdropId: defaultBgChoice.value,
      ambientId: defaultAmbientEntry.id,
      bgLightRel: defaultBgLight?.src || null,
      bgDarkRel: defaultBgDark?.src || null,
      beamStyle: defaultBorderEntry.id || defaultBorderEntry.value,
      perimeterId: defaultPerimeterEntry.id,
      pixelCompanion: defaultCompanionEntry.value === 'none' ? null : defaultCompanionEntry.value
    }
  };
}
