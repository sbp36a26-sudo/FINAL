# The Hotel AI Guide v0.10.1: 700-run check (12 Dec 2026)

Owner request: "go through 700 checks and try to spot every mistake and fix them".

## What ran

| Check | Runs | Result |
|---|---|---|
| Random hotel scenarios (`tests/browser/scenarios.cjs`, seeds 101, 102) | 500 | 6,000 screens, 0 findings |
| Random click-through journeys (`tests/browser/journeys.cjs`, seeds 201, 202) | 200 | about 15,000 checks, 0 findings |
| Scenarios again with a new text check for "Don't know yet" (seeds 301, 302) | 500 | 99 findings, all one sentence (fixed, see 3) |
| Scenarios after the fixes (seeds 401, 402) | 500 | 6,000 screens, 0 findings |
| New targeted test of the answer controls (`tests/browser/controls.cjs`) | 1 | 177 checks, 0 failed after the fixes |
| Unit tests, data check, full browser test | – | 42, 7 and all passed |

## Mistakes found and fixed

1. **Tapping an unanswered slider could crash the page redraw.** The tap saved the answer and redrew the page; removing the slider made the browser report the same answer again while the redraw was running ("node to be removed is no longer a child"). Redraws now wait for each other.
2. **Tabbing onto an unanswered slider answered it** ("AI drafts") for keyboard users. Only keys that move the slider (arrows, Home, End, Page Up/Down) count as an answer now.
3. **The Introduction's stop screen still said** "If you are unsure, change your answer to Don't know yet". That answer is gone, so the sentence is left off in the guide (the older check at /FINAL/ keeps it).

## Also checked, no fault

Slider taps, drags, arrow keys and screen-reader names; drag to rank (tap without moving, drag past the list, arrows after a drag, touch handle size); Connected switches (Some / Most / None, unticking a system, Space key, missing-answer warning); Planned month (kept after reload, hidden after Yes, back with Planned); saved "Don't know yet" answers cleared and asked again; no "Don't know yet" on any screen at 390 and 1280 px; no sideways scroll at 320, 390 and 1280 px; no old question numbers on screen.

The test harnesses now also answer the sliders and flag any "Don't know yet" text.
