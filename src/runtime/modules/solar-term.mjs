/**
 * Solar Term & 72-Pentad Astronomical Module (Zero external dependencies)
 * Computes accurate solar ecliptic longitude for any Gregorian date (1900–2100),
 * maps to all 24 Chinese Solar Terms + 72 pentads + traditional palace color names.
 */

export const RUNTIME_SOLAR_TERMS = [
  { id: 'xiaohan',     lon: 285, zh: '小寒', en: 'Minor Cold',      colorName: '黛蓝', hex: '#314e72', motif: '梅影', pentads: ['雁北乡', '鹊始巢', '雉始雊'], note: '朔风微静，宜沉心攻克一件难事。' },
  { id: 'dahan',       lon: 300, zh: '大寒', en: 'Major Cold',      colorName: '胭脂', hex: '#8a3548', motif: '暖灯', pentads: ['鸡乳', '征鸟厉疾', '水泽腹坚'], note: '岁暮清寂，点一盏柔灯收尾积项。' },
  { id: 'lichun',      lon: 315, zh: '立春', en: 'Start of Spring', colorName: '春辰', hex: '#396b45', motif: '柳芽', pentads: ['东风解冻', '蛰虫始振', '鱼陟负冰'], note: '东风解冻，适合开启一个新构想。' },
  { id: 'yushui',      lon: 330, zh: '雨水', en: 'Rain Water',      colorName: '天青', hex: '#2d6278', motif: '雨珠', pentads: ['獭祭鱼', '鸿雁来', '草木萌动'], note: '润物无声，循序推进胜过急行。' },
  { id: 'jingzhe',     lon: 345, zh: '惊蛰', en: 'Awakening',       colorName: '竹青', hex: '#2f6b55', motif: '春雷', pentads: ['桃始华', '仓庚鸣', '鹰化为鸠'], note: '春雷启新，唤醒搁置已久的灵感。' },
  { id: 'chunfen',     lon: 0,   zh: '春分', en: 'Vernal Equinox',  colorName: '藕荷', hex: '#6f4e7c', motif: '双燕', pentads: ['玄鸟至', '雷乃发声', '始电'], note: '昼夜均分，在节奏与松弛间求平衡。' },
  { id: 'qingming',    lon: 15,  zh: '清明', en: 'Pure Brightness', colorName: '青瓷', hex: '#2d6668', motif: '斜柳', pentads: ['桐始华', '田鼠化为鴽', '虹始见'], note: '气清景明，正是梳理重构代码之时。' },
  { id: 'guyu',        lon: 30,  zh: '谷雨', en: 'Grain Rain',      colorName: '翠微', hex: '#356b49', motif: '茶芽', pentads: ['萍始生', '鸣鸠拂其羽', '戴胜降于桑'], note: '雨生百谷，细心打磨每一处边界。' },
  { id: 'lixia',       lon: 45,  zh: '立夏', en: 'Start of Summer', colorName: '青梅', hex: '#3b6d41', motif: '青梅', pentads: ['蝼蝈鸣', '蚯蚓出', '王瓜生'], note: '万物繁茂，保持轻盈与敏捷。' },
  { id: 'xiaoman',     lon: 60,  zh: '小满', en: 'Grain Buds',      colorName: '缃黄', hex: '#825d15', motif: '麦穗', pentads: ['苦菜秀', '靡草死', '麦秋至'], note: '小得盈满，不过度设计方得长久。' },
  { id: 'mangzhong',   lon: 75,  zh: '芒种', en: 'Grain in Ear',    colorName: '葱倩', hex: '#34694a', motif: '青稻', pentads: ['螳螂生', '鵙始鸣', '反舌无声'], note: '有收有种，边交付边沉淀复用。' },
  { id: 'xiazhi',      lon: 90,  zh: '夏至', en: 'Summer Solstice', colorName: '碧荷', hex: '#1d6b6e', motif: '荷叶', pentads: ['鹿角解', '蜩始鸣', '半夏生'], note: '日长至极，留一隅清凉专心致志。' },
  { id: 'xiaoshu',     lon: 105, zh: '小暑', en: 'Minor Heat',      colorName: '靛青', hex: '#2c5482', motif: '团扇', pentads: ['温风至', '蟋蟀居宇', '鹰始鸷'], note: '温风初至，以冷静拆解复杂问题。' },
  { id: 'dashu',       lon: 120, zh: '大暑', en: 'Major Heat',      colorName: '绀青', hex: '#344b85', motif: '星浪', pentads: ['腐草为萤', '土润溽暑', '大雨时行'], note: '腐草为萤，微光亦可照见关键处。' },
  { id: 'liqiu',       lon: 135, zh: '立秋', en: 'Start of Autumn', colorName: '梧桐', hex: '#825624', motif: '桐叶', pentads: ['凉风至', '白露生', '寒蝉鸣'], note: '一叶知秋，及时收敛需求范围。' },
  { id: 'chushu',      lon: 150, zh: '处暑', en: 'End of Heat',     colorName: '驼沙', hex: '#73583a', motif: '金穗', pentads: ['鹰乃祭鸟', '天地始肃', '禾乃登'], note: '暑气渐止，沉淀复盘所获。' },
  { id: 'bailu',       lon: 165, zh: '白露', en: 'White Dew',       colorName: '苍葭', hex: '#3d636e', motif: '露珠', pentads: ['鸿雁来', '玄鸟归', '群鸟养羞'], note: '清露微凝，删繁就简更显通透。' },
  { id: 'qiufen',      lon: 180, zh: '秋分', en: 'Autumn Equinox',  colorName: '桂橙', hex: '#8f521e', motif: '桂花', pentads: ['雷始收声', '蛰虫坯户', '水始涸'], note: '桂魄流香，平分秋色，从容落笔。' },
  { id: 'hanlu',       lon: 195, zh: '寒露', en: 'Cold Dew',        colorName: '黄栌', hex: '#8c4a2b', motif: '秋菊', pentads: ['鸿雁来宾', '雀入大水为蛤', '菊有黄华'], note: '露寒菊明，细微处最见功力。' },
  { id: 'shuangjiang', lon: 210, zh: '霜降', en: 'Frost Descent',   colorName: '丹枫', hex: '#993d3d', motif: '红枫', pentads: ['豺乃祭兽', '草木黄落', '蛰虫咸俯'], note: '霜叶胜花，专注打磨核心亮点。' },
  { id: 'lidong',      lon: 225, zh: '立冬', en: 'Start of Winter', colorName: '玄青', hex: '#3b4f66', motif: '寒枝', pentads: ['水始冰', '地始冻', '雉入大水为蜃'], note: '万物收藏，适合静心深耕底层架构。' },
  { id: 'xiaoxue',     lon: 240, zh: '小雪', en: 'Minor Snow',      colorName: '藕灰', hex: '#5c5273', motif: '微雪', pentads: ['虹藏不见', '天气上升地气下降', '闭塞而成冬'], note: '小雪初降，保持节奏轻盈平稳。' },
  { id: 'daxue',       lon: 255, zh: '大雪', en: 'Major Snow',      colorName: '冰青', hex: '#2b5e7a', motif: '雪晶', pentads: ['鹖鴠不鸣', '虎始交', '荔挺出'], note: '银装素裹，心境清朗则思路澄明。' },
  { id: 'dongzhi',     lon: 270, zh: '冬至', en: 'Winter Solstice', colorName: '绛青', hex: '#325d73', motif: '梅苞', pentads: ['蚯蚓结', '麋角解', '水泉动'], note: '日南至，一阳初生，静水流深。' }
];

