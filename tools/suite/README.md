# The Hotel AI Guide (`tools/suite/`), v0.13.1

v0.13.1 (18 Dec 2026, owner): bug fix in "Is AI the answer?": since v0.12.2 a "Yes" on questions 2 to 5 was saved as "No" (the turned labels of question 1 were used for all five); those saved answers are cleared once so they are asked again. A missing answer is now framed in red (`--err` #B42318, used for this alert only) and the page goes to it and focuses it, on every step. "Continue to 1: AI strategy" is one big button after the verdict, whatever the verdict. Readiness from the team copy of 18 Dec: "potential use case" replaces "AI idea" in the readiness section; results open with a title band; the plan is a tick-off list (ticks kept in this browser and drawn in the PDF; they change no verdict); idea folds start closed; answers sorted Yes, Planned, No, not answered; must-have 8 reworded ("who they report to about it"). The copy's grey backgrounds were not taken (no tints). Screens: `reports/suite-design/v0.13.1/`.

v0.13.0 (18 Dec 2026, owner: "update the AI readiness part with this version"): the team's readiness copy of 18 Dec (artifact MvCmbjjZ621niY1gi3EY4Z) built in. Short names and one-line descriptions of the 98 AI ideas and the question edits live in `data/readiness-team.json` (read at build time, checked against the question ids; the shared readiness content is unchanged). Nothing ticked on arrival; "Based on your strategy" (area and rank); search, area chips and department folds; "More than you chose in your strategy". Must-haves: team wording (1, 3, 5, 6, 7, 8), brand tags in franchised, managed or soft-brand hotels, "How is your hotel run?" when the strategy has no answer, "Differs per AI idea" for owner, budget and target, click a chosen answer again to clear it. Scoring change approved with the copy: the 61 questions about what a tool can do leave the check (not scored) and become "Ask vendors before you sign" (also added after the general questions in Implementation); 150 questions name a new person to answer. Results: the ten must-haves as ten blocks, each AI idea with a score bar, how the verdict works, then one plan (A the whole hotel; per AI idea: check what you already have, close the gaps, ask vendors); readiness PDF in the same order. "AI idea" throughout the readiness section. Drawn in the page blue and neutrals only (the copy's tints, red and amber not taken). Screens: `reports/suite-design/v0.13/`.

