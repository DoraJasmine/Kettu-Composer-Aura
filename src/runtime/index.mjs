/**
 * Offline Zero-Permission Runtime Entrypoint v0.1.2 (`dist/composer-aura/sh.kettu/main.js`)
 *
 * Side-panel toolkit with a strictly ACYCLIC, layered navigation (Kettu `open` always PUSHES,
 * only the native top-left ← pops, and popping re-fetches `view.data`, so the parent view
 * always shows fresh state without ever being re-opened):
 *
 *   [Home · aura-toolkit-preview] (detail, pane: true — the only view `action.run` may open)
 *     ├─ scene:* / preview:*  → in-place reload (live SVG updates, no push)
 *     ├─▶ [Copy CSS · aura-toolkit-css]        (detail, leaf)
 *     ├─▶ [Fine-Tune · aura-toolkit-layers]    (list)
 *     │     ├─▶ [Pick · aura-toolkit-pick?layer=…] (detail; pick:* → in-place reload)
 *     │     │     └─▶ [Copy CSS]               (leaf)
 *     │     └─▶ [Copy CSS]                     (leaf)
 *     └─▶ [Guide · aura-toolkit-guide]         (detail, leaf)
 *
 *  - ZERO network calls, ZERO geolocation, ZERO session telemetry, ZERO status-line pollution.
 *  - No view ever opens Home or an ancestor, so the back stack can never loop.
 *  - Built-in theme users never need this toolkit — all 5 layers live in Theme Home.
 */
import {
  readExportPreferences,
  buildExportedOverlayCss,
  buildOverlayCliCommand,
  findExportOptionMeta,
  shortOptionLabel,
  normalizeExportChoice,
  findTuneLayer,
  detectScenePreset,
  applyScenePreset,
  AURA_SCENE_PRESETS,
  AURA_TUNE_LAYERS
} from './modules/interaction.mjs';
import { buildOverlayPreviewSvg } from './modules/preview-svg.mjs';

const AURA_VIEW_HOME = 'aura-toolkit-preview';
const AURA_VIEW_LAYERS = 'aura-toolkit-layers';
const AURA_VIEW_PICK = 'aura-toolkit-pick';
const AURA_VIEW_CSS = 'aura-toolkit-css';
const AURA_VIEW_GUIDE = 'aura-toolkit-guide';
const AURA_PREFS_KEY = 'aura.exportPrefs';
const AURA_BODY_SOFT_LIMIT = 19200;

/** Picks the English or Chinese copy: always `auraText(isEn, en, zh)`. */
function auraText(isEn, en, zh) {
  return isEn ? en : zh;
}

function svgBlock(prefs, isEn) {
  return ['```svg', buildOverlayPreviewSvg(prefs, { isEn }), '```'].join('\n');
}

function sceneBadge(prefs, isEn) {
  const scene = detectScenePreset(prefs);
  if (scene) {
    return { text: auraText(isEn, `Scene · ${scene.titleEn}`, `场景 · ${scene.titleZh}`), tone: 'info' };
  }
  return { text: auraText(isEn, 'Custom Mix', '自定义混搭'), tone: 'warning' };
}

function previewStateBadge(prefs, isEn) {
  const isDark = prefs.previewTheme !== 'light';
  const isWorking = prefs.previewState === 'working';
  return {
    text: isEn
      ? `${isDark ? 'Dark' : 'Light'} · ${isWorking ? 'Replying' : 'Idle'}`
      : `${isDark ? '暗色' : '浅色'} · ${isWorking ? '生成中' : '空闲'}`,
    tone: 'neutral'
  };
}

function recipeSummary(prefs, isEn) {
  return AURA_TUNE_LAYERS.map((layer) => {
    const meta = findExportOptionMeta(layer.options, prefs[layer.pref]);
    return shortOptionLabel(meta, isEn);
  }).join(' · ');
}

function copyCssAction(isEn, primary) {
  return {
    id: 'nav.css',
    label: auraText(isEn, 'Copy Overlay CSS', '复制叠加 CSS'),
    icon: 'code',
    ...(primary ? { primary: true } : {}),
    open: { view: AURA_VIEW_CSS }
  };
}

