/**
 * Hand-Crafted Transparent Animated Pixel-Art Status Companion Sprites (v4.0)
 *
 * Inspired by `clawd-on-desk` (Clawd / Calico / Cloudling) and `pixel-agents`.
 * Each companion ships 4 transparent GIF89a states (disposal=2, zero ghosting):
 *   - idle    : calm sleeping / resting breath with tiny floating Zzz
 *   - typing  : awake, alert ears/tail/blink watching while you type
 *   - ready   : eager sparkle / heart when message is ready to send
 *   - working : tapping tiny laptop / sparkling while Agent is streaming ([data-stop])
 *
 * Native grid: 20×15 pixels, cleanly integer-upscaled 2× to 40×30px (crisp nearest-neighbor).
 * Subtle dark outline ensures crisp visibility on BOTH Light and Dark Kettu themes!
 */
import fs from 'node:fs';
import path from 'node:path';
import { encodeAnimatedGif } from './gif-builder.mjs';

const GRID_W = 20;
const GRID_H = 15;
const SCALE = 2; // 40x30 crisp GIF

function buildPalette16(map) {
  const pal = new Uint8Array(16 * 3);
  const charToIdx = new Map([['.', 0]]);
  let idx = 1;
  for (const [ch, rgb] of Object.entries(map)) {
    charToIdx.set(ch, idx);
    pal[idx * 3] = rgb[0];
    pal[idx * 3 + 1] = rgb[1];
    pal[idx * 3 + 2] = rgb[2];
    idx++;
  }
  return { pal, charToIdx };
}

function rasterizeAsciiFrame(rows, charToIdx) {
  const out = new Uint8Array(GRID_W * SCALE * GRID_H * SCALE);
  for (let y = 0; y < GRID_H; y++) {
    const row = rows[y] || '';
    for (let x = 0; x < GRID_W; x++) {
      const ch = row[x] || '.';
      const color = charToIdx.get(ch) || 0;
      if (color === 0) continue;
      for (let sy = 0; sy < SCALE; sy++) {
        const py = (y * SCALE + sy) * (GRID_W * SCALE);
        for (let sx = 0; sx < SCALE; sx++) {
          out[py + x * SCALE + sx] = color;
        }
      }
    }
  }
  return out;
}

// ============================================================================
// Companion 1: Pixel Kettu Fox (橘白尖耳小狐狸)
// ============================================================================
const FOX_PALETTE = buildPalette16({
  O: [58, 42, 36],     // warm espresso outline
  F: [228, 126, 68],   // warm terracotta fox fur
  S: [188, 92, 44],    // shaded fur
  W: [255, 245, 232],  // cream belly & tail tip
  E: [34, 24, 24],     // dark eye/nose
  P: [242, 158, 170],  // rosy cheek / inner ear
  G: [246, 204, 96],   // warm gold sparkle
  B: [116, 184, 242],  // pastel sky Zzz / screen glow
  L: [108, 122, 138],  // tiny laptop shell
  C: [164, 224, 226]   // mint spark
});

