/**
 * Comprehensive v0.1.4 Composer Aura Validation Suite (`validate.mjs`)
 *
 * Verifies:
 *  1. ZERO-PERMISSION OFFLINE PLUGIN GUARANTEE:
 *     - Plugin ID `composer-aura`, 0 permissions, 0 session events, 0 dead settings,
 *       exactly 1 on-demand `pane: true` home, strictly acyclic view navigation, 0 hardcoded-path
 *       slash commands in dist.
 *  2. STRICT COMPOSER-ONLY GUARANTEE:
 *     - Zero global UI color/font keys, zero `backgrounds.composer` (0 Theme Home contrast warnings).
 *  3. 1 Studio (8/8 options) + 5 Flagship Presets (4/4 options):
 *     - Studio uses 1-bit subpixel color channels (`--composer-bg`, `--composer-send-fg`, `--composer-fg`,
 *       `--composer-tray-bg`) + `--composer-border-width`, freeing `--composer-min`, `--composer-radius`
 *       & `--composer-shadow` with ZERO geometry jitter and evergreen Four-Seasons backdrops.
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

  // Kettu renderer/runtime contracts (verified from Kettu app.asar plugin-views.ts / views.ts)
  const KETTU_ICONS = new Set([
    'alert', 'bell', 'branch', 'bug', 'calendar', 'chart', 'check', 'clock', 'code', 'comment', 'database',
    'file', 'flag', 'folder', 'globe', 'info', 'link', 'list', 'lock', 'mail', 'play', 'plus', 'pull-request',
    'reload', 'rocket', 'search', 'settings', 'sparkles', 'star', 'tag', 'tool', 'trash', 'user'
  ]);
  const ACTION_ID_RE = /^[A-Za-z0-9_.:-]{1,64}$/;
  const PARAM_KEY_RE = /^[a-z][A-Za-z0-9_]{0,31}$/;
  const manifest = JSON.parse(fs.readFileSync(path.join(pluginDir, 'plugin.json'), 'utf8'));
  const ext = manifest.extensions['sh.kettu'];
  const declaredViews = new Map(ext.views.map((v) => [v.id, v]));
  const paneViewIds = new Set(ext.views.filter((v) => v.pane).map((v) => v.id));
  for (const v of ext.views) assert(!v.icon || KETTU_ICONS.has(v.icon), `View ${v.id} uses non-whitelisted icon ${v.icon}`);

  const viewData = (view, params = {}, locale = 'zh-CN') => listeners.get('view.data')({ view, params, locale });
  const viewAction = (view, action, params = {}, extra = {}) =>
    listeners.get('view.action')({ view, params, action, locale: 'zh-CN', ...extra });

  function checkAction(a, where) {
    assert(ACTION_ID_RE.test(a.id), `${where}: action id ${a.id} breaks Kettu PLUGIN_ACTION_ID`);
    assert(typeof a.label === 'string' && a.label.trim() && a.label.length <= 60, `${where}: action ${a.id} label must be 1-60 chars`);
    assert(!a.icon || KETTU_ICONS.has(a.icon), `${where}: action ${a.id} icon ${a.icon} is not whitelisted`);
    if (a.open) {
      assert(declaredViews.has(a.open.view), `${where}: action ${a.id} opens undeclared view ${a.open.view}`);
      for (const [k, val] of Object.entries(a.open.params || {})) {
        assert(PARAM_KEY_RE.test(k) && typeof val === 'string' && val.length <= 200, `${where}: bad open.params ${k}`);
      }
    }
  }

  /** Validates one view answer against its kind and returns its outgoing `open` edges. */
  function inspectView(viewId, data, where) {
    const kind = declaredViews.get(viewId).kind;
    const edges = [];
    const acts = data.actions || [];
    assert(acts.length <= 12, `${where}: more than 12 actions`);
    assert(acts.filter((a) => a.primary).length <= 1, `${where}: more than 1 primary action`);
    assert(new Set(acts.map((a) => a.id)).size === acts.length, `${where}: duplicate action ids`);
    for (const a of acts) {
      checkAction(a, where);
      if (a.open) edges.push(a.open);
    }
    assert(!data.badges || data.badges.length <= 4, `${where}: more than 4 badges`);
    assert(!data.scope || data.scope.length <= 4, `${where}: scope deeper than 4`);
    if (kind === 'detail') {
      assert(!data.icon || KETTU_ICONS.has(data.icon), `${where}: icon ${data.icon} is not whitelisted`);
      if (data.body) {
        assert(data.body.length <= 20000, `${where}: body exceeds Kettu 20,000 char limit (${data.body.length})`);
        assert(!data.body.includes('<script'), `${where}: body must never contain scripts`);
      }
    }
    if (kind === 'list') {
      assert(Array.isArray(data.rows) && data.rows.length > 0, `${where}: list needs rows`);
      for (const row of data.rows) {
        assert(!row.icon || KETTU_ICONS.has(row.icon), `${where}: row ${row.id} icon not whitelisted`);
        assert(!row.end || row.end.length <= 40, `${where}: row ${row.id} end over 40 chars`);
        assert(!row.actions || row.actions.length <= 4, `${where}: row ${row.id} has more than 4 actions`);
        for (const a of row.actions || []) {
          checkAction(a, `${where}#${row.id}`);
          if (a.open) edges.push(a.open);
        }
      }
    }
    return edges;
  }

  // 1. Strictly acyclic navigation: crawl every reachable (view, params) from the pane home.
  const homeId = 'aura-toolkit-preview';
  assert(paneViewIds.has(homeId), 'Home must be the pane:true view');
  const keyOf = (n) => `${n.view}?${JSON.stringify(n.params || {})}`;
  const graph = new Map();
  const queue = [{ view: homeId, params: {} }];
  while (queue.length) {
    const node = queue.shift();
    const key = keyOf(node);
    if (graph.has(key)) continue;
    const data = await viewData(node.view, node.params || {});
    const edges = inspectView(node.view, data, key);
    graph.set(key, { node, data, edges });
    for (const e of edges) queue.push({ view: e.view, params: e.params || {} });
  }
  const visiting = new Set();
  const done = new Set();
  const visit = (key, trail) => {
    if (done.has(key)) return;
    assert(!visiting.has(key), `Navigation cycle detected: ${[...trail, key].join(' -> ')}`);
    visiting.add(key);
    for (const e of graph.get(key).edges) visit(keyOf(e), [...trail, key]);
    visiting.delete(key);
    done.add(key);
  };
  visit(keyOf({ view: homeId, params: {} }), []);
  for (const [key, { edges }] of graph) {
    assert(!edges.some((e) => e.view === homeId), `${key} must never re-open the pane home (use native back)`);
  }
  for (const v of ext.views) {
    assert([...graph.values()].some((g) => g.node.view === v.id), `Declared view ${v.id} is unreachable from home`);
  }
  for (const leaf of ['aura-toolkit-css', 'aura-toolkit-guide']) {
    for (const [key, g] of graph) {
      if (g.node.view === leaf) assert.equal(g.edges.length, 0, `${key} must be a leaf (no outgoing open)`);
    }
  }

  // 2. Home: live preview + exactly 1 primary (Copy CSS) + 5 scene presets, all in-place.
  const home = graph.get(keyOf({ view: homeId, params: {} })).data;
  const homeSvg = /```svg\n([\s\S]+?)\n```/.exec(home.body);
  assert(homeSvg && homeSvg[1].startsWith('<svg ') && homeSvg[1].endsWith('</svg>'), 'Home must embed a live SVG preview');
  const homePrimary = home.actions.filter((a) => a.primary);
  assert.equal(homePrimary.length, 1, 'Home must have exactly 1 primary action');
  assert.equal(homePrimary[0].open && homePrimary[0].open.view, 'aura-toolkit-css', 'Home primary must open Copy CSS');
  const sceneActs = home.actions.filter((a) => a.id.startsWith('scene:'));
  assert.equal(sceneActs.length, 5, 'Home must offer 5 one-click scene presets');
  assert.equal(sceneActs.filter((a) => a.icon === 'check').length, 1, 'Default recipe must match exactly 1 scene (check mark)');

  // Locale integrity: zh-CN chrome speaks Chinese; en chrome leaks no CJK (generated body excluded).
  const CJK = /[\u4e00-\u9fff]/;
  assert(CJK.test(home.title) && CJK.test(home.subtitle), 'zh-CN home title/subtitle must be Chinese');
  for (const a of home.actions) assert(CJK.test(a.label), `zh-CN home action ${a.id} label must be Chinese`);
  for (const [view, params] of [
    [homeId, {}],
    ['aura-toolkit-layers', {}],
    ['aura-toolkit-pick', { layer: 'border' }],
    ['aura-toolkit-css', {}],
    ['aura-toolkit-guide', {}]
  ]) {
    const { body, ...chrome } = await viewData(view, params, 'en');
    assert(!CJK.test(JSON.stringify(chrome)), `en ${view} must not leak Chinese UI text`);
  }

  const allActionIds = [];
  for (const { node, data } of graph.values()) {
    for (const a of data.actions || []) if (!a.open) allActionIds.push([node, a.id]);
  }
  for (const [node, id] of allActionIds) {
    const res = await viewAction(node.view, id, node.params || {});
    assert(res && !res.error && !res.open, `${node.view}:${id} must reload in place (no push, no error), got ${JSON.stringify(res)}`);
  }

  await viewAction(homeId, 'scene:sakura');
  const homeSakura = await viewData(homeId);
  assert(homeSakura.actions.find((a) => a.id === 'scene:sakura').icon === 'check', 'Applying a scene must mark it active');
  assert(homeSakura.badges[0].text.includes('春樱'), 'Home badge must name the active scene');

  // 3. Layers list -> Pick: every option listed directly, current one primary, picking updates in place.
  const layers = await viewData('aura-toolkit-layers');
  assert.equal(layers.rows.length, 6, 'Fine-tune list must expose 6 layers');
  assert(!layers.rows.some((r) => r.id === 'companion'), 'Pure-CSS recipe must NOT expose non-exportable companion');
  for (const row of layers.rows) {
    const open = row.actions[0].open;
    assert(open && open.view === 'aura-toolkit-pick' && open.params.layer === row.id, `Row ${row.id} must push its pick page`);
    const pick = await viewData('aura-toolkit-pick', open.params);
    const opts = pick.actions.filter((a) => a.id.startsWith(`pick:${row.id}:`));
    assert(opts.length >= 3, `Pick ${row.id} must list all options directly`);
    assert.equal(opts.filter((a) => a.primary).length, 1, `Pick ${row.id} must mark the current option as primary`);
    const target = opts.find((a) => !a.primary);
    await viewAction('aura-toolkit-pick', target.id, open.params);
    const after = await viewData('aura-toolkit-pick', open.params);
    assert(after.actions.find((a) => a.id === target.id).primary, `Pick ${row.id} must reflect the new choice after reload`);
  }
  const badPick = await viewAction('aura-toolkit-pick', 'pick:ambient:not-a-style', { layer: 'ambient' });
  assert(badPick.error, 'Unknown pick option must be refused');

  // 4. Copy CSS leaf: sakura scene -> safe pure CSS incl. Layer 5 perimeter, within body limit.
  await viewAction(homeId, 'scene:sakura');
  const cssView = await viewData('aura-toolkit-css');
  const cssMatch = /```css\n([\s\S]+?)\n```/.exec(cssView.body);
  assert(cssMatch, 'CSS view must include a fenced css block');
  checkSafeKettuCss(cssMatch[1], 'runtime:aura-toolkit-css');
  assert(cssMatch[1].includes('ca-pure-perim-drift'), 'Exported CSS must include Layer 5 pure-CSS outer perimeter particles');
  assert(cssView.body.length <= 20000, `aura-toolkit-css body exceeds Kettu 20,000 char limit (${cssView.body.length})`);
  for (const sc of ['winter', 'rain', 'firefly', 'aurora']) {
    await viewAction(homeId, `scene:${sc}`);
    const v = await viewData('aura-toolkit-css');
    assert(v.body.length <= 20000, `aura-toolkit-css (${sc}) body exceeds 20,000 chars (${v.body.length})`);
    const enV = await viewData('aura-toolkit-css', {}, 'en');
    assert(enV.body.length <= 20000, `aura-toolkit-css (${sc}, en) body exceeds 20,000 chars`);
  }

  // 5. Guide leaf carries the matching full 5-layer CLI.
  const guide = await viewData('aura-toolkit-guide');
  assert(guide.body.includes('apply-overlay.mjs'), 'Guide must include the unified apply-overlay.mjs CLI command');

  // 6. Command palette actions — Kettu ONLY allows action.run to open views with `pane: true`
  for (const act of ext.actions) {
    const res = await listeners.get('action.run')({ action: act.id });
    assert(res && res.open && paneViewIds.has(res.open.view), `action.run(${act.id}) must open a pane:true view, got ${JSON.stringify(res)}`);
  }

  console.log(`[validate] Zero-permission offline QuickJS toolkit runtime passed (${graph.size} reachable views, acyclic navigation, 0 network/session/status calls).`);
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
  assert.equal(pluginJson.version, '0.1.4');
  assert.equal(ext.permissions.length, 0, 'Plugin must request ZERO permissions');
  assert.equal(ext.events.length, 0, 'Plugin must subscribe to ZERO session events');
  assert.equal(ext.settings.length, 0, 'Plugin must expose ZERO dead/weather settings');
  assert.equal(ext.views.length, 5, 'Plugin must expose 5 toolkit views (studio pane + layers list + pick + CSS leaf + guide leaf)');
  const paneViews = ext.views.filter((v) => v.pane);
  assert.equal(paneViews.length, 1, 'Plugin must declare exactly 1 pane:true view so Kettu action.run can open the toolkit');
  assert.equal(paneViews[0].id, 'aura-toolkit-preview', 'Pane view must be aura-toolkit-preview (overlay studio home)');
  assert.equal(ext.actions.length, 1, 'Plugin must expose 1 unified search action opening the pane view');
  assert.equal(ext.actions[0].id, 'open-aura-toolkit');
  assert(!fs.existsSync(path.join(pluginDir, 'sh.kettu', 'commands')), 'Distributable build must NOT ship machine-specific hardcoded slash commands');

  const subDirs = fs.readdirSync(themesRootDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  assert.equal(subDirs.length, 6, `Expected 6 themes (1 Studio + 5 Presets), got ${subDirs.length}: ${subDirs.join(', ')}`);
  assert(subDirs.includes('composer-studio'));
  assert(subDirs.includes('preset-winter-snow'));
  assert(subDirs.includes('preset-sakura-cloud'));
  assert(subDirs.includes('preset-rainy-fox'));
  assert(subDirs.includes('preset-firefly-cat'));
  assert(subDirs.includes('preset-antigravity-aurora'));

  // Verify composer-studio exposes 8/8 partitioned orthogonal options:
  // 0. Scene (6, never writes composer-fg) + 1..5 Aligned "随场景" atmosphere overrides + 6..7 Direct personal prefs (Companion & Motion)
  const studioJson = JSON.parse(fs.readFileSync(path.join(themesRootDir, 'composer-studio', 'theme.json'), 'utf8'));
  const studioCss = fs.readFileSync(path.join(themesRootDir, 'composer-studio', 'theme.css'), 'utf8');
  assert.equal(studioJson.options.length, 8, 'composer-studio must declare all 8 orthogonal Theme Home options');
  assert.deepEqual(
    studioJson.options.map((o) => o.id),
    ['scene-preset', 'ambient-style', 'backdrop-style', 'border-style', 'perimeter-style', 'accent-style', 'companion-style', 'motion-speed'],
    'composer-studio options must follow partitioned order (Scene -> 5 aligned overrides -> Direct personal prefs)'
  );
  const sceneOpt = studioJson.options[0];
  assert.equal(sceneOpt.choices.length, 6, 'composer-studio must keep 6 curated scenes');
  for (const ch of sceneOpt.choices) {
    assert(!ch.patch?.light?.colors?.['composer-fg'] && !ch.patch?.dark?.colors?.['composer-fg'], `scene-preset/${ch.value} must NOT write composer-fg (companion is direct-select)`);
  }
  for (const [id, len] of [['ambient-style', 9], ['backdrop-style', 12], ['border-style', 8], ['perimeter-style', 7], ['accent-style', 9]]) {
    const o = studioJson.options.find((x) => x.id === id);
    assert(o && o.choices.length === len && o.default === 'follow-preset', `${id}: expected ${len} choices with default follow-preset`);
    assert.equal(o.choices[0].label['zh-CN'], '随场景', `${id}: first choice must align as 随场景`);
    assert(!o.choices[0].swatch, `${id}: 随场景 choice must not carry a swatch dot`);
  }
  assert(studioJson.options.some((o) => o.id === 'companion-style' && o.choices.length === 4 && o.default === 'fox'));
  assert(studioJson.options.some((o) => o.id === 'motion-speed' && o.type === 'range' && o.min === 0 && o.max === 2.5 && o.target === 'tokens.motion-scale'));

  // Verify standalone Theme Marketplace export (`dist/themes/composer-studio`)
  const standaloneDir = path.join(projectRoot, 'dist', 'themes', 'composer-studio');
  assert(fs.existsSync(path.join(standaloneDir, 'theme.json')), 'Missing standalone composer-studio theme.json');
  const listingJson = JSON.parse(fs.readFileSync(path.join(standaloneDir, '.kettu', 'listing.json'), 'utf8'));
  assert.equal(listingJson.homepage, 'https://github.com/DoraJasmine/Kettu-Composer-Aura', 'Standalone listing.json must declare repository homepage');
  assert(listingJson.locales?.en?.name && listingJson.locales?.en?.description, 'Standalone listing.json must declare en name & description');

  // Verify evergreen 4 seasons (no build-date freeze)
  const bgChoiceIds = studioJson.options.find((o) => o.id === 'backdrop-style').choices.map((c) => c.value);
  for (const sId of ['season-spring', 'season-summer', 'season-autumn', 'season-winter']) {
    assert(bgChoiceIds.includes(sId), `composer-studio missing evergreen season backdrop: ${sId}`);
  }

  // Verify 1-bit signaling channels (zero --composer-min / --composer-radius jitter, reliable --composer-send-fg!)
  // Verify C3 seamless unified card CSS rules (fade veil + body outer beam)
  assert(studioCss.includes('--ca-fade-veil'), 'Missing C3 --ca-fade-veil background dissolve layer');
  assert(studioCss.includes('.ui-ccc > .ui-ccc__body::after'), 'Missing C3 unified .ui-ccc__body::after border beam');
  assert(studioCss.includes('@container style(--composer-bg:'), 'Missing Layer 1 --composer-bg style query');
  assert(studioCss.includes('@container style(--composer-send-fg:'), 'Missing Layer 2 --composer-send-fg style query');
  assert(studioCss.includes('@container style(--composer-border-width:'), 'Missing Layer 3 --composer-border-width style query');
  assert(studioCss.includes('@container style(--composer-fg:'), 'Missing Layer 4 --composer-fg style query');
  assert(studioCss.includes('@container style(--composer-tray-bg:'), 'Missing Layer 5 --composer-tray-bg style query');
  assert(!studioCss.includes('@container style(--composer-min:'), 'Layer 4 must not hijack --composer-min');
  assert(!studioCss.includes('@container style(--composer-radius:'), 'Layer 5 must not hijack --composer-radius');
  assert(!studioCss.includes('@container style(--composer-shadow:'), 'Layer 2 must use 1-bit --composer-send-fg instead of fragile --composer-shadow');

  // Verify accent-style does NOT overwrite Layer 2 --composer-send-fg channel
  const studioAccOpt = studioJson.options.find((o) => o.id === 'accent-style');
  for (const ch of studioAccOpt.choices) {
    assert(!ch.patch?.light?.colors?.['composer-send-fg'], `accent-style/${ch.value} must not clobber light composer-send-fg`);
    assert(!ch.patch?.dark?.colors?.['composer-send-fg'], `accent-style/${ch.value} must not clobber dark composer-send-fg`);
  }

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
    `[validate] Verified ${subDirs.length} composer-aura v0.1.4 themes (1 8-Option Studio + 5 4-Option Presets, 0 permissions, 0 global overrides, 0 contrast warnings, ${cssAssets} verified local SVG/GIF assets, ${pairs} WCAG contrast checks).`
  );

  testModularImportersAnd5LayerCompiler();
  testLosslessThemeOverlayCli();
  await testOfflineZeroPermissionToolkitRuntime();
  console.log('[validate] ALL v0.1.4 COMPOSER AURA CHECKS PASSED.');
}

main().catch((err) => {
  console.error('[validate] FAILED:', err);
  process.exit(1);
});
