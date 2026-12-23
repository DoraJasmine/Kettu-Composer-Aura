/**
 * Unified 5+2 Slot Modular Pack Registry & User Profile Config Loader (v6.0)
 *
 * Discovers and merges packs across the 5 core visual layers + 2 auxiliary slots:
 *   1. backdrop  : Static canvas background / snowfield / solar-term illustration / paper texture
 *   2. ambient   : Inner animated background overlay (snowfall / sakura / rain / firefly / aurora, independent of backdrop!)
 *   3. border    : 4-state responsive border beam (idle -> typing -> ready -> working)
 *   4. companion : 4-state inner pet sprite (idle / typing / ready / working)
 *   5. perimeter : Outer coverage & multi-directional perimeter particles (3D snow crown + outer snowfall / fireflies / stardust)
 *   6. accent    : kettu-native / 24 Solar Terms / custom composer color tint
 *   7. icon      : Send button SVG icon
 *
 * Load precedence (later overrides earlier on ID collision):
 *   Built-in Procedural Engines -> packs/builtin/* -> packs/user/*
 */
import fs from 'node:fs';
import path from 'node:path';
import { VALID_SLOTS, validateAuraPack, resolveSafeSubpath } from './pack-schema.mjs';
import { SCENIC_STATIC_BACKDROPS } from '../theme/backdrop-presets.mjs';
import { STUDIO_AMBIENT_TOKEN_MAP } from '../theme/ambient-overlays.mjs';
import { BUILTIN_BORDER_PACKS } from '../theme/border-presets.mjs';
import { BUILTIN_PERIMETER_PACKS } from '../theme/perimeter-presets.mjs';
import { BUILTIN_ICON_PACKS } from '../theme/icon-presets.mjs';
import { SOLAR_TERM_CATALOG } from '../theme/palette/solar-terms.mjs';
import { SOLAR_BACKDROP_STYLES } from '../theme/solar-backdrop-builder.mjs';

export const BUILTIN_COMPANION_PACKS = [
  {
    id: 'none',
    slot: 'companion',
    source: 'builtin',
    name: { 'zh-CN': '无精灵（纯净输入框）', en: 'None' },
    companion: { kind: 'none' }
  },
  {
    id: 'fox',
    slot: 'companion',
    source: 'builtin',
    name: { 'zh-CN': '像素小狐狸（四态）', en: 'Pixel Kettu Fox (4-State)' },
    description: '空闲打盹 Zzz · 输入竖耳 · 待发冒星 · 工作敲代码',
    companion: { kind: 'procedural', proceduralId: 'fox', width: 40, height: 30, rendering: 'pixelated' }
  },
  {
    id: 'cat',
    slot: 'companion',
    source: 'builtin',
    name: { 'zh-CN': '像素三花猫（四态）', en: 'Pixel Calico Cat (4-State)' },
    description: '空闲蜷睡 · 输入眨眼 · 待发爱心 · 工作踩键盘冒火花',
    companion: { kind: 'procedural', proceduralId: 'cat', width: 40, height: 30, rendering: 'pixelated' }
  },
  {
    id: 'cloud',
    slot: 'companion',
    source: 'builtin',
    name: { 'zh-CN': '像素小云宝（四态）', en: 'Pixel Cloudling (4-State)' },
    description: '软萌漂浮打盹 · 醒来微笑 · 绽放光芒 · 释放金色灵感',
    companion: { kind: 'procedural', proceduralId: 'cloud', width: 40, height: 30, rendering: 'pixelated' }
  }
];

