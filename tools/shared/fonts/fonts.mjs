// IBM Plex for every team tool, bundled in the page (no Google Fonts, nothing loaded from the internet).
// One source for all tools: the woff2 files in this folder (IBM Plex Sans 400-700, Plex Sans Condensed 600-700,
// Plex Mono 400-500; Latin and Latin Extended subsets from @fontsource 5.3, SIL Open Font License 1.1, see LICENSE-OFL.txt).
//
// In a build:   import { withPlex } from '../shared/fonts/fonts.mjs'; html = withPlex(html);
// By hand:      node tools/shared/fonts/fonts.mjs tools/assessment/index.html tools/use-case-catalogue/index.html
// withPlex puts one <style id="plex-fonts"> block at the top of <head> (replacing an earlier one) and removes
// Google Fonts <link> tags, so running it twice changes nothing.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const FACES = [['IBM Plex Sans', 'ibm-plex-sans', [400, 500, 600, 700]], ['IBM Plex Sans Condensed', 'ibm-plex-sans-condensed', [600, 700]], ['IBM Plex Mono', 'ibm-plex-mono', [400, 500]]];

let cached = '';
export function plexCss() {
  if (cached) return cached;
  const out = [];
  for (const [family, file, weights] of FACES) for (const w of weights) for (const [sub, range] of [['latin-ext', LATIN_EXT], ['latin', LATIN]]) {
    const b64 = readFileSync(join(here, `${file}-${sub}-${w}-normal.woff2`)).toString('base64');
    out.push(`@font-face{font-family:'${family}';font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64}) format('woff2');unicode-range:${range}}`);
  }
  return (cached = out.join('\n'));
}

const BLOCK = /<style id="plex-fonts">[\s\S]*?<\/style>\n?/;
const GOOGLE = /[ \t]*<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\n?/g;
export function withPlex(html) {
  const tag = '<style id="plex-fonts">/* IBM Plex, bundled: tools/shared/fonts (SIL OFL 1.1) */\n' + plexCss() + '\n</style>\n';
  html = html.replace(GOOGLE, '').replace(BLOCK, '');
  const m = /<head[^>]*>\n?/i.exec(html);
  if (!m) throw new Error('withPlex: no <head> in page');
  return html.slice(0, m.index + m[0].length) + tag + html.slice(m.index + m[0].length);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const f of process.argv.slice(2)) { writeFileSync(f, withPlex(readFileSync(f, 'utf8'))); console.log('IBM Plex bundled in ' + f); }
}

// Montserrat (The Hotel AI Guide, tools/suite; design skill hotel-ai-guide-design): 300-700, Latin and Latin Extended,
// @fontsource/montserrat 5.3.1, SIL OFL 1.1 (LICENSE-OFL-Montserrat.txt). PDFs use montserrat-pdf-*.ttf: the same font,
// cut to Latin + Latin Extended with fontTools from the upstream TTFs (github.com/JulietaUla/Montserrat).
let mcached = '';
export function montserratCss() {
  if (mcached) return mcached;
  const out = [];
  for (const w of [300, 400, 500, 600, 700]) for (const [sub, range] of [['latin-ext', LATIN_EXT], ['latin', LATIN]]) {
    const b64 = readFileSync(join(here, `montserrat-${sub}-${w}-normal.woff2`)).toString('base64');
    out.push(`@font-face{font-family:'Montserrat';font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64}) format('woff2');unicode-range:${range}}`);
  }
  return (mcached = out.join('\n'));
}
const MBLOCK = /<style id="montserrat-font">[\s\S]*?<\/style>\n?/;
export function withMontserrat(html) {
  const tag = '<style id="montserrat-font">/* Montserrat, bundled: tools/shared/fonts (SIL OFL 1.1) */\n' + montserratCss() + '\n</style>\n';
  html = html.replace(GOOGLE, '').replace(MBLOCK, '');
  const m = /<head[^>]*>\n?/i.exec(html);
  if (!m) throw new Error('withMontserrat: no <head> in page');
  return html.slice(0, m.index + m[0].length) + tag + html.slice(m.index + m[0].length);
}
