# 灵框（Composer Aura）模块化插槽架构与素材包生态设计方案

> **说明**：本文档为早期 v5.0 模块化架构 RFC 设计记录。当前 v0.1.0 已进一步演进为**五大正交视觉图层（新增第⑤层 `perimeter` 外围覆盖与多方位粒子）+ `1 + 5` 精品主题矩阵 + 插件/主题彻底解耦**，最新权威规格请以 [docs/PROJECT_REFERENCE.md](./PROJECT_REFERENCE.md) 为准。  
> **适用项目**：`si-shi-aura`（灵框 · 输入框动态微境）  
> **核心目标**：将「仅美化底部输入框」的插件升级为**六大独立分层插槽 + 统一素材包标准 + 常见格式零依赖导入器 + 自由混搭编译器**的可扩展生态架构。

---

## 1. 需求拆解与可行性深度评估

### 1.1 用户核心诉求
1. **严格限定作用域**：只美化 Kettu 底部输入框（`[data-kettu-region="composer"]`），100% 保持 Kettu 其余原生界面或用户所选第三方主主题不受干扰。
2. **多部分独立解耦（插槽化）**：将输入框外观拆分为独立可组合的模块——**静态背景 (`backdrop`)**、**背景动态效果 (`ambient`)**、**边框流光 (`border`)**、**四态精灵 (`companion`)**、**配色/节气色韵 (`accent`)**、**交互图标 (`icon`)**。
3. **高可扩展、可自定义**：每个部分都能独立启停、自由混搭（例如：自定义咖啡桌静态底图 + 慢速像素落雨 + Antigravity 柔光环 + 外部导入的像素小猫），并调节柔和度、模糊度、速度、精灵位置与尺寸。
4. **支持导入常见开源素材格式包**：能直接导入 Aseprite 导出的 JSON+PNG、精灵图集（Sprite Sheet）、PNG 帧序列（如 VPet）、多 GIF 宠物包（如 VS Code Pets）、Shimeji 桌宠包、Lively Wallpaper 壁纸包，以及单张 GIF/PNG/JPG/WebP/SVG 与 `.zip` 素材包。

### 1.2 Kettu 平台能力边界与工程可行性结论

**结论：完全可行！** 但必须尊重 Kettu 真实的平台安全沙箱边界，采用**「双层协同架构（本地构建/导入层 + Kettu 原生热切运行时层）」**，才能既优雅又 100% 通过 Kettu 官方 `marketplace_check` 审核。

| 能力维度 | Kettu 平台真实能力与硬边界（已源码验证） | 本架构的工程应对方案 |
| :--- | :--- | :--- |
| **主题内实时热切** | `theme.json` Format 2 支持最多 **8 个声明式 `options`**（每个 `choice` 最多 12 项、`range` 滑块、`toggle` 开关），可直接修改 `backgrounds.composer`（含 `src`/`overlayOpacity`/`blur`/`opacity`）、`colors` 与白名单 `tokens`（`composer-radius`/`motion-scale` 等）。 | 在每个编译出的主题内，最大化利用 8 个原生选项实现**零重启原地热切**：动态/静态背景切换（12 选）、柔和度遮罩滑块、背景微模糊滑块、节气/原生色韵切换、动效节奏、轮廓圆角等。 |
| **跨插槽自由组合** | `theme.json` `options` 不能注入任意自定义 CSS 变量或任意 `data-*` 属性，因此单个静态 `theme.css` 无法通过原生下拉框动态切换不同角色的 4 张精灵 URL 或不同流光样式。 | 引入**声明式组合档案（`aura.config.json` Profiles）** + **Slot Registry 编译器**：用户可自由拼装任意 6 个插槽并一键编译为专属预设（或热更新现有预设），同时保留每个预设内 12 种背景的原地切换能力。 |
| **外部素材包导入** | Kettu Tier-2 插件运行在无本地文件系统的 QuickJS 沙箱中，不能直接读写用户磁盘 `.zip`/`.png`；主题包受限于 `10 MB`（插件总包）/ `400 文件`、`css-tree` 白名单与包内相对 `assets/` 路径。 | 构建**零外部依赖的 Node.js 素材导入引擎**（基于 `node:zlib` 自研 PNG/GIF/ZIP 编解码器）并暴露为 CLI 与 Kettu 斜杠命令（`/aura-import`、`/aura-compose`、`/aura-packs`）：自动解包、转码、柔化降速、WCAG 对比度校准、包体预算检查，一键热写入插件目录，在 Kettu 点一下 Reload 即可生效。 |
| **静态底图 + 动态效果叠加** | Kettu `backgrounds.composer` 每个明暗模式接收 1 个媒体资源（GIF/PNG/WebP/SVG 等）。 | 支持**双模叠加**：① **CSS 混合叠加层**（静态高清底图走 `backgrounds.composer` + 纯 CSS 慢速极光/星尘/微光/边框流光叠在上方，可实时调模糊与遮罩）；② **离线像素合成烘焙**（将静态 PNG 底图与慢速像素雨/落樱/初雪/流萤直接合成为单张超轻 GIF89a，零额外 DOM 开销）。 |
| **兼容第三方主主题** | 用户可能使用 Wisteria Mist 等其他主题，希望仅叠加灵框。 | 保留并升级**三轨叠加能力**：黄金组合（Mix + 通用 CSS）、纯叠加 CSS（侧边栏一键按当前插槽配置实时生成）、以及无损 Theme Overlay CLI。 |

