/**
 * All-in-One 5-Layer Live-Customizable Studio CSS Engine (`composer-studio`, v0.1.4)
 *
 * Enables independent, zero-reload live hot-switching across ALL 5 orthogonal visual layers
 * inside ONE Kettu Theme Home page with ZERO geometry jitter and ZERO contrast warnings:
 *
 *   Layer 1 (`backdrop`)  : `@container style(--composer-bg: ...)` -> `--ca-l1-img` (12 choices, 1-bit subpixel)
 *   Layer 2 (`ambient`)   : `@container style(--composer-send-fg: ...)` -> `.ui-ccc__write` inner motion (8 choices, 1-bit subpixel)
 *   Layer 3 (`border`)    : `@container style(--composer-border-width: ...)` -> `.ui-ccc > .ui-ccc__body::after` 4-state beams (7 choices)
 *   Layer 4 (`companion`) : `@container style(--composer-fg: ...)` -> `.ui-ccc__write::before` 4-state pets (4 choices, 1-bit subpixel)
 *   Layer 5 (`perimeter`) : `@container style(--composer-tray-bg: ...)` -> outer cap & particles (6 choices, 1-bit subpixel)
 *   Layer 6 (`accent`)    : `composer-send-bg` / `composer-border` (8 curated palettes)
 *   Layer 7 (`motion`)    : `motion-scale` / `motion-none` (4 paces)
 *   Layer 8 (`radius`)    : `composer-radius` range 12–24px (freed completely from Layer 5!)
 *
 * 100% compliant with Kettu's `theme-css.ts` security allowlist.
 */
import {
  buildFiveStateCss,
  buildMixPassthroughCss,
  buildA11yGuardCss
} from './additive-css.mjs';
import {
  STUDIO_AMBIENT_TOKEN_MAP,
  buildInnerAmbientKeyframesCss,
  buildInnerAmbientRuleBody
} from '../ambient-overlays.mjs';
import { STUDIO_BORDER_TOKEN_MAP } from '../border-presets.mjs';
import {
  STUDIO_PERIMETER_TOKEN_MAP,
  buildPerimeterKeyframesCss,
  buildPerimeterCss
} from '../perimeter-presets.mjs';

export {
  STUDIO_AMBIENT_TOKEN_MAP,
  STUDIO_BORDER_TOKEN_MAP,
  STUDIO_PERIMETER_TOKEN_MAP
};

/**
 * 1-bit subpixel `--composer-fg` signaling tokens (visually identical to `#181c24` / `#eef0f4`,
 * >= 13.4:1 contrast, ZERO height jitter since `--composer-min` stays fixed at 56px).
 */
export const STUDIO_COMPANION_TOKEN_MAP = [
  {
    value: 'fox',
    lightFg: '#181c24',
    darkFg: '#eef0f4',
    zh: '像素小狐狸 · 打盹/敲代码',
    shortZh: '小狐狸',
    en: 'Pixel Fox · 4-State',
    shortEn: 'Fox'
  },
  {
    value: 'cat',
    lightFg: '#181c25',
    darkFg: '#eef0f5',
    zh: '像素三花猫 · 蜷睡/踩键盘',
    shortZh: '三花猫',
    en: 'Calico Cat · 4-State',
    shortEn: 'Cat'
  },
  {
    value: 'cloud',
    lightFg: '#181d24',
    darkFg: '#eef1f4',
    zh: '像素小云宝 · 漂浮/灵感电',
    shortZh: '小云宝',
    en: 'Cloudling · 4-State',
    shortEn: 'Cloud'
  },
  {
    value: 'none',
    lightFg: '#191c24',
    darkFg: '#eff0f4',
    zh: '关闭精灵 · 纯净留白',
    shortZh: '关',
    en: 'Off · Clean Input',
    shortEn: 'Off'
  }
];

export const PRESET_PERIMETER_TOGGLE_TOKENS = {
  on: { lightTray: '#f4f5f7', darkTray: '#1f2023' },
  off: { lightTray: '#f4f5f6', darkTray: '#1f2022' }
};

export function indentCssBlock(text, spaces = 2) {
  const pad = ' '.repeat(spaces);
  return text
    .trim()
    .split('\n')
    .map((line) => (line.trim() ? pad + line : ''))
    .join('\n');
}

export function buildPreviewStagePolishCss() {
  return `/* === Theme Home Live Preview Composer Stage Polish === */
.mx-tweak-stage .mx-tweak-mock__composer {
  --ca-accent: var(--composer-send-bg, var(--primary-from, #325d73));
  position: relative;
  min-height: 86px;
  margin-top: 26px;
  overflow: visible;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  pointer-events: auto;
  transition:
    box-shadow var(--ca-t-smooth) var(--ca-ease),
    transform var(--ca-t-smooth) var(--ca-ease);
}

.mx-tweak-stage .mx-tweak-mock__composer-inner {
  min-height: 86px;
  align-items: flex-end;
  padding: 10px 10px 9px 14px;
}`;
}