function scanPackDirectory(rootDir, sourceTag, registry, warnings) {
  if (!fs.existsSync(rootDir)) return;
  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const packDir = path.join(rootDir, ent.name);
    const manifestPath = path.join(packDir, 'aura-pack.json');
    if (!fs.existsSync(manifestPath)) continue;

    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch (e) {
      warnings.push(`Failed to parse ${manifestPath}: ${e.message}`);
      continue;
    }

    const check = validateAuraPack(parsed, packDir);
    if (!check.valid) {
      warnings.push(`Skipped invalid pack "${ent.name}": ${check.errors.join('; ')}`);
      continue;
    }

    const normalized = {
      ...parsed,
      source: sourceTag,
      packDir,
      manifestPath
    };

    if (parsed.slot === 'backdrop' && parsed.backdrop) {
      normalized.resolvedAssets = {
        light: resolveSafeSubpath(packDir, parsed.backdrop.light || parsed.backdrop.src),
        dark: resolveSafeSubpath(packDir, parsed.backdrop.dark || parsed.backdrop.src || parsed.backdrop.light)
      };
    } else if (parsed.slot === 'ambient' && parsed.ambient && parsed.ambient.kind !== 'css-overlay' && parsed.ambient.kind !== 'svg-parallax') {
      normalized.resolvedAssets = {
        light: resolveSafeSubpath(packDir, parsed.ambient.light || parsed.ambient.src),
        dark: resolveSafeSubpath(packDir, parsed.ambient.dark || parsed.ambient.src || parsed.ambient.light)
      };
    } else if (parsed.slot === 'companion' && parsed.companion?.states) {
      const s = parsed.companion.states;
      const idlePath = resolveSafeSubpath(packDir, s.idle);
      const typingPath = s.typing ? resolveSafeSubpath(packDir, s.typing) : idlePath;
      const readyPath = s.ready ? resolveSafeSubpath(packDir, s.ready) : typingPath;
      const workingPath = s.working ? resolveSafeSubpath(packDir, s.working) : typingPath;
      normalized.resolvedAssets = {
        idle: idlePath,
        typing: typingPath,
        ready: readyPath,
        working: workingPath
      };
    } else if (parsed.slot === 'perimeter' && parsed.perimeter) {
      normalized.resolvedAssets = {
        capLight: resolveSafeSubpath(packDir, parsed.perimeter.capLight),
        capDark: resolveSafeSubpath(packDir, parsed.perimeter.capDark || parsed.perimeter.capLight),
        particlesLight: resolveSafeSubpath(packDir, parsed.perimeter.particlesLight),
        particlesDark: resolveSafeSubpath(packDir, parsed.perimeter.particlesDark || parsed.perimeter.particlesLight)
      };
    } else if (parsed.slot === 'icon' && parsed.icon?.send) {
      normalized.resolvedAssets = {
        send: resolveSafeSubpath(packDir, parsed.icon.send)
      };
    }

    registry[parsed.slot].set(parsed.id, normalized);
  }
}

