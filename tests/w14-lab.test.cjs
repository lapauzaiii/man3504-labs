const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../labs/w14-projects/model.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);
const NET = [
  { id: 'A', dur: 5, pred: [] }, { id: 'B', dur: 4, pred: ['A'] }, { id: 'C', dur: 12, pred: ['A'] },
  { id: 'D', dur: 8, pred: ['B'] }, { id: 'E', dur: 6, pred: ['D'] }, { id: 'F', dur: 5, pred: ['C', 'E'] },
  { id: 'G', dur: 7, pred: ['E'] }, { id: 'H', dur: 2, pred: ['F', 'G'] }
];
test('W14 CPM: Green Build retrofit is 32 days, critical A-B-D-E-G-H, C slack 8, F slack 2', () => {
  const r = M.cpm(NET);
  assert.equal(r.duration, 32);
  assert.deepEqual(r.critical.sort(), ['A', 'B', 'D', 'E', 'G', 'H']);
  assert.equal(r.slack.C, 8); assert.equal(r.slack.F, 2);
  assert.deepEqual([r.es.F, r.ef.F, r.ls.F, r.lf.F], [23, 28, 25, 30]);
  assert.deepEqual(r.paths.map(p => p.length), [32, 30, 24]);
});
test('W14 CPM rejects loops and unknown predecessors', () => {
  assert.throws(() => M.cpm([{ id: 'A', dur: 1, pred: ['B'] }, { id: 'B', dur: 1, pred: ['A'] }]), /loop/);
  assert.throws(() => M.cpm([{ id: 'A', dur: 1, pred: ['Z'] }]), /unknown/);
});
test('W14 PERT: panels 8/11/20 gives 12 days, variance 4; path variance 1.667 gives about 94% by day 34', () => {
  const c = M.pert(8, 11, 20); near(c.te, 12); near(c.variance, 4);
  const v = [[4, 5, 6], [3, 4, 5], [6, 8, 10], [4, 6, 8], [5, 7, 9], [1, 2, 3]].reduce((s, x) => s + M.pert(...x).variance, 0);
  near(v, 5 / 3);
  const r = M.completionProbability(32, v, 34); near(r.z, 1.549, 1e-3); near(r.p, 0.9393, 1e-3);
  near(M.normalCdf(0), 0.5); near(M.normalCdf(1.96), 0.975, 1e-4);
});
test('W14 crashing: 32 to 27 days for $5,700 against $8,000 of overhead saved', () => {
  const crash = { B: { days: 1, costPerDay: 1500 }, C: { days: 3, costPerDay: 500 }, D: { days: 2, costPerDay: 2000 },
    E: { days: 2, costPerDay: 1200 }, F: { days: 1, costPerDay: 800 }, G: { days: 2, costPerDay: 900 } };
  const r = M.crashPlan(NET, crash, 1600);
  assert.deepEqual(r.steps.map(s => s.crashed.join('+')), ['G', 'G', 'E', 'E', 'B']);
  assert.equal(r.finalDuration, 27); assert.equal(r.addedCost, 5700);
  assert.equal(r.stopReason, 'not-worth-it'); assert.equal(r.nextCost, 2000);
  const cheap = M.crashPlan(NET, crash, 3000);
  assert.ok(cheap.finalDuration < 27);
});
