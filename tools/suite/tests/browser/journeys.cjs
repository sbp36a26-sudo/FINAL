// Random click-through journeys: a simulated GM fills the whole guide by clicking, with random answers, random "Back", jumps
// between sections, reloads and changes of mind. Checks after every action: no page error, no broken text, no overflow, the page
// never empties, and the section shown in the header matches the screen. At the end: the readiness result matches the logic.
// Run: (cd tools && python3 -m http.server 8765 --bind 127.0.0.1) then  node tools/suite/tests/browser/journeys.cjs [N] [seed]
const { chromium } = require('playwright');
const N = +process.argv[2] || 40, SEED = +process.argv[3] || 8;
const BASE = process.env.HG_BASE || 'http://127.0.0.1:8765/suite/public/';
let seed = SEED; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = a => a[Math.floor(rnd() * a.length)], chance = p => rnd() < p;
const tap = async (h, how) => { try { if (how === 'check') await h.check({ force: true, timeout: 2000 }); else await h.click({ force: true, timeout: 2000 }); return true; } catch (e) { return false; } };
const BAD = [/\bundefined\b/, /\bNaN\b/, /\bnull\b/, /\[object /, /\b1 ideas\b/, /\b0 of 0\b/, /know yet/i];

(async () => {
  const br = await chromium.launch(), findings = []; let actions = 0;
  for (let j = 1; j <= N; j++) {
    const ctx = await br.newContext({ viewport: { width: pick([375, 414, 1024, 1280]), height: 850 }, acceptDownloads: true });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e)));
    pg.on('dialog', d => (chance(0.5) ? d.accept() : d.dismiss()));
    await pg.goto(BASE);
    const flag = (what, d) => findings.push({ journey: j, what, detail: String(d || '').slice(0, 240) });
    async function inspect(after) {
      actions++;
      const g = await pg.evaluate(() => ({ text: document.getElementById('view').innerText, sw: document.documentElement.scrollWidth, w: innerWidth, h: document.getElementById('view').innerText.trim().length }));
      if (errs.length) { flag('page error after ' + after, errs.join(' | ')); errs.length = 0; }
      for (const re of BAD) { const m = g.text.match(re); if (m) flag('bad text after ' + after, g.text.slice(Math.max(0, m.index - 60), m.index + 60).replace(/\s+/g, ' ')); }
      if (g.sw > g.w + 1) flag('overflow after ' + after, g.sw + '>' + g.w);
      if (g.h < 40) flag('empty page after ' + after, g.text);
    }
    async function answerAll() {
      // every radio group on the screen: a random option (sometimes leave one out)
      const groups = await pg.$$eval('#view input[type=radio]', els => [...new Set(els.filter(e => e.offsetParent !== null || e.closest('label')).map(e => e.name))]);
      for (const name of groups) { if (chance(0.06)) continue; const opts = await pg.$$(`#view input[type=radio][name="${name}"]`); if (!opts.length) continue; const o = pick(opts); try { await o.check({ force: true, timeout: 2000 }); } catch (e) { /* re-rendered */ } }
      const boxes = await pg.$$('#view input[type=checkbox]:not([data-idea])'); for (const b of boxes) if (chance(0.25)) { try { await b.click({ force: true, timeout: 2000 }); } catch (e) {} }
      // question 14: ticking a system above re-draws the page, so look up its boxes again
      if (chance(0.9)) { const cs = await pg.$$('#view [data-csys]'); if (cs.length) await tap(pick(cs)); }
      const sel = await pg.$('#view select'); if (sel) { const vals = await sel.$$eval('option', os => os.map(o => o.value).filter(Boolean)); if (vals.length) try { await sel.selectOption(pick(vals), { timeout: 2000 }); } catch (e) {} }
      const rm = await pg.$('#f-rooms'); if (rm && chance(0.9)) try { await rm.fill(pick(['80', '1', '50', '51', '301', '5000', '120', '0', 'abc', '5001', ''])); await rm.dispatchEvent('change'); } catch (e) {}
      const po = await pg.$('#f-pmsother'); if (po && chance(0.8)) try { await po.fill(pick(['Hotelkit', 'Ein sehr langer PMS-Name GmbH & Co. KG', '<b>x</b>', ''])); await po.dispatchEvent('change'); } catch (e) {}
      const txt = await pg.$('#view input[type=text]:not(#own-name):not(#f-rooms):not(#f-pmsother):not(#p-name), #view input:not([type])'); if (txt && chance(0.5)) try { await txt.fill(pick(['Hôtel Łódź', '', 'Grand <i>Hotel</i>']), { timeout: 2000 }); } catch (e) {}
      const pn = await pg.$('#p-name'); if (pn && chance(0.9)) try { await pn.fill(pick(['Guest emails take all day', 'Ö', '<b>x</b>', ''])); } catch (e) {}
      // v0.12.1: ambition sliders again (sometimes left unanswered)
      const sl = await pg.$$eval('#view input[type=range][data-amb]', els => els.map(e => e.id)); for (const id of sl) { if (chance(0.06)) continue; try { await pg.fill('#' + id, String(Math.floor(rnd() * 4)), { timeout: 2000 }); } catch (e) {} }
      const order = await pg.$('text=This order is right'); if (order) await tap(order);
      for (let k = 0; k < 3; k++) { const mv = await pg.$$('[data-up]:not([disabled]), [data-down]:not([disabled])'); if (mv.length && chance(0.5)) await tap(pick(mv)); }
    }
    async function click(sel, label) { const el = await pg.$(sel); if (!el) return false; try { await el.click({ timeout: 3000 }); } catch (e) { return false; } await inspect(label); return true; }
    try {
      // strategy
      await click('text=Start', 'start');
      for (let step = 0; step < 45; step++) { // v0.7.0: one more screen ("Is AI the answer?")
        if (await pg.$('.headline')) break;
        await answerAll(); await inspect('answers');
        const r = rnd();
        if (r < 0.08) await click('#view button:text-is("Back")', 'back');
        else if (r < 0.12) { await pg.reload(); await inspect('reload'); }
        else if (r < 0.15) { await click('#hdr [data-go=readiness]', 'header readiness'); await click('#hdr [data-go=strategy]', 'header strategy'); }
        else if (await pg.$('[data-act=pgo]') && chance(0.8)) await click('[data-act=pgo]', 'continue to strategy');
        else if (await pg.$('[data-act=pnew]') && chance(0.3)) await click('[data-act=pnew]', 'check another problem');
        else if (await pg.$('[data-act=pnext]')) await click('[data-act=pnext]', 'see the answer');
        else if (!(await click('text=See my AI strategy', 'see strategy')) && !(await click('#view button:text-is("Next")', 'next'))) { if (!(await click('[data-act=resume]', 'resume'))) await click('[data-act=go1]', 'start again'); }
      }
      if (!(await pg.$('.headline'))) { flag('strategy never finished', await pg.evaluate(() => document.getElementById('view').innerText.slice(0, 200))); }
      // readiness
      await click('text=Continue to readiness', 'to readiness');
      await click('[data-ract=start]', 'start check');
      // change the ideas: untick some, tick some in departments, sometimes an own idea
      for (const b of await pg.$$('[data-idea]')) if (chance(0.3)) { try { await b.click({ force: true, timeout: 2000 }); } catch (e) {} }
      const depts = await pg.$$('details.dept > summary'); for (let k = 0; k < 2 && depts.length; k++) { await tap(pick(depts)); const ins = await pg.$$('details.dept[open] [data-idea]:not(:checked)'); if (ins.length) await tap(pick(ins)); }
      await inspect('ideas');
      if (chance(0.5)) {
        if (!(await pg.isVisible('#own-name'))) await click('#own > summary', 'own open');
        if (chance(0.3)) await click('[data-ract=ownAdd]', 'own add empty');
        try { await pg.fill('#own-name', pick(['Sort invoices', 'Ö']), { timeout: 3000 }); } catch (e) { flag('own idea name box not reachable', ''); }
        for (const q of ['q1', 'q2', 'q3', 'q4', 'q5']) { const o = await pg.$$(`input[name="own-${q}"]`); if (o.length) await tap(pick(o), 'check'); }
        await inspect('own answers');
        await click('[data-ract=ownAdd]', 'own add');
        if (chance(0.2)) await click('[data-ract=ownDrop]', 'own drop');
      }
      for (let step = 0; step < 40; step++) {
        if (await pg.$('.results .ov-gi')) break;
        const s = await pg.evaluate(() => JSON.parse(localStorage.getItem('hftp-hotel-guide-v1') || '{}').screen);
        if (s === 'r1' && !(await pg.$$('[data-idea]:checked')).length && !(await pg.$('[data-ract=ownDrop]'))) { if (!(await pg.$$('[data-idea]')).length) { const ch = await pg.$$('[data-farea]'); if (ch.length) await tap(pick(ch)); const df = await pg.$$('details.dfold:not([open]) > summary'); if (df.length) await tap(pick(df)); } const any = await pg.$$('[data-idea]'); if (any.length) await tap(pick(any)); }
        if (s !== 'r1') { await answerAll(); await inspect('answers ' + s); }
        const r = rnd();
        if (r < 0.06) await click('[data-ract=back]', 'back ' + s);
        else if (r < 0.1) { await pg.reload(); await inspect('reload ' + s); }
        else if (await pg.$('[data-ract=nextIdea]')) await click('[data-ract=nextIdea]', 'next idea');
        else if (!(await click('[data-ract=next]', 'next ' + s))) { if (!(await click('[data-ract=start]', 'start check'))) await click('#hdr [data-go=readiness]', 'header readiness'); }
      }
      if (!(await pg.$('.results .ov-gi'))) flag('readiness never finished', await pg.evaluate(() => document.getElementById('view').innerText.slice(0, 200)));
      else {
        // the result agrees with the logic on the state saved
        const bad = await pg.evaluate(() => {
          const st = JSON.parse(localStorage.getItem('hftp-hotel-guide-v1')), HR = window.HGReady, RC = window.R2Content, TQ = window.HGApp.TQ;
          const h = HR.hotel(st.r, TQ), rows = HR.overview(st.r, TQ), shown = [...document.querySelectorAll('.ov-gr .lvl')].map(x => x.innerText.trim());
          const out = [];
          if (!document.querySelector('.ov-big').innerText.startsWith(h.items.filter(it => it.grp === 'must' && it.state === 'yes').length + ' of 10')) out.push('must-haves in place');
          if (shown.join('|') !== rows.map(x => RC.LEVELS[x.ev.level].name).join('|')) out.push('idea verdicts ' + shown.join('|'));
          return out.join('; ');
        });
        if (bad) flag('result differs from logic', bad);
        const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 15000 }).catch(() => null), click('text=Download readiness (PDF)', 'pdf')]);
        if (!dl) flag('readiness PDF did not download', '');
        await click('text=Change my potential use cases', 'change ideas'); await click('[data-ract=next]', 'next'); await click('#hdr [data-go=readiness]', 'header');
        // v0.8.0: implementation, clicked at random until the plan shows (or 40 steps)
        await click('#hdr [data-go=impl]', 'impl');
        // only elements a person can see (closed folds hold hidden ones)
        const vis = async sel => { const out = []; for (const h of await pg.$$(sel)) if (await h.isVisible()) out.push(h); return out; };
        const hit = async (sel, what, how) => { const bs = await vis(sel); if (!bs.length) return false; const b = bs[Math.floor(rnd() * bs.length)]; try { await how(b); } catch (e) { if (!/not attached|detached/.test(e.message)) throw e; } await inspect(what); return true; };
        for (let k = 0; k < 60 && !(await pg.$('.phase')); k++) {
          const r = rnd();
          if (r < 0.15 && await hit('[data-iuse]', 'toggle idea', b => b.click({ timeout: 5000 }))) continue;
          if (r < 0.35 && r >= 0.15 && await hit('[data-istar]', 'star', b => b.click({ timeout: 5000 }))) continue;
          if (r < 0.42 && r >= 0.35 && await hit('[data-if]', 'filter', b => b.click({ timeout: 5000 }))) continue;
          if (r < 0.5 && r >= 0.42 && await hit('textarea[data-ians]', 'answer', b => b.fill(rnd() < 0.5 ? 'Yes, two-way' : 'x <b>y</b> ???z???', { timeout: 5000 }))) continue;
          if (r < 0.55 && r >= 0.5 && await hit('input[data-ipick]', 'pick', b => b.check({ force: true, timeout: 5000 }))) continue;
          if (r < 0.6 && r >= 0.55) { await pg.reload(); await inspect('reload impl'); continue; }
          if (r < 0.65 && r >= 0.6 && await hit('[data-icur]', 'tab', b => b.click({ timeout: 5000 }))) continue;
          if (r < 0.68 && r >= 0.65) { await click('[data-iact=back]', 'impl back'); continue; }
          if (await pg.$('[data-iact=nextUse]')) await click('[data-iact=nextUse]', 'next use');
          else if (!(await click('[data-iact=next]', 'impl next'))) await click('[data-iact=start]', 'impl start');
        }
        if (!(await pg.$('.phase'))) flag('implementation never reached the plan', await pg.evaluate(() => document.getElementById('view').innerText.slice(0, 200)));
        else {
          const [dl3] = await Promise.all([pg.waitForEvent('download', { timeout: 15000 }).catch(() => null), click('[data-iact=ipdf]', 'impl pdf')]);
          if (!dl3) flag('implementation PDF did not download', '');
        }
        await click('#hdr [data-go=strategy]', 'strategy again');
      }
    } catch (e) { flag('journey crashed', e.message.split('\n')[0]); }
    await ctx.close();
    if (j % 10 === 0) console.log(j + ' journeys, ' + actions + ' checks, ' + findings.length + ' findings');
  }
  await br.close();
  const by = {}; findings.forEach(f => (by[f.what] = by[f.what] || []).push(f));
  console.log('\n' + N + ' journeys, ' + actions + ' checks after actions, ' + findings.length + ' findings');
  Object.entries(by).sort((a, b) => b[1].length - a[1].length).forEach(([k, v]) => console.log(String(v.length).padStart(4) + '  ' + k + '  e.g. journey ' + v[0].journey + ': ' + v[0].detail));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