function formatInventoryText(isEn) {
  if (typeof AURA_PACK_INVENTORY === 'undefined' || !AURA_PACK_INVENTORY || !AURA_PACK_INVENTORY.summary) {
    return null;
  }
  const s = AURA_PACK_INVENTORY.summary;
  const n = (k) => (s[k] && typeof s[k].total === 'number' ? s[k].total : 0);
  return isEn
    ? `Backdrop ${n('backdrop')} · Ambient ${n('ambient')} · Border ${n('border')} · Companion ${n('companion')} · Perimeter ${n('perimeter')}`
    : `底纹 ${n('backdrop')} · 框内动效 ${n('ambient')} · 边框流光 ${n('border')} · 小宠 ${n('companion')} · 框外点缀 ${n('perimeter')}`;
}

/** Home: scene quick-switch + live preview + one clear primary action (Copy CSS). */
function buildHomeView(prefs, isEn) {
  const active = detectScenePreset(prefs);
  const isDark = prefs.previewTheme !== 'light';
  const isWorking = prefs.previewState === 'working';

  const sceneActions = AURA_SCENE_PRESETS.map((scene) => {
    const isActive = Boolean(active && active.id === scene.id);
    return {
      id: `scene:${scene.id}`,
      label: `${scene.emoji} ${isEn ? scene.en : scene.zh}`,
      description: isEn ? scene.descEn : scene.descZh,
      ...(isActive ? { icon: 'check' } : {})
    };
  });

  const body = [
    svgBlock(prefs, isEn),
    '',
    isEn
      ? `**Current recipe** · ${recipeSummary(prefs, true)}`
      : `**当前配方** · ${recipeSummary(prefs, false)}`,
    '',
    isEn
      ? '> **On Kettu’s default UI?** You don’t need this toolkit: enable **Composer Aura Studio** in **Marketplace › Installed › Themes** for all 5 layers (incl. backdrop & pet). See **Guide**.'
      : '> **用 Kettu 默认界面？** 不必用本工具箱：到 **市场 › 已安装 › 主题** 启用「灵框 · 自由定制」即享完整五层（含底纹与小宠），详见「使用指南」。'
  ].join('\n');

  return {
    scope: [auraText(isEn, 'Composer Aura', '灵框')],
    title: auraText(isEn, 'Overlay Studio', '灵框叠加工作台'),
    subtitle: auraText(
      isEn,
      '① Pick a scene  ② Fine-tune if you like  ③ Copy CSS into your 3rd-party theme',
      '① 点场景换景　② 想细调再「逐层微调」　③ 复制 CSS 贴进第三方主题'
    ),
    icon: 'sparkles',
    badges: [sceneBadge(prefs, isEn), previewStateBadge(prefs, isEn)],
    body,
    actions: [
      copyCssAction(isEn, true),
      ...sceneActions,
      {
        id: 'nav.layers',
        label: auraText(isEn, 'Fine-Tune Layers', '逐层微调'),
        description: auraText(isEn, 'Pick each layer from a full option list with live preview', '每层列出全部选项，点选即预览'),
        icon: 'tool',
        open: { view: AURA_VIEW_LAYERS }
      },
      {
        id: 'preview:theme',
        label: isDark ? auraText(isEn, 'Light Canvas', '换浅色底') : auraText(isEn, 'Dark Canvas', '换暗色底'),
        description: auraText(isEn, 'Preview only — does not change the CSS', '仅切换预览底色，不影响导出的 CSS'),
        icon: 'reload'
      },
      {
        id: 'preview:state',
        label: isWorking ? auraText(isEn, 'Show Idle', '看空闲态') : auraText(isEn, 'Show Replying', '看生成中'),
        description: auraText(isEn, 'Preview only — the beam speeds up while the agent replies', '仅切换预览状态：AI 生成回复时边框流光会加速'),
        icon: 'play'
      },
      {
        id: 'nav.guide',
        label: auraText(isEn, 'Guide', '使用指南'),
        description: auraText(isEn, 'Built-in themes, full 5-layer CLI & limitations', '内置主题、完整五层 CLI 与已知边界'),
        icon: 'info',
        open: { view: AURA_VIEW_GUIDE }
      }
    ]
  };
}

