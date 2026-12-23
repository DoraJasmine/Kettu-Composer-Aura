/**
 * Modular 5-Layer Composer Theme Compiler (v0.1.0)
 *
 * Compiles:
 *  1. `compileStudioTheme`: The All-in-One 5-Layer Live Custom Studio Theme (`composer-studio`),
 *     exposing all 8/8 orthogonal Theme Home options with ZERO geometry jitter and ZERO contrast warnings!
 *  2. `compileUserStudioTheme`: Optional Creator Studio (`composer-user-studio`, built automatically
 *     when `packs/user/` contains imported backdrops or companions) so creator packs appear live in Theme Home.
 *  3. `compileModularProfile`: Curated Flagship Presets & user `aura compose` profiles with 4 clean
 *     Theme Home fine-tuning controls (4-State Companion, Outer Perimeter Toggle, Motion Pace, Radius).
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  COMPOSER_BASE_TOKENS,
  STUDIO_ACCENT_PALETTES,
  buildStudioAccentColorPatch,
  buildStudioAccentOption,
  buildComposerColorsForTerm,
  buildComposerMotionOption
} from '../theme/composer-palette.mjs';
import { writeScenicStaticBackdrops } from '../theme/backdrop-presets.mjs';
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
import {
  writeEvergreenFourSeasonsBackdrops,
  writeSolarStyleBackdrops
} from '../theme/solar-backdrop-builder.mjs';
import {
  generateStudioThemeCss,
  STUDIO_COMPANION_TOKEN_MAP,
  PRESET_PERIMETER_TOGGLE_TOKENS,
  buildCompanionStyleQueryBlock,
  buildPreviewStagePolishCss,
  indentCssBlock
} from '../theme/overlay/studio-css.mjs';
import { COMPANION_STATES, sanitizeSvgContent } from './pack-schema.mjs';

const STUDIO_LIGHT_BG_TOKENS = [
  '#ffffff', '#fffffe', '#feffff', '#fffeff', '#fdfeff', '#fefdff',
  '#fefffe', '#fdfefe', '#fefdfe', '#fefefd', '#fcfdff', '#fdfcff'
];
const STUDIO_DARK_BG_TOKENS = [
  '#252527', '#252528', '#252627', '#262527', '#242527', '#252427',
  '#262627', '#242627', '#262528', '#242528', '#252628', '#262628'
];

const EXTRA_COMPANION_LIGHT_FG = [
  '#181c24', '#181c25', '#181d24', '#191c24',
  '#181c23', '#181b24', '#171c24', '#191d24',
  '#191c25', '#181d25', '#171d24', '#171c25'
];
const EXTRA_COMPANION_DARK_FG = [
  '#eef0f4', '#eef0f5', '#eef1f4', '#eff0f4',
  '#eef0f3', '#eeeff4', '#edf0f4', '#eff1f4',
  '#eff0f5', '#eef1f5', '#edf1f4', '#edf0f5'
];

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
          'composer-tray-bg': '#f4f5f7',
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

  const studioPalette = STUDIO_ACCENT_PALETTES.find((a) => a.id === accentPack.id);
  if (studioPalette) {
    const patch = buildStudioAccentColorPatch(studioPalette.id);
    return {
      defaultSolarChoice: studioPalette.id,
      accentLight: studioPalette.light,
      accentDark: studioPalette.dark,
      colors: {
        light: {
          'composer-bg': '#ffffff',
          'composer-tray-bg': '#f4f5f7',
          'composer-fg': '#181c24',
          ...patch.light
        },
        dark: {
          'composer-bg': '#252527',
          'composer-tray-bg': '#1f2023',
          'composer-fg': '#eef0f4',
          ...patch.dark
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

function buildLayer1BackdropCss(lightSrc, darkSrc, pos = 'center') {
  return `[data-kettu-region='composer'] .ui-ccc__write,
.mx-tweak-stage .mx-tweak-mock__composer {
  --ca-l1-img: url('${lightSrc}');
  --ca-l1-pos: ${pos};
}
html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write,
.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer {
  --ca-l1-img: url('${darkSrc}');
  --ca-l1-pos: ${pos};
}`;
}

/**
 * Compile a curated Preset Theme or user-composed 5-Layer Profile into a Kettu Theme directory.
 * Cleanly layers all 5 orthogonal visual slots with ZERO `backgrounds.composer` contrast warnings,
 * plus 4 thoughtful Theme Home controls:
 *   1. 四态精灵陪伴 (Fox / Cat / Cloud / Off — via 1-bit `composer-fg`, zero height jitter)
 *   2. 框外覆顶与粒子 (On / Off — via 1-bit `composer-tray-bg`, zero radius jitter)
 *   3. 动效节奏 (`motion-scale` / `motion-none`)
 *   4. 输入框圆角 (`composer-radius` 10–26px)
 */