export function buildCompanionStyleQueryBlock(id, lightFg, darkFg, spec = null) {
  const pos = spec?.position || 'top-right';
  const scale = Number(spec?.scale ?? 1);
  const w = Math.round((spec?.width || 40) * scale);
  const h = Math.round((spec?.height || 30) * scale);
  const rendering = spec?.rendering || 'pixelated';
  const opacity = Number(spec?.opacity ?? 0.92);
  const isLeft = pos === 'top-left' || pos === 'bottom-left';
  const isBottom = pos === 'bottom-left' || pos === 'bottom-right';
  const fieldPad = isLeft ? `padding-left: ${w + 20}px;` : `padding-right: ${w + 20}px;`;
  const insetDecl = isBottom
    ? (isLeft ? 'inset: auto auto 8px 12px;' : 'inset: auto 12px 8px auto;')
    : (isLeft ? 'inset: 8px auto auto 12px;' : 'inset: 8px 12px auto auto;');
  const posEdges = isBottom
    ? (isLeft ? 'bottom: 8px; left: 12px; top: auto; right: auto;' : 'bottom: 8px; right: 12px; top: auto; left: auto;')
    : (isLeft ? 'top: 8px; left: 12px; right: auto; bottom: auto;' : 'top: 8px; right: 12px; left: auto; bottom: auto;');

  return `@container style(--composer-fg: ${lightFg}) or style(--composer-fg: ${darkFg}) {
  [data-kettu-region='composer'] .ui-ccc__field {
    ${fieldPad}
  }

  [data-kettu-region='composer'] .ui-ccc__write::before,
  .mx-tweak-stage .mx-tweak-mock__composer::before {
    content: '';
    position: absolute;
    ${posEdges}
    ${insetDecl}
    width: ${w}px;
    height: ${h}px;
    border-radius: 0;
    filter: none;
    pointer-events: none;
    z-index: 6;
    image-rendering: ${rendering};
    background-repeat: no-repeat;
    background-position: center bottom;
    background-size: contain;
    opacity: ${opacity};
    animation: none;
    background-image: url('assets/sprites/${id}-idle.gif');
    transition:
      opacity var(--ca-t-smooth) var(--ca-ease),
      transform var(--ca-t-smooth) var(--ca-ease);
  }

  .mx-tweak-stage .mx-tweak-mock__composer:hover::before {
    opacity: 1;
    transform: translateY(-1px);
    background-image: url('assets/sprites/${id}-working.gif');
  }

  [data-kettu-region='composer']:focus-within:not(:has([data-kettu-slot='composer-send'][data-stop])) .ui-ccc__write::before {
    opacity: 0.96;
    background-image: url('assets/sprites/${id}-typing.gif');
  }

  [data-kettu-region='composer']:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop])) .ui-ccc__write::before {
    opacity: 1;
    transform: translateY(-1px);
    background-image: url('assets/sprites/${id}-ready.gif');
  }

  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc__write::before,
  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc__write::before {
    opacity: 1;
    background-image: url('assets/sprites/${id}-working.gif');
  }
}`;
}

