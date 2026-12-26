/**
 * Universal Serene Composer Aura CSS Engine (v4.0 — QuickJS & Node compatible)
 *
 * ZERO external URLs, 100% compliant with Kettu's `theme-css.ts` security allowlist
 * (including Houdini `@property`, `conic-gradient`, `mask-composite`, and package-local
 * `url('assets/sprites/*.gif')`).
 *
 * Supports:
 *  - Antigravity / Gemini 360° Soft Ambient Border Beam (`antigravity` / `silk` / `cool` / `rail`)
 *  - Live 4-State Transparent Pixel Companion inside Composer (`fox` / `cat` / `cloud`)
 *  - Kettu Mix -> Background Transparency Bridge (`.ui-ccc__body` + `.ui-ccc__write`)
 *  - Pure-CSS Zero-Asset Slow Animated Backdrops (for pasting into ANY other theme)
 *  - Extra-soft, meditative pacing (9s-12s idle, 420ms fluid transitions, full reduced-motion safety)
 */

export const EFFECT_PRESET_META = {
  auto: { zh: '自动定位实时天象', en: 'Auto-Located Live Weather' },
  snowfall: { zh: '框内漫天飘雪', en: 'Inner Snowfall' },
  'sakura-fall': { zh: '框内落樱缤纷', en: 'Inner Falling Sakura' },
  'rain-drops': { zh: '框内细雨微澜', en: 'Inner Gentle Rain' },
  'firefly-glow': { zh: '框内夏夜流萤', en: 'Inner Floating Fireflies' },
  'aurora-flow': { zh: '框内极光流雾', en: 'Inner Aurora Mist' },
  starlight: { zh: '框内星夜微闪', en: 'Inner Twinkling Starlight' },
  'aurora-soft': { zh: 'Antigravity 柔光极光雾', en: 'Antigravity Soft Aurora' },
  rain: { zh: '丝雨轻雾', en: 'Soft Silk Rain' },
  snow: { zh: '慢飘初雪', en: 'Slow Bokeh Snow' },
  clear: { zh: '暖曦浮光', en: 'Warm Dawn Breath' },
  firefly: { zh: '静夜流萤', en: 'Tranquil Fireflies' },
  cloudy: { zh: '云霭轻岚', en: 'Soft Cloud Wash' },
  'pixel-rain': { zh: '像素雨夜窗景', en: 'Cozy Pixel Rain' },
  'pixel-star': { zh: '像素星夜微风', en: 'Pixel Starlight' },
  'pixel-sakura': { zh: '像素落樱微风', en: 'Pixel Sakura Drift' },
  mist: { zh: '烟岚墨雾', en: 'Ink Mist' },
  storm: { zh: '暮色微雷', en: 'Twilight Storm' },
  minimal: { zh: '霜序极简', en: 'Spotkit Minimal' },
  'weather-ink': { zh: '东方水墨留白气象', en: 'Ink Wash Weather' },
  'weather-linear': { zh: '极简几何细线气象', en: 'Linear Geometric Weather' },
  'weather-glass': { zh: '玻璃拟态柔焦色温光', en: 'Frosted Glass Weather Aura' },
  'weather-eave': { zh: '顶部微气候窗檐带', en: 'Top Micro-Climate Eave' },
  none: { zh: '关闭框内动态', en: 'Off' },
  off: { zh: '纯净关闭（仅留边框/精灵）', en: 'Off (Border & Sprite Only)' }
};

function tempoMultiplier(tempo) {
  if (tempo === 'serene') return 1.35;
  if (tempo === 'lively') return 0.75;
  if (tempo === 'still') return 0;
  return 1;
}

function intensityProfile(intensity) {
  if (intensity === 'subtle') {
    return { writeTint: 30, focusTint: 52, alphaScale: 0.72 };
  }
  if (intensity === 'vivid') {
    return { writeTint: 6, focusTint: 24, alphaScale: 1.2 };
  }
  return { writeTint: 12, focusTint: 32, alphaScale: 0.96 };
}

function rgba(r, g, b, a, scale) {
  const clamped = Math.max(0.02, Math.min(0.86, a * scale));
  return `rgb(${r} ${g} ${b} / ${(clamped * 100).toFixed(1)}%)`;
}

export function buildMixPassthroughCss(options = {}) {
  const prof = intensityProfile(options.intensity || 'balanced');
  return `/* === Layer 1 + Layer 2: Orthogonal CSS Background Stack (Zero Theme Home Contrast Warnings) === */
[data-kettu-region='composer'] .ui-ccc__write,
.mx-tweak-stage .mx-tweak-mock__composer {
  --ca-l1-img: none;
  --ca-l1-pos: center;
  --ca-l1-size: cover;
  --ca-l2-img-a: none;
  --ca-l2-img-b: none;
  --ca-l2-size-a: 280px 150px;
  --ca-l2-size-b: 280px 150px;
  --ca-fade-veil: linear-gradient(180deg, transparent 0%, transparent 56%, var(--composer-bg, var(--bg-surface, #ffffff)) 100%);
  background-color: var(--composer-bg, var(--bg-surface, #ffffff));
  background-image:
    var(--ca-fade-veil),
    var(--ca-l2-img-a),
    var(--ca-l2-img-b),
    var(--ca-l1-img);
  background-repeat: no-repeat, repeat, repeat, no-repeat;
  background-size: 100% 100%, var(--ca-l2-size-a), var(--ca-l2-size-b), var(--ca-l1-size);
  background-position: 0 0, 0px 0px, 110px -75px, var(--ca-l1-pos);
}

.mx-tweak-stage .mx-tweak-mock__composer {
  --ca-fade-veil: linear-gradient(transparent, transparent);
}

/* === Unified Same-Tone Seamless Card (Option C3: '.ui-ccc__body' wraps '.ui-ccc__write' + '.ui-ccc__foot') ===
   Pure paper/slate continuity with NO horizontal divider and NO gray bottom bar.
   Backdrop/ambient gently dissolve into '--composer-bg' without masking buttons or text,
   and '--composer-tray-bg' is NEVER mutated (preserves Layer 5 1-bit style() signaling). */
[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body {
  position: relative;
  border-radius: var(--composer-radius, 18px);
  overflow: visible;
  background-color: var(--composer-bg, var(--bg-surface, #ffffff));
  transition:
    transform var(--ca-t-smooth, 360ms) var(--ca-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    box-shadow var(--ca-t-smooth, 360ms) var(--ca-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    background-color var(--ca-t-smooth, 360ms) var(--ca-ease, cubic-bezier(0.22, 1, 0.36, 1));
}

[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body > .ui-ccc__write {
  border-top-left-radius: var(--composer-radius, 18px);
  border-top-right-radius: var(--composer-radius, 18px);
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  border-color: transparent;
  border-bottom: none;
  box-shadow: none;
}

[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body > .ui-ccc__foot {
  background: transparent;
  background-image: none;
  border-top: none;
  border-bottom-left-radius: var(--composer-radius, 18px);
  border-bottom-right-radius: var(--composer-radius, 18px);
  box-shadow: none;
  opacity: 0.82;
  transition: opacity var(--ca-t-smooth, 360ms) var(--ca-ease, cubic-bezier(0.22, 1, 0.36, 1));
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body {
  background-color: var(--composer-bg, var(--bg-surface, #252527));
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body > .ui-ccc__write {
  --ca-fade-veil: linear-gradient(180deg, transparent 0%, transparent 56%, var(--composer-bg, var(--bg-surface, #252527)) 100%);
}

/* Kettu Mix Passthrough (when a user also adds a Kettu Mix background externally) */
[data-kettu-region='composer']:has(> .kettu-theme-bg) .ui-ccc > .ui-ccc__body {
  background: transparent;
}

[data-kettu-region='composer']:has(> .kettu-theme-bg) .ui-ccc > .ui-ccc__body > .ui-ccc__write {
  --ca-fade-veil: linear-gradient(transparent, transparent);
  background-color: color-mix(in srgb, var(--composer-bg, var(--bg-surface, #ffffff)) ${prof.writeTint}%, transparent);
}

[data-kettu-region='composer']:has(> .kettu-theme-bg):focus-within .ui-ccc > .ui-ccc__body > .ui-ccc__write {
  background-color: color-mix(in srgb, var(--composer-bg, var(--bg-surface, #ffffff)) ${prof.focusTint}%, transparent);
}

[data-kettu-region='composer']:has(> .kettu-theme-bg) .ui-ccc > .ui-ccc__body > .ui-ccc__foot {
  background-color: color-mix(in srgb, var(--composer-tray-bg, var(--bg-subtle, #f4f5f7)) 80%, transparent);
  background-image: none;
  border-bottom-left-radius: inherit;
  border-bottom-right-radius: inherit;
}`;
}

