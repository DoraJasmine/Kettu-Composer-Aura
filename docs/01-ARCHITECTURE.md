# 1. 本项目架构

> 适用版本：`Kettu-Composer-Aura` / `composer-aura` `v0.1.4`（`schemaVersion: 2`）  
> 文档导航：[README](../README.md) · **01 本项目架构** · [02 实现方法](./02-IMPLEMENTATION.md) · [03 自定义指导](./03-CUSTOMIZATION.md) · [04 相关规范](./04-SPECIFICATIONS.md) · [05 注意事项](./05-PRECAUTIONS.md)

---

## 1.1 产品定位与四条核心铁律

**Composer Aura Studio（灵框）** 以 **Kettu 市场独立主题**（`dist/themes/composer-studio`）为主项目，提供一套纯粹的底部输入框五层视觉引擎；同时以**零权限叠加工作台插件**（`dist/composer-aura`）与**开源素材导入 CLI**作为次要配套生态，服务三条互不干扰的用户路径，坚持四条工程铁律：

1. **100% 仅美化底部输入框**：视觉样式严格限定在 `[data-kettu-region="composer"]`（及 Theme Home 预览区 `.mx-tweak-stage .mx-tweak-mock__composer`），绝不覆写任何全局 UI 颜色、字体、侧边栏、消息流或状态栏。
2. **主主题纯静态零打扰 · 配套插件零权限纯离线**：独立主主题 `Composer Aura Studio` 不含任何脚本、零权限、零侧栏入口；次要配套插件（[src/manifest.mjs](../src/manifest.mjs)）同样坚持 **0 项网络/定位/会话权限、0 项后台事件监听、0 项冗余设置、0 状态栏占用**，仅按 Kettu `action.run` 规范保留 1 个按需打开的「灵框叠加工作台」面板入口（`aura-toolkit-preview` `pane: true`）。
3. **五大独立视觉图层 + 零几何抖动**：底纹静态背景、框内动态效果、边框状态流光、四态精灵宠物、框外覆盖与多方位粒子各自拥有专属挂载点与 1-bit 亚像素热切通道，可自由叠加、零重载切换、零对比度警告。
4. **纯 Node.js 零 npm 依赖**：所有 PNG / GIF89a / ZIP 编解码器、静态景底、透明动态瓦片、外围粒子表与像素精灵均由纯 Node.js（`>= 18`）离线生成，产物本地自包含、无外链。

---

## 1.2 三条清晰的用户旅程与双层架构

```mermaid
flowchart LR
    subgraph Local["本地编译层（纯 Node.js，零 npm 依赖）"]
        IMP["8 种素材导入器<br/>src/importers/* + src/core/codecs/*"] --> REG["5+2 插槽注册表<br/>src/core/registry.mjs"]
        CFG["aura.config.json (内置)<br/>+ aura.user.json (个人)"] --> CMP["五层主题编译器<br/>src/core/compiler.mjs"]
        REG --> CMP
        THEME["五大视觉图层引擎<br/>src/theme/*"] --> CMP
    end

    subgraph Primary["主产物：Kettu 市场独立主题（dist/themes/composer-studio）"]
        STUDIO["Composer Aura Studio<br/>纯静态 · 0 脚本 · 0 权限 · 0 侧栏入口<br/>6 套一键场景 + 8 项实时混搭"]
    end

    subgraph Secondary["次要配套：叠加插件与纯 CSS（dist/composer-aura + overlays-css）"]
        MAN["plugin.json + sh.kettu/main.js<br/>按需呼出「灵框叠加工作台」(5 视图·无环)"]
        THEMES["sh.kettu/themes/*<br/>Studio + 5 套场景预制 + 可选「我的素材」"]
    end

    CMP --> STUDIO
    CMP --> MAN
    CMP --> THEMES
```

