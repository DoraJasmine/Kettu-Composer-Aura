/**
 * High-Resolution Light & Dark 5-Layer Preview Image Renderer (1280x720 PNG)
 *
 * - For the flagship standalone theme (`Composer Aura` / `composer-studio`), renders a
 *   storefront-grade editorial poster showcasing multiple live seasons, crisp composer cards,
 *   reactive border glows, 3D outer caps/particles, and all 3 pixel companions.
 * - For preset profiles, renders a clean, jargon-free 5-layer composer preview.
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
      ? 'conic-gradient(from 36deg, rgba(162,208,255,0.28) 0deg, rgba(124,198,255,0.98) 28deg, rgba(196,242,255,0.95) 62deg, rgba(162,208,255,0.25) 102deg, rgba(162,208,255,0.25) 180deg, rgba(138,206,255,0.96) 210deg, rgba(212,244,255,0.92) 244deg, rgba(162,208,255,0.25) 284deg, rgba(162,208,255,0.28) 360deg)'
      : 'conic-gradient(from 36deg, rgba(148,192,238,0.26) 0deg, rgba(72,152,242,0.94) 28deg, rgba(122,212,246,0.88) 62deg, rgba(148,192,238,0.24) 102deg, rgba(148,192,238,0.24) 180deg, rgba(92,168,248,0.92) 210deg, rgba(168,224,255,0.84) 244deg, rgba(148,192,238,0.24) 284deg, rgba(148,192,238,0.26) 360deg)';
  }
  if (beamStyle === 'firefly-amber') {
    return isDark
      ? 'conic-gradient(from 38deg, rgba(184,212,174,0.24) 0deg, rgba(252,214,94,0.98) 30deg, rgba(112,224,178,0.90) 66deg, rgba(184,212,174,0.24) 106deg, rgba(184,212,174,0.24) 180deg, rgba(255,224,122,0.96) 212deg, rgba(134,232,192,0.88) 246deg, rgba(184,212,174,0.24) 286deg, rgba(184,212,174,0.24) 360deg)'
      : 'conic-gradient(from 38deg, rgba(168,186,154,0.22) 0deg, rgba(232,172,54,0.92) 30deg, rgba(82,184,142,0.82) 66deg, rgba(168,186,154,0.22) 106deg, rgba(168,186,154,0.22) 180deg, rgba(240,192,78,0.90) 212deg, rgba(104,196,158,0.78) 246deg, rgba(168,186,154,0.22) 286deg, rgba(168,186,154,0.22) 360deg)';
  }
  if (beamStyle === 'antigravity') {
    return isDark
      ? 'conic-gradient(from 40deg, rgba(122,182,255,0.95), rgba(236,146,184,0.92), rgba(246,200,112,0.92), rgba(112,212,174,0.92), rgba(122,182,255,0.95))'
      : 'conic-gradient(from 40deg, rgba(92,152,238,0.90), rgba(228,130,162,0.86), rgba(236,184,86,0.88), rgba(82,184,146,0.86), rgba(92,152,238,0.90))';
  }
  if (beamStyle === 'comet-dual') {
    return isDark
      ? 'conic-gradient(from 40deg, rgba(160,184,218,0.2) 0deg, rgba(128,190,255,0.95) 26deg, rgba(190,174,250,0.75) 56deg, rgba(160,184,218,0.2) 94deg, rgba(160,184,218,0.2) 180deg, rgba(244,160,198,0.9) 206deg, rgba(248,206,134,0.72) 236deg, rgba(160,184,218,0.2) 274deg, rgba(160,184,218,0.2) 360deg)'
      : 'conic-gradient(from 40deg, rgba(120,144,176,0.18) 0deg, rgba(96,158,238,0.9) 26deg, rgba(168,156,236,0.68) 56deg, rgba(120,144,176,0.18) 94deg, rgba(120,144,176,0.18) 180deg, rgba(226,146,178,0.84) 206deg, rgba(238,192,124,0.66) 236deg, rgba(120,144,176,0.18) 274deg, rgba(120,144,176,0.18) 360deg)';
  }
  if (beamStyle === 'silk') {
    return isDark
      ? 'conic-gradient(from 40deg, rgba(148,194,238,0.88), rgba(228,162,196,0.86), rgba(244,200,178,0.82), rgba(142,208,200,0.86), rgba(148,194,238,0.88))'
      : 'conic-gradient(from 40deg, rgba(232,146,184,0.90), rgba(178,164,236,0.84), rgba(244,186,162,0.82), rgba(132,192,232,0.84), rgba(232,146,184,0.90))';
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

function loadSpriteDataUri(themeOutDir, compId, state) {
  const compiledFile = themeOutDir && compId ? path.join(themeOutDir, 'assets', 'sprites', `${compId}-${state}.gif`) : null;
  if (compiledFile && fs.existsSync(compiledFile)) return fileToDataUri(compiledFile);
  if (compId && ['fox', 'cat', 'cloud'].includes(compId)) {
    return `data:image/gif;base64,${renderPixelSpriteGif(compId, state).toString('base64')}`;
  }
  return null;
}

function loadAsset(themeOutDir, rel) {
  return themeOutDir ? fileToDataUri(path.join(themeOutDir, rel)) : null;
}

/**
 * Storefront-grade editorial poster for `Composer Aura` (`灵框 · 输入框美化`).
 *
 * - Light cover (`preview-light.png`, shown as default card in Marketplace Appearance grid):
 *   High-contrast split editorial poster — deep winter night composer (First Snow · Fox) on the left,
 *   luminous sakura morning composer (Sakura Breeze · Cloudling) + editorial headline + 3-companion dock
 *   on the right. Instantly legible even at small card size.
 * - Dark cover (`preview-dark.png`, shown when toggling Dark preview in Theme Details):
 *   Atmospheric twilight split — warm summer firefly composer (Firefly Night · Calico Cat) on the left,
 *   deep aurora composer (Aurora · Four-Color Beam) + glowing dark headline + dark 3-companion dock on the right.
 */
