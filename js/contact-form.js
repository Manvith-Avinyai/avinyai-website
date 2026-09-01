/* Contact form: inline validation + delivery ------------------------------- */
(function () {
  'use strict';

  /* Formspree endpoint. If this is ever emptied, the form falls back to opening
     the visitor's mail client rather than reporting a success it did not achieve. */
  var ENDPOINT = 'https://formspree.io/f/mvkoprny';
  var FALLBACK_EMAIL = 'kishore@avinyai.com';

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
    interest: v => (v ? '' : 'Select the closest inquiry type.'),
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

  function setBusy(busy) {
    button.disabled = busy;
    label.textContent = busy ? 'Sending…' : 'Start a Conversation';
  }

  function values() {
    return {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      company: form.elements.company.value.trim(),
      interest: form.elements.interest.value,
      message: form.elements.message.value.trim()
    };
  }

  /* No endpoint configured yet — hand the enquiry to the visitor's mail client
     rather than pretending it was delivered. */
  function mailtoFallback(v) {
    const body = [
      'Name: ' + v.name,
      'Work email: ' + v.email,
      'Company: ' + v.company,
      'Inquiry type: ' + v.interest,
      '',
      v.message
    ].join('\n');

    window.location.href = 'mailto:' + FALLBACK_EMAIL +
      '?subject=' + encodeURIComponent('Enquiry from ' + v.company) +
      '&body=' + encodeURIComponent(body);

    setStatus('Opening your email client to send this to ' + FALLBACK_EMAIL +
              '. If nothing happens, email us there directly.', 'is-ok');
  }

  async function send(v) {
    setBusy(true);
    status.className = 'form__status';

    /* Form-encoded, not JSON: Formspree rejects a JSON body with
       "Bad form post request" on this plan. _subject titles the notification. */
    const body = new URLSearchParams(v);
    body.set('_subject', 'Website enquiry — ' + v.company);

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: body
      });

      if (res.ok) {
        form.reset();
        setStatus('Thank you — we have your enquiry and will route it to the right team. Expect a reply within one business day.', 'is-ok');
      } else {
        const data = await res.json().catch(() => null);
        const detail = data && data.errors && data.errors.length ? data.errors[0].message : null;
        setStatus(detail || 'That did not send. Please try again, or email ' + FALLBACK_EMAIL + '.', 'is-err');
      }
    } catch (err) {
      setStatus('That did not send — check your connection, or email ' + FALLBACK_EMAIL + '.', 'is-err');
    } finally {
      setBusy(false);
    }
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
    if (form.elements._gotcha && form.elements._gotcha.value) return;

    const valid = Object.keys(RULES).map(name => check(name, true)).every(Boolean);
    if (!valid) {
      setStatus('Please complete the highlighted fields.', 'is-err');
      const firstBad = form.querySelector('.field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea');
      if (firstBad) firstBad.focus();
      return;
    }

    const v = values();
    if (ENDPOINT) send(v);
    else mailtoFallback(v);
  });
})();
