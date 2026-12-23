/**
 * Offline Zero-Permission Runtime Entrypoint v0.1.0 (`dist/composer-aura/sh.kettu/main.js`)
 *
 * Strictly on-demand 2-view toolkit (`aura-toolkit-export`, `aura-toolkit-css`):
 *  - ZERO network calls, ZERO geolocation, ZERO session telemetry, ZERO status-line pollution,
 *    ZERO pinned sidebar pane (`pane: true` removed).
 *  - Built-in theme users never need to open this toolkit — all 5 layers live in Theme Home.
 *  - 3rd-party global theme users open it on demand to copy pure-CSS overlays or get the
 *    matching full 5-layer enhanced theme pack CLI command.
 */
import {
  readExportPreferences,
  buildExportedOverlayCss,
  findExportOptionMeta,
  normalizeExportChoice,
  AURA_EXPORT_AMBIENT_OPTIONS,
  AURA_EXPORT_BORDER_OPTIONS,
  AURA_EXPORT_PERIMETER_OPTIONS,
  AURA_EXPORT_ACCENT_OPTIONS,
  AURA_EXPORT_TEMPO_OPTIONS,
  AURA_EXPORT_INTENSITY_OPTIONS
} from './modules/interaction.mjs';

function buildGuideSection(isEn) {
  if (isEn) {
    return [
      '---',
      '',
      '### Path A · Built-in Themes (Default Kettu UI, Recommended)',
      'Go to **Marketplace › Installed › Themes** to enable **Composer Aura · Custom Studio** (8 live Theme Home controls: 5 visual layers + accent + motion + radius) or any of the **5 curated presets** (Frost, Sakura, Rain, Firefly, Aurora — each with 4 clean toggles).',
      '',
      '### Path B · Lossless Overlay on 3rd-Party Global Themes',
      '- **Pure CSS (above)**: Zero-asset overlay covering inner ambient, 4-state border beam, and outer perimeter particles. Once pasted into your theme’s **Custom CSS**, it lives inside that theme — you can even disable this toolkit plugin afterwards.',
      '- **Full 5-Layer Enhanced Theme Pack (CLI)**: Want static backdrops + 4-state pixel pets on top of Nord / Wisteria Mist? Clone the repo and run the `apply-overlay.mjs` command shown above.',
      '',
      '### Path C · Creator Asset Import (Local Node.js CLI)',
      'Clone the repository and run `node src/cli/aura.mjs import <path-or-zip> --id=<id>` (supports Aura Pack, Aseprite JSON+PNG, VS Code Pets multi-GIF, Shimeji-ee, VPet PNG sequences, SpriteSheets, Lively Wallpaper, and single GIF/PNG/SVG/WebP files). Then run `compose` and `npm run build`.'
    ].join('\n');
  }

  return [
    '---',
    '',
    '### 路径 A · 使用 Kettu 原生界面（80%+ 用户推荐）',
    '直接前往 **市场 › 已安装 › 主题**，启用 **灵框 · 自由定制（五层混搭）**（Theme Home 内 8 项零重载热切：5 层视觉 + 色韵 + 节奏 + 圆角），或启用 **5 套场景预制**（初雪 / 春樱 / 雨夜 / 流萤 / 极光，均支持 4 项轻量微调）。',
    '',
    '### 路径 B · 保留第三方全局主题（如 Wisteria Mist / Nord）',
    '- **纯 CSS 无损叠加（上方代码）**：零外部资源，支持框内动态、四态边框流光与框外粒子。粘贴至主主题「自定义 CSS › 应用」后即永久归属于该主题，甚至可以停用本插件。',
    '- **完整五层增强主题包（本地 CLI）**：如需在第三方主主题上同时叠加静态底纹与四态像素精灵，在本地仓库运行上方 `apply-overlay.mjs` 命令即可无损派生增强主题包。',
    '',
    '### 路径 C · 创作者外部素材导入（本地源码工具链）',
    '克隆仓库后在项目目录通过 `node src/cli/aura.mjs import <文件/目录/ZIP> --id=<英文ID>` 导入素材（或直接让 Agent 使用仓库内置 `aura-creator` 技能自动完成导入、混搭与重构建）：',
    '',
    '| 格式 | 自动识别特征 | 默认图层 |',
    '| :--- | :--- | :---: |',
    '| **Aura Pack** | 含 `aura-pack.json`（v1/v2） | 按清单 |',
    '| **Aseprite JSON+PNG** | `.json` 含 `frames` + `meta.image` | `companion` |',
    '| **VS Code Pets / 多 GIF** | 目录含多个 `.gif`（支持 `--slow` 降速） | `companion` |',
    '| **Shimeji-ee 桌宠包** | 含 `shime1.png`（目录或 ZIP） | `companion` |',
    '| **VPet / PNG 序列帧** | 状态子目录或 `0_150.png` | `companion` |',
    '| **PNG 精灵表** | 单张 `.png` + `--cols=N` | `companion` |',
    '| **Lively Wallpaper** | 含 `LivelyInfo.json` | `backdrop` |',
    '| **单文件媒体** | `.gif`/`.png`/`.jpg`/`.webp`/`.svg` | 自动推断 |'
  ].join('\n');
}

