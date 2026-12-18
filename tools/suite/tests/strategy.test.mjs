// Run: node --test tools/suite/tests/strategy.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './load.mjs';
const C = globalThis.HG_CFG, S = globalThis.HGStrategy;

/* The brief's worked example (section 5.3): 80-room upscale city hotel, owner-operated, Mews, "Some" connected; ChatGPT and review
   replies work well, guest chatbot "Not really". v0.5.0: the catalogue's four areas (revenue and marketing are one area, Commercial);
   pain ranking Guest-facing, Commercial, Operational, Administrative. */
function example() {
  const a = S.blank();
  Object.assign(a, { name: 'Test', roomCount: '80', rooms: '50-100', cls: 'upscale', location: 'city', country: 'DE', fnb: 'yes', spa: 'no', structure: 'owner-operated', role: 'gm',
    service: 'standard', rank: ['guest', 'commercial', 'ops', 'admin'], rankSet: true, pms: 'mews', connected: 'some', insideUse: 'no', chatUse: 'yes', chatAcc: 'company',
    tools: { chatgpt: 'works', reviews: 'works', chatbot: 'not' }, ambition: { guest: 2, commercial: 3, ops: 1, admin: 2 }, conn: 2 });
  return a;
}

test('worked example: target 70 / 67 Orchestrate, today 8 / 60 Integrate (v0.5.0: four catalogue areas)', () => {
  const r = S.score(C, example());
  assert.deepEqual(r.target, { agency: 70, conn: 67, q: 'orchestrate' }); // (4x67 + 3x100 + 2x33 + 1x67) / 10
  assert.deepEqual(r.today, { agency: 8, conn: 60, q: 'integrate' }); // review replies 33 in Guest-facing, the other three areas 0: 33 / 4

});

test('quadrant cut at 50 on both axes', () => {
  assert.equal(S.quadrant(C, 49, 49), 'explore'); assert.equal(S.quadrant(C, 50, 49), 'automate');
  assert.equal(S.quadrant(C, 49, 50), 'integrate'); assert.equal(S.quadrant(C, 50, 50), 'orchestrate');
});

test('today connectivity capped at 100; no PMS bonus for on-premise', () => {
  const a = example(); a.connected = 'most'; a.pms = 'apaleo'; assert.equal(S.score(C, a).today.conn, 100);
  a.pms = 'opera-onprem'; assert.equal(S.score(C, a).today.conn, 80);
});

test('today by area (v0.4.0): AI in one area keeps the hotel low; a working tool never lowers the score', () => {
  const a = example(); a.tools = { pricing: 'works' }; assert.equal(S.score(C, a).today.agency, 17);
  a.tools.chatgpt = 'works'; assert.equal(S.score(C, a).today.agency, 17);           // ChatGPT (0) no longer halves it
  a.tools.upselling = 'works'; assert.equal(S.score(C, a).today.agency, 17);         // same area: the best tool counts
  a.tools.chatbot = 'works'; assert.equal(S.score(C, a).today.agency, 34);           // a second area raises it
  a.others = [{ name: 'Energy saving', area: '', rate: 'works' }]; assert.deepEqual(S.missing(C, a, 3), ['other tool 1']); // v0.12.0: an own tool needs its area
  a.others[0].area = 'ops'; assert.equal(S.missing(C, a, 3).length, 0); assert.equal(S.score(C, a).today.agency, 42);
  assert.match(S.placement(C, a, S.score(C, a))[3].t, /average of your four areas.*commercial 67, guest-facing 67, operational 33, administrative 0/);
});

test('no working AI tool = today agency 0; "Not really" ignored', () => {
  const a = example(); a.tools = { chatbot: 'not', pricing: 'not' }; assert.equal(S.score(C, a).today.agency, 0);
});

test('recommendations: 2 + 2 + 1 in pain order, each area from its own quadrant (v0.12.0, owner yes)', () => {
  const a = example(), r = S.recommend(C, a, 'orchestrate');
  // guest 67 and commercial 100 with connectivity 67: Orchestrate; operational 33: Integrate
  assert.deepEqual(r.map(x => x.id + ':' + x.q), ['fo-4:orchestrate', 'fo-2:orchestrate', 'rm-5:orchestrate', 'res-4:orchestrate', 'kc-4:integrate']);
});

