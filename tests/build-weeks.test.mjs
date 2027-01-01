import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { parseWeek, publishCheck, normalize, buildAll } from '../tools/build-weeks.mjs';
import { extractContent } from '../tools/import-notion.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const w03 = readFileSync(join(ROOT, 'content/w03.md'), 'utf8');

test('Week 3 parses into a complete week', () => {
  const w = parseWeek(w03, 'w03.md');
  assert.equal(w.number, 3);
  assert.equal(w.slides.length, 25);
  assert.equal(w.after.practice.length, 10);
  assert.ok(w.before.warmup, 'warm-up question');
  assert.equal(w.before['things to think about'][0].items.length, 4);
  assert.deepEqual(w.after.recap.map(r => r.title), ['Big ideas', 'Real world vs. Cowford', 'Key terms', 'Formulas', 'Common mistakes', 'You should be able to']);
  const polls = w.slides.flatMap(s => s.body.filter(b => b.type === 'poll'));
  assert.equal(polls.length, 9);
  polls.forEach(p => assert.equal(p.options.filter(o => o.correct).length, 1));
  const steps = w.slides.flatMap(s => s.body.filter(b => b.type === 'steps'));
  assert.equal(steps.length, 6);
});

test('Week 3 pairs a real-world case with Cowford and shows the weekly path', () => {
  const w = parseWeek(w03, 'w03.md');
  assert.ok(w.before['real-world case'], 'Before has a real-world case');
  assert.ok(w.slides.some(s => /^Real world:/.test(s.title)), 'deck has a real-world case slide');
  assert.ok(w.slides.some(s => s.title === 'Real world vs. Cowford'), 'deck has a comparison slide');
  const out = mkdtempSync(join(tmpdir(), 'weeks-'));
  buildAll(join(ROOT, 'content'), out);
  const hub = readFileSync(join(out, 'weeks/w03/index.html'), 'utf8');
  assert.match(hub, /class="panel week-path"/);
  assert.match(hub, /class="panel real-case"/);
  assert.ok(hub.indexOf('real-case') < hub.indexOf('discuss-callout'), 'real-world case comes first in Before');
  const w00 = readFileSync(join(out, 'weeks/w00/index.html'), 'utf8');
  assert.doesNotMatch(w00, /week-path/, 'no path on weeks without a class deck');
});

test('Notion escapes and tags are undone', () => {
  assert.equal(normalize('<b>EV</b> = \\$639,000<br />Next'), '**EV** = $639,000\nNext');
  const w = parseWeek(w03, 'w03.md');
  const ev = w.slides.find(s => s.title.startsWith('Deciding')).body.find(b => b.type === 'steps');
  assert.match(ev.items[1], /\*\*\$639,000\*\*$/);
});

test('publish check blocks instructor material', () => {
  for (const bad of ['🔒 W03 Instructor Only', 'See the answer key', 'Talk track: slide 3', 'https://app.notion.com/p/abc', 'notion.so/x']) {
    assert.throws(() => publishCheck(bad, 'sample'), /Publish check failed/);
  }
  assert.doesNotThrow(() => publishCheck(w03, 'w03.md'));
});

test('importing a Notion fetch drops child pages and wrappers', () => {
  const fetched = `<page url="x">\n<content>\nWeek: 9\n\n<page url="https://app.notion.com/p/123">\n🔒 W09 Instructor Only\n</page>\n</content>\n</page>`;
  const out = extractContent(fetched);
  assert.equal(out, 'Week: 9\n');
});

test('a poll needs exactly one correct option', () => {
  const bad = 'Week: 1\nTitle: T\n\n## During\n\n### Slide: S\n\nPoll: Q?\n\n- [x] A\n- [x] B\n';
  assert.throws(() => parseWeek(bad, 'bad'), /exactly one checked option/);
});

