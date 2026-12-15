const test = require('node:test');
const assert = require('node:assert/strict');
const W1 = require('../labs/w1-breakeven/model.js');
const W2 = require('../labs/w2-process/model.js');

const flow = rows => rows.map(([name, minutes, resources = 1]) => ({ name, minutes, resources }));

test('W1 cold brew: break-even rounds up to 4,391 units, revenue about $24,146', () => {
  const r = W1.breakEven(18000, 1.40, 5.50, 6000);
  assert.ok(Math.abs(r.cm - 4.10) < 1e-9);
  assert.equal(r.beq, 4391);
  assert.equal(Math.round(r.ber), 24146);
  assert.ok(Math.abs(r.profit - 6600) < 1e-6);
});

test('W1 exact break-even is not rounded up by floating-point noise', () => {
  assert.equal(W1.breakEven(12000, 3, 8, 3000).beq, 2400);
  assert.equal(W1.breakEven(9000, 15, 45, 250).beq, 300);
});

test('W1 price at or below variable cost has no break-even', () => {
  assert.equal(W1.breakEven(1000, 5, 5, 100).never, true);
  assert.throws(() => W1.breakEven(1000, 5, 0, 100), /Price/);
});

test('W2 bakery: 57-minute throughput time, baking limits output to 2.4 per hour', () => {
  const r = W2.analyzeFlow(flow([['Prep', 8], ['Mixing', 12], ['Baking', 25], ['Quality check', 5], ['Packaging', 7]]));
  assert.equal(r.throughputTime, 57);
  assert.deepEqual(r.bottlenecks, ['Baking']);
  assert.equal(r.perHour, 2.4);
});

test('W2 faster prep shortens throughput time but not output; a second oven doubles output', () => {
  const fast = W2.analyzeFlow(flow([['Prep', 4], ['Mixing', 12], ['Baking', 25], ['Quality check', 5], ['Packaging', 7]]));
  assert.equal(fast.throughputTime, 53);
  assert.equal(fast.perHour, 2.4);
  const ovens = W2.analyzeFlow(flow([['Prep', 8], ['Mixing', 12], ['Baking', 25, 2], ['Quality check', 5], ['Packaging', 7]]));
  assert.equal(ovens.throughputTime, 57, 'one order still bakes for 25 minutes');
  assert.equal(ovens.perHour, 4.8);
});

test('W2 drive-thru: second barista ties drinks with the order window at 60 cars per hour', () => {
  const r = W2.analyzeFlow(flow([['Take order', 1], ['Pay', 0.5], ['Make drink', 2, 2], ['Hand off', 0.75]]));
  assert.deepEqual(r.bottlenecks, ['Take order', 'Make drink']);
  assert.equal(r.perHour, 60);
});

test('W2 help desk matches practice Q2 to Q4', () => {
  const one = W2.analyzeFlow(flow([['Logging', 3], ['Diagnosis', 7], ['Resolution', 5]]));
  assert.equal(one.throughputTime, 15);
  assert.equal(Math.round(one.perHour * 10) / 10, 8.6);
  const two = W2.analyzeFlow(flow([['Logging', 3], ['Diagnosis', 7, 2], ['Resolution', 5]]));
  assert.deepEqual(two.bottlenecks, ['Resolution']);
  assert.equal(two.perHour, 12);
});