- **路径 A · 主线 · Kettu 原生界面用户（推荐）**：直接在 Kettu 市场搜索安装独立主主题 **`Composer Aura Studio`**（纯静态、无脚本、无侧栏面板），在 Theme Home 一键切换 6 套场景或逐层实时混搭。
- **路径 B · 次要配套 · 第三方全局主题用户（如 Nord / Wisteria Mist）**：无需替换当前主主题；安装配套插件按需呼出 **「灵框叠加工作台」** 点场景预览并生成纯 CSS 贴入当前主题「自定义 CSS」，或在本地运行 [src/overlay/apply-overlay.mjs](../src/overlay/apply-overlay.mjs) 派生完整五层增强主题包。
- **路径 C · 进阶创作者 · 自定义素材用户**：在克隆的源码仓库内通过 [`.agents/skills/aura-creator/SKILL.md`](../.agents/skills/aura-creator/SKILL.md) 或 [src/cli/aura.mjs](../src/cli/aura.mjs) 导入素材到 `packs/user/`，构建时自动编译「灵框 · 我的素材」工作室（`composer-user-studio`），个人主题则独立保存在 gitignore 的 `aura.user.json` 中。

---

## 1.3 五大独立视觉图层（+ 2 辅助槽）

主主题 `Composer Aura Studio`（`composer-studio`）暴露满额 **8 个分区对齐的 Theme Home 定制项**：第 0 项为 **一键场景（6 选，不写小宠物）**，第 1~5 项连续排列、左列统一对齐 **`随场景`** 便于扫视已改层，第 6~7 项为独立常驻的 **小宠物直选（4 选）** 与 **动效速度滑块（`0x–2.5x`）**：

| 图层 | 插槽 ID | DOM 挂载点 | `composer-studio` 实时热切通道（零几何抖动） | 源码模块 |
| :-: | :--- | :--- | :--- | :--- |
| **0** | `scene` | 一次性同步 5 项氛围通道 | `scene-preset`（6 套纯粹氛围：初雪/春樱/雨夜/夏萤/极光/留白） | `src/core/compiler.mjs` |
| **①** | `backdrop` | `.ui-ccc__write` 底层 `--ca-l1-img` | `backdrop-style`（12 选）→ `@container style(--composer-bg)`（1-bit 亚像素色差） | `src/theme/backdrop-presets.mjs`<br>`src/theme/solar-backdrop-builder.mjs` |
| **②** | `ambient` | `.ui-ccc__write` 透明动态层 `--ca-l2-img-a/b`（近景 + 远景双层视差） | `ambient-style`（9 选）→ `@container style(--composer-send-fg)`（1-bit 亚像素色差） | `src/theme/ambient-overlays.mjs` |
| **③** | `border` | `.ui-ccc > .ui-ccc__body::after`（整卡一体包框 `inset: 0; padding: 1.5px`） | `border-style`（8 选）→ `@container style(--composer-border-width)` | `src/theme/border-presets.mjs` |
| **④** | `companion` | `.ui-ccc__write::before`（自动给文本留安全内边距） | `companion-style`（4 选独立直选）→ `@container style(--composer-fg)`（1-bit 亚像素色差） | `src/theme/pixel-sprites.mjs` |
| **⑤** | `perimeter` | `.ui-ccc__body::before` + `[data-kettu-region='composer']::before` + `.ui-ccc::after` | `perimeter-style`（7 选）→ `@container style(--composer-tray-bg)`（1-bit 亚像素色差） | `src/theme/perimeter-presets.mjs` |
| **⑥** | `accent` | `composer-send-bg` / `composer-border` | `accent-style`（9 选独立主题色，不覆写 `composer-send-fg`） | `src/theme/composer-palette.mjs` |
| **⑦** | `motion` | `--ca-motion: calc(1 / max(var(--motion-scale, 1), 0.01))` | `motion-speed`（`range` 滑块 `0x–2.5x`，`0x` 自动暂停全部动效） | `src/theme/composer-palette.mjs` |
| 辅助 | `icon` | `icons.ui.send` | 预设默认绑定（`sparkle-arrow` / `kubai-line` / `pixel-arrow`） | `src/theme/icon-presets.mjs` |

---

## 1.4 主题矩阵（主项目独立主题 + 配套插件 5 套场景预制）

配置定义位于 [aura.config.json](../aura.config.json)：

