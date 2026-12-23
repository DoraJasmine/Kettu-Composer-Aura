# 2. 实现方法

> 本文档说明项目各核心模块与五大图层的底层技术实现原理。  
> 文档导航：[README](../README.md) · [01 本项目架构](./01-ARCHITECTURE.md) · **02 实现方法** · [03 自定义指导](./03-CUSTOMIZATION.md) · [04 相关规范](./04-SPECIFICATIONS.md) · [05 注意事项](./05-PRECAUTIONS.md)

---

## 2.1 DOM 作用域隔离与透底桥接

- **实现文件**：[src/core/compiler.mjs](../src/core/compiler.mjs)、[src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs)
- **零全局色槽覆写**：`theme.json` 中 `light.colors` 与 `dark.colors` 仅声明 `composer-bg`、`composer-tray-bg`、`composer-border`、`composer-fg`、`composer-send-bg`、`composer-send-fg` 这 6 个输入框专属色槽，绝不声明全局色或全局字体。
- **透底桥接**：Kettu 生产 DOM 结构为：
  ```text
  [data-kettu-region="composer"]
    ├── .kettu-theme-bg (z: -1, 承载原生 backgrounds.composer + 柔雾遮罩)
    └── .ui-ccc
          └── .ui-ccc__body (原生默认不透明，会遮住底层背景)
                ├── .ui-ccc__write (输入主体卡片)
                │     └── .ui-ccc__field (文本编辑区)
                └── .ui-ccc__foot (底部状态行)
  ```
  通过 `:has(> .kettu-theme-bg)` 将 `.ui-ccc__body` 背景置透明，再对 `.ui-ccc__write` 施加 `color-mix(in srgb, var(--composer-bg) ..., transparent)` 轻磨砂半透明底，使第①层底纹既清晰透出，又在聚焦输入时自动微增不透明度保证文字高对比。
- **Theme Home 实时预览镜像**：Kettu 仅对当前启用主题注入 `theme.css`。所有图层样式均同时匹配真实选择器 `[data-kettu-region='composer'] ...` 与 Theme Home 预览区 `.mx-tweak-stage .mx-tweak-mock__composer ...`，实现调整选项即刻所见即所得。

---

## 2.2 五大正交视觉图层的实现原理

### ① 底纹静态背景（`backdrop`）
- **实现文件**：[src/theme/backdrop-presets.mjs](../src/theme/backdrop-presets.mjs)、[src/theme/solar-backdrop-builder.mjs](../src/theme/solar-backdrop-builder.mjs)
- **渲染方式**：离线生成明暗双版轻量化静态 SVG（如 `snowfield-frost` 雪坡与六角霜花、`sakura-mist` 垂樱粉雾、`rainy-window` 雨窗散景、`firefly-meadow` 夏夜草影、`aurora-frost-glass` 极光磨砂、`washi-paper` 和纸纤维、`dot-matrix` 微点阵，以及 6 套 24 节气水墨/水彩/细线/植物静底），写入 `assets/backgrounds/` 并挂载至 Kettu 原生 `backgrounds.composer`。
- **原生滑块联动**：直接对接 Kettu 原生 `backgrounds.composer.overlayOpacity`（底纹通透度）与 `backgrounds.composer.blur`（柔焦模糊 `0–8px`）。针对浅色模式默认 `0.58` 白色遮罩，绘制浅色底图时采用**反向对比度补偿**以保证穿过遮罩后层次清晰柔和。

### ② 框内动态背景（`ambient`）
- **实现文件**：[src/theme/ambient-overlays.mjs](../src/theme/ambient-overlays.mjs)
- **与①彻底解耦**：生成 `240×140` 无缝可平铺的 **100% 透明底矢量 SVG 粒子瓦片**（`snowfall`、`sakura-fall`、`rain-drops`、`firefly-glow`、`aurora-flow`、`starlight`、`pixel-rain`），通过多背景层 `background-image` + 错速 `@keyframes` 视差平铺叠加在 `.ui-ccc__write` 上，绝不覆盖底下的第①层静态底图。
- **外部 GIF 兼容**：导入外部动态 GIF 作为 `ambient` 时，由 `gif-codec.mjs` 无损重定时降速并挂载至资源目录。

### ③ 边框状态流光（`border`）
- **实现文件**：[src/theme/border-presets.mjs](../src/theme/border-presets.mjs)、[src/theme/overlay/studio-css.mjs](../src/theme/overlay/studio-css.mjs)、[src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs)
- **Houdini `@property` + 镂空遮罩**：
  1. 注册 `@property --ca-beam-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }`，使 `conic-gradient(from var(--ca-beam-angle), ...)` 由 GPU 丝滑旋转补间。
  2. 挂载于 `.ui-ccc__write::after`，严格使用 `inset: 0; padding: 2px; border-radius: var(--composer-radius, 18px);` 配合两层 `mask-composite: exclude`（`-webkit-mask-composite: xor`）仅镂空保留 2px 边框环，避免被父容器裁切。
  3. **四态自动变速**：
     - **Idle（空闲）**：慢速轻呼吸（`~10.5s–12s/圈`）
     - **Typing（输入）**：`:focus-within` 提亮并加速（`~6.8s–8s/圈`）
     - **Ready（待发）**：`:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop]))` 凝聚增亮（`~4.8s–5.8s/圈`）
     - **Working（AI 工作）**：`:has([data-kettu-slot='composer-send'][data-stop])` 或 `[aria-busy='true']` 高速流转（`~2.6s–3.4s/圈`）

