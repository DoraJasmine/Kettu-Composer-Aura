/**
 * Runtime Entrypoint v0.1.0 (compiled into single-file dist/si-shi-aura/sh.kettu/main.js)
 *
 * Clean Product Decoupling:
 *  - `aura-pane`: Live 24-Solar-Term & Weather Hub + 5-Layer Pack Inventory + Theme Home pointer
 *  - `aura-guide-view`: v0.1.0 5-Layer Customization, 5 Curated Presets, Asset Import & Overlay Guide
 *  - `aura-export-form`: Dedicated 3rd-Party Global Theme CSS Exporter (saves `aura.exportPrefs` -> `aura-css-view`)
 *  - `aura-css-view`: Generated Pure-CSS Overlay + 5-Layer CLI `compose` Command
 *  - `aura-city-form`: Live Location / City Override Form
 */
import { createAuraRuntime } from './registry.mjs';
import { createSolarTermModule } from './modules/solar-term.mjs';
import { createWeatherModule } from './modules/weather.mjs';
import { createSessionStateModule } from './modules/session-state.mjs';
import {
  createInteractionModule,
  readExportPreferences,
  buildExportedOverlayCss,
  findExportOptionMeta,
  AURA_EXPORT_AMBIENT_OPTIONS,
  AURA_EXPORT_BORDER_OPTIONS,
  AURA_EXPORT_PERIMETER_OPTIONS,
  AURA_EXPORT_COMPANION_OPTIONS,
  AURA_EXPORT_ACCENT_OPTIONS,
  AURA_EXPORT_TEMPO_OPTIONS,
  AURA_EXPORT_INTENSITY_OPTIONS
} from './modules/interaction.mjs';

