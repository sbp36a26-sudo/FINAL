// Logic sweep: 500 random hotels through the strategy and readiness rules, checking properties that must always hold.
// Run: node --test tools/suite/tests/sweep.test.mjs   (SWEEP_N=2000 for more)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './load.mjs';
const S = globalThis.HGStrategy, C = globalThis.HG_CFG, R = globalThis.HGReady, L = globalThis.R2Logic, TQ = globalThis.HG_TQ;
const N = +process.env.SWEEP_N || 500;
let seed = 2026; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ids = l => l.map(x => x[0]);
const USES = Object.keys(TQ.uses), ORDER = { noinfo: -1, notready: 0, almost: 1, ready: 2 };
const better = { n: 'pl', pl: 'y', k: 'pl' };

function hotel() {
  const st = pick(ids(C.structures));
  const a = Object.assign(S.blank(), { name: 'H', roomCount: String(1 + Math.floor(rnd() * 600)), rooms: '', cls: pick(ids(C.classes)), location: pick(ids(C.locations)), country: pick(Object.keys(C.countries)),
    fnb: pick(['yes', 'no']), spa: pick(['yes', 'no']), structure: st, role: pick(C.rolesByStructure[st]), service: pick(ids(C.service)), rank: shuffle(ids(C.areas)), rankSet: true,
    depts: shuffle(ids(C.departments)).slice(0, Math.floor(rnd() * 4)), pms: pick(ids(C.pms)), systems: shuffle(ids(C.systems)).slice(0, 3), connected: pick(ids(C.connected)), conn: Math.floor(rnd() * 4) });
  if (a.role === 'other') a.roleOther = 'IT';
  a.rooms = S.roomBucket(C, a.roomCount); if (a.pms === 'other') a.pmsOther = 'Some PMS';
  a.insideUse = pick(['yes', 'no', 'unsure']); if (a.insideUse === 'yes') { a.insideAreas = shuffle(ids(C.areas)).slice(0, 1 + Math.floor(rnd() * 2)); a.insideOn = pick(['yes', 'no']); }
  a.chatUse = pick(['yes', 'no']); if (a.chatUse === 'yes') a.chatAcc = pick(['company', 'personal', 'both']);
  if (rnd() < 0.3) a.others = [{ name: 'Own tool', area: pick(ids(C.areas)), rate: pick(['works', 'not']) }];
  shuffle(C.jobTools.slice()).slice(0, Math.floor(rnd() * 4)).forEach(t => { a.tools[t] = pick(['works', 'not']); }); if (a.insideUse === 'yes') a.tools.inside = pick(['works', 'not']); if (a.chatUse === 'yes') a.tools.chatgpt = pick(['works', 'not']);
  ids(C.areas).forEach(x => { a.ambition[x] = Math.floor(rnd() * 4); });
  return a;
}
function check(r) {
  const uses = shuffle(USES).slice(0, 1 + Math.floor(rnd() * 5)), mood = pick(['y', 'mix', 'k']);
  const ans = () => mood === 'y' ? pick(['y', 'y', 'y', 'pl']) : mood === 'k' ? pick(['k', 'y']) : pick(['y', 'pl', 'n', 'k']);
  r.uses = uses; L.MUST_IDS.forEach(m => { r.A[m] = ans(); });
  uses.forEach(u => L.useQs(TQ, u).forEach(q => { if (rnd() > 0.15) r.T[q.id] = ans(); }));
  if (rnd() < 0.4) { r.own = { name: 'Own idea', Q: {} }; L.QIDS.forEach(q => { r.own.Q[q] = q === 'q1' ? pick(['n', 'u']) : pick(['y', 'pl', 'n', 'u']); }); r.uses.push('own'); }
  return r;
}
const problems = [];
const note = (i, what, d) => { if (problems.length < 400) problems.push(`#${i} ${what}: ${d}`); };

