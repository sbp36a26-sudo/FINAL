// v2.8.3 (coach feedback, 29 Nov 2026), in a real browser. Serve tools/ first: python3 -m http.server <port> --bind 127.0.0.1, then
//   R2_BASE=http://127.0.0.1:<port>/ R2_PAGE=public/index.html node readiness-2-questions/tests/browser/v283.cjs
// 1. the cover says "two or three sittings"; 2. role "Other" opens the text box, typing keeps it, another role removes it;
// 3. the typed role survives a reload and is in the payload sent at the end of step 1 (requests to the Sheet are caught, not sent).
const { chromium } = require('playwright');
const BASE = process.env.R2_BASE || 'http://127.0.0.1:8891/';
const URL0 = BASE + 'readiness-2-questions/' + (process.env.R2_PAGE || 'public/index.html');
let pass = 0, fail = 0; const fails = [];
const ok = (c, n, x) => { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? '  -> ' + JSON.stringify(x).slice(0, 300) : '')); } };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [], sent = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/script\.google\.com/, r => { sent.push(r.request().postData() || ''); r.fulfill({ status: 200, body: 'ok' }); });
  await p.goto(URL0);
  const cover = await p.locator('#cover-sittings').innerText();
  ok(/two or three sittings/.test(cover) && /GM, finance or IT/.test(cover), 'cover: two or three sittings', cover);
  ok(!/You can stop and come back\./.test(await p.locator('#cover-count').innerText()), 'cover: the old line is gone');
  await p.click('#begin');
  ok(await p.locator('#h-role-other').count() === 0, 'no text box before Other');
  await p.selectOption('#h-role', 'other');
  ok(await p.locator('#h-role-other').isVisible(), 'Other opens the text box');
  await p.fill('#h-role-other', 'Spa director');
  ok(await p.inputValue('#h-role-other') === 'Spa director', 'typing is kept while typing');
  await p.selectOption('#h-role', 'gm');
  ok(await p.locator('#h-role-other').count() === 0, 'another role removes the box');
  await p.selectOption('#h-role', 'other');
  ok(await p.inputValue('#h-role-other') === '', 'the box comes back empty');
  await p.fill('#h-role-other', 'Spa director');
  await p.selectOption('#h-type', { index: 1 });
  await p.reload();
  ok(await p.locator('#h-role-other').count() === 1 && await p.inputValue('#h-role-other') === 'Spa director', 'kept after a reload');
  const box = await p.locator('#h-role-other').boundingBox();
  ok(box && box.x >= 0 && box.x + box.width <= 390, 'the box fits a phone screen', box);
  await p.click('#next'); await p.waitForTimeout(500);
  const pay = sent.map(s => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean);
  ok(pay.some(x => x.step === '1' && x.role === 'other: Spa director'), 'step 1 payload carries "other: Spa director"', pay.map(x => x.role));
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  console.log('v283 browser: ' + pass + ' passed, ' + fail + ' failed'); fails.forEach(f => console.log('FAIL  ' + f));
  process.exit(fail ? 1 : 0);
})();