const FOX_FRAMES = {
  idle: [
    // Frame 0: curled sleeping fox, z low
    [
      '....................',
      '....................',
      '...............BB...',
      '................B...',
      '...............BB...',
      '....................',
      '.....OO....OO.......',
      '....OFWO..OWFO......',
      '....OFFFFFFFFO.OO...',
      '...OFEEFFFFEEFOFWOO.',
      '...OFFFWWWWWFFOFFWW.',
      '...OFFFFFFFFFFFFFWO.',
      '....OSSSSWWWWWSSSO..',
      '.....OOOOOOOOOOOO...',
      '....................'
    ],
    // Frame 1: breath up, z rises
    [
      '................BB..',
      '.................B..',
      '................BB..',
      '....................',
      '............B.......',
      '.....OO....OO.......',
      '....OFWO..OWFO......',
      '....OFFFFFFFFO......',
      '...OFEEFFFFEEFOOO...',
      '...OFFFWWWWWFFOFWWO.',
      '...OFFFFFFFFFFFFFWO.',
      '....OSSSSWWWWWSSSO..',
      '.....OOOOOOOOOOOO...',
      '....................',
      '....................'
    ],
    // Frame 2: breath down, calm
    [
      '....................',
      '....................',
      '....................',
      '.............BB.....',
      '..............B.....',
      '.............BB.....',
      '.....OO....OO.......',
      '....OFWO..OWFO......',
      '....OFFFFFFFFO.OO...',
      '...OFEEFFFFEEFOFWOO.',
      '...OFFFWWWWWFFOFFWW.',
      '...OFFFFFFFFFFFFFWO.',
      '....OSSSSWWWWWSSSO..',
      '.....OOOOOOOOOOOO...',
      '....................'
    ],
    // Frame 3: tail curl breath
    [
      '....................',
      '..............B.....',
      '....................',
      '....................',
      '....................',
      '.....OO....OO.......',
      '....OFWO..OWFO......',
      '....OFFFFFFFFO.OO...',
      '...OFEEFFFFEEFOFWWO.',
      '...OFFFWWWWWFFOFFWO.',
      '...OFFFFFFFFFFFFFSO.',
      '....OSSSSWWWWWSSSO..',
      '.....OOOOOOOOOOOO...',
      '....................',
      '....................'
    ]
  ],
  typing: [
    // Frame 0: sitting alert, ears perked, tail right
    [
      '....................',
      '....OO......OO......',
      '...OFOO....OOFO.....',
      '...OFPOOOOOOPFO.....',
      '...OFFFFFFFFFFO.....',
      '..OFFEOFFFFOEFFO....',
      '..OFFPFFWWFFPFFO....',
      '...OFFFFEEFFFFO..OO.',
      '....OOFFFFFFOO..OFWO',
      '.....OFFFFFFO..OFFWO',
      '....OFFFFWWFFOOFFSO.',
      '....OFFFFWWFFFFFFO..',
      '....OSSOOWWOOSSSO...',
      '.....OO..OO..OOO....',
      '....................'
    ],
    // Frame 1: tail swish up
    [
      '....................',
      '....OO......OO......',
      '...OFOO....OOFO.....',
      '...OFPOOOOOOPFO.....',
      '...OFFFFFFFFFFO.....',
      '..OFFEOFFFFOEFFO.OO.',
      '..OFFPFFWWFFPFFOOFWO',
      '...OFFFFEEFFFFO.OFWO',
      '....OOFFFFFFOO.OFFSO',
      '.....OFFFFFFO..OFFO.',
      '....OFFFFWWFFOOFFO..',
      '....OFFFFWWFFFFFO...',
      '....OSSOOWWOOSSSO...',
      '.....OO..OO..OOO....',
      '....................'
    ],
    // Frame 2: cute blink!
    [
      '....................',
      '....OO......OO......',
      '...OFOO....OOFO.....',
      '...OFPOOOOOOPFO.....',
      '...OFFFFFFFFFFO.....',
      '..OFEEOFFFFOEEFO....',
      '..OFFPFFWWFFPFFO....',
      '...OFFFFEEFFFFO..OO.',
      '....OOFFFFFFOO..OFWO',
      '.....OFFFFFFO..OFFWO',
      '....OFFFFWWFFOOFFSO.',
      '....OFFFFWWFFFFFFO..',
      '....OSSOOWWOOSSSO...',
      '.....OO..OO..OOO....',
      '....................'
    ],
    // Frame 3: ear twitch
    [
      '....................',
      '.....OO.....OO......',
      '....OFOO...OOFO.....',
      '...OFPOOOOOOPFO.....',
      '...OFFFFFFFFFFO.....',
      '..OFFEOFFFFOEFFO....',
      '..OFFPFFWWFFPFFO.OO.',
      '...OFFFFEEFFFFO.OFWO',
      '....OOFFFFFFOO.OFFWO',
      '.....OFFFFFFO..OFFSO',
      '....OFFFFWWFFOOFFFO.',
      '....OFFFFWWFFFFFFO..',
      '....OSSOOWWOOSSSO...',
      '.....OO..OO..OOO....',
      '....................'
    ]
  ],
  ready: [
    // Frame 0: eager fox + golden sparkle star
    [
      '................G...',
      '....OO......OO.GGG..',
      '...OFOO....OOFO.G...',
      '...OFPOOOOOOPFO.....',
      '...OFFFFFFFFFFO.....',
      '..OFFEOFFFFOEFFO....',
      '..OFFPFFWWFFPFFO.OO.',
      '...OFFFFEEFFFFO.OFWO',
      '....OOFFFFFFOO.OFFWO',
      '....OFFFFWWFFOOFFSO.',
      '....OFFFFWWFFFFFFO..',
      '....OSSOOWWOOSSSO...',
      '.....OO..OO..OOO....',
      '....................',
      '....................'
    ],
    // Frame 1: subtle happy hop + sparkle shift
    [
      '....OO......OO......',
      '...OFOO....OOFO..G..',
      '...OFPOOOOOOPFO.....',
      '...OFFFFFFFFFFO.....',
      '..OFFEOFFFFOEFFO.OO.',
      '..OFFPFFWWFFPFFOOFWO',
      '...OFFFFEEFFFFO.OFWO',
      '....OOFFFFFFOO.OFFSO',
      '....OFFFFWWFFOOFFFO.',
      '....OFFFFWWFFFFFFO..',
      '....OSSOOWWOOSSSO...',
      '.....OO..OO..OOO....',
      '....................',
      '....................',
      '....................'
    ]
  ],
  working: [
    // Frame 0: fox coding on tiny laptop, left paw tap + gold spark
    [
      '...............G....',
      '....OO....OO..GGG...',
      '...OFOO..OOFO..G....',
      '...OFPOOOOPFO.......',
      '...OFFFFFFFFO.......',
      '..OFFEOFFOEFFO..LLL.',
      '..OFFPFWWFPFFO.LBBBL',
      '...OFFFEEFFFO..LBBBL',
      '....OOFFFFOO...LBBBL',
      '...OFFFFWWFFO.LLLLLL',
      '...OFFFOWWFFOLLLLLL.',
      '...OSSOOWWOOSSOOOO..',
      '....OO..OO..OOO.....',
      '....................',
      '....................'
    ],
    // Frame 1: right paw tap + cyan spark
    [
      '.............C......',
      '....OO....OO........',
      '...OFOO..OOFO...G...',
      '...OFPOOOOPFO.......',
      '...OFFFFFFFFO.......',
      '..OFFEOFFOEFFO..LLL.',
      '..OFFPFWWFPFFO.LBCBL',
      '...OFFFEEFFFO..LBBBL',
      '....OOFFFFOO...LBBBL',
      '...OFFFFWWFOO.LLLLLL',
      '...OFFFFWWFSOLLLLLL.',
      '...OSSOOWWOOSSOOOO..',
      '....OO..OO..OOO.....',
      '....................',
      '....................'
    ],
    // Frame 2: paws alternate + double sparks
    [
      '.................G..',
      '....OO....OO..C.....',
      '...OFOO..OOFO.......',
      '...OFPOOOOPFO.......',
      '...OFFFFFFFFO.......',
      '..OFFEOFFOEFFO..LLL.',
      '..OFFPFWWFPFFO.LBBBL',
      '...OFFFEEFFFO..LGCBL',
      '....OOFFFFOO...LBBBL',
      '...OFFFFWWFFO.LLLLLL',
      '...OFFSOWWFFOLLLLLL.',
      '...OSSOOWWOOSSOOOO..',
      '....OO..OO..OOO.....',
      '....................',
      '....................'
    ]
  ]
};

