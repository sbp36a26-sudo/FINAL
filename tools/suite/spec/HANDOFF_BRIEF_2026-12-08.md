# Handoff brief: Hotel AI guide (HFTP tool suite)

For Claude Code, working in repo `sbp36a26-sudo/FINAL`. Written 8 Dec 2026 from the "Hotel Tools" planning project (SBP Group 36 × HFTP). It holds every decision taken so far. Read it fully before planning.

## How to read this brief

- **Agreed**: written plainly. The team decided it in interviews. Build it as written.
- **[DRAFT]**: proposed by Claude in the section drafts, not yet agreed by the team. Build it as the default, but keep it easy to change (constants, config, data files), and do not present it to the user as final.
- **OPEN**: undecided. Do not guess silently. Use the stated fallback, or ask the user.
- The team asked to be **challenged before building**. If something here looks wrong or overbuilt, say so before coding it.
- Rule of the project: **keep the tool as simple as possible.**

Source documents (Claude Docs, may be more detailed; ask the user to paste them if you need the full text):

- Strategy draft: https://claude.ai/artifact/4Ct7QRuu3MHdXsXPGkWGns
- Readiness draft: https://claude.ai/artifact/7XUAEDMfabESd6dsWo3Jrn
- Implementation draft: https://claude.ai/artifact/KhqvXk6jopeY5BjD6mUto6
- Flow chart (HTML): `workflow/tool-workflow.html` in the project files (described in section 9 below)

---

## 1. Goal and audience

- **Deliverable for HFTP** (Hospitality Financial and Technology Professionals), built by student team SBP Group 36.
- **Users**: general managers (GMs) of **independent hotels in Europe**. Europe only.
- **Problem**: GMs at independents are lost in AI noise. The tool is a clear, practical guide: how to think about AI, set a strategy, pick use cases, select one, implement it, plan a roadmap, and keep using it after go-live.
- **A tool GMs return to** with each new AI idea, and to set or shift their strategy. Not a one-off quiz.
- A new idea outside the hotel's current target quadrant triggers a warning (see 6.4 and 9).

## 2. Overall structure (agreed)

One **main flow of 3 sections** sharing **one hotel profile**, plus **one separate tool**:

1. **AI strategy**: places the hotel on a 2x2 matrix (today and target), recommends use cases.
2. **AI readiness**: evolution of today's "Do you need AI?" tool (`tools/readiness-3`). Tests chosen use cases, outputs readiness and a requirements card per use case.
3. **Implementation**: matches requirements cards to a vendor database, Best match + 2 alternatives, gaps, 90-day roadmap.
4. **Governance / AI inventory** (separate, downloadable): the hotel lists its AI use cases; the tool auto-categorises EU AI Act risk, adds vigilance points, and produces a tailored staff policy PDF plus a generic one. Builds on `tools/register` (the AI Register with AI Act labels).

Other agreed rules:

- Hotels can **start at readiness directly** (no strategy). Then nothing is prefilled and no off-strategy warning shows.
- **Build vs buy** is decided in implementation, after readiness, based on vendor fit. Most independents buy.
- **PDFs**: one per section (strategy, readiness, implementation) + one **overall summary** at the very end. The full summary appears only after all three sections.
- Strategy = **one point per hotel**, not per department.

### Repo facts (from the drafts; verify on arrival)

