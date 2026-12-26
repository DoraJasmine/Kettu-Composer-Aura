# 2. 实现方法

> 本文档说明项目各核心模块与五大图层的底层技术实现原理。  
> 文档导航：[README](../README.md) · [01 本项目架构](./01-ARCHITECTURE.md) · **02 实现方法** · [03 自定义指导](./03-CUSTOMIZATION.md) · [04 相关规范](./04-SPECIFICATIONS.md) · [05 注意事项](./05-PRECAUTIONS.md)

---

## 2.1 DOM 作用域隔离与 0 对比度警告背景栈

- **实现文件**：[src/core/compiler.mjs](../src/core/compiler.mjs)、[src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs)
- **零全局色槽覆写**：`theme.json` 中 `light.colors` 与 `dark.colors` 仅声明 `composer-bg`、`composer-tray-bg`、`composer-border`、`composer-fg`、`composer-send-bg`、`composer-send-fg` 6 个输入框专属色槽，绝不覆盖全局界面色或字体。
- **零 `backgrounds.composer` 正交背景栈**：
  - Kettu Theme Home 会对 `theme.json` 中的 `backgrounds.*` 执行全页最坏底色对比度扫描（会误伤 25+ 全局 UI 色槽）。
  - 本项目在所有内置主题与 `apply-overlay.mjs` 中**统一省略 `backgrounds.composer`**，改用挂在 `.ui-ccc__write`（与 Theme Home `.mx-tweak-mock__composer`）上的正交 CSS 变量多层背景栈：
    - `--ca-fade-veil`：背景栈顶层 C3 融底渐隐蒙层（不遮罩文字与发送按钮），让底纹与框内动态自然溶入同色基底；
    - `--ca-l1-img`：承载第①层静态底纹；
    - `--ca-l2-img-a` / `--ca-l2-img-b`：承载第②层双层视差透明动态瓦片。
  - 整卡同色融底（C3）：`.ui-ccc > .ui-ccc__body` 与 `.ui-ccc__write` 保持纯同色（`--composer-bg`），`.ui-ccc__foot` 透明落底（零虚线、零灰条断层），且绝不改动 `--composer-tray-bg`（保留第⑤层 1-bit 信号）。
  - 结果：**0 Theme Home 对比度警告**，同时第①层与第②层互不覆盖、各自独立动画。

---

## 2.2 五大独立视觉图层的实现原理

### ① 静态底纹（`backdrop`）
- **实现文件**：[src/theme/backdrop-presets.mjs](../src/theme/backdrop-presets.mjs)、[src/theme/solar-backdrop-builder.mjs](../src/theme/solar-backdrop-builder.mjs)
- **渲染方式**：离线生成明暗双版轻量化静态 SVG（7 款场景静底 + 4 款四季常青东方画卷：**春分·淡彩垂柳**、**夏至·留白荷墨**、**霜降·丹枫枝影**、**冬至·寒梅细线**，不再按构建当天冻结单一节气），挂载至 `--ca-l1-img`。

### ② 框内动态（`ambient`）
- **实现文件**：[src/theme/ambient-overlays.mjs](../src/theme/ambient-overlays.mjs)
- **与①彻底解耦**：生成 `280×150` 无缝可平铺的 **100% 透明底极简矢量 SVG 粒子瓦片**，拆分为近景主形（`inner-*-light/dark.svg`）与极稀疏远景微粒（`inner-*-far-light/dark.svg`），通过 `--ca-l2-img-a` / `--ca-l2-img-b` 错速 `@keyframes` 视差平铺叠加在 `.ui-ccc__write` 上，做到清晰可见且通透留白、不干扰打字阅读。

### ③ 边框状态流光（`border`）
- **实现文件**：[src/theme/border-presets.mjs](../src/theme/border-presets.mjs)、[src/theme/overlay/studio-css.mjs](../src/theme/overlay/studio-css.mjs)
- **Houdini `@property` + 镂空遮罩**：
  1. 注册 `@property --ca-beam-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }` 驱动 `conic-gradient` 丝滑旋转。
  2. 挂载于 `.ui-ccc > .ui-ccc__body::after`（`inset: 0; padding: 1.5px; border-radius: var(--composer-radius, 18px);` + `mask-composite: exclude`），整卡一体包裹输入区与底部 `.ui-ccc__foot`，同时将原生边框设为 `border-color: transparent` 消除双线重影。
  3. **四态纯 CSS 状态机**（零 JS 监听）：
     - **Idle（空闲）**：慢速柔光（`~10.5s–12s/圈`）
     - **Typing（输入）**：`:focus-within` 提亮加速（`~6.8s–8s/圈`）
     - **Ready（待发）**：`:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop]))` 凝聚增亮（`~4.8s–5.8s/圈`）
     - **Working（AI 工作）**：`:has([data-kettu-slot='composer-send'][data-stop])` 或 `[aria-busy='true']` 高速流转（`~2.6s–3.4s/圈`）

### ④ 四态精灵（`companion`）
- **实现文件**：[src/theme/pixel-sprites.mjs](../src/theme/pixel-sprites.mjs)
- **透明防残影像素 GIF**：`20×15` 像素画 2× 整数放大至 `40×30`，透明色索引 + **`disposal = 2`** 编码为本地 `GIF89a`。
- **纯 CSS 四态切换**：挂载于 `.ui-ccc__write::before`（`image-rendering: pixelated`），自动为 `.ui-ccc__field` 留出文字安全内边距。

