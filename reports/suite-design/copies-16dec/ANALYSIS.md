# Team copies of 16 Dec 2026: what changed against the live guide (v0.11.0)

Compared on 18 Dec 2026, line by line, with `tools/suite/src` (`app.js`, `strategy.js`, `config.js`, `style.css`, `pdf.js`) and the shared `tools/readiness-2-questions/src` (`content.js`, `logic.js`).

- Introduction copy: https://claude.ai/artifact/Gt7VB5YF6FhiA55jNR25Lc ("Is AI the answer? (improved prototype)")
- AI strategy copy: https://claude.ai/artifact/ASpLxWP5gLSzxaKArGaZMG

Both copies are standalone prototypes: they carry the live stylesheet unchanged (identical to `style.css`) plus their own extra CSS and their own script. Neither saves answers, and neither links to the rest of the guide. Each lists its own changes under "What changed in this prototype, and why"; everything below was checked against the code, not only against those lists.

Marks: **L** = logic or scoring (needs Ludo's yes, tests change) · **W** = wording (needs Ludo's yes) · **D** = layout or design · **⚠** = conflicts with the design skill's hard rules · **↓** = something the live guide has that the copy dropped (probably a prototype shortcut; to confirm).

---

## 1. Introduction: "Is AI the answer?"

### 1.1 Questions and answers

| # | Live (shared `content.js`) | Copy | Mark |
|---|---|---|---|
| Field | "Your problem in a few words" (one field, `st.p.name`) | Two fields side by side with an arrow: **"What goes wrong?"** (placeholder "Guests wait for their room at check-in", optional) → **"A step that causes it"** (placeholder "Planning the cleaning order", required) | L W D |
| Q1 | "Can each case be fixed with an “if this, then that” rule?" + long hint | "Can each case **of this step** be fixed with an “if this, then that” rule?" Hint replaced by a grey line: **Yes:** “send an email 3 days before arrival”, “reorder towels below 200” · **No:** every case is different, like guest emails or tomorrow’s demand | W |
| Q2 | "Is this task frequent or costly enough to be worth improving?" | "Does this step happen often enough, or cost enough, to be worth improving?" No examples (on purpose) | W |
| Q3 | "Are there past examples of this task, such as emails, bookings, or past photos, that show what a good result looks like?" | "Are there past records of this step that show what a good result looks like?" Yes: past emails and replies, arrival times, photos; paper counts once digitised · No: never written down | W |
| Q4 | "If the tool makes an occasional mistake, can it be caught or fixed before it causes harm?" | "**AI is sometimes wrong.** If it gets this step wrong, would someone catch it before it harms a guest or the hotel?" Yes: a person checks each result, or a mistake does little harm · No: a chatbot telling guests which dishes are safe for their allergy, with no one checking | W (meaning shifts slightly: "acceptable" → "caught") |
| Q5 | "Have you chosen what result should improve, and do you know where it stands today?" + hint "Examples: reply time…" | "Is there a number that would show this step got better, and do you know it today?" Yes: “wait at check-in: 12 minutes”, “rooms ready by 15:00: 70%” · No: only a general aim, like “better reviews” | W |
| Why | `whyShort` per question | New "Why this matters" texts (Q4 and Q5 longer; Q5: "This number is your KPI: a time, a count, a share or a score…") | W |
| Ask | none | New grey italic line under each "Why": "Not sure? Ask …" with a named person per question (e.g. Q1 "the head of the department, and your software vendor or IT") | W D |
| Answers | Yes / No (bar) | Yes / No (same bar) | — |

Question ids stay q1–q5 and the Yes/No values are the same, so saved answers still read.

### 1.2 Verdict logic and texts

The rule is the same as live (`R2Logic.verdict` without "Don't know yet"): Q1 Yes stops; otherwise the first No among Q2–Q5 is the headline; all Yes = worth exploring. Differences:

