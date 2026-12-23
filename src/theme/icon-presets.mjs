/**
 * Extensible Composer Icon Registry (Slot 6: `icon`)
 *
 * Includes:
 *  - kubai-line    : 24px rounded-stroke linear arrow (Kubai Line style)
 *  - pixel-arrow   : Crisp 24px pixel-art send arrow (inspired by Pixelarticons MIT)
 *  - sparkle-arrow : Antigravity-inspired minimal 4-point star + upward send cue
 */
import { buildSendIconSvg } from './assets-builder.mjs';

export function buildPixelSendIconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" shape-rendering="crispEdges">
  <rect x="11" y="4" width="2" height="2"/>
  <rect x="9" y="6" width="6" height="2"/>
  <rect x="7" y="8" width="4" height="2"/>
  <rect x="13" y="8" width="4" height="2"/>
  <rect x="5" y="10" width="3" height="2"/>
  <rect x="16" y="10" width="3" height="2"/>
  <rect x="11" y="8" width="2" height="12"/>
</svg>
`;
}

export function buildSparkleSendIconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 19V6.2" />
  <path d="M7.2 10.8L12 6l4.8 4.8" />
  <path d="M18.2 4.8l.45 1.35 1.35.45-1.35.45-.45 1.35-.45-1.35-1.35-.45 1.35-.45z" fill="currentColor" stroke="none" />
</svg>
`;
}

export const BUILTIN_ICON_PACKS = [
  {
    id: 'kubai-line',
    slot: 'icon',
    source: 'builtin',
    name: { 'zh-CN': '线性圆角发送标（Kubai Line）', en: 'Kubai Line Arrow' },
    description: '24px 圆角等宽线性图标，现代克制。',
    renderSvg: () => buildSendIconSvg()
  },
  {
    id: 'pixel-arrow',
    slot: 'icon',
    source: 'builtin',
    name: { 'zh-CN': '像素风发送箭头', en: 'Pixel Art Arrow' },
    description: '锐利像素格发送箭头，与四态像素精灵绝配。',
    renderSvg: () => buildPixelSendIconSvg()
  },
  {
    id: 'sparkle-arrow',
    slot: 'icon',
    source: 'builtin',
    name: { 'zh-CN': '星芒发送标（Antigravity 韵味）', en: 'Sparkle Up Arrow' },
    description: '线性上箭头点缀一枚极简四角星芒。',
    renderSvg: () => buildSparkleSendIconSvg()
  }
];

export function getBuiltinIconPack(id) {
  return BUILTIN_ICON_PACKS.find((p) => p.id === id) || BUILTIN_ICON_PACKS[0];
}
