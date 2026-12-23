/**
 * Aura Pack v2 / v1 Compatible Schema Validation, 5-Layer Slot Model & Sanitization
 *
 * Core 5 Visual Composer Slots:
 *   1. backdrop  : Static background canvas / snowfield / solar-term illustration / paper texture
 *   2. ambient   : Inner animated background effect (snowfall / rain / sakura / firefly / aurora, independent of backdrop!)
 *   3. border    : State-responsive border beam (idle -> typing -> ready -> working)
 *   4. companion : 4-state inner pet sprite (idle / typing / ready / working)
 *   5. perimeter : Outer coverage & multi-directional perimeter particles (snow crown + outer snowfall / sakura / fireflies / stardust)
 * Plus auxiliary asset slots:
 *   6. accent    : Optional composer color tint
 *   7. icon      : Send button SVG icon
 */
import fs from 'node:fs';
import path from 'node:path';

export const CORE_VISUAL_SLOTS = ['backdrop', 'ambient', 'border', 'companion', 'perimeter'];
export const VALID_SLOTS = ['backdrop', 'ambient', 'border', 'companion', 'perimeter', 'accent', 'icon'];
export const COMPANION_STATES = ['idle', 'typing', 'ready', 'working'];

const STATE_KEYWORDS = {
  working: [
    'working', 'work', 'code', 'coding', 'study', 'run', 'running', 'chase',
    'fast', 'busy', 'think', 'thinking', 'climb', 'attack', 'craft', 'magic',
    'type_fast', 'stream', 'loading', 'compute'
  ],
  ready: [
    'ready', 'happy', 'jump', 'heart', 'sparkle', 'ball', 'swipe', 'wave',
    'cheer', 'excited', 'smile', 'love', 'celebrate', 'star', 'yes'
  ],
  typing: [
    'typing', 'type', 'walk', 'walking', 'talk', 'talking', 'say', 'blink',
    'look', 'alert', 'awake', 'touch', 'hover', 'pat', 'pet', 'listen', 'write'
  ],
  idle: [
    'idle', 'sleep', 'sleeping', 'sit', 'sitting', 'lie', 'lying', 'rest',
    'resting', 'stand', 'standing', 'breath', 'default', 'normal', 'nomal',
    'wait', 'calm', 'nap', 'zzz'
  ]
};

export function sanitizePackId(raw) {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || `pack-${Date.now().toString(36)}`;
}

/**
 * Infer one of the 4 Composer Companion states (`idle` | `typing` | `ready` | `working`)
 * from an arbitrary tag, folder path, or filename (VPet / Aseprite / VS Code Pets convention).
 */
export function inferCompanionStateFromName(rawName) {
  const tokens = String(rawName || '')
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  for (const state of ['working', 'ready', 'typing', 'idle']) {
    const kws = STATE_KEYWORDS[state];
    for (const tok of tokens) {
      if (kws.includes(tok)) return state;
    }
  }
  const flat = tokens.join('_');
  for (const state of ['working', 'ready', 'typing', 'idle']) {
    for (const kw of STATE_KEYWORDS[state]) {
      if (kw.length >= 4 && flat.includes(kw)) return state;
    }
  }
  return null;
}

/**
 * Strip unsafe constructs from imported SVG files so they strictly comply
 * with Kettu's data-only package asset security policy.
 */
