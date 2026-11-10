// 主視覺探索的所有選項。網站本身（hand/style.css）的顏色都是變數，這裡每一組配色覆寫那些變數。

const ROLES = [
  // [變數, 名稱, 用在哪裡]
  ['paper', '底色', '整頁背景（上面還有一層淡淡的點點）'],
  ['ink', '文字・框線', '內文、手繪框線、頁尾底色'],
  ['accent', '主色', '按鈕、小標、日期連結'],
  ['mark', '圈選色', '手繪圈圈、波浪底線、地圖選取點'],
  ['hl', '螢光筆', '重點底色、膠帶、地圖點'],
  ['c-1', '色塊 1', '理念「長期陪伴」、每天'],
  ['c-2', '色塊 2', '理念「連結接力」、每週'],
  ['c-3', '色塊 3', '理念「分享倡議」、照顧陪伴者'],
  ['note-1', '便利貼 1', '復原力評估、大家怎麼說'],
  ['note-2', '便利貼 2', ''],
  ['note-3', '便利貼 3', ''],
  ['sec-a', '區塊底 A', '學堂的一年'],
  ['sec-b', '區塊底 B', '陪伴故事'],
  ['sec-c', '區塊底 C', '大家怎麼說'],
];

// 每組配色：core 是會寫進規範的顏色；extra 是跟著推導、不需要單獨記的顏色。
const PALETTES = [
  {
    id: 'now', name: '現行・感謝狀', short: '現行',
    idea: '目前網站的顏色，取自感謝狀的紫、桃紅、萊姆綠。國盛哥提到便利貼和下面幾個色塊比較鮮豔，和理念三色不一致。',
    core: { paper: '#fffbef', ink: '#2b2233', accent: '#6b3f8f', mark: '#d655c9', hl: '#f8d94e',
      'c-1': '#fbf3c7', 'c-2': '#e9f5c4', 'c-3': '#f6e0f1', 'note-1': '#fbe580', 'note-2': '#dcef8e', 'note-3': '#f6c4ea',
      'sec-a': '#f4f7e4', 'sec-b': '#fff6dc', 'sec-c': '#fbf6e6' },
    extra: { soft: '#5d5566', body: '#3f3848', dot: '#e9e2c9', shade: '#e6dcb8', line: '#f2a33a',
      'tag-1': '#f8d94e', 'tag-2': '#dcef8e', 'tag-3': '#a9cfe0', 'tag-4': '#f6c4ea',
      'sec-a-line': '#c9cfa8', 'sec-b-line': '#e2cf95', 'num-1': '#6b3f8f', 'num-2': '#c4512a', 'num-3': '#4f8a1f',
      river: '#7fb5cc', 'map-mtn': '#7fbf3a', 'map-coast': '#a9cfe0', paint: true },
  },
];

// 其他配色不是一個一個挑色，而是用「色階」產生（做法參考 Radix Colors、Material 3）：
// 每個色相在 OKLCH 色彩空間拉出 12 階，同一階的明度在所有色相都一樣，
// 所以理念色塊、便利貼、標籤只要取同一階，濃度自然一致。
// n：中性色（底色、文字）的色相與彩度；p：主色 [色相, 彩度, 明度]；m：圈選色；y：螢光筆；
// s：三個階段色（長期陪伴、連結接力、分享倡議）；block：色塊用第幾階（越大越濃）。
const SEEDS = [
  { id: 'calm', name: '現行・統一版', short: '統一', paint: true,
    idea: '色相和現在一樣，但改用色階：理念色塊、便利貼、標籤取同一階，濃度一致。直接回應國盛哥說便利貼太鮮豔。',
    n: [85, .018], p: [312, .13, .42], m: [345, .19], y: [95, .15], s: [[95, .14], [125, .14], [340, .12]], block: 4 },
  { id: 'green', name: '羅山綠', short: '綠',
    idea: '國盛哥說想到羅山就想到綠色。深林綠當主色，柿子橘當圈選色，底色帶一點點綠。',
    n: [115, .022], p: [155, .09, .45], m: [45, .15], y: [90, .14], s: [[95, .11], [145, .1], [45, .1]], block: 4 },
  { id: 'bluegold', name: '抱抱熊藍金', short: '藍金',
    idea: '從粉專 Logo 的藍底、仿金色熊延伸。藍色當主色，金色負責圈選和重點。',
    n: [80, .02], p: [258, .12, .45], m: [78, .13], y: [88, .14], s: [[85, .1], [250, .07], [50, .09]], block: 4 },
  { id: 'pinkgold', name: 'T 恤粉金', short: '粉金',
    idea: '學堂 T 恤的粉紅底配金色熊，大家反應很好。莓果紅當主色，金色當圈選色，底色偏暖粉。',
    n: [35, .02], p: [355, .14, .46], m: [75, .13], y: [85, .13], s: [[55, .09], [85, .1], [350, .1]], block: 4 },
  { id: 'earth', name: '大地色', short: '大地',
    idea: '赭土、陶土、橄欖綠，像花東的田和土。中性色彩度最高，像牛皮紙。最安靜、最耐看。',
    pL: .955, n: [70, .03], p: [42, .12, .46], m: [70, .12], y: [85, .11], s: [[80, .08], [115, .07], [45, .08]], block: 4 },
  { id: 'riso', name: '孔版印刷', short: '孔版', paint: false,
    idea: '參考孔版印刷（Riso）常見的螢光粉、藍、黃三色油墨。和剪紙、手繪的「手工印出來」感覺最接近。',
    n: [95, .02], p: [262, .16, .45], m: [0, .2], y: [97, .17], s: [[97, .15], [262, .09], [0, .11]], block: 4 },
  { id: 'field', name: '天空・稻田', short: '稻田',
    idea: '池上的天空藍和稻穗黃，藍色當主色，橘色當重點（互補色）。乾淨、明亮，戶外感。',
    n: [230, .012], p: [245, .11, .45], m: [55, .16], y: [92, .15], s: [[92, .13], [145, .1], [235, .08]], block: 4 },
  { id: 'quiet', name: '奶茶單色', short: '奶茶',
    idea: '嚴格的 60–30–10：九成是奶茶色的深淺，只有紫色主色和桃紅圈圈是彩色。最有質感，但童趣較少。',
    pL: .965, n: [70, .025], p: [312, .12, .42], m: [345, .17], y: [85, .09], s: [[80, .045], [110, .04], [40, .045]], block: 4 },
  { id: 'vivid', name: '剪紙鮮豔', short: '鮮豔', paint: true,
    idea: '反方向：色塊拉到第 6 階、彩度提高，和感謝狀剪紙一樣鮮豔。最有活力，但文字區要節制。',
    n: [90, .02], p: [312, .14, .42], m: [345, .21], y: [95, .17], s: [[95, .17], [125, .18], [340, .15]], block: 6 },
];


