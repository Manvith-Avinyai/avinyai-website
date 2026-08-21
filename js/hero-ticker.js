/* Hero event ticker: rotates authentication events under the visualization - */
(function () {
  'use strict';

  const text = document.getElementById('tickerText');
  const time = document.getElementById('tickerTime');
  if (!text || !time) return;

  const EVENTS = [
    ['authn.verify', 'passkey accepted &mdash; device trusted', 41],
    ['authz.decide', 'policy hr-read/eu granted', 12],
    ['risk.score', 'behaviour baseline nominal', 8],
    ['agent.identity', 'workload cert issued to fin-assistant', 63],
    ['session.reeval', 'posture unchanged &mdash; access maintained', 9],
    ['authz.decide', 'pii-egress denied &mdash; scope exceeded', 11],
    ['audit.write', 'record sealed &mdash; immutable', 6]
  ];

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0;

  function render() {
    const [op, detail, ms] = EVENTS[i % EVENTS.length];
    text.innerHTML = op + ' &mdash; ' + detail;
    time.textContent = ms + ' ms';
    i += 1;
  }

  render();
  if (reduced) return;

  let timer = null;
  const start = () => { if (!timer) timer = setInterval(render, 2600); };
  const stop = () => { clearInterval(timer); timer = null; };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0.2 }).observe(text.closest('.diagram') || text);
  } else {
    start();
  }
})();
