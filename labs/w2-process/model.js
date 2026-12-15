/* Week 2 lab model: process flow. Pure functions; also loaded by tests. */
(function (root) {
  'use strict';
  // steps: [{ name, minutes, resources }]. One unit still spends the full step time at each step,
  // so throughput time sums raw minutes; the pace of the line uses minutes ÷ resources.
  function analyzeFlow(steps) {
    if (!Array.isArray(steps) || !steps.length) throw new Error('Add at least one step.');
    const rows = steps.map(s => {
      const minutes = Number(s.minutes), resources = Math.max(1, Math.floor(Number(s.resources) || 1));
      if (!(minutes > 0)) throw new Error(`Give "${s.name}" a time above zero.`);
      return { name: s.name, minutes, resources, effective: minutes / resources };
    });
    const throughputTime = rows.reduce((t, r) => t + r.minutes, 0);
    const pace = Math.max(...rows.map(r => r.effective));
    const bottlenecks = rows.filter(r => Math.abs(r.effective - pace) < 1e-9).map(r => r.name);
    return { rows, throughputTime, pace, bottlenecks, perHour: 60 / pace };
  }
  const api = { analyzeFlow };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.W2Model = api;
})(this);
