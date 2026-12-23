---
name: aura-creator
description: Composer Aura (灵框) 创作者工作流技能：在仓库内导入外部素材包（Aseprite / SpriteSheet / VS Code Pets / Shimeji / VPet / Lively / GIF / PNG / SVG / ZIP）、混搭自定义五层主题、无损叠加第三方全局主题并构建验证 Kettu 插件包。
---

# Composer Aura Creator Workflow (`aura-creator`)

当用户在 `Kettu-Composer-Aura` 仓库内请求导入素材、定制专属五层输入框主题、或为第三方全局主题（如 Nord / Wisteria Mist）打包增强主题时，按本流程执行。

## 1. 查看现有五层素材与主题清单

```bash
node src/cli/aura.mjs list
node src/cli/aura.mjs profiles
```

## 2. 导入外部素材（8 种格式自动识别）

```bash
node src/cli/aura.mjs import "<文件、目录或ZIP路径>" --id=<英文短ID> [--slot=backdrop|ambient|border|companion|perimeter|icon] [--slow=1.5] [--cols=4 --rows=4]
```

- 导入后的素材落盘在被 `.gitignore` 忽略的 `packs/user/<id>/`，不会污染仓库跟踪文件。
- 导入 `backdrop` 或 `companion` 并构建后，编译器会自动生成 **「灵框 · 我的素材（自定义混搭）」**（`composer-user-studio`），用户可以直接在 Kettu Theme Home 实时热切自己导入的底纹与精灵！

## 3. 混搭固化个人专属主题（写入 `aura.user.json`）

```bash
node src/cli/aura.mjs compose <slug> --name="灵框 · 我的主题" \
  --backdrop=<id> --ambient=<id> --border=<id> \
  --companion=<id> --perimeter=<id> --accent=<id>
```

- 个人主题自动保存在被 `.gitignore` 忽略的 `aura.user.json` 中，绝不修改跟踪的 `aura.config.json`。

## 4. 为第三方全局主题无损派生增强主题包

```bash
node src/overlay/apply-overlay.mjs --theme="<第三方主题目录或json>" \
  --backdrop=snowfield-frost --ambient=snowfall --border=ice-crystal \
  --companion=fox --perimeter=snow-crown --tempo=serene
```

- 100% 保留原全局主题配色、字体与 `theme.css`，通过 `--ca-l1-img` 挂载底纹，零对比度警告。

## 5. 构建、校验与本地安装闭环

```bash
npm run build
npm run check
```

1. 构建产物输出在 `dist/composer-aura/`（零权限、纯离线、含 1 套自由定制 + 5 套预制 + 可选「我的素材」工作室）。
2. 如在 Kettu 桌面端内运行，可调用 Kettu 本地安装工具安装 `dist/composer-aura`；如已安装过，提醒用户前往 **市场 › 已安装 › 插件 › 灵框** 点击 **重新加载**，再前往 **已安装 › 主题** 启用目标主题。
