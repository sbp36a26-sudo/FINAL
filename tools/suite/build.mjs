// Builds the Hotel AI guide (tools/suite) into one self-contained page: public/index.html, served by GitHub Pages at /FINAL/suite/.
// Inlines src/ (config, strategy logic, PDF, app, style), jsPDF (tools/assessment/lib) and the "Register Sans" font
// (tools/register/fonts, SIL OFL 1.1), and the use-case names of the live readiness check (tools/readiness-2-questions/data,
// read at build time, never copied by hand). No CDN, no external font or script.
//   node tools/suite/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { withMontserrat } from '../shared/fonts/fonts.mjs'; // Montserrat bundled in the page (design skill: Montserrat only)
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { catalogueModel, tqModel } from '../readiness-2-questions/build.mjs';
import { check as checkData } from '../../data/hotel-ai/check.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const read = p => readFileSync(join(here, p), 'utf8');

/* v0.8.0: the implementation section's vendor pool, from the central list data/hotel-ai/vendors.json and systems.json (never copied
   by hand). The build stops when the central check finds an error. Only what a vendor card shows is shipped:
   v[id] = [name, kind (h hotel software, s AI start-up, g general business tool, '' unknown), head office, ownership note,
            {w website, i integrations, f who it is for, p data protection}]
   u[use] = [[vendor id, what it does, European hotel named, page says AI (1, 0 or null), proof link], ...]
   pms[vendor id] = { pms id: partner page }  (checked facts only)  ·  lists[pms id] = { name, url, checked, read: 0 not read | 1 read in full | 2 read in part } */
