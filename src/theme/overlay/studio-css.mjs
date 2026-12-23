/**
 * All-in-One 5-Layer Live-Customizable Studio CSS Engine (`composer-studio`, v0.1.0)
 *
 * Enables independent, zero-reload live hot-switching across ALL 5 orthogonal visual layers
 * inside ONE Kettu Theme Home page (syncing both the real composer and `.mx-tweak-stage` preview!):
 *
 *   Layer 1 (`backdrop`)  : Native `backgrounds.composer` (12 static scenic / solar / texture backdrops)
 *   Layer 2 (`ambient`)   : `@container style(--composer-shadow: ...)` -> `.ui-ccc__write` inner animated effects (8 choices)
 *   Layer 3 (`border`)    : `@container style(--composer-border-width: ...)` -> `.ui-ccc__write::after` 4-state border beams (7 choices)
 *   Layer 4 (`companion`) : `@container style(--composer-min: ...)` -> `.ui-ccc__write::before` 4-state pixel pets (4 choices)
 *   Layer 5 (`perimeter`) : `@container style(--composer-radius: ...)` -> `.ui-ccc__body::before` + `.ui-ccc::before/::after` outer snow cap & perimeter particles (6 choices)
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

export const STUDIO_COMPANION_TOKEN_MAP = [
  { value: 'fox', minHeight: 56, zh: '像素小狐狸（打盹/竖耳/冒星/敲电脑）', en: 'Pixel Kettu Fox (4-State)' },
  { value: 'cat', minHeight: 57, zh: '像素三花猫（蜷睡/眨眼/爱心/踩键盘）', en: 'Pixel Calico Cat (4-State)' },
  { value: 'cloud', minHeight: 58, zh: '像素小云宝（漂浮/微笑/星芒/灵感闪电）', en: 'Pixel Cloudling (4-State)' },
  { value: 'none', minHeight: 59, zh: '无精灵（纯净留白输入区）', en: 'None (Clean Composer)' }
];

function indentBlock(text, spaces = 2) {
  const pad = ' '.repeat(spaces);
  return text
    .trim()
    .split('\n')
    .map((line) => (line.trim() ? pad + line : ''))
    .join('\n');
}

function buildCompanionStyleQueryBlock(id, minHeightPx) {
  return `@container style(--composer-min: ${minHeightPx}px) {
  [data-kettu-region='composer'] .ui-ccc__field {
    padding-right: 60px;
  }

  [data-kettu-region='composer'] .ui-ccc__write::before,
  .mx-tweak-stage .mx-tweak-mock__composer::before {
    content: '';
    position: absolute;
    top: 8px;
    right: 12px;
    left: auto;
    bottom: auto;
    inset: 8px 12px auto auto;
    width: 40px;
    height: 30px;
    border-radius: 0;
    filter: none;
    pointer-events: none;
    z-index: 6;
    image-rendering: pixelated;
    background-repeat: no-repeat;
    background-position: center bottom;
    background-size: contain;
    opacity: 0.92;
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

  const perBeamBlocks = conicItems
    .map((b) => {
      const idle = b.idleDurationSec || b.idleSec || 11.2;
      const focus = b.focusDurationSec || b.focusSec || 7.2;
      const ready = b.readyDurationSec || b.readySec || 5.2;
      const work = b.workingDurationSec || b.workSec || 3.0;
      return `/* Border (${b.width}px): ${b.id || b.value} */
@container style(--composer-border-width: ${b.width}px) {
  [data-kettu-region='composer'],
  .mx-tweak-stage .mx-tweak-mock__composer {
    --ca-beam-idle: ${idle}s;
    --ca-beam-focus: ${focus}s;
    --ca-beam-ready: ${ready}s;
    --ca-beam-work: ${work}s;
    --ca-beam-bg: ${b.lightGradient};
  }
  html[data-theme='dark'] [data-kettu-region='composer'],
  .mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer {
    --ca-beam-bg: ${b.darkGradient};
  }
}`;
    })
    .join('\n\n');

  const railBlock = railItem
    ? `/* Border (${railItem.width}px): Working Top Aurora Rail */
