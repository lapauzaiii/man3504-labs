#!/usr/bin/env node
// In-person run of show and board cards, built from content/wNN.md.
//
// For the instructor only. Files are written OUTSIDE the repository and must
// never be committed or published:
//   <out>/wNN-run-of-show.html / .pdf   a 55-minute discussion plan: clock
//                                        times, slide numbers, the question
//                                        ladder (commit, defend, land), and
//                                        what to listen for
//   <out>/wNN-board-cards.html / .pdf   16:9 projector cards with questions
//                                        only (no answers) that the plan calls
//                                        for by number
//
// Students see the same questions, without answers, in the week hub's
// discussion callout (tools/build-weeks.mjs).
//
// Usage: node tools/run-of-show.mjs <output-dir> [--html-only]

import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { parseWeek, esc, slideKind, businessQuestion, isOnline } from './build-weeks.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://lapauzaiii.github.io/man3504-labs/';
const pad = n => String(n).padStart(2, '0');

export const SESSION_MINUTES = 55;

/* ---------- inline text for print ---------- */

// Like the site's inline renderer, but every site link becomes a full URL,
// because a printed or downloaded PDF has no "current page" to be relative to.
export function txt(md) {
  let out = esc(md);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, href) => {
    let url = href.replace(/&amp;/g, '&');
    if (url.startsWith('/')) url = SITE + url.slice(1);
    if (!/^https?:\/\//.test(url)) return text;
    return `<a href="${esc(url)}">${text}</a>`;
  });
  return out;
}
// Plain text (no tags) for places where markup would be noise.
const plain = md => String(md).replace(/\*\*|<\/?b>|<\/?strong>/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

function block(b) {
  switch (b.type) {
    case 'p': return `<p>${txt(b.text)}</p>`;
    case 'ul': return `<ul>${b.items.map(t => `<li>${txt(t)}</li>`).join('')}</ul>`;
    case 'ol': case 'steps': return `<ol>${b.items.map(t => `<li>${txt(t)}</li>`).join('')}</ol>`;
    case 'table': return `<table><thead><tr>${b.head.map(h => `<th>${txt(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${txt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    default: return '';
  }
}

const polls = s => s.body.filter(b => b.type === 'poll');
const steps = s => s.body.filter(b => b.type === 'steps');
const businessQ = businessQuestion;
// The setup of a worked problem: everything before its Steps, minus the tag.
const givens = s => { const out = []; for (const b of s.body) { if (b.type === 'steps') break; if (['p', 'table', 'ul'].includes(b.type)) out.push(b); } return out; };
const recap = (w, title) => w.after.recap.find(r => r.title.toLowerCase() === title.toLowerCase())?.blocks || [];
const listItems = bs => bs.flatMap(b => (b.type === 'ul' || b.type === 'ol') ? b.items : []);
const thinkQs = w => listItems(w.before['things to think about'] || []);
const subsidiary = tag => (tag.match(/Cowford [A-Z][a-z]+(?: [A-Z][a-z]+)?/) || [])[0];

/* ---------- instructor run of show ---------- */

// Fixed segment lengths (minutes). Concept time is whatever is left of the session.
const FIXED = { warmup: 5, hook: 4, realworld: 5, compare: 5, thread: 2, lab: 6, exit: 3, close: 2 };
const WEIGHT = s => (steps(s).length ? 3 : 0) + polls(s).length * 2 + (!steps(s).length && !polls(s).length ? 1.5 : 0);

function pollLadder(p) {
  const letters = 'ABCDEFGH';
  const right = p.options.findIndex(o => o.correct);
  const wrong = p.options.map((o, i) => [o, i]).filter(([o]) => !o.correct);
  const decoy = wrong[0];
  return `<p class="ask"><b>Ask:</b> ${txt(p.prompt)}</p>
${decoy ? `<p class="probe"><b>Probe:</b> "Who picked ${letters[decoy[1]]}, <i>${txt(decoy[0].text)}</i>? Make the case for it. What would have to be true for it to be right?"</p>` : ''}
<p class="land"><b>Land it:</b> ${letters[right]} (${txt(p.options[right].text)}). ${txt(p.explanation)}</p>`;
}

function stepLadder(s) {
  const st = steps(s).flatMap(b => b.items);
  return `<p class="ask"><b>Board:</b> put up the givens${givens(s).length ? ' (or project the card)' : ''}. Do not show the steps; ask the room for each one.</p>
<ol class="steps">${st.map(t => `<li><span class="lq">Ask for this step.</span> Listen for: ${txt(t)}</li>`).join('')}</ol>
<p class="probe"><b>So what:</b> "What decision would ${subsidiary(s.tag || '') ? esc(subsidiary(s.tag)) : 'the manager'} make differently now that we have this number?"</p>`;
}

function conceptLadder(s) {
  const bullets = s.body.filter(b => b.type === 'ul' || b.type === 'ol').flatMap(b => b.items);
  const sub = subsidiary(s.tag || '');
  return `<p class="ask"><b>Explain</b> in your words (slide is your notes):</p>
<ul class="pts">${bullets.map(t => `<li>${txt(t)}</li>`).join('')}</ul>
<p class="probe"><b>Ask:</b> "Why would a manager care about this? Give me a place you have seen it${sub ? `, or tell me where it shows up at ${esc(sub)}` : ''}."</p>`;
}

export function buildRunOfShow(w) {
  const n = pad(w.number);
  const cards = [];
  const addCard = (kind, html) => { cards.push({ kind, html }); return cards.length; };
  const think = thinkQs(w);
  const slides = w.slides.map((s, i) => ({ s, i, k: slideKind(s, i) }));
  const concepts = slides.filter(x => x.k === 'concept');
  const fixedUsed = slides.reduce((t, x) => t + (FIXED[x.k] || 0), 0);
  let conceptBudget = Math.max(concepts.length, SESSION_MINUTES - fixedUsed);
  const totalW = concepts.reduce((t, x) => t + WEIGHT(x.s), 0) || 1;
  const minutes = new Map(concepts.map(x => [x.i, Math.max(1, Math.round(conceptBudget * WEIGHT(x.s) / totalW))]));

  // Open questions from "Things to think about" are spread across the session:
  // the first opens the hook, the rest open concept stretches.
  const thinkCards = think.map(q => addCard('Open question', `<p class="big">${txt(q)}</p>`));
  let thinkUsed = 0;
  const nextThink = () => thinkUsed < thinkCards.length ? { n: thinkCards[thinkUsed], q: think[thinkUsed++] } : null;

  const rows = [];
  let clock = 0;
  const fmt = m => `${Math.floor(m / 60) ? Math.floor(m / 60) + ':' : ''}${pad(m % 60)}`.replace(/^0(\d)$/, '$1');
  const push = (mins, label, slidesRef, html, concept = false) => { rows.push({ at: clock, mins, label, slidesRef, html, concept }); clock += mins; };

  let block_ = null;
  const flush = () => { if (!block_) return; const b = block_; block_ = null; push(b.mins, b.titles.length > 2 ? `${b.titles[0]} … ${b.titles[b.titles.length - 1]}` : b.titles.join(' → '), b.from === b.to ? `${b.from}` : `${b.from}–${b.to}`, b.html, true); };
  for (const { s, i, k } of slides) {
    const ref = `${i + 1}`;
    if (k !== 'concept') flush();
    if (k === 'agenda') continue;
    if (k === 'warmup') { push(FIXED.warmup, 'Open: warm-up debrief', ref, polls(s).map(pollLadder).join('')); continue; }
    if (k === 'hook') {
      const t = nextThink();
      push(FIXED.hook, 'Hook', ref, `${t ? `<p class="ask"><b>Cold open (card ${t.n}):</b> ${txt(t.q)}</p><p class="how">Take two or three answers. Do not judge yet; write the claims on the board and come back to them.</p>` : ''}${polls(s).map(pollLadder).join('')}`);
      continue;
    }
    if (k === 'realworld') {
      push(FIXED.realworld, 'Real-world case', ref, `<ul class="pts">${s.body.filter(b => b.type === 'ul').flatMap(b => b.items).map(t => `<li>${txt(t)}</li>`).join('')}</ul><p class="probe"><b>Ask:</b> "What did they actually change, and why that step and not another?"</p>${polls(s).map(pollLadder).join('')}`);
      continue;
    }
    if (k === 'concept') {
      // Concept slides are grouped into stretches that end on a poll, so each
      // stretch is: explain or work a problem, then everyone commits to an answer.
      let html = '';
      if (!block_) { block_ = { from: i + 1, titles: [], html: '', mins: 0 }; }
      if (steps(s).length) {
        const c = givens(s).length ? addCard(`Work it together: ${plain(s.title)}`, givens(s).map(block).join('')) : null;
        html += c ? stepLadder(s).replace('(or project the card)', `(or project card ${c})`) : stepLadder(s);
      } else if (!polls(s).length) html += conceptLadder(s);
      html += polls(s).map(pollLadder).join('');
      block_.titles.push(plain(s.title)); block_.html += `<div class="sub"><p class="subt">Slide ${i + 1}: ${esc(plain(s.title))}</p>${html}</div>`; block_.mins += minutes.get(i); block_.to = i + 1;
      if (polls(s).length || slides[i + 1]?.k !== 'concept') flush();
      continue;
    }
    if (k === 'compare') {
      const tbl = s.body.find(b => b.type === 'table');
      const qs = tbl ? tbl.rows.map(r => r[0]) : [];
      push(FIXED.compare, 'Why it matters: real world vs. Cowford', ref, `<p class="how">Hide the table at first (press . on the remote to black the screen). Ask the questions, then reveal.</p><ul class="pts">${qs.map(q => `<li>${txt(q)}</li>`).join('')}</ul>${block(tbl || { type: 'p', text: '' })}<p class="probe"><b>Close the loop:</b> go back to the claims from the cold open on the board. Which held up?</p>`);
      continue;
    }
    if (k === 'thread') { push(FIXED.thread, 'Season thread: Cowford Bakery', ref, `<ul class="pts">${s.body.filter(b => b.type === 'ul').flatMap(b => b.items).map(t => `<li>${txt(t)}</li>`).join('')}</ul><p class="probe"><b>Ask:</b> "What do we need to know next to answer that?"</p>`); continue; }
    if (k === 'lab') {
      const bq = businessQ(s);
      const c = bq ? addCard('Lab business question', `<p class="big">${txt(bq)}</p>`) : null;
      push(FIXED.lab, 'Recommendation round', ref, `${bq ? `<p class="ask"><b>Card ${c}:</b> ${txt(bq)}</p>` : ''}<p class="how">Pairs, 3 minutes: one-sentence recommendation plus the one number that supports it. Call on three pairs. Push with "What would change your answer?" The lab itself is after class; ${s.body.filter(b => b.type === 'lab').map(b => txt(b.text)).join(' ')}.</p><p class="note">Have a full 75 minutes? Run the lab in class instead (about 15 minutes).</p>`);
      continue;
    }
    if (k === 'exit') { push(FIXED.exit, 'Exit question', ref, polls(s).map(pollLadder).join('')); continue; }
    if (k === 'close') { push(FIXED.close, 'Before you go', ref, `<ul class="pts">${s.body.filter(b => b.type === 'ul').flatMap(b => b.items).map(t => `<li>${txt(t)}</li>`).join('')}</ul>`); continue; }
  }
  flush();
  // Each remaining open question opens the concept stretch it shares the most
  // words with; one that matches nothing is listed as a spare.
  const words = h => new Set(plain(h).toLowerCase().replace(/<[^>]+>/g, ' ').match(/[a-z]{5,}/g) || []);
  const spares = [];
  for (let t = nextThink(); t; t = nextThink()) {
    const qw = words(t.q);
    let best = null, score = 1;
    for (const r of rows.filter(r => r.concept && !r.opened)) {
      const rw = words(r.html); let n = 0; for (const x of qw) if (rw.has(x)) n++;
      if (n > score) { best = r; score = n; }
    }
    if (best) { best.opened = true; best.html = `<p class="ask"><b>Open with card ${t.n}:</b> ${txt(t.q)}</p>` + best.html; }
    else spares.push(t);
  }
  return { w, n, rows, cards, spares, total: clock };
}

const ROS_CSS = `
@page { size: Letter; margin: 0.5in 0.55in 0.6in; }
* { box-sizing: border-box; }
body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #1d2430; font-size: 10pt; line-height: 1.4; margin: 0; }
.band { background: #0E2841; color: #fff; padding: 12px 16px; border-bottom: 5px solid #E97132; border-radius: 6px; }
.band p { margin: 0; color: #ffd2b8; font-size: 8.5pt; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; }
.band h1 { margin: 2px 0; font-size: 16pt; }
.band .d { color: #dfe6ee; text-transform: none; letter-spacing: 0; font-weight: 400; font-size: 9.5pt; }
h2 { font-size: 12pt; color: #0E2841; border-bottom: 2px solid #E97132; padding-bottom: 2px; margin: 14px 0 6px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.box { border: 1px solid #d7dde5; border-radius: 6px; padding: 6px 10px; break-inside: avoid; }
.box h3 { margin: 2px 0 4px; font-size: 10pt; color: #0E2841; }
ul, ol { margin: 3px 0 6px; padding-left: 18px; }
li { margin: 1px 0; }
p { margin: 3px 0; }
.seg { display: grid; grid-template-columns: 0.75in 1fr; gap: 10px; border-top: 1px solid #d7dde5; padding: 7px 0; }
.seg .t, .seg h3 { break-after: avoid; }
.sub, .land, .ask { break-inside: avoid; }

.sub { margin: 4px 0 8px; }
.subt { font-weight: 700; color: #0E2841; margin-top: 6px; }
.seg .t { font-weight: 700; color: #0E2841; font-size: 11pt; }
.seg .t small { display: block; font-weight: 400; color: #5b6676; font-size: 8.5pt; }
.seg h3 { margin: 0 0 3px; font-size: 10.5pt; }
.seg h3 .sl { font-weight: 400; color: #5b6676; font-size: 9pt; }
.ask { margin-top: 4px; }
.how, .note { color: #4a5565; font-size: 9pt; }
.probe { color: #2d3a4c; }
.land { background: #f0f6ee; border-left: 3px solid #4f8a3c; padding: 3px 8px; margin: 4px 0; }
.steps .lq { color: #5b6676; font-size: 8.5pt; }
table { border-collapse: collapse; width: 100%; font-size: 9pt; margin: 4px 0; }
th, td { border: 1px solid #cfd6df; padding: 3px 5px; text-align: left; vertical-align: top; }
th { background: #eef2f6; }
.foot { margin-top: 14px; font-size: 8pt; color: #5b6676; }
.private { color: #b3261e; font-weight: 700; }
`;

export function renderRunOfShow(plan) {
  const { w, n, rows, cards, spares, total } = plan;
  const formulas = recap(w, 'Formulas');
  const goals = listItems(recap(w, 'You should be able to'));
  const workedCards = cards.map((c, i) => [c, i + 1]).filter(([c]) => c.kind.startsWith('Work it'));
  const conceptRows = rows.filter(r => r.concept);
  const longest = [...conceptRows].sort((a, b) => b.mins - a.mins).slice(0, 2).map(r => r.label);
  const at = m => `${Math.floor(m)}:00`.replace(/^(\d+):00$/, (_, x) => `${x}′`);
  const seg = r => `<div class="seg"><div class="t">${at(r.at)}<small>${r.mins} min</small></div><div><h3>${esc(r.label)} <span class="sl">· slide${/[–]/.test(r.slidesRef) ? 's' : ''} ${r.slidesRef}</span></h3>${r.html}</div></div>`;
  const body = `<header class="band"><p>Run of show · in-person session · <span class="private">instructor only</span></p><h1>${esc(w.label)}: ${txt(w.meta.title)}</h1><p class="d">${esc(w.meta.dates || '')} · about ${total} minutes · deck: ${SITE}weeks/w${n}/present/?present</p></header>

<h2>Before you walk in</h2>
<div class="grid">
<div class="box"><h3>Set up</h3><ul>
<li>Open the deck in present mode (link above). Test the remote: ${SITE}clicker/</li>
${cards.length ? '<li>Open the board cards PDF in a second tab, or print it.</li>' : ''}
<li>Write the formulas on the side board (right).</li>
${workedCards.length ? `<li>Leave room for ${workedCards.length} worked problem${workedCards.length > 1 ? 's' : ''}: ${workedCards.map(([c, i]) => `card ${i}`).join(', ')}.</li>` : ''}
<li>Students saw these questions on the week page ("Questions we will discuss"): ${SITE}weeks/w${n}/#before</li>
</ul></div>
<div class="box"><h3>Side board: formulas</h3>${formulas.length ? formulas.map(block).join('') : '<p class="note">No formulas this week.</p>'}</div>
</div>
<div class="box" style="margin-top:8px"><h3>By the end, students can</h3><ul>${goals.map(g => `<li>${txt(g)}</li>`).join('')}</ul></div>

<h2>How each question runs</h2>
<p><b>Commit, defend, land.</b> Everyone commits to an answer before anyone explains: hands, fingers for A to D, or the deck poll, then 30 seconds to argue it out with a neighbor. Ask a student to defend the most tempting wrong answer, and ask who changed their mind and why. You land the idea last, in one or two sentences. Each "Land it" below is that sentence. When a student answers, the next question is usually "why?" or "how would you know?"</p>

<h2>The session</h2>
${rows.map(seg).join('\n')}

<h2>Running short? The 45-minute cut</h2>
<ul>
<li>Drop the season thread and shorten the real-world vs. Cowford segment to its last question.</li>
<li>Cut the two longest concept stretches${longest.length ? ` (${longest.map(esc).join('; ')})` : ''} to a single poll each: commit, one defense, land.</li>
<li>Keep the warm-up debrief and the exit question. They bookend the session and show you what stuck.</li>
</ul>
${spares.length ? `<h2>Spare questions</h2><ul>${spares.map(t => `<li>Card ${t.n}: ${txt(t.q)}</li>`).join('')}</ul>` : ''}
<p class="foot">${esc(w.label)} run of show · generated from the week's content · not for the public site.</p>`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(w.label)} run of show | MAN 3504</title><style>${ROS_CSS}</style></head><body>${body}</body></html>`;
}

const CARD_CSS = `
@page { size: 13.333in 7.5in; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #0E2841; }
.card { width: 13.333in; height: 7.5in; padding: 0.6in 0.8in; display: flex; flex-direction: column; justify-content: center; break-after: page; position: relative; border-top: 0.18in solid #0E2841; }
.card:last-child { break-after: auto; }
.card .k { position: absolute; top: 0.35in; left: 0.8in; font-size: 18pt; color: #E97132; font-weight: 700; letter-spacing: .03em; text-transform: uppercase; }
.card .n { position: absolute; bottom: 0.3in; right: 0.8in; font-size: 14pt; color: #8a94a3; }
.card .big { font-size: 38pt; line-height: 1.25; font-weight: 650; margin: 0; }
.card p { font-size: 26pt; line-height: 1.35; margin: 0 0 14px; }
.card ul { font-size: 24pt; }
.card table { border-collapse: collapse; font-size: 22pt; margin-top: 10px; }
.card th, .card td { border: 2px solid #cfd6df; padding: 8px 16px; text-align: left; }
.card th { background: #eef2f6; }
.title { background: #0E2841; color: #fff; border-top-color: #E97132; }
.title .big { color: #fff; }
`;

export function renderCards(plan) {
  const { w, cards } = plan;
  const first = `<section class="card title"><p class="k">${esc(w.label)} · board cards</p><p class="big">${txt(w.meta.title)}</p><p class="n" style="color:#ffd2b8">${cards.length} cards · questions only</p></section>`;
  const html = cards.map((c, i) => `<section class="card"><p class="k">${esc(c.kind)}</p>${c.html}<p class="n">${esc(w.label)} · card ${i + 1}</p></section>`).join('\n');
  if (/data-correct|Land it/.test(html)) throw new Error(`${w.label} cards: answers leaked.`);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(w.label)} board cards | MAN 3504</title><style>${CARD_CSS}</style></head><body>${first}${html}</body></html>`;
}

/* ---------- main ---------- */

export function loadWeeks(contentDir = join(ROOT, 'content')) {
  return readdirSync(contentDir).filter(f => /^w\d{2}\.md$/.test(f)).sort()
    .map(f => parseWeek(readFileSync(join(contentDir, f), 'utf8'), f));
}

async function toPdf(pairs) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const { html, pdf, landscape } of pairs) {
    await page.goto('file://' + html, { waitUntil: 'load' });
    await page.emulateMedia({ media: 'print' });
    await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, ...(landscape ? {} : { format: 'Letter' }) });
  }
  await browser.close();
}

async function main(argv) {
  const out = argv.find(a => !a.startsWith('--'));
  if (!out) throw new Error('Usage: node tools/run-of-show.mjs <output-dir> [--html-only]');
  const dir = resolve(out);
  if (!relative(ROOT, dir).startsWith('..')) throw new Error('Instructor files must be written outside the repository.');
  mkdirSync(dir, { recursive: true });
  const jobs = [];
  for (const w of loadWeeks().filter(w => w.slides.length && !isOnline(w))) {
    const plan = buildRunOfShow(w);
    const base = join(dir, `w${pad(w.number)}`);
    writeFileSync(`${base}-run-of-show.html`, renderRunOfShow(plan));
    jobs.push({ html: `${base}-run-of-show.html`, pdf: `${base}-run-of-show.pdf` });
    if (plan.cards.length) {
      writeFileSync(`${base}-board-cards.html`, renderCards(plan));
      jobs.push({ html: `${base}-board-cards.html`, pdf: `${base}-board-cards.pdf`, landscape: true });
    }
    console.log(`${w.label}: ${plan.total} min, ${plan.rows.length} segments, ${plan.cards.length} cards`);
  }
  if (!argv.includes('--html-only')) await toPdf(jobs);
  console.log(`Wrote ${jobs.length} files to ${dir}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
}
