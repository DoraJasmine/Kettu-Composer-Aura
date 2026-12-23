/**
 * 24 Solar Terms Traditional Chinese Color & Restraint Registry
 * Rooted in 《中国传统色：故宫里的色彩美学》 & solar-term-series restraint discipline:
 * each term contributes ONE disciplined traditional accent pair (light/dark WCAG >= 4.5:1)
 * plus ONE subtle corner silhouette layer (season-mapped) so text readability stays pristine.
 */

export const SOLAR_TERM_CATALOG = [
  { id: 'xiaohan',     lon: 285, zh: '小寒', en: 'Minor Cold',      season: 'winter', colorName: '黛蓝', light: '#314e72', dark: '#88add8', dotLight: '#a65063', dotDark: '#e08d9f', motif: '梅影', pentads: ['雁北乡', '鹊始巢', '雉始雊'], note: '朔风微静，宜沉心攻克一件难事。' },
  { id: 'dahan',       lon: 300, zh: '大寒', en: 'Major Cold',      season: 'winter', colorName: '胭脂', light: '#8a3548', dark: '#e38fa0', dotLight: '#b87430', dotDark: '#ebb878', motif: '暖灯', pentads: ['鸡乳', '征鸟厉疾', '水泽腹坚'], note: '岁暮清寂，点一盏柔灯收尾积项。' },
  { id: 'lichun',      lon: 315, zh: '立春', en: 'Start of Spring', season: 'spring', colorName: '春辰', light: '#396b45', dark: '#87c995', dotLight: '#a67b26', dotDark: '#e6c273', motif: '柳芽', pentads: ['东风解冻', '蛰虫始振', '鱼陟负冰'], note: '东风解冻，适合开启一个新构想。' },
  { id: 'yushui',      lon: 330, zh: '雨水', en: 'Rain Water',      season: 'spring', colorName: '天青', light: '#2d6278', dark: '#80bed6', dotLight: '#3d7863', dotDark: '#82ccae', motif: '雨珠', pentads: ['獭祭鱼', '鸿雁来', '草木萌动'], note: '润物无声，循序推进胜过急行。' },
  { id: 'jingzhe',     lon: 345, zh: '惊蛰', en: 'Awakening',       season: 'spring', colorName: '竹青', light: '#2f6b55', dark: '#79c9a9', dotLight: '#8a6822', dotDark: '#e0bc6c', motif: '春雷', pentads: ['桃始华', '仓庚鸣', '鹰化为鸠'], note: '春雷启新，唤醒搁置已久的灵感。' },
  { id: 'chunfen',     lon: 0,   zh: '春分', en: 'Vernal Equinox',  season: 'spring', colorName: '藕荷', light: '#6f4e7c', dark: '#c7a4d6', dotLight: '#a85b73', dotDark: '#e89cb4', motif: '双燕', pentads: ['玄鸟至', '雷乃发声', '始电'], note: '昼夜均分，在节奏与松弛间求平衡。' },
  { id: 'qingming',    lon: 15,  zh: '清明', en: 'Pure Brightness', season: 'spring', colorName: '青瓷', light: '#2d6668', dark: '#7ec4c7', dotLight: '#5a6e4c', dotDark: '#a6bf95', motif: '斜柳', pentads: ['桐始华', '田鼠化为鴽', '虹始见'], note: '气清景明，正是梳理重构代码之时。' },
  { id: 'guyu',        lon: 30,  zh: '谷雨', en: 'Grain Rain',      season: 'spring', colorName: '翠微', light: '#356b49', dark: '#82c79a', dotLight: '#8c6943', dotDark: '#d6b48a', motif: '茶芽', pentads: ['萍始生', '鸣鸠拂其羽', '戴胜降于桑'], note: '雨生百谷，细心打磨每一处边界。' },
  { id: 'lixia',       lon: 45,  zh: '立夏', en: 'Start of Summer', season: 'summer', colorName: '青梅', light: '#3b6d41', dark: '#8cc992', dotLight: '#a84452', dotDark: '#e88b98', motif: '青梅', pentads: ['蝼蝈鸣', '蚯蚓出', '王瓜生'], note: '万物繁茂，保持轻盈与敏捷。' },
  { id: 'xiaoman',     lon: 60,  zh: '小满', en: 'Grain Buds',      season: 'summer', colorName: '缃黄', light: '#825d15', dark: '#e3be6b', dotLight: '#3c6e50', dotDark: '#82c99e', motif: '麦穗', pentads: ['苦菜秀', '靡草死', '麦秋至'], note: '小得盈满，不过度设计方得长久。' },
  { id: 'mangzhong',   lon: 75,  zh: '芒种', en: 'Grain in Ear',    season: 'summer', colorName: '葱倩', light: '#34694a', dark: '#7fc79d', dotLight: '#8f6922', dotDark: '#e3be74', motif: '青稻', pentads: ['螳螂生', '鵙始鸣', '反舌无声'], note: '有收有种，边交付边沉淀复用。' },
  { id: 'xiazhi',      lon: 90,  zh: '夏至', en: 'Summer Solstice', season: 'summer', colorName: '碧荷', light: '#1d6b6e', dark: '#72c9cc', dotLight: '#b3546c', dotDark: '#eb94aa', motif: '荷叶', pentads: ['鹿角解', '蜩始鸣', '半夏生'], note: '日长至极，留一隅清凉专心致志。' },
  { id: 'xiaoshu',     lon: 105, zh: '小暑', en: 'Minor Heat',      season: 'summer', colorName: '靛青', light: '#2c5482', dark: '#82aee0', dotLight: '#287075', dotDark: '#78c9cf', motif: '团扇', pentads: ['温风至', '蟋蟀居宇', '鹰始鸷'], note: '温风初至，以冷静拆解复杂问题。' },
  { id: 'dashu',       lon: 120, zh: '大暑', en: 'Major Heat',      season: 'summer', colorName: '绀青', light: '#344b85', dark: '#8fa8e6', dotLight: '#9c6e24', dotDark: '#e8bf72', motif: '星浪', pentads: ['腐草为萤', '土润溽暑', '大雨时行'], note: '腐草为萤，微光亦可照见关键处。' },
  { id: 'liqiu',       lon: 135, zh: '立秋', en: 'Start of Autumn', season: 'autumn', colorName: '梧桐', light: '#825624', dark: '#e0b079', dotLight: '#596b45', dotDark: '#a6bd8e', motif: '桐叶', pentads: ['凉风至', '白露生', '寒蝉鸣'], note: '一叶知秋，及时收敛需求范围。' },
  { id: 'chushu',      lon: 150, zh: '处暑', en: 'End of Heat',     season: 'autumn', colorName: '驼沙', light: '#73583a', dark: '#d4b592', dotLight: '#3c6678', dotDark: '#8ab8cc', motif: '金穗', pentads: ['鹰乃祭鸟', '天地始肃', '禾乃登'], note: '暑气渐止，沉淀复盘所获。' },
  { id: 'bailu',       lon: 165, zh: '白露', en: 'White Dew',       season: 'autumn', colorName: '苍葭', light: '#3d636e', dark: '#8cb8c4', dotLight: '#6b7561', dotDark: '#b3bfa8', motif: '露珠', pentads: ['鸿雁来', '玄鸟归', '群鸟养羞'], note: '清露微凝，删繁就简更显通透。' },
  { id: 'qiufen',      lon: 180, zh: '秋分', en: 'Autumn Equinox',  season: 'autumn', colorName: '桂橙', light: '#8f521e', dark: '#eba96c', dotLight: '#635c47', dotDark: '#bfb79f', motif: '桂花', pentads: ['雷始收声', '蛰虫坯户', '水始涸'], note: '桂魄流香，平分秋色，从容落笔。' },
  { id: 'hanlu',       lon: 195, zh: '寒露', en: 'Cold Dew',        season: 'autumn', colorName: '黄栌', light: '#8c4a2b', dark: '#e39e7d', dotLight: '#856522', dotDark: '#dec076', motif: '秋菊', pentads: ['鸿雁来宾', '雀入大水为蛤', '菊有黄华'], note: '露寒菊明，细微处最见功力。' },
  { id: 'shuangjiang', lon: 210, zh: '霜降', en: 'Frost Descent',   season: 'autumn', colorName: '丹枫', light: '#993d3d', dark: '#eb8f8f', dotLight: '#8a6230', dotDark: '#deb580', motif: '红枫', pentads: ['豺乃祭兽', '草木黄落', '蛰虫咸俯'], note: '霜叶胜花，专注打磨核心亮点。' },
  { id: 'lidong',      lon: 225, zh: '立冬', en: 'Start of Winter', season: 'winter', colorName: '玄青', light: '#3b4f66', dark: '#94adc9', dotLight: '#7a5a42', dotDark: '#cca88d', motif: '寒枝', pentads: ['水始冰', '地始冻', '雉入大水为蜃'], note: '万物收藏，适合静心深耕底层架构。' },
  { id: 'xiaoxue',     lon: 240, zh: '小雪', en: 'Minor Snow',      season: 'winter', colorName: '藕灰', light: '#5c5273', dark: '#b5a9cf', dotLight: '#496e80', dotDark: '#95bdcf', motif: '微雪', pentads: ['虹藏不见', '天气上升地气下降', '闭塞而成冬'], note: '小雪初降，保持节奏轻盈平稳。' },
  { id: 'daxue',       lon: 255, zh: '大雪', en: 'Major Snow',      season: 'winter', colorName: '冰青', light: '#2b5e7a', dark: '#7cb8d9', dotLight: '#5a6b80', dotDark: '#a3b5cc', motif: '雪晶', pentads: ['鹖鴠不鸣', '虎始交', '荔挺出'], note: '银装素裹，心境清朗则思路澄明。' },
  { id: 'dongzhi',     lon: 270, zh: '冬至', en: 'Winter Solstice', season: 'winter', colorName: '绛青', light: '#325d73', dark: '#7db8d1', dotLight: '#b04a5a', dotDark: '#e08996', motif: '梅苞', pentads: ['蚯蚓结', '麋角解', '水泉动'], note: '日南至，一阳初生，静水流深。' }
];

