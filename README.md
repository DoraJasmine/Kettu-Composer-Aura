# 灵框 · 输入框动态微境

> `Kettu-Composer-Aura` / `composer-aura` · `v0.1.2`

**只美化 Kettu 底部输入框，让其余界面保持原貌。零权限、纯离线、零对比度警告。**

灵框是一套专为 Kettu 输入框设计的五层视觉引擎与素材工具链：提供「1 套 8 项自由定制工作室 + 5 套 4 项轻量微调场景预制」；支持为 Nord / Wisteria Mist 等第三方全局主题无损叠加输入框效果；并内置 8 种开源素材格式导入器与创作者工作流，纯 Node.js 零 npm 依赖构建。

![灵框 v0.1.2 五层架构四象限实机渲染效果](docs/assets/preview-v6-5layers.png)

## 核心特性

- **100% 仅美化底部输入框**：视觉样式严格限定在 `[data-kettu-region="composer"]` 与 Theme Home 预览区，不触碰全局配色、侧边栏、消息流或状态栏。
- **零权限 · 纯离线 · 低打扰**：不请求任何网络权限、定位权限或会话读取权限；不监听后台会话事件，不改写全局状态栏，仅按 Kettu 机制保留 1 个按需打开的「灵框叠加工作台」面板入口。
- **自由定制 8/8 项零抖动热切**：支持顶置 **「一键场景预设」**（5 大精选场景 + 纯净起手）+ 下方 **①静态底纹 × ②框内动态 × ③边框流光 × ④四态精灵 × ⑤框外装饰 × ⑥色韵 × ⑦动效节奏** 任意单层覆写，基于 1-bit 亚像素色差通道，切精灵和粒子时圆角与高度纹丝不动。
- **四季常青东方画卷**：内置 4 款固定四季代表水墨/水彩/植物/细线底纹（春分·夏至·霜降·冬至），永不过期，不依赖编译日期。
- **三条清晰使用路径**：原生 Kettu 用户直接启用内置主题；第三方全局主题用户按需打开「灵框叠加工作台」点场景即看预览、一键复制纯 CSS（或用 CLI 打包完整五层）；创作者导入外部素材自动编译「灵框 · 我的素材」工作室。
- **零 npm 依赖，纯 Node.js 构建**：Node.js `>= 18` 即可直接构建，PNG / GIF89a / ZIP 编解码全本地自研，零外链，0 对比度警告。

## 快速开始

### 1. 克隆并构建

```bash
git clone https://github.com/DoraJasmine/Kettu-Composer-Aura.git
cd Kettu-Composer-Aura
npm run build
```

构建产物包含插件包 `dist/composer-aura`、可独立上架主题市场的 `dist/themes/composer-studio`，以及预生成的第三方叠加纯 CSS `dist/overlays-css/`。

可选：运行全链路自动化校验与真机 DOM 视觉验证。

```bash
npm run check
```

### 2. 在 Kettu 安装与启用（按你的使用场景选择路径）

1. 打开 Kettu **市场 › 从本地文件夹安装插件**，选择 `dist/composer-aura`。
2. **路径 A · 使用 Kettu 原生界面（推荐）**：
   - 前往 **市场 › 已安装 › 主题**，启用 **`灵框 · 自由定制（五层混搭）`** 或任意 **5 套场景预制**。
   - 点开主题的 **定制（Theme Home）** 即可所见即所得实时微调，无需打开插件界面。
3. **路径 B · 保留 Nord / Wisteria Mist 等第三方全局主题**：
   - **轻量纯 CSS（插件内一键生成）**：无需切走当前全局主题，在命令面板运行 **「灵框：打开叠加工作台」**（或在会话侧栏 / 已安装插件页打开 **灵框叠加工作台**）：点场景即看动态预览 → 想细调再点「逐层微调」→ 「复制叠加 CSS」粘贴至当前主主题的 **自定义 CSS › 应用**。
   - **完整五层增强主题包（含底纹与小宠）**：在本地仓库运行工作台「使用指南」页给出的 `node src/overlay/apply-overlay.mjs ...` 命令（已按当前配方生成），将完整五层无损打包进第三方主主题后再本地安装。

