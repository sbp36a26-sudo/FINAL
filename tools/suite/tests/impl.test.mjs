// Implementation logic (src/impl.js) on the real vendor data the build ships, plus a small invented set for the best-match rules.
//   node --test tools/suite/tests/impl.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { buildPage } from '../build.mjs';

vm.runInThisContext(readFileSync(new URL('../src/impl.js', import.meta.url), 'utf8'));
const HI = globalThis.HGImpl;
const { VEND, names, C } = buildPage();

test('every use case the guide shows has vendors; every vendor row points to a shipped vendor', () => {
  const live = Object.keys(names);
  assert.deepEqual(live.filter(u => !(VEND.u[u] || []).length), []);
  for (const [u, rows] of Object.entries(VEND.u)) {
    assert.ok(names[u], 'unknown use case ' + u);
    for (const r of rows) assert.ok(VEND.v[r[0]], u + ' ' + r[0]);
  }
});

test('the pool is A–Z, has no duplicates and carries plain links only', () => {
  for (const u of Object.keys(VEND.u)) {
    const p = HI.pool(VEND, u), n = p.map(c => c.name);
    assert.deepEqual(n, [...n].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })), u);
    assert.equal(new Set(p.map(c => c.id)).size, p.length, u);
    for (const c of p) for (const l of [c.proof, ...Object.values(c.links)].filter(Boolean)) assert.match(l, /^https?:\/\/\S+$/, c.id);
  }
});

test('no AIHA and no Wikipedia in what the page ships', () => {
  const s = JSON.stringify(VEND);
  assert.doesNotMatch(s, /wikipedia\.org/i);
  assert.doesNotMatch(s, /\bAIHA\b|AI Hospitality Alliance/i);
});

test('KPI and texts: the KPI list names real use cases', () => {
  for (const id of Object.keys(C.impl.kpi)) assert.ok(names[id], id);
});

/* best matches on an invented set */
const T = {
  v: { a: ['Alpha', 'h', '', '', { w: 'https://a.example' }], b: ['Beta', 'g', '', '', {}], c: ['Gamma', 'h', '', '', {}], d: ['Delta', 's', '', '', {}] },
  u: { 'rm-2': [['a', 'x', '', 1, ''], ['b', 'x', 'Hotel One', 1, ''], ['c', 'x', 'Hotel Two', null, ''], ['d', 'x', '', 0, '']], 'rm-1': [['c', 'y', '', 1, '']] },
  pms: { a: { mews: 'https://m/a' }, b: { mews: 'https://m/b' }, c: { mews: 'https://m/c' } },
  lists: { mews: { name: 'Mews', url: 'https://m' }, apaleo: { name: 'Apaleo', url: 'https://ap' }, 'opera-cloud': { name: 'Oracle', url: 'https://o' } }
};

test('best matches: only vendors with the checked fact, at most 2, European hotel first, then AI, then hotel software', () => {
  const b = HI.best(T, 'rm-2', 'mews', ['rm-2']);
  assert.equal(b.why, 'ok');
  assert.deepEqual(b.list.map(c => c.id), ['b', 'c']); // both name a hotel; Beta says AI
  assert.ok(!b.list.some(c => c.id === 'd'), 'Delta is not on the list');
});

test('best matches: covering more of the hotel\'s use cases breaks a tie', () => {
  const t = JSON.parse(JSON.stringify(T)); t.u['rm-2'][1][2] = ''; t.u['rm-2'][2][2] = ''; t.u['rm-2'][2][3] = 1; t.v.b[1] = 'h';
  const b = HI.best(t, 'rm-2', 'mews', ['rm-2', 'rm-1']);
  assert.equal(b.list[0].id, 'c'); // listed under rm-1 too
  assert.ok(HI.bestWhy(b.list[0], t, 'mews').some(w => /2 of your use cases/.test(w)));
});

