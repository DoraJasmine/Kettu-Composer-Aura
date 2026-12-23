/**
 * Animated SVG Composer Mock-up for the Kettu Side-Panel Toolkit (v0.1.2)
 *
 * Kettu's `detail` view renders fenced ```svg blocks as native `data:image/svg+xml` images,
 * where Chromium runs inline CSS `@keyframes` at 60fps with zero JavaScript (no <script> ever).
 * Draws a faithful, uncluttered mock-up of the real Kettu composer card — placeholder line,
 * bottom toolbar (attach button, model chip, send/stop button), soft drop shadow — and layers:
 *   - Layer ② Inner Ambient (`innerAmbient`), clipped inside the card
 *   - Layer ③ 4-State Border Beam (`borderStyle`), accelerating in the Working state
 *   - Layer ⑤ Outer Perimeter Cap & Particles (`perimeterStyle`)
 *   - Accent Hue, Motion Tempo (`serene`/`calm`/`lively`/`still`), Intensity (`subtle`/`balanced`/`vivid`)
 *   - Dark/Light canvas & Idle/Working states (typing dots + stop button while working)
 * All state captions live in the view's badges, so the picture itself carries no cramped text.
 */

const CA_FONT = "-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',system-ui,sans-serif";

/** Composer card geometry shared by every layer (the effect group is shifted +2px on Y). */
const CA_CARD = { x: 26, y: 44, w: 308, h: 80, rx: 18 };