重新构建后，在插件列表点击 **重新加载（Reload）** 即可应用更新。

## 当前已知不足与使用导引

| 局限项 | 原因说明 | 推荐解决路径 |
| :--- | :--- | :--- |
| **第三方主题「纯 CSS 叠加」不含 ① 静态底纹与 ④ 四态小宠** | Kettu 主题的「自定义 CSS」框仅接受纯 CSS 文本，无法随代码打包本地 SVG/GIF 资源，因此工具箱导出的纯 CSS 仅覆盖 **② 框内动效 + ③ 四态边框流光 + ⑤ 框外粒子**。 | 1. 使用原生界面：直接启用内置主题「灵框 · 自由定制」或 5 套场景（五层齐全）。<br/>2. 保留第三方全局主题且需要底纹/小宠：克隆仓库运行 `node src/overlay/apply-overlay.mjs` 无损生成完整五层增强主题包并本地安装。 |
| **会话侧栏会保留 1 个「灵框叠加工作台」面板入口** | Kettu 运行时规定 `action.run` 仅允许打开声明了 `pane: true` 的视图；为让命令动作与插件页都能正常呼出工作台，主页 `aura-toolkit-preview` 必须保留 `pane: true`（逐层微调 / 选择样式 / 复制 CSS / 使用指南均无 `pane`，仅由主页单向进入）。 | 若只使用原生内置主题，安装独立主题包 `@jasmine/composer-aura-studio` 即可获得零脚本、零面板入口的纯静态体验；若通过插件生成完纯 CSS 并贴入第三方主主题，也可随时停用本插件，已粘贴的 CSS 仍继续生效。 |
| **个人素材导入与自由打包需本地 Node.js 环境** | 插件运行时坚持零权限、纯离线、不读写宿主机文件系统，因此外部素材（Aseprite / GIF / Shimeji 等）导入与主题重编译在本地源码仓库完成。 | 克隆本仓库后使用 `node src/cli/aura.mjs import ...` + `npm run build`（或直接调用仓库内置 `aura-creator` Skill）。 |

## 五大独立视觉图层

| 图层 | 插槽 ID | 挂载位置 | 代表效果 |
| :-: | :--- | :--- | :--- |
| **① 静态底纹** | `backdrop` | `.ui-ccc__write` 底层 `--ca-l1-img` 正交背景栈 | 雪地冰晶、春樱粉雾、深夜雨窗、夏夜草木、极光磨砂、和纸、微点阵、四季东方画卷（春/夏/秋/冬）。 |
| **② 框内动态** | `ambient` | `.ui-ccc__write` 透明动态层 | 漫天飘雪、落樱缤纷、细雨微澜、夏夜流萤、极光流雾、星夜微闪、像素细雨。 |
| **③ 边框流光** | `border` | `.ui-ccc__write::after` | 冰晶极光、双彗星弧、Antigravity 四色环、莫兰迪丝带、琥珀流萤、顶缘极光细轨；随空闲→输入→待发→工作四态自动提亮变速。 |
| **④ 四态精灵** | `companion` | `.ui-ccc__write::before` | 像素小狐狸、三花猫、小云宝四态联动，自动为输入框文字保留安全间距。 |
| **⑤ 框外装饰** | `perimeter` | `.ui-ccc__body::before`、`[data-kettu-region='composer']::before` 与 `.ui-ccc::after` | 立体覆雪、春樱覆檐、雨夜檐露、上方/两侧落雪及 360° 四周流萤与星尘；不拦截鼠标，托盘展开时自动避让。 |

## `1 + 5` 内置主题矩阵

