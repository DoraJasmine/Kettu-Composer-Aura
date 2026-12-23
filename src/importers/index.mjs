/**
 * Unified Format-Detecting Asset Pack Importer (v5.0)
 *
 * Accepts a local file, directory, or `.zip` archive across 8 common formats:
 *   1. Native Aura Pack (`aura-pack.json`)
 *   2. Aseprite JSON + PNG (`meta.image` + `frames`)
 *   3. Lively Wallpaper (`LivelyInfo.json`)
 *   4. Shimeji-ee Mascot (`shime1.png..shime46.png`)
 *   5. PNG Sprite Sheet (with `--cols` / `--frame-w`)
 *   6. Multi-GIF Pet Pack (VS Code Pets `*_idle*.gif` etc.)
 *   7. VPet / PNG Frame Sequence directory (`idle/0_150.png` etc.)
 *   8. Single media file (`.gif` / `.png` / `.jpg` / `.webp` / `.svg`)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { extractZipBuffer, isZipBuffer } from '../core/codecs/zip-codec.mjs';
import { sanitizePackId, validateAuraPack } from '../core/pack-schema.mjs';
import { importAsepritePack } from './aseprite-importer.mjs';
import { importSpriteSheetPack } from './spritesheet-importer.mjs';
import { importPngSequencePack } from './sequence-importer.mjs';
import { importShimejiPack, findShimejiFramesMap } from './shimeji-importer.mjs';
import { importGifPackDir } from './gif-pack-importer.mjs';
import { importSingleMedia, importLivelyPack, importNativeAuraPack } from './media-importer.mjs';

function unwrapSingleRootDir(dir) {
  let cur = dir;
  for (let depth = 0; depth < 3; depth++) {
    const entries = fs.readdirSync(cur, { withFileTypes: true }).filter((e) => !e.name.startsWith('__MACOSX') && e.name !== '.DS_Store');
    if (entries.length === 1 && entries[0].isDirectory()) {
      cur = path.join(cur, entries[0].name);
    } else {
      break;
    }
  }
  return cur;
}

function isAsepriteJson(filePath) {
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return Boolean(raw && raw.frames && raw.meta && (raw.meta.image || raw.meta.frameTags || raw.meta.app));
  } catch {
    return false;
  }
}

function findFilesByExt(dir, extRegex, maxDepth = 3, depth = 0, acc = []) {
  if (depth > maxDepth) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name.startsWith('.') || ent.name === '__MACOSX') continue;
      findFilesByExt(full, extRegex, maxDepth, depth + 1, acc);
    } else if (extRegex.test(ent.name)) {
      acc.push(full);
    }
  }
  return acc;
}

export function detectSourceFormat(resolvedPath, options = {}) {
  const stat = fs.statSync(resolvedPath);
  if (stat.isFile()) {
    const ext = path.extname(resolvedPath).toLowerCase();
    if (ext === '.json') {
      if (path.basename(resolvedPath) === 'aura-pack.json') {
        return { format: 'aura-pack', entry: path.dirname(resolvedPath) };
      }
      if (path.basename(resolvedPath) === 'LivelyInfo.json') {
        return { format: 'lively', entry: path.dirname(resolvedPath) };
      }
      if (isAsepriteJson(resolvedPath)) {
        return { format: 'aseprite', entry: resolvedPath };
      }
      throw new Error(`Unrecognized JSON file (expected Aseprite JSON, aura-pack.json, or LivelyInfo.json): ${resolvedPath}`);
    }
    if (ext === '.png' && (options.cols || options.frameW)) {
      return { format: 'spritesheet', entry: resolvedPath };
    }
    return { format: 'single-media', entry: resolvedPath };
  }

  // Directory detection priority
  const root = unwrapSingleRootDir(resolvedPath);

  if (fs.existsSync(path.join(root, 'aura-pack.json'))) {
    return { format: 'aura-pack', entry: root };
  }
  if (fs.existsSync(path.join(root, 'LivelyInfo.json'))) {
    return { format: 'lively', entry: root };
  }

  const jsonFiles = findFilesByExt(root, /\.json$/i, 2);
  const asepriteJson = jsonFiles.find(isAsepriteJson);
  if (asepriteJson) {
    return { format: 'aseprite', entry: asepriteJson };
  }

  if (findShimejiFramesMap(root).size > 0) {
    return { format: 'shimeji', entry: root };
  }

  const gifFiles = findFilesByExt(root, /\.gif$/i, 2);
  if (gifFiles.length > 0) {
    return { format: 'gif-pack', entry: root };
  }

  const pngFiles = findFilesByExt(root, /\.png$/i, 3);
  if (pngFiles.length > 0) {
    return { format: 'png-sequence', entry: root };
  }

  const otherMedia = findFilesByExt(root, /\.(jpg|jpeg|webp|svg)$/i, 2);
  if (otherMedia.length > 0) {
    return { format: 'single-media', entry: otherMedia[0] };
  }

  throw new Error(`No supported asset files detected inside: ${resolvedPath}`);
}

/**
 * Import an external asset file, folder, or `.zip` archive into `packs/user/<id>/`.
 */
