// Scenario sweep for the Hotel AI guide: N random hotels (default 500), each loaded into the real page and checked on every screen.
// Run: (cd tools && python3 -m http.server 8765 --bind 127.0.0.1) then  node tools/suite/tests/browser/scenarios.cjs [N] [seed] [report.json]
// Each scenario: a random hotel (profile, pains, systems, AI tools, ambition), random ideas (catalogue, sometimes an own idea,
// sometimes one stopped by question 1), random must-haves and per-idea answers, a random screen width. Checks per screen:
// no page error, no "undefined"/"NaN"/"null"/"[object" text, no broken plural, no horizontal overflow, the verdicts and lists the
// page shows equal what the logic computes, and both PDFs build. Every finding is written to the report with its scenario.
const { chromium } = require('playwright');
const fs = require('fs');
const N = +process.argv[2] || 500, SEED = +process.argv[3] || 36, OUT = process.argv[4] || '';
const BASE = process.env.HG_BASE || 'http://127.0.0.1:8765/suite/public/';
let seed = SEED; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = a => a[Math.floor(rnd() * a.length)], chance = p => rnd() < p;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NAMES = ['', 'Hotel Test', 'Grand Hôtel <b>&amp;</b> "Spa"', 'Zürich Łódź Ōsaka Hôtel', 'A', 'Hotel ' + 'Very Long Name '.repeat(5), "L'Auberge d'Été", 'Hotel 🐦 Bird'];
const OWN = ['Sort supplier invoices', 'x', 'Predict which guests <script>alert(1)</script> will cancel', 'Ein sehr langer Ideenname, der genau achtzig Zeichen hat und weiter geht bis hier', 'Café “menu” translation'];

