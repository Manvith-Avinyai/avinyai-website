/* Contact form: inline validation + submit handling ------------------------ */
(function () {
  'use strict';

  const form = document.getElementById('contactForm');
  if (!form) return;

  const status = document.getElementById('formStatus');
  const button = document.getElementById('submitBtn');
  const label = button.querySelector('.btn__label');
  const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

  const RULES = {
    name: v => (v.trim().length >= 2 ? '' : 'Enter your full name.'),
    email: v => (EMAIL.test(v.trim()) ? '' : 'Enter a valid work email address.'),
    company: v => (v.trim().length >= 2 ? '' : 'Company is required.'),
    role: v => (v ? '' : 'Select the role that fits best.'),
    message: v => (v.trim().length >= 12 ? '' : 'A sentence or two about your environment helps us route this.')
  };

  function check(name, showError) {
    const input = form.elements[name];
    const wrap = form.querySelector('[data-field="' + name + '"]');
    if (!input || !wrap) return true;

    const message = RULES[name](input.value);
    if (showError) {
      wrap.classList.toggle('is-invalid', Boolean(message));
      wrap.querySelector('.field__error').textContent = message;
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    return !message;
  }

  function setStatus(text, kind) {
    status.textContent = text;
    status.className = 'form__status is-visible ' + kind;
  }

  Object.keys(RULES).forEach(name => {
    const input = form.elements[name];
    if (!input) return;
    input.addEventListener('blur', () => check(name, true));
    input.addEventListener('input', () => {
      const wrap = form.querySelector('[data-field="' + name + '"]');
      if (wrap.classList.contains('is-invalid')) check(name, true);
    });
  });

  form.addEventListener('submit', event => {
    event.preventDefault();

    /* Honeypot: silently accept and drop obvious bot submissions. */
    if (form.elements.website && form.elements.website.value) return;

    const names = Object.keys(RULES);
    const valid = names.map(name => check(name, true)).every(Boolean);

    if (!valid) {
      setStatus('Please complete the highlighted fields.', 'is-err');
      const firstBad = form.querySelector('.field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea');
      if (firstBad) firstBad.focus();
      return;
    }

    button.disabled = true;
    label.textContent = 'Sending…';
    status.className = 'form__status';

    /* No backend is wired up yet — swap this for the real endpoint. */
    setTimeout(() => {
      button.disabled = false;
      label.textContent = 'Request a Conversation';
      form.reset();
      setStatus('Thank you — your request is with our security team. Expect a reply within one business day.', 'is-ok');
    }, 700);
  });
})();
