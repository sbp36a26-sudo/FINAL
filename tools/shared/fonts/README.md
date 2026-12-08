# One design for all team tools

Every tool uses the same type and colours. This folder holds the fonts; the colours live in each tool's `:root` block.

**Type.** IBM Plex Sans for text (400, 500, 600, 700), IBM Plex Sans Condensed for headings (600, 700), IBM Plex Mono for codes (400, 500). The woff2 files here are the Latin and Latin Extended subsets from @fontsource 5.3 (every European letter: ä, ø, ł, ő, č …), SIL Open Font License 1.1 (`LICENSE-OFL.txt`). `fonts.mjs` bundles them into each page, so no tool loads Google Fonts or anything else from the internet (8 Dec 2026; before, some tools loaded Google Fonts and others fell back to Arial or Segoe UI).

- Built tools call `withPlex(html)` in their `build.mjs`: readiness-2-questions (the live tool), suite, register, ai-act-guide, readiness-2, readiness-check.
- Hand-edited pages are updated with `node tools/shared/fonts/fonts.mjs tools/assessment/index.html tools/use-case-catalogue/index.html`, then `node tools/build-hub.mjs`.
- PDFs keep "Register Sans" (tools/register/fonts): jsPDF needs a TTF, and all PDFs use that one font.

**Colours.** The shared values are those in `tools/readiness-2-questions/src/style.css` (light, dark, and the dark theme switch): background #F5F4EF, panel #FFFFFF, ink #15181D, accent #1E4E8C, green #1F6F43, amber #7E5700, red #A3392A. The catalogue and the register now use them exactly; the AI Assessment keeps its own token names but the same values. Tool-specific extras stay (the suite's three section colours, the red Team colour, the register's teal).

Not updated (retired, no longer linked from the hub or the live site): `tools/readiness/`, `tools/readiness-3/`, `tools/ai-act-explorer/`.
