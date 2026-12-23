/**
 * High-Resolution Light & Dark 5-Layer Preview Image Renderer (960x540 PNG, v6.0)
 *
 * Faithfully renders all 5 orthogonal composer layers in each theme's Marketplace preview card:
 *  1. Static Backdrop (`assets/backgrounds/...`)
 *  2. Inner Animated Overlay (`assets/ambient/inner-...`)
 *  3. 4-State Responsive Border Beam (`ice-crystal`, `comet-dual`, `antigravity`, `silk`, `firefly-amber`)
 *  4. 4-State Pet Companion (`fox`, `cat`, `cloud`)
 *  5. Outer Coverage & Multi-Side Perimeter Particles (`assets/perimeter/cap-...` + `particles-...`)
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { renderPixelSpriteGif } from '../src/theme/pixel-sprites.mjs';

function findHeadlessBrowser() {
  const candidates = [
    process.env.CHROME,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe')
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function beamGradientFor(beamStyle, isDark) {
  if (beamStyle === 'ice-crystal') {
    return isDark
      ? 'conic-gradient(from 36deg, rgba(162,208,255,0.25) 0deg, rgba(124,198,255,0.98) 28deg, rgba(196,242,255,0.92) 62deg, rgba(162,208,255,0.25) 102deg, rgba(162,208,255,0.25) 180deg, rgba(138,206,255,0.96) 210deg, rgba(212,244,255,0.9) 244deg, rgba(162,208,255,0.25) 284deg, rgba(162,208,255,0.25) 360deg)'
      : 'conic-gradient(from 36deg, rgba(148,192,238,0.24) 0deg, rgba(72,152,242,0.94) 28deg, rgba(122,212,246,0.88) 62deg, rgba(148,192,238,0.24) 102deg, rgba(148,192,238,0.24) 180deg, rgba(92,168,248,0.92) 210deg, rgba(168,224,255,0.84) 244deg, rgba(148,192,238,0.24) 284deg, rgba(148,192,238,0.24) 360deg)';
  }
  if (beamStyle === 'firefly-amber') {
    return isDark
      ? 'conic-gradient(from 38deg, rgba(184,212,174,0.24) 0deg, rgba(252,214,94,0.96) 30deg, rgba(112,224,178,0.88) 66deg, rgba(184,212,174,0.24) 106deg, rgba(184,212,174,0.24) 180deg, rgba(255,224,122,0.94) 212deg, rgba(134,232,192,0.86) 246deg, rgba(184,212,174,0.24) 286deg, rgba(184,212,174,0.24) 360deg)'
      : 'conic-gradient(from 38deg, rgba(168,186,154,0.22) 0deg, rgba(232,172,54,0.92) 30deg, rgba(82,184,142,0.82) 66deg, rgba(168,186,154,0.22) 106deg, rgba(168,186,154,0.22) 180deg, rgba(240,192,78,0.90) 212deg, rgba(104,196,158,0.78) 246deg, rgba(168,186,154,0.22) 286deg, rgba(168,186,154,0.22) 360deg)';
  }
  if (beamStyle === 'antigravity') {
    return isDark
      ? 'conic-gradient(from 40deg, rgba(122,182,255,0.92), rgba(236,146,184,0.88), rgba(246,200,112,0.88), rgba(112,212,174,0.88), rgba(122,182,255,0.92))'
      : 'conic-gradient(from 40deg, rgba(92,152,238,0.88), rgba(228,130,162,0.82), rgba(236,184,86,0.84), rgba(82,184,146,0.82), rgba(92,152,238,0.88))';
  }
  if (beamStyle === 'comet-dual') {
    return isDark
      ? 'conic-gradient(from 40deg, rgba(160,184,218,0.2) 0deg, rgba(128,190,255,0.95) 26deg, rgba(190,174,250,0.75) 56deg, rgba(160,184,218,0.2) 94deg, rgba(160,184,218,0.2) 180deg, rgba(244,160,198,0.9) 206deg, rgba(248,206,134,0.72) 236deg, rgba(160,184,218,0.2) 274deg, rgba(160,184,218,0.2) 360deg)'
      : 'conic-gradient(from 40deg, rgba(120,144,176,0.18) 0deg, rgba(96,158,238,0.9) 26deg, rgba(168,156,236,0.68) 56deg, rgba(120,144,176,0.18) 94deg, rgba(120,144,176,0.18) 180deg, rgba(226,146,178,0.84) 206deg, rgba(238,192,124,0.66) 236deg, rgba(120,144,176,0.18) 274deg, rgba(120,144,176,0.18) 360deg)';
  }
  if (beamStyle === 'silk') {
    return isDark
      ? 'conic-gradient(from 40deg, rgba(148,194,238,0.86), rgba(198,176,238,0.82), rgba(236,196,176,0.78), rgba(138,206,198,0.84), rgba(148,194,238,0.86))'
      : 'conic-gradient(from 40deg, rgba(154,188,224,0.84), rgba(198,176,226,0.78), rgba(232,192,176,0.76), rgba(142,192,184,0.8), rgba(154,188,224,0.84))';
  }
  return null;
}

function fileToDataUri(absPath) {
  if (!absPath || !fs.existsSync(absPath)) return null;
  const ext = path.extname(absPath).toLowerCase();
  const mime =
    ext === '.png'
      ? 'image/png'
      : ext === '.jpg' || ext === '.jpeg'
        ? 'image/jpeg'
        : ext === '.webp'
          ? 'image/webp'
          : ext === '.svg'
            ? 'image/svg+xml'
            : 'image/gif';
  return `data:${mime};base64,${fs.readFileSync(absPath).toString('base64')}`;
}

function buildPreviewHtml(preset, mode, themeOutDir) {
  const isDark = mode === 'dark';
  const accent = isDark ? preset.previewMeta.accentDark : preset.previewMeta.accentLight;
  const appBg = isDark ? '#191b20' : '#ffffff';
  const sideBg = isDark ? '#131418' : '#f7f8fa';
  const composerBg = isDark ? '#23262d' : '#ffffff';
  const textPrimary = isDark ? '#eceef2' : '#181c24';
  const textMuted = isDark ? '#8e96a4' : '#666e7c';
  const borderSubtle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
  const bubbleBg = isDark ? '#282b33' : '#f1f3f7';
  const sendFg = isDark ? '#14171c' : '#ffffff';
  const radius = preset.defaultShape === 'crisp' ? 12 : preset.defaultShape === 'capsule' ? 22 : 18;

  // Layer 1: Static Backdrop
  const bgRel = isDark ? preset.previewMeta.bgDarkRel : preset.previewMeta.bgLightRel;
  const bgDataUri = bgRel && themeOutDir ? fileToDataUri(path.join(themeOutDir, bgRel)) : null;

  // Layer 2: Inner Animated Overlay
  const ambientId = preset.previewMeta.ambientId;
  const innerTileUri =
    ambientId && ambientId !== 'none' && themeOutDir
      ? fileToDataUri(path.join(themeOutDir, 'assets', 'ambient', `inner-${ambientId}-${mode}.svg`))
      : null;

  // Layer 3: Border Beam
  const beamGrad = beamGradientFor(preset.previewMeta.beamStyle, isDark);

  // Layer 4: Companion
  const compId = preset.previewMeta.pixelCompanion;
  const loadSpriteUri = (st) => {
    const compiledFile = themeOutDir && compId ? path.join(themeOutDir, 'assets', 'sprites', `${compId}-${st}.gif`) : null;
    if (compiledFile && fs.existsSync(compiledFile)) return fileToDataUri(compiledFile);
    if (compId && ['fox', 'cat', 'cloud'].includes(compId)) {
      return `data:image/gif;base64,${renderPixelSpriteGif(compId, st).toString('base64')}`;
    }
    return null;
  };
  const idleUri = compId ? loadSpriteUri('idle') : null;
  const typingUri = compId ? loadSpriteUri('typing') || idleUri : null;
  const workUri = compId ? loadSpriteUri('working') || typingUri || idleUri : null;
  const inlineSpriteUri = workUri || idleUri || null;

  // Layer 5: Outer Perimeter Cap & Particles
  const perimeterId = preset.previewMeta.perimeterId;
  const perimCapUri =
    perimeterId && perimeterId !== 'none' && themeOutDir
      ? fileToDataUri(path.join(themeOutDir, 'assets', 'perimeter', `cap-${perimeterId}-${mode}.svg`))
      : null;
  const perimPartUri =
    perimeterId && perimeterId !== 'none' && themeOutDir
      ? fileToDataUri(path.join(themeOutDir, 'assets', 'perimeter', `particles-${perimeterId}-${mode}.svg`))
      : null;

  const layerBadgesHtml = preset.studio
    ? `<div class="state-tags">
        <span class="lit">① 静态底纹 (12选)</span>
        <span class="lit">② 框内动态 (8选)</span>
        <span class="lit">③ 状态流光 (7选)</span>
        <span class="lit">④ 四态精灵 (4选)</span>
        <span class="lit">⑤ 外围粒子 (6选)</span>
      </div>`
    : compId && idleUri
      ? `<div class="sprite-strip">
          <div class="sp-chip"><img src="${idleUri}" /><span>空闲打盹</span></div>
          <div class="sp-chip"><img src="${typingUri}" /><span>输入竖耳</span></div>
          <div class="sp-chip lit"><img src="${workUri}" /><span>工作态联动</span></div>
        </div>`
      : `<div class="state-tags">
          <span class="lit">① 静态底纹</span>
          <span class="lit">② 框内动态叠加</span>
          <span class="lit">③ 四态响应流光</span>
          <span class="lit">⑤ 外围覆雪与粒子</span>
        </div>`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 960px; height: 540px; overflow: hidden;
    font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
    background: ${appBg}; color: ${textPrimary};
    display: flex;
  }
  .sidebar {
    width: 196px; height: 100%; background: ${sideBg};
    border-right: 1px solid ${borderSubtle};
    padding: 24px 16px; display: flex; flex-direction: column; gap: 12px;
  }
  .dot-row { display: flex; gap: 7px; margin-bottom: 14px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: ${isDark ? '#32353d' : '#dfe2e8'}; }
  .s-item { height: 28px; border-radius: 7px; background: ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}; }
  .s-item.active { background: ${isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.07)'}; }
  .s-item.short { width: 72%; }
  .main {
    flex: 1; display: flex; flex-direction: column; justify-content: space-between;
    padding: 24px 44px 34px; position: relative;
  }
  .header-row { display: flex; align-items: center; justify-content: space-between; }
  .preset-title { font-size: 20px; font-weight: 600; letter-spacing: -0.01em; }
  .preset-pill {
    font-size: 11.5px; font-weight: 500; padding: 5px 12px; border-radius: 999px;
    color: ${accent};
    background: color-mix(in srgb, ${accent} 13%, transparent);
    border: 1px solid color-mix(in srgb, ${accent} 28%, transparent);
  }
  .thread-mock { display: flex; flex-direction: column; gap: 12px; margin: 10px 0 14px; }
  .user-bubble {
    align-self: flex-end; background: ${bubbleBg}; color: ${textPrimary};
    padding: 8px 14px; border-radius: 14px; font-size: 12.5px; opacity: 0.92;
  }
  .agent-lines { display: flex; flex-direction: column; gap: 8px; max-width: 480px; opacity: 0.68; }
  .line { height: 8px; border-radius: 5px; background: ${isDark ? '#343842' : '#e5e7ec'}; }
  .line.w1 { width: 90%; } .line.w2 { width: 72%; }
  .composer-wrap { position: relative; }
  .state-tags { display: flex; gap: 7px; margin-bottom: 24px; font-size: 11px; color: ${textMuted}; flex-wrap: wrap; }
  .state-tags span { padding: 3px 9px; border-radius: 6px; background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'}; }
  .state-tags span.lit { color: ${accent}; background: color-mix(in srgb, ${accent} 14%, transparent); }
  .sprite-strip { display: flex; gap: 10px; margin-bottom: 24px; }
  .sp-chip {
    display: flex; align-items: center; gap: 6px; padding: 3px 10px 3px 6px; border-radius: 999px;
    font-size: 11px; color: ${textMuted};
    background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'};
  }
  .sp-chip.lit { color: ${accent}; background: color-mix(in srgb, ${accent} 14%, transparent); }
  .sp-chip img { width: 28px; height: 21px; image-rendering: pixelated; }

  .composer-shell { position: relative; border-radius: ${radius}px; }
  ${perimPartUri ? `
  .perim-top {
    position: absolute; bottom: calc(100% + 1px); left: -16px; right: -16px; height: 36px; z-index: 4;
    background-image: url('${perimPartUri}'); background-size: 240px 110px; background-repeat: repeat;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #fff 25%, #fff 92%, transparent 100%);
  }
  .perim-ring {
    position: absolute; top: -12px; bottom: -12px; left: -26px; right: -26px; padding: 26px; z-index: 3;
    background-image: url('${perimPartUri}'); background-size: 220px 100px; background-repeat: repeat;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
  }` : ''}
  ${perimCapUri ? `
  .perim-cap {
    position: absolute; top: -13px; left: 10px; right: 10px; height: 24px; width: calc(100% - 20px); z-index: 7; pointer-events: none;
  }` : ''}
  ${beamGrad ? `
  .beam-bloom {
    position: absolute; inset: -4px; border-radius: ${radius + 4}px;
    background: ${beamGrad}; filter: blur(14px); opacity: ${isDark ? 0.30 : 0.22}; z-index: 0;
  }
  .beam-ring {
    position: absolute; inset: 0; padding: 2px; border-radius: ${radius}px;
    background: ${beamGrad}; z-index: 5; pointer-events: none;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
  }` : ''}
  .composer {
    position: relative; z-index: 2; height: 154px;
    background: ${composerBg}; border-radius: ${radius}px;
    border: 1px solid ${beamGrad ? 'transparent' : `color-mix(in srgb, ${accent} 36%, ${borderSubtle})`};
    box-shadow: 0 12px 28px -12px ${isDark ? 'rgba(0,0,0,0.55)' : 'rgba(15,23,42,0.12)'};
    padding: 18px 20px 14px;
    display: flex; flex-direction: column; justify-content: space-between;
    overflow: hidden;
  }
  .bg-img {
    position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0;
  }
  .bg-scrim {
    position: absolute; inset: 0; z-index: 1;
    background: ${isDark ? 'rgba(30,32,38,0.68)' : 'rgba(255,255,255,0.58)'};
  }
  ${innerTileUri ? `
  .inner-ambient {
    position: absolute; inset: 0; z-index: 2; pointer-events: none;
    background-image: url('${innerTileUri}'); background-size: 230px 134px; background-repeat: repeat;
  }` : ''}
  .pixel-pet {
    position: absolute; top: 12px; right: 16px; width: 50px; height: 38px; z-index: 6;
    image-rendering: pixelated;
  }
  .composer-text { position: relative; z-index: 4; font-size: 14.5px; color: ${textPrimary}; line-height: 1.55; padding-right: 60px; }
  .composer-sub { color: ${textMuted}; font-size: 12px; margin-top: 5px; }
  .composer-bar { position: relative; z-index: 4; display: flex; align-items: center; justify-content: space-between; }
  .chips { display: flex; gap: 8px; }
  .chip {
    font-size: 11.5px; color: ${textMuted}; padding: 4px 10px; border-radius: 8px;
    background: ${isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.045)'};
  }
  .send-btn {
    width: 32px; height: 32px; border-radius: 50%;
    background: ${accent}; color: ${sendFg};
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 4px color-mix(in srgb, ${accent} 18%, transparent);
  }
</style>
</head>
<body>
  <div class="sidebar">
    <div class="dot-row"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
    <div class="s-item active"></div>
    <div class="s-item short"></div>
    <div class="s-item"></div>
    <div class="s-item short"></div>
  </div>
  <div class="main">
    <div class="header-row">
      <div class="preset-title">${preset.name}</div>
      <div class="preset-pill">${preset.previewMeta.badgeZh}</div>
    </div>
    <div class="thread-mock">
      <div class="user-bubble">100% 保持 Kettu 原生界面 · 五大独立图层正交组合美化输入框</div>
      <div class="agent-lines">
        <div class="line w1"></div>
        <div class="line w2"></div>
      </div>
    </div>
    <div class="composer-wrap">
      ${layerBadgesHtml}
      <div class="composer-shell">
        ${perimPartUri ? '<div class="perim-top"></div><div class="perim-ring"></div>' : ''}
        ${beamGrad ? '<div class="beam-bloom"></div><div class="beam-ring"></div>' : ''}
        ${perimCapUri ? `<img class="perim-cap" src="${perimCapUri}" />` : ''}
        <div class="composer">
          ${bgDataUri ? `<img class="bg-img" src="${bgDataUri}" /><div class="bg-scrim"></div>` : ''}
          ${innerTileUri ? '<div class="inner-ambient"></div>' : ''}
          ${inlineSpriteUri ? `<img class="pixel-pet" src="${inlineSpriteUri}" />` : ''}
          <div>
            <div class="composer-text">静态底纹 × 框内动态 × 四态流光 × 四态精灵 × 外围积雪与粒子</div>
            <div class="composer-sub">五层彼此独立、互不覆盖 · 插件服务与主题视觉定制清晰解耦</div>
          </div>
          <div class="composer-bar">
            <div class="chips">
              <div class="chip">+ 附件</div>
              <div class="chip">自动</div>
              <div class="chip">${preset.studio ? '主题定制页零重载五层热切' : '开箱即用精品场景预制'}</div>
            </div>
            <div class="send-btn">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 18V6"/><path d="M6.5 11.5L12 6l5.5 5.5"/></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function renderPresetPreviewImages(preset, themeOutDir) {
  const browser = findHeadlessBrowser();
  if (!browser) {
    throw new Error('Headless Chrome/Edge not found to render crisp theme previews.');
  }
  const assetsDir = path.join(themeOutDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kettu-preview-'));

  try {
    for (const mode of ['light', 'dark']) {
      const htmlPath = path.join(tmpDir, `${preset.slug}-${mode}.html`);
      const outPng = path.join(assetsDir, `preview-${mode}.png`);
      fs.writeFileSync(htmlPath, buildPreviewHtml(preset, mode, themeOutDir), 'utf8');
      const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
      execFileSync(
        browser,
        [
          '--headless=new',
          '--disable-gpu',
          '--hide-scrollbars',
          '--no-first-run',
          '--force-device-scale-factor=1',
          '--window-size=960,540',
          `--screenshot=${outPng}`,
          fileUrl
        ],
        { stdio: 'pipe', timeout: 25000 }
      );
      if (!fs.existsSync(outPng) || fs.statSync(outPng).size < 2000) {
        throw new Error(`Preview render produced empty image: ${outPng}`);
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
