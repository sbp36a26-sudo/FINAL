/* Run: node --test data/hotel-ai/tests/check.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { check, useCases } from '../check.mjs';

const V = JSON.parse(readFileSync(new URL('../vendors.json', import.meta.url), 'utf8'));
const SY = JSON.parse(readFileSync(new URL('../systems.json', import.meta.url), 'utf8'));

test('all project files agree (no errors)', () => {
  const r = check();
  assert.deepEqual(r.errors, []);
});

test('use cases: 99 in the catalogue, ids <dept>-<n>', () => {
  const U = useCases();
  assert.equal(U.length, 99);
  for (const u of U) assert.match(u.id, /^[a-z]{2,3}-\d+$/);
});

test('every live use case has at least one vendor that is not only a lead', () => {
  const live = useCases().filter(u => !u.removed).map(u => u.id);
  const covered = new Set(V.vendors.filter(v => v.status !== 'lead').flatMap(v => v.uses.map(u => u.id)));
  assert.deepEqual(live.filter(id => !covered.has(id)), []);
});

test('no AIHA and no Wikipedia anywhere in the central data', () => {
  for (const f of ['vendors.json', 'systems.json', 'use-cases.json']) {
    const d = JSON.parse(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
    delete d.meta;                                   // the header states the rule itself
    const s = JSON.stringify(d);
    assert.doesNotMatch(s, /wikipedia\.org/i, f);
    assert.doesNotMatch(s, /\bAIHA\b|AI Hospitality Alliance/i, f);
  }
});

test('every evidence row says where it came from; every proof is one link', () => {
  for (const v of V.vendors) for (const u of v.uses) for (const e of u.evidence) {
    assert.ok(['catalogue', 'grok', 'own', 'team'].includes(e.from), v.id + ' ' + u.id);
    if (e.proof) assert.match(e.proof, /^https?:\/\/\S+$/, v.id + ' ' + u.id);
  }
});

test('match facts start empty: nothing is claimed before it is checked', () => {
  for (const v of V.vendors) {
    for (const [, f] of Object.entries(v.match.pms)) assert.ok(f.url && f.checked, v.id);
    if (v.hq) assert.equal(typeof v.hq.checked, 'boolean', v.id);
  }
});

test('systems: every real PMS has a partner list, or a gap that says why not', () => {
  for (const p of SY.pms.filter(p => p.kind === 'pms')) assert.ok(p.partnerList || p.gap, p.id);
});
