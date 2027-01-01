/* Week 8 lab model: sourcing decisions. Pure functions; also loaded by tests. */
(function (root) {
  'use strict';
  const pos = (v, name) => { const n = Number(v); if (!(n >= 0) || !Number.isFinite(n)) throw new Error(`${name} must be zero or more.`); return n; };
  // Total acquisition cost, textbook Ch. 14: TAC = pD + freight + (Q/2 + dL)H + administrative cost.
  // d = daily demand (D ÷ operating days); pipeline inventory dL counts when the buyer holds title in transit.
  function totalAcquisitionCost(s, days) {
    const D = pos(s.D, 'Annual demand'), p = pos(s.price, 'Unit price'), Q = pos(s.Q, 'Order quantity');
    const L = pos(s.leadDays, 'Lead time'), H = pos(s.H, 'Carrying cost'), admin = pos(s.admin, 'Administrative cost');
    const freight = pos(s.freightPer1000, 'Freight') * D / 1000;
    const nDays = pos(days, 'Operating days'); if (!nDays) throw new Error('Operating days must be above zero.');
    const d = D / nDays, cycle = Q / 2, pipeline = d * L;
    const material = p * D, carrying = (cycle + pipeline) * H;
    return { material, freight, cycle, pipeline, avgInventory: cycle + pipeline, carrying, admin, total: material + freight + carrying + admin };
  }
  // Preference matrix: weights must sum to 1; score each option out of 100.
  function preferenceMatrix(weights, options) {
    const w = weights.map((x, i) => pos(x, `Weight ${i + 1}`));
    const sum = w.reduce((a, b) => a + b, 0);
    const valid = Math.abs(sum - 1) < 1e-9;
    const totals = options.map(o => ({ name: o.name, parts: o.scores.map((s, i) => pos(s, `${o.name} score`) * w[i]) }))
      .map(o => ({ ...o, total: o.parts.reduce((a, b) => a + b, 0) }));
    const best = Math.max(...totals.map(t => t.total));
    return { weightSum: sum, valid, totals, leaders: totals.filter(t => Math.abs(t.total - best) < 1e-9).map(t => t.name) };
  }
  // Bullwhip: each tier orders its demand plus k weeks' worth of any change in demand.
  // With shared data, the stock adjustment follows the end customer's change, not the last order seen.
  // Returns one row per tier; row 0 is the end customer.
  function bullwhip(demand, tiers, k, share) {
    const cover = pos(k, 'Extra stock');
    const d = demand.map(x => pos(x, 'Weekly sales'));
    const rows = [d];
    for (let i = 0; i < tiers; i += 1) {
      const incoming = rows[i], signal = share ? d : incoming;
      rows.push(incoming.map((q, w) => Math.max(0, q + (w ? cover * (signal[w] - signal[w - 1]) : 0))));
    }
    return rows.map(r => ({ orders: r, peak: Math.max(...r), low: Math.min(...r), swing: r[0] ? (Math.max(...r) - Math.min(...r)) / r[0] : 0 }));
  }
  const api = { totalAcquisitionCost, preferenceMatrix, bullwhip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.W8Model = api;
})(this);
