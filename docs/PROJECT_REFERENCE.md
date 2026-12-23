# 灵框 · 输入框动态微境（`si-shi-aura` v0.1.0）完整项目手册

> 本文档作为项目单一权威总览，系统汇总 v0.1.0 **五大正交独立视觉图层架构**、**全新 `1 + 5` 精品主题矩阵**、**插件与内置主题彻底解耦设计**、**Kettu 平台红线与工程避坑手册**，以及**日常开发、扩展与发布校验流程**。  
> 最后更新：2026-12-23（对应架构版本 `v0.1.0`：`schemaVersion: 2`，Kettu `marketplace_check` 0 错误 0 警告）。

---

## 目录

1. [项目定位与文档总索引](#1-项目定位与文档总索引)
2. [全新 `1 + 5` 精品主题矩阵一览](#2-全新-1--5-精品主题矩阵一览)
3. [五大正交视觉图层（+ 2 辅助槽）架构与素材全表](#3-五大正交视觉图层-2-辅助槽架构与素材全表)
4. [插件与主题彻底解耦架构（灵框服务台）](#4-插件与主题彻底解耦架构灵框服务台)
5. [项目注意事项、Kettu 平台红线与避坑手册](#5-项目注意事项kettu-平台红线与避坑手册)
6. [开发、扩展与发布校验速查](#6-开发扩展与发布校验速查)

---

## 1. 项目定位与文档总索引

### 核心设计铁律
- **100% 仅美化输入框**：严禁覆盖任何全局 Kettu Token（如 `bg-app`、`bg-surface`、`sidebar-*`、`message-*`），只作用于 `[data-kettu-region="composer"]` 及 Theme Home 实时预览模拟区 `.mx-tweak-stage .mx-tweak-mock__composer`。
- **五层正交独立叠加**：`① backdrop`、`② ambient`、`③ border`、`④ companion`、`⑤ perimeter` 各自拥有专属 DOM 节点/伪元素与独立 CSS Style Query 令牌通道，任意组合零冲突。
- **插件与主题彻底解耦**：内置主题的所有视觉配置 100% 收口至 Kettu Theme Home；插件设置页零“死开关”，插件侧边栏精确定位为「灵框服务台」与「第三方主题 CSS 导出器」。
- **零外部运行时依赖 / 零外链资源**：所有编解码器、静态景底、透明动态瓦片、立体覆顶/外围粒子 SVG、24 节气引擎与 4 态像素精灵均由纯 Node.js 生成，产物 100% 本地自包含，严格满足 WCAG ≥ 4.5:1 对比度与减动无障碍护栏。

### 配套文档索引
| 文档 | 用途 |
| :--- | :--- |
| [docs/PROJECT_REFERENCE.md](PROJECT_REFERENCE.md) | **本文**：v0.1.0 五层架构、1+5 主题矩阵、全量素材清单、Kettu 平台红线与工程注意事项 |
| [docs/USER_GUIDE.md](USER_GUIDE.md) | 零术语新手上手指导（如何启用、五层热切、叠加第三方主题） |
| [docs/TODO_AND_UX_NOTES.md](TODO_AND_UX_NOTES.md) | UX 体验复盘、v0.1.0 架构演进闭环记录与后续待办 |
| [docs/ARCHITECTURE.md](ARCHITECTURE.md) | 模块化架构 RFC、开源生态调研与可行性分析 |
| [docs/IMPLEMENTATION_AND_CUSTOMIZATION.md](IMPLEMENTATION_AND_CUSTOMIZATION.md) | 核心功能实现原理与自定义操作手册 |
| [docs/PACK_SPEC.md](PACK_SPEC.md) | `aura-pack.json` 素材包规范与 8 种外部格式导入说明 |
| [docs/COMPONENT_GALLERY.md](COMPONENT_GALLERY.md) | 单件图鉴与实现原理参考（离线页：[gallery/index.html](gallery/index.html)） |
| [OPEN_SOURCE_ASSETS_CATALOG.md](../OPEN_SOURCE_ASSETS_CATALOG.md) | 精选可一键导入的开源像素宠物、24 节气插画与图标素材清单 |

---

## 2. 全新 `1 + 5` 精品主题矩阵一览

配置源码见 [aura.config.json](../aura.config.json)（`schemaVersion: 2`），编译引擎位于 [src/core/compiler.mjs](../src/core/compiler.mjs)，编译产物位于 `dist/si-shi-aura/sh.kettu/themes/<slug>/`。

| # | 定位 | 主题 Slug | 中文名称 | 默认五层配置（①底纹 / ②框内动态 / ③边框流光 / ④精灵 / ⑤外围） | 色韵 / 图标 / 轮廓 | Theme Home 定制项 |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| **0** | **全能主主题** | `composer-studio` | **灵框 · 自由定制（五层混搭）** | `snowfield-frost` / `snowfall` / `ice-crystal` / `fox` / `snow-crown` | `kettu-native` / `sparkle-arrow` / `balanced` | **8/8 满配五层热切**：①底纹(12) + ②框内动态(8) + ③边框流光(7) + ④四态精灵(4) + ⑤外围粒子(6) + 动效节奏 + 底纹通透度 + 底纹柔焦模糊 |
| 1 | 精品预制 | `preset-winter-snow` | **灵框 · 冬日覆雪初霜** | `snowfield-frost` / `snowfall` / `ice-crystal` / `none` / `snow-crown` | `xiaoxue` / `sparkle-arrow` / `balanced` | 纯净微调（通透度 / 模糊 / 动效节奏 / 圆角） |
| 2 | 精品预制 | `preset-sakura-cloud` | **灵框 · 春樱微风小云宝** | `sakura-mist` / `sakura-fall` / `silk` / `cloud` / `sakura-eave` | `chunfen` / `kubai-line` / `capsule` | 纯净微调（通透度 / 模糊 / 动效节奏 / 圆角） |
| 3 | 精品预制 | `preset-rainy-fox` | **灵框 · 雨夜窗景像素狐** | `rainy-window` / `pixel-rain` / `comet-dual` / `fox` / `rain-eave` | `yushui` / `pixel-arrow` / `balanced` | 纯净微调（通透度 / 模糊 / 动效节奏 / 圆角） |
| 4 | 精品预制 | `preset-firefly-cat` | **灵框 · 夏夜流萤三花猫** | `firefly-meadow` / `firefly-glow` / `firefly-amber` / `cat` / `firefly-surround` | `xiazhi` / `pixel-arrow` / `capsule` | 纯净微调（通透度 / 模糊 / 动效节奏 / 圆角） |
| 5 | 精品预制 | `preset-antigravity-aurora` | **灵框 · Antigravity 极光流光** | `aurora-frost-glass` / `aurora-flow` / `antigravity` / `none` / `stardust-orbit` | `kettu-native` / `sparkle-arrow` / `balanced` | 纯净微调（通透度 / 模糊 / 动效节奏 / 圆角） |

> **矩阵收敛原则**：告别旧版 11 套重叠主题的挑选疲劳。需要自由混搭直接用 **`composer-studio`** 一页热切；需要开箱即用直接选 **5 套精品场景预制**；预制主题不再堆砌跨主题切换器，保持定制页干净克制。

---

## 3. 五大正交视觉图层（+ 2 辅助槽）架构与素材全表

所有插槽注册源码位于 [src/core/registry.mjs](../src/core/registry.mjs)（可通过 `node src/cli/aura.mjs list` 实时查询）。

### 五层 DOM 挂载与 `composer-studio` 零重载热切映射

| 图层 | 插槽 ID | DOM 挂载点 | `composer-studio` Option ID & Style Query Token |
| :-: | :--- | :--- | :--- |
| **①** | `backdrop` | 原生 `backgrounds.composer`（`.kettu-theme-bg`） | `backdrop-style`（12 选）→ 原生 `backgrounds.composer` Patch + `backdrop-scrim` / `backdrop-blur` |
| **②** | `ambient` | `.ui-ccc__write` 透明动态层 | `ambient-style`（8 选）→ `@container style(--composer-shadow: ...)` |
| **③** | `border` | `.ui-ccc__write::after`（`inset: 0; padding: 2px;`） | `border-style`（7 选）→ `@container style(--composer-border-width: ...)` |
| **④** | `companion` | `.ui-ccc__write::before`（自动给 `.ui-ccc__field` 留安全边距） | `companion-style`（4 选）→ `@container style(--composer-min: ...)` |
| **⑤** | `perimeter` | `.ui-ccc__body::before`（立体覆顶/肩角）+ `.ui-ccc::before`（上方粒子）+ `.ui-ccc::after`（两侧/360° 粒子环） | `perimeter-style`（6 选）→ `@container style(--composer-radius: ...)` |

### ① `backdrop`（底纹静态背景，内置 15 项可见注册素材）
源码见 [src/theme/backdrop-presets.mjs](../src/theme/backdrop-presets.mjs) 与 [src/theme/solar-backdrop-builder.mjs](../src/theme/solar-backdrop-builder.mjs)：
- **纯净底板（1）**：`none`（无静态底纹/纯净原底）
- **7 款主题静景与纸纹肌理 SVG（均接入 `composer-studio`）**：
  - `snowfield-frost`（冬日雪地冰晶：雪坡与六角霜花）
  - `sakura-mist`（春樱粉雾花影）
  - `rainy-window`（深夜雨窗微光散景）
  - `firefly-meadow`（夏夜草木微岚）
  - `aurora-frost-glass`（极光柔雾磨砂）
  - `washi-paper`（温润宣纸和纸纤维肌理）
  - `dot-matrix`（极简微点阵纸纹）
- **6 款二十四节气静底 SVG 引擎**（不加后缀自动跟随今日节气，亦可加 `-<term>` 如 `solar-shuimo-qingming` 固定）：
  - `solar-shuimo`（水墨山水四君子，接入 Studio）
  - `solar-jieqi-watercolor`（淡彩宣纸水彩，接入 Studio）
  - `solar-minimal-line`（极简角落细线留白，接入 Studio）
  - `solar-botanical`（植物学精致枝叶，接入 Studio）
  - `solar-jieqi-minimal`（极简几何剪影）
  - `solar-museum-scroll`（博物馆数字长卷展签）
- **内置素材包（1）**：`washi-linen`（[packs/builtin/washi-linen/aura-pack.json](../packs/builtin/washi-linen/aura-pack.json)）
- **外部导入**：支持任意 PNG / JPG / WebP / SVG / Lively Wallpaper。

### ② `ambient`（输入框内部动态背景，8 选，与①完全解耦叠加）
源码见 [src/theme/ambient-overlays.mjs](../src/theme/ambient-overlays.mjs)，生成 `240×140` 透明无缝矢量动态瓦片并叠加于 `.ui-ccc__write`：
- `snowfall`（漫天飘雪：框内双层景深落雪）
- `sakura-fall`（落樱缤纷：框内柔粉花瓣缓飘）
- `rain-drops`（细雨微澜：框内轻柔斜雨丝）
- `firefly-glow`（夏夜流萤：框内暖金微光浮游）
- `aurora-flow`（极光流雾：框内柔彩流光呼吸）
- `starlight`（星夜微闪：框内星芒轻盈闪烁）
- `pixel-rain`（像素细雨：框内复古像素雨点）
- `none`（关闭框内动态效果）
- *兼容支持*：内置旧版别名映射（`off`/`snow`/`rain`/`aurora-soft`/`pixel-sakura`/`firefly`/`pixel-star`）及用户导入的 GIF / WebP 动图。

### ③ `border`（边框状态流光，7 选，四态自动切换）
源码见 [src/theme/border-presets.mjs](../src/theme/border-presets.mjs)，随 `idle`（空闲慢呼吸）→ `typing`（聚焦输入提亮加速）→ `ready`（就绪待发凝聚）→ `working`（AI 工作高速流转）四态平滑变速：
- `ice-crystal`（冰晶极光流光）
- `comet-dual`（双彗星微光弧）
- `antigravity`（Antigravity 360° 四色流光环）
- `silk`（莫兰迪丝带柔光环）
- `firefly-amber`（流萤暖金呼吸环）
- `rail`（工作态顶缘极光轨：空闲隐匿、工作流转）
- `none`（关闭边框流光，保留原生细框）

### ④ `companion`（四态精灵宠物，4 选）
源码见 [src/theme/pixel-sprites.mjs](../src/theme/pixel-sprites.mjs)，20×15 矩阵 2× 整数放大至 `40×30` 透明 GIF89a（`disposal=2` 防残影），零 JS 纯 CSS `:has()` 四态驱动，自动给输入区留出安全内边距避让文字：
- `fox`（像素小狐狸：打盹 Zzz / 竖耳 / 冒星 / 敲电脑）
- `cat`（像素三花猫：蜷睡 / 眨眼 / 爱心 / 踩键盘冒火花）
- `cloud`（像素小云宝：漂浮打盹 / 微笑 / 微光 / 灵感闪电）
- `none`（无精灵，纯净输入区）

### ⑤ `perimeter`（输入框外围覆盖与外围粒子，全新第 5 层，6 选）
源码见 [src/theme/perimeter-presets.mjs](../src/theme/perimeter-presets.mjs)，严格挂载在 `.ui-ccc__write` 之外（`pointer-events: none`）：
- `snow-crown`（冬日覆雪落雪：立体多层厚雪覆顶与肩角 + 上方与左右两侧六角雪花飘落）
- `sakura-eave`（春樱覆檐飘瓣：框顶柔粉积瓣 + 上方与两侧飘樱）
- `firefly-surround`（夏夜四周流萤：框外上左右下 360° 萤火游弋）
- `rain-eave`（雨夜檐露滴落：框顶晶莹水珠 + 檐外细雨滴落）
- `stardust-orbit`（星尘光晕环绕：框外四周 360° 星芒轻盈悬浮闪烁）
- `none`（关闭外围覆盖与粒子）

### 辅助资产插槽 & 外部导入格式
- **`accent`（配色与节气色韵）**：`kettu-native`（原生中性色）+ 全部 24 节气传统低饱和色（`lichun`–`dahan`，见 [src/theme/palette/solar-terms.mjs](../src/theme/palette/solar-terms.mjs)）。
- **`icon`（发送按钮矢量图标）**：`sparkle-arrow`（星芒发送标）、`kubai-line`（线性圆角箭头）、`pixel-arrow`（像素箭头），或导入自定义 SVG（[src/theme/icon-presets.mjs](../src/theme/icon-presets.mjs)）。
- **8 种一键导入外部格式**（[src/importers/](../src/importers/)）：Aura Pack (`aura-pack.json`)、Aseprite JSON+PNG、PNG 精灵表（SpriteSheet）、VPet / 序列帧目录、VS Code Pets 多 GIF 目录（支持 `--slow` 无损降速）、Shimeji-ee ZIP、Lively Wallpaper 壁纸包、单张 GIF/PNG/JPG/WebP/SVG。

---

## 4. 插件与主题彻底解耦架构（灵框服务台）

源码见 [src/manifest.mjs](../src/manifest.mjs) 与 [src/runtime/index.mjs](../src/runtime/index.mjs)：

1. **内置主题视觉定制 100% 归属 Theme Home**：用户在 Kettu「市场 › 已安装 › 主题 › 定制」内完成所有五层实时热切与滑块微调，所见即所得、即时生效。
2. **插件设置页零“伪视觉开关”**：`plugin.json` 的 `settings` 仅保留 3 个立刻实时生效的服务配置：
   - `city`（观测位置 / 城市，默认 `auto`）
   - `statusLine`（启用实时节气与天象状态栏，默认 `true`）
   - `statusStyle`（状态栏表达风格：`minimal` 极简数据 / `poetic` 物候微笺）
3. **插件侧边栏「灵框服务台」5 大视图**：
   - `aura-pane`（灵框服务台）：实时 24 节气与定位天气监控、五层素材库资产统计、内置主题五层定制入口指路；
   - `aura-guide-view`（五层定制与素材导入指南）：`1 + 5` 主题矩阵说明、五层协同原理、斜杠命令与素材导入手册；
   - `aura-export-form`（第三方主题 CSS 导出器）→ `aura-css-view`（第三方主题叠加 CSS 代码）：专门面向 Wisteria Mist / Nord 等第三方全局主题用户，导出纯 CSS 叠加代码并附带五层 CLI `compose` 命令；
   - `aura-city-form`（观测城市与定位设置）：切换自动定位或手动指定城市，立刻刷新天气与状态栏。
4. **预生成即拷即用叠加 CSS**：构建产物同步输出至 `dist/overlays-css/`（`00-mix-golden-combo.css`、`01-winter-snow-crown-5layer.css`、`02-antigravity-aurora-5layer.css`、`03-sakura-breeze-5layer.css`、`04-firefly-surround-5layer.css`、`05-rainy-eave-5layer.css`、`pure-live.css`）。

---

## 5. 项目注意事项、Kettu 平台红线与避坑手册

以下条目均在 Kettu 真机与官方 `marketplace_check` 中实测验证，后续改动**务必严格遵守**：

### ① 插件包体积与文件数硬上限（Kettu Marketplace 限制）
- Kettu 插件总配额为 **`400` 文件 / `10.0 MB`**。
- v0.1.0 通过收敛至 `1 + 5` 主题矩阵并采用轻量矢量 SVG 静态景底、透明动态瓦片与外围粒子表，大幅降低包体与文件数冗余；新增自定义 Profile 或导入大体积 GIF/图片包时仍需留意配额上限。

### ② `theme.json` Schema 强约束
- **`backgrounds.<region>.position` 仅允许 9 个固定枚举值**：`'center' | 'top' | 'bottom' | 'left' | 'right' | 'top left' | 'top right' | 'bottom left' | 'bottom right'`。严禁写 `'right center'` 等非标双关键字，否则 Kettu 真机会直接跳过该主题（[scripts/validate.mjs](../scripts/validate.mjs) 已设 `ALLOWED_BG_POSITIONS` 强校验）。
- **`options` 最多 8 项，单个 `choice` 选项最多 12 个 `choices`**。`composer-studio` 恰好使用 8/8 选项且 `backdrop-style` 精确控制在 12 选以内。
- **`tokens.composer-border-width` 必须 ≥ `0.5`**（允许区间 `[0.5, 4]`）：低于 `0.5`（例如 `0.45`）会导致 Kettu 主题加载器静默跳过该主题（[scripts/validate.mjs](../scripts/validate.mjs) 已加入范围强校验）。
- **`tokens.motion-easing` 仅接受 Kettu 内置预设枚举**：严禁在 `options[].choices[].patch.tokens.motion-easing` 中写入自定义参数 `cubic-bezier(...)`，否则会被 Kettu 跳过；第⑤层 `perimeter` 统一使用整数型 `tokens.composer-radius`（`16–21px`）驱动 `@container style(--composer-radius: ...)`。

### ③ `plugin.json` 清单与图标白名单限制
- Kettu 插件视图/动作的 `icon` **不支持 `'book'`**；请只使用白名单图标：`sparkles`、`star`、`settings`、`code`、`globe`、`reload`、`check`、`tool`。
- `description` 与 `locales.en.description` 须保持简洁单行长度，避免 `marketplace_check` 告警。

### ④ `theme.css` 安全白名单与合法能力边界
- Kettu `theme-css.ts`（基于 `css-tree` AST）：
  - **允许**：`@property`、`@container style(...)`、`@keyframes`、`@media`、`:has()`、包内相对路径 `url('assets/...')`、`content: ''`。
  - **禁止**：任何外部 HTTP/HTTPS URL、`@import`、非空文本 `content: "abc"`、`javascript:` / `data:` 脚本、SVG 内联 `<script>` / `<foreignObject>` / `on*` 事件属性。

### ⑤ Kettu 输入框 DOM 结构与三大经典视觉坑
1. **背景被原生不透明层挡住（透底桥接）**：
   - `.ui-ccc__body` 必须透底（`background: transparent`），才能透出原生 `.kettu-theme-bg`（第①层）；同时避免在 `.ui-ccc__write` 上叠加过高不透明白底造成二次洗白。
2. **边框流光被 `overflow: hidden` 裁切隐身**：
   - 第③层流光环 `.ui-ccc__write::after` **必须使用 `inset: 0; padding: 2px; border-radius: var(--composer-radius, 18px);`**，切勿写 `inset: -1px`，否则会被裁切至浅色模式下肉眼几乎不可见。
3. **第⑤层外围覆顶与四周粒子被父容器裁切**：
   - 启用第⑤层 `perimeter` 时，必须在 `[data-kettu-region='composer']`、`.ui-ccc`、`.ui-ccc > .ui-ccc__body` 上显式声明 `overflow: visible`，而 `.ui-ccc__write` 内部保持裁切圆角；且所有外围伪元素必须设置 `pointer-events: none`，绝不拦截点击事件。

### ⑥ Theme Home 实时预览镜像机制
- Kettu 仅对**当前正在使用的主题**注入 `theme.css`。启用某灵框主题后，Theme Home 顶部预览框（`.mx-tweak-stage .mx-tweak-mock__composer`）会同步渲染五层效果；新增 CSS 规则时须同时覆盖真实选择器与 `.mx-tweak-stage .mx-tweak-mock__composer`。

### ⑦ WCAG ≥ 4.5:1 最坏遮罩校验与「反向对比度补偿」原则
- Kettu 对 `backgrounds.composer` 做最坏底色假设，浅色默认 `overlayOpacity >= 0.58`（配 `#ffffff`）、深色 `>= 0.68`（配 `#1e2026`）才能稳定通过 ≥ 4.5:1 校验。
- 因为浅色仅 ~42% 原始色彩穿透遮罩，绘制第①层浅色底图 SVG 时需做**反向对比度强化**，使其穿过遮罩后呈现清晰而柔和的观感。
- **切勿为了消除 Theme Home 针对未设全局色的黄色提示条而写入全局颜色 Token**，否则会破坏「100% 保持 Kettu 原生界面」的核心铁律。

### ⑧ 受保护信任面与无障碍护栏
- 权限审批、安装确认、密钥输入等受保护弹窗位于独立 Shadow DOM，永远免疫 `theme.css`。
- 所有动画 CSS 必须保留 `@media (prefers-reduced-motion: reduce)`、`:root[data-reduce-motion='always']` 与 `:root[data-motion-none]` 的零动画回退规则。

### ⑨ Windows 环境与多会话协作
- Windows PowerShell 5.1 中使用 `;` 和 `$LASTEXITCODE` 链式执行命令，勿使用 bash 的 `&&`。
- 修改 [aura.config.json](../aura.config.json) 或 [src/core/compiler.mjs](../src/core/compiler.mjs) 前先确认现有 `composer-studio` 与 5 套 `preset-*` 结构，避免误覆盖。

---

## 6. 开发、扩展与发布校验速查

### 常用开发命令
```powershell
# 在项目根目录下执行

# 1. 查看五层 (+ 辅助槽) 素材清单与 1+5 主题矩阵
node src/cli/aura.mjs list
node src/cli/aura.mjs profiles

# 2. 导入外部开源素材包（8 种格式自动嗅探）
node src/cli/aura.mjs import <路径或ZIP> --id=<pack-id> [--slot=backdrop|ambient|border|companion|perimeter|icon] [--slow=1.5]

# 3. 自由混搭五层生成新主题预设并自动重构建
node src/cli/aura.mjs compose <slug> --name="灵框 · 自定义名" --backdrop=... --ambient=... --border=... --companion=... --perimeter=... [--accent=...] [--icon=...]

# 4. 同步当前位置实时天气与今日 24 节气并重构建
npm run sync
```

### 发布前必跑校验流程
```powershell
# Step 1: 全量构建（生成 1+5 主题 + 高清双模预览图 + 叠加 CSS + QuickJS 插件包）
node scripts/build.mjs

# Step 2: 全链路自动化校验（0 全局覆盖、五层正交与 Style Query 校验、WCAG 对比度、8 种导入器、QuickJS 沙箱）
if ($LASTEXITCODE -eq 0) { node scripts/validate.mjs }

# Step 3: 真实 DOM 视觉渲染截图验证
if ($LASTEXITCODE -eq 0) { node scripts/verify-dom-visual.mjs }
```
- **Step 4**：在 Kettu 中调用官方 `marketplace_check` 检查 `<repo>/dist/si-shi-aura`，确认 **0 错误、0 警告** 且文件数 `≤ 400`、体积 `≤ 10.0 MB`。
- **Step 5**：在 Kettu **已安装 → 插件 → 灵框 · 输入框动态微境** 点击 **重新加载**，验收 `composer-studio` 五层独立热切、5 套预制主题及「灵框服务台」导出流程。
