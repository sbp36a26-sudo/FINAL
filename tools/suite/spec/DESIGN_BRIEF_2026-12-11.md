# Design brief: The Hotel AI Guide (tools/suite), 11 Dec 2026

For Claude Code, working in repo `sbp36a26-sudo/FINAL`. Written from a design session in claude.ai on 11 Dec 2026 (Ludo with Claude). It holds everything reviewed, decided and still open about the **look and feel** of the guide. The product logic (questions, scoring, verdicts) is in `tools/suite/spec/HANDOFF_BRIEF_2026-12-08.md` and `tools/suite/README.md`; this brief does not change any of it.

Suggested place in the repo: `tools/suite/spec/DESIGN_BRIEF_2026-12-11.md`.

---

## 0. Read this first

- **Status (updated 12 Dec 2026: one exact Playbook colour per page, and the logo recoloured with the same five):** design direction agreed, layout option **not yet chosen** (section 5). Nothing has been built. The live tool is v0.7.1 (commit `ad5a215`, 10 Dec 2026).
- **How to work:** the user asked for a detailed conversation on every point **before implementing anything**, and for visuals of options to choose from. So:
  1. Read this brief, `tools/suite/README.md` and the handoff brief.
  2. Ask the user the open questions in section 9, one at a time, most important first (the layout option).
  3. Write the design skill (section 7) and get it approved.
  4. Only then build, on a branch, and show screenshots before committing.
- **Never change** questions, scoring, verdict rules or what tests expect from them (`strategy.js`, `readiness.js`, `config.js`, `tools/readiness-2-questions/src/logic.js`, `content.js`). This work is look, layout, motion and wording only. Wording changes need the user's approval.
- **Ignore the other design skills in `.claude/skills/`** (apple-design*, impeccable, taste-skill, emil-*, etc.) for this work. They carry their own taste. The decisions below override them. Animation skills (review-animations, animation-performance) may be used only to check motion quality.

---

## 1. Product in one paragraph

The Hotel AI Guide is a free web tool by EHL SBP Group 36 for HFTP. Users are general managers and owners of **independent hotels in Europe**, mostly not AI experts, often on a **phone between tasks**, sometimes on a **laptop with the owner or finance**. They want a clear answer, not a course. The guide sits beside the team's final report, the **Playbook** ("AI in European Hospitality: The Playbook for Hospitality Stakeholders", a code-built A4 book), and should feel like it belongs to the same family.

Live: https://sbp36a26-sudo.github.io/FINAL/suite/ (built by `node tools/suite/build.mjs` into `tools/suite/public/index.html`; the Pages workflow publishes it at `/suite/`).

---

## 2. What was reviewed on 11 Dec (v0.7.1)

All screens were walked at 1280 px and 390 px (Introduction, strategy steps 1–5 and result, readiness cover, ideas, must-haves, questions, result; plus the older live check at `/`).

**What works (keep it):**
- Clear flow with progress at each step; plain, honest wording; "draft, not yet tested" notes.
- The 2x2 strategy matrix with today (hollow dot) and target (filled dot) is the strongest screen: keep it as the centrepiece of the strategy result.
- Tap targets of 44 px or more; dark mode exists.

**Why it did not look like the Playbook:**
1. Font: IBM Plex (tool) vs Montserrat (Playbook). Biggest single difference.
2. Titles: the Playbook opens a page with a lowercase kicker in the part colour ("adopt: where AI is used"), a bold coloured title and a one-line lead. The tool uses grey capital kickers.
3. Numbers: the Playbook's signature is one giant, thin number per page. The tool hides its numbers (scores inside "How we placed you"; readiness "94%" as small table text).
4. Photos: the Playbook has a calm hotel photo on every spread; the tool has none.
5. Surfaces: tool = beige page with white cards and a 4 px coloured top border; Playbook = white paper, pale tints, thin rules.

**Usability problems found:**
- The Introduction starts straight with a five-question form; no welcome or "what you'll get" (the older live check had one).
- Readiness result gives mixed signals: "Not ready yet" as a big headline in calm blue next to red pills. When five ideas share the same verdict and score, the table repeats itself instead of helping to choose; the reason ("1 must-have missing") is the real story and should lead.
- "Choose your ideas": 15 closed department lists in a long wall, no search.
- "Check readiness" on each recommended idea looks like a body link; it is the next action and should look like a button.
- Phone: the section tabs take two rows before any content.

