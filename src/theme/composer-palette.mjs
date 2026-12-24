/**
 * Pure Composer-Only Serene Palette, 10-Backdrop Switcher & 6 Flagship Presets (v4.0)
 *
 * 6 Distinct Personalities (every one keeps 100% of Kettu's default native UI outside the composer,
 * AND every one lets you hot-switch all 10 soft animated backdrops + Off IN-PLACE in Theme Home!):
 *  1. composer-antigravity : Antigravity 360° Four-Color Soft Border Beam + Aurora Nebula
 *  2. composer-pixel-fox   : Live 4-State Pixel Kettu Fox Companion + Cozy Pixel Rain
 *  3. composer-pixel-cat   : Live 4-State Pixel Calico Cat Companion + Pixel Starlight
 *  4. composer-pixel-cloud : Live 4-State Pixel Cloudling Companion + Pixel Sakura
 *  5. composer-rain        : Pastel Morandi Silk Border Ring + Ultra-Soft Slow Silk Rain
 *  6. composer-live        : Auto-Located Live Sky + Cool Beam + Live Pixel Kettu Fox
 */

import { SOLAR_TERM_CATALOG, FEATURED_SOLAR_TERM_IDS } from './palette/solar-terms.mjs';

export const COMPOSER_BASE_TOKENS = {
  'composer-radius': 18,
  'composer-border-width': 1,
  'composer-min': 56,
  'composer-shadow': '0 2px 10px -4px rgb(0 0 0 / 6%), 0 1px 2px rgb(0 0 0 / 3%)',
  'motion-scale': 1,
  'motion-easing': 'cubic-bezier(0.22, 1, 0.36, 1)'
};

function hexToRgbTriplet(hex) {
  const clean = hex.replace('#', '');
  return `${parseInt(clean.slice(0, 2), 16)} ${parseInt(clean.slice(2, 4), 16)} ${parseInt(clean.slice(4, 6), 16)}`;
}

/**
 * Extra-soft calibrated WCAG scrim (`0.64` light / `0.72` dark) so every backdrop feels
 * like serene morning mist — unmistakable, gentle, and >= 5.0:1 worst-case contrast.
 */
export function buildAnimatedGifBackgroundSpec(sceneId, mode) {
  if (!sceneId || sceneId === 'off') return null;
  const isDark = mode === 'dark';
  return {
    src: `assets/backgrounds/anim-${sceneId}-${isDark ? 'dark' : 'light'}.gif`,
    fit: 'cover',
    position: 'center',
    opacity: 1,
    blur: 0,
    overlay: isDark ? '#1e2026' : '#ffffff',
    overlayOpacity: isDark ? 0.68 : 0.58
  };
}

export function buildComposerColorsForTerm(term) {
  const lRgb = hexToRgbTriplet(term.light);
  const dRgb = hexToRgbTriplet(term.dark);

  return {
    light: {
      'composer-bg': '#ffffff',
      'composer-tray-bg': '#f4f5f7',
      'composer-border': `rgb(${lRgb} / 18%)`,
      'composer-fg': '#181c24',
      'composer-send-bg': term.light,
      'composer-send-fg': '#ffffff'
    },
    dark: {
      'composer-bg': '#252527',
      'composer-tray-bg': '#1f2023',
      'composer-border': `rgb(${dRgb} / 20%)`,
      'composer-fg': '#eef0f4',
      'composer-send-bg': term.dark,
      'composer-send-fg': '#14171c'
    }
  };
}