| 角色 | 主题 Slug | 中文名称 | 默认五层搭配（①底纹 / ②动态 / ③流光 / ④精灵 / ⑤框外） | Theme Home 定制项 |
| :--- | :--- | :--- | :--- | :--- |
| **主项目 · 独立主题** | `composer-studio` | **Composer Aura Studio（灵框 · 输入框美化）** | `snowfield-frost` / `snowfall` / `ice-crystal` / `fox` / `snow-crown` | **8/8 项分区热切**：6 场景 + 5 行对齐「随场景」覆写 + 独立小宠直选 + `0x–2.5x` 动效速度滑块；独立输出至 `dist/themes/composer-studio` |
| **配套插件 · 预制 1** | `preset-winter-snow` | **灵框 · 初雪覆霜** | `snowfield-frost` / `snowfall` / `ice-crystal` / `none` / `snow-crown` | **4 项微调**：精灵切换/关闭、框外开关、节奏、圆角 |
| **配套插件 · 预制 2** | `preset-sakura-cloud` | **灵框 · 春樱云宝** | `sakura-mist` / `sakura-fall` / `silk` / `cloud` / `sakura-eave` | **4 项微调** |
| **配套插件 · 预制 3** | `preset-rainy-fox` | **灵框 · 雨夜像素狐** | `rainy-window` / `pixel-rain` / `comet-dual` / `fox` / `rain-eave` | **4 项微调** |
| **配套插件 · 预制 4** | `preset-firefly-cat` | **灵框 · 夏夜三花猫** | `firefly-meadow` / `firefly-glow` / `firefly-amber` / `cat` / `firefly-surround` | **4 项微调** |
| **配套插件 · 预制 5** | `preset-antigravity-aurora` | **灵框 · 极光流光** | `aurora-frost-glass` / `aurora-flow` / `antigravity` / `none` / `stardust-orbit` | **4 项微调** |

---

## 1.5 按需离线叠加工作台（次要配套插件 · 零权限）

- **不占状态栏、零插件设置、仅 1 个按需侧栏入口**：`manifest.mjs` 不声明 `permissions`、`events` 与 `settings`；只有主页 `aura-toolkit-preview` 声明 `pane: true`（Kettu `action.run` 只能打开 pane 视图）。
- **严格无环的分层导航**（[src/runtime/index.mjs](../src/runtime/index.mjs)）：Kettu 的 `open` 永远是入栈（PUSH），只有左上角 ← 出栈，且出栈后会重新请求 `view.data`。因此任何视图都**不会**重新 `open` 主页或祖先视图，所有「改样式」动作都是 `view.action` 原地重载：

```mermaid
flowchart TD
  RUN["命令面板 / 插件页 action.run"] --> HOME
  HOME["工作台 aura-toolkit-preview (detail, pane)"]
  HOME -- "scene:* / preview:* 原地重载" --> HOME
  HOME --> CSS["复制 CSS aura-toolkit-css (detail, 叶子)"]
  HOME --> LAYERS["逐层微调 aura-toolkit-layers (list)"]
  HOME --> GUIDE["使用指南 aura-toolkit-guide (detail, 叶子)"]
  LAYERS --> PICK["选择样式 aura-toolkit-pick?layer=... (detail)"]
  PICK -- "pick:* 原地重载" --> PICK
  LAYERS --> CSS
  PICK --> CSS
```

  - **工作台**：动态 SVG 预览 + 5 个一键场景（初雪 / 春樱 / 雨夜 / 夏萤 / 极光，当前场景打 ✓）+ 唯一主按钮「复制叠加 CSS」+ 仅影响预览的底色 / 状态切换 + 「使用指南」。
  - **逐层微调**：6 行（② 框内动效 / ③ 边框流光 / ⑤ 框外点缀 / 强调色 / 节奏 / 可见度），每行直接显示当前值；严格剔除纯 CSS 无法携带的④小宠。
  - **选择样式**：把该层全部选项平铺为按钮（当前项 = primary + ✓），点选即重载预览，告别「盲点轮询」。
  - **复制 CSS / 使用指南**：叶子页，无任何外链跳转；指南页给出内置主题入口、按当前配方生成的 `apply-overlay.mjs` 完整五层命令与素材导入导引。
- `validate.mjs` 会从主页爬取全部可达视图，断言导航图无环、不回指主页、叶子页无出边、所有视图内动作均原地重载。