test('best matches: the reasons for none', () => {
  assert.equal(HI.best(T, 'rm-2', '', ['rm-2']).why, 'nopms');
  assert.equal(HI.best(T, 'rm-2', 'other', ['rm-2']).why, 'nopms');
  assert.equal(HI.best(T, 'rm-2', 'opera-onprem', ['rm-2']).why, 'nolist');
  assert.equal(HI.best(T, 'rm-2', 'apaleo', ['rm-2']).why, 'notread');
  const t = JSON.parse(JSON.stringify(T)); t.pms = { a: { mews: 'https://m/a' } };
  assert.equal(HI.best(t, 'rm-1', 'mews', ['rm-1']).why, 'none');
  t.lists.mews.read = 2; // only part of the list could be read
  assert.equal(HI.best(t, 'rm-1', 'mews', ['rm-1']).why, 'partial');
  t.lists.apaleo.read = 0; // marked not read even if a fact exists
  assert.equal(HI.best(t, 'rm-2', 'apaleo', ['rm-2']).why, 'notread');
});

test('real data: read PMS lists give best matches, Oracle stays not read', () => {
  const live = Object.keys(VEND.u);
  assert.equal(VEND.lists['opera-cloud'] ? HI.best(VEND, live[0], 'opera-cloud', [live[0]]).why : 'notread', 'notread');
  for (const p of ['mews', 'apaleo', 'cloudbeds', 'guestline']) {
    assert.ok(VEND.lists[p].read > 0, p + ' read');
    assert.ok(live.some(u => HI.best(VEND, u, p, [u]).list.length), p + ' gives at least one best match');
  }
  for (const id in VEND.pms) for (const p in VEND.pms[id]) assert.match(VEND.pms[id][p], /^https:\/\//);
});

test('filters and "listed under several"', () => {
  const p = HI.pool(T, 'rm-2');
  assert.deepEqual(HI.filter(p, { hotel: true }).map(c => c.id), ['a', 'd', 'c']); // A–Z: Alpha, Delta, Gamma
  assert.deepEqual(HI.filter(p, { eu: true }).map(c => c.id), ['b', 'c']);
  assert.deepEqual(HI.filter(p, { pms: true }, 'mews').map(c => c.id), ['a', 'b', 'c']);
  assert.deepEqual(HI.several(T, ['rm-2', 'rm-1']).map(v => v.id), ['c']);
});

test('plan: ready ideas pilot first, at most 2 at once, not-ready waits; KPI or "agree measures"', () => {
  const P = HI.plan({ maxPilots: 2, hotelActs: ['Name an owner'], short: { x: ['Alpha'] }, pick: { y: 'Beta' },
    uses: [{ id: 'x', name: 'X', level: 'almost', acts: ['a1'], kpi: [] }, { id: 'y', name: 'Y', level: 'ready', acts: [], kpi: ['k'] },
      { id: 'z', name: 'Z', level: 'notready', acts: [], kpi: [] }, { id: 'w', name: 'W', level: 'ready', acts: [], kpi: [] }] });
  assert.deepEqual(P.pilots, ['y', 'w']);
  assert.deepEqual(P.next.map(n => n.u), ['X', 'Z']);
  assert.ok(/readiness/.test(P.next.find(n => n.u === 'Z').why));
  assert.equal(P.prepare[0].t, 'Name an owner');
  assert.ok(P.prepare.some(t => t.u === 'Y' && /Beta/.test(t.t)));
  assert.ok(P.prepare.some(t => t.u === 'X' && /Alpha/.test(t.t)));
  assert.ok(P.prepare.some(t => t.u === 'Y' && /: k\./.test(t.t)));
  assert.ok(P.prepare.some(t => t.u === 'W' && /agree 1 or 2 measures/.test(t.t)));
  assert.ok(P.pilot.some(t => /AI inventory/.test(t.t)));
  const g = HI.group(P.prepare); assert.equal(g[0].u, ''); assert.equal(new Set(g.map(x => x.u)).size, g.length);
});