test('no restaurant drops kitchen use cases and passes the pick on', () => {
  const a = example(); a.fnb = 'no'; a.rank = ['ops', 'guest', 'commercial', 'admin'];
  const r = S.recommend(C, a, 'integrate').map(x => x.id);
  assert.ok(!r.includes('kc-4')); assert.equal(r.length, 5); assert.deepEqual(r, ['pr-2', 'fo-4', 'fo-2', 'rm-5', 'res-4']);
});

test('a ticked department moves its use case first within an area (3rd area picks 1)', () => {
  const a = example(); a.depts = ['pr'];
  assert.equal(S.recommend(C, a, 'orchestrate')[4].id, 'pr-2');
  a.depts = ['res']; a.rank = ['guest', 'ops', 'commercial', 'admin'];
  assert.equal(S.recommend(C, a, 'orchestrate')[4].id, 'res-4');
});

test('high-touch marks guest bots with the loop note', () => {
  const a = example(); a.service = 'high-touch'; a.conn = 0; // guest-facing at 67 with standalone tools: Automate
  const r = S.recommend(C, a, 'automate'); assert.ok(r.find(x => x.id === 'gx-2').loop); assert.ok(!r.find(x => x.id === 'rm-2').loop);
});

test('every mapped use case id exists in the readiness data', async () => {
  const fs = await import('node:fs');
  const Q = JSON.parse(fs.readFileSync(new URL('../../readiness-2-questions/data/usecase_questions_only.json', import.meta.url)));
  const ids = new Set(Q.use_cases.filter(u => !u.removed).map(u => u.id));
  Object.values(C.mapping).forEach(m => Object.values(m).flat().forEach(id => assert.ok(ids.has(id), id)));
});

test('role options follow the structure', () => {
  assert.deepEqual(S.roleOptions(C, 'owner-operated').map(r => r[0]), ['gm', 'owner', 'dept', 'other']);
  assert.ok(S.roleOptions(C, 'franchise').some(r => r[0] === 'head-office'));
});

test('missing(): complete example has nothing missing; a head-office role is refused for owner-operated', () => {
  const a = example(); [1, 2, 3, 4, 5].forEach(s => assert.deepEqual(S.missing(C, a, s), [], 'step ' + s));
  a.role = 'head-office'; assert.ok(S.missing(C, a, 5).includes('your role'));
  a.tools = { upselling: '' }; a.chatUse = 'no'; assert.deepEqual(S.missing(C, a, 3), ['Upselling tool: used or not']);
});

test('reason names the target', () => {
  const a = example(), r = S.score(C, a);
  assert.match(S.reason(C, a, r), /Your systems already talk to each other\. You want AI to act on its own in guest-facing and commercial\. So your target is Orchestrate\./);
  assert.doesNotMatch(S.reason(C, a, r), / and [a-z ]+ and your tools/); // no run-on lists (scenario sweep, 8 Dec 2026)
});

test('profile: structure from older model/type; group asked again', () => {
  assert.equal(S.structureOf({ model: 'franchised' }), 'franchise');
  assert.equal(S.structureOf({ type: 'independent' }), 'owner-operated');
  assert.equal(S.structureOf({ type: 'group' }), '');
  assert.equal(S.structureOf({ structure: 'soft-brand-consortium', model: 'owned' }), 'soft-brand-consortium');
});

test('profile: adopt fills only empty answers; toProfile keeps other tools\' fields and fills type/model only when empty', () => {
  const a = S.blank(); a.name = 'Mine';
  const f = S.adopt(C, a, { name: 'Theirs', country: 'FR', model: 'managed', size: 'x', pms: 'mews', aiTools: { chatgpt: 'works', bogus: 'works' } });
  assert.equal(a.name, 'Mine'); assert.equal(a.country, 'FR'); assert.equal(a.structure, 'management-company'); assert.deepEqual(a.tools, { chatgpt: 'works' });
  assert.ok(!f.includes('name'));
  const e = example(), sc = S.score(C, e), p = S.toProfile(C, { size: 'x', type: 'group', reps: 3 }, e, sc, S.recommend(C, e, sc.target.q), '2026-12-08T00:00:00Z');
  assert.equal(p.size, 'x'); assert.equal(p.reps, 3); assert.equal(p.type, 'group'); assert.equal(p.model, 'owned');
  assert.equal(p.strategy.target.quadrant, 'orchestrate'); assert.equal(p.from, 'strategy'); assert.equal(p.strategy.recommended.length, 5);
});

