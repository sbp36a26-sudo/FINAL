/* Hotel AI data: one check that every file in the project agrees on the same ids.
   Run from anywhere:   node data/hotel-ai/check.mjs            (prints errors, warnings and counts; exit code 1 on any error)
                        node data/hotel-ai/check.mjs --write    (also rewrites use-cases.json from the catalogue page)
   Read only: it never changes a tool's own files. See README.md in this folder. */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import vm from 'vm';

const ROOT = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, ROOT), 'utf8');
const json = p => JSON.parse(read(p));

/* ---------- the sources of truth ---------- */
export function catalogue() {
  const m = read('tools/use-case-catalogue/index.html').match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('tools/use-case-catalogue/index.html: no <script id="data"> block');
  return JSON.parse(m[1]);
}
export function suiteConfig() {
  const ctx = {}; vm.runInNewContext(read('tools/suite/src/config.js'), { window: ctx, globalThis: ctx });
  return ctx.HG_CFG;
}
/* The use-case list as the catalogue holds it, plus the plain names and the removed flag of the readiness questions. */
export function useCases() {
  const C = catalogue(), Q = json('tools/readiness-2-questions/data/usecase_questions_only.json');
  const QU = Object.fromEntries(Q.use_cases.map(u => [u.id, u]));
  const out = [];
  for (const d of C.depts) d.uses.forEach((u, i) => {
    const id = d.id + '-' + (i + 1), q = QU[id] || {};
    out.push({ id, dept: d.id, department: d.name, area: d.cat, name: u.n, plainName: q.name || null, use: u.use || null, removed: !!q.removed });
  });
  return out;
}

