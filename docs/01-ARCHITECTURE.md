# 1. 本项目架构

> 适用版本：`Kettu-Composer-Aura` / `composer-aura` `v0.1.2`（`schemaVersion: 2`）  
> 文档导航：[README](../README.md) · **01 本项目架构** · [02 实现方法](./02-IMPLEMENTATION.md) · [03 自定义指导](./03-CUSTOMIZATION.md) · [04 相关规范](./04-SPECIFICATIONS.md) · [05 注意事项](./05-PRECAUTIONS.md)

---

## 1.1 产品定位与四条核心铁律

**灵框（Composer Aura）** 是一套专为 Kettu 桌面端打造的**纯粹输入框五层美学套件与素材工具链**，服务三条互不干扰的用户路径，坚持四条工程铁律：

1. **100% 仅美化底部输入框**：视觉样式严格限定在 `[data-kettu-region="composer"]`（及 Theme Home 预览区 `.mx-tweak-stage .mx-tweak-mock__composer`），绝不覆写任何全局 UI 颜色、字体、侧边栏、消息流或状态栏。
2. **零权限 · 纯离线 · 低打扰**：插件清单（[src/manifest.mjs](../src/manifest.mjs)）请求 **0 项网络权限、0 项定位/会话权限、0 项后台事件监听、0 项冗余设置、0 状态栏占用**，仅按 Kettu `action.run` 规范保留 1 个按需打开的「灵框叠加工作台」实时预览面板入口（`aura-toolkit-preview` `pane: true`）。
3. **五大独立视觉图层 + 零几何抖动**：底纹静态背景、框内动态效果、边框状态流光、四态精灵宠物、框外覆盖与多方位粒子各自拥有专属挂载点与 1-bit 亚像素热切通道，可自由叠加、零重载切换、零对比度警告。
4. **纯 Node.js 零 npm 依赖**：所有 PNG / GIF89a / ZIP 编解码器、静态景底、透明动态瓦片、外围粒子表与像素精灵均由纯 Node.js（`>= 18`）离线生成，产物本地自包含、无外链。

---

## 1.2 三条清晰的用户旅程与双层架构

```mermaid
flowchart LR
    subgraph Local["创作者本地编译层（纯 Node.js，零 npm 依赖）"]
        IMP["8 种素材导入器<br/>src/importers/* + src/core/codecs/*"] --> REG["5+2 插槽注册表<br/>src/core/registry.mjs"]
        CFG["aura.config.json (内置)<br/>+ aura.user.json (个人)"] --> CMP["五层主题编译器<br/>src/core/compiler.mjs"]
        REG --> CMP
        THEME["五大视觉图层引擎<br/>src/theme/*"] --> CMP
    end

    subgraph Dist["Kettu 分发产物（dist/composer-aura · 零权限纯离线）"]
        MAN["plugin.json + icon.png<br/>0 权限 · 0 设置 · 1 按需工具箱面板"]
        THEMES["sh.kettu/themes/*<br/>1 自由定制 (8 项) + 5 场景预制 (4 项)<br/>+ 可选「我的素材」工作室"]
        RT["sh.kettu/main.js<br/>按需呼出「灵框叠加工作台」(5 视图·无环)"]
    end

    CMP --> MAN
    CMP --> THEMES
    CMP --> RT
```

- **路径 A · Kettu 原生界面用户**：安装后直接前往 **市场 › 已安装 › 主题** 启用「灵框 · 自由定制」或 5 套场景预制，全程在 Theme Home 所见即所得微调，完全无需打开插件视图。
- **路径 B · 第三方全局主题用户（如 Nord / Wisteria Mist）**：无需替换当前主主题；按需呼出 **「灵框叠加工作台」** 点场景预览并生成纯 CSS 贴入当前主题「自定义 CSS」，或在本地运行 [src/overlay/apply-overlay.mjs](../src/overlay/apply-overlay.mjs) 派生完整五层增强主题包。
- **路径 C · 创作者自定义素材用户**：在克隆的源码仓库内通过 [`.agents/skills/aura-creator/SKILL.md`](../.agents/skills/aura-creator/SKILL.md) 或 [src/cli/aura.mjs](../src/cli/aura.mjs) 导入素材到 `packs/user/`，构建时自动编译「灵框 · 我的素材」工作室（`composer-user-studio`），个人主题则独立保存在 gitignore 的 `aura.user.json` 中。

