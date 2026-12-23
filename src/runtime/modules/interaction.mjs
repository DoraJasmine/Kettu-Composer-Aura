/**
 * Composer Aura Hub & 3rd-Party Theme CSS Exporter Module (v0.1.0)
 *
 * Clean Product Decoupling:
 *  - Built-in theme 5-layer visual customization lives 100% in Kettu Theme Home
 *    (`灵框 · 自由定制`) with zero reload — NO dead visual switches here!
 *  - This module handles:
 *    1. Hub guidance pointing to the 5 curated presets & 5-layer Theme Home customizer
 *    2. Live status-line style switching (`minimal` / `poetic`) & daily focus notes
 *    3. Dedicated 3rd-Party Theme CSS Exporter (`aura.exportPrefs` -> `export.submit` -> `aura-css-view`)
 */
import { generateAdditiveComposerCss } from '../../theme/overlay/additive-css.mjs';

const AURA_FOCUS_NOTES = [
  '先定边界，再落笔触；克制本身就是最高级的清晰度。',
  '把复杂问题拆成三步小验证，每一步都能安心回退。',
  '留白不是空无一物，而是让输入框成为专注的窗口。',
  '慢半拍审视接口契约，常能省去三倍返工时间。',
  '一次只改一处变量并验证，思路会像冬日晴空一样通透。',
  '优雅的系统不靠堆砌装饰，而靠每个模块各司其职。'
];

export const AURA_EXPORT_AMBIENT_OPTIONS = [
  { value: 'snowfall', zh: '冬日飘雪（Snowfall）', en: 'Inner Falling Snow' },
  { value: 'sakura-fall', zh: '落樱微风（Sakura Fall）', en: 'Inner Sakura Drift' },
  { value: 'rain-drops', zh: '细雨滴落（Rain Drops）', en: 'Inner Rain Drops' },
  { value: 'firefly-glow', zh: '流萤微光（Firefly Glow）', en: 'Inner Firefly Glow' },
  { value: 'aurora-flow', zh: '极光流雾（Aurora Flow）', en: 'Inner Aurora Flow' },
  { value: 'starlight', zh: '星河微尘（Starlight）', en: 'Inner Starlight' },
  { value: 'pixel-rain', zh: '像素雨景（Pixel Rain）', en: 'Pixel Rain Window' },
  { value: 'none', zh: '关闭内景动效（None）', en: 'None' }
];

export const AURA_EXPORT_BORDER_OPTIONS = [
  { value: 'ice-crystal', zh: '冰晶流光（Ice Crystal）', en: 'Ice Crystal Beam' },
  { value: 'comet-dual', zh: '双彗星微光弧（Dual Comet）', en: 'Dual Comet Arcs' },
  { value: 'antigravity', zh: 'Antigravity 四色环', en: 'Antigravity 4-Color' },
  { value: 'silk', zh: '莫兰迪丝带环（Silk）', en: 'Morandi Pastel Silk' },
  { value: 'firefly-amber', zh: '琥珀流萤环（Firefly Amber）', en: 'Firefly Amber Beam' },
  { value: 'rail', zh: '顶缘工作极光细轨（Rail）', en: 'Top Working Rail' },
  { value: 'none', zh: '关闭边框流光（None）', en: 'None' }
];

export const AURA_EXPORT_PERIMETER_OPTIONS = [
  { value: 'snow-crown', zh: '3D 顶雪与外围飘雪（Snow Crown）', en: '3D Snow Crown & Snowfall' },
  { value: 'sakura-eave', zh: '樱瓣微檐与外围飘樱（Sakura Eave）', en: 'Sakura Eave & Drift' },
  { value: 'firefly-surround', zh: '外围萤火环绕（Firefly Surround）', en: 'Firefly Surround' },
  { value: 'rain-eave', zh: '檐露凝珠外檐（Rain Eave）', en: 'Rain Eave & Drops' },
  { value: 'stardust-orbit', zh: '外围星尘轨道（Stardust Orbit）', en: 'Stardust Orbit' },
  { value: 'none', zh: '关闭外围覆盖（None）', en: 'None' }
];

