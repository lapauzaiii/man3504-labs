# MAN3504 Interactive Labs — Fall 2026

UNF Operations Management resources built around fictional **Cowford Holdings**. [Open the lab directory](https://lapauzaiii.github.io/man3504-labs/).

## Course Structure

The Fall 2026 planner spans Week 0 through Week 16 and Finals Week. Week 7 is the midterm; Week 15 is Thanksgiving break. This repository hosts labs and practice review, rather than the complete course.

The eight subsidiaries are Bakery, Coffee, Fitness, Brewery, Medical Supply, Logistics, Green Build and Tech Services.

## Resource Inventory

| Week | Resource | Path | Format |
| --- | --- | --- | --- |
| 1 | Break-Even | `labs/w1-breakeven/` | Break-even, realistic volume and productivity |
| 2 | Process Flow | `labs/w2-process/` | Throughput time, cycle time and bottlenecks |
| 3 | Capacity and Bottlenecks | `labs/w3-capacity/` | Bottleneck finder, five focusing steps, decision rules |
| 4 | Cowford Coffee Quantitative Forecasting | `labs/w4-forecasting/` | Classroom forecasting workspace |
| 4 | Archived Fall Netflix Excel activity | `labs/w4-netflix/` | Fall reference and Starbucks template |
| 5 | Qualitative and Regression Forecasting | `labs/w5-forecasting/` | Explorers and practice |
| 6 | Operations Planning | `labs/w6-mrp/` | Aggregate planning, sequencing and MRP (CPM/PERT is in Week 14) |
| 7 | Midterm Preparation | `labs/midterm-prep/` | Separate practice review, in week order |
| 8 | Sourcing | `labs/w8-sourcing/` | Total acquisition cost, preference matrix and bullwhip simulator |
| 8 | Supply Chain Disruption | `labs/w8-supply-chain/?seed=3504-W8-04` | Medical Supply simulator |
| 9 | Inventory Management | `labs/w9-inventory/` | Logistics EOQ, safety stock, ROP and criticality |
| 10 | Lean Systems and Vendor Relationships | `labs/w10-lean/` | Coffee flow and countermeasure planning |
| 10 | Lean Explorer (self-paced, in lieu of lecture) | `labs/w10-explorer/` | Brewery walk with Lola June; pairs with W10.A; stores nothing |
| 11 | Quality and Performance Management | `labs/w11-quality/` | Medical Supply quality costs and DMAIC |
| 11 | Quality Explorer (self-paced, in lieu of lecture) | `labs/w11-explorer/` | Logistics walk with Lola June; pairs with W11.A; stores nothing |
| 12 | Statistical Process Control | `labs/w12-spc/` | Bakery subgroup statistics and trial limits |
| 12 | In-Class Session (slides, live activity, recap) | `labs/w12-session/` | Present mode or read mode; ten-second challenge builds X-bar/R charts; timing data stays in the browser |
| 13 | Ethics, Sustainability and Global Operations | `labs/w13-sourcing/` | Brewery TCO and due diligence |
| 13 | Sourcing Explorer (self-paced) | `labs/w13-explorer/` | Green Build walk with Lola June; pairs with W13.A; stores nothing |
| 14 | Project Scheduling | `labs/w14-projects/` | Green Build CPM, PERT and crashing |
| 14 | Performance Measurement and Continuous Improvement | `labs/w14-performance/` | Tech Services scorecard and PDCA |
| 14 | Improvement Explorer (self-paced) | `labs/w14-explorer/` | Medical Supply walk with Lola June; pairs with W14.A; stores nothing |
| 16 | Final Exam Study Guide | `labs/final-review/` | Format, coverage by week, competencies and formulas; no exam items |
| 16 | Final Review Explorer (self-paced) | `labs/final-review/explorer/` | Brewery canning line; 19 checked practice calculations; stores nothing |
| 16 | Fall 2026 In-Class Session (archived) | `archive/fall-2026/w16-session/` | `labs/w16-session/` now points students to Finals Week |

Classroom labs and midterm review are ungraded. The active Spring Week 4 route is the Cowford Forecasting Lab. Canvas is authoritative for submissions, grades and current deadlines.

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

## Spring 2027 course pages (in progress on the `spring-2027` branch)

Spring 2027 adds a week layer that replaces the lecture slides. Each week has a hub with Before, During, and After, a class deck, and a one-page Weekly Recap. Week 3 is the first complete week.

| Path | What it is |
| --- | --- |
| `weeks/` | Week list |
| `weeks/wNN/` | Week hub: reading, things to think about, warm-up, deck links, recap link, practice |
| `weeks/wNN/present/` | Class deck. Read mode by default; `?present` or F5 opens present mode |
| `weeks/wNN/recap/` | Weekly Recap, print-friendly |
| `clicker/` | Presenter remote test page |
| `labs/w3-capacity/` | Week 3 Capacity and Bottleneck Lab |

**Source of truth.** Week content is written in Notion, in the instructor's Course Site Source pages, following the convention described on that parent page. `content/wNN.md` holds each week page's text as Notion returns it, with child-page links removed. Generated pages under `weeks/` are rebuilt from it; do not edit them by hand.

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
