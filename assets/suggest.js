/* The "Suggest a topic" form on the Notes page. Checks that the suggestion is in the field,
   sends it through FormSubmit without leaving the page, and offers a ready-made email if
   sending fails. The areas and accepted words are in _data/suggest.yml. */
'use strict';
{
  const form = document.querySelector('#suggest form');
  const status = form && form.querySelector('.status');
  if (form) {
    const words = JSON.parse(document.getElementById('suggest-words').textContent).flat()
      .map(w => String(w).toLowerCase().trim()).filter(Boolean);
    const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Short words must be whole words; longer ones may be the start of a longer word.
    const pattern = new RegExp('(?:^|[^\\p{L}\\p{N}])(?:' + words.map(w =>
      esc(w) + (w.length <= 4 ? '(?![\\p{L}\\p{N}])' : '')).join('|') + ')', 'u');
    const norm = s => s.toLowerCase().replace(/[‐-―]/g, '-').replace(/\s+/g, ' ');
    const inField = s => pattern.test(norm(s));
    const opened = Date.now();
    const field = n => form.elements[n];

    const say = (html, kind) => {
      status.className = 'status' + (kind ? ' ' + kind : '');
      status.innerHTML = html;
    };
    const mailto = () => {
      const body = ['Area', 'Topic', 'Details', 'Name']
        .map(n => n + ': ' + field(n).value.trim()).join('\n\n');
      return 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent('Note topic suggestion: ' +
        field('Topic').value.trim()) + '&body=' + encodeURIComponent(body);
    };

    if (/[?&]suggested\b/.test(location.search)) say('Thank you, your suggestion has been sent.', 'ok');

    form.addEventListener('input', () => { if (status.classList.contains('error')) say(''); });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const area = field('Area'), topic = field('Topic'), details = field('Details'), email = field('email');
      if (!area.value) { say('Please choose an area.', 'error'); area.focus(); return; }
      if (topic.value.trim().length < 4) { say('Please describe the topic.', 'error'); topic.focus(); return; }
      if (email.value && !email.checkValidity()) { say('Please check the email address, or leave it empty.', 'error'); email.focus(); return; }
      if (!inField(topic.value + ' ' + details.value)) {
        say('This does not look like a topic in the areas these notes cover. If it is, please say in a sentence how it relates to the area you chose, using its terminology.', 'error');
        details.focus(); return;
      }
      // Filled hidden field, or sent faster than a person could type: drop quietly.
      if (field('_honey').value || Date.now() - opened < 3000) { say('Thank you, your suggestion has been sent.', 'ok'); form.reset(); return; }

      const button = form.querySelector('button');
      button.disabled = true; say('Sending…');
      try {
        const r = await fetch(form.dataset.ajax, {
          method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form)
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
        say('Thank you, your suggestion has been sent.', 'ok'); form.reset();
      } catch (err) {
        say('The suggestion could not be sent. You can <a href="' + mailto().replace(/"/g, '%22') +
          '">send it by email</a> instead.', 'error');
      } finally { button.disabled = false; }
    });
  }
}