(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext();
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errs.push('console: ' + m.text()); });
  await pg.goto(BASE);
  const M = await pg.evaluate(() => {
    const C = window.HG_CFG, TQ = window.HGApp.TQ, D = JSON.parse(document.getElementById('hg-data').textContent);
    return { countries: Object.keys(C.countries), rooms: C.rooms.map(x => x[0]), classes: C.classes.map(x => x[0]), locations: C.locations.map(x => x[0]),
      structures: C.structures.map(x => x[0]), rolesBy: C.rolesByStructure, service: C.service.map(x => x[0]), areas: C.areas.map(x => x[0]), depts: C.departments.map(x => x[0]),
      pms: C.pms.map(x => x[0]), systems: C.systems.map(x => x[0]), connected: C.connected.map(x => x[0]), tools: C.jobTools.slice(), chatAcc: C.chatAccounts.map(x => x[0]),
      vend: (V => Object.fromEntries(Object.keys(V.u).map(u => [u, V.u[u].map(r => r[0])])))(JSON.parse(document.getElementById('hg-vend').textContent)), uses: Object.keys(TQ.uses), qs: Object.fromEntries(Object.keys(TQ.uses).map(u => [u, TQ.uses[u].qs.map(q => q.id)])), musts: window.R2Content.MUSTS.map(m => m.id), qids: window.R2Logic.QIDS, names: D.names };
  });
  const findings = []; let checks = 0;
  const flag = (sc, screen, what, detail) => { findings.push({ scenario: sc.i, screen, what, detail: String(detail || '').slice(0, 300), seed: SEED }); };

  function scenario(i) {
    const st = pick(M.structures), a = { name: pick(NAMES), roomCount: String(pick([1, 12, 50, 51, 100, 101, 200, 201, 300, 301, 480, 5000])), rooms: '', cls: pick(M.classes), location: pick(M.locations), country: pick(M.countries), fnb: pick(['yes', 'no']), spa: pick(['yes', 'no']),
      structure: st, role: pick(M.rolesBy[st]), roleOther: '', service: pick(M.service), rank: shuffle(M.areas), rankSet: true, depts: shuffle(M.depts).slice(0, Math.floor(rnd() * 4)),
      pms: pick(M.pms), systems: shuffle(M.systems).slice(0, Math.floor(rnd() * 5)), connected: pick(M.connected), tools: {}, ambition: {}, conn: Math.floor(rnd() * 4) };
    a.rooms = a.roomCount <= 50 ? '0-50' : a.roomCount <= 100 ? '50-100' : a.roomCount <= 200 ? '100-200' : a.roomCount <= 300 ? '200-300' : '300-plus';
    a.pmsOther = a.pms === 'other' ? pick(['Hotelkit', 'Ein sehr langer PMS-Name GmbH & Co. KG 2026', '<b>x</b>']) : '';
    if (a.role === 'other') a.roleOther = pick(['Revenue analyst', 'IT', 'A very long role name xx'.slice(0, 32)]);
    shuffle(M.tools).slice(0, Math.floor(rnd() * 4)).forEach(t => { a.tools[t] = pick(['works', 'not']); });
    // v0.12.0: AI inside the software, general assistants, own tools; connected systems by switch
    a.insideUse = pick(['yes', 'no', 'unsure']); a.insideAreas = []; a.insideOn = '';
    if (a.insideUse === 'yes') { a.insideAreas = shuffle(M.areas).slice(0, 1 + Math.floor(rnd() * 3)); a.insideOn = pick(['yes', 'no']); a.tools.inside = pick(['works', 'not']); }
    a.chatUse = pick(['yes', 'no']); a.chatAcc = ''; if (a.chatUse === 'yes') { a.chatAcc = pick(M.chatAcc); a.tools.chatgpt = pick(['works', 'not']); }
    a.others = chance(0.3) ? [{ name: pick(['Energy saving', 'Ein sehr langes eigenes Werkzeug XYZ', '<i>x</i>']), area: pick(M.areas), rate: pick(['works', 'not']) }] : [];
    a.connSet = true; a.connSys = a.systems.filter(() => chance(0.5));
    const style = pick(['low', 'mid', 'high', 'mixed']);
    M.areas.forEach(x => { a.ambition[x] = style === 'low' ? Math.floor(rnd() * 2) : style === 'high' ? 2 + Math.floor(rnd() * 2) : Math.floor(rnd() * 4); });
    // readiness
    const mood = pick(['allYes', 'allYes', 'oneNo', 'planned', 'unknown', 'random', 'mostlyYes']);
    const ans = () => mood === 'allYes' ? 'y' : mood === 'unknown' ? pick(['n', 'pl', 'y']) : mood === 'planned' ? pick(['pl', 'y']) : mood === 'mostlyYes' ? pick(['y', 'y', 'y', 'pl', 'n']) : pick(['y', 'pl', 'n']);
    const A = {}; M.musts.forEach(m => { A[m] = ans(); }); if (mood === 'oneNo') A[pick(M.musts)] = 'n';
    const uses = shuffle(M.uses).slice(0, 1 + Math.floor(rnd() * (chance(0.15) ? 10 : 4)));
    const T = {}; uses.forEach(u => M.qs[u].forEach(q => { if (!chance(mood === 'unknown' ? 0.6 : 0.15)) T[q] = ans(); }));
    let own = { name: '', Q: {} };
    const ownMode = pick(['none', 'none', 'added', 'stopped', 'draft']);
    if (ownMode !== 'none') {
      own = { name: pick(OWN), Q: {} };
      M.qids.forEach(q => { own.Q[q] = q === 'q1' ? (ownMode === 'stopped' ? 'y' : 'n') : pick(['y', 'pl', 'n']); });
      if (ownMode === 'draft') own.name = ''; // v0.7.0: an own idea needs only a name, so a draft is one without a name
      if (ownMode === 'added' && chance(0.5)) { own.Q = {}; } // v0.7.0: added by name only
      else if (ownMode === 'added' && chance(0.5)) own.from = 'start';
      if (ownMode === 'added' || ownMode === 'stopped') uses.push('own'); // a stopped one must be filtered out on load
    }
    const width = pick([360, 375, 414, 768, 1024, 1280, 1440]);
    // v0.7.0: the problem checked at the start ("Is AI the answer?"): none, partly, or all five answered
    const p = { name: chance(0.8) ? pick(OWN) : '', Q: {} }; const pm = pick(['none', 'part', 'full', 'full']);
    if (pm !== 'none') M.qids.forEach(q => { if (pm === 'full' || chance(0.5)) p.Q[q] = pick(['y', 'n']); });
    // v0.8.0: implementation: ideas, a random shortlist with notes and a pick, random filters
    const iu = shuffle(uses.filter(u => u !== 'own').concat(shuffle(M.uses).slice(0, Math.floor(rnd() * 3)))).filter((u, k, x) => x.indexOf(u) === k).slice(0, 1 + Math.floor(rnd() * 5));
    if (uses.includes('own') && chance(0.5)) iu.push('own');
    const I = { uses: iu, seeded: true, cur: pick(iu), f: { hotel: chance(0.3), eu: chance(0.2), pms: chance(0.2) }, short: {}, ans: {}, pick: {}, screen: '' };
    iu.forEach(u => { const vs = shuffle(M.vend[u] || []).slice(0, Math.floor(rnd() * 4)); if (vs.length) { I.short[u] = vs; if (chance(0.5)) I.pick[u] = pick(vs); vs.forEach(v => { if (chance(0.4)) I.ans[u + '|' + v + '|0'] = pick(OWN); if (chance(0.2)) I.ans[u + '|' + v + '|note'] = pick(NAMES) || 'x'; }); } });
    if (chance(0.1)) I.short[iu[0]] = ['no-such-vendor'];
    return { i, I, a, r: { uses, seeded: true, own, A, T, cur: uses[0], kept: chance(0.3) ? Object.fromEntries(uses.map(u => [u, true])) : {}, done: true }, ownMode, mood, width, prior: chance(0.3), p };
  }

  const BAD = [/\bundefined\b/, /\bNaN\b/, /\bnull\b/, /\[object /, /\{list\}|\{\w+\}/, /\b1 ideas\b/, /\b1 questions\b/, /\b1 actions\b/, /\b0 of 0\b/, /Score: %/, /\s\.(\s|$)/, /,,|\.\./, /know yet/i];
  const SCREENS = ['ai', 'results', 'readiness', 'r1', 'r3', 'r4', 'rres', 'impl', 'i1', 'i2', 'i3', 'i4'];

  for (let i = 1; i <= N; i++) {
    const sc = scenario(i);
    await pg.setViewportSize({ width: sc.width, height: 900 });
    for (const screen of SCREENS) {
      errs.length = 0;
      const state = { v: 1, a: sc.a, screen, pre: [], done: true, showMissing: 0, r: Object.assign({ screen }, sc.r), p: sc.p, i: sc.I };
      const prof = sc.prior ? { name: 'Old', type: pick(['independent', 'managed', 'group']), model: pick(['owned', 'managed', 'franchised', '']), reps: 2 } : null;
      await pg.evaluate(([s, p]) => { localStorage.clear(); localStorage.setItem('hftp-hotel-guide-v1', JSON.stringify(s)); if (p) localStorage.setItem('hftp-hotel-profile-v1', JSON.stringify(p)); }, [state, prof]);
      await pg.reload();
      // the expected values, from the page's own logic on the state the page loaded
      const got = await pg.evaluate(() => {
        const st = JSON.parse(localStorage.getItem('hftp-hotel-guide-v1')), S = window.HGStrategy, C = window.HG_CFG, HR = window.HGReady, RC = window.R2Content;
        const TQ = window.HGApp.TQ;
        // the page's own loading rule (app.js load): unknown ids and an own idea that is not complete or was stopped are dropped
        st.r.uses = st.r.uses.filter(id => TQ.uses[id] || (id === HR.OWN && HR.ownReady(st.r)));
        const view = document.getElementById('view') || document.querySelector('main');
        const text = (view ? view.innerText : document.body.innerText);
        const sc = S.score(C, st.a), recs = S.recommend(C, st.a, sc.target.q);
        let rd = null;
        if (st.r && st.r.uses.length) {
          const h = HR.hotel(st.r, TQ), rows = HR.overview(st.r, TQ);
          rd = { hotel: RC.LEVELS[h.level].name, hotelLevel: h.level, mustYes: h.items.filter(it => it.grp === 'must' && it.state === 'yes').length, rows: rows.map(x => ({ id: x.id, level: x.ev.level, name: RC.LEVELS[x.ev.level].name, pct: x.ev.pct, kind: x.ev.kind })) };
        }
        const ovw = [...document.querySelectorAll('.ov-gr')].map(g => [g.querySelector('.ov-gn').innerText.trim(), g.querySelector('.lvl').innerText.trim(), g.querySelector('.ov-sp').innerText.trim()]);
        const big = (document.querySelector('.ov-big') || {}).innerText || '';
        return { screen: st.screen, uses: st.r.uses, text, headline: (document.querySelector('.headline') || {}).innerText || '', scrollW: document.documentElement.scrollWidth, w: window.innerWidth,
          wide: [...document.querySelectorAll('#view *')].filter(e => e.getBoundingClientRect().right > window.innerWidth + 1).slice(-2).map(e => e.tagName + '.' + e.className + ': ' + (e.innerText || e.value || '').slice(0, 50)).join(' | '),
          target: C.quadrants[sc.target.q].name, today: sc.today, tgt: sc.target, recs: recs.map(r => r.id), recShown: [...document.querySelectorAll('.recs .rn')].map(x => x.innerText), rd, ovw,
          vcards: [...document.querySelectorAll('.vcard:not(.best) h4')].map(x => x.innerText), vcount: (document.querySelector('.p3 .count') || {}).innerText || '',
          pool: (() => { if (st.screen !== 'i2') return null; const V = JSON.parse(document.getElementById('hg-vend').textContent), HI = window.HGImpl, u = st.i.uses.indexOf(st.i.cur) >= 0 ? st.i.cur : st.i.uses[0];
            if (u === 'own') return { own: true }; const pk = st.a.pms, b = HI.best(V, u, pk, st.i.uses.filter(x => x !== 'own'));
            return { all: HI.pool(V, u).length, shown: HI.filter(HI.pool(V, u), b.why === 'notread' ? Object.assign({}, st.i.f, { pms: false }) : st.i.f, pk).length, best: b.list.length }; })(),
          iUses: st.i ? st.i.uses : [], qas: document.querySelectorAll('.vq').length, phases: document.querySelectorAll('.phase').length,
          tabs: document.querySelectorAll('.tab').length, cards: document.querySelectorAll('.ideac').length, ideaRows: document.querySelectorAll('.tray .pick').length, big, fnb: st.a.fnb, spa: st.a.spa };
      });
      checks++;
      const where = screen + '@' + sc.width;
      if (errs.length) flag(sc, where, 'page error', errs.join(' | '));
      for (const re of BAD) { const m = got.text.match(re); if (m) flag(sc, where, 'bad text ' + re, got.text.slice(Math.max(0, m.index - 80), m.index + 80).replace(/\s+/g, ' ')); }
      if (got.scrollW > got.w + 1) flag(sc, where, 'horizontal overflow', got.scrollW + ' > ' + got.w + ' ' + got.wide);
      // loading rules
      if (got.uses.includes('own') && sc.ownMode !== 'added') flag(sc, where, 'own idea kept although ' + sc.ownMode, got.uses.join(','));
      if (sc.ownMode === 'added' && !got.uses.includes('own')) flag(sc, where, 'own idea dropped although complete', JSON.stringify(sc.r.own));
      if (screen === 'results') {
        if (got.headline.trim() !== got.target) flag(sc, where, 'strategy headline differs from target', got.headline + ' vs ' + got.target);
        if (got.recShown.length !== got.recs.length) flag(sc, where, 'recommendation count shown differs', got.recShown.length + ' vs ' + got.recs.length);
        if (got.recs.length < 3) flag(sc, where, 'fewer than 3 recommendations', got.recs.join(',') + ' target ' + got.target + ' fnb ' + got.fnb + ' spa ' + got.spa);
        if (new Set(got.recs).size !== got.recs.length) flag(sc, where, 'duplicate recommendation', got.recs.join(','));
        if (got.fnb === 'no' && got.recs.some(u => /^(fb|kc)-/.test(u))) flag(sc, where, 'F&B idea for a hotel without restaurant', got.recs.join(','));
        if (got.spa === 'no' && got.recs.includes('rm-8')) flag(sc, where, 'spa idea for a hotel without spa', got.recs.join(','));
        for (const v of [got.today.agency, got.today.conn, got.tgt.agency, got.tgt.conn]) if (!(v >= 0 && v <= 100)) flag(sc, where, 'score out of range', v);
      }
      if (screen === 'i2' && got.pool && !got.pool.own) {
        if (got.vcards.length !== got.pool.shown) flag(sc, where, 'vendor cards differ from the filtered pool', got.vcards.length + ' vs ' + got.pool.shown);
        const az = [...got.vcards].sort((x, y) => x.localeCompare(y, 'en', { sensitivity: 'base' })); if (JSON.stringify(az) !== JSON.stringify(got.vcards)) flag(sc, where, 'vendors not A–Z', got.vcards.slice(0, 5).join(', '));
        if (got.pool.best > 2) flag(sc, where, 'more than 2 best matches', got.pool.best);
        if (got.tabs !== got.iUses.length) flag(sc, where, 'implementation tabs differ from ideas', got.tabs + ' vs ' + got.iUses.length);
      }
      if (screen === 'i3') { const want = got.iUses.reduce((n, u) => n + ((sc.I.short[u] || []).filter(v => (M.vend[u] || []).includes(v)).length), 0); if (got.qas !== want) flag(sc, where, 'shortlist blocks differ', got.qas + ' vs ' + want); }
      if (screen === 'i4') {
        if (got.phases !== 3) flag(sc, where, 'plan phases', got.phases);
        const pdf3 = await pg.evaluate(() => { try { const b = [...document.querySelectorAll('[data-iact=ipdf]')][0]; return { ok: !!b }; } catch (e) { return { ok: false, e: String(e) }; } });
        if (!pdf3.ok) flag(sc, where, 'no PDF button', '');
      }
      if (screen === 'r1' && got.ideaRows !== got.uses.length) flag(sc, where, 'tray differs from chosen AI ideas', got.ideaRows + ' vs ' + got.uses.length);
      if (screen === 'r4' && got.tabs !== got.uses.length) flag(sc, where, 'tabs differ from ideas', got.tabs + ' vs ' + got.uses.length);
      if (screen === 'rres' && (sc.ownMode === 'stopped' || sc.ownMode === 'draft') && sc.r.own.name && got.ovw.some(r => (r[0] || '').indexOf(sc.r.own.name.slice(0, 20)) === 0)) flag(sc, where, 'stopped or unfinished own idea shown in the result', sc.r.own.name);
      if (screen === 'rres' && got.rd) {
        if (!got.big.startsWith(got.rd.mustYes + ' of 10')) flag(sc, where, 'must-haves in place shown differ', got.big + ' vs ' + got.rd.mustYes);
        if (got.ovw.length !== got.rd.rows.length) flag(sc, where, 'overview rows differ', got.ovw.length + ' vs ' + got.rd.rows.length);
        got.rd.rows.forEach((r, k) => {
          const row = got.ovw[k] || [];
          if (row[1] !== r.name) flag(sc, where, 'idea verdict shown differs', r.id + ': ' + row[1] + ' vs ' + r.name);
          if ((row[2] || '') !== (r.pct == null ? '–' : r.pct + '%')) flag(sc, where, 'idea score shown differs', r.id + ': ' + row[2] + ' vs ' + r.pct);
          if (got.rd.hotelLevel === 'notready' && /mustNo/.test(r.kind || '') === false && r.level === 'ready') flag(sc, where, 'idea Ready while hotel Not ready', r.id);
          if (r.id === 'own' && r.level === 'ready') flag(sc, where, 'own idea reached the top verdict', JSON.stringify(sc.r.own.Q));
        });
        if (got.cards !== got.rd.rows.length) flag(sc, where, 'idea cards differ', got.cards + ' vs ' + got.rd.rows.length);
        const order = { ready: 0, almost: 1, notready: 2, noinfo: 3 };
        for (let k = 1; k < got.rd.rows.length; k++) if (order[got.rd.rows[k].level] < order[got.rd.rows[k - 1].level]) flag(sc, where, 'overview not sorted', got.rd.rows.map(r => r.level).join(','));
        // the PDFs build without error
        const pdf = await pg.evaluate(() => {
          try {
            const st = JSON.parse(localStorage.getItem('hftp-hotel-guide-v1')), C = window.HG_CFG, S = window.HGStrategy, TQ = window.HGApp.TQ;
            const D = JSON.parse(document.getElementById('hg-data').textContent), names = Object.assign({}, D.names, { own: (st.r.own && st.r.own.name) || 'Your own idea' });
            const sc = S.score(C, st.a), f = JSON.parse(document.getElementById('hg-font').textContent);
            const d1 = window.HGPdf.build(C, S, st.a, sc, S.recommend(C, st.a, sc.target.q), D.names, window.jspdf, f);
            const d2 = window.HGPdf.readinessDoc(C, window.HGApp.readinessModel(), window.jspdf, f);
            return { ok: true, p1: d1.getNumberOfPages(), p2: d2.getNumberOfPages(), n: st.r.uses.length };
          } catch (e) { return { ok: false, e: String(e && e.stack || e).slice(0, 300) }; }
        });
        if (!pdf.ok) flag(sc, where, 'PDF failed', pdf.e);
        else { if (pdf.p1 < 1 || pdf.p1 > 4) flag(sc, where, 'strategy PDF pages out of range (v0.12.0: flows over 1 to 4)', pdf.p1); if (pdf.p2 < 1) flag(sc, where, 'readiness PDF empty', pdf.p2); }
      }
    }
    if (i % 50 === 0) console.log(i + ' scenarios, ' + checks + ' screens, ' + findings.length + ' findings');
  }
  await br.close();
  const byWhat = {}; findings.forEach(f => { const k = f.what; (byWhat[k] = byWhat[k] || []).push(f); });
  console.log('\n' + N + ' scenarios, ' + checks + ' screens checked, ' + findings.length + ' findings');
  Object.entries(byWhat).sort((x, y) => y[1].length - x[1].length).forEach(([k, v]) => console.log(String(v.length).padStart(5) + '  ' + k + '   e.g. #' + v[0].scenario + ' ' + v[0].screen + ': ' + v[0].detail.slice(0, 160)));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ n: N, seed: SEED, checks, findings }, null, 1));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