const SCENE_CHOICES = [
  { id: 'aurora-soft', zh: 'Antigravity 柔光极光雾（慢流）', en: 'Antigravity Soft Aurora', light: '#6ca2ee', dark: '#7aaefa' },
  { id: 'rain', zh: '丝雨轻雾（5s 慢落）', en: 'Soft Silk Rain', light: '#4486b0', dark: '#7abce4' },
  { id: 'snow', zh: '慢飘初雪（6s 柔景）', en: 'Slow Bokeh Snow', light: '#5288ba', dark: '#a4d0f2' },
  { id: 'clear', zh: '暖曦浮光（6s 微息）', en: 'Warm Dawn Breath', light: '#d49448', dark: '#eebe72' },
  { id: 'firefly', zh: '静夜流萤（6s 缓漂）', en: 'Tranquil Fireflies', light: '#d29e38', dark: '#f5d070' },
  { id: 'cloudy', zh: '云霭轻岚（6s 水彩）', en: 'Soft Cloud Wash', light: '#6886a6', dark: '#88a6c6' },
  { id: 'pixel-rain', zh: '像素雨夜窗景（Lo-Fi 像素）', en: 'Cozy Pixel Rain', light: '#4886b2', dark: '#7cbae8' },
  { id: 'pixel-star', zh: '像素星夜微风（复古星海）', en: 'Pixel Starlight', light: '#6870b6', dark: '#a4b0f2' },
  { id: 'pixel-sakura', zh: '像素落樱微风（柔和粉瓣）', en: 'Pixel Sakura Drift', light: '#d6849c', dark: '#eea4bc' },
  { id: 'minimal', zh: '霜序极简（微光细格）', en: 'Spotkit Hairline Minimal', light: '#60849c', dark: '#8ab0c8' },
  { id: 'mist', zh: '烟岚墨雾（水墨轻雾）', en: 'Ink Mist', light: '#588886', dark: '#82b4b2' },
  { id: 'storm', zh: '暮色微雷（柔和微闪）', en: 'Twilight Storm', light: '#7262b0', dark: '#a492e8' }
];

/**
 * In-place Theme Home option: switches across 10+ ultra-soft animated backdrops or Off
 * (capped cleanly at 12 choices per Kettu's Theme v2 schema!).
 */
export function buildComposerEffectOption(defaultScene = 'aurora-soft', availableScenes = []) {
  const allowed = new Set(availableScenes.length ? availableScenes : SCENE_CHOICES.slice(0, 10).map((s) => s.id));
  // Ensure defaultScene is included and total choices <= 12 (including 'off')
  const matched = SCENE_CHOICES.filter((c) => allowed.has(c.id)).slice(0, 11);

  return {
    id: 'composer-effect',
    type: 'choice',
    label: { 'zh-CN': '输入框柔和动态背景', en: 'Composer Soft Animated Backdrop' },
    description: {
      'zh-CN': '原地一键切换 10 种超柔和慢速动态背景（极光/丝雨/初雪/流萤/像素雨窗/像素星夜/像素落樱等），或纯净关闭。',
      en: 'Switch in-place among 10 slow, soft ambient & pixel backdrops, or turn off.'
    },
    default: matched.some((c) => c.id === defaultScene) ? defaultScene : matched[0].id,
    choices: [
      ...matched.map((c) => ({
        value: c.id,
        label: { 'zh-CN': c.zh, en: c.en },
        swatch: { light: c.light, dark: c.dark },
        patch: {
          light: { backgrounds: { composer: buildAnimatedGifBackgroundSpec(c.id, 'light') } },
          dark: { backgrounds: { composer: buildAnimatedGifBackgroundSpec(c.id, 'dark') } }
        }
      })),
      {
        value: 'off',
        label: { 'zh-CN': '纯净无底纹（仅保留流光环与精灵）', en: 'Off (Border Beam & Sprite Only)' },
        swatch: { light: '#e2e8f0', dark: '#27303d' },
        patch: {
          light: { backgrounds: { composer: null } },
          dark: { backgrounds: { composer: null } }
        }
      }
    ]
  };
}

