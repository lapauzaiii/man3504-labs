/* Self-check questions for warm-ups, practice items, and polls read on your own.
 * Pick an answer to see whether it is right and why. Nothing is saved or sent.
 * While a deck is being presented, polls are revealed by the presenter instead,
 * so clicks on them are ignored. */
(() => {
  'use strict';
  document.querySelectorAll('.question').forEach(q => {
    const opts = [...q.querySelectorAll('.q-opt')];
    const exp = q.querySelector('.q-explain');
    const status = q.querySelector('.q-status');
    opts.forEach(btn => btn.addEventListener('click', () => {
      if (q.dataset.kind === 'poll' && document.body.classList.contains('presenting')) return;
      const right = btn.hasAttribute('data-correct');
      opts.forEach(o => {
        o.classList.remove('chosen', 'is-right', 'is-wrong');
        o.removeAttribute('aria-pressed');
        o.querySelector('.q-mark').textContent = '';
      });
      btn.classList.add('chosen', right ? 'is-right' : 'is-wrong');
      btn.setAttribute('aria-pressed', 'true');
      btn.querySelector('.q-mark').textContent = right ? '✓ Correct' : '✕ Not quite';
      if (!right) {
        const correct = opts.find(o => o.hasAttribute('data-correct'));
        correct.classList.add('is-right');
        correct.querySelector('.q-mark').textContent = '✓ Correct answer';
      }
      q.classList.add('answered');
      if (exp) exp.hidden = false;
      if (status) status.textContent = right ? 'Correct.' : 'Not quite. The correct answer is marked.';
    }));
  });
})();
