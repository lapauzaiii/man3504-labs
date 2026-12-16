const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../labs/w3-capacity/model.js');

test('the slowest step sets output (Logistics exit question)', () => {
  const r = M.analyzeProcess([{ name: 'Receiving', capacity: 1400 }, { name: 'Sorting', capacity: 1050 }, { name: 'Loading', capacity: 1300 }], 1200);
  assert.equal(r.output, 1050);
  assert.deepEqual(r.bottlenecks, ['Sorting']);
  assert.equal(r.shortfall, 150);
  assert.equal(r.constraint, 'capacity');
});

test('Coffee rush: espresso bar limits output; register is 60% busy', () => {
  const r = M.analyzeProcess([{ name: 'Register', capacity: 75 }, { name: 'Espresso bar', capacity: 45 }, { name: 'Hand-off', capacity: 80 }], 60);
  assert.equal(r.output, 45);
  assert.equal(r.shortfall * 2, 30, 'line after a two-hour rush');
  assert.equal(r.steps[0].utilization, 0.6);
});

test('elevating the bottleneck moves the constraint', () => {
  const r = M.analyzeProcess([{ name: 'Register', capacity: 75 }, { name: 'Espresso bar', capacity: 90 }, { name: 'Hand-off', capacity: 80 }], 60);
  assert.deepEqual(r.bottlenecks, ['Register']);
  assert.equal(r.constraint, 'sales');
});

test('capacity measures match W3.A (945 / 1,050 / 1,200)', () => {
  const r = M.capacityMeasures(1200, 1050, 945);
  assert.equal(r.efficiency, 0.9);
  assert.equal(r.utilization, 0.7875);
  assert.ok(Math.abs(r.cushion - 0.2125) < 1e-12);
});

test('expected values match the Green Build table', () => {
  const r = M.expectedValues([0.45, 0.35, 0.2], [
    { name: 'Build', payoffs: [920000, 540000, 180000] },
    { name: "Don't build", payoffs: [310000, 390000, 420000] }
  ]);
  assert.equal(Math.round(r.evs[0].ev), 639000);
  assert.equal(Math.round(r.evs[1].ev), 360000);
  assert.equal(r.best.name, 'Build');
  assert.ok(r.probsOk);
  assert.equal(M.expectedValues([0.5, 0.4, 0.2], [{ name: 'x', payoffs: [1, 1, 1] }]).probsOk, false);
});

test('practice Q7 (Tech Services) expected value is $280,000', () => {
  const r = M.expectedValues([0.3, 0.5, 0.2], [{ name: 'Expand', payoffs: [500000, 300000, -100000] }]);
  assert.equal(Math.round(r.evs[0].ev), 280000);
});
