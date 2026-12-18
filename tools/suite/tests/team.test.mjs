// v0.13.0 (team copy 18 Dec 2026, owner yes): the team's readiness edits and "Differs per AI idea".
// Run: node --test tools/suite/tests/team.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './load.mjs';
const R = globalThis.HGReady, L = globalThis.R2Logic, RC = globalThis.R2Content, TQ0 = globalThis.HG_TQ;
const E = JSON.parse(readFileSync(new URL('../data/readiness-team.json', import.meta.url), 'utf8'));
const TQ = JSON.parse(JSON.stringify(TQ0)); const X = R.applyTeam(TQ, RC, E);
const allA = v => Object.fromEntries(L.MUST_IDS.map(id => [id, v]));
const allT = (ids, v) => Object.fromEntries(ids.flatMap(id => L.useQs(TQ, id).map(q => [q.id, v])));

test('vendor questions leave the check: not scored, asked before you sign', () => {
  const moved = Object.keys(E.vendorq).length + Object.keys(E.qedit.vextra).length, before = Object.values(TQ0.uses).reduce((n, u) => n + u.qs.length, 0), after = Object.values(TQ.uses).reduce((n, u) => n + u.qs.length, 0);
  assert.equal(moved, 61); assert.equal(before - after, 61);
  assert.equal(Object.values(X.VQ).reduce((n, l) => n + l.length, 0), 61);
  for (const id of Object.keys(E.vendorq)) assert.ok(!Object.values(TQ.uses).some(u => u.qs.some(q => q.id === id)), id);
  assert.ok(X.VQ['rm-1'].some(q => /^Can you confirm in writing that your tool receives new bookings/.test(q)));
  assert.equal(R.applyTeam(TQ, RC, E), X, 'applied once');
});
test('every idea keeps questions of its own, all with a named person', () => {
  for (const [id, u] of Object.entries(TQ.uses)) { assert.ok(u.qs.length > 0, id); for (const q of u.qs) assert.ok(q.whoLabel && !/desk staff/i.test(q.q), q.id); }
  assert.equal(TQ.uses['fo-1'].qs.find(q => q.id === 'fo-1.r1').q, E.qedit.txt['fo-1.r1'].q);
});
test('must-haves: team names and wording, same ids', () => {
  const M = Object.fromEntries(RC.MUSTS.map(m => [m.id, m]));
  assert.equal(M.m1.name, 'An owner responsible for it'); assert.equal(M.m3.name, 'An agreed target to measure success'); assert.equal(M.m8.q, E.qedit.must.m8.q);
  assert.deepEqual(RC.MUSTS.map(m => m.id), L.MUST_IDS);
});
test('Differs per AI idea: each idea scored with its own answer; the hotel takes the best once all are answered', () => {
  const r = R.blank(); r.uses = ['rm-1', 'rm-2']; r.A = allA('y'); r.T = allT(r.uses, 'y'); r.A.m2 = 'd';
  assert.deepEqual(R.missing(r, 3), [L.MUST.m2.name], 'one answer per idea needed');
  r.AI = { 'rm-1': { m2: 'y' } };
  assert.deepEqual(R.missing(r, 3), [L.MUST.m2.name]);
  assert.equal(R.hotel(r, TQ).items.find(i => i.key === 'm2').state, 'unknown');
  r.AI['rm-2'] = { m2: 'n' };
  assert.deepEqual(R.missing(r, 3), []);
  assert.equal(R.evalIdea(r, 'rm-1', TQ).level, 'ready'); assert.equal(R.evalIdea(r, 'rm-2', TQ).level, 'notready');
  assert.equal(R.hotel(r, TQ).items.find(i => i.key === 'm2').state, 'yes', 'hotel line: the best answer');
  const h = R.hotel(r, TQ); assert.equal(R.hotelActions(h, r).length, 0, 'a differing must-have is not a hotel-wide action');
  assert.deepEqual(R.ideaActions(R.evalIdea(r, 'rm-2', TQ), r).filter(a => a.must).map(a => a.key), ['m2'], 'its gap shows under that idea');
});
test('without "Differs", scoring is unchanged', () => {
  const r = R.blank(); r.uses = ['rm-1']; r.A = allA('y'); r.T = allT(r.uses, 'y'); r.AI = { 'rm-1': { m2: 'n' } };
  assert.equal(R.evalIdea(r, 'rm-1', TQ).level, 'ready');
});