test('v0.5.0 rooms: the exact number goes into its group (upper limits inclusive)', () => {
  const b = n => S.roomBucket(C, n);
  assert.equal(b('1'), '0-50'); assert.equal(b('50'), '0-50'); assert.equal(b('51'), '50-100'); assert.equal(b(100), '50-100');
  assert.equal(b('101'), '100-200'); assert.equal(b('300'), '200-300'); assert.equal(b('301'), '300-plus'); assert.equal(b('5000'), '300-plus');
  ['', '0', '-3', '12.5', 'abc', '5001', ' '].forEach(v => assert.equal(b(v), '', JSON.stringify(v)));
  const a = example(); a.rooms = ''; a.roomCount = ''; assert.ok(S.missing(C, a, 5).includes('number of rooms'));
});

test('v0.5.0 PMS: "Other" needs its name; the name is shown and kept in the profile', () => {
  const a = example(); a.pms = 'other'; assert.deepEqual(S.missing(C, a, 2), ['the name of your PMS']);
  a.pmsOther = '  '; assert.deepEqual(S.missing(C, a, 2), ['the name of your PMS']);
  a.pmsOther = 'Hotelkit PMS'; assert.deepEqual(S.missing(C, a, 2), []); assert.equal(S.pmsName(C, a), 'Hotelkit PMS');
  const sc = S.score(C, a), p = S.toProfile(C, {}, a, sc, [], 'x'); assert.equal(p.pmsOther, 'Hotelkit PMS'); assert.equal(p.roomCount, 80);
  const b = S.blank(); S.adopt(C, b, p); assert.equal(b.pmsOther, 'Hotelkit PMS'); assert.equal(b.roomCount, 80); assert.equal(b.rooms, '50-100');
  a.pms = 'mews'; assert.equal(S.toProfile(C, p, a, sc, [], 'y').pmsOther, undefined);
});

test('v0.5.0 areas and departments are the catalogue\'s; old answers are turned round once', () => {
  assert.deepEqual(C.areas.map(x => x[1]), ['Commercial', 'Guest-facing', 'Operational', 'Administrative']);
  assert.equal(C.departments.length, 15);
  C.departments.forEach(d => assert.ok(C.areas.some(a => a[0] === d[2]), d[0]));
  Object.entries(C.mapping).forEach(([area, m]) => Object.values(m).flat().forEach(id => assert.equal(C.departments.find(d => d[0] === id.split('-')[0])[2], area, id)));
  const a = S.blank(); Object.assign(a, { rank: ['revenue', 'guest', 'marketing', 'ops', 'admin'], rankSet: true, ambition: { guest: 1, revenue: 3, ops: 2, admin: 0, marketing: 1 },
    depts: ['sales', 'mkt', 'fin', 'hk'], systems: ['pos', 'gone'], otherArea: 'marketing' });
  S.migrate(C, a);
  assert.deepEqual(a.rank, ['commercial', 'guest', 'ops', 'admin']); assert.equal(a.rankSet, true);
  assert.deepEqual(a.ambition, { commercial: 3, guest: 1, ops: 2, admin: 0 });
  assert.deepEqual(a.depts, ['sm', 'fa', 'hk']); assert.deepEqual(a.systems, ['pos']); assert.equal(a.otherArea, 'commercial');
  const before = JSON.stringify(a); S.migrate(C, a); assert.equal(JSON.stringify(a), before); // idempotent
});

