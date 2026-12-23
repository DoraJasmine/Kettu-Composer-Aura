# 1. 本项目架构

> 适用版本：`Kettu-Composer-Aura` / `si-shi-aura` `v0.1.0`（`schemaVersion: 2`）  
> 文档导航：[README](../README.md) · **01 本项目架构** · [02 实现方法](./02-IMPLEMENTATION.md) · [03 自定义指导](./03-CUSTOMIZATION.md) · [04 相关规范](./04-SPECIFICATIONS.md) · [05 注意事项](./05-PRECAUTIONS.md)

---

## 1.1 项目定位与核心设计铁律

**灵框（Kettu Composer Aura）** 是一款专为 Kettu 桌面端打造的**纯输入框美化套件**，坚持四条工程铁律：

1. **100% 仅美化底部输入框**：严格限定作用于 `[data-kettu-region="composer"]`（及 Theme Home 预览模拟区 `.mx-tweak-stage .mx-tweak-mock__composer`），绝不覆盖 `bg-app`、`bg-sidebar`、`bg-surface`、`text-primary`、`message-*` 等任何 Kettu 全局 Token，也不改写 Kettu 源码。
2. **五大正交独立视觉图层**：底纹静态背景、框内动态效果、边框状态流光、四态精灵宠物、框外覆盖与多方位粒子各自拥有专属 DOM 节点/伪元素与独立热切通道，可任意组合、同屏叠加、零冲突。
3. **插件与主题彻底解耦**：内置主题的视觉配置 100% 收口至 Kettu「主题 › 定制（Theme Home）」所见即所得实时切换；插件本体不提供无法修改主题的“伪视觉表单”，精确定位为「灵框服务台」（实时节气与定位天气状态栏 + 素材库盘点与指南 + 第三方全局主题 CSS 导出器）。
4. **零外部运行时依赖与零外链**：所有 PNG / GIF89a / ZIP 编解码器、静态景底、透明动态瓦片、外围粒子表与像素精灵均由纯 Node.js（`>= 18`）离线生成，产物完全本地自包含，通过 Kettu 官方 `marketplace_check`（0 错误、0 警告）。

---

## 1.2 双层协同架构（本地编译层 + Kettu 沙箱运行时）

Kettu Theme Format 2（声明式主题，禁止页面 JS 与外链）与 Tier-2 QuickJS 插件（无直接本地磁盘读写权、不能直接篡改主题 CSS）拥有清晰的安全边界。本项目采用**双层协同架构**：

```mermaid
flowchart LR
    subgraph Local["本地构建与素材工具链（纯 Node.js，零 npm 依赖）"]
        IMP["外部素材导入器<br/>src/importers/* + src/core/codecs/*"] --> REG["5+2 插槽注册表<br/>src/core/registry.mjs"]
        CFG["主题矩阵配置<br/>aura.config.json"] --> CMP["五层主题编译器<br/>src/core/compiler.mjs"]
        REG --> CMP
        THEME["五大视觉图层引擎<br/>src/theme/*"] --> CMP
    end

    subgraph Dist["Kettu 插件构建产物（dist/si-shi-aura）"]
        MAN["plugin.json + icon.png"]
        THEMES["sh.kettu/themes/*<br/>1 个自由定制主主题 + 5 个精品预制"]
        RT["sh.kettu/main.js<br/>单文件 QuickJS 运行时（灵框服务台）"]
        CMD["sh.kettu/commands/*.md<br/>/aura-import /aura-compose /aura-packs /aura-sync /aura-overlay"]
    end

    CMP --> MAN
    CMP --> THEMES
    CMP --> RT
    CMP --> CMD
```

---

## 1.3 五大正交独立视觉图层（+ 2 辅助资产槽）

每一层拥有互不抢占的 DOM 挂载点，可自由叠加（例如同时开启 ①雪地冰晶静底 + ②框内漫天飘雪 + ③四态冰晶流光 + ④四态像素狐狸 + ⑤框外立体厚雪覆顶与两侧飘雪）：

