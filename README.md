# MAN 3504 Operations Management | Spring 2027

[Course site](https://lapauzaiii.github.io/man3504-labs/) · [Canvas links](docs/CANVAS-EMBEDDING.md) · [Complete Fall 2026 snapshot](https://github.com/lapauzaiii/man3504-labs/tree/archive/fall-2026-final)

Weeks 1 through 6 and 8 through 14 include a Cowford lab. Week 7 is the Midterm. Week 15 is final review. Finals run April 24 through 30. Canvas handles grades, deadlines and submissions. The public site provides practice and class materials.

The Fall directory in this branch links to shared resources. Use the separate Fall snapshot to recover the original versions of all files.

## Student and Instructor Materials

New workspaces use independent illustrative data from the Notion instructor labs, rather than graded application datasets. Students record calculations and decisions, download data, export/import work and print a work record. Responses save in the current browser when storage is available. Nothing is submitted to Canvas automatically.

Instructor solutions and spoken talk tracks remain in instructor Notion pages. Do not put keys, instructor notes, graded item banks or instructor Notion links in this public repository or its history. An unlisted URL or noindex directive is not access control.

Formats vary by topic. A four-phase format is not required for every resource. Classroom workspaces give no keyed feedback on the case itself; the instructor leads the debrief. The short key-points check at the end does give feedback, on separate practice questions.

## Maintenance

- `index.html`: week-ordered directory.
- `styles/shared.css`: existing course palette and styles.
- `styles/classroom.css`: classroom workspace styles.
- `js/classroom-cases.js`: student datasets and prompts only.
- `js/keypoints.js` and `styles/keypoints.css`: the "Lock in the week" check at the end of each weekly lab. Original questions only: never copy Canvas quiz, class deck or recap questions into it.
- `js/classroom.js`: saving, data/work export, import, printing and charts.
- `labs/`: resource entry points and existing lab logic.
- `docs/CANVAS-EMBEDDING.md`: complete URL list and embedding guidance.

The existing palette is navy `#0E2841` and orange `#E97132`. Preserve course identity, professional language, legible contrast and responsive layouts. These are course design conventions, not a claim of current official university brand-standard compliance.

## Spring 2027 course pages

Spring 2027 adds a week layer that replaces the lecture slides. Each week has a hub with Before, During, and After, a class deck, and a one-page Weekly Recap. The discussion reminders use the dates in `content/schedule.json`.

| Path | What it is |
| --- | --- |
| `weeks/` | Week list |
| `weeks/wNN/` | Week hub: reading, things to think about, warm-up, deck links, recap link, practice |
| `weeks/wNN/present/` | Class deck. Read mode by default; `?present` or F5 opens present mode |
| `weeks/wNN/recap/` | Weekly Recap, print-friendly |
| `clicker/` | Presenter remote test page |
| `labs/w3-capacity/` | Week 3 Capacity and Bottleneck Lab |

**Source of truth.** Week content is written in Notion, in the instructor's Course Site Source pages, following the convention described on that parent page. `content/wNN.md` holds each week page's text as Notion returns it, with child-page links removed. Rebuild the generated pages after changes. Keep the Week 0 grading policy and opening deadlines synchronized with the approved Spring rules when importing.

```
node tools/import-notion.mjs fetched-page.txt   # save a Notion fetch as content/wNN.md
node tools/build-weeks.mjs                      # rebuild weeks/
```

Links to other site pages are written from the site root in Notion, such as `/labs/w3-capacity/`; the build turns them into relative links. The build stops if content contains a lock marker, the words "Instructor Only", "answer key", or "talk track", or any Notion link. Instructor pages stay in Notion and never reach this repository.

**Presenter keys** (`js/present.js`): Next is Page Down, Right or Down arrow, or Space; Back is Page Up, Left or Up arrow; F5 starts presenting and Esc stops; period or B blanks the screen. These cover Logitech R-series remotes as shipped and a Logitech Spotlight set up in Logi Options+. Each Next press reveals the next step or poll answer before moving on. Slides scale their type to fit the screen.

Tests: `node --test tests/build-weeks.test.mjs tests/w03-capacity.test.cjs`.

## Validation and Deployment

Run `node --test labs/w8-supply-chain/tests/model.test.js tests/classroom.test.cjs tests/w10-explorer.test.cjs tests/w11-explorer.test.cjs tests/w12-session.test.cjs tests/w13-explorer.test.cjs tests/w14-explorer.test.cjs tests/final-review.test.cjs`. Browser QA covers desktop/mobile, charts, persistence, export/import, reset and dark mode. Preview through a local HTTP server, commit verified changes to main, and check deployed Pages URLs before embedding.

GitHub Pages serves public student files. Canvas module publication and assessment deployment require separate checks in Canvas.