| Item | Live | Copy | Mark |
|---|---|---|---|
| Missing check | problem name + 5 questions (questions not needed after Q1 Yes) | **the step** + 5 questions; "What goes wrong" is optional | L |
| Stop headline | "This is not suitable for AI." + why + instead | "A simpler fix will do for “<step>”. No AI needed." + "Set up a rule, a report or an automatic message in the software you already have, or change who does what. Ask your software vendor first." | W |
| Q4 No | "A rule-based tool or a person is the better choice." | "Keep this step with a person, or use fixed rules." + "AI could still prepare information for the person who decides." | W |
| Q5 No | "Define success first." + "Write down the number and today’s figure, then come back." | "Choose the number first." + "Write down which number and where it stands today, then check again." | W |
| Q3 No | "…or ask the vendor what examples its tool learned from. Then ask again." | "Start keeping these cases digitally, then check again." (vendor half dropped) | W |
| Several No | headline + "Then define success." (Q3+Q5 only) + list | headline + every further No as a bold bullet with its advice | L (display only) |
| All Yes | "Worth exploring with AI." | "Worth exploring with AI for “<step>”." + "A good way to start: AI drafts or proposes, and a person approves." | W |
| Every verdict except stop | — | "If the step is slow because of how the work is organised (waiting, typing twice, paper), fix that first. AI on a broken process only goes wrong faster." | W |
| Every verdict | — | "Guessed an answer? Check it with the people named under “Why this matters”." | W |
| Every verdict | — | A summary card: What goes wrong / Step checked | D |
| Buttons after | "Check another problem" (+ "Continue to 1: AI strategy" when good) | "Check another step" (keeps "What goes wrong", clears the rest) and "Start again" when not good; same "Continue to the strategy anyway" line | L W |

### 1.3 Page text and layout

- Lead changed: "First, check whether you need AI at all. Many problems have a simpler fix: an automatic email, a checklist or a change in who does what." The lines "Think of one problem you would like to solve and answer five questions about it." and "Then the guide has three parts…" are gone. **W**
- A time label "About 3 minutes" in a small framed tag under the title (live: "About 2 minutes for this page" in the small line). **W ⚠** (skill: no time facts on openers; live already breaks this lightly)
- New top block: a process line "Start → step → **cause** → step → **cause** → step → End" and the caption "**Complaints and lost revenue are symptoms. The causes are steps in the process behind them.** Follow it from start to end and find the steps that slow it down. Check them here, one at a time." **W D**
- Fold "See an example" under the first field: the check-in example as a vertical chain from Start to End, two steps marked "← cause" with a note each ("They hear late. Fix: the PMS alerts them at each check-out. No AI needed." / "Too many changes to plan by hand. Worth checking for AI."). **W D**
- Fold "What could be a bottleneck?" under the second field: eight signs (typed twice, searching, waiting, redoing, same question, paper/WhatsApp, overtime, only one person knows) + "These show lost time, not that AI is the fix." **W D**
- Questions spaced 36 px apart; the "Why" is a small fold. **D**
- Extra CSS: about 60 rules. ⚠ Two colours outside the palette: grey `#9AA6A9` (pills, dots) and a tinted box `#F2F3F3` behind the example notes (`.cw`). The ring around the cause dots is a box-shadow trick. Everything else uses `var(--p)` and the neutrals.

### 1.4 Knock-on effects in the live guide (not in the copy)

- `st.p.name` feeds the strategy results line ("Is AI the answer? Your problem “…”"), the strategy PDF and the readiness check's own idea (`r.own.name`, seeded from the Introduction). With two fields, one of them has to become that name.
- The readiness check asks the same five questions for an own idea, from the shared `content.js`. That file must not change (/FINAL/ uses it), so the new wording would live in the guide's own config and be used in both places, or the Introduction and readiness would word the same questions differently.

---

## 2. AI strategy

### 2.1 Step order and questions

| Live | Copy | Mark |
|---|---|---|
| 1 Your hotel (Q1–8) · 2 What matters (9–11) · 3 Systems (12–13) · 4 AI you use (14) · 5 Ambition (15–19) | 1 What matters (1–3) · 2 Systems (4–6) · 3 AI you use (7–9) · 4 Ambition (10–14) · **5 About your hotel (15–22), last** | L D |
| Opener on every step | Opener only on step 1; the sample problem card from the Introduction is gone | D |

