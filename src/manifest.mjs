/**
 * Kettu Plugin Manifest Source v0.1.0 — Zero-Permission Offline Composer Aura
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
    displayName: '灵框 · 输入框动态微境',
    version: '0.1.0',
    description: '只美化底部输入框：五层混搭、四态流光精灵与第三方主题叠加。',
    author: {
      name: 'DoraJasmine'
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
        title: '灵框 · 输入框动态微境',
        description: '只美化底部输入框：五层混搭、四态流光精灵与第三方主题叠加。'
      },
      en: {
        title: 'Composer Aura',
        description: 'Composer-only 5-layer studio: scenes, beams, pets & CSS.'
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
            title: { 'zh-CN': '灵框叠加工具箱（第三方主题 CSS）', en: 'Composer Aura Overlay Toolkit' },
            description: {
              'zh-CN': '专为保留 Nord / Wisteria Mist 等第三方全局主题的用户生成输入框无损叠加 CSS。',
              en: 'Generate lossless additive composer CSS for 3rd-party global themes (e.g. Nord / Wisteria Mist).'
            }
          },
          {
            id: 'aura-toolkit-css',
            kind: 'detail',
            icon: 'code',
            title: { 'zh-CN': '叠加 CSS 代码与五层指南', en: 'Overlay CSS & 5-Layer Guide' },
            description: {
              'zh-CN': '复制粘贴即可生效的纯 CSS 叠加代码，附内置主题说明与创作者导入规范。',
              en: 'Copy-paste overlay CSS, built-in Theme Home guide & creator asset specs.'
            }
          }
        ],
        actions: [
          {
            id: 'open-aura-toolkit',
            icon: 'tool',
            title: { 'zh-CN': '灵框：生成第三方主题叠加 CSS', en: 'Composer Aura: Generate 3rd-Party Overlay CSS' }
          },
          {
            id: 'open-aura-css',
            icon: 'code',
            title: { 'zh-CN': '灵框：查看叠加 CSS 与使用指南', en: 'Composer Aura: View Overlay CSS & Guide' }
          }
        ]
      }
    }
  };
}
