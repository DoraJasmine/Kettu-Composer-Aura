/**
 * Lossless 5-Layer Theme Overlay Builder CLI (v0.1.0)
 *
 * Takes ANY existing Kettu Format 1 (.json) or Format 2 (folder) global theme
 * (e.g., Wisteria Mist, Nord, Catppuccin, Solarized) and derives an enhanced Format 2
 * theme package that preserves 100% of its colors, fonts, code theme, icons, and
 * original `theme.css`, while layering Composer Aura's 5 orthogonal composer layers
 * strictly on the bottom composer with ZERO `backgrounds.composer` contrast warnings!
 *
 * Usage:
 *   node src/overlay/apply-overlay.mjs --theme="C:/path/to/wisteria-mist" \
 *     --backdrop=snowfield-frost --ambient=snowfall --border=ice-crystal \
 *     --companion=fox --perimeter=snow-crown --tempo=serene
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSlotRegistry } from '../core/registry.mjs';
import { writeScenicStaticBackdrops } from '../theme/backdrop-presets.mjs';
import { writeSolarStyleBackdrops } from '../theme/solar-backdrop-builder.mjs';
import {
  writeInnerAmbientAssets,
  buildInnerAmbientKeyframesCss,
  buildInnerAmbientRuleBody
} from '../theme/ambient-overlays.mjs';
import {
  writePerimeterAssets,
  buildPerimeterKeyframesCss,
  buildPerimeterCss
} from '../theme/perimeter-presets.mjs';
import { writePixelCompanionSprites } from '../theme/pixel-sprites.mjs';
import { generateAdditiveComposerCss } from '../theme/overlay/additive-css.mjs';
import { COMPANION_STATES, sanitizeSvgContent } from '../core/pack-schema.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..');

const LEGACY_AMBIENT_ALIAS = {
  off: 'none',
  snow: 'snowfall',
  rain: 'rain-drops',
  'aurora-soft': 'aurora-flow',
  'pixel-sakura': 'sakura-fall',
  firefly: 'firefly-glow',
  'pixel-star': 'starlight'
};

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

function copySafeMedia(srcAbs, outDir, targetRelWithoutExt) {
  const ext = path.extname(srcAbs).toLowerCase() || '.png';
  const destRel = `${targetRelWithoutExt}${ext}`;
  const destAbs = path.join(outDir, destRel);
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  if (ext === '.svg') {
    fs.writeFileSync(destAbs, sanitizeSvgContent(fs.readFileSync(srcAbs, 'utf8')) + '\n', 'utf8');
  } else {
    fs.copyFileSync(srcAbs, destAbs);
  }
  return destRel.replace(/\\/g, '/');
}

export function applyComposerOverlayToTheme({
  themeSourcePath,
  backdrop = 'none',
  ambient,
  effect,
  border = 'ice-crystal',
  companion = 'none',
  perimeter = 'snow-crown',
  intensity = 'balanced',
  stateEffects = true,
  accentSource = 'theme',
  motionTempo = 'serene',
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

  const registry = createSlotRegistry(projectRoot);
  const rawAmbient = ambient || effect || 'snowfall';
  const resolvedAmbientId = LEGACY_AMBIENT_ALIAS[rawAmbient] || rawAmbient;

  const backdropPack = registry.get('backdrop', backdrop) || registry.get('backdrop', 'none');
  const ambientPack = registry.get('ambient', resolvedAmbientId) || registry.get('ambient', 'none');
  const borderPack = registry.get('border', border) || registry.get('border', 'none');
  const companionPack = registry.get('companion', companion) || registry.get('companion', 'none');
  const perimeterPack = registry.get('perimeter', perimeter) || registry.get('perimeter', 'none');

  // Layer 1: Static Backdrop via CSS `--ca-l1-img` (NEVER mutates `backgrounds.composer`, keeping 0 contrast warnings!)
  let backdropCss = '';
  if (backdropPack && backdropPack.id !== 'none' && backdropPack.backdrop?.kind !== 'none') {
    const b = backdropPack.backdrop || {};
    let lSrc = null;
    let dSrc = null;
    let pos = b.position || 'center';
    if (b.kind === 'scenic-svg') {
      writeScenicStaticBackdrops(targetDir, [b.presetId]);
      lSrc = `assets/backgrounds/static-${b.presetId}-light.svg`;
      dSrc = `assets/backgrounds/static-${b.presetId}-dark.svg`;
    } else if (b.kind === 'solar-svg') {
      writeSolarStyleBackdrops(targetDir, b.termId || 'dongzhi', [b.styleKey]);
      lSrc = `assets/backgrounds/solar-${b.styleKey}-light.svg`;
      dSrc = `assets/backgrounds/solar-${b.styleKey}-dark.svg`;
      pos = 'right';
    } else if (backdropPack.resolvedAssets?.light) {
      lSrc = copySafeMedia(backdropPack.resolvedAssets.light, targetDir, `assets/backgrounds/aura-overlay-${backdropPack.id}-light`);
      dSrc = backdropPack.resolvedAssets.dark === backdropPack.resolvedAssets.light
        ? lSrc
        : copySafeMedia(backdropPack.resolvedAssets.dark, targetDir, `assets/backgrounds/aura-overlay-${backdropPack.id}-dark`);
    }
    if (lSrc && dSrc) {
      backdropCss = `[data-kettu-region='composer'] .ui-ccc__write {\n  --ca-l1-img: url('${lSrc}');\n  --ca-l1-pos: ${pos};\n}\nhtml[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write {\n  --ca-l1-img: url('${dSrc}');\n  --ca-l1-pos: ${pos};\n}`;
    }
  }

  // Layer 2: Inner Animated Ambient
  let customAmbientCss = '';
  if (ambientPack && ambientPack.id !== 'none' && ambientPack.ambient?.kind !== 'none') {
    const amb = ambientPack.ambient || {};
    if (amb.kind === 'svg-parallax') {
      const targetPreset = amb.presetId || ambientPack.id;
      writeInnerAmbientAssets(targetDir, [targetPreset]);
      customAmbientCss = `${buildInnerAmbientKeyframesCss()}\n\n${buildInnerAmbientRuleBody(targetPreset)}`;
    } else if (amb.kind === 'css-overlay' && amb.css) {
      customAmbientCss = amb.css;
    } else if (ambientPack.resolvedAssets?.light) {
      const relL = copySafeMedia(ambientPack.resolvedAssets.light, targetDir, `assets/ambient/aura-overlay-${ambientPack.id}-light`);
      const relD = ambientPack.resolvedAssets.dark === ambientPack.resolvedAssets.light
        ? relL
        : copySafeMedia(ambientPack.resolvedAssets.dark, targetDir, `assets/ambient/aura-overlay-${ambientPack.id}-dark`);
      customAmbientCss = `[data-kettu-region='composer'] .ui-ccc__write { --ca-l2-img-a: url('${relL}'); --ca-l2-size-a: cover; }\nhtml[data-theme='dark'] [data-kettu-region='composer'] .ui-ccc__write { --ca-l2-img-a: url('${relD}'); --ca-l2-size-a: cover; }`;
    }
  }

  // Layer 4: 4-State Pixel Companion
  let activeCompanionId = null;
  let companionSpec = null;
  if (companionPack && companionPack.id !== 'none' && companionPack.companion?.kind !== 'none') {
    activeCompanionId = companionPack.id;
    const spritesDir = path.join(targetDir, 'assets', 'sprites');
    fs.mkdirSync(spritesDir, { recursive: true });
    if (companionPack.companion?.kind === 'procedural') {
      writePixelCompanionSprites(targetDir, companionPack.companion.proceduralId);
    } else if (companionPack.resolvedAssets) {
      for (const st of COMPANION_STATES) {
        const srcFile = companionPack.resolvedAssets[st] || companionPack.resolvedAssets.idle;
        if (srcFile && fs.existsSync(srcFile)) {
          fs.copyFileSync(srcFile, path.join(spritesDir, `${activeCompanionId}-${st}.gif`));
        }
      }
    }
    companionSpec = {
      width: companionPack.companion?.width || 40,
      height: companionPack.companion?.height || 30,
      rendering: companionPack.companion?.rendering || 'pixelated',
      position: companionPack.companion?.defaultPosition || 'top-right',
      scale: companionPack.companion?.defaultScale ?? 1,
      opacity: 0.92
    };
  }

  // Layer 5: Outer Cap & Perimeter Particles
  let perimeterCss = '';
  if (perimeterPack && perimeterPack.id !== 'none' && perimeterPack.perimeter?.kind !== 'none') {
    const pm = perimeterPack.perimeter || {};
    if (pm.kind === 'builtin-perimeter') {
      const presetId = pm.presetId || perimeterPack.id;
      writePerimeterAssets(targetDir, [presetId]);
      perimeterCss = `${buildPerimeterKeyframesCss()}\n\n${buildPerimeterCss(presetId, false)}`;
    } else if (pm.css) {
      perimeterCss = pm.css;
    }
  }

  // Merge Format 2 manifest losslessly (100% original colors/fonts/options untouched!)
  const merged = structuredClone(baseTheme);
  merged.kettuTheme = 2;
  merged.name = `${baseTheme.name || baseSlug} · 灵框微境`;
  merged.description = `${(baseTheme.description || '原主题完整保留').slice(0, 26)}（无损叠加灵框五层）`;
  fs.writeFileSync(path.join(targetDir, 'theme.json'), JSON.stringify(merged, null, 2) + '\n', 'utf8');

  // Append additive Composer Aura CSS AFTER the original theme.css (100% lossless!)
  const existingCssPath = path.join(targetDir, 'theme.css');
  const existingCss = fs.existsSync(existingCssPath) ? fs.readFileSync(existingCssPath, 'utf8') : '';
  const overlayCss = generateAdditiveComposerCss({
    mode: 'mix-combo',
    effect: ambientPack.id,
    beamStyle: borderPack.id,
    borderSpec: borderPack?.border || null,
    pixelCompanion: activeCompanionId,
    companionSpec,
    backdropCss,
    customAmbientCss,
    perimeterCss,
    perimeterStyle: perimeterPack.id,
    intensity,
    stateEffects,
    accentSource,
    motionTempo
  });

  const combinedCss = existingCss.trim() ? `${existingCss.trim()}\n\n${overlayCss}` : overlayCss;
  fs.writeFileSync(existingCssPath, combinedCss, 'utf8');

  return {
    targetDir,
    name: merged.name,
    slots: {
      backdrop: backdropPack.id,
      ambient: ambientPack.id,
      border: borderPack.id,
      companion: activeCompanionId || 'none',
      perimeter: perimeterPack.id
    }
  };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.theme) {
    console.log(
      '用法: node src/overlay/apply-overlay.mjs --theme="/path/to/theme-folder-or-json" [--backdrop=snowfield-frost] [--ambient=snowfall] [--border=ice-crystal] [--companion=fox] [--perimeter=snow-crown] [--tempo=serene] [--intensity=balanced]'
    );
    process.exit(1);
  }
  const res = applyComposerOverlayToTheme({
    themeSourcePath: args.theme,
    backdrop: args.backdrop || 'none',
    ambient: args.ambient,
    effect: args.effect,
    border: args.border || 'ice-crystal',
    companion: args.companion || 'none',
    perimeter: args.perimeter || 'snow-crown',
    intensity: args.intensity || 'balanced',
    stateEffects: args.states !== 'false',
    accentSource: args.accent || 'theme',
    motionTempo: args.tempo || 'serene',
    outDir: args.out
  });
  console.log(`[overlay] 已无损生成五层叠加主题包「${res.name}」→ ${res.targetDir}`);
  console.log(`[overlay] 五层配方：${JSON.stringify(res.slots)}`);
}
