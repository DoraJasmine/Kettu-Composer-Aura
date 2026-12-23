# 3. 自定义指导

> 本文档覆盖从 30 秒零门槛上手，到自由混搭五层、导入外部开源素材包、手写自定义插槽包与源码二开的完整路径。  
> 文档导航：[README](../README.md) · [01 本项目架构](./01-ARCHITECTURE.md) · [02 实现方法](./02-IMPLEMENTATION.md) · **03 自定义指导** · [04 相关规范](./04-SPECIFICATIONS.md) · [05 注意事项](./05-PRECAUTIONS.md)

---

## 3.1 零门槛上手（Kettu 界面内实时热切）

### 方式 A：使用全能自由定制主主题（推荐）
1. 在 Kettu 打开 **市场 › 已安装 › 主题**，启用 **`灵框 · 自由定制（五层混搭）`**（`composer-studio`）。
2. 点开该主题进入 **定制（Theme Home）**，即可通过 5 个互不冲突的下拉框 + 3 项护眼滑块**零重载实时热切**：
   - **① 底纹静态背景（12 选）**：雪地冰晶、春樱粉雾、深夜雨窗、夏夜草木、极光磨砂、宣纸和纸、微点阵、4 款今日节气静底、或无底纹；
   - **② 输入框动态背景（8 选，叠在①之上）**：漫天飘雪、落樱缤纷、细雨微澜、夏夜流萤、极光流雾、星夜微闪、像素细雨、关闭；
   - **③ 边框流光效果（7 选，四态自动切换）**：冰晶极光、双彗星微光弧、Antigravity 四色环、莫兰迪丝带、流萤暖金、工作态顶缘极光轨、关闭；
   - **④ 四态精灵宠物（4 选）**：像素小狐狸、像素三花猫、像素小云宝、无精灵；
   - **⑤ 输入框外围粒子效果（6 选）**：冬日覆雪落雪、春樱覆檐飘瓣、夏夜 360° 四周流萤、雨夜檐露滴落、星尘光晕环绕、关闭；
   - **⑥~⑧ 护眼微调**：流光与状态节奏（柔缓冥想 / 舒缓自然 / 灵动轻快 / 静谧无动画）、底纹通透度（向右更轻淡护眼）、底纹柔焦模糊（`0–8px`）。

### 方式 B：直接选用 5 套开箱即用精品场景预制
不想逐层搭配时，可直接启用以下任一预制（定制页仅保留通透度、模糊、节奏、圆角 4 项纯净微调）：
- `preset-winter-snow`（冬日覆雪初霜）：雪地冰晶 + 框内飘雪 + 冰晶流光 + 立体覆雪落雪
- `preset-sakura-cloud`（春樱微风小云宝）：春樱粉雾 + 框内落樱 + 莫兰迪丝带 + 小云宝 + 春樱覆檐
- `preset-rainy-fox`（雨夜窗景像素狐）：深夜雨窗 + 像素细雨 + 双彗星弧 + 小狐狸 + 檐露滴落
- `preset-firefly-cat`（夏夜流萤三花猫）：夏夜草木 + 暖金浮光 + 琥珀流光 + 三花猫 + 360° 四周流萤
- `preset-antigravity-aurora`（Antigravity 极光流光）：极光磨砂 + 极光流雾 + 四色流光环 + 四周星尘

### 方式 C：配置定位城市与实时天象状态栏
在 **已安装 › 插件 › 灵框 · 输入框动态微境 › 设置**（或侧边栏 **灵框服务台 › 观测城市与定位设置**）可随时调整：
- `city`：留空或 `auto` 自动定位；开启代理导致定位偏移时可填具体城市（如 `杭州`、`北京`）。
- `statusLine` / `statusStyle`：开关实时节气与天气状态栏，切换极简数据或物候微笺风格（即刻生效）。

---

## 3.2 叠加到第三方全局主题（如 Wisteria Mist / Nord）

如果你固定使用第三方全局主题，无需切走它：

