# 灵框 · 输入框动态微境 (`Kettu-Composer-Aura` / `si-shi-aura` v0.1.0)

**100% 保持 Kettu 其余界面原貌，将底部输入框正交解耦为五大独立视觉图层，内置「1 个五层自由定制主主题 + 5 个开箱即用精品场景预制」矩阵，彻底解耦插件服务与主题视觉定制，零外部依赖纯 Node.js 构建，支持 8 种常见开源素材格式一键导入。**

![灵框 v0.1.0 五层正交架构四象限实机渲染效果](docs/assets/preview-v6-5layers.png)

---

## 核心亮点

- **严格限定作用域**：只作用于 `[data-kettu-region="composer"]`，绝不修改 Kettu 的全局背景、侧边栏、消息流或受保护弹窗。
- **五大正交独立视觉图层**：底纹静态背景、框内动态效果、边框状态流光、四态像素精灵、框外立体覆盖与四周粒子互不冲突，可同屏叠加、零重载实时热切。
- **全新 `1 + 5` 主题矩阵**：1 套全能自由定制主主题（`composer-studio`）+ 5 套开箱即用精品场景预制。
- **插件与主题彻底解耦**：内置主题的所有视觉定制 100% 收口至 Kettu「主题 › 定制」页；插件本体定位为「灵框服务台」（实时 24 节气与定位天气状态栏 + 素材盘点与指南 + 第三方全局主题 CSS 导出器）。
- **零外部运行时依赖 & 无障碍护栏**：纯 Node.js（`>= 18`）自研 PNG / GIF89a / ZIP 编解码与矢量生成，全量满足 WCAG ≥ 4.5:1 对比度与 `prefers-reduced-motion` 护栏，100% 通过 Kettu 官方 `marketplace_check`（0 错误、0 警告）。

---

## 快速开始（构建与安装到 Kettu）

本项目**零外部 npm 依赖**，只需安装 Node.js `>= 18`：

```bash
# 1. 克隆仓库
git clone https://github.com/DoraJasmine/Kettu-Composer-Aura.git
cd Kettu-Composer-Aura

# 2. 构建 Kettu 插件包（输出到 dist/si-shi-aura）
npm run build

# 3. 可选：运行全链路自动化校验（作用域隔离 / WCAG 对比度 / 8 大导入器 / QuickJS 沙箱）
npm run validate
```

### 在 Kettu 中安装与启用
1. 打开 Kettu → **市场 (Marketplace) › 从本地文件夹安装插件**，选择构建产物目录：`dist/si-shi-aura`。
2. **默认主题用户**：前往 **市场 › 已安装 › 主题**，启用 **`灵框 · 自由定制（五层混搭）`**（点开「定制」即可实时热切五层效果）或任一套精品场景预制。
3. **第三方全局主题用户**（如 Wisteria Mist / Nord 等）：打开左侧 **「灵框服务台」** → **「第三方主题 CSS 导出器」**，复制生成的纯 CSS 贴入当前主主题的「自定义 CSS」即可无损叠加（也可直接使用构建生成的 `dist/overlays-css/*.css`）。

---

## 五大正交独立视觉图层（互不冲突、可自由叠加）

| 图层 | 插槽 ID | DOM 挂载点 | 说明与内置代表效果 |
| :-: | :--- | :--- | :--- |
| **①** | `backdrop` | `backgrounds.composer`（`.kettu-theme-bg`） | **底纹静态背景**：`snowfield-frost`（雪地冰晶霜花）、`sakura-mist`、`rainy-window`、`firefly-meadow`、`aurora-frost-glass`、二十四节气静底、和纸/微点阵，或外部图片。原生支持**底纹通透度**与**柔焦模糊**滑块。 |
| **②** | `ambient` | `.ui-ccc__write` 透明动态层 | **输入框内部动态背景**（与①完全解耦叠加）：`snowfall`（框内漫天飘雪，可直接叠在①雪地底纹之上）、`sakura-fall`、`rain-drops`、`firefly-glow`、`aurora-flow`、`starlight`、`pixel-rain`、`none`。 |
| **③** | `border` | `.ui-ccc__write::after` | **边框状态流光**：随 `idle`（空闲慢呼吸）→ `typing`（聚焦提亮加速）→ `ready`（就绪凝聚）→ `working`（AI 工作高速流转）四态自动切换。内置 `ice-crystal`、`comet-dual`、`antigravity`、`silk`、`firefly-amber`、`rail`、`none`。 |
| **④** | `companion` | `.ui-ccc__write::before` | **四态精灵宠物**（自动避让输入文字）：随四态自动切换动作。内置 `fox`、`cat`、`cloud`、`none`，支持导入 Aseprite / VS Code Pets / Shimeji / VPet。 |
| **⑤** | `perimeter` | `.ui-ccc__body::before` + `.ui-ccc::before/::after` | **输入框外围覆盖与外围粒子**：在输入框外部渲染立体覆顶/肩角与上方、两侧及 360° 四周粒子环。内置 `snow-crown`（立体厚雪覆顶 + 外围六角雪花）、`sakura-eave`、`firefly-surround`（360° 萤火游弋）、`rain-eave`、`stardust-orbit`、`none`。 |

*(另配两个辅助资产插槽：`accent` 配色与 24 节气色韵、`icon` 发送按钮矢量图标 `sparkle-arrow` / `kubai-line` / `pixel-arrow`。)*

---

## `1 + 5` 精品主题矩阵

