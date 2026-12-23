# 灵框 v5.0 · 六插槽全量单件图鉴与实现原理说明

> **交互式动态可视化图鉴（离线可直接用浏览器打开试穿）**：[docs/gallery/index.html](./gallery/index.html)  
> **二十四节气简约背景 6 大风格交互对比页**：[docs/gallery/solar-terms-compare.html](./gallery/solar-terms-compare.html)  
> **实时天气动态效果 6 大风格交互对比页**：[docs/gallery/weather-compare.html](./gallery/weather-compare.html)  
> **架构与导入规范**：[ARCHITECTURE.md](./ARCHITECTURE.md) · [PACK_SPEC.md](./PACK_SPEC.md)

本文档系统汇总 `si-shi-aura` v5.0 内置的 **6 套旗舰组合预设**、**6 大独立插槽全部 56 个单件**，以及每一类单件的底层实现机制。

---

## 一、底层总览：六插槽如何叠加到 Kettu 输入框

全部视觉效果严格限定在 Kettu 官方稳定容器 `[data-kettu-region="composer"]` 内部，**不改 Kettu 源码、不注入任何页面 JS**：

```mermaid
flowchart TB
    DOM["[data-kettu-region='composer']"] --> BG[".kettu-theme-bg (z:-1)<br/>② 动态 GIF / 静态底图 + 柔和遮罩 & Blur"]
    DOM --> WRITE[".ui-ccc__write (color-mix 半透明磨砂透底)"]
    WRITE --> PAT["① background-image<br/>纯 CSS 静态底纹（点阵 / 网格 / 和纸）"]
    WRITE --> AFTER["③ ::after (z:3)<br/>@property + conic-gradient + mask 镂空 1.5px 边框流光"]
    WRITE --> BEFORE["④ ::before (z:4)<br/>纯 CSS :has() 驱动的四态透明像素 GIF 精灵"]
    WRITE --> SEND["⑤⑥ composer-* 色槽 + icons.ui.send<br/>24 节气色韵 + 24×24 SVG 发送图标"]
```

---

## 二、6 套开箱即用的旗舰组合预设

定义文件：[aura.config.json](../aura.config.json)（每套均支持在 Kettu Theme Home 原地热切 10 种动态背景 / 关闭、调柔和遮罩、背景微模糊、节气色韵、圆角与动效节奏）：

| 预设名称 (`slug`) | `backdrop` | `ambient` | `border` | `companion` | `accent` | `icon` | 风格说明 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **灵框 · Antigravity 四色流光**<br>`composer-antigravity` | `none` | `aurora-soft` | `antigravity` | `none` | `kettu-native` | `sparkle-arrow` | 复刻 Antigravity 360° 四色柔和流光与极光雾，工作态加速 |
| **灵框 · 像素狐狸（四态精灵）**<br>`composer-pixel-fox` | `none` | `pixel-rain` | `comet-dual` | `fox` | `kettu-native` | `pixel-arrow` | 双彗星微光弧 + 四态像素小狐狸 + 像素雨夜窗景 |
| **灵框 · 像素三花猫（四态精灵）**<br>`composer-pixel-cat` | `none` | `pixel-star` | `silk` | `cat` | `kettu-native` | `pixel-arrow` | 致敬 Clawd 风格三花猫 + 莫兰迪柔光环 + 复古像素星夜 |
| **灵框 · 像素云宝（四态精灵）**<br>`composer-pixel-cloud` | `none` | `pixel-sakura` | `silk` | `cloud` | `kettu-native` | `pixel-arrow` | 软萌像素云宝 + 莫兰迪柔光环 + 慢落樱花微风 |
| **灵框 · 莫兰迪丝雨（柔光环）**<br>`composer-rain` | `none` | `rain` | `silk` | `none` | `qingming` | `kubai-line` | 5s 超慢丝雨轻雾 + 莫兰迪柔和流光环，护眼克制 |
| **灵框 · 实时天象（定位+狐狸）**<br>`composer-live` | `none` | `live` | `cool` | `fox` | `live` | `kubai-line` | 自动定位本机天气与今日节气 + 北欧冷调冰岚环 + 像素狐狸 |

---

## 三、六大插槽全量单件清单（共 56 件）

### 插槽 1：静态背景 / 底纹 (`slot: backdrop` · 4 件)
- **实现原理**：内置底纹用纯 CSS 渐变平铺（`radial-gradient` / `linear-gradient` / `repeating-linear-gradient` + `color-mix()` 自动适配明暗模式，0 图片体积）；外部导入的 PNG/JPG/WebP/SVG 挂载到 Kettu `backgrounds.composer`，原生支持柔和遮罩与 `blur` 模糊调节。
- **源码位置**：[src/core/registry.mjs](../src/core/registry.mjs)、[packs/builtin/washi-linen/aura-pack.json](../packs/builtin/washi-linen/aura-pack.json)