function buildDynamicBorderBeamsCss() {
  const conicItems = STUDIO_BORDER_TOKEN_MAP.filter((b) => b.kind === 'conic-beam' || b.lightGradient);
  const railItem = STUDIO_BORDER_TOKEN_MAP.find((b) => (b.id || b.value) === 'rail');
  const conicCondition = conicItems.map((b) => `style(--composer-border-width: ${b.width}px)`).join(' or ');
  const offCompanion = STUDIO_COMPANION_TOKEN_MAP.find((c) => c.value === 'none');

  const perBeamBlocks = conicItems
    .map((b) => {
      const spec = b.border || b;
      const idle = spec.idleDurationSec || b.idleSec || 11.2;
      const focus = spec.focusDurationSec || b.focusSec || 7.2;
      const ready = spec.readyDurationSec || b.readySec || 5.2;
      const work = spec.workingDurationSec || b.workSec || 3.0;
      const lGrad = spec.lightGradient || b.lightGradient;
      const dGrad = spec.darkGradient || b.darkGradient;
      return `/* Border (${b.width}px): ${b.id || b.value} */
@container style(--composer-border-width: ${b.width}px) {
  [data-kettu-region='composer'],
  .mx-tweak-stage .mx-tweak-mock__composer {
    --ca-beam-idle: ${idle}s;
    --ca-beam-focus: ${focus}s;
    --ca-beam-ready: ${ready}s;
    --ca-beam-work: ${work}s;
    --ca-beam-bg: ${lGrad};
  }
  html[data-theme='dark'] [data-kettu-region='composer'],
  .mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer {
    --ca-beam-bg: ${dGrad};
  }
}`;
    })
    .join('\n\n');

  const railBlock = railItem
    ? `/* Border (${railItem.width}px): Working Top Aurora Rail */
@container style(--composer-border-width: ${railItem.width}px) {
  [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after,
  .mx-tweak-stage .mx-tweak-mock__composer::after {
    content: '';
    position: absolute;
    top: 0;
    left: 20px;
    right: 20px;
    bottom: auto;
    height: 2px;
    border-radius: 9999px;
    pointer-events: none;
    z-index: 5;
    opacity: 0;
    background-image: linear-gradient(
      90deg,
      transparent 0%,
      color-mix(in srgb, var(--ca-accent) 36%, transparent) 24%,
      color-mix(in srgb, var(--ca-accent) 92%, #ffffff) 50%,
      color-mix(in srgb, var(--ca-accent) 36%, transparent) 76%,
      transparent 100%
    );
    background-size: 220% 100%;
    transition: opacity var(--ca-t-smooth) var(--ca-ease);
  }

  [data-kettu-region='composer']:focus-within .ui-ccc > .ui-ccc__body::after,
  .mx-tweak-stage .mx-tweak-mock__composer:hover::after {
    opacity: 0.48;
  }

  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc > .ui-ccc__body::after,
  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc > .ui-ccc__body::after {
    opacity: 1;
    animation: ca-work-rail calc(2.8s * var(--ca-motion)) ease-in-out infinite;
  }
}`
    : '';

  return `/* === Layer 3: Live 4-State Responsive Border Beams (via @container style(--composer-border-width)) === */
@property --ca-beam-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

@keyframes ca-beam-spin {
  to { --ca-beam-angle: 360deg; }
}

@container ${conicCondition} {
  [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body,
  [data-kettu-region='composer'] .ui-ccc__write,
  .mx-tweak-stage .mx-tweak-mock__composer {
    border-color: transparent;
  }

  [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after,
  .mx-tweak-stage .mx-tweak-mock__composer::after {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1.5px;
    border-radius: var(--composer-radius, 18px);
    pointer-events: none;
    z-index: 5;
    background: var(--ca-beam-bg);
    -webkit-mask:
      linear-gradient(#ffffff 0 0) content-box,
      linear-gradient(#ffffff 0 0);
    -webkit-mask-composite: xor;
    mask:
      linear-gradient(#ffffff 0 0) content-box,
      linear-gradient(#ffffff 0 0);
    mask-composite: exclude;
    opacity: 0.56;
    animation: ca-beam-spin calc(var(--ca-beam-idle, 11.2s) * var(--ca-motion)) linear infinite;
    transition: opacity var(--ca-t-smooth) var(--ca-ease);
  }

  html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after,
  .mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer::after {
    opacity: 0.68;
  }

  [data-kettu-region='composer']:focus-within .ui-ccc > .ui-ccc__body::after,
  .mx-tweak-stage .mx-tweak-mock__composer:hover::after {
    opacity: 0.84;
    animation-duration: calc(var(--ca-beam-focus, 7.2s) * var(--ca-motion));
  }

  [data-kettu-region='composer']:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop])) .ui-ccc > .ui-ccc__body::after {
    opacity: 0.94;
    animation-duration: calc(var(--ca-beam-ready, 5.2s) * var(--ca-motion));
  }

  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc > .ui-ccc__body::after,
  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc > .ui-ccc__body::after {
    opacity: 1;
    animation-duration: calc(var(--ca-beam-work, 3.0s) * var(--ca-motion));
  }
}

/* Soft outer bloom ONLY when companion is OFF (--composer-fg: #191c24 / #eff0f4) and a conic beam is active */
@container style(--composer-fg: ${offCompanion.lightFg}) or style(--composer-fg: ${offCompanion.darkFg}) {
  @container ${conicCondition} {
    [data-kettu-region='composer'] .ui-ccc__write::before {
      content: '';
      position: absolute;
      inset: -3px;
      border-radius: calc(var(--composer-radius, 18px) + 3px);
      pointer-events: none;
      z-index: -1;
      background: var(--ca-beam-bg);
      filter: blur(12px);
      opacity: 0.18;
      animation: ca-beam-spin calc(var(--ca-beam-idle, 11.2s) * var(--ca-motion)) linear infinite;
      transition: opacity var(--ca-t-smooth) var(--ca-ease);
    }

    html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write::before {
      opacity: 0.24;
    }

    [data-kettu-region='composer']:focus-within .ui-ccc__write::before {
      opacity: 0.32;
      animation-duration: calc(var(--ca-beam-focus, 7.2s) * var(--ca-motion));
    }

    [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc__write::before,
    [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc__write::before {
      opacity: 0.44;
      animation-duration: calc(var(--ca-beam-work, 3.0s) * var(--ca-motion));
    }
  }
}

${perBeamBlocks}

${railBlock}`;
}