/**
 * Antigravity / Gemini 360° Soft Ambient Border Beam (`beamStyle`: 'antigravity' | 'silk' | 'cool')
 * Uses Houdini `@property --ca-beam-angle` + `conic-gradient` masked strictly to a soft 1.5px rim.
 * Calm 12s idle orbit -> 9s gentle focus glow -> 4.2s silky working orbit!
 */
export function buildBorderBeamCss(beamStyle, hasPixelSprite = false, customBorderSpec = null) {
  if (!beamStyle || beamStyle === 'rail' || beamStyle === 'none' || beamStyle === 'hairline') return '';

  const gradients = {
    // Google / Antigravity four-color low-saturation Energy spectrum (soft pastel in light, luminous in dark)
    antigravity: {
      light: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(62 132 246 / 92%) 0deg,
      rgb(228 102 148 / 86%) 90deg,
      rgb(238 168 58 / 88%) 180deg,
      rgb(56 178 134 / 88%) 270deg,
      rgb(62 132 246 / 92%) 360deg
    )`,
      dark: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(108 176 255 / 96%) 0deg,
      rgb(242 132 178 / 90%) 90deg,
      rgb(252 198 96 / 92%) 180deg,
      rgb(96 218 174 / 92%) 270deg,
      rgb(108 176 255 / 96%) 360deg
    )`
    },
    // Dual-arc comet sweep: expansive calm transparency with twin gentle light tails
    'comet-dual': {
      light: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(120 144 176 / 16%) 0deg,
      rgb(64 136 248 / 95%) 24deg,
      rgb(142 126 244 / 78%) 56deg,
      rgb(120 144 176 / 16%) 94deg,
      rgb(120 144 176 / 16%) 180deg,
      rgb(232 118 166 / 92%) 204deg,
      rgb(240 176 88 / 76%) 236deg,
      rgb(120 144 176 / 16%) 274deg,
      rgb(120 144 176 / 16%) 360deg
    )`,
      dark: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(160 184 218 / 18%) 0deg,
      rgb(112 184 255 / 98%) 24deg,
      rgb(184 166 255 / 82%) 56deg,
      rgb(160 184 218 / 18%) 94deg,
      rgb(160 184 218 / 18%) 180deg,
      rgb(248 148 192 / 94%) 204deg,
      rgb(252 204 118 / 80%) 236deg,
      rgb(160 184 218 / 18%) 274deg,
      rgb(160 184 218 / 18%) 360deg
    )`
    },
    // Billables-inspired soft Morandi silk ribbon (gentle pink / peach / mist lavender / soft sky)
    silk: {
      light: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(154 188 224 / 68%) 0deg,
      rgb(198 176 226 / 62%) 115deg,
      rgb(232 192 176 / 60%) 230deg,
      rgb(142 192 184 / 64%) 310deg,
      rgb(154 188 224 / 68%) 360deg
    )`,
      dark: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(148 194 238 / 74%) 0deg,
      rgb(198 176 238 / 68%) 115deg,
      rgb(236 196 176 / 64%) 230deg,
      rgb(138 206 198 / 70%) 310deg,
      rgb(148 194 238 / 74%) 360deg
    )`
    },
    // Crystalline glacier blue, ice white & frost cyan dual arc for Winter Snow themes
    'ice-crystal': {
      light: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(148 192 238 / 22%) 0deg,
      rgb(72 152 242 / 94%) 26deg,
      rgb(122 212 246 / 86%) 58deg,
      rgb(148 192 238 / 22%) 96deg,
      rgb(148 192 238 / 22%) 180deg,
      rgb(92 168 248 / 92%) 208deg,
      rgb(168 224 255 / 84%) 242deg,
      rgb(148 192 238 / 22%) 280deg,
      rgb(148 192 238 / 22%) 360deg
    )`,
      dark: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(162 208 255 / 22%) 0deg,
      rgb(124 198 255 / 98%) 26deg,
      rgb(186 238 255 / 92%) 58deg,
      rgb(162 208 255 / 22%) 96deg,
      rgb(162 208 255 / 22%) 180deg,
      rgb(138 206 255 / 96%) 208deg,
      rgb(212 244 255 / 90%) 242deg,
      rgb(162 208 255 / 22%) 280deg,
      rgb(162 208 255 / 22%) 360deg
    )`
    },
    // Warm firefly amber, forest emerald & soft moonlight sweep
    'firefly-amber': {
      light: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(168 186 154 / 20%) 0deg,
      rgb(232 172 54 / 92%) 28deg,
      rgb(82 184 142 / 82%) 64deg,
      rgb(168 186 154 / 20%) 102deg,
      rgb(168 186 154 / 20%) 180deg,
      rgb(240 192 78 / 90%) 210deg,
      rgb(104 196 158 / 78%) 244deg,
      rgb(168 186 154 / 20%) 282deg,
      rgb(168 186 154 / 20%) 360deg
    )`,
      dark: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(184 212 174 / 22%) 0deg,
      rgb(252 214 94 / 96%) 28deg,
      rgb(112 224 178 / 88%) 64deg,
      rgb(184 212 174 / 22%) 102deg,
      rgb(184 212 174 / 22%) 180deg,
      rgb(255 224 122 / 94%) 210deg,
      rgb(134 232 192 / 86%) 244deg,
      rgb(184 212 174 / 22%) 282deg,
      rgb(184 212 174 / 22%) 360deg
    )`
    },
    // Cool Nordic restraint (ice blue -> soft cyan -> mist slate -> periwinkle)
    cool: {
      light: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(88 148 192 / 68%) 0deg,
      rgb(120 184 188 / 62%) 120deg,
      rgb(142 158 214 / 62%) 240deg,
      rgb(88 148 192 / 68%) 360deg
    )`,
      dark: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(126 190 232 / 78%) 0deg,
      rgb(132 210 212 / 70%) 120deg,
      rgb(168 182 238 / 72%) 240deg,
      rgb(126 190 232 / 78%) 360deg
    )`
    }
  };

  if (customBorderSpec && customBorderSpec.kind === 'custom-css' && customBorderSpec.css) {
    return `/* === Layer 1B: Custom Border Pack (${beamStyle}) === */\n${customBorderSpec.css}`;
  }

  const g =
    customBorderSpec && customBorderSpec.lightGradient
      ? {
          light: customBorderSpec.lightGradient,
          dark: customBorderSpec.darkGradient || customBorderSpec.lightGradient
        }
      : gradients[beamStyle] || gradients.antigravity;

  const rimPx = Number(customBorderSpec?.widthPx ? Math.min(customBorderSpec.widthPx, 1.5) : 1.5);
  const idleDur = Number(customBorderSpec?.idleDurationSec || (beamStyle === 'comet-dual' ? 9.8 : 11.2));
  const focusDur = Number(customBorderSpec?.focusDurationSec || (beamStyle === 'comet-dual' ? 6.6 : 7.4));
  const readyDur = Number(customBorderSpec?.readyDurationSec || (beamStyle === 'comet-dual' ? 4.8 : 5.4));
  const workDur = Number(customBorderSpec?.workingDurationSec || (beamStyle === 'comet-dual' ? 3.0 : 3.4));
  const allowBloom = customBorderSpec?.bloom !== false && !hasPixelSprite;

  // When no pixel sprite occupies ::before, ::before adds a whisper-soft diffused outer bloom!
  const bloomBlock = !allowBloom
    ? ''
    : `
/* Soft diffused Gaussian outer bloom behind the composer rim */
[data-kettu-region='composer'] .ui-ccc__write::before {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: calc(var(--composer-radius, 16px) + 3px);
  pointer-events: none;
  z-index: -1;
  background: var(--ca-beam-bg);
  filter: blur(12px);
  opacity: 0.14;
  animation: ca-beam-spin calc(${idleDur}s * var(--ca-motion)) linear infinite;
  transition: opacity var(--ca-t-smooth) var(--ca-ease);
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write::before {
  opacity: 0.18;
}

[data-kettu-region='composer']:focus-within .ui-ccc__write::before {
  opacity: 0.28;
  animation-duration: calc(${focusDur}s * var(--ca-motion));
}

[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc__write::before,
[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc__write::before {
  opacity: 0.40;
  animation-duration: calc(${workDur}s * var(--ca-motion));
}`;

  return `/* === Layer 1B: 360° Soft Ambient Border Beam (${beamStyle}) === */
@property --ca-beam-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

@keyframes ca-beam-spin {
  to { --ca-beam-angle: 360deg; }
}

[data-kettu-region='composer'],
.mx-tweak-stage .mx-tweak-mock__composer {
  --ca-beam-bg: ${g.light};
}

html[data-theme='dark'] [data-kettu-region='composer'],
.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer {
  --ca-beam-bg: ${g.dark};
}

/* Crisp ${rimPx}px unified outer masked perimeter beam — wraps write + foot as one card */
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
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  height: auto;
  padding: ${rimPx}px;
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
  animation: ca-beam-spin calc(${idleDur}s * var(--ca-motion)) linear infinite;
  transition: opacity var(--ca-t-smooth) var(--ca-ease);
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after,
.mx-tweak-stage[data-theme='dark'] .mx-tweak-mock__composer::after {
  opacity: 0.68;
}

[data-kettu-region='composer']:focus-within .ui-ccc > .ui-ccc__body::after,
.mx-tweak-stage .mx-tweak-mock__composer:hover::after {
  opacity: 0.84;
  animation-duration: calc(${focusDur}s * var(--ca-motion));
}

[data-kettu-region='composer']:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop])) .ui-ccc > .ui-ccc__body::after {
  opacity: 0.98;
  animation-duration: calc(${readyDur}s * var(--ca-motion));
}

[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc > .ui-ccc__body::after,
[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc > .ui-ccc__body::after {
  opacity: 1;
  animation-duration: calc(${workDur}s * var(--ca-motion));
}
${bloomBlock}`;
}

