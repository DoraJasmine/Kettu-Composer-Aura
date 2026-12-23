/**
 * Comprehensive v0.1.0 Composer Aura Validation Suite (`validate.mjs`)
 *
 * Verifies:
 *  1. ZERO-PERMISSION OFFLINE PLUGIN GUARANTEE:
 *     - Plugin ID `composer-aura`, 0 permissions, 0 session events, 0 dead settings,
 *       0 pinned sidebar panes (`pane: true`), 0 hardcoded-path slash commands in dist.
 *  2. STRICT COMPOSER-ONLY GUARANTEE:
 *     - Zero global UI color/font keys, zero `backgrounds.composer` (0 Theme Home contrast warnings).
 *  3. 1 Studio (8/8 options) + 5 Flagship Presets (4/4 options):
 *     - Studio uses 1-bit subpixel color channels (`--composer-bg`, `--composer-fg`, `--composer-tray-bg`)
 *       + `--composer-shadow` + `--composer-border-width`, freeing `--composer-min` & `--composer-radius`
 *       with ZERO geometry jitter and evergreen Four-Seasons backdrops (no build-date freeze!).
 *     - Presets expose 4 clean toggles (4-State Companion, Outer Perimeter Toggle, Motion Pace, Radius).
 *  4. Asset, Security & WCAG 2.1 Contrast Integrity across all 5 layers & all 8 Studio accent palettes.
 *  5. All 8 Open-Source Asset Importers + 5-Layer Hybrid Compiler + Automatic User Studio roundtrip.
 *  6. Rewritten 5-Layer Lossless Theme Overlay CLI test on mock Wisteria Mist theme.
 *  7. Strict Zero-Permission Offline QuickJS VM sandbox test of `sh.kettu/main.js`.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { applyComposerOverlayToTheme } from '../src/overlay/apply-overlay.mjs';
import { encodePngRgba, decodePng } from '../src/core/codecs/png-codec.mjs';
import { encodeRgbaFramesToGif, inspectGif, retimeGifLossless } from '../src/core/codecs/gif-codec.mjs';
import { createZipBuffer, extractZipBuffer } from '../src/core/codecs/zip-codec.mjs';
import { importAssetPack } from '../src/importers/index.mjs';
import { createSlotRegistry } from '../src/core/registry.mjs';
import { compileModularProfile, compileUserStudioTheme } from '../src/core/compiler.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const pluginDir = path.join(projectRoot, 'dist', 'composer-aura');
const themesRootDir = path.join(pluginDir, 'sh.kettu', 'themes');
const overlaysCssDir = path.join(projectRoot, 'dist', 'overlays-css');

const FORBIDDEN_GLOBAL_COLOR_KEYS = new Set([
  'bg-app',
  'bg-sidebar',
  'bg-surface',
  'bg-subtle',
  'text-primary',
  'text-secondary',
  'message-user-bg',
  'message-agent-bg',
  'code-block-border',
  'sidebar-item-fg'
]);

function parseHex(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function luminance([r, g, b]) {
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}
function contrastRatioRgb(rgbA, rgbB) {
  const l1 = luminance(rgbA);
  const l2 = luminance(rgbB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}
function contrastRatio(hexA, hexB) {
  return contrastRatioRgb(parseHex(hexA), parseHex(hexB));
}

function checkPngHeader(filePath) {
  assert(fs.existsSync(filePath), `Missing PNG: ${filePath}`);
  const buf = fs.readFileSync(filePath);
  assert(buf.length > 500, `PNG suspiciously small: ${filePath}`);
  assert.equal(buf.subarray(0, 4).toString('hex'), '89504e47', `Invalid PNG header: ${filePath}`);
}

function checkAnimatedGif(filePath, minBytes = 200) {
  assert(fs.existsSync(filePath), `Missing GIF: ${filePath}`);
  const buf = fs.readFileSync(filePath);
  assert(buf.length >= minBytes, `GIF too small (${buf.length}B): ${filePath}`);
  assert.equal(buf.subarray(0, 6).toString('ascii'), 'GIF89a', `Expected GIF89a header: ${filePath}`);
  assert(buf.includes(Buffer.from('NETSCAPE2.0')), `Missing NETSCAPE2.0 loop extension: ${filePath}`);
}

function checkSafeSvg(filePath) {
  assert(fs.existsSync(filePath), `Missing SVG: ${filePath}`);
  const raw = fs.readFileSync(filePath, 'utf8');
  assert(raw.includes('<svg'), `Invalid SVG root: ${filePath}`);
  assert(!/<script\b/i.test(raw), `Unsafe <script> in SVG: ${filePath}`);
  assert(!/\son[a-z]+\s*=/i.test(raw), `Unsafe event handler in SVG: ${filePath}`);
  const withoutXmlns = raw.replace(/xmlns(?::[a-z0-9]+)?\s*=\s*['"]https?:\/\/www\.w3\.org\/[^'"]+['"]/gi, '');
  assert(!/https?:\/\//i.test(withoutXmlns), `External URL in SVG: ${filePath}`);
}

function checkMediaAsset(filePath) {
  if (filePath.endsWith('.gif')) checkAnimatedGif(filePath, 200);
  else if (filePath.endsWith('.svg')) checkSafeSvg(filePath);
  else if (filePath.endsWith('.png')) checkPngHeader(filePath);
  else assert(fs.existsSync(filePath), `Missing asset: ${filePath}`);
}

function checkSafeKettuCss(css, label) {
  assert(Buffer.byteLength(css, 'utf8') <= 512 * 1024, `${label}: CSS exceeds 512 KiB`);
  assert(!/@(import|namespace|charset|counter-style)\b/i.test(css), `${label}: forbidden @-rule`);
  assert(!/url\s*\(\s*['"]?(?:https?:|data:|blob:|file:|\/\/)/i.test(css), `${label}: external url()`);
  assert(!/\battr\s*\(/i.test(css), `${label}: forbidden attr() function`);
  assert(!/<\s*\/?\s*(?:style|script)\b/i.test(css), `${label}: HTML breakout sequence`);
  assert(!/data-kettu-slot=['"](?:message-|code-block|sidebar-|button|tab|link)/i.test(css), `${label}: CSS must stay scoped to composer`);
}

function checkComposerOnlyTheme(slug, themeDir, themeJson, themeCss) {
  assert.equal(themeJson.kettuTheme, 2);
  assert(!themeJson.fonts, `${slug}: must not override global Kettu fonts`);
  assert(Array.isArray(themeJson.options) && themeJson.options.length <= 8, `${slug}: options must be <= 8`);
  assert(!themeJson.light.backgrounds && !themeJson.dark.backgrounds, `${slug}: must omit backgrounds.composer to maintain 0 Theme Home contrast warnings`);

  if (themeJson.tokens && typeof themeJson.tokens['composer-border-width'] === 'number') {
    const bw = themeJson.tokens['composer-border-width'];
    assert(bw >= 0.5 && bw <= 4, `${slug}: tokens.composer-border-width (${bw}) must be in [0.5, 4]`);
  }
  for (const opt of themeJson.options || []) {
    if (opt.type === 'choice' && Array.isArray(opt.choices)) {
      for (const ch of opt.choices) {
        const bw = ch.patch?.tokens?.['composer-border-width'];
        if (typeof bw === 'number') {
          assert(bw >= 0.5 && bw <= 4, `${slug}/${opt.id}/${ch.value}: composer-border-width (${bw}) must be in [0.5, 4]`);
        }
        const easing = ch.patch?.tokens?.['motion-easing'];
        if (easing !== undefined) {
          assert(
            easing === 'cubic-bezier(0.22, 1, 0.36, 1)',
            `${slug}/${opt.id}/${ch.value}: arbitrary motion-easing "${easing}" is rejected by Kettu theme schema`
          );
        }
      }
    }
  }

  checkPngHeader(path.join(themeDir, 'assets', 'preview-light.png'));
  checkPngHeader(path.join(themeDir, 'assets', 'preview-dark.png'));
  checkSafeSvg(path.join(themeDir, 'assets', 'icons', 'ui-send.svg'));

  let checkedPairs = 0;

  for (const mode of ['light', 'dark']) {
    const colors = themeJson[mode].colors || {};
    for (const key of Object.keys(colors)) {
      assert(!FORBIDDEN_GLOBAL_COLOR_KEYS.has(key), `${slug}/${mode}: forbidden global color key "${key}"`);
      assert(key.startsWith('composer-'), `${slug}/${mode}: non-composer color key "${key}"`);
    }

    const textRatio = contrastRatio(colors['composer-fg'], colors['composer-bg']);
    assert(textRatio >= 7.0, `Composer text contrast fail [${slug}/${mode}] = ${textRatio.toFixed(2)}`);
    const sendRatio = contrastRatio(colors['composer-send-fg'], colors['composer-send-bg']);
    assert(sendRatio >= 4.5, `Composer send button contrast fail [${slug}/${mode}] = ${sendRatio.toFixed(2)}`);
    checkedPairs += 2;
  }

  // Verify 1-bit color channel choices maintain ultra-high contrast
  const bgOpt = themeJson.options.find((o) => o.id === 'backdrop-style');
  if (bgOpt) {
    assert(bgOpt.choices.length <= 12, `${slug}: backdrop-style choices must be <= 12`);
    for (const ch of bgOpt.choices) {
      const lBg = ch.patch?.light?.colors?.['composer-bg'];
      const dBg = ch.patch?.dark?.colors?.['composer-bg'];
      if (lBg) assert(contrastRatio('#181c24', lBg) >= 12.0, `${slug}/${ch.value}: light composer-bg contrast too low`);
      if (dBg) assert(contrastRatio('#eef0f4', dBg) >= 10.0, `${slug}/${ch.value}: dark composer-bg contrast too low`);
    }
  }

  const accOpt = themeJson.options.find((o) => o.id === 'accent-style');
  if (accOpt) {
    for (const ch of accOpt.choices) {
      const lSend = ch.patch?.light?.colors?.['composer-send-bg'];
      const lFg = ch.patch?.light?.colors?.['composer-send-fg'] || '#ffffff';
      const dSend = ch.patch?.dark?.colors?.['composer-send-bg'];
      const dFg = ch.patch?.dark?.colors?.['composer-send-fg'] || '#14171c';
      if (lSend) {
        assert(contrastRatio(lFg, lSend) >= 4.5, `${slug}/accent/${ch.value} light send contrast < 4.5`);
        checkedPairs++;
      }
      if (dSend) {
        assert(contrastRatio(dFg, dSend) >= 4.5, `${slug}/accent/${ch.value} dark send contrast < 4.5`);
        checkedPairs++;
      }
    }
  }

  checkSafeKettuCss(themeCss, `${slug}/theme.css`);
  assert(themeCss.includes('.ui-ccc__body'), `${slug}/theme.css: missing .ui-ccc__body Mix passthrough fix`);
  assert(themeCss.includes('.ui-ccc__write'), `${slug}/theme.css: missing .ui-ccc__write visible card rules`);

  let cssAssetCount = 0;
  for (const m of themeCss.matchAll(/url\(['"](assets\/[^'"]+)['"]\)/g)) {
    checkMediaAsset(path.join(themeDir, m[1]));
    cssAssetCount++;
  }

  return { checkedPairs, cssAssetCount };
}

function testLosslessThemeOverlayCli() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kettu-overlay-test-'));
  try {
    const mockDir = path.join(tmpDir, 'wisteria-mist');
    fs.mkdirSync(mockDir, { recursive: true });
    fs.writeFileSync(
      path.join(mockDir, 'theme.json'),
      JSON.stringify(
        {
          kettuTheme: 2,
          name: 'Wisteria Mist',
          author: 'Community',
          version: '1.0.0',
          description: 'Soft lavender workspace',
          light: { colors: { 'bg-app': '#faf8ff', 'text-primary': '#1e1a2b', 'primary-from': '#6d57a8' } },
          dark: { colors: { 'bg-app': '#181522', 'text-primary': '#ece7fa', 'primary-from': '#b39ef0' } }
        },
        null,
        2
      )
    );
    fs.writeFileSync(path.join(mockDir, 'theme.css'), '[data-kettu-region="sidebar"] { letter-spacing: 0.01em; }\n');

    const outDir = path.join(tmpDir, 'out-wisteria');
    const res = applyComposerOverlayToTheme({
      themeSourcePath: mockDir,
      backdrop: 'snowfield-frost',
      ambient: 'snowfall',
      border: 'ice-crystal',
      companion: 'fox',
      perimeter: 'snow-crown',
      outDir
    });
    const outJson = JSON.parse(fs.readFileSync(path.join(res.targetDir, 'theme.json'), 'utf8'));
    const outCss = fs.readFileSync(path.join(res.targetDir, 'theme.css'), 'utf8');

    assert.equal(outJson.light.colors['bg-app'], '#faf8ff', 'Overlay CLI must preserve original theme colors');
    assert.equal(outJson.dark.colors['primary-from'], '#b39ef0', 'Overlay CLI must preserve dark accent');
    assert(!outJson.light.backgrounds && !outJson.dark.backgrounds, 'Overlay CLI must NOT inject backgrounds.composer (0 contrast warnings)');
    assert(outCss.includes('letter-spacing: 0.01em'), 'Overlay CLI must preserve original theme.css');
    assert(outCss.includes('--ca-l1-img'), 'Overlay CLI must mount Layer 1 via --ca-l1-img');
    assert(outCss.includes('inner-snowfall-light.svg'), 'Overlay CLI must mount Layer 2 inner ambient');
    assert(outCss.includes('fox-working.gif'), 'Overlay CLI must mount Layer 4 companion');
    assert(outCss.includes('cap-snow-crown-light.svg'), 'Overlay CLI must mount Layer 5 perimeter cap');
    checkSafeKettuCss(outCss, 'overlay-cli:wisteria');
    console.log('[validate] 5-Layer Lossless Theme Overlay CLI test passed (preserved Wisteria Mist 100%, 0 contrast warnings).');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function testOfflineZeroPermissionToolkitRuntime() {
  const code = fs.readFileSync(path.join(pluginDir, 'sh.kettu', 'main.js'), 'utf8');
  const storage = new Map();
  const listeners = new Map();

  const mockKettu = {
    on(event, fn) { listeners.set(event, fn); },
    async call(name, ...args) {
      if (name === 'storage.get') return storage.has(args[0]) ? structuredClone(storage.get(args[0])) : null;
      if (name === 'storage.set') { storage.set(args[0], structuredClone(args[1])); return null; }
      if (name === 'storage.delete') { storage.delete(args[0]); return null; }
      throw new Error(`Forbidden runtime call in zero-permission offline plugin: ${name}`);
    }
  };

  const sandbox = vm.createContext({
    kettu: mockKettu,
    console: { log() {}, warn() {}, error() {} },
    Date, Math, JSON, Map, Set, Array, Object, Number, String, Boolean, Error
  });
  vm.runInContext(code, sandbox, { filename: 'sh.kettu/main.js' });

  // Verify no session events registered
  assert(!listeners.has('session.toolFinished'), 'Must not listen to session.toolFinished');
  assert(!listeners.has('session.turnEnded'), 'Must not listen to session.turnEnded');
  assert(!listeners.has('session.needsUser'), 'Must not listen to session.needsUser');

  // 1. Toolkit Export Form (`aura-toolkit-export`) — zero misleading companion field
  const exportForm = await listeners.get('view.data')({ view: 'aura-toolkit-export', params: {}, locale: 'zh-CN' });
  assert(exportForm.fields.some((f) => f.key === 'innerAmbient'), 'Toolkit form must expose Layer 2 innerAmbient');
  assert(exportForm.fields.some((f) => f.key === 'borderStyle'), 'Toolkit form must expose Layer 3 borderStyle');
  assert(exportForm.fields.some((f) => f.key === 'perimeterStyle'), 'Toolkit form must expose Layer 5 perimeterStyle');
  assert(!exportForm.fields.some((f) => f.key === 'companionStyle'), 'Pure-CSS export form must NOT include non-exportable companionStyle');

  const submitRes = await listeners.get('view.action')({
    view: 'aura-toolkit-export',
    action: 'export.submit',
    values: {
      innerAmbient: 'sakura-fall',
      borderStyle: 'silk',
      perimeterStyle: 'sakura-eave',
      accentSource: 'sakura-mauve',
      motionTempo: 'serene',
      intensity: 'balanced'
    },
    locale: 'zh-CN'
  });
  assert.equal(submitRes.open.view, 'aura-toolkit-css', 'Submit should jump directly to generated CSS & guide view');

  // 2. Generated CSS & Guide View (`aura-toolkit-css`)
  const cssView = await listeners.get('view.data')({ view: 'aura-toolkit-css', params: {}, locale: 'zh-CN' });
  assert(cssView.fields.some((f) => f.value.includes('apply-overlay.mjs')), 'CSS view must include unified apply-overlay.mjs CLI command');
  const cssMatch = /```css\n([\s\S]+?)\n```/.exec(cssView.body);
  assert(cssMatch, 'CSS view must include a fenced css block');
  checkSafeKettuCss(cssMatch[1], 'runtime:aura-toolkit-css');
  assert(cssMatch[1].includes('ca-pure-perim-drift'), 'Exported CSS must include Layer 5 pure-CSS outer perimeter particles');

  // 3. Command palette actions
  const act1 = await listeners.get('action.run')({ action: 'open-aura-toolkit' });
  assert.equal(act1.open.view, 'aura-toolkit-export');
  const act2 = await listeners.get('action.run')({ action: 'open-aura-css' });
  assert.equal(act2.open.view, 'aura-toolkit-css');

  console.log('[validate] Zero-permission offline QuickJS toolkit runtime passed (0 network/session/status calls).');
}

function makeSolidPng(w, h, rgbaColor) {
  const rgba = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = rgbaColor[0];
    rgba[i * 4 + 1] = rgbaColor[1];
    rgba[i * 4 + 2] = rgbaColor[2];
    rgba[i * 4 + 3] = rgbaColor[3];
  }
  return encodePngRgba(w, h, rgba);
}

function testModularImportersAnd5LayerCompiler() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kettu-aura-v6-test-'));
  try {
    const samplePng = makeSolidPng(16, 12, [220, 120, 70, 255]);
    const dec = decodePng(samplePng);
    assert.equal(dec.width, 16);

    const sampleGif = encodeRgbaFramesToGif({
      width: 16,
      height: 12,
      rgbaFrames: [dec.rgba, dec.rgba],
      delaysCs: [10, 10],
      transparent: true
    });
    const slowGif = retimeGifLossless(sampleGif, { slowFactor: 2.0 });
    assert.equal(inspectGif(slowGif).delaysCs[0], 20);

    const zipBuf = createZipBuffer([{ path: 'hello/test.txt', data: 'ok' }]);
    assert.equal(extractZipBuffer(zipBuf).get('hello/test.txt').toString('utf8'), 'ok');

    // Aseprite + SpriteSheet + VPet + VS Code Pets + Shimeji + Lively + SVG sanitizer
    const aseDir = path.join(tmp, 'src-aseprite');
    fs.mkdirSync(aseDir, { recursive: true });
    fs.writeFileSync(path.join(aseDir, 'hero.png'), makeSolidPng(64, 16, [120, 180, 240, 255]));
    fs.writeFileSync(
      path.join(aseDir, 'hero.json'),
      JSON.stringify({
        frames: [
          { filename: '0', frame: { x: 0, y: 0, w: 16, h: 16 }, duration: 150 },
          { filename: '1', frame: { x: 16, y: 0, w: 16, h: 16 }, duration: 150 },
          { filename: '2', frame: { x: 32, y: 0, w: 16, h: 16 }, duration: 120 },
          { filename: '3', frame: { x: 48, y: 0, w: 16, h: 16 }, duration: 120 }
        ],
        meta: {
          image: 'hero.png',
          frameTags: [
            { name: 'idle', from: 0, to: 1, direction: 'pingpong' },
            { name: 'working', from: 2, to: 3, direction: 'forward' }
          ]
        }
      })
    );
    const aseRes = importAssetPack(path.join(aseDir, 'hero.json'), { projectRoot: tmp, id: 'ase-hero' });
    assert.equal(aseRes.detectedFormat, 'aseprite');

    const sheetPath = path.join(tmp, 'sheet.png');
    fs.writeFileSync(sheetPath, makeSolidPng(32, 64, [240, 160, 180, 255]));
    assert.equal(importAssetPack(sheetPath, { projectRoot: tmp, id: 'grid-pet', cols: 2, rows: 4 }).detectedFormat, 'spritesheet');

    const vpetDir = path.join(tmp, 'src-vpet');
    fs.mkdirSync(path.join(vpetDir, 'sleep'), { recursive: true });
    fs.mkdirSync(path.join(vpetDir, 'work'), { recursive: true });
    fs.writeFileSync(path.join(vpetDir, 'sleep', '0_200.png'), samplePng);
    fs.writeFileSync(path.join(vpetDir, 'work', '0_120.png'), samplePng);
    assert.equal(importAssetPack(vpetDir, { projectRoot: tmp, id: 'vpet-buddy' }).detectedFormat, 'png-sequence');

    const vscDir = path.join(tmp, 'src-vsc-pets');
    fs.mkdirSync(vscDir, { recursive: true });
    fs.writeFileSync(path.join(vscDir, 'black_idle_8fps.gif'), sampleGif);
    fs.writeFileSync(path.join(vscDir, 'black_walk_8fps.gif'), sampleGif);
    fs.writeFileSync(path.join(vscDir, 'black_run_8fps.gif'), sampleGif);
    assert.equal(importAssetPack(vscDir, { projectRoot: tmp, id: 'vsc-cat', slowFactor: 1.5 }).detectedFormat, 'gif-pack');

    const shimeZip = path.join(tmp, 'mochi-shimeji.zip');
    fs.writeFileSync(
      shimeZip,
      createZipBuffer([
        { path: 'Mochi/img/shime1.png', data: samplePng },
        { path: 'Mochi/img/shime2.png', data: samplePng },
        { path: 'Mochi/img/shime12.png', data: samplePng }
      ])
    );
    assert.equal(importAssetPack(shimeZip, { projectRoot: tmp, id: 'shime-mochi' }).detectedFormat, 'shimeji');

    const livelyDir = path.join(tmp, 'src-lively');
    fs.mkdirSync(livelyDir, { recursive: true });
    fs.writeFileSync(path.join(livelyDir, 'LivelyInfo.json'), JSON.stringify({ Title: 'Cozy Desk', Author: 'Demo', FileName: 'desk.png' }));
    fs.writeFileSync(path.join(livelyDir, 'desk.png'), makeSolidPng(64, 32, [90, 120, 150, 255]));
    assert.equal(importAssetPack(livelyDir, { projectRoot: tmp, id: 'lively-desk' }).detectedFormat, 'lively');

    const svgPath = path.join(tmp, 'dirty-send.svg');
    fs.writeFileSync(
      svgPath,
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" onload="alert(1)"><script>evil()</script><path d="M12 4L6 10h12z"/></svg>'
    );
    const svgRes = importAssetPack(svgPath, { projectRoot: tmp, id: 'clean-icon', slot: 'icon' });
    const savedSvg = fs.readFileSync(path.join(svgRes.packDir, 'assets', 'ui-send.svg'), 'utf8');
    assert(!savedSvg.includes('<script') && !savedSvg.includes('onload='));

    // 1. Custom 5-Layer hybrid profile roundtrip
    const reg = createSlotRegistry(tmp);
    const customOutDir = path.join(tmp, 'compiled-5layer');
    const compiled = compileModularProfile({
      profile: {
        slug: 'custom-5layer',
        name: '自定义五层全开混搭',
        slots: {
          backdrop: 'lively-desk',
          ambient: 'snowfall',
          border: 'ice-crystal',
          companion: 'ase-hero',
          perimeter: 'snow-crown',
          accent: 'kettu-native',
          icon: 'clean-icon'
        },
        options: { companionPosition: 'top-left', companionScale: 1.1 }
      },
      registry: reg,
      outDir: customOutDir
    });
    assert.equal(compiled.resolvedSlots.backdrop, 'lively-desk');
    assert.equal(compiled.resolvedSlots.companion, 'ase-hero');

    const compiledCss = fs.readFileSync(path.join(customOutDir, 'theme.css'), 'utf8');
    checkSafeKettuCss(compiledCss, 'compiled-5layer/theme.css');
    assert(compiledCss.includes('padding-left:'), 'top-left companion should apply safe padding-left');
    assert(compiledCss.includes('inner-snowfall-light.svg'), 'Layer 2 inner snowfall SVG tile must overlay cleanly');
    assert(compiledCss.includes('cap-snow-crown-light.svg'), 'Layer 5 outer 3D snow crown cap must be mounted');
    assert(fs.existsSync(path.join(customOutDir, 'assets', 'sprites', 'ase-hero-working.gif')));

    // 2. Automatic Creator Studio (`composer-user-studio`) roundtrip
    const userStudioOutDir = path.join(tmp, 'compiled-user-studio');
    const userStudio = compileUserStudioTheme({ registry: reg, outDir: userStudioOutDir });
    assert(userStudio && userStudio.slug === 'composer-user-studio', 'User Studio must auto-compile when user packs exist');
    const uJson = JSON.parse(fs.readFileSync(path.join(userStudioOutDir, 'theme.json'), 'utf8'));
    assert.equal(uJson.options.length, 8, 'User Studio must expose all 8 orthogonal Theme Home options');
    assert(uJson.options.find((o) => o.id === 'backdrop-style').choices.some((c) => c.value === 'lively-desk'));
    assert(uJson.options.find((o) => o.id === 'companion-style').choices.some((c) => c.value === 'ase-hero'));

    console.log('[validate] All 8 open-source importers, 5-layer hybrid compiler & Creator User Studio roundtrip passed.');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function main() {
  const pluginJson = JSON.parse(fs.readFileSync(path.join(pluginDir, 'plugin.json'), 'utf8'));
  const ext = pluginJson.extensions['sh.kettu'];
  assert.equal(pluginJson.name, 'composer-aura', 'Plugin ID must be unified to composer-aura');
  assert.equal(pluginJson.version, '0.1.0');
  assert.equal(ext.permissions.length, 0, 'Plugin must request ZERO permissions');
  assert.equal(ext.events.length, 0, 'Plugin must subscribe to ZERO session events');
  assert.equal(ext.settings.length, 0, 'Plugin must expose ZERO dead/weather settings');
  assert.equal(ext.views.length, 2, 'Plugin must expose exactly 2 on-demand toolkit views');
  assert(ext.views.every((v) => !v.pane), 'Plugin must NOT claim a pinned sidebar pane');
  assert(!fs.existsSync(path.join(pluginDir, 'sh.kettu', 'commands')), 'Distributable build must NOT ship machine-specific hardcoded slash commands');

  const subDirs = fs.readdirSync(themesRootDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  assert.equal(subDirs.length, 6, `Expected 6 themes (1 Studio + 5 Presets), got ${subDirs.length}: ${subDirs.join(', ')}`);
  assert(subDirs.includes('composer-studio'));
  assert(subDirs.includes('preset-winter-snow'));
  assert(subDirs.includes('preset-sakura-cloud'));
  assert(subDirs.includes('preset-rainy-fox'));
  assert(subDirs.includes('preset-firefly-cat'));
  assert(subDirs.includes('preset-antigravity-aurora'));

  // Verify composer-studio exposes 8/8 orthogonal options (0. Scene Preset + ①~⑥ Layers with Follow-Preset + ⑦ Motion)
  const studioJson = JSON.parse(fs.readFileSync(path.join(themesRootDir, 'composer-studio', 'theme.json'), 'utf8'));
  const studioCss = fs.readFileSync(path.join(themesRootDir, 'composer-studio', 'theme.css'), 'utf8');
  assert.equal(studioJson.options.length, 8, 'composer-studio must declare all 8 orthogonal Theme Home options');
  assert(studioJson.options.some((o) => o.id === 'scene-preset' && o.choices.length === 6), 'composer-studio missing 6 top-level scene presets');
  assert(studioJson.options.some((o) => o.id === 'backdrop-style' && o.choices.length === 12 && o.default === 'follow-preset'));
  assert(studioJson.options.some((o) => o.id === 'ambient-style' && o.choices.length === 9 && o.default === 'follow-preset'));
  assert(studioJson.options.some((o) => o.id === 'border-style' && o.choices.length === 8 && o.default === 'follow-preset'));
  assert(studioJson.options.some((o) => o.id === 'companion-style' && o.choices.length === 5 && o.default === 'follow-preset'));
  assert(studioJson.options.some((o) => o.id === 'perimeter-style' && o.choices.length === 7 && o.default === 'follow-preset'));
  assert(studioJson.options.some((o) => o.id === 'accent-style' && o.choices.length === 9 && o.default === 'follow-preset'));
  assert(studioJson.options.some((o) => o.id === 'motion-feel' && o.choices.length === 4));

  // Verify standalone Theme Marketplace export (`dist/themes/composer-studio`)
  const standaloneDir = path.join(projectRoot, 'dist', 'themes', 'composer-studio');
  assert(fs.existsSync(path.join(standaloneDir, 'theme.json')), 'Missing standalone composer-studio theme.json');
  const listingJson = JSON.parse(fs.readFileSync(path.join(standaloneDir, '.kettu', 'listing.json'), 'utf8'));
  assert(listingJson.locales?.en?.name && listingJson.locales?.en?.description, 'Standalone listing.json must declare en name & description');

  // Verify evergreen 4 seasons (no build-date freeze)
  const bgChoiceIds = studioJson.options.find((o) => o.id === 'backdrop-style').choices.map((c) => c.value);
  for (const sId of ['season-spring', 'season-summer', 'season-autumn', 'season-winter']) {
    assert(bgChoiceIds.includes(sId), `composer-studio missing evergreen season backdrop: ${sId}`);
  }

  // Verify 1-bit signaling channels (zero --composer-min / --composer-radius jitter!)
  assert(studioCss.includes('@container style(--composer-bg:'), 'Missing Layer 1 --composer-bg style query');
  assert(studioCss.includes('@container style(--composer-shadow:'), 'Missing Layer 2 --composer-shadow style query');
  assert(studioCss.includes('@container style(--composer-border-width:'), 'Missing Layer 3 --composer-border-width style query');
  assert(studioCss.includes('@container style(--composer-fg:'), 'Missing Layer 4 --composer-fg style query');
  assert(studioCss.includes('@container style(--composer-tray-bg:'), 'Missing Layer 5 --composer-tray-bg style query');
  assert(!studioCss.includes('@container style(--composer-min:'), 'Layer 4 must not hijack --composer-min');
  assert(!studioCss.includes('@container style(--composer-radius:'), 'Layer 5 must not hijack --composer-radius');

  let pairs = 0;
  let cssAssets = 0;
  for (const slug of subDirs) {
    const tDir = path.join(themesRootDir, slug);
    const tJson = JSON.parse(fs.readFileSync(path.join(tDir, 'theme.json'), 'utf8'));
    const tCss = fs.readFileSync(path.join(tDir, 'theme.css'), 'utf8');
    if (slug !== 'composer-studio') {
      assert.equal(tJson.options.length, 4, `${slug}: curated presets must expose 4 thoughtful Theme Home controls`);
      assert(tJson.options.some((o) => o.id === 'companion-style'), `${slug}: preset missing companion-style toggle`);
      assert(tJson.options.some((o) => o.id === 'perimeter-toggle'), `${slug}: preset missing perimeter-toggle`);
      assert(tCss.includes('@container style(--composer-fg:'), `${slug}: preset missing companion style query`);
      assert(tCss.includes('@container style(--composer-tray-bg:'), `${slug}: preset missing perimeter toggle query`);
    }
    const r = checkComposerOnlyTheme(slug, tDir, tJson, tCss);
    pairs += r.checkedPairs;
    cssAssets += r.cssAssetCount;
  }

  const overlayFiles = fs.readdirSync(overlaysCssDir).filter((f) => f.endsWith('.css'));
  assert(overlayFiles.length >= 6, 'Expected exported 5-layer overlays-css files');
  for (const f of overlayFiles) {
    checkSafeKettuCss(fs.readFileSync(path.join(overlaysCssDir, f), 'utf8'), `overlays-css/${f}`);
  }

  console.log(
    `[validate] Verified ${subDirs.length} composer-aura v0.1.0 themes (1 8-Option Studio + 5 4-Option Presets, 0 permissions, 0 global overrides, 0 contrast warnings, ${cssAssets} verified local SVG/GIF assets, ${pairs} WCAG contrast checks).`
  );

  testModularImportersAnd5LayerCompiler();
  testLosslessThemeOverlayCli();
  await testOfflineZeroPermissionToolkitRuntime();
  console.log('[validate] ALL v0.1.0 COMPOSER AURA CHECKS PASSED.');
}

main().catch((err) => {
  console.error('[validate] FAILED:', err);
  process.exit(1);
});
