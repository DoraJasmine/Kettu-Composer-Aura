# Aura Pack 通用素材包规范 (`aura-pack.json` v1) 与导入格式指南

本文档定义 `si-shi-aura` v5.0 的标准素材包格式，以及无需手写清单即可直接导入的 **8 种常见外部素材格式**。

---

## 1. 标准清单规范：`aura-pack.json` (Schema v1)

每个素材包是一个独立文件夹，位于 `packs/builtin/<id>/` 或 `packs/user/<id>/`，根目录包含 `aura-pack.json`：

```json
{
  "auraPack": 1,
  "id": "cozy-shiba",
  "slot": "companion",
  "name": {
    "zh-CN": "像素柴犬（四态）",
    "en": "Pixel Shiba (4-State)"
  },
  "description": "社区导入的四态像素柴犬伴侣",
  "author": "Community Artist",
  "license": "MIT",
  "sourceFormat": "aseprite",
  "tags": ["pixel", "dog", "cozy"],
  "companion": {
    "states": {
      "idle": "assets/idle.gif",
      "typing": "assets/typing.gif",
      "ready": "assets/ready.gif",
      "working": "assets/working.gif"
    },
    "width": 40,
    "height": 30,
    "rendering": "pixelated",
    "defaultPosition": "top-right",
    "defaultScale": 1
  }
}
```

### 各插槽 (`slot`) 专属字段定义

#### A. `slot: "backdrop"`（静态背景 / 纹理层）
```json
{
  "auraPack": 1,
  "id": "washi-paper",
  "slot": "backdrop",
  "name": { "zh-CN": "温润和纸底纹", "en": "Warm Washi Paper" },
  "backdrop": {
    "light": "assets/backdrop-light.png",
    "dark": "assets/backdrop-dark.png",
    "fit": "cover",
    "position": "center",
    "blur": 0,
    "scrimLight": 0.64,
    "scrimDark": 0.72,
    "swatch": { "light": "#d8cdb8", "dark": "#3b3832" }
  }
}
```
> 若仅提供 `light`（或 `src`），编译器会自动复用于明暗双模式，并通过 `scrimLight`/`scrimDark` 保证文字可读性 ≥ 4.5:1。

#### B. `slot: "ambient"`（背景动态效果层）
```json
{
  "auraPack": 1,
  "id": "lofi-rain-window",
  "slot": "ambient",
  "name": { "zh-CN": "Lo-Fi 雨夜窗景", "en": "Lo-Fi Rain Window" },
  "ambient": {
    "kind": "animated-image",
    "light": "assets/ambient-light.gif",
    "dark": "assets/ambient-dark.gif",
    "scrimLight": 0.64,
    "scrimDark": 0.72,
    "swatch": { "light": "#4886b2", "dark": "#7cbae8" }
  }
}
```
> 也支持 `kind: "css-overlay"`（提供 `css` 片段与 keyframes，可直接叠加在任意静态 `backdrop` 图片之上！）。

#### C. `slot: "border"`（边框流光与边缘微效）
```json
{
  "auraPack": 1,
  "id": "comet-dual",
  "slot": "border",
  "name": { "zh-CN": "双彗星微光弧", "en": "Dual Comet Arc" },
  "border": {
    "kind": "conic-beam",
    "lightGradient": "conic-gradient(from var(--ca-beam-angle), transparent 0deg, rgb(104 164 242 / 78%) 28deg, transparent 78deg, transparent 180deg, rgb(228 148 182 / 70%) 208deg, transparent 258deg, transparent 360deg)",
    "darkGradient": "conic-gradient(from var(--ca-beam-angle), transparent 0deg, rgb(128 190 255 / 88%) 28deg, transparent 78deg, transparent 180deg, rgb(242 162 198 / 78%) 208deg, transparent 258deg, transparent 360deg)",
    "widthPx": 1.5,
    "idleDurationSec": 11,
    "focusDurationSec": 7.5,
    "workingDurationSec": 3.6,
    "bloom": true
  }
}
```

#### D. `slot: "companion"`（四态精灵）
- `states` 至少提供 `idle`；缺省的 `typing`/`ready`/`working` 会按智能回退链自动补齐（`ready → typing → idle`，`working → typing → idle`），绝不报错。
- `rendering`: `"pixelated"`（像素画清晰锐利）或 `"smooth"`（手绘/二次元插画平滑缩放）。

