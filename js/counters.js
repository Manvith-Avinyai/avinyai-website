/* Metric count-up, fired once when the metric row scrolls into view -------- */
(function () {
  'use strict';

  const nodes = Array.from(document.querySelectorAll('[data-count]'));
  if (!nodes.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = 1100;

  function format(value, decimals) {
    return decimals ? value.toFixed(decimals) : String(Math.round(value));
  }

  function run(node) {
    const target = parseFloat(node.dataset.value);
    const decimals = parseInt(node.dataset.decimals || '0', 10);

    if (reduced || !Number.isFinite(target)) {
      node.textContent = format(target || 0, decimals);
      return;
    }

    const started = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - started) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = format(target * eased, decimals);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (!('IntersectionObserver' in window)) {
    nodes.forEach(run);
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      run(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.6 });

  nodes.forEach(node => observer.observe(node));
})();