export function generateStudioThemeCss(options = {}) {
  const header = `/* ==========================================================================
   灵框 · 自由定制（五层混搭工作室 v0.1.4）
   在单一 Kettu Theme Home 页面内支持 8 项零重载热切（零对比度警告 · 零几何抖动）：
     ① 静态底纹 (@container style(--composer-bg) -> --ca-l1-img)
     ② 框内动态 (@container style(--composer-send-fg) -> --ca-l2-img-a/b)
     ③ 边框流光 (@container style(--composer-border-width) -> .ui-ccc > .ui-ccc__body::after)
     ④ 四态精灵 (@container style(--composer-fg) -> .ui-ccc__write::before)
     ⑤ 框外装饰 (@container style(--composer-tray-bg) -> .ui-ccc__body::before & .ui-ccc::after)
     ⑥ 色韵配色 (composer-send-bg / composer-border)
     ⑦ 动效节奏 (motion-scale / motion-none)
     ⑧ 圆角造型 (composer-radius 12–24px)
   ========================================================================== */`;

  const coreBase = buildFiveStateCss({
    accentSource: 'theme',
    solarTerm: options.solarTerm,
    stateEffects: true,
    motionTempo: 'serene',
    speedSlider: true,
    beamStyle: 'none'
  });

  const passthrough = buildMixPassthroughCss({ intensity: 'balanced' });
  const previewStagePolish = buildPreviewStagePolishCss();

  const backdropBlocks = Array.isArray(options.backdropEntries)
    ? [
        `/* === Layer 1: Live Switchable Static Backdrops (via @container style(--composer-bg), 0 contrast warnings) === */`,
        ...options.backdropEntries
          .filter((b) => b.lightSrc && b.darkSrc)
          .map(
            (b) => `/* Backdrop: ${b.value} */
@container style(--composer-bg: ${b.lightBgToken}) {
  [data-kettu-region='composer'] .ui-ccc__write,
  .mx-tweak-stage .mx-tweak-mock__composer {
    --ca-l1-img: url('${b.lightSrc}');
    --ca-l1-pos: ${b.position || 'center'};
  }
}
@container style(--composer-bg: ${b.darkBgToken}) {
  [data-kettu-region='composer'] .ui-ccc__write,
  .mx-tweak-stage .mx-tweak-mock__composer {
    --ca-l1-img: url('${b.darkSrc}');
    --ca-l1-pos: ${b.position || 'center'};
  }
}`
          )
      ].join('\n\n')
    : '';

  const ambientBlocks = [
    `/* === Layer 2: Live Switchable Inner Animated Effects (via 1-bit @container style(--composer-send-fg)) === */`,
    buildInnerAmbientKeyframesCss(),
    ...STUDIO_AMBIENT_TOKEN_MAP.filter((a) => a.id !== 'none').map(
      (a) =>
        `@container style(--composer-send-fg: ${a.lightSendFg}) or style(--composer-send-fg: ${a.darkSendFg}) {\n${indentCssBlock(buildInnerAmbientRuleBody(a.id), 2)}\n}`
    )
  ].join('\n\n');

  const borderBlocks = buildDynamicBorderBeamsCss();

  const companionEntries = Array.isArray(options.companionEntries) && options.companionEntries.length > 0
    ? options.companionEntries
    : STUDIO_COMPANION_TOKEN_MAP;

  const companionBlocks = [
    `/* === Layer 4: Live Switchable 4-State Companions (via @container style(--composer-fg), zero height jitter) === */`,
    ...companionEntries.filter((c) => c.value !== 'none').map((c) =>
      buildCompanionStyleQueryBlock(c.value, c.lightFg, c.darkFg, c.spec || null)
    )
  ].join('\n\n');

  const perimeterBlocks = [
    `/* === Layer 5: Live Switchable Outer Coverage & Particles (via @container style(--composer-tray-bg), zero radius jitter) === */`,
    buildPerimeterKeyframesCss(),
    ...STUDIO_PERIMETER_TOKEN_MAP.filter((p) => p.id !== 'none').map(
      (p) =>
        `@container style(--composer-tray-bg: ${p.lightTray}) or style(--composer-tray-bg: ${p.darkTray}) {\n${indentCssBlock(buildPerimeterCss(p.id, true), 2)}\n}`
    )
  ].join('\n\n');

  return [
    header,
    coreBase,
    passthrough,
    previewStagePolish,
    backdropBlocks,
    ambientBlocks,
    borderBlocks,
    companionBlocks,
    perimeterBlocks,
    buildA11yGuardCss()
  ]
    .filter(Boolean)
    .join('\n\n') + '\n';
}