function escapeXmlText(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolvePreviewAccent(accentSource, isDark) {
  const palette = {
    theme: isDark ? ['#818cf8', '#38bdf8'] : ['#4f46e5', '#0284c7'],
    'ice-blue': isDark ? ['#8ec6fc', '#bae6fd'] : ['#2b6cb0', '#60a5fa'],
    'sakura-mauve': isDark ? ['#f2a8c2', '#fbcfe8'] : ['#a8557c', '#e88fb4'],
    'rain-teal': isDark ? ['#7ec4e2', '#99f6e4'] : ['#2d6278', '#38bdf8'],
    'firefly-amber': isDark ? ['#f0c458', '#fde68a'] : ['#b7791f', '#f59e0b'],
    'aurora-indigo': isDark ? ['#a4b2ff', '#5eead4'] : ['#4b55b8', '#0ea5e9']
  };
  return palette[accentSource] || palette.theme;
}

function buildAmbientMarkup(effect, accent, op, still, isDark) {
  const anim = (cls) => (still ? '' : ` class="${cls}"`);
  const snow = isDark ? ['#ffffff', '#e0f2fe'] : ['#93c5fd', '#bfdbfe'];
  if (effect === 'snowfall') {
    return (
      `<g clip-path="url(#ca-in)" opacity="${op}">` +
      `<g${anim('ca-fall')}>` +
      `<circle cx="62" cy="54" r="1.8" fill="${snow[0]}"></circle>` +
      `<circle cx="118" cy="76" r="1.4" fill="${snow[1]}"></circle>` +
      `<circle cx="176" cy="52" r="2" fill="${snow[0]}"></circle>` +
      `<circle cx="238" cy="70" r="1.5" fill="${snow[1]}"></circle>` +
      `<circle cx="294" cy="56" r="1.8" fill="${snow[0]}"></circle>` +
      `<circle cx="92" cy="98" r="1.3" fill="${snow[0]}"></circle>` +
      `<circle cx="210" cy="94" r="1.7" fill="${snow[1]}"></circle>` +
      `<circle cx="268" cy="104" r="1.2" fill="${snow[0]}"></circle>` +
      `</g></g>`
    );
  }
  if (effect === 'sakura-fall') {
    return (
      `<g clip-path="url(#ca-in)" opacity="${op}">` +
      `<g${anim('ca-drift')}>` +
      `<ellipse cx="68" cy="58" rx="4" ry="2" transform="rotate(-24 68 58)" fill="#f9a8d4"></ellipse>` +
      `<ellipse cx="146" cy="80" rx="3.4" ry="1.7" transform="rotate(18 146 80)" fill="#fbcfe8"></ellipse>` +
      `<ellipse cx="222" cy="56" rx="4.2" ry="2.1" transform="rotate(-16 222 56)" fill="#f472b6"></ellipse>` +
      `<ellipse cx="286" cy="82" rx="3.5" ry="1.8" transform="rotate(28 286 82)" fill="#fbcfe8"></ellipse>` +
      `<ellipse cx="108" cy="100" rx="3.2" ry="1.6" transform="rotate(-32 108 100)" fill="#f9a8d4"></ellipse>` +
      `</g></g>`
    );
  }
  if (effect === 'rain-drops') {
    return (
      `<g clip-path="url(#ca-in)" opacity="${op}" stroke="#7dd3fc" stroke-width="1.2" stroke-linecap="round">` +
      `<g${anim('ca-rain')}>` +
      `<line x1="68" y1="48" x2="62" y2="64"></line>` +
      `<line x1="124" y1="62" x2="118" y2="78"></line>` +
      `<line x1="184" y1="50" x2="178" y2="66"></line>` +
      `<line x1="244" y1="66" x2="238" y2="82"></line>` +
      `<line x1="296" y1="52" x2="290" y2="68"></line>` +
      `<line x1="152" y1="88" x2="146" y2="104"></line>` +
      `</g></g>`
    );
  }
  if (effect === 'pixel-rain') {
    return (
      `<g clip-path="url(#ca-in)" opacity="${op}" fill="#7ec4e2">` +
      `<g${anim('ca-fall')}>` +
      `<rect x="66" y="52" width="2.5" height="6"></rect>` +
      `<rect x="128" y="72" width="2.5" height="5"></rect>` +
      `<rect x="190" y="50" width="2.5" height="7"></rect>` +
      `<rect x="252" y="68" width="2.5" height="5"></rect>` +
      `<rect x="298" y="54" width="2.5" height="6"></rect>` +
      `<rect x="96" y="90" width="2.5" height="5"></rect>` +
      `<rect x="226" y="96" width="2.5" height="5"></rect>` +
      `</g></g>`
    );
  }
  if (effect === 'firefly-glow') {
    return (
      `<g clip-path="url(#ca-in)" opacity="${op}">` +
      `<g${anim('ca-pulse')}>` +
      `<circle cx="76" cy="64" r="5" fill="#fde68a" opacity="0.28"></circle><circle cx="76" cy="64" r="2" fill="#fef08a"></circle>` +
      `<circle cx="172" cy="90" r="6" fill="#fbbf24" opacity="0.24"></circle><circle cx="172" cy="90" r="2.2" fill="#fef9c3"></circle>` +
      `<circle cx="266" cy="60" r="5.5" fill="#fde68a" opacity="0.26"></circle><circle cx="266" cy="60" r="2" fill="#fef08a"></circle>` +
      `<circle cx="122" cy="54" r="4" fill="#fbbf24" opacity="0.22"></circle><circle cx="122" cy="54" r="1.5" fill="#fef9c3"></circle>` +
      `</g></g>`
    );
  }
  if (effect === 'aurora-flow') {
    const mist = (op * (isDark ? 0.34 : 0.26)).toFixed(2);
    return (
      `<g clip-path="url(#ca-in)" opacity="${mist}">` +
      `<ellipse${anim('ca-pulse')} cx="170" cy="108" rx="150" ry="18" fill="url(#ca-aur)"></ellipse>` +
      `<ellipse${anim('ca-drift')} cx="250" cy="52" rx="90" ry="10" fill="${accent[1]}" opacity="0.6"></ellipse>` +
      `</g>`
    );
  }
  if (effect === 'starlight') {
    return (
      `<g clip-path="url(#ca-in)" opacity="${op}" fill="${isDark ? '#e2e8f0' : '#94a3b8'}">` +
      `<g${anim('ca-pulse')}>` +
      `<path d="M72 56l1.5 3.5L77 61l-3.5 1.5L72 66l-1.5-3.5L67 61l3.5-1.5z"></path>` +
      `<path d="M188 52l1.2 2.8L192 56l-2.8 1.2L188 60l-1.2-2.8L184 56l2.8-1.2z"></path>` +
      `<path d="M276 70l1.6 3.6L281 75l-3.6 1.6L276 80l-1.6-3.6L271 75l3.6-1.6z"></path>` +
      `<circle cx="132" cy="90" r="1.5"></circle><circle cx="234" cy="60" r="1.3"></circle>` +
      `</g></g>`
    );
  }
  return '';
}

function buildBorderMarkup(borderStyle, isDark, isWorking, still) {
  const { x, y, w, h, rx } = CA_CARD;
  const frame = `x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none"`;
  const baseStroke = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.26)';
  if (borderStyle === 'none') {
    return `<rect ${frame} stroke="${baseStroke}" stroke-width="1.2"></rect>`;
  }
  if (borderStyle === 'rail') {
    const cls = still ? '' : ' class="ca-rail"';
    return (
      `<rect ${frame} stroke="${baseStroke}" stroke-width="1.2"></rect>` +
      `<line x1="${x + 24}" y1="${y}" x2="${x + w - 24}" y2="${y}" stroke="url(#ca-bdr)" stroke-width="${isWorking ? '2.8' : '2.2'}" stroke-linecap="round" stroke-dasharray="110 210"${cls}></line>`
    );
  }
  const dash = borderStyle === 'comet-dual' ? '84 260' : borderStyle === 'firefly-amber' ? '150 190' : '220 120';
  const sw = isWorking ? '2.6' : '2';
  const glowOp = isWorking ? '0.45' : '0.26';
  const cls = still ? '' : ' class="ca-beam"';
  return (
    `<rect ${frame} stroke="${baseStroke}" stroke-width="1"></rect>` +
    `<rect ${frame} stroke="url(#ca-bdr)" stroke-width="6" opacity="${glowOp}" stroke-dasharray="${dash}"${cls}></rect>` +
    `<rect ${frame} stroke="url(#ca-bdr)" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${dash}"${cls}></rect>`
  );
}

