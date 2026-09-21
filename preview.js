(() => {
  const frames = [...document.querySelectorAll('.design-frame')];
  const links = [...document.querySelectorAll('.preview-nav a')];
  const scaleButtons = [...document.querySelectorAll('[data-scale]')];
  let scale = 'fit';

  function resize() {
    for (const frame of frames) {
      if (!frame.hidden) {
        frame.firstElementChild.style.zoom = scale === 'fit'
          ? Math.min(1, frame.clientWidth / 1280)
          : 1;
      }
    }
  }

  function select() {
    const target = document.getElementById(location.hash.slice(1));
    const key = target?.closest('.design-frame')?.dataset.design || '2a';
    for (const frame of frames) frame.hidden = frame.dataset.design !== key;
    for (const link of links) {
      if (link.hash === '#' + key) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    document.title = '抱抱熊學堂｜' + links.find(link => link.hash === '#' + key).textContent;
    resize();
    if (target && target.id !== key) {
      requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
    } else {
      window.scrollTo(0, 0);
    }
  }

  for (const button of scaleButtons) {
    button.addEventListener('click', () => {
      scale = button.dataset.scale;
      for (const item of scaleButtons) item.setAttribute('aria-pressed', String(item === button));
      resize();
    });
  }
  for (const link of document.querySelectorAll('.design-frame a[href="#"]')) {
    link.addEventListener('click', event => event.preventDefault());
    link.setAttribute('aria-disabled', 'true');
    link.title = '設計示意，尚未串接';
  }
  document.querySelector('.preview-zoom').hidden = false;
  window.addEventListener('hashchange', select);
  window.addEventListener('resize', resize);
  select();
})();
