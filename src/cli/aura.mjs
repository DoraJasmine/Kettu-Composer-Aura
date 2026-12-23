#!/usr/bin/env node
/**
 * Composer Aura v0.1.0 5-Layer Modular Studio CLI (`aura.mjs`)
 *
 * Commands:
 *   list [slot]                    List all built-in & user-imported packs across the 5 core layers (+ accent/icon)
 *   profiles                       List current composer profiles (1 Studio + Presets) in aura.config.json
 *   import <path-or-zip> [flags]   Import Aseprite / SpriteSheet / VPet / VS Code Pets / Shimeji / Lively / GIF / PNG / SVG / AuraPack
 *   compose <slug> [flags]         Create or update a modular profile mixing all 5 layers & rebuild
 *   remove-pack <id>               Remove a user-imported pack from packs/user/
 *   remove-profile <slug>          Remove a custom profile from aura.config.json
 *   build                          Rebuild dist/si-shi-aura with current packs & profiles
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createSlotRegistry, loadAuraConfig, saveAuraConfig } from '../core/registry.mjs';
import { importAssetPack } from '../importers/index.mjs';
import { sanitizePackId, VALID_SLOTS } from '../core/pack-schema.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..');

function parseFlags(argv) {
  const positional = [];
  const flags = {};
  for (const arg of argv) {
    const eq = /^--([a-z0-9-]+)=(.*)$/i.exec(arg);
    if (eq) {
      flags[eq[1]] = eq[2];
    } else if (/^--([a-z0-9-]+)$/i.test(arg)) {
      flags[arg.slice(2)] = true;
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function runBuild() {
  const buildScript = path.join(projectRoot, 'scripts', 'build.mjs');
  execFileSync(process.execPath, [buildScript], { cwd: projectRoot, stdio: 'inherit' });
}

function cmdList(slotFilter) {
  const reg = createSlotRegistry(projectRoot);
  const targets = slotFilter && VALID_SLOTS.includes(slotFilter) ? [slotFilter] : VALID_SLOTS;

  console.log('=== Composer Aura v0.1.0 5-Layer Modular Pack Inventory ===');
  for (const s of targets) {
    const items = reg.list(s);
    console.log(`\n[${s.toUpperCase()}] (${items.length} packs)`);
    for (const item of items) {
      const tag = item.source === 'user' ? 'USER' : item.source === 'builtin-pack' ? 'PACK' : 'CORE';
      const zh = item.name?.['zh-CN'] || item.id;
      console.log(`  - ${item.id.padEnd(22)} [${tag}]  ${zh}`);
    }
  }
  if (reg.warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of reg.warnings) console.log(`  ! ${w}`);
  }
}

function cmdProfiles() {
  const cfg = loadAuraConfig(projectRoot);
  console.log(`=== Composer Themes (${cfg.profiles.length}: 1 Custom Studio + ${cfg.profiles.filter((p) => !p.studio).length} Presets) ===`);
  for (const p of cfg.profiles) {
    const s = p.slots || {};
    const kindTag = p.studio ? '[STUDIO]' : '[PRESET]';
    console.log(
      `  - ${p.slug.padEnd(26)} ${kindTag} ${p.name}\n    1.backdrop=${s.backdrop || 'none'} | 2.ambient=${s.ambient || 'none'} | 3.border=${s.border || 'none'} | 4.companion=${s.companion || 'none'} | 5.perimeter=${s.perimeter || 'none'}`
    );
  }
}

function cmdImport(inputPath, flags) {
  if (!inputPath) {
    throw new Error('Usage: node src/cli/aura.mjs import <file-or-dir-or-zip> [--slot=backdrop|ambient|border|companion|perimeter|icon] [--id=my-pack] [--slow=1.4] [--cols=4 --rows=4]');
  }
  const result = importAssetPack(inputPath, {
    projectRoot,
    id: flags.id,
    slot: flags.slot,
    name: flags.name,
    author: flags.author,
    license: flags.license,
    slowFactor: flags.slow ? Number(flags.slow) : undefined,
    cols: flags.cols ? Number(flags.cols) : undefined,
    rows: flags.rows ? Number(flags.rows) : undefined,
    frameW: flags['frame-w'] ? Number(flags['frame-w']) : undefined,
    frameH: flags['frame-h'] ? Number(flags['frame-h']) : undefined,
    variant: flags.variant || '',
    rendering: flags.rendering || 'pixelated'
  });

  console.log(`[aura import] Imported "${result.manifest.id}" into slot "${result.manifest.slot}" (detected format: ${result.detectedFormat})`);
  console.log(`[aura import] Saved to: ${result.packDir}`);
  if (flags.build) runBuild();
}

function cmdCompose(slugRaw, flags) {
  if (!slugRaw) {
    throw new Error(
      'Usage: node src/cli/aura.mjs compose <slug> [--name="我的灵框"] [--backdrop=...] [--ambient=...] [--border=...] [--companion=...] [--perimeter=...] [--accent=...] [--icon=...]'
    );
  }
  const slug = sanitizePackId(slugRaw);
  const reg = createSlotRegistry(projectRoot);
  const cfg = loadAuraConfig(projectRoot);

  const existingIdx = cfg.profiles.findIndex((p) => p.slug === slug);
  const base = existingIdx >= 0
    ? cfg.profiles[existingIdx]
    : {
        slug,
        name: flags.name || `灵框 · ${slug}`,
        description: flags.desc || '自定义五层混搭输入框主题预设。',
        preset: true,
        slots: {
          backdrop: 'snowfield-frost',
          ambient: 'snowfall',
          border: 'ice-crystal',
          companion: 'none',
          perimeter: 'snow-crown',
          accent: 'kettu-native',
          icon: 'sparkle-arrow'
        },
        options: { shape: 'balanced', companionPosition: 'top-right', companionScale: 1 }
      };

  const nextSlots = { ...base.slots };
  for (const s of VALID_SLOTS) {
    if (flags[s] !== undefined) {
      const val = String(flags[s]);
      if (val !== 'live' && !reg.get(s, val)) {
        throw new Error(`Unknown ${s} pack "${val}". Run "node src/cli/aura.mjs list ${s}" to inspect available IDs.`);
      }
      nextSlots[s] = val;
    }
  }

  const nextOptions = { ...(base.options || {}) };
  if (flags.shape) nextOptions.shape = String(flags.shape);
  if (flags['companion-pos']) nextOptions.companionPosition = String(flags['companion-pos']);
  if (flags['companion-scale']) nextOptions.companionScale = Number(flags['companion-scale']);
  if (flags.tempo) nextOptions.motionTempo = String(flags.tempo);
  if (flags.intensity) nextOptions.intensity = String(flags.intensity);

  const updated = {
    ...base,
    name: flags.name || base.name,
    description: flags.desc || base.description,
    badgeZh: flags.badge || base.badgeZh,
    slots: nextSlots,
    options: nextOptions
  };

  if (existingIdx >= 0) cfg.profiles[existingIdx] = updated;
  else cfg.profiles.push(updated);

  const cfgPath = saveAuraConfig(projectRoot, cfg);
  console.log(`[aura compose] Saved profile "${slug}" to ${cfgPath}`);
  console.log(`[aura compose] Slots: ${JSON.stringify(updated.slots)}`);
  if (flags['no-build'] !== true) {
    runBuild();
  }
}

function cmdRemovePack(id) {
  if (!id) throw new Error('Usage: node src/cli/aura.mjs remove-pack <id>');
  const dir = path.join(projectRoot, 'packs', 'user', sanitizePackId(id));
  if (!fs.existsSync(dir)) {
    throw new Error(`User pack not found: ${dir}`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`[aura] Removed user pack: ${dir}`);
}

function cmdRemoveProfile(slug) {
  if (!slug) throw new Error('Usage: node src/cli/aura.mjs remove-profile <slug>');
  const cfg = loadAuraConfig(projectRoot);
  const before = cfg.profiles.length;
  cfg.profiles = cfg.profiles.filter((p) => p.slug !== slug);
  if (cfg.profiles.length === before) {
    throw new Error(`Profile not found: ${slug}`);
  }
  saveAuraConfig(projectRoot, cfg);
  console.log(`[aura] Removed profile "${slug}" from aura.config.json`);
}

function main() {
  const { positional, flags } = parseFlags(process.argv.slice(2));
  const cmd = positional[0] || 'help';

  if (cmd === 'list') return cmdList(positional[1]);
  if (cmd === 'profiles') return cmdProfiles();
  if (cmd === 'import') return cmdImport(positional[1], flags);
  if (cmd === 'compose') return cmdCompose(positional[1], flags);
  if (cmd === 'remove-pack') return cmdRemovePack(positional[1]);
  if (cmd === 'remove-profile') return cmdRemoveProfile(positional[1]);
  if (cmd === 'build') return runBuild();

  console.log(`Composer Aura 5-Layer Studio CLI v0.1.0
Usage:
  node src/cli/aura.mjs list [slot]
  node src/cli/aura.mjs profiles
  node src/cli/aura.mjs import <path-or-zip> [--slot=...] [--id=...] [--slow=1.4] [--cols=4 --rows=4]
  node src/cli/aura.mjs compose <slug> [--name=...] [--backdrop=...] [--ambient=...] [--border=...] [--companion=...] [--perimeter=...]
  node src/cli/aura.mjs remove-pack <id>
  node src/cli/aura.mjs remove-profile <slug>
  node src/cli/aura.mjs build`);
}

try {
  main();
} catch (err) {
  console.error(`[aura error] ${err.message}`);
  process.exit(1);
}
