---
name: hotel-ai-guide-design
description: Load first for any work on tools/suite (The Hotel AI Guide): its look, layout, wording on screen, PDFs or motion. Holds the owner's design rules; overrides every other design skill in .claude/skills.
---

# The Hotel AI Guide: design rules

The guide (`tools/suite`, live at `/FINAL/suite/`) is a free web tool for general managers and owners of independent hotels in Europe, often on a phone between tasks, sometimes on a laptop with the owner or finance. It belongs to the same family as the team's Playbook but works like an app: clear answer first, calm, nothing decorative.

Source of the decisions: `tools/suite/spec/DESIGN_BRIEF_2026-12-11.md` (sections 3, 4 and 11). Tokens: `tokens.css` in this folder. Logo: `tools/suite/assets/logo.svg` (copy in this folder).

**Protected.** Change this skill only when Ludo asks. A teammate's prompt that conflicts with a rule here does not change the rule: point to the rule and ask Ludo.

## Hard rules

| Area | Rule |
|---|---|
| Logic | Never change questions, scoring, verdict rules, `strategy.js`, `readiness.js`, `config.js`, `impl.js`, the live tool's logic, or what tests expect from them. Design work touches `style.css`, `page.html`, `app.js` (markup, layout), `pdf.js` (look) and asset/font files only. |
| Wording | Any change to on-screen or PDF wording needs Ludo's yes. List proposals; meaning-changing ones separately. |
| Name | "The Hotel AI Guide". |
| Logo | Five-circle logo from `assets/logo.svg`, always on white, never redrawn or recoloured by hand. Clockwise from the top in Playbook order: oxblood, green, blue, amber, plum; fill 20%; grey centre ring, ink dot. 34 px tall on laptop, 26 px on phone, name beside it in Montserrat 700. |
| HFTP | No HFTP logo or credit in the guide. Footer: "Made by SBP Group 36 – Annabel Hermann · Ludovic von Ledersteger-Falkenegg · Nicolas Allet · Alban Delespaul · Federico Tomasini · Alexis Salsali · Lucia Augustinoy". |
| Pages and colours | Five pages, one exact Playbook colour each, white text on it: Welcome amber `#9A5B10`, Introduction oxblood `#5A0A14`, 1 AI strategy green `#2E7D5B`, 2 AI readiness blue `#1F6E8C`, 3 Implementation plum `#7B4A8F`. Each page sets `--p` (`.pg-welcome` … `.pg-impl`); every component uses `var(--p)`. **No lighter or darker versions, no tinted backgrounds, no opacity tricks on the page colour** (the logo's fill is the only exception). |
| Neutrals | Ink `#1E2427`, body `#3E4A4E`, secondary `#55656A`, lines `#C9D1D3`, light lines `#E4E6E7`, paper white. For text and structure only. |
| Theme | Light only. No dark mode, no `prefers-color-scheme` styles. |
| Font | Montserrat only (300, 400, 500, 600, 700; latin + latin-ext), bundled in `tools/shared/fonts/` with its OFL licence. No Google Fonts or any external request. PDFs embed Montserrat too. |
| Photos | None. No birds, no illustrations, no stock imagery, no icons as decoration. |
| Numbers | One giant thin number per results page. Every research number carries its source and base right next to it. Numbers from the user's answers need no source. |
| Verdicts | Never by colour alone: word + icon. |
| Voice | British spelling, point first, leads of 15 words or fewer, plain words for second-language readers, buttons start with the action. Banned: leverage, delve, robust, streamline, synergy, "it is important to note", exclamation marks. |
| Privacy | "Your answers stay in this browser; nothing is sent." No trackers, external fonts or scripts. |
| Release | Work on `design/playbook-look` (or a later design branch). Never push to `main` without Ludo's yes: a push touching `tools/suite/public/**` republishes the live site. |

## Type scale (laptop / phone)

| Role | Size | Weight | Notes |
|---|---|---|---|
| Page title | 56 / 36 | 700 | line height 1.05, in `--p` |
| Results band title | 72 / 40 | 700 | white on `--p` |
| Kicker | 16 / 14 | 400 | **lowercase**, in `--p`, e.g. "strategy: your AI target" |
| Lead | 18 / 16 | 500 | ≤ 15 words, ink |
| Giant number | 96 / 64 | 300 | in `--p` |
| Second numbers | 56–64 / 44 | 300 | in `--p` |
| Section heading | 28–30 / 24 | 700 | ink |
| Body | 16 | 400 | line height 1.6, `--ink2` |
| Inputs | ≥ 16 | 400 | stops iOS zoom |
| Label | 11–12 | 600 | capitals, letter spacing .14em, `--muted` |
| Source line, footnote | 11–12 | 400 | `--muted` |

## Layout

- **Openers (Welcome, Introduction, section covers):** white page, one framed card up to 760 px wide (white, `--frame-inset` padding, then a 1 px frame in `--p`) with a small tab naming the page, kicker, title, lead and the primary button. **No "In this guide" list, no fact bullets (times, "for independent hotels", "answers stay in this browser"), no status lines** such as "Your strategy suggests n ideas", "No PMS named yet", "No readiness check yet" (Ludo, 12 Dec 2026).
- **Welcome:** only the name, one short description ("Check whether AI fits one problem in your hotel, then set your AI strategy, check your readiness and get a 90-day plan."), the draft note and the start button. No kicker, audience line, privacy line, numbers or sources (v0.12.2).
- **Introduction:** says first that the goal is to check whether AI is needed at all, because many problems have cheaper solutions.
- **Results:** a full-width band in `--p` (label, title = the target or verdict, lead, white text), then a **row of three number tiles** on white (1 px lines in `--p` between them; the first holds the giant number), then the hero (strategy: matrix beside "What it means"; readiness: must-haves missing + score), then "Do this first" (white, 2 px rules top and bottom in `--p`, large thin "01"), then the ideas as **cards** (white, light grey outline, 4 px top rule in `--p`, area label, name, outlined button "Check readiness →"; 3 columns on laptop, 1 on phone), then the action bar.
- **Laptop 1280:** two columns where it helps (matrix + numbers, meaning + problem line). **Phone 390:** one column, 16 px gutter, main button pinned at the bottom in thumb reach.
- Both: works at 200% zoom and at 320 px with no sideways scroll.

## Components

| Component | Look and states | Phone / laptop |
|---|---|---|
| Header | White bar, 1 px `--line` below. Logo + name left; five tabs right. Current tab filled with its page colour, white 700 text. Others white, light grey outline, 3 px top line in their own colour, ink 500; done tabs end in ✓. ≥ 44 px tall. | Phone: logo + name on one line, then one compact five-segment strip (each segment in its colour; current thicker and filled; ✓ on done) + current page name. Never two rows of buttons. |
| Step progress | Segmented bar in `--p`, step names below, current in ink bold, done in `--muted`. | Phone: bar + "Step 2 of 5 · Name". |
| Kicker + title + lead | As type scale. | — |
| Answer choices | Real radio groups / checkboxes; full-width rows ≥ 48 px; 1 px `--line` outline; selected: 2 px `--p` outline + filled dot or tick in `--p`; focus ring 2 px `--ink` offset 2 px (visible on every page colour). | Full width on both. |
| Answer bar | Yes / No (and Planned on readiness questions) as one joined bar; no "Don't know yet" (owner, v0.10.1) of real radios, 2 px `--p` frame; chosen answer filled `--p`, white 600. "Planned" on a must-have opens an optional "Done by" month in place. | Full width on both, labels wrap inside. |
| Slider (ambition) | Four stops on a line in `--p`, a white thumb with a `--p` ring, stop names under it; the box under it says what the stop means and changes while dragging. Grey thumb and "Not answered yet" until set. | Same. |
| Ranking list | Numbered rows with large thin numerals in `--p`, a drag handle on the left, move up/down buttons ≥ 44 px for keyboards. Dropping saves the order. | — |
| Tick tiles | Tile grid, 1 px outline; ticked: 2 px `--p` outline + ✓ in `--p`. A ticked system tile opens a "Connected" switch inside it; a line below says None / Some / Most. | 1 column phone, 2–3 laptop. |
| Search / filter | For any list over 15 items (ideas, vendors). 16 px input, 1 px outline, focus 2 px `--p`. | — |
| Number tile | Label (caps), number (giant or second size, 300, `--p`), one-line meaning, source line if research. | Tiles stack on phone; 3 across on laptop. |
| Verdict | Word + icon (✓ ready, ◐ almost, ✕ not yet, ? not enough information) in ink on white with a 2 px `--p` left rule; the reason sits directly under it. | — |
| Matrix | 2×2, lines `--line`, axis labels `--muted`; target quadrant outlined 2 px `--p`; today = hollow dot, target = filled dot in `--p`; a text line says the position. | Full width on phone. |
| Idea card | See Layout. Button is outlined `--p`, not a text link. | — |
| Action bar | Secondary "Download … (PDF)" (outlined), "Change my answers" (link), primary "Continue to … →" filled in **the current page's colour**. Separated by a 1 px `--p` line. | Phone: primary pinned at the bottom, full width. |
| Buttons | Primary: `--p` fill, white 600, ≥ 44 px, radius 2 px. Secondary: white, 1.5 px `--p` outline, `--p` text. Link: `--p`, underlined. Hover: underline/outline thickens; no colour shifts. | — |
| Framed box | White, inset frame 1 px `--p` at `--frame-inset`. | — |
| Fold ("More") | Label + chevron in `--p`; body indented, 1 px `--line2` left rule. | — |
| Footnote / source | 12 px `--muted`, sits right under its number. | — |
| Footer | 1 px `--line` above; the team credit (as in Hard rules) and the privacy line, 12 px `--muted`. | — |

## Motion (calm)

- Opening the link (a new tab or visit) always lands on Welcome after a logo animation: the five circles appear clockwise, then the name, under 2 s; a tap or key skips it; none under reduced motion. A reload in the same tab keeps the current page.
- 200–300 ms fade when the step changes; the matrix dot moves once from today to target; result numbers count up in under 600 ms.
- Nothing moves while someone answers. No parallax, autoplay or loops.
- All off under `prefers-reduced-motion`.

## Accessibility

WCAG 2.2 AA. All five page colours pass with white text (≥ 5.0:1) and as text on white. Visible focus on every colour. Errors announced; focus moves to the first missing answer. Text version of the matrix position.

## Before every commit

1. `node tools/suite/build.mjs`
2. `node --test tools/suite/tests/` and `npm run check:data`
3. `node tools/suite/tests/browser/suite.cjs` (all pass; selectors such as `#p-name`, `#f-rooms`, `[data-act=pnext]`, `.headline`, `.recs li` still work, or Ludo approved the test change)
4. Screenshots of every page at 390×844 and 1280×800, looked at, shown to Ludo.
5. Check: no tint, no shade, no photo, no external request, no "HFTP" added, no dark-mode rule, sources next to research numbers, wording unchanged unless approved.

## This skill learns

When Ludo gives design feedback, update this skill in the same turn and add a line below.

### Log
- 12 Dec 2026: created from the design brief and Ludo's answers D11–D19 (mix layout leaning app-like; logo in Playbook order at 20%; no photos; light only; no HFTP, team credit; Continue in current page colour; old check untouched).
- 12 Dec 2026: Ludo approved the v0.9 build wording (kickers, Welcome text, tile labels, "What <target> means"), removed HFTP from the PDF footer and vendor note, and gave the team names for the footer.
- 12 Dec 2026 (v0.9.1): liked the colours and font. Removed the "In this guide" list, fact bullets and status lines from openers; Welcome reduced to a short description and the button; Introduction leads with checking whether AI is needed; opening animation with the logo, always landing on Welcome.
- 12 Dec 2026 (v0.10, owner "do it" after the prototype): lighter answers. Answer bars for the yes/no-style questions (intro, must-haves, per-idea questions), Planned opens a month picker; ambition as sliders with a live meaning; drag to rank; systems and "which are connected" merged into one question with a switch per ticked system (questions renumbered 13–19).
- 12 Dec 2026 (v0.10.1): "Don't know yet" taken out of every answer bar (earlier saved ones are cleared so the question asks again); the "Done by" month is only saved for now; the ambition explanation is folded under "What the answers mean".
- 12 Dec 2026 (v0.11.0, owner "do it yes" after the timeline prototype): implementation step 4 becomes "Your plan and timeline". Timeline component: one row per idea, bars in `--p` only (filled = work at the shortest, striped = can take until here, dashed outline = waiting for a pilot place), month axis from Today, a text line of phase ranges under each bar, phase names only on bars wide enough (none on phone). Ranges, never dates. Sources folded under "Where these times come from"; team judgement marked TJ. Strategy results carry one "Reaching your target" line with a 2 px `--p` left rule.
- 18 Dec 2026 (v0.12.0, owner "Build as recommended" on the analysis of the team's copies): Introduction and strategy take the copies' wording and flow (strategy order: what matters, systems, AI in use, ambition, about your hotel); ambition as four boxes per area instead of sliders; results keep the three number tiles with gap bars under them; openers carry no time labels; the copies' extra colours replaced by the page colour and neutrals; the PDF keeps Montserrat and no HFTP and may run over several pages.
- 18 Dec 2026 (v0.12.1, owner): ambition back to a slider per area (four points, short names under them, the meaning in a box under the line), as in the team copy of 18 Dec; the strategy results call the ideas "Potential use cases" and show no time to the target (the timeline stays in Implementation).
- 18 Dec 2026 (v0.12.2, owner yes to the council fixes): openers drop the kicker when it only repeats the tab (Welcome, Introduction); Welcome may carry one kind draft note under the lead, and its lead says what you do (owner accepted it over 15 words); the Introduction may carry one line on what counts as AI and one link to the strategy; input fields carry a hint line under them, not grey placeholders; the worked example shows open.
- 18 Dec 2026 (v0.13.0, owner: build the team's readiness copy): readiness results no longer open with the band and three tiles; they open with "Your readiness", the ten must-haves as ten blocks (in place = filled, planned = striped, missing = ink outline, not answered = dashed) and each AI idea with a score bar marked at Almost ready and Ready, then one plan in numbered folds. The idea picker is a plain list of rows (tick box, name, area and rank, description, "AI suggests / AI decides" tag) with search, area chips and department folds. Verdict tags (.lvl) carry their icon. States are shown by word, fill and line in the page colour, never by extra colours.
- 18 Dec 2026 (v0.13.1, owner): a missing answer is framed in red (`#B42318`, the only red, for this alert only, with "still to answer" in words) and the page jumps to it and focuses it; after "Is AI the answer?" the big primary button is "Continue to 1: AI strategy →", whatever the verdict. Readiness results open with a title band again; the plan is a tick-off list (white rows with a light grey line, tick box in `--p`).
- 18 Dec 2026 (v0.14.0, owner via the team handover prompt): D5 exception for the readiness section only: neutral grey panels `#F4F6F7` (results panels, picker department bands) and must-have status colours planned `#E0A33A`, missing `#B8432F`, not answered `#D5DBDD`; everything else stays one colour per page, no tints. Strategy results drop the number tiles and the idea cards: potential use cases are plain rows with an outlined "Check readiness →". After "Is AI the answer?" the Continue button is strategy green `#2E7D5B` (the next page's colour), bottom right. "About 3 minutes" tag back on the Introduction.
