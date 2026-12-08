# Hotel AI guide (`tools/suite/`), v0.1.0

The new main flow for HFTP: **1 AI strategy → 2 AI readiness → 3 Implementation**, sharing one hotel profile. Built from the
handoff brief of the "Hotel tools" planning project (`spec/HANDOFF_BRIEF_2026-12-08.md`; read it first).

Live (after a push to `main`): https://sbp36a26-sudo.github.io/FINAL/suite/. The readiness check stays at https://sbp36a26-sudo.github.io/FINAL/, unchanged.

## What v0.1.0 holds (build steps 1–3 of the brief, owner choice 8 Dec 2026)

| Part | State |
|---|---|
| Shell | Three sections in the header (green strategy, blue readiness, amber implementation) |
| 1 AI strategy | Built in full: 21 questions in 5 steps, scoring, results page (headline, reason, matrix, quadrant text and example, the other three, "How we placed you", brand warning, 3–5 recommended use cases), one-page PDF |
| 2 AI readiness | Built on the **live tool** (`tools/readiness-2-questions`, v2.8.3; owner choice 8 Dec 2026, not readiness-3). The section lists the strategy's ideas, each linking to `../#use=<id>`, which opens the live check with that idea chosen; name and country carry over through the profile. Several ideas per check, prefill and requirements cards are the next round. |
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
| `tests/strategy.test.mjs` | `node --test tools/suite/tests/strategy.test.mjs` (14 tests, incl. the brief's worked example: target 65/67 Orchestrate, today 17/60 Integrate) |
| `tests/browser/suite.cjs` | `node tools/suite/tests/browser/suite.cjs` (27 checks, served as Pages serves it; `SHOTS=<dir>` for screenshots) |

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

## Still open (from the brief, section 10)

Strategy 1–12 stand (PMS list, agency defaults, brand-standards wording, cut and weights to test on 8–10 sample hotels, scenario wording and the 7-minute target with 2–3 GMs, **real European hotel examples** (the four are invented and say so), quadrants for the other 59 use cases, Europe scope, "Not really" weight, roles by structure, horizon). Readiness 13–19 and implementation 20–27 apply to the next rounds.
