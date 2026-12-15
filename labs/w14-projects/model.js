/* Week 14 lab model: project scheduling. Pure functions; also loaded by tests. */
(function (root) {
  'use strict';
  const nonneg = (v, name) => { const n = Number(v); if (!(n >= 0) || !Number.isFinite(n)) throw new Error(`${name} must be zero or more.`); return n; };

  // Activities in any order: [{ id, dur, pred: [ids] }]. Returns the forward and backward pass.
  function cpm(acts) {
    const byId = new Map(acts.map(a => [a.id, { ...a, dur: nonneg(a.dur, `Activity ${a.id} duration`), pred: a.pred || [] }]));
    for (const a of byId.values()) for (const p of a.pred) if (!byId.has(p)) throw new Error(`Activity ${a.id} follows unknown activity ${p}.`);
    const order = [], seen = new Set(), busy = new Set();
    const visit = id => {
      if (seen.has(id)) return;
      if (busy.has(id)) throw new Error('The network has a loop.');
      busy.add(id); byId.get(id).pred.forEach(visit); busy.delete(id); seen.add(id); order.push(id);
    };
    byId.forEach((_, id) => visit(id));
    const succ = new Map(order.map(id => [id, []]));
    order.forEach(id => byId.get(id).pred.forEach(p => succ.get(p).push(id)));
    const es = {}, ef = {}, ls = {}, lf = {}, slack = {};
    order.forEach(id => { const a = byId.get(id); es[id] = Math.max(0, ...a.pred.map(p => ef[p])); ef[id] = es[id] + a.dur; });
    const duration = Math.max(0, ...order.map(id => ef[id]));
    [...order].reverse().forEach(id => { const s = succ.get(id); lf[id] = s.length ? Math.min(...s.map(x => ls[x])) : duration; ls[id] = lf[id] - byId.get(id).dur; });
    order.forEach(id => { slack[id] = Math.round((ls[id] - es[id]) * 1e9) / 1e9; });
    // Every start-to-finish path with its length.
    const paths = [];
    const walk = (id, trail, len) => {
      const t = [...trail, id], l = len + byId.get(id).dur, s = succ.get(id);
      if (!s.length) paths.push({ ids: t, length: l }); else s.forEach(x => walk(x, t, l));
    };
    order.filter(id => !byId.get(id).pred.length).forEach(id => walk(id, [], 0));
    paths.sort((a, b) => b.length - a.length);
    return { order, es, ef, ls, lf, slack, duration, critical: order.filter(id => slack[id] === 0), paths, criticalPaths: paths.filter(p => Math.abs(p.length - duration) < 1e-9) };
  }

  // PERT three-point estimate.
  function pert(a, m, b) {
    a = nonneg(a, 'Optimistic time'); m = nonneg(m, 'Most likely time'); b = nonneg(b, 'Pessimistic time');
    if (!(a <= m && m <= b)) throw new Error('Times must run optimistic ≤ most likely ≤ pessimistic.');
    return { te: (a + 4 * m + b) / 6, variance: ((b - a) / 6) ** 2 };
  }
  // Standard normal CDF (Abramowitz and Stegun 7.1.26), accurate to about 1e-7.
  function normalCdf(z) {
    const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
    return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
  }
  function completionProbability(mean, variance, target) {
    const sd = Math.sqrt(nonneg(variance, 'Variance'));
    const z = sd ? (target - mean) / sd : (target >= mean ? Infinity : -Infinity);
    return { sd, z, p: Number.isFinite(z) ? normalCdf(z) : (z > 0 ? 1 : 0) };
  }

  // Crash one day at a time: cut every critical path at the lowest added cost,
  // and stop when that cost is no longer below the indirect cost saved per day.
  // crash: { id: { days, costPerDay } }
  function crashPlan(acts, crash, indirectPerDay) {
    const indirect = nonneg(indirectPerDay, 'Indirect cost per day');
    let cur = acts.map(a => ({ ...a }));
    const left = {}; Object.keys(crash || {}).forEach(id => { left[id] = nonneg(crash[id].days, `${id} crash days`); nonneg(crash[id].costPerDay, `${id} crash cost`); });
    const steps = []; let added = 0;
    for (let guard = 0; guard < 500; guard++) {
      const r = cpm(cur);
      const cand = Object.keys(left).filter(id => left[id] >= 1 && r.critical.includes(id));
      let best = null;
      const consider = set => {
        if (!r.criticalPaths.every(p => p.ids.some(id => set.includes(id)))) return;
        const cost = set.reduce((s, id) => s + crash[id].costPerDay, 0);
        if (!best || cost < best.cost - 1e-9) best = { set, cost };
      };
      const n = cand.length;
      for (let mask = 1; mask < (1 << n) && n <= 12; mask++) consider(cand.filter((_, i) => mask & (1 << i)));
      if (!best || best.cost >= indirect) { steps.final = { duration: r.duration, stopReason: !best ? 'no-option' : 'not-worth-it', nextCost: best ? best.cost : null }; break; }
      best.set.forEach(id => { left[id] -= 1; cur = cur.map(a => a.id === id ? { ...a, dur: a.dur - 1 } : a); });
      added += best.cost;
      steps.push({ crashed: best.set, cost: best.cost, duration: cpm(cur).duration, addedCost: added });
    }
    return { steps, finalDuration: steps.final.duration, stopReason: steps.final.stopReason, nextCost: steps.final.nextCost, addedCost: added, durations: Object.fromEntries(cur.map(a => [a.id, a.dur])) };
  }

  const api = { cpm, pert, normalCdf, completionProbability, crashPlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.W14Model = api;
})(this);
