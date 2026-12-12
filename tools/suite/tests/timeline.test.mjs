// The timeline (src/timeline.js) with the times in config.js.
//   node --test tools/suite/tests/timeline.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

for (const f of ['../src/config.js', '../src/timeline.js']) vm.runInThisContext(readFileSync(new URL(f, import.meta.url), 'utf8'));
const TL = globalThis.HGTimeline, T = globalThis.HG_CFG.timeline;
const NOW = new Date(2026, 11, 12); // 12 Dec 2026
const allYes = Object.fromEntries(Object.keys(T.must).map(k => [k, 'y']));
const gr = o => TL.getReady(Object.assign({ T, done: true, A: allYes, PD: {}, ideaOpen: false, vendor: true, brand: false, now: NOW }, o));

test('get ready: nothing open is 0; the longest open item counts, not the sum', () => {
  assert.deepEqual(gr({}), [0, 0]);
  assert.deepEqual(gr({ vendor: false }), [1, 3]);
  assert.deepEqual(gr({ A: Object.assign({}, allYes, { m2: 'n', m3: 'n' }) }), [1, 3]);
  assert.deepEqual(gr({ A: Object.assign({}, allYes, { m8: 'n', m10: 'pl' }) }), [0, 1]);
  assert.deepEqual(gr({ ideaOpen: true }), [1, 2]);
  const allNo = Object.fromEntries(Object.keys(T.must).map(k => [k, 'n']));
  assert.deepEqual(gr({ A: allNo, vendor: false, ideaOpen: true }), [1, 3]); // capped at 3
});

test('get ready: a "Done by" month replaces its item and may go past the cap', () => {
  assert.equal(TL.monthsUntil('2027-04', NOW), 4);
  assert.equal(TL.monthsUntil('2026-12', NOW), 0);
  assert.equal(TL.monthsUntil('2026-06', NOW), 0);
  assert.equal(TL.monthsUntil('', NOW), null);
  assert.deepEqual(gr({ A: Object.assign({}, allYes, { m6: 'pl' }), PD: { m6: '2027-06' } }), [6, 6]);
  assert.deepEqual(gr({ A: Object.assign({}, allYes, { m6: 'pl', m2: 'n' }), PD: { m6: '2027-01' } }), [1, 3]);
  assert.deepEqual(gr({ A: Object.assign({}, allYes, { m6: 'pl' }) }), [1, 2]); // planned without a month: its range
});

test('get ready: readiness not checked, and brand approval', () => {
  assert.deepEqual(gr({ done: false, A: {} }), [0, 3]);
  assert.deepEqual(gr({ done: false, A: {}, vendor: false }), [1, 3]);
  assert.deepEqual(gr({ brand: true }), [1, 2]);
});

test('set-up by tool type; no connected systems adds a month', () => {
  assert.deepEqual(TL.setup(T, 'gx-2', false), [0, 1]);
  assert.deepEqual(TL.setup(T, 'rm-2', false), [1, 3]);
  assert.deepEqual(TL.setup(T, 'me-4', false), [2, 4]);
  assert.deepEqual(TL.setup(T, 'hk-6', false), [1, 3]);
  assert.deepEqual(TL.setup(T, 'own', true), [2, 4]);
});

test('the prototype example: 4 ideas, 2 pilots at once', () => {
  const ideas = [
    { id: 'gx-2', name: 'Chat', level: 'ready', g: [0, 0], s: [0, 1] },
    { id: 'rm-2', name: 'Pricing', level: 'almost', g: [1, 3], s: [1, 3] },
    { id: 'hr-1', name: 'Scheduling', level: 'almost', g: [1, 2], s: [1, 3] },
    { id: 'me-4', name: 'Energy', level: 'notready', g: [4, 4], s: [2, 4] }
  ];
  const m = TL.build(T, ideas, 2);
  assert.deepEqual(m.rows.map(r => [r.lo.end, r.hi.end]), [[4, 7], [6, 12], [8, 13], [11, 19]]);
  assert.deepEqual(m.rows.map(r => [r.lo.wait, r.hi.wait]), [[0, 0], [0, 0], [2, 2], [1, 5]]);
  assert.deepEqual(m.end, [11, 19]);
  assert.equal(m.first.id, 'gx-2');
  assert.equal(TL.span(m.end[0], m.end[1]), '1 to 1¾ years');
});

test('pilots never overlap beyond the limit, and nothing ends before it starts', () => {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let n = 0; n < 300; n++) {
    const ideas = Array.from({ length: 1 + Math.floor(rnd() * 6) }, (_, i) => {
      const g0 = Math.floor(rnd() * 4), s0 = Math.floor(rnd() * 3);
      return { id: 'x' + i, name: 'x' + i, level: '', g: [g0, g0 + Math.floor(rnd() * 3)], s: [s0, s0 + Math.floor(rnd() * 3)] };
    });
    for (const k of ['lo', 'hi']) {
      const rows = TL.build(T, ideas, 2).rows.map(r => r[k]);
      rows.forEach(r => { assert.ok(r.wait >= 0 && r.start >= r.ready && r.end > r.pilEnd); });
      for (let t = 0; t < 40; t += 0.5) assert.ok(rows.filter(r => r.start <= t && t < r.pilEnd).length <= 2);
    }
    const m = TL.build(T, ideas, 2);
    m.rows.forEach(r => assert.ok(r.hi.end >= r.lo.end));
  }
});

test('words: ranges and spans', () => {
  assert.equal(TL.range(2, 3.5), '2–3½');
  assert.equal(TL.range(3, 3), '3');
  assert.equal(TL.range(0.25, 1), '¼–1');
  assert.equal(TL.span(4, 7), '4 to 7 months');
  assert.equal(TL.span(9, 15), '9 months to 1¼ years');
  assert.equal(TL.span(12, 24), '1 to 2 years');
});

test('every source row has a range and a source; every set-up id is a group', () => {
  T.sources.forEach(r => { assert.equal(r.length, 3); assert.ok(r[1] && r[2]); });
  Object.values(T.setupOf).forEach(g => assert.ok(T.setup[g]));
});
