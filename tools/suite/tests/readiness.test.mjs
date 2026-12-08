// Run: node --test tools/suite/tests/readiness.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './load.mjs';
const R = globalThis.HGReady, L = globalThis.R2Logic, TQ = globalThis.HG_TQ, CFG = globalThis.HG_CFG;
const allQ = v => Object.fromEntries(L.QIDS.map(id => [id, id === 'q1' ? (v === 'y' ? 'n' : v) : v]));
const allA = v => Object.fromEntries(L.MUST_IDS.map(id => [id, v]));
const allT = (ids, v) => Object.fromEntries(ids.flatMap(id => L.useQs(TQ, id).map(q => [q.id, v])));

test('each idea scores exactly as the live tool scores one check', () => {
  const r = R.blank(); r.uses = ['rm-2', 'gx-3']; r.Q = allQ('y'); r.A = allA('y'); r.T = allT(['rm-2'], 'y');
  for (const id of r.uses) {
    const live = L.evaluate({ Q: r.Q, A: r.A, By: {}, T: r.T, TBy: {}, use: id, dept: id.split('-')[0] }, TQ);
    const ev = R.evalIdea(r, id, TQ); assert.equal(ev.level, live.level, id); assert.equal(ev.pct, live.pct, id);
  }
  assert.equal(R.evalIdea(r, 'rm-2', TQ).level, 'ready');
  assert.notEqual(R.evalIdea(r, 'gx-3', TQ).level, 'ready'); // its own questions unanswered
});

test('answers of one idea never count for another', () => {
  const r = R.blank(); r.uses = ['rm-2', 'rm-3']; r.Q = allQ('y'); r.A = allA('y'); r.T = allT(['rm-2'], 'n');
  assert.equal(R.progress(r, 'rm-3', TQ).done, 0); assert.equal(R.progress(r, 'rm-2', TQ).done, R.progress(r, 'rm-2', TQ).n);
});

test('hotel-wide: a must-have at No = Not ready; all Yes = Ready; actions list open must-haves once', () => {
  const r = R.blank(); r.Q = allQ('y'); r.A = allA('y');
  assert.equal(R.hotel(r, TQ).level, 'ready'); assert.equal(R.hotelActions(R.hotel(r, TQ)).length, 0);
  r.A.m2 = 'n'; const h = R.hotel(r, TQ); assert.equal(h.level, 'notready'); assert.deepEqual(R.hotelActions(h).map(a => a.key), ['m2']);
});

test('idea actions leave the must-haves out', () => {
  const r = R.blank(); r.uses = ['rm-2']; r.Q = allQ('y'); r.A = allA('n'); r.T = allT(['rm-2'], 'n');
  const acts = R.ideaActions(R.evalIdea(r, 'rm-2', TQ)); assert.ok(acts.length > 0 && acts.every(a => !a.must));
});

test('question 1 Yes (fixed rules do it): soft stop, top verdict capped at Almost ready', () => {
  const r = R.blank(); r.uses = ['rm-2']; r.Q = allQ('y'); r.Q.q1 = 'y'; r.A = allA('y'); r.T = allT(['rm-2'], 'y');
  assert.ok(R.stopped(r)); assert.equal(R.evalIdea(r, 'rm-2', TQ).level, 'almost'); assert.equal(R.hotel(r, TQ).level, 'almost');
});

test('overview: best verdict first', () => {
  const r = R.blank(); r.uses = ['gx-3', 'rm-2']; r.Q = allQ('y'); r.A = allA('y'); r.T = allT(['rm-2'], 'y');
  assert.deepEqual(R.overview(r, TQ).map(x => x.id), ['rm-2', 'gx-3']);
});

test('off-strategy: mapped idea in another quadrant is flagged; unmapped ideas are not', () => {
  assert.equal(R.quadrantOf(CFG, 'rm-2'), 'automate');
  assert.equal(R.offStrategy(CFG, 'rm-2', 'explore'), 'automate');
  assert.equal(R.offStrategy(CFG, 'rm-2', 'automate'), '');
  assert.equal(R.offStrategy(CFG, 'it-1', 'explore'), '');
  assert.equal(R.offStrategy(CFG, 'rm-2', ''), '');
});

test('step checks: ideas, five questions, must-haves', () => {
  const r = R.blank(); assert.equal(R.missing(r, 1).length, 1);
  assert.equal(R.missing(r, 2).length, 5); r.Q = allQ('u'); assert.equal(R.missing(r, 2).length, 0);
  assert.equal(R.missing(r, 3).length, 10); r.A = allA('k'); assert.equal(R.missing(r, 3).length, 0);
});
