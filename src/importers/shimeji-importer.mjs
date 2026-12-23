/**
 * Shimeji-ee Mascot Pack Importer (`shime1.png` .. `shime46.png`)
 *
 * Maps classic Shimeji-ee pose numbers cleanly into Kettu Composer's 4 states:
 *   - idle    : standing / sitting calm poses (shime1, shime11, shime17)
 *   - typing  : alert / walking poses (shime1, shime2, shime3)
 *   - ready   : happy / waving poses (shime15, shime16, shime18, shime19)
 *   - working : active climbing / dashing poses (shime12, shime13, shime14, shime20, shime21, shime22)
 */
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, fitRgbaInBox } from '../core/codecs/png-codec.mjs';
import { encodeRgbaFramesToGif } from '../core/codecs/gif-codec.mjs';

const SHIMEJI_POSE_GROUPS = {
  idle: [1, 11, 17, 1],
  typing: [1, 2, 1, 3],
  ready: [15, 16, 18, 19, 26, 27],
  working: [12, 13, 14, 20, 21, 22, 23]
};

export function findShimejiFramesMap(rootDir) {
  const byNum = new Map();
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name.toLowerCase() === 'unused' || ent.name.toLowerCase() === 'conf') continue;
        walk(full);
      } else {
        const m = /^shime(\d+)\.png$/i.exec(ent.name);
        if (m && !byNum.has(Number(m[1]))) {
          byNum.set(Number(m[1]), full);
        }
      }
    }
  }
  walk(rootDir);
  return byNum;
}

export function importShimejiPack({
  dirPath,
  outDir,
  id,
  name,
  author,
  license,
  slowFactor = 1.25
}) {
  const poseMap = findShimejiFramesMap(dirPath);
  if (poseMap.size === 0) {
    throw new Error(`No shime*.png frames found under ${dirPath}`);
  }

  const firstFile = poseMap.get(1) || Array.from(poseMap.values())[0];
  const sample = decodePng(fs.readFileSync(firstFile));
  const rendering = sample.width <= 48 && sample.height <= 48 ? 'pixelated' : 'smooth';
  const outW = 40;
  const outH = 36;

  const assetsDir = path.join(outDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  const statesManifest = {};
  const delayMap = { idle: 420, typing: 240, ready: 220, working: 180 };

  for (const [state, nums] of Object.entries(SHIMEJI_POSE_GROUPS)) {
    const matchedFiles = nums.map((n) => poseMap.get(n)).filter(Boolean);
    if (matchedFiles.length === 0) {
      if (state === 'idle') matchedFiles.push(firstFile);
      else continue;
    }

    const rgbaFrames = matchedFiles.map((file) => {
      const img = decodePng(fs.readFileSync(file));
      return fitRgbaInBox(img.rgba, img.width, img.height, outW, outH, rendering);
    });
    const delayCs = Math.max(8, Math.round((delayMap[state] * slowFactor) / 10));
    const gifBuf = encodeRgbaFramesToGif({
      width: outW,
      height: outH,
      rgbaFrames,
      defaultDelayCs: delayCs,
      transparent: true
    });
    const rel = `assets/${state}.gif`;
    fs.writeFileSync(path.join(outDir, rel), gifBuf);
    statesManifest[state] = rel;
  }

  return {
    auraPack: 1,
    id,
    slot: 'companion',
    name: { 'zh-CN': name || `${id}（Shimeji）`, en: name || `${id} (Shimeji)` },
    description: `从 Shimeji-ee 桌宠包导入（识别 ${poseMap.size} 帧姿势）`,
    author: author || 'Imported (Shimeji-ee)',
    license: license || 'User-Imported',
    sourceFormat: 'shimeji',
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
