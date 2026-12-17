/* Shared lab frame: "predict first" checks with explanatory feedback and a
   recommendation box. Nothing is stored or sent; the copy button only puts
   the student's own text on their clipboard. */
(() => {
  'use strict';
  document.querySelectorAll('.predict').forEach(box => {
    const out = box.querySelector('.predict-feedback');
    box.querySelectorAll('button[data-feedback]').forEach(btn => {
      btn.addEventListener('click', () => {
        const right = btn.hasAttribute('data-correct');
        box.querySelectorAll('button[data-feedback]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        out.hidden = false;
        out.className = `predict-feedback ${right ? 'is-right' : 'is-wrong'}`;
        out.innerHTML = `<strong>${right ? 'Right.' : 'Not quite.'}</strong> `;
        out.append(document.createTextNode(btn.dataset.feedback));
      });
    });
  });

  document.querySelectorAll('.recommend').forEach(box => {
    const ta = box.querySelector('textarea');
    const btn = box.querySelector('.copy-rec');
    const note = box.querySelector('.copy-note');
    if (!ta || !btn) return;
    btn.addEventListener('click', async () => {
      const text = ta.value.trim();
      if (!text) { note.textContent = 'Write your recommendation first.'; return; }
      try { await navigator.clipboard.writeText(text); note.textContent = 'Copied. Paste it into your notes or the Canvas quiz if it asks.'; }
      catch { ta.select(); note.textContent = 'Select the text and copy it yourself.'; }
    });
  });
})();
