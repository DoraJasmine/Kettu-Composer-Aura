# 5. 注意事项

> 以下均为 Kettu 真机加载与官方 `marketplace_check` 实测沉淀的硬性红线、避坑指南与发布前必检清单，二次开发或新增主题时**务必遵守**。  
> 文档导航：[README](../README.md) · [01 本项目架构](./01-ARCHITECTURE.md) · [02 实现方法](./02-IMPLEMENTATION.md) · [03 自定义指导](./03-CUSTOMIZATION.md) · [04 相关规范](./04-SPECIFICATIONS.md) · **05 注意事项**

---

## 5.1 Kettu 平台硬红线与 Schema 强约束

### 1. 插件包文件数与体积上限
- Kettu Marketplace 限制单个插件包 **≤ `400` 个文件** 且 **≤ `10.0 MB`**。
- 当前 `v0.1.1` 构建产物为 **`190/400` 文件 / `1.52 MB`**；导入高帧率大 GIF 或新增大量自定义 Profile 时需留意配额。

### 2. `theme.json` Schema 强约束（踩坑会直接导致主题被跳过！）
- **`options` 数量上限为 8 项，单个 `choice` 最多 12 个 `choices`**。
- **`tokens.composer-border-width` 必须在 `[0.5, 4]` 区间内**：低于 `0.5`（如 `0.45`）会被 Kettu 主题校验器拒绝。
- **`tokens.motion-easing` 仅接受 Kettu 内置预设枚举**：严禁在 `options[].choices[].patch.tokens.motion-easing` 中写入自定义参数 `cubic-bezier(...)`。
- **1-bit 亚像素信令契约**：`composer-studio` 的第①/④/⑤层分别通过 `composer-bg`、`composer-fg`、`composer-tray-bg` 的 1-bit 亚像素 hex 值做 `@container style(...)` 匹配（绝不借用 `composer-min` / `composer-radius` 造成几何抖动）；二次开发时不要随意修改这些 hex 值，以免热切失配。
- **以上全部约束均已在 [scripts/validate.mjs](../scripts/validate.mjs) 中写入自动化强断言。**

### 3. `plugin.json` 零权限与图标白名单
- 保持 `permissions: []`、`events: []`、`settings: []`，且任何视图均不设 `pane: true`，守住「零权限、纯离线、零打扰」底线。
- 视图与动作的 `icon` **不支持 `'book'`**，请只使用白名单图标：`sparkles`、`star`、`settings`、`code`、`globe`、`reload`、`check`、`tool`。
- 默认 `npm run build` **绝不**向 `dist/composer-aura/sh.kettu/commands/` 写入包含本机绝对路径的斜杠命令（仅在显式 `--dev-commands` 本地开发时按需生成）。

### 4. `theme.css` 安全白名单
- **允许**：`@property`、`@container style(...)`、`@keyframes`、`@media`、`:has()`、包内相对路径 `url('assets/...')`、`content: ''`。
- **严禁**：任何 `http(s)://` 外链、`@import`、`attr()`、非空字符串 `content: "text"`、`javascript:` / `data:` 脚本、SVG 内联 `<script>` / `<foreignObject>` / `on*` 事件属性。

---

## 5.2 输入框 DOM 视觉避坑指南

1. **避免写入 `backgrounds.composer` 触发全页对比度警告**：
   - Kettu Theme Home 会拿 `backgrounds.*` 的最坏遮罩底色校验 25+ 全局 UI 色槽。所有内置主题与 `apply-overlay.mjs` 均统一将第①层静态底纹挂在 `.ui-ccc__write` 的 `--ca-l1-img` 正交背景栈上，实现 **0 对比度警告**。
2. **第③层边框流光防裁切与去重影**：
   - `.ui-ccc__write::after` 必须使用 `inset: 0; padding: 1.5px; border-radius: var(--composer-radius, 18px);`，并将 `.ui-ccc__write` 原生边框置为 `border-color: transparent` 消除双线重影。
3. **第⑤层覆顶对齐与动态横幅避让**：
   - 覆顶（`.ui-ccc > .ui-ccc__body::before`）使用 `left/right: var(--composer-radius, 18px); top: -15px; height: 24px;` 贴合圆角直边切点，仅在官方 `[data-kettu-slot='composer-tray'][data-open]` 展开时隐藏；**切勿**对 `.ui-ccc__body` 使用宽泛的 `:has(> :not(.ui-ccc__write)...)` 选择器（Kettu 正常态下 `.ui-ccc__body` 内部就存在辅助节点，会导致覆顶永远消失）。
   - 上方外围粒子挂在 `[data-kettu-region='composer']::before`（`z-index: 0`），确保在顶部出现队列/浏览器/子智能体横幅时仍位于整个输入框上方且不遮挡文字与按钮。
   - 外层容器须显式声明 `overflow: visible`，且所有外围伪元素必须声明 `pointer-events: none`。

---

## 5.3 全局隔离与无障碍护栏

- **绝不写入全局颜色 Token**：只声明 `composer-*` 6 个专属色槽，守住「100% 保持 Kettu 原生界面」的核心定位。
- **受保护信任面免疫**：权限确认、插件安装确认、密钥输入弹窗位于 Kettu 独立 Shadow DOM，不受主题 CSS 影响。
- **减动无障碍护栏**：所有动效 CSS 均保留 `@media (prefers-reduced-motion: reduce)`、`:root[data-reduce-motion='always']` 与 `:root[data-motion-none]` 的零动画回退规则。

---

## 5.4 本地开发环境与 Git 注意事项

- **不要将 `dist/`、`packs/user/`、`aura.user.json` 或 `local/` 提交到 Git**：四者均已纳入 [.gitignore](../.gitignore)，克隆仓库后运行 `npm run build` 即可秒级复现完整插件包。
- **Windows PowerShell 5.1 语法**：请使用 `;` 与 `$LASTEXITCODE` 链式执行命令，不要使用 bash 风格的 `&&`。
- **更新本地插件生效方式**：重构建 `dist/composer-aura` 后，如曾安装旧版 `si-shi-aura`，请先在 Kettu 中卸载旧版 `si-shi-aura`，再通过 **从本地文件夹安装插件** 安装 `dist/composer-aura`；后续同 ID 更新直接点击 **重新加载（Reload）** 即可。

---

## 5.5 发布与提交前必跑校验清单

```powershell
# 1. 全量构建（生成 dist/composer-aura 与 dist/overlays-css）
node scripts/build.mjs

# 2. 全链路自动化校验（0 权限、0 全局覆写、0 对比度警告、Schema、WCAG、8 导入器、离线沙箱）
if ($LASTEXITCODE -eq 0) { node scripts/validate.mjs }

# 3. 真实 Kettu DOM 四象限视觉截图验证
if ($LASTEXITCODE -eq 0) { node scripts/verify-dom-visual.mjs }
```

- **4. Kettu 官方 `marketplace_check`**：检查 `dist/composer-aura`，确认 **0 错误、0 警告**，文件数 `≤ 400`，体积 `≤ 10.0 MB`。
- **5. 真机验收**：在 Kettu 加载 `dist/composer-aura`，验证 6 套主题全部无报错、0 对比度警告，验证 `composer-studio` 8 项热切（切精灵/粒子无圆角或高度跳变）、预制 4 项开关、以及按需「灵框叠加工具箱」导出 CSS 正常。
