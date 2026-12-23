/**
 * Auto-Geolocation Live Weather Module
 * Automatically detects the computer's location via keyless HTTPS get.geojs.io
 * when city setting is "auto" or blank, then queries Open-Meteo real-time weather.
 * Includes 15-min caching and full offline fault-isolation fallback.
 */

const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000;

export function mapWmoCodeToLayer(code) {
  const c = Number(code);
  if (c === 0 || c === 1) return { id: 'clear', zh: '晴光', en: 'Clear', preset: '灵框 · 暖阳微风' };
  if (c === 2 || c === 3) return { id: 'cloudy', zh: '云霭', en: 'Cloudy', preset: '灵框 · 实时天象' };
  if (c === 45 || c === 48) return { id: 'mist', zh: '烟岚', en: 'Mist', preset: '灵框 · 实时天象' };
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return { id: 'rain', zh: '听雨', en: 'Rain', preset: '灵框 · 细雨涟漪' };
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { id: 'snow', zh: '飞雪', en: 'Snow', preset: '灵框 · 六出飞雪' };
  if (c >= 95 && c <= 99) return { id: 'storm', zh: '雷雨', en: 'Storm', preset: '灵框 · 细雨涟漪' };
  return { id: 'cloudy', zh: '云霭', en: 'Cloudy', preset: '灵框 · 实时天象' };
}