function buildStudioPosterHtml(mode, themeOutDir) {
  const isDark = mode === 'dark';

  const foxWork = loadSpriteDataUri(themeOutDir, 'fox', 'working');
  const foxReady = loadSpriteDataUri(themeOutDir, 'fox', 'ready');
  const catWork = loadSpriteDataUri(themeOutDir, 'cat', 'working');
  const catReady = loadSpriteDataUri(themeOutDir, 'cat', 'ready');
  const cloudReady = loadSpriteDataUri(themeOutDir, 'cloud', 'ready');

  // Left hero composer (always rich dark atmosphere for crisp high contrast)
  const leftBg = loadAsset(
    themeOutDir,
    isDark ? 'assets/backgrounds/static-firefly-meadow-dark.svg' : 'assets/backgrounds/static-snowfield-frost-dark.svg'
  );
  const leftAmbient = loadAsset(
    themeOutDir,
    isDark ? 'assets/ambient/inner-firefly-glow-dark.svg' : 'assets/ambient/inner-snowfall-dark.svg'
  );
  const leftCap = isDark ? null : loadAsset(themeOutDir, 'assets/perimeter/cap-snow-crown-dark.svg');
  const leftPart = loadAsset(
    themeOutDir,
    isDark ? 'assets/perimeter/particles-firefly-surround-dark.svg' : 'assets/perimeter/particles-snow-crown-dark.svg'
  );
  const leftBeam = beamGradientFor(isDark ? 'firefly-amber' : 'ice-crystal', true);
  const leftSprite = isDark ? catWork : foxWork;
  const leftAccent = isDark ? '#f5c451' : '#7ec4ff';
  const leftSendFg = '#101521';
  const leftPrompt = isDark
    ? '萤火绕框轻舞，三花猫在旁陪你写代码'
    : '让 Kettu 的输入框，多一角小风景';
  const leftSub = isDark
    ? '夏夜 · 三花猫  ·  暖金流萤与四态边框呼吸'
    : '初雪 · 雪地小狐  ·  立体覆雪与冰晶状态流光';
  const leftTag = isDark ? '夏夜 · 三花猫' : '初雪 · 雪地小狐';

  // Right secondary composer (Sakura light in Light cover; Aurora dark in Dark cover)
  const rightBg = loadAsset(
    themeOutDir,
    isDark ? 'assets/backgrounds/static-aurora-frost-glass-dark.svg' : 'assets/backgrounds/static-sakura-mist-light.svg'
  );
  const rightAmbient = loadAsset(
    themeOutDir,
    isDark ? 'assets/ambient/inner-starlight-dark.svg' : 'assets/ambient/inner-sakura-fall-light.svg'
  );
  const rightCap = isDark ? null : loadAsset(themeOutDir, 'assets/perimeter/cap-sakura-eave-light.svg');
  const rightPart = loadAsset(
    themeOutDir,
    isDark ? 'assets/perimeter/particles-stardust-orbit-dark.svg' : 'assets/perimeter/particles-sakura-eave-light.svg'
  );
  const rightBeam = beamGradientFor(isDark ? 'antigravity' : 'silk', isDark);
  const rightSprite = isDark ? null : cloudReady;
  const rightAccent = isDark ? '#9dbdff' : '#b85b82';
  const rightSendFg = isDark ? '#121622' : '#ffffff';
  const rightPrompt = isDark
    ? '四色流光随 AI 响应加速流转'
    : '春樱落进输入框，其余界面保持原貌';
  const rightSub = isDark
    ? '极光 · 流光  ·  无小宠纯净留白模式'
    : '春樱 · 小云宝  ·  浅色模式下同样清澈易读';

  const scenes = [
    { icon: '❄', name: '初雪', active: !isDark },
    { icon: '✿', name: '春樱', active: false },
    { icon: '☂', name: '雨夜', active: false },
    { icon: '✦', name: '夏夜', active: isDark },
    { icon: '✧', name: '极光', active: false },
    { icon: '○', name: '留白', active: false }
  ];

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px;
    height: 720px;
    overflow: hidden;
    position: relative;
    font-family: "PingFang SC", "Microsoft YaHei UI", "Segoe UI", system-ui, sans-serif;
    background: ${isDark ? '#090d16' : '#0b1120'};
    -webkit-font-smoothing: antialiased;
  }

  /* Split editorial backdrop */
  .bg-left {
    position: absolute;
    inset: 0;
    background: ${
      isDark
        ? 'radial-gradient(620px 440px at 26% 74%, rgba(246, 198, 86, 0.22), transparent 68%), radial-gradient(500px 380px at 14% 18%, rgba(84, 186, 152, 0.16), transparent 66%), linear-gradient(140deg, #0b1116 0%, #101920 55%, #161d19 100%)'
        : 'radial-gradient(640px 460px at 28% 72%, rgba(92, 174, 255, 0.26), transparent 68%), radial-gradient(500px 360px at 16% 18%, rgba(132, 166, 255, 0.18), transparent 66%), linear-gradient(145deg, #090e1c 0%, #0f182c 54%, #13213a 100%)'
    };
  }

  .bg-right {
    position: absolute;
    inset: 0;
    clip-path: polygon(59% 0%, 100% 0%, 100% 100%, 51.5% 100%);
    background: ${
      isDark
        ? 'radial-gradient(520px 400px at 84% 26%, rgba(164, 134, 255, 0.22), transparent 68%), radial-gradient(480px 360px at 78% 82%, rgba(102, 196, 255, 0.18), transparent 68%), linear-gradient(160deg, #131629 0%, #171a30 52%, #111526 100%)'
        : 'radial-gradient(520px 420px at 86% 18%, rgba(255, 196, 218, 0.48), transparent 66%), radial-gradient(520px 420px at 74% 86%, rgba(196, 224, 255, 0.45), transparent 68%), linear-gradient(165deg, #fff8fb 0%, #f9f6fd 48%, #f1f6ff 100%)'
    };
  }

  .slash-glow {
    position: absolute;
    top: -60px;
    bottom: -60px;
    left: 707px;
    width: 2.5px;
    transform: rotate(7.59deg);
    transform-origin: center center;
    background: ${
      isDark
        ? 'linear-gradient(to bottom, rgba(148,186,255,0.0), rgba(168,202,255,0.55) 35%, rgba(252,214,116,0.45) 70%, rgba(148,186,255,0.0))'
        : 'linear-gradient(to bottom, rgba(164,208,255,0.0), rgba(186,220,255,0.75) 35%, rgba(244,186,210,0.72) 70%, rgba(255,255,255,0.0))'
    };
    box-shadow: 0 0 28px 6px ${isDark ? 'rgba(130, 174, 255, 0.26)' : 'rgba(196, 222, 255, 0.45)'};
    z-index: 2;
  }

  /* Subtle ambient grid dots on left */
  .left-dots {
    position: absolute;
    inset: 0;
    width: 58%;
    opacity: 0.14;
    background-image: radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px);
    background-size: 26px 26px;
    -webkit-mask-image: radial-gradient(ellipse at 32% 46%, #000 25%, transparent 80%);
    z-index: 1;
  }

  /* Main layout */
  .stage {
    position: relative;
    z-index: 5;
    width: 100%;
    height: 100%;
    display: flex;
  }

  /* Left column */
  .col-left {
    width: 56%;
    padding: 48px 34px 44px 54px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    color: #f3f6fc;
  }

  .brand-row {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .brand-badge {
    width: 54px;
    height: 54px;
    border-radius: 16px;
    background: linear-gradient(145deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04));
    border: 1px solid rgba(255,255,255,0.18);
    box-shadow: 0 10px 26px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.22);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .brand-badge img {
    width: 42px;
    height: 32px;
    image-rendering: pixelated;
  }
  .brand-titles {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .brand-main {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }
  .brand-zh {
    font-size: 34px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #ffffff;
    line-height: 1.1;
  }
  .brand-en {
    font-size: 16px;
    font-weight: 600;
    color: ${leftAccent};
    letter-spacing: 0.02em;
  }
  .brand-sub {
    font-size: 14px;
    color: rgba(220, 230, 248, 0.72);
    letter-spacing: 0.01em;
  }

  /* Mini Kettu chat context cue */
  .mini-window {
    margin: 6px 0 8px;
    padding: 16px 20px;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 92%;
  }
  .mw-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .mw-dots { display: flex; gap: 6px; }
  .mw-dots span { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.22); }
  .mw-pill {
    font-size: 11px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 999px;
    color: ${leftAccent};
    background: color-mix(in srgb, ${leftAccent} 14%, transparent);
    border: 1px solid color-mix(in srgb, ${leftAccent} 30%, transparent);
  }
  .mw-msg {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    color: rgba(232, 240, 252, 0.80);
  }
  .mw-bar {
    height: 7px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.10);
  }
  .mw-bar.w1 { width: 66%; }
  .mw-bar.w2 { width: 44%; }

  /* Hero composer card */
  .hero-wrap {
    position: relative;
    margin-top: 26px;
    margin-bottom: 10px;
    width: 96%;
  }
  .composer-shell {
    position: relative;
    border-radius: 22px;
  }
  .perim-top {
    position: absolute;
    bottom: calc(100% + 2px);
    left: -14px;
    right: -14px;
    height: 44px;
    z-index: 4;
    background-size: 240px 110px;
    background-repeat: repeat;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #fff 24%, #fff 92%, transparent 100%);
  }
  .perim-ring {
    position: absolute;
    top: -16px;
    bottom: -16px;
    left: -28px;
    right: -28px;
    padding: 28px;
    z-index: 3;
    background-size: 220px 104px;
    background-repeat: repeat;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
  }
  .perim-cap {
    position: absolute;
    top: -16px;
    left: 14px;
    width: calc(100% - 28px);
    height: 28px;
    z-index: 8;
  }
  .beam-bloom {
    position: absolute;
    inset: -6px;
    border-radius: 26px;
    filter: blur(18px);
    opacity: 0.42;
    z-index: 0;
  }
  .beam-ring {
    position: absolute;
    inset: 0;
    padding: 2.5px;
    border-radius: 22px;
    z-index: 6;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
  }
  .composer-card {
    position: relative;
    z-index: 2;
    border-radius: 22px;
    padding: 22px 24px 18px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .composer-card.dark-card {
    height: 186px;
    background: #1b202b;
    box-shadow: 0 22px 48px -12px rgba(0, 0, 0, 0.65);
  }
  .composer-card.light-card {
    height: 156px;
    background: #ffffff;
    box-shadow: 0 18px 40px -14px rgba(130, 82, 118, 0.22);
  }
  .composer-card.dark-sub-card {
    height: 156px;
    background: #1c2030;
    box-shadow: 0 20px 44px -14px rgba(0, 0, 0, 0.55);
  }
  .bg-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: 0;
  }
  .bg-scrim-dark {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: rgba(20, 24, 34, 0.62);
  }
  .bg-scrim-light {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: rgba(255, 255, 255, 0.52);
  }
  .inner-ambient {
    position: absolute;
    inset: 0;
    z-index: 2;
    background-size: 230px 134px;
    background-repeat: repeat;
  }
  .pixel-pet-hero {
    position: absolute;
    top: 16px;
    right: 20px;
    width: 68px;
    height: 51px;
    z-index: 7;
    image-rendering: pixelated;
    filter: drop-shadow(0 4px 10px rgba(0,0,0,0.35));
  }
  .pixel-pet-sm {
    position: absolute;
    top: 12px;
    right: 16px;
    width: 56px;
    height: 42px;
    z-index: 7;
    image-rendering: pixelated;
    filter: drop-shadow(0 3px 8px rgba(0,0,0,0.16));
  }
  .c-body {
    position: relative;
    z-index: 4;
    padding-right: 76px;
  }
  .c-title-dark {
    font-size: 19px;
    font-weight: 600;
    color: #f4f7fc;
    line-height: 1.4;
  }
  .c-sub-dark {
    font-size: 12.5px;
    color: rgba(214, 224, 244, 0.68);
    margin-top: 6px;
  }
  .c-title-light {
    font-size: 16px;
    font-weight: 600;
    color: #211c28;
    line-height: 1.4;
  }
  .c-sub-light {
    font-size: 12px;
    color: rgba(74, 62, 82, 0.68);
    margin-top: 5px;
  }
  .c-bar {
    position: relative;
    z-index: 4;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .c-chips { display: flex; gap: 8px; }
  .c-chip-dark {
    font-size: 12px;
    color: rgba(226, 234, 248, 0.78);
    padding: 5px 12px;
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.09);
  }
  .c-chip-light {
    font-size: 11.5px;
    color: rgba(58, 46, 68, 0.76);
    padding: 4px 10px;
    border-radius: 8px;
    background: rgba(40, 24, 48, 0.06);
  }
  .send-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .send-btn-sm {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* Scene strip at bottom left */
  .scene-strip {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: nowrap;
  }
  .sc-pill {
    font-size: 12.5px;
    font-weight: 500;
    padding: 7px 13px;
    border-radius: 999px;
    color: rgba(224, 234, 250, 0.78);
    background: rgba(255, 255, 255, 0.065);
    border: 1px solid rgba(255, 255, 255, 0.10);
    white-space: nowrap;
  }
  .sc-pill.active {
    color: #0e1422;
    background: ${leftAccent};
    border-color: ${leftAccent};
    font-weight: 700;
    box-shadow: 0 6px 18px -4px color-mix(in srgb, ${leftAccent} 55%, transparent);
  }

  /* Right column */
  .col-right {
    width: 44%;
    padding: 54px 52px 44px 36px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .editorial-card {
    padding: 26px 28px;
    border-radius: 24px;
    background: ${isDark ? 'rgba(255, 255, 255, 0.055)' : 'rgba(255, 255, 255, 0.86)'};
    border: 1px solid ${isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(218, 178, 202, 0.34)'};
    box-shadow: ${isDark ? '0 18px 40px rgba(0,0,0,0.32)' : '0 18px 40px -16px rgba(146, 98, 134, 0.18)'};
  }
  .ed-headline {
    font-size: 40px;
    font-weight: 800;
    line-height: 1.2;
    letter-spacing: -0.025em;
    color: ${isDark ? '#f5f7ff' : '#1b1d28'};
  }
  .ed-mark {
    display: inline-block;
    padding: 0 10px 2px;
    margin: 0 -4px;
    border-radius: 10px;
    background: ${
      isDark
        ? 'linear-gradient(90deg, rgba(132,184,255,0.28), rgba(226,154,206,0.28))'
        : 'linear-gradient(90deg, rgba(252,208,226,0.68), rgba(206,232,255,0.68))'
    };
  }
  .ed-desc {
    margin-top: 12px;
    font-size: 14.5px;
    line-height: 1.55;
    color: ${isDark ? 'rgba(216, 224, 246, 0.78)' : '#52576b'};
  }
  .ed-tags {
    margin-top: 14px;
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .ed-tag {
    font-size: 12px;
    font-weight: 600;
    padding: 5px 11px;
    border-radius: 999px;
    color: ${isDark ? '#d8e4ff' : '#7a3f5e'};
    background: ${isDark ? 'rgba(154, 188, 255, 0.14)' : 'rgba(232, 148, 184, 0.15)'};
  }

  .right-composer-wrap {
    position: relative;
    margin-top: 20px;
  }

  /* Bottom-right 3 pixel companions dock */
  .pet-dock {
    padding: 14px 18px;
    border-radius: 20px;
    background: ${isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.92)'};
    border: 1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(198, 206, 226, 0.55)'};
    box-shadow: ${isDark ? '0 14px 32px rgba(0,0,0,0.34)' : '0 14px 32px -12px rgba(42, 56, 92, 0.16)'};
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .pet-dock-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .pet-dock-title {
    font-size: 14px;
    font-weight: 700;
    color: ${isDark ? '#f2f5ff' : '#1e2230'};
  }
  .pet-dock-sub {
    font-size: 11.5px;
    color: ${isDark ? 'rgba(204, 214, 238, 0.68)' : '#687085'};
  }
  .pet-trio {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .pet-box {
    width: 62px;
    height: 48px;
    border-radius: 13px;
    background: ${isDark ? 'rgba(255,255,255,0.06)' : '#f4f6fb'};
    border: 1px solid ${isDark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.06)'};
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .pet-box img {
    width: 48px;
    height: 36px;
    image-rendering: pixelated;
  }
</style>
</head>
<body>
  <div class="bg-left"></div>
  <div class="left-dots"></div>
  <div class="bg-right"></div>
  <div class="slash-glow"></div>

  <div class="stage">
    <div class="col-left">
      <div class="brand-row">
        <div class="brand-badge">
          <img src="${foxReady}" alt="fox" />
        </div>
        <div class="brand-titles">
          <div class="brand-main">
            <span class="brand-zh">灵框 · 输入框美化</span>
            <span class="brand-en">Composer Aura</span>
          </div>
          <div class="brand-sub">只装点 Kettu 底部输入框 · 侧边栏与消息区保持原貌</div>
        </div>
      </div>

      <div class="mini-window">
        <div class="mw-top">
          <div class="mw-dots"><span></span><span></span><span></span></div>
          <span class="mw-pill">${leftTag}</span>
        </div>
        <div class="mw-msg">原生界面原样不动，只有手边的输入框亮起来</div>
        <div class="mw-bar w1"></div>
        <div class="mw-bar w2"></div>
      </div>

      <div class="hero-wrap">
        <div class="composer-shell">
          ${leftPart ? `<div class="perim-top" style="background-image:url('${leftPart}')"></div><div class="perim-ring" style="background-image:url('${leftPart}')"></div>` : ''}
          ${leftBeam ? `<div class="beam-bloom" style="background:${leftBeam}"></div><div class="beam-ring" style="background:${leftBeam}"></div>` : ''}
          ${leftCap ? `<img class="perim-cap" src="${leftCap}" />` : ''}
          <div class="composer-card dark-card">
            ${leftBg ? `<img class="bg-img" src="${leftBg}" /><div class="bg-scrim-dark"></div>` : ''}
            ${leftAmbient ? `<div class="inner-ambient" style="background-image:url('${leftAmbient}')"></div>` : ''}
            ${leftSprite ? `<img class="pixel-pet-hero" src="${leftSprite}" />` : ''}
            <div class="c-body">
              <div class="c-title-dark">${leftPrompt}</div>
              <div class="c-sub-dark">${leftSub}</div>
            </div>
            <div class="c-bar">
              <div class="c-chips">
                <div class="c-chip-dark">+ 添加</div>
                <div class="c-chip-dark">自动</div>
              </div>
              <div class="send-btn" style="background:${leftAccent};color:${leftSendFg};box-shadow:0 0 0 5px color-mix(in srgb, ${leftAccent} 22%, transparent);">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="scene-strip">
        ${scenes.map((s) => `<span class="sc-pill${s.active ? ' active' : ''}">${s.icon} ${s.name}</span>`).join('')}
      </div>
    </div>

    <div class="col-right">
      <div class="editorial-card">
        <div class="ed-headline">
          四季入框，<br/><span class="ed-mark">其余留白。</span>
        </div>
        <div class="ed-desc">
          内置 6 套精选场景与四季画卷底纹。<br/>底纹、动效、流光、小宠，每一层都能随时混搭。
        </div>
        <div class="ed-tags">
          <span class="ed-tag">浅色 & 深色双模</span>
          <span class="ed-tag">无脚本 · 纯离线</span>
          <span class="ed-tag">即时预览</span>
        </div>
      </div>

      <div class="right-composer-wrap">
        <div class="composer-shell">
          ${rightPart ? `<div class="perim-top" style="left:4px;right:4px;background-image:url('${rightPart}')"></div>` : ''}
          ${rightBeam ? `<div class="beam-bloom" style="background:${rightBeam};opacity:${isDark ? 0.36 : 0.24}"></div><div class="beam-ring" style="background:${rightBeam}"></div>` : ''}
          ${rightCap ? `<img class="perim-cap" src="${rightCap}" style="top:-14px;height:24px;" />` : ''}
          <div class="composer-card ${isDark ? 'dark-sub-card' : 'light-card'}">
            ${rightBg ? `<img class="bg-img" src="${rightBg}" /><div class="${isDark ? 'bg-scrim-dark' : 'bg-scrim-light'}"></div>` : ''}
            ${rightAmbient ? `<div class="inner-ambient" style="background-image:url('${rightAmbient}')"></div>` : ''}
            ${rightSprite ? `<img class="pixel-pet-sm" src="${rightSprite}" />` : ''}
            <div class="c-body" style="padding-right:${rightSprite ? '66px' : '12px'}">
              <div class="${isDark ? 'c-title-dark' : 'c-title-light'}" style="font-size:16px">${rightPrompt}</div>
              <div class="${isDark ? 'c-sub-dark' : 'c-sub-light'}">${rightSub}</div>
            </div>
            <div class="c-bar">
              <div class="c-chips">
                <div class="${isDark ? 'c-chip-dark' : 'c-chip-light'}">+ 添加</div>
                <div class="${isDark ? 'c-chip-dark' : 'c-chip-light'}">${isDark ? '深色模式' : '浅色模式'}</div>
              </div>
              <div class="send-btn-sm" style="background:${rightAccent};color:${rightSendFg};box-shadow:0 0 0 4px color-mix(in srgb, ${rightAccent} 20%, transparent);">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="pet-dock">
        <div class="pet-dock-info">
          <div class="pet-dock-title">3 只像素小宠随状态联动</div>
          <div class="pet-dock-sub">小狐狸 · 三花猫 · 小云宝</div>
        </div>
        <div class="pet-trio">
          <div class="pet-box"><img src="${foxWork}" alt="fox" /></div>
          <div class="pet-box"><img src="${catReady}" alt="cat" /></div>
          <div class="pet-box"><img src="${cloudReady}" alt="cloud" /></div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildPresetPreviewHtml(preset, mode, themeOutDir) {
  const isDark = mode === 'dark';
  const accent = isDark ? preset.previewMeta.accentDark : preset.previewMeta.accentLight;
  const appBg = isDark ? '#151820' : '#f7f9fc';
  const sideBg = isDark ? '#101218' : '#eef1f6';
  const composerBg = isDark ? '#212530' : '#ffffff';
  const textPrimary = isDark ? '#edf0f7' : '#181c24';
  const textMuted = isDark ? '#8e97a8' : '#646d7e';
  const borderSubtle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const bubbleBg = isDark ? '#252a36' : '#e8edf5';
  const sendFg = isDark ? '#14171c' : '#ffffff';
  const radius = preset.defaultShape === 'crisp' ? 12 : preset.defaultShape === 'capsule' ? 22 : 18;

  const bgRel = isDark ? preset.previewMeta.bgDarkRel : preset.previewMeta.bgLightRel;
  const bgDataUri = bgRel && themeOutDir ? fileToDataUri(path.join(themeOutDir, bgRel)) : null;

  const ambientId = preset.previewMeta.ambientId;
  const innerTileUri =
    ambientId && ambientId !== 'none' && themeOutDir
      ? fileToDataUri(path.join(themeOutDir, 'assets', 'ambient', `inner-${ambientId}-${mode}.svg`))
      : null;

  const beamGrad = beamGradientFor(preset.previewMeta.beamStyle, isDark);

  const compId = preset.previewMeta.pixelCompanion;
  const idleUri = compId ? loadSpriteDataUri(themeOutDir, compId, 'idle') : null;
  const typingUri = compId ? loadSpriteDataUri(themeOutDir, compId, 'typing') || idleUri : null;
  const workUri = compId ? loadSpriteDataUri(themeOutDir, compId, 'working') || typingUri || idleUri : null;
  const inlineSpriteUri = workUri || idleUri || null;

  const perimeterId = preset.previewMeta.perimeterId;
  const perimCapUri =
    perimeterId && perimeterId !== 'none' && themeOutDir
      ? fileToDataUri(path.join(themeOutDir, 'assets', 'perimeter', `cap-${perimeterId}-${mode}.svg`))
      : null;
  const perimPartUri =
    perimeterId && perimeterId !== 'none' && themeOutDir
      ? fileToDataUri(path.join(themeOutDir, 'assets', 'perimeter', `particles-${perimeterId}-${mode}.svg`))
      : null;

  const layerBadgesHtml = compId && idleUri
    ? `<div class="sprite-strip">
        <div class="sp-chip"><img src="${idleUri}" /><span>空闲打盹</span></div>
        <div class="sp-chip"><img src="${typingUri}" /><span>输入竖耳</span></div>
        <div class="sp-chip lit"><img src="${workUri}" /><span>工作中</span></div>
      </div>`
    : `<div class="state-tags">
        <span class="lit">只美化输入框</span>
        <span class="lit">浅色 & 深色双模</span>
        <span class="lit">随对话状态呼吸</span>
      </div>`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 960px; height: 540px; overflow: hidden;
    font-family: "PingFang SC", "Microsoft YaHei UI", "Segoe UI", system-ui, sans-serif;
    background: ${appBg}; color: ${textPrimary};
    display: flex;
  }
  .sidebar {
    width: 196px; height: 100%; background: ${sideBg};
    border-right: 1px solid ${borderSubtle};
    padding: 24px 16px; display: flex; flex-direction: column; gap: 12px;
  }
  .dot-row { display: flex; gap: 7px; margin-bottom: 14px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: ${isDark ? '#32353d' : '#d5dae4'}; }
  .s-item { height: 28px; border-radius: 7px; background: ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.045)'}; }
  .s-item.active { background: ${isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.08)'}; }
  .s-item.short { width: 72%; }
  .main {
    flex: 1; display: flex; flex-direction: column; justify-content: space-between;
    padding: 26px 44px 36px; position: relative;
  }
  .header-row { display: flex; align-items: center; justify-content: space-between; }
  .preset-title { font-size: 22px; font-weight: 700; letter-spacing: -0.01em; }
  .preset-pill {
    font-size: 12px; font-weight: 600; padding: 5px 13px; border-radius: 999px;
    color: ${accent};
    background: color-mix(in srgb, ${accent} 13%, transparent);
    border: 1px solid color-mix(in srgb, ${accent} 28%, transparent);
  }
  .thread-mock { display: flex; flex-direction: column; gap: 12px; margin: 10px 0 14px; }
  .user-bubble {
    align-self: flex-end; background: ${bubbleBg}; color: ${textPrimary};
    padding: 9px 15px; border-radius: 14px; font-size: 13px; opacity: 0.92;
  }
  .agent-lines { display: flex; flex-direction: column; gap: 8px; max-width: 460px; opacity: 0.68; }
  .line { height: 8px; border-radius: 5px; background: ${isDark ? '#343842' : '#dde2ec'}; }
  .line.w1 { width: 88%; } .line.w2 { width: 68%; }
  .composer-wrap { position: relative; }
  .state-tags { display: flex; gap: 8px; margin-bottom: 24px; font-size: 11.5px; color: ${textMuted}; flex-wrap: wrap; }
  .state-tags span { padding: 4px 10px; border-radius: 7px; background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.045)'}; }
  .state-tags span.lit { color: ${accent}; background: color-mix(in srgb, ${accent} 14%, transparent); }
  .sprite-strip { display: flex; gap: 10px; margin-bottom: 24px; }
  .sp-chip {
    display: flex; align-items: center; gap: 6px; padding: 3px 10px 3px 6px; border-radius: 999px;
    font-size: 11px; color: ${textMuted};
    background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.045)'};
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
    background: ${beamGrad}; filter: blur(14px); opacity: ${isDark ? 0.32 : 0.24}; z-index: 0;
  }
  .beam-ring {
    position: absolute; inset: 0; padding: 2px; border-radius: ${radius}px;
    background: ${beamGrad}; z-index: 5; pointer-events: none;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
  }` : ''}
  .composer {
    position: relative; z-index: 2; height: 156px;
    background: ${composerBg}; border-radius: ${radius}px;
    border: 1px solid ${beamGrad ? 'transparent' : `color-mix(in srgb, ${accent} 36%, ${borderSubtle})`};
    box-shadow: 0 14px 32px -12px ${isDark ? 'rgba(0,0,0,0.58)' : 'rgba(15,23,42,0.14)'};
    padding: 18px 20px 14px;
    display: flex; flex-direction: column; justify-content: space-between;
    overflow: hidden;
  }
  .bg-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
  .bg-scrim { position: absolute; inset: 0; z-index: 1; background: ${isDark ? 'rgba(26,29,37,0.64)' : 'rgba(255,255,255,0.54)'}; }
  ${innerTileUri ? `
  .inner-ambient {
    position: absolute; inset: 0; z-index: 2; pointer-events: none;
    background-image: url('${innerTileUri}'); background-size: 230px 134px; background-repeat: repeat;
  }` : ''}
  .pixel-pet { position: absolute; top: 12px; right: 16px; width: 52px; height: 39px; z-index: 6; image-rendering: pixelated; }
  .composer-text { position: relative; z-index: 4; font-size: 15px; font-weight: 500; color: ${textPrimary}; line-height: 1.5; padding-right: 64px; }
  .composer-sub { color: ${textMuted}; font-size: 12px; margin-top: 5px; }
  .composer-bar { position: relative; z-index: 4; display: flex; align-items: center; justify-content: space-between; }
  .chips { display: flex; gap: 8px; }
  .chip {
    font-size: 11.5px; color: ${textMuted}; padding: 4px 10px; border-radius: 8px;
    background: ${isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.05)'};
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
      <div class="user-bubble">只装点底部输入框，其余界面保持 Kettu 原貌</div>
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
            <div class="composer-text">让 Kettu 的输入框，多一角小风景</div>
            <div class="composer-sub">支持在主题定制页随时调整小宠、框外装饰与动效节奏</div>
          </div>
          <div class="composer-bar">
            <div class="chips">
              <div class="chip">+ 附件</div>
              <div class="chip">自动</div>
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
  const isPoster = Boolean(preset.studio);
  const winSize = isPoster ? '1280,720' : '960,540';

  try {
    for (const mode of ['light', 'dark']) {
      const htmlPath = path.join(tmpDir, `${preset.slug}-${mode}.html`);
      const outPng = path.join(assetsDir, `preview-${mode}.png`);
      const html = isPoster
        ? buildStudioPosterHtml(mode, themeOutDir)
        : buildPresetPreviewHtml(preset, mode, themeOutDir);
      fs.writeFileSync(htmlPath, html, 'utf8');
      const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
      execFileSync(
        browser,
        [
          '--headless=new',
          '--disable-gpu',
          '--hide-scrollbars',
          '--no-first-run',
          '--force-device-scale-factor=1',
          `--window-size=${winSize}`,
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
