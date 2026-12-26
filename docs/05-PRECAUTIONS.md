# 5. 注意事项

> 以下均为 Kettu 真机加载与官方 `marketplace_check` 实测沉淀的硬性红线、避坑指南与发布前必检清单，二次开发或新增主题时**务必遵守**。  
> 文档导航：[README](../README.md) · [01 本项目架构](./01-ARCHITECTURE.md) · [02 实现方法](./02-IMPLEMENTATION.md) · [03 自定义指导](./03-CUSTOMIZATION.md) · [04 相关规范](./04-SPECIFICATIONS.md) · **05 注意事项**

---

## 5.1 Kettu 平台硬红线与 Schema 强约束

### 1. 独立主题包与配套插件包的文件数、体积与命名规范
- **主项目 · 独立主题包（`dist/themes/composer-studio`）**：
  - Kettu Marketplace 限制单个主题包 **≤ `500` 个文件** 且 **≤ `25.0 MB`**；当前 `v0.1.4` 为 **`80/500` 文件 / `1.49 MB`**。
  - 独立主题 `theme.json` 中的 `name` **必须包含稳定 ASCII 英文名**（`Composer Aura Studio`），因为 Kettu 市场按 `name` 中的 ASCII 字符派生 slug；中英文商店展示标题与简介统一写在 `.kettu/listing.json`。
- **次要项目 · 配套插件包（`dist/composer-aura`）**：
  - Kettu Marketplace 限制单个插件包 **≤ `400` 个文件** 且 **≤ `10.0 MB`**；当前 `v0.1.4` 为 **`210/400` 文件 / `2.57 MB`**；导入高帧率大 GIF 或新增大量自定义 Profile 时需留意配额。

### 2. `theme.json` Schema 强约束（踩坑会直接导致主题被跳过！）
- **`options` 数量上限为 8 项，单个 `choice` 最多 12 个 `choices`**。
- **`tokens.composer-border-width` 必须在 `[0.5, 4]` 区间内**：低于 `0.5`（如 `0.45`）会被 Kettu 主题校验器拒绝。
- **`tokens.motion-easing` 仅接受 Kettu 内置预设枚举**：严禁在 `options[].choices[].patch.tokens.motion-easing` 中写入自定义参数 `cubic-bezier(...)`。
- **1-bit 亚像素信令契约**：`composer-studio` 的第①/②/④/⑤层分别通过 `composer-bg`、`composer-send-fg`、`composer-fg`、`composer-tray-bg` 的 1-bit 亚像素 hex 值做 `@container style(...)` 匹配（绝不借用 `composer-min` / `composer-radius` / `composer-shadow` 造成几何抖动或真机失配）；`accent-style` 绝不可覆写 `composer-send-fg`，二次开发时不要随意修改这些 hex 值。
- **以上全部约束均已在 [scripts/validate.mjs](../scripts/validate.mjs) 中写入自动化强断言。**

### 3. `plugin.json` 零权限、`pane: true` 约束与图标白名单
- 保持 `permissions: []`、`events: []`、`settings: []`，守住「零权限、纯离线」底线。
- **Kettu `action.run` 强约束**：Kettu 服务端 `PluginViews.run()` 只允许 `action.run` 返回的 `open.view` 指向声明了 `"pane": true` 的视图（否则报错 `open.view is not a view of this plugin`）。因此只有工作台主页 `aura-toolkit-preview` 声明 `pane: true`；`aura-toolkit-layers` / `aura-toolkit-pick` / `aura-toolkit-css` / `aura-toolkit-guide` 不声明 `pane`，仅由视图内按钮 `open` 入栈；顶层动作收口为单个 `open-aura-toolkit`。
- **导航栈只进不替换**：Kettu 的 `open` 一律 PUSH，没有 replace / pop，只有用户点左上角 ← 才出栈（出栈后上一页会重新请求 `view.data`，自动刷新）。**禁止**任何视图 `open` 主页或自己的祖先；改样式类按钮一律不带 `open`，由 `view.action` 返回 `{}` 原地重载。`validate.mjs` 会爬取全图断言无环。
- **`form` 视图不适合「边选边看」**：`form` 没有 `body` / 图片槽位，下拉切换只在前端本地 state，不会通知脚本；本插件改用 `list`（逐层微调）+ `detail`（选项按钮 + ```` ```svg ```` 动态预览）。
- **详情页 Markdown 上限**：Kettu `PLUGIN_VIEW_LIMITS.body` 为 `20,000` 字符，所有 `detail` 视图（尤其 `aura-toolkit-css` 的 CSS 正文，五个场景 × 中英文）均必须控制在 `20,000` 字符以内；其它上限：按钮 ≤ 12、至多 1 个 `primary`、badges ≤ 4、行内动作 ≤ 4、按钮文字 ≤ 60、动作 id 须匹配 `^[A-Za-z0-9_.:-]{1,64}$`（已全部写入 `validate.mjs` 自动化断言）。
- 视图与动作的 `icon` **不支持 `'book'`**，只能使用 Kettu 白名单：`alert, bell, branch, bug, calendar, chart, check, clock, code, comment, database, file, flag, folder, globe, info, link, list, lock, mail, play, plus, pull-request, reload, rocket, search, settings, sparkles, star, tag, tool, trash, user`。
- 默认 `npm run build` **绝不**向 `dist/composer-aura/sh.kettu/commands/` 写入包含本机绝对路径的斜杠命令（仅在显式 `--dev-commands` 本地开发时按需生成）。

### 4. `theme.css` 安全白名单
- **允许**：`@property`、`@container style(...)`、`@keyframes`、`@media`、`:has()`、包内相对路径 `url('assets/...')`、`content: ''`。
- **严禁**：任何 `http(s)://` 外链、`@import`、`attr()`、非空字符串 `content: "text"`、`javascript:` / `data:` 脚本、SVG 内联 `<script>` / `<foreignObject>` / `on*` 事件属性。