// ============================================================================
// Companion 2: Pixel Calico Cat (三花小猫 — inspired by clawd-on-desk)
// ============================================================================
const CAT_PALETTE = buildPalette16({
  O: [54, 44, 44],     // outline
  W: [250, 246, 240],  // cream white coat
  F: [228, 146, 74],   // calico orange patch
  D: [90, 72, 66],     // calico espresso patch
  E: [32, 26, 28],     // eyes
  P: [242, 152, 170],  // pink nose/heart
  G: [246, 206, 98],   // gold spark
  B: [122, 184, 240],  // sky blue screen / Zzz
  L: [110, 120, 136]   // mini laptop
});

const CAT_FRAMES = {
  idle: [
    [
      '....................',
      '....................',
      '...............BB...',
      '................B...',
      '...............BB...',
      '....................',
      '.....OO....OO.......',
      '....OFWO..OWDO......',
      '....OFFWWWWDDDO.OO..',
      '...OWEEWWWWEEWODWFO.',
      '...OWWWWPWWWWWWOFWO.',
      '...OFFFFFFWWWWDDWWO.',
      '....OWWWWWWWWWWWWO..',
      '.....OOOOOOOOOOOO...',
      '....................'
    ],
    [
      '................BB..',
      '.................B..',
      '................BB..',
      '....................',
      '............B.......',
      '.....OO....OO.......',
      '....OFWO..OWDO......',
      '....OFFWWWWDDDO.....',
      '...OWEEWWWWEEWOOOO..',
      '...OWWWWPWWWWWWDFWO.',
      '...OFFFFFFWWWWDDWWO.',
      '....OWWWWWWWWWWWWO..',
      '.....OOOOOOOOOOOO...',
      '....................',
      '....................'
    ],
    [
      '....................',
      '....................',
      '.............BB.....',
      '..............B.....',
      '.............BB.....',
      '....................',
      '.....OO....OO.......',
      '....OFWO..OWDO......',
      '....OFFWWWWDDDO.OO..',
      '...OWEEWWWWEEWODWFO.',
      '...OWWWWPWWWWWWOFWO.',
      '...OFFFFFFWWWWDDWWO.',
      '....OWWWWWWWWWWWWO..',
      '.....OOOOOOOOOOOO...',
      '....................'
    ]
  ],
  typing: [
    [
      '....................',
      '....OO......OO......',
      '...OFFO....ODDO.....',
      '...OFFOOOOOODDO.....',
      '...OFFWWWWWWDDDO....',
      '..OWWEOOWWWWOEWWO...',
      '..OWWPWWWWWWPWWO....',
      '...OWWWWPWWWWWO..OO.',
      '....OOWWWWWWO...OFWO',
      '.....OFFWWWWWO.ODFWO',
      '....OFFWWWWWWWOODWO.',
      '....OWWWWWWWWWWWWO..',
      '....OOWWOOWWOOWWO...',
      '.....OO..OO..OOO....',
      '....................'
    ],
    [
      '....................',
      '....OO......OO......',
      '...OFFO....ODDO.....',
      '...OFFOOOOOODDO.....',
      '...OFFWWWWWWDDDO....',
      '..OWWEOOWWWWOEWWO.OO',
      '..OWWPWWWWWWPWWOOFWO',
      '...OWWWWPWWWWWO.ODWO',
      '....OOWWWWWWO..OFWO.',
      '.....OFFWWWWWO.ODWO.',
      '....OFFWWWWWWWOOWO..',
      '....OWWWWWWWWWWWWO..',
      '....OOWWOOWWOOWWO...',
      '.....OO..OO..OOO....',
      '....................'
    ],
    [
      '....................',
      '....OO......OO......',
      '...OFFO....ODDO.....',
      '...OFFOOOOOODDO.....',
      '...OFFWWWWWWDDDO....',
      '..OWEEOOWWWWOEEWO...',
      '..OWWPWWWWWWPWWO....',
      '...OWWWWPWWWWWO..OO.',
      '....OOWWWWWWO...OFWO',
      '.....OFFWWWWWO.ODFWO',
      '....OFFWWWWWWWOODWO.',
      '....OWWWWWWWWWWWWO..',
      '....OOWWOOWWOOWWO...',
      '.....OO..OO..OOO....',
      '....................'
    ]
  ],
  ready: [
    [
      '...............P.P..',
      '....OO......OOPPPPP.',
      '...OFFO....ODDO.PPP.',
      '...OFFOOOOOODDO..P..',
      '...OFFWWWWWWDDDO....',
      '..OWWEOOWWWWOEWWO...',
      '..OWWPWWWWWWPWWO.OO.',
      '...OWWWWPWWWWWO.OFWO',
      '....OOWWWWWWO..ODFWO',
      '....OFFWWWWWWWOODWO.',
      '....OWWWWWWWWWWWWO..',
      '....OOWWOOWWOOWWO...',
      '.....OO..OO..OOO....',
      '....................',
      '....................'
    ],
    [
      '....OO......OO..P.P.',
      '...OFFO....ODDOPPPP.',
      '...OFFOOOOOODDO.PP..',
      '...OFFWWWWWWDDDO....',
      '..OWWEOOWWWWOEWWO.OO',
      '..OWWPWWWWWWPWWOOFWO',
      '...OWWWWPWWWWWO.ODWO',
      '....OOWWWWWWO..OFWO.',
      '....OFFWWWWWWWOODWO.',
      '....OWWWWWWWWWWWWO..',
      '....OOWWOOWWOOWWO...',
      '.....OO..OO..OOO....',
      '....................',
      '....................',
      '....................'
    ]
  ],
  working: [
    [
      '...............G....',
      '....OO....OO..GGG...',
      '...OFFO..ODDO..G....',
      '...OFFOOOODDO.......',
      '...OFFWWWWDDDO......',
      '..OWWEOWWOEWWO..LLL.',
      '..OWWPWWWWPWWO.LBBBL',
      '...OWWWPWWWWO..LBBBL',
      '....OOWWWWOO...LBBBL',
      '...OFFWWWWWWOOLLLLLL',
      '...OWWWOWWWWWLLLLLL.',
      '...OOWWOOWWOOWOOOO..',
      '....OO..OO..OOO.....',
      '....................',
      '....................'
    ],
    [
      '.............P......',
      '....OO....OO........',
      '...OFFO..ODDO...G...',
      '...OFFOOOODDO.......',
      '...OFFWWWWDDDO......',
      '..OWWEOWWOEWWO..LLL.',
      '..OWWPWWWWPWWO.LBGPL',
      '...OWWWPWWWWO..LBBBL',
      '....OOWWWWOO...LBBBL',
      '...OFFWWWWWO.OLLLLLL',
      '...OWWWWWWWO.LLLLLL.',
      '...OOWWOOWWOOWOOOO..',
      '....OO..OO..OOO.....',
      '....................',
      '....................'
    ]
  ]
};