export function compileModularProfile({
  profile,
  registry,
  outDir,
  pluginVersion = '0.1.0'
}) {
  fs.mkdirSync(path.join(outDir, 'assets', 'icons'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'assets', 'backgrounds'), { recursive: true });

  const slots = profile.slots || {};
  const opts = profile.options || {};

  // 1. Resolve all 5 core visual layers + accent & icon
  const backdropId = slots.backdrop || 'none';
  const rawAmbientId = slots.ambient === 'live' ? 'aurora-flow' : (slots.ambient || 'none');
  const borderId = slots.border || 'none';
  const companionId = slots.companion || 'none';
  const perimeterId = slots.perimeter || 'none';
  const rawAccentId = slots.accent === 'live' ? 'kettu-native' : (slots.accent || 'kettu-native');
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

  // 3. Layer 1: Static Backdrop (`backdrop`) — mounted cleanly via CSS `--ca-l1-img` (0 contrast warnings!)
  let bgLightRel = null;
  let bgDarkRel = null;
  let backdropCss = '';

  if (backdropPack && backdropPack.id !== 'none' && backdropPack.backdrop?.kind !== 'none') {
    const b = backdropPack.backdrop || {};
    if (b.kind === 'scenic-svg') {
      writeScenicStaticBackdrops(outDir, [b.presetId]);
      bgLightRel = `assets/backgrounds/static-${b.presetId}-light.svg`;
      bgDarkRel = `assets/backgrounds/static-${b.presetId}-dark.svg`;
      backdropCss = buildLayer1BackdropCss(bgLightRel, bgDarkRel, b.position || 'center');
    } else if (b.kind === 'solar-svg') {
      const targetTerm = b.termId || 'dongzhi';
      writeSolarStyleBackdrops(outDir, targetTerm, [b.styleKey]);
      bgLightRel = `assets/backgrounds/solar-${b.styleKey}-light.svg`;
      bgDarkRel = `assets/backgrounds/solar-${b.styleKey}-dark.svg`;
      backdropCss = buildLayer1BackdropCss(bgLightRel, bgDarkRel, 'right');
    } else if (b.kind === 'css-pattern' && b.css) {
      backdropCss = b.css;
    } else if (backdropPack.resolvedAssets?.light) {
      bgLightRel = copyPackMedia(backdropPack.resolvedAssets.light, outDir, `assets/backgrounds/backdrop-${backdropPack.id}-light`);
      bgDarkRel = backdropPack.resolvedAssets.dark === backdropPack.resolvedAssets.light
        ? bgLightRel
        : copyPackMedia(backdropPack.resolvedAssets.dark, outDir, `assets/backgrounds/backdrop-${backdropPack.id}-dark`);
      backdropCss = buildLayer1BackdropCss(bgLightRel, bgDarkRel, b.position || 'center');
    }
  }

  // 4. Layer 2: Inner Animated Effect (`ambient`)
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
      const relL = copyPackMedia(ambientPack.resolvedAssets.light, outDir, `assets/ambient/user-${ambientPack.id}-light`);
      const relD = ambientPack.resolvedAssets.dark === ambientPack.resolvedAssets.light
        ? relL
        : copyPackMedia(ambientPack.resolvedAssets.dark, outDir, `assets/ambient/user-${ambientPack.id}-dark`);

      customAmbientCss = `[data-kettu-region='composer'] .ui-ccc__write,
.mx-tweak-stage .mx-tweak-mock__composer {
  --ca-l2-img-a: url('${relL}');
  --ca-l2-size-a: cover;
}
html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write,
.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer {
  --ca-l2-img-a: url('${relD}');
  --ca-l2-size-a: cover;
}`;
    }
  }

  // 5. Layer 4: Live-Toggleable 4-State Companions via 1-bit `composer-fg` channel
  const isBuiltinCompanionChoice = !companionPack || companionPack.id === 'none' || companionPack.companion?.kind === 'procedural';
  const spritesDir = path.join(outDir, 'assets', 'sprites');
  fs.mkdirSync(spritesDir, { recursive: true });

  let activeCompanionId = companionPack && companionPack.id !== 'none' ? companionPack.id : null;
  let companionOption = null;
  let defaultCompanionFg = { light: '#191c24', dark: '#eff0f4' }; // none
  let customCompanionCss = '';

  if (isBuiltinCompanionChoice) {
    // Curated presets bundle all 3 lightweight pixel pets so users can live-switch or mute anytime!
    for (const pid of ['fox', 'cat', 'cloud']) {
      writePixelCompanionSprites(outDir, pid);
    }
    const defaultCompVal = activeCompanionId && ['fox', 'cat', 'cloud'].includes(activeCompanionId) ? activeCompanionId : 'none';
    const defaultEntry = STUDIO_COMPANION_TOKEN_MAP.find((c) => c.value === defaultCompVal) || STUDIO_COMPANION_TOKEN_MAP[3];
    defaultCompanionFg = { light: defaultEntry.lightFg, dark: defaultEntry.darkFg };

    companionOption = {
      id: 'companion-style',
      type: 'choice',
      label: { 'zh-CN': '四态精灵陪伴', en: '4-State Pet Companion' },
      description: {
        'zh-CN': '随时切换小狐狸、三花猫、小云宝，或关闭精灵保持纯净输入区。',
        en: 'Switch between Fox, Calico Cat, Cloudling, or turn off for a clean composer.'
      },
      default: defaultCompVal,
      choices: STUDIO_COMPANION_TOKEN_MAP.map((c) => ({
        value: c.value,
        label: { 'zh-CN': c.zh, en: c.en },
        patch: {
          light: { colors: { 'composer-fg': c.lightFg } },
          dark: { colors: { 'composer-fg': c.darkFg } }
        }
      }))
    };

    customCompanionCss = [
      `/* === Layer 4: Live-Toggleable 4-State Pixel Companions (via @container style(--composer-fg)) === */`,
      ...STUDIO_COMPANION_TOKEN_MAP.filter((c) => c.value !== 'none').map((c) =>
        buildCompanionStyleQueryBlock(c.value, c.lightFg, c.darkFg, {
          position: opts.companionPosition || 'top-right',
          scale: opts.companionScale ?? 1,
          opacity: opts.companionOpacity ?? 0.92
        })
      )
    ].join('\n\n');
  } else {
    // Custom user-imported companion pack (e.g. Aseprite / Shimeji / VPet / VS Code Pets)
    if (companionPack.resolvedAssets) {
      for (const st of COMPANION_STATES) {
        const srcFile = companionPack.resolvedAssets[st] || companionPack.resolvedAssets.idle;
        if (srcFile && fs.existsSync(srcFile)) {
          fs.copyFileSync(srcFile, path.join(spritesDir, `${activeCompanionId}-${st}.gif`));
        }
      }
    }
    const spec = {
      width: companionPack.companion?.width || 40,
      height: companionPack.companion?.height || 30,
      rendering: companionPack.companion?.rendering || 'pixelated',
      position: opts.companionPosition || companionPack.companion?.defaultPosition || 'top-right',
      scale: opts.companionScale ?? companionPack.companion?.defaultScale ?? 1,
      opacity: opts.companionOpacity ?? 0.92
    };
    const onEntry = STUDIO_COMPANION_TOKEN_MAP[0];
    const offEntry = STUDIO_COMPANION_TOKEN_MAP[3];
    defaultCompanionFg = { light: onEntry.lightFg, dark: onEntry.darkFg };

    companionOption = {
      id: 'companion-style',
      type: 'choice',
      label: { 'zh-CN': '四态精灵陪伴', en: '4-State Pet Companion' },
      default: activeCompanionId,
      choices: [
        {
          value: activeCompanionId,
          label: { 'zh-CN': companionPack.name?.['zh-CN'] || activeCompanionId, en: companionPack.name?.en || activeCompanionId },
          patch: {
            light: { colors: { 'composer-fg': onEntry.lightFg } },
            dark: { colors: { 'composer-fg': onEntry.darkFg } }
          }
        },
        {
          value: 'none',
          label: { 'zh-CN': '关闭精灵 · 纯净留白', en: 'Off · Clean Input' },
          patch: {
            light: { colors: { 'composer-fg': offEntry.lightFg } },
            dark: { colors: { 'composer-fg': offEntry.darkFg } }
          }
        }
      ]
    };

    customCompanionCss = [
      `/* === Layer 4: Custom 4-State Companion (${activeCompanionId}, toggleable via @container style(--composer-fg)) === */`,
      buildCompanionStyleQueryBlock(activeCompanionId, onEntry.lightFg, onEntry.darkFg, spec)
    ].join('\n\n');
  }

  // 6. Layer 5: Live-Toggleable Outer Coverage & Perimeter Particles via 1-bit `composer-tray-bg` channel
  let perimeterCss = '';
  let resolvedPerimeterId = 'none';
  let perimeterOption = null;
  if (perimeterPack && perimeterPack.id !== 'none' && perimeterPack.perimeter?.kind !== 'none') {
    resolvedPerimeterId = perimeterPack.id;
    const pm = perimeterPack.perimeter || {};
    let innerPerimeterRules = '';
    if (pm.kind === 'builtin-perimeter') {
      const presetId = pm.presetId || perimeterPack.id;
      writePerimeterAssets(outDir, [presetId]);
      innerPerimeterRules = buildPerimeterCss(presetId, true);
    } else if (pm.css) {
      innerPerimeterRules = pm.css;
    } else if (perimeterPack.resolvedAssets) {
      const rules = [
        `[data-kettu-region='composer'], [data-kettu-region='composer'] .ui-ccc, [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body { position: relative; overflow: visible; }`
      ];
      if (perimeterPack.resolvedAssets.capLight) {
        const capL = copyPackMedia(perimeterPack.resolvedAssets.capLight, outDir, `assets/perimeter/user-${perimeterPack.id}-cap-light`);
        const capD = perimeterPack.resolvedAssets.capDark
          ? copyPackMedia(perimeterPack.resolvedAssets.capDark, outDir, `assets/perimeter/user-${perimeterPack.id}-cap-dark`)
          : capL;
        rules.push(`[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before { content: ''; position: absolute; left: var(--composer-radius, 18px); right: var(--composer-radius, 18px); top: -15px; height: 24px; pointer-events: none; z-index: 7; background-image: url('${capL}'); background-size: 100% 100%; background-repeat: no-repeat; }`);
        rules.push(`html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before { background-image: url('${capD}'); }`);
      }
      if (perimeterPack.resolvedAssets.particlesLight) {
        const partL = copyPackMedia(perimeterPack.resolvedAssets.particlesLight, outDir, `assets/perimeter/user-${perimeterPack.id}-part-light`);
        const partD = perimeterPack.resolvedAssets.particlesDark
          ? copyPackMedia(perimeterPack.resolvedAssets.particlesDark, outDir, `assets/perimeter/user-${perimeterPack.id}-part-dark`)
          : partL;
        rules.push(`[data-kettu-region='composer']::before { content: ''; position: absolute; bottom: calc(100% + 1px); left: -12px; right: -12px; height: 36px; pointer-events: none; z-index: 0; background-image: url('${partL}'); background-repeat: repeat; background-size: 240px 120px; }`);
        rules.push(`html[data-theme='dark'] [data-kettu-region='composer']::before { background-image: url('${partD}'); }`);
      }
      innerPerimeterRules = rules.join('\n');
    }

    if (innerPerimeterRules) {
      const onTray = PRESET_PERIMETER_TOGGLE_TOKENS.on;
      const offTray = PRESET_PERIMETER_TOGGLE_TOKENS.off;
      perimeterCss = `${buildPerimeterKeyframesCss()}\n\n@container style(--composer-tray-bg: ${onTray.lightTray}) or style(--composer-tray-bg: ${onTray.darkTray}) {\n${indentCssBlock(innerPerimeterRules, 2)}\n}`;
      perimeterOption = {
        id: 'perimeter-toggle',
        type: 'choice',
        label: { 'zh-CN': '框外覆顶与粒子', en: 'Outer Cap & Particles' },
        description: {
          'zh-CN': '开启完整框外氛围装饰，或一键收敛为仅框内纯净模式。',
          en: 'Show overhanging cap & outer particles, or keep everything strictly inside the input box.'
        },
        default: 'on',
        choices: [
          {
            value: 'on',
            label: { 'zh-CN': '开启 · 完整框外微境', en: 'On · Full Outer Aura' },
            patch: {
              light: { colors: { 'composer-tray-bg': onTray.lightTray } },
              dark: { colors: { 'composer-tray-bg': onTray.darkTray } }
            }
          },
          {
            value: 'off',
            label: { 'zh-CN': '收敛 · 仅框内纯净', en: 'Off · Inner Only' },
            patch: {
              light: { colors: { 'composer-tray-bg': offTray.lightTray } },
              dark: { colors: { 'composer-tray-bg': offTray.darkTray } }
            }
          }
        ]
      };
    }
  }

  // 7. Accent Colors & 4 Thoughtful Preset Controls
  const accentInfo = buildColorsFromAccentPack(accentPack);
  const defaultShape = opts.shape || 'balanced';
  const shapeRadius = defaultShape === 'crisp' ? 12 : defaultShape === 'capsule' ? 22 : 18;
  const shapeShadow =
    defaultShape === 'crisp'
      ? 'none'
      : defaultShape === 'capsule'
        ? '0 8px 24px -10px rgb(0 0 0 / 11%), 0 1px 3px rgb(0 0 0 / 4%)'
        : COMPOSER_BASE_TOKENS['composer-shadow'];

  const themeOptions = [
    ...(companionOption ? [companionOption] : []),
    ...(perimeterOption ? [perimeterOption] : []),
    buildComposerMotionOption(),
    {
      id: 'composer-radius-fine',
      type: 'range',
      label: { 'zh-CN': '输入框圆角', en: 'Corner Radius' },
      default: shapeRadius,
      min: 10,
      max: 26,
      step: 2,
      unit: 'px',
      target: 'tokens.composer-radius'
    }
  ];

  // 8. Generate theme.json (ZERO `backgrounds.composer` -> ZERO Theme Home contrast warnings!)
  const manifest = {
    kettuTheme: 2,
    name: profile.name,
    author: profile.author || 'DoraJasmine',
    version: pluginVersion,
    license: 'MIT',
    description: profile.description || `灵框五层场景：${backdropId} + ${resolvedAmbientId} + ${borderId} + ${resolvedPerimeterId}`,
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
    light: {
      colors: {
        ...accentInfo.colors.light,
        'composer-fg': defaultCompanionFg.light,
        'composer-tray-bg': PRESET_PERIMETER_TOGGLE_TOKENS.on.lightTray
      }
    },
    dark: {
      colors: {
        ...accentInfo.colors.dark,
        'composer-fg': defaultCompanionFg.dark,
        'composer-tray-bg': PRESET_PERIMETER_TOGGLE_TOKENS.on.darkTray
      }
    }
  };
  fs.writeFileSync(path.join(outDir, 'theme.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  // 9. Generate theme.css combining all 5 orthogonal layers + Theme Home preview polish
  const liveTerm =
    SOLAR_TERM_CATALOG.find((t) => t.id === accentInfo.defaultSolarChoice) ||
    SOLAR_TERM_CATALOG[23];

  const baseThemeCss = generateAdditiveComposerCss({
    mode: 'mix-combo',
    effect: resolvedAmbientId,
    beamStyle: borderId,
    borderSpec: borderPack?.border || null,
    pixelCompanion: activeCompanionId,
    customCompanionCss,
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
  const themeCss = `${baseThemeCss.trim()}\n\n${buildPreviewStagePolishCss()}\n`;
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
      bgLightRel,
      bgDarkRel,
      beamStyle: borderId,
      perimeterId: resolvedPerimeterId,
      pixelCompanion: activeCompanionId
    }
  };
}

const STUDIO_SCENE_PRESETS = [
  {
    id: 'winter-snow',
    zh: '初雪覆霜 · 覆雪小狐',
    en: 'Winter Frost · Snow Fox',
    swatch: { light: '#2b6cb0', dark: '#8ec6fc' },
    slots: {
      backdrop: 'snowfield-frost',
      ambient: 'snowfall',
      border: 'ice-crystal',
      companion: 'fox',
      perimeter: 'snow-crown',
      accent: 'ice-blue'
    }
  },
  {
    id: 'sakura-cloud',
    zh: '春樱云宝 · 落樱微风',
    en: 'Spring Sakura · Cloudling',
    swatch: { light: '#8f4a6b', dark: '#f2a8c2' },
    slots: {
      backdrop: 'sakura-mist',
      ambient: 'sakura-fall',
      border: 'silk',
      companion: 'cloud',
      perimeter: 'sakura-eave',
      accent: 'sakura-mauve'
    }
  },
  {
    id: 'rainy-fox',
    zh: '雨夜像素狐 · 檐露细雨',
    en: 'Rainy Window · Pixel Fox',
    swatch: { light: '#2d6278', dark: '#7ec4e2' },
    slots: {
      backdrop: 'rainy-window',
      ambient: 'pixel-rain',
      border: 'comet-dual',
      companion: 'fox',
      perimeter: 'rain-eave',
      accent: 'rain-teal'
    }
  },
  {
    id: 'firefly-cat',
    zh: '夏夜三花猫 · 四周流萤',
    en: 'Summer Fireflies · Calico',
    swatch: { light: '#8a5a10', dark: '#f0c458' },
    slots: {
      backdrop: 'firefly-meadow',
      ambient: 'firefly-glow',
      border: 'firefly-amber',
      companion: 'cat',
      perimeter: 'firefly-surround',
      accent: 'firefly-amber'
    }
  },
  {
    id: 'aurora-orbit',
    zh: '极光流光 · 星尘环绕',
    en: 'Aurora Flow · Stardust',
    swatch: { light: '#4b55b8', dark: '#a4b2ff' },
    slots: {
      backdrop: 'aurora-frost-glass',
      ambient: 'aurora-flow',
      border: 'antigravity',
      companion: 'none',
      perimeter: 'stardust-orbit',
      accent: 'aurora-indigo'
    }
  },
  {
    id: 'clean-canvas',
    zh: '纯净留白 · 自由起手',
    en: 'Clean Canvas · Minimal',
    swatch: { light: '#64748b', dark: '#94a3b8' },
    slots: {
      backdrop: 'none',
      ambient: 'none',
      border: 'rail',
      companion: 'none',
      perimeter: 'none',
      accent: 'kettu-native'
    }
  }
];

function buildStudioThemeManifestAndCss({
  profile,
  outDir,
  backdropList,
  companionList,
  includeScenePresets = true,
  pluginVersion = '0.1.0'
}) {
  const slots = profile.slots || {};

  // Cap at 11 concrete backdrops when scene-preset mode is active so +1 "follow-preset" = 12 choices (Kettu cap!)
  const maxConcreteBackdrops = includeScenePresets ? 11 : 12;
  const backdropEntries = backdropList.slice(0, maxConcreteBackdrops).map((entry, idx) => ({
    ...entry,
    lightBgToken: STUDIO_LIGHT_BG_TOKENS[idx],
    darkBgToken: STUDIO_DARK_BG_TOKENS[idx]
  }));

  const findBg = (id) => backdropEntries.find((b) => b.value === id) || backdropEntries[0];
  const findAmb = (id) => STUDIO_AMBIENT_TOKEN_MAP.find((a) => a.id === id) || STUDIO_AMBIENT_TOKEN_MAP[0];
  const findBdr = (id) => STUDIO_BORDER_TOKEN_MAP.find((b) => (b.id || b.value) === id) || STUDIO_BORDER_TOKEN_MAP[0];
  const findComp = (id) => companionList.find((c) => c.value === id) || companionList[0];
  const findPer = (id) => STUDIO_PERIMETER_TOKEN_MAP.find((p) => p.id === id) || STUDIO_PERIMETER_TOKEN_MAP[0];

  const defaultBackdropId = slots.backdrop || backdropEntries[0].value;
  const defaultAmbientId = slots.ambient || 'snowfall';
  const defaultBorderId = slots.border || 'ice-crystal';
  const defaultCompanionId = slots.companion || companionList[0].value;
  const defaultPerimeterId = slots.perimeter || 'snow-crown';
  const defaultAccentId = STUDIO_ACCENT_PALETTES.some((a) => a.id === slots.accent) ? slots.accent : 'ice-blue';

  const defaultBgEntry = findBg(defaultBackdropId);
  const defaultAmbientEntry = findAmb(defaultAmbientId);
  const defaultBorderEntry = findBdr(defaultBorderId);
  const defaultCompanionEntry = findComp(defaultCompanionId);
  const defaultPerimeterEntry = findPer(defaultPerimeterId);
  const defaultAccentPatch = buildStudioAccentColorPatch(defaultAccentId);
  const defaultAccentMeta = STUDIO_ACCENT_PALETTES.find((a) => a.id === defaultAccentId) || STUDIO_ACCENT_PALETTES[1];

  const followChoice = {
    value: 'follow-preset',
    label: { 'zh-CN': '跟随场景预设', en: 'Follow Scene Preset' },
    patch: {}
  };

  const scenePresetOption = includeScenePresets
    ? {
        id: 'scene-preset',
        type: 'choice',
        label: { 'zh-CN': '一键场景预设', en: 'Scene Preset' },
        description: {
          'zh-CN': '一键切换 5 大精品完整场景或纯净起手；下方任意一层均可单独点选覆写，其余层继续跟随预设。',
          en: 'One-click switch across 5 curated full scenes; override any individual layer below at will.'
        },
        default: 'winter-snow',
        choices: STUDIO_SCENE_PRESETS.map((sc) => {
          const bg = findBg(sc.slots.backdrop);
          const amb = findAmb(sc.slots.ambient);
          const bdr = findBdr(sc.slots.border);
          const comp = findComp(sc.slots.companion);
          const per = findPer(sc.slots.perimeter);
          const accPatch = buildStudioAccentColorPatch(sc.slots.accent);
          return {
            value: sc.id,
            label: { 'zh-CN': sc.zh, en: sc.en },
            swatch: sc.swatch,
            patch: {
              tokens: {
                'composer-shadow': amb.shadowToken,
                'composer-border-width': bdr.width
              },
              light: {
                colors: {
                  'composer-bg': bg.lightBgToken,
                  'composer-fg': comp.lightFg,
                  'composer-tray-bg': per.lightTray,
                  ...accPatch.light
                }
              },
              dark: {
                colors: {
                  'composer-bg': bg.darkBgToken,
                  'composer-fg': comp.darkFg,
                  'composer-tray-bg': per.darkTray,
                  ...accPatch.dark
                }
              }
            }
          };
        })
      }
    : null;

  const options = [
    ...(scenePresetOption ? [scenePresetOption] : []),
    {
      id: 'backdrop-style',
      type: 'choice',
      label: { 'zh-CN': '① 静态底纹', en: '1. Static Backdrop' },
      description: {
        'zh-CN': '独立覆写静态底图（雪地、樱影、雨窗、四季画卷或和纸），选「跟随场景预设」则随顶部场景联动。',
        en: 'Override the static canvas layer independently, or follow the top scene preset.'
      },
      default: includeScenePresets ? 'follow-preset' : defaultBgEntry.value,
      choices: [
        ...(includeScenePresets ? [followChoice] : []),
        ...backdropEntries.map((entry) => ({
          value: entry.value,
          label: { 'zh-CN': entry.zh, en: entry.en },
          swatch: entry.swatch,
          patch: {
            light: { colors: { 'composer-bg': entry.lightBgToken } },
            dark: { colors: { 'composer-bg': entry.darkBgToken } }
          }
        }))
      ]
    },
    {
      id: 'ambient-style',
      type: 'choice',
      label: { 'zh-CN': '② 框内动态', en: '2. Inner Motion' },
      description: {
        'zh-CN': '独立覆写透明框内飘雪、落樱、细雨、流萤或极光，选「跟随场景预设」则随顶部场景联动。',
        en: 'Override transparent inner motion independently, or follow the top scene preset.'
      },
      default: includeScenePresets ? 'follow-preset' : defaultAmbientEntry.id,
      choices: [
        ...(includeScenePresets ? [followChoice] : []),
        ...STUDIO_AMBIENT_TOKEN_MAP.map((a) => ({
          value: a.id,
          label: { 'zh-CN': a.zh, en: a.en },
          swatch: a.swatch,
          patch: { tokens: { 'composer-shadow': a.shadowToken } }
        }))
      ]
    },
    {
      id: 'border-style',
      type: 'choice',
      label: { 'zh-CN': '③ 边框流光', en: '3. Border Beam' },
      description: {
        'zh-CN': '随空闲、输入、待发、AI 工作四态自动变速，选「跟随场景预设」则随顶部场景联动。',
        en: 'Override the 4-state border beam independently, or follow the top scene preset.'
      },
      default: includeScenePresets ? 'follow-preset' : (defaultBorderEntry.id || defaultBorderEntry.value),
      choices: [
        ...(includeScenePresets ? [followChoice] : []),
        ...STUDIO_BORDER_TOKEN_MAP.map((b) => ({
          value: b.id || b.value,
          label: { 'zh-CN': b.zh, en: b.en },
          swatch: b.swatch,
          patch: { tokens: { 'composer-border-width': b.width } }
        }))
      ]
    },
    {
      id: 'companion-style',
      type: 'choice',
      label: { 'zh-CN': '④ 四态精灵', en: '4. 4-State Pet' },
      description: {
        'zh-CN': '输入框右上角像素小宠物：空闲打盹、输入注视、待发冒星、AI 工作时敲键盘。',
        en: 'Override the 4-state companion pet independently, or follow the top scene preset.'
      },
      default: includeScenePresets ? 'follow-preset' : defaultCompanionEntry.value,
      choices: [
        ...(includeScenePresets ? [followChoice] : []),
        ...companionList.map((c) => ({
          value: c.value,
          label: { 'zh-CN': c.zh, en: c.en },
          patch: {
            light: { colors: { 'composer-fg': c.lightFg } },
            dark: { colors: { 'composer-fg': c.darkFg } }
          }
        }))
      ]
    },
    {
      id: 'perimeter-style',
      type: 'choice',
      label: { 'zh-CN': '⑤ 框外装饰', en: '5. Outer Aura' },
      description: {
        'zh-CN': '在输入框外部渲染立体覆雪、春樱覆檐、雨夜檐露或 360° 环绕流萤与星尘。',
        en: 'Override outer cap & perimeter particles independently, or follow the top scene preset.'
      },
      default: includeScenePresets ? 'follow-preset' : defaultPerimeterEntry.id,
      choices: [
        ...(includeScenePresets ? [followChoice] : []),
        ...STUDIO_PERIMETER_TOKEN_MAP.map((p) => ({
          value: p.id,
          label: { 'zh-CN': p.zh, en: p.en },
          swatch: p.swatch,
          patch: {
            light: { colors: { 'composer-tray-bg': p.lightTray } },
            dark: { colors: { 'composer-tray-bg': p.darkTray } }
          }
        }))
      ]
    },
    buildStudioAccentOption(defaultAccentId, { includeFollowPreset: includeScenePresets }),
    buildComposerMotionOption({ 'zh-CN': '⑦ 动效节奏', en: '7. Motion Pace' })
  ];

  // User Studio (without scene presets) keeps the 8th slot as Corner Radius range
  if (!includeScenePresets) {
    options.push({
      id: 'composer-radius-fine',
      type: 'range',
      label: { 'zh-CN': '⑧ 圆角造型', en: '8. Corner Radius' },
      description: {
        'zh-CN': '独立调整输入框圆角大小，与外围粒子、精灵完全解耦无联动跳变。',
        en: 'Adjust composer corner radius independently without shifting any layer.'
      },
      default: 18,
      min: 12,
      max: 24,
      step: 2,
      unit: 'px',
      target: 'tokens.composer-radius'
    });
  }

  const manifest = {
    kettuTheme: 2,
    name: profile.name,
    author: profile.author || 'DoraJasmine',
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
      'composer-min': 56,
      'composer-radius': 18
    },
    icons: {
      ui: {
        send: 'assets/icons/ui-send.svg'
      }
    },
    options,
    light: {
      colors: {
        'composer-bg': defaultBgEntry.lightBgToken,
        'composer-tray-bg': defaultPerimeterEntry.lightTray,
        'composer-fg': defaultCompanionEntry.lightFg,
        ...defaultAccentPatch.light
      }
    },
    dark: {
      colors: {
        'composer-bg': defaultBgEntry.darkBgToken,
        'composer-tray-bg': defaultPerimeterEntry.darkTray,
        'composer-fg': defaultCompanionEntry.darkFg,
        ...defaultAccentPatch.dark
      }
    }
  };
  fs.writeFileSync(path.join(outDir, 'theme.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const themeCss = generateStudioThemeCss({
    backdropEntries,
    companionEntries: companionList
  });
  fs.writeFileSync(path.join(outDir, 'theme.css'), themeCss, 'utf8');

  return {
    slug: profile.slug,
    name: profile.name,
    studio: true,
    description: manifest.description,
    resolvedSlots: {
      backdrop: `${defaultBgEntry.value} (${backdropEntries.length}选)`,
      ambient: `${defaultAmbientEntry.id} (${STUDIO_AMBIENT_TOKEN_MAP.length}选)`,
      border: `${defaultBorderEntry.id || defaultBorderEntry.value} (${STUDIO_BORDER_TOKEN_MAP.length}选)`,
      companion: `${defaultCompanionEntry.value} (${companionList.length}选)`,
      perimeter: `${defaultPerimeterEntry.id} (${STUDIO_PERIMETER_TOKEN_MAP.length}选)`,
      accent: `${defaultAccentId} (${STUDIO_ACCENT_PALETTES.length}选)`,
      icon: 'sparkle-arrow'
    },
    previewMeta: {
      badgeZh: profile.badgeZh || '五层自由混搭 · 8 项实时热切',
      accentLight: defaultAccentMeta.light === '#1f2328' ? '#4e88d6' : defaultAccentMeta.light,
      accentDark: defaultAccentMeta.dark === '#e6e8ec' ? '#8cc4ff' : defaultAccentMeta.dark,
      backdropId: defaultBgEntry.value,
      ambientId: defaultAmbientEntry.id,
      bgLightRel: defaultBgEntry.lightSrc || null,
      bgDarkRel: defaultBgEntry.darkSrc || null,
      beamStyle: defaultBorderEntry.id || defaultBorderEntry.value,
      perimeterId: defaultPerimeterEntry.id,
      pixelCompanion: defaultCompanionEntry.value === 'none' ? null : defaultCompanionEntry.value
    }
  };
}