1. 打开 Kettu 侧边栏 **「灵框服务台」** → **「第三方主题 CSS 导出器」**；
2. 勾选想要叠加的 **② 框内动态**、**③ 边框流光**、**⑤ 外围覆盖与粒子**、配色来源与动效节奏；
3. 复制生成的纯 CSS，贴入你当前主主题的 **主题主页 › 自定义 CSS** 并应用即可无损生效（也可直接复制构建生成的 `dist/overlays-css/*.css`）；
4. 如希望把动图背景和原生设置也打包进第三方主题，可运行无损叠加 CLI：
   ```powershell
   node src/overlay/apply-overlay.mjs --theme="C:/path/to/wisteria-mist" --effect=rain --intensity=balanced
   ```

---

## 3.3 使用 CLI 或斜杠命令自由混搭固化新主题

### 查询已注册的五层素材 ID 与主题矩阵
```powershell
node src/cli/aura.mjs list            # 查看全部 5+2 插槽内置与用户导入素材
node src/cli/aura.mjs list perimeter  # 仅查看第⑤层外围效果
node src/cli/aura.mjs profiles        # 查看当前已编译的主题矩阵
```

### 混搭生成新主题预设（自动更新 `aura.config.json` 并重构建）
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
  --accent=xiaoxue `
  --icon=sparkle-arrow `
  --shape=balanced
```

常用参数说明：
- `--backdrop` / `--ambient` / `--border` / `--companion` / `--perimeter` / `--accent` / `--icon`：填写 `list` 中任意内置或导入 ID；
- `--companion-pos`：`top-right`（默认）/ `bottom-right` / `top-left`；
- `--companion-scale`：`0.7–1.5`；
- `--shape`：`balanced`（18px）/ `crisp`（12px）/ `capsule`（22px）；
- `--no-build`：仅写入 `aura.config.json`，暂不触发构建；
- 删除自定义预设：`node src/cli/aura.mjs remove-profile <slug>`。

在 Kettu 聊天框中也可直接使用斜杠命令：`/aura-packs` · `/aura-import` · `/aura-compose` · `/aura-sync` · `/aura-overlay`。

---

## 3.4 导入外部开源素材包（8 种格式自动嗅探）

支持直接传入**单文件、文件夹或 `.zip` 压缩包**，导入结果自动落盘到 `packs/user/<id>/`（详细格式规则见 [04 相关规范](./04-SPECIFICATIONS.md)）：

```powershell
# 1. Aseprite 导出的 JSON + PNG（自动识别 frameTags 映射到四态）
node src/cli/aura.mjs import ./my-pet/pet.json --id=my-pet --slow=1.25

# 2. VS Code Pets 多 GIF 宠物目录（支持按毛色筛选 + 无损降速柔化）
node src/cli/aura.mjs import ./vscode-pets/media/cat --id=vsc-black-cat --variant=black --slow=1.5

# 3. Shimeji-ee 桌宠包（目录或 .zip，自动提取 shime1..46.png）
node src/cli/aura.mjs import ./mochi-shimeji.zip --id=mochi

# 4. VPet / PNG 帧序列目录（自动解析状态目录与帧时长）
node src/cli/aura.mjs import ./my-vpet-frames --id=vpet-pet --slow=1.2

# 5. PNG 精灵图集 Sprite Sheet（按行列网格切片）
node src/cli/aura.mjs import ./hero-sheet.png --id=hero-pet --cols=4 --rows=4

# 6. Lively Wallpaper 壁纸包（含 LivelyInfo.json）
node src/cli/aura.mjs import ./cozy-rain-lively.zip --id=lively-rain

