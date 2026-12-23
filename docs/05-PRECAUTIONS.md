# 5. 注意事项

> 以下均为 Kettu 真机加载与官方 `marketplace_check` 实测沉淀的硬性红线、避坑指南与发布前必检清单，二次开发或新增主题时**务必遵守**。  
> 文档导航：[README](../README.md) · [01 本项目架构](./01-ARCHITECTURE.md) · [02 实现方法](./02-IMPLEMENTATION.md) · [03 自定义指导](./03-CUSTOMIZATION.md) · [04 相关规范](./04-SPECIFICATIONS.md) · **05 注意事项**

---

## 5.1 Kettu 平台硬红线与 Schema 强约束

### 1. 插件包文件数与体积上限
- Kettu Marketplace 限制单个插件包 **≤ `400` 个文件** 且 **≤ `10.0 MB`**。
- 当前 `v0.1.0` 构建产物为 **`147/400` 文件 / `1.53 MB`**；导入高帧率大 GIF 或新增大量自定义 Profile 时需留意配额。

### 2. `theme.json` Schema 强约束（踩坑会直接导致主题被跳过！）
- **`backgrounds.<region>.position` 仅允许 9 个枚举值**：
  `'center' | 'top' | 'bottom' | 'left' | 'right' | 'top left' | 'top right' | 'bottom left' | 'bottom right'`。
  严禁写入 `'right center'` 等非标双关键字，否则 Kettu 会直接跳过该主题。
- **`options` 数量上限为 8 项，单个 `choice` 最多 12 个 `choices`**。
- **`tokens.composer-border-width` 必须在 `[0.5, 4]` 区间内**：低于 `0.5`（如 `0.45`）会被 Kettu 主题校验器拒绝。
- **`tokens.motion-easing` 仅接受 Kettu 内置预设枚举**：严禁在 `options[].choices[].patch.tokens.motion-easing` 中写入自定义参数 `cubic-bezier(...)`（曾导致 `composer-studio` 报错被跳过）；第⑤层 `perimeter-style` 已统一改用合法整数 `tokens.composer-radius`（`16–21px`）。
- **以上全部约束均已在 [scripts/validate.mjs](../scripts/validate.mjs) 中写入自动化强断言。**

### 3. `plugin.json` 清单与图标白名单
- 视图与动作的 `icon` **不支持 `'book'`**，请只使用白名单图标：`sparkles`、`star`、`settings`、`code`、`globe`、`reload`、`check`、`tool`。
- 插件中英文 `description` 须保持简洁单行，避免 `marketplace_check` 长度告警。

### 4. `theme.css` 安全白名单
- **允许**：`@property`、`@container style(...)`、`@keyframes`、`@media`、`:has()`、包内相对路径 `url('assets/...')`、`content: ''`。
- **严禁**：任何 `http(s)://` 外链、`@import`、`attr()`、非空字符串 `content: "text"`、`javascript:` / `data:` 脚本、SVG 内联 `<script>` / `<foreignObject>` / `on*` 事件属性。

---

## 5.2 输入框 DOM 三大经典视觉避坑

1. **静态背景被原生底板挡住**：
   - `.ui-ccc__body` 必须设 `background: transparent` 才能透出底层的 `.kettu-theme-bg`；同时避免在 `.ui-ccc__write` 上叠加过高不透明度背景造成二次洗白。
2. **第③层边框流光被父容器裁切隐身**：
   - `.ui-ccc__write::after` 必须使用 **`inset: 0; padding: 2px; border-radius: var(--composer-radius, 18px);`**，切勿写负偏移 `inset: -1px`，否则会被 `overflow: hidden` 裁切至浅色模式下几乎不可见。
3. **第⑤层外围覆顶与四周粒子被裁切或拦截点击**：
   - 启用第⑤层时，必须在 `[data-kettu-region='composer']`、`.ui-ccc`、`.ui-ccc > .ui-ccc__body` 上显式声明 `overflow: visible`，而保持 `.ui-ccc__write` 内部圆角裁切；所有外围伪元素必须声明 `pointer-events: none`。

---

## 5.3 对比度护栏、全局隔离与无障碍

