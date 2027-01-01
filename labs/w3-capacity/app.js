/* Week 3 lab page. Uses W3Model from model.js. Nothing is stored or sent. */
(() => {
  'use strict';
  const M = window.W3Model;
  const $ = s => document.querySelector(s);
  const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  const pct = n => `${fmt(n * 100, 2)}%`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const SCENARIOS = {
    logistics: {
      unit: 'parcels per day',
      note: 'The sort center from the exit question. Demand is 1,200 parcels per day.',
      demand: 1200,
      steps: [['Receiving', 1400], ['Sorting', 1050], ['Loading', 1300]]
    },
    coffee: {
      unit: 'customers per hour',
      note: 'The San Marco café from class, 7 to 9 AM. Demand is 60 customers per hour.',
      demand: 60,
      steps: [['Register', 75], ['Espresso bar', 45], ['Hand-off', 80]]
    },
    greenbuild: {
      unit: 'units per day',
      note: 'The three plants from class. Demand of 12 units per day is an illustrative figure for this lab.',
      demand: 12,
      steps: [['Cutting', 12], ['Assembly', 10], ['Finishing', 14]]
    }
  };

  /* ---------- 1. bottleneck ---------- */
  let scenarioKey = 'logistics';
  let steps = [];
  const processEl = $('#process');
  const demandEl = $('#demand');
  const logEl = $('#log');

  function load(key) {
    scenarioKey = key;
    const sc = SCENARIOS[key];
    steps = sc.steps.map(([name, capacity]) => ({ name, capacity }));
    demandEl.value = sc.demand;
    document.querySelectorAll('.unit').forEach(u => { u.textContent = sc.unit; });
    $('#scenarioNote').textContent = sc.note;
    document.querySelectorAll('[data-scenario]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scenario === key)));
    logEl.innerHTML = '';
    drawStations();
    update();
  }

  function drawStations() {
    processEl.innerHTML = steps.map((s, i) => `
      <div class="station" data-i="${i}">
        <span class="badge" hidden>Bottleneck</span>
        <h3>${i + 1}. ${esc(s.name)}</h3>
        <label for="cap${i}">Capacity (${esc(SCENARIOS[scenarioKey].unit)})</label>
        <input id="cap${i}" type="number" min="0" step="any" inputmode="decimal" value="${s.capacity}">
        <div class="meter" aria-hidden="true"><span></span></div>
        <p class="stat"></p>
        <button type="button" class="btn ghost plus">+10% here</button>
      </div>`).join('');
    processEl.querySelectorAll('.station').forEach(st => {
      const i = Number(st.dataset.i);
      const input = st.querySelector('input');
      input.addEventListener('input', () => { steps[i].capacity = Number(input.value); update(); });
      input.addEventListener('change', () => logChange(i, 'set'));
      st.querySelector('.plus').addEventListener('click', () => {
        steps[i].capacity = Math.round(steps[i].capacity * 1.1 * 100) / 100;
        input.value = steps[i].capacity;
        update();
        logChange(i, 'plus');
      });
    });
  }

  let lastOutput = null;
  function update() {
    const demand = Number(demandEl.value) || 0;
    const unit = SCENARIOS[scenarioKey].unit;
    let r;
    try { r = M.analyzeProcess(steps, demand); } catch (e) { $('#processResult').innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
    processEl.querySelectorAll('.station').forEach((st, i) => {
      const s = r.steps[i];
      const isB = r.bottlenecks.includes(s.name);
      st.classList.toggle('is-bottleneck', isB);
      st.querySelector('.badge').hidden = !isB;
      st.querySelector('.meter span').style.width = `${Math.min(100, s.utilization * 100)}%`;
      st.querySelector('.stat').textContent = `Busy ${pct(s.utilization)} · idle ${fmt(s.idle, 2)}`;
    });
    const who = r.bottlenecks.join(' and ');
    $('#processResult').innerHTML = `
      <p class="big">Output: ${fmt(r.output, 2)} ${esc(unit)}</p>
      <p>Bottleneck: <strong>${esc(who)}</strong>. The process can go no faster than this step.</p>
      ${r.constraint === 'capacity'
        ? `<p>Demand is ${fmt(demand, 2)}, so <strong>${fmt(r.shortfall, 2)} ${esc(unit)}</strong> go unserved. This is <strong>capacity constrained</strong>: improve ${esc(who)}.</p>`
        : `<p>Demand is ${fmt(demand, 2)}, at or below capacity. This is <strong>sales constrained</strong>: the market is now the constraint, so more capacity adds cost without adding sales.</p>`}`;
    lastOutput = r;
  }

  function logChange(i, how) {
    const r = lastOutput;
    if (!r) return;
    const li = document.createElement('li');
    const what = how === 'plus' ? `Raised ${steps[i].name} by 10% to ${fmt(steps[i].capacity, 2)}.` : `Set ${steps[i].name} to ${fmt(steps[i].capacity, 2)}.`;
    li.textContent = `${what} Output is ${fmt(r.output, 2)}; bottleneck: ${r.bottlenecks.join(' and ')}.`;
    logEl.append(li);
  }

  // "Show me an example": a scripted walk through the Logistics scenario
  // that shows why only a change at the bottleneck moves output.
  $('#showExample').addEventListener('click', () => {
    load('logistics');
    const out = $('#exampleOut');
    const base = M.analyzeProcess(steps, 1200).output;
    const recv = M.analyzeProcess(steps.map(s => s.name === 'Receiving' ? { ...s, capacity: s.capacity * 1.1 } : s), 1200).output;
    const sortUp = steps.map(s => s.name === 'Sorting' ? { ...s, capacity: s.capacity * 1.1 } : s);
    const sort = M.analyzeProcess(sortUp, 1200);
    out.hidden = false;
    out.innerHTML = `<p><strong>Worked example: Cowford Logistics</strong></p>
      <ol class="example-steps">
        <li>Start: output is <strong>${fmt(base)}</strong> parcels a day, set by sorting. Demand is 1,200.</li>
        <li>Raise receiving by 10%: output is still <strong>${fmt(recv)}</strong>. Receiving was never the problem.</li>
        <li>Raise sorting by 10% instead: output rises to <strong>${fmt(sort.output, 2)}</strong>. Only the bottleneck moves output.</li>
        <li>Sorting is still the bottleneck and still short of 1,200, so keep going: try the +10% buttons yourself until output reaches 1,200, and watch which step takes over.</li>
      </ol>`;
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  demandEl.addEventListener('input', update);
  document.querySelectorAll('[data-scenario]').forEach(b => b.addEventListener('click', () => load(b.dataset.scenario)));
  $('#resetProcess').addEventListener('click', () => load(scenarioKey));

  /* ---------- 2. five focusing steps ---------- */
  const on = { exploit: false, subordinate: false, elevate: false };
  function focusSteps() {
    const demand = Number($('#focusDemand').value) || 0;
    const base = SCENARIOS.logistics.steps.map(([name, capacity]) => ({ name, capacity }));
    const out = $('#focusResult');
    try {
      const r = M.focus(base, 'Sorting', demand, { shift: Number($('#shift').value), idle: Number($('#idle').value), ...on });
      const cushion = r.output - demand;
      const verdict = r.constraint === 'capacity'
        ? `Still ${fmt(r.shortfall)} short of demand each day. ${esc(r.bottlenecks.join(' and '))} is the constraint.`
        : `Demand is met. ${cushion < 1 ? 'There is no cushion, so one jam means a short day.' : `The slowest step, ${esc(r.bottlenecks.join(' and '))}, could handle ${fmt(cushion)} more.`} The market is now the constraint.`;
      out.innerHTML = `<p>Sorting capacity: <strong>${fmt(r.capacityAtConstraint)}</strong> parcels a day</p>
        <p class="big">Shipped: ${fmt(r.served)} of ${fmt(demand)} parcels a day</p>
        <p>${verdict}</p>
        <p>${r.pileup > 0 ? `Pile-up in front of sorting: ${fmt(r.pileup)} more parcels every day. Receiving is outrunning the sorter.` : r.held > 0 ? `No pile-up: ${fmt(r.held)} parcels a day wait at the gate instead of on the floor. Output did not rise, but the floor is under control.` : 'No pile-up in front of sorting.'}</p>
        ${on.elevate ? `<p class="fine">${on.exploit ? 'With both, you are paying for capacity demand does not use yet.' : 'This works, but it spends money before using the minutes you already own.'}</p>` : ''}`;
    } catch (e) { out.innerHTML = `<p class="warn">${esc(e.message)}</p>`; }
  }
  document.querySelectorAll('[data-focus]').forEach(b => b.addEventListener('click', () => {
    on[b.dataset.focus] = !on[b.dataset.focus];
    b.setAttribute('aria-pressed', String(on[b.dataset.focus]));
    focusSteps();
  }));
  ['#shift', '#idle', '#focusDemand'].forEach(id => $(id).addEventListener('input', focusSteps));

  /* ---------- 3. capacity measures ---------- */
  function measures() {
    const d = Number($('#design').value), e = Number($('#effective').value), a = Number($('#actual').value);
    try {
      const r = M.capacityMeasures(d, e, a);
      $('#measureResult').innerHTML = `
        <p>Efficiency = ${fmt(a, 2)} ÷ ${fmt(e, 2)} = <strong>${pct(r.efficiency)}</strong> (actual ÷ effective)</p>
        <p>Utilization = ${fmt(a, 2)} ÷ ${fmt(d, 2)} = <strong>${pct(r.utilization)}</strong> (actual ÷ design)</p>
        <p>Capacity cushion = 100% − ${pct(r.utilization)} = <strong>${pct(r.cushion)}</strong></p>
        ${r.warnings.map(w => `<p class="warn">${esc(w)}</p>`).join('')}`;
    } catch (err) { $('#measureResult').innerHTML = `<p class="warn">${esc(err.message)}</p>`; }
  }
  ['#design', '#effective', '#actual'].forEach(id => $(id).addEventListener('input', measures));

  /* ---------- 4. expected value and other decision rules ---------- */
  const evRows = [['High', 0.45, 920000, 310000], ['Moderate', 0.35, 540000, 390000], ['Low', 0.20, 180000, 420000]];
  const evBody = $('#evBody');
  evBody.innerHTML = evRows.map((r, i) => `<tr><th scope="row">${r[0]}</th>
    <td><input aria-label="${r[0]} demand probability" type="number" min="0" max="1" step="0.05" value="${r[1]}" data-k="p" data-i="${i}"></td>
    <td><input aria-label="${r[0]} demand, build payoff" type="number" step="any" value="${r[2]}" data-k="a" data-i="${i}"></td>
    <td><input aria-label="${r[0]} demand, don't build payoff" type="number" step="any" value="${r[3]}" data-k="b" data-i="${i}"></td></tr>`).join('');
  function ev() {
    const val = (k, i) => Number(evBody.querySelector(`[data-k="${k}"][data-i="${i}"]`).value) || 0;
    const probs = evRows.map((_, i) => val('p', i));
    const choices = [
      { name: 'Build', payoffs: evRows.map((_, i) => val('a', i)) },
      { name: "Don't build", payoffs: evRows.map((_, i) => val('b', i)) }
    ];
    const r = M.expectedValues(probs, choices);
    const rules = M.decisionRules(choices);
    const names = list => list.map(esc).join(' or ');
    const money = n => `${n < 0 ? '−' : ''}$${fmt(Math.abs(n), 0)}`;
    $('#evResult').innerHTML = `
      ${r.evs.map(e => `<p>EV(${esc(e.name)}) = <strong>${money(e.ev)}</strong></p>`).join('')}
      ${r.probsOk ? `<p class="big">Expected value favors ${esc(r.best.name)}.</p>` : `<p class="warn">Probabilities add up to ${fmt(r.probTotal, 3)}, not 1. Fix them before comparing.</p>`}
      <p>Cautious (maximin), best of the worst results: ${rules.rows.map(x => `${esc(x.name)} ${money(x.worst)}`).join(', ')}. Picks <strong>${names(rules.cautious)}</strong>.</p>
      <p>Optimistic (maximax), best of the best results: ${rules.rows.map(x => `${esc(x.name)} ${money(x.best)}`).join(', ')}. Picks <strong>${names(rules.optimistic)}</strong>.</p>`;
  }
  evBody.addEventListener('input', ev);

  load('logistics');
  focusSteps();
  measures();
  ev();
})();