export function createSlotRegistry(projectRoot) {
  const slots = {};
  for (const s of VALID_SLOTS) slots[s] = new Map();
  const warnings = [];

  // 1. Layer 1: Static Backdrops (`none` + Scenic Static SVGs + 24 Solar Term Static SVGs)
  slots.backdrop.set('none', {
    id: 'none',
    slot: 'backdrop',
    source: 'builtin',
    name: { 'zh-CN': '无静态底纹（纯净原底）', en: 'None (Clean Surface)' },
    backdrop: { kind: 'none' }
  });
  for (const sc of SCENIC_STATIC_BACKDROPS) {
    slots.backdrop.set(sc.id, {
      id: sc.id,
      slot: 'backdrop',
      source: 'builtin',
      name: { 'zh-CN': sc.zh, en: sc.en },
      description: sc.desc,
      backdrop: {
        kind: 'scenic-svg',
        presetId: sc.id,
        position: sc.position || 'center',
        scrimLight: sc.scrimLight,
        scrimDark: sc.scrimDark,
        swatch: sc.swatch
      }
    });
  }
  for (const st of SOLAR_BACKDROP_STYLES) {
    slots.backdrop.set(st.id, {
      id: st.id,
      slot: 'backdrop',
      source: 'builtin',
      name: { 'zh-CN': st.zh, en: st.en },
      description: st.desc,
      backdrop: {
        kind: 'solar-svg',
        styleKey: st.key,
        termId: null,
        scrimLight: st.scrimLight,
        scrimDark: st.scrimDark,
        swatch: { light: '#4e7488', dark: '#88b4ca' }
      }
    });
    for (const term of SOLAR_TERM_CATALOG) {
      const fullId = `${st.id}-${term.id}`;
      slots.backdrop.set(fullId, {
        id: fullId,
        slot: 'backdrop',
        source: 'builtin',
        hiddenInSummary: true,
        name: { 'zh-CN': `${st.zh} · ${term.zh}`, en: `${st.en} (${term.zh})` },
        backdrop: {
          kind: 'solar-svg',
          styleKey: st.key,
          termId: term.id,
          scrimLight: st.scrimLight,
          scrimDark: st.scrimDark,
          swatch: { light: term.light, dark: term.dark }
        }
      });
    }
  }

  // 2. Layer 2: Inner Animated Background Effects (`ambient` — transparent overlays independent of backdrop!)
  for (const amb of STUDIO_AMBIENT_TOKEN_MAP) {
    slots.ambient.set(amb.id, {
      id: amb.id,
      slot: 'ambient',
      source: 'builtin',
      name: { 'zh-CN': amb.zh, en: amb.en },
      ambient: {
        kind: amb.id === 'none' ? 'none' : 'svg-parallax',
        presetId: amb.id,
        swatch: amb.swatch
      }
    });
  }
  // Legacy alias compatibility (`off` -> `none`, `snow` -> `snowfall`, `rain` -> `rain-drops`, `aurora-soft` -> `aurora-flow`, `pixel-sakura` -> `sakura-fall`, `firefly` -> `firefly-glow`, `pixel-star` -> `starlight`)
  const legacyAmbientAliases = {
    off: 'none',
    snow: 'snowfall',
    rain: 'rain-drops',
    'aurora-soft': 'aurora-flow',
    'pixel-sakura': 'sakura-fall',
    firefly: 'firefly-glow',
    'pixel-star': 'starlight'
  };
  for (const [alias, targetId] of Object.entries(legacyAmbientAliases)) {
    const base = slots.ambient.get(targetId);
    if (base && !slots.ambient.has(alias)) {
      slots.ambient.set(alias, { ...base, id: alias, hiddenInSummary: true, aliasedTo: targetId });
    }
  }

  // 3. Layer 3: 4-State Responsive Border Beams (`border`)
  for (const br of BUILTIN_BORDER_PACKS) slots.border.set(br.id, br);

  // 4. Layer 4: 4-State Inner Companions (`companion`)
  for (const cp of BUILTIN_COMPANION_PACKS) slots.companion.set(cp.id, cp);

  // 5. Layer 5: Outer Coverage & Multi-Directional Perimeter Particles (`perimeter`)
  for (const pm of BUILTIN_PERIMETER_PACKS) slots.perimeter.set(pm.id, pm);

  // 6. Auxiliary Slots: Accent & Icon
  slots.accent.set('kettu-native', {
    id: 'kettu-native',
    slot: 'accent',
    source: 'builtin',
    name: { 'zh-CN': 'Kettu 默认原生中性色', en: 'Kettu Native Neutral' },
    accent: { kind: 'native', light: '#1f2328', dark: '#e6e8ec' }
  });
  for (const term of SOLAR_TERM_CATALOG) {
    slots.accent.set(term.id, {
      id: term.id,
      slot: 'accent',
      source: 'builtin',
      name: { 'zh-CN': `${term.zh} · ${term.colorName}`, en: `${term.en} (${term.zh})` },
      accent: { kind: 'solar-term', light: term.light, dark: term.dark, term }
    });
  }
  for (const ic of BUILTIN_ICON_PACKS) slots.icon.set(ic.id, ic);

  // 7. Overlay packs/builtin/* and packs/user/*
  if (projectRoot) {
    scanPackDirectory(path.join(projectRoot, 'packs', 'builtin'), 'builtin-pack', slots, warnings);
    scanPackDirectory(path.join(projectRoot, 'packs', 'user'), 'user', slots, warnings);
  }

  return {
    slots,
    warnings,
    get(slot, id) {
      return slots[slot]?.get(id) || null;
    },
    list(slot, includeHidden = false) {
      const all = Array.from(slots[slot]?.values() || []);
      return includeHidden ? all : all.filter((x) => !x.hiddenInSummary);
    },
    listUserPacks(slot) {
      return Array.from(slots[slot]?.values() || []).filter((p) => p.source === 'user');
    },
    summary() {
      const out = {};
      for (const s of VALID_SLOTS) {
        const visible = Array.from(slots[s].values()).filter((x) => !x.hiddenInSummary);
        out[s] = {
          total: visible.length,
          user: visible.filter((x) => x.source === 'user').length,
          ids: visible.map((x) => x.id)
        };
      }
      return out;
    }
  };
}