function buildBorderGradient(borderStyle, accent) {
  const grad = (stops, x2 = '1', y2 = '1') =>
    `<linearGradient id="ca-bdr" x1="0" y1="0" x2="${x2}" y2="${y2}">` +
    stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"></stop>`).join('') +
    `</linearGradient>`;
  if (borderStyle === 'antigravity') {
    return grad([['0%', '#4285f4'], ['35%', '#9b72cb'], ['70%', '#d96570'], ['100%', '#f4b400']]);
  }
  if (borderStyle === 'silk') {
    return grad([['0%', '#f2a8c2'], ['50%', '#c4b5fd'], ['100%', '#93c5fd']], '1', '0');
  }
  if (borderStyle === 'firefly-amber') {
    return grad([['0%', '#f59e0b'], ['50%', '#fef08a'], ['100%', '#d97706']], '1', '0');
  }
  return grad([['0%', accent[0]], ['50%', accent[1]], ['100%', accent[0]]]);
}

function buildPerimeterMarkup(perimeterStyle, op, still, isDark) {
  const anim = (cls) => (still ? '' : ` class="${cls}"`);
  if (perimeterStyle === 'snow-crown') {
    const crownFill = isDark ? '#f8fafc' : '#ffffff';
    const crownEdge = isDark ? 'none' : 'rgba(96,165,250,0.55)';
    const flake = isDark ? ['#e0f2fe', '#fff'] : ['#93c5fd', '#bfdbfe'];
    return (
      `<g opacity="${op}">` +
      `<path d="M44 43 Q74 34 108 40 T178 38 T252 40 T316 43 L316 45 L44 45 Z" fill="${crownFill}" stroke="${crownEdge}" stroke-width="0.8" opacity="0.95"></path>` +
      `<path d="M62 43 Q70 49 76 43 M154 43 Q162 50 170 43 M258 43 Q264 48 270 43" fill="${isDark ? '#e0f2fe' : '#dbeafe'}" opacity="0.85"></path>` +
      `<g${anim('ca-fall')}>` +
      `<circle cx="52" cy="22" r="1.8" fill="${flake[0]}"></circle><circle cx="142" cy="18" r="1.5" fill="${flake[1]}"></circle>` +
      `<circle cx="242" cy="20" r="2" fill="${flake[0]}"></circle><circle cx="322" cy="26" r="1.5" fill="${flake[1]}"></circle>` +
      `<circle cx="13" cy="76" r="1.6" fill="${flake[0]}"></circle><circle cx="347" cy="86" r="1.6" fill="${flake[1]}"></circle>` +
      `</g></g>`
    );
  }
  if (perimeterStyle === 'sakura-eave') {
    return (
      `<g opacity="${op}">` +
      `<ellipse cx="78" cy="40" rx="8" ry="3.5" fill="#f9a8d4" opacity="0.88"></ellipse>` +
      `<ellipse cx="94" cy="42" rx="6" ry="2.8" fill="#fbcfe8" opacity="0.92"></ellipse>` +
      `<ellipse cx="268" cy="40" rx="9" ry="3.6" fill="#f9a8d4" opacity="0.85"></ellipse>` +
      `<ellipse cx="284" cy="42" rx="6" ry="2.8" fill="#f472b6" opacity="0.82"></ellipse>` +
      `<g${anim('ca-drift')}>` +
      `<ellipse cx="44" cy="22" rx="3.8" ry="1.9" transform="rotate(-25 44 22)" fill="#f9a8d4"></ellipse>` +
      `<ellipse cx="182" cy="18" rx="3.4" ry="1.7" transform="rotate(20 182 18)" fill="#fbcfe8"></ellipse>` +
      `<ellipse cx="324" cy="24" rx="3.6" ry="1.8" transform="rotate(-18 324 24)" fill="#f472b6"></ellipse>` +
      `<ellipse cx="13" cy="84" rx="3.2" ry="1.6" transform="rotate(30 13 84)" fill="#f9a8d4"></ellipse>` +
      `</g></g>`
    );
  }
  if (perimeterStyle === 'firefly-surround') {
    const fly = (cx, cy, r, halo, core) =>
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${halo}" opacity="0.28"></circle>` +
      `<circle cx="${cx}" cy="${cy}" r="${(r * 0.4).toFixed(1)}" fill="${core}"></circle>`;
    return (
      `<g opacity="${op}"${anim('ca-pulse')}>` +
      fly(48, 22, 5, '#fbbf24', '#fef08a') +
      fly(192, 18, 4.5, '#fde68a', '#fef9c3') +
      fly(326, 26, 5, '#fbbf24', '#fef08a') +
      fly(13, 80, 4.5, '#fde68a', '#fef9c3') +
      fly(347, 74, 4.5, '#fbbf24', '#fef08a') +
      fly(144, 134, 4, '#fde68a', '#fef9c3') +
      `</g>`
    );
  }
  if (perimeterStyle === 'rain-eave') {
    return (
      `<g opacity="${op}">` +
      `<path d="M56 42 Q60 51 64 42 M148 42 Q151 49 154 42 M262 42 Q266 51 270 42" fill="#7dd3fc" opacity="0.88"></path>` +
      `<g${anim('ca-rain')} stroke="#7dd3fc" stroke-width="1.2" stroke-linecap="round">` +
      `<line x1="46" y1="14" x2="41" y2="26"></line><line x1="164" y1="12" x2="159" y2="24"></line>` +
      `<line x1="296" y1="14" x2="291" y2="26"></line><line x1="15" y1="70" x2="10" y2="82"></line>` +
      `<line x1="349" y1="68" x2="344" y2="80"></line>` +
      `</g></g>`
    );
  }
  if (perimeterStyle === 'stardust-orbit') {
    return (
      `<g opacity="${op}"${anim('ca-pulse')} fill="#c7d2fe">` +
      `<path d="M56 20l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z"></path>` +
      `<path d="M308 18l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z"></path>` +
      `<circle cx="176" cy="18" r="1.6"></circle><circle cx="13" cy="76" r="1.8"></circle>` +
      `<circle cx="347" cy="84" r="1.8"></circle><circle cx="116" cy="134" r="1.4"></circle>` +
      `<circle cx="246" cy="134" r="1.6"></circle>` +
      `</g>`
    );
  }
  return '';
}

