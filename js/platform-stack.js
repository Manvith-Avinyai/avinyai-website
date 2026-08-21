/* Platform architecture: layer selection + detail copy --------------------- */
(function () {
  'use strict';

  const layers = Array.from(document.querySelectorAll('.stack__layer'));
  const copy = document.getElementById('stackCopy');
  if (!layers.length || !copy) return;

  const DETAIL = [
    '<strong>Identity.</strong> Every person, workload and agent gets one verifiable identity with a full lifecycle &mdash; joiner, mover, leaver, revoked &mdash; so access never outlives the reason it was granted.',
    '<strong>Access.</strong> Authorization is expressed once as policy and enforced everywhere: role for the org chart, attributes for the context, just-in-time elevation for the exception.',
    '<strong>Security.</strong> Identity, device, behaviour and threat signals are correlated into a live risk score, so anomalies change access decisions instead of filling a queue.',
    '<strong>AI Governance.</strong> Agents are first-class principals: named identity, scoped permissions, policy on every tool call, and an audit record of every action taken on your behalf.',
    '<strong>Infrastructure.</strong> The same decisions reach clouds, clusters, APIs and data stores through native enforcement points &mdash; no parallel policy model to keep in sync.'
  ];

  function select(index) {
    layers.forEach((layer, i) => {
      const active = i === index;
      layer.classList.toggle('is-active', active);
      layer.setAttribute('aria-selected', String(active));
    });
    copy.innerHTML = DETAIL[index];
  }

  layers.forEach((layer, i) => {
    layer.addEventListener('click', () => select(i));
    layer.addEventListener('mouseenter', () => select(i));
    layer.addEventListener('focus', () => select(i));
    layer.addEventListener('keydown', e => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = (i + step + layers.length) % layers.length;
      layers[next].focus();
      select(next);
    });
  });
})();