| ID | 名称 | 来源 | 视觉特点 |
| :--- | :--- | :---: | :--- |
| `none` | 透明底板 | CORE | 无静态纹理，直接通透呈现动态效果层 |
| `dot-matrix` | 极简微点阵纸纹 | CORE | 14px 超淡点阵画布纹理，极简耐看 |
| `soft-grid` | 工程微网格底纹 | CORE | 18px 低对比细方格，适合代码与像素风 |
| `washi-linen` | 温润和纸亚麻纹 | PACK | 声明式 `aura-pack.json` 示例包，45°/135° 斜向交织细纸纹 |

---

### 插槽 2：背景动态效果 (`slot: ambient` · 13 件)
- **实现原理**：由纯 Node 手写 GIF89a 编码器与数学帧渲染器（[src/theme/gif-builder.mjs](../src/theme/gif-builder.mjs)）生成 32 帧无缝慢速循环动图（每帧 `140–190ms`，整圈 `4.5s–6.1s`），经 32 色低饱和调色板 + LZW 压缩封装后挂载至 `backgrounds.composer`；`.ui-ccc__body` 设透明、`.ui-ccc__write` 设半透明磨砂层使动效透出。与静态底图叠加或纯 CSS 模式时，自动切换为 [additive-css.mjs](../src/theme/overlay/additive-css.mjs) 的纯 CSS 渐变位移层。

| ID | 名称 | 浅色色标 | 深色色标 | 视觉特点 |
| :--- | :--- | :---: | :---: | :--- |
| `off` | 关闭动态背景 | `#e2e8f0` | `#27303d` | 纯净空白，仅保留边框流光与精灵 |
| `aurora-soft` | Antigravity 柔光极光雾 | `#6ca2ee` | `#7aaefa` | 四色超慢呼吸柔光星云 |
| `rain` | 丝雨轻雾 | `#4486b0` | `#7abce4` | 5s 慢速细腻微雨丝，护眼舒缓 |
| `snow` | 慢飘初雪 | `#5288ba` | `#a4d0f2` | 6s 柔和散景雪花缓落 |
| `clear` | 暖曦浮光 | `#d49448` | `#eebe72` | 6s 晨光暖雾与柔和光尘 |
| `firefly` | 静夜流萤 | `#d29e38` | `#f5d070` | 6s 暖金与雾青萤火缓漂 |
| `cloudy` | 云霭轻岚 | `#6886a6` | `#88a6c6` | 6s 柔和淡彩水彩云层轻移 |
| `pixel-rain` | 像素雨夜窗景 | `#4886b2` | `#7cbae8` | Lo-Fi 复古像素慢落雨窗 |
| `pixel-star` | 像素星夜微风 | `#6870b6` | `#a4b0f2` | 复古像素星海微光闪烁 |
| `pixel-sakura` | 像素落樱微风 | `#d6849c` | `#eea4bc` | 柔和像素粉樱慢速飘落 |
| `minimal` | 霜序极简 | `#60849c` | `#8ab0c8` | 极简微光细格慢速扫光 |
| `mist` | 烟岚墨雾 | `#588886` | `#82b4b2` | 水墨清浅烟岚流动 |
| `storm` | 暮色微雷 | `#7262b0` | `#a492e8` | 低饱和暮紫微光闪动 |

---

### 插槽 3：边框流光与边缘微效 (`slot: border` · 7 件)
- **实现原理**：使用 **CSS Houdini `@property --ca-beam-angle` + `conic-gradient` + `mask-composite: exclude`** 镂空遮罩（[src/theme/border-presets.mjs](../src/theme/border-presets.mjs) & [src/theme/overlay/additive-css.mjs](../src/theme/overlay/additive-css.mjs)），在 `.ui-ccc__write::after` 上仅保留 1.5px 边框流光；无精灵时 `::before` 叠加 `filter: blur(12px)` 形成柔和外发光；按状态自动加速（空闲 `12s` → 输入 `9s` → 工作 `3.6s–4.2s`）。

| ID | 名称 | 渲染类型 | 视觉特点 |
| :--- | :--- | :---: | :--- |
| `antigravity` | Antigravity 四色柔光环 | `conic-beam` | 蓝 / 粉 / 琥珀 / 青 360° 柔和四色满环 |
| `comet-dual` | 双彗星微光弧 | `conic-beam` | 大片通透留白 + 对角两段 60° 柔和彗星光弧，极致克制 |
| `silk` | 莫兰迪丝带柔光环 | `conic-beam` | 雾蓝 / 薰衣草 / 柔桃 / 雾青低饱和丝带 |
| `cool` | 北欧冷调冰岚环 | `conic-beam` | 冰川蓝 / 松青 / 灰紫冷静专注 |
| `rail` | 顶缘工作极光细轨 | `rail` | 平时静谧无边框，仅工作态顶缘浮现 2px 柔光进动轨 |
| `hairline` | 极简聚焦细晕 | `hairline` | 零旋转动画，仅聚焦与工作态呈现细腻边缘泛光 |
| `none` | 关闭边框流光 | `none` | 100% 保持 Kettu 原生边框 |

---

