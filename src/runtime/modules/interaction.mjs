/**
 * Composer Aura Offline Overlay Toolkit Module (v0.1.0)
 *
 * Strictly zero-permission, zero-network, zero-telemetry:
 *  - Generates ready-to-paste Pure CSS overlays for 3rd-party global themes (Layers ② ③ ⑤ + 4-state engine).
 *  - Intentionally omits Layer 4 (pixel sprites) from the pure-CSS form so users never select
 *    a sprite expecting it to appear in pasted Custom CSS; points full 5-layer bundling to the
 *    unified `apply-overlay.mjs` CLI instead.
 */
import { generateAdditiveComposerCss } from '../../theme/overlay/additive-css.mjs';

export const AURA_EXPORT_AMBIENT_OPTIONS = [
  { value: 'snowfall', zh: '漫天飘雪 · 框内落雪', en: 'Snowfall · Inner Flakes' },
  { value: 'sakura-fall', zh: '落樱微风 · 框内花瓣', en: 'Sakura · Drifting Petals' },
  { value: 'rain-drops', zh: '细雨微澜 · 框内斜雨', en: 'Rain · Soft Streaks' },
  { value: 'firefly-glow', zh: '夏夜流萤 · 框内浮光', en: 'Firefly · Warm Glow' },
  { value: 'aurora-flow', zh: '极光流雾 · 框内柔彩', en: 'Aurora · Soft Mist' },
  { value: 'starlight', zh: '星夜微闪 · 框内星芒', en: 'Starlight · Subtle Sparkle' },
  { value: 'pixel-rain', zh: '像素细雨 · 复古雨点', en: 'Pixel Rain · Lo-Fi Drops' },
  { value: 'none', zh: '关闭框内动效', en: 'Off' }
];

export const AURA_EXPORT_BORDER_OPTIONS = [
  { value: 'ice-crystal', zh: '冰晶极光 · 四态变速', en: 'Ice Crystal Beam' },
  { value: 'comet-dual', zh: '双彗星弧 · 克制留白', en: 'Dual Comet Arcs' },
  { value: 'antigravity', zh: 'Antigravity · 四色流光', en: 'Antigravity 4-Color' },
  { value: 'silk', zh: '莫兰迪丝带 · 柔彩环绕', en: 'Morandi Pastel Silk' },
  { value: 'firefly-amber', zh: '琥珀流萤 · 暖金呼吸', en: 'Firefly Amber Beam' },
  { value: 'rail', zh: '顶缘极光 · 工作态细轨', en: 'Top Working Rail' },
  { value: 'none', zh: '关闭边框流光', en: 'Off' }
];

export const AURA_EXPORT_PERIMETER_OPTIONS = [
  { value: 'snow-crown', zh: '冬日覆雪 · 顶雪与落雪', en: 'Snow Crown & Snowfall' },
  { value: 'sakura-eave', zh: '春樱覆檐 · 积瓣与飘樱', en: 'Sakura Eave & Petals' },
  { value: 'firefly-surround', zh: '四周流萤 · 360° 萤火', en: '360° Firefly Surround' },
  { value: 'rain-eave', zh: '雨夜檐露 · 凝珠与细雨', en: 'Rain Eave & Droplets' },
  { value: 'stardust-orbit', zh: '星尘环绕 · 360° 微芒', en: '360° Stardust Orbit' },
  { value: 'none', zh: '关闭框外装饰（仅框内）', en: 'Off (Inner Only)' }
];

export const AURA_EXPORT_ACCENT_OPTIONS = [
  { value: 'theme', zh: '跟随当前主主题（推荐）', en: 'Inherit Active Theme (Rec.)', light: '#325d73', dark: '#7db8d1' },
  { value: 'ice-blue', zh: '初霜冰蓝 · 清透雪境', en: 'Frost Ice Blue', light: '#2b6cb0', dark: '#8ec6fc' },
  { value: 'sakura-mauve', zh: '春樱藕荷 · 柔粉花影', en: 'Sakura Mauve', light: '#8f4a6b', dark: '#f2a8c2' },
  { value: 'rain-teal', zh: '听雨天青 · 静谧窗景', en: 'Rainy Teal', light: '#2d6278', dark: '#7ec4e2' },
  { value: 'firefly-amber', zh: '流萤琥珀 · 暖金夏夜', en: 'Firefly Amber', light: '#8a5a10', dark: '#f0c458' },
  { value: 'aurora-indigo', zh: '极光星紫 · 现代流彩', en: 'Aurora Indigo', light: '#4b55b8', dark: '#a4b2ff' }
];

export const AURA_EXPORT_TEMPO_OPTIONS = [
  { value: 'serene', zh: '柔缓冥想（推荐）', en: 'Serene Slow (Rec.)' },
  { value: 'calm', zh: '舒缓自然', en: 'Calm Fluid' },
  { value: 'lively', zh: '灵动轻快', en: 'Lively Crisp' },
  { value: 'still', zh: '静谧无动画', en: 'Still (No Motion)' }
];

