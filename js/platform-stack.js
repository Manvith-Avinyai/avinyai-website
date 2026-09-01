/* Platform architecture: layer selection + detail copy --------------------- */
(function () {
  'use strict';

  const layers = Array.from(document.querySelectorAll('.stack__layer'));
  const copy = document.getElementById('stackCopy');
  if (!layers.length || !copy) return;

  const DETAIL = [
    '<strong>Experience.</strong> The channels a customer actually uses &mdash; voice, chat and messaging &mdash; handled consistently so an interaction can move between them without losing its thread.',
    '<strong>Intelligence.</strong> Understanding what was said and what was meant: intent, context and the knowledge needed to answer accurately rather than plausibly.',
    '<strong>Agent.</strong> Agents configured for a specific role, able to use tools, orchestrate a workflow, and hand over to a person when they cannot or should not complete the request.',
    '<strong>Integration.</strong> The connection into the systems where work actually happens &mdash; CRM, ERP, scheduling, EHR and custom APIs &mdash; so a conversation ends in a completed action.',
    '<strong>Trust.</strong> Identity, permissions, data protection, logging and governance applied across every layer, because our identity and security background shapes how we build.'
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
