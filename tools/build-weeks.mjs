#!/usr/bin/env node
// Builds the Spring 2027 week pages from content/wNN.md.
//
// content/wNN.md holds each week's Notion page text exactly as the Notion
// fetch returns it (Course Site Source, Spring 2027). This script turns that
// text into three static pages per week:
//   weeks/wNN/index.html          hub with Before, During, and After
//   weeks/wNN/present/index.html  the class deck (present mode or read mode)
//   weeks/wNN/recap/index.html    the printable Weekly Recap
//
// Usage: node tools/build-weeks.mjs [content-dir] [output-root]
// Instructor-only material must never reach this folder. The publish check
// below stops the build if it finds any sign of it.

import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/* ---------- publish check ---------- */

const BLOCKED = [
  [/🔒/u, 'a locked (instructor-only) marker'],
  [/instructor only/i, 'the words "Instructor Only"'],
  [/answer key/i, 'the words "answer key"'],
  [/talk track/i, 'the words "talk track"'],
  [/notion\.(so|site)|app\.notion\.com/i, 'a Notion link'],
];

export function publishCheck(text, label = 'content') {
  for (const [re, what] of BLOCKED) {
    const m = text.match(re);
    if (m) {
      const line = text.slice(0, m.index).split('\n').length;
      throw new Error(`Publish check failed in ${label}, line ${line}: found ${what}. Instructor material stays in Notion.`);
    }
  }
}

/* ---------- Notion text clean-up ---------- */

// Drop child-page blocks (the locked instructor subpage shows up as one) and
// turn Notion's line breaks and escapes back into plain Markdown.
// A cell is numeric when it is only figures, currency, signs, and units such as % or pts.
const isNum = c => /^[\s*$€\-−+(]*[\d.,]+[\s%)*]*(pts?|lb|cases|units)?\s*$/.test(String(c ?? '').trim());

export function normalizeSiteLinks(text) {
  return text.replace(/\]\(https:\/\/(?:app\.notion\.com|www\.notion\.so)\/((?:labs|weeks|clicker|archive|assets)\/[^)]*)\)/g, '](/$1)');
}

