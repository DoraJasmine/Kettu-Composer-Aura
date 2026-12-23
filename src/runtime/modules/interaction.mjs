/**
 * Composer Aura Offline Overlay Toolkit Module (v0.1.2)
 *
 * Strictly zero-permission, zero-network, zero-telemetry:
 *  - Generates ready-to-paste Pure CSS overlays for 3rd-party global themes (Layers ② ③ ⑤ + 4-state engine).
 *  - Intentionally omits Layer 4 (pixel sprites) from the pure-CSS recipe so users never select
 *    a sprite expecting it to appear in pasted Custom CSS; points full 5-layer bundling to the
 *    unified `apply-overlay.mjs` CLI instead.
 *  - Exposes 5 one-click Scene Presets (mirroring the built-in themes) + 6 tunable layers that the
 *    side-panel views render as a strictly acyclic Home → Layers → Pick hierarchy.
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
  accentSource: 'ice-blue',
  motionTempo: 'serene',
  intensity: 'balanced',
  previewTheme: 'dark',
  previewState: 'idle'
};

/**
 * One-click Scene Presets — the pure-CSS counterpart of the built-in preset themes.
 * Applying a scene only rewrites the 4 visual dimensions (② ③ ⑤ + accent) and keeps the
 * user's personal Motion Tempo / Intensity / preview canvas untouched.
 */
export const AURA_SCENE_PRESETS = [
  {
    id: 'winter',
    emoji: '❄️',
    zh: '初雪',
    en: 'Snow',
    titleZh: '初雪覆霜',
    titleEn: 'First Snow',
    themeZh: '灵框 · 初雪覆霜',
    descZh: '框内细雪 + 冰晶流光 + 框顶积雪',
    descEn: 'Inner snowfall + ice beam + snow crown',
    recipe: { innerAmbient: 'snowfall', borderStyle: 'ice-crystal', perimeterStyle: 'snow-crown', accentSource: 'ice-blue' }
  },
  {
    id: 'sakura',
    emoji: '🌸',
    zh: '春樱',
    en: 'Sakura',
    titleZh: '春樱微风',
    titleEn: 'Sakura Breeze',
    themeZh: '灵框 · 春樱云宝',
    descZh: '飘落樱瓣 + 莫兰迪丝带 + 檐上积瓣',
    descEn: 'Drifting petals + pastel silk + petal eave',
    recipe: { innerAmbient: 'sakura-fall', borderStyle: 'silk', perimeterStyle: 'sakura-eave', accentSource: 'sakura-mauve' }
  },
  {
    id: 'rain',
    emoji: '🌧️',
    zh: '雨夜',
    en: 'Rain',
    titleZh: '雨夜檐露',
    titleEn: 'Rainy Night',
    themeZh: '灵框 · 雨夜像素狐',
    descZh: '像素细雨 + 双彗星弧 + 檐露滴落',
    descEn: 'Pixel rain + dual comets + eave droplets',
    recipe: { innerAmbient: 'pixel-rain', borderStyle: 'comet-dual', perimeterStyle: 'rain-eave', accentSource: 'rain-teal' }
  },
  {
    id: 'firefly',
    emoji: '✨',
    zh: '夏萤',
    en: 'Firefly',
    titleZh: '夏夜流萤',
    titleEn: 'Summer Fireflies',
    themeZh: '灵框 · 夏夜三花猫',
    descZh: '框内浮光 + 琥珀呼吸 + 360° 萤火',
    descEn: 'Warm glow + amber beam + 360° fireflies',
    recipe: { innerAmbient: 'firefly-glow', borderStyle: 'firefly-amber', perimeterStyle: 'firefly-surround', accentSource: 'firefly-amber' }
  },
  {
    id: 'aurora',
    emoji: '🌌',
    zh: '极光',
    en: 'Aurora',
    titleZh: '极光流光',
    titleEn: 'Aurora Flow',
    themeZh: '灵框 · 极光流光',
    descZh: '柔彩流雾 + 四色流光 + 星尘环绕',
    descEn: 'Soft mist + 4-color beam + stardust orbit',
    recipe: { innerAmbient: 'aurora-flow', borderStyle: 'antigravity', perimeterStyle: 'stardust-orbit', accentSource: 'aurora-indigo' }
  }
];

