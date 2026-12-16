const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../labs/w14-projects/model.js');
global.window = {};
require('../labs/practice-final/questions.js');
const QS = global.window.PRACTICE_FINAL;

test('Practice final: 30 items, 140 points, Weeks 1-6 are 20%', () => {
  assert.equal(QS.length, 30);
  const total = QS.reduce((s, q) => s + q.pts, 0);
  assert.equal(total, 140);
  const early = QS.filter(q => /^Weeks? [1-6](\b| and [1-6])/.test(q.week)).reduce((s, q) => s + q.pts, 0);
  assert.equal(early, 28);
});

test('Practice final: every item is well formed and explained', () => {
  for (const q of QS) {
    assert.ok(q.why && q.why.length > 20, `missing explanation: ${q.q}`);
    if (q.type === 'mc') assert.ok(q.options.length >= 3 && new Set(q.options).size === q.options.length);
    if (q.type === 'tf') assert.equal(typeof q.answer, 'boolean');
    if (q.type === 'ma') assert.ok(q.options.some(o => o.ok) && q.options.some(o => !o.ok));
    if (q.type === 'match') assert.equal(new Set(q.pairs.map(p => p[1])).size, q.pairs.length);
  }
});

test('Practice final: no stem repeats a Final bank stem', () => {
  const bank = path.join(__dirname, '..', '..', '..', 'mnt', 'project-files', 'knowledge', 'claude', 'qti', 'final-v2');
  if (!fs.existsSync(bank)) return; // the bank lives outside the public repo
  const text = fs.readdirSync(bank).map(f => fs.readFileSync(path.join(bank, f), 'utf8')).join('\n');
  for (const q of QS) assert.ok(!text.includes(q.q.slice(0, 60)), `matches bank: ${q.q}`);
});

test('Practice final: Week 14 CPM and crashing answers check out', () => {
  const acts = [{ id: 'A', dur: 3, pred: [] }, { id: 'B', dur: 4, pred: [] }, { id: 'C', dur: 5, pred: ['A'] },
    { id: 'D', dur: 2, pred: ['B'] }, { id: 'E', dur: 4, pred: ['C', 'D'] }];
  const r = M.cpm(acts);
  assert.equal(r.duration, 12); assert.equal(r.slack.D, 2);
  const plan = M.crashPlan(acts, { A: { days: 1, costPerDay: 300 }, C: { days: 2, costPerDay: 400 }, E: { days: 1, costPerDay: 700 } }, 500);
  assert.equal(plan.steps.length, 2);
  assert.equal(plan.finalDuration, 10);
  assert.equal(plan.addedCost, 700);
  assert.equal(plan.nextCost, 700);
});
