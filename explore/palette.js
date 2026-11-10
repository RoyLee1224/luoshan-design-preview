// 用 SEEDS 產生配色（色階 → 角色），接在「現行」後面。
(() => {
  // OKLCH → sRGB hex；超出螢幕色域時降低彩度。
  const toHex = (L, C, h) => {
    for (let c = C; c >= 0; c -= .002) {
      const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
      const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
      const lin = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
      if (lin.every(v => v >= -1e-4 && v <= 1.0001)) return '#' + lin.map(v => {
        v = Math.min(1, Math.max(0, v)); v = v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
        return Math.round(v * 255).toString(16).padStart(2, '0');
      }).join('');
    }
  };
  const lum = hex => { const [r, g, b] = [1, 3, 5].map(i => { let v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  // 明度往下調，直到對比度夠
  const darkEnough = (L, C, h, bg, min) => { let hex; while ((hex = toHex(L, C, h)) && contrast(hex, bg) < min && L > .1) L -= .01; return hex; };

  // 12 階：1–2 頁面底、3–5 色塊、6–8 線條、9–10 實心、11–12 文字（Radix 的分工）
  const STEP_L = [.985, .965, .94, .91, .88, .84, .78, .70, null, null, .50, .32];
  const STEP_C = [.06, .14, .26, .38, .5, .62, .74, .86, 1, 1, .9, .6];
  // 黃色在高明度時彩度要給多一點，不然會發灰（Radix 的黃色、琥珀色也是這樣特別處理）
  const yellowish = h => h >= 70 && h <= 115;
  const scale = (h, c, L9 = .64) => STEP_L.map((L, i) => toHex(i === 8 ? L9 : i === 9 ? L9 - .05 : L, c * STEP_C[i] * (i < 8 && yellowish(h) ? 1.7 : 1), h));

  window.buildPalette = (seed, shift = 0) => {
    const [nh, nc] = seed.n, paper = toHex(seed.pL || .975, nc, nh);
    const P = scale(seed.p[0], seed.p[1], seed.p[2]), M = scale(...seed.m, .62), Y = scale(...seed.y, .86);
    const S = seed.s.map(([h, c]) => scale(h, c));
    const k = Math.min(7, Math.max(2, seed.block + shift)) - 1; // 0-based step for colour blocks
    const accent = darkEnough(seed.p[2], seed.p[1], seed.p[0], paper, 5);
    const core = {
      paper, ink: toHex(.27, Math.min(.035, nc * 1.4), nh), accent, mark: M[8], hl: Y[4],
      'c-1': S[0][k], 'c-2': S[1][k], 'c-3': S[2][k],
      'note-1': S[0][k], 'note-2': S[1][k], 'note-3': S[2][k],
      'sec-a': S[1][1], 'sec-b': S[0][1], 'sec-c': toHex((seed.pL || .975) - .025, nc * 1.4, nh),
    };
    const extra = {
      body: darkEnough(.36, Math.min(.03, nc * 1.2), nh, paper, 7), soft: darkEnough(.5, Math.min(.03, nc * 1.2), nh, paper, 4.8),
      dot: toHex(.92, nc * 1.6, nh), shade: toHex(.89, nc * 1.8, nh), line: Y[8],
      'tag-1': S[0][k + 1], 'tag-2': S[1][k + 1], 'tag-3': S[2][k + 1], 'tag-4': P[k + 1],
      'sec-a-line': S[1][5], 'sec-b-line': S[0][5],
      'num-1': accent, 'num-2': darkEnough(.5, seed.m[1], seed.m[0], paper, 4.6), 'num-3': darkEnough(.45, seed.s[1][1], seed.s[1][0], paper, 4.6),
      river: toHex(.72, .07, 230), 'map-mtn': toHex(.7, .12, 135), 'map-coast': toHex(.84, .05, 225), paint: !!seed.paint,
    };
    // 「學堂的一年」日期是主色字壓在 sec-a 上，也要過 4.5
    if (contrast(core.accent, core['sec-a']) < 4.5) core.accent = darkEnough(seed.p[2] - .03, seed.p[1], seed.p[0], core['sec-a'], 4.6);
    return { ...seed, core, extra, scales: { 主色: P, 圈選: M, 螢光筆: Y, 階段一: S[0], 階段二: S[1], 階段三: S[2] }, blockStep: k + 1 };
  };
  PALETTES.push(...SEEDS.map(s => buildPalette(s)));
})();
