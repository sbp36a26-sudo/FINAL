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
  // design v0.9 (owner, 12 Dec 2026): a Welcome page comes first; its button opens the introduction ("Is AI the answer?")
  // v0.9.1 (owner): a short description and one button; opening the link always lands here, after a short logo animation
  ok(await pg.isVisible('h1:text-is("The Hotel AI Guide")') && await pg.isVisible('#hdr .secw.on') && /whether AI fits one problem/.test(await pg.textContent('#view .lead')) && !(await pg.$('#view .tiles')) && !(await pg.$('#view .kicker')) && await pg.isVisible('#view .draftnote'), 'the guide opens on the Welcome page: short description, draft note, no numbers, no kicker');
  { const c2 = await br.newContext(), p2 = await c2.newPage(); await p2.goto(base + '/suite/'); ok(await p2.isVisible('.intro .intro-logo svg'), 'opening the link plays the logo animation');
    await p2.waitForSelector('.intro', { state: 'detached', timeout: 5000 }); ok(await p2.isVisible('#hdr .secw.on'), 'then shows the Welcome page'); await c2.close(); }
  await pg.click('[data-act=wstart]');
  ok(await pg.isVisible('h1:text-is("Is AI the answer?")') && await pg.isVisible('#hdr .sec0.on'), 'Welcome leads to the introduction section');
  ok(await pg.locator('#hdr .sec').count() === 4 && !(await pg.isVisible('#hdr .sec1.on')), 'four sections; the strategy is not marked');
  // v0.12.0 (owner yes, 18 Dec 2026): the team copies. Two fields (the symptom, optional, and the step that causes it); the answer shows once all is answered
  ok(await pg.isVisible('#p-sym') && await pg.isVisible('#p-name') && !(await pg.isVisible('.verdict')), 'introduction: the symptom and the step, no answer yet');
  // v0.12.2 (council, owner yes 18 Dec 2026): no kicker; what AI means; a way out for problems that are not one step; example open; hints, not placeholders; question 1 the same way round
  ok(!(await pg.$('#view .kicker')) && /Fixed rules and automatic messages are not AI/.test(await pg.textContent('#view .aimeans')) && await pg.isVisible('[data-act=pgo]:text("Start with the strategy instead")'), 'introduction: what AI means and the way to the strategy');
  ok(!(await pg.isVisible('.exf .chain')) && await pg.isVisible('.tlabel:text("About 3 minutes")') && !(await pg.getAttribute('#p-sym', 'placeholder')) && !(await pg.getAttribute('#p-name', 'placeholder')) && /For example: planning the cleaning order/.test(await pg.textContent('#p-name-h')), 'example closed, time tag, hints under the fields, no placeholders (team copy 18 Dec)');
  ok((await pg.textContent('label[for=x-p-q1-n]')).trim() === 'Yes' && (await pg.textContent('label[for=x-p-q1-y]')).trim() === 'No' && /need judgement/.test(await pg.textContent('fieldset.q legend')), 'question 1 asks about judgement: Yes points to AI');
  await pg.click('[data-act=pnext]');
  ok((await pg.textContent('.warnline')).includes('a step that causes it') && (await pg.textContent('.warnline')).includes('question 5'), 'problem check: missing step and questions are named');
  // v0.13.1 (owner): a missing answer is marked in red and the page goes to it
  await pg.waitForTimeout(400);
  ok((await pg.$eval('#w-step', e => getComputedStyle(e).borderTopColor)) === 'rgb(180, 35, 24)' && (await pg.evaluate(() => document.activeElement.id)) === 'p-name', 'missing answer: red frame, focus on the field');
  await pg.fill('#p-sym', 'Guests wait for answers'); await pg.fill('#p-name', 'Guest emails take all day');
  await pg.check('#x-p-q1-y', { force: true });
  ok(await pg.isVisible('text=A simpler fix will do for') && await pg.isVisible('.endnav [data-act=pgo].btn.strat:text("Continue to 1: AI strategy")') && await pg.isVisible('.stillset'), 'question 1 No (a rule will do): simpler fix, Continue to the strategy bottom right');
  if (shots) await pg.screenshot({ path: shots + '/ai-stop.png', fullPage: true });
  await pg.check('#x-p-q1-n', { force: true });
  for (const q of ['q2', 'q3', 'q4', 'q5']) await pg.check('#x-p-' + q + '-y', { force: true });
  ok(await pg.isVisible('.verdict >> text=Worth exploring with AI for') && await pg.isVisible('.verdict >> text=✓'), 'all good answers: worth exploring, word and icon');
  // v0.13.1: Yes on questions 2 to 5 is saved as Yes (v0.12.2 to v0.13.0 saved it as No)
  ok(JSON.stringify(await pg.evaluate(() => JSON.parse(localStorage.getItem('hftp-hotel-guide-v1')).p.Q)) === '{"q1":"n","q2":"y","q3":"y","q4":"y","q5":"y"}' && await pg.isVisible('.endnav .navl [data-act=pstep]') && await pg.isVisible('.endnav .navl [data-act=pnew]') && !(await pg.isVisible('.stillset')) && (await pg.$eval('.btn.strat', e => getComputedStyle(e).backgroundColor)) === 'rgb(46, 125, 91)', 'Yes is saved as Yes; Continue in the strategy green, Check another step and Start again on the left');
  if (shots) await pg.screenshot({ path: shots + '/ai-go.png', fullPage: true });
  await pg.click('text=Continue to 1: AI strategy');
  ok(await pg.isVisible('text=Set your AI strategy') && await pg.isVisible('#hdr .sec1.on') && await pg.isVisible('#hdr .sec0.done'), 'continue leads to the strategy cover; the introduction is marked done');
  ok(!(await pg.isVisible('text=five questions check')), 'the strategy cover does not hold the introduction');
  if (shots) await pg.screenshot({ path: shots + '/0-cover.png', fullPage: true });
  await pg.click('text=Start');
  // step 1: what matters
  ok(await pg.isVisible('h2:text("What matters to you")'), 'step 1 is What matters to you (v0.12.0 order)');
  await pg.click('[data-act=next]'); ok((await pg.locator('.warnline').allTextContents()).some(t => /confirm the order of the areas/.test(t)), 'the ranking must be confirmed');
  await pg.check('#r-service-standard', { force: true });
  ok((await pg.locator('.rank .rn').allTextContents()).map(t => t.split(/(?=[A-Z][a-z]+ing |Selling|Serving|Running|Finance,)/)[0]).join('|') === 'Commercial|Guest-facing|Operational|Administrative', 'the catalogue\'s four areas');
  await pg.click('text=This order is right');
  { const h = await pg.locator('.rank .rh').nth(3).boundingBox(), t = await pg.locator('.rank li').nth(0).boundingBox();
    await pg.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await pg.mouse.down(); await pg.mouse.move(h.x + h.width / 2, t.y + 4, { steps: 8 }); await pg.mouse.up();
    ok(/^Administrative/.test(await pg.locator('.rank .rn').first().textContent()), 'drag to rank moves an area to the top');
    for (let k = 0; k < 3; k++) await pg.click('[aria-label="Move Administrative down"]'); }
  await pg.click('[aria-label="Move Guest-facing up"]');
  ok(/^Guest-facing/.test(await pg.locator('.rank .rn').first().textContent()), 'ranking moves');
  ok(await pg.locator('[data-dept]').count() === 15 && await pg.locator('.grph').count() === 4, 'the catalogue\'s 15 departments under its 4 areas');
  if (shots) await pg.screenshot({ path: shots + '/1-matters.png', fullPage: true });
  await pg.click('[data-act=next]');
  // step 2: systems
  await pg.selectOption('#f-pms', 'other'); ok(await pg.isVisible('#f-pmsother'), 'Other PMS asks for its name');
  await pg.click('[data-act=next]'); const wl = await pg.locator('.warnline').allTextContents(); ok(wl.some(t => /the name of your PMS/.test(t)), 'an unnamed Other PMS is flagged');
  await pg.fill('#f-pmsother', 'Hotelkit'); ok(await pg.inputValue('#f-pmsother') === 'Hotelkit', 'PMS name typed');
  ok(await pg.locator('#s-gds').count() === 1 && await pg.locator('#s-crs').count() === 1 && await pg.locator('#s-door-locks').count() === 1, 'GDS, CRS and door locks among the systems');
  await pg.selectOption('#f-pms', 'mews'); await pg.check('#s-channel-manager', { force: true }); await pg.check('#s-pos', { force: true });
  ok(await pg.locator('[data-csys]').count() === 2, 'a Connected switch on each ticked system');
  await pg.click('[data-act=allon]'); ok(await pg.locator('[data-csys]:checked').count() === 2, 'All connected switches both on');
  await pg.click('[data-act=alloff]'); await pg.check('#c-channel-manager', { force: true });
  ok(await pg.isVisible('.hubfig svg'), 'the hub drawing shows what is connected');
  if (shots) await pg.screenshot({ path: shots + '/2-systems.png', fullPage: true });
  await pg.click('[data-act=next]');
  // step 3: AI you already use
  await pg.click('[data-act=next]'); ok(await pg.isVisible('.warnline'), 'unanswered AI questions are flagged');
  await pg.check('#r-insideUse-no', { force: true }); await pg.check('#r-chatUse-yes', { force: true });
  await pg.check('#r-chatAcc-company', { force: true }); await pg.check('#u-chatgpt-works', { force: true });
  await pg.check('#t-reviews', { force: true }); await pg.check('#t-chatbot', { force: true });
  await pg.click('[data-act=next]'); ok((await pg.locator('.warnline').allTextContents()).some(t => /used or not/.test(t)), 'unrated tools are flagged');
  await pg.check('#u-reviews-works', { force: true }); await pg.check('#u-chatbot-not', { force: true });
  if (shots) await pg.screenshot({ path: shots + '/3-tools.png', fullPage: true });
  await pg.click('[data-act=next]');
  // step 4: ambition, four levels per area and the allergy scenario for connectivity
  ok(await pg.locator('.sld.unset').count() === 5, 'ambition: five sliders (four areas, the tools), none answered yet (v0.12.1)');
  for (const [k, v] of [['guest', 2], ['commercial', 3], ['ops', 1], ['admin', 2], ['conn', 2]]) await pg.fill('#a-' + k, String(v));
  ok(/nut allergy/.test(await pg.textContent('#view')), 'connectivity asks with the allergy example');
  ok(/AI does it, you check after/.test(await pg.textContent('[data-sld="guest"] .slive')) && /late checkout/i.test(await pg.textContent('#view')), 'the box under the line says what the chosen point means');
  if (shots) await pg.screenshot({ path: shots + '/4-ambition.png', fullPage: true });
  await pg.click('[data-act=next]');
  // step 5: about your hotel, prefilled from the profile
  ok(await pg.inputValue('#f-name') === 'Hotel Test', 'name prefilled from the profile');
  ok(await pg.inputValue('#f-country') === 'DE', 'country prefilled');
  ok(await pg.isChecked('#r-structure-owner-operated'), 'structure migrated from model "owned"');
  ok(await pg.locator('.tag.pre').count() >= 3, 'prefilled answers are tagged');
  await pg.click('text=See my AI strategy'); ok(await pg.isVisible('.warnline'), 'missing answers are listed');
  await pg.fill('#f-rooms', '0'); ok(/whole number from 1/.test(await pg.textContent('#rooms-b')), 'rooms: 0 is refused with a plain line');
  await pg.fill('#f-rooms', '80'); ok((await pg.textContent('#rooms-b')).trim() === '' && !/50–100/.test(await pg.textContent('#view')), 'rooms: 80 accepted, no size group shown');
  for (const id of ['#r-cls-upscale', '#r-location-city', '#r-fnb-yes', '#r-spa-no']) await pg.check(id, { force: true });
  ok(await pg.locator('[name=role]').count() === 4, 'owner-operated: 4 role options');
  await pg.check('#r-role-other', { force: true }); ok(await pg.isVisible('#f-roleother'), 'role Other opens a text box');
  await pg.check('#r-role-gm', { force: true });
  if (shots) await pg.screenshot({ path: shots + '/5-hotel.png', fullPage: true });
  await pg.click('text=See my AI strategy');
  ok((await pg.textContent('.headline')) === 'Orchestrate', 'target Orchestrate'); ok(!(await pg.isVisible('.reach')) && !/Reaching your target/.test(await pg.textContent('.results')), 'no time to the target on the strategy results (owner, 18 Dec 2026)');
  ok(await pg.locator('.tiles .tile').count() === 0 && await pg.isVisible('.gaps') && /5 potential use cases to check/.test(await pg.textContent('.gq')), 'no number tiles; the gap bars with the count (team copy, 18 Dec 2026)');
  ok((await pg.textContent('.pline')).includes('Guest emails take all day'), 'results name the step checked at the start');
  await pg.click('summary:text("How we placed you")');
  const placed = await pg.textContent('.placed'); ok(/1 of your 2 other systems/.test(placed) && /counts 4 times/.test(placed), 'placement explained: connected systems, ranking weights');
  ok(await pg.locator('.arows').count() === 0 && !(await pg.isVisible('.bsec')) && /The PDF has the details/.test(await pg.textContent('.pdfmore')), 'areas only in the PDF; no "Before you add more AI" with nothing to add (team copy, 18 Dec 2026)');
  ok(await pg.locator('.recs li').count() === 5 && await pg.isVisible('h2:text("Potential use cases to check next")') && await pg.locator('.recs.ideas2 li').count() === 5 && !/AI ideas/.test(await pg.textContent('.results')), '5 potential use cases (owner wording, 18 Dec 2026)');
  ok(await pg.getAttribute('.recs li >> nth=0 >> .rc', 'data-use') === 'fo-4', 'each idea has a Check readiness button for this guide');
  ok(await pg.locator('.warn').count() === 0 && !(await pg.isVisible('.shadow')), 'no brand or shadow-AI warning (owner-operated, company accounts)');
  if (shots) await pg.screenshot({ path: shots + '/6-results.png', fullPage: true });
  if (shots) require('fs').writeFileSync(shots + '/6-results.json', await pg.evaluate(() => localStorage.getItem('hftp-hotel-guide-v1')));
  const prof = await pg.evaluate(() => JSON.parse(localStorage.getItem('hftp-hotel-profile-v1')));
  ok(prof.reps === 2 && prof.model === 'owned' && prof.type === 'independent' && prof.structure === 'owner-operated' && prof.strategy.target.quadrant === 'orchestrate' && prof.strategy.chatAccounts === 'company', 'profile written, other fields kept');
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('text=Download strategy summary (PDF)')]);
  const pdfPath = (shots || '/tmp') + '/strategy.pdf'; await dl.saveAs(pdfPath);
  ok(dl.suggestedFilename() === 'hotel-test_ai-strategy.pdf' && fs.statSync(pdfPath).size > 20000, 'PDF downloads (' + dl.suggestedFilename() + ')');
  await pg.click('text=Continue to readiness');
  ok(!(await pg.isVisible('text=Your strategy suggests')), 'readiness cover: no "Your strategy suggests" line (owner, v0.9.1)');
  if (shots) await pg.screenshot({ path: shots + '/r0-cover.png', fullPage: true });
  await pg.click('text=Start the check');
  // v0.13.0 (team copy 18 Dec 2026, owner yes): nothing ticked on arrival; "Based on your strategy"; search, areas, department folds
  ok(await pg.locator('.row2.on').count() === 0 && /None yet/.test(await pg.textContent('#tray')), 'step 1: no AI idea is ticked on arrival');
  ok(await pg.isVisible('h3:text("Based on your strategy")') && !(await pg.isVisible('text=Recommended')), 'step 1: "Based on your strategy", not "Recommended"');
  const recIds = await pg.$$eval('h3.sech + ul.rows2 input[data-idea]', els => els.map(e => e.getAttribute('data-idea')));
  ok(recIds.length === 5, 'step 1: 5 AI ideas from the strategy (' + recIds.join(' ') + ')');
  for (const id of recIds) await pg.check('#i-' + id);
  await pg.uncheck('#i-' + recIds[recIds.length - 1]);           // remove one
  ok(!(await pg.isVisible('.dfold')), 'the full list stays closed until an area or a search');
  await pg.click('[data-farea=guest]'); ok(await pg.locator('.dfold').count() > 0, 'an area opens its departments');
  await pg.fill('#fq', 'review'); ok(/found in all 98/.test(await pg.textContent('.cnt')) && await pg.isVisible('#i-gx-3'), 'search looks through all 98');
  await pg.check('#i-gx-3');
  ok(/Your check: 5/.test(await pg.textContent('#tray')), 'tray: 5 AI ideas');
  ok(await pg.isVisible('text=that is fine, but the check and your plan get longer'), 'past three: a note, no limit');
  ok(!(await pg.isVisible('text=Is it an AI problem?')), 'no shared "Is it an AI problem?" step');
  // own idea at the end of the catalogue
  if (!(await pg.isVisible('#own-name'))) await pg.click('#own > summary');
  ok(await pg.inputValue('#own-name') === 'Guest emails take all day' && await pg.isVisible('text=From “Is AI the answer?” at the start'), 'own idea offered from the problem checked at the start');
  ok(!(await pg.isVisible('#x-own-q1-y')), 'no five questions in the readiness check');
  await pg.fill('#own-name', ''); await pg.click('[data-ract=ownAdd]');
  ok(await pg.isVisible('#own .warnline'), 'own idea: missing name is named');
  await pg.fill('#own-name', 'Sort supplier invoices');
  await pg.click('[data-ract=ownAdd]');
  ok(await pg.isVisible('text=Check it first with “Is AI the answer?”'), 'another own idea: link back to the five questions');
  ok(/Your check: 6/.test(await pg.textContent('#tray')) && await pg.isVisible('[data-ract=ownDrop]'), 'own idea added: 6 AI ideas');
  ok(!/\bAI ideas?\b|(^|[^A-Za-z])(?<!potential )(idea|use case)s?\b/i.test((await pg.textContent('#view h2')) + (await pg.textContent('.p2 .hint'))) && /potential use case/.test(await pg.textContent('#view h2')), '"potential use case" in the headings (team copy 18 Dec)');
  if (shots) await pg.screenshot({ path: shots + '/r1-ideas.png', fullPage: true });
  await pg.click('[data-ract=next]');
  ok(await pg.isVisible('text=Step 2 of 4') || (await pg.getAttribute('.p2prog', 'aria-label')) === 'Step 2 of 4', 'must-haves are step 2 of 4');
  ok(await pg.isVisible('text=Your systems (from your strategy): Mews, Channel manager'), 'must-have 4 shows the systems from the strategy');
  ok(await pg.isVisible('legend:has-text("An owner responsible for it")') && await pg.isVisible('legend:has-text("An agreed target to measure success")'), 'team wording of the must-haves');
  ok(await pg.isVisible('label[for=x-m1-d]') && !(await pg.isVisible('label[for=x-m4-d]')), 'owner, budget and target may differ per AI idea');
  ok(await pg.locator('.btag').count() === 0 && !(await pg.isVisible('text=How is your hotel run?')), 'owner-operated: no brand tags, no "How is your hotel run?" (from the strategy)');
  for (let i = 1; i <= 10; i++) await pg.check('#x-m' + i + '-' + (i === 2 ? 'n' : 'y'), { force: true });
  await pg.click('label[for=x-m3-y]'); ok(!(await pg.isChecked('#x-m3-y')), 'clicking a chosen answer again clears it');
  await pg.check('#x-m3-y', { force: true });
  ok(await pg.locator('#view .chips.seg .chip:has-text("know yet")').count() === 0 && await pg.locator('#view .chips.seg').count() > 0, 'no "Don\'t know yet" answer (owner, v0.10.1)');
  if (shots) await pg.screenshot({ path: shots + '/r3-musts.png', fullPage: true });
  await pg.click('[data-ract=next]');
  ok(await pg.locator('.tab').count() === 6, 'step 3: one tab per AI idea, own idea included');
  // answer every question of the first two ideas Yes, leave the rest
  for (let k = 0; k < 2; k++) { const names = await pg.$$eval('.p2 fieldset input[value=y]', els => els.map(e => e.id)); for (const id of names) await pg.check('#' + id, { force: true }); await pg.click('[data-ract=nextIdea]'); }
  ok(/\d+ of \d+/.test(await pg.textContent('.tab >> nth=0 >> .tp')), 'tabs show progress');
  if (shots) await pg.screenshot({ path: shots + '/r4-questions.png', fullPage: true });
  while (await pg.isVisible('[data-ract=nextIdea]')) await pg.click('[data-ract=nextIdea]');
  ok(await pg.isVisible('text=Your own potential use case is not in the catalogue'), 'own idea tab explains it has no tailored questions');
  await pg.click('text=See my readiness');
  ok(/^9 of 10/.test(await pg.textContent('.ov-big')) && await pg.locator('.ov-seg').count() === 10, 'overview: 9 of 10 must-haves in place, ten blocks');
  ok(await pg.locator('.ov-gr').count() === 6, 'overview: 6 AI ideas, each with a score bar');
  ok(await pg.isVisible('.ov-gi >> text=Sort supplier invoices'), 'overview names the own idea');
  ok(/Budget/i.test(await pg.textContent('#plan-a .plan li >> nth=0')), 'plan A: the budget');
  ok(await pg.locator('.ideac[open]').count() === 0 && /must-haves are in place/.test(await pg.textContent('.rband .lead')), 'results: a title band; every idea folded');
  await pg.click('.ideac >> nth=0 >> summary');
  ok(await pg.isVisible('.ideac[open] >> text=Ask vendors before you sign') && await pg.locator('.ideac[open] .vlist li').count() > 0, 'vendor questions under the AI idea, not in the check');
  await pg.check('#plan-a .plan li >> nth=0 >> input.ck', { force: true });
  ok(await pg.locator('#plan-a .plan li.done').count() === 1 && Object.keys(await pg.evaluate(() => JSON.parse(localStorage.getItem('hftp-hotel-guide-v1')).r.ticks)).length === 1, 'plan: a line ticked off is kept');
  ok(await pg.locator('.lvl').count() >= 6, 'verdicts as word and icon');
  const prof2 = await pg.evaluate(() => JSON.parse(localStorage.getItem('hftp-hotel-profile-v1')));
  ok(prof2.readiness && prof2.readiness.uses.length === 6 && prof2.readiness.own === 'Sort supplier invoices' && prof2.readiness.hotel === 'notready' && prof2.strategy, 'profile keeps strategy and readiness');
  if (shots) await pg.screenshot({ path: shots + '/r5-result.png', fullPage: true });
  if (shots) require('fs').writeFileSync(shots + '/r5-result.json', await pg.evaluate(() => localStorage.getItem('hftp-hotel-guide-v1')));
  const [dl2] = await Promise.all([pg.waitForEvent('download'), pg.click('text=Download readiness (PDF)')]);
  const pdf2 = (shots || '/tmp') + '/readiness.pdf'; await dl2.saveAs(pdf2);
  ok(dl2.suggestedFilename() === 'hotel-test_ai-readiness.pdf' && fs.statSync(pdf2).size > 20000, 'readiness PDF downloads');
  await pg.click('text=Continue to implementation'); ok(await pg.isVisible('h1:text("Implementation")'), 'continues to implementation');
  // v0.8.0: implementation, a pool of vendors (owner 10–11 Dec 2026)
  await pg.click('[data-iact=start]');
  ok(await pg.locator('[data-iuse]:checked').count() === 6, 'implementation step 1: the 6 readiness ideas are ticked');
  ok(await pg.isVisible('.idea >> text=your own idea'), 'the own idea is listed as such');
  await pg.click('[data-iact=next]');
  const cards = await pg.locator('.vcard').count(); ok(cards > 1, 'vendors per idea: ' + cards + ' cards');
  const vn = await pg.$$eval('.vcard:not(.best) h4', x => x.map(e => e.textContent));
  ok(JSON.stringify(vn) === JSON.stringify([...vn].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))), 'vendors are A–Z');
  // v0.8.1: Mews's partner list is read, so best matches rest on it (or the page says why there are none)
  const bestN = await pg.locator('.vcard.best').count();
  ok(bestN <= 2 && (bestN ? await pg.isVisible('.vcard.best >> text=On the Mews partner list') : await pg.isVisible('.note')), 'best matches (' + bestN + ') rest on the Mews partner list, or the page says why');
  ok(!(await pg.isVisible('text=Recommended vendor')) && !(await pg.isVisible('text=Choose this vendor')), 'no recommendation wording');
  await pg.click('.vcard [data-istar] >> nth=0'); ok(await pg.isVisible('.vcard .star.on'), 'a vendor goes on the shortlist');
  if (shots) await pg.screenshot({ path: shots + '/i2-vendors.png', fullPage: true });
  while (await pg.isVisible('[data-iact=nextUse]')) await pg.click('[data-iact=nextUse]');
  ok(await pg.isVisible('text=Your own idea is not in the catalogue, so there is no vendor list'), 'own idea: no vendor list, says why');
  await pg.click('text=Continue to your shortlist');
  await pg.fill('textarea[data-ians] >> nth=0', 'Two-way with our PMS');
  await pg.check('input[data-ipick] >> nth=0', { force: true });
  await pg.reload(); ok((await pg.inputValue('textarea[data-ians] >> nth=0')) === 'Two-way with our PMS', 'the vendor answer is kept after reload');
  await pg.click('text=See your plan and timeline');
  ok(await pg.isVisible('h1:text("Your plan and timeline")') && (await pg.$$('ol.tl > li.tl-row')).length >= 1, 'the plan opens with one timeline row per idea');
  ok(/Reaching your target/.test(await pg.textContent('.tiles')) && /\d/.test(await pg.textContent('.tl-big')), 'the timeline shows how long until the target');
  ok(await pg.isVisible('text=Most organisations see a satisfactory return') && await pg.isVisible('text=Deloitte, State of AI in the Enterprise 2025'), 'the return line carries its source');
  ok((await pg.$$('.tl-src tbody tr')).length >= 10, 'the timeline lists where its times come from');
  ok(await pg.isVisible('h3:text("Prepare")') && await pg.isVisible('h3:text("Pilot")') && await pg.isVisible('h3:text("Run and review")'), 'the plan has three phases');
  ok(await pg.isVisible('text=Add the tool to your AI inventory') || (await pg.isVisible('h3:text("Next round")') && await pg.isVisible('text=No idea is ready for a pilot yet')), 'pilots carry the AI inventory step; with no idea ready, all wait in the next round');
  ok(await pg.isVisible('text=Budget') || await pg.isVisible('.phase >> text=budget'), 'the plan carries the hotel-wide readiness action');
  if (shots) await pg.screenshot({ path: shots + '/i4-plan.png', fullPage: true });
  const [dl3] = await Promise.all([pg.waitForEvent('download'), pg.click('text=Download implementation plan (PDF)')]);
  const pdf3 = (shots || '/tmp') + '/implementation.pdf'; await dl3.saveAs(pdf3);
  ok(dl3.suggestedFilename() === 'hotel-test_ai-implementation.pdf' && fs.statSync(pdf3).size > 20000, 'implementation PDF downloads');
  await pg.click('#hdr [data-go=readiness]'); await pg.click('#hdr [data-go=impl]'); ok(await pg.isVisible('h1:text("Your plan and timeline")'), 'header returns to the implementation step left');
  await pg.click('#hdr [data-go=readiness]'); ok(await pg.isVisible('.ov-gi'), 'header returns to the readiness result');
  // "Check readiness" beside a recommended idea opens this guide's step 1 with that idea ticked (not the older tool)
  await pg.click('#hdr [data-go=strategy]'); if (!(await pg.isVisible('.recs'))) await pg.click('text=See my AI strategy');
  const one = await pg.getAttribute('.recs li >> nth=4 >> .rc', 'data-use'); await pg.click('.recs li >> nth=4 >> .rc');
  ok(await pg.isVisible('h2:text("Choose your potential use cases")') && await pg.isChecked('#i-' + one), '"Check readiness" opens step 1 with ' + one + ' ticked');
  // franchise: brand warning and head office role
  await pg.goto(base + '/suite/'); await pg.click('#hdr [data-go=strategy]'); await pg.click('text=Change my answers'); for (let k = 0; k < 4; k++) await pg.click('[data-act=next]'); await pg.check('#r-structure-franchise', { force: true });
  ok(await pg.locator('[name=role]').count() === 5, 'franchise: 5 role options');
  await pg.click('[data-go=readiness]');
  await pg.click('[data-ract=next]'); { ok(await pg.locator('.btag').count() === 4 && await pg.isVisible('.btag >> text=Agree with your brand'), 'franchise: budget, target, systems and personal data say "Agree with your brand"'); }
  await pg.click('#hdr [data-go=strategy]');
  ok(await pg.isVisible('.bsec .warn') && (await pg.textContent('.bsec h2')) === 'Before you add more AI', 'franchise shows the brand warning under "Before you add more AI"');
  // reload keeps the answers
  await pg.reload(); ok((await pg.textContent('.headline')) === 'Orchestrate' || await pg.isVisible('text=See my AI strategy'), 'answers kept after reload');
  // phone width: no horizontal scroll
  const ph = await br.newPage({ viewport: { width: 375, height: 800 } }); await ph.goto(base + '/suite/');
  await ph.evaluate(s => localStorage.setItem('hftp-hotel-guide-v1', s), await pg.evaluate(() => localStorage.getItem('hftp-hotel-guide-v1')));
  await ph.reload(); if (!(await ph.isVisible('.headline'))) await ph.click('text=See my AI strategy');
  ok(await ph.evaluate(() => document.documentElement.scrollWidth <= 376), 'no horizontal scroll at 375 px');
  if (shots) await ph.screenshot({ path: shots + '/8-phone-results.png', fullPage: true });
  await ph.click('text=Change my answers'); await ph.click('text=Next'); await ph.click('text=Next'); await ph.click('text=Next');
  ok(await ph.evaluate(() => document.documentElement.scrollWidth <= 376), 'ambition step fits 375 px');
  if (shots) await ph.screenshot({ path: shots + '/9-phone-ambition.png', fullPage: true });
  ok(!errs.filter(e => !/script\.google|ERR_FAILED|Failed to load resource/.test(e)).length, 'no page errors ' + errs.join(' | '));
  await br.close(); srv.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