---

## 5.2 输入框 DOM 视觉避坑指南

1. **避免写入 `backgrounds.composer` 触发全页对比度警告**：
   - Kettu Theme Home 会拿 `backgrounds.*` 的最坏遮罩底色校验 25+ 全局 UI 色槽。所有内置主题与 `apply-overlay.mjs` 均统一将第①层静态底纹挂在 `.ui-ccc__write` 的 `--ca-l1-img` 正交背景栈上，实现 **0 对比度警告**。
2. **第③层整卡边框流光防裁切与 C3 同色融底**：
   - `.ui-ccc > .ui-ccc__body::after` 必须使用 `inset: 0; padding: 1.5px; border-radius: var(--composer-radius, 18px);`，并将 `.ui-ccc__body` / `.ui-ccc__write` 原生边框置为 `border-color: transparent` 消除双线重影；底部淡出须通过背景栈 `--ca-fade-veil` 实现，**切勿**对 `.ui-ccc__write` 使用元素级 `mask-image`（会误淡化发送按钮底部）。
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

- **不要将 `dist/`、`packs/user/`、`aura.user.json` 或 `local/` 提交到 Git**：四者均已纳入 [.gitignore](../.gitignore)，克隆仓库后运行 `npm run build:theme` 可秒级构建主项目独立主题，运行 `npm run build` 可构建全套产物（主主题 + 配套插件 + 叠加 CSS）。
- **Windows PowerShell 5.1 语法**：请使用 `;` 与 `$LASTEXITCODE` 链式执行命令，不要使用 bash 风格的 `&&`。
- **本地更新生效方式**：
  - 主主题：重构建 `dist/themes/composer-studio` 后在 Kettu 重新安装/刷新该本地主题目录即可。
  - 配套插件：重构建 `dist/composer-aura` 后在插件列表点击 **重新加载（Reload）** 即可（如曾安装过早期旧版 `si-shi-aura`，请先卸载旧版）。

---

## 5.5 发布与提交前必跑校验清单

```powershell
# 1. 构建主项目（独立主题）或全量构建（主主题 + 配套插件 + 叠加 CSS）
node scripts/build.mjs --theme-only
if ($LASTEXITCODE -eq 0) { node scripts/build.mjs }

# 2. 全链路自动化校验（主主题 + 配套插件 0 权限、0 全局覆写、0 对比度警告、Schema、WCAG、8 导入器、离线沙箱）
if ($LASTEXITCODE -eq 0) { node scripts/validate.mjs }

# 3. 真实 Kettu DOM 四象限视觉截图验证
if ($LASTEXITCODE -eq 0) { node scripts/verify-dom-visual.mjs }
```

- **4. 主项目（独立主题）发布前检查**：对 `dist/themes/composer-studio` 校验 `theme.json`（英文规范名 `Composer Aura Studio`）与 `.kettu/listing.json`（中英本地化标题与描述），确认 **0 错误、0 警告**；更新 `docs/assets/studio-preview-light.png` / `studio-preview-dark.png` 与 `preview-v6-5layers.png` 保持宣传图与代码同步。
- **5. 次要项目（配套插件）发布前检查**：对 `dist/composer-aura` 运行 Kettu 官方 `marketplace_check`，确认 **0 错误、0 警告**，文件数 `≤ 400`，体积 `≤ 10.0 MB`。
- **6. 真机验收**：在 Kettu 加载主主题 `dist/themes/composer-studio`，确认 0 报错、0 对比度警告、6 场景与 8 项热切（切精灵/粒子无圆角或高度跳变）；如需验收配套插件 `dist/composer-aura`，额外验证预制 4 项开关与「灵框叠加工作台」的预览切换、无环返回和纯 CSS 复制粘贴。
