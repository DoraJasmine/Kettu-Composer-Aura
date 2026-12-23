# Composer Aura Studio · 灵框

**简体中文** · [English](README.en.md)

**让 Kettu 的输入框，多一角小风景。**

灵框是一款只装饰 Kettu 底部输入框的主题。选一套现成场景，或自由搭配底纹、动效、边框流光和像素小宠；侧边栏、消息流与全局配色保持原样。

![Composer Aura Studio 实机效果](docs/assets/preview-v6-5layers.png)

## 安装

1. 在 Kettu 打开 **市场 → 主题**，搜索 **Composer Aura Studio** 或 **灵框**。
2. 点击 **安装并启用**，再打开主题的 **定制** 页面，挑一套喜欢的场景。

到这里就可以了。无需安装配套插件，也不用下载本仓库。

## 你会得到什么

- **6 套完整场景**：初雪、春樱、雨夜、夏夜、极光，以及可以从零搭配的纯净留白。
- **每一层都能单独更换**：底纹、框内动效、边框流光、像素小宠和框外装饰，配色与动画速度也能调整。
- **跟着使用状态变化**：待机、输入、待发和 AI 工作时，流光与小宠会呈现不同状态。
- **只装饰输入框**：不改动其他界面；主题无脚本、不申请权限，素材内置，可离线使用。

## 六套场景，直接选心情

- **初雪 · 雪地小狐**：雪地霜花、飘雪、冰晶流光和一只像素小狐狸。
- **春樱 · 小云宝**：春樱粉雾、落樱、柔色流光和像素小云宝。
- **雨夜 · 像素狐**：深夜雨窗、像素细雨和陪你敲字的小狐狸。
- **夏夜 · 三花猫**：夏夜草木、暖金浮光、流萤和像素三花猫。
- **极光 · 流光**：极光底纹与四色边框流光，保留无小宠的清爽画面。
- **纯净留白**：从原生底色开始，只打开自己想要的效果。

<details>
<summary><strong>查看浅色 / 深色模式大图</strong></summary>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/studio-preview-light.png" alt="灵框浅色模式预览" /><br/>
      <sub>浅色模式</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/studio-preview-dark.png" alt="灵框深色模式预览" /><br/>
      <sub>深色模式</sub>
    </td>
  </tr>
</table>

</details>

## 想微调，也很简单

打开主题的 **定制** 页面，先用「场景」定下整体氛围，再单独替换任何一层（内置小狐狸、三花猫、小云宝，也附带春夏秋冬四幅东方画卷底纹）。调整会即时预览，不必重载。

支持浅色与深色模式。不想看动画时，将「动效节奏」设为 **静谧无动画**。

[查看完整自定义指南](docs/03-CUSTOMIZATION.md)

## 进阶玩法

<details>
<summary><strong>保留当前全局主题，只叠加灵框效果</strong></summary>

**轻量叠加：框内动效、边框流光和框外装饰**

1. 在 Kettu 打开 **市场 → 插件**，搜索 **Composer Aura** 或 **灵框**，安装配套插件 `@jasmine/composer-aura`。
2. 打开 **灵框叠加工作台**，挑选效果并点击 **复制叠加 CSS**。
3. 粘贴到当前主题的 **主题主页 → 自定义 CSS → 应用**。

贴入后，效果会保存在当前主题中，可以停用配套插件。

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
