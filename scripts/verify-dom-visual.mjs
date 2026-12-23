/**
 * Real-Kettu-DOM Headless Chrome Visual Proof Harness (v6.0 — 5-Layer Orthogonal Architecture)
 *
 * Renders 4 flagship v6.0 experiences in Kettu's EXACT production composer DOM
 * (`[data-kettu-region="composer"] > .kettu-theme-bg + .ui-ccc > .ui-ccc__body > .ui-ccc__write + .ui-ccc__foot`)
 * so we can visually inspect every single layer at pixel accuracy:
 *  1. 冬日覆雪初霜 (Light Mode — Snowfield & Frost Static Backdrop + Inner Snowfall + Ice Crystal Beam + 3D Thick Snow Crown & Top/Side Falling Snowflakes!)
 *  2. 自由定制五层全开 (Dark Mode — Snowfield + Inner Snowfall + Working State Ice Beam + Coding Fox + 3D Snow Crown & Snowfall!)
 *  3. 春樱微风小云宝 (Light Mode — Sakura Wash + Inner Falling Petals + Morandi Silk Beam + Ready Cloudling + Sakura Eave & Drifting Petals)
 *  4. 夏夜流萤三花猫 (Dark Mode — Summer Meadow + Inner Fireflies + Amber Firefly Beam + Sleeping Calico Cat + 360° All-Around Orbiting Fireflies!)
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const pluginDir = path.join(projectRoot, 'dist', 'si-shi-aura');
const outPng = path.join(projectRoot, 'dist', 'visual-proof-v6-5layers.png');

function findBrowser() {
  const candidates = [
    process.env.CHROME,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function fileToDataUrl(absPath) {
  const ext = path.extname(absPath).toLowerCase();
  const mime = ext === '.svg' ? 'image/svg+xml' : ext === '.png' ? 'image/png' : 'image/gif';
  return `data:${mime};base64,${fs.readFileSync(absPath).toString('base64')}`;
}

function inlineThemeAssetUrls(css, themeDir) {
  return css.replace(/url\(['"](assets\/[^'"]+)['"]\)/g, (_m, rel) => {
    const abs = path.join(themeDir, rel);
    return `url('${fileToDataUrl(abs)}')`;
  });
}

function scopeCss(rawCss, scopeId, mode) {
  return rawCss
    .replace(/html\[data-theme='light'\]\s*/g, mode === 'light' ? `#${scopeId} ` : `#never-match `)
    .replace(/html\[data-theme='dark'\]\s*/g, mode === 'dark' ? `#${scopeId} ` : `#never-match `)
    .replace(/(^|[,\n{]\s*)\[data-kettu-region='composer'\]/g, `$1#${scopeId} [data-kettu-region='composer']`)
    .replace(/(^|[,\n{]\s*)\[data-kettu-slot='composer-send'\]/g, `$1#${scopeId} [data-kettu-slot='composer-send']`);
}

function buildHarnessHtml() {
  const tSnow = path.join(pluginDir, 'sh.kettu', 'themes', 'preset-winter-snow');
  const tStudio = path.join(pluginDir, 'sh.kettu', 'themes', 'composer-studio');
  const tSakura = path.join(pluginDir, 'sh.kettu', 'themes', 'preset-sakura-cloud');
  const tFirefly = path.join(pluginDir, 'sh.kettu', 'themes', 'preset-firefly-cat');

  const css1 = scopeCss(inlineThemeAssetUrls(fs.readFileSync(path.join(tSnow, 'theme.css'), 'utf8'), tSnow), 'p1', 'light');
  const css2 = scopeCss(inlineThemeAssetUrls(fs.readFileSync(path.join(tStudio, 'theme.css'), 'utf8'), tStudio), 'p2', 'dark');
  const css3 = scopeCss(inlineThemeAssetUrls(fs.readFileSync(path.join(tSakura, 'theme.css'), 'utf8'), tSakura), 'p3', 'light');
  const css4 = scopeCss(inlineThemeAssetUrls(fs.readFileSync(path.join(tFirefly, 'theme.css'), 'utf8'), tFirefly), 'p4', 'dark');

  const bg1 = fileToDataUrl(path.join(tSnow, 'assets/backgrounds/static-snowfield-frost-light.svg'));
  const bg2 = fileToDataUrl(path.join(tStudio, 'assets/backgrounds/static-snowfield-frost-dark.svg'));
  const bg3 = fileToDataUrl(path.join(tSakura, 'assets/backgrounds/static-sakura-mist-light.svg'));
  const bg4 = fileToDataUrl(path.join(tFirefly, 'assets/backgrounds/static-firefly-meadow-dark.svg'));

  const kettuBaseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --composer-shadow: 0 1px 1px rgb(0 0 0 / 1%);
      --composer-border-width: 0.75px;
      --composer-min: 56px;
      --motion-easing: cubic-bezier(0.22, 1, 0.36, 1);
      --composer-radius: 18px;
      --motion-scale: 1;
    }
    body {
      width: 1280px; height: 740px; overflow: hidden;
      font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      background: #111318;
      display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 2px;
    }
    .panel {
      position: relative; padding: 24px 36px 28px; display: flex; flex-direction: column; justify-content: space-between;
      overflow: hidden;
    }
    .panel-label { font-size: 13.5px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
    .panel-tag { font-size: 11px; padding: 3px 10px; border-radius: 999px; font-weight: 600; }
    .kettu-light {
      background: #ffffff; color: #181c24;
      --composer-bg: #ffffff; --composer-tray-bg: #f5f6f8; --composer-border: rgb(0 0 0 / 8%);
      --composer-send-bg: #2b6cb0; --composer-send-fg: #ffffff;
      --ui-ccc-card: #ffffff; --ui-ccc-tray: #f5f6f8;
    }
    .kettu-dark {
      background: #16181d; color: #eceef2;
      --composer-bg: #23262e; --composer-tray-bg: #1c1e25; --composer-border: rgb(255 255 255 / 10%);
      --composer-send-bg: #88c0ff; --composer-send-fg: #12161f;
      --ui-ccc-card: #23262e; --ui-ccc-tray: #1c1e25;
    }
    [data-kettu-region='composer'] { position: relative; isolation: isolate; margin-top: 24px; }
    .kettu-theme-bg { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; border-radius: var(--composer-radius); }
    .kettu-theme-bg__media, .kettu-theme-bg__overlay { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; object-fit: cover; }
    .ui-ccc { position: relative; width: 100%; }
    .ui-ccc__body { position: relative; border-radius: var(--composer-radius); background: var(--ui-ccc-tray); }
    .ui-ccc__write {
      position: relative; z-index: 2; padding: 15px 16px 12px; border-radius: var(--composer-radius);
      background: var(--ui-ccc-card); min-height: 118px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .ui-ccc__field { position: relative; }
    .ui-ccc__foot { padding: 7px 14px 8px; font-size: 11px; opacity: 0.72; display: flex; justify-content: space-between; }
    .prompt-text { font-size: 13.5px; line-height: 1.55; }
    .prompt-sub { font-size: 11.5px; opacity: 0.62; margin-top: 4px; }
    .tools-row { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
    .chips { display: flex; gap: 8px; font-size: 11px; opacity: 0.78; }
    .chip { padding: 3px 9px; border-radius: 7px; background: rgba(128,128,128,0.12); }
    [data-kettu-slot='composer-send'] {
      width: 30px; height: 30px; border-radius: 50%; border: 0;
      background: var(--composer-send-bg); color: var(--composer-send-fg);
      display: grid; place-items: center; font-weight: 700; font-size: 13px;
    }
    .mock-bubble { align-self: flex-end; padding: 7px 13px; border-radius: 12px; font-size: 12px; background: rgba(128,128,128,0.12); margin: 4px 0 8px; }
  `;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
${kettuBaseCss}
${css1}
${css2}
${css3}
${css4}
#p3 [data-kettu-region='composer'] .ui-ccc__write::before {
  background-image: url('${fileToDataUrl(path.join(tSakura, 'assets/sprites/cloud-ready.gif'))}');
}
</style>
</head>
<body>
  <div id="p1" class="panel kettu-light">
    <div class="panel-label">
      <span>1. 灵框 · 冬日覆雪初霜（浅色白底立体覆雪验收）</span>
      <span class="panel-tag" style="background:rgba(72,144,224,0.14);color:#2b6cb0;">①雪地底纹 + ②框内慢雪 + ③冰晶光 + ⑤立体顶雪&两侧落雪</span>
    </div>
    <div class="mock-bubble">彻底告别旧版细蓝线：厚实立体白雪压在框顶与圆角肩部，上方与左右两侧六角雪花飘落</div>
    <div data-kettu-region="composer">
      <div class="kettu-theme-bg">
        <img class="kettu-theme-bg__media" src="${bg1}" />
        <div class="kettu-theme-bg__overlay" style="background:#ffffff;opacity:0.58;"></div>
      </div>
      <div class="ui-ccc"><div class="ui-ccc__body">
        <div class="ui-ccc__write">
          <div class="ui-ccc__field">
            <div class="prompt-text">1.雪地冰晶静底 × 2.框内漫天飘雪 × 3.冰晶状态流光 × 5.框外立体覆雪落雪</div>
            <div class="prompt-sub">中央打字区依然清澈高对比，五层效果各司其职、互不遮挡</div>
          </div>
          <div class="tools-row">
            <div class="chips"><span class="chip">+</span><span class="chip">自动</span></div>
            <button data-kettu-slot="composer-send">↑</button>
          </div>
        </div>
        <div class="ui-ccc__foot"><span>Kettu-Composer-Aura</span><span>64 tok/s · 冬日覆雪初霜</span></div>
      </div></div>
    </div>
  </div>

  <div id="p2" class="panel kettu-dark">
    <div class="panel-label">
      <span>2. 灵框 · 自由定制（五层全开 · 深色 AI 工作态）</span>
      <span class="panel-tag" style="background:rgba(136,192,255,0.16);color:#9cd0ff;">@container style 五层零重载独立热切</span>
    </div>
    <div class="mock-bubble">在单一主题定制页内独立混搭 12底纹 × 8框内动态 × 7状态流光 × 4精灵 × 6外围粒子</div>
    <div data-kettu-region="composer">
      <div class="kettu-theme-bg">
        <img class="kettu-theme-bg__media" src="${bg2}" />
        <div class="kettu-theme-bg__overlay" style="background:#1e2026;opacity:0.68;"></div>
      </div>
      <div class="ui-ccc"><div class="ui-ccc__body">
        <div class="ui-ccc__write">
          <div class="ui-ccc__field">
            <div class="prompt-text">工作态 [data-stop]：边框流光自动高速流转，右上角小狐狸抱起电脑哒哒敲代码</div>
            <div class="prompt-sub">框顶立体白雪与两侧雪花同屏共存，零伪元素冲突</div>
          </div>
          <div class="tools-row">
            <div class="chips"><span class="chip">五层同时叠加</span><span class="chip">工作态联动</span></div>
            <button data-kettu-slot="composer-send" data-stop="true">■</button>
          </div>
        </div>
        <div class="ui-ccc__foot"><span>Kettu-Composer-Aura</span><span>灵框 · 自由定制（五层混搭）</span></div>
      </div></div>
    </div>
  </div>

  <div id="p3" class="panel kettu-light" style="--composer-send-bg:#c96888;">
    <div class="panel-label">
      <span>3. 灵框 · 春樱微风小云宝（浅色 · 待发态）</span>
      <span class="panel-tag" style="background:rgba(216,122,154,0.15);color:#b85878;">春樱覆檐 + 框内飘樱 + 莫兰迪丝带 + 云宝</span>
    </div>
    <div class="mock-bubble">框顶堆叠柔粉樱瓣与五瓣樱花，框外与框内双层花瓣随微风轻飘</div>
    <div data-kettu-region="composer">
      <div class="kettu-theme-bg">
        <img class="kettu-theme-bg__media" src="${bg3}" />
        <div class="kettu-theme-bg__overlay" style="background:#ffffff;opacity:0.58;"></div>
      </div>
      <div class="ui-ccc"><div class="ui-ccc__body">
        <div class="ui-ccc__write">
          <div class="ui-ccc__field">
            <div class="prompt-text">春樱粉雾花影静底叠加上框内动态落樱，小云宝绽放金色灵感星芒</div>
            <div class="prompt-sub">预制主题定制页干净纯粹，仅保留通透度、模糊度、节奏与圆角微调</div>
          </div>
          <div class="tools-row">
            <div class="chips"><span class="chip">春樱微风</span><span class="chip">像素小云宝</span></div>
            <button data-kettu-slot="composer-send">↑</button>
          </div>
        </div>
        <div class="ui-ccc__foot"><span>Kettu-Composer-Aura</span><span>春樱微风小云宝</span></div>
      </div></div>
    </div>
  </div>

  <div id="p4" class="panel kettu-dark" style="--composer-send-bg:#e6b84c;">
    <div class="panel-label">
      <span>4. 灵框 · 夏夜流萤三花猫（深色 · 360° 四周外围流萤）</span>
      <span class="panel-tag" style="background:rgba(242,202,88,0.16);color:#f4cf6a;">框外上·左·右·下 360° 萤火虫环绕</span>
    </div>
    <div class="mock-bubble">不只是上方！外围粒子层支持在输入框上、左、右、下四周 360° 悬浮游弋</div>
    <div data-kettu-region="composer">
      <div class="kettu-theme-bg">
        <img class="kettu-theme-bg__media" src="${bg4}" />
        <div class="kettu-theme-bg__overlay" style="background:#1e2026;opacity:0.68;"></div>
      </div>
      <div class="ui-ccc"><div class="ui-ccc__body">
        <div class="ui-ccc__write">
          <div class="ui-ccc__field">
            <div class="prompt-text">夏夜草木静底 + 框内浮光 + 琥珀流光环 + 蜷睡三花猫 + 框外四周萤火环绕</div>
            <div class="prompt-sub">空闲态三花小猫安心打盹，聚焦输入即刻睁眼关注光标</div>
          </div>
          <div class="tools-row">
            <div class="chips"><span class="chip">360° 外围流萤</span><span class="chip">像素三花猫</span></div>
            <button data-kettu-slot="composer-send">↑</button>
          </div>
        </div>
        <div class="ui-ccc__foot"><span>Kettu-Composer-Aura</span><span>夏夜流萤三花猫</span></div>
      </div></div>
    </div>
  </div>
</body>
</html>`;
}

function main() {
  const browser = findBrowser();
  if (!browser) throw new Error('Headless Chrome/Edge not found');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kettu-v6-proof-'));
  try {
    const htmlPath = path.join(tmpDir, 'proof.html');
    fs.writeFileSync(htmlPath, buildHarnessHtml(), 'utf8');
    execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--no-first-run',
        '--force-device-scale-factor=1',
        '--window-size=1280,740',
        `--screenshot=${outPng}`,
        `file:///${htmlPath.replace(/\\/g, '/')}`
      ],
      { stdio: 'pipe', timeout: 25000 }
    );
    console.log(`[verify-visual] Rendered 4-quadrant v6.0 5-layer visual proof -> ${outPng}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
