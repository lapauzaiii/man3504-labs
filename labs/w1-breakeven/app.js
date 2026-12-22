/* Week 1 Break-Even Lab page. Uses W1Model. Nothing is stored or sent. */
(() => {
  'use strict';
  const M = window.W1Model;
  const $ = s => document.querySelector(s);
  const money = (n, d = 2) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
  const num = (n, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d });
  const SC = {
    coffee: { unit: 'unit', units: 'units', fixed: 18000, variable: 1.40, price: 5.50, volume: 6000, note: 'The new cold brew line from the class deck.' },
    tech: { unit: 'client', units: 'clients', fixed: 9000, variable: 15, price: 45, volume: 250, note: 'The remote-support plan from the poll in class.' },
    bakery: { unit: 'loaf', units: 'loaves', fixed: 12000, variable: 3, price: 8, volume: 3000, note: 'The new oven from the Week 1 practice questions.' }
  };
  let key = 'coffee';
  const ids = ['fixed', 'variable', 'price', 'volume'];
  function load(k) {
    key = k;
    const s = SC[k];
    ids.forEach(id => { $(`#${id}`).value = s[id]; });
    document.querySelectorAll('.unit').forEach(e => { e.textContent = s.unit; });
    document.querySelectorAll('.units').forEach(e => { e.textContent = s.units; });
    $('#scenarioNote').textContent = s.note;
    document.querySelectorAll('[data-scenario]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scenario === k)));
    update();
  }
  function update() {
    const [f, v, p, q] = ids.map(id => Number($(`#${id}`).value) || 0);
    const u = SC[key].units;
    let r;
    try { r = M.breakEven(f, v, p, q); } catch (e) { $('#result').innerHTML = `<p class="warn">${e.message}</p>`; return; }
    $('#result').innerHTML = r.never
      ? `<p class="warn">The price does not cover the variable cost, so each sale loses ${money(-r.cm)}. There is no break-even point at any volume.</p>`
      : `<p>Contribution margin = ${money(p)} − ${money(v)} = <strong>${money(r.cm)}</strong> per ${SC[key].unit}</p>
         <p>Break-even quantity = ${money(f, 0)} ÷ ${money(r.cm)} = ${num(r.beqExact, 2)} → <strong>${num(r.beq)} ${u}</strong> per month (rounded up)</p>
         <p>Break-even revenue = ${money(f, 0)} ÷ (${money(r.cm)} ÷ ${money(p)}) = <strong>${money(r.ber, 0)}</strong> per month</p>
         <p class="big">At ${num(q)} ${u}: ${r.profit >= 0 ? 'profit' : 'loss'} of ${money(Math.abs(r.profit), 0)}</p>`;
    draw(f, v, p, q, r);
  }
  function draw(f, v, p, q, r) {
    const svg = $('#chart');
    const W = svg.clientWidth || 600, H = 280, L = 70, R = 16, T = 16, B = 34;
    const xmax = Math.max(q, r.never ? q : r.beqExact) * 1.4 || 10;
    const ymax = Math.max(p * xmax, f + v * xmax) * 1.05;
    const x = t => L + (t / xmax) * (W - L - R);
    const y = c => H - B - (c / ymax) * (H - T - B);
    const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => t * xmax);
    let s = `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="currentColor" opacity=".3"/><line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" stroke="currentColor" opacity=".3"/>`;
    s += ticks.map(t => `<text x="${x(t)}" y="${H - 12}" text-anchor="middle">${num(t)}</text>`).join('');
    s += [0, 0.5, 1].map(t => `<text x="${L - 6}" y="${y(t * ymax) + 4}" text-anchor="end">${money(t * ymax, 0)}</text>`).join('');
    s += `<line x1="${x(0)}" y1="${y(f)}" x2="${x(xmax)}" y2="${y(f + v * xmax)}" stroke="#0E2841" stroke-width="3"/>`;
    s += `<line x1="${x(0)}" y1="${y(0)}" x2="${x(xmax)}" y2="${y(p * xmax)}" stroke="#b04e19" stroke-width="3"/>`;
    if (!r.never) s += `<circle cx="${x(r.beqExact)}" cy="${y(p * r.beqExact)}" r="7" fill="#fff" stroke="#b04e19" stroke-width="3"/>`;
    s += `<line x1="${x(q)}" y1="${T}" x2="${x(q)}" y2="${H - B}" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    $('#chartNote').textContent = r.never ? 'The lines never cross.' : `Break-even at about ${num(r.beqExact)} ${SC[key].units}. The dashed line marks the volume you are testing.`;
  }
  ids.forEach(id => $(`#${id}`).addEventListener('input', update));
  document.querySelectorAll('[data-scenario]').forEach(b => b.addEventListener('click', () => load(b.dataset.scenario)));
  window.addEventListener('resize', update);
  load('coffee');
})();
