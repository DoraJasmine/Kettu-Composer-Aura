/**
 * Multi-GIF Pet Pack (VS Code Pets convention) & Single GIF Importer
 *
 * Uses lossless GIF89a GCE frame-delay re-timing (`retimeGifLossless`) so fast 8-20fps
 * community GIFs are gently slowed down to serene pacing with ZERO pixel re-encoding!
 */
import fs from 'node:fs';
import path from 'node:path';
import { inspectGif, retimeGifLossless } from '../core/codecs/gif-codec.mjs';
import { inferCompanionStateFromName, COMPANION_STATES } from '../core/pack-schema.mjs';

function walkGifFiles(dir, baseDir = dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkGifFiles(full, baseDir, acc);
    else if (/\.gif$/i.test(ent.name)) {
      acc.push({ full, rel: path.relative(baseDir, full).replace(/\\/g, '/'), name: ent.name });
    }
  }
  return acc;
}

export function importSingleGif({ filePath, outDir, id, slot, name, author, license, slowFactor = 1.4 }) {
  const raw = fs.readFileSync(filePath);
  const info = inspectGif(raw);
  const retimed = retimeGifLossless(raw, {
    slowFactor,
    minDelayCs: slot === 'companion' ? 12 : 10,
    maxDelayCs: 120,
    ensureLoop: true
  });

  const assetsDir = path.join(outDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });
  const targetSlot = slot || (info.width <= 96 && info.height <= 96 ? 'companion' : 'ambient');

  if (targetSlot === 'companion') {
    fs.writeFileSync(path.join(assetsDir, 'idle.gif'), retimed);
    return {
      auraPack: 1,
      id,
      slot: 'companion',
      name: { 'zh-CN': name || id, en: name || id },
      description: `单 GIF 精灵导入（${info.width}×${info.height}，${info.frameCount} 帧，已无损柔化降速 ${slowFactor}×）`,
      author: author || 'Imported (GIF)',
      license: license || 'User-Imported',
      sourceFormat: 'gif',
      companion: {
        states: { idle: 'assets/idle.gif' },
        width: Math.min(48, Math.max(24, info.width)),
        height: Math.min(36, Math.max(20, info.height)),
        rendering: info.width <= 64 ? 'pixelated' : 'smooth',
        defaultPosition: 'top-right',
        defaultScale: 1
      }
    };
  }

  fs.writeFileSync(path.join(assetsDir, 'ambient.gif'), retimed);
  return {
    auraPack: 1,
    id,
    slot: 'ambient',
    name: { 'zh-CN': name || id, en: name || id },
    description: `自定义动态背景 GIF（${info.width}×${info.height}，${info.frameCount} 帧，无损柔化降速 ${slowFactor}×）`,
    author: author || 'Imported (GIF)',
    license: license || 'User-Imported',
    sourceFormat: 'gif',
    ambient: {
      kind: 'animated-image',
      src: 'assets/ambient.gif',
      scrimLight: 0.64,
      scrimDark: 0.72,
      swatch: { light: '#6a8cb2', dark: '#8fb4dc' }
    }
  };
}

export function importGifPackDir({
  dirPath,
  outDir,
  id,
  name,
  author,
  license,
  variant = '',
  slowFactor = 1.45
}) {
  let gifs = walkGifFiles(dirPath);
  if (gifs.length === 0) throw new Error(`No .gif files found in ${dirPath}`);

  // Optional color/variant filter (e.g. VS Code Pets has black_*, brown_*, white_*)
  if (variant) {
    const vLower = variant.toLowerCase();
    const filtered = gifs.filter((g) => g.name.toLowerCase().includes(vLower));
    if (filtered.length > 0) gifs = filtered;
  }

  // Pick one GIF per state (prefer matching same prefix if multiple color variants exist)
  const chosen = { idle: null, typing: null, ready: null, working: null };
  let anchorPrefix = '';

  // First pass: find idle to anchor a consistent color variant when `--variant` wasn't specified
  for (const g of gifs) {
    const st = inferCompanionStateFromName(g.rel);
    if (st === 'idle' && !chosen.idle) {
      chosen.idle = g;
      const m = /^([a-z0-9-]+?)[_-](?:idle|sit|sleep|stand)/i.exec(g.name);
      if (m) anchorPrefix = m[1].toLowerCase();
      break;
    }
  }

  for (const g of gifs) {
    const st = inferCompanionStateFromName(g.rel);
    if (!st) continue;
    if (!chosen[st]) {
      chosen[st] = g;
    } else if (anchorPrefix && g.name.toLowerCase().startsWith(anchorPrefix) && !chosen[st].name.toLowerCase().startsWith(anchorPrefix)) {
      chosen[st] = g;
    }
  }

  if (!chosen.idle) chosen.idle = gifs[0];

  const assetsDir = path.join(outDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  const statesManifest = {};
  let refW = 40;
  let refH = 30;
  let pixelated = true;

  for (const st of COMPANION_STATES) {
    const src = chosen[st];
    if (!src) continue;
    const raw = fs.readFileSync(src.full);
    const info = inspectGif(raw);
    if (st === 'idle') {
      refW = Math.min(48, Math.max(24, info.width));
      refH = Math.min(36, Math.max(20, info.height));
      pixelated = info.width <= 64 && info.height <= 64;
    }
    const retimed = retimeGifLossless(raw, {
      slowFactor,
      minDelayCs: st === 'idle' ? 16 : 12,
      maxDelayCs: 120,
      ensureLoop: true
    });
    const rel = `assets/${st}.gif`;
    fs.writeFileSync(path.join(outDir, rel), retimed);
    statesManifest[st] = rel;
  }

  return {
    auraPack: 1,
    id,
    slot: 'companion',
    name: { 'zh-CN': name || id, en: name || id },
    description: `从多 GIF 宠物包导入（状态：${Object.keys(statesManifest).join(', ')}，已无损降速 ${slowFactor}×）`,
    author: author || 'Imported (GIF Pack / VS Code Pets)',
    license: license || 'User-Imported',
    sourceFormat: 'gif-pack',
    companion: {
      states: statesManifest,
      width: refW,
      height: refH,
      rendering: pixelated ? 'pixelated' : 'smooth',
      defaultPosition: 'top-right',
      defaultScale: 1
    }
  };
}