/**
 * Live 4-State Transparent Companion inside the Composer (`.ui-ccc__write::before`).
 * Supports customizable position (`top-right` | `bottom-right` | `top-left`), scale,
 * dimensions, and rendering mode (`pixelated` | `smooth`), with automatic safe text padding!
 */
export function buildPixelCompanionCss(companionId, companionSpec = null) {
  if (!companionId || companionId === 'none') return '';

  const spec = companionSpec || {};
  const scale = Math.max(0.7, Math.min(1.5, Number(spec.scale || 1)));
  const width = Math.round((Number(spec.width || 40)) * scale);
  const height = Math.round((Number(spec.height || 30)) * scale);
  const position = spec.position || 'top-right';
  const rendering = spec.rendering === 'smooth' ? 'auto' : 'pixelated';
  const idleOpacity = Number(spec.opacity || 0.92);
  const safePad = width + 12;

  let posCss = `top: 8px;\n  right: 12px;`;
  let fieldPadRule = `[data-kettu-region='composer'] .ui-ccc__field {\n  padding-right: ${safePad}px;\n}`;
  if (position === 'bottom-right') {
    posCss = `bottom: 8px;\n  right: 12px;`;
  } else if (position === 'top-left') {
    posCss = `top: 8px;\n  left: 12px;`;
    fieldPadRule = `[data-kettu-region='composer'] .ui-ccc__field {\n  padding-left: ${safePad}px;\n}`;
  }

  return `/* === Layer 1C: Live 4-State Companion inside Composer (${companionId}, ${position}) === */
${fieldPadRule}

[data-kettu-region='composer'] .ui-ccc__write::before,
.mx-tweak-stage .mx-tweak-mock__composer::before {
  content: '';
  position: absolute;
  ${posCss}
  width: ${width}px;
  height: ${height}px;
  pointer-events: none;
  z-index: 6;
  image-rendering: ${rendering};
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: contain;
  opacity: ${idleOpacity};
  /* STATE 1 — IDLE: cozy sleeping / resting companion */
  background-image: url('assets/sprites/${companionId}-idle.gif');
  transition:
    opacity var(--ca-t-smooth) var(--ca-ease),
    transform var(--ca-t-smooth) var(--ca-ease);
}

.mx-tweak-stage .mx-tweak-mock__composer {
  min-height: 68px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  pointer-events: auto;
}

.mx-tweak-stage .mx-tweak-mock__composer-inner {
  min-height: 68px;
  align-items: flex-end;
  padding: 10px 10px 9px 14px;
}

.mx-tweak-stage .mx-tweak-mock__composer:hover::before {
  opacity: 1;
  transform: translateY(-1px);
  background-image: url('assets/sprites/${companionId}-working.gif');
}

/* STATE 2 — TYPING / FOCUSED: wakes up, alert watching cursor */
[data-kettu-region='composer']:focus-within:not(:has([data-kettu-slot='composer-send'][data-stop])) .ui-ccc__write::before {
  opacity: 0.96;
  background-image: url('assets/sprites/${companionId}-typing.gif');
}

/* STATE 3 — READY TO SEND: cheerful sparkle / heart when input is ready */
[data-kettu-region='composer']:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop])) .ui-ccc__write::before {
  opacity: 1;
  transform: translateY(-1px);
  background-image: url('assets/sprites/${companionId}-ready.gif');
}

/* STATE 4 — WORKING / STREAMING: busy working / coding / sparking */
[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc__write::before,
[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc__write::before {
  opacity: 1;
  background-image: url('assets/sprites/${companionId}-working.gif');
}`;
}

