// Browser test: the worked example end to end, served the way GitHub Pages serves it (live readiness check at /, the guide at /suite/).
// Run: node tools/suite/tests/browser/suite.cjs   (SHOTS=<dir> to save screenshots)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../..');
const files = { '/': path.join(root, 'readiness-2-questions/public/index.html'), '/suite/': path.join(root, 'suite/public/index.html') };
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const srv = http.createServer((q, r) => { const f = files[q.url.split('#')[0].split('?')[0]]; if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': 'text/html' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const shots = process.env.SHOTS, br = await chromium.launch();
  const ctx = await br.newContext({ acceptDownloads: true }), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.route('**/script.google.com/**', r => r.abort());
  // a profile written earlier by another tool: name, country and an old model value
  await pg.goto(base + '/suite/'); await pg.evaluate(() => localStorage.setItem('hftp-hotel-profile-v1', JSON.stringify({ name: 'Hotel Test', country: 'DE', model: 'owned', reps: 2 })));
  await pg.reload();
  ok(await pg.isVisible('text=Set your AI strategy'), 'cover shows');
  if (shots) await pg.screenshot({ path: shots + '/0-cover.png', fullPage: true });
  await pg.click('text=Start');
  ok(await pg.inputValue('#f-name') === 'Hotel Test', 'name prefilled from the profile');
  ok(await pg.inputValue('#f-country') === 'DE', 'country prefilled');
  ok(await pg.isChecked('#r-structure-owner-operated'), 'structure migrated from model "owned"');
  ok(await pg.locator('.tag.pre').count() >= 3, 'prefilled answers are tagged');
  await pg.click('text=Next'); ok(await pg.isVisible('.warnline'), 'missing answers are listed');
  for (const id of ['#r-rooms-50-100', '#r-cls-upscale', '#r-location-city', '#r-fnb-yes', '#r-spa-no']) await pg.check(id, { force: true });
  ok(await pg.locator('[name=role]').count() === 4, 'owner-operated: 4 role options');
  await pg.check('#r-role-other', { force: true }); ok(await pg.isVisible('#f-roleother'), 'role Other opens a text box');
  await pg.check('#r-role-gm', { force: true });
  if (shots) await pg.screenshot({ path: shots + '/1-hotel.png', fullPage: true });
  await pg.click('text=Next'); ok(await pg.isVisible('h2:text("What matters to you")'), 'step 2');
  await pg.check('#r-service-standard', { force: true });
  // ranking guest, revenue, ops, admin, marketing is the default order; confirm it
  await pg.click('text=This order is right');
  await pg.click('[aria-label="Move Admin & finance down"]'); await pg.click('[aria-label="Move Admin & finance up"]');
  ok((await pg.locator('.rank .rn').allTextContents()).join('|') === 'Guest communication|Revenue & distribution|Operations & staffing|Admin & finance|Marketing', 'ranking moves up and down');
  if (shots) await pg.screenshot({ path: shots + '/2-matters.png', fullPage: true });
  await pg.click('text=Next');
  await pg.selectOption('#f-pms', 'mews'); await pg.check('#s-channel-manager', { force: true }); await pg.check('#r-connected-some', { force: true });
  await pg.click('text=Next');
  for (const t of ['chatgpt', 'reviews', 'chatbot']) await pg.check('#t-' + t);
  await pg.click('text=Next'); ok(await pg.isVisible('.warnline'), 'unrated tools are flagged');
  await pg.check('[name=rate-chatgpt][value=works]', { force: true }); await pg.check('[name=rate-reviews][value=works]', { force: true }); await pg.check('[name=rate-chatbot][value=not]', { force: true });
  if (shots) await pg.screenshot({ path: shots + '/4-tools.png', fullPage: true });
  await pg.click('text=Next');
  for (const [k, v] of [['guest', 2], ['revenue', 3], ['ops', 1], ['admin', 2], ['marketing', 0], ['conn', 2]]) await pg.check('#a-' + k + '-' + v, { force: true });
  if (shots) await pg.screenshot({ path: shots + '/5-ambition.png', fullPage: true });
  await pg.click('text=See my AI strategy');
  ok((await pg.textContent('.headline')) === 'Orchestrate', 'target Orchestrate');
  ok(/already talk to each other/.test(await pg.textContent('.results .lead')), 'plain reason');
  await pg.click('summary:text("How we placed you")');
  const placed = await pg.textContent('.placed'); ok(/65/.test(placed) && /67/.test(placed) && /60/.test(placed) && /17/.test(placed), 'scores 65 / 67 / 60 / 17');
  ok(await pg.locator('.recs li').count() === 5, '5 ideas');
  ok(await pg.getAttribute('.recs li >> nth=0 >> a', 'href') === '../#use=fo-4', 'idea links to the readiness check with #use=');
  ok(await pg.locator('.warn').count() === 0, 'no brand warning for owner-operated');
  if (shots) await pg.screenshot({ path: shots + '/6-results.png', fullPage: true });
  const prof = await pg.evaluate(() => JSON.parse(localStorage.getItem('hftp-hotel-profile-v1')));
  ok(prof.reps === 2 && prof.model === 'owned' && prof.type === 'independent' && prof.structure === 'owner-operated' && prof.strategy.target.quadrant === 'orchestrate', 'profile written, other fields kept');
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('text=Download strategy summary (PDF)')]);
  const pdfPath = (shots || '/tmp') + '/strategy.pdf'; await dl.saveAs(pdfPath);
  ok(dl.suggestedFilename() === 'hotel-test_ai-strategy.pdf' && fs.statSync(pdfPath).size > 20000, 'PDF downloads (' + dl.suggestedFilename() + ')');
  await pg.click('text=Continue to readiness');
  ok(await pg.locator('.p2 .recs li').count() === 5, 'readiness lists the 5 ideas');
  if (shots) await pg.screenshot({ path: shots + '/7-readiness.png', fullPage: true });
  await pg.click('.p2 .recs li >> nth=1 >> a');
  await pg.waitForLoadState('load'); await pg.waitForTimeout(800);
  ok(/res-2|reservation emails/i.test(await pg.textContent('body')), 'the live readiness check opens with the idea chosen');
  // franchise: brand warning and head office role
  await pg.goto(base + '/suite/'); await pg.click('#hdr [data-go=strategy]'); await pg.click('text=Change my answers'); await pg.check('#r-structure-franchise', { force: true });
  ok(await pg.locator('[name=role]').count() === 5, 'franchise: 5 role options');
  await pg.click('[data-go=readiness]'); await pg.click('#hdr [data-go=strategy]');
  ok(await pg.isVisible('.warn'), 'franchise shows the brand warning');
  // reload keeps the answers
  await pg.reload(); ok((await pg.textContent('.headline')) === 'Orchestrate' || await pg.isVisible('text=See my AI strategy'), 'answers kept after reload');
  // phone width: no horizontal scroll
  const ph = await br.newPage({ viewport: { width: 375, height: 800 } }); await ph.goto(base + '/suite/');
  await ph.evaluate(s => localStorage.setItem('hftp-hotel-guide-v1', s), await pg.evaluate(() => localStorage.getItem('hftp-hotel-guide-v1')));
  await ph.reload(); if (!(await ph.isVisible('.headline'))) await ph.click('text=See my AI strategy');
  ok(await ph.evaluate(() => document.documentElement.scrollWidth <= 376), 'no horizontal scroll at 375 px');
  if (shots) await ph.screenshot({ path: shots + '/8-phone-results.png', fullPage: true });
  await ph.click('text=Change my answers'); await ph.click('text=Next'); await ph.click('text=Next'); await ph.click('text=Next'); await ph.click('text=Next');
  ok(await ph.evaluate(() => document.documentElement.scrollWidth <= 376), 'ambition step fits 375 px');
  if (shots) await ph.screenshot({ path: shots + '/9-phone-ambition.png', fullPage: true });
  ok(!errs.filter(e => !/script\.google|ERR_FAILED|Failed to load resource/.test(e)).length, 'no page errors ' + errs.join(' | '));
  await br.close(); srv.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
