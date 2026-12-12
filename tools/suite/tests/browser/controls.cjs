// Targeted checks of the v0.10 answer controls (sliders, ranking drag, systems switches, answer bars, Planned month, no Don't know yet).
// Run: (cd tools && python3 -m http.server 8765 --bind 127.0.0.1) then  node tools/suite/tests/browser/controls.cjs
const { chromium } = require('playwright'); const fs = require('fs');
const URL = 'http://127.0.0.1:8765/suite/public/index.html', KEY = 'hftp-hotel-guide-v1';
const base = JSON.parse(fs.readFileSync(process.argv[2] || require('path').join(__dirname, 'fixtures/guide-state.json'), 'utf8'));
let n = 0, bad = []; const ok = (c, m) => { n++; if (!c) { bad.push(m); console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch();
  async function open(mut, vp, extra) {
    const ctx = await b.newContext(Object.assign({ viewport: vp || { width: 390, height: 844 } }, extra || {})); const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(e.message)); pg.errs = errs;
    await pg.goto(URL); await pg.waitForTimeout(2200);
    const s = JSON.parse(JSON.stringify(base)); mut(s);
    await pg.evaluate(([k, v]) => { localStorage.setItem(k, v); sessionStorage.setItem('hg-opened', '1'); }, [KEY, JSON.stringify(s)]);
    await pg.reload(); await pg.waitForTimeout(400); return pg;
  }
  const state = pg => pg.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  const sw = async (pg, w) => ok(await pg.evaluate(() => document.documentElement.scrollWidth) <= w, 'no sideways scroll at ' + w);

  // ---- sliders
  let pg = await open(s => { s.screen = 's5'; s.a.ambition = {}; s.a.conn = null; });
  ok(await pg.locator('.sld.unset').count() === 5, 'five unset sliders');
  await pg.locator('#a-guest').scrollIntoViewIfNeeded(); let bx = await pg.locator('#a-guest').boundingBox();
  await pg.mouse.click(bx.x + 14, bx.y + bx.height / 2); // tap at stop 1 on an unset slider (value already 0)
  await pg.waitForTimeout(150);
  let s = await state(pg); ok(s.a.ambition.guest === 0, 'tap on stop 1 of an unset slider answers it (got ' + s.a.ambition.guest + ')');
  ok(!(await pg.locator('[data-sld=guest]').getAttribute('class')).includes('unset'), 'slider no longer unset');
  await pg.locator('#a-commercial').scrollIntoViewIfNeeded(); bx = await pg.locator('#a-commercial').boundingBox();
  await pg.mouse.click(bx.x + bx.width - 14, bx.y + bx.height / 2); await pg.waitForTimeout(150);
  s = await state(pg); ok(s.a.ambition.commercial === 3, 'tap on stop 4 sets 3 (got ' + s.a.ambition.commercial + ')');
  ok(/AI acts alone/.test(await pg.textContent('[data-sld=commercial] .slive')), 'text follows the stop');
  await pg.focus('#a-ops'); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(150);
  s = await state(pg); ok(s.a.ambition.ops === 1, 'arrow key on an unset slider answers 1 (got ' + s.a.ambition.ops + ')');
  ok(await pg.evaluate(() => document.activeElement && document.activeElement.id) === 'a-ops', 'focus stays on the slider after a key');
  await pg.focus('#a-ops'); await pg.keyboard.press('Tab'); await pg.waitForTimeout(150);
  s = await state(pg); ok(s.a.ambition.admin === undefined, 'tabbing onto an unset slider does not answer it (got ' + s.a.ambition.admin + ')');
  await pg.keyboard.press('Shift+Tab'); s = await state(pg); ok(s.a.ambition.admin === undefined, 'tabbing away does not answer it');
  await pg.focus('#a-admin'); await pg.keyboard.press('Home'); await pg.waitForTimeout(150);
  s = await state(pg); ok(s.a.ambition.admin === 0, 'Home key on an unset slider answers 0 (got ' + s.a.ambition.admin + ')');
  await pg.focus('#a-ops'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(150);
  s = await state(pg); ok(s.a.ambition.ops === 3, 'two more arrows: 3 (got ' + s.a.ambition.ops + ')');
  // drag across: mouse down at stop 1, move to stop 3
  await pg.locator('#a-conn').scrollIntoViewIfNeeded(); bx = await pg.locator('#a-conn').boundingBox();
  await pg.mouse.move(bx.x + 14, bx.y + 22); await pg.mouse.down(); await pg.mouse.move(bx.x + bx.width * 0.66, bx.y + 22, { steps: 6 });
  ok(/2|3/.test(await pg.locator('[data-sld=conn] .sticks .on').textContent().catch(() => '')), 'dragging moves the tick highlight live');
  await pg.mouse.up(); await pg.waitForTimeout(150);
  s = await state(pg); ok(s.a.conn === 2, 'drag to stop 3 saves 2 (got ' + s.a.conn + ')');
  ok(await pg.locator('.fold.explain[open]').count() === 0 && await pg.locator('.fold.explain summary').count() === 1, 'explanation folded');
  await pg.click('.fold.explain summary'); ok(await pg.isVisible('.fold.explain dl'), 'fold opens');
  await sw(pg, 390); ok(!pg.errs.length, 'no errors on sliders ' + pg.errs.join('|'));
  await pg.context().close();
  // aria
  pg = await open(s => { s.screen = 's5'; s.a.ambition = { guest: 2 }; s.a.conn = null; });
  ok(/AI acts, we check afterwards/.test(await pg.getAttribute('#a-guest', 'aria-valuetext')), 'aria-valuetext names the stop');
  ok(await pg.getAttribute('#a-commercial', 'aria-valuetext') === 'Not answered yet', 'unset aria-valuetext');
  // missing flagged and focus
  await pg.click('text=See my AI strategy'); await pg.waitForTimeout(200);
  ok(await pg.locator('.q.missing').count() === 4, 'four unanswered sliders flagged (got ' + await pg.locator('.q.missing').count() + ')');
  await pg.context().close();
  // 320 px
  pg = await open(s => { s.screen = 's5'; }, { width: 320, height: 700 }); await sw(pg, 320); await pg.context().close();

  // ---- ranking
  pg = await open(s => { s.screen = 's2'; s.a.rank = []; s.a.rankSet = false; });
  ok(await pg.isVisible('text=This order is right'), 'unconfirmed order asks for confirmation');
  let h = await pg.locator('.rank .rh').nth(0).boundingBox();
  await pg.mouse.click(h.x + 5, h.y + 5); await pg.waitForTimeout(150);
  s = await state(pg); ok(!s.a.rankSet, 'tapping a handle without moving does not save an order');
  ok(await pg.locator('.rank li.drag').count() === 0, 'no row left in drag state after a tap');
  await pg.evaluate(() => document.querySelector('.rank').scrollIntoView({ block: 'center' })); h = await pg.locator('.rank .rh').nth(0).boundingBox(); let last = await pg.locator('.rank li').nth(3).boundingBox();
  await pg.mouse.move(h.x + 5, h.y + 10); await pg.mouse.down(); await pg.mouse.move(h.x + 5, last.y + last.height - 4, { steps: 10 }); await pg.mouse.up(); await pg.waitForTimeout(150);
  s = await state(pg); ok(s.a.rankSet && s.a.rank[3] === 'commercial' && s.a.rank.length === 4, 'drag first to last saves ' + JSON.stringify(s.a.rank));
  ok(await pg.isVisible('text=Order saved'), 'saved line shows');
  ok((await pg.locator('.rank .rk').allTextContents()).join('') === '1234', 'numbers stay 1-4');
  // drag beyond the list and back
  await pg.evaluate(() => document.querySelector('.rank').scrollIntoView({ block: 'center' })); h = await pg.locator('.rank .rh').nth(1).boundingBox();
  await pg.mouse.move(h.x + 5, h.y + 10); await pg.mouse.down(); await pg.mouse.move(h.x + 5, h.y - 400, { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(150);
  s = await state(pg); ok(new Set(s.a.rank).size === 4, 'dragging far up keeps 4 distinct areas ' + JSON.stringify(s.a.rank));
  await pg.click('[aria-label^="Move"][aria-label$="down"]:not([disabled])'); s = await state(pg); ok(new Set(s.a.rank).size === 4, 'arrows still work after drag');
  ok(!pg.errs.length, 'no errors on ranking ' + pg.errs.join('|')); await pg.context().close();
  // touch: handle has touch-action none
  pg = await open(s => { s.screen = 's2'; }, { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
  ok(await pg.evaluate(() => getComputedStyle(document.querySelector('.rank .rh')).touchAction) === 'none', 'handle blocks page scroll while dragging on touch');
  const box = await pg.locator('.rank .rh').nth(0).boundingBox(); ok(box.width >= 24 && box.height >= 44, 'handle target size ' + box.width + 'x' + box.height);
  await pg.context().close();

  // ---- systems
  pg = await open(s => { s.screen = 's3'; s.a.systems = []; s.a.connSys = []; s.a.connSet = false; s.a.connNone = false; s.a.connected = ''; });
  ok(await pg.locator('[data-csys]').count() === 0, 'no switches before ticking');
  await pg.click('label[for=s-pos]'); ok(await pg.locator('#c-pos').count() === 1, 'switch appears inside a ticked tile');
  ok(/not answered yet/.test(await pg.textContent('.connres')), 'connected: not answered yet');
  await pg.click('label[for=c-pos]'); s = await state(pg); ok(s.a.connected === 'most' && s.a.connSys.includes('pos'), 'one of one connected = Most (' + s.a.connected + ')');
  await pg.click('label[for=s-crm]'); await pg.click('label[for=s-erp]'); s = await state(pg);
  ok(s.a.connected === 'some', '1 of 3 = Some (' + s.a.connected + ')');
  ok(/1 of 3/.test(await pg.textContent('.connres')), 'line says 1 of 3');
  await pg.click('label[for=c-none]'); s = await state(pg); ok(s.a.connected === 'none' && !s.a.connSys.length, 'None of them clears switches');
  ok(!(await pg.isChecked('#c-pos')), 'pos switch off after None');
  await pg.click('label[for=c-crm]'); s = await state(pg); ok(!s.a.connNone && s.a.connected === 'some', 'a switch clears None');
  await pg.click('label[for=s-crm]'); s = await state(pg); ok(!s.a.connSys.includes('crm') && s.a.connected !== 'most', 'unticking a system drops its switch: ' + s.a.connected);
  await pg.focus('#c-pos').catch(() => {}); if (await pg.locator('#c-pos').count()) { await pg.keyboard.press('Space'); s = await state(pg); ok(s.a.connSys.includes('pos'), 'Space toggles a switch'); }
  // untick all -> none
  for (const id of ['pos', 'erp']) if (await pg.isChecked('#s-' + id)) await pg.click('label[for=s-' + id + ']');
  s = await state(pg); ok(s.a.connected === 'none' && !s.a.systems.length, 'no systems = none');
  await sw(pg, 390); ok(!pg.errs.length, 'no errors on systems ' + pg.errs.join('|')); await pg.context().close();
  pg = await open(s => { s.screen = 's3'; s.a.systems = ['pos', 'crm']; s.a.connSet = false; s.a.connSys = []; s.a.connected = ''; });
  await pg.click('text=Next'); ok(/which systems are connected/.test(await pg.textContent('.warnline').catch(() => '')), 'ticked systems with no switch and no None are flagged');
  ok(await pg.locator('fieldset.q.missing[data-field=systems]').count() === 1, 'merged question marked missing');
  await pg.context().close();
  pg = await open(s => { s.screen = 's3'; s.a.systems = C_ALL(); s.a.connSet = true; s.a.connSys = s.a.systems.slice(0, 20); }, { width: 320, height: 700 });
  await sw(pg, 320); await pg.context().close();

  // ---- answer bars, planned month, Don't know yet removed
  pg = await open(s => { s.screen = 'r3'; s.r.A = { m1: 'pl', m2: 'k', m3: 'y' }; s.r.PD = {}; });
  ok(await pg.locator('#view .chips.seg .chip:has-text("know yet")').count() === 0, 'no Don\'t know yet on must-haves');
  ok(await pg.locator('input[name=m2]:checked').count() === 0, 'saved Don\'t know yet cleared');
  ok(await pg.isVisible('#pd-m1'), 'month picker under Planned');
  await pg.selectOption('#pd-m1', { index: 3 }); const mv = await pg.inputValue('#pd-m1');
  await pg.reload(); await pg.waitForTimeout(400); ok(await pg.inputValue('#pd-m1') === mv, 'month kept after reload');
  await pg.click('label[for=x-m1-y]'); ok(!(await pg.isVisible('#pd-m1')), 'month hidden after Yes');
  await pg.click('label[for=x-m1-pl]'); ok(await pg.inputValue('#pd-m1') === mv, 'month comes back with Planned');
  ok(await pg.evaluate(() => document.activeElement && document.activeElement.id) === 'x-m1-pl', 'focus stays on the answer');
  await pg.click('[data-ract=next]'); await pg.waitForTimeout(200);
  const wl = await pg.textContent('.warnline').catch(() => ''); ok(/A budget|Budget/.test(wl) && !/know yet/.test(wl), 'cleared must-have asked again: ' + wl.slice(0, 120));
  await sw(pg, 390); await pg.context().close();
  pg = await open(s => { s.screen = 'r3'; }, { width: 320, height: 700 }); await sw(pg, 320);
  const segH = await pg.locator('.chips.seg .chip').first().boundingBox(); ok(segH.height >= 44, 'answer segment tall enough ' + segH.height); await pg.context().close();
  pg = await open(s => { s.screen = 'ai'; s.p.Q = { q1: 'u', q2: 'u' }; });
  ok(await pg.locator('#view .chips.seg .chip:has-text("know yet")').count() === 0, 'intro: only Yes / No');
  ok(await pg.locator('.chips.seg').first().locator('.chip').count() === 2, 'intro bars have two answers');
  ok(await pg.locator('input[name=p-q1]:checked').count() === 0, 'intro saved u cleared');
  await pg.context().close();

  // ---- every screen: no visible "know yet", no overflow, no errors
  const screens = ['welcome', 'ai', 'cover', 's1', 's2', 's3', 's4', 's5', 'results', 'readiness', 'r1', 'r3', 'r4', 'rres', 'impl', 'i1', 'i2', 'i3', 'i4'];
  for (const w of [390, 1280]) for (const sc of screens) {
    pg = await open(s => { s.screen = sc; }, { width: w, height: 800 });
    await pg.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
    const txt = await pg.evaluate(() => document.getElementById('view').innerText);
    const m = txt.match(/.{0,70}know yet.{0,40}/i); ok(!m, sc + ' @' + w + ' shows "know yet": ' + (m ? m[0].replace(/\s+/g, ' ') : ''));
    await sw(pg, w); ok(!pg.errs.length, sc + ' errors ' + pg.errs.join('|')); await pg.context().close();
  }
  console.log(n + ' checks, ' + bad.length + ' failed'); await b.close();
})();
function C_ALL() { return ['channel-manager', 'booking-engine', 'crs', 'gds', 'rms', 'rate-shopper', 'crm', 'reputation', 'sales-catering', 'messaging', 'guest-app', 'kiosk', 'door-locks', 'payments', 'pos', 'table-booking', 'spa-booking', 'wifi', 'phone', 'housekeeping-app', 'maintenance', 'bms', 'sensors', 'procurement', 'accounting', 'erp', 'hr-payroll', 'bi']; }