export function importAssetPack(inputPath, options = {}) {
  const projectRoot = options.projectRoot || process.cwd();
  const absInput = path.resolve(inputPath);
  if (!fs.existsSync(absInput)) {
    throw new Error(`Input path does not exist: ${absInput}`);
  }

  let tempDir = null;
  let workingPath = absInput;
  const baseNameHint = path.basename(absInput, path.extname(absInput));

  try {
    // Transparent ZIP extraction
    if (fs.statSync(absInput).isFile() && (/\.zip$/i.test(absInput) || isZipBuffer(fs.readFileSync(absInput).subarray(0, 32)))) {
      const zipBuf = fs.readFileSync(absInput);
      const entries = extractZipBuffer(zipBuf);
      tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kettu-aura-import-'));
      for (const [relPath, data] of entries.entries()) {
        const dst = path.join(tempDir, relPath);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.writeFileSync(dst, data);
      }
      workingPath = unwrapSingleRootDir(tempDir);
    }

    const detected = detectSourceFormat(workingPath, options);
    const id = sanitizePackId(options.id || baseNameHint);
    const userPacksRoot = path.join(projectRoot, 'packs', 'user');
    const outDir = path.join(userPacksRoot, id);

    // Stage in temp output first so failed imports never corrupt packs/user/
    const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kettu-aura-stage-'));
    try {
      let manifest;
      if (detected.format === 'aura-pack') {
        manifest = importNativeAuraPack({ dirPath: detected.entry, outDir: stageDir, idOverride: options.id ? id : undefined });
      } else if (detected.format === 'aseprite') {
        manifest = importAsepritePack({
          jsonPath: detected.entry,
          outDir: stageDir,
          id,
          slot: options.slot,
          name: options.name,
          author: options.author,
          license: options.license,
          slowFactor: options.slowFactor ?? 1.25
        });
      } else if (detected.format === 'lively') {
        manifest = importLivelyPack({
          dirPath: detected.entry,
          outDir: stageDir,
          id,
          slot: options.slot,
          name: options.name,
          slowFactor: options.slowFactor ?? 1.4
        });
      } else if (detected.format === 'shimeji') {
        manifest = importShimejiPack({
          dirPath: detected.entry,
          outDir: stageDir,
          id,
          name: options.name,
          author: options.author,
          license: options.license,
          slowFactor: options.slowFactor ?? 1.25
        });
      } else if (detected.format === 'spritesheet') {
        manifest = importSpriteSheetPack({
          pngPath: detected.entry,
          outDir: stageDir,
          id,
          name: options.name,
          author: options.author,
          license: options.license,
          cols: Number(options.cols || 0),
          rows: Number(options.rows || 1),
          frameW: Number(options.frameW || 0),
          frameH: Number(options.frameH || 0),
          frameDelayMs: Number(options.frameDelayMs || 220),
          slowFactor: options.slowFactor ?? 1.0,
          rendering: options.rendering || 'pixelated'
        });
      } else if (detected.format === 'gif-pack') {
        manifest = importGifPackDir({
          dirPath: detected.entry,
          outDir: stageDir,
          id,
          name: options.name,
          author: options.author,
          license: options.license,
          variant: options.variant || '',
          slowFactor: options.slowFactor ?? 1.45
        });
      } else if (detected.format === 'png-sequence') {
        manifest = importPngSequencePack({
          dirPath: detected.entry,
          outDir: stageDir,
          id,
          name: options.name,
          author: options.author,
          license: options.license,
          slowFactor: options.slowFactor ?? 1.2,
          rendering: options.rendering || 'pixelated'
        });
      } else {
        manifest = importSingleMedia({
          filePath: detected.entry,
          outDir: stageDir,
          id,
          slot: options.slot,
          name: options.name,
          author: options.author,
          license: options.license,
          slowFactor: options.slowFactor ?? 1.4
        });
      }

      const manifestFile = path.join(stageDir, 'aura-pack.json');
      fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

      const validation = validateAuraPack(manifest, stageDir);
      if (!validation.valid) {
        throw new Error(`Imported pack failed validation: ${validation.errors.join('; ')}`);
      }

      const finalOutDir = path.join(userPacksRoot, manifest.id);
      fs.rmSync(finalOutDir, { recursive: true, force: true });
      fs.mkdirSync(userPacksRoot, { recursive: true });
      fs.cpSync(stageDir, finalOutDir, { recursive: true });

      return {
        detectedFormat: detected.format,
        packDir: finalOutDir,
        manifest
      };
    } finally {
      fs.rmSync(stageDir, { recursive: true, force: true });
    }
  } finally {
    if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
  }
}
