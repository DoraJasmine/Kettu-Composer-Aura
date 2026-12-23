# 灵框 · 输入框动态微境

> `Kettu-Composer-Aura` / `si-shi-aura` · `v0.1.0`

**只美化 Kettu 底部输入框，让其余界面保持原貌。**

灵框将输入框拆分为五大正交视觉图层，提供「1 个自由定制主主题 + 5 个精品场景预制」。图层可以独立切换、自由混搭、同屏叠加；插件服务与主题视觉彻底解耦。项目以纯 Node.js 构建，零 npm 依赖，并支持 8 种开源素材格式导入。

![灵框 v0.1.0 五层正交架构四象限实机渲染效果](docs/assets/preview-v6-5layers.png)

## 核心特性

- **100% 仅美化底部输入框**：视觉样式严格限定于 `[data-kettu-region="composer"]` 与主题定制预览区，不改写全局背景、侧边栏、消息流、全局颜色 Token 或 Kettu 源码。
- **五大正交独立图层**：静态底纹、框内动态、边框流光、四态精灵、框外覆盖与粒子各有独立挂载点和切换通道，可任意组合，零重载实时预览。
- **`1 + 5` 主题矩阵**：一套全能自由定制主主题，加五套开箱即用的精品场景预制；既可逐层搭配，也可一键启用完整场景。
- **插件与主题彻底解耦**：视觉配置全部收口至 Kettu「主题 › 定制」；插件只负责实时节气与天气状态栏、素材指南和第三方主题 CSS 导出等服务。
- **0 对比度警告**：只使用 6 个输入框专属色槽，通过正交 CSS 变量挂载底纹，避免全局对比度误报；同时支持系统减动设置与静态回退。
- **零 npm 依赖，纯 Node.js 构建**：Node.js `>= 18` 即可构建，无需 `npm install`；PNG、GIF89a、ZIP 编解码与素材生成均使用 Node.js 内置能力，产物本地自包含、无外链。
- **8 种素材格式自动识别**：可导入 Aura Pack、Lively Wallpaper、Aseprite、Shimeji-ee、PNG 精灵表、VS Code Pets / 多 GIF、VPet / PNG 帧序列及单文件媒体。

## 快速开始

### 1. 克隆并构建

```bash
git clone https://github.com/DoraJasmine/Kettu-Composer-Aura.git
cd Kettu-Composer-Aura
npm run build
```

构建产物位于 `dist/si-shi-aura`，第三方主题叠加 CSS 位于 `dist/overlays-css/`。

可选：运行全链路自动化校验。

```bash
npm run validate
```

### 2. 在 Kettu 安装与启用

1. 打开 Kettu **市场 › 从本地文件夹安装插件**，选择本地目录 `dist/si-shi-aura`。
2. 在 **市场 › 已安装 › 插件** 中启用 **灵框 · 输入框动态微境**。
3. 前往 **市场 › 已安装 › 主题**，启用 **灵框 · 自由定制（五层混搭）** 或任一精品预制。
4. 打开所选主题的 **定制** 页面，即可实时切换五层效果并调整动效节奏（预制主题支持动效节奏与圆角微调）。

重新构建后，在插件列表点击 **重新加载（Reload）** 即可应用更新。

## 五大正交图层

| 图层 | 插槽 ID | 挂载位置 | 能力与代表效果 |
| :-: | :--- | :--- | :--- |
| **① 静态底纹** | `backdrop` | `.ui-ccc__write` 的 `--ca-l1-img` 正交背景栈 | 雪地冰晶、春樱粉雾、深夜雨窗、夏夜草木、极光磨砂、和纸、微点阵与节气静底；轻盈透底，中区保持高对比。 |
| **② 框内动态** | `ambient` | `.ui-ccc__write` 透明动态层 | 在静态底纹上叠加飘雪、落樱、细雨、流萤、极光、星光或像素雨；透明粒子瓦片不会遮盖第①层。 |
| **③ 边框流光** | `border` | `.ui-ccc__write::after` | 冰晶、双彗星、Antigravity 四色环、莫兰迪丝带等；随空闲、输入、待发、AI 工作四态自动提亮与变速。 |
| **④ 四态精灵** | `companion` | `.ui-ccc__write::before` | 像素狐狸、三花猫、小云宝随四种输入状态切换动作，并为文字自动保留安全间距。 |
| **⑤ 外围覆盖与粒子** | `perimeter` | `.ui-ccc__body::before`、`[data-kettu-region='composer']::before` 与 `.ui-ccc::after` | 厚雪覆顶、春樱积瓣、雨檐露珠，以及上方、两侧或 360° 四周粒子；上方粒子自动避让顶部横幅且不拦截鼠标操作。 |