function buildFiveLayerGuideBody(isEn) {
  if (isEn) {
    return [
      '## 1. Five Curated Presets vs. One All-in-One 5-Layer Customizer',
      'Open **Marketplace › Installed › Themes** — every Composer Aura theme styles ONLY the bottom composer while leaving Kettu’s workspace 100% untouched:',
      '- **5 Curated Presets (Ready to Use)**:',
      '  1. **Winter Frost** (`冬日覆雪初霜`): Snowfield static backdrop + inner falling snow + 4-state ice beam + 3D snow crown & outer snowfall.',
      '  2. **Spring Sakura Cloud** (`春樱微风小云宝`): Sakura backdrop + drifting petals + soft beam + Pixel Cloudling + sakura eave.',
      '  3. **Rainy Pixel Fox** (`雨夜窗景像素狐`): Rainy window backdrop + rain drops + luminous rim + Pixel Kettu Fox + rain eave.',
      '  4. **Summer Firefly Cat** (`夏夜流萤三花猫`): Night meadow backdrop + firefly glow + amber beam + Pixel Calico Cat + firefly surround.',
      '  5. **Antigravity Aurora** (`Antigravity 极光流光`): Minimalist backdrop + aurora flow + 4-color Antigravity beam + stardust orbit.',
      '- **1 All-in-One Live Customizer (`灵框 · 自由定制`)**: Click it to open **Theme Home** and live-switch all **5 independent layers** with zero reload!',
      '',
      '## 2. How the 5 Independent Layers Work Together',
      '1. **Layer 1 · Static Backdrop (`① 底纹静态背景`)**: Crisp low-contrast canvas (e.g., snowfield, 24 solar-term ink wash, sakura paper, rainy glass) with WCAG-safe frosted scrim.',
      '2. **Layer 2 · Inner Dynamic Ambient (`② 输入框动态背景`)**: Gentle inside-composer motion (falling snow, sakura drift, rain drops, fireflies, aurora flow, starlight).',
      '3. **Layer 3 · 4-State Border Beam (`③ 边框状态流光`)**: Responds to Idle / Focus / Ready / Working states (Ice Crystal, Dual Comet, Antigravity 4-Color, Morandi Silk, Firefly Amber, Top Rail).',
      '4. **Layer 4 · 4-State Pixel Companion (`④ 四态精灵宠物`)**: Pixel Fox, Calico Cat, or Cloudling reacting to typing and agent activity.',
      '5. **Layer 5 · Outer Perimeter & Particles (`⑤ 外围覆盖与粒子`)**: 3D snow crown & outer snowfall, sakura eave, rain eave, firefly surround, or stardust orbit framing the composer.',
      '',
      '## 3. Importing External Packs & Custom Composing',
      '- Run `/aura-packs` in chat to inspect all registered built-in and imported packs across the 5 layers.',
      '- Run `/aura-import <path-or-zip>` to import Aseprite, SpriteSheet, VS Code Pets, Shimeji-ee, VPet, Lively Wallpaper, GIF, PNG, or SVG packs.',
      '- Run `/aura-compose <slug> --backdrop=... --ambient=... --border=... --companion=... --perimeter=...` to bake your own native theme preset.',
      '- Run `/aura-sync` to refresh today’s 24 solar term and live local weather.',
      '',
      '## 4. Exporting Overlay CSS for 3rd-Party Global Themes',
      '- Using **Wisteria Mist**, **Nord**, or another 3rd-party global theme? Open **3rd-Party Theme CSS Exporter**, pick your desired layers, click **Generate Overlay CSS**, and paste the output into your active theme’s **Theme Home › Custom CSS › Apply**.'
    ].join('\n');
  }

  return [
    '## 一、五套开箱即用预设 vs. 一体化「灵框 · 自由定制」',
    '打开 **市场 › 已安装 › 主题**，所有灵框主题均 **100% 仅美化底部输入框**，不改动 Kettu 侧边栏、消息流与全局配色：',
    '- **五套精选场景预设（一键即用）**：',
    '  1. **冬日覆雪初霜**：雪原静态底纹 + 输入框内飘雪 + 四态冰晶流光 + 像素精灵 + 顶部 3D 积雪帽与外围飘雪；',
    '  2. **春樱微风小云宝**：春樱静态底纹 + 落樱微风 + 柔光边框 + 四态像素小云宝 + 樱瓣微檐；',
    '  3. **雨夜窗景像素狐**：雨夜窗景底纹 + 细雨滴落 + 流光边框 + 四态像素小狐狸 + 檐露微檐；',
    '  4. **夏夜流萤三花猫**：夏夜静景底纹 + 流萤微光 + 琥珀流萤环 + 四态像素三花猫 + 外围萤火环绕；',
    '  5. **Antigravity 极光流光**：极简静谧底纹 + 极光流雾 + Antigravity 四色流光环 + 外围星尘轨道。',
    '- **一套全能五层自定义主题（`灵框 · 自由定制`）**：点开进入 **定制 (Theme Home)**，即可**原地零重载自由混搭全部 5 个独立视觉层**！',
    '',
    '## 二、五层独立架构如何协同工作',
    '1. **① 底纹静态背景**：位于输入框底层，如冬日雪原、24 节气留白水墨、樱纸或雨窗，经过 WCAG 护眼柔雾校准。',
    '2. **② 输入框动态背景**：在输入框内部轻缓律动的环境层（内飘雪 / 落樱 / 细雨 / 流萤 / 极光 / 星河 / 像素雨）。',
    '3. **③ 边框状态流光**：随空闲、聚焦输入、发送就绪与 Agent 工作中四态自动加速的边框流光（冰晶 / 双彗星 / Antigravity 四色 / 莫兰迪丝带 / 琥珀流萤 / 顶轨）。',
    '4. **④ 四态精灵宠物**：像素小狐狸、三花猫或小云宝，在输入框角落伴随你的输入与任务状态互动。',
    '5. **⑤ 外围覆盖与粒子**：贴合输入框外缘的 3D 顶雪帽与外围飘雪、樱瓣微檐、檐露凝珠、萤火环绕或星尘轨道。',
    '- *典型协同示例*：雪原静态底纹 + 输入框内飘雪 + 四态冰晶流光 + 像素小狐狸 + 顶部 3D 积雪帽与外围飘雪。',
    '',
    '## 三、导入外部素材包与自由混搭命令',
    '直接在 Kettu 聊天框输入斜杠命令即可扩展资产库：',
    '- `/aura-packs`：查看当前 5 层全部内置与导入素材清单；',
    '- `/aura-import <路径或ZIP>`：自动识别导入 Aseprite / SpriteSheet / VS Code Pets / Shimeji / VPet / Lively / GIF / PNG / SVG；',
    '- `/aura-compose <slug> --backdrop=... --ambient=... --border=... --companion=... --perimeter=...`：一键固化为原生 Kettu 主题；',
    '- `/aura-sync`：按电脑当前位置刷新实时天气与今日 24 节气。',
    '',
    '## 四、为第三方全局主题导出叠加 CSS',
    '- 如果你平时使用 **Wisteria Mist**、**Nord** 等第三方全局主题：打开侧边栏 **「第三方主题 CSS 导出器」** 勾选期望效果 → 点 **「生成第三方叠加 CSS」** → 复制代码粘贴到当前主主题的 **主题主页 › 自定义 CSS › 应用** 即可。',
    '- *说明*：本导出器仅面向第三方全局主题；内置灵框主题的视觉切换请直接在 **Theme Home (`灵框 · 自由定制 › 定制`)** 实时操作。'
  ].join('\n');
}

