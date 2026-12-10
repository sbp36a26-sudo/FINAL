// Run: node --test tools/suite/tests/readiness.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './load.mjs';
const R = globalThis.HGReady, L = globalThis.R2Logic, TQ = globalThis.HG_TQ, CFG = globalThis.HG_CFG;
const allQ = v => Object.fromEntries(L.QIDS.map(id => [id, id === 'q1' ? (v === 'y' ? 'n' : v) : v]));
const allA = v => Object.fromEntries(L.MUST_IDS.map(id => [id, v]));
const allT = (ids, v) => Object.fromEntries(ids.flatMap(id => L.useQs(TQ, id).map(q => [q.id, v])));

test('each catalogue idea scores exactly as the live tool scores one check (no five-question answers)', () => {
  const r = R.blank(); r.uses = ['rm-2', 'gx-3']; r.A = allA('y'); r.T = allT(['rm-2'], 'y');
  for (const id of r.uses) {
    const live = L.evaluate({ Q: {}, A: r.A, By: {}, T: r.T, TBy: {}, use: id, dept: id.split('-')[0] }, TQ);
    const ev = R.evalIdea(r, id, TQ); assert.equal(ev.level, live.level, id); assert.equal(ev.pct, live.pct, id);
  }
  assert.equal(R.evalIdea(r, 'rm-2', TQ).level, 'ready');
  assert.notEqual(R.evalIdea(r, 'gx-3', TQ).level, 'ready'); // its own questions unanswered
});

test('answers of one idea never count for another', () => {
  const r = R.blank(); r.uses = ['rm-2', 'rm-3']; r.A = allA('y'); r.T = allT(['rm-2'], 'n');
  assert.equal(R.progress(r, 'rm-3', TQ).done, 0); assert.equal(R.progress(r, 'rm-2', TQ).done, R.progress(r, 'rm-2', TQ).n);
});

test('hotel-wide: a must-have at No = Not ready; all Yes = Ready; actions list open must-haves once', () => {
  const r = R.blank(); r.A = allA('y');
  assert.equal(R.hotel(r, TQ).level, 'ready'); assert.equal(R.hotelActions(R.hotel(r, TQ)).length, 0);
  r.A.m2 = 'n'; const h = R.hotel(r, TQ); assert.equal(h.level, 'notready'); assert.deepEqual(R.hotelActions(h).map(a => a.key), ['m2']);
});

test('idea actions leave the must-haves out', () => {
  const r = R.blank(); r.uses = ['rm-2']; r.A = allA('n'); r.T = allT(['rm-2'], 'n');
  const acts = R.ideaActions(R.evalIdea(r, 'rm-2', TQ)); assert.ok(acts.length > 0 && acts.every(a => !a.must));
});

test('own idea (v0.7.0): needs a name only; scored on the must-haves alone, or with the answers from the start', () => {
  const r = R.blank(); assert.ok(!R.ownReady(r)); assert.deepEqual(R.ownMissing(r), ['a name for your idea']);
  r.own.name = 'Sort supplier invoices'; assert.ok(R.ownReady(r)); assert.equal(R.ownMissing(r).length, 0);
  r.uses = ['own']; r.A = allA('y'); const ev = R.evalIdea(r, 'own', TQ); assert.equal(ev.level, 'almost'); assert.equal(ev.carried.length, 0);
  r.own.Q = { q1: 'y' }; assert.ok(R.stopped(r)); assert.ok(!R.ownReady(r));
  r.own = { name: 'x', Q: { q1: 'n' }, from: 'start' }; assert.equal(R.ownOf(r).from, 'start');
});

test('own idea scores as the live tool scores "None of these fits": best verdict Almost ready, own words', () => {
  const r = R.blank(); r.uses = ['own']; r.own = { name: 'Sort supplier invoices', Q: allQ('y') }; r.A = allA('y');
  const live = L.evaluate({ Q: r.own.Q, A: r.A, By: {}, T: {}, TBy: {}, use: 'none', dept: '' }, TQ);
  const ev = R.evalIdea(r, 'own', TQ); assert.equal(ev.level, live.level); assert.equal(ev.level, 'almost'); assert.equal(ev.pct, live.pct);
  assert.ok(!/use case was chosen|step 2/i.test(ev.box + ev.reason), ev.box + ' / ' + ev.reason);
  r.own.Q.q2 = 'n'; assert.match(R.ownLine(R.evalIdea(r, 'own', TQ)), /Your answers suggest/);
  assert.equal(R.progress(r, 'own', TQ).n, 0);
});

test('own idea answers never touch the catalogue ideas or the hotel', () => {
  const r = R.blank(); r.uses = ['rm-2', 'own']; r.own = { name: 'x', Q: allQ('n') }; r.A = allA('y'); r.T = allT(['rm-2'], 'y');
  assert.equal(R.evalIdea(r, 'rm-2', TQ).level, 'ready'); assert.equal(R.hotel(r, TQ).level, 'ready');
});

test('overview: best verdict first', () => {
  const r = R.blank(); r.uses = ['gx-3', 'rm-2']; r.A = allA('y'); r.T = allT(['rm-2'], 'y');
  assert.deepEqual(R.overview(r, TQ).map(x => x.id), ['rm-2', 'gx-3']);
});

test('off-strategy: mapped idea in another quadrant is flagged; unmapped ideas are not', () => {
  assert.equal(R.quadrantOf(CFG, 'rm-2'), 'automate');
  assert.equal(R.offStrategy(CFG, 'rm-2', 'explore'), 'automate');
  assert.equal(R.offStrategy(CFG, 'rm-2', 'automate'), '');
  assert.equal(R.offStrategy(CFG, 'it-1', 'explore'), '');
  assert.equal(R.offStrategy(CFG, 'rm-2', ''), '');
});

test('step checks: ideas, must-haves', () => {
  const r = R.blank(); assert.equal(R.missing(r, 1).length, 1);
  assert.equal(R.missing(r, 3).length, 10); r.A = allA('k'); assert.equal(R.missing(r, 3).length, 0);
});
