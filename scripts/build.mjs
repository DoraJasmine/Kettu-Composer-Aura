/**
 * Zero-Dependency 5-Layer Composer Aura Build Pipeline (v0.1.2)
 *
 * Primary artifact — Standalone Kettu Marketplace Theme (`dist/themes/composer-studio/`):
 *  - `Composer Aura Studio` (灵框 · 自由定制): pure static theme (0 scripts, 0 permissions,
 *    0 sidebar panes, 0 contrast warnings) with 6 one-tap scenes + 8-option live mixing.
 *
 * Secondary artifacts — Companion Plugin & Overlay Ecosystem:
 *  - Companion Plugin (`dist/composer-aura/`): zero-permission offline Overlay Studio toolkit
 *    for 3rd-party themes + 1 Studio + 5 Curated 4-Option Presets (+ optional Creator User Studio).
 *  - Ready-to-paste Pure-CSS Overlays (`dist/overlays-css/*.css`).
 *
 * Pass `--theme-only` to build only the primary standalone theme (`dist/themes/composer-studio/`).
 * Pass `--dev-commands` only when generating local-only developer commands.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPluginManifest } from '../src/manifest.mjs';
import { writePluginIcon } from '../src/theme/assets-builder.mjs';
import { generateAdditiveComposerCss } from '../src/theme/overlay/additive-css.mjs';
import { createSlotRegistry, loadAuraConfig } from '../src/core/registry.mjs';
import {
  compileModularProfile,
  compileStudioTheme,
  compileUserStudioTheme
} from '../src/core/compiler.mjs';
import { renderPresetPreviewImages } from './render-previews.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const pluginOutDir = path.join(projectRoot, 'dist', 'composer-aura');
const themesRootDir = path.join(pluginOutDir, 'sh.kettu', 'themes');
const standaloneThemesDir = path.join(projectRoot, 'dist', 'themes');
const overlaysCssDir = path.join(projectRoot, 'dist', 'overlays-css');

function parseCliArgs(argv) {
  const out = {};
  for (const arg of argv) {
    const m = /^--([a-z-]+)=(.+)$/.exec(arg);
    if (m) out[m[1]] = m[2].trim();
    else if (/^--([a-z-]+)$/.test(arg)) out[arg.slice(2)] = true;
  }
  return out;
}

function bundleRuntimeToQuickJs(inventorySnapshot) {
  const orderedFiles = [
    'src/theme/overlay/additive-css.mjs',
    'src/runtime/modules/interaction.mjs',
    'src/runtime/modules/preview-svg.mjs',
    'src/runtime/index.mjs'
  ];

  const chunks = orderedFiles.map((rel) => {
    const raw = fs.readFileSync(path.join(projectRoot, rel), 'utf8');
    const cleaned = raw
      .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
    return `  // --- Module: ${rel} ---\n${cleaned.trim()}`;
  });

  const snapshotBanner = `  const AURA_PACK_INVENTORY = ${JSON.stringify(inventorySnapshot)};`;

  return [
    "'use strict';",
    '/* Compiled zero-permission offline QuickJS toolkit for Kettu plugin composer-aura v0.1.2 */',
    '(function () {',
    snapshotBanner,
    chunks.join('\n\n'),
    '})();',
    ''
  ].join('\n');
}