export const AURA_EXPORT_INTENSITY_OPTIONS = [
  { value: 'subtle', zh: '轻雅淡韵（最克制）', en: 'Subtle' },
  { value: 'balanced', zh: '均衡清晰（推荐）', en: 'Balanced (Rec.)' },
  { value: 'vivid', zh: '清晰灵动（更明显）', en: 'Vivid' }
];

export const AURA_EXPORT_DEFAULTS = {
  innerAmbient: 'snowfall',
  borderStyle: 'ice-crystal',
  perimeterStyle: 'snow-crown',
  accentSource: 'theme',
  motionTempo: 'serene',
  intensity: 'balanced'
};

export function findExportOptionMeta(catalog, value) {
  return catalog.find((item) => item.value === value) || catalog[0];
}

export function normalizeExportChoice(catalog, candidate, fallback) {
  if (typeof candidate === 'string' && catalog.some((item) => item.value === candidate)) {
    return candidate;
  }
  return fallback;
}

export async function readExportPreferences(host) {
  const stored = (await host.call('storage.get', 'aura.exportPrefs')) || {};
  return {
    innerAmbient: normalizeExportChoice(AURA_EXPORT_AMBIENT_OPTIONS, stored.innerAmbient, AURA_EXPORT_DEFAULTS.innerAmbient),
    borderStyle: normalizeExportChoice(AURA_EXPORT_BORDER_OPTIONS, stored.borderStyle, AURA_EXPORT_DEFAULTS.borderStyle),
    perimeterStyle: normalizeExportChoice(AURA_EXPORT_PERIMETER_OPTIONS, stored.perimeterStyle, AURA_EXPORT_DEFAULTS.perimeterStyle),
    accentSource: normalizeExportChoice(AURA_EXPORT_ACCENT_OPTIONS, stored.accentSource, AURA_EXPORT_DEFAULTS.accentSource),
    motionTempo: normalizeExportChoice(AURA_EXPORT_TEMPO_OPTIONS, stored.motionTempo, AURA_EXPORT_DEFAULTS.motionTempo),
    intensity: normalizeExportChoice(AURA_EXPORT_INTENSITY_OPTIONS, stored.intensity, AURA_EXPORT_DEFAULTS.intensity)
  };
}

function inferBackdropSlotForExport(prefs) {
  if (prefs.innerAmbient === 'snowfall' || prefs.perimeterStyle === 'snow-crown') return 'snowfield-frost';
  if (prefs.innerAmbient === 'sakura-fall' || prefs.perimeterStyle === 'sakura-eave') return 'sakura-mist';
  if (prefs.innerAmbient === 'rain-drops' || prefs.innerAmbient === 'pixel-rain' || prefs.perimeterStyle === 'rain-eave') {
    return 'rainy-window';
  }
  if (prefs.innerAmbient === 'firefly-glow' || prefs.perimeterStyle === 'firefly-surround') return 'firefly-meadow';
  if (prefs.innerAmbient === 'aurora-flow' || prefs.innerAmbient === 'starlight' || prefs.perimeterStyle === 'stardust-orbit') {
    return 'aurora-frost-glass';
  }
  return 'none';
}

export function buildOverlayCliCommand(prefs) {
  const backdropSlot = inferBackdropSlotForExport(prefs);
  const ambientSlot = prefs.innerAmbient || 'none';
  const borderSlot = prefs.borderStyle || 'none';
  const perimeterSlot = prefs.perimeterStyle || 'none';
  const tempo = prefs.motionTempo || 'serene';
  return (
    `node src/overlay/apply-overlay.mjs --theme="/path/to/your-theme" ` +
    `--backdrop=${backdropSlot} --ambient=${ambientSlot} --border=${borderSlot} ` +
    `--companion=fox --perimeter=${perimeterSlot} --tempo=${tempo}`
  );
}

export function buildExportedOverlayCss(prefs) {
  const accentMeta = findExportOptionMeta(AURA_EXPORT_ACCENT_OPTIONS, prefs.accentSource);
  const useCustomAccent = prefs.accentSource && prefs.accentSource !== 'theme';

  const css = generateAdditiveComposerCss({
    mode: 'pure-css',
    effect: prefs.innerAmbient,
    beamStyle: prefs.borderStyle,
    perimeterStyle: prefs.perimeterStyle,
    intensity: prefs.intensity,
    stateEffects: true,
    accentSource: useCustomAccent ? 'solar' : 'theme',
    solarTerm: {
      zh: accentMeta.zh,
      colorName: accentMeta.value,
      light: accentMeta.light,
      dark: accentMeta.dark
    },
    motionTempo: prefs.motionTempo
  });

  return {
    css,
    accentMeta,
    overlayCliCmd: buildOverlayCliCommand(prefs)
  };
}
