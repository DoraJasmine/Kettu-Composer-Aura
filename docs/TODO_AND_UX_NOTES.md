# 待优化事项与 UX 复盘记录（TODO & UX Notes）

> 用于沉淀使用过程中发现的真实体验问题、架构演进闭环记录与后续优化方向，方便随时回溯迭代。

---

## 1. [已闭环 · 2026-12-23] v0.1.0 五层正交架构重构 + `1 + 5` 主题矩阵 + 插件/主题彻底解耦

- **原问题（v5.x 复盘痛点）**：
  1. **静态背景与框内动态互相覆盖**：底纹静态图与动态飘雪/落樱争抢同一个 `backgrounds.composer` 槽位，无法在“冬日雪地冰晶底纹”之上叠加“框内漫天飘雪”。
  2. **框外覆盖与粒子缺少独立图层**：立体覆雪/覆檐与边框流光耦合在 `border` 槽里，导致开启立体覆雪时无法自由搭配四态流光，也缺乏 360° 四周外围粒子环绕能力。
  3. **内置主题数量臃肿重叠**：11 套主题之间功能重复，用户在主题列表里挑选成本高，且预制主题定制页堆砌过多跨主题切换选项。
  4. **插件设置与主题设置职责仍易混淆**：早期插件侧边栏遗留偏重“修改内置视觉”的表单心智，容易误导内置主题用户。
- **落地解法（v0.1.0）**：
  1. **确立五大正交独立视觉图层（5 Orthogonal Visual Layers）**：
     - `① backdrop`（底纹静态背景，挂载于原生 `backgrounds.composer`）
     - `② ambient`（输入框内部动态背景，挂载于 `.ui-ccc__write` 透明动态层，通过 `@container style(--composer-shadow: ...)` 独立叠加）
     - `③ border`（四态边框流光，挂载于 `.ui-ccc__write::after`，通过 `@container style(--composer-border-width: ...)` 热切）
     - `④ companion`（四态精灵宠物，挂载于 `.ui-ccc__write::before`，通过 `@container style(--composer-min: ...)` 热切，自动避让输入文字）
     - `⑤ perimeter`（全新第 5 层：输入框外围覆盖与外围粒子，挂载于 `.ui-ccc__body::before` + `.ui-ccc::before/::after`，通过 `@container style(--composer-radius: ...)` 热切，支持 `snow-crown`、`sakura-eave`、`firefly-surround`、`rain-eave`、`stardust-orbit`、`none`）
  2. **收敛为全新 `1 + 5` 精品主题矩阵**（[aura.config.json](../aura.config.json)）：
     - **1 个全能主主题**：`composer-studio`（`灵框 · 自由定制（五层混搭）`），8/8 原生 Theme Home 选项实现 5 层独立零重载热切 + 动效节奏 + 底纹通透度 + 底纹柔焦模糊。
     - **5 个开箱即用精品场景预制**：`preset-winter-snow`、`preset-sakura-cloud`、`preset-rainy-fox`、`preset-firefly-cat`、`preset-antigravity-aurora`，定制页仅保留纯净微调项（通透度、模糊、动效节奏、圆角）。
  3. **插件与内置主题彻底解耦**（[src/manifest.mjs](../src/manifest.mjs) + [src/runtime/index.mjs](../src/runtime/index.mjs)）：
     - 内置主题视觉定制 100% 归口 Kettu Theme Home；
     - 插件设置页仅保留 3 个立刻实时生效的服务开关（`city`、`statusLine`、`statusStyle`），零“伪视觉设置表单”；
     - 插件侧边栏重塑为 **「灵框服务台」**（`aura-pane`），提供实时 24 节气与定位天气监控、五层素材库统计与导入指南（`aura-guide-view`），以及专供第三方全局主题用户的 **「第三方主题 CSS 导出器」**（`aura-export-form` → `aura-css-view`）。

---

## 2. [体验优化 · 待跟进] 输入框上方动态状态横幅兼容

- **观察现象**：在 Kettu 运行子智能体或浏览器接管等场景下，输入框上方可能会动态弹出额外的状态条/提示横幅。
- **后续优化方向**：排查第⑤层外围覆顶（`.ui-ccc__body::before`）及上方外围粒子（`.ui-ccc::before`）在上方存在附加横幅时的 `z-index` 与垂直偏移，确保覆顶雪冠/樱檐始终贴合输入卡本身、不遮挡上方横幅文字或操作按钮。

---

## 3. [素材拓展 · 待选型] 外部开源素材挑拣与导入

- 候选清单：[OPEN_SOURCE_ASSETS_CATALOG.md](../OPEN_SOURCE_ASSETS_CATALOG.md)
- 待挑选后使用 `node src/cli/aura.mjs import <路径或ZIP>` 与五层 `compose` 接入：
  - 像素宠物（如 `P1` VS Code Pets、`P2` Clawd Pet、`P3` Pixel Agents）
  - 24 节气水墨/极简插画（如 `J1` `gentpan/jieqi.dev`、`J2` `JobinJia/shuimo-core`）
  - 像素图标与微底纹（如 `I1` Pixelarticons、`I2` Hero Patterns）
  - 自定义外围覆盖帽与外围粒子贴图包（`--slot=perimeter`）

---

## 4. [历史已闭环防呆记录]

- `2026-12-23`（v5.2.1）：修复流光环 `inset: -1px` 被 `overflow: hidden` 裁切导致浅色模式几乎不可见的问题（升级为 `inset: 0; padding: 2px;` + 更高明度色阶）；镜像支持 Kettu Theme Home 实时预览 DOM（`.mx-tweak-stage .mx-tweak-mock__composer`）；对浅色底图做 `0.58` 遮罩反向对比度补偿。
- `2026-12-23`（v5.2.0）：首次引入全能自由定制主题 `composer-studio`，并将插件设置页精简为 3 项立刻生效的服务开关。
- `2026-12-23`（v5.1.1）：修复 `theme.json` 中 `backgrounds.composer.position` 写入非标 `'right center'` 导致主题被真机跳过的问题，统一为合法枚举并在 [scripts/validate.mjs](../scripts/validate.mjs) 中增加 `ALLOWED_BG_POSITIONS` 强校验。
- `2026-12-23`（v5.1.0）：消除多个并列背景下拉框冲突，建立单槽互斥基础，为 v0.1.0 彻底正交分层奠定基础。
- 完整平台红线与工程避坑清单已沉淀至 [docs/PROJECT_REFERENCE.md](PROJECT_REFERENCE.md)。