export function getDefaultAuraConfig() {
  return {
    schemaVersion: 2,
    defaults: {
      motionTempo: 'serene',
      intensity: 'balanced',
      scrimLight: 0.58,
      scrimDark: 0.68
    },
    profiles: [
      {
        slug: 'composer-studio',
        name: '灵框 · 自由定制（五层混搭）',
        description: '8 项零重载实时热切：①静态底纹 × ②框内动态 × ③边框流光 × ④四态精灵 × ⑤框外装饰 × ⑥色韵 × ⑦节奏 × ⑧圆角。',
        badgeZh: '五层自由混搭 · 8 项实时热切',
        studio: true,
        slots: {
          backdrop: 'snowfield-frost',
          ambient: 'snowfall',
          border: 'ice-crystal',
          companion: 'fox',
          perimeter: 'snow-crown',
          accent: 'ice-blue',
          icon: 'sparkle-arrow'
        },
        options: { shape: 'balanced' }
      },
      {
        slug: 'preset-winter-snow',
        name: '灵框 · 初雪覆霜',
        description: '冬日雪地霜花底纹 + 框内漫天飘雪 + 冰晶状态流光 + 框顶立体覆雪与外围落雪，支持热切精灵与框外开关。',
        badgeZh: '场景预制 · 立体覆雪 + 双层雪境 + 冰晶流光',
        preset: true,
        slots: {
          backdrop: 'snowfield-frost',
          ambient: 'snowfall',
          border: 'ice-crystal',
          companion: 'none',
          perimeter: 'snow-crown',
          accent: 'xiaoxue',
          icon: 'sparkle-arrow'
        },
        options: { shape: 'balanced' }
      },
      {
        slug: 'preset-sakura-cloud',
        name: '灵框 · 春樱云宝',
        description: '春樱粉雾花影静底 + 框内落樱微风 + 莫兰迪丝带状态流光 + 四态小云宝 + 框顶积瓣与外围飘樱。',
        badgeZh: '场景预制 · 春樱覆檐 + 落樱微风 + 四态云宝',
        preset: true,
        slots: {
          backdrop: 'sakura-mist',
          ambient: 'sakura-fall',
          border: 'silk',
          companion: 'cloud',
          perimeter: 'sakura-eave',
          accent: 'chunfen',
          icon: 'kubai-line'
        },
        options: { shape: 'capsule', companionPosition: 'top-right', companionScale: 1 }
      },
      {
        slug: 'preset-rainy-fox',
        name: '灵框 · 雨夜像素狐',
        description: '深夜雨窗散景静底 + 框内复古像素细雨 + 双彗星状态流光弧 + 四态小狐狸 + 框顶晶莹檐露滴落。',
        badgeZh: '场景预制 · 深夜雨窗 + 檐露滑落 + 四态狐狸',
        preset: true,
        slots: {
          backdrop: 'rainy-window',
          ambient: 'pixel-rain',
          border: 'comet-dual',
          companion: 'fox',
          perimeter: 'rain-eave',
          accent: 'yushui',
          icon: 'pixel-arrow'
        },
        options: { shape: 'balanced', companionPosition: 'top-right', companionScale: 1 }
      },
      {
        slug: 'preset-firefly-cat',
        name: '灵框 · 夏夜三花猫',
        description: '夏夜草木微岚静底 + 框内暖金浮光 + 琥珀流萤呼吸环 + 四态三花猫 + 框外四周 360° 萤火游弋。',
        badgeZh: '场景预制 · 四周流萤 + 夏夜草影 + 四态三花猫',
        preset: true,
        slots: {
          backdrop: 'firefly-meadow',
          ambient: 'firefly-glow',
          border: 'firefly-amber',
          companion: 'cat',
          perimeter: 'firefly-surround',
          accent: 'xiazhi',
          icon: 'pixel-arrow'
        },
        options: { shape: 'capsule', companionPosition: 'top-right', companionScale: 1 }
      },
      {
        slug: 'preset-antigravity-aurora',
        name: '灵框 · 极光流光',
        description: '极光磨砂静底 + 框内极光流雾呼吸 + Antigravity 360° 四色加速流光环 + 框外四周星尘微光悬浮。',
        badgeZh: '场景预制 · 四色流光 + 极光流雾 + 星尘环绕',
        preset: true,
        slots: {
          backdrop: 'aurora-frost-glass',
          ambient: 'aurora-flow',
          border: 'antigravity',
          companion: 'none',
          perimeter: 'stardust-orbit',
          accent: 'kettu-native',
          icon: 'sparkle-arrow'
        },
        options: { shape: 'balanced' }
      }
    ]
  };
}