| 定位 | 主题 Slug | 主题名称 | 核心特色 |
| :--- | :--- | :--- | :--- |
| **全能主主题（1）** | `composer-studio` | **灵框 · 自由定制（五层混搭）** | 在 Kettu 主题定制页通过 **5 个独立下拉框**零重载实时热切全部五层效果 + 动效节奏 + 底纹通透度 + 底纹柔焦模糊 |
| **精品预制（5）** | `preset-winter-snow` | **灵框 · 冬日覆雪初霜** | 雪地冰晶底纹 + 框内漫天慢雪 + 冰晶状态流光 + 立体厚雪覆顶与外围飘雪 |
| | `preset-sakura-cloud` | **灵框 · 春樱微风小云宝** | 春樱粉雾底纹 + 框内落樱微风 + 莫兰迪丝带流光 + 四态小云宝 + 春樱覆檐 |
| | `preset-rainy-fox` | **灵框 · 雨夜窗景像素狐** | 深夜雨窗散景 + 框内像素细雨 + 双彗星流光弧 + 四态小狐狸 + 檐露滴落 |
| | `preset-firefly-cat` | **灵框 · 夏夜流萤三花猫** | 夏夜草木微岚 + 框内暖金浮光 + 流萤暖金流光 + 四态三花猫 + 360° 四周流萤 |
| | `preset-antigravity-aurora` | **灵框 · Antigravity 极光流光** | 极光磨砂静底 + 框内极光流雾 + 360° 四色加速流光环 + 框外四周星尘环绕 |

---

## 常用命令行 & Kettu 斜杠命令

```powershell
# 1. 查看五层（+ 辅助槽）已注册素材包 & 1+5 主题矩阵
node src/cli/aura.mjs list
node src/cli/aura.mjs profiles

# 2. 导入外部素材（自动嗅探 Aseprite / SpriteSheet / VPet / VS Code Pets / Shimeji ZIP / Lively / GIF / PNG / SVG）
node src/cli/aura.mjs import ./my-pet/pet.json --id=my-pet
node src/cli/aura.mjs import ./vscode-pets/media/cat --id=vsc-cat --slow=1.5
node src/cli/aura.mjs import ./mochi-shimeji.zip --id=mochi
node src/cli/aura.mjs import ./cozy-desk.png --slot=backdrop --id=cozy-desk

# 3. 自由混搭五大正交图层并自动重构建插件
node src/cli/aura.mjs compose my-winter-fox `
  --name="灵框 · 我的冬雪小狐狸" `
  --backdrop=snowfield-frost `
  --ambient=snowfall `
  --border=ice-crystal `
  --companion=fox `
  --perimeter=snow-crown `
  --accent=xiaoxue `
  --icon=sparkle-arrow

# 4. 同步当前位置实时天象 + 全链路校验 + 真实 DOM 视觉截图验证
npm run sync
npm run validate
npm run verify-visual
```

在 Kettu 聊天中也可直接使用内置斜杠命令：`/aura-import` · `/aura-compose` · `/aura-packs` · `/aura-sync` · `/aura-overlay`。

---

## 项目结构

```text
Kettu-Composer-Aura/
├── aura.config.json                  # 1+5 主题矩阵与用户自定义混搭配置
├── package.json                      # 零外部依赖脚本入口（build / validate / sync / verify-visual）
├── packs/builtin/                    # 内置声明式素材包示例（用户导入包保存在 packs/user/，默认 gitignore）
├── scripts/
│   ├── build.mjs                     # 一键编译 Kettu 插件包（dist/si-shi-aura）与叠加 CSS
│   ├── render-previews.mjs           # 生成 960×540 明暗双模主题预览图
│   ├── validate.mjs                  # 全链路自动化校验套件
│   └── verify-dom-visual.mjs         # 真实 Kettu DOM 四象限视觉回归截图脚本
├── src/
│   ├── cli/aura.mjs                  # 命令行工具（list / profiles / import / compose / remove）
│   ├── core/                         # 纯 Node 编解码器（PNG/GIF89a/ZIP）、素材注册表与五层编译器
│   ├── importers/                    # 8 种外部开源素材格式自动嗅探导入器
│   ├── overlay/                      # 第三方主题无损叠加 CLI
│   ├── runtime/                      # QuickJS 沙箱插件运行时（实时节气、天气与灵框服务台）
│   ├── sync/                         # 自动定位天气与 24 节气同步脚本
│   ├── theme/                        # 五大视觉图层引擎（底纹/框内动态/边框流光/四态精灵/外围粒子）
│   └── manifest.mjs                  # Kettu plugin.json 清单生成器
└── docs/                             # 完整中文文档与离线可视化图鉴
```

---

## 文档索引

- **完整项目手册（五层全表、1+5 矩阵与 Kettu 平台红线）**：[docs/PROJECT_REFERENCE.md](docs/PROJECT_REFERENCE.md)
- **新手详细使用指导（零门槛上手）**：[docs/USER_GUIDE.md](docs/USER_GUIDE.md)
- **通用素材包规范与 8 大格式导入指南**：[docs/PACK_SPEC.md](docs/PACK_SPEC.md)
- **精选可直接导入的开源素材清单**：[OPEN_SOURCE_ASSETS_CATALOG.md](OPEN_SOURCE_ASSETS_CATALOG.md)
- **UX 复盘记录与后续待办**：[docs/TODO_AND_UX_NOTES.md](docs/TODO_AND_UX_NOTES.md)
- **功能实现原理与自定义方法**：[docs/IMPLEMENTATION_AND_CUSTOMIZATION.md](docs/IMPLEMENTATION_AND_CUSTOMIZATION.md)
- **架构演进 RFC 与单件图鉴**：[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/COMPONENT_GALLERY.md](docs/COMPONENT_GALLERY.md)

---

## License

[MIT](./LICENSE)