/**
 * Low-error astronomical solar apparent longitude (degrees [0, 360))
 * Accurate to ~0.01 deg (sufficient for solar term & pentad boundary resolution).
 */
export function computeSolarLongitude(date) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;
  const L = (280.460 + 0.9856474 * n) % 360;
  const gDeg = (357.528 + 0.9856003 * n) % 360;
  const gRad = (gDeg * Math.PI) / 180;
  const lambda = (L + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad)) % 360;
  return lambda < 0 ? lambda + 360 : lambda;
}

export function resolveSolarTermInfo(date = new Date()) {
  const lon = computeSolarLongitude(date);
  // Sector 0 = Chunfen (0 deg), map back to catalog indexed by lon
  const sector = Math.floor(lon / 15) * 15;
  const offsetDeg = lon - sector;
  const pentadIndex = Math.min(2, Math.floor(offsetDeg / 5));
  const termIdx = RUNTIME_SOLAR_TERMS.findIndex((t) => t.lon === sector);
  const term = RUNTIME_SOLAR_TERMS[termIdx >= 0 ? termIdx : 23];
  const nextTerm = RUNTIME_SOLAR_TERMS[(termIdx + 1) % RUNTIME_SOLAR_TERMS.length];
  const daysToNext = Math.max(1, Math.round((15 - offsetDeg) / 0.9856));
  const pentadNames = ['初候', '二候', '三候'];

  return {
    ok: true,
    longitude: Number(lon.toFixed(2)),
    term,
    nextTerm,
    pentadIndex,
    pentadLabel: `${pentadNames[pentadIndex]} · ${term.pentads[pentadIndex]}`,
    daysToNext
  };
}

export function createSolarTermModule() {
  return {
    id: 'solar-term',
    priority: 10,
    async getContext() {
      return resolveSolarTermInfo(new Date());
    },
    formatStatus(ctx, style) {
      if (!ctx || !ctx.ok) return null;
      return style === 'poetic'
        ? `${ctx.term.zh}${ctx.pentadLabel.slice(0, 2)}`
        : ctx.term.zh;
    },
    formatView(ctx, locale) {
      if (!ctx || !ctx.ok) return null;
      const isEn = locale === 'en';
      return {
        scope: [isEn ? ctx.term.en : `${ctx.term.zh} · ${ctx.term.colorName}`],
        badges: [{ text: isEn ? ctx.term.en : `${ctx.term.zh} · ${ctx.term.motif}`, tone: 'info' }],
        fields: [
          {
            label: isEn ? 'Current Solar Term' : '今日节气',
            value: isEn
              ? `${ctx.term.en} (${ctx.term.zh}) · Next: ${ctx.nextTerm.en} in ${ctx.daysToNext}d`
              : `${ctx.term.zh}（太阳黄经 ${ctx.longitude}°）· 距「${ctx.nextTerm.zh}」约 ${ctx.daysToNext} 天`
          },
          {
            label: isEn ? 'Traditional Palette & Pentad' : '传统色与物候',
            value: isEn
              ? `${ctx.term.colorName} (${ctx.term.hex}) · ${ctx.pentadLabel}`
              : `${ctx.term.colorName} (${ctx.term.hex}) · ${ctx.pentadLabel}`
          }
        ],
        body: isEn
          ? `### Solar Term Resonance\n> ${ctx.term.note}\n\nRecommended Theme Home preset: **Solar Term Palette → ${ctx.term.zh} · ${ctx.term.colorName}**.`
          : `### 节气微韵\n> ${ctx.term.note}\n\n在「市场 › 已安装 › 主题 › 四时微境」中选择 **节气色韵 → ${ctx.term.zh} · ${ctx.term.colorName}**，或运行斜杠命令 \`/aura-sync\` 自动对齐。`
      };
    }
  };
}
