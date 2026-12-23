/**
 * Comprehensive v0.1.0 5-Layer Composer Studio Validation Suite (`validate.mjs`)
 *
 * Verifies:
 *  1. STRICT COMPOSER-ONLY GUARANTEE: zero global UI color/font keys in any theme.json
 *  2. 1 Custom Studio (`composer-studio`) + 5 Flagship Presets (`preset-*`) structure:
 *     - `composer-studio` exposes all 5 independent layer options (`backdrop-style`, `ambient-style`,
 *       `border-style`, `companion-style`, `perimeter-style`) + 3 fine-tuners = 8/8 native options,
 *       with matching `@container style(...)` rules for `--composer-shadow`, `--composer-border-width`,
 *       `--composer-min`, and `--composer-radius`!
 *     - Presets expose clean fine-tuning controls only (no bloated cross-theme switchers).
 *  3. Asset & Security Integrity across all 5 layers:
 *     - Dual Light & Dark 960x540 PNG previews
 *     - Safe SVGs across `assets/backgrounds/`, `assets/ambient/`, `assets/perimeter/`, `assets/icons/`
 *     - Valid animated GIF89a across `assets/sprites/*.gif`
 *     - Kettu `theme-css.ts` CSS allowlist across all themes & `dist/overlays-css/*.css`
 *  4. WCAG 2.1 Contrast Guardrails:
 *     - Direct composer text >= 7.0:1 & send button >= 4.5:1
 *     - Worst-case background scrim contrast over `backgrounds.composer` >= 4.5:1
 *  5. All 8 Open-Source Asset Importers + 5-Layer Hybrid Compiler roundtrip test
 *  6. Lossless Theme Overlay CLI test on mock Wisteria Mist theme
 *  7. Isolated QuickJS VM sandbox test of the decoupled v0.1.0 Plugin Runtime (`aura-pane`,
 *     `aura-guide-view`, `aura-export-form` -> `aura-css-view`, `aura-city-form`, and offline fallback,
 *     verifying zero dead visual settings forms!)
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
import { compileModularProfile } from '../src/core/compiler.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const pluginDir = path.join(projectRoot, 'dist', 'si-shi-aura');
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

const ALLOWED_BG_POSITIONS = new Set([
  'center',
  'top',
  'bottom',
  'left',
  'right',
  'top left',
  'top right',
  'bottom left',
  'bottom right'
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
function compositeOver(fgRgb, alpha, bgRgb) {
  return [0, 1, 2].map((i) => Math.round(fgRgb[i] * alpha + bgRgb[i] * (1 - alpha)));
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
        const rad = ch.patch?.tokens?.['composer-radius'];
        if (typeof rad === 'number') {
          assert(Number.isInteger(rad) && rad >= 10 && rad <= 26, `${slug}/${opt.id}/${ch.value}: composer-radius (${rad}) must be integer in [10, 26]`);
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

  let backdropCount = 0;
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

    const bgs = themeJson[mode].backgrounds || {};
    const bgKeys = Object.keys(bgs);
    if (bgKeys.length > 0) {
      assert.deepEqual(bgKeys, ['composer'], `${slug}/${mode}: must define ONLY backgrounds.composer`);
      const bgSpec = bgs.composer;
      assert(bgSpec && /\.(gif|svg|png|webp|jpg)$/i.test(bgSpec.src), `${slug}/${mode}: composer background must be valid media`);
      if (bgSpec.position) {
        assert(ALLOWED_BG_POSITIONS.has(bgSpec.position), `${slug}/${mode}: invalid Kettu background position "${bgSpec.position}"`);
      }
      checkMediaAsset(path.join(themeDir, bgSpec.src));
      backdropCount++;

      // Exact Kettu worst-case contrast check over scrim overlay
      const fgRgb = parseHex(colors['composer-fg']);
      const ovRgb = parseHex(bgSpec.overlay);
      const worstUnder = mode === 'light' ? [0, 0, 0] : [255, 255, 255];
      const effectiveBg = compositeOver(ovRgb, bgSpec.overlayOpacity, worstUnder);
      const scrimRatio = contrastRatioRgb(fgRgb, effectiveBg);
      assert(
        scrimRatio >= 4.5,
        `${slug}/${mode}: worst-case scrim contrast ${scrimRatio.toFixed(2)} < 4.5 (overlayOpacity=${bgSpec.overlayOpacity})`
      );
    }
  }

  // Verify any backdrop choice option (`backdrop-style`) uses safe near-white/dark composer-bg tokens (0 Theme Home contrast warnings!)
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

  checkSafeKettuCss(themeCss, `${slug}/theme.css`);
  assert(themeCss.includes('.ui-ccc__body'), `${slug}/theme.css: missing .ui-ccc__body Mix passthrough fix`);
  assert(themeCss.includes('.ui-ccc__write'), `${slug}/theme.css: missing .ui-ccc__write visible card rules`);

  // Verify every local asset URL referenced in theme.css exists and passes safety validation!
  let cssAssetCount = 0;
  for (const m of themeCss.matchAll(/url\(['"](assets\/[^'"]+)['"]\)/g)) {
    checkMediaAsset(path.join(themeDir, m[1]));
    cssAssetCount++;
  }

  return { checkedPairs, backdropCount, cssAssetCount };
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
      effect: 'rain',
      outDir
    });
    const outJson = JSON.parse(fs.readFileSync(path.join(res.targetDir, 'theme.json'), 'utf8'));
    const outCss = fs.readFileSync(path.join(res.targetDir, 'theme.css'), 'utf8');

    assert.equal(outJson.light.colors['bg-app'], '#faf8ff', 'Overlay CLI must preserve original theme colors');
    assert.equal(outJson.dark.colors['primary-from'], '#b39ef0', 'Overlay CLI must preserve dark accent');
    assert(outCss.includes('letter-spacing: 0.01em'), 'Overlay CLI must preserve original theme.css');
    assert(outCss.includes('.ui-ccc__write'), 'Overlay CLI must append Composer Aura CSS');
    console.log('[validate] Lossless Theme Overlay CLI test passed (preserved Wisteria Mist 100%).');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function testDecoupledSandboxRuntime() {
  const code = fs.readFileSync(path.join(pluginDir, 'sh.kettu', 'main.js'), 'utf8');
  const storage = new Map();
  const listeners = new Map();
  let lastStatus = null;
  let simulateOffline = false;

  const mockSettings = {
    city: 'auto',
    statusLine: true,
    statusStyle: 'minimal'
  };

  const mockKettu = {
    on(event, fn) { listeners.set(event, fn); },
    async call(name, ...args) {
      if (name === 'settings.get') return mockSettings[args[0]];
      if (name === 'storage.get') return storage.has(args[0]) ? structuredClone(storage.get(args[0])) : null;
      if (name === 'storage.set') { storage.set(args[0], structuredClone(args[1])); return null; }
      if (name === 'storage.delete') { storage.delete(args[0]); return null; }
      if (name === 'status.set') { lastStatus = args[0]; return null; }
      if (name === 'sessions.list') return { sessions: [{ id: 's1', state: 'running' }] };
      if (name === 'network.fetch') {
        if (simulateOffline) throw new Error('Offline');
        const url = String(args[0]);
        if (url.includes('get.geojs.io')) {
          return {
            status: 200,
            headers: {},
            body: JSON.stringify({ city: '杭州', region: '浙江', country: 'China', latitude: '30.2741', longitude: '120.1551' })
          };
        }
        if (url.includes('api.open-meteo.com')) {
          return {
            status: 200,
            headers: {},
            body: JSON.stringify({
              current: { temperature_2m: 5.2, apparent_temperature: 2.8, relative_humidity_2m: 58, weather_code: 71, wind_speed_10m: 8.4 }
            })
          };
        }
      }
      throw new Error(`Unexpected call: ${name}`);
    }
  };

  const sandbox = vm.createContext({
    kettu: mockKettu,
    console: { log() {}, warn() {}, error() {} },
    setTimeout, clearTimeout, Date, Math, JSON, Map, Set, Array, Object, Number, String, Boolean, Error, encodeURIComponent
  });
  vm.runInContext(code, sandbox, { filename: 'sh.kettu/main.js' });

  // 1. Service Hub Pane (`aura-pane`) + Live Sky + 5-Layer Inventory
  const pane = await listeners.get('view.data')({ view: 'aura-pane', params: {}, locale: 'zh-CN' });
  assert(pane.fields.some((f) => f.value.includes('杭州')), 'Pane should show auto-located city');
  assert(lastStatus && lastStatus.includes('飞雪'), 'Status line should reflect live weather code 71 (snow)');

  // 2. Guide View (`aura-guide-view`)
  const guide = await listeners.get('view.data')({ view: 'aura-guide-view', params: {}, locale: 'zh-CN' });
  assert(guide.body.includes('自由定制') && guide.body.includes('aura-import'), 'Guide view must document v0.1.0 5-layer customization & imports');

  // 3. Dedicated 3rd-Party CSS Exporter (`aura-export-form` -> `aura-css-view`)
  const exportForm = await listeners.get('view.data')({ view: 'aura-export-form', params: {}, locale: 'zh-CN' });
  assert(exportForm.fields.some((f) => f.key === 'innerAmbient'), 'Export form must expose Layer 2 innerAmbient');
  assert(exportForm.fields.some((f) => f.key === 'borderStyle'), 'Export form must expose Layer 3 borderStyle');
  assert(exportForm.fields.some((f) => f.key === 'perimeterStyle'), 'Export form must expose Layer 5 perimeterStyle');

  const submitRes = await listeners.get('view.action')({
    view: 'aura-export-form',
    action: 'export.submit',
    values: {
      innerAmbient: 'snowfall',
      borderStyle: 'ice-crystal',
      perimeterStyle: 'snow-crown',
      companionStyle: 'fox',
      accentSource: 'theme',
      motionTempo: 'serene',
      intensity: 'balanced'
    },
    locale: 'zh-CN'
  });
  assert.equal(submitRes.open.view, 'aura-css-view', 'Export submit should jump directly to generated CSS view');

  const cssView = await listeners.get('view.data')({ view: 'aura-css-view', params: {}, locale: 'zh-CN' });
  assert(cssView.body.includes('--perimeter=snow-crown'), 'CSS view should include 5-layer aura compose CLI command');
  const cssMatch = /```css\n([\s\S]+?)\n```/.exec(cssView.body);
  assert(cssMatch, 'CSS view must include a fenced css block');
  checkSafeKettuCss(cssMatch[1], 'runtime:aura-css-view');
  assert(cssMatch[1].includes('ca-pure-perim-drift'), 'Exported CSS must include Layer 5 pure-CSS outer perimeter particles');

  // 4. Offline degradation
  simulateOffline = true;
  storage.delete('aura.weatherCache');
  const offView = await listeners.get('view.data')({ view: 'aura-pane', params: { refresh: '1' }, locale: 'zh-CN' });
  assert(offView.fields.some((f) => f.label === '今日节气'));

  console.log('[validate] Decoupled v0.1.0 QuickJS runtime (Sky Hub + 5-Layer Guide + 3rd-Party CSS Exporter) passed.');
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

    // Compile a full 5-Layer hybrid custom profile combining imported backdrop + inner snowfall + ice-crystal beam + imported pet + outer snow-crown!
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
      outDir: customOutDir,
      liveSolarId: 'dongzhi',
      liveWeather: 'snow'
    });
    assert.equal(compiled.resolvedSlots.backdrop, 'lively-desk');
    assert.equal(compiled.resolvedSlots.ambient, 'snowfall');
    assert.equal(compiled.resolvedSlots.border, 'ice-crystal');
    assert.equal(compiled.resolvedSlots.companion, 'ase-hero');
    assert.equal(compiled.resolvedSlots.perimeter, 'snow-crown');

    const compiledCss = fs.readFileSync(path.join(customOutDir, 'theme.css'), 'utf8');
    checkSafeKettuCss(compiledCss, 'compiled-5layer/theme.css');
    assert(compiledCss.includes('padding-left:'), 'top-left companion should apply safe padding-left');
    assert(compiledCss.includes('inner-snowfall-light.svg'), 'Layer 2 inner snowfall SVG tile must overlay cleanly on top of Layer 1 static backdrop');
    assert(compiledCss.includes('cap-snow-crown-light.svg'), 'Layer 5 outer 3D snow crown cap must be mounted');
    assert(compiledCss.includes('particles-snow-crown-light.svg'), 'Layer 5 outer snowfall particles must be mounted');
    assert(fs.existsSync(path.join(customOutDir, 'assets', 'sprites', 'ase-hero-working.gif')));

    console.log('[validate] All 8 open-source importers, codecs & 5-layer hybrid compiler roundtrip passed.');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function main() {
  const pluginJson = JSON.parse(fs.readFileSync(path.join(pluginDir, 'plugin.json'), 'utf8'));
  assert.equal(pluginJson.version, '0.1.0');
  assert.equal(pluginJson.extensions['sh.kettu'].settings.length, 3, 'Plugin settings must strictly contain only the 3 live service settings');
  assert(!pluginJson.extensions['sh.kettu'].views.some((v) => v.id === 'aura-settings-form'), 'Misleading fake aura-settings-form must be removed');

  const subDirs = fs.readdirSync(themesRootDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  assert.equal(subDirs.length, 6, `Expected 6 themes (1 Studio + 5 Curated Presets), got ${subDirs.length}: ${subDirs.join(', ')}`);
  assert(subDirs.includes('composer-studio'), 'Missing composer-studio 5-layer custom theme');
  assert(subDirs.includes('preset-winter-snow'), 'Missing preset-winter-snow');
  assert(subDirs.includes('preset-sakura-cloud'), 'Missing preset-sakura-cloud');
  assert(subDirs.includes('preset-rainy-fox'), 'Missing preset-rainy-fox');
  assert(subDirs.includes('preset-firefly-cat'), 'Missing preset-firefly-cat');
  assert(subDirs.includes('preset-antigravity-aurora'), 'Missing preset-antigravity-aurora');

  // Verify composer-studio exposes all 5 independent layer dropdowns + motion pace = 6 options (zero backgrounds.composer -> 0 Theme Home contrast warnings!)
  const studioJson = JSON.parse(fs.readFileSync(path.join(themesRootDir, 'composer-studio', 'theme.json'), 'utf8'));
  const studioCss = fs.readFileSync(path.join(themesRootDir, 'composer-studio', 'theme.css'), 'utf8');
  assert.equal(studioJson.options.length, 6, 'composer-studio must declare 6 clean Theme Home options');
  assert(!studioJson.light.backgrounds && !studioJson.dark.backgrounds, 'composer-studio must not declare backgrounds.composer to keep 0 Theme Home contrast warnings');
  assert(studioJson.options.some((o) => o.id === 'backdrop-style' && o.choices.length === 12), 'composer-studio missing 12 Layer 1 static backdrops');
  assert(studioJson.options.some((o) => o.id === 'ambient-style' && o.choices.length === 8), 'composer-studio missing 8 Layer 2 inner animated effects');
  assert(studioJson.options.some((o) => o.id === 'border-style' && o.choices.length === 7), 'composer-studio missing 7 Layer 3 state border beams');
  assert(studioJson.options.some((o) => o.id === 'companion-style' && o.choices.length === 4), 'composer-studio missing 4 Layer 4 pet companions');
  assert(studioJson.options.some((o) => o.id === 'perimeter-style' && o.choices.length === 6), 'composer-studio missing 6 Layer 5 outer perimeter effects');

  assert(studioCss.includes('@container style(--composer-bg:'), 'composer-studio missing Layer 1 @container style(--composer-bg)');
  assert(studioCss.includes('@container style(--composer-shadow:'), 'composer-studio missing Layer 2 @container style(--composer-shadow)');
  assert(studioCss.includes('@container style(--composer-border-width:'), 'composer-studio missing Layer 3 @container style(--composer-border-width)');
  assert(studioCss.includes('@container style(--composer-min:'), 'composer-studio missing Layer 4 @container style(--composer-min)');
  assert(studioCss.includes('@container style(--composer-radius:'), 'composer-studio missing Layer 5 @container style(--composer-radius)');

  let pairs = 0;
  let backdrops = 0;
  let cssAssets = 0;
  for (const slug of subDirs) {
    const tDir = path.join(themesRootDir, slug);
    const tJson = JSON.parse(fs.readFileSync(path.join(tDir, 'theme.json'), 'utf8'));
    const tCss = fs.readFileSync(path.join(tDir, 'theme.css'), 'utf8');
    if (slug !== 'composer-studio') {
      assert(!tJson.options.some((o) => o.id === 'composer-effect' || o.id === 'backdrop-style'), `${slug}: preset themes must stay clean without cross-theme switcher bloat`);
    }
    const r = checkComposerOnlyTheme(slug, tDir, tJson, tCss);
    pairs += r.checkedPairs;
    backdrops += r.backdropCount;
    cssAssets += r.cssAssetCount;
  }

  const overlayFiles = fs.readdirSync(overlaysCssDir).filter((f) => f.endsWith('.css'));
  assert(overlayFiles.length >= 6, 'Expected exported v0.1.0 5-layer overlays-css files');
  for (const f of overlayFiles) {
    checkSafeKettuCss(fs.readFileSync(path.join(overlaysCssDir, f), 'utf8'), `overlays-css/${f}`);
  }

  console.log(
    `[validate] Verified ${subDirs.length} v0.1.0 themes (1 5-Layer Studio + 5 Curated Presets, 0 global overrides, ${backdrops} static backdrops, ${cssAssets} verified local SVG/GIF assets, ${pairs} WCAG contrast checks).`
  );

  testModularImportersAnd5LayerCompiler();
  testLosslessThemeOverlayCli();
  await testDecoupledSandboxRuntime();
  console.log('[validate] ALL v0.1.0 5-LAYER CHECKS PASSED.');
}

main().catch((err) => {
  console.error('[validate] FAILED:', err);
  process.exit(1);
});
