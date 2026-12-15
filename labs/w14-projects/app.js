/* Week 14 Project Scheduling Lab page. Uses W14Model. Nothing is stored or sent. */
(() => {
  'use strict';
  const M = window.W14Model;
  const $ = s => document.querySelector(s);
  const money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const num = (n, d = 2) => n.toLocaleString('en-US', { maximumFractionDigits: d });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const BASE = [
    { id: 'A', name: 'Permits and engineering sign-off', pred: [], a: 4, m: 5, b: 6, crashDays: 0, crashCost: 0 },
    { id: 'B', name: 'Site prep and demolition', pred: ['A'], a: 3, m: 4, b: 5, crashDays: 1, crashCost: 1500 },
    { id: 'C', name: 'Order and receive solar panels', pred: ['A'], a: 8, m: 11, b: 20, crashDays: 3, crashCost: 500 },
    { id: 'D', name: 'Framing repair', pred: ['B'], a: 6, m: 8, b: 10, crashDays: 2, crashCost: 2000 },
    { id: 'E', name: 'Electrical rough-in', pred: ['D'], a: 4, m: 6, b: 8, crashDays: 2, crashCost: 1200 },
    { id: 'F', name: 'Install solar array', pred: ['C', 'E'], a: 4, m: 5, b: 6, crashDays: 1, crashCost: 800 },
    { id: 'G', name: 'Insulation and drywall', pred: ['E'], a: 5, m: 7, b: 9, crashDays: 2, crashCost: 900 },
    { id: 'H', name: 'Final inspection', pred: ['F', 'G'], a: 1, m: 2, b: 3, crashDays: 0, crashCost: 0 }
  ];
  let acts, dur, target = 34, indirect = 1600;
  function reset() { acts = JSON.parse(JSON.stringify(BASE)); dur = Object.fromEntries(acts.map(a => [a.id, M.pert(a.a, a.m, a.b).te])); target = 34; indirect = 1600; drawAll(); }
  const net = () => acts.map(a => ({ id: a.id, pred: a.pred, dur: dur[a.id] }));

  // Part 1: CPM
  function drawCpm() {
    $('#cpmTable').innerHTML = `<thead><tr><th>Activity</th><th>Follows</th><th class="num">Days</th><th class="num">ES</th><th class="num">EF</th><th class="num">LS</th><th class="num">LF</th><th class="num">Slack</th></tr></thead><tbody>${
      acts.map(a => `<tr data-row="${a.id}"><td><strong>${a.id}</strong> ${esc(a.name)}</td><td>${a.pred.join(', ') || 'Start'}</td><td class="num"><input type="number" min="0" step="1" data-dur="${a.id}" value="${dur[a.id]}" aria-label="${a.id} duration in days"></td><td class="num" data-c="es"></td><td class="num" data-c="ef"></td><td class="num" data-c="ls"></td><td class="num" data-c="lf"></td><td class="num" data-c="slack"></td></tr>`).join('')}</tbody>`;
  }
  function renderCpm() {
    let r; try { r = M.cpm(net()); } catch (e) { $('#cpmResult').innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
    acts.forEach(a => {
      const row = document.querySelector(`[data-row="${a.id}"]`);
      ['es', 'ef', 'ls', 'lf', 'slack'].forEach(k => { row.querySelector(`[data-c="${k}"]`).textContent = num(r[k][a.id]); });
      row.classList.toggle('best', r.slack[a.id] === 0);
    });
    $('#cpmResult').innerHTML = `<p class="big">Project duration: ${num(r.duration)} days.</p>
      <p>Critical path${r.criticalPaths.length > 1 ? 's' : ''} (highlighted rows, zero slack): ${r.criticalPaths.map(p => '<strong>' + p.ids.join(' → ') + '</strong>').join(' and ')}.</p>
      <p class="fine">Every path: ${r.paths.map(p => `${p.ids.join('-')} = ${num(p.length)}`).join('; ')}. The longest path sets the finish date.</p>`;
    renderPert(r);
  }

  // Part 2: PERT
  function drawPert() {
    $('#pertTable').innerHTML = `<thead><tr><th>Activity</th><th class="num">Optimistic a</th><th class="num">Most likely m</th><th class="num">Pessimistic b</th><th class="num">Expected (a + 4m + b) ÷ 6</th><th class="num">Variance ((b − a) ÷ 6)²</th></tr></thead><tbody>${
      acts.map(a => `<tr><td><strong>${a.id}</strong> ${esc(a.name)}</td>${['a', 'm', 'b'].map(k => `<td class="num"><input type="number" min="0" step="1" data-pert="${a.id}" data-k="${k}" value="${a[k]}" aria-label="${a.id} ${k}"></td>`).join('')}<td class="num" data-te="${a.id}"></td><td class="num" data-var="${a.id}"></td></tr>`).join('')}</tbody>`;
    $('#target').value = target;
  }
  function renderPert(r) {
    let est;
    try { est = Object.fromEntries(acts.map(a => [a.id, M.pert(a.a, a.m, a.b)])); }
    catch (e) { $('#pertResult').innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
    acts.forEach(a => { $(`[data-te="${a.id}"]`).textContent = num(est[a.id].te); $(`[data-var="${a.id}"]`).textContent = num(est[a.id].variance, 3); });
    const pr = M.cpm(acts.map(a => ({ id: a.id, pred: a.pred, dur: est[a.id].te })));
    const path = pr.criticalPaths[0].ids, v = path.reduce((s, id) => s + est[id].variance, 0);
    const c = M.completionProbability(pr.duration, v, target);
    $('#pertResult').innerHTML = `<p>Using expected times, the critical path is <strong>${path.join(' → ')}</strong>, expected length <strong>${num(pr.duration)} days</strong>.</p>
      <p>Path variance = ${path.map(id => num(est[id].variance, 3)).join(' + ')} = <strong>${num(v, 3)}</strong>, so σ = √${num(v, 3)} = <strong>${num(c.sd, 3)}</strong> days.</p>
      <p class="big">z = (${num(target)} − ${num(pr.duration)}) ÷ ${num(c.sd, 3)} = ${Number.isFinite(c.z) ? num(c.z) : '—'}, so P(done by day ${num(target)}) ≈ ${num(c.p * 100, 1)}%.</p>
      <p class="fine">This uses only the critical path's variance. A near-critical path, like A-B-D-E-F-H at 30 days, can also run long, so treat the result as an upper bound.</p>`;
  }

  // Part 3: crashing
  function drawCrash() {
    $('#crashTable').innerHTML = `<thead><tr><th>Activity</th><th class="num">Days it can be cut</th><th class="num">Crash cost per day ($)</th></tr></thead><tbody>${
      acts.map(a => `<tr><td><strong>${a.id}</strong> ${esc(a.name)}</td><td class="num"><input type="number" min="0" step="1" data-crash="${a.id}" data-k="crashDays" value="${a.crashDays}" aria-label="${a.id} crash days"></td><td class="num"><input type="number" min="0" step="100" data-crash="${a.id}" data-k="crashCost" value="${a.crashCost}" aria-label="${a.id} crash cost per day"></td></tr>`).join('')}</tbody>`;
    $('#indirect').value = indirect;
  }
  function renderCrash() {
    let r;
    try { r = M.crashPlan(net(), Object.fromEntries(acts.map(a => [a.id, { days: a.crashDays, costPerDay: a.crashCost }])), indirect); }
    catch (e) { $('#crashResult').innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
    const start = M.cpm(net()).duration;
    const rows = r.steps.map((s, i) => `<tr><td class="num">${i + 1}</td><td>${s.crashed.join(' + ')}</td><td class="num">${money(s.cost)}</td><td class="num">${money(indirect)}</td><td class="num">${num(s.duration)}</td><td class="num">${money(s.addedCost)}</td></tr>`).join('');
    $('#crashSteps').innerHTML = `<thead><tr><th class="num">Day cut</th><th>Crash</th><th class="num">Crash cost</th><th class="num">Overhead saved</th><th class="num">New duration</th><th class="num">Total crash cost</th></tr></thead><tbody>${rows || '<tr><td colspan="6">No day is worth cutting at these costs.</td></tr>'}</tbody>`;
    const saved = (start - r.finalDuration) * indirect;
    const why = r.stopReason === 'no-option' ? 'Every critical path has run out of days that can be cut.' : `The next day would cost ${money(r.nextCost)}, which is not less than the ${money(indirect)} of overhead it would save.`;
    $('#crashResult').innerHTML = `<p class="big">Crash from ${num(start)} to ${num(r.finalDuration)} days: spend ${money(r.addedCost)}, save ${money(saved)} in overhead, net ${saved - r.addedCost >= 0 ? 'saving' : 'cost'} ${money(Math.abs(saved - r.addedCost))}.</p><p>${why}</p>
      <p class="fine">Each step cuts one day from every critical path at the lowest cost. When two paths tie, a single activity on both (like E) can beat cutting one activity on each.</p>`;
  }

  function drawAll() { drawCpm(); drawPert(); drawCrash(); renderCpm(); renderCrash(); }
  $('#cpmTable').addEventListener('input', e => { const id = e.target.dataset.dur; if (id) { dur[id] = Number(e.target.value); renderCpm(); renderCrash(); } });
  $('#pertTable').addEventListener('input', e => { const { pert, k } = e.target.dataset; if (pert) { acts.find(a => a.id === pert)[k] = Number(e.target.value); renderPert(); } });
  $('#target').addEventListener('input', e => { target = Number(e.target.value); renderPert(); });
  $('#crashTable').addEventListener('input', e => { const { crash, k } = e.target.dataset; if (crash) { acts.find(a => a.id === crash)[k] = Number(e.target.value); renderCrash(); } });
  $('#indirect').addEventListener('input', e => { indirect = Number(e.target.value); renderCrash(); });
  $('#reset').addEventListener('click', reset);
  reset();
})();