function formatPackInventoryField(summary, isEn) {
  const count = (slot) => (slot && typeof slot.total === 'number' ? slot.total : 0);
  const backdrop = count(summary.backdrop);
  const ambient = count(summary.ambient);
  const border = count(summary.border);
  const companion = count(summary.companion);
  const perimeter = count(summary.perimeter);
  const icon = count(summary.icon);

  return {
    label: isEn ? '5-Layer Pack Inventory' : '五层素材库资产统计',
    value: isEn
      ? `backdrop ${backdrop} · ambient ${ambient} · border ${border} · companion ${companion} · perimeter ${perimeter} · icon ${icon}`
      : `① 底纹 ${backdrop} · ② 内景 ${ambient} · ③ 边框 ${border} · ④ 精灵 ${companion} · ⑤ 外围 ${perimeter} · 图标 ${icon}`
  };
}

export function bootstrapAuraPlugin(host) {
  const runtime = createAuraRuntime(host)
    .register(createSolarTermModule())
    .register(createWeatherModule())
    .register(createSessionStateModule())
    .register(createInteractionModule());

  host.on('view.data', async (req) => {
    const isEn = typeof req.locale === 'string' && req.locale.toLowerCase().startsWith('en');

    // 1. 5-Layer Customization & Asset Import Guide (`aura-guide-view`)
    if (req.view === 'aura-guide-view' || (req.params && req.params.section === 'guide')) {
      return {
        title: isEn ? '5-Layer Guide & Asset Import' : '五层定制与素材导入指南',
        subtitle: isEn
          ? '5 curated presets, 5-layer live Theme Home customizer, external pack imports & 3rd-party CSS'
          : '五套精选预设 · 灵框五层原地热切 · 外部素材包导入 · 第三方全局主题叠加',
        icon: 'star',
        badges: [
          { text: isEn ? 'Composer-Only' : '仅美化输入框 · 零打扰', tone: 'success' },
          { text: isEn ? 'v0.1.0 5-Layer Architecture' : 'v0.1.0 五层解耦架构', tone: 'info' }
        ],
        fields: [
          {
            label: isEn ? 'Built-in Visual Customizer' : '内置主题五层热切入口',
            value: isEn
              ? 'Marketplace › Installed › Themes › Composer Aura Customizer › Customize'
              : '市场 › 已安装 › 主题 › 灵框 · 自由定制 › 定制'
          },
          {
            label: isEn ? 'Slash Commands' : '常用斜杠指令',
            value: '/aura-packs · /aura-import <path-or-zip> · /aura-compose · /aura-sync',
            mono: true
          }
        ],
        body: buildFiveLayerGuideBody(isEn),
        actions: [
          {
            id: 'guide.export',
            label: isEn ? 'Open 3rd-Party CSS Exporter' : '打开第三方主题 CSS 导出器',
            icon: 'tool',
            primary: true,
            open: { view: 'aura-export-form' }
          },
          {
            id: 'guide.css',
            label: isEn ? 'View Exported CSS' : '查看叠加 CSS 代码',
            icon: 'code',
            open: { view: 'aura-css-view' }
          },
          {
            id: 'guide.back',
            label: isEn ? 'Back to Hub' : '返回服务台',
            icon: 'sparkles',
            open: { view: 'aura-pane' }
          }
        ]
      };
    }

    // 2. 3rd-Party Theme CSS Exporter Form (`aura-export-form`)
    if (req.view === 'aura-export-form' || (req.params && req.params.section === 'export')) {
      const prefs = await readExportPreferences(host);
      return {
        fields: [
          {
            key: 'innerAmbient',
            type: 'choice',
            label: isEn ? 'Layer 2 · Inner Dynamic Ambient (3rd-Party Export)' : '② 输入框动态背景（仅用于第三方主题 CSS 导出）',
            description: isEn
              ? 'Exporter for 3rd-party global themes (e.g. Wisteria Mist / Nord). For built-in Composer Aura themes, customize live in Theme Home instead.'
              : '【第三方主题专用导出器】用于给 Wisteria Mist / Nord 等外部主主题生成叠加 CSS；内置灵框主题请直接去「灵框 · 自由定制 › 定制」实时热切。',
            value: prefs.innerAmbient,
            options: AURA_EXPORT_AMBIENT_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'borderStyle',
            type: 'choice',
            label: isEn ? 'Layer 3 · 4-State Border Beam' : '③ 边框状态流光',
            value: prefs.borderStyle,
            options: AURA_EXPORT_BORDER_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'perimeterStyle',
            type: 'choice',
            label: isEn ? 'Layer 5 · Outer Perimeter & Particles' : '⑤ 外围覆盖与粒子',
            value: prefs.perimeterStyle,
            options: AURA_EXPORT_PERIMETER_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'companionStyle',
            type: 'choice',
            label: isEn ? 'Layer 4 · 4-State Pixel Companion (for 5-Layer CLI Compose)' : '④ 四态精灵宠物（同步生成五层混搭命令）',
            description: isEn
              ? 'Included in the exported 5-layer CLI compose command (pure Custom CSS cannot bundle external sprite files).'
              : '纯 CSS 无法携带本地精灵贴图，此处选择将自动写入下方五层 `compose` 命令以便一键打包原生主题。',
            value: prefs.companionStyle,
            options: AURA_EXPORT_COMPANION_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'accentSource',
            type: 'choice',
            label: isEn ? 'Accent Color Source' : '流光强调色来源',
            value: prefs.accentSource,
            options: AURA_EXPORT_ACCENT_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'motionTempo',
            type: 'choice',
            label: isEn ? 'Motion Tempo' : '动效节奏',
            value: prefs.motionTempo,
            options: AURA_EXPORT_TEMPO_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'intensity',
            type: 'choice',
            label: isEn ? 'Visibility Intensity' : '护眼可见度',
            value: prefs.intensity,
            options: AURA_EXPORT_INTENSITY_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          }
        ],
        submit: {
          id: 'export.submit',
          label: isEn ? 'Generate Overlay CSS' : '生成第三方叠加 CSS',
          icon: 'code',
          primary: true
        },
        actions: [
          {
            id: 'export.open-css',
            label: isEn ? 'View Last Exported CSS' : '查看已生成 CSS',
            icon: 'code',
            open: { view: 'aura-css-view' }
          },
          {
            id: 'export.open-guide',
            label: isEn ? '5-Layer Guide' : '五层定制指南',
            icon: 'star',
            open: { view: 'aura-guide-view' }
          },
          {
            id: 'export.back',
            label: isEn ? 'Back to Hub' : '返回服务台',
            icon: 'sparkles',
            open: { view: 'aura-pane' }
          }
        ]
      };
    }

    // 3. Exported 3rd-Party Overlay CSS & 5-Layer Compose Command (`aura-css-view`)
    if (req.view === 'aura-css-view' || (req.params && req.params.section === 'css')) {
      const prefs = await readExportPreferences(host);
      const contexts = await runtime.collectContexts({ preferCache: true });
      const { css, solarTerm, composeCmd } = buildExportedOverlayCss(prefs, contexts);
      const ambMeta = findExportOptionMeta(AURA_EXPORT_AMBIENT_OPTIONS, prefs.innerAmbient);
      const bdrMeta = findExportOptionMeta(AURA_EXPORT_BORDER_OPTIONS, prefs.borderStyle);
      const perMeta = findExportOptionMeta(AURA_EXPORT_PERIMETER_OPTIONS, prefs.perimeterStyle);
      const compMeta = findExportOptionMeta(AURA_EXPORT_COMPANION_OPTIONS, prefs.companionStyle);

      return {
        title: isEn ? 'Exported 3rd-Party Overlay CSS' : '第三方主题叠加 CSS 代码',
        subtitle: isEn
          ? `${ambMeta.en} · ${bdrMeta.en} · ${perMeta.en}`
          : `当前导出组合：${ambMeta.zh} · ${bdrMeta.zh} · ${perMeta.zh}`,
        icon: 'code',
        badges: [
          { text: isEn ? ambMeta.en : ambMeta.zh, tone: 'info' },
          { text: `${isEn ? bdrMeta.en : bdrMeta.zh} · ${solarTerm.zh}`, tone: 'success' }
        ],
        fields: [
          {
            label: isEn ? 'Where to Paste (3rd-Party Theme)' : '第三方主题粘贴位置',
            value: isEn
              ? 'Marketplace › Installed › Themes › click your 3rd-party theme › Custom CSS › Apply'
              : '市场 › 已安装 › 主题 › 点开第三方主主题（如 Wisteria Mist / Nord）› 自定义 CSS › 应用'
          },
          {
            label: isEn ? 'Selected 5-Layer Export Summary' : '导出层配置摘要',
            value: isEn
              ? `Ambient: ${ambMeta.en} · Border: ${bdrMeta.en} · Perimeter: ${perMeta.en} · Pet (CLI): ${compMeta.en}`
              : `内景：${ambMeta.zh} · 边框：${bdrMeta.zh} · 外围：${perMeta.zh} · 精灵(CLI)：${compMeta.zh}`
          },
          {
            label: isEn ? '5-Layer Native Compose Command' : '五层原生主题混搭命令（含底纹与精灵）',
            value: composeCmd,
            mono: true
          }
        ],
        body: isEn
          ? [
              '### Option A — Paste Pure CSS into Any 3rd-Party Global Theme',
              '```css',
              css.trim(),
              '```',
              '',
              '### Option B — Bake All 5 Layers (Including Static Backdrop & Pixel Pet) into a Native Preset',
              '```bash',
              composeCmd,
              '```'
            ].join('\n')
          : [
              '### 方式 A · 复制粘贴到第三方主主题的「自定义 CSS」（零替换主主题）',
              '```css',
              css.trim(),
              '```',
              '',
              '### 方式 B · 一键固化为完整五层原生灵框主题（含静态底纹与四态精灵）',
              '在终端运行或直接在聊天里执行：',
              '```bash',
              composeCmd,
              '```'
            ].join('\n'),
        actions: [
          {
            id: 'css.export',
            label: isEn ? 'Edit Export Options' : '修改导出参数',
            icon: 'tool',
            primary: true,
            open: { view: 'aura-export-form' }
          },
          {
            id: 'css.guide',
            label: isEn ? '5-Layer Guide' : '五层定制指南',
            icon: 'star',
            open: { view: 'aura-guide-view' }
          },
          {
            id: 'css.back',
            label: isEn ? 'Back to Hub' : '返回服务台',
            icon: 'sparkles',
            open: { view: 'aura-pane' }
          }
        ]
      };
    }

    // 4. Location / City Override Form (`aura-city-form`)
    if (req.view === 'aura-city-form') {
      const override = await host.call('storage.get', 'aura.cityOverride');
      return {
        fields: [
          {
            key: 'city',
            type: 'text',
            label: isEn ? 'Observation City (blank or auto = Auto-Locate)' : '观测城市名称（留空或填 auto 恢复自动定位）',
            placeholder: 'auto',
            value: typeof override === 'string' ? override : ''
          }
        ],
        submit: {
          id: 'city.submit',
          label: isEn ? 'Apply & Refresh Sky' : '应用并刷新天象',
          icon: 'check',
          primary: true
        },
        actions: [
          {
            id: 'city.back',
            label: isEn ? 'Back to Hub' : '返回服务台',
            icon: 'sparkles',
            open: { view: 'aura-pane' }
          }
        ]
      };
    }

    // 5. Default Service Hub (`aura-pane`)
    const viewData = await runtime.renderDetailView(req);
    viewData.subtitle = isEn
      ? 'Live 24-solar-term & weather hub · 5-layer pack inventory · 3rd-party CSS exporter'
      : '灵框服务台 · 实时节气天象监控 · 五层资产统计与第三方 CSS 导出';

    if (typeof AURA_PACK_INVENTORY !== 'undefined' && AURA_PACK_INVENTORY && AURA_PACK_INVENTORY.summary) {
      viewData.fields = viewData.fields || [];
      viewData.fields.push(formatPackInventoryField(AURA_PACK_INVENTORY.summary, isEn));
      viewData.body = [
        viewData.body || '',
        '',
        isEn
          ? '**Slash Commands**: `/aura-packs` · `/aura-import <path-or-zip>` · `/aura-compose <slug> ...` · `/aura-sync`'
          : '**快捷斜杠指令**：`/aura-packs`（五层素材清单） · `/aura-import <路径或ZIP>`（导入外部素材） · `/aura-compose <预设名>`（五层混搭） · `/aura-sync`（同步实时天气与节气）'
      ].join('\n');
    }

    // Present clean, non-redundant Hub actions covering Guide, 3rd-Party Exporter, Location & Refresh
    viewData.actions = [
      {
        id: 'open-guide-view',
        label: isEn ? '5-Layer Guide & Import' : '五层定制与素材导入指南',
        icon: 'star',
        primary: true,
        open: { view: 'aura-guide-view' }
      },
      {
        id: 'open-export-form',
        label: isEn ? '3rd-Party CSS Exporter' : '第三方主题 CSS 导出器',
        icon: 'tool',
        open: { view: 'aura-export-form' }
      },
      {
        id: 'open-city-form',
        label: isEn ? 'Location Override' : '观测城市与定位设置',
        icon: 'globe',
        open: { view: 'aura-city-form' }
      },
      {
        id: 'refresh-aura',
        label: isEn ? 'Refresh Live Weather' : '重新定位并刷新天气',
        icon: 'reload'
      },
      {
        id: 'interaction.toggle-style',
        label: isEn ? 'Toggle Status Style' : '切换状态栏风格',
        icon: 'sparkles'
      }
    ];

    await runtime.refreshStatusLine({ preferCache: true });
    return viewData;
  });

  host.on('view.action', async (req) => {
    return runtime.dispatchAction(req.action, req);
  });

  host.on('action.run', async (req) => {
    if (req.action === 'open-aura-pane') {
      await runtime.refreshStatusLine({ preferCache: true });
      return { open: { view: 'aura-pane' } };
    }
    if (req.action === 'open-aura-guide') {
      return { open: { view: 'aura-guide-view' } };
    }
    if (req.action === 'open-aura-export') {
      return { open: { view: 'aura-export-form' } };
    }
    if (req.action === 'open-aura-css') {
      return { open: { view: 'aura-css-view' } };
    }
    if (req.action === 'open-aura-city') {
      return { open: { view: 'aura-city-form' } };
    }
    return runtime.dispatchAction(req.action, req);
  });

  host.on('session.toolFinished', (ev) => runtime.dispatchEvent('session.toolFinished', ev));
  host.on('session.turnEnded', (ev) => runtime.dispatchEvent('session.turnEnded', ev));
  host.on('session.needsUser', (ev) => runtime.dispatchEvent('session.needsUser', ev));

  return runtime;
}

if (typeof kettu !== 'undefined') {
  bootstrapAuraPlugin(kettu);
}
