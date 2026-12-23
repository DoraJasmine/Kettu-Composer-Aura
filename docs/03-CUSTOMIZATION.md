# 3. 自定义指导

> 本文档覆盖三条完整使用与扩展路径：原生界面零门槛热切、第三方全局主题无损叠加、创作者导入外部素材与源码二次开发。  
> 文档导航：[README](../README.md) · [01 本项目架构](./01-ARCHITECTURE.md) · [02 实现方法](./02-IMPLEMENTATION.md) · **03 自定义指导** · [04 相关规范](./04-SPECIFICATIONS.md) · [05 注意事项](./05-PRECAUTIONS.md)

---

## 3.1 路径 A：主线 · 独立主题 `Composer Aura Studio` 实时热切（推荐）

### 方式 1：独立主主题（8 项零重载热切 · 纯静态零脚本）
1. 在 Kettu 打开 **市场 › 主题**，搜索安装 **`Composer Aura Studio`**（或本地执行 `npm run build:theme` 后安装 `dist/themes/composer-studio`）并启用。
2. 点开该主题进入 **定制（Theme Home）**，即可实时调整全部 8 项独立控制（零几何抖动、0 对比度警告）：
   - **一键场景预设（6 选）**：初雪 · 雪地小狐 / 春樱 · 小云宝 / 雨夜 · 像素狐 / 夏夜 · 三花猫 / 极光 · 流光 / 纯净留白（一键切换全部 5 层 + 配色）；
   - **① 静态底纹（12 选，默认跟随预设）**：雪地霜花、春樱粉雾、深夜雨窗、夏夜草木、极光磨砂、温润和纸、四季常青东方画卷（春分/夏至/霜降/冬至）、或纯净原底；
   - **② 框内动态（9 选，默认跟随预设）**：漫天飘雪、落樱缤纷、细雨微澜、夏夜流萤、极光流雾、星夜微闪、像素细雨、关闭；
   - **③ 边框流光（8 选，默认跟随预设）**：冰晶极光、双彗星弧、Antigravity 四色环、莫兰迪丝带、琥珀流萤、顶缘极光细轨、关闭；
   - **④ 四态精灵（5 选，默认跟随预设）**：像素小狐狸、像素三花猫、像素小云宝、关闭；
   - **⑤ 框外装饰（7 选，默认跟随预设）**：冬日覆雪、春樱覆檐、四周流萤、雨夜檐露、星尘环绕、关闭；
   - **⑥ 色韵与发送键（9 选，默认跟随预设）**：原生中性、初霜冰蓝、春樱藕荷、听雨天青、流萤琥珀、极光星紫、竹青翠微、丹枫暖棕；
   - **⑦ 动效节奏（4 选）**：柔缓冥想 / 舒缓自然 / 灵动轻快 / 静谧无动画。

### 方式 2：5 套轻量场景预制（由次要配套插件附带）
如果你安装了次要配套插件 `dist/composer-aura`，还附带 5 套 4 项轻量微调的场景预制（**四态精灵切换/关闭、框外装饰开关、动效节奏、圆角微调**）：
- `preset-winter-snow`（**灵框 · 初雪覆霜**）
- `preset-sakura-cloud`（**灵框 · 春樱云宝**）
- `preset-rainy-fox`（**灵框 · 雨夜像素狐**）
- `preset-firefly-cat`（**灵框 · 夏夜三花猫**）
- `preset-antigravity-aurora`（**灵框 · 极光流光**）

---

## 3.2 路径 B：无损叠加到第三方全局主题（如 Wisteria Mist / Nord）

如果你想保留当前第三方全局主题，无需切走它：

### 方式 1：按需离线叠加工作台（纯 CSS，覆盖 ②③⑤ 层 · 无需克隆仓库）
1. 在 Kettu 打开 **市场 › 插件**，搜索 **`Composer Aura`**（或 **`灵框`**）安装配套插件 `@jasmine/composer-aura`（也可克隆仓库执行 `npm run build` 后安装本地 `dist/composer-aura`）；
2. 运行命令 **「灵框：打开叠加工作台」**（或在侧栏打开 **灵框叠加工作台**）；
3. 点场景即时查看动态预览，如需细调点击 **逐层微调**（支持 ② 框内动效、③ 边框流光、⑤ 框外装饰、强调色、动效节奏与可见度）；
4. 点击 **复制叠加 CSS**，贴入当前第三方主主题的 **主题主页 › 自定义 CSS › 应用** 即可生效（本地构建也会在 `dist/overlays-css/*.css` 导出 6 套即用纯 CSS）。