function buildLocalDevCommands(commandsDir) {
  fs.mkdirSync(commandsDir, { recursive: true });
  const auraCli = path.join(projectRoot, 'src', 'cli', 'aura.mjs').replace(/\\/g, '/');
  const overlayScript = path.join(projectRoot, 'src', 'overlay', 'apply-overlay.mjs').replace(/\\/g, '/');

  fs.writeFileSync(
    path.join(commandsDir, 'aura-import.md'),
    [
      '---',
      'description: [本地创作者] 导入外部素材包到灵框五层资产库并写入 packs/user/',
      '---',
      '',
      `1. 运行：\`node "${auraCli}" import $ARGUMENTS\``,
      '2. 如需直接在 Theme Home 使用，运行 `npm run build`（自动编译「灵框 · 我的素材」工作室）并提示用户在 Kettu 中重新加载插件。',
      ''
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    path.join(commandsDir, 'aura-compose.md'),
    [
      '---',
      'description: [本地创作者] 混搭五大图层生成个人主题（写入 gitignored aura.user.json）并重构建',
      '---',
      '',
      `1. 运行：\`node "${auraCli}" compose $ARGUMENTS\``,
      '2. 提醒用户在 Kettu 插件页点击「重新加载」，再前往「已安装 › 主题」启用新生成的主题。',
      ''
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    path.join(commandsDir, 'aura-overlay.md'),
    [
      '---',
      'description: [本地创作者] 将灵框五层美化无损叠加到任意第三方全局主题包',
      '---',
      '',
      `1. 运行：\`node "${overlayScript}" $ARGUMENTS\``,
      '2. 汇报生成的增强主题包路径，并提示用户在 Kettu 中本地安装该主题文件夹。',
      ''
    ].join('\n'),
    'utf8'
  );
}

function buildDistReadme(profiles, summary) {
  const lines = [
    '# 灵框 · 配套插件包 (`composer-aura` v0.1.2)',
    '',
    '> **提示**：如果你使用 Kettu 原生界面，推荐直接在 Kettu 市场安装独立主主题 **`Composer Aura Studio`**（纯静态、零脚本、零侧栏入口、五层齐全）。',
    '> 本插件包是 `Composer Aura Studio` 的次要配套，专为**保留第三方全局主题（如 Nord / Wisteria Mist）**的用户提供按需纯 CSS 叠加工作台，同时附带 5 套开箱即用的轻量场景预制。',
    '',
    `- 内置素材：底纹 ${summary.backdrop.total} · 框内动效 ${summary.ambient.total} · 边框流光 ${summary.border.total} · 小宠物 ${summary.companion.total} · 框外点缀 ${summary.perimeter.total} · 发送图标 ${summary.icon.total}`,
    '',
    '## 使用导引',
    '',
    '1. **使用 Kettu 原生界面（首选）**：直接启用独立主题 **Composer Aura Studio**（或本插件内置的 `灵框 · 自由定制` / 5 套场景预制），全程在主题主页实时微调，无需打开插件工作台。',
    '2. **保留第三方全局主题 · 轻量纯 CSS 叠加**：运行动作 **「灵框：打开叠加工作台」**（或在侧栏打开「灵框叠加工作台」），点场景即看动态预览，再「复制叠加 CSS」粘贴至当前主主题的 `自定义 CSS › 应用`。',
    '3. **保留第三方全局主题 · 完整五层（含底纹与小宠）**：克隆开源仓库并运行工作台「使用指南」页给出的 `node src/overlay/apply-overlay.mjs ...` 命令无损生成增强主题包，再从本地安装主题。',
    '',
    '## 配套插件已知边界',
    '',
    '- **第三方主题纯 CSS 叠加不含 ① 底纹与 ④ 小宠**：受限于 Kettu「自定义 CSS」仅接受纯样式文本、无法打包本地 SVG/GIF，纯 CSS 仅叠加 ② 框内动效、③ 四态边框流光与 ⑤ 框外粒子；如需完整五层请使用独立主题或 CLI 打包。',
    '- **会话侧栏保留 1 个按需工具箱入口**：Kettu 要求可由动作打开的视图必须声明 `pane: true`，故保留 1 个「灵框叠加工作台」面板入口（仍保持 0 权限、0 后台事件、0 状态栏占用）。如不需要叠加工作台，直接安装独立主题 `Composer Aura Studio` 即可实现零面板入口。',
    '',
    '## 内置主题',
    ''
  ];
  for (const p of profiles) {
    const s = p.resolvedSlots;
    const tag = p.studio ? '【自由定制】' : '【现成场景】';
    lines.push(
      `- ${tag} **${p.name}** (\`${p.slug}\`)：${p.description}`,
      `  - ①底纹 \`${s.backdrop}\` · ②动效 \`${s.ambient}\` · ③流光 \`${s.border}\` · ④小宠 \`${s.companion}\` · ⑤框外 \`${s.perimeter}\``
    );
  }
  lines.push('');
  return lines.join('\n');
}

function exportReadyToPasteOverlays() {
  fs.rmSync(overlaysCssDir, { recursive: true, force: true });
  fs.mkdirSync(overlaysCssDir, { recursive: true });

  const recipes = [
    {
      file: '00-mix-golden-combo.css',
      opts: { mode: 'mix-combo', effect: 'none', beamStyle: 'ice-crystal', perimeterStyle: 'snow-crown' }
    },
    {
      file: '01-winter-snow-crown-5layer.css',
      opts: { mode: 'pure-css', effect: 'snowfall', beamStyle: 'ice-crystal', perimeterStyle: 'snow-crown' }
    },
    {
      file: '02-antigravity-aurora-5layer.css',
      opts: { mode: 'pure-css', effect: 'aurora-flow', beamStyle: 'antigravity', perimeterStyle: 'stardust-orbit' }
    },
    {
      file: '03-sakura-breeze-5layer.css',
      opts: { mode: 'pure-css', effect: 'sakura-fall', beamStyle: 'silk', perimeterStyle: 'sakura-eave' }
    },
    {
      file: '04-firefly-surround-5layer.css',
      opts: { mode: 'pure-css', effect: 'firefly-glow', beamStyle: 'firefly-amber', perimeterStyle: 'firefly-surround' }
    },
    {
      file: '05-rainy-eave-5layer.css',
      opts: { mode: 'pure-css', effect: 'rain-drops', beamStyle: 'comet-dual', perimeterStyle: 'rain-eave' }
    }
  ];

  for (const r of recipes) {
    fs.writeFileSync(
      path.join(overlaysCssDir, r.file),
      generateAdditiveComposerCss({
        ...r.opts,
        intensity: 'balanced',
        stateEffects: true,
        accentSource: 'theme',
        motionTempo: 'serene'
      }),
      'utf8'
    );
  }

  fs.copyFileSync(
    path.join(overlaysCssDir, '01-winter-snow-crown-5layer.css'),
    path.join(overlaysCssDir, 'pure-live.css')
  );
}

function finalizeStandaloneStudioTheme(dstStudioDir) {
  // Kettu derives a standalone theme's Marketplace slug from ASCII characters in `theme.json` `name`;
  // keep ASCII canonical name/description in `theme.json` and localize zh-CN + en in `.kettu/listing.json`.
  const standaloneThemeJsonPath = path.join(dstStudioDir, 'theme.json');
  const standaloneThemeJson = JSON.parse(fs.readFileSync(standaloneThemeJsonPath, 'utf8'));
  standaloneThemeJson.name = 'Composer Aura Studio';
  standaloneThemeJson.description = 'Composer-only 5-layer studio theme: 6 one-tap scenes & 8 live mixable layers, leaving the rest of Kettu untouched.';
  fs.writeFileSync(standaloneThemeJsonPath, JSON.stringify(standaloneThemeJson, null, 2) + '\n', 'utf8');

  const listingDir = path.join(dstStudioDir, '.kettu');
  fs.mkdirSync(listingDir, { recursive: true });
  const listing = {
    locales: {
      'zh-CN': {
        name: '灵框 · 自由定制',
        description: '只美化底部输入框的五层微境主题：6 套场景一键切换，底纹、动效、流光、小宠与框外装饰逐层实时混搭。'
      },
      en: {
        name: 'Composer Aura Studio',
        description: 'Composer-only 5-layer studio theme: 6 one-tap scenes and live mixing for backdrop, ambient, beam, pixel pet & perimeter.'
      }
    }
  };
  fs.writeFileSync(path.join(listingDir, 'listing.json'), JSON.stringify(listing, null, 2) + '\n', 'utf8');
}

function exportStandaloneStudioTheme() {
  const srcStudioDir = path.join(themesRootDir, 'composer-studio');
  const dstStudioDir = path.join(standaloneThemesDir, 'composer-studio');
  fs.rmSync(dstStudioDir, { recursive: true, force: true });
  fs.cpSync(srcStudioDir, dstStudioDir, { recursive: true });
  finalizeStandaloneStudioTheme(dstStudioDir);
}

function measurePackageFootprint(dir) {
  let files = 0;
  let bytes = 0;
  function walk(d) {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else {
        files++;
        bytes += fs.statSync(full).size;
      }
    }
  }
  walk(dir);
  return { files, bytes };
}

function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const registry = createSlotRegistry(projectRoot);
  const config = loadAuraConfig(projectRoot);

  if (args['theme-only']) {
    const studioProfile = config.profiles.find((p) => p.studio);
    if (!studioProfile) {
      throw new Error('No studio profile found in aura.config.json');
    }
    const dstStudioDir = path.join(standaloneThemesDir, 'composer-studio');
    fs.rmSync(dstStudioDir, { recursive: true, force: true });
    const compiled = compileStudioTheme({
      profile: studioProfile,
      outDir: dstStudioDir,
      pluginVersion: '0.1.2'
    });
    renderPresetPreviewImages(
      {
        slug: studioProfile.slug,
        name: studioProfile.name,
        studio: true,
        defaultShape: studioProfile.options?.shape || 'balanced',
        previewMeta: compiled.previewMeta
      },
      dstStudioDir
    );
    finalizeStandaloneStudioTheme(dstStudioDir);
    const themeFootprint = measurePackageFootprint(dstStudioDir);
    console.log(
      `[build] Primary theme built -> dist/themes/composer-studio (Composer Aura Studio v0.1.2, ${themeFootprint.files} files, ${(themeFootprint.bytes / 1024).toFixed(1)} KB, 0 scripts, 0 permissions).`
    );
    return;
  }

  fs.rmSync(pluginOutDir, { recursive: true, force: true });
  fs.mkdirSync(themesRootDir, { recursive: true });

  fs.writeFileSync(path.join(pluginOutDir, 'plugin.json'), JSON.stringify(buildPluginManifest(), null, 2) + '\n', 'utf8');
  writePluginIcon(pluginOutDir);

  const compiledProfiles = [];
  for (const profile of config.profiles) {
    const outDir = path.join(themesRootDir, profile.slug);
    const compiled = profile.studio
      ? compileStudioTheme({
          profile,
          outDir,
          pluginVersion: '0.1.2'
        })
      : compileModularProfile({
          profile,
          registry,
          outDir,
          pluginVersion: '0.1.2'
        });

    renderPresetPreviewImages(
      {
        slug: profile.slug,
        name: profile.name,
        studio: Boolean(profile.studio),
        defaultShape: profile.options?.shape || 'balanced',
        previewMeta: compiled.previewMeta
      },
      outDir
    );
    compiledProfiles.push(compiled);
  }

  // Optional automatic Creator Studio (`composer-user-studio`) when `packs/user/` contains backdrops or companions
  const userStudioDir = path.join(themesRootDir, 'composer-user-studio');
  const userStudioCompiled = compileUserStudioTheme({
    registry,
    outDir: userStudioDir,
    pluginVersion: '0.1.2'
  });
  if (userStudioCompiled) {
    renderPresetPreviewImages(
      {
        slug: userStudioCompiled.slug,
        name: userStudioCompiled.name,
        studio: true,
        defaultShape: 'balanced',
        previewMeta: userStudioCompiled.previewMeta
      },
      userStudioDir
    );
    compiledProfiles.push(userStudioCompiled);
  }

  exportReadyToPasteOverlays();
  exportStandaloneStudioTheme();

  const summary = registry.summary();
  fs.writeFileSync(path.join(pluginOutDir, 'README.md'), buildDistReadme(compiledProfiles, summary), 'utf8');

  const mainJs = bundleRuntimeToQuickJs({
    summary,
    profiles: compiledProfiles.map((p) => ({
      slug: p.slug,
      name: p.name,
      studio: Boolean(p.studio),
      slots: p.resolvedSlots
    }))
  });
  fs.writeFileSync(path.join(pluginOutDir, 'sh.kettu', 'main.js'), mainJs, 'utf8');

  if (args['dev-commands']) {
    buildLocalDevCommands(path.join(pluginOutDir, 'sh.kettu', 'commands'));
  }

  const themeFootprint = measurePackageFootprint(path.join(standaloneThemesDir, 'composer-studio'));
  const footprint = measurePackageFootprint(pluginOutDir);
  if (footprint.files > 395 || footprint.bytes > 9.8 * 1024 * 1024) {
    console.warn(
      `[build WARN] Companion plugin approaching Kettu caps: ${footprint.files}/400 files, ${(footprint.bytes / 1024 / 1024).toFixed(2)}/10.0 MB`
    );
  }

  console.log(
    `[build] Primary theme: dist/themes/composer-studio (Composer Aura Studio v0.1.2, ${themeFootprint.files} files, ${(themeFootprint.bytes / 1024).toFixed(1)} KB, pure static).`
  );
  console.log(
    `[build] Companion plugin: dist/composer-aura (${compiledProfiles.length} bundled themes: ${compiledProfiles.filter((p) => p.studio).length} Studio + ${compiledProfiles.filter((p) => !p.studio).length} Presets, ${footprint.files}/400 files, ${(footprint.bytes / 1024 / 1024).toFixed(2)} MB, zero-permission offline toolkit).`
  );
}

main();
