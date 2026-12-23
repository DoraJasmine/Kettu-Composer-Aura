/**
 * Kettu Plugin Manifest Source v0.1.1 — Zero-Permission Offline Composer Aura
 *
 * Architecture:
 *  - Built-in theme customization (1 Studio + 5 Curated Presets) lives 100% inside
 *    Kettu Theme Home with zero-reload live switching and zero contrast warnings.
 *  - Plugin runtime (`sh.kettu/main.js`) requests ZERO permissions (no network, no
 *    geolocation, no session telemetry), claims ZERO status-line space, claims ZERO
 *    pinned sidebar icon (`pane: true` removed), and exposes ZERO dead settings.
 *  - Opens strictly on demand as the 「灵框叠加工具箱」 (2 views, 2 actions) to export
 *    ready-to-paste pure CSS overlays for 3rd-party global themes (e.g. Nord / Wisteria Mist).
 */
export function buildPluginManifest() {
  return {
    $schema: 'https://agent-plugins.org/schemas/1.1.0/plugin.schema.json',
    name: 'composer-aura',
    displayName: '灵框 · 输入框里的四季',
    version: '0.1.1',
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
            id: 'aura-toolkit-export',
            kind: 'form',
            icon: 'tool',
            title: { 'zh-CN': '灵框叠加工具箱', en: 'Composer Aura Overlay Toolkit' },
            description: {
              'zh-CN': '已在用 Nord、Wisteria Mist 等全局主题？生成一段 CSS，原主题分毫不动，只把灵框叠在输入框上。',
              en: 'Already on a global theme like Nord or Wisteria Mist? Generate a small CSS snippet that layers Aura onto the composer and leaves the rest untouched.'
            }
          },
          {
            id: 'aura-toolkit-css',
            kind: 'detail',
            icon: 'code',
            title: { 'zh-CN': '叠加 CSS 与使用指南', en: 'Overlay CSS & Guide' },
            description: {
              'zh-CN': '复制即用的叠加 CSS，附内置主题导览与素材导入说明。',
              en: 'Ready-to-paste overlay CSS, a tour of the built-in themes, and notes on importing your own assets.'
            }
          }
        ],
        actions: [
          {
            id: 'open-aura-toolkit',
            icon: 'tool',
            title: { 'zh-CN': '灵框：为当前主题生成叠加 CSS', en: 'Composer Aura: Create Overlay for Your Theme' }
          },
          {
            id: 'open-aura-css',
            icon: 'code',
            title: { 'zh-CN': '灵框：查看叠加 CSS 与指南', en: 'Composer Aura: View Overlay CSS & Guide' }
          }
        ]
      }
    }
  };
}
