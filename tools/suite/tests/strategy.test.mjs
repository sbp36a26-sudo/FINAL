// Run: node --test tools/suite/tests/strategy.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './load.mjs';
const C = globalThis.HG_CFG, S = globalThis.HGStrategy;

/* The brief's worked example (section 5.3): 80-room upscale city hotel, owner-operated, Mews, "Some" connected; ChatGPT and review
   replies work well, guest chatbot "Not really". Pain ranking guest (stop 3), revenue (4), ops (2), admin (3), marketing (1). */
function example() {
  const a = S.blank();
  Object.assign(a, { name: 'Test', rooms: '50-100', cls: 'upscale', location: 'city', country: 'DE', fnb: 'yes', spa: 'no', structure: 'owner-operated', role: 'gm',
    service: 'standard', rank: ['guest', 'revenue', 'ops', 'admin', 'marketing'], rankSet: true, pms: 'mews', connected: 'some',
    tools: { chatgpt: 'works', reviews: 'works', chatbot: 'not' }, ambition: { guest: 2, revenue: 3, ops: 1, admin: 2, marketing: 0 }, conn: 2 });
  return a;
}

test('worked example: target 65 / 67 Orchestrate, today 7 / 60 Integrate (v0.4.0: today by area)', () => {
  const r = S.score(C, example());
  assert.deepEqual(r.target, { agency: 65, conn: 67, q: 'orchestrate' });
  assert.deepEqual(r.today, { agency: 7, conn: 60, q: 'integrate' }); // review replies 33 in marketing, the other four areas 0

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
  const a = example(); a.tools = { pricing: 'works' }; assert.equal(S.score(C, a).today.agency, 13);
  a.tools.chatgpt = 'works'; assert.equal(S.score(C, a).today.agency, 13);           // ChatGPT (0) no longer halves it
  a.tools.upselling = 'works'; assert.equal(S.score(C, a).today.agency, 13);         // same area: the best tool counts
  a.tools.chatbot = 'works'; assert.equal(S.score(C, a).today.agency, 27);           // a second area raises it
  a.tools.other = 'works'; assert.ok(S.missing(C, a, 4).length === 1);               // "Other" needs its area
  a.otherArea = 'ops'; assert.equal(S.missing(C, a, 4).length, 0); assert.equal(S.score(C, a).today.agency, 33);
  assert.match(S.placement(C, a, S.score(C, a))[3].t, /guest communication 67, revenue 67, operations 33, admin 0, marketing 0/);
});

test('no working AI tool = today agency 0; "Not really" ignored', () => {
  const a = example(); a.tools = { chatbot: 'not', pricing: 'not' }; assert.equal(S.score(C, a).today.agency, 0);
});

test('recommendations: 2 + 2 + 1 from the target quadrant in pain order', () => {
  const a = example(), r = S.recommend(C, a, 'orchestrate');
  assert.deepEqual(r.map(x => x.id), ['fo-4', 'res-2', 'rm-5', 'res-3', 'hk-4']);
});

test('no restaurant drops kitchen use cases and passes the pick on', () => {
  const a = example(); a.fnb = 'no'; a.rank = ['ops', 'guest', 'revenue', 'admin', 'marketing'];
  const r = S.recommend(C, a, 'integrate').map(x => x.id);
  assert.ok(!r.includes('kc-4')); assert.equal(r.length, 5); assert.deepEqual(r, ['hr-1', 'gx-4', 'gx-5', 'rm-1', 'res-5']);
});

test('a ticked department moves its use case first within an area (3rd area picks 1)', () => {
  const a = example(); a.depts = ['hk'];
  assert.equal(S.recommend(C, a, 'orchestrate')[4].id, 'hk-4');
  a.depts = ['res']; a.rank = ['guest', 'ops', 'revenue', 'admin', 'marketing'];
  assert.equal(S.recommend(C, a, 'orchestrate')[4].id, 'res-3');
});

test('high-touch marks guest bots with the loop note', () => {
  const a = example(); a.service = 'high-touch';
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
  a.role = 'head-office'; assert.ok(S.missing(C, a, 1).includes('your role'));
  a.tools = { upselling: '' }; assert.deepEqual(S.missing(C, a, 4), ['Upselling']);
});

test('reason names the target', () => {
  const a = example(), r = S.score(C, a);
  assert.match(S.reason(C, a, r), /Your systems already talk to each other\. You want AI to act on its own in guest communication and revenue\. So your target is Orchestrate\./);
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
