---
name: aura-creator
description: Composer Aura Studio (灵框) 创作者工作流技能：在仓库内构建主项目独立主题、导入外部素材包（Aseprite / SpriteSheet / VS Code Pets / Shimeji / VPet / Lively / GIF / PNG / SVG / ZIP）、混搭自定义五层主题、无损叠加第三方全局主题并验证产物。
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
npm run build:theme   # 仅构建主项目：独立主题 dist/themes/composer-studio
npm run build         # 全量构建：主主题 + 次要配套插件 dist/composer-aura + 叠加 CSS
npm run check         # 全链路自动化校验 + 真实 DOM 视觉证明
```

1. **主项目产物**：`dist/themes/composer-studio/`（独立主题 `Composer Aura Studio`，纯静态、0 脚本、0 权限、0 侧栏入口）。
2. **次要配套产物**：`dist/composer-aura/`（零权限纯离线叠加插件，含 Studio + 5 套预制 + 可选「我的素材」工作室）。
3. 如在 Kettu 桌面端内运行，优先安装或更新目标主题目录；若使用配套插件查看个人导入素材，提醒用户前往 **市场 › 已安装 › 插件 › 灵框** 点击 **重新加载**，再前往 **已安装 › 主题** 启用目标主题。