- `tools/readiness-3` = latest "Do you need AI?" (v3.0.1). Spec in `tools/readiness-3/spec/` (`MASTER_PROMPT.md`, `usecase_questions_v3.json`). Question strings are used **verbatim** from the JSON. A banned-term test forbids legal words (GDPR, law, EU, AI Act...). It does **not** read or write the shared profile today (readiness-2 did: name, country, type).
- `tools/register` = AI Register with AI Act labels (the governance tool's starting point).
- Shared profile: localStorage key **`hftp-hotel-profile-v1`**; contract in `tools/hub/CONTRACTS.md`. Its `model` values are `owned / managed / franchised`; readiness-3's `type` values are `independent / group / managed`. **Neither matches the 4 operating structures below.**

## 3. The matrix and quadrant names (agreed)

- **Agency** (horizontal): from *AI suggests* (a person decides) to *AI decides* (AI acts alone within limits).
- **Connectivity** (vertical): from *standalone* (one tool, one task, single-task agent) to *interconnected* (agents share data and act across PMS, POS, channel manager).
- The matrix positions the **strategy**, not recommendations. It shows **today** (small, hollow dot) and **target** (large, filled dot, the main result), with a dashed arrow between.

| | Suggest | Decide |
|---|---|---|
| **Interconnected** | **Integrate** | **Orchestrate** |
| **Standalone** | **Explore** | **Automate** |

---

## 4. Shared hotel profile

Extend `hftp-hotel-profile-v1` (or version it) so all three sections and the register read and write one object. Agreed inputs are listed in section 5. Field names are **[DRAFT]**; pick clean ones and document them in `tools/hub/CONTRACTS.md`.

- **Written by strategy**: name, country, operating structure, role, rooms band, class, location, F&B, spa, service promise, pain ranking, departments, PMS + version, other systems, connectedness, AI tools in use (+ works well), ambition sliders, connectivity slider, today and target scores and quadrants, recommended use cases.
- **Written by readiness**: chosen use cases, verdict and score per use case, hotel-wide readiness, requirement tags per use case (must / nice), G_ACT and G_LINK per use case, edits to prefilled fields.
- **Written by implementation** [DRAFT]: chosen vendor per use case, gaps, roadmap tasks, requirements changed by the GM.
- **Operating structure migration (OPEN in detail)**: new values `owner-operated / management-company / franchise / soft-brand-consortium`. Map old values sensibly (e.g. owned → owner-operated, managed → management-company, franchised → franchise; readiness-3 `independent` → owner-operated, `group` → ask again) and update every tool that reads the profile (register, AI Act guide, readiness) together.

---

## 5. Section 1: AI strategy

### 5.1 Flow and timing

About **7 minutes** (suggested target, not yet confirmed). Five steps + results, progress bar on top. Per-step times are [DRAFT].

1. Your hotel (~1.5 min)
2. What matters to you (~1 min)
3. Your systems today (~1.5 min)
4. AI you already use (~1 min)
5. Your ambition (~1.5 min)
6. Your AI strategy (results)

Fields already in the shared profile are prefilled. [DRAFT]

### 5.2 Questions (21; options agreed, wording [DRAFT])

**Step 1. Your hotel**

| # | Question | Options | Feeds |
|---|---|---|---|
| 1 | Rooms | 0-50 · 50-100 · 100-200 · 200-300 · 300+ | profile, use-case filter |
| 2 | Class | Economy · Midscale · Upscale · Luxury (class, not stars) | profile, quadrant example |
| 3 | Location | City · Resort · Rural · Airport | profile, use-case filter |
| 4 | Country | searchable list, European countries only | profile |
| 5 | Restaurant or bar? | Yes · No | drops F&B and kitchen use cases if No |
| 6 | Spa? | Yes · No | drops spa pricing if No |
| 7 | How is your hotel run? | Owner-operated · Management company · Franchise · Soft brand or consortium | brand-standards warning |
| 8 | Your role | GM · Owner · Department head · Head office · Other | profile, PDF wording |

Role options depend on structure (agreed); exact rule [DRAFT]: owner-operated shows GM, Owner, Department head, Other; management company and franchise add Head office; soft brand/consortium shows all five.

Business model = ownership/operating structure only (managed/franchise = brand standards, less freedom). No seasonality question. No star rating.

**Step 2. What matters to you**

| # | Question | Options | Feeds |
|---|---|---|---|
| 9 | Service your guests expect | 3-point: Self-service · Standard · High-touch | result text, use-case order |
| 10 | Rank areas from biggest headache to smallest | drag to order: Guest communication · Revenue & distribution · Operations & staffing · Admin & finance · Marketing | target agency weights, use-case order |
| 11 | Which departments feel it most? | tick any, no severity: Front office · Reservations · Revenue · Housekeeping · F&B · Sales & events · Marketing · HR · Finance | use-case order |

[DRAFT] Self-service hotels: guest-facing conversation-replacing use cases move up. High-touch: staff-time-freeing use cases move up; guest bots shown with a "keep a person in the loop" note.

**Step 3. Your systems today**

| # | Question | Options | Feeds |
|---|---|---|---|
| 12 | Which PMS? | searchable list **with versions** (e.g. Oracle Opera on-premise, Opera Cloud, Mews, Apaleo, Protel on-premise, Protel Air cloud) + Other + No PMS | today connectivity, readiness |
| 13 | Other systems | tick list: Channel manager · Booking engine · POS · CRM · RMS · [DRAFT] Guest messaging · Housekeeping app · Accounting | today connectivity, readiness |
| 14 | How connected? | None (we type data in twice) · Some · Most | today connectivity |

**Step 4. AI you already use**

| # | Question | Options | Feeds |
|---|---|---|---|
| 15 | Which AI tools, and do they work well? | checklist by category, then "Works well" / "Not really" each: Guest chatbot · Revenue or pricing tool · Review replies · Translation · Staff using ChatGPT or similar · Upselling · Other | today agency, readiness |

**Step 5. Your ambition** — scenario sliders, 4 stops each. Horizon "two to three years" is [DRAFT].

Agency stops (Q16-20): 1 AI drafts, we decide · 2 AI proposes, we approve with one click · 3 AI acts, we check afterwards · 4 AI acts alone within limits we set.

| # | Area | Scenario [DRAFT] |
|---|---|---|
| 16 | Guest communication | A guest asks on WhatsApp at 23:00 for a late checkout. |
| 17 | Revenue & distribution | Demand for next Saturday suddenly jumps. |
| 18 | Operations & staffing | Two room attendants call in sick at 07:00. |
| 19 | Admin & finance | 40 supplier invoices arrive at month end. |
| 20 | Marketing | A new weekend package needs promoting. |
| 21 | Connectivity | A guest books a spa treatment through the chatbot. Stops: 1 tools work alone, staff re-type it · 2 some tools pass it on · 3 most tools pass it on · 4 tools share data and act together (PMS, POS, housekeeping all updated). |

Agreed: 5 ambition sliders (one per pain area) + 1 connectivity slider.

### 5.3 Scoring rule [DRAFT, whole block]

Both axes 0-100, quadrant cut at 50. Slider stops = 0 / 33 / 67 / 100. Put all numbers in one config.

- **Target agency** = pain-rank weighted mean of the 5 area sliders: `(5·s1 + 4·s2 + 3·s3 + 2·s4 + 1·s5) / 15`, where s1 is the slider of the area ranked first.
- **Target connectivity** = connectivity slider (Q21).
- **Today connectivity** = None 0 / Some 40 / Most 80, **+20** if the PMS is a cloud PMS with an open API, capped at 100.
- **Today agency** = mean agency of AI tools marked "Works well" ("Not really" ignored; none = 0). Defaults per category: ChatGPT-style 0; Translation 33; Review replies 33; Other 33; Guest chatbot 67; Upselling 67; Revenue/pricing tool 67.
- **Quadrant**: agency ≥50 = decide side; connectivity ≥50 = interconnected side.

Worked example (use as a unit test): 80-room upscale city hotel, owner-operated, Mews, "Some" connected; ChatGPT and review replies work well, guest chatbot "Not really". Pain ranking Guest comms (stop 3), Revenue (4), Ops (2), Admin (3), Marketing (1) → target agency 968/15 = **65**, target connectivity stop 3 = **67** → **Orchestrate**. Today agency (33+0)/2 = **17**, today connectivity 40+20 = **60** → **Integrate**.

### 5.4 Results page (agreed items + [DRAFT] order)

1. Headline: "Your AI target: Orchestrate" + one plain-language reason (e.g. "Your systems already talk to each other. You want AI to act on its own in guest communication and revenue, so your target is Orchestrate.").
2. Matrix: target (large, filled) and today (small, hollow), dashed arrow, target quadrant tinted.
3. Your quadrant: **short paragraph + a hotel example** (agreed). [DRAFT] other three quadrants open on tap.
4. [DRAFT] "How we placed you": one line per score.
5. **Brand-standards warning** for management company and franchise (agreed). [DRAFT] text: "Your hotel follows brand or management standards. They may decide which systems you use and whether guest-facing AI needs approval. Check with your brand or management company before choosing a vendor." [DRAFT] lighter note for soft brand / consortium.
6. Recommended use cases (3-5), which prefill readiness.
7. Buttons: Download strategy summary (PDF) · Continue to readiness.

No big-gap warning between today and target (agreed, for now).

Quadrant texts [DRAFT wording; examples invented, to be replaced by real European cases]:

| Quadrant | Paragraph | Hotel example |
|---|---|---|
| Explore | AI helps your team write, translate and think, one tool at a time. People decide everything. Low risk, quick to start, a good way to learn what works. | A 35-room rural owner-operated hotel uses ChatGPT to draft review replies and a translation tool for guest emails. The owner reads and sends each one. |
| Automate | Single tools take over clear, repetitive tasks on their own, within limits you set. Staff step in only for exceptions. | A 60-room midscale city hotel lets its pricing tool publish rates between a set min and max, and a WhatsApp assistant answers routine questions 24/7, handing over when stuck. |
| Integrate | Your systems share data, so AI can suggest across departments. People still make the call. | A 120-room upscale resort links PMS, POS and CRM. AI suggests a personal upsell for each arrival; the front desk decides whether to offer it. |
| Orchestrate | Connected AI agents act together across your systems. People set the rules and review the results. | A 220-room city hotel: when a group cancels, AI updates the forecast, reprices, reopens channels and adjusts housekeeping rosters. The revenue manager reviews each morning. |

### 5.5 Recommended use cases [DRAFT mapping]

Rule: 2 use cases from each of the top-2 pain areas + 1 from the 3rd (5 total), all from the **target quadrant**. Drop F&B/kitchen if no restaurant, spa pricing if no spa. IDs are readiness-3 IDs.

| Pain area | Explore | Automate | Integrate | Orchestrate |
|---|---|---|---|---|
| Guest communication | gx-3, gx-1 | gx-2, res-1 | gx-4, gx-5 | fo-4, res-2 |
| Revenue & distribution | rm-4, rm-3 | rm-2, rm-9 | rm-1, res-5 | rm-5, res-3 |
| Operations & staffing | gm-6, hr-3 | hk-6, me-2 | hr-1, kc-4 | hk-4, me-1 |
| Admin & finance | gm-2, gm-3 | fa-1, pr-3 | gm-1, fa-4 | fa-3, fa-5 |
| Marketing | sm-1, sm-4 | sm-5, sm-2 | sm-3, sm-7 | res-4, res-7 |

Only these 40 of 99 use cases have a quadrant. The other 59 need one (OPEN, see 8).

### 5.6 Strategy PDF [DRAFT contents]

One A4 page: hotel profile in one line, matrix, target and today quadrants with scores, quadrant paragraph + example, plain reason, brand warning (if shown), recommended use cases, next step (readiness), date, disclaimer.

---

## 6. Section 2: AI readiness

### 6.1 What stays (agreed)

Today's readiness-3 questions, answers and scoring stay **word for word**: the five "Is this an AI problem?" questions (s1-s5; s1 or s2 No = soft stop; s3-s5 No caps at Almost ready), the 11 must-haves (m1-m11, all blockers; m2 budget and m4 connected systems also offer "Doesn't apply"), the 99 use cases in 15 departments, every use-case question and "How it works" gate (G_ACT, G_GUEST, G_PEOPLE, G_LINK, G_PAID, or use-case gates), the score formula and the five verdicts (Ready, Almost ready, Not ready, Not enough info, Soft stop). Use-case list unchanged.

### 6.2 What changes (agreed)

1. **Several use cases per check**, prefilled from strategy's recommended ones; add/remove; **no limit**, but a note not to pick too many.
2. **Shared questions asked once**: hotel details, the five AI-problem questions, the 11 must-haves.
3. **Prefilled answers from strategy are shown for checking** (nothing hidden).
4. **Off-strategy warning** appears in readiness.
5. **Readiness level and action list both per use case and hotel-wide.**
6. **Requirements card per use case** = must-haves + nice-to-haves, **adjusted by the hotel's answers**.
7. **Readiness PDF includes the requirements cards** (sendable to vendors).
8. AI-problem check is for the **GM's own ideas**, with a short note to think of all current ideas.

### 6.3 New flow

Entry: after strategy (prefilled) or straight to readiness (nothing prefilled, no warning; [DRAFT] cover line "Set your AI strategy first (7 minutes)" without forcing it).

1. About your hotel ([DRAFT] short check screen; prefilled name, country, structure, role).
2. Is this an AI problem? Same five questions. [DRAFT] note: "Think of all the AI ideas you have right now, not just one. Use cases recommended by your strategy have already passed this check." [DRAFT] answers apply only to use cases the GM adds that strategy did not recommend; continuing after a soft stop caps only those at Almost ready.
3. Must-haves: same 11, once for the hotel. [DRAFT] if a gate contradicts m2/m4 (G_PAID = needs new money, G_LINK = must connect), treat it as "Don't know yet" for that use case only, with today's contradiction note.
4. Choose your use cases: list of 99, recommended ones pre-ticked with a "Recommended" tag, counter. [DRAFT] note: "Pick as many as you like, but most hotels do best with two or three at a time. Each use case needs an owner, budget and staff time, and every extra one adds about 3 minutes of questions here."
5. Questions per use case: one block per use case, its gates first then its questions, exactly as today. [DRAFT] switcher on top with progress per use case. [DRAFT] use-case questions stay per use case even when wording repeats (only 14 of 659 texts repeat).
6. Result, then PDF.

### 6.4 Prefill map [DRAFT except row 1]

Each prefilled answer shows a "From your strategy" tag, stays editable, and edits are written back to the profile.

| Readiness answer | From strategy | Rule |
|---|---|---|
| Name, country, role, structure | Step 1 | copied (agreed) |
| Chosen use cases | recommended use cases | pre-ticked |
| G_ACT per use case | ambition slider of that use case's pain area | stop 1-2 = It suggests; 3-4 = It acts by itself |
| G_PAID | AI tools in use | Yes if a tool of that category is in use, else empty |
| G_LINK | target quadrant of the use case | Yes for Integrate/Orchestrate, else empty |
| m4 | PMS + connectedness | hint only, not an answer |
| PMS-naming tech questions | PMS | show "Your PMS: Mews" under the question |

Other must-haves are never prefilled.

### 6.5 Off-strategy warning

Shown on the use case's row in step 4 and on top of its question block. [DRAFT] text: "This use case sits in Orchestrate. Your target is Explore. You can still check it, or go back and change your ambition." Buttons: Keep it · Remove it · Change my strategy. [DRAFT] a use case's quadrant comes from the mapping, then the G_ACT answer can move it across the agency line; recheck after that answer.

### 6.6 Results page

- **Hotel-wide readiness** [DRAFT rule]: today's verdict rules on the 11 must-haves + s3-s5 only. Any must-have No = Not ready; all Yes/Doesn't apply = Ready; else Almost ready or Not enough info. Plain reason, e.g. "3 must-haves are not in place yet: budget, rules on what not to type, staff shown how it works."
- **Overview table** [DRAFT]: one row per use case with verdict, score, quadrant, off-strategy mark; Ready first.
- **Hotel-wide actions**: from must-haves and s3-s5, each once, with owner; listed first.
- **Per use case card**: today's result order (verdict, reason, sensitive-area note, top 3 actions with owner, details by area, vendor questions, all answers, how worked out, score last). [DRAFT] must-have actions left out of the per-use-case top 3 (linked instead). Requirements card under top 3.
- [DRAFT] action plan by person merges all use cases, grouped by use case.

### 6.7 Requirements cards [DRAFT rules and vocabulary]

Sources, in order:

1. **Base** from the use case's own questions: technology and gate-added questions get tags. Blocker → must-have; Important → nice-to-have; Nice-to-have (cost) → goes to implementation, not the card.
2. **Gate answers**: It acts by itself → `ctrl.limits`, `ctrl.off-switch`, `ctrl.log` (nice); It suggests → `ctrl.approve`; Guests see answers → `guest.handover`, `guest.checked-facts`; Scores people → `people.human-decision`, `people.explain` (nice); Needs no connection → drop all `int.` tags.
3. **Systems from strategy**: `int.pms` becomes the exact product (`int.pms.opera-onprem`); a system the hotel does not have moves from must to nice ("if you add one later").
4. **Profile**: country → `lang.*`; management/franchise → `brand.approved`; rooms band → `size.*`.
5. **Already in use** (G_PAID): card headed "Check your current tool against these" instead of a vendor brief.

Tag vocabulary: lowercase `group.item[.product]`. Plain words are shown; the tag in small print. Groups `int.`, `ctrl.`, `guest.`, `people.`, `data.`, `lang.`, `size.`, `brand.` are **closed lists** (new tags need a team decision); `feat.` is open.

| Tag | Plain words |
|---|---|
| `int.pms` / `int.pms.<product>` (opera-onprem, opera-cloud, mews, apaleo, protel-onprem) | Connects to your PMS / your exact PMS and version |
| `int.channel-manager`, `int.booking-engine`, `int.pos`, `int.crm`, `int.rms`, `int.accounting` | Connects to that system |
| `int.messaging` | Works in guest channels: website chat, WhatsApp, booking-site inbox |
| `ctrl.approve` | A person approves before anything happens |
| `ctrl.limits` | You set limits the tool cannot pass |
| `ctrl.off-switch` | One named person can switch it off at once |
| `ctrl.log` | Every action is recorded and can be reviewed |
| `guest.handover` | Hands a guest to staff at any time |
| `guest.checked-facts` | Answers guests only from facts the hotel has checked |
| `guest.ai-notice` | Tells guests they are talking to a computer |
| `people.human-decision` | A person makes every final decision about a person |
| `people.explain` | Shows why it scored or ranked someone |
| `data.personal-europe` | Keeps guest and staff personal data in Europe |
| `data.export` | Lets you take your data out if you leave (always, nice) |
| `lang.<code>` | Works in German, English... (country + English for guest-facing) |
| `size.<band>` | Built and priced for hotels of your size |
| `brand.approved` | Allowed by your brand or management company |
| `feat.<item>` (e.g. competitor-rates, rate-plan-sync) | A feature only this kind of tool has |

Example (rm-2 dynamic pricing, 80-room owner-operated hotel in Germany on Opera on-premise, acts by itself): **Must**: sends rates to Opera on-prem `int.pms.opera-onprem`; to channel manager `int.channel-manager`; min/max price `ctrl.limits`; off switch `ctrl.off-switch`. **Nice**: `feat.competitor-rates`, `feat.rate-plan-sync`, `ctrl.log`, `lang.de`, `size.50-100`, `data.export`. Plus "Ask the vendor" questions (answered Don't know yet or vendor-owned).

### 6.8 Readiness PDF [DRAFT order]

A4, today's footer (page n of N, disclaimer). 1) Summary page (hotel, date, target quadrant, hotel-wide readiness, overview table, hotel-wide actions). 2) One section per use case. 3) Requirements cards, one per page, each standalone (hotel line: rooms band, country, PMS; must, nice, vendor questions, tags small). 4) Next step: "Continue to implementation to compare vendors." [DRAFT] each card downloadable alone; hotel name omitted unless "Show my hotel name" is ticked.

---

## 7. Section 3: Implementation

### 7.0 Owner decisions, 10–11 Dec 2026 (AGREED; they replace 7.1–7.9 where they differ)

- **A pool, not a recommendation.** The section shows vendors the hotel could look into for each of its use cases. No "Choose this vendor", no score, no price band (no price data is collected).
- **Per use case: up to 2 best matches first, then every vendor for that use case in alphabetical order.** A best match rests only on a **checked fact with its link and date**. The first fact is "on your PMS's public partner list" (7 PMSs publish one). With no such fact, no best match is shown, and the page says why. [DRAFT] Order among the facts-qualified vendors: named a European hotel for this use case, then the page says AI, then hotel software, then covers more of the hotel's use cases, then A–Z.
- **Which use cases:** the readiness ideas, plus the strategy's suggestions, plus any of the 99 from the catalogue.
- **Vendor cards are links, not stored facts:** website, integrations, who it is for, data protection, the proof page, and the hotel's PMS partner list. All come from `data/hotel-ai/vendors.json` (the central list, see `data/hotel-ai/README.md`).
- **Filters the GM controls:** hotel software only, named a European hotel, on my PMS's partner list.
- **Covers several of your use cases:** vendors listed under 2 or more of the chosen use cases, A–Z.
- **The hotel records vendor answers in its own browser** (shortlist, the readiness check's vendor questions, notes). Nothing is sent anywhere.
- **Published inclusion rule:** a vendor is listed when a public page (its own or the press) says its product does that job. Unconfirmed leads stay out. Nobody paid to be listed. The data is a dated snapshot that HFTP maintains.
- **90-day plan** as in 7.8 (Prepare, Pilot, Run & review; max 2 pilots at once, Ready first; add the tool to the AI inventory; KPIs from the 7.8 list, otherwise "agree 1–2 measures with the vendor").

### 7.1 Agreed decisions (8 Dec 2026; see 7.0 for what changed)

- Vendor list covers **every use case**, as many vendors as possible, from own research (vendor sites, Hotel Tech Report, vendor info). **Dated snapshot**; maintenance left to HFTP.
- Vendor attributes: **use cases, integrations, size/class fit, languages, EU hosting, GDPR/AI Act info, setup time, support, price band.**
- Label **"Best match"**, never "Recommended" (no HFTP endorsement).
- A missing must-have **lowers the score; no exclusion** for now.
- Display **"Fits 5 of 6 needs"** + what is missing.
- Per use case: **Best match + 2 alternatives**, plus a list of vendors covering **several** of the hotel's use cases.
- **Side-by-side compare** of vendors.
- **Price band only in an expandable box after selecting** a vendor.
- "Consider building" only when **no vendor meets all must-haves** (team unsure; few independents can build).
- Infrastructure **gaps listed only**, no cost or effort.
- **One 90-day roadmap across all use cases**: Prepare (days 1-30), Pilot (31-60), Run & review (61-90). **Suggested KPIs per use case.** Vendor **website link only**. A roadmap step pointing to the **governance inventory**.

### 7.2 Five screens

1. Check your use cases (carried over from readiness with verdict and card).
2. Vendors per use case.
3. Compare and choose (price band opens after choosing).
4. What you need first (infrastructure gaps).
5. Your 90-day roadmap.

Reads from the profile (section 4) on one check screen the GM can correct. [DRAFT] straight-to-implementation without readiness: offer "Check your readiness first (about 15 minutes)", fallback short form (pick use cases, tick must-haves from each base card). [DRAFT] Not-ready use cases still get vendors with a note ("Your readiness check found 3 gaps... fix them in the prepare phase before a pilot"); their pilot waits. Brand warning on every vendor card for management company, franchise or soft brand: "Check with your brand or management company first: they may already have an approved tool."

### 7.3 Vendor database: separate data file

Keep vendors in **their own JSON file** (e.g. next to the readiness use-case JSON), one object per vendor product, so HFTP can update it without touching code. Format of hand-over to HFTP is OPEN (JSON in repo vs spreadsheet).

Fields (first nine agreed, rest [DRAFT]):

| Field | Holds | Format |
|---|---|---|
| `use_cases` | readiness use-case ids covered | `["rm-2","rm-3"]` |
| `capabilities` | what it does, per use case | tags `ctrl.`, `guest.`, `people.`, `data.`, `feat.` |
| `integrations` | systems it connects to, product/version where known | `int.pms.mews`, `int.channel-manager`... |
| `size_fit` | room bands | `size.0-50` ... `size.300-plus` |
| `class_fit` | classes | economy, midscale, upscale, luxury |
| `languages` | staff screens and guest-facing text | `{staff:[lang.*], guest:[lang.*]}` |
| `eu_hosting` | where personal data is stored | yes · on request · no · unknown |
| `gdpr_ai_act` | published DPA, AI Act statement, certifications | yes/no per item + links |
| `setup_time` | vendor-stated | <1 week · 1-4 weeks · 1-3 months · >3 months |
| `support` | hours, languages, channels | text + `lang.*` |
| `price_band` | typical cost for an independent | band + pricing model |
| `prerequisites` [DRAFT] | what the hotel must already have | tags, e.g. `infra.cloud-pms` |
| `id`, `name`, `website` [DRAFT] | | |
| `sources` [DRAFT] | where each fact came from | `[{url,type}]` |
| `checked_on`, `checked_by` [DRAFT] | | date + initials |

```json
{
  "id": "ratepilot",
  "name": "RatePilot (invented example)",
  "website": "https://example.com/ratepilot",
  "use_cases": ["rm-2", "rm-3"],
  "capabilities": {
    "rm-2": ["ctrl.limits", "ctrl.off-switch", "ctrl.log", "feat.competitor-rates", "data.export"],
    "rm-3": ["feat.competitor-rates"]
  },
  "integrations": ["int.pms.mews", "int.pms.apaleo", "int.pms.opera-cloud", "int.channel-manager"],
  "prerequisites": ["infra.cloud-pms", "int.channel-manager"],
  "size_fit": ["size.0-50", "size.50-100", "size.100-200"],
  "class_fit": ["midscale", "upscale"],
  "languages": {"staff": ["lang.en", "lang.de", "lang.fr"], "guest": []},
  "eu_hosting": "yes",
  "gdpr_ai_act": {"dpa": "yes", "ai_act_statement": "no", "links": ["https://example.com/ratepilot/privacy"]},
  "setup_time": "1-4 weeks",
  "support": {"text": "Weekdays 8-18 CET, chat and email", "languages": ["lang.en", "lang.de"]},
  "price_band": {"band": "€€", "model": "per room per month"},
  "sources": [{"url": "https://example.com/ratepilot", "type": "vendor site"}],
  "checked_on": "2027-01-15",
  "checked_by": "AB"
}
```

**All example vendors (RatePilot, PrixHotel, GuestLine Chat, HotelSuite AI) are invented.** Ship real vendors only from the team's research; until then use clearly marked sample data.

[DRAFT] price bands per hotel per month: € <250 · €€ 250-1,000 · €€€ 1,000-3,000 · €€€€ >3,000, plus pricing model in words. [DRAFT] "unknown" is valid for every field and never counts as met. [DRAFT] one snapshot date on every screen and PDF ("Vendor information checked between 1 and 31 January 2027. Check details with the vendor."); entries older than 12 months show "Information may be out of date".

### 7.4 Matching rule [DRAFT weights]

Per vendor per use case, compare its tags to the card:

`score = (10 × must-haves met + 3 × nice-to-haves met) / (10 × must-haves on card + 3 × nice-to-haves on card)`

- Score only orders the list; the GM never sees it as a number. Shown as "Fits 8 of 10 needs. Missing: **sends rates straight to Oracle Opera (on-premise)** (must-have), ...". Must-haves first in the Missing list.
- Exact product beats group: `int.pms.opera-onprem` is met only by that tag. A vendor with plain `int.pms` shows **Not confirmed**.
- Unknown = not met, shown separately as "Not confirmed: ... Ask the vendor."
- `size_fit`, `languages`, `eu_hosting` are compared as the card's `size.`, `lang.`, `data.personal-europe` lines; `class_fit` is tie-breaker only.
- Must-haves the hotel dropped are not counted.
- Tie-breakers: covers more of the hotel's use cases → EU hosting yes → shorter setup → class fit → alphabetical. **Price never ranks.**

Worked example (rm-2 card, 4 must + 6 nice, total weight 58): PrixHotel 4/4 + 5/6 = 95% Best match "Fits 9 of 10"; RatePilot 3/4 + 5/6 = 78%; HotelSuite AI 2/4 + 4/6 = 55%.

### 7.5 Vendor screens

- Per use case, in readiness overview order (Ready first). Card: label (Best match / Alternative), name, one-line description, fit line, Not confirmed line, facts (integrations with the hotel's own systems named, EU hosting, setup time, support languages, GDPR/AI Act info Yes/No), website link (no contact button or form), buttons Compare · Choose this vendor.
- [DRAFT] "See all 14 vendors for this use case", same sort.
- [DRAFT] a tool the hotel already uses (from strategy) is shown first as "You already use this".
- **Covers several of your use cases**: vendors covering ≥2 chosen use cases with one fit line per use case. [DRAFT] only when average fit ≥70%; note: "One vendor means one contract and one connection to your PMS, but check each use case on its own."
- **Compare**: tick 2-3 vendors from any use case. [DRAFT] rows: fit per use case; each must-have (Met / Missing / Not confirmed); each nice-to-have; your systems; size and class fit; languages; EU hosting; GDPR and AI Act info; setup time; support; what you need first; website. No price row.
- **Choose**: [DRAFT] one vendor per use case; a vendor can be chosen for several. Opens expandable "Price range": "Typical cost for a hotel your size: €€ (250-1,000 euro a month), charged per room. Prices change; ask the vendor for a quote." Unchosen use cases stay in the roadmap as "vendor not chosen yet".

### 7.6 When no vendor fits

When no vendor meets all must-haves: a "No full match" note with routes: 1) Revisit the requirement ([DRAFT] button "Make this a nice-to-have" changes the card for this use case only, re-runs matching, noted in the PDF); 2) Check what you need first (e.g. on-prem PMS without open interface); 3) Consider a custom partner or agency (OPEN). Vendor cards still show below. [DRAFT] build is never suggested when a vendor meets all must-haves.

### 7.7 What you need first (gaps)

A gap = a prerequisite tag of a chosen vendor that the profile does not show. Listed once per gap with the use cases and vendors needing it. No cost, no effort. Each gap becomes a prepare-phase task. Before choosing, the compare table shows gaps per vendor.

[DRAFT] new closed tag group `infra.`: `infra.cloud-pms`, `infra.pms-interface` (often a paid add-on from the PMS supplier), `infra.whatsapp-business`, `infra.wifi`, `infra.staff-devices`, `infra.digital-room-status`, `infra.sensors`. Prerequisites also reuse `int.` tags. Tags the profile cannot answer show as "Check: do you have a WhatsApp Business account?" Yes / No / Don't know; Yes removes it.

### 7.8 90-day roadmap

Generated from the hotel's own results. Every task names its use case and an owner from readiness.

| Phase | Tasks from |
|---|---|
| Prepare (1-30) | infrastructure gaps · readiness hotel-wide actions and open must-haves · data to prepare · one named owner per tool · KPI baseline · contract with the chosen vendor |
| Pilot (31-60) | one team, shift or channel first · staff trained · staff check output (acting tools: limits set, off switch tested) · KPIs weekly · **add the tool to the AI inventory** |
| Run & review (61-90) | full scope · KPIs vs baseline · staff feedback survey · go / adjust / stop per use case · next use case chosen (back to strategy if off-quadrant) |

Phases and governance step agreed; checkpoints and task wording [DRAFT].

[DRAFT] several use cases: prepare runs for all at once; **max 2 pilots at once** (OPEN), Ready first; a third shows as "Next round"; Not-ready use cases stay in prepare until their actions are done; no vendor chosen → first task "Choose a vendor".

Governance step: in the pilot phase each chosen tool gets "Add this tool to your AI inventory", linking to the governance tool (`tools/register`). [DRAFT] the link carries use case, vendor, G_ACT, G_GUEST, G_PEOPLE through the profile so the inventory row is prefilled. The roadmap never states a risk class itself.

Vendor contact [DRAFT]: "Contact RatePilot through their website and send them your requirements card (in your readiness PDF)."

KPIs [DRAFT list, 1-2 per use case, baseline before pilot and at day 90; full list for 99 use cases is research]:

| Use case | KPIs |
|---|---|
| rm-2 Dynamic pricing | RevPAR vs same period last year · hours a week setting prices |
| res-1 AI voice agents | share of calls answered · bookings by phone |
| res-2 Reservation emails | average reply time · share of email enquiries that book |
| gx-1 Review analysis | review score · days to spot a recurring complaint |
| gx-2 Guest chat assistant | share answered without staff · average reply time |
| gx-3 AI review replies | share answered within 48h · minutes per reply |
| sm-1 Marketing text | hours a week writing · languages published |
| hk-6 Cleaning planning | rooms cleaned per attendant hour · time until rooms ready |
| fa-1 Invoice scanning | minutes per invoice · share needing correction |
| hr-1 Staff scheduling | overtime hours a month · labour cost per occupied room |
| kc-1 Food waste | kg waste per cover |
| me-4 Room energy | kWh per occupied room |

### 7.9 PDFs [DRAFT order]

**Implementation PDF** (A4, readiness footer + snapshot date): summary page (hotel, date, target quadrant, chosen vendor per use case with fit line, snapshot date); one page per use case (Best match + 2 alternatives, Missing, Not confirmed, links, chosen vendor with price band and model, requirements the GM changed); gap list; roadmap table with KPI baseline column to fill in and the governance step; disclaimer: "Vendors are listed from public information checked on the snapshot date. HFTP and SBP Group 36 do not endorse or rank vendors beyond the fit with your answers. No vendor paid to be listed."

**Overall summary** (end of flow, 2-3 pages, for owner or management): 1) Your AI strategy (matrix, quadrant paragraph, top pain areas); 2) Your readiness (hotel-wide level, overview table, hotel-wide actions); 3) Your plan (vendors, gaps one line each, roadmap on one page, KPIs); 4) "Come back when you have a new idea" + reminder of the AI inventory. Does not repeat requirements cards or full vendor pages.

