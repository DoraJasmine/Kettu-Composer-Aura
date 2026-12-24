# 灵框 · 输入框美化（Composer Aura）

**简体中文** · [English](README.en.md)

**让 Kettu 的输入框，多一角小风景。**

灵框是一款只装饰 Kettu 底部输入框的主题。选一套现成场景，或自由搭配底纹、动效、边框流光和像素小宠；侧边栏、消息流与全局配色保持原样。

![灵框 · 输入框美化 浅色主题海报](docs/assets/studio-preview-light.png)

## 安装

1. 在 Kettu 打开 **市场 → 外观**，搜索 **灵框** 或 **Composer Aura**。
2. 点击 **安装并启用**，再打开主题的 **定制** 页面，挑一套喜欢的场景。

到这里就可以了。纯静态主题、无脚本、不申请权限，也不用下载本仓库。

## 你会得到什么

- **6 套完整场景**：初雪、春樱、雨夜、夏夜、极光，以及可以从零搭配的纯净留白。
- **每一层都能单独更换**：底纹、框内动效、边框流光、像素小宠和框外装饰，配色与动画速度也能调整。
- **跟着使用状态变化**：待机、输入、待发和 AI 工作时，流光与小宠会呈现不同状态。
- **只装饰输入框**：不改动其他界面；主题无脚本、不申请权限，素材内置，可离线使用。

## 六套场景，直接选心情

- **初雪**：雪地霜花、极简飘雪、冰晶流光与框顶覆雪。
- **春樱**：春樱粉雾、极简落樱、柔色流光与樱檐点缀。
- **雨夜**：深夜雨窗、像素雨点、双彗流光与雨檐露珠。
- **夏萤**：夏夜草木、暖金流萤、琥珀呼吸光与 360° 外围萤火。
- **极光**：极光磨砂底纹、流光薄纱、四色边框流光与星尘环绕。
- **留白**：从原生底色开始，只打开自己想要的效果。

*像素小宠（小狐狸 / 三花猫 / 小云宝 / 关）独立于场景常驻，换到任何场景都会陪着你。*

<details>
<summary><strong>查看深色模式与多场景实机细节</strong></summary>

![灵框 · 输入框美化 深色主题海报](docs/assets/studio-preview-dark.png)

![灵框四象限实机效果](docs/assets/preview-v6-5layers.png)

</details>

## 想微调，也很简单

打开主题的 **定制** 页面，先用「场景」定下整体氛围，再单独替换任何一层（内置小狐狸、三花猫、小云宝，也附带春夏秋冬四幅东方画卷底纹）。高亮不在「随场景」的行就是你改过的；想干净换一套场景，先点右上角 **恢复主题默认** 即可。

支持浅色与深色模式，底部提供 **「动效速度」滑块（`0x` 静止 → `2.5x` 轻快）**，拖到最左即可完全暂停动画。

[查看完整自定义指南](docs/03-CUSTOMIZATION.md)

## 进阶玩法

<details>
<summary><strong>保留当前全局主题，只叠加灵框效果</strong></summary>

**轻量叠加：框内动效、边框流光和框外装饰（纯 CSS）**

克隆本仓库后运行 `npm run build`，直接从 `dist/overlays-css/` 复制任意一套预置纯 CSS（也可在 Kettu 本地加载 `dist/composer-aura` 打开「灵框叠加工作台」实时预览并复制），粘贴到当前全局主题的 **主题主页 → 自定义 CSS → 应用** 即可。

贴入后，效果会保存在当前主题中，无需保留本地工具。

**完整五层：再加上底纹与像素小宠**

克隆本仓库后运行：

```bash
node src/overlay/apply-overlay.mjs --theme="C:/path/to/wisteria-mist" \
  --backdrop=snowfield-frost --ambient=snowfall --border=ice-crystal \
  --companion=fox --perimeter=snow-crown --tempo=serene
```

生成的主题位于 `dist/overlays/<原主题名>-composer-aura`，在 Kettu 本地安装即可。

[查看第三方主题叠加的完整说明](docs/03-CUSTOMIZATION.md#32-路径-b无损叠加到第三方全局主题如-wisteria-mist--nord)

</details>

<details>
<summary><strong>导入自己的底图、GIF 或像素小宠</strong></summary>

**最省事的方式：交给 Agent**

用 Kettu 或 Coding Agent 打开本仓库，把图片或素材包直接交给它，说一句：

> 帮我导入到灵框。

Agent 会自动调用仓库内置的 `aura-creator` 技能，完成素材识别、导入和构建。随后在 Kettu 本地安装生成的 `dist/composer-aura/sh.kettu/themes/composer-user-studio`（**灵框 · 我的素材**）主题，就能继续自由搭配。

**也可以自己运行 CLI**

安装 Node.js 18 或更高版本并克隆本仓库，然后运行：

```bash
# 导入 Aseprite 像素小宠
node src/cli/aura.mjs import ./my-pet/pet.json --id=my-pet --slow=1.25 --build

# 导入一张静态底图
node src/cli/aura.mjs import ./desk-bg.png --slot=backdrop --id=my-desk --build
```

支持 PNG、GIF、SVG、Aseprite、Sprite Sheet、VS Code Pets、Shimeji-ee、VPet 和 Lively Wallpaper 等素材。

[查看素材导入与个人混搭的完整说明](docs/03-CUSTOMIZATION.md#33-路径-c创作者素材导入与个人混搭本地源码工具链)

</details>

<details>
<summary><strong>从源码构建或二次开发</strong></summary>

只需 Node.js 18 或更高版本，无 npm 依赖。

```bash
git clone https://github.com/DoraJasmine/Kettu-Composer-Aura.git
cd Kettu-Composer-Aura
npm run build:theme
```

在 Kettu 安装生成的 `dist/themes/composer-studio` 文件夹即可。

完整构建与自动校验：

```bash
npm run build
npm run check
```

[查看零代码手写包与源码二次开发说明](docs/03-CUSTOMIZATION.md#34-零代码手写包--源码二次开发)

</details>

## 文档

[自定义指南](docs/03-CUSTOMIZATION.md) · [项目架构](docs/01-ARCHITECTURE.md) · [实现方法](docs/02-IMPLEMENTATION.md) · [相关规范](docs/04-SPECIFICATIONS.md) · [注意事项](docs/05-PRECAUTIONS.md)

## License

基于 [MIT License](LICENSE) 开源。
