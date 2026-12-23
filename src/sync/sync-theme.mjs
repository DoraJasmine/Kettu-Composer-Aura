/**
 * Zero-Dependency Automatic Computer-Location Weather & Solar-Term Syncer
 * Auto-detects the PC's location via keyless get.geojs.io -> fetches Open-Meteo
 * live weather -> computes exact 24 Solar Term -> rebuilds dist/si-shi-aura.
 *
 * Usage:
 *   node src/sync/sync-theme.mjs              # Auto-locate this PC once
 *   node src/sync/sync-theme.mjs Shanghai     # Override with specific city
 *   node src/sync/sync-theme.mjs --watch      # Poll every 30 min, rebuild on change
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveSolarTermInfo } from '../runtime/modules/solar-term.mjs';
import { mapWmoCodeToLayer } from '../runtime/modules/weather.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..');

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function detectLocationAndWeather(cityOverride) {
  let lat;
  let lon;
  let placeLabel;

  if (cityOverride && cityOverride.toLowerCase() !== 'auto') {
    const geo = await fetchJson(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityOverride)}&count=1&language=zh&format=json`
    );
    const p = geo && Array.isArray(geo.results) ? geo.results[0] : null;
    if (!p) throw new Error(`未找到城市：${cityOverride}`);
    lat = p.latitude;
    lon = p.longitude;
    placeLabel = p.name;
  } else {
    const ipGeo = await fetchJson('https://get.geojs.io/v1/ip/geo.json');
    lat = Number(ipGeo.latitude);
    lon = Number(ipGeo.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('自动定位坐标无效');
    placeLabel = ipGeo.city || ipGeo.region || `${lat.toFixed(2)}°N,${lon.toFixed(2)}°E`;
  }

  const wx = await fetchJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`
  );
  const cur = wx && wx.current ? wx.current : null;
  if (!cur) throw new Error('天气接口缺少 current 字段');
  const layer = mapWmoCodeToLayer(cur.weather_code);
  return {
    placeLabel,
    temp: Math.round(cur.temperature_2m),
    weatherId: layer.id,
    weatherZh: layer.zh
  };
}

let lastSignature = null;

async function syncOnce(cityArg) {
  const solar = resolveSolarTermInfo(new Date());
  let weatherId = 'cloudy';
  let summary = '离线默认（云霭）';

  try {
    const res = await detectLocationAndWeather(cityArg);
    weatherId = res.weatherId;
    summary = `${res.placeLabel} · ${res.weatherZh} ${res.temp}°C`;
  } catch (err) {
    console.warn(`[sync-theme] 自动定位/天气拉取失败，已安全降级：${err.message}`);
  }

  const sig = `${solar.term.id}:${weatherId}`;
  console.log(`[sync-theme] 节气：${solar.term.zh}（${solar.term.colorName}，${solar.pentadLabel}）| 实时天象：${summary}`);

  if (sig === lastSignature) {
    console.log('[sync-theme] 天象与节气未变化，跳过重复构建。');
    return;
  }
  lastSignature = sig;

  execFileSync(
    process.execPath,
    [path.join(projectRoot, 'scripts', 'build.mjs'), `--solar=${solar.term.id}`, `--weather=${weatherId}`],
    { stdio: 'inherit', cwd: projectRoot }
  );
}

async function main() {
  const args = process.argv.slice(2);
  const watchMode = args.includes('--watch');
  const cityArg = args.find((a) => !a.startsWith('--')) || 'auto';

  await syncOnce(cityArg);
  if (watchMode) {
    console.log('[sync-theme] 已进入后台自动巡检模式（每 30 分钟按电脑位置同步天气与节气）...');
    setInterval(() => {
      void syncOnce(cityArg).catch((e) => console.warn('[sync-theme] 巡检失败：', e.message));
    }, 30 * 60 * 1000);
  }
}

main().catch((err) => {
  console.error('[sync-theme] 执行异常：', err);
  process.exit(1);
});
