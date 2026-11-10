// 手機：滑過第一屏後，底部出現「一起參與」；到了參與區或頁尾就收起來，不擋內容。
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