另有两个辅助资产槽：`accent` 提供输入框专属配色与二十四节气色韵，`icon` 提供发送按钮矢量图标。

## `1 + 5` 主题矩阵

| 类型 | 主题 Slug | 主题名称 | 默认场景 |
| :--- | :--- | :--- | :--- |
| **自由定制** | `composer-studio` | **灵框 · 自由定制（五层混搭）** | 五层独立实时热切；默认组合雪地冰晶、框内飘雪、冰晶流光、像素狐狸与覆雪落雪。 |
| **精品预制** | `preset-winter-snow` | **灵框 · 冬日覆雪初霜** | 雪地冰晶 + 漫天慢雪 + 冰晶流光 + 立体厚雪与外围飘雪。 |
| **精品预制** | `preset-sakura-cloud` | **灵框 · 春樱微风小云宝** | 春樱粉雾 + 落樱微风 + 莫兰迪丝带 + 四态小云宝 + 春樱覆檐。 |
| **精品预制** | `preset-rainy-fox` | **灵框 · 雨夜窗景像素狐** | 深夜雨窗 + 像素细雨 + 双彗星流光 + 四态小狐狸 + 檐露滴落。 |
| **精品预制** | `preset-firefly-cat` | **灵框 · 夏夜流萤三花猫** | 夏夜草木 + 暖金浮光 + 琥珀流光 + 四态三花猫 + 360° 四周流萤。 |
| **精品预制** | `preset-antigravity-aurora` | **灵框 · Antigravity 极光流光** | 极光磨砂 + 极光流雾 + 四色状态流光环 + 四周星尘。 |

## 叠加到第三方全局主题

使用 Wisteria Mist、Nord 等全局主题时，可以保留原主题，仅叠加输入框效果。

### 方式一：复制叠加 CSS

1. 打开 Kettu 侧边栏 **灵框服务台 › 第三方主题 CSS 导出器**。
2. 选择 **框内动态、边框流光、外围覆盖与粒子**，以及配色来源和动效节奏。
3. 生成并复制纯 CSS，粘贴到当前主主题的 **主题主页 › 自定义 CSS**，点击应用。

也可以直接使用构建生成的 `dist/overlays-css/*.css`。

### 方式二：生成增强主题包

如需将动态背景与原生主题设置一并打包，可运行无损叠加 CLI：

```bash
node src/overlay/apply-overlay.mjs --theme="C:/path/to/wisteria-mist" --effect=rain --intensity=balanced
```

命令支持主题目录或 Format 1 `.json` 文件，默认输出至 `dist/overlays/<原主题名>-composer-aura`。原主题的配色、字体、代码主题、图标与 `theme.css` 均会保留。

## 导入开源素材

支持传入单文件、目录或 `.zip`，导入结果保存到 `packs/user/<id>/`：

| 格式 | 自动识别与处理 |
| :--- | :--- |
| **Aura Pack** | 校验 `aura-pack.json`，净化 SVG 并安全拷贝。 |
| **Lively Wallpaper** | 识别 `LivelyInfo.json`，提取媒体与标题、作者元数据。 |
| **Aseprite JSON + PNG** | 解析帧与 `frameTags`，映射四态并编码透明 GIF89a。 |
| **Shimeji-ee** | 从目录或 ZIP 提取姿势关键帧，生成四态精灵。 |
| **PNG 精灵表** | 按 `--cols` / `--rows` 网格切片并编码动画。 |
| **VS Code Pets / 多 GIF** | 按关键词与毛色聚合四态，可无损重定时降速。 |
| **VPet / PNG 帧序列** | 识别状态目录、帧命名与帧时长，合成透明动画。 |
| **单文件媒体** | 支持 GIF、PNG、JPG、WebP、SVG，按媒体类型与 `--slot` 注册。 |

```bash
# Aseprite：导入后同时重新构建
node src/cli/aura.mjs import ./my-pet/pet.json --id=my-pet --slow=1.25 --build

# PNG 精灵表：4 列 × 4 行
node src/cli/aura.mjs import ./hero-sheet.png --id=hero-pet --cols=4 --rows=4

# 单张静态底图
node src/cli/aura.mjs import ./desk-bg.png --slot=backdrop --id=my-desk
```

完整参数、四态关键词映射与素材包 Schema 见[自定义指导](docs/03-CUSTOMIZATION.md)和[相关规范](docs/04-SPECIFICATIONS.md)。