**Step 1 What matters**
- Ranking title "Rank these areas from biggest headache to smallest" → **"Where do you lose the most today?"**; hint "Put first the area where you lose the most time, money or guest satisfaction. Drag an area by its handle, or use the arrows." **W**
- Going on without "This order is right" marks it and moves to the button. **D** (live marks the field)
- Departments hint "Tick any. Optional. The same departments as the use-case catalogue." → "Tick any. Ideas for these departments come first."; "(optional)" moves into the title. **W**

**Step 2 Systems**
- PMS hint adds "The system for bookings, rooms and guest bills." and "No PMS? Choose “No PMS”." **W**
- Q5 "Which other systems do you use?" (tiles, no switch inside) and a **separate Q6 "Which of them pass data to your PMS by themselves?"**: one row per ticked system with a switch and an example line each (28 new example sentences, e.g. channel manager: "rates and availability from the PMS reach Booking.com by themselves"), buttons "All connected" / "None connected", and a hub drawing (PMS in the centre, tap a circle to switch it; "n of m pass data to your PMS by themselves. A broken line: staff re-type or export."). This undoes the v0.10.0 merge of 13 and 14 into tiles with a switch. **L W D**
- Definition: "Connected means that when something changes in one system, your PMS updates by itself… Linked through another system (for example the booking engine through the channel manager)? That counts. Not sure? Ask whoever looks after your PMS." **W**
- With "No PMS" the texts say "your other systems" / "another system". **W**
- **L:** a system not switched on counts as not connected, and the question is never "missing". Live requires an answer (or "None of them") once systems are ticked.
- GDS label loses "(e.g. Amadeus, Sabre)"; messaging gains "(WhatsApp, chat, email inbox)". **W**

**Step 3 AI you already use** (live: one list, "Works well / Not really")
- Q7 **AI features inside software you already pay for**: Yes / No / **Not sure**. Yes asks: which areas (several), "Is it used in daily work?", "Did someone decide to switch it on?". Not sure shows "Ask each software company: “Does your product use AI, and is it switched on for us?”" **L W**
- Q8 **General AI assistants your staff use** (ChatGPT, Microsoft Copilot, Gemini, Claude…): Yes / No. Yes asks "Whose accounts?" (Accounts the hotel provides / Staff’s own accounts / Both, each explained) and "Is it used in daily work?" **L W**
- Q9 **AI tools bought for a specific job**: chatbot, pricing, upselling, review replies, translation; "+ Another job AI does for you", up to five, each with a name, an area and Remove. **L W**
- Every "Works well / Not really" becomes **"In daily use / Rarely used"**. **W**

**Step 4 Ambition** (live: sliders, "What the answers mean" fold)
- A grey key at the top: "The four levels, from least to most AI", each with a growing bar. ⚠ `#F2F3F3` background. **D W**
- Sliders replaced by **four plain boxes** per area (v0.10.0 owner decision reversed). **D**
- Level names: "AI drafts, we decide…" → **"AI helps, you do it" / "AI prepares, you approve" / "AI does it, you check after" / "AI does it alone, within your rules"**. **W**
- Under the chosen box, a text **written for that area's own situation** (16 new texts: pricing, late checkout, sick attendants, invoices), instead of one late-checkout explanation. **W**
- Area title shows "· ranked 1st" instead of "headache". Guest-facing gets a service-promise hint (high-touch / self-service). **W**
- Hint: "…two to three years from now. **Pick the most you would accept.**" (the target becomes a ceiling). **W**
- **Q14 connectivity: new scenario.** Live: "A guest books a spa treatment through the chatbot." with stops "Tools work alone… / Some tools pass it on / Most tools pass it on / Tools share data and act together". Copy: "A guest books a room online and writes in the booking: “nut allergy”. Where should that note travel by itself?" with stops **"Tools stay separate / Some tools pass it on / All pass it on, through the PMS / One shared guest profile"**, a text per stop, and a five-place drawing (online booking, restaurant, spa, housekeeping, guest messaging). **L W D** (same 0/33/67/100 values, but stop 3 and 4 mean something different)

