/* Week 6 lab model: aggregate planning and MRP. Pure functions; also loaded by tests. */
(function (root) {
  'use strict';
  // o: { demand, strategy, output, current, hire, layoff, hold, ot }
  // chase: workforce follows demand. level: one workforce at average demand.
  // mixed: one worker below level; inventory is used first, overtime covers the rest.
  function plan(o) {
    const { demand, strategy, output, current } = o;
    if (!(output > 0)) throw new Error('Output per worker must be above zero.');
    const level = Math.ceil(demand.reduce((a, b) => a + b, 0) / demand.length / output - 1e-9);
    const core = strategy === 'mixed' ? Math.max(1, level - 1) : level;
    let prevWorkers = current, inv = 0;
    const rows = demand.map(d => {
      const workers = strategy === 'chase' ? Math.ceil(d / output - 1e-9) : core;
      const change = workers - prevWorkers;
      const hires = Math.max(0, change), layoffs = Math.max(0, -change);
      const regular = strategy === 'chase' ? d : workers * output;
      const ot = strategy === 'mixed' ? Math.max(0, d - inv - regular) : 0;
      inv = inv + regular + ot - d;
      prevWorkers = workers;
      const hireCost = hires * o.hire, layoffCost = layoffs * o.layoff, holdCost = Math.max(0, inv) * o.hold, otCost = ot * o.ot;
      return { demand: d, workers, hires, layoffs, ot, inventory: inv, hireCost, layoffCost, crewCost: hireCost + layoffCost, holdCost, otCost, cost: hireCost + layoffCost + holdCost + otCost };
    });
    const sum = k => rows.reduce((t, r) => t + r[k], 0);
    return { rows, hireCost: sum('hireCost'), layoffCost: sum('layoffCost'), crewCost: sum('crewCost'), holdCost: sum('holdCost'), otCost: sum('otCost'), total: sum('cost'), feasible: rows.every(r => r.inventory >= 0) };
  }
  // One requirement in week `need`. lot = 0 means lot-for-lot; otherwise whole lots of that size.
  function mrp({ kits, per, onHand, receipt, receiptWeek, safety, lead, need, lot }) {
    const gross = kits * per, available = onHand + receipt;
    const net = Math.max(gross + safety - available, 0);
    const order = net === 0 ? 0 : lot > 0 ? Math.ceil(net / lot) * lot : net;
    const release = need - lead;
    return { gross, available, net, order, release, extra: order - net, feasible: net === 0 || release >= 1, receiptWeek };
  }
  const api = { plan, mrp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.W6Model = api;
})(this);