## CLI 与 Kettu 斜杠命令

### 本地 CLI

| 命令 | 用途 |
| :--- | :--- |
| `npm run build` | 构建插件、`1 + 5` 主题、预览图与叠加 CSS。 |
| `npm run validate` | 校验作用域隔离、Schema、对比度、8 类导入器与 QuickJS 沙箱。 |
| `npm run verify-visual` | 使用真实 Kettu DOM 生成四象限视觉验证截图。 |
| `npm run sync` | 同步当前位置天气与今日节气并重新构建。 |
| `node src/cli/aura.mjs list [slot]` | 查看全部或指定插槽的素材 ID。 |
| `node src/cli/aura.mjs profiles` | 查看当前主题矩阵及五层配置。 |
| `node src/cli/aura.mjs import <路径> [参数]` | 自动识别并导入外部素材。 |
| `node src/cli/aura.mjs compose <slug> [参数]` | 混搭五层并生成主题预设，默认自动重新构建。 |
| `node src/cli/aura.mjs remove-pack <id>` | 删除用户导入的素材包。 |
| `node src/cli/aura.mjs remove-profile <slug>` | 删除自定义主题预设。 |

五层混搭示例：

```bash
node src/cli/aura.mjs compose my-winter-fox --name="灵框 · 我的冬雪小狐狸" --backdrop=snowfield-frost --ambient=snowfall --border=ice-crystal --companion=fox --perimeter=snow-crown --accent=xiaoxue --icon=sparkle-arrow
```

### Kettu 斜杠命令

| 命令 | 用途 |
| :--- | :--- |
| `/aura-packs` | 查看五层素材清单与主题矩阵。 |
| `/aura-import <路径或ZIP>` | 导入外部素材包。 |
| `/aura-compose <slug> [参数]` | 混搭五层并固化为主题预设。 |
| `/aura-sync [城市]` | 同步实时天气、节气与物候。 |
| `/aura-overlay --theme=<路径> [参数]` | 为第三方全局主题生成增强主题包。 |

## 项目结构

```text
Kettu-Composer-Aura/
├── aura.config.json                 # 1 + 5 主题矩阵与自定义混搭预设
├── package.json                     # 构建、校验、同步与叠加脚本入口
├── packs/
│   ├── builtin/                     # 内置声明式素材包示例
│   └── user/                        # 用户导入素材（默认不提交 Git）
├── scripts/
│   ├── build.mjs                    # 构建插件、主题、预览图与叠加 CSS
│   ├── render-previews.mjs          # 生成 960×540 明暗双模预览图
│   ├── validate.mjs                 # 全链路自动化校验
│   └── verify-dom-visual.mjs        # 真实 Kettu DOM 视觉验证
├── src/
│   ├── manifest.mjs                 # Kettu plugin.json 清单生成器
│   ├── cli/aura.mjs                 # 素材与主题管理 CLI
│   ├── core/                        # PNG/GIF89a/ZIP 编解码、注册表与编译器
│   ├── importers/                   # 8 种素材格式自动嗅探导入器
│   ├── overlay/                     # 第三方主题无损叠加 CLI
│   ├── runtime/                     # QuickJS 运行时：节气、天气、状态与服务台
│   ├── sync/                        # 天气与节气同步脚本
│   └── theme/                       # 五层视觉引擎、节气色板与叠加 CSS
├── docs/                            # 核心文档与实机效果图
└── dist/                            # 本地构建产物（默认不提交 Git）
    ├── si-shi-aura/                 # 在 Kettu 中选择此目录安装
    └── overlays-css/                # 可直接粘贴的第三方主题叠加 CSS
```

## 文档导航

1. **[本项目架构](docs/01-ARCHITECTURE.md)**：项目定位、双层协同架构、五层挂载点、`1 + 5` 主题矩阵与解耦设计。
2. **[实现方法](docs/02-IMPLEMENTATION.md)**：DOM 隔离、五层渲染、零重载热切、四态状态机、零依赖编解码与 QuickJS 打包。
3. **[自定义指导](docs/03-CUSTOMIZATION.md)**：主题定制、第三方叠加、CLI 混搭、素材导入与源码二次开发。
4. **[相关规范](docs/04-SPECIFICATIONS.md)**：`aura-pack.json` Schema、`5 + 2` 插槽、8 种格式识别与配置规范。
5. **[注意事项](docs/05-PRECAUTIONS.md)**：Kettu 平台约束、视觉避坑、对比度与无障碍要求、发布校验清单。

## License

基于 [MIT License](LICENSE) 开源。