function formatInventoryText(isEn) {
  if (typeof AURA_PACK_INVENTORY === 'undefined' || !AURA_PACK_INVENTORY || !AURA_PACK_INVENTORY.summary) {
    return null;
  }
  const s = AURA_PACK_INVENTORY.summary;
  const n = (k) => (s[k] && typeof s[k].total === 'number' ? s[k].total : 0);
  return isEn
    ? `Backdrop ${n('backdrop')} · Ambient ${n('ambient')} · Border ${n('border')} · Companion ${n('companion')} · Perimeter ${n('perimeter')}`
    : `底纹 ${n('backdrop')} · 框内动态 ${n('ambient')} · 边框流光 ${n('border')} · 精灵 ${n('companion')} · 外围装饰 ${n('perimeter')}`;
}

export function bootstrapAuraPlugin(host) {
  host.on('view.data', async (req) => {
    const isEn = typeof req.locale === 'string' && req.locale.toLowerCase().startsWith('en');

    // View 1: On-Demand 3rd-Party Overlay CSS Exporter Form (`aura-toolkit-export`)
    if (req.view === 'aura-toolkit-export' || !req.view) {
      const prefs = await readExportPreferences(host);
      return {
        fields: [
          {
            key: 'innerAmbient',
            type: 'choice',
            label: isEn ? 'Inner Animated Effect (Layer 2)' : '② 框内动态效果',
            description: isEn
              ? 'For 3rd-party global themes (e.g. Nord / Wisteria Mist). If you use Kettu’s default UI, customize all 5 layers live in Marketplace › Installed › Themes › Composer Aura instead.'
              : '专为保留 Nord / Wisteria Mist 等第三方全局主题的用户生成叠加 CSS；如使用 Kettu 原生界面，请直接前往「已安装 › 主题 › 灵框 · 自由定制」实时热切全部 5 层。',
            value: prefs.innerAmbient,
            options: AURA_EXPORT_AMBIENT_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'borderStyle',
            type: 'choice',
            label: isEn ? '4-State Border Beam (Layer 3)' : '③ 边框状态流光',
            value: prefs.borderStyle,
            options: AURA_EXPORT_BORDER_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'perimeterStyle',
            type: 'choice',
            label: isEn ? 'Outer Cap & Perimeter Particles (Layer 5)' : '⑤ 框外覆顶与粒子',
            description: isEn
              ? 'Note: Pure Custom CSS covers Layers ② ③ ⑤ + 4-state interactions. To add static backdrops or pixel pets onto a 3rd-party theme, use the CLI command shown on the next page.'
              : '提示：纯 CSS 可无损叠加 ②框内动态 / ③边框流光 / ⑤框外粒子；如需在第三方主题上同时带静态底纹与四态精灵，请在下一页复制增强主题包 CLI 命令。',
            value: prefs.perimeterStyle,
            options: AURA_EXPORT_PERIMETER_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'accentSource',
            type: 'choice',
            label: isEn ? 'Accent Hue' : '流光强调色',
            value: prefs.accentSource,
            options: AURA_EXPORT_ACCENT_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'motionTempo',
            type: 'choice',
            label: isEn ? 'Motion Tempo' : '动效节奏',
            value: prefs.motionTempo,
            options: AURA_EXPORT_TEMPO_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          },
          {
            key: 'intensity',
            type: 'choice',
            label: isEn ? 'Visibility Intensity' : '护眼可见度',
            value: prefs.intensity,
            options: AURA_EXPORT_INTENSITY_OPTIONS.map((item) => ({
              value: item.value,
              label: isEn ? item.en : item.zh
            }))
          }
        ],
        submit: {
          id: 'export.submit',
          label: isEn ? 'Generate Overlay CSS' : '生成第三方叠加 CSS',
          icon: 'code',
          primary: true
        },
        actions: [
          {
            id: 'toolkit.open-css',
            label: isEn ? 'View Last CSS & 5-Layer Guide' : '查看已生成 CSS 与使用指南',
            icon: 'code',
            open: { view: 'aura-toolkit-css' }
          }
        ]
      };
    }

    // View 2: Generated Overlay CSS + 5-Layer & Creator Guide (`aura-toolkit-css`)
    const prefs = await readExportPreferences(host);
    const { css, accentMeta, overlayCliCmd } = buildExportedOverlayCss(prefs);
    const ambMeta = findExportOptionMeta(AURA_EXPORT_AMBIENT_OPTIONS, prefs.innerAmbient);
    const bdrMeta = findExportOptionMeta(AURA_EXPORT_BORDER_OPTIONS, prefs.borderStyle);
    const perMeta = findExportOptionMeta(AURA_EXPORT_PERIMETER_OPTIONS, prefs.perimeterStyle);
    const inv = formatInventoryText(isEn);

    const fields = [
      {
        label: isEn ? 'Where to Paste (3rd-Party Theme)' : '粘贴位置（保留原全局主题）',
        value: isEn
          ? 'Marketplace › Installed › Themes › open your 3rd-party theme › Custom CSS › Apply'
          : '市场 › 已安装 › 主题 › 点开当前第三方主主题 › 自定义 CSS › 应用'
      },
      {
        label: isEn ? 'Current Pure-CSS Recipe' : '当前纯 CSS 叠加配方',
        value: isEn
          ? `${ambMeta.en} · ${bdrMeta.en} · ${perMeta.en} · ${accentMeta.en}`
          : `${ambMeta.zh} · ${bdrMeta.zh} · ${perMeta.zh} · ${accentMeta.zh}`
      },
      {
        label: isEn ? 'Full 5-Layer Theme Overlay CLI' : '完整五层增强主题包 CLI（含底纹与精灵）',
        value: overlayCliCmd,
        mono: true
      }
    ];
    if (inv) {
      fields.push({
        label: isEn ? 'Built-in Asset Catalog' : '内置五层素材规模',
        value: inv
      });
    }

    return {
      title: isEn ? 'Overlay CSS & 5-Layer Guide' : '第三方叠加 CSS 与五层指南',
      subtitle: isEn
        ? 'Zero-permission offline composer overlay generator'
        : '零权限离线生成 · 复制粘贴至第三方主主题即可生效',
      icon: 'code',
      badges: [
        { text: isEn ? 'Zero Permissions · Offline' : '零权限 · 纯离线', tone: 'success' },
        { text: isEn ? 'Composer-Only' : '仅美化输入框', tone: 'info' }
      ],
      fields,
      body: [
        isEn ? '### Copy-Paste Pure CSS Overlay' : '### 复制粘贴到第三方主主题「自定义 CSS」',
        '```css',
        css.trim(),
        '```',
        '',
        buildGuideSection(isEn)
      ].join('\n'),
      actions: [
        {
          id: 'css.edit',
          label: isEn ? 'Change Overlay Layers' : '重新配置叠加图层',
          icon: 'tool',
          primary: true,
          open: { view: 'aura-toolkit-export' }
        }
      ]
    };
  });

  host.on('view.action', async (req) => {
    if (req.action === 'export.submit') {
      const vals = (req && req.values) || {};
      const prev = await readExportPreferences(host);
      const nextPrefs = {
        innerAmbient: normalizeExportChoice(AURA_EXPORT_AMBIENT_OPTIONS, vals.innerAmbient, prev.innerAmbient),
        borderStyle: normalizeExportChoice(AURA_EXPORT_BORDER_OPTIONS, vals.borderStyle, prev.borderStyle),
        perimeterStyle: normalizeExportChoice(AURA_EXPORT_PERIMETER_OPTIONS, vals.perimeterStyle, prev.perimeterStyle),
        accentSource: normalizeExportChoice(AURA_EXPORT_ACCENT_OPTIONS, vals.accentSource, prev.accentSource),
        motionTempo: normalizeExportChoice(AURA_EXPORT_TEMPO_OPTIONS, vals.motionTempo, prev.motionTempo),
        intensity: normalizeExportChoice(AURA_EXPORT_INTENSITY_OPTIONS, vals.intensity, prev.intensity)
      };
      await host.call('storage.set', 'aura.exportPrefs', nextPrefs);

      const ambMeta = findExportOptionMeta(AURA_EXPORT_AMBIENT_OPTIONS, nextPrefs.innerAmbient);
      const bdrMeta = findExportOptionMeta(AURA_EXPORT_BORDER_OPTIONS, nextPrefs.borderStyle);
      const perMeta = findExportOptionMeta(AURA_EXPORT_PERIMETER_OPTIONS, nextPrefs.perimeterStyle);
      return {
        notice: `已生成叠加 CSS（${ambMeta.zh} · ${bdrMeta.zh} · ${perMeta.zh}）`,
        open: { view: 'aura-toolkit-css' }
      };
    }
    return { error: `Unknown action: ${req.action}` };
  });

  host.on('action.run', async (req) => {
    if (req.action === 'open-aura-toolkit') {
      return { open: { view: 'aura-toolkit-export' } };
    }
    if (req.action === 'open-aura-css') {
      return { open: { view: 'aura-toolkit-css' } };
    }
    return { error: `Unknown action: ${req.action}` };
  });
}

if (typeof kettu !== 'undefined') {
  bootstrapAuraPlugin(kettu);
}
