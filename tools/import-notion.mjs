#!/usr/bin/env node
// Saves one week's Notion page text into content/wNN.md, ready for build-weeks.mjs.
//
// Usage: node tools/import-notion.mjs <fetched-page.txt>
// The input is the page text from a Notion fetch of a week page under
// "Course Site Source (Spring 2027)". Only the <content> part is kept, and
// child-page links (including the locked instructor page) are removed, so no
// Notion URL or instructor page title is ever written to this public repository.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeSiteLinks, parseWeek } from './build-weeks.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function extractContent(fetched) {
  const m = fetched.match(/<content>\n?([\s\S]*?)\n?<\/content>/);
  const body = m ? m[1] : fetched;
  return normalizeSiteLinks(body)
    .replace(/\n*<page\b[^>]*>[\s\S]*?<\/page>\n?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const src = process.argv[2];
  if (!src) { console.error('Usage: node tools/import-notion.mjs <fetched-page.txt>'); process.exit(1); }
  try {
    const content = extractContent(readFileSync(src, 'utf8'));
    const week = parseWeek(content, src);
    const out = join(ROOT, 'content', `w${String(week.number).padStart(2, '0')}.md`);
    writeFileSync(out, content);
    console.log(`Saved ${out} (${week.slides.length} slides, ${week.after.practice.length} practice items).`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
