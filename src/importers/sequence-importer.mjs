/**
 * PNG Frame Sequence & VPet Convention Importer
 *
 * Inspired by LorisYounger/VPet's resilient path/filename parser:
 *  - Supports folder trees like `idle/0_200.png`, `working/0_120.png`, `happy/loop/1_150.png`
 *  - Supports flat files like `sleep_0_250.png`, `work_1_120.png`
 *  - Parses VPet `index_duration.png` millisecond frame timing automatically!
 */
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, fitRgbaInBox } from '../core/codecs/png-codec.mjs';
import { encodeRgbaFramesToGif } from '../core/codecs/gif-codec.mjs';
import { inferCompanionStateFromName, COMPANION_STATES } from '../core/pack-schema.mjs';

function walkPngFiles(dir, baseDir = dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkPngFiles(full, baseDir, acc);
    } else if (/\.png$/i.test(ent.name)) {
      acc.push({ full, rel: path.relative(baseDir, full).replace(/\\/g, '/') });
    }
  }
  return acc;
}

function parseVPetFilenameTiming(filename, defaultMs = 200) {
  const base = path.basename(filename, '.png');
  // VPet convention: `0_125` or `pet_a_150` -> trailing integer 30..2000 treated as ms
  const m = /(?:^|[_-])(\d+)[_-](\d{2,4})$/.exec(base);
  if (m) {
    const idx = Number(m[1]);
    const ms = Number(m[2]);
    if (ms >= 30 && ms <= 2500) return { order: idx, durationMs: ms };
  }
  const numMatch = /(\d+)/.exec(base);
  return { order: numMatch ? Number(numMatch[1]) : 0, durationMs: defaultMs };
}

export function importPngSequencePack({
  dirPath,
  outDir,
  id,
  name,
  author,
  license,
  slowFactor = 1.2,
  rendering = 'pixelated'
}) {
  const files = walkPngFiles(dirPath);
  if (files.length === 0) {
    throw new Error(`No PNG frames found in directory: ${dirPath}`);
  }

  const buckets = { idle: [], typing: [], ready: [], working: [] };
  const unmatched = [];

  for (const f of files) {
    const state = inferCompanionStateFromName(f.rel);
    const meta = parseVPetFilenameTiming(f.rel);
    const entry = { ...f, ...meta };
    if (state) buckets[state].push(entry);
    else unmatched.push(entry);
  }

  if (buckets.idle.length === 0 && unmatched.length > 0) {
    buckets.idle = unmatched;
  }

  // Decode first available image to determine aspect ratio & rendering mode
  const firstEntry = COMPANION_STATES.map((s) => buckets[s][0]).find(Boolean);
  if (!firstEntry) throw new Error('Could not find valid PNG frames for any companion state');

  const sample = decodePng(fs.readFileSync(firstEntry.full));
  const autoRendering = sample.width <= 64 && sample.height <= 64 ? rendering : 'smooth';
  const maxW = 48;
  const maxH = 36;
  const scale = Math.min(maxW / sample.width, maxH / sample.height, autoRendering === 'pixelated' && sample.width <= 24 ? 2 : 1);
  const outW = Math.max(16, Math.round(sample.width * scale));
  const outH = Math.max(12, Math.round(sample.height * scale));

  const assetsDir = path.join(outDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  const statesManifest = {};
  for (const st of COMPANION_STATES) {
    const list = buckets[st];
    if (list.length === 0) continue;
    list.sort((a, b) => a.order - b.order || a.rel.localeCompare(b.rel));
    // Cap frames per state to keep Kettu package crisp and lightweight
    const trimmed = list.slice(0, 16);
    const rgbaFrames = [];
    const delaysCs = [];
    for (const item of trimmed) {
      const img = decodePng(fs.readFileSync(item.full));
      rgbaFrames.push(fitRgbaInBox(img.rgba, img.width, img.height, outW, outH, autoRendering));
      delaysCs.push(Math.max(5, Math.round((item.durationMs * slowFactor) / 10)));
    }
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
    description: `从 VPet / PNG 序列导入（状态：${Object.keys(statesManifest).join(', ')}）`,
    author: author || 'Imported (PNG Sequence / VPet)',
    license: license || 'User-Imported',
    sourceFormat: 'png-sequence',
    companion: {
      states: statesManifest,
      width: outW,
      height: outH,
      rendering: autoRendering,
      defaultPosition: 'top-right',
      defaultScale: 1
    }
  };
}