/** Fine-Tune: one row per layer showing its current value; each row pushes its Pick page. */
function buildLayersView(prefs, isEn) {
  return {
    scope: [auraText(isEn, 'Composer Aura', '灵框'), auraText(isEn, 'Fine-Tune', '逐层微调')],
    rows: AURA_TUNE_LAYERS.map((layer) => {
      const meta = findExportOptionMeta(layer.options, prefs[layer.pref]);
      return {
        id: layer.key,
        title: isEn ? layer.en : layer.zh,
        subtitle: isEn ? meta.en : meta.zh,
        icon: layer.icon,
        end: auraText(isEn, `${layer.options.length} options`, `${layer.options.length} 种`),
        actions: [
          {
            id: `nav.pick:${layer.key}`,
            label: auraText(isEn, 'Choose', '选择'),
            icon: layer.icon,
            open: { view: AURA_VIEW_PICK, params: { layer: layer.key } }
          }
        ]
      };
    }),
    actions: [copyCssAction(isEn, true)]
  };
}

/** Pick: every option of one layer as a button (current = primary ✓) above a live preview. */
function buildPickView(prefs, isEn, layer) {
  const current = findExportOptionMeta(layer.options, prefs[layer.pref]);
  const isWorking = prefs.previewState === 'working';
  const optionActions = layer.options.map((opt) => {
    const selected = opt.value === current.value;
    return {
      id: `pick:${layer.key}:${opt.value}`,
      label: shortOptionLabel(opt, isEn),
      description: isEn ? opt.en : opt.zh,
      ...(selected ? { primary: true, icon: 'check' } : {})
    };
  });
  const extra = [];
  if (layer.key === 'border') {
    extra.push({
      id: 'preview:state',
      label: isWorking ? auraText(isEn, 'Show Idle', '看空闲态') : auraText(isEn, 'Show Replying', '看生成中'),
      description: auraText(isEn, 'Preview only — the beam speeds up while the agent replies', '仅切换预览状态：AI 生成回复时边框流光会加速'),
      icon: 'play'
    });
  }
  extra.push(copyCssAction(isEn, false));

  return {
    scope: [
      auraText(isEn, 'Composer Aura', '灵框'),
      auraText(isEn, 'Fine-Tune', '逐层微调'),
      isEn ? layer.en : layer.zh
    ],
    title: isEn ? layer.en : layer.zh,
    subtitle: isEn
      ? `${layer.hintEn}. Tap an option to preview it; press ← when done.`
      : `${layer.hintZh}。点任一选项即时预览，选好点左上角 ← 返回。`,
    icon: layer.icon,
    badges: [
      { text: auraText(isEn, `Now · ${shortOptionLabel(current, true)}`, `当前 · ${shortOptionLabel(current, false)}`), tone: 'info' },
      previewStateBadge(prefs, isEn)
    ],
    body: svgBlock(prefs, isEn),
    actions: [...optionActions, ...extra]
  };
}

