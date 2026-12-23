# 灵框（Composer Aura v5.0）功能实现原理与完整自定义指南

> 本文档面向希望**彻底了解每个功能如何实现**，以及**按自己喜好自由定制、混搭、导入外部素材或二次开发**的用户。  
> 相关文档：[ARCHITECTURE.md](./ARCHITECTURE.md) · [PACK_SPEC.md](./PACK_SPEC.md) · [COMPONENT_GALLERY.md](./COMPONENT_GALLERY.md)

---

## 第一部分：每个功能的实现方法（Implementation Guide）

### 总架构：为什么能「只改输入框」且无需改 Kettu 源码？

Kettu Theme Format 2 与 Tier-2 QuickJS 插件拥有严格的安全沙箱边界（主题禁止 JS、禁止外链、禁止非法 CSS；插件无本地磁盘权限）。灵框采用**「本地模块化编译层 + Kettu 原生声明式运行时」**双层架构：

```mermaid
flowchart LR
    subgraph Local["本地 Node 工具链（零外部依赖）"]
        I["外部素材导入器<br/>PNG / GIF / ZIP / SVG 编解码"] --> R["6 插槽统一注册表<br/>内置 + packs/builtin + packs/user"]
        CFG["aura.config.json<br/>用户自由混搭 Profiles"] --> C["模块化主题编译器<br/>compiler.mjs"]
        R --> C
    end
    subgraph Kettu["Kettu 生产环境 (dist/si-shi-aura)"]
        T["sh.kettu/themes/*<br/>theme.json (7项原生Options) + theme.css + assets/"]
        JS["sh.kettu/main.js<br/>QuickJS 侧边栏状态/实时天象/叠加CSS生成"]
        CMD["sh.kettu/commands/*<br/>/aura-import /aura-compose /aura-packs /aura-sync"]
    end
    C --> T
    C --> JS
    C --> CMD
```

---