export function buildOverlayPreviewSvg(prefs, options = {}) {
  const isEn = Boolean(options.isEn);
  const isDark = (prefs.previewTheme || 'dark') !== 'light';
  const isWorking = (prefs.previewState || 'idle') === 'working';
  const still = prefs.motionTempo === 'still';
  const { x, y, w, h, rx } = CA_CARD;

  const tempoMul = prefs.motionTempo === 'lively' ? 0.65 : prefs.motionTempo === 'calm' ? 0.95 : 1.3;
  const beamSec = ((isWorking ? 2.4 : 4.6) * tempoMul).toFixed(2);
  const particleSec = (4.2 * tempoMul).toFixed(2);
  const pulseSec = (2.8 * tempoMul).toFixed(2);

  const op = prefs.intensity === 'subtle' ? 0.62 : prefs.intensity === 'vivid' ? 1 : 0.88;
  const accent = resolvePreviewAccent(prefs.accentSource, isDark);

  const bgCanvas = isDark ? '#10141d' : '#eef1f7';
  const cardFill = isDark ? '#1a2030' : '#ffffff';
  const textMuted = isDark ? '#8b98b2' : '#7b879c';
  const textChip = isDark ? '#a3afc6' : '#64748b';
  const chipBg = isDark ? 'rgba(148,163,184,0.13)' : 'rgba(15,23,42,0.055)';
  const shadowOp = isDark ? '0.45' : '0.10';

  const placeholder = isEn
    ? (isWorking ? 'Generating reply' : 'Message Kettu…')
    : (isWorking ? '正在生成回复' : '给 Kettu 发消息…');
  const dotsX = x + 18 + (isEn ? 98 : 76);

  const cssRules = still
    ? ''
    : `<style>` +
      `.ca-beam{animation:cab ${beamSec}s linear infinite}` +
      `.ca-rail{animation:car ${beamSec}s linear infinite}` +
      `.ca-fall{animation:caf ${particleSec}s linear infinite}` +
      `.ca-drift{animation:cad ${particleSec}s ease-in-out infinite}` +
      `.ca-rain{animation:cain ${(Number(particleSec) * 0.55).toFixed(2)}s linear infinite}` +
      `.ca-pulse{animation:cap ${pulseSec}s ease-in-out infinite}` +
      `.ca-dot{animation:cadt 1.2s ease-in-out infinite}` +
      `@keyframes cab{to{stroke-dashoffset:-340}}` +
      `@keyframes car{to{stroke-dashoffset:-320}}` +
      `@keyframes caf{0%{transform:translateY(-8px);opacity:.2}20%{opacity:1}80%{opacity:.95}100%{transform:translateY(14px);opacity:.15}}` +
      `@keyframes cad{0%,100%{transform:translate(0,0)}50%{transform:translate(6px,5px)}}` +
      `@keyframes cain{0%{transform:translate(3px,-6px);opacity:.2}20%{opacity:1}100%{transform:translate(-5px,10px);opacity:.15}}` +
      `@keyframes cap{0%,100%{opacity:.45}50%{opacity:1}}` +
      `@keyframes cadt{0%,100%{opacity:.25}50%{opacity:1}}` +
      `</style>`;

  const defs =
    `<defs>` +
    `<clipPath id="ca-in"><rect x="${x + 1}" y="${y - 1}" width="${w - 2}" height="${h - 2}" rx="${rx - 1}"></rect></clipPath>` +
    `<filter id="ca-sh" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="7"></feGaussianBlur></filter>` +
    `<radialGradient id="ca-glow" cx="50%" cy="0%" r="75%">` +
    `<stop offset="0%" stop-color="${accent[0]}" stop-opacity="${isDark ? '0.16' : '0.10'}"></stop>` +
    `<stop offset="100%" stop-color="${accent[0]}" stop-opacity="0"></stop>` +
    `</radialGradient>` +
    buildBorderGradient(prefs.borderStyle, accent) +
    `<linearGradient id="ca-aur" x1="0" y1="0" x2="1" y2="0">` +
    `<stop offset="0%" stop-color="${accent[0]}"></stop>` +
    `<stop offset="55%" stop-color="${accent[1]}"></stop>` +
    `<stop offset="100%" stop-color="#f472b6"></stop>` +
    `</linearGradient>` +
    `</defs>`;

  // Bottom toolbar, mirroring Kettu's composer: attach "+" · model chip · send (idle) / stop (working)
  const toolY = y + 60;
  const toolbar =
    `<circle cx="${x + 20}" cy="${toolY}" r="9" fill="${chipBg}"></circle>` +
    `<path d="M${x + 20} ${toolY - 4}v8M${x + 16} ${toolY}h8" stroke="${textChip}" stroke-width="1.4" stroke-linecap="round"></path>` +
    `<rect x="${x + 35}" y="${toolY - 8}" width="50" height="16" rx="8" fill="${chipBg}"></rect>` +
    `<circle cx="${x + 45}" cy="${toolY}" r="2.6" fill="${accent[0]}"></circle>` +
    `<text x="${x + 52}" y="${toolY + 3.2}" font-family="${CA_FONT}" font-size="9" fill="${textChip}">Auto</text>` +
    `<circle cx="${x + w - 22}" cy="${toolY}" r="11" fill="${accent[0]}"></circle>` +
    (isWorking
      ? `<rect x="${x + w - 25.5}" y="${toolY - 3.5}" width="7" height="7" rx="1.6" fill="#fff"></rect>`
      : `<path d="M${x + w - 22} ${toolY + 4.5}v-9M${x + w - 25.5} ${toolY - 1}l3.5-3.5 3.5 3.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path>`);

  const typingDots = isWorking
    ? [0, 1, 2]
        .map(
          (i) =>
            `<circle${still ? '' : ' class="ca-dot"'} cx="${dotsX + i * 6}" cy="${y + 22}" r="1.6" fill="${accent[0]}"` +
            `${still ? '' : ` style="animation-delay:${(i * 0.2).toFixed(1)}s"`}></circle>`
        )
        .join('')
    : '';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150" width="360" height="150">` +
    `<title>Composer Aura Preview</title>` +
    cssRules +
    defs +
    `<rect width="360" height="150" rx="14" fill="${bgCanvas}"></rect>` +
    `<rect width="360" height="150" rx="14" fill="url(#ca-glow)"></rect>` +
    `<rect x="${x + 6}" y="${y + 7}" width="${w - 12}" height="${h - 4}" rx="${rx}" fill="#000" opacity="${shadowOp}" filter="url(#ca-sh)"></rect>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${cardFill}"></rect>` +
    `<g transform="translate(0,2)">` +
    buildAmbientMarkup(prefs.innerAmbient, accent, op, still, isDark) +
    buildPerimeterMarkup(prefs.perimeterStyle, op, still, isDark) +
    `</g>` +
    buildBorderMarkup(prefs.borderStyle, isDark, isWorking, still) +
    `<text x="${x + 18}" y="${y + 26}" font-family="${CA_FONT}" font-size="12" fill="${textMuted}">${escapeXmlText(placeholder)}</text>` +
    typingDots +
    toolbar +
    `</svg>`
  );
}
