// v2.8.3 (coach feedback, 29 Nov 2026): a text box under role "Other" (kept, cleaned, sent as "other: <text>", shown as "Filled in by"),
// and a cover line saying a check takes two or three sittings. Nothing else changes.
// Run: R2_HTML=public/index.html node tools/readiness-2-questions/tests/v283.test.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { root, load, data, tester, finished } from './load.mjs';
const { F, C, L } = load();
const D = data();
const { ok, done } = tester('v283');
const env = { countries: C.COUNTRIES, today: '2026-11-29' };
const ctx = { self: {} }; ctx.globalThis = ctx.self; vm.runInNewContext(readFileSync(join(root, 'src/collect.js'), 'utf8'), ctx);
const K = ctx.self.R2Collect;

ok(C.VERSION === '2.8.3', 'version 2.8.3');
ok(/two or three sittings/.test(C.COVER_SITTINGS) && /GM, finance or IT/.test(C.COVER_SITTINGS) && /come back/.test(C.COVER_SITTINGS), 'cover: two or three sittings, whom to ask, come back');
ok(/two or three sittings/.test(C.COVER_SITTINGS_FILE) && /Copy saved check/.test(C.COVER_SITTINGS_FILE), 'cover without browser storage points to Copy saved check');

let s = F.reduce(F.blankStore(), 'begin', null, env).store;
const step = (st, ev, arg) => F.reduce(st, ev, arg, env);
ok(!step(s, 'hotel', { k: 'roleOther', v: 'Revenue manager' }).ok, 'role text refused unless the role is Other');
s = step(s, 'hotel', { k: 'role', v: 'other' }).store;
let r = step(s, 'hotel', { k: 'roleOther', v: 'Revenue manager' });
ok(r.ok && F.cur(r.store).hotel.roleOther === 'Revenue manager', 'role text kept under Other');
ok(F.cur(step(s, 'hotel', { k: 'roleOther', v: 'x'.repeat(80) }).store).hotel.roleOther.length === 32, 'role text cut at 32 characters');
s = r.store;
ok(F.cur(step(s, 'hotel', { k: 'role', v: 'gm' }).store).hotel.roleOther === '', 'role text cleared when another role is chosen');
ok(F.cur(step(s, 'hotel', { k: 'role', v: '' }).store).hotel.roleOther === '', 'role text cleared when the role is emptied');

// saved checks: kept for Other, dropped otherwise, junk cleaned
const base = finished(F, D, 'hr-1', { id: 'roleTest01' });
const clean = h => F.cleanRec(Object.assign({}, base, { hotel: Object.assign({}, base.hotel, h) }), env, {});
ok(clean({ role: 'other', roleOther: 'Spa director' }).hotel.roleOther === 'Spa director', 'saved Other text is kept');
ok(clean({ role: 'gm', roleOther: 'Spa director' }).hotel.roleOther === '', 'saved text without Other is dropped');
ok(clean({ role: 'other', roleOther: 42 }).hotel.roleOther === '', 'saved junk is dropped');
ok(clean({ role: 'other', roleOther: 'y'.repeat(90) }).hotel.roleOther.length === 32, 'saved text is cut at 32');

// sending: "other: <text>" fits the Sheet's 40-character column; no text → "other"
const pay = h => K.payload('result', Object.assign({}, base, { hotel: Object.assign({}, base.hotel, h) }), { step: 'result', qIds: F.QIDS, mustIds: F.MUST_IDS, tailIds: [] });
ok(pay({ role: 'other', roleOther: '  Spa director ' }).role === 'other: Spa director', 'sent as "other: <text>"');
ok(pay({ role: 'other', roleOther: 'z'.repeat(32) }).role.length <= 40, 'sent role fits 40 characters');
ok(pay({ role: 'other', roleOther: '   ' }).role === 'other' && pay({ role: 'gm', roleOther: '' }).role === 'gm', 'blank text sends "other"; other roles unchanged');
const keys = Object.keys(pay({ role: 'other', roleOther: 'a' }));
ok(JSON.stringify(keys) === JSON.stringify(['check_id', 'event', 'step', 'version', 'at', 'hotel_type', 'role', 'country', 'hotel_name', 'use_case', 'verdict', 'score', 'step2', 'must', 'answers']), 'payload columns unchanged');

// report: "Filled in by" shows the typed role
const menv = { cat: D.cat, TQ: D.tq, today: '2026-11-29' }; const m = h => L.resultModel(Object.assign({}, base, { hotel: Object.assign({}, base.hotel, h) }), menv);
try {
  ok(m({ role: 'other', roleOther: 'Spa director' }).filledBy === 'Spa director', 'Filled in by: the typed role');
  ok(m({ role: 'other', roleOther: '' }).filledBy === 'Other', 'Filled in by: Other when nothing typed');
  ok(m({ role: 'gm', roleOther: '' }).filledBy === 'General manager', 'Filled in by: other roles unchanged');
} catch (e) { ok(false, 'result model: ' + e.message); }
done();
