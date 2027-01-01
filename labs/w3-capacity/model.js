/* Week 3 lab model: pure functions, no page access. Also loaded by tests. */
(function (root) {
  'use strict';

  // Output of a serial process = capacity of its slowest step.
  function analyzeProcess(steps, demand) {
    if (!steps.length) throw new Error('Add at least one step.');
    steps.forEach(s => { if (!(s.capacity > 0)) throw new Error(`${s.name || 'Each step'} needs a capacity above zero.`); });
    const output = Math.min(...steps.map(s => s.capacity));
    const bottlenecks = steps.filter(s => s.capacity === output).map(s => s.name);
    const served = demand > 0 ? Math.min(output, demand) : output;
    return {
      output,
      bottlenecks,
      served,
      shortfall: demand > output ? demand - output : 0,
      constraint: demand > output ? 'capacity' : 'sales',
      steps: steps.map(s => ({ ...s, utilization: served / s.capacity, idle: s.capacity - served }))
    };
  }

  function capacityMeasures(design, effective, actual) {
    if (!(design > 0 && effective > 0)) throw new Error('Design and effective capacity must be above zero.');
    const utilization = actual / design;
    return {
      efficiency: actual / effective,
      utilization,
      cushion: 1 - utilization,
      warnings: [
        effective > design ? 'Effective capacity should not exceed design capacity.' : '',
        actual > effective ? 'Actual output above effective capacity is unusual. Check the numbers.' : ''
      ].filter(Boolean)
    };
  }

  // probs: [p1..pn]; alternatives: [{name, payoffs:[...]}]
  function expectedValues(probs, alternatives) {
    const total = probs.reduce((a, b) => a + b, 0);
    const evs = alternatives.map(a => ({ name: a.name, ev: a.payoffs.reduce((sum, v, i) => sum + v * probs[i], 0) }));
    const best = evs.reduce((m, e) => (e.ev > m.ev ? e : m), evs[0]);
    return { evs, best, probTotal: total, probsOk: Math.abs(total - 1) < 1e-9 };
  }

  // Decision rules that need no probabilities: cautious (maximin) and optimistic (maximax).
  function decisionRules(alternatives) {
    const rows = alternatives.map(a => ({ name: a.name, worst: Math.min(...a.payoffs), best: Math.max(...a.payoffs) }));
    const pick = k => { const top = Math.max(...rows.map(r => r[k])); return rows.filter(r => r[k] === top).map(r => r.name); };
    return { rows, cautious: pick('worst'), optimistic: pick('best') };
  }

  // The five focusing steps at a sorter. steps: [{name, capacity}] with one constraint;
  // capacity counts today's running minutes (shift - idle).
  function focus(steps, constraint, demand, opt) {
    const { shift, idle, exploit, subordinate, elevate } = opt;
    if (!(shift > 0) || !(idle >= 0) || idle >= shift) throw new Error('Idle minutes must be zero or more and less than the shift.');
    const now = steps.map(s => {
      let c = s.capacity;
      if (s.name === constraint) {
        if (exploit) c = c * shift / (shift - idle);
        if (elevate) c *= 2;
      }
      return { ...s, capacity: Math.round(c * 1e6) / 1e6 };
    });
    const r = analyzeProcess(now, demand);
    const at = now.findIndex(s => s.name === constraint);
    // Work released each day that the constraint cannot get to piles up in front of it.
    const upstream = Math.min(demand, ...now.slice(0, at).map(s => s.capacity));
    const excess = Math.max(0, upstream - now[at].capacity);
    return { ...r, capacityAtConstraint: now[at].capacity, pileup: subordinate ? 0 : excess, held: subordinate ? excess : 0 };
  }

  const api = { analyzeProcess, capacityMeasures, expectedValues, decisionRules, focus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.W3Model = api;
})(this);