const NOT_A_HOTEL = /^(no |none|customer quotes|not on page|–|-)/i;
/* Research notes that do not name a European hotel (logos only, unnamed, outside Europe, a vendor's count): not shown as one. */
const NOT_NAMED = /not named|unnamed|names none|does not|no european|logo|indirect|vendor (claim|says)|more than|\d\+|not the |treat|mentioned, not|apac|dubai|bali|not about|only a restaurant|page says|organisations claimed|^switzerland/i;
function cleanWhat(t) {
  return String(t || '').replace(/\.\.\./g, '…').split(/(?<=[.;])\s+/).filter(x => !/already (listed|in)|catalogue|\(note:|your .* list|input line/i.test(x)).join(' ').trim();
}
function cleanHotel(t) {
  t = String(t || '').trim().replace(/^yes:\s*/i, ''); if (!t || NOT_A_HOTEL.test(t) || NOT_NAMED.test(t)) return '';
  t = t.split(/;|\. /)[0].replace(/^case study\s*/i, '').replace(/[:,]?\s*\(?"[^"]*"?\)?/g, '')   // quoted page text and vendor figures are left to the proof page
    .replace(/\s*\([^()]*(%|figure|testimonial|case study|release|teaser|story|same url|named|see )[^()]*\)?/gi, '').replace(/ (is|are) named.*$| named as .*$|, incl$/i, '')
    .replace(/,? (case study|testimonials?|customer story)\b.*$| named on the home page.*$| is a named .*$|, quote from .*$|, rollout across .*$/i, '');
  return t.replace(/\s*\([^()]*https?:[^()]*\)/g, '').replace(/\s*[-–]?\s*https?:\/\/[^\s)]+/g, '').replace(/\(([^()]*)\)/g, (m, x) => /same url|source|page|http/i.test(x) ? '' : m).replace(/\s+/g, ' ').replace(/[\s,;:.-]+$/, '').trim();
}
export function vendorModel(live) {
  const r = checkData();
  if (r.errors.length) throw new Error('data/hotel-ai check failed (run node data/hotel-ai/check.mjs):\n  ' + r.errors.join('\n  '));
  const V = JSON.parse(read('../../data/hotel-ai/vendors.json')), SY = JSON.parse(read('../../data/hotel-ai/systems.json'));
  const KIND = { 'hospitality-software': 'h', 'ai-startup': 's', 'general-tech': 'g' }, RANK = { grok: 0, catalogue: 1, own: 2, team: 0 };
  const first = l => (l && l[0] && l[0].url) || '';
  const out = { v: {}, u: {}, pms: {}, lists: {} };
  for (const v of V.vendors) {
    if (v.status === 'lead') continue;
    const uses = v.uses.filter(u => live[u.id]);
    if (!uses.length) continue;
    out.v[v.id] = [v.name, v.hotelSpecific === false ? 'g' : KIND[v.type] || (v.status === 'researched' ? 'h' : ''), v.hq ? v.hq.country : '', v.owner ? v.owner.note : '',
      { w: first(v.links.home), i: first(v.links.integrations), f: first(v.links.whoFor), p: first(v.links.privacy) }];
    for (const u of uses) {
      const ev = u.evidence.slice().sort((a, b) => RANK[a.from] - RANK[b.from]);
      const what = ev.map(e => cleanWhat(e.what)).find(Boolean) || '';
      const hotel = ev.map(e => cleanHotel(e.euHotel)).find(Boolean) || '';
      const ai = ev.some(e => e.aiStated === true) ? 1 : ev.some(e => e.aiStated === false) ? 0 : null;
      const proof = (ev.find(e => e.proof) || {}).proof || '';
      (out.u[u.id] = out.u[u.id] || []).push([v.id, what, hotel, ai, proof]);
    }
    const pf = Object.entries(v.match && v.match.pms || {}).filter(([, f]) => f.listed);
    if (pf.length) out.pms[v.id] = Object.fromEntries(pf.map(([k, f]) => [k, f.url]));
  }
  for (const p of SY.pms) if (p.kind === 'pms' && p.partnerList) out.lists[p.id] = { name: p.name, url: p.partnerList.url, checked: p.listRead ? p.listRead.checked : p.checkedOn, read: p.listRead ? (p.listRead.complete ? 1 : 2) : 0 };
  out.snap = V.meta.updated;
  return out;
}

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
  const VEND = vendorModel(names);
  // v0.13.0 (team copy 18 Dec 2026): the team's readiness data (short names, descriptions, vendor questions, question edits).
  // The build stops when it names an idea or a question the readiness check does not have.
  const TEAM = JSON.parse(read('data/readiness-team.json')); delete TEAM._about; delete TEAM.changes;
  const qids = new Set(Object.values(TQ.uses).flatMap(u => u.qs.map(q => q.id)));
  const QE = TEAM.qedit, badQ = [...Object.keys(TEAM.vendorq), ...Object.keys(QE.vextra), ...Object.keys(QE.txt), ...Object.keys(QE.who), ...Object.keys(QE.roleq)].filter(id => !qids.has(id));
  const badU = [...Object.keys(TEAM.names), ...Object.keys(TEAM.cards)].filter(id => !names[id]), missU = Object.keys(names).filter(id => !TEAM.names[id] || !TEAM.cards[id]);
  if (badQ.length || badU.length || missU.length) throw new Error('data/readiness-team.json: unknown question ids ' + badQ.join(' ') + ' · unknown ideas ' + badU.join(' ') + ' · ideas without a short name or description ' + missU.join(' '));
  const data = `<script type="application/json" id="hg-data">${json({ names, depts })}</script>\n<script type="application/json" id="hg-tq">${json(TQ)}</script>\n<script type="application/json" id="hg-vend">${json(VEND)}</script>\n<script type="application/json" id="hg-rteam">${json(TEAM)}</script>`;
  const font = { regular: readFileSync(join(here, '../shared/fonts/montserrat-pdf-regular.ttf')).toString('base64'), bold: readFileSync(join(here, '../shared/fonts/montserrat-pdf-bold.ttf')).toString('base64') };
  const fontBlock = `<script type="application/json" id="hg-font">${JSON.stringify(font)}</script>`;
  const safe = x => x.replace(/<\/script/gi, '<\\/script');
  const pub = 'window.HG_PUBLIC = ' + json({ readinessUrl: '../' }) + '; // the readiness check lives one folder up on GitHub Pages';
  const logo = readFileSync(join(here, 'assets/logo.svg'), 'utf8').trim().replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true" focusable="false"');
  const pubLogo = pub + '\nwindow.HG_LOGO = ' + json(logo) + '; // design v0.9: the five-circle logo (assets/logo.svg)';
  let html = read('src/page.html');
  for (const [mark, text] of [['/*__STYLE__*/', read('src/style.css')], ['<!--__DATA__-->', data + '\n' + fontBlock], ['/*__JSPDF__*/', safe(read('../assessment/lib/jspdf.umd.min.js'))],
    ['/*__PUBLIC__*/', pubLogo], ['/*__CONFIG__*/', safe(read('src/config.js'))], ['/*__STRATEGY__*/', safe(read('src/strategy.js'))], ['/*__RCONTENT__*/', safe(read('../readiness-2-questions/src/content.js'))], ['/*__RLOGIC__*/', safe(read('../readiness-2-questions/src/logic.js'))], ['/*__READY__*/', safe(read('src/readiness.js'))], ['/*__IMPL__*/', safe(read('src/impl.js'))], ['/*__TIMELINE__*/', safe(read('src/timeline.js'))], ['/*__PDF__*/', safe(read('src/pdf.js'))], ['/*__APP__*/', safe(read('src/app.js'))], ['/*__VERSION__*/', C.version]]) {
    if (!html.includes(mark)) throw new Error('src/page.html: missing ' + mark);
    html = html.replace(mark, () => text);
  }
  return { html, C, names, VEND };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { html, names } = buildPage();
  mkdirSync(join(here, 'public'), { recursive: true });
  writeFileSync(join(here, 'public/index.html'), withMontserrat(html));
  console.log('wrote tools/suite/public/index.html', Math.round(html.length / 1024) + ' KB ·', Object.keys(names).length, 'use-case names');
}
