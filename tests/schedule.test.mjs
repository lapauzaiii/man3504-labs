// Keeps every week hub's graded-work list in step with one schedule (content/schedule.json),
// and checks that every "Sun, Jan 24"-style date in the content falls on the weekday it names.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const schedule = JSON.parse(readFileSync(join(ROOT, 'content/schedule.json'), 'utf8'));
const files = readdirSync(join(ROOT, 'content')).filter(f => /^w\d\d\.md$/.test(f)).sort();
const text = Object.fromEntries(files.map(f => [Number(f.slice(1, 3)), readFileSync(join(ROOT, 'content', f), 'utf8')]));

function dueLines(src) {
  const meta = src.split('\n## ')[0];
  return meta.split(/<br\s*\/?>|\n/).filter(l => l.startsWith('Due:')).map(l => l.slice(4).trim());
}

test('every scheduled item appears in its week hub with the scheduled date and points', () => {
  for (const it of schedule.items) {
    const lines = dueLines(text[it.week] || '');
    const line = lines.find(l => l.startsWith(it.name));
    assert.ok(line, `Week ${it.week}: no Due line for "${it.name}"`);
    assert.ok(line.includes(it.due), `Week ${it.week}: "${it.name}" should be due ${it.due}; hub says: ${line}`);
    if (it.opens) assert.ok(line.includes(it.opens), `Week ${it.week}: "${it.name}" should open ${it.opens}`);
    if (it.points) assert.ok(line.includes(`${it.points} pts`), `Week ${it.week}: "${it.name}" should be ${it.points} pts`);
  }
});

test('every hub Due line matches an item in the schedule', () => {
  const names = schedule.items.map(i => i.name);
  for (const [week, src] of Object.entries(text)) {
    for (const l of dueLines(src)) {
      if (/^Week \d+'s /.test(l)) continue; // reminder of an earlier week's items, checked there
      assert.ok(names.some(n => l.startsWith(n)), `Week ${week}: "${l}" is not in content/schedule.json`);
    }
  }
});

test('weekday-and-date pairs are real 2027 dates', () => {
  const months = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4 };
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const re = /\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)(?:day|nesday|sday|urday|rsday)?,? (Jan|Feb|Mar|Apr|May)\w*\.? (\d{1,2})\b/g;
  for (const [week, src] of Object.entries(text)) {
    for (const m of src.matchAll(re)) {
      const d = new Date(Date.UTC(schedule.year, months[m[2]], Number(m[3])));
      assert.equal(days[d.getUTCDay()], m[1], `Week ${week}: "${m[0]}" is a ${days[d.getUTCDay()]} in ${schedule.year}`);
    }
  }
});

test('Spring discussion dates include both opening weeks and the breaks', () => {
  const hub = n => readFileSync(join(ROOT, 'weeks', 'w' + String(n).padStart(2, '0'), 'index.html'), 'utf8');
  assert.match(hub(0), /9 of 10/);
  assert.match(hub(0), /loses 10% of the available points/);
  assert.doesNotMatch(hub(0), /raw points/);
  assert.equal(Object.keys(schedule.videos).length, 14);
  for (const [week, [due, reply]] of Object.entries(schedule.videos)) {
    assert.ok(hub(week).includes('by ' + due + ' at 11:59 PM ET'));
    if (reply) {
      const reminder = week === '1' ? 3 : Number(week) + 1;
      assert.ok(hub(reminder).includes('Week ' + week + ' Video Responses</strong>: two replies (10 pts each), ' + reply));
    }
  }
  assert.match(hub(7), /Sun, Feb 21/);
  assert.match(hub(11), /Sun, Mar 28/);
  assert.match(hub(11), /Mon, Mar 29/);
  assert.match(hub(15), /50 pts, no replies/);
});

test('Final practice pages follow Spring assessment rules', () => {
  for (const lab of ['final-prep', 'final-review']) {
    const page = readFileSync(join(ROOT, 'labs', lab, 'index.html'), 'utf8');
    assert.match(page, /LockDown Browser/);
    assert.doesNotMatch(page, /no proctoring|will appear on every final/i);
  }
});
