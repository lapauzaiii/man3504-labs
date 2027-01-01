const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../labs/w8-sourcing/model.js');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
const cans = (o) => M.totalAcquisitionCost({ D: 400000, Q: 40000, H: 0.02, ...o }, 250);
test('W8 TAC reproduces the reading: CanCo $49,096, Pacific $51,860', () => {
  const a = cans({ price: 0.11, freightPer1000: 4, leadDays: 3, admin: 3000 });
  const b = cans({ price: 0.10, freightPer1000: 15, leadDays: 30, admin: 4500 });
  near(a.avgInventory, 24800); near(a.carrying, 496); near(a.total, 49096);
  near(b.avgInventory, 68000); near(b.carrying, 1360); near(b.total, 51860);
});
test('W8 Fitness wipes: bulk seller wins at base, loses when freight doubles', () => {
  const s = o => M.totalAcquisitionCost({ D: 12000, Q: 1000, H: 0.8, ...o }, 300).total;
  near(s({ price: 4.2, freightPer1000: 50, leadDays: 2, admin: 600 }), 52064);
  near(s({ price: 3.8, freightPer1000: 250, leadDays: 15, admin: 900 }), 50380);
  near(s({ price: 3.8, freightPer1000: 500, leadDays: 15, admin: 900 }), 53380);
});
test('W8 preference matrix: Summit 83.2 over Harbor 79.1; bad weights flagged', () => {
  const opts = [{ name: 'Harbor', scores: [75, 92, 70] }, { name: 'Summit', scores: [88, 74, 85] }];
  const r = M.preferenceMatrix([0.5, 0.3, 0.2], opts);
  near(r.totals[0].total, 79.1); near(r.totals[1].total, 83.2); assert.deepEqual(r.leaders, ['Summit']);
  assert.equal(M.preferenceMatrix([0.5, 0.3, 0.3], opts).valid, false);
});
test('W8 practice Q3 vendor scores: B 79, A 78', () => {
  const r = M.preferenceMatrix([0.4, 0.4, 0.2], [{ name: 'A', scores: [80, 70, 90] }, { name: 'B', scores: [70, 85, 85] }]);
  near(r.totals[0].total, 78); near(r.totals[1].total, 79);
});