export function buildComposerSolarTermOption(defaultId = 'kettu-native') {
  const byId = new Map(SOLAR_TERM_CATALOG.map((t) => [t.id, t]));
  const ids = FEATURED_SOLAR_TERM_IDS.slice(0, 11);
  if (defaultId !== 'kettu-native' && !ids.includes(defaultId) && byId.has(defaultId)) {
    ids[0] = defaultId;
  }

  const nativeChoice = {
    value: 'kettu-native',
    label: {
      'zh-CN': 'Kettu 默认原生色（中性无偏色）',
      en: 'Kettu Native Neutral'
    },
    swatch: { light: '#1f2328', dark: '#e6e8ec' },
    patch: {
      light: {
        colors: {
          'composer-bg': '#ffffff',
          'composer-tray-bg': '#f5f5f5',
          'composer-border': 'rgb(0 0 0 / 8%)',
          'composer-fg': '#181c24',
          'composer-send-bg': '#1f2328',
          'composer-send-fg': '#ffffff'
        }
      },
      dark: {
        colors: {
          'composer-bg': '#252527',
          'composer-tray-bg': '#1f2023',
          'composer-border': 'rgb(255 255 255 / 10%)',
          'composer-fg': '#eef0f4',
          'composer-send-bg': '#e6e8ec',
          'composer-send-fg': '#14171c'
        }
      }
    }
  };

  return {
    id: 'solar-term',
    type: 'choice',
    label: { 'zh-CN': '输入框节气色韵', en: 'Composer Accent Tint' },
    description: {
      'zh-CN': '可选 Kettu 原生中性色或 11 节气低饱和中国传统色，绝不改变页面其他配色。',
      en: 'Choose Kettu native neutral or traditional solar-term hue on the composer only.'
    },
    default: defaultId,
    choices: [
      nativeChoice,
      ...ids.map((id) => {
        const term = byId.get(id);
        const colors = buildComposerColorsForTerm(term);
        return {
          value: term.id,
          label: {
            'zh-CN': `${term.zh} · ${term.colorName}`,
            en: `${term.en} (${term.zh})`
          },
          swatch: { light: term.light, dark: term.dark },
          patch: {
            light: { colors: colors.light },
            dark: { colors: colors.dark }
          }
        };
      })
    ]
  };
}

export function buildComposerGeometryOption(defaultId = 'balanced') {
  return {
    id: 'composer-shape',
    type: 'choice',
    label: { 'zh-CN': '输入框轮廓质感', en: 'Composer Geometry' },
    default: defaultId,
    choices: [
      {
        value: 'balanced',
        label: { 'zh-CN': '柔润均衡（18px，推荐）', en: 'Balanced (18px)' },
        patch: {
          tokens: {
            'composer-radius': 18,
            'composer-border-width': 1,
            'composer-shadow': '0 2px 10px -4px rgb(0 0 0 / 6%), 0 1px 2px rgb(0 0 0 / 3%)'
          }
        }
      },
      {
        value: 'crisp',
        label: { 'zh-CN': '克制利落（12px 细框）', en: 'Crisp Hairline (12px)' },
        patch: {
          tokens: {
            'composer-radius': 12,
            'composer-border-width': 1,
            'composer-shadow': 'none'
          }
        }
      },
      {
        value: 'capsule',
        label: { 'zh-CN': '悬浮柔舱（22px 柔影）', en: 'Floating Capsule (22px)' },
        patch: {
          tokens: {
            'composer-radius': 22,
            'composer-border-width': 1,
            'composer-shadow': '0 8px 24px -10px rgb(0 0 0 / 11%), 0 1px 3px rgb(0 0 0 / 4%)'
          }
        }
      }
    ]
  };
}