export function buildFiveStateCss(options = {}) {
  const tempo = options.motionTempo || 'serene';
  const mult = tempoMultiplier(tempo);
  const accentSource = options.accentSource || 'theme';
  const beamStyle = options.beamStyle || 'rail';
  const useTopRail = !beamStyle || beamStyle === 'rail';
  const solarLight = (options.solarTerm && options.solarTerm.light) || '#325d73';
  const solarDark = (options.solarTerm && options.solarTerm.dark) || '#7db8d1';

  const accentBlock =
    accentSource === 'solar'
      ? `html[data-theme='light'] [data-kettu-region='composer'] {
  --ca-accent: ${solarLight};
}
html[data-theme='dark'] [data-kettu-region='composer'] {
  --ca-accent: ${solarDark};
}`
      : `[data-kettu-region='composer'] {
  --ca-accent: var(--composer-send-bg, var(--primary-from, var(--control-on, ${solarLight})));
}`;

  const speedSlider = Boolean(options.speedSlider);
  const motionDecl = speedSlider
    ? `--ca-motion: calc(1 / max(var(--motion-scale, 1), 0.01));
  --ca-t-smooth: calc(360ms * min(var(--ca-motion), 1.5));`
    : mult === 0
      ? `--ca-motion: 0;
  --ca-t-smooth: 0ms;`
      : `--ca-motion: calc(${mult} * var(--motion-scale, 1));
  --ca-t-smooth: calc(420ms * var(--ca-motion));`;

  const topRailCss = useTopRail
    ? `/* Top-edge 2px gentle aurora progress rail (shown only while Agent is working) */
[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after {
  content: '';
  position: absolute;
  top: 0;
  left: 20px;
  right: 20px;
  height: 2px;
  border-radius: 9999px;
  pointer-events: none;
  z-index: 5;
  opacity: 0;
  background-image: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--ca-accent) 34%, transparent) 24%,
    color-mix(in srgb, var(--ca-accent) 88%, #ffffff) 50%,
    color-mix(in srgb, var(--ca-accent) 34%, transparent) 76%,
    transparent 100%
  );
  background-size: 220% 100%;
  transition: opacity var(--ca-t-smooth) var(--ca-ease);
}`
    : '';

  const workingRailRule = useTopRail
    ? `[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc > .ui-ccc__body::after,
[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc > .ui-ccc__body::after {
  opacity: 1;
  animation: ca-work-rail calc(3.4s * var(--ca-motion)) ease-in-out infinite;
}`
    : '';

  const stateRules =
    options.stateEffects === false
      ? `/* Five-state micro-interactions disabled by user setting */`
      : `/* STATE 1 — IDLE: serene resting rim on the unified card (.ui-ccc__body) */
[data-kettu-region='composer']:not(:focus-within):not(:has([data-kettu-slot='composer-send'][data-stop])):not(:has([data-kettu-slot='composer-send'][aria-busy='true'])) .ui-ccc > .ui-ccc__body {
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--ca-accent) 18%, var(--composer-border, rgb(0 0 0 / 8%))),
    0 3px 14px -5px rgb(0 0 0 / 8%);
}

/* STATE 2 — TYPING / FOCUSED: gentle 1px unified lift + soft focus halo */
[data-kettu-region='composer']:focus-within:not(:has([data-kettu-slot='composer-send'][data-stop])) .ui-ccc > .ui-ccc__body {
  transform: translateY(-1px);
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--ca-accent) 38%, transparent),
    0 0 0 4px color-mix(in srgb, var(--ca-accent) 10%, transparent),
    0 10px 26px -12px color-mix(in srgb, var(--ca-accent) 22%, rgb(0 0 0 / 12%));
}

/* STATE 3 — READY TO SEND: gentle send pulse & silky physical press */
[data-kettu-slot='composer-send'] {
  transition:
    transform calc(120ms * var(--ca-motion)) var(--ca-press),
    box-shadow calc(240ms * var(--ca-motion)) var(--ca-ease),
    background-color calc(240ms * var(--ca-motion)) var(--ca-ease);
}

[data-kettu-slot='composer-send']:hover:not(:disabled) {
  transform: translateY(-1px) scale(1.035);
}

[data-kettu-slot='composer-send']:active:not(:disabled) {
  transform: scale(0.93);
}

[data-kettu-region='composer']:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop])) [data-kettu-slot='composer-send']:not([disabled]):not([data-stop]) {
  animation: ca-ready-pulse calc(3.2s * var(--ca-motion)) var(--ca-ease) infinite;
}

/* STATE 4 — WORKING / STREAMING: serene glow + working rail/beam on unified card */
[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc > .ui-ccc__body,
[data-kettu-region='composer']:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc > .ui-ccc__body {
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--ca-accent) 36%, transparent),
    0 6px 24px -10px color-mix(in srgb, var(--ca-accent) 26%, rgb(0 0 0 / 14%));
}

${workingRailRule}

[data-kettu-slot='composer-send'][data-stop],
[data-kettu-slot='composer-send'][aria-busy='true'] {
  animation: ca-ready-pulse calc(2.6s * var(--ca-motion)) ease-out infinite;
}

/* STATE 5 — COMPOSER TRAY EXPANDED: soft accent hairline */
[data-kettu-slot='composer-tray'][data-open] {
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ca-accent) 22%, transparent);
}`;

  return `/* === Layer 0: Composer Aura Core Variables & Serene Five-State Engine === */
:root {
  --ca-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --ca-press: cubic-bezier(0.2, 0, 0, 1);
  ${motionDecl}
}

${speedSlider ? `[data-kettu-region='composer'],
.mx-tweak-stage {
  --ca-motion: calc(1 / max(var(--motion-scale, 1), 0.01));
  --ca-t-smooth: calc(360ms * min(var(--ca-motion), 1.5));
}\n` : ''}${accentBlock}

[data-kettu-region='composer'] .ui-ccc__write {
  position: relative;
  transition:
    transform var(--ca-t-smooth) var(--ca-ease),
    box-shadow var(--ca-t-smooth) var(--ca-ease),
    background-color var(--ca-t-smooth) var(--ca-ease);
}

${topRailCss}

@keyframes ca-idle-halo {
  0%, 100% {
    box-shadow:
      0 0 0 0.75px color-mix(in srgb, var(--ca-accent) 14%, var(--composer-border, rgb(0 0 0 / 7%))),
      0 2px 10px -4px rgb(0 0 0 / 7%);
  }
  50% {
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--ca-accent) 28%, var(--composer-border, rgb(0 0 0 / 7%))),
      0 4px 16px -6px color-mix(in srgb, var(--ca-accent) 16%, rgb(0 0 0 / 7%));
  }
}

@keyframes ca-work-rail {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes ca-ready-pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ca-accent) 30%, transparent); }
  72% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--ca-accent) 0%, transparent); }
  100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ca-accent) 0%, transparent); }
}

${stateRules}`;
}