---

## 3. Decisions taken (11 Dec 2026, by Ludo)

| # | Decision |
|---|---|
| D1 | **Direction B, "Playbook editorial":** section openers like the Playbook's part openers, results like Playbook finding pages. (Rejected: A = only reskin the current layout; C = one-question-per-screen app.) |
| D2 | **Logo:** the five-circle logo (five overlapping circles around a white centre with a dark dot), always **on white**, recoloured with the five page colours (section 4.1). It replaces the HFTP logo in the header. |
| D3 | **Name:** "The Hotel AI Guide" (replaces "HFTP · Hotel AI guide"). |
| D4 | **Five pages, one logo colour each:** Welcome, Introduction, AI strategy, AI readiness, Implementation. A **Welcome** page is new and comes before the Introduction ("Is AI the answer?"). |
| D5 | **One exact Playbook colour per page, no shades** (12 Dec 2026; section 4.2): Welcome = amber `#9A5B10`, Introduction = oxblood `#5A0A14`, AI strategy = green `#2E7D5B`, AI readiness = blue `#1F6E8C`, Implementation = plum `#7B4A8F`. No lighter or darker versions, no tints. (Earlier options, now dropped: a palette from the original logo colours, 11 Dec; the Playbook palette with deep / mid / pale shades, morning of 12 Dec.) |
| D6 | **Font:** Montserrat, as in the Playbook (only font). |
| D7 | **No birds** (the Playbook's bird photos stay in the book only). |
| D8 | **Header:** the version shown on the palette board was liked: logo + name on the left, five tabs on the right; the current tab filled with its page colour, the others white with a 3 px line on top in their page colour; ticks on done tabs. |
| D9 | Strategy, readiness, implementation and introduction keep the meaning they have in the Playbook (Adopt green, Resource blue, Recommendations plum, Introduction oxblood). Amber was Govern in the book; the tool has no Govern page, so amber becomes the Welcome colour. Alternative if wanted: Welcome in the Playbook's neutral grey `#55656A` (quick swap). |
| D10 | Design rules will be written as a skill in the repo so every session stays aligned (section 7). |

Proposed by Claude, not yet objected to (confirm when convenient): HFTP credited in the footer, "Prepared for HFTP by EHL SBP Group 36"; each "Continue" button takes the colour of the page it leads to.

---

## 4. Design specification

### 4.1 Logo

- Five overlapping circles around a white centre disc (thin grey ring) with a dark dot. Each circle: a thick ring in its colour and a light see-through fill of the same colour (about 12% opacity), so the overlaps still show.
- Colours, clockwise from the top in the order of the guide: top = Welcome amber `#9A5B10`, right = Introduction oxblood `#5A0A14`, bottom right = AI strategy green `#2E7D5B`, bottom left = AI readiness blue `#1F6E8C`, left = Implementation plum `#7B4A8F`. Centre ring `#C9D1D3`, centre dot `#1E2427`.
- The original logo file used other colours (gold, brown, plum, lavender, caramel). **Ask the user for the original file (ideally SVG) and recolour it** to the five colours above; do not redraw it from scratch. The mockup used a redraw.
- Always on white. Header size about 34 px tall on laptop, 26 px on phone, "The Hotel AI Guide" next to it in Montserrat 700.

### 4.2 Colour (one exact Playbook colour per page, decided 12 Dec 2026)

Each page has **one** colour, taken exactly from the Playbook. No deep, mid or pale versions and no tinted backgrounds. The page colour is used for its tab, kicker, titles, big numbers, rules and lines, buttons, chart marks and the matrix, always on white. All five carry white text.

| Page | Playbook colour | Hex | White text on it |
|---|---|---|---|
| Welcome | Govern amber | `#9A5B10` | 5.4:1 |
| Introduction | Introduction oxblood | `#5A0A14` | 14.1:1 |
| 1 · AI strategy | Adopt green | `#2E7D5B` | 5.0:1 |
| 2 · AI readiness | Resource blue | `#1F6E8C` | 5.7:1 |
| 3 · Implementation | Recommendations plum | `#7B4A8F` | 6.5:1 |

Neutrals (for text and structure only): ink `#1E2427`, body text `#3E4A4E`, secondary text `#55656A`, lines `#C9D1D3`, light line `#E4E6E7`, paper `#FFFFFF`. Boxes that need to stand out use a 1–2 px line in the page colour or a light neutral line, not a coloured tint.

```css
:root{
  --ink:#1E2427; --ink2:#3E4A4E; --muted:#55656A; --line:#C9D1D3; --line2:#E4E6E7; --paper:#FFFFFF;
  --welcome:#9A5B10; --intro:#5A0A14; --strategy:#2E7D5B; --ready:#1F6E8C; --impl:#7B4A8F;
}
```

Each page sets `--p` from these (like the Playbook's `part-<name>` classes), so every component takes its page colour automatically. Verdicts are never shown by colour alone (word + icon). Keep all colours in this one block so a later change is a one-file edit; the colours may still change.

### 4.3 Typography (Montserrat only)

- Bundle Montserrat woff2 (300, 400, 500, 600, 700; latin + latin-ext) in `tools/shared/fonts/` with its OFL licence, like IBM Plex today (`tools/shared/fonts/fonts.mjs`). **No Google Fonts link**: the guide promises nothing leaves the browser. The PDF (`src/pdf.js`, jsPDF) should embed Montserrat too.
- Proposed scale (laptop / phone):
  - Page title: 56 / 36 px, 700, line height 1.05. Results band title (Option 2): 72 / 40 px.
  - Kicker above the title: 16 / 14 px, 400, **lowercase**, in the page colour, e.g. "strategy: your AI target", "readiness: your hotel".
  - Lead: 18 / 16 px, 500, 15 words or fewer.
  - Giant number: 96 / 64 px, **300**, in the page colour. Second-level numbers 56–64 / 44 px, 300.
  - Section heading: 28–30 / 24 px, 700.
  - Body: 16 px, 400, line height 1.6. Inputs at least 16 px (stops iOS zoom).
  - Labels: 11–12 px, 600, capitals, letter spacing 0.14em, muted grey.
  - Source lines and footnotes: 11–12 px, muted grey.

### 4.4 Header and navigation

- Laptop: white bar, 1 px line below. Left: logo + "The Hotel AI Guide" (17 px, 700). Right: five tabs (Welcome · Introduction · 1 · AI strategy · 2 · AI readiness · 3 · Implementation), each at least 44 px tall.
  - Current tab: filled with its page colour, white text, weight 700.
  - Other tabs: white, light grey outline, 3 px line on top in their page colour, ink text, weight 500; done tabs end with ✓.
- Phone: logo + name on one line; tabs become a compact five-segment strip (each segment a line in its page colour; the current one thicker and filled, done ones with a tick) plus the current page name. Must not take two rows of buttons before content (a problem in v0.7.1).
- Inside a section, the step progress stays: segmented bar in the page colour + step names, current one in ink bold.

### 4.5 Layout: the two options (user still to choose; a mix is possible)

Both were mocked up at 1280 px and 390 px for: the guide's opening page, the strategy result, the readiness result, the phone opening.

**Option 1: Playbook part opener + finding pages (quieter, closer to reading the book)**
- Opening page: one calm full-width hotel photo (about 640 px tall on laptop). On it, two white cards with a thin inset frame in the page colour (white card, 14 px padding, then a 1 px frame), like the Playbook's "easy-entry spread":
  - left card: small tab with the page name, kicker, title "Is AI the answer?", lead "Many hotel problems need a simple rule, not AI.", a short justified paragraph, primary button "Check one problem" + "About 2 minutes";
  - right card: "In this guide", a vertical line with ringed dots, one per part in its colour, each with its name in spaced capitals and an italic one-line description with time.
  Under the photo: a "why it matters" strip with two giant thin numbers and their source (see 4.7).
- Results (finding-page style): kicker, bold coloured title (the target, e.g. "Orchestrate", or the verdict, e.g. "Not ready yet"), one-line lead. Then the hero block: strategy = the matrix on the left, a number column on the right (target 70, then 67, then "Today 8 · 60 Integrate" and the "How we placed you" link) separated by a thin vertical rule in the page colour; readiness = giant "1 of 10" must-haves missing + "94%" score on the ideas' own questions.
  Below: a white box with an inset frame in the page colour for "What Orchestrate means" + hotel example; "Do this first" box (white, 2 px top and bottom rules in the page colour) for the hotel-wide must-have action; ideas as numbered rows (giant thin 01…05, area label, idea name, outlined "Check readiness →" button) or, on readiness, a table with a small score bar per idea and the verdict word.
  Action bar at the end: secondary "Download … (PDF)", "Change my answers" link, primary "Continue to [next page] →" in the next page's colour.

**Option 2: Colour divider + report card (bolder, faster to scan, more app-like)**
- Opening page: split in two halves: left a solid panel in the page colour (white text) with label, big title, lead, the four parts as a numbered list (thin large numerals, white rules) and a white primary button; right a full-height photo. Under it a band of three tiles on white, separated by thin grey lines: "why it matters" + two giant numbers with sources.
- Results: a full-width band in the page colour with label, very large title (the target or the verdict) and the lead; then a row of three number tiles on white with thin lines in the page colour (e.g. Target 70 · 67 / Today 8 · 60 Integrate / 5 ideas to check; or 1 of 10 must-haves missing / 94% / 5 ideas checked); then the matrix (filled quadrant in the page colour) beside "What Orchestrate means"; ideas as a three-column card grid (white card with a light grey outline, 4 px top rule in the page colour, area label, name, button); on readiness each card carries a score ring. A "Do this first" box with a large thin "01". Action bar separated by a line in the page colour.
- Phone: page-colour panel on top with title, lead and full-width button; a photo strip below; the parts as a numbered list.

Note: the mockups were drawn before the colour decision. They use the right green, blue and plum but also their pale tints (mint, sky, lilac boxes and bands) and a grey opening page, and they show the HFTP logo. **When building, follow sections 3, 4.1 and 4.2 instead**: no tints, the Introduction in oxblood, a Welcome page in amber, the recoloured logo and "The Hotel AI Guide". In Option 2, a "full-colour band" or "colour panel" means the page colour itself with white text, and the number tiles sit on white with a line in the page colour.

### 4.6 Photos

- Calm documentary hotel scenes in the Playbook's style: light oak, linen, green plants, soft window daylight, people seen from the side or behind with soft faces. No robots, glowing brains, holograms, readable screens or logos, real people or brands. No birds.
- The mockups reused three Playbook photos: a front desk with a guest (Introduction), an owner and a manager reviewing papers at a table (readiness or Welcome), a staff briefing (strategy). They are AI-generated for the Playbook (Higgsfield, Nano Banana 2); the originals are in the team's Drive folder "03 Photos & logos" (and in the Playbook live proof). **Ask the user to put the chosen photos in the repo** (e.g. `tools/suite/assets/`), at least 2,000 px wide, compressed for the web (WebP or JPEG about 200 KB), with `alt=""` when decorative.
- One photo per section opener at most; results pages have no photo (the number is the hero).

### 4.7 Numbers, sources and voice

- One giant thin number per results page; everything else smaller.
- Every number taken from research carries its source and base next to it (house rule from the project). Example used on the opening page: "70% named a lack of expertise", "46% named systems that do not fit together"; base: EU accommodation businesses with 10 or more staff that had considered AI but did not use it; source: Eurostat (2025), ICT usage in enterprises survey, dataset isoc_eb_ain2 (the live check already cites this).
- Numbers that come from the user's own answers (scores) need no source; say "sample hotel" in mockups.
- Voice: British spelling; point first; leads of 15 words or fewer; plain words for second-language readers; buttons start with the action ("See my AI strategy", "Check readiness"). Banned: leverage, delve, robust, streamline, synergy, "it is important to note", exclamation marks.

### 4.8 Motion ("immersive but calm")

- 200–300 ms fade when the step changes; the matrix dot moves once from today to target; result numbers count up in under 600 ms.
- Nothing moves while someone is answering. No parallax, no autoplay, no looping effects.
- Everything off under `prefers-reduced-motion`.

### 4.9 Phone and laptop

- Phone (390 px): one column; the main button pinned at the bottom within thumb reach; answer choices full width, at least 48 px tall; 16 px text in fields; long lists (98 ideas) need a search or filter.
- Laptop (1280 px): content up to about 1,100 px wide; results in two columns where it helps (matrix + numbers; meaning + problem line).
- Both: works at 200% zoom and at 320 px without sideways scrolling.

### 4.10 Privacy and accessibility

- Keep the promise "your answers stay in this browser; nothing is sent": no trackers, no external fonts or scripts.
- WCAG 2.2 AA: contrast as in 4.2; visible focus on every page colour; answer choices as real radio groups; a text version of the matrix position; verdicts never by colour alone; errors announced and focus moved to the first missing answer.

### 4.11 Dark mode

The current tool has one; the Playbook is white paper. Open question (section 9).

---

## 5. Still to choose: Option 1, Option 2 or a mix

Ask the user first. Claude's recommendation in the session: **Option 1 for the openers and results** (closest to the Playbook), but Option 2's number-tile row is a good way to show three results at a glance and could be used inside Option 1. Do not build both.

---

## 6. Constraints (from the repo)

- Change only `tools/suite/src/style.css`, `page.html`, `app.js` (markup and layout) and `pdf.js` (look), plus new font and image files. Never `strategy.js`, `readiness.js`, `config.js` or the live tool's logic files.
- Before showing anything: `node tools/suite/build.mjs`, `node --test tools/suite/tests/`, `node tools/suite/tests/browser/suite.cjs` (42 checks). All must pass. Selectors the browser tests rely on (ids such as `#p-name`, `#f-rooms`, `[data-act=pnext]`, `.headline`, `.recs li`) must keep working or the tests must be updated with the user's approval.
- Work on a branch (`design/playbook-look`). Do not push to `main` until the user approves: a push to `main` that touches `tools/suite/public/**` republishes the live site.
- Screenshots of every page at 390 x 844 and 1280 x 800 before every commit.

---

## 7. The design skill to create (after the option is chosen)

Write `.claude/skills/hotel-ai-guide-design/SKILL.md` (plus `tokens.css`) so every Claude Code session on `tools/suite` follows the same rules. Model it on the team's Playbook skill: a short description line; hard rules table (logo, name, the five page colours and where each is used (no tints), Montserrat only, no birds, sources next to numbers, voice, privacy, scoring untouched); components with states and phone/laptop behaviour (header and tabs, page opener, kicker + title + lead, answer choices, 4-stop scale, ranking list, tick tiles, progress, number tile with source line, verdict, matrix, idea row or card, action bar, framed box, footnote, footer); motion rules; a checklist to run before every commit; "this skill learns": when the user gives design feedback, update the skill in the same turn and log it.

Add one line to the repo `CLAUDE.md`: "For any work on tools/suite, load the hotel-ai-guide-design skill first; it overrides the other design skills in .claude/skills."

Proposed (confirm with the user): protect it like the Playbook skill, so teammates' prompts cannot change it by accident; changes only when Ludo asks.

---

## 8. Plan of work (order agreed in the session)

Steps 1–6 only report; code changes start at step 7.

1. **Compare** with the best products (`/ui-design-review:compare`): first screen, multi-step questionnaire, results page; phone and laptop.
2. **Critique** each key screen (`/design:design-critique`): Welcome, Introduction, strategy step 2 (ranking), step 5 (ambition), strategy result, readiness "choose ideas", readiness result.
3. **Review the whole flow** (`/ui-design-review:review`) as three people: owner-GM of a 35-room rural hotel on a phone; GM of a 120-room city hotel on a laptop with finance; franchise GM checking with head office.
4. **Accessibility** (`/design:accessibility-review`), with every colour pair of section 4.2.
5. **Wording** (`/design:ux-copy`): proposals only; meaning-changing wording listed separately.
6. **Design system** (`/design:design-system`) → becomes the skill of section 7; user approves.
7. **Build** (frontend-design + the new skill) on the branch, with the constraints of section 6.
8. **Polish** (`/ui-design-review:polish`) the issues the user picks; rerun accessibility.
9. **Hand-off** (`/design:design-handoff`) for teammates adding pages (Implementation first) and a **final go / no-go check** before HFTP sees it.

If those plugin skills are not installed in Claude Code, check with `/plugin`; otherwise follow the same steps by hand.

Paste this context at the top of steps 1–9 (it repeats the decisions in short form):

```text
CONTEXT: THE HOTEL AI GUIDE
Free web tool by EHL SBP Group 36 for HFTP. Live: https://sbp36a26-sudo.github.io/FINAL/suite/ ; code: tools/suite.
Users: GMs and owners of independent hotels in Europe, not AI experts, often on a phone, sometimes on a laptop with the owner or finance.
Five pages: Welcome, Introduction ("Is AI the answer?"), 1 AI strategy, 2 AI readiness, 3 Implementation (coming).
Goal: as considered as the team's Playbook: calm, editorial, immersive but never decorative; easy at 390 px and 1280 px.
Decided: five-circle logo on white + "The Hotel AI Guide"; HFTP credited in the footer; no birds; Montserrat only, bundled; lowercase kicker in the page colour, bold title, lead of 15 words or fewer, one giant thin number per results page; sources next to research numbers; British spelling.
Page colours, one exact Playbook colour each, no lighter or darker versions, no tints: Welcome amber #9A5B10; Introduction oxblood #5A0A14; AI strategy green #2E7D5B; AI readiness blue #1F6E8C; Implementation plum #7B4A8F. The logo uses the same five, clockwise from the top in that order. Ink #1E2427, grey #55656A, lines #C9D1D3, white paper.
Header: logo + name left; five tabs right; current tab filled with its colour (white text); others white with a 3 px top line in their colour.
Layout: [Option 1 or 2, as chosen; see DESIGN_BRIEF section 4.5].
Never change questions, scoring or verdicts. Nothing leaves the browser.
```

---

## 9. Open questions for the user (ask one at a time)

1. **Layout:** Option 1, Option 2 or a mix (section 4.5)?
2. **Logo file:** where is the original (SVG preferred)? It needs recolouring to the five page colours (section 4.1).
2b. **Welcome colour:** amber (current choice) or the Playbook's neutral grey `#55656A`?
3. **Welcome page:** what should it hold? (Proposal: what the guide is, who it is for, the five parts with times, the privacy promise, one start button; the "why it matters" numbers could move here from the Introduction.)
4. **Photos:** which ones per section, and can they be added to the repo (section 4.6)?
5. **Dark mode:** keep it (needs a tuned dark palette) or light only, like the Playbook? Claude's suggestion: light only for the first version.
6. **Footer credit** "Prepared for HFTP by EHL SBP Group 36", and "Continue" buttons in the next page's colour: confirm.
7. **The older live check** at `/` ("Can AI solve your problems?"): restyle it too, or leave it as is?

---

## 10. Links (for the user; Claude Code cannot open them)

- Design canvas with both options and the palette board (one Playbook colour per page, recoloured logo): https://claude.ai/artifact/6M67EFem3ZHWZSWGj4dbta
- Design prompt pack (the nine prompts in full): https://claude.ai/artifact/4uc6sMYR1bYaTxkvgJwtMH
- Playbook live proof: https://claude.ai/artifact/YRqGcdVNYGhahn7edXGJ9v

---

## 11. Answers to section 9 (12 Dec 2026, owner, in Claude Code)

| # | Decision |
|---|---|
| D11 | **Layout: the mix, leaning app-like.** Openers in the Playbook manner (framed cards); results open with a row of number tiles (Option 2) before the matrix or the main number; ideas as a card grid on laptop and stacked cards on phone. |
| D12 | **Logo** rebuilt as SVG from the measured original (`A4 · Sense Bloom` PDF held only a picture): same circle size, spacing, ring width, stacking order, centre disc and dot. On white. **Fill 20%.** Colours clockwise from the top **in the Playbook's order**: Introduction oxblood `#5A0A14`, Adopt green `#2E7D5B`, Resource blue `#1F6E8C`, Govern amber `#9A5B10`, Recommendations plum `#7B4A8F`. File: `tools/suite/assets/logo.svg`. (Replaces the guide-order rule of 4.1.) |
| D13 | Welcome colour stays **amber** `#9A5B10`. |
| D14 | **Welcome page** exactly as proposed in 9.3: what the guide is, who it is for, the four parts with times, the two Eurostat numbers with source, the privacy promise, one start button, footer. Nothing added. |
| D15 | **No photos** anywhere (replaces 4.6). Openers are white with framed cards. |
| D16 | **Light only**, no dark mode. |
| D17 | **Footer: no HFTP.** "Made by SBP Group 36 – [team names]" (names to come from the owner). Any other "HFTP" text in the guide or PDFs is listed for the owner's approval, not changed silently. |
| D18 | **Continue buttons take the current page's colour** (replaces the next-page proposal). |
| D19 | The older live check at `/` is **left as it is**. |