---

## 8. Governance tool (separate, agreed scope)

- Standalone download, kept on the hotel's own computer. Starts from `tools/register`.
- Hotel lists every AI tool/use case in use (one row each); auto-categorises **EU AI Act risk** (prohibited, high, limited, minimal, with reason) and adds **vigilance points** per use case.
- Outputs: **tailored staff policy PDF** built from the inventory (includes generic rules) + **generic staff policy PDF** for all hotels.
- Shared profile fills hotel details if present.
- Draft additions (from the flow chart, not agreed): a few facts per row (department, vendor, personal data used, guest-facing, who makes the final call); chosen vendor prefills a first row; a "prohibited or high-risk?" stop sign; a review loop ("did a tool or its use change?").
- Not part of the first build order below unless the user asks.

## 9. Flow chart summary (agreed decisions in the chart)

One spine through three colour bands (green strategy, blue readiness, amber implementation; brick for governance). Decisions:

- **Is it an AI problem?** (readiness entry). [DRAFT] No → "Use a simpler non-AI fix" (process change, PMS setting) instead of a dead end.
- **Does a vendor fit well enough?** Yes → buy. No → build it, or close gaps first.
- **New AI idea inside the target quadrant?** (when the GM returns after go-live) Yes → back to readiness ("Is it an AI problem?"). No → out-of-strategy warning → back to the ambition step.

