/* Shared lab frame: "predict first" checks with explanatory feedback.
   Nothing is stored or sent. Written answers are not collected in the labs;
   the closing question is posed for discussion in class instead. */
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

})();
