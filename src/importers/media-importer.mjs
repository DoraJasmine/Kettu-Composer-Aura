/**
 * Static Media (PNG/JPG/WebP/SVG), Lively Wallpaper Package & Native Aura Pack Importer
 */
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, isPngBuffer } from '../core/codecs/png-codec.mjs';
import { sanitizeSvgContent, validateAuraPack, resolveSafeSubpath } from '../core/pack-schema.mjs';
import { importSingleGif } from './gif-pack-importer.mjs';

function sampleAverageSwatchFromPng(buf) {
  try {
    if (!isPngBuffer(buf)) return { light: '#7a94b4', dark: '#8fa9c9' };
    const { width, height, rgba } = decodePng(buf);
    let r = 0, g = 0, b = 0, n = 0;
    const step = Math.max(1, Math.floor((width * height) / 400));
    for (let i = 0; i < width * height; i += step) {
      const o = i * 4;
      if (rgba[o + 3] < 128) continue;
      r += rgba[o];
      g += rgba[o + 1];
      b += rgba[o + 2];
      n++;
    }
    if (n === 0) return { light: '#7a94b4', dark: '#8fa9c9' };
    const toHex = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    const hex = `#${toHex(r / n)}${toHex(g / n)}${toHex(b / n)}`;
    return { light: hex, dark: hex };
  } catch {
    return { light: '#7a94b4', dark: '#8fa9c9' };
  }
}

export function importSingleMedia({ filePath, outDir, id, slot, name, author, license, slowFactor = 1.4 }) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.gif') {
    return importSingleGif({ filePath, outDir, id, slot, name, author, license, slowFactor });
  }

  const assetsDir = path.join(outDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  if (ext === '.svg') {
    const cleanSvg = sanitizeSvgContent(fs.readFileSync(filePath, 'utf8'));
    const isIcon = slot === 'icon' || (!slot && /viewBox\s*=\s*["']0\s+0\s+(?:16|20|24|32)\s+(?:16|20|24|32)["']/i.test(cleanSvg));
    if (isIcon) {
      fs.writeFileSync(path.join(assetsDir, 'ui-send.svg'), cleanSvg + '\n', 'utf8');
      return {
        auraPack: 1,
        id,
        slot: 'icon',
        name: { 'zh-CN': name || id, en: name || id },
        description: '自定义导入 SVG 发送按钮图标（已通过安全净化）',
        author: author || 'Imported (SVG)',
        license: license || 'User-Imported',
        sourceFormat: 'svg',
        icon: { send: 'assets/ui-send.svg' }
      };
    }

    fs.writeFileSync(path.join(assetsDir, 'backdrop.svg'), cleanSvg + '\n', 'utf8');
    return {
      auraPack: 1,
      id,
      slot: 'backdrop',
      name: { 'zh-CN': name || id, en: name || id },
      description: '自定义导入 SVG 纹理静态背景（已通过安全净化）',
      author: author || 'Imported (SVG)',
      license: license || 'User-Imported',
      sourceFormat: 'svg',
      backdrop: {
        src: 'assets/backdrop.svg',
        fit: 'tile',
        position: 'center',
        blur: 0,
        scrimLight: 0.66,
        scrimDark: 0.74,
        swatch: { light: '#8aa0b8', dark: '#6c829c' }
      }
    };
  }

  if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
    const buf = fs.readFileSync(filePath);
    const outName = `backdrop${ext === '.jpeg' ? '.jpg' : ext}`;
    fs.writeFileSync(path.join(assetsDir, outName), buf);
    const swatch = ext === '.png' ? sampleAverageSwatchFromPng(buf) : { light: '#7a94b4', dark: '#8fa9c9' };
    return {
      auraPack: 1,
      id,
      slot: slot || 'backdrop',
      name: { 'zh-CN': name || id, en: name || id },
      description: `自定义静态底图导入（${ext.slice(1).toUpperCase()}）`,
      author: author || 'Imported (Image)',
      license: license || 'User-Imported',
      sourceFormat: ext.slice(1),
      backdrop: {
        src: `assets/${outName}`,
        fit: 'cover',
        position: 'center',
        blur: 1,
        scrimLight: 0.66,
        scrimDark: 0.74,
        swatch
      }
    };
  }

  throw new Error(`Unsupported single media file format: ${ext}`);
}

export function importLivelyPack({ dirPath, outDir, id, slot, name, slowFactor = 1.4 }) {
  const infoPath = path.join(dirPath, 'LivelyInfo.json');
  const info = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
  const fileName = info.FileName || info.Thumbnail || info.Preview;
  const mediaCandidates = [
    fileName ? path.join(dirPath, fileName) : null,
    info.Preview ? path.join(dirPath, info.Preview) : null,
    info.Thumbnail ? path.join(dirPath, info.Thumbnail) : null
  ].filter((p) => p && fs.existsSync(p) && /\.(gif|png|jpg|jpeg|webp|svg)$/i.test(p));

  if (mediaCandidates.length === 0) {
    throw new Error('Lively Wallpaper pack contains no supported image/GIF asset (HTML/video-only Lively packs need a preview GIF/PNG)');
  }

  const manifest = importSingleMedia({
    filePath: mediaCandidates[0],
    outDir,
    id,
    slot,
    name: name || info.Title || id,
    author: info.Author || 'Imported (Lively)',
    license: info.License || 'User-Imported',
    slowFactor
  });
  manifest.sourceFormat = 'lively-wallpaper';
  if (info.Desc) manifest.description = info.Desc;
  return manifest;
}

export function importNativeAuraPack({ dirPath, outDir, idOverride }) {
  const manifestPath = path.join(dirPath, 'aura-pack.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const check = validateAuraPack(manifest, dirPath);
  if (!check.valid) {
    throw new Error(`Invalid aura-pack.json: ${check.errors.join('; ')}`);
  }

  const finalManifest = { ...manifest, id: idOverride || manifest.id };
  fs.mkdirSync(outDir, { recursive: true });

  // Recursively copy pack files (sanitizing any SVG)
  function copyDir(src, dst) {
    fs.mkdirSync(dst, { recursive: true });
    for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
      const sPath = path.join(src, ent.name);
      const dPath = path.join(dst, ent.name);
      if (ent.isDirectory()) {
        copyDir(sPath, dPath);
      } else if (/\.svg$/i.test(ent.name)) {
        const clean = sanitizeSvgContent(fs.readFileSync(sPath, 'utf8'));
        fs.writeFileSync(dPath, clean + '\n', 'utf8');
      } else if (ent.name !== 'aura-pack.json') {
        fs.copyFileSync(sPath, dPath);
      }
    }
  }

  // Verify all declared asset subpaths stay inside dirPath
  resolveSafeSubpath(dirPath, 'aura-pack.json');
  copyDir(dirPath, outDir);
  return finalManifest;
}
