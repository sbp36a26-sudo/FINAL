// Loads the page scripts (plain scripts that set globals) into this node process, the way the page does.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
for (const f of ['config.js', 'strategy.js']) vm.runInThisContext(readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), { filename: f });
