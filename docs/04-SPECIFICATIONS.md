# 4. 相关规范

> 本文档定义 `aura-pack.json` 素材包 Schema、8 大外部素材自动识别规范、四态关键词映射规则、`aura.config.json` 配置规范与 Kettu Format 2 打包约定。  
> 文档导航：[README](../README.md) · [01 本项目架构](./01-ARCHITECTURE.md) · [02 实现方法](./02-IMPLEMENTATION.md) · [03 自定义指导](./03-CUSTOMIZATION.md) · **04 相关规范** · [05 注意事项](./05-PRECAUTIONS.md)

---

## 4.1 `aura-pack.json` 素材包清单规范（Schema v1 / v2）

每个声明式素材包位于 `packs/builtin/<id>/` 或 `packs/user/<id>/`，根目录必须包含 `aura-pack.json`（校验源码见 [src/core/pack-schema.mjs](../src/core/pack-schema.mjs)）。

### 通用顶层字段

| 字段 | 类型 | 必填 | 说明 |
| :--- | :--- | :-: | :--- |
| `auraPack` | `1 \| 2` | 是 | 清单版本号（兼容 v1 与 v2） |
| `id` | `string` | 是 | 唯一标识，正则 `^[a-z0-9][a-z0-9-_]{0,47}$` |
| `slot` | `enum` | 是 | 目标插槽：`backdrop` / `ambient` / `border` / `companion` / `perimeter` / `accent` / `icon` |
| `name` | `{ 'zh-CN', en }` | 推荐 | 中英文展示名称 |
| `description` | `string` | 否 | 素材简要说明 |
| `author` / `license` | `string` | 否 | 作者与开源协议（导入外部素材时建议保留署名） |

> 所有相对文件路径均受 `resolveSafeSubpath` 约束，禁止 `..` 路径穿越与绝对路径；导入的 `.svg` 会自动剥离 `<script>`、`<foreignObject>`、`on*` 事件属性与外链 `http(s)://`。

### `5 + 2` 插槽专属字段定义