> 贴入后 CSS 已完全归属你的第三方主题，之后可以随时停用配套插件。

### 方式 2：五层增强主题包 CLI（含 ①静态底纹 + ④四态精灵，0 对比度警告）
```powershell
node src/overlay/apply-overlay.mjs --theme="C:/path/to/wisteria-mist" `
  --backdrop=snowfield-frost --ambient=snowfall --border=ice-crystal `
  --companion=fox --perimeter=snow-crown --tempo=serene
```
默认输出至 `dist/overlays/<原主题名>-composer-aura`，100% 保留原全局配色、字体、图标与原 `theme.css`，在 Kettu 安装该主题目录即可。

---

## 3.3 路径 C：创作者素材导入与个人混搭（本地源码工具链）

**最省事的方式**：用 Kettu 或 Coding Agent 打开本仓库，把图片、GIF 或素材压缩包直接交给 Agent，说一句「帮我导入到灵框」，它会自动调用内置创作者技能 [`.agents/skills/aura-creator/SKILL.md`](../.agents/skills/aura-creator/SKILL.md) 完成识别、导入与构建。

也可以在终端手动运行零依赖 CLI：

### 1. 查看五层素材 ID 与主题清单
```powershell
node src/cli/aura.mjs list            # 查看全部 5+2 插槽内置与个人素材
node src/cli/aura.mjs list perimeter  # 仅查看第⑤层框外装饰
node src/cli/aura.mjs profiles        # 查看内置与个人主题矩阵
```

### 2. 导入外部开源素材包（8 种格式自动识别）
导入结果落盘至被 `.gitignore` 忽略的 `packs/user/<id>/`；导入底纹或精灵并重构建后，编译器会自动生成 **「灵框 · 我的素材（自定义混搭）」**（`dist/composer-aura/sh.kettu/themes/composer-user-studio`），在 Kettu 本地安装该主题文件夹（或重载配套插件）即可在 Theme Home 实时热切自己的素材！

```powershell
# 1. Aseprite 导出的 JSON + PNG（自动识别 frameTags 映射到四态）
node src/cli/aura.mjs import ./my-pet/pet.json --id=my-pet --slow=1.25 --build

# 2. VS Code Pets 多 GIF 宠物目录（支持按毛色筛选 + 无损降速柔化）
node src/cli/aura.mjs import ./vscode-pets/media/cat --id=vsc-black-cat --variant=black --slow=1.5 --build

# 3. Shimeji-ee 桌宠包（目录或 .zip，自动提取 shime1..46.png）
node src/cli/aura.mjs import ./mochi-shimeji.zip --id=mochi --build

# 4. VPet / PNG 帧序列目录（自动解析状态目录与帧时长）
node src/cli/aura.mjs import ./my-vpet-frames --id=vpet-pet --slow=1.2 --build

# 5. PNG 精灵图集 Sprite Sheet（按行列网格切片）
node src/cli/aura.mjs import ./hero-sheet.png --id=hero-pet --cols=4 --rows=4 --build

# 6. Lively Wallpaper 壁纸包（含 LivelyInfo.json）
node src/cli/aura.mjs import ./cozy-rain-lively.zip --id=lively-rain --build

# 7. 单张媒体文件（静态底图 / 动态 GIF / 发送图标 SVG）
node src/cli/aura.mjs import ./desk-bg.png --slot=backdrop --id=my-desk --build
node src/cli/aura.mjs import ./rain-loop.gif --slot=ambient --id=my-rain --slow=1.6
node src/cli/aura.mjs import ./arrow-up.svg --slot=icon --id=my-arrow
```

> 删除已导入素材包执行 `node src/cli/aura.mjs remove-pack <id>`。

### 3. 混搭固化个人主题（自动写入 gitignore 的 `aura.user.json`）
```powershell
node src/cli/aura.mjs compose my-winter-fox `
  --name="灵框 · 我的冬雪小狐狸" `
  --backdrop=snowfield-frost `
  --ambient=snowfall `
  --border=ice-crystal `
  --companion=fox `
  --companion-pos=top-right `
  --companion-scale=1.1 `
  --perimeter=snow-crown `
  --accent=ice-blue `
  --icon=sparkle-arrow `
  --shape=balanced