Other draft additions in the chart: systems-today input in strategy, action list + gaps feeding the roadmap, hotel's vendor choice as an input to price band and roadmap.

Visual style for the suite: Montserrat; Playbook palette green #2E7D5B, blue #1F6E8C, amber #9A5B10, ink #17262B. Check the existing tools' styling and HFTP brand use in the repo first and stay consistent with it.

---

## 10. Open items (do not decide silently)

**Strategy**

1. PMS list for Europe and which have an open API/marketplace (sets the +20 bonus). Candidates: Opera on-prem/Cloud, Mews, Apaleo, Protel, Cloudbeds, RoomRaccoon, SabeeApp, Guestline, Clock PMS+.
2. Agency defaults per AI tool category (0/33/67).
3. Brand standards: what management/franchise agreements restrict; whether soft brands get a lighter note.
4. Quadrant cut and 5-4-3-2-1 weights: test 8-10 sample hotels for spread across quadrants.
5. Slider scenario wording and the 7-minute target: test with 2-3 GMs.
6. Real European hotel examples to replace invented ones.
7. Use-case → quadrant mapping review (and 59 unmapped use cases).
8. Shared profile contract update (section 4).
9. Europe scope: EU-27 only, or also EEA, Switzerland, UK.
10. Should "Not really" tools count towards today (e.g. half weight)?
11. Role options by structure.
12. Ambition horizon "two to three years".