export function normalize(raw) {
  return normalizeSiteLinks(raw)
    .replace(/\r\n/g, '\n')
    .replace(/<page\b[^>]*>[\s\S]*?<\/page>/g, '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<\/?(b|strong)>/g, '**')
    .replace(/<\/?(i|em)>/g, '*')
    .replace(/\\([$*_`[\]()#>|~-])/g, '$1');
}

/* ---------- inline Markdown ---------- */

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Links in the Notion pages are written from the site root, such as
// [Lab](/labs/w3-capacity/). BASE turns them into relative links for the page
// being rendered, so they work under the GitHub Pages project path.
let BASE = './';

export function inline(md) {
  let out = esc(md);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, href) => {
    let safe = /^(https?:\/\/|\.{0,2}\/|#)/.test(href.replace(/&amp;/g, '&')) ? href : '#';
    if (/^\/(?!\/)/.test(safe)) safe = BASE + safe.slice(1);
    const ext = /^https?:/.test(safe) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${safe}"${ext}>${text}</a>`;
  });
  return out;
}

/* ---------- block parser ---------- */

// Splits a run of lines into blocks: paragraphs, bullet lists, numbered
// lists, checkbox lists (question options), and tables.
export function blocks(lines) {
  const out = [];
  let i = 0;
  const isBlank = l => !l.trim();
  while (i < lines.length) {
    const l = lines[i];
    if (isBlank(l)) { i++; continue; }
    let m;
    if (/^- \[( |x)\] /.test(l)) {
      const items = [];
      while (i < lines.length && (m = lines[i].match(/^- \[( |x)\] (.*)$/))) { items.push({ correct: m[1] === 'x', text: m[2] }); i++; }
      out.push({ type: 'options', items });
    } else if (/^- /.test(l)) {
      const items = [];
      while (i < lines.length && /^- /.test(lines[i])) { items.push(lines[i].slice(2)); i++; }
      out.push({ type: 'ul', items });
    } else if (/^\d+\. /.test(l)) {
      const items = [];
      while (i < lines.length && (m = lines[i].match(/^\d+\. (.*)$/))) { items.push(m[1]); i++; }
      out.push({ type: 'ol', items });
    } else if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) {
        const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        if (!cells.every(c => /^:?-{3,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      out.push({ type: 'table', head: rows[0], rows: rows.slice(1) });
    } else {
      out.push({ type: 'p', text: l.trim() });
      i++;
    }
  }
  return out;
}

// A question is a paragraph (optionally starting "Poll:" or "**Q1.**"),
// followed by checkbox options and an "Explanation:" paragraph.
function takeQuestion(bs, start) {
  const prompt = bs[start];
  const opts = bs[start + 1];
  if (!prompt || prompt.type !== 'p' || !opts || opts.type !== 'options') return null;
  const exp = bs[start + 2];
  const hasExp = exp && exp.type === 'p' && /^Explanation:/.test(exp.text);
  const correct = opts.items.filter(o => o.correct).length;
  if (correct !== 1) throw new Error(`Question "${prompt.text.slice(0, 60)}" needs exactly one checked option (found ${correct}).`);
  return {
    q: {
      prompt: prompt.text.replace(/^Poll:\s*/, '').replace(/^\*\*Q\d+\.\*\*\s*/, ''),
      options: opts.items,
      explanation: hasExp ? exp.text.replace(/^Explanation:\s*/, '') : '',
    },
    used: hasExp ? 3 : 2,
  };
}

function sections(lines, level) {
  const marker = '#'.repeat(level) + ' ';
  const out = [];
  let cur = null;
  for (const l of lines) {
    if (l.startsWith(marker)) { cur = { title: l.slice(marker.length).trim(), lines: [] }; out.push(cur); }
    else if (cur) cur.lines.push(l);
  }
  return out;
}

export function parseWeek(raw, label = 'week') {
  publishCheck(raw, label);
  const text = normalize(raw);
  const lines = text.split('\n');
  const firstH2 = lines.findIndex(l => l.startsWith('## '));
  const meta = {};
  for (const l of lines.slice(0, firstH2 < 0 ? lines.length : firstH2)) {
    const m = l.match(/^([A-Za-z ]+):\s*(.+)$/);
    if (!m) continue;
    const key = m[1].trim().toLowerCase();
    if (key === 'due') (meta.dueList ||= []).push(m[2].trim());
    else meta[key] = m[2].trim();
  }
  meta.due = meta.dueList ? meta.dueList.join('; ') : '';
  for (const k of ['week', 'title']) if (!meta[k]) throw new Error(`${label}: missing "${k[0].toUpperCase() + k.slice(1)}:" line at the top.`);
  const week = { meta, number: Number(meta.week), before: {}, beforeTitles: {}, slides: [], after: { recap: [], practice: [], labs: [], extra: [] } };
  const top = Object.fromEntries(sections(lines, 2).map(s => [s.title.toLowerCase(), s.lines]));

  for (const s of sections(top.before || [], 3)) {
    const key = s.title.toLowerCase();
    const bs = blocks(s.lines);
    if (key.startsWith('warm')) week.before.warmup = takeQuestion(bs, 0)?.q;
    else { week.before[key] = bs; week.beforeTitles[key] = s.title.trim(); }
  }

  for (const s of sections(top.during || [], 3)) {
    if (!/^Slide:/.test(s.title)) continue;
    const bs = blocks(s.lines);
    const slide = { title: s.title.replace(/^Slide:\s*/, ''), tag: '', body: [] };
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i];
      if (b.type === 'p' && /^Tag:/.test(b.text)) { slide.tag = b.text.replace(/^Tag:\s*/, ''); continue; }
      if (b.type === 'p' && /^Steps:\s*$/.test(b.text) && bs[i + 1]?.type === 'ol') { slide.body.push({ type: 'steps', items: bs[i + 1].items }); i++; continue; }
      if (b.type === 'p' && /^Poll:/.test(b.text)) {
        const got = takeQuestion(bs, i);
        if (!got) throw new Error(`${label}: poll on slide "${slide.title}" has no options.`);
        slide.body.push({ type: 'poll', ...got.q }); i += got.used - 1; continue;
      }
      if (b.type === 'p' && /^Lab:/.test(b.text)) { slide.body.push({ type: 'lab', text: b.text.replace(/^Lab:\s*/, '') }); continue; }
      if (b.type === 'p' && /^Lola:/.test(b.text)) { slide.body.push({ type: 'lola', text: b.text.replace(/^Lola:\s*/, '') }); continue; }
      slide.body.push(b);
    }
    week.slides.push(slide);
  }

  for (const s of sections(top.after || [], 3)) {
    const bs = blocks(s.lines);
    if (/^Recap:/.test(s.title)) week.after.recap.push({ title: s.title.replace(/^Recap:\s*/, ''), blocks: bs });
    else if (/^Practice/i.test(s.title)) {
      for (let i = 0; i < bs.length; i++) {
        const got = takeQuestion(bs, i);
        if (got) { week.after.practice.push(got.q); i += got.used - 1; }
      }
    } else if (/^Labs?/i.test(s.title)) week.after.labs = bs.flatMap(b => b.type === 'ul' ? b.items : []);
    else week.after.extra.push({ title: s.title.trim(), blocks: bs });
  }
  week.duringNote = blocks((top.during || []).filter((l, i, a) => !a.slice(0, i + 1).some(x => x.startsWith('### ')))).filter(b => b.type === 'p');
  week.label = meta.label || `Week ${week.number}`;
  return week;
}

/* ---------- renderers ---------- */

const pad = n => String(n).padStart(2, '0');

function renderBlock(b) {
  switch (b.type) {
    case 'p': return `<p>${inline(b.text)}</p>`;
    case 'ul': return `<ul>${b.items.map(t => `<li>${inline(t)}</li>`).join('')}</ul>`;
    case 'ol': return `<ol>${b.items.map(t => `<li>${inline(t)}</li>`).join('')}</ol>`;
    case 'table': return `<div class="table-wrap" tabindex="0"><table><thead><tr>${b.head.map((h, i) => `<th scope="col"${i && b.rows.every(r => isNum(r[i])) ? ' class="num"' : ''}>${inline(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th scope="row">${inline(c)}</th>` : `<td${isNum(c) ? ' class="num"' : ''}>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'steps': return `<ol class="steps">${b.items.map(t => `<li class="step">${inline(t)}</li>`).join('')}</ol>`;
    case 'lab': return `<p class="lab-link">${inline(b.text).replace('<a ', '<a class="btn-lab" ')}</p>`;
    case 'poll': return renderQuestion(b, 'poll');
    case 'lola': return lola(b.text, 'lola-note');
    default: return '';
  }
}

// Lola June, the course guide. On slides her notes are for students reading
// on their own; present mode hides them.
function lola(text, cls) {
  return `<aside class="lola ${cls}" aria-label="Note from Lola June"><img src="${BASE}assets/lola-june.svg" alt="" width="64" height="83"><div class="bubble"><p class="bubble-name">Lola June</p><p>${inline(text)}</p></div></aside>`;
}

let qid = 0;
function renderQuestion(q, kind) {
  const id = `q${++qid}`;
  const letters = 'ABCDEFGH';
  return `<div class="question ${kind}" data-kind="${kind}" id="${id}">
  <p class="q-prompt">${inline(q.prompt)}</p>
  <ol class="q-options" role="list">${q.options.map((o, i) => `<li><button type="button" class="q-opt"${o.correct ? ' data-correct' : ''}><span class="q-letter">${letters[i]}</span><span class="q-text">${inline(o.text)}</span><span class="q-mark" aria-hidden="true"></span></button></li>`).join('')}</ol>
  ${q.explanation ? `<p class="q-explain" hidden><strong>Why:</strong> ${inline(q.explanation)}</p>` : ''}
  <p class="q-status visually-hidden" aria-live="polite"></p>
</div>`;
}

function page({ title, description, depth, body, bodyClass = '', scripts = [] }) {
  const up = '../'.repeat(depth);
  if (BASE !== (up || './')) throw new Error('Internal: page rendered with the wrong link base.');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | MAN 3504</title>
  <meta name="description" content="${esc(description)}">
  <link rel="stylesheet" href="${up}styles/course.css">
${scripts.map(s => `  <script src="${up}js/${s}" defer></script>`).join('\n')}
</head>
<body class="${bodyClass}">
<!-- Generated by tools/build-weeks.mjs from content/. Edit the Notion page, then rebuild; do not edit this file by hand. -->
${body}
</body>
</html>
`;
}

function weekHeader(w, depth, here) {
  const up = '../'.repeat(depth);
  const n = pad(w.number);
  const m = w.meta;
  const links = [['Week hub', `${up}weeks/w${n}/`]];
  if (w.slides.length) links.push(['Class deck', `${up}weeks/w${n}/present/`]);
  if (w.after.recap.length) links.push(['Recap', `${up}weeks/w${n}/recap/`]);
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <nav class="crumbs" aria-label="Course"><a href="${up}weeks/">All weeks</a></nav>
  <p class="kicker">${esc(w.label)}${m.dates ? ` · ${esc(m.dates)}` : ''}</p>
  <h1>${inline(m.title)}</h1>
  ${m.subsidiaries ? `<p class="sub">${esc(m.subsidiaries)}</p>` : ''}
  ${links.length > 1 ? `<nav class="week-nav" aria-label="${esc(w.label)} pages">${links.map(([t, h]) => `<a href="${h}"${t === here ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>` : ''}
</header>`;
}

const KNOWN_BEFORE = new Set(['reading', 'things to think about', 'warmup', 'real-world case']);

/* ---------- discussion callout ---------- */

// What role a slide plays in the session. The run of show (tools/run-of-show.mjs)
// uses the same labels to time the session.
export function slideKind(s, i) {
  const t = s.title, tag = s.tag || '';
  if (i === 0) return 'agenda';
  if (/^Warm-up/i.test(t)) return 'warmup';
  if (/^Real world vs\.? Cowford/i.test(t)) return 'compare';
  if (/^Real world:/i.test(t)) return 'realworld';
  if (/^Season thread/i.test(t)) return 'thread';
  if (/^Exit question/i.test(tag) || /^Exit question/i.test(t)) return 'exit';
  if (/^Before you go/i.test(t)) return 'close';
  if (/^Lab\b/i.test(tag) || s.body.some(b => b.type === 'lab')) return 'lab';
  if (/^Hook/i.test(tag)) return 'hook';
  return 'concept';
}
// Just the question: the slide's paragraph goes on with how to work the lab.
export const businessQuestion = s => { const t = s.body.find(b => b.type === 'p' && /^Business question:/i.test(b.text))?.text.replace(/^Business question:\s*/i, '') || ''; const q = t.indexOf('?'); return q >= 0 ? t.slice(0, q + 1) : t; };
export const isOnline = w => /\bonline\b/i.test(`${w.meta.session || ''} ${w.meta.dates || ''}`);

// Written prompts are posed, not typed: in person they are asked in class
// (Socratic, commit then defend); in online weeks students answer one on
// video. Nothing on the site collects a typed answer.
export function discussionQuestions(w) {
  const think = (w.before['things to think about'] || []).flatMap(b => (b.type === 'ol' || b.type === 'ul') ? b.items : []);
  const lab = w.slides.find((s, i) => slideKind(s, i) === 'lab');
  const bq = lab ? businessQuestion(lab) : '';
  return bq ? [...think, `Lab business question: ${bq}`] : think;
}

// Every section posts a graded video discussion every week except the
// Midterm and Finals weeks (Label: Midterm Week / Finals Week, or Video: none).
// Weeks 1 and 2 are online for every section, so all students post one.
export const hasVideoDiscussion = w => !/^none$/i.test(w.meta.video || '') && !/midterm|final/i.test(`${w.meta.label || ''}`) && w.number !== 7 && discussionQuestions(w).length > 0;
const { videos } = JSON.parse(readFileSync(join(ROOT, 'content/schedule.json'), 'utf8'));
const videoWhere = w => {
  const dates = videos[w.number];
  if (!dates) return inline(w.meta.video || 'Check Canvas for the discussion instructions.');
  const [first, reply] = dates;
  const next = reply ? `Reply by video to two different classmates by ${reply} at 11:59 PM ET.` : 'No replies are due for this discussion.';
  return `Post in the <strong>Week ${w.number} Video Discussion</strong> in Canvas by ${first} at 11:59 PM ET. ${next} <a href="${BASE}weeks/rubrics/">See how videos are graded</a>.`;
};
const videoRecipe = `<ul class="video-recipe"><li><strong>Your answer</strong>, stated in one sentence.</li><li><strong>Your reason</strong>: the number, step, or idea from this week that backs it up.</li><li><strong>One example</strong> from a Cowford subsidiary or a real business.</li></ul>`;

export function renderDiscussCallout(w) {
  const qs = discussionQuestions(w);
  if (!qs.length) return '';
  const list = `<ol class="discuss-list">${qs.map(q => `<li>${inline(q)}</li>`).join('')}</ol>`;
  const onSlides = w.slides.reduce((t, s) => t + s.body.filter(b => b.type === 'poll').length, 0);
  if (isOnline(w)) {
    return `<div class="panel discuss-callout online"><p class="callout-k">Online this week · every section</p><h3>Graded video discussion</h3>
<p>${esc(w.label)} is online for everyone, so the discussion happens on video instead of in the room. Pick <strong>one</strong> question below and record a 2 to 3 minute answer:</p>
${videoRecipe}${list}<p class="video-submit"><strong>Where it goes:</strong> ${videoWhere(w)}</p>
<p class="fine">Talk it through the way you would in class. No script and no slides; your face or your voice is fine. The questions in the class deck are for checking yourself as you go.</p></div>`;
  }
  // A week can set its own video task with a "Video prompt:" line, instead of a choice of the class questions.
  const videoTask = w.meta['video prompt'] ? inline(w.meta['video prompt']) : 'Pick one question above and record a 2 to 3 minute answer: your answer in one sentence, your reason, and one example from Cowford or a real business.';
  const online = hasVideoDiscussion(w)
    ? `<div class="video-section"><p class="callout-k">Every section · after class</p><p>Your discussion continues in a <strong>graded video</strong>. ${videoTask} ${videoWhere(w)}</p></div>`
    : '';
  return `<div class="panel discuss-callout"><p class="callout-k">In class this week</p><h3>Questions we will discuss</h3>
<p>Class runs on discussion, not lecture. Come with an answer <strong>and a reason</strong> for each question below. Expect to be called on, and expect "why?" or "how would you know?" as the follow-up. There is nothing to type or submit.</p>
${list}
<p class="fine">In the room we vote first, then defend. ${onSlides ? `About ${onSlides} more questions come up on the slides.` : ''} If you miss class, the class deck walks through the same questions with the reasoning.</p>${online}</div>`;
}

// The same six-step path on every teaching week, so students always know
// what comes next: Canvas reading, Before, class, lab, After, graded work.
// Weeks without a class deck or a reading (Week 0, review weeks, Finals) skip it.
export function weekPath(w) {
  if (!w.slides.length || !w.before.reading) return '';
  const n = w.number;
  const labLink = w.meta.lab ? inline(w.meta.lab) : '';
  const items = [
    ['Read', `W${n}.A Reading in Canvas`],
    ['Prepare', `<a href="#before">Before class</a>: ${w.before['real-world case'] ? 'the real-world case, ' : ''}${isOnline(w) ? 'the questions for your graded video' : 'the questions we will discuss, then your graded video'}, and the warm-up`],
    ['Class', `<a href="present/">Class deck</a>, in the room or on your own`],
    labLink ? ['Lab', labLink] : null,
    ['Review', `<a href="#after">After class</a>: the Weekly Recap and practice questions`],
    ['Submit', 'Graded work in Canvas, listed below'],
  ].filter(Boolean);
  return `<nav class="panel week-path" aria-label="Your path this week"><h3>Your path this week</h3><ol>${items.map(([k, v]) => `<li><span class="path-k">${k}</span> <span class="path-v">${v}</span></li>`).join('')}</ol></nav>`;
}

export function renderHub(w) {
  qid = 0;
  BASE = '../../';
  const b = w.before;
  const panel = (title, html, extra = '') => `<div class="panel"><h3>${inline(title)}</h3>${html}${extra}</div>`;
  const beforeParts = [];
  if (b.reading) beforeParts.push(panel('Reading', b.reading.map(renderBlock).join('')));
  const callout = renderDiscussCallout(w);
  if (b['things to think about'] && !callout) beforeParts.push(panel('Things to think about', b['things to think about'].map(renderBlock).join('')));
  const extraBefore = Object.entries(b).filter(([k]) => !KNOWN_BEFORE.has(k)).map(([k, bs]) => panel(w.beforeTitles?.[k] || k, bs.map(renderBlock).join('')));
  const outline = w.slides.map((s, i) => `<li><a href="present/#s${i + 1}">${inline(s.title)}</a></li>`).join('');
  const due = [...(w.meta.dueList || [])];
  if (hasVideoDiscussion(w) && videos[w.number]) {
    const [first, reply] = videos[w.number];
    const points = reply ? '30 pts' : '50 pts, no replies';
    due.push(`**Week ${w.number} Video Discussion** (every section): first video (${points}), ${first}, 11:59 PM ET.`);
  }
  for (const [week, [, reply]] of Object.entries(videos)) {
    // Both opening weeks share a reply deadline. Week 10 replies follow spring break.
    const reminderWeek = Number(week) === 1 ? 3 : Number(week) + 1;
    if (reply && reminderWeek === w.number) {
      due.push(`**Week ${week} Video Responses**: two replies (10 pts each), ${reply}, 11:59 PM ET.`);
    }
  }
  if (w.number === 16) due.push('Optional Extra Credit Quiz (up to 5 bonus points), Apr 24 to 30.');
  const graded = due.length
    ? `<div class="panel graded"><h3>Graded work this week</h3><ul>${due.map(d => `<li>${inline(d)}</li>`).join('')}</ul>${w.meta.excel ? `<p>${inline(w.meta.excel)}</p>` : ''}<p><a href="../../weeks/rubrics/">Grading rubrics</a> for videos, Excel workbooks, and the AI Lab.</p><p class="fine">Instructions and submissions are in Canvas. Canvas is authoritative for due dates and grades.</p></div>`
    : `<div class="panel graded"><h3>Graded work this week</h3><p>Nothing is due this week.</p></div>`;
  const during = w.slides.length
    ? `<div class="panel">
      <p>The class deck works two ways. In class it is projected and advanced with the presenter remote. On your own, read it as a page and reveal each step yourself, which is also how to catch up if you missed class.</p>
      ${w.duringNote.map(renderBlock).join('')}
      <p class="actions"><a class="btn" href="present/">Read the class deck</a> <a class="btn ghost" href="present/?present">Present (instructor)</a></p>
      <details><summary>Slide outline (${w.slides.length} slides)</summary><ol class="outline">${outline}</ol></details>
    </div>`
    : `<div class="panel">${w.duringNote.length ? w.duringNote.map(renderBlock).join('') : '<p>No class deck this week.</p>'}</div>`;
  const afterParts = [];
  if (w.after.recap.length) afterParts.push(panel(`Weekly Recap`, `<p>One page with the big ideas, key terms, formulas, common mistakes, and what you should be able to do. Print it or keep it open while you study.</p><p class="actions"><a class="btn" href="recap/">Open the ${esc(w.label)} Recap</a></p>`));
  for (const x of w.after.extra) afterParts.push(panel(x.title, x.blocks.map(renderBlock).join('')));
  if (w.after.labs.length) afterParts.push(panel('Labs', `<ul>${w.after.labs.map(l => `<li>${inline(l)}</li>`).join('')}</ul><p class="fine">Labs are ungraded practice. Some workspaces save progress locally in your browser, and graded submissions go through Canvas.</p>`));
  const path = weekPath(w);
  // Module objectives up front (Quality Matters 2.2): the recap's "You should be able to" list, stated before the work starts.
  const can = w.after.recap.find(r => /^you should be able to$/i.test(r.title.trim()));
  const goals = can ? `<div class="panel goals"><h3>This week you will be able to</h3>${can.blocks.map(renderBlock).join('')}<p class="fine">The Weekly Recap ends with the same list, so you can check yourself after class.</p></div>` : '';
  const body = `${weekHeader(w, 2, 'Week hub')}
<nav class="phase-tabs" aria-label="Phases"><a href="#before">Before class</a><a href="#during">During class</a><a href="#after">After class</a></nav>
<main id="main" class="hub">
  ${w.meta.guide ? lola(w.meta.guide, 'lola-hub') : ''}
  ${path}
  ${goals}
  ${graded}
  <section id="before" class="phase" aria-labelledby="before-h">
    <h2 id="before-h"><span class="phase-num">1</span> Before class</h2>
    ${b['real-world case'] ? `<div class="panel real-case"><h3>Real-world case</h3>${b['real-world case'].map(renderBlock).join('')}</div>` : ''}
    ${callout}
    ${beforeParts.length ? `<div class="grid-2">${beforeParts.join('')}</div>` : ''}
    ${extraBefore.join('')}
    ${b.warmup ? `<div class="panel"><h3>Warm-up</h3><p class="fine">Self-check. Ungraded, and nothing is saved or submitted.</p>${renderQuestion(b.warmup, 'selfcheck')}</div>` : ''}
  </section>
  <section id="during" class="phase" aria-labelledby="during-h">
    <h2 id="during-h"><span class="phase-num">2</span> During class</h2>
    ${during}
  </section>
  <section id="after" class="phase" aria-labelledby="after-h">
    <h2 id="after-h"><span class="phase-num">3</span> After class</h2>
    ${afterParts.length ? `<div class="grid-2">${afterParts.join('')}</div>` : ''}
    ${w.after.practice.length ? `<div class="panel"><h3>Practice (${w.after.practice.length} questions)</h3><p class="fine">Self-check. Pick an answer to see whether it is right and why. Ungraded; nothing is saved or submitted. These are practice questions only and do not come from your quizzes.</p>${w.after.practice.map((q, i) => `<div class="practice-item"><p class="q-num">Question ${i + 1}</p>${renderQuestion(q, 'selfcheck')}</div>`).join('')}</div>` : ''}
  </section>
</main>
<footer class="site-footer"><p>MAN 3504 Operations Management · Cowford Holdings is a fictional company used for teaching.</p></footer>`;
  return page({ title: `${w.label}: ${w.meta.title}`, description: `${w.label} of MAN 3504: before, during, and after class.`, depth: 2, body, scripts: ['selfcheck.js'] });
}

export function renderDeck(w) {
  qid = 0;
  BASE = '../../../';
  const total = w.slides.length;
  const slides = w.slides.map((s, i) => {
    const isTitle = i === 0;
    return `<section class="slide${isTitle ? ' title-slide' : ''}" id="s${i + 1}" aria-label="Slide ${i + 1} of ${total}: ${esc(s.title)}">
  ${s.tag ? `<p class="tag">${inline(s.tag)}</p>` : ''}
  <h2>${inline(s.title)}</h2>
  <div class="slide-body">${s.body.map(renderBlock).join('\n')}</div>
</section>`;
  }).join('\n');
  const body = `${weekHeader(w, 3, 'Class deck')}
<div class="deck-tools" role="group" aria-label="Deck view">
  <button type="button" class="btn" id="btnPresent">Present</button>
  <button type="button" class="btn ghost" id="btnRevealAll">Show every step</button>
  <a class="btn ghost" href="../../../clicker/">Test the presenter remote</a>
</div>
<main id="main" class="deck" tabindex="-1">
${slides}
</main>
<div class="present-ui" hidden>
  <div class="progress" aria-hidden="true"><span></span></div>
  <p class="counter" aria-live="polite"></p>
  <div class="present-buttons"><button type="button" data-go="prev" aria-label="Previous">‹</button><button type="button" data-go="next" aria-label="Next">›</button><button type="button" data-go="exit" aria-label="Exit presenting">✕</button></div>
</div>
<div class="blackout" hidden></div>`;
  return page({ title: `${w.label} class deck: ${w.meta.title}`, description: `${w.label} class deck. Present with a remote or read on your own.`, depth: 3, body, bodyClass: 'deck-page', scripts: ['selfcheck.js', 'present.js'] });
}

export function renderRecap(w) {
  BASE = '../../../';
  const sectionsHtml = w.after.recap.map(r => `<section class="recap-block"><h2>${inline(r.title)}</h2>${r.blocks.map(renderBlock).join('')}</section>`).join('\n');
  const body = `${weekHeader(w, 3, 'Recap')}
<main id="main" class="recap">
  <p class="actions no-print"><button type="button" class="btn ghost" onclick="window.print()">Print or save as PDF</button></p>
  <div class="recap-grid">${sectionsHtml}</div>
  <p class="fine">${esc(w.label)} Recap · MAN 3504 · Canvas is authoritative for due dates and grades.</p>
</main>`;
  return page({ title: `${w.label} Recap: ${w.meta.title}`, description: `One-page recap of ${w.label} for review and recall.`, depth: 3, body, bodyClass: 'recap-page' });
}

// Every rubric on one page, from content/rubrics.md (## area, ### assignment).
export function renderRubrics(raw) {
  publishCheck(raw, 'rubrics.md');
  BASE = '../../';
  const lines = normalize(raw).split('\n');
  const intro = blocks(lines.slice(0, lines.findIndex(l => l.startsWith('## '))).filter(l => !/^Status:/.test(l)));
  const areas = sections(lines, 2).map(area => {
    const first = area.lines.findIndex(l => l.startsWith('### '));
    const lead = blocks(first < 0 ? area.lines : area.lines.slice(0, first));
    const parts = sections(area.lines, 3).map(p => `<h3>${inline(p.title)}</h3>${blocks(p.lines).map(renderBlock).join('')}`).join('');
    return `<div class="panel"><h2>${inline(area.title)}</h2>${lead.map(renderBlock).join('')}${parts}</div>`;
  }).join('\n');
  const body = `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><nav class="crumbs" aria-label="Course"><a href="../../weeks/">All weeks</a></nav><p class="kicker">MAN 3504 Operations Management · Spring 2027</p><h1>Grading rubrics</h1><p class="sub">How every video, workbook, and AI Lab phase is scored.</p></header>
<main id="main" class="hub">${intro.map(renderBlock).join('')}
${areas}
</main>
<footer class="site-footer"><p>MAN 3504 Operations Management · Canvas is authoritative for due dates and grades.</p></footer>`;
  return page({ title: 'Grading rubrics', description: 'MAN 3504 Spring 2027 rubrics for video discussions, Excel workbooks, and the AI Lab.', depth: 2, body });
}

export function renderIndex(weeks) {
  BASE = '../';
  const rows = weeks.map(w => `<li><a href="w${pad(w.number)}/"><span class="wk">${esc(w.label)}</span> ${inline(w.meta.title)}</a>${w.meta.dates ? ` <span class="fine">${esc(w.meta.dates)}</span>` : ''}</li>`).join('');
  const body = `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><p class="kicker">MAN 3504 Operations Management · Spring 2027</p><h1>Weekly class pages</h1><p class="sub">Each week has three parts: before class, during class, and after class, plus a one-page recap.</p></header>
<main id="main" class="hub"><div class="panel"><ol class="week-list">${rows}</ol></div></main>`;
  return page({ title: 'Spring 2027 weekly class pages', description: 'MAN 3504 Spring 2027 weekly class pages.', depth: 1, body });
}


// Week start and end dates (ISO) from a "Dates:" line such as "Jan 18 to 24 (...)" or "Mar 29 to Apr 4".
const MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5 };
export function weekSpan(dates, year = 2027) {
  const m = String(dates || '').match(/\b(Jan|Feb|Mar|Apr|May)\w* (\d{1,2}) to (?:(Jan|Feb|Mar|Apr|May)\w* )?(\d{1,2})\b/);
  if (!m) return null;
  const iso = (mo, d) => `${year}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return { start: iso(MONTHS[m[1]], m[2]), end: iso(MONTHS[m[3] || m[1]], m[4]) };
}

export function renderHome(weeks) {
  BASE = './';
  const rows = weeks.map(w => {
    const span = weekSpan(w.meta.dates);
    const data = span ? ` data-start="${span.start}" data-end="${span.end}"` : '';
    return `<li${data}><a href="weeks/w${pad(w.number)}/"><span class="wk">${esc(w.label)}</span> ${inline(w.meta.title)}</a>${w.meta.dates ? ` <span class="fine">${esc(w.meta.dates)}</span>` : ''}</li>`;
  }).join('');
  const seen = new Set();
  const labs = [];
  for (const w of weeks) for (const l of w.after.labs) {
    const href = (l.match(/\]\(([^)]+)\)/) || [])[1];
    if (!href || seen.has(href)) continue;
    seen.add(href);
    labs.push(`<li><span class="wk">${esc(w.label)}</span> ${inline(l)}</li>`);
  }
  const body = `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><p class="kicker">MAN 3504 Operations Management · Spring 2027 · University of North Florida</p><h1>Course site</h1><p class="sub">Readings guides, class decks, recaps, and labs for every week. Graded work, due dates, and grades are in Canvas.</p></header>
<main id="main" class="hub">
  <div class="panel this-week" id="this-week" aria-live="polite"><h2>Start here</h2><p>New to the course? Open <a href="weeks/w00/">Week 0: Start Here</a> first. It takes about 15 minutes.</p></div>
  <div class="panel"><h2>Weeks</h2><ol class="week-list" id="week-list">${rows}</ol></div>
  <div class="panel"><h2>Labs</h2><p>Every lab is ungraded practice with Cowford Holdings, a fictional Jacksonville company with eight operating subsidiaries: Bakery, Coffee, Fitness, Brewery, Medical Supply, Logistics, Green Build, and Tech Services.</p><ul class="week-list">${labs.join('')}</ul></div>
  <div class="panel"><h2>Other pages</h2><ul><li><a href="archive/fall-2026/">Fall 2026 lab directory (archived)</a></li><li><a href="weeks/rubrics/">Grading rubrics</a></li><li><a href="clicker/">Presenter remote test page</a></li></ul></div>
</main>`;
  return page({ title: 'Spring 2027 course site', description: 'MAN 3504 Operations Management, Spring 2027: weekly class pages, recaps, and labs.', depth: 0, body, scripts: ['home.js'] });
}

/* ---------- main ---------- */

export function buildAll(contentDir = join(ROOT, 'content'), outRoot = ROOT) {
  const files = readdirSync(contentDir).filter(f => /^w\d{2}\.md$/.test(f)).sort();
  const weeks = files.map(f => parseWeek(readFileSync(join(contentDir, f), 'utf8'), f));
  const written = [];
  const write = (rel, html) => {
    publishCheck(html, rel);
    const p = join(outRoot, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, html);
    written.push(rel);
  };
  for (const w of weeks) {
    const n = pad(w.number);
    write(`weeks/w${n}/index.html`, renderHub(w));
    if (w.slides.length) write(`weeks/w${n}/present/index.html`, renderDeck(w));
    if (w.after.recap.length) write(`weeks/w${n}/recap/index.html`, renderRecap(w));
  }
  write('weeks/index.html', renderIndex(weeks));
  const rubrics = join(contentDir, 'rubrics.md');
  if (existsSync(rubrics)) write('weeks/rubrics/index.html', renderRubrics(readFileSync(rubrics, 'utf8')));
  write('index.html', renderHome(weeks));
  return written;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [contentDir, outRoot] = process.argv.slice(2);
  try {
    const written = buildAll(contentDir, outRoot);
    console.log(`Built ${written.length} pages:\n  ${written.join('\n  ')}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