// ============================================================================
// Companion 3: Pixel Cloudling (小云宝 — inspired by clawd-on-desk)
// ============================================================================
const CLOUD_PALETTE = buildPalette16({
  O: [76, 94, 122],    // soft slate-blue outline
  W: [246, 250, 255],  // fluffy cloud white
  S: [204, 224, 248],  // cloud sky shadow
  E: [36, 44, 62],     // eyes
  P: [242, 162, 178],  // rosy cheeks
  G: [246, 206, 92],   // golden spark / bolt
  B: [118, 204, 236],  // cyan Zzz / glow
  V: [180, 154, 240]   // lavender sparkle
});

const CLOUD_FRAMES = {
  idle: [
    [
      '....................',
      '...............BB...',
      '................B...',
      '...............BB...',
      '......OOOOO.........',
      '....OOWWWWWOO.......',
      '...OWWWWWWWWWOO.....',
      '..OWWEEWWWWEEWWO....',
      '..OWWPWWWWWWPWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '....................',
      '....................',
      '....................'
    ],
    [
      '................BB..',
      '.................B..',
      '................BB..',
      '......OOOOO.........',
      '....OOWWWWWOO.......',
      '...OWWWWWWWWWOO.....',
      '..OWWEEWWWWEEWWO....',
      '..OWWPWWWWWWPWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '....................',
      '....................',
      '....................',
      '....................'
    ],
    [
      '....................',
      '....................',
      '.............BB.....',
      '..............B.....',
      '......OOOOO..BB.....',
      '....OOWWWWWOO.......',
      '...OWWWWWWWWWOO.....',
      '..OWWEEWWWWEEWWO....',
      '..OWWPWWWWWWPWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '....................',
      '....................',
      '....................'
    ]
  ],
  typing: [
    [
      '....................',
      '....................',
      '....................',
      '......OOOOO.........',
      '....OOWWWWWOO.......',
      '...OWWWWWWWWWOO.....',
      '..OWWEWWWWWEWWWO....',
      '..OWWPWWEEWPWWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '....................',
      '....................',
      '....................',
      '....................'
    ],
    [
      '....................',
      '....................',
      '......OOOOO.........',
      '....OOWWWWWOO.......',
      '...OWWWWWWWWWOO.....',
      '..OWWEWWWWWEWWWO....',
      '..OWWPWWEEWPWWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................'
    ],
    [
      '....................',
      '....................',
      '....................',
      '......OOOOO.........',
      '....OOWWWWWOO.......',
      '...OWWWWWWWWWOO.....',
      '..OWWEEWWWWEEWWO....',
      '..OWWPWWEEWPWWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '....................',
      '....................',
      '....................',
      '....................'
    ]
  ],
  ready: [
    [
      '...............G....',
      '..............GGG...',
      '......OOOOO....G....',
      '....OOWWWWWOO.......',
      '...OWWWWWWWWWOO..V..',
      '..OWWEWWWWWEWWWO....',
      '..OWWPWWEEWPWWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................'
    ],
    [
      '.................V..',
      '......OOOOO.........',
      '....OOWWWWWOO..G....',
      '...OWWWWWWWWWOO.....',
      '..OWWEWWWWWEWWWO....',
      '..OWWPWWEEWPWWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................'
    ]
  ],
  working: [
    [
      '..V............G....',
      '..............GGG...',
      '......OOOOO....G....',
      '....OOWWWWWOO.......',
      '...OWWWWWWWWWOO.....',
      '..OWWEWWWWWEWWWO..B.',
      '..OWWPWWEEWPWWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '........GG..........',
      '.......GG...........',
      '........G...........',
      '....................',
      '....................'
    ],
    [
      '....G............V..',
      '......OOOOO.........',
      '....OOWWWWWOO...B...',
      '...OWWWWWWWWWOO.....',
      '..OWWEWWWWWEWWWO....',
      '..OWWPWWEEWPWWWO....',
      '..OWWWWWWWWWWWWO....',
      '...OSSSSSSSSSSO.....',
      '....OOOOOOOOOO......',
      '.........GG.........',
      '........GG..........',
      '.........G..........',
      '....................',
      '....................',
      '....................'
    ]
  ]
};