---

## 1.3 五大独立视觉图层（+ 2 辅助槽）

| 图层 | 插槽 ID | DOM 挂载点 | `composer-studio` 实时热切通道（零几何抖动） | 源码模块 |
| :-: | :--- | :--- | :--- | :--- |
| **①** | `backdrop` | `.ui-ccc__write` 底层 `--ca-l1-img` | `backdrop-style`（12 选）→ `@container style(--composer-bg)`（1-bit 亚像素色差） | `src/theme/backdrop-presets.mjs`<br>`src/theme/solar-backdrop-builder.mjs` |
| **②** | `ambient` | `.ui-ccc__write` 透明动态层 `--ca-l2-img-a/b` | `ambient-style`（8 选）→ `@container style(--composer-shadow)` | `src/theme/ambient-overlays.mjs` |
| **③** | `border` | `.ui-ccc__write::after`（`inset: 0; padding: 1.5px`） | `border-style`（7 选）→ `@container style(--composer-border-width)` | `src/theme/border-presets.mjs` |
| **④** | `companion` | `.ui-ccc__write::before`（自动给文本留安全内边距） | `companion-style`（4 选）→ `@container style(--composer-fg)`（1-bit 亚像素色差） | `src/theme/pixel-sprites.mjs` |
| **⑤** | `perimeter` | `.ui-ccc__body::before` + `[data-kettu-region='composer']::before` + `.ui-ccc::after` | `perimeter-style`（6 选）→ `@container style(--composer-tray-bg)`（1-bit 亚像素色差） | `src/theme/perimeter-presets.mjs` |
| ⑥ | `accent` | `composer-send-bg` / `composer-send-fg` / `composer-border` | `accent-style`（8 选独立色韵与发送键配色） | `src/theme/composer-palette.mjs` |
| 辅助 | `icon` | `icons.ui.send` | 预设默认绑定（`sparkle-arrow` / `kubai-line` / `pixel-arrow`） | `src/theme/icon-presets.mjs` |

---

## 1.4 `1 + 5` 内置主题矩阵

配置定义位于 [aura.config.json](../aura.config.json)：

| 定位 | 主题 Slug | 中文名称 | 默认五层搭配（①底纹 / ②动态 / ③流光 / ④精灵 / ⑤框外） | Theme Home 定制项 |
| :--- | :--- | :--- | :--- | :--- |
| **自由定制** | `composer-studio` | **灵框 · 自由定制（五层混搭）** | `snowfield-frost` / `snowfall` / `ice-crystal` / `fox` / `snow-crown` | **8/8 项全热切**：一键场景预设（6 选）+ ①~⑥ 单层覆写 + ⑦动效节奏 |
| **场景预制 1** | `preset-winter-snow` | **灵框 · 初雪覆霜** | `snowfield-frost` / `snowfall` / `ice-crystal` / `none` / `snow-crown` | **4 项微调**：精灵切换/关闭、框外开关、节奏、圆角 |
| **场景预制 2** | `preset-sakura-cloud` | **灵框 · 春樱云宝** | `sakura-mist` / `sakura-fall` / `silk` / `cloud` / `sakura-eave` | **4 项微调** |
| **场景预制 3** | `preset-rainy-fox` | **灵框 · 雨夜像素狐** | `rainy-window` / `pixel-rain` / `comet-dual` / `fox` / `rain-eave` | **4 项微调** |
| **场景预制 4** | `preset-firefly-cat` | **灵框 · 夏夜三花猫** | `firefly-meadow` / `firefly-glow` / `firefly-amber` / `cat` / `firefly-surround` | **4 项微调** |
| **场景预制 5** | `preset-antigravity-aurora` | **灵框 · 极光流光** | `aurora-frost-glass` / `aurora-flow` / `antigravity` / `none` / `stardust-orbit` | **4 项微调** |

---

## 1.5 按需离线工具箱设计（零权限）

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
