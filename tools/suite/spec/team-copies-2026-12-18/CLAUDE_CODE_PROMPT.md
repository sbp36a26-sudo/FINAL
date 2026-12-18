# Hotel AI Guide: make Introduction, AI strategy and AI readiness match the team copies of 18 Dec

You are working on the Hotel AI Guide in this repo (`tools/suite`, live at https://sbp36a26-sudo.github.io/FINAL/suite/, now v0.13.1). The team built three improved copies of the first sections as single HTML files. They are in `tools/suite/spec/team-copies-2026-12-18/` with screenshots that compare them with v0.13.1:

- `introduction-team-copy.html`
- `strategy-team-copy.html`
- `readiness-team-copy.html` (the final version of 18 Dec: title band, visual overview, plan as a tick-off list, "potential use case")
- `*-team-1280.png` (team copy) and `*-live-v0.13.1-1280.png` (live), for the strategy results, the readiness picker and the readiness results.

Open each team copy in a browser and walk it end to end before you change anything. Each has a "What changed in this prototype, and why" fold at the bottom that explains every decision.

## Ground rules for this round

1. **The team copies are the spec, for content and for design.** v0.12.0 to v0.13.1 brought the content across, but the design and some wording drifted. Build what the copies show.
2. **Don't add your own changes on top.** If you think something should differ from the copy, don't build it. List it under "Proposed, not built" in your final message so the team can decide.
3. **Keep what the copies don't touch:** saving in the browser, the header, Welcome, Implementation, the shared content and its IDs. The IDs of the 98 potential use cases and of every question must not change.
4. **Design rule D5 changes for the readiness results only (team decision, 18 Dec).** Record this in `docs/PROJECT_CONTEXT.md`:
   - neutral grey panels `#F4F6F7` are allowed;
   - the must-have blocks use two status colours: planned `#E0A33A` and missing `#B8432F`;
   - everything else stays one colour per page.

## 1. Introduction ("Is AI the answer?")

- **I-1, regression test (high).** From v0.12.2 to v0.13.0, every "Yes" on questions 2 to 5 was saved as "No", so the check always said "Probably not worth it". v0.13.1 fixed it, and all 32 Yes/No combinations now give the right verdict. Add a browser test that runs all 32 combinations and checks the first line of the verdict:
  - Q1 "No" gives a simpler fix.
  - Otherwise the first "No" among Q2 to Q5 decides: Q2 gives "Probably not worth it", Q3 "Too few examples", Q4 "Keep this step with a person", Q5 "Choose the number first".
  - All "Yes" gives "Worth exploring with AI".
- **I-2, saved states.** Check that someone who used v0.12.2 or v0.13.0 (state without `qfix`) gets their wrong answers cleared once and sees the questions again. Write a test with a saved v0.13.0 state.
- **I-3, the example starts closed.** "See an example" (the room-ready process) is a closed fold when the page opens. v0.12.2 opened it; close it again.
- **I-4, buttons after the answer (team, 18 Dec).** Follow the team copy:
  - "Continue to 1: AI strategy →" is the main button, bottom right where Next always is, in the strategy green `#2E7D5B`.
  - "Check another step" (ghost button) and "Start again" (link) sit on the left.
  - The layout is the same for every answer. When the answer is not "Worth exploring", one short line above the buttons says the strategy looks at the whole hotel, so you can still set it.
- **I-5, wording against the team copy.** v0.12.2 turned question 1 round ("Does this step need judgement…?"), added "Here, AI means…" and the strategy link, and dropped the "About 3 minutes" tag. The team keeps the turned-round question 1 (all "Yes" now means go) and the added lines. Only bring back the "About 3 minutes" tag.

## 2. AI strategy

- **S-1, one name per potential use case (high).**
  - The strategy results, the "Choose from all 98" list and the strategy PDF still use the old long names (for example "AI assistants and agents for the front desk and property management system"). Readiness uses the new short names ("Front-desk assistant inside your PMS").
  - A GM who clicks "Check readiness →" can't find the same potential use case.
  - Use one name set in every section and every PDF: the team's names in `tools/suite/data/readiness-team.json` → `names`. The strategy team copy now uses the same names.
- **S-2, wording.** Say "potential use case(s)" everywhere in the strategy section and its PDF, as the team copy now does: "Potential use cases to check next", "Another potential use case in mind?", "Choose from all 98 potential use cases", "Name your own potential use case". Today the live version says "use case(s)".
- **S-3, results top.** Remove the three number tiles ("Your target 70 67 / Today 8 60 / Potential use cases 5"). The two bars below already show today against the target, and big numbers out of 100 read like a score. Keep the green band, the two bars with "Gap", the map and "What X means", as in the team copy.
- **S-4, the potential use cases list.** Show them as the team copy does: plain rows, each with the name and a "Check readiness →" button on the right, grouped under "1 Guest-facing · Integrate" and so on. Remove the cards with large "01 / 02" numbers.
- **S-5, a simpler results page (team, 18 Dec).** The results were too busy. Build them in this order, as the team copy does:
  1. the green band;
  2. today against the target (two bars);
  3. the ceiling note;
  4. the map with "What X means", and the two folds;
  5. "Potential use cases to check next", then "Another potential use case in mind?";
  6. one section, "Before you add more AI", that holds the brand note (managed, franchise or soft brand), the shadow-AI warning and "AI already running: add it to your AI Register". Show it only when one of them applies.
  7. A line above the buttons: "The PDF has the details: how much AI you chose for each area, and why it matters for your hotel."

  Remove "How much AI in each area" (the five area rows with "Why, and what it means for you") and its "Change" link from the screen. Keep it in full in the strategy PDF.
- **S-7, buttons.** "Continue to readiness →" sits bottom right. "Download strategy summary (PDF)" and "Change my answers" sit on the left.
- **S-6.** Compare steps 1 to 5 (What matters to you, Your systems today, AI you already use, Your ambition, About your hotel) with the team copy at 1280 and 390 px. Bring across any difference in wording or layout. The ambition step already matches: a line with four points per area, as in the original guide.

## 3. AI readiness

The content of `readiness-team-copy.html` is in (v0.13.0 and v0.13.1). The design is not. Make the screens look like the copy at 1280 and 390 px.

- **R-1, results: panels, not boxes (high).** Use `readiness-results-team-1280.png` against `readiness-results-live-v0.13.1-1280.png`.
  - "The basics for the whole hotel", "Your potential use cases", "A For the whole hotel" and each potential use case in the plan sit in grey panels (`#F4F6F7`). No border, no top rule.
  - No line between the potential use cases in the overview, and no vertical line inside an open plan panel.
  - The to-dos are white rows on the grey panel, with no border.
  - The fold summaries of the plan panels are grey bars: letter badge, name, verdict, score.
- **R-2, must-have blocks.** The big "9 of 10" is bold (700) in the page colour, not light. Block colours:
  - in place: the page blue
  - planned: `#E0A33A`
  - missing: `#B8432F`
  - not answered: `#D5DBDD`

  Order the blocks in place first, then planned, missing and not answered. The legend uses the same colours. An empty outlined block for "missing" is not enough, because a missing must-have has to stand out.
- **R-3, picker (step 1).** A ticked potential use case must not become a bordered card with a left rule. Rows stay plain: a white tick box, the name, a grey line with the area, the description and the "AI suggests / AI decides" tag, with no box around them. The user rejected boxes ("it needs to feel lighter"). Departments are grey bands with no lines between rows, as in the copy.
- **R-4, step 3 tabs.** With 5 or more potential use cases the tab row is cut off ("Drafting repli…") and gives no sign that more tabs exist. At ≤ 640 px, show "Potential use case 2 of 6: name" with Previous and Next. On wider screens, let the tabs wrap.
- **R-6, the "Differs per potential use case" answer.** It takes the room it needs and stays on one line: the three answers share three columns, and the fourth gets about twice the width (max width about 860 px). At ≤ 640 px, Yes / Planned / No fill one row and "Differs per potential use case" takes the full row below.
- **R-7, per-use-case answers (broken in v0.13.1, high).** After "Differs per potential use case", each potential use case gets its own Yes / Planned / No row. In v0.13.1 the names are squeezed into a narrow column with a blue circle on top, so they can't be read.
  - Cause, carried over from the team copy: the name used the class `pn`, which the results use for the round letter badge. The team copy now uses `pern`.
  - Expected: the name on its own line above its answer row, full width, nothing on top, 12 px between rows.
  - Check at 1280 and 390 px with 2 and 5 potential use cases.
- **R-5.** Walk every readiness screen with the copy side by side (picker, must-haves, questions, results, PDF). Bring across any remaining difference in wording, spacing or order. Two things are deliberate: everything says "potential use case", and the plan's tick boxes are saved in the browser like the other answers.

## How to check your work (show the evidence in your final message)

1. Build (`node tools/suite/build.mjs`) and run every existing test, plus the new tests from I-1 and I-2.
2. Run the browser suites (`journeys.cjs`, `scenarios.cjs`, `suite.cjs`). Report no page errors, no overflow at 375, 390, 1024 and 1280 px, and no "undefined", "NaN" or "AI idea" text.
3. Take screenshots of these screens at 1280 and 390 px, live build next to the team copy:
   - the introduction with all "Yes" (closed example, Continue bottom right in green);
   - the strategy results;
   - readiness steps 1 to 3, including must-have 1 answered "Differs per potential use case" with 2 and 5 potential use cases;
   - the readiness results with all panels closed and one open.

   Put them in `tools/suite/spec/team-copies-2026-12-18/after/`.
4. Download both PDFs. Check that the names and the "potential use case" wording match the screens.
5. Bump the version (v0.14.0), update `docs/PROJECT_CONTEXT.md` (including the D5 exception), commit and deploy. Then check that the live site shows v0.14.0.

Finish with three lists: done; proposed, not built; open questions for the team.