**Step 5 About your hotel**
- Lead: "Last step. Restaurant, spa and how your hotel is run decide which ideas you see; the rest goes on your summary." Restaurant and spa first. **W**
- "Class" → "Class of service". **W**
- ↓ **Hotel name (optional, for your PDF) is gone.**
- ↓ **"Other" role has no "What do you do?" field; roles no longer depend on how the hotel is run** (`rolesByStructure`).
- ↓ Rooms: up to 3,000 (live 5,000); error line "Type a whole number, for example 45."
- ↓ No "Filled in from your earlier answers" tags (profile prefill).

### 2.2 Scoring and ideas

| Item | Live (`strategy.js`, `config.js`) | Copy | Mark |
|---|---|---|---|
| Target, both lines | weights 4/3/2/1, values 0/33/67/100, cut 50 | same | — |
| Today, connected | None 0 / Some 40 / Most 80 (+20 open PMS), Most = over half | same numbers; unanswered switch = not connected | L (small) |
| Today, AI decides | best working tool per area, average of 4 | same rule, **new inputs**: "inside your software" = 33 in **each** ticked area; general assistants 0; up to five own tools at 33 each in their area; only "In daily use" counts | L |
| **Ideas** | every area takes ideas from the **overall target quadrant** | each area takes ideas from **its own quadrant** (its own level × the connectivity target). Same picks 2/2/1/0, same carry-over, same department and service sorting | **L** (changes which ideas show) |
| Idea list | 99 catalogue uses | the "Another idea" list has 98. *Correction (18 Dec 2026): lg-2 is marked removed in the readiness data on purpose, so 98 is right and nothing is missing.* | ↓ |
| Orchestrate text | "…People set the rules and review the results." | "…People set the limits beforehand and check the results afterwards, not each decision." | W |
| Quadrants | name, text, example | plus a short "mean" line each (used as the band lead) and axis tags ("AI suggests / AI decides, within limits", "Tools work alone / Tools share data") | W |

### 2.3 Results page

Order in the copy: band → today/target line → two gap bars → "ceiling" line → matrix + "What <target> means" → "How the four quadrants differ" fold → "How we placed you" fold → tinted section "How much AI in each area" (brand note, shadow AI box, AI Register list) → "AI ideas to check next" grouped by area → "Another idea in mind?" → action bar.

