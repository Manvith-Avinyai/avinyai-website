/* Risk engine: highlights which verdict the engine is currently emitting ---- */
(function () {
  'use strict';

  const outs = Array.from(document.querySelectorAll('.risk-out'));
  if (!outs.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* Weighted order — most requests are allowed, few are denied outright. */
  const ORDER = [0, 0, 1, 0, 2, 0, 1];
  let i = 0;
  let timer = null;

  function tick() {
    const active = ORDER[i % ORDER.length];
    outs.forEach((out, n) => out.classList.toggle('is-on', n === active));
    i += 1;
  }

  const svg = outs[0].ownerSVGElement;
  const start = () => {
    if (timer) return;
    if (svg) svg.classList.add('is-cycling');
    tick();
    timer = setInterval(tick, 1900);
  };
  const stop = () => { clearInterval(timer); timer = null; };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(e => (e[0].isIntersecting ? start() : stop()), { threshold: 0.25 })
      .observe(svg || outs[0]);
  } else {
    start();
  }
})();