| 类型 | 主题 Slug | 主题名称 | 默认场景与 Theme Home 定制项 |
| :--- | :--- | :--- | :--- |
| **自由定制** | `composer-studio` | **灵框 · 自由定制（五层混搭）** | **8 项零重载热切**：一键场景预设（6 选）+ ①静态底纹（12 选）× ②框内动态（9 选）× ③边框流光（8 选）× ④四态精灵（5 选）× ⑤框外装饰（7 选）× ⑥色韵（9 选）× ⑦动效节奏（4 选），任意单层可独立覆写。 |
| **场景预制** | `preset-winter-snow` | **灵框 · 初雪覆霜** | 雪地冰晶 + 漫天飘雪 + 冰晶流光 + 立体覆雪落雪（支持 4 项微调：精灵切换/开关、框外收敛开关、节奏、圆角）。 |
| **场景预制** | `preset-sakura-cloud` | **灵框 · 春樱云宝** | 春樱粉雾 + 落樱微风 + 莫兰迪丝带 + 小云宝 + 春樱覆檐（支持 4 项微调）。 |
| **场景预制** | `preset-rainy-fox` | **灵框 · 雨夜像素狐** | 深夜雨窗 + 像素细雨 + 双彗星弧 + 小狐狸 + 檐露滴落（支持 4 项微调）。 |
| **场景预制** | `preset-firefly-cat` | **灵框 · 夏夜三花猫** | 夏夜草木 + 暖金浮光 + 琥珀流光 + 三花猫 + 360° 四周流萤（支持 4 项微调）。 |
| **场景预制** | `preset-antigravity-aurora` | **灵框 · 极光流光** | 极光磨砂 + 极光流雾 + 四色状态流光环 + 四周星尘（支持 4 项微调）。 |

## 叠加到第三方全局主题

### 方式一：按需纯 CSS 导出（零依赖，推荐）

1. 在 Kettu 运行命令 **「灵框：打开叠加工作台」**，打开离线的 **灵框叠加工作台**。
2. 点 **❄️ 初雪 / 🌸 春樱 / 🌧️ 雨夜 / ✨ 夏萤 / 🌌 极光** 任一场景，上方动态预览立刻切换；想细调就点 **逐层微调** → 选一层 → 点选项即看效果，左上角 ← 返回。
3. 点 **复制叠加 CSS**，粘贴到你当前第三方主主题的 **自定义 CSS › 应用**。贴入后效果永久归属该主题，你甚至可以停用灵框插件。

也可直接复制本地构建产物 `dist/overlays-css/*.css`。

### 方式二：完整五层增强主题包 CLI（含静态底纹与四态精灵）

如需在第三方主主题上同时叠加静态底纹与四态像素精灵，运行无损叠加 CLI（100% 保留原全局配色、字体与 `theme.css`，零对比度警告）：

```bash
node src/overlay/apply-overlay.mjs --theme="C:/path/to/wisteria-mist" \
  --backdrop=snowfield-frost --ambient=snowfall --border=ice-crystal \
  --companion=fox --perimeter=snow-crown --tempo=serene
```

输出位于 `dist/overlays/<原主题名>-composer-aura`，在 Kettu 安装该本地主题目录即可。

## 创作者工作流：导入外部素材与个人混搭

仓库内置创作者技能 [`.agents/skills/aura-creator/SKILL.md`](.agents/skills/aura-creator/SKILL.md) 与零依赖 CLI：

- **导入外部素材（8 种格式自动识别）**：支持 Aura Pack、Lively Wallpaper、Aseprite JSON+PNG、Shimeji-ee、PNG 精灵表、VS Code Pets / 多 GIF、VPet / PNG 帧序列及单文件媒体，落盘至 gitignore 的 `packs/user/<id>/`。
- **自动生成「灵框 · 我的素材」工作室**：只要 `packs/user/` 中导入了底纹或精灵，运行 `npm run build` 即自动编译额外的 **`composer-user-studio`（灵框 · 我的素材）**，让你在 Kettu Theme Home 直接实时热切自己的素材！
- **个人主题配置独立隔离**：`aura compose` 会将个人主题写入 gitignore 的 `aura.user.json`，绝不污染受版本控制的 `aura.config.json`。