export function buildPureCssEffectLayer(rawEffectKey, options = {}) {
  if (!rawEffectKey || rawEffectKey === 'off' || rawEffectKey === 'none') return '';
  const aliasMap = {
    snowfall: 'snow',
    'sakura-fall': 'pixel-sakura',
    'rain-drops': 'rain',
    'firefly-glow': 'firefly',
    'aurora-flow': 'aurora-soft',
    starlight: 'pixel-star'
  };
  const effectKey = aliasMap[rawEffectKey] || rawEffectKey;
  const prof = intensityProfile(options.intensity || 'balanced');
  const s = prof.alphaScale;
  const allowOverBg = Boolean(options.overlayOverBackdrop);
  const bgGuard = allowOverBg ? '' : ':not(:has(> .kettu-theme-bg))';
  const baseSel = `[data-kettu-region='composer']${bgGuard} .ui-ccc__write`;
  const workSel = `[data-kettu-region='composer']${bgGuard}:has([data-kettu-slot='composer-send'][data-stop]) .ui-ccc__write,
[data-kettu-region='composer']${bgGuard}:has([data-kettu-slot='composer-send'][aria-busy='true']) .ui-ccc__write`;

  const idleRuleFor = () => '';

  if (effectKey === 'weather-glass') {
    const wKey = options.liveWeather || 'cloudy';
    const wPalette = {
      clear:  { l1: [224, 162, 78], l2: [242, 186, 118], d1: [244, 196, 116], d2: [228, 152, 92] },
      cloudy: { l1: [104, 138, 174], l2: [142, 168, 192], d1: [144, 180, 216], d2: [118, 148, 182] },
      rain:   { l1: [72, 142, 186], l2: [96, 174, 188], d1: [122, 192, 232], d2: [104, 198, 206] },
      snow:   { l1: [94, 148, 202], l2: [158, 196, 232], d1: [168, 214, 246], d2: [132, 178, 224] },
      mist:   { l1: [88, 144, 142], l2: [128, 170, 166], d1: [136, 194, 192], d2: [114, 158, 166] },
      storm:  { l1: [116, 98, 182], l2: [124, 144, 214], d1: [168, 150, 238], d2: [126, 156, 226] }
    }[wKey] || { l1: [104, 138, 174], l2: [142, 168, 192], d1: [144, 180, 216], d2: [118, 148, 182] };
    const animMain = `ca-pure-glass calc(15s * var(--ca-motion)) ease-in-out infinite`;
    const makeGlass = (c1, c2, a) => `
    radial-gradient(ellipse 46% 96% at 86% 18%, ${rgba(c1[0], c1[1], c1[2], a, s)} 0%, transparent 74%),
    radial-gradient(ellipse 44% 88% at 24% 92%, ${rgba(c2[0], c2[1], c2[2], a * 0.78, s)} 0%, transparent 76%)`;
    return `/* === Layer 2: Frosted Glass Weather Color-Temp Aura (Zero Particles) === */
@keyframes ca-pure-glass {
  0%, 100% { background-position: 0% 0%, 0% 100%; }
  50% { background-position: -18px 10px, 22px -8px; }
}

${baseSel} {
  background-image: ${makeGlass(wPalette.l1, wPalette.l2, 0.22)};
  background-size: 130% 130%;
  background-repeat: no-repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeGlass(wPalette.d1, wPalette.d2, 0.28)};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-glass calc(7.2s * var(--ca-motion)) ease-in-out infinite;
}`;
  }

  if (effectKey === 'weather-eave') {
    const wKey = options.liveWeather || 'rain';
    const cL = wKey === 'clear' ? [214, 148, 66] : wKey === 'snow' ? [92, 144, 198] : wKey === 'storm' ? [116, 98, 182] : [72, 138, 182];
    const cD = wKey === 'clear' ? [242, 194, 114] : wKey === 'snow' ? [168, 214, 246] : wKey === 'storm' ? [168, 150, 238] : [126, 192, 234];
    const animMain = `ca-pure-eave calc(10s * var(--ca-motion)) ease-in-out infinite`;
    const makeEave = (rgb, a) => `
    linear-gradient(180deg, ${rgba(rgb[0], rgb[1], rgb[2], a, s)} 0%, transparent 22px),
    linear-gradient(90deg, transparent 10%, ${rgba(rgb[0], rgb[1], rgb[2], a * 1.15, s)} 50%, transparent 90%)`;
    return `/* === Layer 2: Top 22px Micro-Climate Eave Strip (100% Clean Typing Area) === */
@keyframes ca-pure-eave {
  0%, 100% { background-position: 0 0, 0% 0; }
  50% { background-position: 0 0, 100% 0; }
}

${baseSel} {
  background-image: ${makeEave(cL, 0.16)};
  background-size: 100% 24px, 220% 2px;
  background-repeat: no-repeat;
  background-position: 0 0, 0% 0;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeEave(cD, 0.22)};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-eave calc(4.8s * var(--ca-motion)) ease-in-out infinite;
}`;
  }

  if (effectKey === 'weather-ink' || effectKey === 'weather-linear') {
    const isLin = effectKey === 'weather-linear';
    const cL = isLin ? [90, 128, 162] : [70, 118, 142];
    const cD = isLin ? [148, 186, 220] : [132, 182, 204];
    const animMain = `ca-pure-minimal-weather calc(11s * var(--ca-motion)) ease-in-out infinite`;
    const makeLayer = (rgb) => `
    radial-gradient(ellipse 36% 78% at 92% 84%, ${rgba(rgb[0], rgb[1], rgb[2], 0.14, s)} 0%, transparent 72%),
    linear-gradient(106deg, transparent 58%, ${rgba(rgb[0], rgb[1], rgb[2], 0.10, s)} 76%, transparent 94%)`;
    return `/* === Layer 2: Minimalist ${isLin ? 'Linear' : 'Ink-Wash'} Weather Accent Drift === */
@keyframes ca-pure-minimal-weather {
  0%, 100% { background-position: 100% 100%, 0% 50%; }
  50% { background-position: 96% 96%, 100% 50%; }
}

${baseSel} {
  background-image: ${makeLayer(cL)};
  background-size: 100% 100%, 220% 100%;
  background-repeat: no-repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeLayer(cD)};
}
${idleRuleFor(animMain)}`;
  }

  if (effectKey === 'aurora-soft') {
    const animMain = `ca-pure-aurora calc(14s * var(--ca-motion)) ease-in-out infinite`;
    const makeMesh = (a) => `
    radial-gradient(ellipse 56% 88% at 18% 15%, ${rgba(108, 166, 242, a, s)} 0%, transparent 72%),
    radial-gradient(ellipse 52% 84% at 86% 18%, ${rgba(232, 146, 178, a * 0.85, s)} 0%, transparent 72%),
    radial-gradient(ellipse 54% 80% at 72% 92%, ${rgba(238, 188, 104, a * 0.82, s)} 0%, transparent 74%),
    radial-gradient(ellipse 48% 82% at 28% 88%, ${rgba(104, 194, 162, a * 0.80, s)} 0%, transparent 74%)`;

    return `/* === Layer 2: Pure-CSS Antigravity Soft Aurora Mesh === */
@keyframes ca-pure-aurora {
  0%, 100% { background-position: 0% 0%, 100% 0%, 80% 100%, 20% 100%; }
  50% { background-position: 35% 15%, 65% 25%, 45% 85%, 55% 75%; }
}

${baseSel} {
  background-image: ${makeMesh(0.14)};
  background-size: 160% 160%;
  background-repeat: no-repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeMesh(0.18)};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-aurora calc(6.5s * var(--ca-motion)) ease-in-out infinite;
}`;
  }

  if (effectKey === 'rain' || effectKey === 'storm' || effectKey === 'pixel-rain') {
    const isStorm = effectKey === 'storm';
    const cL = isStorm ? [104, 88, 168] : [64, 134, 176];
    const cD = isStorm ? [166, 148, 236] : [124, 192, 234];
    const dur = isStorm ? '4.8s' : '6.4s';
    const fast = isStorm ? '2.6s' : '3.4s';
    const animMain = `ca-pure-rain calc(${dur} * var(--ca-motion)) linear infinite`;

    const makeDrops = (rgb) => `
    radial-gradient(1px 12px at 22px 24px, ${rgba(rgb[0], rgb[1], rgb[2], 0.24, s)} 0%, transparent 100%),
    radial-gradient(1px 10px at 74px 62px, ${rgba(rgb[0], rgb[1], rgb[2], 0.19, s)} 0%, transparent 100%),
    radial-gradient(1.1px 13px at 128px 30px, ${rgba(rgb[0], rgb[1], rgb[2], 0.22, s)} 0%, transparent 100%),
    radial-gradient(1px 11px at 166px 82px, ${rgba(rgb[0], rgb[1], rgb[2], 0.18, s)} 0%, transparent 100%),
    radial-gradient(ellipse 46% 32% at 90% 94%, ${rgba(rgb[0], rgb[1], rgb[2], 0.10, s)} 0%, transparent 74%)`;

    return `/* === Layer 2: Pure-CSS Slow Silk Rain === */
@keyframes ca-pure-rain {
  0% { background-position: 0px 0px, 0px 0px, 0px 0px, 0px 0px, 100% 100%; }
  100% { background-position: -24px 120px, -20px 120px, -26px 120px, -22px 120px, 100% 100%; }
}

${baseSel} {
  background-image: ${makeDrops(cL)};
  background-size: 190px 120px, 170px 120px, 200px 120px, 180px 120px, 100% 100%;
  background-repeat: repeat, repeat, repeat, repeat, no-repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeDrops(cD)};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-rain calc(${fast} * var(--ca-motion)) linear infinite;
}`;
  }

  if (effectKey === 'snow' || effectKey === 'pixel-sakura') {
    const isSakura = effectKey === 'pixel-sakura';
    const cL = isSakura ? [214, 134, 158] : [78, 134, 184];
    const cD = isSakura ? [238, 166, 190] : [176, 218, 248];
    const animMain = `ca-pure-snow calc(13s * var(--ca-motion)) ease-in-out infinite`;
    const makeFlakes = (rgb) => `
    radial-gradient(circle at 30px 26px, ${rgba(rgb[0], rgb[1], rgb[2], 0.30, s)} 0 2.4px, transparent 6px),
    radial-gradient(circle at 104px 58px, ${rgba(rgb[0], rgb[1], rgb[2], 0.24, s)} 0 1.8px, transparent 5px),
    radial-gradient(circle at 172px 32px, ${rgba(rgb[0], rgb[1], rgb[2], 0.26, s)} 0 2.6px, transparent 6.5px),
    radial-gradient(circle at 64px 100px, ${rgba(rgb[0], rgb[1], rgb[2], 0.22, s)} 0 1.8px, transparent 5px),
    radial-gradient(ellipse 64% 60% at 88% 12%, ${rgba(rgb[0], rgb[1], rgb[2], 0.09, s)} 0%, transparent 74%)`;

    return `/* === Layer 2: Pure-CSS Slow Dreamy Drift === */
@keyframes ca-pure-snow {
  0% { background-position: 0px 0px, 28px 10px, 0px 0px, 16px 20px, 100% 0%; }
  50% { background-position: 16px 65px, 14px 75px, -12px 65px, 24px 85px, 100% 0%; }
  100% { background-position: 0px 130px, 28px 140px, 0px 130px, 16px 150px, 100% 0%; }
}

${baseSel} {
  background-image: ${makeFlakes(cL)};
  background-size: 210px 130px, 180px 130px, 220px 130px, 170px 130px, 100% 100%;
  background-repeat: repeat, repeat, repeat, repeat, no-repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeFlakes(cD)};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-snow calc(6.5s * var(--ca-motion)) ease-in-out infinite;
}`;
  }

  if (effectKey === 'clear') {
    const animMain = `ca-pure-sun calc(14s * var(--ca-motion)) ease-in-out infinite`;
    const makeSun = (rgb) => `
    radial-gradient(circle at 48px 38px, ${rgba(rgb[0], rgb[1], rgb[2], 0.30, s)} 0 2px, transparent 11px),
    radial-gradient(circle at 146px 64px, ${rgba(rgb[0], rgb[1], rgb[2], 0.24, s)} 0 2.4px, transparent 13px),
    radial-gradient(ellipse 62% 96% at 92% 4%, ${rgba(rgb[0], rgb[1], rgb[2], 0.16, s)} 0%, transparent 74%),
    linear-gradient(125deg, transparent 36%, ${rgba(rgb[0], rgb[1], rgb[2], 0.08, s)} 54%, transparent 72%)`;

    return `/* === Layer 2: Pure-CSS Slow Sunrise Breath === */
@keyframes ca-pure-sun {
  0%, 100% { background-position: 0px 0px, 0px 0px, 100% 0%, 0% 50%; }
  50% { background-position: 18px -12px, -14px -10px, 90% 10%, 100% 50%; }
}

${baseSel} {
  background-image: ${makeSun([212, 146, 62])};
  background-size: 240px 130px, 240px 130px, 100% 100%, 220% 100%;
  background-repeat: repeat, repeat, no-repeat, no-repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeSun([242, 194, 112])};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-sun calc(7s * var(--ca-motion)) ease-in-out infinite;
}`;
  }

  if (effectKey === 'firefly' || effectKey === 'pixel-star') {
    const animMain = `ca-pure-firefly calc(14s * var(--ca-motion)) ease-in-out infinite`;
    const makeOrbs = (gold, teal) => `
    radial-gradient(circle at 44px 36px, ${rgba(gold[0], gold[1], gold[2], 0.52, s)} 0 2px, ${rgba(gold[0], gold[1], gold[2], 0.16, s)} 6px, transparent 14px),
    radial-gradient(circle at 138px 30px, ${rgba(teal[0], teal[1], teal[2], 0.42, s)} 0 1.6px, ${rgba(teal[0], teal[1], teal[2], 0.12, s)} 5px, transparent 12px),
    radial-gradient(circle at 198px 88px, ${rgba(gold[0], gold[1], gold[2], 0.48, s)} 0 2.2px, ${rgba(gold[0], gold[1], gold[2], 0.14, s)} 6px, transparent 14px)`;

    return `/* === Layer 2: Pure-CSS Tranquil Fireflies / Starlight === */
@keyframes ca-pure-firefly {
  0%, 100% { background-position: 0px 0px, 0px 0px, 0px 0px; }
  35% { background-position: 20px -14px, -16px 10px, -18px -12px; }
  70% { background-position: -12px -20px, 18px -8px, 14px 10px; }
}

${baseSel} {
  background-image: ${makeOrbs([212, 158, 52], [58, 156, 152])};
  background-size: 240px 130px;
  background-repeat: repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeOrbs([246, 210, 112], [118, 216, 212])};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-firefly calc(7s * var(--ca-motion)) ease-in-out infinite;
}`;
  }

  if (effectKey === 'minimal') {
    const animMain = `ca-pure-minimal calc(12s * var(--ca-motion)) ease-in-out infinite`;
    const makeGrid = (rgb) => `
    linear-gradient(to right, ${rgba(rgb[0], rgb[1], rgb[2], 0.10, s)} 1px, transparent 1px),
    linear-gradient(to bottom, ${rgba(rgb[0], rgb[1], rgb[2], 0.10, s)} 1px, transparent 1px),
    linear-gradient(115deg, transparent 34%, ${rgba(rgb[0], rgb[1], rgb[2], 0.12, s)} 50%, transparent 66%)`;

    return `/* === Layer 2: Pure-CSS Quiet Hairline Grid & Slow Sheen === */
@keyframes ca-pure-minimal {
  0%, 100% { background-position: 0px 0px, 0px 0px, 0% 50%; }
  50% { background-position: 0px 0px, 0px 0px, 100% 50%; }
}

${baseSel} {
  background-image: ${makeGrid([88, 126, 150])};
  background-size: 36px 36px, 36px 36px, 240% 100%;
  background-repeat: repeat, repeat, no-repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeGrid([142, 182, 206])};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-minimal calc(5.8s * var(--ca-motion)) ease-in-out infinite;
}`;
  }

  // cloudy / mist default
  const isMist = effectKey === 'mist';
  const cL = isMist ? [84, 134, 132] : [96, 130, 162];
  const cD = isMist ? [132, 184, 180] : [138, 172, 204];
  const animMain = `ca-pure-cloud calc(16s * var(--ca-motion)) linear infinite`;
  const makeClouds = (rgb) => `
    radial-gradient(ellipse 116px 32px at 90px 38px, ${rgba(rgb[0], rgb[1], rgb[2], 0.14, s)} 0%, transparent 74%),
    radial-gradient(ellipse 134px 36px at 240px 88px, ${rgba(rgb[0], rgb[1], rgb[2], 0.12, s)} 0%, transparent 76%),
    linear-gradient(108deg, transparent 24%, ${rgba(rgb[0], rgb[1], rgb[2], 0.08, s)} 50%, transparent 76%)`;

  return `/* === Layer 2: Pure-CSS Slow Cloud Wash === */
@keyframes ca-pure-cloud {
  0% { background-position: 0px 0px, 0px 0px, 0% 50%; }
  100% { background-position: 320px 0px, -320px 0px, 200% 50%; }
}

${baseSel} {
  background-image: ${makeClouds(cL)};
  background-size: 320px 130px, 320px 130px, 220% 100%;
  background-repeat: repeat, repeat, no-repeat;
  animation: ${animMain};
}

html[data-theme='dark'] ${baseSel} {
  background-image: ${makeClouds(cD)};
}
${idleRuleFor(animMain)}

${workSel} {
  animation: ca-pure-cloud calc(7.5s * var(--ca-motion)) linear infinite;
}`;
}

