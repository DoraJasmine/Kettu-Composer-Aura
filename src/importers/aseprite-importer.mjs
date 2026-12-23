/**
 * Aseprite JSON + PNG Spritesheet Importer
 *
 * Supports:
 *  - Both `frames` Array format and `frames` Hash format
 *  - `meta.frameTags` with `from`, `to`, and `direction` (`forward` | `reverse` | `pingpong`)
 *  - Per-frame `duration` (ms) with optional serene slowFactor scaling
 *  - Importing into `slot: "companion"` (4 states) OR `slot: "ambient"` (animated backdrop)
 */
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, cropRgba, fitRgbaInBox } from '../core/codecs/png-codec.mjs';
import { encodeRgbaFramesToGif } from '../core/codecs/gif-codec.mjs';
import { inferCompanionStateFromName, COMPANION_STATES } from '../core/pack-schema.mjs';

function normalizeAsepriteFrames(rawFrames) {
  if (Array.isArray(rawFrames)) return rawFrames;
  if (rawFrames && typeof rawFrames === 'object') {
    return Object.entries(rawFrames).map(([filename, val]) => ({ filename, ...val }));
  }
  return [];
}

function expandTagIndices(from, to, direction = 'forward') {
  const seq = [];
  const start = Math.max(0, Number(from) || 0);
  const end = Math.max(start, Number(to) || start);
  for (let i = start; i <= end; i++) seq.push(i);
  if (direction === 'reverse') return seq.reverse();
  if (direction === 'pingpong' && seq.length > 2) {
    return [...seq, ...seq.slice(1, -1).reverse()];
  }
  return seq;
}

export function importAsepritePack({ jsonPath, outDir, id, slot, name, author, license, slowFactor = 1.25, maxBoxW = 48, maxBoxH = 36 }) {
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const framesList = normalizeAsepriteFrames(data.frames);
  if (framesList.length === 0) {
    throw new Error(`Aseprite JSON contains no frames: ${jsonPath}`);
  }

  const imageName = data.meta?.image;
  const baseDir = path.dirname(jsonPath);
  const candidates = [
    imageName ? path.join(baseDir, imageName) : null,
    imageName ? path.join(baseDir, path.basename(imageName)) : null,
    jsonPath.replace(/\.json$/i, '.png')
  ].filter(Boolean);
  const pngPath = candidates.find((p) => fs.existsSync(p));
  if (!pngPath) {
    throw new Error(`Paired PNG spritesheet not found for Aseprite JSON (${imageName || 'unknown'})`);
  }

  const sheet = decodePng(fs.readFileSync(pngPath));
  const assetsDir = path.join(outDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  const targetSlot = slot || 'companion';

  // Extract all individual RGBA frame crops
  const decodedFrames = framesList.map((f) => {
    const rect = f.frame || { x: 0, y: 0, w: sheet.width, h: sheet.height };
    const rgba = cropRgba(sheet.rgba, sheet.width, sheet.height, rect.x, rect.y, rect.w, rect.h);
    const delayMs = Math.max(40, Math.round((Number(f.duration) || 140) * slowFactor));
    return { width: rect.w, height: rect.h, rgba, delayCs: Math.max(4, Math.round(delayMs / 10)), name: f.filename || '' };
  });

  if (targetSlot === 'ambient') {
    const w = decodedFrames[0].width;
    const h = decodedFrames[0].height;
    const gifBuf = encodeRgbaFramesToGif({
      width: w,
      height: h,
      rgbaFrames: decodedFrames.map((f) => f.rgba),
      delaysCs: decodedFrames.map((f) => f.delayCs),
      transparent: false
    });
    fs.writeFileSync(path.join(assetsDir, 'ambient.gif'), gifBuf);
    return {
      auraPack: 1,
      id,
      slot: 'ambient',
      name: { 'zh-CN': name || id, en: name || id },
      description: `从 Aseprite 动图导入（${decodedFrames.length} 帧）`,
      author: author || 'Imported (Aseprite)',
      license: license || 'User-Imported',
      sourceFormat: 'aseprite',
      ambient: {
        kind: 'animated-image',
        src: 'assets/ambient.gif',
        scrimLight: 0.64,
        scrimDark: 0.72,
        swatch: { light: '#6888b2', dark: '#8fb2de' }
      }
    };
  }

  // Companion 4-state mapping from meta.frameTags or filename keywords
  const stateBuckets = { idle: null, typing: null, ready: null, working: null };
  const tags = Array.isArray(data.meta?.frameTags) ? data.meta.frameTags : [];

  for (const tag of tags) {
    const mapped = inferCompanionStateFromName(tag.name);
    if (mapped && !stateBuckets[mapped]) {
      stateBuckets[mapped] = expandTagIndices(tag.from, tag.to, tag.direction);
    }
  }

  // If no tags matched, inspect frame filenames or assign all frames to idle
  if (!Object.values(stateBuckets).some(Boolean)) {
    const byName = { idle: [], typing: [], ready: [], working: [] };
    decodedFrames.forEach((fr, idx) => {
      const m = inferCompanionStateFromName(fr.name);
      if (m) byName[m].push(idx);
    });
    for (const st of COMPANION_STATES) {
      if (byName[st].length > 0) stateBuckets[st] = byName[st];
    }
  }
  if (!stateBuckets.idle) {
    // Fallback: first tag or all frames
    stateBuckets.idle = tags.length > 0
      ? expandTagIndices(tags[0].from, tags[0].to, tags[0].direction)
      : decodedFrames.map((_, idx) => idx);
  }

  // Determine uniform target box preserving pixel-art crispness
  const srcW = decodedFrames[0].width;
  const srcH = decodedFrames[0].height;
  let outW = srcW;
  let outH = srcH;
  if (srcW > maxBoxW || srcH > maxBoxH) {
    const ratio = Math.min(maxBoxW / srcW, maxBoxH / srcH);
    outW = Math.max(16, Math.round(srcW * ratio));
    outH = Math.max(12, Math.round(srcH * ratio));
  } else if (srcW <= 24 && srcH <= 18) {
    // Crisp 2x integer upscale for tiny pixel sprites
    outW = srcW * 2;
    outH = srcH * 2;
  }

  const statesManifest = {};
  for (const st of COMPANION_STATES) {
    const indices = stateBuckets[st];
    if (!indices || indices.length === 0) continue;
    const validFrames = indices.map((i) => decodedFrames[Math.min(decodedFrames.length - 1, Math.max(0, i))]);
    const rgbaFrames = validFrames.map((f) => fitRgbaInBox(f.rgba, f.width, f.height, outW, outH, 'pixelated'));
    const delaysCs = validFrames.map((f) => f.delayCs);
    const gifBuf = encodeRgbaFramesToGif({
      width: outW,
      height: outH,
      rgbaFrames,
      delaysCs,
      transparent: true
    });
    const rel = `assets/${st}.gif`;
    fs.writeFileSync(path.join(outDir, rel), gifBuf);
    statesManifest[st] = rel;
  }

  return {
    auraPack: 1,
    id,
    slot: 'companion',
    name: { 'zh-CN': name || id, en: name || id },
    description: `从 Aseprite 精灵表导入（已映射状态：${Object.keys(statesManifest).join(', ')}）`,
    author: author || 'Imported (Aseprite)',
    license: license || 'User-Imported',
    sourceFormat: 'aseprite',
    companion: {
      states: statesManifest,
      width: outW,
      height: outH,
      rendering: 'pixelated',
      defaultPosition: 'top-right',
      defaultScale: 1
    }
  };
}