**Readiness**

13. Must-haves say "the tool": one hotel-wide answer (agreed so far) or per-use-case exceptions?
14. AI-problem check scope: GM's own ideas only (drafted) or every chosen use case?
15. Quadrant for all 99 use cases (only 40 mapped).
16. Who tags ~113 technology questions + 6 gate questions, and where tags live (readiness JSON or a separate file the vendor DB also reads).
17. Legal-word ban: still valid now governance is separate? Affects "keeps personal data in Europe" and "GDPR and AI Act info" on vendor cards.
18. Time: ~15 min with 3 use cases (5 shared + ~3 per use case). OK, or allow several visits?
19. Versioning: new `tools/readiness-4` (today's tool untouched, as done for v3) or edit readiness-3 in place?

**Implementation**

20. Build/agency route when no vendor fits: keep, drop, or point to an HFTP partner list.
21. Should a missing connection to the hotel's own PMS ever exclude a vendor?
22. Weights 10/3, and hidden score vs shown percentage.
23. `infra.` tag group list and who tags prerequisites.
24. Already-in-use tool shown first?
25. Max pilots at once: 2 or 1?
26. Hand-over format and refresh frequency for HFTP (drives the 12-month staleness note).
27. Research: vendors (≥3 per use case, start with the 40 mapped), PMS integrations by version, EU hosting/GDPR/AI Act info, price bands vs real quotes, setup times, KPIs for all 99, disclaimer wording with HFTP, profile field names.

---

## 11. Recommended build order

Work in small, reviewable steps; keep readiness-3 working throughout.

1. **Extend the shared profile.** Add the new fields (section 4), add the 4 operating structures with a migration from old `model`/`type` values, update `tools/hub/CONTRACTS.md`, and update every tool that reads it (register, AI Act guide, readiness) in the same change.
2. **Wrap readiness in a 3-step frame.** A shell with three sections (Strategy · Readiness · Implementation) and a step indicator, profile shared across them, readiness plugged in as section 2 and still usable standalone. Decide readiness-4 vs in-place first (open item 19; recommend a new folder so readiness-3 stays intact).
3. **Build strategy.** 21 questions, scoring in one config with the worked example as a test, results page with matrix, quadrant texts, brand warning, recommended use cases, strategy PDF. Writes to the profile.
4. **Readiness changes.** Multi-use-case selection with prefill, shared questions once, prefill map, off-strategy warning, hotel-wide + per-use-case results, requirement tags and cards, readiness PDF with cards. Keep question strings verbatim and existing tests passing.
5. **Implementation.** Vendor data in a **separate JSON file** (sample data marked invented until research lands), matching rule with tests, vendor screens, compare, choose + price band, gaps, 90-day roadmap with KPIs and the governance step, implementation PDF, overall summary PDF.

Then (not yet scheduled): governance tool upgrades from section 8.

Before step 1, read the repo (`tools/readiness-3`, `tools/register`, `tools/hub/CONTRACTS.md`, existing tests and the spec folder) and confirm the repo facts in section 2. Flag anything that conflicts with this brief.