export const AURA_EXPORT_COMPANION_OPTIONS = [
  { value: 'fox', zh: '像素小狐狸（Fox）', en: 'Pixel Kettu Fox' },
  { value: 'cat', zh: '像素三花猫（Cat）', en: 'Pixel Calico Cat' },
  { value: 'cloud', zh: '像素小云宝（Cloud）', en: 'Pixel Cloudling' },
  { value: 'none', zh: '无精灵（None）', en: 'None' }
];

export const AURA_EXPORT_ACCENT_OPTIONS = [
  { value: 'theme', zh: '跟随当前第三方主主题（推荐）', en: 'Inherit Active Theme (Rec.)' },
  { value: 'solar', zh: '今日二十四节气传统色', en: 'Today’s Solar Term Palette' }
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
  companionStyle: 'fox',
  accentSource: 'theme',
  motionTempo: 'serene',
  intensity: 'balanced'
};

export function findExportOptionMeta(catalog, value) {
  return catalog.find((item) => item.value === value) || catalog[0];
}

function normalizeExportChoice(catalog, candidate, fallback) {
  if (typeof candidate === 'string' && catalog.some((item) => item.value === candidate)) {
    return candidate;
  }
  return fallback;
}

async function readRuntimeSettingSafe(host, key, fallback) {
  try {
    const val = await host.call('settings.get', key);
    return val !== undefined && val !== null && val !== '' ? val : fallback;
  } catch {
    return fallback;
  }
}

export async function readExportPreferences(host) {
  const stored = (await host.call('storage.get', 'aura.exportPrefs')) || {};
  return {
    innerAmbient: normalizeExportChoice(AURA_EXPORT_AMBIENT_OPTIONS, stored.innerAmbient, AURA_EXPORT_DEFAULTS.innerAmbient),
    borderStyle: normalizeExportChoice(AURA_EXPORT_BORDER_OPTIONS, stored.borderStyle, AURA_EXPORT_DEFAULTS.borderStyle),
    perimeterStyle: normalizeExportChoice(AURA_EXPORT_PERIMETER_OPTIONS, stored.perimeterStyle, AURA_EXPORT_DEFAULTS.perimeterStyle),
    companionStyle: normalizeExportChoice(AURA_EXPORT_COMPANION_OPTIONS, stored.companionStyle, AURA_EXPORT_DEFAULTS.companionStyle),
    accentSource: normalizeExportChoice(AURA_EXPORT_ACCENT_OPTIONS, stored.accentSource, AURA_EXPORT_DEFAULTS.accentSource),
    motionTempo: normalizeExportChoice(AURA_EXPORT_TEMPO_OPTIONS, stored.motionTempo, AURA_EXPORT_DEFAULTS.motionTempo),
    intensity: normalizeExportChoice(AURA_EXPORT_INTENSITY_OPTIONS, stored.intensity, AURA_EXPORT_DEFAULTS.intensity)
  };
}

function inferBackdropSlotForExport(prefs) {
  if (prefs.innerAmbient === 'snowfall' || prefs.perimeterStyle === 'snow-crown') return 'winter-snowfield';
  if (prefs.innerAmbient === 'sakura-fall' || prefs.perimeterStyle === 'sakura-eave') return 'spring-sakura';
  if (prefs.innerAmbient === 'rain-drops' || prefs.innerAmbient === 'pixel-rain' || prefs.perimeterStyle === 'rain-eave') {
    return 'rainy-window';
  }
  if (prefs.innerAmbient === 'firefly-glow' || prefs.perimeterStyle === 'firefly-surround') return 'summer-firefly';
  if (prefs.innerAmbient === 'aurora-flow' || prefs.innerAmbient === 'starlight' || prefs.perimeterStyle === 'stardust-orbit') {
    return 'solar-shuimo';
  }
  return 'none';
}

