/**
 * Kettu Plugin Manifest Source v6.0.0 — Clean Plugin vs. Built-in Theme Decoupling
 *
 * Architecture:
 *  - Built-in theme visual customization (all 5 independent layers:
 *    ① Static Backdrop / ② Inner Dynamic Ambient / ③ 4-State Border Beam /
 *    ④ 4-State Pixel Companion / ⑤ Outer Perimeter Overlay & Particles)
 *    lives 100% inside Kettu Theme Home (`灵框 · 自由定制`) with zero-reload live switching,
 *    alongside 5 curated presets.
 *  - Plugin Settings (`settings`) ONLY expose the 3 real-time service controls that take
 *    immediate effect (`city`, `statusLine`, `statusStyle`) — zero dead visual switches!
 *  - Plugin Views (`views`) serve the live sky & 24-solar-term hub, 5-layer customization
 *    & asset import guide, and a dedicated 3rd-Party Theme CSS Exporter.
 */
export function buildPluginManifest() {
  return {
    $schema: 'https://agent-plugins.org/schemas/1.1.0/plugin.schema.json',
    name: 'si-shi-aura',
    displayName: '灵框 · 输入框动态微境',
    version: '6.0.0',
    description: '只美化输入框：五层自由定制、外围粒子、四态精灵与实时天象。',
    author: {
      name: 'Si-Shi Aura Studio'
    },
    license: 'MIT',
    category: 'desktop',
    keywords: [
      'composer',
      'theme',
      'five-layer',
      'weather',
      'solar-terms',
      'jieqi',
      'pixel-pet',
      'animation'
    ],
    locales: {
      'zh-CN': {
        title: '灵框 · 输入框动态微境',
        description: '只美化输入框：五层自由定制、外围粒子、四态精灵与实时天象。'
      },
      en: {
        title: 'Composer Aura',
        description: 'Composer-only 5-layer studio: scenes, beams, pets & sky.'
      }
    },
    extensions: {
      'sh.kettu': {
        format: 1,
        api: 1,
        category: 'desktop',
        tags: ['composer', 'theme', 'weather', 'jieqi', 'states', 'overlay'],
        script: './sh.kettu/main.js',
        permissions: [
          'network:get.geojs.io',
          'network:api.open-meteo.com',
          'network:geocoding-api.open-meteo.com',
          'sessions.summary'
        ],
        events: [
          'session.toolFinished',
          'session.turnEnded',
          'session.needsUser'
        ],
        settings: [
          {
            key: 'city',
            type: 'string',
            title: { 'zh-CN': '观测位置 / 城市', en: 'Location / City' },
            description: {
              'zh-CN': '留空或填 auto 即按网络自动定位，也可填具体城市（如 杭州、上海）。提示：调整 5 层输入框视觉效果请前往「市场 › 已安装 › 主题 › 灵框 · 自由定制 › 定制」实时热切。',
              en: 'Leave blank or "auto" to auto-locate, or enter a city. Customize all 5 composer layers live in Marketplace › Installed › Themes › Composer Aura Customizer.'
            },
            default: 'auto'
          },
          {
            key: 'statusLine',
            type: 'boolean',
            title: { 'zh-CN': '启用实时节气与天象状态栏', en: 'Enable Live Solar & Sky Status Line' },
            description: {
              'zh-CN': '在状态栏实时显示今日二十四节气、本机天气温度与对话运行态（修改后立刻生效）。',
              en: 'Display today’s solar term, live local weather and session state in the status line.'
            },
            default: true
          },
          {
            key: 'statusStyle',
            type: 'select',
            title: { 'zh-CN': '状态栏表达风格', en: 'Status Line Style' },
            description: {
              'zh-CN': '选择极简数据或物候微笺风格，修改后即刻生效。',
              en: 'Switch immediately between minimal telemetry and poetic phenology.'
            },
            default: 'minimal',
            options: [
              { value: 'minimal', title: { 'zh-CN': '极简数据（冬至 · 晴光 3°C）', en: 'Minimal telemetry' } },
              { value: 'poetic', title: { 'zh-CN': '物候微笺（冬至初候 · 静候落笔）', en: 'Poetic phenology' } }
            ]
          }
        ],
        views: [
          {
            id: 'aura-pane',
            kind: 'detail',
            pane: true,
            icon: 'sparkles',
            title: { 'zh-CN': '灵框服务台', en: 'Composer Aura Hub' },
            description: {
              'zh-CN': '实时节气天象监控、五层素材统计与第三方主题 CSS 导出入口。',
              en: 'Live solar-term sky telemetry, 5-layer pack stats & CSS exporter.'
            }
          },
          {
            id: 'aura-guide-view',
            kind: 'detail',
            icon: 'star',
            title: { 'zh-CN': '五层定制与素材导入指南', en: '5-Layer Guide & Asset Import' },
            description: {
              'zh-CN': '五套精选预设与五层自由定制说明、外部素材导入及第三方叠加教程。',
              en: '5 curated presets vs. 5-layer live customizer, asset import & overlays.'
            }
          },
          {
            id: 'aura-export-form',
            kind: 'form',
            icon: 'tool',
            title: { 'zh-CN': '第三方主题 CSS 导出器', en: '3rd-Party Theme CSS Exporter' },
            description: {
              'zh-CN': '专为 Wisteria Mist / Nord 等第三方全局主题生成输入框叠加 CSS。',
              en: 'Export additive composer CSS for 3rd-party global themes.'
            }
          },
          {
            id: 'aura-css-view',
            kind: 'detail',
            icon: 'code',
            title: { 'zh-CN': '第三方主题叠加 CSS 代码', en: 'Exported 3rd-Party Overlay CSS' },
            description: {
              'zh-CN': '复制后粘贴到第三方主主题的「自定义 CSS」即可生效，附五层混搭命令。',
              en: 'Paste into any 3rd-party theme’s Custom CSS editor, plus 5-layer CLI.'
            }
          },
          {
            id: 'aura-city-form',
            kind: 'form',
            icon: 'globe',
            title: { 'zh-CN': '观测城市与定位设置', en: 'Location Override' },
            description: {
              'zh-CN': '切换自动定位或手动指定城市，立即刷新本机天气与状态栏。',
              en: 'Switch between auto-location and manual city override.'
            }
          }
        ],
        actions: [
          {
            id: 'open-aura-pane',
            icon: 'sparkles',
            title: { 'zh-CN': '打开「灵框服务台」', en: 'Open Composer Aura Hub' }
          },
          {
            id: 'open-aura-guide',
            icon: 'star',
            title: { 'zh-CN': '打开五层定制与素材导入指南', en: 'Open 5-Layer Guide & Asset Import' }
          },
          {
            id: 'open-aura-export',
            icon: 'tool',
            title: { 'zh-CN': '打开第三方主题 CSS 导出器', en: 'Open 3rd-Party Theme CSS Exporter' }
          },
          {
            id: 'open-aura-css',
            icon: 'code',
            title: { 'zh-CN': '查看第三方主题叠加 CSS 代码', en: 'View Exported 3rd-Party Overlay CSS' }
          },
          {
            id: 'open-aura-city',
            icon: 'globe',
            title: { 'zh-CN': '设置观测城市与自动定位', en: 'Configure Location Override' }
          },
          {
            id: 'refresh-aura',
            icon: 'reload',
            title: { 'zh-CN': '重新定位并刷新实时天气', en: 'Re-locate & Refresh Live Weather' }
          }
        ]
      }
    }
  };
}
