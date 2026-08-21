/* AI agent access broker — simulated policy evaluation loop ---------------- */
(function () {
  'use strict';

  const root = document.getElementById('console');
  const pipe = document.getElementById('pipe');
  if (!root || !pipe) return;

  const stages = Array.from(pipe.querySelectorAll('.pipe__stage'));
  const notes = stages.map(s => s.querySelector('.pipe__note'));
  const el = {
    agent: document.getElementById('recAgent'),
    agentId: document.getElementById('recAgentId'),
    request: document.getElementById('recRequest'),
    scope: document.getElementById('recScope'),
    risk: document.getElementById('recRisk'),
    policy: document.getElementById('recPolicy'),
    log: document.getElementById('consoleLog'),
    verdict: document.getElementById('consoleVerdict')
  };

  /* Each scenario walks the same five stages; `hold` pauses for step-up
     approval, `block` stops the request at that stage. Audit always writes. */
  const SCENARIOS = [
    {
      agent: 'Finance Assistant',
      id: 'agent:fin-assistant &middot; spiffe://avinyai/fin',
      request: 'Read customer records',
      scope: 'crm.customers:read',
      risk: ['Low', 'tone-ok'],
      policy: ['Approved', 'tone-ok'],
      verdict: ['Granted', 'status--allow'],
      notes: ['mTLS &middot; workload cert', '12 rules matched', 'score 0.14', 'crm.eu-west-1', 'written &middot; immutable'],
      log: '14:02:07  allow  agent:fin-assistant  crm.customers:read  14 ms'
    },
    {
      agent: 'Support Copilot',
      id: 'agent:support-copilot &middot; spiffe://avinyai/sup',
      request: 'Export customer PII to sheet',
      scope: 'crm.customers:export',
      risk: ['High', 'tone-bad'],
      policy: ['Blocked by policy/pii-egress', 'tone-bad'],
      verdict: ['Denied', 'status--deny'],
      block: 1,
      notes: ['mTLS &middot; workload cert', 'pii-egress violated', 'score 0.81', 'not reached', 'written &middot; immutable'],
      log: '14:02:09  deny  agent:support-copilot  crm.customers:export  policy/pii-egress'
    },
    {
      agent: 'DevOps Agent',
      id: 'agent:devops-bot &middot; spiffe://avinyai/ops',
      request: 'Rotate production secret',
      scope: 'vault.prod.secrets:write',
      risk: ['Medium', 'tone-warn'],
      policy: ['Human approval required', 'tone-warn'],
      verdict: ['Challenged', 'status--challenge'],
      hold: 2,
      notes: ['mTLS &middot; workload cert', '8 rules matched', 'step-up &middot; approver sre-oncall', 'vault.prod', 'written &middot; immutable'],
      log: '14:02:11  challenge  agent:devops-bot  vault.prod.secrets:write  approver:sre-oncall'
    }
  ];

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];
  let index = 0;
  let running = false;

  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const cancel = () => { timers.forEach(clearTimeout); timers = []; };

  function mark(i, cls) {
    if (i < 0 || i >= stages.length) return;
    stages[i].className = 'pipe__stage' + (cls ? ' ' + cls : '');
  }

  function tone(node, value) {
    node.className = 'rec__v ' + value[1];
    node.textContent = value[0];
  }

  function paint(s) {
    stages.forEach((_, i) => mark(i, ''));
    notes.forEach((n, i) => { n.innerHTML = s.notes[i]; });

    el.agent.innerHTML = s.agent + '<span class="agent-id">' + s.id + '</span>';
    el.request.textContent = s.request;
    el.scope.textContent = s.scope;
    tone(el.risk, s.risk);
    tone(el.policy, s.policy);
    el.verdict.className = 'status status--idle';
    el.verdict.textContent = 'Evaluating';
    el.log.textContent = 'evaluating request…';
  }

  function settle(s) {
    el.verdict.className = 'status ' + s.verdict[1];
    el.verdict.textContent = s.verdict[0];
    el.log.textContent = s.log;
  }

  function play() {
    const s = SCENARIOS[index % SCENARIOS.length];
    index += 1;
    paint(s);

    let t = 420;
    for (let i = 0; i < stages.length; i++) {
      const step = i;
      const blocked = s.block === step;
      const held = s.hold === step;

      at(t, () => {
        mark(step - 1, 'is-done');
        mark(step, blocked ? 'is-blocked' : held ? 'is-live is-held' : 'is-live');
        el.log.textContent = stages[step].querySelector('.pipe__name').textContent.toLowerCase() + '…';
      });

      t += held ? 1500 : blocked ? 900 : 660;

      if (blocked) {
        at(t, () => { mark(stages.length - 1, 'is-done'); settle(s); });
        break;
      }
      if (held) at(t - 240, () => mark(step, 'is-live'));
      if (step === stages.length - 1) {
        at(t, () => { mark(step, 'is-done'); settle(s); });
      }
    }

    at(t + 3000, play);
  }

  function start() {
    if (running) return;
    running = true;
    play();
  }

  function stop() {
    running = false;
    cancel();
  }

  if (reduced) {
    const s = SCENARIOS[0];
    paint(s);
    stages.forEach((_, i) => mark(i, 'is-done'));
    settle(s);
    return;
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0.25 }).observe(root);
  } else {
    start();
  }
})();