```
- 个人主题保存在 `aura.user.json` 中，不修改受 Git 跟踪的 `aura.config.json`。
- 删除个人主题：`node src/cli/aura.mjs remove-profile <slug>`。
- 完成后，可直接将 `dist/composer-aura/sh.kettu/themes/<slug>` 作为独立主题本地安装到 Kettu；若已安装配套插件 `dist/composer-aura`，也可前往 **市场 › 已安装 › 插件 › 灵框** 点击 **重新加载（Reload）**，再到 **已安装 › 主题** 启用新主题。

### 精选可一键导入的开源素材参考
| 类别 | 推荐项目 | 协议 | 适用插槽 | 链接 |
| :--- | :--- | :---: | :---: | :--- |
| 像素精灵 | **VS Code Pets**（多态透明循环 GIF） | MIT | `companion` | [GitHub](https://github.com/tonybaloney/vscode-pets) |
| 像素精灵 | **Clawd Pets**（AI 编程多态精灵） | MIT | `companion` | [GitHub](https://github.com/abderrahimghazali/clawd-pet) |
| 像素精灵 | **Pixel Agents**（办公桌像素小人） | MIT | `companion` | [GitHub](https://github.com/pixel-agents-hq/pixel-agents) |
| 像素动效 | **ParticleFX Studio**（像素雨/雪/樱/流萤） | 免费导出 GIF | `ambient` | [Website](https://particlefx.studio/effects/pixel-art-world) |
| 节气水墨 | **gentpan/jieqi.dev**（24 节气插画） | MIT / CC BY 4.0 | `backdrop` | [GitHub](https://github.com/gentpan/jieqi.dev) |
| 节气水墨 | **JobinJia/shuimo-core**（留白水墨 SVG） | MIT | `backdrop` | [GitHub](https://github.com/JobinJia/shuimo-core) |
| 像素图标 | **Pixelarticons**（24×24 SVG 图标） | MIT | `icon` | [GitHub](https://github.com/halfmage/pixelarticons) |
| 极简纹样 | **Hero Patterns**（无缝 SVG 几何底纹） | CC BY 4.0 | `backdrop` | [Website](https://heropatterns.com/) |

---

## 3.4 零代码手写包 & 源码二次开发

- **手写声明式素材包**：在 `packs/user/<my-id>/` 下按 [04 相关规范](./04-SPECIFICATIONS.md) 放置 `aura-pack.json` 与媒体文件（内置范例见 [packs/builtin/washi-linen/aura-pack.json](../packs/builtin/washi-linen/aura-pack.json)）。
- **源码二次开发入口**：
  - ① 静态底纹 / 四季画卷：[src/theme/backdrop-presets.mjs](../src/theme/backdrop-presets.mjs) / [src/theme/solar-backdrop-builder.mjs](../src/theme/solar-backdrop-builder.mjs)
  - ② 框内透明动态：[src/theme/ambient-overlays.mjs](../src/theme/ambient-overlays.mjs)
  - ③ 边框状态流光：[src/theme/border-presets.mjs](../src/theme/border-presets.mjs)
  - ④ 四态像素精灵：[src/theme/pixel-sprites.mjs](../src/theme/pixel-sprites.mjs)
  - ⑤ 框外覆盖与粒子：[src/theme/perimeter-presets.mjs](../src/theme/perimeter-presets.mjs)
  - 外部素材导入器：[src/importers/index.mjs](../src/importers/index.mjs)

修改源码后运行构建与校验闭环：
```powershell
# 仅构建主项目独立主题（dist/themes/composer-studio）
npm run build:theme

# 或运行全量构建 + 全链路校验 + 真机 DOM 视觉证明
node scripts/build.mjs; if ($LASTEXITCODE -eq 0) { node scripts/validate.mjs }; if ($LASTEXITCODE -eq 0) { node scripts/verify-dom-visual.mjs }
```
更新独立主题只需在 Kettu 重新加载或重新安装 `dist/themes/composer-studio`；如同时调试配套插件 `dist/composer-aura`，在插件列表点击 **重新加载（Reload）** 即可。
