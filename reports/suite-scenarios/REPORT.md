# Hotel AI guide v0.3.0: 500-scenario check (8 Dec 2026)

What was run against `tools/suite/` (https://sbp36a26-sudo.github.io/FINAL/suite/):

| Run | What it does | Size | Result |
|---|---|---|---|
| Screen sweep (`tests/browser/scenarios.cjs 500 2026`) | 500 random hotels (structure, role, rooms, F&B, spa, PMS, systems, AI tools, pain ranking, ambition), random ideas (1 to 11, catalogue plus an own idea that is complete, unfinished or stopped by question 1), random must-haves and per-idea answers in 7 answer patterns, random screen width 360 to 1440 px, odd names (HTML, accents, emoji, 80 characters). Each loaded into the real page; 7 screens checked each, both PDFs built. | 3,500 screens | 0 faults |
| Logic sweep (`tests/sweep.test.mjs`) | The same kind of hotels through the rules only, checking properties: recommendations from the target quadrant, none for a missing restaurant or spa, the reason sentence agrees with the numbers, more ambition never lowers the target, the profile round-trips, each catalogue idea equals the live tool, a better answer never lowers a verdict or score, a must-have at No always caps every idea. Also run at 3,000 hotels. A planted fault was caught (339 and 21 hits), so the checks work. | 500 + 3,000 | 0 faults |
| Click-through journeys (`tests/browser/journeys.cjs 60 11`) | A simulated GM clicks through everything with random answers, random Back, section jumps, reloads, ticking and unticking ideas, adding and removing an own idea, PDF download, then changes ideas again. Checks after every action. | 60 journeys, about 3,000 checks | 0 faults |
| Text review | Every distinct sentence the rules produced across 500 hotels, read by hand (8 strategy reasons, 23 placement lines, 8 hotel reasons, 40 verdict-box lines, 16 idea reasons, 14 own-idea lines). | | 3 faults, 3 questions |

Checked on every screen: no page error, no "undefined", "NaN", "null" or "[object" in the text, no "1 ideas" or "0 of 0", no sideways scrolling, the verdicts, scores, tabs, rows and cards shown equal the rules, the overview sorted best first, a stopped or unfinished own idea never shown.

## Fixed (v0.3.1)

1. **"Check readiness" beside each recommended idea opened the older single-idea tool** (`/FINAL/#use=…`), which asks the five questions again and keeps its own answers, while "Continue to readiness" on the same page opens this guide's readiness. Now it opens this guide's step 1 with that idea ticked (on a first visit, that idea alone).
2. **Run-on reason sentence.** "You want AI to suggest while your team decides, starting with guest communication and revenue and your tools to keep working one task at a time" read as one list. Now: "…starting with guest communication and revenue. You want your tools to keep working one task at a time. So your target is Explore."
3. **The cover promised "three to five AI ideas"** but every one of 1,920 combinations (4 quadrants × F&B and spa yes/no × rankings) gives five. Now "up to five".

## For the owner to decide (DRAFT scoring, not changed)

4. **A tool that works can lower "today".** Today's "how much AI decides" is the average of the tools that work. "Staff using ChatGPT" counts 0, so a hotel whose pricing tool works scores 67, and 34 once it also ticks ChatGPT. Options: take the highest tool instead of the average, or leave tools at 0 out of the average. (Brief OPEN item 2.)
5. **"Some" connected reads as "already talk to each other".** "Some: a few systems pass data on" gives 40, plus 20 for a cloud PMS = 60, over the 50 cut, so the reason opens "Your systems already talk to each other". In the sweep, 117 of the 500 random hotels answered "Some" and were still told this (random answers, so a share of the sweep, not of real hotels). Options: lower the open-interface bonus, or soften the sentence between 50 and 79 ("Some of your systems already pass data on").
6. **The target can sit below today.** A hotel already in Orchestrate (systems connected, pricing and chatbot working) that answers low ambition gets target Explore, the sentence "You want your tools to keep working one task at a time" and five Explore ideas. In the sweep, 177 of 500 random hotels (125 of them on connectivity) had a target below today on at least one axis (random answers, not a share of real hotels). Options: say "you are already past this target; your ideas build on what you have", or never place the target below today on connectivity.

## Re-run

```
cd tools && python3 -m http.server 8765 --bind 127.0.0.1
node tools/suite/tests/browser/scenarios.cjs 500 2026 reports/suite-scenarios/sweep1.json
node tools/suite/tests/browser/journeys.cjs 60 11
node --test tools/suite/tests/sweep.test.mjs
```
