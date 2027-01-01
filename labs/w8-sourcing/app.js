/* Week 8 Sourcing Lab page. Uses W8Model. Nothing is stored or sent. */
(() => {
  'use strict';
  const M = window.W8Model;
  const $ = s => document.querySelector(s);
  const money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const num = (n, d = 1) => n.toLocaleString('en-US', { maximumFractionDigits: d });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Part 1: total acquisition cost
  const TAC = {
    cans: { note: 'Cowford Brewery aluminum cans, the worked example from the Week 8 reading. 400,000 cans a year over 250 operating days.', unit: 'cans', D: 400000, days: 250, Q: 40000, H: 0.02,
      s: [{ name: 'CanCo Regional', price: 0.11, freightPer1000: 4, leadDays: 3, admin: 3000 }, { name: 'Pacific Can', price: 0.10, freightPer1000: 15, leadDays: 30, admin: 4500 }] },
    wipes: { note: 'Cowford Fitness disinfecting wipes: 12,000 canisters a year over 300 operating days. Here the lower price does win; check why.', unit: 'canisters', D: 12000, days: 300, Q: 1000, H: 0.80,
      s: [{ name: 'Local distributor', price: 4.20, freightPer1000: 50, leadDays: 2, admin: 600 }, { name: 'Online bulk seller', price: 3.80, freightPer1000: 250, leadDays: 15, admin: 900 }] }
  };
  const FIELDS = [['price', 'Unit price ($)', 0.01], ['freightPer1000', 'Freight per 1,000 ($)', 1], ['leadDays', 'Lead time (days)', 1], ['admin', 'Admin cost per year ($)', 100]];
  let tKey = 'cans', t;
  function loadTac(k) {
    tKey = k; t = JSON.parse(JSON.stringify(TAC[k]));
    document.querySelectorAll('[data-tac]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tac === k)));
    $('#tacNote').textContent = t.note;
    $('#shared').innerHTML = [['D', 'Annual demand', 1000], ['days', 'Operating days', 1], ['Q', 'Order quantity', 1000], ['H', 'Carrying cost per unit per year ($)', 0.01]]
      .map(([f, l, st]) => `<label>${l}<input type="number" min="0" step="${st}" data-shared="${f}" value="${t[f]}"></label>`).join('');
    $('#suppliers').innerHTML = t.s.map((s, i) => `<div class="station stack"><h3>${esc(s.name)}</h3>${FIELDS.map(([f, l, st]) =>
      `<label>${l}<input type="number" min="0" step="${st}" data-i="${i}" data-f="${f}" value="${s[f]}"></label>`).join('')}</div>`).join('');
    renderTac();
  }
  function renderTac() {
    let r;
    try { r = t.s.map(s => M.totalAcquisitionCost({ ...s, D: t.D, Q: t.Q, H: t.H }, t.days)); }
    catch (e) { $('#tacResult').innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
    const rows = [['Material (price × demand)', 'material', money], ['Freight', 'freight', money],
      ['Average inventory (Q/2 + daily demand × lead time)', 'avgInventory', v => num(v, 0) + ' ' + t.unit], ['Carrying cost', 'carrying', money], ['Administrative', 'admin', money], ['Total acquisition cost', 'total', money]];
    const low = r[0].total <= r[1].total ? 0 : 1, cheap = t.s[0].price <= t.s[1].price ? 0 : 1;
    $('#tacTable').innerHTML = `<thead><tr><th>Cost</th>${t.s.map(s => `<th class="num">${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${
      rows.map(([l, k, f]) => `<tr${k === 'total' ? ' class="best"' : ''}><td>${k === 'total' ? '<strong>' + l + '</strong>' : l}</td>${r.map(x => `<td class="num">${k === 'total' ? '<strong>' + f(x[k]) + '</strong>' : f(x[k])}</td>`).join('')}</tr>`).join('')}</tbody>`;
    const gap = Math.abs(r[0].total - r[1].total);
    $('#tacResult').innerHTML = `<p class="big">${esc(t.s[low].name)} costs ${money(gap)} less per year in total.</p>
      <p>${low === cheap ? `Here the lower unit price (${esc(t.s[cheap].name)}) also gives the lower total.` : `The lower unit price belongs to ${esc(t.s[cheap].name)}, but freight, pipeline inventory, and admin cost more than erase it.`}</p>`;
  }
  $('#shared').addEventListener('input', e => { const f = e.target.dataset.shared; if (f) { t[f] = Number(e.target.value); renderTac(); } });
  $('#suppliers').addEventListener('input', e => { const { i, f } = e.target.dataset; if (f) { t.s[+i][f] = Number(e.target.value); renderTac(); } });
  document.querySelectorAll('[data-tac]').forEach(b => b.addEventListener('click', () => loadTac(b.dataset.tac)));
  $('#resetTac').addEventListener('click', () => loadTac(tKey));

  // Part 2: preference matrix
  const PM0 = { criteria: ['Bean quality', 'Delivery reliability', 'Price'], weights: [0.5, 0.3, 0.2], options: [{ name: 'Harbor Roasters', scores: [75, 92, 70] }, { name: 'Summit Roasting Co.', scores: [88, 74, 85] }] };
  let pm;
  function loadPm() { pm = JSON.parse(JSON.stringify(PM0)); drawPm(); }
  function drawPm() {
    $('#pmTable').innerHTML = `<thead><tr><th>Criterion</th><th class="num">Weight</th>${pm.options.map(o => `<th class="num">${esc(o.name)} score</th>`).join('')}</tr></thead><tbody>${
      pm.criteria.map((c, i) => `<tr><td>${esc(c)}</td><td class="num"><input type="number" min="0" max="1" step="0.05" data-w="${i}" value="${pm.weights[i]}" aria-label="Weight for ${esc(c)}"></td>${
        pm.options.map((o, j) => `<td class="num"><input type="number" min="0" max="100" step="1" data-o="${j}" data-c="${i}" value="${o.scores[i]}" aria-label="${esc(o.name)} score for ${esc(c)}"></td>`).join('')}</tr>`).join('')}</tbody>`;
    renderPm();
  }
  function renderPm() {
    let r;
    try { r = M.preferenceMatrix(pm.weights, pm.options); } catch (e) { $('#pmResult').innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
    if (!r.valid) { $('#pmResult').innerHTML = `<p class="warn">The weights add to ${num(r.weightSum, 2)}. Adjust them so they add to 1.00 before comparing.</p>`; return; }
    const [a, b] = r.totals, lead = a.total >= b.total ? a : b, other = lead === a ? b : a;
    const swings = pm.criteria.map((c, i) => ({ c, d: lead.parts[i] - other.parts[i] }));
    $('#pmResult').innerHTML = `<p>${r.totals.map(x => `${esc(x.name)}: ${x.parts.map(p => num(p)).join(' + ')} = <strong>${num(x.total)}</strong>`).join('<br>')}</p>
      <p class="big">${r.leaders.length > 1 ? 'Tie.' : `${esc(lead.name)} leads by ${num(lead.total - other.total)} points.`}</p>
      <p class="fine">Where the gap comes from: ${swings.map(s => `${esc(s.c)} ${s.d >= 0 ? '+' : '−'}${num(Math.abs(s.d))}`).join(', ')} (positive favors ${esc(lead.name)}).</p>`;
  }
  $('#pmTable').addEventListener('input', e => {
    const d = e.target.dataset;
    if (d.w) pm.weights[+d.w] = Number(e.target.value);
    else if (d.o) pm.options[+d.o].scores[+d.c] = Number(e.target.value);
    renderPm();
  });
  $('#resetPm').addEventListener('click', loadPm);

  // Part 3: bullwhip
  const CHAIN = ["Coffee's customers buy", 'Cowford Coffee orders', 'Distributor orders', 'Roaster orders', "Importer's order to growers"];
  function renderBullwhip() {
    const level = Number($('#bwNew').value), k = Number($('#bwK').value), share = $('#bwShare').checked;
    let r;
    try { r = M.bullwhip([100, 100, level, level, level, level], CHAIN.length - 1, k, share); }
    catch (e) { $('#bwResult').innerHTML = `<p class="warn">${esc(e.message)}</p>`; return; }
    $('#bwTable').innerHTML = `<thead><tr><th scope="col">Bags per week</th>${r[0].orders.map((_, w) => `<th scope="col" class="num">Wk ${w + 1}</th>`).join('')}<th scope="col" class="num">Swing</th></tr></thead><tbody>${
      r.map((x, i) => `<tr><th scope="row">${esc(CHAIN[i])}</th>${x.orders.map(q => `<td class="num">${num(q, 0)}</td>`).join('')}<td class="num"><strong>${num(x.swing * 100, 0)}%</strong></td></tr>`).join('')}</tbody>`;
    const first = r[0].swing, last = r[r.length - 1].swing;
    $('#bwResult').innerHTML = first < 1e-9 ? '<p>Customers bought the same amount every week, so nobody changed an order.</p>'
      : `<p class="big">A ${num(first * 100, 0)}% change at the store becomes a ${num(last * 100, 0)}% swing at the top of the chain.</p>
        <p>${k === 0 ? 'Nobody added extra stock, so the change passed up the chain without growing.'
          : share ? 'Everyone sized its extra stock from what customers really bought. The swing still grows, because each company still adds its own stock, but by the same amount each time instead of building on the last one.'
          : 'Each company treated the order it received as real demand and added extra stock on top, so the error compounds.'}</p>`;
  }
  ['#bwNew', '#bwK', '#bwShare'].forEach(id => $(id).addEventListener('input', renderBullwhip));

  loadTac('cans'); loadPm(); renderBullwhip();
})();