export const STUDIO_ACCENT_PALETTES = [
  {
    id: 'kettu-native',
    zh: '原生中性 · 默认黑白',
    shortZh: '原生',
    en: 'Native Neutral',
    shortEn: 'Native',
    light: '#1f2328',
    dark: '#e6e8ec',
    lightBorder: 'rgb(0 0 0 / 8%)',
    darkBorder: 'rgb(255 255 255 / 10%)'
  },
  {
    id: 'ice-blue',
    zh: '初霜冰蓝 · 清透雪境',
    shortZh: '冰蓝',
    en: 'Frost Ice Blue',
    shortEn: 'Ice',
    light: '#2b6cb0',
    dark: '#8ec6fc'
  },
  {
    id: 'sakura-mauve',
    zh: '春樱藕荷 · 柔粉花影',
    shortZh: '樱粉',
    en: 'Sakura Mauve',
    shortEn: 'Sakura',
    light: '#8f4a6b',
    dark: '#f2a8c2'
  },
  {
    id: 'rain-teal',
    zh: '听雨天青 · 静谧窗景',
    shortZh: '天青',
    en: 'Rainy Teal',
    shortEn: 'Teal',
    light: '#2d6278',
    dark: '#7ec4e2'
  },
  {
    id: 'firefly-amber',
    zh: '流萤琥珀 · 暖金夏夜',
    shortZh: '琥珀',
    en: 'Firefly Amber',
    shortEn: 'Amber',
    light: '#8a5a10',
    dark: '#f0c458'
  },
  {
    id: 'aurora-indigo',
    zh: '极光星紫 · 现代流彩',
    shortZh: '星紫',
    en: 'Aurora Indigo',
    shortEn: 'Indigo',
    light: '#4b55b8',
    dark: '#a4b2ff'
  },
  {
    id: 'bamboo-jade',
    zh: '竹青翠微 · 东方青绿',
    shortZh: '竹青',
    en: 'Bamboo Jade',
    shortEn: 'Jade',
    light: '#1f6e5c',
    dark: '#7ad0b6'
  },
  {
    id: 'maple-sienna',
    zh: '丹枫暖棕 · 秋林书卷',
    shortZh: '枫棕',
    en: 'Maple Sienna',
    shortEn: 'Maple',
    light: '#94442c',
    dark: '#e89c7e'
  }
];

export function buildStudioAccentColorPatch(accentId = 'kettu-native', { includeSendFg = false } = {}) {
  const item = STUDIO_ACCENT_PALETTES.find((a) => a.id === accentId) || STUDIO_ACCENT_PALETTES[0];
  const lRgb = hexToRgbTriplet(item.light);
  const dRgb = hexToRgbTriplet(item.dark);
  return {
    light: {
      'composer-border': item.lightBorder || `rgb(${lRgb} / 18%)`,
      'composer-send-bg': item.light,
      ...(includeSendFg ? { 'composer-send-fg': '#ffffff' } : {})
    },
    dark: {
      'composer-border': item.darkBorder || `rgb(${dRgb} / 20%)`,
      'composer-send-bg': item.dark,
      ...(includeSendFg ? { 'composer-send-fg': '#14171c' } : {})
    }
  };
}

export function buildStudioAccentOption(defaultId = 'kettu-native', opts = {}) {
  const includeFollow = Boolean(opts.includeFollowPreset);
  const compact = Boolean(opts.compact);
  const choices = [
    ...(includeFollow
      ? [
          {
            value: 'follow-preset',
            label: { 'zh-CN': compact ? '随场景' : '跟随场景', en: compact ? 'Scene' : 'Follow Scene' },
            patch: {}
          }
        ]
      : []),
    ...STUDIO_ACCENT_PALETTES.map((item) => {
      const patch = buildStudioAccentColorPatch(item.id, { includeSendFg: false });
      return {
        value: item.id,
        label: {
          'zh-CN': compact ? (item.shortZh || item.zh) : item.zh,
          en: compact ? (item.shortEn || item.en) : item.en
        },
        swatch: { light: item.light, dark: item.dark },
        patch: {
          light: { colors: patch.light },
          dark: { colors: patch.dark }
        }
      };
    })
  ];

  const option = {
    id: 'accent-style',
    type: 'choice',
    label: compact
      ? { 'zh-CN': '主题色', en: 'Accent' }
      : { 'zh-CN': '⑥ 色韵与发送键', en: '6. Accent & Send Button' },
    default: includeFollow
      ? 'follow-preset'
      : (STUDIO_ACCENT_PALETTES.some((a) => a.id === defaultId) ? defaultId : 'kettu-native'),
    choices
  };
  if (!compact) {
    option.description = {
      'zh-CN': '发送键与聚焦微光的主色；选「跟随场景」则与当前场景保持一致。',
      en: 'Tint for the send button and focus glow, or let it follow the scene.'
    };
  }
  return option;
}