# 7. 单张媒体文件（静态底图 / 动态 GIF / 发送图标 SVG）
node src/cli/aura.mjs import ./desk-bg.png --slot=backdrop --id=my-desk
node src/cli/aura.mjs import ./rain-loop.gif --slot=ambient --id=my-rain --slow=1.6
node src/cli/aura.mjs import ./arrow-up.svg --slot=icon --id=my-arrow
```

> 附加 `--build` 可在导入后顺带重构建；删除已导入素材包执行 `node src/cli/aura.mjs remove-pack <id>`。

### 精选可一键导入的开源素材参考
| 类别 | 推荐项目 | 协议 | 适用插槽 | 链接 |
| :--- | :--- | :---: | :---: | :--- |
| 像素精灵 | **VS Code Pets**（多态透明循环 GIF） | MIT | `companion` | [GitHub](https://github.com/tonybaloney/vscode-pets) |
| 像素精灵 | **Clawd Pets**（AI 编程多态精灵） | MIT | `companion` | [GitHub](https://github.com/abderrahimghazali/clawd-pet) |
| 像素精灵 | **Pixel Agents**（办公桌像素小人） | MIT | `companion` | [GitHub](https://github.com/pixel-agents-hq/pixel-agents) |
| 像素动效 | **ParticleFX Studio**（40 套像素雨/雪/樱/流萤） | 免费导出 GIF | `ambient` | [Website](https://particlefx.studio/effects/pixel-art-world) |
| 像素动效 | **UnicornHAT Pixel Weather Icons** | MIT | `ambient` | [GitHub](https://github.com/LoveBootCaptain/unicornhat_weather_icons) |
| 节气水墨 | **gentpan/jieqi.dev**（24 节气 10 套风格） | MIT / CC BY 4.0 | `backdrop` | [GitHub](https://github.com/gentpan/jieqi.dev) |
| 节气水墨 | **JobinJia/shuimo-core**（程序化留白水墨 SVG） | MIT | `backdrop` | [GitHub](https://github.com/JobinJia/shuimo-core) |
| 像素图标 | **Pixelarticons**（1,036 个 24×24 SVG） | MIT | `icon` | [GitHub](https://github.com/halfmage/pixelarticons) |
| 极简纹样 | **Hero Patterns**（无缝 SVG 几何底纹） | CC BY 4.0 | `backdrop` | [Website](https://heropatterns.com/) |

---

## 3.5 零代码手写自定义包 & 源码二次开发

### 方式 1：手写声明式 `packs/user/<id>/aura-pack.json`
无需修改源码，按 [04 相关规范](./04-SPECIFICATIONS.md) 在 `packs/user/<my-id>/` 下放入 `aura-pack.json` 与素材文件，编译器会自动发现并注册（内置参考范例：[packs/builtin/washi-linen/aura-pack.json](../packs/builtin/washi-linen/aura-pack.json)）。

### 方式 2：源码二次开发切入点
| 扩展目标 | 对应源码文件 |
| :--- | :--- |
| 新增①静态底纹或节气静底 | [src/theme/backdrop-presets.mjs](../src/theme/backdrop-presets.mjs) / [src/theme/solar-backdrop-builder.mjs](../src/theme/solar-backdrop-builder.mjs) |
| 新增②框内透明动态瓦片 | [src/theme/ambient-overlays.mjs](../src/theme/ambient-overlays.mjs) |
| 新增③四态边框流光 | [src/theme/border-presets.mjs](../src/theme/border-presets.mjs) |
| 新增④手绘四态像素精灵 | [src/theme/pixel-sprites.mjs](../src/theme/pixel-sprites.mjs) |
| 新增⑤框外覆盖与外围粒子 | [src/theme/perimeter-presets.mjs](../src/theme/perimeter-presets.mjs) |
| 新增外部素材导入器 | 在 `src/importers/` 新增适配器并在 [src/importers/index.mjs](../src/importers/index.mjs) 注册 |
| 同步最新定位天气与节气 | 运行 `npm run sync`（或 `node src/sync/sync-theme.mjs <城市>`） |

每次自定义或修改源码后，运行以下闭环并在 Kettu 插件列表点击 **重新加载（Reload）**：
```powershell
npm run build
npm run validate
npm run verify-visual
```
