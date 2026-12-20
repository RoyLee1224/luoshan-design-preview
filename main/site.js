// 設計稿標記：可以隱藏虛線框，看上線時的樣子
(() => {
  const btn = document.querySelector('.draft-toggle');
  btn?.addEventListener('click', () => {
    const on = document.body.classList.toggle('hide-todo');
    btn.setAttribute('aria-pressed', String(!on));
    btn.textContent = on ? '顯示標記' : '隱藏標記';
  });
})();

// 手機選單：點了連結就收起來
(() => {
  const menu = document.querySelector('.nav-menu');
  menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.open = false; }));
})();

// 手機：滑過首屏後才出現「一起支持」；到了支持區或頁尾就收起來
(() => {
  const cta = document.querySelector('.mobile-cta');
  if (!cta || !('IntersectionObserver' in window)) return;
  const watched = [document.querySelector('.hero'), document.getElementById('join'), document.querySelector('.site-footer')];
  const visible = new Set();
  const io = new IntersectionObserver(entries => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    cta.classList.toggle('show', visible.size === 0);
  });
  watched.forEach(el => el && io.observe(el));
})();

// 標題：只在標點後換行，不把詞拆開（例如「明 / 天」）
(() => {
  document.querySelectorAll('h1, h2, h3').forEach(h => {
    if (getComputedStyle(h).writingMode.startsWith('vertical')) return;
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = walker.nextNode())) if (n.data.trim()) nodes.push(n);
    nodes.forEach(t => {
      const parts = t.data.match(/[^，、。！？；：]+[，、。！？；：]*|[，、。！？；：]+/g);
      if (!parts) return;
      const frag = document.createDocumentFragment();
      parts.forEach(s => {
        const span = document.createElement('span');
        span.style.display = 'inline-block';
        span.textContent = s;
        frag.append(span);
      });
      t.replaceWith(frag);
    });
  });
})();

// 一屏一段：首屏扣掉頂端設計稿列和選單的高度
(() => {
  const set = () => {
    const top = [document.querySelector('.site-header')]
      .reduce((h, el) => h + (el && getComputedStyle(el).display !== 'none' ? el.offsetHeight : 0), 0);
    document.documentElement.style.setProperty('--top', top + 'px');
  };
  set();
  // 字型載入、橫幅換行都會改變高度，跟著重算
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(set);
    [document.querySelector('.site-header')].forEach(el => el && ro.observe(el));
  } else addEventListener('resize', set);
  document.fonts?.ready.then(set);
})();

// 短段落：只在標點後面換行，每行長度平均（不會斷成「一個 / 下午」）
(() => {
  const punct = /[^，、；：。！？]+[，、；：。！？」』）]*|[，、；：。！？」』）]+/g;
  document.querySelectorAll('p, figcaption, dd').forEach(el => {
    if (el.closest('.draft-bar, nav, .nav-menu') || el.querySelector('.ln, p, li')) return;
    if (getComputedStyle(el).writingMode.startsWith('vertical')) return;
    const len = el.textContent.trim().length;
    if (len < 12 || len > 90) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = walker.nextNode())) if (n.data.trim() && !n.parentElement.closest('.todo, a, button, b, strong')) nodes.push(n);
    nodes.forEach(t => {
      const parts = t.data.match(punct);
      if (!parts || parts.length < 2) return;
      const frag = document.createDocumentFragment();
      parts.forEach(x => { const s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = x; frag.append(s); });
      t.replaceWith(frag);
    });
    el.style.textWrap = 'balance';
  });
})();

// 內文：只在詞和詞之間換行（例如不會出現「寫 / 功課」「一個下 / 午」）
(() => {
  if (!('Segmenter' in Intl)) return;
  const seg = new Intl.Segmenter('zh-Hant', { granularity: 'word' });
  const noBreakBefore = /^[，、。！？；：」』）》〉…．,.!?;:)\]%]/;
  const noBreakAfter = /[「『（《〈(\[]$/;
  // 斷詞器會拆開、但讀起來是一個詞的組合
  const KEEP = ['準備', '寫功課', '寫作業', '寫完作業', '吃晚餐', '吃飯', '看電影', '下溪', '單筆', '定期定額', '寒暑假', '小學堂', '讀全文', '說出去', '分享出去', '黏住'];
  const keep = parts => {
    const out = [];
    for (let i = 0; i < parts.length; i++) {
      let best = 1;
      for (let j = i + 2; j <= Math.min(parts.length, i + 4); j++) if (KEEP.includes(parts.slice(i, j).join(''))) best = j - i;
      out.push(parts.slice(i, i + best).join('')); i += best - 1;
    }
    return out;
  };
  const cjk = /[㐀-鿿]/;
  document.querySelectorAll('p, li, figcaption, blockquote, dt, dd, h1, h2, h3, h4').forEach(el => {
    if (el.closest('.draft-bar, nav, .nav-menu') || getComputedStyle(el).writingMode.startsWith('vertical')) return;
    if (el.querySelector('p, li, h1, h2, h3, h4, dd')) return; // 只處理最內層的文字區塊
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = walker.nextNode())) if (cjk.test(n.data)) nodes.push(n);
    if (!nodes.length) return;
    el.style.wordBreak = 'keep-all';
    el.style.overflowWrap = 'anywhere';
    nodes.forEach(t => {
      const parts = keep([...seg.segment(t.data)].map(s => s.segment));
      const frag = document.createDocumentFragment();
      parts.forEach((p, i) => {
        frag.append(p);
        const next = parts[i + 1];
        if (next && !noBreakBefore.test(next) && !noBreakAfter.test(p)) frag.append(document.createElement('wbr'));
      });
      t.replaceWith(frag);
    });
  });
})();

// 2.2 從羅山出發：地圖上的點和右邊的照片互相對應
(() => {
  const pins = [...document.querySelectorAll('.places .pin')];
  const cards = [...document.querySelectorAll('.places .place')];
  if (!pins.length) return;
  let locked = null;
  const light = key => {
    for (const el of [...pins, ...cards]) el.classList.toggle('is-on', key !== null && el.dataset.place === key);
  };
  for (const el of [...pins, ...cards]) {
    el.addEventListener('mouseenter', () => light(el.dataset.place));
    el.addEventListener('mouseleave', () => light(locked));
  }
  for (const pin of pins) {
    pin.addEventListener('focus', () => light(pin.dataset.place));
    pin.addEventListener('blur', () => light(locked));
    pin.addEventListener('click', () => {
      locked = locked === pin.dataset.place ? null : pin.dataset.place;
      light(locked);
      const card = cards.find(c => c.dataset.place === pin.dataset.place);
      if (card && matchMedia('(max-width:980px)').matches) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
})();