| Item | Live | Copy | Mark |
|---|---|---|---|
| Band lead | `S.reason()`: a personal reason sentence | the quadrant's short "mean" line (the reason moves into the per-area folds) | W |
| Numbers | **row of three number tiles** (target, today, ideas) | ⚠ tiles replaced by "Today: X → Your target: Y · n AI ideas to check" and **two gap bars** (How much AI decides / How connected), each with Today and Target markers and "Gap: n points" | D ⚠ (skill: three tiles, one giant number) |
| Reaching your target | v0.11.0 line from the timeline | ↓ missing (the copy predates v0.11.0) | ↓ |
| Ceiling | — | "Your target is a ceiling: the most AI you would accept in each area. You do not have to reach it everywhere; move up only where it pays off." + "It is two squares away from today: a first step is <quadrant>." when today and target are diagonal | W L (first-step rule is new) |
| Matrix | axis "Interconnected →" | "Connected →" | W |
| Quadrant names | plain | every quadrant name opens the comparison | D |
| Other quadrants | fold "The other three" | fold **"How the four quadrants differ"**: all four as a 2×2 grid like the map, axis tags, Today and Your target tags, "Examples made up for illustration." ⚠ tags tinted `#AEDFC2` / `#E6F5EC` | D W ⚠ |
| How we placed you | "…weighted by how much each area hurts: your biggest headache…"; "the spa booking scenario"; "best AI tool that works well there" | "…weighted by your ranking: the area ranked 1st counts 4 times, the 4th once."; "Your answer to the allergy note"; "most capable AI tool in daily use" | W |
| Per area | — | **New section "How much AI in each area"** with Change: one row per area (rank, level bar, level name) and "Your tools", each opening "Why, and what it means for you": the scenario at your level, its weight ("makes up 40% of your target"), AI in daily use there, the service promise, whether data is ready, brand approval; for tools: today's links, the open-interface note, and a CDP note at "shared profile". ⚠ section background `#F4F6F5` | W D L(texts built from answers) ⚠ |
| Brand note | same two texts | same, moved into the area section | D |
| **Shadow AI** | — | New box when staff use their own accounts: "Watch out for shadow AI" + three actions (hotel account, one-page rule, AI Register). ⚠ red `#B3261E` border and title on `#FDF3F2` | W D ⚠ |
| **AI Register list** | — | "AI already running: add it to your AI Register": own-account assistants, AI switched on without a decision, "Not sure" reminder, each own tool | W L |
| Problem line | "Is AI the answer? Your problem “…”: <verdict> · See or change" | ↓ gone | ↓ |
| Ideas | one numbered list (area, name, loop note, "Check readiness →") | grouped by area in rank order, heading "1 Commercial · Automate" (each area's own quadrant); hint "Each area’s ideas match the level you chose for it…" | D W |
| **Another idea** | — | "Another idea in mind?": a list of all ideas by department **or** "Name your own idea", then "Check readiness →" | L (needs wiring into readiness) D W |
| Action bar | PDF / Change my answers / Continue to readiness / Start again | same, "Start again" gone | ↓ |
| Opener | "Already know which AI idea to test? Go straight to the readiness check." + Continue / Start again buttons | ↓ gone; lead "…how connected your **tools** should be. You get a target, **a plan per area** and up to five AI ideas…"; time label "About 7 minutes" ⚠ | W ↓ |

### 2.4 PDF

The copy's PDF follows the new results: header line, hotel line, map, target/today numbers, ceiling line, per-area bullets, tools bullets, "Watch out" (brand, shadow AI, switched-on AI, not sure), ideas by area. **But it uses Helvetica, green only, and ends "Made by EHL SBP Group 36 for HFTP".** ⚠ Live `pdf.js` embeds Montserrat and has no HFTP. Only the **content** can be taken over; the engine, font and footer stay live.

### 2.5 Saved data and other tools

- New answers to store: `insideUse`, `insideAreas`, `insideOn`, `chatUse`, `chatAcc`, `others[]` (name, area, rate), per-system connection map. Saved v0.11 answers need a one-time migration (tools "other" → first own tool; `connSys` → the new map; ratings keep their values).
- The shared hotel profile (`tools/hub/CONTRACTS.md`) holds `aiTools: {id: works|not}`. Only the guide reads it back, so adding `inside` and own tools is safe; the contract note gets a line.
- Tests that will change: `strategy.test.mjs`, `sweep.test.mjs`, `browser/suite.cjs`, `controls.cjs`, `scenarios.cjs`, `journeys.cjs` (question numbers, step order, idea picks).

---

## 3. Design-rule conflicts and proposed fixes

| Copy | Rule | Proposed fix |
|---|---|---|
| Red shadow-AI box `#B3261E` on `#FDF3F2` | one page colour, no tints, verdicts by word + icon | white box, 2 px ink left rule, "⚠ Watch out for shadow AI" in ink |
| Grey key `#F2F3F3`, area section `#F4F6F5`, example notes `#F2F3F3` | no tinted backgrounds | white with 1 px `--line` frame / 2 px `--p` top rule |
| Quadrant axis tags `#AEDFC2` / `#E6F5EC`, hub nodes `#AEDFC2`, hub centre at 20% green | no lighter versions, no opacity | outlined tags in `--p`; connected nodes filled `--p`, others white |
| Greys `#9AA6A9` / `#9AA5A8` | neutrals only | `#55656A` or `#C9D1D3` |
| Gap bars instead of the three number tiles | results: row of three tiles, one giant number | keep the three tiles; put the two gap bars under them (they add the gap) |
| "About 3 / 7 minutes" labels | no time facts on openers | leave out (or keep live's small line on the Introduction only) |
| Helvetica PDF, "for HFTP" | Montserrat; no HFTP | live PDF engine with the new content |