```mermaid
flowchart TB
    subgraph Outer["框外安全悬浮区（Layer 5 · overflow: visible / pointer-events: none）"]
        P1["⑤ 外围覆盖层 (.ui-ccc__body::before)：立体厚雪覆顶 / 春樱积瓣 / 雨檐露珠"]
        P2["⑤ 外围多方位粒子 (.ui-ccc::before + ::after)：上方 + 左右两侧落雪 / 360° 四周流萤与星尘"]
    end
    subgraph Inner["输入框内部（[data-kettu-region='composer']）"]
        L1["① 底纹静态背景 (backgrounds.composer / .kettu-theme-bg)：雪地冰晶 / 节气水墨 / 春樱 / 雨窗 / 和纸"]
        L2["② 框内动态背景 (.ui-ccc__write 透明视差层)：漫天飘雪 / 落樱 / 细雨 / 流萤 / 极光 / 像素雨"]
        L3["③ 边框状态流光 (.ui-ccc__write::after)：空闲 → 输入 → 待发 → AI工作 四态自动变速"]
        L4["④ 四态精灵宠物 (.ui-ccc__write::before)：狐狸 / 三花猫 / 云宝 四态联动并自动避让文字"]
        L1 --> L2 --> L3 --> L4
    end
    Outer --- Inner
```

| 图层 | 插槽 ID | DOM 挂载点 | `composer-studio` 实时热切通道 | 源码模块 |
| :-: | :--- | :--- | :--- | :--- |
| **①** | `backdrop` | `.ui-ccc__write` 底层正交 CSS 背景变量（`--ca-l1-img`） | `backdrop-style`（12 选）→ `@container style(--composer-bg: ...)`（0 Theme Home 对比度警告） | `src/theme/backdrop-presets.mjs`<br>`src/theme/solar-backdrop-builder.mjs` |
| **②** | `ambient` | `.ui-ccc__write` 透明矢量动态层 | `ambient-style`（8 选）→ `@container style(--composer-shadow: ...)` | `src/theme/ambient-overlays.mjs` |
| **③** | `border` | `.ui-ccc__write::after`（`inset: 0; padding: 2px`） | `border-style`（7 选）→ `@container style(--composer-border-width: ...)` | `src/theme/border-presets.mjs` |
| **④** | `companion` | `.ui-ccc__write::before`（自动给输入区留安全边距） | `companion-style`（4 选）→ `@container style(--composer-min: ...)` | `src/theme/pixel-sprites.mjs` |
| **⑤** | `perimeter` | `.ui-ccc__body::before` + `.ui-ccc::before/::after` | `perimeter-style`（6 选）→ `@container style(--composer-radius: ...)` | `src/theme/perimeter-presets.mjs` |
| 辅助 | `accent` | `composer-*` 6 个输入框专属色槽 | 预设默认绑定（`kettu-native` + 24 节气传统色） | `src/theme/palette/solar-terms.mjs` |
| 辅助 | `icon` | `icons.ui.send` | 预设默认绑定（`sparkle-arrow` / `kubai-line` / `pixel-arrow`） | `src/theme/icon-presets.mjs` |

---

## 1.4 `1 + 5` 精品主题矩阵

配置定义位于 [aura.config.json](../aura.config.json)，收敛为 **1 个全能自由定制主主题 + 5 个开箱即用精品场景预制**：