test(`strategy: ${N} random hotels`, () => {
  for (let i = 0; i < N; i++) {
    const a = hotel(), sc = S.score(C, a), recs = S.recommend(C, a, sc.target.q);
    // every recommendation from its own area's quadrant (v0.12.0: level × connectivity per area), allowed for this hotel, no duplicates, 5 picks unless the quadrant runs out
    recs.forEach(x => { if (!C.quadrants[x.q]) note(i, 'unknown quadrant', x.q); if ((C.mapping[x.area][x.q] || []).indexOf(x.id) < 0) note(i, 'recommendation outside its area quadrant', x.id); });
    if (new Set(recs.map(x => x.id)).size !== recs.length) note(i, 'duplicate recommendation', recs.map(x => x.id));
    if (a.fnb === 'no' && recs.some(x => /^(fb|kc)-/.test(x.id))) note(i, 'F&B idea without restaurant', recs.map(x => x.id));
    if (a.spa === 'no' && recs.some(x => x.id === 'rm-8')) note(i, 'spa idea without spa', '');
    if (recs.length < 3) note(i, 'fewer than 3 recommendations', sc.target.q + ' ' + recs.map(x => x.id));
    recs.forEach(x => { if (!TQ.uses[x.id]) note(i, 'recommended idea has no readiness questions', x.id); });
    // the headline sentence agrees with the numbers
    const why = S.reason(C, a, sc);
    if ((sc.target.agency >= C.cut) !== /act on its own/.test(why)) note(i, 'reason sentence contradicts target agency', sc.target.agency + ' / ' + why);
    if (!why.endsWith(C.quadrants[sc.target.q].name + '.')) note(i, 'reason sentence names another quadrant', why);
    // raising one ambition never lowers the target; a working AI tool never lowers today
    const area = pick(ids(C.areas)); if (a.ambition[area] < 3) { const b = structuredClone(a); b.ambition[area]++; if (S.score(C, b).target.agency < sc.target.agency) note(i, 'more ambition lowered the target', area); }
    { const t = pick(C.jobTools); if (a.tools[t] !== 'works') { const b = structuredClone(a); b.tools[t] = 'works'; if (S.score(C, b).today.agency < S.score(C, Object.assign(structuredClone(a), { otherArea: b.otherArea })).today.agency) note(i, 'a working tool lowered today', t); } }
    if (a.conn < 3) { const b = structuredClone(a); b.conn++; if (S.score(C, b).target.conn < sc.target.conn) note(i, 'more connectivity lowered the target', ''); }
    // the profile round-trip: a blank answer set adopts back what the profile keeps
    const p = S.toProfile(C, { type: 'independent' }, a, sc, recs, 'now'), b = S.blank(); S.adopt(C, b, p);
    for (const k of ['country', 'structure', 'role', 'rooms', 'cls', 'location', 'fnb', 'spa', 'pms', 'connected']) if (b[k] !== a[k]) note(i, 'profile round-trip lost ' + k, a[k] + ' -> ' + b[k]);
    if (p.type !== 'independent') note(i, 'profile overwrote type', p.type);
    for (let s = 1; s <= 5; s++) if (S.missing(C, a, s).length) note(i, 'complete answers reported missing on step ' + s, S.missing(C, a, s));
  }
  assert.deepEqual(problems.filter(p => !/fewer than 3/.test(p)), []);
});

test(`readiness: ${N} random checks`, () => {
  const p0 = problems.length;
  for (let i = 0; i < N; i++) {
    const r = check(R.blank()), h = R.hotel(r, TQ), rows = R.overview(r, TQ);
    rows.forEach(x => {
      const ev = x.ev;
      if (ev.pct != null && !(ev.pct >= 0 && ev.pct <= 100)) note(i, 'score out of range', x.id + ' ' + ev.pct);
      if (ev.level !== 'noinfo' && ev.pct == null) note(i, 'verdict without score', x.id);
      if (x.id !== 'own') { const live = L.evaluate({ Q: {}, A: r.A, By: {}, T: r.T, TBy: {}, use: x.id, dept: x.id.split('-')[0] }, TQ); if (live.level !== ev.level || live.pct !== ev.pct) note(i, 'differs from the live tool', x.id); }
      if (x.id === 'own' && ev.level === 'ready') note(i, 'own idea reached the top verdict', '');
      if (h.must.anyNo && ev.level !== 'notready' && ev.level !== 'noinfo') note(i, 'a must-have is No but the idea is ' + ev.level, x.id);
      if (ev.level === 'ready' && R.ideaActions(ev).length && ev.tail.yes * 2 < ev.tail.known) note(i, 'Ready with fewer than half Yes', x.id);
      if (!/^[A-Z]/.test(ev.reason || 'X') || /undefined|NaN|null|step 2/i.test((ev.reason || '') + (ev.box || '') + (x.id === 'own' ? R.ownLine(ev) : ''))) {
        if (x.id === 'own' || !/step 2/i.test(ev.reason)) note(i, 'odd reason text', x.id + ': ' + ev.reason + ' | ' + ev.box);
      }
      // improving one answer never makes the verdict worse
      const qs = L.useQs(TQ, x.id).map(q => ['T', q.id]).concat(L.MUST_IDS.map(m => ['A', m]));
      const [box, id] = pick(qs.length ? qs : [['A', 'm1']]);
      const cur = r[box][id] || 'k';
      if (better[cur]) {
        const r2 = structuredClone(r); r2[box][id] = better[cur];
        const ev2 = R.evalIdea(r2, x.id, TQ);
        if (ORDER[ev2.level] < ORDER[ev.level]) note(i, 'a better answer made the verdict worse', `${x.id} ${id} ${cur}->${better[cur]}: ${ev.level} -> ${ev2.level}`);
        if (ev.pct != null && ev2.pct != null && ev2.pct < ev.pct) note(i, 'a better answer lowered the score', `${x.id} ${id}: ${ev.pct} -> ${ev2.pct}`);
      }
    });
    for (let k = 1; k < rows.length; k++) if (R.ORDER[rows[k].ev.level] < R.ORDER[rows[k - 1].ev.level]) note(i, 'overview not sorted', '');
    const prof = R.toProfile(r, TQ, 'now');
    if (prof.uses.length !== r.uses.length || prof.uses.some(u => !prof.perUse[u])) note(i, 'profile misses an idea', '');
    if (h.level === 'ready' && R.hotelActions(h).length) note(i, 'hotel Ready with open must-haves', R.hotelActions(h).map(x => x.key));
    if (h.level !== 'ready' && h.level !== 'noinfo' && !R.hotelActions(h).length && !h.held.length) note(i, 'hotel not ready but no action', h.level + ' ' + h.reason);
  }
  if (problems.length) console.log(problems.join('\n'));
  assert.deepEqual(problems.slice(p0), []);
});