// 字體：都在 Google Fonts 上，網站可以直接用、不必另外買授權。
// 底色可以單獨換，不跟著配色。auto＝用配色本身的底色。
// sec 是三個區塊底色往底色靠的比例（0＝維持配色原本的區塊色）。
const BACKGROUNDS = [
  { id: 'auto', name: '跟著配色' },
  { id: 'cream', name: '米白（現行）', paper: '#fffbef', dot: '#e9e2c9', shade: '#e6dcb8' },
  { id: 'white', name: '純白', paper: '#ffffff', dot: '#ebe7dc', shade: '#e6e1d3' },
  { id: 'butter', name: '奶油黃', paper: '#fbf0cc', dot: '#eadba5', shade: '#e2cf90' },
  { id: 'kraft', name: '牛皮紙', paper: '#eee0c2', dot: '#dccba2', shade: '#d3bf95' },
  { id: 'sage', name: '淡山綠', paper: '#ebf1dc', dot: '#d3ddbd', shade: '#cad5b2' },
  { id: 'blush', name: '淡粉', paper: '#fbe9e3', dot: '#efd0c6', shade: '#e7c8bd' },
  { id: 'mist', name: '淡藍灰', paper: '#e8eff1', dot: '#cfdce0', shade: '#c6d4d9' },
];

const TITLE_FONTS = [
  { id: 'wenkai', name: '霞鶩文楷', family: 'LXGW WenKai TC', q: 'LXGW+WenKai+TC:wght@400;700', bold: true, note: '現行。楷書感，像老師的板書' },
  { id: 'iansui', name: '芫荽', family: 'Iansui', q: 'Iansui', bold: false, note: '手寫感，筆畫輕鬆，像寫在聯絡簿上' },
  { id: 'huninn', name: 'jf 粉圓', family: 'Huninn', q: 'Huninn', bold: false, note: '圓潤可愛，童趣最強' },
  { id: 'goround', name: '昭源圓體', family: 'Chiron GoRound TC', q: 'Chiron+GoRound+TC:wght@400;700', bold: true, note: '圓體，親切但仍然工整' },
];
const BODY_FONTS = [
  { id: 'noto', name: '思源黑體', family: 'Noto Sans TC', q: 'Noto+Sans+TC:wght@400;500;700', note: '現行。最通用、最好讀' },
  { id: 'chironhei', name: '昭源黑體', family: 'Chiron Hei HK', q: 'Chiron+Hei+HK:wght@400;500;700', note: '黑體，字面稍大、比較現代' },
  { id: 'goroundbody', name: '昭源圓體', family: 'Chiron GoRound TC', q: 'Chiron+GoRound+TC:wght@400;700', note: '圓體當內文，整體更柔和' },
];
// 推薦的三組搭配（國盛哥：挑三個來選）
const FONT_PAIRS = [
  { title: 'wenkai', body: 'noto', name: 'A　文楷＋思源黑體', note: '現行，穩重' },
  { title: 'iansui', body: 'noto', name: 'B　芫荽＋思源黑體', note: '標題更像手寫' },
  { title: 'huninn', body: 'goroundbody', name: 'C　粉圓＋昭源圓體', note: '最童趣、最柔和' },
];
const SIZES = [
  { id: 's0', name: '現在', add: 0 },
  { id: 's1', name: '大一號', add: 1 },
  { id: 's2', name: '大兩號', add: 2 },
];

// Logo：熊固定三種顏色（國盛哥：黑、仿金，加一個），底框依版面決定
const BEAR_COLORS = [
  { id: 'black', name: '黑熊', fill: '#231f20', line: '#ffffff' },
  { id: 'gold', name: '仿金熊', fill: '#c9a24a', line: '#ffffff' },
  { id: 'cream', name: '米白熊', fill: '#fbf3dc', line: '#3a2f2a' },
  { id: 'green', name: '綠熊', fill: '#2f6b45', line: '#ffffff' },
];
const LOGO_BASES = [
  { id: 'pink-dome', name: '原版粉紅拱形', shape: 'dome', bg: '#d65af0' },
  { id: 'blue', name: '粉專藍圓', shape: 'circle', bg: '#2a5a9b' },
  { id: 'pink', name: 'T 恤粉紅圓', shape: 'circle', bg: '#f2a7c3' },
  { id: 'green', name: '羅山綠圓', shape: 'circle', bg: '#2f6b45' },
  { id: 'paper', name: '米色手繪圓', shape: 'blob', bg: '#f4e8c8' },
  { id: 'none', name: '無框', shape: 'none', bg: null },
];