/** The 6 fine-tunable dimensions, in the order the Layers list shows them. */
export const AURA_TUNE_LAYERS = [
  {
    key: 'ambient',
    pref: 'innerAmbient',
    options: AURA_EXPORT_AMBIENT_OPTIONS,
    icon: 'sparkles',
    zh: '② 框内动效',
    en: '② Inner Ambient',
    hintZh: '输入框内部缓缓飘落的粒子或柔光',
    hintEn: 'Particles or soft light drifting inside the composer'
  },
  {
    key: 'border',
    pref: 'borderStyle',
    options: AURA_EXPORT_BORDER_OPTIONS,
    icon: 'star',
    zh: '③ 边框流光',
    en: '③ Border Beam',
    hintZh: '沿边框流动，AI 生成回复时自动加速',
    hintEn: 'Flows along the border and speeds up while the agent replies'
  },
  {
    key: 'perimeter',
    pref: 'perimeterStyle',
    options: AURA_EXPORT_PERIMETER_OPTIONS,
    icon: 'globe',
    zh: '⑤ 框外点缀',
    en: '⑤ Outer Perimeter',
    hintZh: '框顶积雪 / 积瓣与框外环绕粒子',
    hintEn: 'Snow or petal cap on top plus particles around the frame'
  },
  {
    key: 'accent',
    pref: 'accentSource',
    options: AURA_EXPORT_ACCENT_OPTIONS,
    icon: 'tag',
    zh: '流光强调色',
    en: 'Accent Hue',
    hintZh: '流光主色；选「跟随当前主主题」可与第三方主题自动协调',
    hintEn: 'Beam color; "Inherit Active Theme" blends with your 3rd-party theme'
  },
  {
    key: 'tempo',
    pref: 'motionTempo',
    options: AURA_EXPORT_TEMPO_OPTIONS,
    icon: 'clock',
    zh: '动效节奏',
    en: 'Motion Tempo',
    hintZh: '所有动画的快慢；切换场景时保留你的选择',
    hintEn: 'Speed of every animation; kept when you switch scenes'
  },
  {
    key: 'intensity',
    pref: 'intensity',
    options: AURA_EXPORT_INTENSITY_OPTIONS,
    icon: 'settings',
    zh: '护眼可见度',
    en: 'Visibility',
    hintZh: '粒子与流光的明显程度；切换场景时保留你的选择',
    hintEn: 'How visible particles and beams are; kept when you switch scenes'
  }
];

export function findTuneLayer(key) {
  return AURA_TUNE_LAYERS.find((layer) => layer.key === key) || null;
}

export function findScenePreset(id) {
  return AURA_SCENE_PRESETS.find((scene) => scene.id === id) || null;
}

/** The scene whose 4 visual dimensions the current recipe matches exactly, else null (custom mix). */
export function detectScenePreset(prefs) {
  return (
    AURA_SCENE_PRESETS.find((scene) =>
      Object.keys(scene.recipe).every((key) => prefs[key] === scene.recipe[key])
    ) || null
  );
}

export function applyScenePreset(prefs, sceneId) {
  const scene = findScenePreset(sceneId);
  return scene ? { ...prefs, ...scene.recipe } : prefs;
}

export function findExportOptionMeta(catalog, value) {
  return catalog.find((item) => item.value === value) || catalog[0];
}

export function shortOptionLabel(meta, isEn) {
  const raw = isEn ? meta.en : meta.zh;
  return raw.split(' · ')[0].replace(/（.*?）|\(.*?\)/g, '').trim();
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
    intensity: normalizeExportChoice(AURA_EXPORT_INTENSITY_OPTIONS, stored.intensity, AURA_EXPORT_DEFAULTS.intensity),
    previewTheme: stored.previewTheme === 'light' ? 'light' : 'dark',
    previewState: stored.previewState === 'working' ? 'working' : 'idle'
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