### ⑤ 框外覆顶与多方位粒子（`perimeter`）
- **实现文件**：[src/theme/perimeter-presets.mjs](../src/theme/perimeter-presets.mjs)
- **三伪元素框外分层**（全部 `pointer-events: none`，并在外层容器放开 `overflow: visible`）：
  - **立体覆顶**：`.ui-ccc > .ui-ccc__body::before`（`left/right: var(--composer-radius, 18px); top: -15px; height: 24px;` 精确对齐圆角直边切点，并在 `[data-kettu-slot='composer-tray'][data-open]` 展开时自动隐藏）；
  - **上方外围粒子**：`[data-kettu-region='composer']::before`（`z-index: 0`，位于整个 composer 区域顶缘上方，自然避让内部横幅）；
  - **两侧 / 360° 四周粒子**：`.ui-ccc::after`（左右双翼或 360° 镂空环带，并在 `.mx-tweak-stage` 预览舞台完整镜像）。

---

## 2.3 1-bit 亚像素信令通道（零几何抖动 · 8/8 项全热切）

Kettu Theme Format 2 允许单个主题声明最多 **8 个 `options`**。为了让 5 个视觉图层与色韵、节奏、圆角 100% 互不干扰，本项目采用**肉眼零色差（1-bit 亚像素）的颜色 Token** 作为 `@container style(...)` 信号通道，彻底释放 `--composer-min` 与 `--composer-radius`：

| 序号 | Option ID | 驱动目标 Token | 副作用 / 对比度影响 |
| :-: | :--- | :--- | :--- |
| 0 | `scene-preset` | 一次性下发 5 项氛围通道（6 套纯粹氛围，不写小宠物） | 一键切换整套氛围 |
| 1 | `ambient-style` | `随场景 (patch:{})` + `colors.composer-send-fg`（8 组 1-bit 近白/墨黑） | 0 色差 · 释放原生 `composer-shadow` |
| 2 | `backdrop-style` | `随场景 (patch:{})` + `colors.composer-bg`（11 组 1-bit 近白/深灰） | 0 色差 · 0 对比度警告 |
| 3 | `border-style` | `随场景 (patch:{})` + `tokens.composer-border-width`（`0.5–0.8px`） | 原生边框透明隐藏，0 视觉影响 |
| 4 | `perimeter-style` | `随场景 (patch:{})` + `colors.composer-tray-bg`（6 组 1-bit） | 0 色差，**0 圆角跳变** |
| 5 | `accent-style` | `随场景 (patch:{})` + `colors.composer-send-bg/border`（8 色，不覆写 `composer-send-fg`） | 真实可见配色，全部 ≥ 4.5:1 WCAG |
| 6 | `companion-style` | 独立直选 `colors.composer-fg`（4 组 1-bit） | 对比度 ≥ 13.4:1，**0 高度跳动** |
| 7 | `motion-speed` | `range` 滑块绑定 `tokens.motion-scale`（`0x–2.5x`，步长 `0.25x`） | 右拖加速（10 倍范围），`0x` 自动暂停动画 |

5 套场景预制复用同一套 `composer-fg` 与 `composer-tray-bg` 1-bit 通道，提供「四态精灵陪伴」「框外覆顶与粒子」「动效节奏」「输入框圆角」4 项纯净微调。

---

## 2.4 独立主题打包、零依赖编解码器与配套工具链

- **独立主主题打包**（[scripts/build.mjs](../scripts/build.mjs)）：`npm run build:theme` 直接编译 `dist/themes/composer-studio/`（纯静态，含 960×540 明/暗预览图、ASCII 规范名 `theme.json` 及中英双语 `.kettu/listing.json`），零脚本、零权限。
- **纯 Node 编解码三件套**（仅依赖内置 `node:zlib`）：
  - [png-codec.mjs](../src/core/codecs/png-codec.mjs)：PNG 解码、裁切、缩放与编码；
  - [gif-codec.mjs](../src/core/codecs/gif-codec.mjs)：透明 `GIF89a`（`NETSCAPE2.0` + `disposal=2`）编码与无损帧延迟降速；
  - [zip-codec.mjs](../src/core/codecs/zip-codec.mjs)：STORE/DEFLATE 解压，内置 Zip-Slip 与解压炸弹防护。
- **次要配套：离线 QuickJS 叠加工作台打包**（[scripts/build.mjs](../scripts/build.mjs)）：将 `additive-css.mjs` + `runtime/modules/interaction.mjs` + `runtime/modules/preview-svg.mjs` + `runtime/index.mjs` 打包为单文件 IIFE `dist/composer-aura/sh.kettu/main.js`，零网络调用、零会话调用、零外部依赖。
- **次要配套：统一第三方无损叠加**（[src/overlay/apply-overlay.mjs](../src/overlay/apply-overlay.mjs)）：与主主题共享同一套 5 层资产与 `--ca-l1-img` 挂载机制，完整保留第三方主题原 `theme.json` 配色与原 `theme.css`。
