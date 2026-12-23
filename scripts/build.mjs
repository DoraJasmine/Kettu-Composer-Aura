/**
 * Zero-Dependency 5-Layer Composer Studio Build Pipeline (v0.1.0)
 *
 * Compiles:
 *  - 1 All-in-One 5-Layer Live Custom Studio Theme (`composer-studio`)
 *  - 5 Curated Out-of-the-Box Flagship Preset Themes (+ any user `aura compose` profiles)
 *  - Decoupled QuickJS Runtime (`sh.kettu/main.js`) & Slash Commands
 *  - Ready-to-paste 5-Layer Pure-CSS Overlays (`dist/overlays-css/*.css`)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPluginManifest } from '../src/manifest.mjs';
import { SOLAR_TERM_CATALOG } from '../src/theme/palette/solar-terms.mjs';
import { writePluginIcon } from '../src/theme/assets-builder.mjs';
import { generateAdditiveComposerCss } from '../src/theme/overlay/additive-css.mjs';
import { createSlotRegistry, loadAuraConfig } from '../src/core/registry.mjs';
import { compileModularProfile, compileStudioTheme } from '../src/core/compiler.mjs';
import { renderPresetPreviewImages } from './render-previews.mjs';
import { resolveSolarTermInfo } from '../src/runtime/modules/solar-term.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const pluginOutDir = path.join(projectRoot, 'dist', 'si-shi-aura');
const themesRootDir = path.join(pluginOutDir, 'sh.kettu', 'themes');
const commandsOutDir = path.join(pluginOutDir, 'sh.kettu', 'commands');
const overlaysCssDir = path.join(projectRoot, 'dist', 'overlays-css');

function parseCliArgs(argv) {
  const out = {};
  for (const arg of argv) {
    const m = /^--([a-z-]+)=(.+)$/.exec(arg);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

function bundleRuntimeToQuickJs(inventorySnapshot) {
  const orderedFiles = [
    'src/theme/overlay/additive-css.mjs',
    'src/runtime/registry.mjs',
    'src/runtime/modules/solar-term.mjs',
    'src/runtime/modules/weather.mjs',
    'src/runtime/modules/session-state.mjs',
    'src/runtime/modules/interaction.mjs',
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
    '/* Compiled single-file QuickJS runtime for Kettu plugin si-shi-aura v0.1.0 */',
    '(function () {',
    snapshotBanner,
    chunks.join('\n\n'),
    '})();',
    ''
  ].join('\n');
}