/**
 * Layer 5 Pure-CSS Zero-Asset Outer Perimeter Particles & Top Cap Fallback
 * (Used for Third-Party Theme Custom CSS export — 100% QuickJS-safe, zero external SVG URLs!)
 */
export function buildPureCssPerimeterLayer(perimeterStyle) {
  if (!perimeterStyle || perimeterStyle === 'none' || perimeterStyle === 'off') return '';

  const palettes = {
    'snow-crown': { l: '112 166 226', d: '198 228 255', cap: true, surround: false, sec: 7.8 },
    'sakura-eave': { l: '226 136 168', d: '248 176 204', cap: true, surround: false, sec: 8.6 },
    'firefly-surround': { l: '226 172 48', d: '250 218 106', cap: false, surround: true, sec: 9.2 },
    'rain-eave': { l: '86 150 204', d: '144 202 246', cap: true, surround: false, sec: 4.8 },
    'stardust-orbit': { l: '118 128 212', d: '186 196 255', cap: false, surround: true, sec: 10.2 }
  };
  const p = palettes[perimeterStyle];
  if (!p) return '';

  const capRule = p.cap
    ? `[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before {
  content: '';
  position: absolute;
  left: 6px;
  right: 6px;
  top: -8px;
  height: 12px;
  border-radius: 999px 999px 6px 6px;
  pointer-events: none;
  z-index: 7;
  background: linear-gradient(180deg, #ffffff 0%, rgb(${p.l} / 42%) 100%);
  box-shadow: 0 -1px 0 rgb(${p.l} / 45%), 0 2px 6px rgb(${p.l} / 20%);
}
html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::before {
  background: linear-gradient(180deg, rgb(244 250 255 / 92%) 0%, rgb(${p.d} / 45%) 100%);
  box-shadow: 0 -1px 0 rgb(${p.d} / 55%), 0 2px 8px rgb(${p.d} / 24%);
}`
    : '';

  return `/* === Layer 5: Pure-CSS Outer Perimeter Coverage & Multi-Side Particles (${perimeterStyle}) === */
@keyframes ca-pure-perim-drift {
  0% { background-position: 0px -20px, 40px -10px; }
  50% { background-position: 8px 10px, 32px 20px; }
  100% { background-position: 0px 40px, 40px 50px; }
}

[data-kettu-region='composer'],
[data-kettu-region='composer'] .ui-ccc,
[data-kettu-region='composer'] .ui-ccc > .ui-ccc__body {
  position: relative;
  overflow: visible;
}

${capRule}

[data-kettu-region='composer'] .ui-ccc::before {
  content: '';
  position: absolute;
  bottom: calc(100% + 2px);
  left: -12px;
  right: -12px;
  height: 34px;
  pointer-events: none;
  z-index: 4;
  background-image:
    radial-gradient(circle 2.4px at 10% 30%, rgb(${p.l} / 78%) 0%, transparent 100%),
    radial-gradient(circle 1.8px at 28% 66%, rgb(${p.l} / 64%) 0%, transparent 100%),
    radial-gradient(circle 2.6px at 46% 24%, rgb(${p.l} / 82%) 0%, transparent 100%),
    radial-gradient(circle 1.9px at 66% 58%, rgb(${p.l} / 68%) 0%, transparent 100%),
    radial-gradient(circle 2.4px at 86% 36%, rgb(${p.l} / 76%) 0%, transparent 100%);
  background-size: 220px 60px;
  background-repeat: repeat;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #ffffff 30%, #ffffff 88%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, #ffffff 30%, #ffffff 88%, transparent 100%);
  animation: ca-pure-perim-drift calc(${p.sec}s * var(--ca-motion)) linear infinite;
}

html[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc::before {
  background-image:
    radial-gradient(circle 2.4px at 10% 30%, rgb(${p.d} / 84%) 0%, transparent 100%),
    radial-gradient(circle 1.8px at 28% 66%, rgb(${p.d} / 70%) 0%, transparent 100%),
    radial-gradient(circle 2.6px at 46% 24%, rgb(${p.d} / 88%) 0%, transparent 100%),
    radial-gradient(circle 1.9px at 66% 58%, rgb(${p.d} / 72%) 0%, transparent 100%),
    radial-gradient(circle 2.4px at 86% 36%, rgb(${p.d} / 82%) 0%, transparent 100%);
}

[data-kettu-region='composer'] .ui-ccc::after {
  content: '';
  position: absolute;
  top: -12px;
  bottom: -12px;
  left: -26px;
  right: -26px;
  padding: 26px;
  pointer-events: none;
  z-index: 3;
  background-image:
    radial-gradient(circle 2.2px at 14px 28%, rgb(${p.l} / 74%) 0%, transparent 100%),
    radial-gradient(circle 1.8px at calc(100% - 14px) 44%, rgb(${p.l} / 70%) 0%, transparent 100%),
    radial-gradient(circle 2.4px at 10px 76%, rgb(${p.l} / 68%) 0%, transparent 100%),
    radial-gradient(circle 2.0px at calc(100% - 10px) 82%, rgb(${p.l} / 74%) 0%, transparent 100%);
  background-size: 100% 72px;
  background-repeat: repeat-y;
  -webkit-mask:
    linear-gradient(#ffffff 0 0) content-box,
    linear-gradient(#ffffff 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#ffffff 0 0) content-box,
    linear-gradient(#ffffff 0 0);
  mask-composite: exclude;
  animation: ca-pure-perim-drift calc(${(p.sec * 1.15).toFixed(1)}s * var(--ca-motion)) linear infinite;
}`;
}