/* ---------- the check ---------- */
export function check() {
  const E = [], W = [], S = {};
  const err = m => E.push(m), warn = m => W.push(m);
  const UC = useCases(), ids = new Set(UC.map(u => u.id)), live = new Set(UC.filter(u => !u.removed).map(u => u.id));
  S.useCases = UC.length; S.useCasesLive = live.size;

  /* 1. use-cases.json is the catalogue's list, unchanged */
  let exp; try { exp = json('data/hotel-ai/use-cases.json'); } catch { exp = null; }
  if (!exp) err('use-cases.json is missing: run node data/hotel-ai/check.mjs --write');
  else if (JSON.stringify(exp.useCases) !== JSON.stringify(UC)) err('use-cases.json is out of step with the catalogue page: run node data/hotel-ai/check.mjs --write');

  /* 2. every tool's own use-case ids exist in the catalogue */
  const Q = json('tools/readiness-2-questions/data/usecase_questions_only.json');
  const qIds = Q.use_cases.map(u => u.id);
  qIds.filter(id => !ids.has(id)).forEach(id => err('readiness questions: use case ' + id + ' is not in the catalogue'));
  [...ids].filter(id => !qIds.includes(id)).forEach(id => err('readiness questions: no entry for catalogue use case ' + id));
  const R = json('tools/register/data/uc-labels.json').uses;
  /* The register also has its own rows: m-<n> (market-research tools not in the catalogue) and "custom" (a tool not in the list). */
  const regOwn = R.filter(u => /^m-\d+$/.test(u.id) || u.id === 'custom');
  S.registerOwnRows = regOwn.length;
  R.filter(u => !regOwn.includes(u)).map(u => u.id).filter(id => !ids.has(id)).forEach(id => err('AI Register labels: use case ' + id + ' is not in the catalogue'));
  [...ids].filter(id => !R.some(u => u.id === id)).forEach(id => warn('AI Register labels: no label yet for ' + id));
  const CFG = suiteConfig(), C = catalogue();
  const cfgDepts = CFG.departments.map(d => d[0]).join(' '), catDepts = C.depts.map(d => d.id).join(' ');
  if (cfgDepts !== catDepts) err('suite config departments (' + cfgDepts + ') differ from the catalogue (' + catDepts + ')');

  /* 3. systems.json uses the guide's own system ids */
  const SY = json('data/hotel-ai/systems.json');
  const sPms = SY.pms.map(p => p.id).join(' '), cPms = CFG.pms.map(p => p[0]).join(' ');
  if (sPms !== cPms) err('systems.json PMS ids (' + sPms + ') differ from the guide (' + cPms + ')');
  const sTy = SY.types.map(p => p.id).join(' '), cTy = CFG.systems.map(p => p[0]).join(' ');
  if (sTy !== cTy) err('systems.json system types differ from the guide');
  const pmsIds = new Set(SY.pms.filter(p => p.kind === 'pms').map(p => p.id)), typeIds = new Set(SY.types.map(t => t.id));
  SY.pms.filter(p => p.kind === 'pms' && !p.partnerList).forEach(p => warn('systems.json: ' + p.name + ' has no public partner list'));

  /* 4. vendors.json */
  const V = json('data/hotel-ai/vendors.json'), vs = V.vendors;
  const seen = new Set(), names = new Map();
  const url = u => typeof u === 'string' && /^https?:\/\/[^\s]+$/.test(u);
  for (const v of vs) {
    const at = 'vendors.json ' + (v.id || v.name);
    if (!v.id || !/^[a-z0-9][a-z0-9-]*$/.test(v.id)) err(at + ': id must be lower-case letters, digits and hyphens');
    if (seen.has(v.id)) err(at + ': id used twice'); seen.add(v.id);
    for (const n of [v.name, ...(v.also || [])]) {
      const k = n.toLowerCase();
      if (names.has(k) && names.get(k) !== v.id) err(at + ': name "' + n + '" is also used by ' + names.get(k));
      names.set(k, v.id);
    }
    if (!['catalogue', 'researched', 'lead'].includes(v.status)) err(at + ': unknown status ' + v.status);
    for (const u of v.uses || []) {
      if (!ids.has(u.id)) err(at + ': use case ' + u.id + ' is not in the catalogue');
      else if (!live.has(u.id)) warn(at + ': listed under ' + u.id + ', which the guide no longer shows');
      for (const e of u.evidence || []) if (e.proof && !url(e.proof)) warn(at + ' ' + u.id + ': proof is not a plain link: ' + String(e.proof).slice(0, 60));
    }
    for (const [col, list] of Object.entries(v.links || {})) for (const l of list) if (!url(l.url)) err(at + ': bad ' + col + ' link ' + l.url);
    for (const [pid, f] of Object.entries(v.match?.pms || {})) {
      if (!pmsIds.has(pid)) err(at + ': match.pms names unknown PMS ' + pid);
      if (!f || typeof f.listed !== 'boolean' || !url(f.url) || !/^\d{4}-\d{2}-\d{2}$/.test(f.checked || '')) err(at + ': match.pms.' + pid + ' needs listed (true/false), url and checked (YYYY-MM-DD)');
    }
    for (const t of v.match?.integrates || []) if (!typeIds.has(t.type)) err(at + ': match.integrates names unknown system type ' + t.type);
    if (v.status !== 'lead' && !(v.links?.home || []).length) warn(at + ': no home page link');
  }
  /* every vendor the catalogue names is in vendors.json (by name or alias) */
  const catNames = new Set(C.cos.map(c => c.n));
  C.depts.forEach(d => d.uses.forEach(u => (u.srcs || []).forEach(s => { if (s[0] === 'c') catNames.add(s[1]); })));
  [...catNames].filter(n => !names.has(n.toLowerCase())).forEach(n => err('catalogue vendor "' + n + '" is not in vendors.json (add it, or add the name to a vendor\'s "also")'));
  /* use cases with no vendor */
  const covered = new Set(vs.filter(v => v.status !== 'lead').flatMap(v => (v.uses || []).map(u => u.id)));
  [...live].filter(id => !covered.has(id)).forEach(id => warn('use case ' + id + ' has no vendor'));

  S.vendors = vs.length; S.byStatus = vs.reduce((a, v) => (a[v.status] = (a[v.status] || 0) + 1, a), {});
  S.leads = (V.leads || []).length;
  S.withHome = vs.filter(v => (v.links?.home || []).length).length;
  S.withIntegrations = vs.filter(v => (v.links?.integrations || []).length).length;
  S.withPrivacy = vs.filter(v => (v.links?.privacy || []).length).length;
  S.withPmsFacts = vs.filter(v => Object.keys(v.match?.pms || {}).length).length;
  S.useCasesWithVendor = [...live].filter(id => covered.has(id)).length;
  return { errors: E, warnings: W, stats: S };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write')) {
    writeFileSync(new URL('data/hotel-ai/use-cases.json', ROOT), JSON.stringify({
      meta: { name: 'Use cases (read-only copy)', source: 'tools/use-case-catalogue/index.html (the master) and tools/readiness-2-questions/data/usecase_questions_only.json (plain names, removed flag)',
        note: 'Generated by node data/hotel-ai/check.mjs --write. Do not edit by hand: change the catalogue, then regenerate.' },
      useCases: useCases() }, null, 1) + '\n');
    console.log('use-cases.json written');
  }
  const r = check();
  r.errors.forEach(e => console.log('ERROR  ' + e));
  if (process.argv.includes('--all')) r.warnings.forEach(w => console.log('warn   ' + w));
  else if (r.warnings.length) console.log(r.warnings.length + ' warnings (show them with --all)');
  console.log(JSON.stringify(r.stats));
  console.log(r.errors.length ? r.errors.length + ' errors' : 'OK: all files agree');
  process.exit(r.errors.length ? 1 : 0);
}