const COMPANION_SPECS = {
  fox: { palette: FOX_PALETTE, frames: FOX_FRAMES },
  cat: { palette: CAT_PALETTE, frames: CAT_FRAMES },
  cloud: { palette: CLOUD_PALETTE, frames: CLOUD_FRAMES }
};

const STATE_DELAYS_CS = {
  idle: 36,    // 360ms/frame — ultra calm breathing Zzz
  typing: 26,  // 260ms/frame — gentle alert blink & tail swish
  ready: 22,   // 220ms/frame — happy subtle sparkle
  working: 18  // 180ms/frame — cozy steady coding paws
};

const spriteCache = new Map();

export function renderPixelSpriteGif(companionId, stateName) {
  const key = `${companionId}:${stateName}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const spec = COMPANION_SPECS[companionId] || COMPANION_SPECS.fox;
  const rawFrames = spec.frames[stateName] || spec.frames.idle;
  const rasterFrames = rawFrames.map((rows) => rasterizeAsciiFrame(rows, spec.palette.charToIdx));

  const buf = encodeAnimatedGif({
    width: GRID_W * SCALE,
    height: GRID_H * SCALE,
    palette: spec.palette.pal,
    colorBits: 4,
    frames: rasterFrames,
    delayCs: STATE_DELAYS_CS[stateName] || 24,
    transparentIndex: 0
  });
  spriteCache.set(key, buf);
  return buf;
}

export function writePixelCompanionSprites(themeOutDir, companionId) {
  if (!companionId || companionId === 'none') return;
  const dir = path.join(themeOutDir, 'assets', 'sprites');
  fs.mkdirSync(dir, { recursive: true });
  for (const state of ['idle', 'typing', 'ready', 'working']) {
    const buf = renderPixelSpriteGif(companionId, state);
    fs.writeFileSync(path.join(dir, `${companionId}-${state}.gif`), buf);
  }
}