export function buildFiveLayerComposeCommand(prefs) {
  const backdropSlot = inferBackdropSlotForExport(prefs);
  const ambientSlot = prefs.innerAmbient || 'none';
  const borderSlot = prefs.borderStyle || 'none';
  const companionSlot = prefs.companionStyle || 'none';
  const perimeterSlot = prefs.perimeterStyle || 'none';
  const accentSlot = prefs.accentSource === 'solar' ? 'live' : 'kettu-native';
  const iconSlot = companionSlot !== 'none' ? 'pixel-arrow' : 'kubai-line';
  return (
    `node src/cli/aura.mjs compose my-custom --name="灵框 · 我的五层混搭" ` +
    `--backdrop=${backdropSlot} --ambient=${ambientSlot} --border=${borderSlot} ` +
    `--companion=${companionSlot} --perimeter=${perimeterSlot} --accent=${accentSlot} --icon=${iconSlot}`
  );
}

export function buildExportedOverlayCss(prefs, contexts) {
  const weatherCtx = contexts ? contexts.get('weather') : null;
  const solarCtx = contexts ? contexts.get('solar-term') : null;
  const liveWeather = (weatherCtx && weatherCtx.ok && weatherCtx.layer && weatherCtx.layer.id) || 'cloudy';
  const solarTerm = (solarCtx && solarCtx.term) || {
    zh: '冬至',
    colorName: '绛青',
    light: '#325d73',
    dark: '#7db8d1'
  };

  const css = generateAdditiveComposerCss({
    mode: 'pure-css',
    effect: prefs.innerAmbient,
    beamStyle: prefs.borderStyle,
    perimeterStyle: prefs.perimeterStyle,
    intensity: prefs.intensity,
    stateEffects: true,
    accentSource: prefs.accentSource,
    solarTerm,
    motionTempo: prefs.motionTempo,
    liveWeather
  });

  return {
    css,
    solarTerm,
    liveWeather,
    composeCmd: buildFiveLayerComposeCommand(prefs)
  };
}