export function buildA11yGuardCss() {
  return `/* === Layer 6: Accessibility, Reduced-Motion & 0x Pause Guardrails === */
@container style(--motion-scale: 0) {
  [data-kettu-region='composer']::before,
  [data-kettu-region='composer'] .ui-ccc::before,
  [data-kettu-region='composer'] .ui-ccc::after,
  [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body,
  [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after,
  [data-kettu-region='composer'] .ui-ccc__write,
  [data-kettu-region='composer'] .ui-ccc__write::after,
  .mx-tweak-stage .mx-tweak-mock__composer,
  .mx-tweak-stage .mx-tweak-mock__composer::after,
  [data-kettu-slot='composer-send'] {
    animation: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-kettu-region='composer']::before,
  [data-kettu-region='composer'] .ui-ccc::before,
  [data-kettu-region='composer'] .ui-ccc::after,
  [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body,
  [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after,
  [data-kettu-region='composer'] .ui-ccc__write,
  [data-kettu-region='composer'] .ui-ccc__write::before,
  [data-kettu-region='composer'] .ui-ccc__write::after,
  .mx-tweak-stage .mx-tweak-mock__composer,
  .mx-tweak-stage .mx-tweak-mock__composer::before,
  .mx-tweak-stage .mx-tweak-mock__composer::after,
  [data-kettu-slot='composer-send'] {
    animation: none;
    transition: none;
    transform: none;
  }
}

:root[data-reduce-motion='always'] [data-kettu-region='composer']::before,
:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc::before,
:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc::after,
:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body,
:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after,
:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc__write,
:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc__write::before,
:root[data-reduce-motion='always'] [data-kettu-region='composer'] .ui-ccc__write::after,
:root[data-reduce-motion='always'] [data-kettu-slot='composer-send'],
:root[data-motion-none] [data-kettu-region='composer']::before,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc::before,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc::after,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc > .ui-ccc__body::after,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc__write,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc__write::before,
:root[data-motion-none] [data-kettu-region='composer'] .ui-ccc__write::after,
:root[data-motion-none] [data-kettu-slot='composer-send'] {
  animation: none;
  transition: none;
  transform: none;
}`;
}