### 功能 1：严格限定「只美化底部输入框」的 DOM 隔离机制
- **实现文件**：[src/theme/composer-palette.mjs](../src/theme/composer-palette.mjs)、[src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs)
- **实现原理**：
  1. **`theme.json` 零全局覆写**：`light.colors` / `dark.colors` 仅声明 `composer-bg`、`composer-tray-bg`、`composer-border`、`composer-fg`、`composer-send-bg`、`composer-send-fg` 这 6 个输入框专属色槽，侧边栏、消息流、顶栏、弹窗 100% 沿用 Kettu 原生默认色。
  2. **解决 Kettu 背景遮挡的透底桥接**：Kettu 生产 DOM 为 `[data-kettu-region="composer"] > .kettu-theme-bg (z:-1)` 与 `.ui-ccc > .ui-ccc__body > .ui-ccc__write (z:2)`。由于原生 `.ui-ccc__body` 默认不透明会挡住底下的动态图，我们在 [additive-css.mjs](../src/theme/overlay/additive-css.mjs#L52-L70) 中通过 `:has(> .kettu-theme-bg)` 精准将 `.ui-ccc__body` 设透明，再给 `.ui-ccc__write` 施加 `color-mix(in srgb, var(--composer-bg) 28%, transparent)` 磨砂透底（聚焦时自动加深至 52% 保证打字清晰）。

---

### 功能 2：静态背景 / 底纹 (`slot: backdrop`)
- **实现文件**：[src/core/registry.mjs](../src/core/registry.mjs)、[src/core/compiler.mjs](../src/core/compiler.mjs)、[packs/builtin/washi-linen/aura-pack.json](../packs/builtin/washi-linen/aura-pack.json)
- **实现原理（双路径）**：
  1. **纯 CSS 平铺纹理**（`dot-matrix` / `soft-grid` / `washi-linen`）：在 `.ui-ccc__write` 上注入 `radial-gradient` / `repeating-linear-gradient` + `color-mix()`，自动跟随浅色/深色文字色动态反色，零图片体积，可与任意动态背景共存。
  2. **静态图片 / SVG 底图**（外部导入 PNG/JPG/WebP/SVG/Lively）：编译进 `assets/backgrounds/` 并挂载到 `theme.json` 的 `backgrounds.composer`，原生接入 Kettu Theme Home 的**柔和遮罩 (`overlayOpacity`)** 与 **微模糊 (`blur`)** 实时滑块；若同时选了 `ambient` 动态效果，编译器会自动启用**混合模式**（静态图走 `backgrounds.composer`，纯 CSS 慢速动态层叠在 `.ui-ccc__write` 之上）。

---

### 功能 3：超柔和慢速动态背景 (`slot: ambient`)
- **实现文件**：[src/theme/gif-builder.mjs](../src/theme/gif-builder.mjs)、[src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs)
- **实现原理**：
  1. **内置程序化 GIF89a 引擎**：零外部依赖，代码逐像素渲染 32 帧（高斯散景光斑、斜向丝雨、正弦缓漂流萤、Lo-Fi 像素雨窗/星夜/落樱），每帧延迟 `140–190ms`（总周期 `4.5s–6.1s` 超慢无缝循环），经 32 色低饱和调色板 + 手写 LZW 压缩封装为 `GIF89a`（附带 `NETSCAPE2.0` 无限循环块）。
  2. **护眼对比度护栏**：每个动态背景默认叠加校准过的柔和遮罩（浅色 `#ffffff` 0.64 / 深色 `#1e2026` 0.72），确保最坏情况下文字对比度 ≥ 4.5:1；系统开启「减少动态效果」时，Kettu 自动将 GIF 定格于首帧。
  3. **纯 CSS 零资源动态层**：在无 `backgrounds.composer` 的第三方主题叠加模式下，[additive-css.mjs](../src/theme/overlay/additive-css.mjs) 生成多重径向/线性渐变 `@keyframes` 慢速位移动画，单段 CSS 贴入即可生效。

---

### 功能 4：360° 柔和边框流光与边缘微效 (`slot: border`)
- **实现文件**：[src/theme/border-presets.mjs](../src/theme/border-presets.mjs)、[src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs#L77-L234)
- **实现原理**：
  1. **CSS Houdini `@property` 角度驱动**：注册 `@property --ca-beam-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }`，使 `conic-gradient(from var(--ca-beam-angle), ...)` 能够由 GPU 平滑旋转补间。
  2. **1.5px 精准镂空环**：挂在 `.ui-ccc__write::after` 上，设 `padding: 1.5px` 并利用两层 `mask-composite: exclude`（`-webkit-mask-composite: xor`）把中间内容区完全挖空，只保留边框 1.5px 区域透出流光。
     - `antigravity` / `silk` / `cool`：360° 全环低饱和多色渐变；
     - `comet-dual`：大面积 `transparent` 留白 + 对角两段 60° 彗星柔光弧；
     - `rail`：平时隐藏，仅在工作态于顶缘浮现 2px 水平往复极光细轨。
  3. **柔和外发光漫反射**：当未启用精灵（`::before` 空闲）时，`.ui-ccc__write::before` 叠加 `filter: blur(12px)` 低透明光晕。
  4. **三档状态自动变速**：空闲 `12s/圈` → 聚焦输入 `:focus-within` 提亮并加速至 `9s/圈` → Agent 工作 `:has([data-stop])` 加速至 `3.6s–4.2s/圈`。

---

### 功能 5：四态像素精灵 (`slot: companion`) 与输入框五态微交互
- **实现文件**：[src/theme/pixel-sprites.mjs](../src/theme/pixel-sprites.mjs)、[src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs#L236-L360)
- **实现原理**：
  1. **透明防残影像素 GIF 制作**：用 `20×15` 字符像素画矩阵定义 `fox` / `cat` / `cloud` × 4 态帧，整数 2× 放大至 `40×30`，编码时写入透明色索引与 **`disposal = 2`（绘制下一帧前恢复透明底，彻底消除残影）**。
  2. **零 JS 纯 CSS `:has()` 四态状态机**：精灵定位在 `.ui-ccc__write::before`（像素画使用 `image-rendering: pixelated`，手绘插画使用 `auto`），同时自动给 `.ui-ccc__field` 增加 `padding-right`（或 `top-left` 时的 `padding-left`）防止输入文字与精灵重叠：
     - **Idle（空闲）**：默认规则 → `assets/sprites/<id>-idle.gif`（打盹冒 Zzz）
     - **Typing（输入）**：`:focus-within:not(:has([data-stop]))` → `*-typing.gif`（竖耳/眨眼看光标）
     - **Ready（待发）**：`:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop]))` → `*-ready.gif`（期待冒星/爱心）
     - **Working（工作）**：`:has([data-kettu-slot='composer-send'][data-stop])` 或 `[aria-busy='true']` → `*-working.gif`（敲电脑/冒灵感火花）
  3. **五态微交互**：同时驱动空闲 9.6s 外缘呼吸、聚焦 1px 轻浮聚光、发送键按压回弹（`scale(0.93)`）与就绪脉动、工作态柔光以及上方展开托盘 `[data-kettu-slot='composer-tray'][data-open]` 的细边衔接。

---

### 功能 6：自动定位实时天气与二十四节气 (`liveSky`)
- **实现文件**：[src/runtime/modules/weather.mjs](../src/runtime/modules/weather.mjs)、[src/runtime/modules/solar-term.mjs](../src/runtime/modules/solar-term.mjs)、[src/sync/sync-theme.mjs](../src/sync/sync-theme.mjs)
- **实现原理**：
  1. **免 Key 自动定位与天气**：调用 `get.geojs.io` 获取本机近似经纬度与城市，再请求 `api.open-meteo.com` 获取实时温度与 WMO 天气代码，映射为 `clear` / `cloudy` / `rain` / `snow` / `mist` / `storm` 六类天象；离线时自动优雅降级为纯本地节气模式。
  2. **天文节气与三候计算**：按当前日期计算太阳视黄经（每 15° 对应一个节气、每 5° 对应一候），输出节气名、物候诗签与对应中国传统色。
  3. **实时展示与主题同步**：Kettu 侧边栏「灵框天象」面板与状态行由 QuickJS 插件实时拉取显示；运行 `npm run sync` 或 `/aura-sync` 会自动把当天天气与节气重编译写入 `composer-live` 预设及 `dist/overlays-css/pure-live.css`。

---

### 功能 7：配色色韵 (`accent`) 与发送按钮图标 (`icon`)
- **实现文件**：[src/theme/palette/solar-terms.mjs](../src/theme/palette/solar-terms.mjs)、[src/theme/icon-presets.mjs](../src/theme/icon-presets.mjs)
- **实现原理**：
  - `accent` 维护 `kettu-native` + 24 节气明暗双色对，仅修改 `composer-*` 6 个色槽，由 [scripts/validate.mjs](../scripts/validate.mjs) 校验全部 312 组明暗对比度 ≥ 4.5:1。
  - `icon` 输出 24×24 纯矢量 SVG（使用 `currentColor` 自动跟随发送按钮前景色），通过 `theme.json` 的 `icons.ui.send` 原生替换发送图标。

---

### 功能 8：8 大常见素材格式包导入器（零外部依赖）
- **实现文件**：[src/core/codecs/](../src/core/codecs/gif-codec.mjs)、[src/importers/](../src/importers/index.mjs)
- **实现原理**：
  1. **纯 Node 三件套编解码器**（仅使用内置 `node:zlib`）：
     - `png-codec.mjs`：完整解码 8-bit 灰度/RGB/索引 PLTE+tRNS/RGBA 与 5 种滤波，支持裁切与像素/双线性缩放；
     - `gif-codec.mjs`：≤255 色像素画 **100% 无损**编码透明 GIF89a，全彩图自动 5-5-5 流行度量化；另提供 **无损重定时 (`retimeGifLossless`)**——不重压像素，直接改写 GCE 帧延迟块，把快节奏社区 GIF 平滑放慢；
     - `zip-codec.mjs`：标准 STORE/DEFLATE 解压，内置路径穿越（Zip-Slip）与解压体积上限防护。
  2. **自动嗅探与 8 适配器流水线**：传入文件、目录或 `.zip` 后，按 `aura-pack.json → LivelyInfo.json → Aseprite JSON → Shimeji (shime*.png) → SpriteSheet (--cols) → 多 GIF 目录 (VS Code Pets) → VPet/PNG 序列 → 单媒体文件` 顺序自动识别；借鉴 VPet 的三层回退策略，用关键词模糊映射把 `sleep/walk/happy/run/study/...` 自动归入 `idle/typing/ready/working` 四态，同时自动剥离 SVG 中的 `<script>` / `on*` / 外链，最终落盘为标准 `packs/user/<id>/aura-pack.json`。

---

### 功能 9：叠加到任意第三方主主题（如 Wisteria Mist）
- **实现文件**：[src/overlay/apply-overlay.mjs](../src/overlay/apply-overlay.mjs)、[src/runtime/index.mjs](../src/runtime/index.mjs)
- **三轨实现**：
  1. **黄金组合（推荐）**：在第三方主主题的「自定义 CSS」贴一次 `dist/overlays-css/00-mix-golden-combo.css`，再用 Kettu「混搭 › 背景」热切灵框的真动画 GIF 背景。
  2. **纯叠加 CSS**：打开 Kettu 侧边栏「灵框天象 › 查看叠加 CSS」，一键按你当前偏好的动效/节奏/强度动态生成单段纯 CSS 贴入任意主题。
  3. **无损 Theme Overlay CLI**：运行 `node src/overlay/apply-overlay.mjs --base=<主主题目录>`，保留原主题全部配色、字体与图标，无损把灵框动画、流光环与精灵合并为新主题包。

---

## 第二部分：自定义方法大全（由浅入深 5 层玩法）

### 方式 1：零代码原地热切（直接在 Kettu 界面点选）
启用任意一套 `灵框 · *` 预设后，打开 **Kettu › 市场 › 已安装 › 主题 › 点开该灵框主题（Theme Home）**，即可实时调节 7 项原生选项（无需重启、所见即所得）：
1. **背景与动态效果**：原地切换 10+ 种慢速动态背景、已导入的底图/动图，或选「纯净关闭」；
2. **输入框节气色韵**：在 `Kettu 原生中性色` 与 11 个节气传统色间切换；
3. **输入框轮廓质感**：`柔润均衡 18px` / `克制利落 12px` / `悬浮柔舱 22px`；
4. **流光与状态节奏**：`柔缓冥想`（默认最柔和）/ `舒缓自然` / `灵动轻快` / `静谧无动画`；
5. **背景柔和度滑块**：`0.50 ~ 0.88`（越右越轻淡护眼）；
6. **背景微模糊滑块 (`Blur`)**：`0px ~ 8px`（像素画建议 0px，照片/水彩建议 1~4px）；
7. **输入框圆角微调**：`8px ~ 28px`。

---

### 方式 2：一键自由混搭 6 个插槽（命令行 / Kettu `/aura-compose`）

#### 查看所有可用的插槽单件 ID
```bash
node src/cli/aura.mjs list          # 列出全部 6 插槽（内置 + 已导入）单件
node src/cli/aura.mjs list border   # 仅查看边框流光插槽
node src/cli/aura.mjs profiles      # 查看当前已配置的组合预设
```

#### 创建或修改自定义组合预设（会自动重构建插件）
```bash
node src/cli/aura.mjs compose my-night-desk \
  --name="灵框 · 我的深夜雨窗猫" \
  --backdrop=washi-linen \
  --ambient=pixel-rain \
  --border=comet-dual \
  --companion=cat \
  --companion-pos=top-right \
  --companion-scale=1.1 \
  --accent=kettu-native \
  --icon=pixel-arrow \
  --shape=capsule
```

| 参数 | 可选值说明 |
| :--- | :--- |
| `--backdrop` | `none`、`dot-matrix`、`soft-grid`、`washi-linen` 或你导入的底图 ID |
| `--ambient` | `off`、`aurora-soft`、`rain`、`snow`、`clear`、`firefly`、`cloudy`、`pixel-rain`、`pixel-star`、`pixel-sakura`、`minimal`、`mist`、`storm`、`live` 或导入动效 ID |
| `--border` | `antigravity`、`comet-dual`、`silk`、`cool`、`rail`、`hairline`、`none` 或自定义边框 ID |
| `--companion` | `none`、`fox`、`cat`、`cloud` 或你导入的精灵 ID |
| `--companion-pos` | `top-right`（右上默认）、`bottom-right`（右下）、`top-left`（左上，自动留出左侧安全边距） |
| `--companion-scale` | `0.7` ~ `1.5`（等比缩放精灵） |
| `--accent` | `kettu-native`、`live`、24 节气 ID（如 `qingming`/`dongzhi`）或自定义调色板 ID |
| `--icon` | `kubai-line`、`pixel-arrow`、`sparkle-arrow` 或导入的 SVG 图标 ID |
| `--shape` | `balanced`（18px）、`crisp`（12px）、`capsule`（22px 柔影） |
| `--no-build` | 仅写入 `aura.config.json`，暂不立即重构建 |

> 也可以直接编辑项目根目录的 [aura.config.json](../aura.config.json)，然后运行 `npm run build`，在 Kettu 插件列表点 **Reload** 即可生效。删除自定义预设用 `node src/cli/aura.mjs remove-profile <slug>`。

---

### 方式 3：导入常见外部开源素材包（命令行 / Kettu `/aura-import`）

支持直接传入**单个文件、文件夹或 `.zip` 压缩包**，导入后自动落盘到 `packs/user/<id>/`：

```bash
# 1. Aseprite 导出的 JSON + PNG（自动识别 frameTags: idle/typing/ready/working 与 forward/reverse/pingpong）
node src/cli/aura.mjs import ./my-pet/pet.json --id=my-pet --slow=1.25

# 2. VS Code Pets 多 GIF 宠物目录（自动按毛色聚合 + 无损降速柔化！）
node src/cli/aura.mjs import ./vscode-pets/media/cat --id=vsc-black-cat --variant=black --slow=1.5

# 3. Shimeji-ee 桌宠包（目录或 .zip 均可，自动提取 shime1..46.png 映射到四态）
node src/cli/aura.mjs import ./mochi-shimeji.zip --id=mochi

# 4. VPet / PNG 帧序列目录（自动解析 idle/working 子目录与 0_150.png 帧时长）
node src/cli/aura.mjs import ./my-vpet-frames --id=vpet-girl --slow=1.2

# 5. 普通 PNG 精灵图集 Sprite Sheet（按网格切分：4 行自动映射 4 态）
node src/cli/aura.mjs import ./hero-sheet.png --id=hero-pet --cols=4 --rows=4

# 6. Lively Wallpaper 壁纸包（含 LivelyInfo.json）
node src/cli/aura.mjs import ./cozy-rain-lively.zip --id=lively-rain

# 7. 单张静态图（PNG/JPG/WebP）做底图 / 单个 GIF 做动态背景 / 单个 SVG 做发送图标
node src/cli/aura.mjs import ./desk-bg.png --slot=backdrop --id=my-desk
node src/cli/aura.mjs import ./rain-loop.gif --slot=ambient --id=my-rain --slow=1.6
node src/cli/aura.mjs import ./arrow-up.svg --slot=icon --id=my-arrow
```

> 导入完成后，在参数里加 `--build` 可顺带触发重构建；或立即用 `aura compose` 把新导入的 ID 拼进任意预设！删除用户导入包用 `node src/cli/aura.mjs remove-pack <id>`。

---

### 方式 4：零代码手写自定义插槽包（`packs/user/<你的ID>/aura-pack.json`）

无需改任何 JS 代码，只要在 `packs/user/<my-id>/` 下建一个 `aura-pack.json`，编译器会自动识别并加入对应插槽（完整 Schema 见 [PACK_SPEC.md](./PACK_SPEC.md)）：

#### 示例 A：自定义一款专属 360° 边框流光 (`slot: border`)
`packs/user/sakura-gold-beam/aura-pack.json`：
```json
{
  "auraPack": 1,
  "id": "sakura-gold-beam",
  "slot": "border",
  "name": { "zh-CN": "樱粉流金环", "en": "Sakura Gold Beam" },
  "border": {
    "kind": "conic-beam",
    "widthPx": 1.5,
    "idleDurationSec": 12,
    "focusDurationSec": 8.5,
    "workingDurationSec": 3.8,
    "bloom": true,
    "lightGradient": "conic-gradient(from var(--ca-beam-angle), transparent 0deg, rgb(228 142 172 / 78%) 30deg, rgb(238 196 112 / 64%) 60deg, transparent 96deg, transparent 360deg)",
    "darkGradient": "conic-gradient(from var(--ca-beam-angle), transparent 0deg, rgb(244 162 192 / 86%) 30deg, rgb(248 210 132 / 72%) 60deg, transparent 96deg, transparent 360deg)"
  }
}
```

#### 示例 B：自定义一套明暗双版静态底图 (`slot: backdrop`)
`packs/user/my-paper/aura-pack.json`：
```json
{
  "auraPack": 1,
  "id": "my-paper",
  "slot": "backdrop",
  "name": { "zh-CN": "我的浅色/深色手绘底图", "en": "My Dual Backdrop" },
  "backdrop": {
    "light": "assets/bg-light.png",
    "dark": "assets/bg-dark.png",
    "fit": "cover",
    "position": "center",
    "blur": 1,
    "scrimLight": 0.64,
    "scrimDark": 0.72
  }
}
```

#### 示例 C：自定义一套专属色韵 (`slot: accent`)
`packs/user/matcha-mist/aura-pack.json`：
```json
{
  "auraPack": 1,
  "id": "matcha-mist",
  "slot": "accent",
  "name": { "zh-CN": "抹茶微岚", "en": "Matcha Mist" },
  "accent": {
    "light": "#3d6b4c",
    "dark": "#8ac99e"
  }
}
```

---

### 方式 5：深度二次开发（新增程序化算法与校验闭环）

| 你想新增什么 | 修改哪个源码文件 |
| :--- | :--- |
| 新增程序化慢速动态场景（数学/像素算法） | [src/theme/gif-builder.mjs](../src/theme/gif-builder.mjs)（新增渲染分支）+ [src/core/registry.mjs](../src/core/registry.mjs)（加入 `BUILTIN_AMBIENT_SCENES`） |
| 新增手绘 ASCII 矩阵四态像素精灵 | [src/theme/pixel-sprites.mjs](../src/theme/pixel-sprites.mjs) + [src/core/registry.mjs](../src/core/registry.mjs)（加入 `BUILTIN_COMPANION_PACKS`） |
| 新增内置边框流光或图标 | [src/theme/border-presets.mjs](../src/theme/border-presets.mjs) / [src/theme/icon-presets.mjs](../src/theme/icon-presets.mjs) |
| 新增新的外部格式导入适配器 | 在 `src/importers/` 新增适配器并在 [src/importers/index.mjs](../src/importers/index.mjs) 的 `detectSourceFormat` 注册 |
| 调整 CSS 状态选择器 / 动画节奏 / 透底比例 | [src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs)（注意保持零 Node 依赖以兼容 QuickJS） |

#### 修改或自定义后的标准构建与验收闭环
```bash
npm run build           # 编译生成 dist/si-shi-aura（含高清双模式预览图与体积预算提示）
npm run validate        # 全链路自动化测试（0全局污染 / WCAG对比度 / 8导入器 / QuickJS沙箱）
npm run verify-visual   # 渲染真实 Kettu DOM 四象限视觉验收图 dist/visual-proof-v4-beam-and-pixels.png
```
最后在 Kettu 插件列表点击 **Reload** 即可实时生效！