#### ① `slot: "backdrop"`（底纹静态背景）
必须提供 `light` / `dark` / `src` 媒体路径或 `css` 纯纹样之一：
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
    "scrimLight": 0.58,
    "scrimDark": 0.68,
    "swatch": { "light": "#d8cdb8", "dark": "#3b3832" }
  }
}
```

#### ② `slot: "ambient"`（输入框内部动态背景）
支持 `kind: "svg-parallax"` / `"css-overlay"` 或 `light` / `dark` / `src` 透明动图：
```json
{
  "auraPack": 2,
  "id": "lofi-rain-window",
  "slot": "ambient",
  "name": { "zh-CN": "Lo-Fi 雨夜窗景", "en": "Lo-Fi Rain Window" },
  "ambient": {
    "kind": "animated-image",
    "light": "assets/ambient-light.gif",
    "dark": "assets/ambient-dark.gif",
    "swatch": { "light": "#4886b2", "dark": "#7cbae8" }
  }
}
```

#### ③ `slot: "border"`（边框状态流光）
必须提供 `lightGradient`、`css` 或 `kind`：
```json
{
  "auraPack": 2,
  "id": "sakura-gold-beam",
  "slot": "border",
  "name": { "zh-CN": "樱粉流金环", "en": "Sakura Gold Beam" },
  "border": {
    "kind": "conic-beam",
    "widthPx": 2,
    "idleDurationSec": 11.5,
    "focusDurationSec": 7.5,
    "readyDurationSec": 5.2,
    "workingDurationSec": 3.0,
    "bloom": true,
    "lightGradient": "conic-gradient(from var(--ca-beam-angle), transparent 0deg, rgb(228 142 172 / 84%) 30deg, transparent 96deg, transparent 360deg)",
    "darkGradient": "conic-gradient(from var(--ca-beam-angle), transparent 0deg, rgb(244 162 192 / 92%) 30deg, transparent 96deg, transparent 360deg)"
  }
}
```

#### ④ `slot: "companion"`（四态精灵宠物）
`states` 至少提供 `idle`；缺省状态按 `ready → typing → idle`、`working → typing → idle` 自动回退补齐：
```json
{
  "auraPack": 1,
  "id": "cozy-shiba",
  "slot": "companion",
  "name": { "zh-CN": "像素柴犬（四态）", "en": "Pixel Shiba (4-State)" },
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
> `rendering`：像素画使用 `"pixelated"`，手绘/矢量插画使用 `"smooth"`。

#### ⑤ `slot: "perimeter"`（框外覆盖与多方位粒子）
必须提供 `kind`、`css`、`capLight` 或 `particlesLight` 之一：
```json
{
  "auraPack": 2,
  "id": "custom-snow-eave",
  "slot": "perimeter",
  "name": { "zh-CN": "自定义覆雪外围", "en": "Custom Snow Perimeter" },
  "perimeter": {
    "kind": "custom-perimeter",
    "hasCap": true,
    "surround360": false,
    "capLight": "assets/cap-light.svg",
    "capDark": "assets/cap-dark.svg",
    "particlesLight": "assets/particles-light.svg",
    "particlesDark": "assets/particles-dark.svg"
  }
}
```

#### 辅助槽：`slot: "accent"` 与 `slot: "icon"`
- `accent`：`accent.light` 与 `accent.dark` 必须为 6 位十六进制色值（`#RRGGBB`），且须满足 WCAG ≥ 4.5:1。
- `icon`：`icon.send` 指向 24×24 纯路径 SVG（建议使用 `currentColor` 继承按钮前景色）。

---

## 4.2 8 大外部素材格式自动识别规范

运行 `node src/cli/aura.mjs import <路径或.zip>` 时，[src/importers/index.mjs](../src/importers/index.mjs) 按如下优先级自动嗅探格式并转换为标准 `aura-pack.json`：

| 优先级 | 格式 | 自动识别特征 | 默认目标插槽 | 核心处理 |
| :-: | :--- | :--- | :---: | :--- |
| 1 | **Aura Pack** | 含 `aura-pack.json` | 按清单声明 | 清单校验 + SVG 净化 + 安全拷贝 |
| 2 | **Lively Wallpaper** | 含 `LivelyInfo.json` | `backdrop` / `ambient` | 提取媒体资产与标题作者元数据 |
| 3 | **Aseprite JSON+PNG** | `.json` 含 `frames` 与 `meta.image` | `companion` / `ambient` | 解析 `meta.frameTags`（`forward`/`reverse`/`pingpong`）并编码透明 `GIF89a` |
| 4 | **Shimeji-ee** | 含 `shime1.png`（目录或 `.zip`） | `companion` | 按姿势编号提取四态关键帧并缩放编码为透明 `GIF89a` |
| 5 | **PNG 精灵表** | 单张 `.png` + `--cols=N [--rows=M]` | `companion` | 网格切片，透明去底编码为 `GIF89a` |
| 6 | **VS Code Pets / 多 GIF** | 目录含多个 `.gif` | `companion` | 按毛色/关键词聚合四态 + `--slow` 无损重定时降速 |
| 7 | **VPet / PNG 帧序列** | 子目录含状态名或 `0_150.png` 命名 | `companion` | 解析状态与帧延迟，合成透明 `GIF89a` |
| 8 | **单文件媒体** | 单个 `.gif`/`.png`/`.jpg`/`.webp`/`.svg` | `.gif`→`ambient`；`.svg` 图标→`icon`；其余→`backdrop` | GIF 支持无损重定时；SVG 自动安全净化 |

---

## 4.3 四态关键词智能映射表

当外部素材的标签、子目录或文件名并非严格命名为 `idle` / `typing` / `ready` / `working` 时，按优先级依次匹配：

| 目标状态 | 自动匹配关键词 |
| :--- | :--- |
| **`working`** | `working`, `work`, `code`, `coding`, `study`, `run`, `running`, `chase`, `fast`, `busy`, `think`, `thinking`, `climb`, `attack`, `craft`, `magic`, `type_fast`, `stream`, `loading`, `compute` |
| **`ready`** | `ready`, `happy`, `jump`, `heart`, `sparkle`, `ball`, `swipe`, `wave`, `cheer`, `excited`, `smile`, `love`, `celebrate`, `star`, `yes` |
| **`typing`** | `typing`, `type`, `walk`, `walking`, `talk`, `talking`, `say`, `blink`, `look`, `alert`, `awake`, `touch`, `hover`, `pat`, `pet`, `listen`, `write` |
| **`idle`** | `idle`, `sleep`, `sleeping`, `sit`, `sitting`, `lie`, `lying`, `rest`, `resting`, `stand`, `standing`, `breath`, `default`, `normal`, `nomal`, `wait`, `calm`, `nap`, `zzz` |

---

## 4.4 `aura.config.json`、`aura.user.json` 与独立主题打包规范（`schemaVersion: 2`）

- 根目录 [aura.config.json](../aura.config.json) 声明受 Git 跟踪的主题配置：
  - `composer-studio`（`studio: true`）为**主项目独立主题**来源，构建时导出至 `dist/themes/composer-studio/`；
  - 其余 5 套 `preset-*`（`preset: true`）随次要配套插件打包在 `dist/composer-aura/sh.kettu/themes/`。
- **独立主题市场打包约定**（`dist/themes/composer-studio/`）：
  - `theme.json` 的 `name` 与 `description` 保留 ASCII 规范文本（`Composer Aura Studio`），用于 Kettu Marketplace 派生稳定的英文 slug（`composer-aura-studio`）；
  - `.kettu/listing.json` 声明 `homepage`（GitHub 项目仓库 URL）与 `locales['zh-CN']` / `locales.en` 展示名称与简介。
- 个人通过 `aura compose` 生成的主题写入被 `.gitignore` 忽略的 `aura.user.json`，构建时由 [src/core/registry.mjs](../src/core/registry.mjs) 自动合并，不污染仓库配置；
- 若 `packs/user/` 包含用户导入的底纹或精灵，构建管线还会自动编译 **「灵框 · 我的素材」**（`composer-user-studio`）。
- 关键字段：
  - `schemaVersion`：固定为 `2`；
  - `profiles[]`：
    - `slug`：唯一主题目录名（小写字母、数字、`-`）；
    - `studio: true`：编译为 8 项零重载热切工作室主题；
    - `preset: true`：编译为 4 项轻量微调场景预制主题；
    - `slots`：`backdrop` / `ambient` / `border` / `companion` / `perimeter` / `accent` / `icon`；
    - `options`：`shape`（`balanced` / `crisp` / `capsule`）、`companionPosition`、`companionScale`。