function buildCommands(commandsDir) {
  const auraCli = path.join(projectRoot, 'src', 'cli', 'aura.mjs').replace(/\\/g, '/');
  const syncScript = path.join(projectRoot, 'src', 'sync', 'sync-theme.mjs').replace(/\\/g, '/');
  const overlayScript = path.join(projectRoot, 'src', 'overlay', 'apply-overlay.mjs').replace(/\\/g, '/');

  fs.writeFileSync(
    path.join(commandsDir, 'aura-import.md'),
    [
      '---',
      'description: 导入外部素材包（Aseprite/SpriteSheet/VPet/VS Code Pets/Shimeji/Lively/GIF/PNG/SVG/ZIP）到灵框五层资产库',
      '---',
      '',
      '请把用户提供的素材文件、目录或 ZIP 包导入「灵框 · 输入框动态微境」五层资产库：',
      '',
      `1. 运行：\`node "${auraCli}" import $ARGUMENTS\``,
      '2. 汇报识别到的素材格式、目标图层（backdrop/ambient/border/companion/perimeter/icon）与注册 ID。',
      '3. 如用户希望直接应用，继续调用 `compose` 并重构建插件。',
      ''
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    path.join(commandsDir, 'aura-compose.md'),
    [
      '---',
      'description: 自由混搭五大核心视觉图层（静态底纹/框内动态/边框状态流光/四态精灵/外围覆盖与粒子）并生成主题预设',
      '---',
      '',
      '请按用户要求组合「灵框」五大独立图层并自动重构建插件：',
      '',
      `1. 运行：\`node "${auraCli}" compose $ARGUMENTS\``,
      '2. 汇报生成的主题名称、五层配置明细（backdrop/ambient/border/companion/perimeter），并提醒用户在 Kettu 中重新加载插件生效。',
      ''
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    path.join(commandsDir, 'aura-packs.md'),
    [
      '---',
      'description: 查看当前已注册的五大核心视觉图层素材清单，以及内置自由定制与预制主题',
      '---',
      '',
      `1. 运行：\`node "${auraCli}" list\` 与 \`node "${auraCli}" profiles\``,
      '2. 以清晰表格向用户展示各图层（静态底纹/框内动态/边框流光/四态精灵/外围粒子）可用 ID 与当前主题矩阵。',
      ''
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    path.join(commandsDir, 'aura-sync.md'),
    [
      '---',
      'description: 按电脑当前位置同步今日二十四节气与实时天象并重构建灵框主题包',
      '---',
      '',
      `1. 运行：\`node "${syncScript}" $ARGUMENTS\`（不传参数即按本机位置自动定位）。`,
      '2. 汇报识别到的本机位置、实时天气温度、今日节气与物候。',
      ''
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    path.join(commandsDir, 'aura-overlay.md'),
    [
      '---',
      'description: 将灵框输入框五层美化效果无损叠加到任意已安装的第三方全局主题',
      '---',
      '',
      `1. 运行：\`node "${overlayScript}" $ARGUMENTS\`。`,
      '2. 汇报生成的增强主题包路径。',
      ''
    ].join('\n'),
    'utf8'
  );
}

function buildDistReadme(profiles, summary) {
  const lines = [
    '# 灵框 · 输入框动态微境 (`si-shi-aura` v0.1.0 5-Layer Modular Studio)',
    '',
    '**100% 保持 Kettu 其余界面原貌，将输入框美化正交解耦为五大独立图层：静态底纹 · 框内动态 · 边框状态流光 · 四态精灵 · 外围积雪与粒子！**',
    '',
    `- 已注册素材统计：backdrop=${summary.backdrop.total} / ambient=${summary.ambient.total} / border=${summary.border.total} / companion=${summary.companion.total} / perimeter=${summary.perimeter.total} / icon=${summary.icon.total}`,
    '- 产品解耦设计：内置主题视觉配置 100% 收口至 Kettu「主题定制页」所见即所得实时切换；插件本体提供实时节气天象状态栏、素材导入管理与第三方主题 CSS 导出服务。',
    '',
    '## 内置主题矩阵（1 个自由定制 + 5 个精品预制）',
    ''
  ];
  for (const p of profiles) {
    const s = p.resolvedSlots;
    const tag = p.studio ? '【自由定制主主题】' : '【精品预制】';
    lines.push(
      `- ${tag} **${p.name}** (\`${p.slug}\`): ①底纹=\`${s.backdrop}\` · ②动态=\`${s.ambient}\` · ③流光=\`${s.border}\` · ④精灵=\`${s.companion}\` · ⑤外围=\`${s.perimeter}\``
    );
  }
  lines.push('');
  return lines.join('\n');
}

function exportReadyToPasteOverlays(liveTerm, liveWeather) {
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
        solarTerm: liveTerm,
        motionTempo: 'serene',
        liveWeather
      }),
      'utf8'
    );
  }

  fs.copyFileSync(
    path.join(overlaysCssDir, '01-winter-snow-crown-5layer.css'),
    path.join(overlaysCssDir, 'pure-live.css')
  );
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
  const autoSolar = resolveSolarTermInfo(new Date()).term.id;
  const targetSolar = args.solar || autoSolar;
  const targetWeather = args.weather || 'cloudy';
  const liveTerm = SOLAR_TERM_CATALOG.find((t) => t.id === targetSolar) || SOLAR_TERM_CATALOG[23];

  const registry = createSlotRegistry(projectRoot);
  const config = loadAuraConfig(projectRoot);

  fs.rmSync(pluginOutDir, { recursive: true, force: true });
  fs.mkdirSync(themesRootDir, { recursive: true });
  fs.mkdirSync(commandsOutDir, { recursive: true });

  fs.writeFileSync(path.join(pluginOutDir, 'plugin.json'), JSON.stringify(buildPluginManifest(), null, 2) + '\n', 'utf8');
  writePluginIcon(pluginOutDir);

  const compiledProfiles = [];
  for (const profile of config.profiles) {
    const outDir = path.join(themesRootDir, profile.slug);
    const compiled = profile.studio
      ? compileStudioTheme({
          profile,
          outDir,
          liveSolarId: targetSolar,
          pluginVersion: '0.1.0'
        })
      : compileModularProfile({
          profile,
          registry,
          outDir,
          liveSolarId: targetSolar,
          liveWeather: targetWeather,
          pluginVersion: '0.1.0'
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

  exportReadyToPasteOverlays(liveTerm, targetWeather);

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

  buildCommands(commandsOutDir);

  const footprint = measurePackageFootprint(pluginOutDir);
  if (footprint.files > 395 || footprint.bytes > 9.8 * 1024 * 1024) {
    console.warn(
      `[build WARN] Package approaching Kettu caps: ${footprint.files}/400 files, ${(footprint.bytes / 1024 / 1024).toFixed(2)}/10.0 MB`
    );
  }

  console.log(
    `[build] Built v0.1.0 5-Layer Composer Studio (${compiledProfiles.length} themes: 1 Studio + ${compiledProfiles.filter((p) => !p.studio).length} Presets, ${footprint.files}/400 files, ${(footprint.bytes / 1024 / 1024).toFixed(2)} MB, solar="${targetSolar}", weather="${targetWeather}").`
  );
}

main();