export function loadUserAuraConfig(projectRoot) {
  const userPath = path.join(projectRoot, 'aura.user.json');
  if (!fs.existsSync(userPath)) {
    return { schemaVersion: 2, profiles: [] };
  }
  const raw = JSON.parse(fs.readFileSync(userPath, 'utf8'));
  return {
    schemaVersion: 2,
    profiles: Array.isArray(raw.profiles) ? raw.profiles : []
  };
}

export function saveUserAuraConfig(projectRoot, userConfig) {
  const userPath = path.join(projectRoot, 'aura.user.json');
  fs.writeFileSync(
    userPath,
    JSON.stringify({ schemaVersion: 2, profiles: userConfig.profiles || [] }, null, 2) + '\n',
    'utf8'
  );
  return userPath;
}

export function loadAuraConfig(projectRoot) {
  const cfgPath = path.join(projectRoot, 'aura.config.json');
  const defaults = getDefaultAuraConfig();
  const baseRaw = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : defaults;
  const baseProfiles = Array.isArray(baseRaw.profiles) && baseRaw.profiles.length > 0 ? baseRaw.profiles : defaults.profiles;
  const userCfg = loadUserAuraConfig(projectRoot);

  const mergedBySlug = new Map();
  for (const p of baseProfiles) mergedBySlug.set(p.slug, p);
  for (const up of userCfg.profiles) mergedBySlug.set(up.slug, { ...up, userProfile: true });

  return {
    ...defaults,
    ...baseRaw,
    defaults: { ...defaults.defaults, ...(baseRaw.defaults || {}) },
    profiles: Array.from(mergedBySlug.values())
  };
}

export function saveAuraConfig(projectRoot, config) {
  const cfgPath = path.join(projectRoot, 'aura.config.json');
  fs.writeFileSync(cfgPath, JSON.stringify(config, null, 2) + '\n', 'utf8');
  return cfgPath;
}
