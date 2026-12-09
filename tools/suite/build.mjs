// Builds the Hotel AI guide (tools/suite) into one self-contained page: public/index.html, served by GitHub Pages at /FINAL/suite/.
// Inlines src/ (config, strategy logic, PDF, app, style), jsPDF (tools/assessment/lib) and the "Register Sans" font
// (tools/register/fonts, SIL OFL 1.1), and the use-case names of the live readiness check (tools/readiness-2-questions/data,
// read at build time, never copied by hand). No CDN, no external font or script.
//   node tools/suite/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { withPlex } from '../shared/fonts/fonts.mjs'; // IBM Plex bundled in the page (one source for all tools)
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { catalogueModel, tqModel } from '../readiness-2-questions/build.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const read = p => readFileSync(join(here, p), 'utf8');

export function buildPage() {
  const ctx = {}; vm.runInNewContext(read('src/config.js'), { window: ctx, globalThis: ctx });
  const C = ctx.HG_CFG;
  const Q = JSON.parse(read('../readiness-2-questions/data/usecase_questions_only.json'));
  const names = Object.fromEntries(Q.use_cases.filter(u => !u.removed).map(u => [u.id, u.name]));
  const RQ = p => JSON.parse(read('../readiness-2-questions/data/' + p));
  const TQ = tqModel(Q, RQ('must-meta.json'), RQ('v27-sigs.json').sigs, RQ('actions_questions_only.json').actions);
  const cat = catalogueModel(read('../use-case-catalogue/index.html'), Q);
  const depts = cat.depts.map(d => ({ id: d.id, name: d.name, uses: d.uses.map(u => u.id) }));
  // v0.5.0 (team): the strategy's areas and departments must be the catalogue's, same ids, names and order.
  const want = { areas: cat.cats.map(c => [C.areaOfCatalogue[c.name], c.name, c.line].join('|')), depts: cat.depts.map(d => [d.id, d.name, C.areaOfCatalogue[d.cat]].join('|')) };
  const have = { areas: C.areas.map(x => x.join('|')), depts: C.departments.map(x => x.join('|')) };
  for (const k of ['areas', 'depts']) if (JSON.stringify(want[k]) !== JSON.stringify(have[k]))
    throw new Error('config.js ' + k + ' differ from the use-case catalogue:\n  catalogue: ' + want[k].join(' ; ') + '\n  config:    ' + have[k].join(' ; '));
  const badArea = [...C.systems, ...C.aiTools.filter(t => t[3])].filter(x => !C.areas.some(a => a[0] === (x[3] ?? x[2])));
  if (badArea.length) throw new Error('config.js: systems or tools with an unknown area: ' + badArea.map(x => x[0]).join(' '));
  const mapped = Object.values(C.mapping).flatMap(m => Object.values(m).flat());
  const bad = mapped.filter(id => !names[id]);
  if (bad.length) throw new Error('config.js mapping names use cases the readiness check does not have: ' + bad.join(' '));
  const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const data = `<script type="application/json" id="hg-data">${json({ names, depts })}</script>\n<script type="application/json" id="hg-tq">${json(TQ)}</script>`;
  const font = { regular: readFileSync(join(here, '../register/fonts/rs-regular.ttf')).toString('base64'), bold: readFileSync(join(here, '../register/fonts/rs-bold.ttf')).toString('base64') };
  const fontBlock = `<script type="application/json" id="hg-font">${JSON.stringify(font)}</script>`;
  const safe = x => x.replace(/<\/script/gi, '<\\/script');
  const pub = 'window.HG_PUBLIC = ' + json({ readinessUrl: '../' }) + '; // the readiness check lives one folder up on GitHub Pages';
  let html = read('src/page.html');
  for (const [mark, text] of [['/*__STYLE__*/', read('src/style.css')], ['<!--__DATA__-->', data + '\n' + fontBlock], ['/*__JSPDF__*/', safe(read('../assessment/lib/jspdf.umd.min.js'))],
    ['/*__PUBLIC__*/', pub], ['/*__CONFIG__*/', safe(read('src/config.js'))], ['/*__STRATEGY__*/', safe(read('src/strategy.js'))], ['/*__RCONTENT__*/', safe(read('../readiness-2-questions/src/content.js'))], ['/*__RLOGIC__*/', safe(read('../readiness-2-questions/src/logic.js'))], ['/*__READY__*/', safe(read('src/readiness.js'))], ['/*__PDF__*/', safe(read('src/pdf.js'))], ['/*__APP__*/', safe(read('src/app.js'))], ['/*__VERSION__*/', C.version]]) {
    if (!html.includes(mark)) throw new Error('src/page.html: missing ' + mark);
    html = html.replace(mark, () => text);
  }
  return { html, C, names };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { html, names } = buildPage();
  mkdirSync(join(here, 'public'), { recursive: true });
  writeFileSync(join(here, 'public/index.html'), withPlex(html));
  console.log('wrote tools/suite/public/index.html', Math.round(html.length / 1024) + ' KB ·', Object.keys(names).length, 'use-case names');
}