- **避免在内置 `theme.json` 中声明 `backgrounds.composer` 触发全页对比度告警**：Kettu Theme Home 会拿 `backgrounds.*` 的最坏底色遮罩去校验全部 25+ 全局 UI 色槽（如 `send`、`switch-on`、`warning`），从而弹出大段黄色警告。内置主题现已统一将第①层静态底纹改挂在 `.ui-ccc__write` 的正交 CSS 变量背景栈（`--ca-l1-img`）上，实现 **0 对比度警告** 且视觉通透轻盈。
- **覆顶层几何对齐与动态横幅自动避让**：第⑤层覆顶（`.ui-ccc__body::before`）严格使用 `left: var(--composer-radius, 18px); right: var(--composer-radius, 18px); top: -15px;` 贴合圆角直边切点，SVG 两端自然收尖不画下探包角，并通过 `:has(> :not(.ui-ccc__write):first-child)` 在 Kettu 上方弹出子智能体/浏览器横幅或托盘时自动隐藏覆顶，防止错位遮挡。
- **切勿为了消除 Theme Home 的未设全局色提示条而写入全局颜色 Token**：一旦写入 `bg-app` 等全局色槽，会直接破坏「100% 保持 Kettu 原生界面」的核心定位。
- **受保护信任面免疫**：权限确认、插件安装确认、密钥输入弹窗位于 Kettu 独立 Shadow DOM，永远不受主题 CSS 影响。
- **减动无障碍护栏**：所有动效 CSS 必须保留 `@media (prefers-reduced-motion: reduce)`、`:root[data-reduce-motion='always']` 与 `:root[data-motion-none]` 的零动画回退规则。

---

## 5.4 本地开发环境与 Git 注意事项

- **不要将 `dist/` 或 `packs/user/` 提交到 Git**：
  - `dist/si-shi-aura/sh.kettu/commands/*.md` 在构建时会写入当前机器的绝对项目路径；
  - `packs/user/` 可能包含用户自行导入的第三方或私有素材。
  - 两者均已纳入 [.gitignore](../.gitignore)，克隆仓库后只需运行 `npm run build` 即可在 2 秒内本地复现完整插件包。
- **Windows PowerShell 5.1 命令语法**：请使用 `;` 与 `$LASTEXITCODE` 链式执行命令，不要在旧版 PowerShell 中使用 bash 风格的 `&&`。
- **修改本地构建产物后如何让 Kettu 立即生效**：执行 `npm run build` 后，在 Kettu **市场 › 已安装 › 插件 › 灵框 · 输入框动态微境** 点击 **重新加载（Reload）**（如 Kettu 保留静态安装副本未自动更新，卸载后重新选择 `dist/si-shi-aura` 安装即可）。

---

## 5.5 已知待优化项（Roadmap）

- **输入框上方动态状态横幅兼容**：当 Kettu 运行子智能体或浏览器接管时，输入框上方会动态出现额外的提示横幅；后续需进一步微调第⑤层覆顶（`.ui-ccc__body::before`）与上方粒子（`.ui-ccc::before`）在附加横幅出现时的 `z-index` 与垂直偏移，确保不遮挡横幅文字与操作按钮。
- **更多外部开源素材预选包**：后续可基于第 3 篇文档所列的 MIT / CC0 开源像素宠物与 24 节气插画，持续扩展可选素材库。

---

## 5.6 发布与提交前必跑校验清单

```powershell
# 1. 全量构建（生成 1+5 主题、960x540 双模预览图、叠加 CSS 与 QuickJS 插件包）
node scripts/build.mjs

# 2. 全链路自动化校验（0 全局覆写、Schema 强约束、WCAG 对比度、8 导入器、QuickJS 沙箱）
if ($LASTEXITCODE -eq 0) { node scripts/validate.mjs }

# 3. 真实 Kettu DOM 四象限视觉截图验证
if ($LASTEXITCODE -eq 0) { node scripts/verify-dom-visual.mjs }
```

- **4. Kettu 官方 `marketplace_check`**：检查 `dist/si-shi-aura`，确认 **0 错误、0 警告**，文件数 `≤ 400`，体积 `≤ 10.0 MB`。
- **5. 真机验收**：在 Kettu 中加载插件，确认全部 6 套主题均无报错加载，检查 `composer-studio` 五层热切与「灵框服务台」导出功能正常。
