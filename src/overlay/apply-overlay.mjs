/**
 * Lossless Theme Overlay Builder CLI (v3.0)
 *
 * Takes ANY existing Kettu Format 1 (.json) or Format 2 (folder) theme
 * (e.g., Wisteria Mist, Nord, Catppuccin, Solarized) and creates a lossless
 * enhanced Format 2 package that preserves 100% of its colors, fonts, code theme,
 * icons, and original theme.css while layering Composer Aura's animated GIF
 * backdrop, Theme Home effect switcher, and 5-state interactive CSS strictly on
 * the bottom composer!
 *
 * Usage:
 *   node src/overlay/apply-overlay.mjs --theme="C:/path/to/wisteria-mist" --effect=rain
 *   node src/overlay/apply-overlay.mjs --theme="C:/path/to/nord.json" --effect=snow --intensity=balanced
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeAnimatedComposerGifs, FEATURED_ANIMATED_SCENES } from '../theme/gif-builder.mjs';
import {
  buildAnimatedGifBackgroundSpec,
  buildComposerEffectOption
} from '../theme/composer-palette.mjs';
import { generateAdditiveComposerCss } from '../theme/overlay/additive-css.mjs';
import { resolveSolarTermInfo } from '../runtime/modules/solar-term.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..');

function parseArgs(argv) {
  const out = {};
  for (const a of argv) {
    const m = /^--([a-z-]+)=(.+)$/.exec(a);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

export function applyComposerOverlayToTheme({
  themeSourcePath,
  effect = 'rain',
  intensity = 'balanced',
  stateEffects = true,
  accentSource = 'theme',
  motionTempo = 'calm',
  outDir
}) {
  if (!themeSourcePath || !fs.existsSync(themeSourcePath)) {
    throw new Error(`找不到源主题路径：${themeSourcePath}`);
  }

  const stat = fs.statSync(themeSourcePath);
  const isDir = stat.isDirectory();
  const manifestPath = isDir ? path.join(themeSourcePath, 'theme.json') : themeSourcePath;
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`源目录缺少 theme.json：${manifestPath}`);
  }

  const baseTheme = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const baseSlug = path
    .basename(isDir ? themeSourcePath : themeSourcePath.replace(/\.json$/i, ''))
    .replace(/[^a-z0-9-_]+/gi, '-')
    .toLowerCase();

  const targetDir = outDir || path.join(projectRoot, 'dist', 'overlays', `${baseSlug}-composer-aura`);
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });

  if (isDir) {
    copyDirRecursive(themeSourcePath, targetDir);
  }

  // Write animated composer GIF backdrops into targetDir/assets/backgrounds/
  const extra = FEATURED_ANIMATED_SCENES.includes(effect) || effect === 'off' ? [] : [effect];
  const availableScenes = writeAnimatedComposerGifs(targetDir, extra);

  // Merge Format 2 manifest losslessly
  const merged = structuredClone(baseTheme);
  merged.kettuTheme = 2;
  merged.name = `${baseTheme.name || baseSlug} · 灵框微境`;
  merged.description = `${(baseTheme.description || '原主题完整保留').slice(0, 26)}（叠加输入框动态与五态）`;

  const applyVariantBg = (variantKey) => {
    if (!merged[variantKey]) return;
    const spec = buildAnimatedGifBackgroundSpec(effect, variantKey);
    if (!spec) return;
    merged[variantKey].backgrounds = {
      ...(merged[variantKey].backgrounds || {}),
      composer: spec
    };
  };
  applyVariantBg('light');
  applyVariantBg('dark');

  // Append declarative `composer-effect` switcher if room (< 8 Kettu option cap)
  const existingOptions = Array.isArray(merged.options) ? merged.options.filter((o) => o && o.id !== 'composer-effect') : [];
  if (existingOptions.length < 8) {
    merged.options = [buildComposerEffectOption(effect, availableScenes), ...existingOptions];
  }

  fs.writeFileSync(path.join(targetDir, 'theme.json'), JSON.stringify(merged, null, 2) + '\n', 'utf8');

  // Append additive Composer Aura CSS AFTER the original theme.css (100% lossless!)
  const existingCssPath = path.join(targetDir, 'theme.css');
  const existingCss = fs.existsSync(existingCssPath) ? fs.readFileSync(existingCssPath, 'utf8') : '';
  const solarTerm = resolveSolarTermInfo(new Date()).term;
  const overlayCss = generateAdditiveComposerCss({
    mode: 'mix-combo',
    effect,
    intensity,
    stateEffects,
    accentSource,
    solarTerm,
    motionTempo
  });

  const combinedCss = existingCss.trim()
    ? `${existingCss.trim()}\n\n${overlayCss}`
    : overlayCss;
  fs.writeFileSync(existingCssPath, combinedCss, 'utf8');

  return { targetDir, name: merged.name, effect };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.theme) {
    console.log(
      '用法: node src/overlay/apply-overlay.mjs --theme="E:/path/to/theme-folder-or-json" [--effect=rain|snow|clear|firefly|cloudy|minimal] [--intensity=subtle|balanced|vivid]'
    );
    process.exit(1);
  }
  const res = applyComposerOverlayToTheme({
    themeSourcePath: args.theme,
    effect: args.effect || 'rain',
    intensity: args.intensity || 'balanced',
    stateEffects: args.states !== 'false',
    accentSource: args.accent || 'theme',
    motionTempo: args.tempo || 'calm',
    outDir: args.out
  });
  console.log(`[overlay] 已无损生成叠加主题包「${res.name}」→ ${res.targetDir}`);
}