v0.12.2 (18 Dec 2026, council fixes, owner yes): Welcome and Introduction no longer repeat the page name as a kicker; Welcome says what you do (problem check, strategy, readiness, 90-day plan) and carries the draft note under the lead; the Introduction says what counts as AI and offers "Start with the strategy instead" for problems that are staffing or demand, not one step; the example is open from the start; hints under the two fields replace the grey placeholders; question 1 now asks "Does this step need judgement, because each case is different?", so Yes points towards AI like the other four (only the labels turn: saved values keep the shared rule's meaning). Questions 2 and 4 unchanged (owner). Screens: `reports/suite-design/v0.12.2/`.

v0.12.1 (18 Dec 2026, owner): the strategy results say "Potential use cases" instead of "AI ideas" (tile, heading, "Another use case in mind?", PDF); the "Reaching your target" time line is gone from the strategy results (the timeline stays in Implementation); the ambition step is answered on a line with four points again, from the team copy of 18 Dec (short names under the points, the meaning in a box under the line that changes while dragging; same 0–3 values). Screens: `reports/suite-design/v0.12.1/`.

v0.12.0 (18 Dec 2026, owner "Build as recommended"): **the team's copies of the Introduction and the strategy**, built from `reports/suite-design/copies-16dec/ANALYSIS.md`. Introduction: the symptom (optional) and the step that causes it, a flow line, an example and a bottleneck fold, Yes / No examples per question, "Why this matters" with who to ask, a verdict with word and icon, "Check another step". Strategy, new order: 1 What matters (confirm the ranking), 2 Your systems (switch per system; one not switched on counts as not connected; All / None connected; a hub drawing), 3 AI you already use (AI inside your software, general AI assistants and whose accounts, tools by job, own tools with their area; only "In daily use" counts), 4 Your ambition (four levels per area as boxes with an example per area; connectivity asked with the nut-allergy example), 5 About your hotel. Results: band, the three number tiles kept, gap bars, the ceiling line and first step, matrix with a comparison of the four quadrants, "How much AI in each area" with the reasons, shadow-AI note, AI Register list, ideas grouped by area from each area's own quadrant, "Another idea in mind?". The strategy PDF flows over pages with the same content. Kept from the live version: "Reaching your target", hotel name, role Other and roles by structure, profile prefill, the problem line, Start again, up to 5,000 rooms. Palette-only colours. Screens: `reports/suite-design/v0.12/`.


v0.11.0 (12 Dec 2026, owner, after the prototype): **the timeline.** Implementation step 4 is now "Your plan and timeline": three number tiles (reaching your target, first idea in full use, pilots at once), one row per idea in months from today (get ready, waiting for a pilot place, set up, pilot, roll out; filled = shortest, striped = can take until here, dashed = waiting), the Deloitte return line with its source, a high-risk note, and "Where these times come from"; then "Your first 90 days" (the plan as before). The strategy results get one line: "Reaching your target: about …". The implementation PDF carries the timeline and its sources. Logic in `src/timeline.js` (pure, `tests/timeline.test.mjs`); times and sources in `config.js` `timeline` (from `research_notes/Timeline durations/proposed_timeline_model.md`). Get ready reads the readiness answers (open must-haves, the idea's own questions, "Done by" months), whether a vendor is chosen, and brand approval for guest-facing ideas; set-up reads the use case (13 mapped from vendor statements, the rest team judgement) and whether any system is connected. The regulator consultation is a note, not added, because the guide cannot tell when it applies. Screens: `reports/suite-design/v0.11/`.

v0.10.1 (12 Dec 2026, owner): "Don't know yet" taken out of the guide's answers (intro, must-haves, per-idea questions); a saved one is cleared on load so the question asks again. The readiness content file keeps it, so the older check at /FINAL/ is unchanged. The ambition explanation is folded. The "Done by" month stays saved only (owner).

v0.10.0 (12 Dec 2026, owner, live): lighter answers, same data and scoring. Yes/No-style questions are one answer bar; "Planned" on a must-have opens an optional "Done by" month (saved as `r.PD`, not yet used in results or the PDF); ambition questions are sliders whose text changes while dragging; areas can be dragged to rank (arrows kept); systems and "which are connected" are one question with a Connected switch on each ticked system, so the strategy questions are now numbered 1–19. Screenshots: `reports/suite-design/v0.10/`.

v0.9.1 (12 Dec 2026, owner): openers lose the "In this guide" list, the fact bullets and the status lines; the Welcome page is a short description and one button (no audience line, privacy line or Eurostat numbers); the Introduction says first to check whether AI is needed at all; opening the link plays a short logo animation and lands on Welcome (a reload in the same tab keeps the page).

v0.9.0 (12 Dec 2026, owner): **new design, Playbook look.** Look, layout and wording only; questions, scoring and verdicts unchanged. Rules in the skill `.claude/skills/hotel-ai-guide-design/` (load it first for any work here), decisions in `spec/DESIGN_BRIEF_2026-12-11.md` (sections 3, 4, 11). Name "The Hotel AI Guide" with the five-circle logo (`assets/logo.svg`, Playbook colours clockwise from the top, 20% fill); one exact Playbook colour per page (Welcome amber, Introduction oxblood, strategy green, readiness blue, implementation plum), no tints, light only; Montserrat bundled for the page and the PDFs; new Welcome page with the two Eurostat numbers and their source; openers as framed cards; results open with a colour band and three number tiles; ideas as cards; footer credits the team, no HFTP (also removed from the PDF footer and the vendor note). Screenshots: `reports/suite-design/v0.9/`.


v0.8.7 (12 Dec 2026, owner): Gro (thegro.ai) and Miravela (miravela.ai) are removed from the vendor list because both companies changed business. The import script keeps them out (`REMOVED`).


v0.8.6 (12 Dec 2026, owner): **privacy and integration links.** 198 vendors gain a "Data protection" link and 131 an "Integrations" link. Each was opened before it was kept, and the sources are in `data/hotel-ai/import/policy_integration_links_2026-12-12.json`. 407 of 424 vendors now have a privacy link and 317 an integrations page. The rest show none, because many companies publish no integrations page.


v0.8.5 (12 Dec 2026, owner): **website links for 161 more vendors.** Every vendor card now has a Website link except Safa, which has no site of its own we could find. The sources are in `data/hotel-ai/import/home_links_2026-12-12.json`.


v0.8.4 (12 Dec 2026, owner): **protel (Planet) list complete.** The tool now reads all 24 categories (990 apps) from the data service the store page itself loads, with the owner's approval. That gives 60 of our vendors on protel, up from 35. Of those, 35 app pages need a login, so their link is the category page. All 10 published PMS lists are now read in full.


v0.8.3 (12 Dec 2026, owner): **Cloudbeds list complete.** The Cloudbeds list was checked against the 18 category directories in the Cloudbeds help centre (about 300 apps). They added only 2 matches (Virdee, Myma.ai), so the list now counts as read in full. SynXis (now Aven) is in `unsure`. protel (Planet) is still read only in part, 8 of 24 categories: reading the rest needs the store's own data service, which this session was not allowed to call.


v0.8.2 (12 Dec 2026, owner): **Oracle OPERA Cloud list read.** The tool now reads all 984 apps in Oracle's Hospitality Cloud marketplace, with each app's publisher, from the public data feed the marketplace page itself loads. That gives 87 of our vendors listed there, each linked to its own marketplace page. Two doubtful matches (NTT DATA, Lobby) are in `unsure`, and apps tagged only for Simphony are left out. OPERA on-premise still has no list of its own.


v0.8.1 (12 Dec 2026): **best matches now show.** 9 PMS partner lists have been read into `data/hotel-ai/vendors.json`, giving 371 facts for 119 vendors (`import/pms_listings_2026-12-11.json`, merged by `import/merge_pms_listings.mjs`).
- Read in full: Mews, apaleo, Guestline (Access list), Clock, RoomRaccoon, SabeeApp.
- Read in part: Cloudbeds and protel (Planet), where only 8 of 24 categories were read. When none of an idea's vendors is on the part that was read, the page says so and links the full list.
- Not read: Oracle OPERA Cloud, whose marketplace has no page addresses to read it by. It keeps the "not read yet" note.
- Five doubtful rows were left out (Siemens on protel; apaleo, Mews and Cloudbeds on the Access list).


v0.8.0 (11 Dec 2026, owner): **Implementation, first version.** It shows a pool of vendors, not a recommendation (brief 7.0). There are four steps:
1. **Your use cases.** The readiness ideas are ticked, then the strategy's suggestions, then any of the 98 by department.
2. **Vendors per idea.** Each idea shows up to 2 best matches, then every vendor A–Z.
   - A best match needs a checked fact with its link. Today that fact is "on your PMS's partner list" (no lists are read in yet, so the page says why none is shown and links the PMS's list).
   - Filters: hotel software only, named a European hotel, on my PMS's partner list (shown once that list has been read in).
   - A fold lists vendors that appear under several of the chosen ideas.
   - The brand warning shows for franchises and management companies.
3. **Shortlist and questions.** These are the readiness check's vendor questions per idea. The hotel types what each vendor said, picks one for the pilot, and adds notes. Everything stays in the browser.
4. **Your 90-day plan.** It has three phases (Prepare, Pilot, Run and review), with tasks grouped by idea:
   - Prepare holds the hotel-wide readiness actions and each idea's first 3 actions, a contract or questions step, a KPI baseline (the brief's list, otherwise "agree 1 or 2 measures") and a named owner.
   - Ready ideas pilot first, at most 2 at once; the rest go to a "next round".
   - The pilot phase includes the AI inventory step.
   - The plan comes as a PDF with best matches, the shortlist and the vendors' answers.

**Data.** The vendors come from the central list `data/hotel-ai/vendors.json` at build time (`vendorModel` in `build.mjs`). The build stops when `data/hotel-ai/check.mjs` finds an error. It ships 397 vendors under the 98 ideas, with links only (website, integrations, who it is for, data protection, proof). A European hotel shows only where one is actually named. Logic: `src/impl.js` (pure, tested in `tests/impl.test.mjs`). Texts and KPIs: `config.js` → `impl` (DRAFT).


v0.7.1 (10 Dec 2026, owner): **"Is AI the answer?" is its own section, the Introduction**, not part of the strategy. The header has four sections (Introduction, 1 AI strategy, 2 AI readiness, 3 Implementation; phones: two rows); the guide opens on the Introduction; "Continue to 1: AI strategy" leads to the strategy's own cover, which no longer mentions the five questions. Everything else as v0.7.0.

v0.7.0 (10 Dec 2026, owner): **"Is AI the answer?" opens the guide**, before the strategy, so the GM asks whether AI is needed at all rather than using AI for its own sake. Start leads to it: the GM types one problem in a few words and answers the live tool's five questions (Yes / No / Don't know yet; "Planned" is not offered here), and sees the live tool's verdict. A verdict against AI (question 1 Yes = fixed rules can do it, or a No on questions 2 to 5) advises and offers "Check another problem"; "Continue to the strategy anyway" stays open, because the strategy covers the whole hotel. The strategy result and its PDF name the problem and its verdict. The five questions are no longer asked in the readiness check: an own idea joins by its name alone (scored on the must-haves, best verdict "Almost ready"); the problem checked at the start is offered there once, with its five answers, unless question 1 ruled AI out. Older checks keep their own-idea answers. State: `p = { name, Q }` in `hftp-hotel-guide-v1`.

v0.6.0 (9 Dec 2026, owner): (1) question 14 is now "Which systems are connected?": the GM ticks, among the systems ticked in question 13, those that pass data on by themselves (or "None of them"). The tool turns it into None / Some / Most for the score: more than half connected = Most (`connMost` 0.5 in `config.js`, DRAFT), at least one = Some. Answers saved earlier with the old None / Some / Most question still count until the GM ticks systems. Shared profile adds `connectedSystems` and `connectedNone`. (2) "Your ambition" opens with a box that says what each answer means, on one example (a guest asks for a late checkout): AI drafts = it writes, a person finishes and decides; AI proposes = it prepares the full decision, a person clicks Approve or Decline; then acts-and-we-check and acts-alone. Wording DRAFT.


v0.5.0 (9 Dec 2026, team feedback): (1) the GM types the exact number of rooms; the tool puts it in a size group behind the scenes (never shown on screen or in the PDF) (1–50, 51–100, 101–200, 201–300, over 300; `roomLimits` in `config.js`) and the PDF shows the exact number. (2) Areas and departments are the use-case catalogue's: four areas (Commercial, Guest-facing, Operational, Administrative) and its 15 departments, in its order; `build.mjs` stops if they ever differ from the catalogue. Ranking, ambition and "today" now use four areas (rank weights 4-3-2-1, picks 2-2-1-0; revenue and marketing answers saved earlier become Commercial). Recommended use cases are regrouped by the catalogue area of their department, with six added to fill thin slots (kc-5, hk-1, fo-1, fo-2, pr-2, fa-6; DRAFT). Review replies count for Guest-facing (gx-3 in the catalogue). The brief's worked example now gives target 70 / 67 and today 8 / 60. (3) "Other PMS" asks for the PMS's name; it is required, shown on the page and in both PDFs, and kept in the shared profile (`pmsOther`). (4) Systems: 28 instead of 8, grouped by the catalogue's areas; the 20 added are those the catalogue and the readiness questions name (GDS, CRS, rate shopper, reputation, sales & catering, guest app, kiosk, door locks, payments, table and spa booking, Wi-Fi, phone, maintenance (CMMS), building/energy (BMS), room sensors, purchasing, ERP, HR/payroll/scheduling, reporting/BI). DRAFT list for the team to check.

v0.4.1 (8 Dec 2026, owner): readiness and implementation use the strategy's type scale and style: answer buttons at full size (16 px), body and table text 16 px, hints 14.4 px, labels 12 px, the idea name as an h3 like the strategy's, result folds like "How we placed you", and the coloured bar on top of every readiness and implementation panel.

v0.4.0 (8 Dec 2026, owner): **today scored by area.** Each of the five areas takes the best AI tool that works well there (0 where none does); "today" is the plain average of the five areas, so AI in one area only keeps a hotel low overall, and a working tool can never lower the score. Tool areas (DRAFT, `config.js` aiTools): chatbot and translation → guest communication; pricing and upselling → revenue; review replies → marketing; staff ChatGPT → admin; "Other" → the area the GM picks (step 4 asks). The brief's worked example now reads today 7 (review replies 33 in marketing, the other four areas 0), not 17.

v0.3.1 (8 Dec 2026): 500-scenario check (`reports/suite-scenarios/REPORT.md`): three fixes (the per-idea "Check readiness" opens this guide's step 1 with that idea ticked, the reason sentence split, "up to five" ideas on the cover); three scoring questions left for the owner. Sweeps: `tests/sweep.test.mjs`, `tests/browser/scenarios.cjs`, `tests/browser/journeys.cjs`.

The new main flow for HFTP: **1 AI strategy → 2 AI readiness → 3 Implementation**, sharing one hotel profile. Built from the
handoff brief of the "Hotel tools" planning project (`spec/HANDOFF_BRIEF_2026-12-08.md`; read it first).

Live (after a push to `main`): https://sbp36a26-sudo.github.io/FINAL/suite/. The readiness check stays at https://sbp36a26-sudo.github.io/FINAL/, unchanged.

## What v0.1.0 holds (build steps 1–3 of the brief, owner choice 8 Dec 2026)

| Part | State |
|---|---|
| Shell | Three sections in the header (green strategy, blue readiness, amber implementation) |
| 1 AI strategy | Built in full: 21 questions in 5 steps, scoring, results page (headline, reason, matrix, quadrant text and example, the other three, "How we placed you", brand warning, 3–5 recommended use cases), one-page PDF |
| 2 AI readiness | **v0.2.0: several ideas in one check**, built on the live tool's own rules and texts (`tools/readiness-2-questions/src/content.js` and `logic.js` are loaded unchanged; base chosen by the owner 8 Dec 2026). Steps: 1 choose ideas (the strategy's ideas ticked and tagged "Recommended", all 98 by department, counter and the "two or three" note, off-strategy warning with Keep it / Remove it / Change my strategy) (**v0.3.0, owner:** at the end of the list, "Didn’t find what you were looking for?" opens the five "Is it an AI problem?" questions for an idea of the GM's own: a name plus five answers; question 1 Yes shows the live stop text and the idea is not added; otherwise "Add it to my check" adds it as the id `own`, scored as the live tool scores "None of these fits": no tailored questions, best verdict "Almost ready", its five answers count; catalogue ideas are no longer asked the five questions) → 2 the ten must-haves once for the hotel (must-have 4 shows the systems from the strategy as a hint, never as an answer) → 3 each idea's own questions, one tab per idea with progress (the own idea's tab shows its five answers) → 4 result: hotel-wide verdict (must-haves only), overview (best verdict first, ideas outside the target marked), hotel-wide must-have actions once, a card per idea (verdict, score, reason, its own top 3 actions, vendor questions, answers), readiness PDF (summary page plus one page per idea). Each idea's verdict and score equal what the live tool gives for one check with the same answers (tested). The earlier single-idea check stays linked. |
| 3 Implementation | Placeholder that says what is coming |
| Shared profile | `hftp-hotel-profile-v1` extended with new optional fields (no new key, no tool changed): see `tools/hub/CONTRACTS.md` §3 |

Nothing is sent anywhere: answers stay in `localStorage` (`hftp-hotel-guide-v1` for the guide's own state, the profile for shared fields).

## Files

| File | What |
|---|---|
| `src/config.js` | **Every option, number and text**, each marked AGREED / DRAFT / OPEN. Change values here. |
| `src/strategy.js` | Pure logic: score, quadrant, reason, "How we placed you", recommended use cases, step checks, profile mapping |
| `src/app.js`, `src/style.css`, `src/page.html` | The page (same colour tokens and fonts as the live readiness check) |
| `src/pdf.js` | Strategy PDF (jsPDF and Register Sans inlined, no CDN) |
| `build.mjs` | `node tools/suite/build.mjs` → `public/index.html`. Reads use-case names from the live tool's data and fails if the mapping names one it lacks. |
| `src/readiness.js` | Several ideas in one check, on top of the live tool's `R2Logic` (shared answers once, per-idea scoring, hotel-wide verdict, overview, off-strategy) |
| `tests/readiness.test.mjs` | `node --test tools/suite/tests/readiness.test.mjs` (8 tests, incl. "each idea scores exactly as the live tool") |
| `tests/strategy.test.mjs` | `node --test tools/suite/tests/strategy.test.mjs` (14 tests, incl. the brief's worked example: target 65/67 Orchestrate, today 7/60 Integrate since v0.4.0, plus today-by-area tests) |
| `tests/browser/suite.cjs` | `node tools/suite/tests/browser/suite.cjs` (42 checks, served as Pages serves it; `SHOTS=<dir>` for screenshots) |

Rebuild and run both tests before a commit. The Pages workflow publishes `tools/readiness-2-questions/public` at `/` and `tools/suite/public` at `/suite/`.

## Choices made while building (say if you want them changed)

- **Ranking (Q10)** uses up/down arrows, not drag: works on phones and with a keyboard. The GM confirms the order ("This order is right") or moves an area.
- **Sliders (Q16–21)** are four tappable stops, not range sliders: each stop's words stay visible.
- **Countries** (open item 9): the live tool's 29 (EU-27 + Switzerland + UK), so both tools agree.
- **PMS list and open-API flags** (open item 1): the brief's candidates; open-API = Opera Cloud, Mews, Apaleo, Protel Air, Cloudbeds, RoomRaccoon, SabeeApp, Guestline, Clock PMS+ (draft, to verify).
- **Recommendations**: 2 + 2 + 1 from the target quadrant in pain order; a use case the hotel cannot use (no restaurant → `kc-4`, no spa → `rm-8`) passes its place to the next area. Within an area a ticked department comes first, then the service promise (self-service → guest bots, high-touch → staff-time savers; guest bots get "Keep a person in the loop").
- **Profile**: structure is written always; `type` and `model` (read by the live tool and the AI Register) only when empty. Old profiles: `owned/managed/franchised` and `independent/managed` map to the new structures; `group` is asked again.
- **Role "Other"** opens a text box, as in the live tool (coach feedback).
- **Design**: the live tool's tokens and system fonts (no external font), with the brief's Playbook greens, blues and ambers for the three sections. Montserrat was not added: it would need an external font or a bundled file; say if you want it.

## Readiness: choices made (say if you want them changed)

- v0.3.0 (owner, 8 Dec 2026): the five AI-problem questions are asked only for an idea of the GM's own, at the end of the catalogue list (v0.2.0 asked them once for all ideas). Catalogue ideas are known AI use cases, so they are scored on the must-haves and their own questions only. Consequence: a catalogue idea's verdict no longer depends on the five answers, so it can differ from the live single-idea check where a No or Don't know yet there held the top verdict back. Checks saved by v0.2.0 open with their shared five answers dropped.
- Each idea's score includes the must-haves, as in the live tool; an idea held back only by a hotel-wide must-have says so instead of repeating the reason.
- Not built yet, because they need data the project does not have: **requirements cards with tags** (open item 16: ~113 questions to tag), the brief's gate prefills (G_ACT, G_PAID, G_LINK exist in readiness-3, not in the live tool's data). "Questions for the vendor" (the live tool's own) stands in for now.

## Still open (from the brief, section 10)

Strategy 1–12 stand (PMS list, agency defaults, brand-standards wording, cut and weights to test on 8–10 sample hotels, scenario wording and the 7-minute target with 2–3 GMs, **real European hotel examples** (the four are invented and say so), quadrants for the other 59 use cases, Europe scope, "Not really" weight, roles by structure, horizon). Readiness 13–19 and implementation 20–27 apply to the next rounds.