---

## 2. 成熟开源项目深度调研与架构借鉴

在设计本架构前，我们系统调研了 5 个在「桌面美化 / 桌宠动画 / 模块化主题」领域最成熟的开源生态，直接汲取其经过大规模社区验证的工程实践：

| 标杆项目 | 核心机制亮点 | 我们在灵框 v5.0 中的借鉴落地 |
| :--- | :--- | :--- |
| **[VPet (`LorisYounger/VPet`)](https://github.com/LorisYounger/VPet)** | **三层回退解析优先级**（`配置文件 > 路径/文件名关键词 > 默认值`）；目录/文件名约定（`index_duration.png`，如 `0_150.png`）；动作分段与容错默认值。 | `png-sequence` / `vpet` 导入器直接采用**「Manifest 优先 → 目录/文件名语义模糊匹配 → 默认帧回退」**策略，将常见 `sleep/sit/walk/talk/happy/work/study/run` 自动映射到灵框四态（`idle`/`typing`/`ready`/`working`）。 |
| **[Aseprite JSON Standard](https://aseprite.org/api/spritesheetdataformat)** | 游戏与像素画事实标准：`frames`（支持数组与哈希两种布局，记录 `frame.{x,y,w,h}` 与每帧独立 `duration` 毫秒）+ `meta.frameTags`（按 `name`/`from`/`to`/`direction`：`forward`/`reverse`/`pingpong` 定义状态动画）。 | `aseprite` 导入器原生解析标准 Aseprite JSON + PNG 精灵表，完整支持 `forward`/`reverse`/`pingpong` 播放方向、单帧独立时长与无损调色板转透明 GIF89a（`disposal=2`）。 |
| **[VS Code Pets (`tonybaloney/vscode-pets`)](https://github.com/tonybaloney/vscode-pets)** | 基于多 GIF 的状态机宠物包（`*_idle_*.gif`、`*_walk_*.gif`、`*_run_*.gif`、`*_swipe_*.gif`），目录约定极简，方便社区贡献 8fps 像素宠物。 | `vscode-pets` / `gif-pack` 导入器支持直接导入多 GIF 文件夹，并独创**无损 GIF 重定时（Re-timing）引擎**：不重编码像素，直接平滑放慢过快的 8–20fps 原始 GIF 帧间隔，契合灵框「超柔和护眼」节奏。 |
| **[Shimeji-ee (`img/` + `conf/`)](https://github.com/TigerHix/shimeji-ee)** | 经典桌宠包布局（`img/<Name>/shime1..46.png` + 可选 `conf/actions.xml`），社区拥有海量二次元/像素 ZIP 素材包。 | `shimeji` 导入器自动探测 `shime1.png` 等经典姿势编号（站立/行走/坐姿/攀爬/互动），自动缩放裁切并组装为四态透明精灵 GIF，开箱即用。 |
| **[Lively Wallpaper](https://github.com/lively-community/lively) & [Obsidian Style Settings](https://github.com/obsidian-community/obsidian-style-settings)** | `LivelyInfo.json` 元数据 + `LivelyProperties.json` 声明式参数（滑块/下拉/颜色/开关）；Style Settings 的「元数据声明 + CSS 变量消费 + 层叠覆盖优先级」。 | 定义统一的 **`aura-pack.json` v1 素材包清单标准**与 `options` 参数声明；严格执行配置合并优先级：**`built-in 默认值 → pack 清单 → user profile 组合 → Kettu Theme Home 实时微调 → 系统无障碍偏好`**。 |

---

## 3. 六大正交插槽分层架构（Layered Slot Architecture）

### 3.1 渲染层级与 DOM 映射（严格限定于 Composer 内部）

```mermaid
flowchart TB
    subgraph Composer["[data-kettu-region='composer']（严格作用域，绝不越界）"]
        direction TB
        L0["Slot 1: backdrop（静态画布 / 纹理 / 底图）<br/>.kettu-theme-bg 基础层或与 Ambient 合成"]
        L1["Slot 2: ambient（背景动态效果层）<br/>慢速天象 GIF / 像素粒子 / 纯 CSS 柔光雾"]
        L2["护眼柔和遮罩 + 微模糊（WCAG >= 4.5:1 自动护栏）<br/>overlayOpacity + blur 实时滑块"]
        L3["Slot 3: border（边框流光 / 边缘微效层）<br/>.ui-ccc__write::after（360° 柔光环 / 双彗星 / 顶轨）"]
        L4["Slot 4: companion（四态精灵层）<br/>.ui-ccc__write::before（idle / typing / ready / working）"]
        L5["Slot 5 & 6: accent（节气色韵） + icon（发送图标）<br/>composer-* 颜色变量 + ui-send.svg"]
        L0 --> L1 --> L2 --> L3 --> L4 --> L5
    end
```

### 3.2 六大插槽职责与可扩展协议

| 插槽 ID (`slot`) | 中文名 | 支持的资源形态 | 可自定义参数 (`params`) | 扩展方式 |
| :--- | :--- | :--- | :--- | :--- |
| **`backdrop`** | 静态背景 / 画布底纹 | `none` / `image` (PNG/JPG/WebP/SVG) / `pattern` (SVG/CSS 平铺纹理) / `gradient` | `fit` (`cover`/`contain`/`tile`), `position`, `blur` (`0..8px`), `scrimLight`, `scrimDark` | 拖入任意图片/SVG/Lively 壁纸包 |
| **`ambient`** | 背景动态效果 | `none` / `procedural-gif` (内置程序化慢速天象) / `animated-image` (GIF/WebP/APNG) / `css-overlay` (纯 CSS 柔光/微粒叠加层) | `tempo` (`serene`/`calm`/`lively`/`still`), `intensity` (`subtle`/`balanced`/`vivid`), `blendWithBackdrop` (`css-layer` \| `bake-gif` \| `replace`) | 导入 GIF/WebP/Aseprite 动效包或注册新程序化场景 |
| **`border`** | 边框流光与边缘微效 | `css-renderer`（内置：`antigravity`、`morandi-silk`、`nordic-cool`、`comet-dual`、`aurora-rail`、`hairline`、`none`；支持自定义 CSS/色停点 JSON） | `width` (`1..2.5px`), `idleOpacity`, `focusOpacity`, `workingOpacity`, `colorsLight`, `colorsDark` | 编写极简 `aura-pack.json`（仅定义色停点或 CSS 片段）即可新增边框风格 |
| **`companion`** | 四态精灵 | `procedural-sprite`（内置 `fox`/`cat`/`cloud`） / `gif-states`（4 态 GIF）/ `aseprite` / `spritesheet` / `png-sequence` / `shimeji` | `position` (`top-right`/`bottom-right`/`top-left`), `width`, `height`, `scale` (`0.75..1.5`), `rendering` (`pixelated`/`smooth`), `opacity`, `safePadding` | 导入 Aseprite、Sprite Sheet、VS Code Pets、VPet、Shimeji 或 4 张 GIF |
| **`accent`** | 配色与节气色韵 | `kettu-native` / `solar-term`（24 节气）/ `custom-palette` | `light` / `dark` 6 个 composer 专用色槽，构建期自动校验 WCAG ≥ 4.5:1 | 导入调色板 JSON |
| **`icon`** | 发送与交互微图标 | `svg`（内置 `kubai-line`、`pixel-arrow`、`kettu-native`） | `strokeWidth`, `pixelCrisp` | 导入任意 24×24 SVG 图标（如 Pixelarticons MIT） |

### 3.3 端到端数据流架构

```mermaid
flowchart LR
    subgraph Inputs["外部常见素材 & 内置资产"]
        A1["Aseprite JSON + PNG"]
        A2["Sprite Sheet / PNG 序列 / VPet"]
        A3["VS Code Pets 多 GIF / Shimeji ZIP"]
        A4["单图 GIF / PNG / JPG / WebP / SVG / Lively"]
        A5["内置程序化引擎 (12天象 / 3精灵 / 6流光)"]
    end

    subgraph Importer["统一导入流水线 (src/importers/)"]
        D1["Format Detector<br/>自动嗅探格式 + ZIP 安全解压"]
        D2["Format Adapters<br/>8 大格式适配器"]
        D3["Asset Normalizer<br/>透明GIF编码 / 无损降速 / 尺寸与对比度校准"]
    end

    subgraph Registry["统一资产库 (packs/)"]
        P1["packs/builtin/*<br/>内置官方插槽包"]
        P2["packs/user/*<br/>用户导入的 aura-pack.json 包"]
        CFG["aura.config.json<br/>用户自由混搭的 Composer Profiles"]
    end

    subgraph Compiler["模块化主题编译器 (src/core/compiler.mjs)"]
        C1["Slot Resolver<br/>校验 6 插槽并解析依赖"]
        C2["Media Compositor<br/>底图 + 动效合成 / 精灵与图标拷贝"]
        C3["CSS Engine<br/>拼装 Border + Companion + Ambient + 5-State CSS"]
        C4["Budget & Safety Guard<br/>WCAG / css-tree / 10MB / 400文件护栏"]
    end

    subgraph Output["Kettu 插件输出 (dist/si-shi-aura)"]
        K1["sh.kettu/themes/*<br/>含 8 项原生热切 Options + 高清双预览图"]
        K2["sh.kettu/main.js<br/>侧边栏资产总览 + 第三方主题叠加 CSS"]
        K3["sh.kettu/commands/*<br/>/aura-import /aura-compose /aura-packs"]
    end

    Inputs --> D1 --> D2 --> D3 --> P2
    P1 --> C1
    P2 --> C1
    CFG --> C1
    C1 --> C2 --> C3 --> C4 --> Output
```

---

## 4. 关键技术设计亮点

### 4.1 零外部依赖的自研媒体编解码器（`src/core/codecs/`）
为了让插件在任何 Windows/macOS/Linux 机器上**无需 `npm install`、无需原生 C++ 编译（如 `sharp`/`canvas`）、无需 Python/FFmpeg** 即可开箱导入常见素材包，我们提供纯 Node.js（仅用内置 `node:zlib`）的三件套编解码器：
1. **`png-codec.mjs`**：完整解码 8-bit PNG（支持 Grayscale / RGB / Indexed PLTE+tRNS / Grayscale+Alpha / RGBA 五种色彩类型与 None/Sub/Up/Average/Paeth 五种扫描线滤波，以及极简 PNG 编码）。
2. **`gif-codec.mjs`**：
   - **编码器**：支持最高 256 色（255 色 + 1 透明色）与 16/32 色紧凑编码，自动检测图像唯一色数（≤255 色像素画 **100% 无损**，超 255 色全彩插画使用快速中位切分/流行度量化），输出严格符合 `GIF89a` + `NETSCAPE2.0` 无限循环 + `disposal=2` 零残影规范的动图。
   - **无损重定时（Re-timer）与解析器**：解析任意外部 GIF 的宽高、帧数、每帧延时（GCE `0x21 0xF9`），可在**不重新压缩像素**的前提下，按比例放慢过快的社区 GIF（例如把 80ms/帧 柔化为 160ms/帧）并自动补齐无限循环标记！
3. **`zip-codec.mjs`**：基于 `node:zlib.inflateRawSync` 实现标准 ZIP 读取（支持 `STORE` 与 `DEFLATE`），内置 **Zip-Slip 路径穿越拦截**、单文件体积与解压总大小上限（防止 Zip Bomb）。

### 4.2 静态底图 + 动态效果的「双模叠加」策略
当用户同时选择了一个 `backdrop`（例如自定义静态图片 `cozy-desk.png`）和一个 `ambient`（例如 `pixel-rain` 或 `aurora-soft`）时：
- **模式 A：CSS 混合叠层（`css-layer`，高清零损推荐）**
  - `backgrounds.composer` 承载静态高清底图（原汁原味支持 PNG/JPG/WebP/SVG，并且可在 Kettu Theme Home 实时拖动 **模糊度 `blur`** 与 **柔和遮罩 `overlayOpacity`**！）。
  - 纯 CSS 动画层（极光呼吸、慢速细雨丝、星光微闪、落樱光斑等）叠加在 `.ui-ccc__write` 柔和背景层上，与底图无缝融合。
- **模式 B：离线帧合成烘焙（`bake-gif`）**
  - 将静态 PNG 底图缩放裁剪为输入框横幅比例，再把程序化像素雨/雪/萤火虫/落樱逐帧柔和叠加并编码为单张轻量 GIF89a，适合需要把整套背景交给 Kettu Mix 混搭给第三方主题的场景。

### 4.3 「四态精灵」的可扩展状态机与位置自定义
- **四态核心状态**（全部由纯 CSS 驱动，零 JS 卡顿，自动响应 Kettu 真实 DOM 属性）：
  - `idle`：输入框未聚焦且 Agent 空闲（打盹/慢呼吸）
  - `typing`：输入框 `:focus-within` 且未工作（竖耳/眨眼/关注光标）
  - `ready`：已输入内容且发送键可用 `:not([disabled]):not([data-stop])`（期待/冒心/冒星）
  - `working`：发送键进入 `[data-stop]` 或 `[aria-busy='true']`（敲键盘/思考/冒灵感火花）
- **自定义布局**：每个 `companion` 插槽支持在 Profile 中配置：
  - `position`: `top-right`（默认，自动为 `.ui-ccc__field` 留出安全右边距，绝不遮挡文字） | `bottom-right` | `top-left`（自动留出左边距）
  - `scale`: `0.75 ~ 1.5`（等比放大/缩小，像素画强制 `image-rendering: pixelated`，非像素插画自动切换平滑渲染 `auto`）
  - `opacity`: `0.5 ~ 1.0`

### 4.4 Kettu 插件体积与安全护栏（全自动校验）
- **单包 & 总包预算检查**：Kettu 插件硬限制 `10.0 MB` 与 `400 文件`。编译器自动追踪所有内置 + 用户导入资产的文件数与字节数，自动去重共享资源，并在超预算前给出清晰提示（或智能调整共享预设数）。
- **SVG 安全净化**：导入的自定义 SVG 图标/底纹自动剥离 `<script>`、`on*` 事件、`foreignObject` 与外部 `http(s)://` 引用，100% 通过 Kettu 安全策略。
- **WCAG 对比度护栏**：自动校验所有明暗组合下 `composer-fg` 在最坏背景+遮罩下的对比度 ≥ 4.5:1。

---

## 5. 目录结构与代码模块规划

```text
Kettu-Composer-Aura/
├── docs/
│   ├── ARCHITECTURE.md               # 本文档：可行性、标杆调研、六插槽架构设计
│   └── PACK_SPEC.md                  # aura-pack.json v1 规范与常见格式导入指南
├── aura.config.json                  # 用户自定义混搭 Profiles 与全局偏好（可随时编辑或 CLI 管理）
├── packs/
│   ├── builtin/                      # 内置声明式插槽包示例（如新增双彗星边框、像素发送图标等）
│   └── user/                         # 用户通过导入器导入的自定义素材包（自动生成 aura-pack.json）
├── src/
│   ├── core/
│   │   ├── codecs/
│   │   │   ├── png-codec.mjs         # 纯 Node 零依赖 PNG 解码/编码器（node:zlib）
│   │   │   ├── gif-codec.mjs         # 增强版 GIF89a 编码（16~256色+透明）& 无损重定时解析器
│   │   │   └── zip-codec.mjs         # 纯 Node 零依赖 ZIP 解压器（含 Zip-Slip/炸弹防护）
│   │   ├── pack-schema.mjs           # aura-pack.json v1 校验、标准化与状态别名映射
│   │   ├── registry.mjs              # 统一 6 插槽注册表（聚合内置程序化 + builtin + user 包）
│   │   └── compiler.mjs              # Profile -> Kettu Theme 编译管线（含预算/对比度护栏）
│   ├── importers/
│   │   ├── index.mjs                 # 格式自动嗅探与统一导入入口（支持目录/单文件/.zip）
│   │   ├── aseprite-importer.mjs     # Aseprite JSON + PNG 精灵表导入器
│   │   ├── spritesheet-importer.mjs  # 网格/横条 PNG 精灵表切片导入器
│   │   ├── sequence-importer.mjs     # PNG 帧序列 & VPet 目录规范导入器
│   │   ├── gif-pack-importer.mjs     # 多 GIF 宠物包（VS Code Pets）& 单 GIF 重定时导入器
│   │   ├── shimeji-importer.mjs      # Shimeji-ee 桌宠包（shime1..46.png）导入器
│   │   └── media-importer.mjs        # 静态图片/SVG/Lively Wallpaper 包导入器
│   ├── cli/
│   │   └── aura.mjs                  # 统一命令行工具：list / import / compose / remove / build / validate
│   ├── theme/                        # 现有程序化渲染器 & CSS 引擎（升级支持 6 插槽全量组合）
│   │   ├── border-presets.mjs        # 可扩展边框流光注册表（新增 comet-dual 等）
│   │   ├── icon-presets.mjs          # 可扩展图标注册表（kubai-line / pixel-arrow 等）
│   │   ├── overlay/additive-css.mjs  # 支持任意 6 插槽组合 + 静态底图混合 CSS 动效 + 精灵位置缩放
│   │   └── ...
│   ├── runtime/                      # Kettu QuickJS 侧边栏运行时（展示当前插槽资产与混搭状态）
│   └── manifest.mjs                  # 插件清单 v5.0.0
├── scripts/
│   ├── build.mjs                     # 调用 Modular Compiler 构建 dist/si-shi-aura
│   ├── render-previews.mjs           # 支持动态渲染所有内置与用户混搭 Profile 的明暗预览图
│   ├── validate.mjs                  # 全链路自动化校验（含 8 大导入器端到端冒烟测试！）
│   └── verify-dom-visual.mjs         # 真实 Kettu DOM 截图验证（同时修复 :has 作用域验证 bug）
└── OPEN_SOURCE_ASSETS_CATALOG.md     # 精选开源素材清单（明天可直接用 aura import 一键导入！）
```

---

## 6. 日常使用工作流（面向用户）

1. **导入任意外部素材（命令行或 Kettu 聊天 `/aura-import`）**：
   ```bash
   # 导入 Aseprite 导出的四态精灵（自动识别 frameTags: idle/typing/ready/working）
   node src/cli/aura.mjs import ./my-pet/pet.json --slot=companion --id=my-pet

   # 导入 VS Code Pets 风格的多 GIF 文件夹（自动无损降速柔化！）
   node src/cli/aura.mjs import ./vscode-pets/media/cat --slot=companion --id=vsc-cat --slow=1.6

   # 导入 Shimeji 桌宠 ZIP 包
   node src/cli/aura.mjs import ./mochi-shimeji.zip --slot=companion --id=mochi

   # 导入一张喜欢的静态图片/动图作为背景或动态效果
   node src/cli/aura.mjs import ./cozy-desk.png --slot=backdrop --id=cozy-desk
   node src/cli/aura.mjs import ./rain-window.gif --slot=ambient --id=my-rain --slow=1.5
   ```
2. **自由混搭 6 个插槽（命令行或 `/aura-compose`）**：
   ```bash
   node src/cli/aura.mjs compose my-desk \
     --name="我的深夜雨窗猫" \
     --backdrop=cozy-desk \
     --ambient=pixel-rain \
     --border=comet-dual \
     --companion=vsc-cat \
     --companion-pos=top-right \
     --accent=kettu-native \
     --icon=pixel-arrow
   ```
3. **自动重构建并重载 Kettu**：
   - `compose` 自动更新 `aura.config.json` 并调用 `build` 重新生成 `dist/si-shi-aura`（连同明暗高清预览图）。
   - 在 Kettu 插件列表点一下 **Reload**，新混搭主题立即出现，并依然支持在 Theme Home 原地热切背景、柔和度、模糊度、节气色韵与动效节奏！
