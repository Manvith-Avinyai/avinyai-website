/* Sticky navigation: opacity shift on scroll + mobile sheet ---------------- */
(function () {
  'use strict';

  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const sheet = document.getElementById('sheet');
  const SCROLLED_AT = 24;

  if (nav) {
    let queued = false;
    const sync = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > SCROLLED_AT);
      queued = false;
    };
    sync();
    window.addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(sync);
    }, { passive: true });
  }

  if (!burger || !sheet) return;

  function setOpen(open) {
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger.addEventListener('click', () => setOpen(!sheet.classList.contains('is-open')));

  sheet.querySelectorAll('a').forEach(link =>
    link.addEventListener('click', () => setOpen(false))
  );

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sheet.classList.contains('is-open')) {
      setOpen(false);
      burger.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1080 && sheet.classList.contains('is-open')) setOpen(false);
  });
})();