// 12 representative choices for Kettu Theme Home (max 12 choices per option), covering all 4 seasons.
// The local sync CLI supports all 24 terms dynamically!
export const FEATURED_SOLAR_TERM_IDS = [
  'dongzhi',
  'daxue',
  'xiaohan',
  'lichun',
  'chunfen',
  'qingming',
  'guyu',
  'xiazhi',
  'dashu',
  'liqiu',
  'qiufen',
  'shuangjiang'
];

function hexToRgbTriplet(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function buildSolarTermPatch(term) {
  const lRgb = hexToRgbTriplet(term.light);
  const dRgb = hexToRgbTriplet(term.dark);
  const seasonBg = `assets/backgrounds/jieqi-${term.season}.svg`;

  return {
    light: {
      backgrounds: {
        window: {
          src: seasonBg,
          fit: 'cover',
          position: 'top right',
          opacity: 0.16,
          blur: 0,
          overlay: '#f8f9fb',
          overlayOpacity: 0.86
        }
      },
      colors: {
        attention: term.light,
        'attention-dot': term.dotLight,
        link: term.light,
        'link-hover': term.light,
        focus: `rgb(${lRgb} / 42%)`,
        selection: `rgb(${lRgb} / 15%)`,
        'edit-ring': term.light,
        'primary-from': term.light,
        'primary-to': term.light,
        'primary-hover-from': term.light,
        'primary-hover-to': term.light,
        'primary-ring': term.light,
        'switch-on': term.light,
        'control-on': term.light,
        send: term.light,
        'terminal-cursor': term.light,
        'message-user-border': `rgb(${lRgb} / 15%)`,
        'link-underline-color': `rgb(${lRgb} / 28%)`,
        'link-underline-hover-color': term.light,
        'composer-send-bg': term.light,
        'tab-indicator': term.light,
        'status-dot-running': term.light,
        'status-dot-active': term.light,
        'status-dot-waiting': term.dotLight,
        'status-dot-unread': term.light
      }
    },
    dark: {
      backgrounds: {
        window: {
          src: seasonBg,
          fit: 'cover',
          position: 'top right',
          opacity: 0.22,
          blur: 0,
          overlay: '#12151a',
          overlayOpacity: 0.84
        }
      },
      colors: {
        attention: term.dark,
        'attention-dot': term.dotDark,
        link: term.dark,
        'link-hover': term.dark,
        focus: `rgb(${dRgb} / 48%)`,
        selection: `rgb(${dRgb} / 20%)`,
        'edit-ring': term.dark,
        'primary-from': term.dark,
        'primary-to': term.dark,
        'primary-hover-from': term.dark,
        'primary-hover-to': term.dark,
        'primary-ring': term.dark,
        'switch-on': term.dark,
        'control-on': term.dark,
        send: term.dark,
        'terminal-cursor': term.dark,
        'message-user-border': `rgb(${dRgb} / 18%)`,
        'link-underline-color': `rgb(${dRgb} / 32%)`,
        'link-underline-hover-color': term.dark,
        'composer-send-bg': term.dark,
        'tab-indicator': term.dark,
        'status-dot-running': term.dark,
        'status-dot-active': term.dark,
        'status-dot-waiting': term.dotDark,
        'status-dot-unread': term.dark
      }
    }
  };
}

export function buildSolarTermOption(defaultId = 'dongzhi') {
  const byId = new Map(SOLAR_TERM_CATALOG.map((t) => [t.id, t]));
  const ids = [...FEATURED_SOLAR_TERM_IDS];
  if (!ids.includes(defaultId) && byId.has(defaultId)) {
    ids[0] = defaultId;
  }

  return {
    id: 'solar-term',
    type: 'choice',
    label: { 'zh-CN': '节气色韵', en: 'Solar Term Palette' },
    description: {
      'zh-CN': '依据《中国传统色》为对话框注入节气强调色与极淡边角意境（默认适配当前节气）。',
      en: 'Applies traditional Chinese solar-term accents and subtle seasonal corner geometry.'
    },
    default: defaultId,
    choices: ids.map((id) => {
      const t = byId.get(id);
      return {
        value: t.id,
        label: {
          'zh-CN': `${t.zh} · ${t.colorName}`,
          en: `${t.en} (${t.zh})`
        },
        swatch: { light: t.light, dark: t.dark },
        patch: buildSolarTermPatch(t)
      };
    })
  };
}