#### E. `slot: "accent"`（配色与节气色韵）
```json
{
  "auraPack": 1,
  "id": "matcha-mist",
  "slot": "accent",
  "name": { "zh-CN": "抹茶微岚", "en": "Matcha Mist" },
  "accent": {
    "light": "#4c7a5c",
    "dark": "#8ac49e"
  }
}
```

#### F. `slot: "icon"`（发送按钮图标）
```json
{
  "auraPack": 1,
  "id": "pixel-arrow",
  "slot": "icon",
  "name": { "zh-CN": "像素箭头（Pixelarticons 风格）", "en": "Pixel Arrow" },
  "icon": {
    "send": "assets/ui-send.svg"
  }
}
```

---

## 2. 支持直接导入的 8 大常见素材格式

运行 `node src/cli/aura.mjs import <路径或.zip> [选项]`，导入器会自动嗅探格式并转换为标准 `aura-pack.json`：

| # | 常见来源格式 | 自动识别特征 | 默认目标插槽 | 核心转换处理 |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **Aura Pack**（文件夹或 `.zip`） | 根目录或子目录含 `aura-pack.json` | 按清单 | 校验清单 + 净化 SVG + 安全拷贝 |
| **2** | **Aseprite JSON + PNG** | `.json` 含 `frames` 与 `meta.image`（或目录下成对出现） | `companion` / `ambient` | 解析 `meta.frameTags`（支持 `forward`/`reverse`/`pingpong` 与每帧 `duration`），映射四态，无损编码为透明 `GIF89a` |
| **3** | **VS Code Pets / 多 GIF 目录** | 目录含多个 `.gif`（如 `*_idle*.gif`、`*_walk*.gif`、`*_run*.gif`） | `companion` | 关键词模糊映射四态 + **无损重定时降速**（`--slow`）+ 确保无限循环 |
| **4** | **VPet / PNG 帧序列目录** | 子目录或文件含 `idle/working/...` 或 `0_150.png` 命名 | `companion` | 按 VPet 三层优先级解析状态与帧时长，自动合成透明 `GIF89a` |
| **5** | **Shimeji-ee 桌宠包**（目录或 `.zip`） | 含 `shime1.png`（及 `img/`/`conf/`） | `companion` | 按经典姿势编号提取 4 态关键帧，等比缩放并编码为透明 `GIF89a` |
| **6** | **PNG 精灵图集（Sprite Sheet）** | 单张 `.png` + `--cols=N [--rows=M]` | `companion` | 自动切分网格帧（默认每行一态或均分四态），透明去底编码为 `GIF89a` |
| **7** | **Lively Wallpaper 包** | 含 `LivelyInfo.json`（及图片/GIF 背景资源） | `backdrop` / `ambient` | 提取 `Title`/`Author`/`FileName` 媒体资产并映射柔和遮罩参数 |
| **8** | **常见单文件媒体** | 单个 `.gif` / `.png` / `.jpg` / `.jpeg` / `.webp` / `.svg` | `.gif`→`ambient`；`.svg` 图标→`icon`；其余→`backdrop` | GIF 支持无损重定时；SVG 自动安全净化；图片直接生成明暗双模式引用与色板 |

---

## 3. 四态关键词智能映射表（用于 VPet / VS Code Pets / Aseprite / PNG 序列）

当外部素材包的标签或文件名不是严格的 `idle` / `typing` / `ready` / `working` 时，导入器自动按以下语义别名映射：

| 灵框目标状态 | 自动匹配的常见标签 / 文件名关键词 |
| :--- | :--- |
| **`idle`** | `idle`, `sleep`, `sit`, `lie`, `rest`, `stand`, `breath`, `default`, `normal`, `nomal`, `wait` |
| **`typing`** | `typing`, `walk`, `talk`, `say`, `blink`, `look`, `alert`, `awake`, `touch`, `hover`, `pat` |
| **`ready`** | `ready`, `happy`, `jump`, `heart`, `sparkle`, `ball`, `swipe`, `wave`, `cheer`, `excited`, `smile` |
| **`working`** | `working`, `work`, `code`, `coding`, `study`, `run`, `chase`, `fast`, `busy`, `think`, `climb`, `attack`, `craft`, `magic` |
