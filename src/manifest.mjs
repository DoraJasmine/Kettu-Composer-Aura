/**
 * Kettu Companion Plugin Manifest Source v0.1.2 — Composer Aura Overlay Toolkit
 *
 * Secondary companion to the flagship standalone theme `Composer Aura Studio`
 * (`dist/themes/composer-studio`).
 *
 * Architecture:
 *  - Users on Kettu's native UI are encouraged to install the standalone theme directly
 *    (pure static, 0 scripts, 0 sidebar panes).
 *  - This companion plugin (`sh.kettu/main.js`) requests ZERO permissions (no network, no
 *    geolocation, no session telemetry), claims ZERO status-line space, and exposes ZERO
 *    dead settings.
 *  - Exposes 1 pane entry (`aura-toolkit-preview`, required by Kettu for `action.run` to open
 *    a view) as the Overlay Studio home (scene quick-switch + live animated SVG + Copy CSS)
 *    for 3rd-party global themes, plus 4 pushed sub-views forming a strictly acyclic hierarchy:
 *    `aura-toolkit-layers` (list) → `aura-toolkit-pick` (detail), and the leaf pages
 *    `aura-toolkit-css` / `aura-toolkit-guide`, under 1 Search action (`open-aura-toolkit`).
 */
export function buildPluginManifest() {
  return {
    $schema: 'https://agent-plugins.org/schemas/1.1.0/plugin.schema.json',
    name: 'composer-aura',
    displayName: '灵框 · 输入框里的四季',
    version: '0.1.2',
    description: '不改全局界面，只点亮输入框：四季微景、呼吸流光与小宠。',
    author: {
      name: 'Jasmine'
    },
    license: 'MIT',
    category: 'desktop',
    keywords: [
      'composer',
      'theme',
      'five-layer',
      'pixel-pet',
      'animation',
      'overlay'
    ],
    locales: {
      'zh-CN': {
        title: '灵框 · 输入框里的四季',
        description: '不改全局界面，只点亮输入框：四季微景、呼吸流光与小宠。'
      },
      en: {
        title: 'Composer Aura',
        description: 'Seasonal scenery and a tiny pet, just for your composer.'
      }
    },
    extensions: {
      'sh.kettu': {
        format: 1,
        api: 1,
        category: 'desktop',
        tags: ['composer', 'theme', 'pixel-pet', 'states', 'overlay'],
        script: './sh.kettu/main.js',
        permissions: [],
        events: [],
        settings: [],
        views: [
          {
            id: 'aura-toolkit-preview',
            kind: 'detail',
            pane: true,
            icon: 'sparkles',
            title: { 'zh-CN': '灵框叠加工作台', en: 'Composer Aura Overlay Studio' },
            description: {
              'zh-CN': '点场景即看动态预览，给 Nord、Wisteria Mist 等第三方主题一键复制纯 CSS 叠加。',
              en: 'Tap a scene to preview it live, then copy a pure-CSS overlay for your 3rd-party theme.'
            }
          },
          {
            id: 'aura-toolkit-layers',
            kind: 'list',
            icon: 'tool',
            title: { 'zh-CN': '逐层微调', en: 'Fine-Tune Layers' },
            description: {
              'zh-CN': '查看并逐层调整框内动效、边框流光、框外点缀、强调色、节奏与可见度。',
              en: 'Review and tune ambient, border beam, perimeter, accent, tempo and visibility one by one.'
            }
          },
          {
            id: 'aura-toolkit-pick',
            kind: 'detail',
            icon: 'sparkles',
            title: { 'zh-CN': '选择样式', en: 'Pick a Style' },
            description: {
              'zh-CN': '列出单个图层的全部选项，点选即实时预览。',
              en: 'All options of one layer, each previewed live as you tap it.'
            }
          },
          {
            id: 'aura-toolkit-css',
            kind: 'detail',
            icon: 'code',
            title: { 'zh-CN': '复制叠加 CSS', en: 'Copy Overlay CSS' },
            description: {
              'zh-CN': '复制即用的纯 CSS 叠加代码与三步粘贴说明。',
              en: 'Ready-to-paste pure-CSS overlay with 3-step paste instructions.'
            }
          },
          {
            id: 'aura-toolkit-guide',
            kind: 'detail',
            icon: 'info',
            title: { 'zh-CN': '使用指南', en: 'Guide' },
            description: {
              'zh-CN': '内置主题入口、完整五层 CLI、素材导入与已知边界。',
              en: 'Built-in themes, full 5-layer CLI, asset import and known limits.'
            }
          }
        ],
        actions: [
          {
            id: 'open-aura-toolkit',
            icon: 'tool',
            title: { 'zh-CN': '灵框：打开叠加工作台（给第三方主题加动效）', en: 'Composer Aura: Open Overlay Studio' }
          }
        ]
      }
    }
  };
}
