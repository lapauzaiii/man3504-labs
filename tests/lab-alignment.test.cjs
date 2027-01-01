const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);
const { POINTS } = require('../js/keypoints.js');
const W1 = require('../labs/w1-breakeven/model.js');
const W3 = require('../labs/w3-capacity/model.js');
const W5 = require('../labs/w5-forecasting/model.js');
const W6 = require('../labs/w6-mrp/model.js');
const W8 = require('../labs/w8-sourcing/model.js');

test('key points: one right choice each, feedback on every choice, right answers not all in one spot', () => {
  for (const [k, set] of Object.entries(POINTS)) {
    assert.ok(set.points.length >= 4, k);
    assert.ok(fs.existsSync(path.join(root, 'weeks', set.recap, 'recap/index.html')), k);
    const spots = new Set();
    for (const p of set.points) {
      assert.equal(p.options.filter(o => o[2] === true).length, 1, `${k}: ${p.q}`);
      for (const o of p.options) assert.ok(o[0] && o[1].length > 20, `${k}: ${o[0]}`);
      spots.add(p.options.findIndex(o => o[2]));
    }
    assert.ok(spots.size > 1, k);
  }
});

test('every weekly lab carries its own week of key points', () => {
  const labs = { 'w1-breakeven': 'w01', 'w2-process': 'w02', 'w3-capacity': 'w03', 'w5-forecasting': 'w05', 'w6-mrp': 'w06', 'w8-sourcing': 'w08', 'w14-projects': 'w14' };
  for (const [lab, k] of Object.entries(labs)) {
    const html = read(`labs/${lab}/index.html`);
    assert.ok(html.includes(`data-keypoints="${k}"`), lab);
    assert.ok(html.includes('js/keypoints.js') && html.includes('styles/keypoints.css'), lab);
  }
  const ctx = { window: {} };
  require('node:vm').runInNewContext(read('js/classroom-cases.js'), ctx);
  for (const [slug, c] of Object.entries(ctx.window.CLASSROOM_CASES)) {
    assert.ok(POINTS[c.keypoints], slug);
    assert.equal(Number(POINTS[c.keypoints].recap.slice(1)), c.week, slug);
    assert.ok(read(`labs/${slug}/index.html`).includes('js/keypoints.js'), slug);
  }
});

test('W1 productivity', () => {
  const r = W1.productivity(2400, 160, 2520, 150);
  near(r.before, 15); near(r.after, 16.8); near(r.change, 0.12);
  assert.ok(W1.productivity(2400, 160, 2700, 190).change < 0);
  assert.throws(() => W1.productivity(1, 0, 1, 1));
});

test('W3 focusing steps at the Logistics sorter', () => {
  const steps = [['Receiving', 1400], ['Sorting', 1050], ['Loading', 1300]].map(([name, capacity]) => ({ name, capacity }));
  const f = o => W3.focus(steps, 'Sorting', 1200, { shift: 480, idle: 60, ...o });
  near(f({}).served, 1050); near(f({}).pileup, 150);
  near(f({ exploit: true }).served, 1200); near(f({ exploit: true }).pileup, 0);
  near(f({ subordinate: true }).pileup, 0); near(f({ subordinate: true }).served, 1050);
  const e = f({ elevate: true });
  near(e.capacityAtConstraint, 2100); assert.deepEqual(e.bottlenecks, ['Loading']); assert.equal(e.constraint, 'sales');
  assert.throws(() => f({ idle: 480 }));
});

test('W3 cautious and optimistic rules on the Green Build decision', () => {
  const r = W3.decisionRules([{ name: 'Build', payoffs: [920000, 540000, 180000] }, { name: "Don't build", payoffs: [310000, 390000, 420000] }]);
  assert.deepEqual(r.cautious, ["Don't build"]); assert.deepEqual(r.optimistic, ['Build']);
});

test('W5 regression matches class and the reading, and knows where its data end', () => {
  const temp = [[70, 300], [75, 330], [80, 350], [85, 390], [90, 410]], f = W5.regress(temp);
  near(f.b, 5.6); near(f.a, -92); near(W5.predict(f, 88), 400.8);
  assert.equal(W5.position(f, 88), 'inside'); assert.equal(W5.position(f, 95), 'near'); assert.equal(W5.position(f, 105), 'far');
  assert.ok(W5.regress([...temp, [90, 250]]).r2 < 0.1);
  const t = W5.regress([420, 390, 450, 480, 510, 495, 530, 515].map((y, i) => [i + 1, y]));
  near(t.b, 18.214, 1e-3); near(W5.predict(t, 9), 555.7, 0.05); assert.equal(W5.position(t, 9), 'near'); assert.equal(W5.position(t, 24), 'far');
  assert.throws(() => W5.regress([[1, 2], [1, 3], [1, 4]]));
  assert.ok(!/Math\.random/.test(read('labs/w5-forecasting/js/app.js') + read('labs/w5-forecasting/regression.js')));
});

test('W6 Medical Supply plans match class; mixed uses inventory before overtime', () => {
  const p = (strategy, o) => W6.plan({ demand: [6000, 8000, 12000, 10000], output: 500, current: 18, hire: 2000, layoff: 3000, hold: 2, ot: 5, strategy, ...o });
  assert.equal(p('chase').total, 54000); assert.equal(p('level').total, 16000);
  const m = p('mixed');
  assert.equal(m.total, 24000); assert.deepEqual(m.rows.map(r => r.ot), [0, 0, 500, 1500]); assert.ok(m.feasible);
  assert.equal(p('level', { hold: 6.75 }).total, p('chase').total);
  assert.equal(p('level', { demand: [600, 1000, 800, 400], output: 100, current: 8 }).feasible, false);
});

test('W6 MRP lot sizes and lead-time offset', () => {
  const m = o => W6.mrp({ kits: 500, per: 2, onHand: 150, receipt: 80, receiptWeek: 2, safety: 50, lead: 1, need: 3, lot: 0, ...o });
  assert.equal(m().order, 820); assert.equal(m().release, 2);
  assert.equal(m({ lot: 500 }).order, 1000); assert.equal(m({ lot: 500 }).extra, 180);
  assert.equal(m({ lead: 3 }).feasible, false); assert.equal(m({ kits: 50, lot: 500 }).order, 0);
});

test('W8 bullwhip compounds without shared data and only adds with it', () => {
  const d = [100, 100, 110, 110, 110, 110];
  const week3 = (k, share) => W8.bullwhip(d, 4, k, share).map(r => r.orders[2]);
  assert.deepEqual(week3(1, false), [110, 120, 140, 180, 260]);
  assert.deepEqual(week3(1, true), [110, 120, 130, 140, 150]);
  assert.deepEqual(week3(0, false), [110, 110, 110, 110, 110]);
  for (const r of W8.bullwhip(d, 4, 2, false)) assert.ok(r.low >= 0);
});