/** Copy CSS: a leaf page with only the paste steps and the code block (no outgoing links). */
function buildCssView(prefs, isEn) {
  const { css } = buildExportedOverlayCss(prefs);
  const assembleBody = (cssText) =>
    [
      isEn
        ? '1. Click the **copy** button on the code block below.\n2. Open **Marketplace › Installed › Themes**, click your current 3rd-party theme.\n3. Paste into **Custom CSS** and press **Apply**.'
        : '1. 点下方代码块右上角的 **复制**。\n2. 打开 **市场 › 已安装 › 主题**，点开你正在用的第三方主题。\n3. 粘贴到 **自定义 CSS**，点 **应用** 即可。',
      '',
      '```css',
      cssText.trim(),
      '```',
      '',
      isEn
        ? '> Once pasted, the overlay keeps working even if you disable this plugin. To change styles, press ← to go back.'
        : '> 粘贴后即使停用本插件，效果也会保留。想换样式，点左上角 ← 返回上一页。'
    ].join('\n');

  let body = assembleBody(css);
  if (body.length > AURA_BODY_SOFT_LIMIT) {
    const compactCss = css
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/[ \t]*\n[ \t]*/g, ' ')
      .replace(/\s*\{\s*/g, '{')
      .replace(/\s*\}\s*/g, '}\n')
      .replace(/\s*;\s*/g, ';')
      .replace(/:\s+/g, ':')
      .replace(/,\s+/g, ',')
      .replace(/\n{2,}/g, '\n')
      .trim();
    body = assembleBody(compactCss);
  }

  return {
    scope: [auraText(isEn, 'Composer Aura', '灵框'), auraText(isEn, 'Copy CSS', '复制 CSS')],
    title: auraText(isEn, 'Copy Overlay CSS', '复制叠加 CSS'),
    subtitle: auraText(isEn, 'Pure CSS for your current 3rd-party theme — no theme switch needed', '给当前第三方主题用的纯 CSS，无需切换主题'),
    icon: 'code',
    badges: [sceneBadge(prefs, isEn), { text: auraText(isEn, 'Pure CSS · ②③⑤', '纯 CSS · ②③⑤'), tone: 'neutral' }],
    fields: [
      { label: auraText(isEn, 'Recipe', '当前配方'), value: recipeSummary(prefs, isEn) },
      {
        label: auraText(isEn, 'Not included', '不含'),
        value: auraText(
          isEn,
          '① Backdrop & ④ Pet (Custom CSS cannot bundle images) — see Guide on the Studio page.',
          '① 底纹与 ④ 小宠（自定义 CSS 无法携带图片），需要时见工作台「使用指南」。'
        )
      }
    ],
    body
  };
}

/** Guide: which path fits you, the matching full 5-layer CLI and known limits (leaf). */
function buildGuideView(prefs, isEn) {
  const cli = buildOverlayCliCommand(prefs);
  const inv = formatInventoryText(isEn);
  const presetNames = AURA_SCENE_PRESETS.map((scene) => (isEn ? scene.titleEn : scene.themeZh)).join(isEn ? ', ' : '、');
  const body = isEn
    ? [
        '### Which path fits you?',
        `1. **Kettu default UI (recommended, all 5 layers)** — Marketplace › Installed › Themes › enable **Composer Aura Studio** (or a ready scene: ${presetNames}). Tweak live in Theme Home; this toolkit is not needed.`,
        '2. **Keep a 3rd-party theme · quick pure CSS** — Studio page: pick a scene → Copy Overlay CSS → paste into that theme’s Custom CSS. Covers ② Ambient + ③ Beam + ⑤ Perimeter.',
        '3. **Keep a 3rd-party theme · full 5 layers (backdrop & pet)** — clone the repo and run the command below (it follows your current recipe), then install the generated theme folder locally:',
        '',
        '```bash',
        cli,
        '```',
        '',
        '4. **Import your own assets** — `node src/cli/aura.mjs import <path-or-zip> --id=<id>` (Aura Pack, Aseprite, VS Code Pets, Shimeji, VPet, SpriteSheet, Lively, GIF/PNG/SVG), then `npm run build`.',
        '',
        '### Known limits',
        '- Pure CSS cannot carry images, so ① Backdrop and ④ Pet need path 1 or 3.',
        '- Kettu only lets actions open `pane: true` views, so this toolkit keeps 1 on-demand side-panel entry (still 0 permissions, 0 background events).'
      ].join('\n')
    : [
        '### 我该走哪条路？',
        `1. **用 Kettu 默认界面（推荐，五层齐全）**：市场 › 已安装 › 主题 › 启用 **灵框 · 自由定制**（或现成场景：${presetNames}），在主题主页实时微调，无需本工具箱。`,
        '2. **保留第三方主题 · 轻量纯 CSS**：在工作台点场景 → 复制叠加 CSS → 贴到该主题的「自定义 CSS」。覆盖 ② 框内动效 + ③ 边框流光 + ⑤ 框外点缀。',
        '3. **保留第三方主题 · 完整五层（含底纹与小宠）**：克隆仓库后运行下面这条命令（已按你当前配方生成），再「从本地文件夹安装主题」：',
        '',
        '```bash',
        cli,
        '```',
        '',
        '4. **导入个人素材**：`node src/cli/aura.mjs import <文件/目录/ZIP> --id=<英文ID>`（支持 Aura Pack / Aseprite / VS Code Pets / Shimeji / VPet / 精灵表 / Lively / GIF·PNG·SVG），再 `npm run build`。',
        '',
        '### 已知边界',
        '- 纯 CSS 无法携带图片，所以 ① 底纹与 ④ 小宠需走第 1 或第 3 条路。',
        '- Kettu 只允许动作打开 `pane: true` 视图，因此本工具箱保留 1 个按需侧栏入口（仍为 0 权限、0 后台事件）。'
      ].join('\n');

  const fields = [
    {
      label: auraText(isEn, 'Built-in themes', '内置主题位置'),
      value: auraText(isEn, 'Marketplace › Installed › Themes', '市场 › 已安装 › 主题')
    }
  ];
  if (inv) {
    fields.push({ label: auraText(isEn, 'Built-in assets', '内置素材规模'), value: inv });
  }

  return {
    scope: [auraText(isEn, 'Composer Aura', '灵框'), auraText(isEn, 'Guide', '使用指南')],
    title: auraText(isEn, 'Guide', '使用指南'),
    subtitle: auraText(isEn, 'Pick the path that matches how you use Kettu', '按你的使用方式选一条路'),
    icon: 'info',
    fields,
    body
  };
}