export function createWeatherModule() {
  async function resolveLocationSpec(host) {
    const override = await host.call('storage.get', 'aura.cityOverride');
    if (override && typeof override === 'string' && override.trim()) {
      const val = override.trim();
      if (val.toLowerCase() === 'auto') return { mode: 'auto', query: 'auto' };
      return { mode: 'manual', query: val };
    }
    const configured = await host.call('settings.get', 'city');
    const clean = configured && typeof configured === 'string' ? configured.trim() : '';
    if (!clean || clean.toLowerCase() === 'auto') {
      return { mode: 'auto', query: 'auto' };
    }
    return { mode: 'manual', query: clean };
  }

  async function resolveCoordinates(host, locSpec) {
    if (locSpec.mode === 'auto') {
      const ipRes = await host.call('network.fetch', 'https://get.geojs.io/v1/ip/geo.json', { timeoutMs: 8000 });
      if (!ipRes || ipRes.status < 200 || ipRes.status >= 300) {
        throw new Error(`Auto-location HTTP ${ipRes ? ipRes.status : 'ERR'}`);
      }
      const geo = JSON.parse(ipRes.body);
      const lat = Number(geo.latitude);
      const lon = Number(geo.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        throw new Error('Auto-location returned invalid coordinates');
      }
      const label = geo.city || geo.region || `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`;
      return {
        latitude: lat,
        longitude: lon,
        city: label,
        region: geo.region && geo.region !== label ? geo.region : (geo.country || ''),
        autoLocated: true
      };
    }

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(locSpec.query)}&count=1&language=zh&format=json`;
    const geoRes = await host.call('network.fetch', geoUrl, { timeoutMs: 8000 });
    if (!geoRes || geoRes.status < 200 || geoRes.status >= 300) {
      throw new Error(`Geocoding HTTP ${geoRes ? geoRes.status : 'ERR'}`);
    }
    const geoJson = JSON.parse(geoRes.body);
    const place = geoJson && Array.isArray(geoJson.results) ? geoJson.results[0] : null;
    if (!place) throw new Error(`City not found: ${locSpec.query}`);
    return {
      latitude: place.latitude,
      longitude: place.longitude,
      city: place.name || locSpec.query,
      region: place.admin1 || place.country || '',
      autoLocated: false
    };
  }

  async function fetchLiveWeather(host, locSpec) {
    const place = await resolveCoordinates(host, locSpec);
    const wxUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
    const wxRes = await host.call('network.fetch', wxUrl, { timeoutMs: 8000 });
    if (!wxRes || wxRes.status < 200 || wxRes.status >= 300) {
      throw new Error(`Forecast HTTP ${wxRes ? wxRes.status : 'ERR'}`);
    }
    const wxJson = JSON.parse(wxRes.body);
    const cur = wxJson && wxJson.current ? wxJson.current : null;
    if (!cur) throw new Error('Missing current weather payload');

    const layer = mapWmoCodeToLayer(cur.weather_code);
    return {
      ok: true,
      city: place.city,
      region: place.region,
      autoLocated: place.autoLocated,
      coords: `${place.latitude.toFixed(2)}, ${place.longitude.toFixed(2)}`,
      layer,
      temp: Math.round(cur.temperature_2m),
      feelsLike: Math.round(cur.apparent_temperature),
      humidity: Math.round(cur.relative_humidity_2m),
      windKmh: Math.round(cur.wind_speed_10m),
      tempText: `${Math.round(cur.temperature_2m)}°C`,
      fetchedAt: Date.now()
    };
  }

  return {
    id: 'weather',
    priority: 20,
    async getContext(host, options = {}) {
      const locSpec = await resolveLocationSpec(host);
      const cached = await host.call('storage.get', 'aura.weatherCache');
      const now = Date.now();
      const cacheFresh =
        cached &&
        cached.ok &&
        cached.queryKey === locSpec.query &&
        now - (cached.fetchedAt || 0) < WEATHER_CACHE_TTL_MS;

      if (!options.forceRefresh && (cacheFresh || (options.preferCache && cached && cached.ok && cached.queryKey === locSpec.query))) {
        return { ...cached, fromCache: true };
      }

      try {
        const fresh = await fetchLiveWeather(host, locSpec);
        const record = { ...fresh, queryKey: locSpec.query };
        await host.call('storage.set', 'aura.weatherCache', record);
        return { ...record, fromCache: false };
      } catch (err) {
        if (cached && cached.ok) {
          return { ...cached, fromCache: true, stale: true, error: String(err.message || err) };
        }
        return {
          ok: false,
          city: locSpec.query,
          autoLocated: locSpec.mode === 'auto',
          error: String(err.message || err)
        };
      }
    },
    formatStatus(ctx) {
      if (!ctx || !ctx.ok) return null;
      return `${ctx.layer.zh} ${ctx.tempText}`;
    },
    formatView(ctx, locale) {
      const isEn = locale === 'en';
      if (!ctx || !ctx.ok) {
        return {
          badges: [{ text: isEn ? 'Weather Offline' : '天气离线降级', tone: 'warning' }],
          fields: [
            {
              label: isEn ? 'Auto-Location Weather' : '本机位置天气',
              value: isEn
                ? `Unavailable (${ctx && ctx.error ? ctx.error : 'offline'}). Solar term & composer state effects remain active.`
                : `暂未获取本机位置天气（${ctx && ctx.error ? ctx.error : '网络不可用'}），节气与输入框状态动效正常。`
            }
          ],
          actions: [
            { id: 'weather.refresh', label: isEn ? 'Retry Auto-Locate' : '重新自动定位', icon: 'reload', primary: true },
            { id: 'weather.open-city-form', label: isEn ? 'Location Settings' : '位置设置', icon: 'settings', open: { view: 'aura-city-form' } }
          ]
        };
      }

      const layerLabel = isEn ? ctx.layer.en : ctx.layer.zh;
      const locBadge = ctx.autoLocated ? (isEn ? 'Auto-Located' : '本机自动定位') : (isEn ? 'Manual City' : '手动城市');
      return {
        scope: [ctx.city],
        badges: [{ text: `${layerLabel} ${ctx.tempText}`, tone: 'success' }],
        fields: [
          {
            label: isEn ? 'Live Local Weather' : '当前位置天气',
            value: isEn
              ? `${ctx.city} (${locBadge}, ${ctx.coords}) · ${layerLabel} ${ctx.tempText} (Feels ${ctx.feelsLike}°C, RH ${ctx.humidity}%, Wind ${ctx.windKmh} km/h)`
              : `${ctx.city}（${locBadge} · ${ctx.coords}）｜${layerLabel} ${ctx.tempText}（体感 ${ctx.feelsLike}°C · 湿度 ${ctx.humidity}% · 风速 ${ctx.windKmh} km/h）`
          },
          {
            label: isEn ? 'Matched Composer Preset' : '推荐动态输入框',
            value: isEn
              ? `${ctx.layer.preset} (or run /aura-sync to sync live sky)`
              : `${ctx.layer.preset}（运行 /aura-sync 可自动同步「灵框 · 实时天象」默认背景）`
          }
        ],
        actions: [
          { id: 'weather.refresh', label: isEn ? 'Re-locate & Refresh' : '重新定位并刷新', icon: 'reload', primary: true },
          { id: 'weather.open-city-form', label: isEn ? 'Change Location' : '切换位置模式', icon: 'settings', open: { view: 'aura-city-form' } }
        ]
      };
    },
    async onAction(actionId, req, host) {
      if (actionId === 'weather.refresh' || actionId === 'refresh-aura') {
        const ctx = await this.getContext(host, { forceRefresh: true });
        if (!ctx.ok) return { error: `定位或天气刷新失败：${ctx.error}` };
        return {
          _forceRefreshStatus: true,
          notice: `已按${ctx.autoLocated ? '电脑位置' : '指定城市'}同步 ${ctx.city}：${ctx.layer.zh} ${ctx.tempText}`
        };
      }
      if (actionId === 'city.submit') {
        const nextVal = req.values && typeof req.values.city === 'string' ? req.values.city.trim() : '';
        if (!nextVal || nextVal.toLowerCase() === 'auto') {
          await host.call('storage.delete', 'aura.cityOverride');
          await host.call('storage.delete', 'aura.weatherCache');
          return {
            _forceRefreshStatus: true,
            notice: '已切回「根据电脑位置自动定位」',
            open: { view: 'aura-pane', params: { refresh: '1' } }
          };
        }
        await host.call('storage.set', 'aura.cityOverride', nextVal);
        await host.call('storage.delete', 'aura.weatherCache');
        return {
          _forceRefreshStatus: true,
          notice: `已临时切换观测城市为 ${nextVal}`,
          open: { view: 'aura-pane', params: { refresh: '1' } }
        };
      }
      return undefined;
    }
  };
}
