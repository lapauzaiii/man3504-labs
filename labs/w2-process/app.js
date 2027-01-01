/* Week 2 Process Flow Lab page. Uses W2Model. Nothing is stored or sent. */
(() => {
  'use strict';
  const M = window.W2Model;
  const $ = s => document.querySelector(s);
  const num = (n, d = 2) => n.toLocaleString('en-US', { maximumFractionDigits: d });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SC = {
    bakery: { unit: 'orders', note: 'The Cowford Bakery order line from the Week 2 deck.', steps: [['Prep', 8], ['Mixing', 12], ['Baking', 25], ['Quality check', 5], ['Packaging', 7]] },
    drive: { unit: 'cars', note: 'The Cowford Coffee San Marco drive-thru from the Week 2 deck.', steps: [['Take order', 1], ['Pay', 0.5], ['Make drink', 2], ['Hand off', 0.75]] },
    help: { unit: 'tickets', note: 'The Cowford Tech Services help desk from the Week 2 practice questions.', steps: [['Logging', 3], ['Diagnosis', 7], ['Resolution', 5]] }
  };
  let key = 'bakery', steps = [], base = null;
  const log = [];
  function load(k) {
    key = k;
    steps = SC[k].steps.map(([name, minutes]) => ({ name, minutes, resources: 1 }));
    log.length = 0;
    base = M.analyzeFlow(steps);
    $('#scenarioNote').textContent = SC[k].note;
    document.querySelectorAll('[data-scenario]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scenario === k)));
    render();
  }
  function render() {
    let r;
    try { r = M.analyzeFlow(steps); } catch (e) { $('#flowResult').innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
    $('#flow').innerHTML = r.rows.map((s, i) => {
      const hot = r.bottlenecks.includes(s.name);
      return `<div class="station${hot ? ' is-bottleneck' : ''}">
        ${hot ? '<span class="badge">Bottleneck</span>' : ''}<h3>${esc(s.name)}</h3>
        <div class="row"><label>Minutes<input type="number" min="0.05" step="any" inputmode="decimal" data-i="${i}" data-f="minutes" value="${s.minutes}"></label>
        <label>People<input type="number" min="1" step="1" inputmode="numeric" data-i="${i}" data-f="resources" value="${s.resources}"></label></div>
        <p class="stat">One unit every ${num(s.effective)} min · busy ${num(s.effective / r.pace * 100, 0)}% of the time</p>
        <button type="button" class="btn ghost plus" data-add="${i}">+1 person or machine</button>
      </div>`;
    }).join('<span class="arrow" aria-hidden="true">→</span>');
    const u = SC[key].unit;
    const many = r.bottlenecks.length > 1;
    $('#flowResult').innerHTML = `
      <p>Throughput time = ${r.rows.map(s => num(s.minutes)).join(' + ')} = <strong>${num(r.throughputTime)} minutes</strong> for one unit, start to finish</p>
      <p>Bottleneck${many ? 's' : ''}: <strong>${r.bottlenecks.map(esc).join(' and ')}</strong>, at ${num(r.pace)} minutes per unit${many ? ' (tied)' : ''}</p>
      <p>Cycle time = <strong>${num(r.pace)} minutes</strong>, the time between finished units. The slowest step sets it.</p>
      <p class="big">Output rate = 60 ÷ ${num(r.pace)} = ${num(r.perHour, 1)} ${u} per hour</p>
      <p class="fine">Compared with the start: throughput time ${delta(r.throughputTime - base.throughputTime, 'min')}, output ${delta(r.perHour - base.perHour, u + ' per hour')}.</p>`;
    $('#log').innerHTML = log.map(l => `<li>${esc(l)}</li>`).join('') || '<li>No changes yet.</li>';
  }
  function delta(d, unit) { return Math.abs(d) < 1e-9 ? 'unchanged' : `${d > 0 ? 'up' : 'down'} ${num(Math.abs(d), 1)} ${unit}`; }
  function note(text) {
    const r = M.analyzeFlow(steps);
    log.push(`${text} → ${num(r.throughputTime)} min throughput time, ${num(r.perHour, 1)} ${SC[key].unit}/hr, bottleneck: ${r.bottlenecks.join(' and ')}`);
  }
  $('#flow').addEventListener('change', e => {
    const t = e.target; if (!t.dataset.f) return;
    const s = steps[+t.dataset.i], v = Number(t.value);
    if (t.dataset.f === 'resources') s.resources = Math.max(1, Math.floor(v) || 1); else s.minutes = v;
    try { note(`${s.name}: ${t.dataset.f === 'resources' ? s.resources + ' resources' : num(s.minutes) + ' min'}`); } catch (_) { /* shown by render */ }
    render();
  });
  $('#flow').addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const s = steps[+b.dataset.add]; s.resources += 1;
    note(`Added a resource at ${s.name} (now ${s.resources})`);
    render();
  });
  document.querySelectorAll('[data-scenario]').forEach(b => b.addEventListener('click', () => load(b.dataset.scenario)));
  $('#resetFlow').addEventListener('click', () => load(key));
  load('bakery');
})();