test('v0.12.0 question 6: a system not switched on counts as not connected; None / Some / Most', () => {
  const a = example(); a.systems = ['channel-manager', 'pos', 'crm', 'gds']; a.connected = '';
  assert.equal(S.connectedOf(C, a), 'none'); assert.deepEqual(S.missing(C, a, 2), []);   // never missing
  a.connSet = true; a.connSys = ['pos']; assert.equal(S.connectedOf(C, a), 'some');
  a.connSys = ['pos', 'crm']; assert.equal(S.connectedOf(C, a), 'some');                 // half is not most
  a.connSys = ['pos', 'crm', 'gds']; assert.equal(S.connectedOf(C, a), 'most');
  assert.equal(S.score(C, a).today.conn, 100);                                             // most 80 + open PMS 20
  assert.match(S.placement(C, a, S.score(C, a))[2].t, /3 of your 4 other systems pass data on by themselves: "Most"/);
  a.systems = ['pos']; assert.deepEqual(S.connSysOf(a), ['pos']); assert.equal(S.connectedOf(C, a), 'most'); // an unticked system no longer counts
  const b = example(); b.systems = ['pos']; b.connected = 'some'; assert.equal(S.connectedOf(C, b), 'some'); // an older answer counts until question 6 is touched
  b.connSet = true; assert.equal(S.connectedOf(C, b), 'none');
  const p = S.toProfile(C, {}, a, S.score(C, a), [], 'x'); assert.deepEqual(p.connectedSystems, ['pos']); assert.equal(p.connected, 'most');
  const c = S.blank(); c.systems = ['pos']; S.adopt(C, c, p); assert.deepEqual(c.connSys, ['pos']); assert.equal(c.connSet, true);
});

test('v0.12.0 ambition: four levels with a key, a text per area and level, the allergy scenario', () => {
  assert.equal(C.agencyKey.length, C.agencyStops.length); assert.equal(C.connStops.length, 4); assert.equal(C.connText.length, 4);
  C.areas.forEach(x => { assert.equal(C.scenarioLevels[x[0]].length, 4, x[0]); assert.ok(C.scenarios[x[0]], x[0]); });
  assert.match(C.connScenario, /nut allergy/); assert.match(C.agencyStops[0], /AI helps/);
});

test('v0.12.0 AI you already use: inside your software counts in each area ticked; only "In daily use" counts; old answers move once', () => {
  const a = example(); a.tools = { inside: 'works' }; a.chatUse = 'no'; a.insideUse = 'yes'; a.insideAreas = ['ops', 'admin']; a.insideOn = 'yes';
  assert.deepEqual(S.missing(C, a, 3), []); assert.equal(S.score(C, a).today.agency, 17);   // 33 + 33 over four areas
  a.tools.inside = 'not'; assert.equal(S.score(C, a).today.agency, 0);
  a.insideAreas = []; assert.deepEqual(S.missing(C, a, 3), ['which areas']);
  const o = S.blank(); Object.assign(o, { tools: { other: 'works', chatgpt: 'not' }, otherArea: 'ops' }); S.migrate(C, o);
  assert.deepEqual(o.others, [{ name: '', area: 'ops', rate: 'works' }]); assert.equal(o.chatUse, 'yes'); assert.ok(!('other' in o.tools));
  const before = JSON.stringify(o); S.migrate(C, o); assert.equal(JSON.stringify(o), before); // idempotent
});

test('v0.12.0 results texts: shadow AI, AI Register list, why per area, first step', () => {
  const a = example(); assert.equal(S.isShadow(a), false); a.chatAcc = 'both'; assert.equal(S.isShadow(a), true);
  a.insideUse = 'unsure'; a.others = [{ name: 'Energy saving', area: 'ops', rate: 'works' }];
  assert.deepEqual(S.registerList(C, a), [C.register.shadow, C.register.unsure, 'Energy saving' + C.register.own]);
  const w = S.areaWhy(C, a, 'guest', 0); assert.match(w[0], /late checkout/); assert.match(w[1], /Ranked 1st, so it makes up 40%/);
  assert.equal(S.firstStep({ today: { q: 'explore', agency: 10, conn: 10 }, target: { q: 'orchestrate', agency: 90, conn: 60 } }), 'automate');
  assert.equal(S.firstStep({ today: { q: 'explore', agency: 10, conn: 10 }, target: { q: 'integrate', agency: 10, conn: 60 } }), '');
});