/**
 * Compile the All-in-One 5-Layer Live-Customizable Studio Theme (`composer-studio`, v0.1.0).
 * Exposes all 8/8 native Kettu Theme Home options with zero contrast warnings & zero geometry jitter.
 */
export function compileStudioTheme({
  profile,
  outDir,
  pluginVersion = '0.1.0'
}) {
  fs.mkdirSync(path.join(outDir, 'assets', 'icons'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'assets', 'backgrounds'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'assets', 'sprites'), { recursive: true });

  fs.writeFileSync(path.join(outDir, 'assets', 'icons', 'ui-send.svg'), getBuiltinIconPack('sparkle-arrow').renderSvg(), 'utf8');

  for (const compId of ['fox', 'cat', 'cloud']) {
    writePixelCompanionSprites(outDir, compId);
  }

  // Layer 1: 6 Curated Scenic Backdrops (trim dot-matrix to fit "Follow Preset" + 11 = 12 cap!) + 4 Evergreen Four-Seasons + 1 Off = 11 concrete
  const writtenScenic = writeScenicStaticBackdrops(outDir).filter((sc) => sc.id !== 'dot-matrix');
  const writtenSeasons = writeEvergreenFourSeasonsBackdrops(outDir);
  writeInnerAmbientAssets(outDir);
  writePerimeterAssets(outDir);

  const backdropList = [
    ...writtenScenic.map((sc) => ({
      value: sc.id,
      zh: sc.zh,
      en: sc.en,
      swatch: sc.swatch,
      lightSrc: `assets/backgrounds/static-${sc.id}-light.svg`,
      darkSrc: `assets/backgrounds/static-${sc.id}-dark.svg`,
      position: sc.position || 'center'
    })),
    ...writtenSeasons.map((st) => ({
      value: st.id,
      zh: st.zh,
      en: st.en,
      swatch: st.swatch,
      lightSrc: st.lightSrc,
      darkSrc: st.darkSrc,
      position: 'right'
    })),
    {
      value: 'none',
      zh: '纯净原底 · 无底纹',
      en: 'None · Clean Surface',
      swatch: { light: '#e2e8f0', dark: '#27303d' },
      lightSrc: null,
      darkSrc: null,
      position: 'center'
    }
  ];

  return buildStudioThemeManifestAndCss({
    profile,
    outDir,
    backdropList,
    companionList: STUDIO_COMPANION_TOKEN_MAP,
    includeScenePresets: true,
    pluginVersion
  });
}