### ④ 四态精灵宠物（`companion`）
- **实现文件**：[src/theme/pixel-sprites.mjs](../src/theme/pixel-sprites.mjs)
- **透明防残影像素 GIF**：以 `20×15` 字符像素画矩阵定义 `fox` / `cat` / `cloud` × 4 态帧，整数 2× 放大至 `40×30`，使用透明色索引 + **`disposal = 2`（绘制下帧前清空上一帧，彻底杜绝残影）** 编码为本地 `GIF89a`。
- **零 JS 纯 CSS 状态机**：挂载于 `.ui-ccc__write::before`（`image-rendering: pixelated`），利用 4 条 `:has()` 规则自动在 `*-idle.gif`、`*-typing.gif`、`*-ready.gif`、`*-working.gif` 间切换，并自动为 `.ui-ccc__field` 增加 `padding-right`（或 `top-left` 时 `padding-left`）防止遮挡输入文字。

### ⑤ 框外覆盖与多方位外围粒子（`perimeter`）
- **实现文件**：[src/theme/perimeter-presets.mjs](../src/theme/perimeter-presets.mjs)
- **三伪元素框外分层**（全部 `pointer-events: none`，并在 `[data-kettu-region='composer']`、`.ui-ccc`、`.ui-ccc__body` 显式放开 `overflow: visible`）：
  - **立体覆顶 / 肩角帽**：`.ui-ccc__body::before`（如 `snow-crown` 多层高光阴影立体厚雪、`sakura-eave` 粉樱积瓣、`rain-eave` 檐边露珠）；
  - **上方外围粒子**：`.ui-ccc::before`（如上方飘落六角雪花、春樱、细雨）；
  - **两侧 / 360° 四周粒子环**：`.ui-ccc::after`（如左右两侧飘雪、或 `firefly-surround` / `stardust-orbit` 的上左右下 360° 全外围粒子环绕）。

---

## 2.3 单主题五层零重载热切机制（`composer-studio`）

Kettu Theme Format 2 允许单个主题最多声明 8 个 `options`，其中更改 `tokens` 会实时更新 CSS 自定义属性，无需重载页面。`composer-studio` 将 5 个独立图层映射到互不冲突的原生合法 Token，并由 [src/theme/overlay/studio-css.mjs](../src/theme/overlay/studio-css.mjs) 中的 CSS Style Queries（`@container style(...)`）实时响应：

| Option 序号 | Option ID | 驱动目标 Token / 字段 | 合法取值范围 |
| :-: | :--- | :--- | :--- |
| 1 | `backdrop-style` | 原生 `light/dark.backgrounds.composer` | 12 选（7 静景 + 4 节气 + 无） |
| 2 | `ambient-style` | `tokens.composer-shadow` | 7 组微区分阴影值 + `none` |
| 3 | `border-style` | `tokens.composer-border-width` | `0.5` / `0.55` / `0.6` / `0.65` / `0.7` / `0.75` / `0.8` |
| 4 | `companion-style` | `tokens.composer-min` | `56` / `57` / `58` / `59`（px） |
| 5 | `perimeter-style` | `tokens.composer-radius` | 整数 `16` / `17` / `18` / `19` / `20` / `21`（px） |
| 6 | `motion-feel` | `tokens.motion-scale` + `tokens.motion-none` | 4 档动效节奏 / 静止 |
| 7 | `backdrop-scrim` | `backgrounds.composer.overlayOpacity` | `0.42–0.86`（步进 `0.04`） |
| 8 | `backdrop-blur` | `backgrounds.composer.blur` | `0–8px`（步进 `1px`） |

---

## 2.4 零依赖编解码器、8 大导入器与 QuickJS 打包管线

- **纯 Node 编解码三件套**（仅依赖内置 `node:zlib`）：
  - [png-codec.mjs](../src/core/codecs/png-codec.mjs)：支持 8-bit 灰度/RGB/PLTE+tRNS/RGBA 解码、裁切与最近邻/双线性缩放；
  - [gif-codec.mjs](../src/core/codecs/gif-codec.mjs)：≤ 255 色像素画 100% 无损编码透明 `GIF89a`（附 `NETSCAPE2.0` 无限循环块），全彩图自动 5-5-5 量化，并提供 `retimeGifLossless` 无损改写帧延迟降速；
  - [zip-codec.mjs](../src/core/codecs/zip-codec.mjs)：STORE/DEFLATE 解压，内置路径穿越（Zip-Slip）与解压体积炸弹防护。
- **QuickJS 运行时打包**（[scripts/build.mjs](../scripts/build.mjs)）：按拓扑顺序拼接 `src/theme/overlay/additive-css.mjs` 与 `src/runtime/*`（剥离 ESM `import`/`export` 并注入静态资产盘点快照），生成单文件 IIFE `dist/si-shi-aura/sh.kettu/main.js`，无 Node 内置模块依赖，可在 Kettu QuickJS 沙箱中直接运行。
- **实时 24 节气与定位天气**（[src/runtime/modules/solar-term.mjs](../src/runtime/modules/solar-term.mjs)、[weather.mjs](../src/runtime/modules/weather.mjs)、[src/sync/sync-theme.mjs](../src/sync/sync-theme.mjs)）：
  - 按天文太阳视黄经实时计算当前节气与三候物候诗签（纯本地离线可用）；
  - 通过免 Key 接口 `get.geojs.io` + `api.open-meteo.com` 获取实时位置与天气，离线或受限时自动降级为纯本地节气模式。
- **第三方主题无损叠加**：
  - 实时导出：插件侧边栏「第三方主题 CSS 导出器」动态调用 `generateAdditiveComposerCss` 生成纯 CSS；
  - 预编译产物：构建同步输出 `dist/overlays-css/*.css`；
  - CLI 打包：[src/overlay/apply-overlay.mjs](../src/overlay/apply-overlay.mjs) 可保留原主题全部配色、字体与原 `theme.css`，无损合并输入框动效输出为新的 Format 2 主题包。
