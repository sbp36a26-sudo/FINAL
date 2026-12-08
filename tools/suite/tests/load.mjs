// Loads the page scripts (plain scripts that set globals) into this node process, the way the page does: the guide's config and
// strategy, and the live readiness check's own content and rules (unchanged), then the guide's readiness wrapper. TQ: the
// readiness questions as the live tool's build makes them.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const at = p => new URL(p, import.meta.url);
for (const f of ['../src/config.js', '../src/strategy.js', '../../readiness-2-questions/src/content.js', '../../readiness-2-questions/src/logic.js', '../src/readiness.js'])
  vm.runInThisContext(readFileSync(at(f), 'utf8'), { filename: f });
const R = await import('../../readiness-2-questions/build.mjs');
const rd = p => JSON.parse(readFileSync(at('../../readiness-2-questions/data/' + p), 'utf8'));
globalThis.HG_TQ = R.tqModel(rd('usecase_questions_only.json'), rd('must-meta.json'), rd('v27-sigs.json').sigs, rd('actions_questions_only.json').actions);
