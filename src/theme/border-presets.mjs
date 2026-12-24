/**
 * Layer 3: 4-State Responsive Border Beam Registry (`border`) — v6.0
 *
 * Pure 4-state responsive border beams (idle -> focus -> ready -> working) mounted strictly
 * on `.ui-ccc__write::after` (inset: 0; padding: 2px; mask-composite: exclude), completely
 * decoupled from Layer 5 outer perimeter coverage & particles (`perimeter-presets.mjs`).
 *
 * Zero Node.js built-in imports — 100% compatible with both Node.js and QuickJS sandboxes.
 */

export const STUDIO_BORDER_TOKEN_MAP = [
  {
    id: 'ice-crystal',
    value: 'ice-crystal',
    width: 0.75,
    kind: 'conic-beam',
    zh: '冰晶极光 · 四态变速',
    shortZh: '冰晶',
    en: 'Ice Crystal · Beam',
    shortEn: 'Ice',
    description: '冰川白、霜青与天青双彗尾极光在边框柔和流转，随空闲→聚焦→就绪→工作四态平滑提速。',
    swatch: { light: '#68ace8', dark: '#a6dcff' },
    border: {
      kind: 'conic-beam',
      widthPx: 2,
      idleDurationSec: 11.5,
      focusDurationSec: 7.2,
      readyDurationSec: 5.2,
      workingDurationSec: 3.0,
      bloom: true,
      lightGradient: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(142 184 226 / 20%) 0deg,
      rgb(186 226 255 / 92%) 22deg,
      rgb(82 178 232 / 94%) 46deg,
      rgb(72 136 226 / 84%) 74deg,
      rgb(142 184 226 / 20%) 112deg,
      rgb(142 184 226 / 20%) 180deg,
      rgb(220 242 255 / 94%) 204deg,
      rgb(96 196 228 / 92%) 232deg,
      rgb(106 160 238 / 82%) 260deg,
      rgb(142 184 226 / 20%) 296deg,
      rgb(142 184 226 / 20%) 360deg
    )`,
      darkGradient: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(154 204 248 / 20%) 0deg,
      rgb(236 248 255 / 98%) 22deg,
      rgb(122 214 255 / 96%) 46deg,
      rgb(98 168 255 / 86%) 74deg,
      rgb(154 204 248 / 20%) 112deg,
      rgb(154 204 248 / 20%) 180deg,
      rgb(242 252 255 / 98%) 204deg,
      rgb(138 228 248 / 94%) 232deg,
      rgb(132 186 255 / 86%) 260deg,
      rgb(154 204 248 / 20%) 296deg,
      rgb(154 204 248 / 20%) 360deg
    )`
    }
  },
  {
    id: 'comet-dual',
    value: 'comet-dual',
    width: 0.55,
    kind: 'conic-beam',
    zh: '双彗星弧 · 留白流光',
    shortZh: '双彗',
    en: 'Dual Comet · Arcs',
    shortEn: 'Comet',
    description: '大面积通透留白，仅由两道对角柔和微光彗尾缓慢掠过边框，四态清晰响应且极致克制。',
    swatch: { light: '#5690f0', dark: '#8ec2ff' },
    border: {
      kind: 'conic-beam',
      widthPx: 2,
      idleDurationSec: 10.5,
      focusDurationSec: 6.8,
      readyDurationSec: 4.8,
      workingDurationSec: 2.8,
      bloom: true,
      lightGradient: `conic-gradient(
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
      darkGradient: `conic-gradient(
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
    }
  },
  {
    id: 'antigravity',
    value: 'antigravity',
    width: 0.5,
    kind: 'conic-beam',
    zh: 'Antigravity · 四色环',
    shortZh: '四色',
    en: 'Antigravity · 4-Color',
    shortEn: '4-Color',
    description: 'Google / Antigravity 风格 360° 四色柔光环绕流光，空闲静谧、工作态流畅提速。',
    swatch: { light: '#4e8df6', dark: '#7ab4ff' },
    border: {
      kind: 'conic-beam',
      widthPx: 2,
      idleDurationSec: 11.5,
      focusDurationSec: 7.5,
      readyDurationSec: 5.4,
      workingDurationSec: 3.2,
      bloom: true,
      lightGradient: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(62 132 246 / 92%) 0deg,
      rgb(228 102 148 / 86%) 90deg,
      rgb(238 168 58 / 88%) 180deg,
      rgb(56 178 134 / 88%) 270deg,
      rgb(62 132 246 / 92%) 360deg
    )`,
      darkGradient: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(108 176 255 / 96%) 0deg,
      rgb(242 132 178 / 90%) 90deg,
      rgb(252 198 96 / 92%) 180deg,
      rgb(96 218 174 / 92%) 270deg,
      rgb(108 176 255 / 96%) 360deg
    )`
    }
  },
  {
    id: 'silk',
    value: 'silk',
    width: 0.6,
    kind: 'conic-beam',
    zh: '莫兰迪丝带 · 温润柔彩',
    shortZh: '丝带',
    en: 'Morandi Silk · Pastel',
    shortEn: 'Silk',
    description: '低饱和雾蓝、浅薰衣草、柔桃杏与雾青缓速渐变，温润百搭护眼。',
    swatch: { light: '#9a96ce', dark: '#c2b4ea' },
    border: {
      kind: 'conic-beam',
      widthPx: 2,
      idleDurationSec: 12.0,
      focusDurationSec: 8.0,
      readyDurationSec: 5.8,
      workingDurationSec: 3.4,
      bloom: true,
      lightGradient: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(104 152 206 / 88%) 0deg,
      rgb(168 136 210 / 84%) 115deg,
      rgb(220 156 132 / 84%) 230deg,
      rgb(98 168 158 / 86%) 310deg,
      rgb(104 152 206 / 88%) 360deg
    )`,
      darkGradient: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(138 188 242 / 92%) 0deg,
      rgb(198 170 242 / 88%) 115deg,
      rgb(242 188 164 / 86%) 230deg,
      rgb(128 206 196 / 90%) 310deg,
      rgb(138 188 242 / 92%) 360deg
    )`
    }
  },
  {
    id: 'firefly-amber',
    value: 'firefly-amber',
    width: 0.65,
    kind: 'conic-beam',
    zh: '琥珀流萤 · 暖金呼吸',
    shortZh: '琥珀',
    en: 'Firefly Amber · Glow',
    shortEn: 'Amber',
    description: '琥珀暖金、萤火浅黄与夏夜森青交织呼吸流光，随输入与工作态细腻点亮。',
    swatch: { light: '#d69c34', dark: '#f6d268' },
    border: {
      kind: 'conic-beam',
      widthPx: 2,
      idleDurationSec: 11.8,
      focusDurationSec: 7.6,
      readyDurationSec: 5.4,
      workingDurationSec: 3.1,
      bloom: true,
      lightGradient: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(186 154 88 / 20%) 0deg,
      rgb(226 164 46 / 94%) 32deg,
      rgb(242 204 82 / 88%) 66deg,
      rgb(96 176 120 / 82%) 104deg,
      rgb(186 154 88 / 20%) 148deg,
      rgb(186 154 88 / 20%) 196deg,
      rgb(234 176 58 / 92%) 228deg,
      rgb(116 192 132 / 86%) 272deg,
      rgb(186 154 88 / 20%) 320deg,
      rgb(186 154 88 / 20%) 360deg
    )`,
      darkGradient: `conic-gradient(
      from var(--ca-beam-angle),
      rgb(208 182 108 / 20%) 0deg,
      rgb(252 206 84 / 96%) 32deg,
      rgb(255 232 132 / 92%) 66deg,
      rgb(126 218 148 / 88%) 104deg,
      rgb(208 182 108 / 20%) 148deg,
      rgb(208 182 108 / 20%) 196deg,
      rgb(255 216 106 / 96%) 228deg,
      rgb(148 232 162 / 90%) 272deg,
      rgb(208 182 108 / 20%) 320deg,
      rgb(208 182 108 / 20%) 360deg
    )`
    }
  },
  {
    id: 'rail',
    value: 'rail',
    width: 0.7,
    kind: 'rail',
    zh: '顶缘极光 · 工作细轨',
    shortZh: '顶轨',
    en: 'Top Rail · Working',
    shortEn: 'Rail',
    description: '空闲态静谧隐匿零干扰，聚焦微显，仅在 Agent 工作时于输入框顶缘浮现 2px 极光进动轨。',
    swatch: { light: '#4ea0c8', dark: '#7cd2f6' },
    border: {
      kind: 'rail',
      widthPx: 2,
      idleDurationSec: 12.0,
      focusDurationSec: 7.5,
      readyDurationSec: 5.0,
      workingDurationSec: 2.6,
      bloom: true,
      lightGradient: `linear-gradient(
      90deg,
      transparent 0%,
      rgb(72 146 238 / 88%) 28%,
      rgb(78 198 172 / 92%) 52%,
      rgb(156 134 238 / 86%) 76%,
      transparent 100%
    )`,
      darkGradient: `linear-gradient(
      90deg,
      transparent 0%,
      rgb(112 186 255 / 94%) 28%,
      rgb(112 228 198 / 96%) 52%,
      rgb(186 168 255 / 92%) 76%,
      transparent 100%
    )`
    }
  },
  {
    id: 'none',
    value: 'none',
    width: 0.8,
    kind: 'none',
    zh: '关闭流光 · 原生边框',
    shortZh: '关',
    en: 'Off · Native Border',
    shortEn: 'Off',
    description: '完全保留 Kettu 原生克制细框，不渲染任何额外流光层。',
    swatch: { light: '#cbd5e1', dark: '#334155' },
    border: {
      kind: 'none',
      widthPx: 2,
      idleDurationSec: 12.0,
      focusDurationSec: 8.0,
      readyDurationSec: 5.5,
      workingDurationSec: 3.4,
      bloom: true,
      lightGradient: 'none',
      darkGradient: 'none'
    }
  }
];

export const BUILTIN_BORDER_PACKS = STUDIO_BORDER_TOKEN_MAP.map((item) => ({
  id: item.id,
  slot: 'border',
  source: 'builtin',
  name: { 'zh-CN': item.zh, en: item.en },
  description: item.description,
  border: { ...item.border }
}));

export function getBuiltinBorderPack(id) {
  return BUILTIN_BORDER_PACKS.find((b) => b.id === id) || null;
}

export function getStudioBorderToken(id) {
  return STUDIO_BORDER_TOKEN_MAP.find((b) => b.id === id) || null;
}
