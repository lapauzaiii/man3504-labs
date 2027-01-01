/* Practice Final: renders window.PRACTICE_FINAL, scores it the way the Final does, explains every item. Nothing is saved. */
(function () {
  'use strict';
  const QS = window.PRACTICE_FINAL;
  const form = document.getElementById('exam');
  const out = document.getElementById('results');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const LETTERS = 'ABCDEFGH';
  let view = [];

  function build() {
    view = QS.map((q, i) => {
      const v = { q, i };
      if (q.type === 'mc') v.opts = shuffle(q.options.map((t, k) => ({ t, ok: k === 0 })));
      if (q.type === 'tf') v.opts = [{ t: 'True', ok: q.answer === true }, { t: 'False', ok: q.answer === false }];
      if (q.type === 'ma') v.opts = shuffle(q.options);
      if (q.type === 'match') { v.left = shuffle(q.pairs); v.right = shuffle(q.pairs.map(p => p[1])); }
      if (q.type === 'order') v.items = shuffle(q.items);
      return v;
    });
    form.innerHTML = view.map(render).join('');
    out.hidden = true; out.innerHTML = '';
    document.getElementById('submit').disabled = false;
  }

  function render(v) {
    const { q, i } = v, id = `q${i}`;
    const head = `<p class="q-num">Question ${i + 1} · ${esc(q.week)} · ${q.pts} points</p><p class="q-prompt" id="${id}-p">${esc(q.q)}</p>`;
    let body = '';
    if (q.type === 'mc' || q.type === 'tf' || q.type === 'ma') {
      const kind = q.type === 'ma' ? 'checkbox' : 'radio';
      if (q.type === 'ma') body += '<p class="fine">Select all that apply. Wrong selections cost points.</p>';
      body += `<div class="q-options" role="${kind === 'radio' ? 'radiogroup' : 'group'}" aria-labelledby="${id}-p">` + v.opts.map((o, k) =>
        `<div><label class="q-opt pf-opt" data-k="${k}"><input type="${kind}" name="${id}" value="${k}"> <span class="q-letter" aria-hidden="true">${LETTERS[k]}</span><span class="q-text">${esc(o.t)}</span><span class="q-mark"></span></label></div>`).join('') + '</div>';
    }
    if (q.type === 'match') {
      body += '<div class="table-wrap" tabindex="0"><table class="pf-match"><tbody>' + v.left.map((p, k) =>
        `<tr data-k="${k}"><th scope="row">${esc(p[0])}</th><td><select name="${id}-${k}" aria-label="Match for ${esc(p[0])}"><option value="">Choose…</option>${v.right.map(r => `<option>${esc(r)}</option>`).join('')}</select></td><td class="q-mark"></td></tr>`).join('') + '</tbody></table></div>';
    }
    if (q.type === 'order') {
      body += '<p class="fine">Give each item its position, 1 = first.</p><div class="table-wrap" tabindex="0"><table class="pf-match"><tbody>' + v.items.map((t, k) =>
        `<tr data-k="${k}"><th scope="row">${esc(t)}</th><td><select name="${id}-${k}" aria-label="Position of ${esc(t)}"><option value="">Position…</option>${v.items.map((_, n) => `<option>${n + 1}</option>`).join('')}</select></td><td class="q-mark"></td></tr>`).join('') + '</tbody></table></div>';
    }
    return `<section class="panel practice-item pf-q" id="${id}">${head}${body}<div class="q-explain" hidden></div></section>`;
  }

  function score(v) {
    const { q, i } = v, id = `q${i}`, box = document.getElementById(id);
    let frac = 0, answered = true;
    if (q.type === 'mc' || q.type === 'tf') {
      const pick = box.querySelector(`input[name="${id}"]:checked`);
      answered = !!pick; frac = pick && v.opts[+pick.value].ok ? 1 : 0;
      box.querySelectorAll('.pf-opt').forEach(l => {
        const o = v.opts[+l.dataset.k], chosen = l.querySelector('input').checked;
        if (o.ok) { l.classList.add('is-right'); l.querySelector('.q-mark').textContent = 'Answer'; }
        else if (chosen) { l.classList.add('is-wrong'); l.querySelector('.q-mark').textContent = 'Your pick'; }
      });
    } else if (q.type === 'ma') {
      const right = v.opts.filter(o => o.ok).length; let hit = 0, miss = 0;
      box.querySelectorAll('.pf-opt').forEach(l => {
        const o = v.opts[+l.dataset.k], chosen = l.querySelector('input').checked;
        if (chosen && o.ok) hit++; if (chosen && !o.ok) miss++;
        if (o.ok) { l.classList.add('is-right'); l.querySelector('.q-mark').textContent = chosen ? 'Correct' : 'Missed'; }
        else if (chosen) { l.classList.add('is-wrong'); l.querySelector('.q-mark').textContent = 'Wrong pick'; }
      });
      answered = hit + miss > 0; frac = Math.max(0, (hit - miss) / right);
    } else {
      const rows = [...box.querySelectorAll('tr[data-k]')]; let good = 0;
      rows.forEach(r => {
        const k = +r.dataset.k, val = r.querySelector('select').value;
        const want = q.type === 'match' ? v.left[k][1] : String(q.items.indexOf(v.items[k]) + 1);
        if (!val) answered = false;
        const ok = val === want; if (ok) good++;
        r.querySelector('.q-mark').textContent = ok ? '✓' : `✗ ${want}`;
        r.classList.add(ok ? 'is-right' : 'is-wrong');
      });
      frac = good / rows.length;
    }
    const pts = Math.round(frac * q.pts * 10) / 10;
    const ex = box.querySelector('.q-explain');
    let why = q.why || (q.type === 'order' ? 'Define the problem, Measure the baseline, Analyze the root cause, Improve with a tested fix, Control so the gain holds.' : 'Each tool answers one kind of question; name the question first, then the tool.');
    ex.innerHTML = `<p><strong>${pts} of ${q.pts} points${answered ? '' : ' (not fully answered)'}.</strong> ${esc(why)}</p>`;
    ex.hidden = false;
    box.querySelectorAll('input, select').forEach(el => { el.disabled = true; });
    return { pts, max: q.pts, week: q.week };
  }

  document.getElementById('submit').addEventListener('click', () => {
    const res = view.map(score);
    const got = res.reduce((s, r) => s + r.pts, 0), max = res.reduce((s, r) => s + r.max, 0);
    const byWeek = {};
    res.forEach(r => { const w = byWeek[r.week] || (byWeek[r.week] = { pts: 0, max: 0 }); w.pts += r.pts; w.max += r.max; });
    const rows = Object.entries(byWeek).map(([w, s]) => `<tr${s.pts / s.max < 0.7 ? ' class="pf-weak"' : ''}><th scope="row">${esc(w)}</th><td>${Math.round(s.pts * 10) / 10} of ${s.max}</td><td>${Math.round(100 * s.pts / s.max)}%</td></tr>`).join('');
    out.innerHTML = `<h2>Your result: ${Math.round(got * 10) / 10} of ${max} points (${Math.round(100 * got / max)}%)</h2>
      <p>Rows marked in orange are below 70%. Open that week's recap and practice before the Final.</p>
      <div class="table-wrap" tabindex="0"><table><thead><tr><th scope="col">Topic</th><th scope="col">Points</th><th scope="col">Score</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="actions"><button type="button" class="btn" id="again">Try a fresh copy</button> <a class="btn ghost" href="#q0">Review from the top</a></p>`;
    out.hidden = false;
    document.getElementById('submit').disabled = true;
    document.getElementById('again').addEventListener('click', () => { build(); window.scrollTo(0, 0); });
    out.focus();
  });

  build();
})();