/**
 * Compile an automatic Creator Studio Theme (`composer-user-studio`) whenever `packs/user/`
 * contains imported backdrops or companions — lets creators hot-switch their own imported assets
 * directly inside Kettu Theme Home without touching tracked `aura.config.json`!
 */
export function compileUserStudioTheme({
  registry,
  outDir,
  pluginVersion = '0.1.0'
}) {
  const userBackdrops = registry.listUserPacks('backdrop');
  const userCompanions = registry.listUserPacks('companion');
  if (userBackdrops.length === 0 && userCompanions.length === 0) {
    return null;
  }

  fs.mkdirSync(path.join(outDir, 'assets', 'icons'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'assets', 'backgrounds'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'assets', 'sprites'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'assets', 'icons', 'ui-send.svg'), getBuiltinIconPack('sparkle-arrow').renderSvg(), 'utf8');

  writeInnerAmbientAssets(outDir);
  writePerimeterAssets(outDir);

  // Backdrops: user packs first (up to 11), backfilled with scenic presets up to 11 + none = 12
  const backdropList = [];
  for (const bp of userBackdrops.slice(0, 11)) {
    if (!bp.resolvedAssets?.light) continue;
    const relL = copyPackMedia(bp.resolvedAssets.light, outDir, `assets/backgrounds/user-${bp.id}-light`);
    const relD = bp.resolvedAssets.dark === bp.resolvedAssets.light
      ? relL
      : copyPackMedia(bp.resolvedAssets.dark, outDir, `assets/backgrounds/user-${bp.id}-dark`);
    backdropList.push({
      value: bp.id,
      zh: `我的 · ${bp.name?.['zh-CN'] || bp.id}`,
      en: `My · ${bp.name?.en || bp.id}`,
      swatch: { light: '#5c8ee6', dark: '#86b4ff' },
      lightSrc: relL,
      darkSrc: relD,
      position: bp.backdrop?.position || 'center'
    });
  }
  const needScenic = Math.max(0, 11 - backdropList.length);
  if (needScenic > 0) {
    const writtenScenic = writeScenicStaticBackdrops(outDir).slice(0, needScenic);
    for (const sc of writtenScenic) {
      backdropList.push({
        value: sc.id,
        zh: sc.zh,
        en: sc.en,
        swatch: sc.swatch,
        lightSrc: `assets/backgrounds/static-${sc.id}-light.svg`,
        darkSrc: `assets/backgrounds/static-${sc.id}-dark.svg`,
        position: sc.position || 'center'
      });
    }
  }
  backdropList.push({
    value: 'none',
    zh: '纯净原底 · 无底纹',
    en: 'None · Clean Surface',
    swatch: { light: '#e2e8f0', dark: '#27303d' },
    lightSrc: null,
    darkSrc: null,
    position: 'center'
  });

  // Companions: user companions first (up to 8), then built-in fox/cat/cloud, then none (max 12)
  const rawCompanions = [];
  const spritesDir = path.join(outDir, 'assets', 'sprites');
  for (const cp of userCompanions.slice(0, 8)) {
    if (!cp.resolvedAssets) continue;
    for (const st of COMPANION_STATES) {
      const srcFile = cp.resolvedAssets[st] || cp.resolvedAssets.idle;
      if (srcFile && fs.existsSync(srcFile)) {
        fs.copyFileSync(srcFile, path.join(spritesDir, `${cp.id}-${st}.gif`));
      }
    }
    rawCompanions.push({
      value: cp.id,
      zh: `我的 · ${cp.name?.['zh-CN'] || cp.id}`,
      en: `My · ${cp.name?.en || cp.id}`,
      spec: {
        width: cp.companion?.width || 40,
        height: cp.companion?.height || 30,
        rendering: cp.companion?.rendering || 'pixelated',
        position: cp.companion?.defaultPosition || 'top-right',
        scale: cp.companion?.defaultScale ?? 1
      }
    });
  }
  for (const pid of ['fox', 'cat', 'cloud']) {
    if (rawCompanions.length >= 11) break;
    writePixelCompanionSprites(outDir, pid);
    const meta = STUDIO_COMPANION_TOKEN_MAP.find((c) => c.value === pid);
    rawCompanions.push({ value: pid, zh: meta.zh, en: meta.en });
  }
  rawCompanions.push({ value: 'none', zh: '关闭精灵 · 纯净留白', en: 'Off · Clean Input' });

  const companionList = rawCompanions.slice(0, 12).map((item, idx) => ({
    ...item,
    lightFg: item.value === 'none' ? '#191c24' : EXTRA_COMPANION_LIGHT_FG[idx === 3 ? 11 : idx],
    darkFg: item.value === 'none' ? '#eff0f4' : EXTRA_COMPANION_DARK_FG[idx === 3 ? 11 : idx]
  }));

  return buildStudioThemeManifestAndCss({
    profile: {
      slug: 'composer-user-studio',
      name: '灵框 · 我的素材（自定义混搭）',
      description: `已收录你的 ${userBackdrops.length} 个底纹与 ${userCompanions.length} 个精灵，原地自由混搭。`,
      badgeZh: '创作者自选 · 我的素材五层热切',
      studio: true,
      slots: {
        backdrop: backdropList[0].value,
        ambient: 'snowfall',
        border: 'ice-crystal',
        companion: companionList[0].value,
        perimeter: 'snow-crown',
        accent: 'ice-blue',
        icon: 'sparkle-arrow'
      }
    },
    outDir,
    backdropList,
    companionList,
    includeScenePresets: false,
    pluginVersion
  });
}