### 插槽 4：四态像素精灵 (`slot: companion` · 4 件)
- **实现原理**：[src/theme/pixel-sprites.mjs](../src/theme/pixel-sprites.mjs) 用 `20×15` 像素矩阵绘制关键帧并 2× 整数放大至 `40×30`，以透明色索引 + `disposal=2`（防残影）编码为 4 张独立透明 GIF89a；CSS 通过 `.ui-ccc__write::before`（`image-rendering: pixelated`，自动为输入区增加安全边距）与 4 条 `:has()` 状态规则零 JS 自动切换：
  - **Idle（空闲）**：默认态 → `*-idle.gif`
  - **Typing（输入）**：`:focus-within` → `*-typing.gif`
  - **Ready（待发）**：`:focus-within:has([data-kettu-slot='composer-send']:not([disabled]):not([data-stop]))` → `*-ready.gif`
  - **Working（工作）**：`:has([data-kettu-slot='composer-send'][data-stop])` 或 `[aria-busy='true']` → `*-working.gif`

| ID | 名称 | 空闲 Idle | 输入 Typing | 待发 Ready | 工作 Working |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `none` | 无精灵 | — | — | — | — |
| `fox` | 像素小狐狸 | 蜷身打盹冒 Zzz | 竖耳摇尾看光标 | 欢跃冒金色星芒 | 抱迷你电脑敲代码冒火花 |
| `cat` | 像素三花猫 | 安心蜷睡冒 Zzz | 睁眼眨眼晃尾巴 | 开心冒小爱心 | 踩键盘工作冒灵感火花 |
| `cloud` | 像素小云宝 | 轻柔漂浮打盹 | 醒来微笑微飘 | 绽放柔和微光 | 释放金色小闪电与灵感星 |

---

### 插槽 5：配色与二十四节气色韵 (`slot: accent` · 25 件)
- **实现原理**：[src/theme/palette/solar-terms.mjs](../src/theme/palette/solar-terms.mjs) 按天文黄经每 15° 维护 24 组中国传统色明暗对，仅写入 `composer-*` 6 个输入框专属色槽，构建期全量校验 WCAG 2.1 对比度 ≥ 4.5:1。

| 分类 | ID | 名称 | 浅色 Hex | 深色 Hex |
| :--- | :--- | :--- | :---: | :---: |
| 原生 | `kettu-native` | Kettu 默认原生色 | `#1f2328` | `#e6e8ec` |
| 春季 | `lichun` / `yushui` / `jingzhe` / `chunfen` / `qingming` / `guyu` | 立春(春辰) · 雨水(天青) · 惊蛰(竹青) · 春分(藕荷) · 清明(青瓷) · 谷雨(翠微) | `#396b45`~`#6f4e7c` | `#79c9a9`~`#c7a4d6` |
| 夏季 | `lixia` / `xiaoman` / `mangzhong` / `xiazhi` / `xiaoshu` / `dashu` | 立夏(青梅) · 小满(缃黄) · 芒种(葱倩) · 夏至(碧荷) · 小暑(靛青) · 大暑(绀青) | `#1d6b6e`~`#825d15` | `#72c9cc`~`#e3be6b` |
| 秋季 | `liqiu` / `chushu` / `bailu` / `qiufen` / `hanlu` / `shuangjiang` | 立秋(梧桐) · 处暑(驼沙) · 白露(苍葭) · 秋分(桂橙) · 寒露(黄栌) · 霜降(丹枫) | `#3d636e`~`#993d3d` | `#8cb8c4`~`#eb8f8f` |
| 冬季 | `lidong` / `xiaoxue` / `daxue` / `dongzhi` / `xiaohan` / `dahan` | 立冬(玄青) · 小雪(藕灰) · 大雪(冰青) · 冬至(绛青) · 小寒(黛蓝) · 大寒(胭脂) | `#2b5e7a`~`#8a3548` | `#7cb8d9`~`#e38fa0` |

---

### 插槽 6：发送按钮图标 (`slot: icon` · 3 件)
- **实现原理**：[src/theme/icon-presets.mjs](../src/theme/icon-presets.mjs) 输出 24×24 纯矢量 SVG，通过 `currentColor` 自动跟随主题发送键前景色，挂载到 `theme.json` 的 `icons.ui.send`。

| ID | 名称 | 视觉特点 |
| :--- | :--- | :--- |
| `kubai-line` | 线性圆角发送标 | Kubai Line 24px 等宽圆角线条箭头，现代克制 |
| `pixel-arrow` | 像素风发送箭头 | Pixelarticons 风格 `<rect>` + `crispEdges` 锐利像素箭头 |
| `sparkle-arrow` | 星芒发送标 | Antigravity 韵味线性上箭头 + 四角小星芒 |

---

## 四、自由混搭指令速查

```bash
# 查看全部已注册（内置 + 用户导入）单件
node src/cli/aura.mjs list

# 自由拼装任意 6 个插槽并自动编译插件
node src/cli/aura.mjs compose my-custom \
  --name="灵框 · 我的深夜雨窗猫" \
  --backdrop=washi-linen \
  --ambient=pixel-rain \
  --border=comet-dual \
  --companion=cat \
  --companion-pos=top-right \
  --accent=kettu-native \
  --icon=pixel-arrow
```