export function sanitizeSvgContent(svgText) {
  let out = String(svgText || '');
  out = out.replace(/<script[\s\S]*?<\/script>/gi, '');
  out = out.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '');
  out = out.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  out = out.replace(/(?:xlink:)?href\s*=\s*(?:"\s*(?:https?:|javascript:|data:)[^"]*"|'\s*(?:https?:|javascript:|data:)[^']*')/gi, '');
  out = out.replace(/url\(\s*['"]?\s*https?:[^)]+\)/gi, 'none');
  return out.trim();
}

export function resolveSafeSubpath(baseDir, relPath) {
  if (!relPath || typeof relPath !== 'string') return null;
  const norm = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (norm.includes('..') || path.isAbsolute(norm)) {
    throw new Error(`Unsafe relative asset path: ${relPath}`);
  }
  const full = path.resolve(baseDir, norm);
  const rel = path.relative(baseDir, full);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Asset path escapes pack directory: ${relPath}`);
  }
  return full;
}

export function validateAuraPack(manifest, packDir) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object') {
    return { valid: false, errors: ['Manifest must be a JSON object'] };
  }
  if (manifest.auraPack !== 1 && manifest.auraPack !== 2) {
    errors.push(`Unsupported auraPack version: ${manifest.auraPack} (expected 1 or 2)`);
  }
  if (!manifest.id || !/^[a-z0-9][a-z0-9-_]{0,47}$/.test(manifest.id)) {
    errors.push(`Invalid pack id: "${manifest.id}"`);
  }
  if (!VALID_SLOTS.includes(manifest.slot)) {
    errors.push(`Invalid slot "${manifest.slot}". Expected one of: ${VALID_SLOTS.join(', ')}`);
  }

  const checkFile = (rel, field) => {
    if (!rel) return;
    try {
      const full = resolveSafeSubpath(packDir, rel);
      if (!full || !fs.existsSync(full)) {
        errors.push(`Missing asset for ${field}: ${rel}`);
      }
    } catch (e) {
      errors.push(e.message);
    }
  };

  if (manifest.slot === 'backdrop') {
    const b = manifest.backdrop || {};
    if (!b.light && !b.dark && !b.src && !b.css) {
      errors.push('backdrop pack must specify light/dark/src image or css pattern');
    }
    checkFile(b.src, 'backdrop.src');
    checkFile(b.light, 'backdrop.light');
    checkFile(b.dark, 'backdrop.dark');
  } else if (manifest.slot === 'ambient') {
    const a = manifest.ambient || {};
    if (a.kind !== 'css-overlay' && a.kind !== 'svg-parallax' && !a.light && !a.dark && !a.src) {
      errors.push('ambient pack must specify light/dark/src animated media or kind="css-overlay"');
    }
    checkFile(a.src, 'ambient.src');
    checkFile(a.light, 'ambient.light');
    checkFile(a.dark, 'ambient.dark');
  } else if (manifest.slot === 'border') {
    const br = manifest.border || {};
    if (!br.lightGradient && !br.css && !br.kind) {
      errors.push('border pack must specify lightGradient, css, or kind');
    }
  } else if (manifest.slot === 'companion') {
    const c = manifest.companion || {};
    const states = c.states || {};
    if (!states.idle) {
      errors.push('companion pack must provide at least states.idle');
    }
    for (const st of COMPANION_STATES) {
      if (states[st]) checkFile(states[st], `companion.states.${st}`);
    }
  } else if (manifest.slot === 'perimeter') {
    const pm = manifest.perimeter || {};
    if (!pm.kind && !pm.css && !pm.capLight && !pm.particlesLight) {
      errors.push('perimeter pack must specify kind, css, capLight, or particlesLight');
    }
    checkFile(pm.capLight, 'perimeter.capLight');
    checkFile(pm.capDark, 'perimeter.capDark');
    checkFile(pm.particlesLight, 'perimeter.particlesLight');
    checkFile(pm.particlesDark, 'perimeter.particlesDark');
  } else if (manifest.slot === 'accent') {
    const ac = manifest.accent || {};
    if (!/^#[0-9a-fA-F]{6}$/.test(ac.light || '') || !/^#[0-9a-fA-F]{6}$/.test(ac.dark || '')) {
      errors.push('accent pack must provide 6-digit hex colors for accent.light and accent.dark');
    }
  } else if (manifest.slot === 'icon') {
    const ic = manifest.icon || {};
    if (!ic.send) errors.push('icon pack must provide icon.send SVG path');
    checkFile(ic.send, 'icon.send');
  }

  return { valid: errors.length === 0, errors };
}