export function buildStudioMotionSpeedOption() {
  return {
    id: 'motion-speed',
    type: 'range',
    label: { 'zh-CN': '动效速度', en: 'Motion Speed' },
    description: {
      'zh-CN': '0x 为静止，向右拖动逐渐加快（默认 1x）。',
      en: '0x pauses motion; drag right to speed up (default 1x).'
    },
    default: 1,
    min: 0,
    max: 2.5,
    step: 0.25,
    unit: 'x',
    target: 'tokens.motion-scale'
  };
}

export function buildComposerMotionOption(labelOverride = null, opts = {}) {
  const compact = Boolean(opts.compact);
  const option = {
    id: 'motion-feel',
    type: 'choice',
    label: labelOverride || { 'zh-CN': '动效节奏', en: 'Motion Pace' },
    default: 'serene',
    choices: [
      {
        value: 'serene',
        label: { 'zh-CN': compact ? '柔缓' : '柔缓 · 推荐', en: compact ? 'Serene' : 'Serene · Recommended' },
        patch: { tokens: { 'motion-scale': 1.35, 'motion-none': 'off' } }
      },
      {
        value: 'calm',
        label: { 'zh-CN': compact ? '自然' : '舒缓自然', en: 'Calm' },
        patch: { tokens: { 'motion-scale': 1, 'motion-none': 'off' } }
      },
      {
        value: 'lively',
        label: { 'zh-CN': compact ? '轻快' : '灵动轻快', en: 'Lively' },
        patch: { tokens: { 'motion-scale': 0.72, 'motion-none': 'off' } }
      },
      {
        value: 'still',
        label: { 'zh-CN': compact ? '静止' : '静止 · 无动画', en: compact ? 'Still' : 'Still · No Motion' },
        patch: { tokens: { 'motion-scale': 0, 'motion-none': 'on' } }
      }
    ]
  };
  if (!compact) {
    option.description = {
      'zh-CN': '调节流光与状态切换的快慢，也可以让一切静止。',
      en: 'Set the pace of the glow and state changes, or keep it still.'
    };
  }
  return option;
}

export function buildComposerRangeOptions() {
  return [
    {
      id: 'backdrop-scrim',
      type: 'range',
      label: { 'zh-CN': '背景柔和度（越右越轻淡）', en: 'Backdrop Softness Veil' },
      description: {
        'zh-CN': '向右拉更轻淡柔和，向左拉更清晰；默认 0.64 兼顾柔美与护眼。',
        en: 'Higher makes the animated backdrop softer and subtler.'
      },
      default: 0.64,
      min: 0.50,
      max: 0.88,
      step: 0.04,
      target: 'backgrounds.composer.overlayOpacity'
    },
    {
      id: 'composer-radius-fine',
      type: 'range',
      label: { 'zh-CN': '输入框圆角微调', en: 'Composer Corner Radius' },
      default: 18,
      min: 8,
      max: 28,
      step: 2,
      unit: 'px',
      target: 'tokens.composer-radius'
    }
  ];
}

/**
 * 6 Flagship Pure-Composer Personalities:
 * Each has a distinct CSS border/sprite personality AND ships all 10 in-place backdrops!
 */