export function generateAdditiveComposerCss(config = {}) {
  const mode = config.mode || 'mix-combo';
  const effect = config.effect || 'none';
  const intensity = config.intensity || 'balanced';
  const stateEffects = config.stateEffects !== false;
  const accentSource = config.accentSource || 'theme';
  const motionTempo = config.motionTempo || 'serene';
  const beamStyle = config.beamStyle || config.borderStyle || 'rail';
  const borderSpec = config.borderSpec || null;
  const pixelCompanion = config.pixelCompanion || null;
  const companionSpec = config.companionSpec || null;
  const customCompanionCss = config.customCompanionCss || '';
  const backdropCss = config.backdropCss || '';
  const customAmbientCss = config.customAmbientCss || '';
  const perimeterCss = config.perimeterCss || '';
  const perimeterStyle = config.perimeterStyle || 'none';
  const hybridBackdropOverlay = Boolean(config.hybridBackdropOverlay);
  const solarTerm = config.solarTerm || { zh: '冬至', colorName: '绛青', light: '#325d73', dark: '#7db8d1' };

  const meta = EFFECT_PRESET_META[effect] || { zh: effect, en: effect };
  const header = [
    `/* ==========================================================================`,
    `   灵框 · 输入框动态微境 (Composer Aura v0.1.4 — 5-Layer Orthogonal Composer Engine)`,
    `   模式: ${mode} | 动态: ${meta.zh} | 边框: ${beamStyle} | 精灵: ${pixelCompanion || '可热切'} | 外围: ${perimeterStyle}`,
    `   100% 保留 Kettu 其余界面原貌，仅柔和美化底部输入框！`,
    `   ========================================================================== */`
  ].join('\n');

  const blocks = [
    header,
    buildFiveStateCss({ accentSource, solarTerm, stateEffects, motionTempo, beamStyle }),
    buildMixPassthroughCss({ intensity })
  ];

  if (backdropCss) {
    blocks.push(`/* === Layer 1: Static Backdrop Pattern === */\n${backdropCss.trim()}`);
  }

  if (customAmbientCss) {
    blocks.push(`/* === Layer 2: Inner Animated Background Effect === */\n${customAmbientCss.trim()}`);
  } else if (effect && effect !== 'none' && effect !== 'off' && (mode === 'pure-css' || mode === 'standalone' || hybridBackdropOverlay)) {
    const pureLayer = buildPureCssEffectLayer(effect, {
      intensity,
      stateEffects,
      motionTempo,
      liveWeather: config.liveWeather || 'cloudy',
      overlayOverBackdrop: true
    });
    if (pureLayer) blocks.push(pureLayer);
  }

  const suppressStaticBloom = Boolean(customCompanionCss || (pixelCompanion && pixelCompanion !== 'none'));
  if (beamStyle && beamStyle !== 'rail' && beamStyle !== 'none' && beamStyle !== 'hairline') {
    blocks.push(buildBorderBeamCss(beamStyle, suppressStaticBloom, borderSpec));
  }

  if (customCompanionCss) {
    blocks.push(customCompanionCss.trim());
  } else if (pixelCompanion && pixelCompanion !== 'none') {
    blocks.push(buildPixelCompanionCss(pixelCompanion, companionSpec));
  }

  if (perimeterCss) {
    blocks.push(`/* === Layer 5: Outer Coverage & Multi-Directional Perimeter Particles === */\n${perimeterCss.trim()}`);
  } else if (perimeterStyle && perimeterStyle !== 'none' && perimeterStyle !== 'off') {
    const purePerim = buildPureCssPerimeterLayer(perimeterStyle);
    if (purePerim) blocks.push(purePerim);
  }

  blocks.push(buildA11yGuardCss());
  return blocks.join('\n\n') + '\n';
}