@container style(--composer-border-width: ${railItem.width}px) {
  [data-kettu-region='composer'] .ui-ccc__write::after,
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

  [data-kettu-region='composer']:focus-within .ui-ccc__write::after,
  .mx-tweak-stage .mx-tweak-mock__composer:hover::after {
    opacity: 0.48;
  }

  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc__write::after,
  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc__write::after {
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
  [data-kettu-region='composer'] .ui-ccc__write,
  .mx-tweak-stage .mx-tweak-mock__composer {
    border-color: transparent;
  }

  [data-kettu-region='composer'] .ui-ccc__write::after,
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
    /* STATE 1 — IDLE: whisper-soft calm orbit */
    opacity: 0.50;
    animation: ca-beam-spin calc(var(--ca-beam-idle, 11.2s) * var(--ca-motion)) linear infinite;
    transition: opacity var(--ca-t-smooth) var(--ca-ease);
  }

  html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write::after,
  .mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer::after {
    opacity: 0.62;
  }

  /* STATE 2 — TYPING / FOCUSED: wakes up & accelerates */
  [data-kettu-region='composer']:focus-within .ui-ccc__write::after,
  .mx-tweak-stage .mx-tweak-mock__composer:hover::after {
    opacity: 0.78;
    animation-duration: calc(var(--ca-beam-focus, 7.2s) * var(--ca-motion));
  }

  /* STATE 3 — READY TO SEND: crisp luminous readiness */
  [data-kettu-region='composer']:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop])) .ui-ccc__write::after {
    opacity: 0.90;
    animation-duration: calc(var(--ca-beam-ready, 5.2s) * var(--ca-motion));
  }

  /* STATE 4 — WORKING / STREAMING: energetic streaming speed */
  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc__write::after,
  [data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc__write::after {
    opacity: 0.98;
    animation-duration: calc(var(--ca-beam-work, 3.0s) * var(--ca-motion));
  }
}

/* Soft outer bloom ONLY when companion is OFF (--composer-min: 59px) and a conic beam is active */
@container style(--composer-min: 59px) {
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
   灵框 · 自由定制（五层混搭工作室 v0.1.0）
   在单一 Kettu Theme Home 页面内支持五大独立图层零重载实时热切：
     ① 底纹静态背景 (backgrounds.composer -> .kettu-theme-bg)
     ② 输入框动态背景 (@container style(--composer-shadow) -> .ui-ccc__write)
     ③ 边框状态流光 (@container style(--composer-border-width) -> .ui-ccc__write::after)
     ④ 四态精灵宠物 (@container style(--composer-min) -> .ui-ccc__write::before)
     ⑤ 外围覆盖与粒子 (@container style(--composer-radius) -> .ui-ccc__body::before & .ui-ccc::before/::after)
   ========================================================================== */`;

  const coreBase = buildFiveStateCss({
    accentSource: 'theme',
    solarTerm: options.solarTerm,
    stateEffects: true,
    motionTempo: 'serene',
    beamStyle: 'none'
  });

  const passthrough = buildMixPassthroughCss({ intensity: 'balanced' });

  const previewStagePolish = `/* === Theme Home Live Preview Composer Stage Polish === */
.mx-tweak-stage .mx-tweak-mock__composer {
  --ca-accent: var(--composer-send-bg, var(--primary-from, #325d73));
  position: relative;
  min-height: 72px;
  margin-top: 14px;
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
  min-height: 72px;
  align-items: flex-end;
  padding: 10px 10px 9px 14px;
}`;

  const backdropBlocks = Array.isArray(options.backdropEntries)
    ? [
        `/* === Layer 1: Live Switchable Static Backdrops (via @container style(--composer-bg), zero Theme Home contrast warnings) === */`,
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
    `/* === Layer 2: Live Switchable Inner Animated Background Effects (via @container style(--composer-shadow)) === */`,
    buildInnerAmbientKeyframesCss(),
    ...STUDIO_AMBIENT_TOKEN_MAP.filter((a) => a.id !== 'none').map(
      (a) => `@container style(--composer-shadow: ${a.shadowToken}) {\n${indentBlock(buildInnerAmbientRuleBody(a.id), 2)}\n}`
    )
  ].join('\n\n');

  const borderBlocks = buildDynamicBorderBeamsCss();

  const companionBlocks = [
    `/* === Layer 4: Live Switchable 4-State Pixel Companions (via @container style(--composer-min)) === */`,
    ...STUDIO_COMPANION_TOKEN_MAP.filter((c) => c.value !== 'none').map((c) =>
      buildCompanionStyleQueryBlock(c.value, c.minHeight)
    )
  ].join('\n\n');

  const perimeterBlocks = [
    `/* === Layer 5: Live Switchable Outer Coverage & Multi-Side Perimeter Particles (via @container style(--composer-radius)) === */`,
    buildPerimeterKeyframesCss(),
    ...STUDIO_PERIMETER_TOKEN_MAP.filter((p) => p.id !== 'none').map(
      (p) => `@container style(--composer-radius: ${p.radiusPx}px) {\n${indentBlock(buildPerimeterCss(p.id, true), 2)}\n}`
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
