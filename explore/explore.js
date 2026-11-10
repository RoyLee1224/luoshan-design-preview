(async () => {
  const $ = s => document.querySelector(s);
  const byId = (list, id) => list.find(x => x.id === id) || list[0];

  // ---------- state (kept in the URL hash so a combination can be shared) ----------
  const defaults = { tab: 'try', p: 'now', t: 'wenkai', b: 'noto', s: 's0', bg: 'auto', k: '0', bear: 'black', base: 'pink-dome', d: 'desktop', swipe: '0', swipe2: '0', lean: '0' };
  const state = { ...defaults, ...Object.fromEntries(new URLSearchParams(location.hash.slice(1))) };
  const save = () => {
    const diff = Object.entries(state).filter(([k, v]) => defaults[k] !== v);
    history.replaceState(null, '', diff.length ? '#' + new URLSearchParams(diff) : location.pathname);
  };

  // ---------- colour maths ----------
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const lum = hex => {
    const [r, g, b] = rgb(hex).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    return .2126 * r + .7152 * g + .0722 * b;
  };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const cmyk = hex => {
    const [r, g, b] = rgb(hex).map(v => v / 255);
    const k = 1 - Math.max(r, g, b);
    if (k === 1) return [0, 0, 0, 100];
    return [r, g, b].map(v => Math.round((1 - v - k) / (1 - k) * 100)).concat(Math.round(k * 100));
  };

  // ---------- logo ----------
  const parts = {};
  const bearReady = fetch('img/bear-parts.svg').then(r => r.text()).then(t => {
    for (const p of new DOMParser().parseFromString(t, 'image/svg+xml').querySelectorAll('path')) parts[p.getAttribute('class')] = `transform="${p.getAttribute('transform')}" d="${p.getAttribute('d')}"`;
  });
  // wobbly hand-drawn circle around the bears
  const blob = (() => {
    const cx = 944, cy = 806, pts = [];
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, r = 770 + 26 * Math.sin(i * 2.3) + 18 * Math.cos(i * 5.1);
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = `M${mid(pts[23], pts[0]).join(' ')}`;
    pts.forEach((p, i) => { d += ` Q${p.join(' ')} ${mid(p, pts[(i + 1) % 24]).join(' ')}`; });
    return d + 'Z';
  })();
  function logoSVG(bearId, baseId, { ink = '#231f20' } = {}) {
    const bear = byId(BEAR_COLORS, bearId), base = byId(LOGO_BASES, baseId);
    const dark = base.bg ? lum(base.bg) < .25 : false;
    const text = base.bg ? (dark ? (lum(bear.fill) > .3 ? bear.fill : '#fff') : '#231f20') : ink;
    let view = '144 6 1600 1600', back = '';
    if (base.shape === 'dome') { view = '0 0 1908 1516'; back = `<path fill="${base.bg}" ${parts.disc}/>`; }
    if (base.shape === 'circle') back = `<circle cx="944" cy="806" r="790" fill="${base.bg}"/>`;
    if (base.shape === 'blob') back = `<path d="${blob}" fill="${base.bg}" stroke="#2b2233" stroke-width="14"/>`;
    if (base.shape === 'none') view = '320 190 1260 1250';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}">${back}<path fill="${bear.fill}" ${parts.bear}/><path fill="${bear.line}" ${parts.line}/><path fill="${text}" ${parts.text}/></svg>`;
  }
  const svgURL = svg => 'data:image/svg+xml,' + encodeURIComponent(svg);

  // ---------- fonts ----------
  const fontHref = fonts => 'https://fonts.googleapis.com/css2?' + [...new Set(fonts.map(f => f.q))].map(q => 'family=' + q).join('&') + '&display=swap';

  // ---------- the CSS injected into the real site ----------
  function themeCSS(st) {
    const base = byId(PALETTES, st.p), pal = base.scales && st.k !== '0' ? buildPalette(base, +st.k) : base, tf = byId(TITLE_FONTS, st.t), bf = byId(BODY_FONTS, st.b), add = byId(SIZES, st.s).add;
    const vars = { ...pal.core, ...pal.extra };
    delete vars.paint;
    const bg = byId(BACKGROUNDS, st.bg);
    if (bg.paper) {
      // the three section bands lean toward the chosen paper so the page reads as one sheet
      Object.assign(vars, { paper: bg.paper, dot: bg.dot, shade: bg.shade });
      for (const k of ['sec-a', 'sec-b', 'sec-c']) vars[k] = `color-mix(in srgb,${pal.core[k]} 45%,${bg.paper})`;
    }
    let css = ':root{' + Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(';');
    if (!pal.extra.paint) css += ';--paint-a:none;--paint-b:none';
    css += `;--hand:"${tf.family}","LXGW WenKai TC",serif;--sans:"${bf.family}","Noto Sans TC",sans-serif}`;
    if (!tf.bold) css += 'h1,h2,h3,h4,.brand,.eyebrow,.sticky-notes strong,.notes-wall q,.year-label span,.num strong,.pin::after{font-synthesis-weight:none}';
    if (add) {
      css += `body{font-size:${17 + add}px}.lead{font-size:${19 + add}px}.section-head p:not(.eyebrow){font-size:${18 + add}px}`;
      css += `.stage p,.story p,.num p{font-size:${16 + add}px}.act p,.small,.sticky-notes li,.contact{font-size:${15 + add}px}.notes-wall span,.act-date{font-size:${13 + add}px}`;
      css += `@media (max-width:600px){body{font-size:${16 + add}px}.lead{font-size:${16 + add}px}}`;
    }
    // 真的手機上捲軸是浮在畫面上、不捲動時會消失；預覽時把電腦的捲軸藏起來才像
    if (st.d === 'phone') css += 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}';
    // 理念三階段：卡片橫排可滑，上方留空間給探出頭的剪紙孩子，箭頭改回向右
    if (st.swipe2 === '1') css += '@media (max-width:600px){.stages{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:30px;margin:10px -16px 0;padding:70px 16px 16px;scrollbar-width:none}.stages::-webkit-scrollbar{display:none}.stages>li{flex:0 0 76%;scroll-snap-align:center}.stage:not(:last-child)::after{content:"→";left:auto;right:-26px;top:44%;bottom:auto;font-size:24px}}';
    if (st.swipe === '1') css += '@media (max-width:600px){.acts{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:16px;margin-inline:-16px;padding:6px 16px 14px;scrollbar-width:none}.acts>li{flex:0 0 74%;scroll-snap-align:center}.year-row{gap:12px}}';
    if (st.lean === '1') css += '@media (max-width:600px){.act p,.story p{display:none}.act .polaroid{margin-bottom:8px}}';
    return css;
  }
  function dressSite(doc, st) {
    if (!doc || !doc.head) return;
    let link = doc.getElementById('x-font');
    if (!link) { link = doc.createElement('link'); link.id = 'x-font'; link.rel = 'stylesheet'; doc.head.append(link); }
    const href = fontHref([byId(TITLE_FONTS, st.t), byId(BODY_FONTS, st.b)]);
    if (link.href !== href) link.href = href;
    let style = doc.getElementById('x-theme');
    if (!style) { style = doc.createElement('style'); style.id = 'x-theme'; doc.head.append(style); }
    style.textContent = themeCSS(st);
    const pal = byId(PALETTES, st.p);
    const logo = svgURL(logoSVG(st.bear, st.base, { ink: pal.core.ink }));
    const footLogo = svgURL(logoSVG(st.bear, st.base, { ink: '#fff' }));
    doc.querySelectorAll('.brand img').forEach((img, i) => { img.src = img.closest('footer') ? footLogo : logo; img.style.height = 'auto'; });
  }

  // ---------- tab 1: try it on the site ----------
  const site = $('#site');
  const opt = (html, pressed, onClick) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.innerHTML = html;
    b.setAttribute('aria-pressed', pressed); b.addEventListener('click', onClick); return b;
  };
  const swatchHTML = pal => '<span class="swatches">' + ['paper', 'accent', 'mark', 'c-1', 'c-2', 'c-3'].map(k => `<i style="background:${pal.core[k]}"></i>`).join('') + '</span>';
  function renderControls() {
    $('#opt-palette').replaceChildren(...PALETTES.map(p => opt(`${swatchHTML(p)}<span>${p.name}</span>`, state.p === p.id, () => set({ p: p.id }))));
    $('#opt-pair').replaceChildren(...FONT_PAIRS.map(f => opt(`<span>${f.name}<small>${f.note}</small></span>`, state.t === f.title && state.b === f.body, () => set({ t: f.title, b: f.body }))));
    $('#opt-bg').replaceChildren(...BACKGROUNDS.map(b => {
      const hex = b.paper || byId(PALETTES, state.p).core.paper;
      return opt(`<span class="paper-chip" style="background-color:${hex};--dot:${b.dot || byId(PALETTES, state.p).extra.dot}"></span><span>${b.name}</span>`, state.bg === b.id, () => set({ bg: b.id }));
    }));
    const hasScale = !!byId(PALETTES, state.p).scales;
    $('#opt-k').replaceChildren(...[['-1', '淡一階'], ['0', '標準'], ['1', '濃一階']].map(([id, n]) => opt(n, state.k === id, () => set({ k: id }))));
    $('#opt-k').style.opacity = hasScale ? 1 : .45;
    $('#k-hint').textContent = hasScale ? `理念色塊、便利貼、標籤一起調整，目前用第 ${Math.min(7, Math.max(2, byId(PALETTES, state.p).block + +state.k))} 階。` : '「現行」是手挑的顏色，沒有色階，這個選項不會有作用。';
    $('#opt-size').replaceChildren(...SIZES.map(s => opt(s.name, state.s === s.id, () => set({ s: s.id }))));
    $('#opt-device').replaceChildren(...[['desktop', '電腦'], ['tablet', '平板'], ['phone', '手機']].map(([id, n]) => opt(n, state.d === id, () => set({ d: id }))));
    const fill = (sel, list, key) => { sel.innerHTML = list.map(x => `<option value="${x.id}">${x.name}</option>`).join(''); sel.value = state[key]; sel.onchange = () => set({ [key]: sel.value }); };
    fill($('#sel-title'), TITLE_FONTS, 't'); fill($('#sel-body'), BODY_FONTS, 'b');
    fill($('#sel-bear'), BEAR_COLORS, 'bear'); fill($('#sel-base'), LOGO_BASES, 'base');
    $('#logo-mini').innerHTML = logoSVG(state.bear, state.base) + logoSVG(state.bear, state.base).replace('<svg ', '<svg style="width:32px" ');
    $('#chk-swipe').checked = state.swipe === '1'; $('#chk-swipe2').checked = state.swipe2 === '1'; $('#chk-lean').checked = state.lean === '1';
    $('#device').className = 'device ' + state.d;
    $('#mobile-opts').style.opacity = state.d === 'phone' ? 1 : .55;
  }
  $('#chk-swipe2').onchange = e => set({ swipe2: e.target.checked ? '1' : '0' });
  $('#chk-swipe').onchange = e => set({ swipe: e.target.checked ? '1' : '0' });
  $('#chk-lean').onchange = e => set({ lean: e.target.checked ? '1' : '0' });

  site.addEventListener('load', () => dressSite(site.contentDocument, state));

  function set(patch) {
    Object.assign(state, patch); save(); renderControls();
    dressSite(site.contentDocument, state);
    if ('p' in patch || 't' in patch || 'b' in patch || 'bear' in patch || 'base' in patch) { renderLockups(); dressThumbs(); }
  }

  // ---------- tab 2: palettes side by side ----------
  const thumbs = [];
  function renderCompare() {
    $('#compare').replaceChildren(...PALETTES.map(p => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'thumb';
      b.innerHTML = `<div class="frame"><iframe loading="lazy" tabindex="-1" title="${p.name}" src="../hand/index.html"></iframe></div><div class="cap"><b>${p.name}</b></div>`;
      const f = b.querySelector('iframe');
      f.addEventListener('load', () => dressThumb(f, p));
      thumbs.push([f, p]);
      b.addEventListener('click', () => { set({ p: p.id }); showTab('try'); });
      return b;
    }));
    fitThumbs();
  }
  const dressThumb = (f, p) => {
    const doc = f.contentDocument; if (!doc) return;
    dressSite(doc, { ...state, p: p.id, bg: 'auto', swipe: '0', swipe2: '0', lean: '0' });
    let s = doc.getElementById('x-thumb');
    if (!s) { s = doc.createElement('style'); s.id = 'x-thumb'; s.textContent = '.hero,.idea .section-head p:not(.eyebrow){display:none}.idea{padding-top:40px}html{overflow:hidden}'; doc.head.append(s); }
  };
  const dressThumbs = () => thumbs.forEach(([f, p]) => dressThumb(f, p));
  const fitThumbs = () => { const w = $('#compare .frame')?.clientWidth; if (w) $('#compare').style.setProperty('--k', w / 1280); };
  addEventListener('resize', fitThumbs);

  // ---------- tab 3: palette spec ----------
  function renderSpec() {
    $('#spec').innerHTML = PALETTES.map(p => {
      const c = p.core;
      const chips = ROLES.map(([k, name, use]) => {
        const hex = c[k], [r, g, b] = rgb(hex), [C, M, Y, K] = cmyk(hex);
        return `<div class="chip"><div class="c" style="background:${hex}"></div><div><b>${name}</b><br><code>${hex.toUpperCase()}</code><br><code>R${r} G${g} B${b}</code><br><code>C${C} M${M} Y${Y} K${K}</code>${use ? `<br><span>${use}</span>` : ''}</div></div>`;
      }).join('');
      const pairs = [
        ['內文', p.extra.body, c.paper, 4.5], ['小標・日期', c.accent, c.paper, 4.5], ['按鈕字', '#ffffff', c.accent, 4.5],
        ['便利貼上的字', c.ink, c['note-1'], 4.5], ['學堂的一年日期', c.accent, c['sec-a'], 4.5], ['次要文字', p.extra.soft, c.paper, 4.5],
      ];
      const checks = pairs.map(([n, fg, bg, min]) => {
        const r = contrast(fg, bg);
        return `<div class="ck"><span class="demo" style="color:${fg};background:${bg}">字</span>${n} <b class="${r >= min ? 'ok' : 'bad'}">${r.toFixed(1)}</b></div>`;
      }).join('');
      const scales = p.scales ? `<div class="scales"><div class="scale-head"><span></span>${Array.from({ length: 12 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div>` +
        Object.entries(p.scales).map(([n, list]) => `<div class="scale-row"><b>${n}</b>${list.map((hex, i) => `<i title="${n} 第 ${i + 1} 階 ${hex}" class="${i + 1 === p.blockStep && n.startsWith('階段') ? 'on' : ''}" style="background:${hex}"></i>`).join('')}</div>`).join('') +
        `<p class="scale-note">1–2 頁面底色、3–5 色塊、6–8 線條、9–10 實心（按鈕、圈圈）、11–12 文字。框起來的是理念色塊和便利貼用的第 ${p.blockStep} 階：三個色相同一階，所以濃度一致。</p></div>` : '';
      return `<article class="pal"><h3>${p.name}</h3><p>${p.idea}</p>${scales}<div class="chips">${chips}</div><div class="checks">${checks}</div></article>`;
    }).join('') + renderBgSpec();
  }

  function renderBgSpec() {
    const bgs = BACKGROUNDS.filter(b => b.paper);
    const chips = bgs.map(b => {
      const [r, g, bl] = rgb(b.paper), [C, M, Y, K] = cmyk(b.paper);
      return `<div class="chip"><div class="c paper-chip" style="background-color:${b.paper};--dot:${b.dot}"></div><div><b>${b.name}</b><br><code>${b.paper.toUpperCase()}</code><br><code>R${r} G${g} B${bl}</code><br><code>C${C} M${M} Y${Y} K${K}</code></div></div>`;
    }).join('');
    // worst case per background: the lowest of body text, accent and secondary text across all palettes
    const rows = bgs.map(b => {
      const cells = PALETTES.map(p => {
        const r = Math.min(contrast(p.extra.body, b.paper), contrast(p.core.accent, b.paper), contrast(p.extra.soft, b.paper));
        return `<td class="${r >= 4.5 ? 'ok' : 'bad'}">${r.toFixed(1)}</td>`;
      }).join('');
      return `<tr><th>${b.name}</th>${cells}</tr>`;
    }).join('');
    return `<article class="pal"><h3>底色候選</h3><p>底色可以和配色分開選（「套到網站上看」的「底色」）。下表是每個底色配上每組配色時，內文、小標、次要文字三者中最低的對比度，4.5 以上才合格。</p><div class="chips">${chips}</div>
      <table class="bgtable"><tr><th></th>${PALETTES.map(p => `<th>${p.short}</th>`).join('')}</tr>${rows}</table></article>`;
  }

  // ---------- tab 4: fonts ----------
  const SAMPLE_H = '用陪伴，開啟孩子的明天';
  const SAMPLE_P = '每天放學後，孩子背著書包走進學堂。寫完作業、吃過晚餐，老師陪他們聊今天發生的事。十二年來，我們相信長期的陪伴，能讓孩子自在地往前跑。';
  function renderFonts() {
    // ask for the glyphs up front; otherwise some browsers keep the fallback face until a later repaint
    const text = SAMPLE_H + SAMPLE_P + '抱抱熊學堂長期陪伴連結接力分享倡議0123456789px';
    for (const f of [...TITLE_FONTS, ...BODY_FONTS]) for (const w of [400, 700]) document.fonts.load(`${w} 40px "${f.family}"`, text);
    $('#pairs').innerHTML = FONT_PAIRS.map(f => {
      const t = byId(TITLE_FONTS, f.title), b = byId(BODY_FONTS, f.body);
      return `<div class="pair"><div class="lab">${f.name}・${f.note}</div><h3 style="font-family:'${t.family}';font-weight:${t.bold ? 700 : 400}">${SAMPLE_H}</h3><p style="font-family:'${b.family}'">${SAMPLE_P}</p></div>`;
    }).join('');
    $('#titles').innerHTML = TITLE_FONTS.map(t => `<div class="spec"><div class="lab">${t.name}（${t.family}）・${t.note}${t.bold ? '' : '・只有一種粗細'}</div><div class="big" style="font-family:'${t.family}'">抱抱熊學堂</div><div class="mid" style="font-family:'${t.family}'">${SAMPLE_H}</div><div class="mid" style="font-family:'${t.family}'">長期陪伴　連結接力　分享倡議</div></div>`).join('');
    $('#bodies').innerHTML = BODY_FONTS.map(b => `<div class="spec"><div class="lab">${b.name}（${b.family}）・${b.note}</div>${[16, 17, 19].map(px => `<p class="p" style="font-family:'${b.family}';font-size:${px}px"><b>${px}px</b>　${SAMPLE_P}</p>`).join('')}</div>`).join('');
  }

  // ---------- tab 5: logo ----------
  function renderLogos() {
    const head = '<div></div>' + LOGO_BASES.map(b => `<div class="h">${b.name}</div>`).join('');
    const rows = BEAR_COLORS.map(bear => `<div class="rh">${bear.name}</div>` + LOGO_BASES.map(base => {
      const [p, q] = [rgb(bear.fill), rgb(base.bg || '#fffbef')];
      if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 90) return '<div></div>'; // bear would vanish into its background
      const svg = logoSVG(bear.id, base.id);
      return `<div class="lg" data-bear="${bear.id}" data-base="${base.id}" title="套到網站上看">${svg}<div class="fav">${svg}</div></div>`;
    }).join('')).join('');
    $('#logo-grid').innerHTML = head + rows;
    $('#logo-grid').onclick = e => { const c = e.target.closest('.lg'); if (c) { set({ bear: c.dataset.bear, base: c.dataset.base }); showTab('try'); } };
  }
  function renderLockups() {
    const pal = byId(PALETTES, state.p);
    $('#lockups').innerHTML = TITLE_FONTS.flatMap(t => [
      `<div class="lockup" style="background:${pal.core.paper};color:${pal.core.ink}">${logoSVG(state.bear, state.base, { ink: pal.core.ink })}<div><b style="font-family:'${t.family}'">抱抱熊學堂</b><small>陪伴・接力・倡議</small><small>${t.name}</small></div></div>`,
      `<div class="lockup" style="background:${pal.core.ink};color:#fff">${logoSVG(state.bear, state.base, { ink: '#fff' })}<div><b style="font-family:'${t.family}'">抱抱熊學堂</b><small>頁尾・深色底</small></div></div>`,
    ]).join('');
  }

  // ---------- tabs ----------
  function showTab(id) {
    state.tab = id; save();
    document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === id));
    document.querySelectorAll('.panel').forEach(p => { p.hidden = p.id !== 'tab-' + id; });
    if (id === 'compare') { if (!thumbs.length) renderCompare(); fitThumbs(); }
    if (id === 'try') { if (!site.getAttribute('src')) site.src = '../hand/index.html'; }
  }
  document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); });

  renderSpec(); renderFonts();
  await bearReady;
  renderControls(); renderLogos(); renderLockups();
  showTab(state.tab);
})();