export function createInteractionModule() {
  return {
    id: 'interaction',
    priority: 40,
    async getContext(host) {
      const noteIdx = await host.call('storage.get', 'aura.noteIdx');
      const statusStyle =
        (await host.call('storage.get', 'aura.statusStyle')) ||
        (await readRuntimeSettingSafe(host, 'statusStyle', 'minimal'));
      const exportPrefs = await readExportPreferences(host);
      const idx = typeof noteIdx === 'number' && noteIdx >= 0 ? noteIdx % AURA_FOCUS_NOTES.length : 0;
      return {
        ok: true,
        noteIdx: idx,
        note: AURA_FOCUS_NOTES[idx],
        statusStyle,
        exportPrefs
      };
    },
    formatView(ctx, locale) {
      if (!ctx || !ctx.ok) return null;
      const isEn = locale === 'en';
      const styleText =
        ctx.statusStyle === 'poetic'
          ? isEn ? 'Poetic phenology (Live)' : '物候微笺（已实时生效）'
          : isEn ? 'Minimal telemetry (Live)' : '极简数据（已实时生效）';

      return {
        fields: [
          {
            label: isEn ? '5-Layer Live Customizer' : '五层视觉自由定制（零重载热切）',
            value: isEn
              ? 'Marketplace › Installed › Themes › Composer Aura Customizer (switch Backdrop / Inner Ambient / Border Beam / 4-State Pet / Perimeter live)'
              : '市场 › 已安装 › 主题 › 灵框 · 自由定制 › 定制（独立热切 ①底纹 ②内景 ③边框流光 ④四态精灵 ⑤外围覆盖与粒子）'
          },
          {
            label: isEn ? '5 Curated Presets' : '五套开箱即用精选预设',
            value: isEn
              ? 'Winter Frost · Spring Sakura Cloud · Rainy Pixel Fox · Summer Firefly Cat · Antigravity Aurora'
              : '冬日覆雪初霜 · 春樱微风小云宝 · 雨夜窗景像素狐 · 夏夜流萤三花猫 · Antigravity 极光流光'
          },
          {
            label: isEn ? 'Status Line Style' : '实时状态栏风格',
            value: styleText
          }
        ],
        body: isEn
          ? [
              '### How Built-in Themes & This Hub Work Together (v0.1.0)',
              '- **Built-in Themes (Live Visual Controls)**: Customize all **5 independent layers** directly in **Marketplace › Installed › Themes › Composer Aura Customizer**, or pick one of the **5 curated presets** — every change applies instantly with zero reload.',
              '- **This Service Hub**: Runs your live 24-solar-term & auto-located weather status line, tracks your 5-layer pack inventory, and exports additive CSS for **3rd-party global themes** (e.g. Wisteria Mist / Nord).',
              '',
              `> Focus Note: ${ctx.note}`
            ].join('\n')
          : [
              '### 灵框 v0.1.0 清晰分工（零无效开关）',
              '- **内置主题视觉定制（100% 实时生效）**：请前往 **市场 › 已安装 › 主题 › 灵框 · 自由定制 › 定制** 原地零重载热切 **5 大独立视觉层**，或直接选用 **5 套精选预设**（冬日覆雪初霜 / 春樱微风小云宝 / 雨夜窗景像素狐 / 夏夜流萤三花猫 / Antigravity 极光流光）。',
              '- **本服务台与插件设置页**：负责实时 24 节气与本机天象状态栏、5 层资产库统计、素材导入指导，以及面向 **第三方全局主题（如 Wisteria Mist / Nord）** 的叠加 CSS 导出工具。',
              '',
              `> 今日专注微笺：${ctx.note}`
            ].join('\n')
      };
    },
    async onAction(actionId, req, host) {
      if (actionId === 'export.submit') {
        const vals = (req && req.values) || {};
        const prev = await readExportPreferences(host);
        const nextPrefs = {
          innerAmbient: normalizeExportChoice(AURA_EXPORT_AMBIENT_OPTIONS, vals.innerAmbient, prev.innerAmbient),
          borderStyle: normalizeExportChoice(AURA_EXPORT_BORDER_OPTIONS, vals.borderStyle, prev.borderStyle),
          perimeterStyle: normalizeExportChoice(AURA_EXPORT_PERIMETER_OPTIONS, vals.perimeterStyle, prev.perimeterStyle),
          companionStyle: normalizeExportChoice(AURA_EXPORT_COMPANION_OPTIONS, vals.companionStyle, prev.companionStyle),
          accentSource: normalizeExportChoice(AURA_EXPORT_ACCENT_OPTIONS, vals.accentSource, prev.accentSource),
          motionTempo: normalizeExportChoice(AURA_EXPORT_TEMPO_OPTIONS, vals.motionTempo, prev.motionTempo),
          intensity: normalizeExportChoice(AURA_EXPORT_INTENSITY_OPTIONS, vals.intensity, prev.intensity)
        };
        await host.call('storage.set', 'aura.exportPrefs', nextPrefs);

        const ambMeta = findExportOptionMeta(AURA_EXPORT_AMBIENT_OPTIONS, nextPrefs.innerAmbient);
        const bdrMeta = findExportOptionMeta(AURA_EXPORT_BORDER_OPTIONS, nextPrefs.borderStyle);
        const perMeta = findExportOptionMeta(AURA_EXPORT_PERIMETER_OPTIONS, nextPrefs.perimeterStyle);
        return {
          notice: `已生成第三方主题叠加 CSS（内景：${ambMeta.zh} · 边框：${bdrMeta.zh} · 外围：${perMeta.zh}）`,
          open: { view: 'aura-css-view' }
        };
      }

      if (actionId === 'interaction.toggle-style') {
        const cur =
          (await host.call('storage.get', 'aura.statusStyle')) ||
          (await readRuntimeSettingSafe(host, 'statusStyle', 'minimal'));
        const next = cur === 'poetic' ? 'minimal' : 'poetic';
        await host.call('storage.set', 'aura.statusStyle', next);
        return {
          _forceRefreshStatus: true,
          notice: next === 'poetic' ? '状态栏已切换为「物候微笺」风格' : '状态栏已切换为「极简数据」风格'
        };
      }

      if (actionId === 'interaction.draw-note' || actionId === 'draw-fortune') {
        const prev = await host.call('storage.get', 'aura.noteIdx');
        const next = typeof prev === 'number' ? (prev + 1) % AURA_FOCUS_NOTES.length : 1;
        await host.call('storage.set', 'aura.noteIdx', next);
        return { notice: `今日微笺：${AURA_FOCUS_NOTES[next]}` };
      }

      return undefined;
    }
  };
}
