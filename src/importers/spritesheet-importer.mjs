/**
 * Generic PNG Sprite Sheet Importer (Grid or Horizontal Strip)
 *
 * Slices a PNG spritesheet by `--cols` / `--rows` (or `--frame-w` / `--frame-h`).
 * - If rows >= 4: Row 0=idle, Row 1=typing, Row 2=ready, Row 3=working
 * - If rows === 2: Row 0=idle/typing, Row 1=working
 * - If rows === 1: All frames become idle (or evenly split if cols >= 8 and `--split-states`)
 */
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, cropRgba, fitRgbaInBox } from '../core/codecs/png-codec.mjs';
import { encodeRgbaFramesToGif } from '../core/codecs/gif-codec.mjs';
import { COMPANION_STATES } from '../core/pack-schema.mjs';

function isFrameEmpty(rgba) {
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] >= 32) return false;
  }
  return true;
}

export function importSpriteSheetPack({
  pngPath,
  outDir,
  id,
  name,
  author,
  license,
  cols = 0,
  rows = 1,
  frameW = 0,
  frameH = 0,
  frameDelayMs = 220,
  slowFactor = 1.0,
  rendering = 'pixelated'
}) {
  const sheet = decodePng(fs.readFileSync(pngPath));
  const resolvedCols = cols > 0 ? cols : (frameW > 0 ? Math.max(1, Math.floor(sheet.width / frameW)) : 4);
  const resolvedRows = rows > 0 ? rows : (frameH > 0 ? Math.max(1, Math.floor(sheet.height / frameH)) : 1);
  const cellW = frameW > 0 ? frameW : Math.floor(sheet.width / resolvedCols);
  const cellH = frameH > 0 ? frameH : Math.floor(sheet.height / resolvedRows);

  if (cellW < 4 || cellH < 4) {
    throw new Error(`Invalid spritesheet grid ${resolvedCols}x${resolvedRows} for ${sheet.width}x${sheet.height}`);
  }

  let outW = cellW;
  let outH = cellH;
  if (cellW > 48 || cellH > 36) {
    const r = Math.min(48 / cellW, 36 / cellH);
    outW = Math.max(16, Math.round(cellW * r));
    outH = Math.max(12, Math.round(cellH * r));
  } else if (cellW <= 24 && cellH <= 18 && rendering === 'pixelated') {
    outW = cellW * 2;
    outH = cellH * 2;
  }

  const rowFrames = [];
  for (let r = 0; r < resolvedRows; r++) {
    const frames = [];
    for (let c = 0; c < resolvedCols; c++) {
      const crop = cropRgba(sheet.rgba, sheet.width, sheet.height, c * cellW, r * cellH, cellW, cellH);
      if (!isFrameEmpty(crop)) {
        frames.push(fitRgbaInBox(crop, cellW, cellH, outW, outH, rendering));
      }
    }
    if (frames.length > 0) rowFrames.push(frames);
  }
  if (rowFrames.length === 0) {
    throw new Error('Spritesheet contained no non-transparent frames');
  }

  const stateFrames = {};
  if (rowFrames.length >= 4) {
    COMPANION_STATES.forEach((st, idx) => { stateFrames[st] = rowFrames[idx]; });
  } else if (rowFrames.length === 3) {
    stateFrames.idle = rowFrames[0];
    stateFrames.typing = rowFrames[1];
    stateFrames.working = rowFrames[2];
  } else if (rowFrames.length === 2) {
    stateFrames.idle = rowFrames[0];
    stateFrames.working = rowFrames[1];
  } else {
    stateFrames.idle = rowFrames[0];
  }

  const assetsDir = path.join(outDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });
  const delayCs = Math.max(6, Math.round((frameDelayMs * slowFactor) / 10));

  const statesManifest = {};
  for (const [st, frames] of Object.entries(stateFrames)) {
    const gifBuf = encodeRgbaFramesToGif({
      width: outW,
      height: outH,
      rgbaFrames: frames,
      defaultDelayCs: delayCs,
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
    description: `从 PNG 精灵图集切片导入（${resolvedCols}×${resolvedRows} 网格）`,
    author: author || 'Imported (SpriteSheet)',
    license: license || 'User-Imported',
    sourceFormat: 'spritesheet',
    companion: {
      states: statesManifest,
      width: outW,
      height: outH,
      rendering,
      defaultPosition: 'top-right',
      defaultScale: 1
    }
  };
}