| 定位 | 主题 Slug | 中文名称 | 默认五层搭配（①底纹 / ②框内动态 / ③流光 / ④精灵 / ⑤外围） | Theme Home 定制项 |
| :--- | :--- | :--- | :--- | :--- |
| **全能主主题** | `composer-studio` | **灵框 · 自由定制（五层混搭）** | `snowfield-frost` / `snowfall` / `ice-crystal` / `fox` / `snow-crown` | **6 项纯净全热切**：五层独立下拉热切 + 动效节奏（0 对比度警告） |
| **精品预制 1** | `preset-winter-snow` | **灵框 · 冬日覆雪初霜** | `snowfield-frost` / `snowfall` / `ice-crystal` / `none` / `snow-crown` | 纯净 2 项微调（动效节奏 / 圆角） |
| **精品预制 2** | `preset-sakura-cloud` | **灵框 · 春樱微风小云宝** | `sakura-mist` / `sakura-fall` / `silk` / `cloud` / `sakura-eave` | 纯净 2 项微调 |
| **精品预制 3** | `preset-rainy-fox` | **灵框 · 雨夜窗景像素狐** | `rainy-window` / `pixel-rain` / `comet-dual` / `fox` / `rain-eave` | 纯净 2 项微调 |
| **精品预制 4** | `preset-firefly-cat` | **灵框 · 夏夜流萤三花猫** | `firefly-meadow` / `firefly-glow` / `firefly-amber` / `cat` / `firefly-surround` | 纯净 2 项微调 |
| **精品预制 5** | `preset-antigravity-aurora` | **灵框 · Antigravity 极光流光** | `aurora-frost-glass` / `aurora-flow` / `antigravity` / `none` / `stardust-orbit` | 纯净 2 项微调 |

---

## 1.5 插件与内置主题解耦设计

- **内置主题视觉配置** → 100% 在 Kettu「市场 › 已安装 › 主题 › 定制」内实时完成，零重载。
- **插件设置页（`plugin.json` `settings`）** → 仅保留 3 个立刻实时生效的服务项：`city`（观测城市）、`statusLine`（节气与天象状态栏开关）、`statusStyle`（极简数据 / 物候微笺）。
- **插件侧边栏「灵框服务台」**（[src/runtime/index.mjs](../src/runtime/index.mjs)）：
  - `aura-pane`：实时 24 节气与定位天气监控、五层素材库资产统计、主题定制入口引导；
  - `aura-guide-view`：五层定制与外部素材导入指南；
  - `aura-export-form` → `aura-css-view`：专供第三方全局主题（如 Wisteria Mist / Nord）用户生成无损叠加 CSS 与五层 CLI 命令；
  - `aura-city-form`：切换自动定位或手动指定观测城市。

---

## 1.6 代码目录结构

```text
Kettu-Composer-Aura/
├── aura.config.json                    # 1+5 主题矩阵与用户自定义混搭配置
├── package.json                        # 脚本入口（build / validate / sync / overlay / verify-visual）
├── packs/
│   ├── builtin/                        # 内置声明式素材包示例（washi-linen）
│   └── user/                           # 用户本地导入的素材包目录（默认 .gitignore）
├── scripts/
│   ├── build.mjs                       # 一键构建插件包（dist/si-shi-aura）与叠加 CSS
│   ├── render-previews.mjs             # 960×540 明暗双模主题预览图生成器
│   ├── validate.mjs                    # 全链路自动化校验套件
│   └── verify-dom-visual.mjs           # 真实 Kettu DOM 四象限视觉验证截图脚本
├── src/
│   ├── manifest.mjs                    # Kettu plugin.json 清单生成器
│   ├── cli/aura.mjs                    # 命令行工具（list / profiles / import / compose / remove）
│   ├── core/
│   │   ├── codecs/                     # 零依赖 PNG / GIF89a / ZIP 编解码器
│   │   ├── pack-schema.mjs             # aura-pack.json 校验、SVG 净化与四态关键词推理
│   │   ├── registry.mjs                # 5+2 插槽统一资产注册表
│   │   └── compiler.mjs                # 自由定制主主题与模块化预制主题编译器
│   ├── importers/                      # 8 种外部开源素材格式自动嗅探导入器
│   ├── overlay/apply-overlay.mjs       # 第三方全局主题无损叠加 CLI
│   ├── runtime/                        # QuickJS 插件运行时（节气、天气、会话状态、服务台）
│   ├── sync/sync-theme.mjs             # 按电脑位置同步实时天气与今日节气脚本
│   └── theme/                          # 五大视觉图层引擎 + 24 节气调色板 + Studio/Additive CSS
└── docs/                               # 本套 5 篇核心文档与实机效果图
```