test('built pages carry no instructor material and link only to real files', () => {
  const out = mkdtempSync(join(tmpdir(), 'weeks-'));
  const written = buildAll(join(ROOT, 'content'), out);
  assert.ok(written.includes('weeks/w03/present/index.html'));
  const deck = readFileSync(join(out, 'weeks/w03/present/index.html'), 'utf8');
  assert.equal((deck.match(/<section class="slide/g) || []).length, 25);
  assert.match(deck, /id="s20"/);
  for (const f of written) {
    const html = readFileSync(join(out, f), 'utf8');
    publishCheck(html, f);
    for (const [, href] of html.matchAll(/href="(\.\.?\/[^"#?]*)/g)) {
      // Week pages are checked in the fresh build; labs, clicker, styles, and assets in the repo.
      let rel = relative(out, join(out, dirname(f), href));
      if (href.endsWith('/')) rel = join(rel, 'index.html');
      const target = rel.startsWith('weeks') ? join(out, rel) : join(ROOT, rel);
      assert.ok(!rel.startsWith('..'), `${f} links outside the site: ${href}`);
      assert.doesNotThrow(() => readFileSync(target), `${f} links to missing ${href}`);
    }
  }
});

test('committed pages match a fresh build', () => {
  const out = mkdtempSync(join(tmpdir(), 'weeks-'));
  const written = buildAll(join(ROOT, 'content'), out);
  assert.ok(written.length >= 11);
  for (const f of written) {
    assert.equal(readFileSync(join(ROOT, f), 'utf8'), readFileSync(join(out, f), 'utf8'), `${f} is out of date; run node tools/build-weeks.mjs`);
  }
});

test('Notion-absolutized site links come back as site links; real Notion links still fail', () => {
  const n = normalize('Lab: [Lab](https://app.notion.com/labs/w1-breakeven/)\n- [Deck](https://www.notion.so/weeks/w03/present/)');
  assert.match(n, /\]\(\/labs\/w1-breakeven\/\)/);
  assert.match(n, /\]\(\/weeks\/w03\/present\/\)/);
  const leak = normalize('[Key](https://app.notion.com/p/437cdc74d4ec8151897eedab11923b8d)');
  assert.throws(() => publishCheck(leak, 'leak'));
});

test('every teaching week pairs a real-world case with Cowford, and every lab opens with a business question', () => {
  const teaching = ['01', '02', '03', '04', '05', '06', '08', '09', '10', '11', '12', '13', '14'];
  for (const n of teaching) {
    const w = parseWeek(readFileSync(join(ROOT, `content/w${n}.md`), 'utf8'), `w${n}.md`);
    assert.ok(w.before['real-world case'], `w${n}: Before needs a real-world case`);
    assert.ok(w.slides.some(s => /^Real world: /.test(s.title)), `w${n}: deck needs a real-world slide`);
    const cmp = w.slides.find(s => s.title === 'Real world vs. Cowford');
    assert.ok(cmp && cmp.body.some(b => b.type === 'table'), `w${n}: deck needs a comparison table`);
    assert.ok(w.after.recap.some(r => r.title === 'Real world vs. Cowford'), `w${n}: recap needs a Real world vs. Cowford section`);
    const lab = w.slides.find(s => /^Labs?\b/.test(s.title));
    assert.ok(lab.body.some(b => b.type === 'p' && /^Business question:/.test(b.text)), `w${n}: lab slide needs a business question`);
  }
  for (const n of ['07', '15']) {
    const w = parseWeek(readFileSync(join(ROOT, `content/w${n}.md`), 'utf8'), `w${n}.md`);
    assert.ok(w.slides.some(s => s.title.startsWith('Real world vs. Cowford:')), `w${n}: review deck needs the grid`);
  }
  const labs = ['w1-breakeven', 'w2-process', 'w3-capacity', 'w4-forecasting', 'w5-forecasting', 'w6-mrp', 'w8-sourcing', 'w9-inventory', 'w10-lean', 'w11-quality', 'w12-spc', 'w13-sourcing', 'w14-projects', 'w14-performance'];
  globalThis.window = {};
  const frames = (await_ => { const src = readFileSync(join(ROOT, 'js/classroom-frames.js'), 'utf8'); new Function('window', src)(globalThis.window); return globalThis.window.CLASSROOM_FRAMES; })();
  for (const l of labs) {
    const html = readFileSync(join(ROOT, `labs/${l}/index.html`), 'utf8');
    assert.doesNotMatch(html, /<textarea/i, `${l}: written answers are posed for class, not typed`);
    const slug = (html.match(/data-case="([^"]+)"/) || [])[1];
    if (slug) {
      const f = frames[slug];
      assert.ok(f && f.question && f.real && f.example.length, `${l}: classroom frame missing`);
      assert.equal(f.predict.options.filter(o => o[2]).length, 1, `${l}: predict needs exactly one right answer`);
      assert.match(html, /classroom-frames\.js[\s\S]*classroom\.js[\s\S]*labframe\.js/, `${l}: script order`);
    } else {
      assert.match(html, /class="[^"]*business-q/, `${l}: business question panel`);
      assert.match(html, /Be ready to answer in class/, `${l}: closing discussion question`);
      assert.match(html, /labframe\.js/, `${l}: labframe script`);
    }
  }
});

test('no lab asks students to type a written answer; classroom prompts render as discussion questions', () => {
  for (const dir of readdirSync(join(ROOT, 'labs'))) {
    const p = join(ROOT, 'labs', dir, 'index.html');
    if (existsSync(p)) assert.doesNotMatch(readFileSync(p, 'utf8'), /<textarea/i, `${dir}: has a text box`);
  }
  const js = readFileSync(join(ROOT, 'js/classroom.js'), 'utf8');
  assert.doesNotMatch(js, /<textarea/, 'classroom.js should not render text boxes');
  assert.match(js, /Discuss in class/);
});

test('Week hubs pose discussion questions instead of collecting typed answers', async () => {
  const { buildRunOfShow, renderCards, renderRunOfShow } = await import('../tools/run-of-show.mjs');
  const out = mkdtempSync(join(tmpdir(), 'weeks-'));
  buildAll(join(ROOT, 'content'), out);
  const hub3 = readFileSync(join(out, 'weeks/w03/index.html'), 'utf8');
  assert.match(hub3, /class="panel discuss-callout"/);
  assert.match(hub3, /Questions we will discuss/);
  assert.match(hub3, /Lab business question: should Cowford Logistics buy a second sorter, or can it get there by exploiting the one it has\?<\/li>/);
  const hub1 = readFileSync(join(out, 'weeks/w01/index.html'), 'utf8');
  assert.match(hub1, /discuss-callout online/);
  assert.match(hub1, /Graded video discussion/);
  assert.match(hub1, /Week 1 Video Discussion/);
  assert.match(hub3, /class="video-section"/, 'every section gets a graded video every regular week');
  assert.match(hub3, /Week 3 Video Discussion/);
  for (const n of ['07', '16']) assert.doesNotMatch(readFileSync(join(out, `weeks/w${n}/index.html`), 'utf8'), /video-section|Video Discussion<\/strong>/, `no weekly video in Week ${n}`);
  for (const n of ['04', '05', '06', '08', '09', '10', '11', '12', '13', '14', '15']) assert.match(readFileSync(join(out, `weeks/w${n}/index.html`), 'utf8'), /class="video-section"/, `Week ${n} has the every-section video`);
  const excelWeeks = { '04': 'Week 25', '06': 'Month 10', 12: 'Subgroup 21', 14: 'Pilot News' };
  for (const [n, sheet] of Object.entries(excelWeeks)) {
    const hub = readFileSync(join(out, `weeks/w${n}/index.html`), 'utf8');
    assert.match(hub, new RegExp(`W${+n}\\.D has two parts`), `Week ${n} explains the Excel workbook`);
    assert.match(hub, new RegExp(`Show your ${sheet} sheet on screen`), `Week ${n} video uses the workbook`);
    assert.doesNotMatch(hub, /Pick one question above/, `Week ${n} video is not a choice of questions`);
  }
  assert.match(hub3, /Pick one question above/, 'other weeks keep the choice of questions');
  for (const f of readdirSync(join(out, 'weeks')).filter(d => /^w\d\d$/.test(d))) {
    const hub = readFileSync(join(out, 'weeks', f, 'index.html'), 'utf8');
    assert.doesNotMatch(hub, /<textarea|type="text"/, `${f} hub has no typed-answer boxes`);
  }
  const w = parseWeek(w03, 'w03.md');
  const plan = buildRunOfShow(w);
  assert.ok(plan.total >= 45 && plan.total <= 60, `session is 45 to 60 minutes (got ${plan.total})`);
  assert.doesNotMatch(renderCards(plan), /Land it|data-correct/, 'board cards carry no answers');
  assert.match(renderRunOfShow(plan), /Land it/);
});

test('fresh Notion imports accept site routes but reject Notion document links', () => {
  const header = 'Week: 1\nTitle: Test week\n\n## After\n\n### Labs\n\n';
  const site = extractContent(header + '- [Lab](https://app.notion.com/labs/w1-breakeven/)');
  assert.doesNotThrow(() => parseWeek(site, 'site lab'));
  const leak = extractContent(header + '- [Key](https://app.notion.com/p/123)');
  assert.throws(() => parseWeek(leak, 'Notion document'), /Publish check failed/);
});

test('every teaching week states its objectives at the top of the hub', () => {
  const out = mkdtempSync(join(tmpdir(), 'weeks-'));
  buildAll(join(ROOT, 'content'), out);
  for (const n of ['01', '02', '03', '04', '05', '06', '08', '09', '10', '11', '12', '13', '14']) {
    const hub = readFileSync(join(out, `weeks/w${n}/index.html`), 'utf8');
    const goals = hub.indexOf('This week you will be able to');
    assert.ok(goals > 0, `w${n}: objectives panel`);
    assert.ok(goals < hub.indexOf('id="before"'), `w${n}: objectives come before the Before section`);
  }
});