async function savePrefs(host, prefs) {
  await host.call('storage.set', AURA_PREFS_KEY, prefs);
}

export function bootstrapAuraPlugin(host) {
  host.on('view.data', async (req) => {
    const isEn = typeof req.locale === 'string' && req.locale.toLowerCase().startsWith('en');
    const prefs = await readExportPreferences(host);
    switch (req.view) {
      case AURA_VIEW_LAYERS:
        return buildLayersView(prefs, isEn);
      case AURA_VIEW_PICK: {
        const layer = findTuneLayer(req.params && req.params.layer) || AURA_TUNE_LAYERS[0];
        return buildPickView(prefs, isEn, layer);
      }
      case AURA_VIEW_CSS:
        return buildCssView(prefs, isEn);
      case AURA_VIEW_GUIDE:
        return buildGuideView(prefs, isEn);
      default:
        return buildHomeView(prefs, isEn);
    }
  });

  // Every action reloads the current view in place (never `open`), so the stack never grows here.
  host.on('view.action', async (req) => {
    const action = String((req && req.action) || '');
    const prev = await readExportPreferences(host);

    if (action.startsWith('scene:')) {
      const next = applyScenePreset(prev, action.slice('scene:'.length));
      if (next === prev) return { error: `Unknown scene: ${action}` };
      await savePrefs(host, next);
      return {};
    }
    if (action === 'preview:theme') {
      await savePrefs(host, { ...prev, previewTheme: prev.previewTheme === 'light' ? 'dark' : 'light' });
      return {};
    }
    if (action === 'preview:state') {
      await savePrefs(host, { ...prev, previewState: prev.previewState === 'working' ? 'idle' : 'working' });
      return {};
    }
    if (action.startsWith('pick:')) {
      const [, layerKey, value] = action.split(':');
      const layer = findTuneLayer(layerKey);
      if (!layer || !layer.options.some((opt) => opt.value === value)) {
        return { error: `Unknown option: ${action}` };
      }
      await savePrefs(host, { ...prev, [layer.pref]: normalizeExportChoice(layer.options, value, prev[layer.pref]) });
      return {};
    }
    return { error: `Unknown action: ${action}` };
  });

  host.on('action.run', async (req) => {
    if (req.action === 'open-aura-toolkit') {
      return { open: { view: AURA_VIEW_HOME } };
    }
    return { error: `Unknown action: ${req.action}` };
  });
}

if (typeof kettu !== 'undefined') {
  bootstrapAuraPlugin(kettu);
}