```bash
# 导入 Aseprite 像素宠物并自动重构建（生成「灵框 · 我的素材」工作室）
node src/cli/aura.mjs import ./my-pet/pet.json --id=my-pet --slow=1.25 --build

# 导入单张静态底纹
node src/cli/aura.mjs import ./desk-bg.png --slot=backdrop --id=my-desk --build

# 固化个人五层主题（写入 aura.user.json 并自动重构建）
node src/cli/aura.mjs compose my-winter-fox --name="灵框 · 我的冬雪小狐狸" \
  --backdrop=snowfield-frost --ambient=snowfall --border=ice-crystal \
  --companion=fox --perimeter=snow-crown --accent=ice-blue
```

## 项目结构

```text
Kettu-Composer-Aura/
├── aura.config.json                    # 1 + 5 内置主题矩阵配置
├── aura.user.json                      # 个人混搭主题配置（默认不提交 Git）
├── .agents/skills/aura-creator/        # 仓库内创作者 Agent 工作流技能
├── package.json                        # 构建、校验、叠加与素材管理脚本入口
├── packs/
│   ├── builtin/                        # 内置声明式素材包示例
│   └── user/                           # 用户导入素材（默认不提交 Git）
├── scripts/
│   ├── build.mjs                       # 构建 dist/composer-aura 与叠加 CSS
│   ├── render-previews.mjs             # 生成 960×540 明暗双模预览图
│   ├── validate.mjs                    # 全链路自动化校验
│   └── verify-dom-visual.mjs           # 真实 Kettu DOM 四象限视觉验证
├── src/
│   ├── manifest.mjs                    # 零权限 plugin.json 清单生成器
│   ├── cli/aura.mjs                    # 素材导入与个人主题管理 CLI
│   ├── core/                           # PNG/GIF89a/ZIP 编解码、注册表与编译器
│   ├── importers/                      # 8 种素材格式自动嗅探导入器
│   ├── overlay/apply-overlay.mjs       # 第三方主题五层无损叠加 CLI
│   ├── runtime/                        # 零权限离线按需工具箱 QuickJS 运行时
│   └── theme/                          # 五大视觉图层引擎、四季画卷与 Studio/Additive CSS
├── docs/                               # 5 篇核心文档与实机效果图
└── dist/                               # 本地构建产物（默认不提交 Git）
    ├── composer-aura/                  # 插件包（在 Kettu 中安装或上架插件市场）
    ├── themes/composer-studio/         # 独立主题包（含 .kettu/listing.json，可上架主题市场）
    └── overlays-css/                   # 可直接粘贴的第三方主题叠加 CSS
```

## 文档导航

1. **[本项目架构](docs/01-ARCHITECTURE.md)**：产品边界、双层协同架构、五层正交挂载点、`1 + 5` 主题矩阵与零权限工具箱设计。
2. **[实现方法](docs/02-IMPLEMENTATION.md)**：DOM 隔离、1-bit 亚像素信令通道、五层渲染、四态状态机与零依赖编解码。
3. **[自定义指导](docs/03-CUSTOMIZATION.md)**：原生 Theme Home 定制、第三方无损叠加、素材导入与创作者二次开发。
4. **[相关规范](docs/04-SPECIFICATIONS.md)**：`aura-pack.json` Schema、`5 + 2` 插槽、8 种格式识别与配置规范。
5. **[注意事项](docs/05-PRECAUTIONS.md)**：Kettu 平台约束、对比度与无障碍护栏、发布与本地校验清单。

## License

基于 [MIT License](LICENSE) 开源。