export const COMPOSER_PRESET_THEMES = [
  {
    slug: 'composer-antigravity',
    name: '灵框 · Antigravity 四色流光',
    description: '复刻 Antigravity 360° 柔和四色环绕流光与极光雾，工作态流畅加速。',
    effect: 'aurora-soft',
    beamStyle: 'antigravity',
    pixelCompanion: null,
    defaultSolar: 'kettu-native',
    defaultShape: 'balanced',
    previewMeta: {
      badgeZh: 'Antigravity 360° 柔光环',
      badgeEn: 'Antigravity 4-Color Beam',
      accentLight: '#4e84dc',
      accentDark: '#7eb2ff',
      scene: 'aurora-soft',
      beamStyle: 'antigravity',
      pixelCompanion: null
    }
  },
  {
    slug: 'composer-pixel-fox',
    name: '灵框 · 像素狐狸（四态精灵）',
    description: '输入框内嵌像素小狐狸：空闲打盹 Zzz、输入竖耳、工作敲代码冒星。',
    effect: 'pixel-rain',
    beamStyle: 'rail',
    pixelCompanion: 'fox',
    defaultSolar: 'kettu-native',
    defaultShape: 'balanced',
    previewMeta: {
      badgeZh: '像素小狐狸 · 四态实时联动',
      badgeEn: 'Pixel Kettu Fox · 4 States',
      accentLight: '#c46a36',
      accentDark: '#eda06c',
      scene: 'pixel-rain',
      beamStyle: 'rail',
      pixelCompanion: 'fox'
    }
  },
  {
    slug: 'composer-pixel-cat',
    name: '灵框 · 像素三花猫（四态精灵）',
    description: '致敬 Clawd 风格像素三花猫：空闲打盹、输入眨眼、工作踩键盘冒火花。',
    effect: 'pixel-star',
    beamStyle: 'silk',
    pixelCompanion: 'cat',
    defaultSolar: 'kettu-native',
    defaultShape: 'capsule',
    previewMeta: {
      badgeZh: '像素三花猫 · 柔光星夜',
      badgeEn: 'Pixel Calico Cat · Starlight',
      accentLight: '#6b6ca8',
      accentDark: '#a6a8ec',
      scene: 'pixel-star',
      beamStyle: 'silk',
      pixelCompanion: 'cat'
    }
  },
  {
    slug: 'composer-pixel-cloud',
    name: '灵框 · 像素云宝（四态精灵）',
    description: '软萌像素小云宝配慢落樱花：空闲漂浮打盹，工作态释放金色灵感火花。',
    effect: 'pixel-sakura',
    beamStyle: 'silk',
    pixelCompanion: 'cloud',
    defaultSolar: 'kettu-native',
    defaultShape: 'capsule',
    previewMeta: {
      badgeZh: '像素小云宝 · 樱落柔光',
      badgeEn: 'Pixel Cloudling · Sakura',
      accentLight: '#b56884',
      accentDark: '#eba2bc',
      scene: 'pixel-sakura',
      beamStyle: 'silk',
      pixelCompanion: 'cloud'
    }
  },
  {
    slug: 'composer-rain',
    name: '灵框 · 莫兰迪丝雨（柔光环）',
    description: '超柔和慢速丝雨雾气配莫兰迪 360° 柔和渐变光环，原地可切 10 种背景。',
    effect: 'rain',
    beamStyle: 'silk',
    pixelCompanion: null,
    defaultSolar: 'qingming',
    defaultShape: 'balanced',
    previewMeta: {
      badgeZh: '超慢丝雨 · 莫兰迪柔光环',
      badgeEn: 'Soft Silk Rain · Pastel Beam',
      accentLight: '#2d6668',
      accentDark: '#7ec4c7',
      scene: 'rain',
      beamStyle: 'silk',
      pixelCompanion: null
    }
  },
  {
    slug: 'composer-live',
    name: '灵框 · 实时天象（定位+狐狸）',
    description: '按电脑位置同步实时天气与今日节气，叠加冷调极光环与像素小狐狸。',
    effect: 'live',
    beamStyle: 'cool',
    pixelCompanion: 'fox',
    defaultSolar: null,
    defaultShape: 'balanced',
    previewMeta: {
      badgeZh: '自动定位 · 冷调光环 + 狐狸',
      badgeEn: 'Auto Live Sky + Pixel Fox',
      accentLight: '#325d73',
      accentDark: '#7db8d1',
      scene: 'cloudy',
      beamStyle: 'cool',
      pixelCompanion: 'fox'
    }
  }
];
