// Browser test for "Is AI the answer?" (v0.14.0, team request I-1 and I-2).
// I-1: all 32 Yes/No combinations of the five questions give the right first line of the verdict.
// I-2: a state saved by v0.12.2 to v0.13.0 (no `qfix`) has its wrongly saved answers to questions 2 to 5 cleared once.
// Run: node tools/suite/tests/browser/intro.cjs
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const file = path.join(__dirname, '../../public/index.html');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { if (q.url.split('?')[0] !== '/suite/') { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': 'text/html' }); fs.createReadStream(file).pipe(r); });
const KEY = 'hftp-hotel-guide-v1';
// What the first line of the verdict must start with. Question 1 is asked so that Yes points towards AI:
// its "No" means a fixed rule will do (a simpler fix). Otherwise the first "No" among questions 2 to 5 decides.
function expected(ans) {
  if (!ans[0]) return 'A simpler fix will do';
  const first = [1, 2, 3, 4].find(i => !ans[i]);
  return first === 1 ? 'Probably not worth it' : first === 2 ? 'Too few examples' : first === 3 ? 'Keep this step with a person' : first === 4 ? 'Choose the number first' : 'Worth exploring with AI';
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port + '/suite/';
  const br = await chromium.launch(), pg = await br.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(base); await pg.evaluate(() => localStorage.clear()); await pg.reload();
  await pg.keyboard.press('Escape'); await pg.click('[data-act=wstart]');
  await pg.fill('#p-name', 'Planning the cleaning order');
  // I-1: the 32 combinations, clicked as a person would (the labels Yes and No)
  let bad = [];
  for (let n = 0; n < 32; n++) {
    const ans = [0, 1, 2, 3, 4].map(i => !!(n & (1 << i))); // true = Yes
    for (let i = 0; i < 5; i++) await pg.click(`.chips:has(input[name="p-q${i + 1}"]) label.chip:has(.cl:text-is("${ans[i] ? "Yes" : "No"}"))`);
    const head = (await pg.textContent('.verdict .vhead')).replace(/^[✓◐✕]\s*/, '').trim(), want = expected(ans);
    if (!head.startsWith(want)) bad.push(ans.map(a => a ? 'Y' : 'N').join('') + ': got "' + head + '", want "' + want + '"');
  }
  ok(!bad.length, 'all 32 Yes/No combinations give the right verdict' + (bad.length ? '\n  ' + bad.join('\n  ') : ''));
  // the saved values keep the shared rule's meaning: question 1 "Yes" (needs judgement) is 'n', questions 2 to 5 "Yes" are 'y'
  for (let i = 0; i < 5; i++) await pg.click(`.chips:has(input[name="p-q${i + 1}"]) label.chip:has(.cl:text-is("Yes"))`);
  ok(JSON.stringify(await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).p.Q, KEY)) === '{"q1":"n","q2":"y","q3":"y","q4":"y","q5":"y"}', 'all Yes is saved as q1 n, q2 to q5 y');
  // I-2: a state saved by v0.13.0: no qfix, the wrong "n" on questions 2 to 5 (the person clicked Yes), an own idea carried from the start
  await pg.evaluate(k => {
    const s = JSON.parse(localStorage.getItem(k)); delete s.qfix;
    s.p.Q = { q1: 'n', q2: 'n', q3: 'n', q4: 'n', q5: 'n' };
    s.r.own = { name: 'Planning the cleaning order', from: 'start', Q: { q1: 'n', q2: 'n', q3: 'n', q4: 'n', q5: 'n' } };
    s.screen = 'ai'; localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await pg.reload(); await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  if (!(await pg.isVisible('#p-name'))) await pg.click('#hdr [data-go=ai]').catch(() => {});
  const s2 = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  ok(s2.qfix === 1 && JSON.stringify(s2.p.Q) === '{"q1":"n"}' && JSON.stringify(s2.r.own.Q) === '{"q1":"n"}', 'saved v0.13.0 state: answers to questions 2 to 5 cleared once, question 1 kept');
  ok(!(await pg.isVisible('.verdict')) && await pg.isVisible('[data-act=pnext]') && !(await pg.isChecked('#x-p-q2-y')) && !(await pg.isChecked('#x-p-q2-n')), 'the questions are asked again (no verdict yet)');
  await pg.click('.chips:has(input[name="p-q2"]) label.chip:has(.cl:text-is("No"))'); await pg.reload(); await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  ok((await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).p.Q.q2, KEY)) === 'n', 'cleared once only: a new answer is kept after a reload');
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await br.close(); srv.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
