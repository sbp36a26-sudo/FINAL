/* Hotel AI guide: the page. Shell with three sections (AI strategy · AI readiness · Implementation); strategy is built here, readiness
   opens the live readiness check, implementation is announced. Logic in strategy.js, every number and text in config.js. */
(function () {
  'use strict';
  var C = window.HG_CFG, S = window.HGStrategy;
  var KEY = 'hftp-hotel-guide-v1', PROFILE = 'hftp-hotel-profile-v1';
  var READINESS_URL = (window.HG_PUBLIC && window.HG_PUBLIC.readinessUrl) || '../';
  var DATA = JSON.parse(document.getElementById('hg-data').textContent), NAMES = DATA.names, DEPTS = DATA.depts;
  var TQ = JSON.parse(document.getElementById('hg-tq').textContent);
  var HR = window.HGReady, RL = window.R2Logic, RC = window.R2Content, HI = window.HGImpl, TL = window.HGTimeline;
  var VEND = JSON.parse(document.getElementById('hg-vend').textContent), CI = C.impl, CT = C.timeline;
  var view = document.getElementById('view'), hdr = document.getElementById('hdr');
  var STEPS = ['Your hotel', 'What matters to you', 'Your systems today', 'AI you already use', 'Your ambition'];
  var MIN = ['1.5', '1', '1.5', '1', '1.5'];

  var DKS = ['k', 'u']; // the ids of "Don't know yet" in the readiness content (Q1_ANSWERS 'u', ANSWERS 'k')
  var st = load(), storageOk = true;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function L(list, id) { return S.label(list, id); }
  function ucName(id) { return id === 'own' ? (st && st.r && HR.ownOf(st.r).name.trim() || 'Your own idea') : NAMES[id] || id; }

  // ---------- storage ----------
  function fresh() { return { v: 1, a: S.blank(), screen: 'welcome',pre: [], done: false, showMissing: 0, r: HR.blank(), p: blankP(), i: blankI() }; }
  /* v0.8.0: section 3, implementation. uses: the use cases looked at; short[use]: vendor ids on the shortlist; ans['use|vendor|n']: the
     hotel's notes on question n (n 'note' = free note); pick[use]: the vendor chosen for the pilot; f: the GM's filters. */
  function blankI() { return { uses: [], seeded: false, cur: '', f: {}, short: {}, ans: {}, pick: {}, screen: '' }; }
  function iOf(s) {
    var b = blankI(), i = s && s.i && typeof s.i === 'object' ? s.i : {};
    Object.keys(b).forEach(function (k) { if (!(k in i) || typeof i[k] !== typeof b[k] || Array.isArray(b[k]) !== Array.isArray(i[k])) i[k] = b[k]; });
    i.uses = i.uses.filter(function (id) { return NAMES[id] || id === HR.OWN; });
    return i;
  }
  /* v0.7.1 (owner, 10 Dec 2026): "Is AI the answer?" is its own section, the guide's introduction, before the three parts.
     v0.7.0 (owner, 10 Dec 2026): "Is AI the answer?" opens the guide: one problem of the GM's own, the live tool's five questions
     and its verdict, before the strategy. A verdict against AI advises; the GM may still go on to the strategy. */
  function blankP() { return { name: '', Q: {} }; }
  function pOf(s) { var p = s && s.p && typeof s.p === 'object' ? s.p : {}; return { name: typeof p.name === 'string' ? p.name : '', Q: p.Q && typeof p.Q === 'object' ? p.Q : {} }; }
  function pVerdict() { return RL.verdict(st.p.Q); }
  function pMissing() {
    var p = st.p, v = pVerdict(), m = [];
    if (!p.name.trim()) m.push('your problem in a few words');
    if (!v.stop) RC.QUESTIONS.forEach(function (q, i) { if (!RL.Q_OK[p.Q[q.id]]) m.push('question ' + (i + 1)); });
    return m;
  }
  function pDone() { return !pMissing().length; }
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { storageOk = false; }
    if (!s || s.v !== 1 || !s.a) s = fresh();
    var b = S.blank(); Object.keys(b).forEach(function (k) { if (!(k in s.a)) s.a[k] = b[k]; });
    S.migrate(C, s.a); // v0.5.0: the catalogue's areas and departments
    s.showMissing = 0; s.p = pOf(s); s.i = iOf(s);
    if (!s.r || typeof s.r !== 'object') s.r = HR.blank();
    var rb = HR.blank(); Object.keys(rb).forEach(function (k) { if (!(k in s.r)) s.r[k] = rb[k]; });
    s.r.own = HR.ownOf(s.r); delete s.r.Q; delete s.r.goOn; // v0.3.0: the five questions belong to an own idea only
    // v0.10.1 (owner): no "Don't know yet" answer any more; one saved earlier is cleared, so the question asks again
    [s.p.Q, s.r.A, s.r.T, s.r.own.Q].forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { if (DKS.indexOf(o[k]) >= 0) delete o[k]; }); });
    s.r.uses = (s.r.uses || []).filter(function (id) { return TQ.uses[id] || (id === HR.OWN && HR.ownReady(s.r)); });
    if (s.r.screen === 'r2') s.r.screen = 'r1'; if (s.screen === 'r2') s.screen = 'r1';
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { storageOk = false; } }
  function readProfile() { try { var p = JSON.parse(localStorage.getItem(PROFILE) || 'null'); return p && typeof p === 'object' ? p : null; } catch (e) { return null; } }
  function writeProfile(sc, recs) {
    try { localStorage.setItem(PROFILE, JSON.stringify(S.toProfile(C, readProfile(), st.a, sc, recs, new Date().toISOString()))); } catch (e) { /* stays in this page */ }
  }

  // ---------- header: the three sections ----------
  /* Design v0.9 (hotel-ai-guide-design skill): logo + name on the left, five tabs (Welcome, Introduction, 1 to 3) on the right.
     Each page has one colour (--p); on a phone the tabs become one five-segment strip with the current page's name. */
  function secOf(sc) { return sc === 'welcome' ? -1 : sc === 'ai' ? 0 : sc === 'readiness' || /^r(\d|res)$/.test(sc) ? 2 : isImpl(sc) ? 3 : 1; }
  var PG = { '-1': 'pg-welcome', 0: 'pg-intro', 1: 'pg-strategy', 2: 'pg-ready', 3: 'pg-impl' };
  function renderHdr() {
    var sec = secOf(st.screen);
    var items = [[-1, 'Welcome', 'welcome', ''], [0, 'Introduction', 'intro', ''], [1, 'AI strategy', 'strategy', '1'], [2, 'AI readiness', 'readiness', '2'], [3, 'Implementation', 'impl', '3']];
    var cur = items.filter(function (it) { return it[0] === sec; })[0];
    hdr.innerHTML = '<div class="brand"><span class="logo" aria-hidden="true">' + (window.HG_LOGO || '') + '</span><span class="bname">The Hotel AI Guide</span></div>' +
      '<nav class="sections" aria-label="Sections"><ol>' + items.map(function (it) {
        var done = it[0] === 1 && st.done || it[0] === 0 && pDone() || it[0] === 2 && st.r.done;
        return '<li class="' + (it[0] < 0 ? 'secw' : 'sec sec' + it[0]) + ' ' + PG[it[0]] + (it[0] === sec ? ' on' : '') + (done ? ' done' : '') + '"><button type="button" data-go="' + it[2] + '"' + (it[0] === sec ? ' aria-current="step"' : '') + '>' +
          '<span class="tl">' + (it[3] ? '<span class="n">' + it[3] + '</span> · ' : '') + it[1] + '</span>' + (done ? '<span class="ck" aria-label="done"> ✓</span>' : '') + '</button></li>';
      }).join('') + '</ol><p class="curname" aria-hidden="true">' + (cur[3] ? cur[3] + ' · ' : '') + cur[1] + '</p></nav>';
    var app = document.getElementById('app');
    app.className = 'wrap ' + PG[sec];
  }

  function isImpl(sc) { return sc === 'impl' || /^i\d$/.test(sc); }

  // ---------- small builders ----------
  function preTag(k) { return st.pre.indexOf(k) >= 0 ? ' <span class="tag pre">From your earlier answers</span>' : ''; }
  function miss(k) { return st.showMissing && S.missing(C, st.a, st.showMissing).indexOf(k) >= 0 ? ' missing' : ''; }
  function radios(name, list, cur, k, opts) {
    opts = opts || {};
    return '<div class="chips' + (opts.cards ? ' cards' : '') + '" role="radiogroup">' + list.map(function (o) {
      var id = 'r-' + name + '-' + o[0];
      return '<label class="chip' + (o[0] === cur ? ' on' : '') + '" for="' + id + '"><input type="radio" id="' + id + '" name="' + name + '" value="' + esc(o[0]) + '" data-k="' + k + '"' + (o[0] === cur ? ' checked' : '') + '><span class="cl">' + esc(o[1]) + '</span>' + (o[2] && typeof o[2] === 'string' ? '<span class="cs">' + esc(o[2]) + '</span>' : '') + '</label>';
    }).join('') + '</div>';
  }
  function field(k, n, title, body, hint, pk) {
    return '<fieldset class="q' + miss(k) + '" data-field="' + esc(k) + '"><legend><span class="qn">' + n + '</span> ' + esc(title) + preTag(pk || k) + '</legend>' + (hint ? '<p class="hint">' + esc(hint) + '</p>' : '') + body + '</fieldset>';
  }
  function yesNo(name, cur) { return radios(name, [['yes', 'Yes'], ['no', 'No']], cur, name); }
  function progress(i) {
    return '<div class="prog" aria-label="Step ' + i + ' of 5"><div class="bar"><span style="width:' + Math.round(i / 6 * 100) + '%"></span></div>' +
      '<ol class="steps">' + STEPS.concat(['Your AI strategy']).map(function (t, j) { return '<li class="' + (j + 1 === i ? 'on' : j + 1 < i ? 'past' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ol></div>';
  }
  function navBtns(i) {
    var m = st.showMissing === i ? S.missing(C, st.a, i) : [];
    return (m.length ? '<p class="warnline" role="alert">Still to answer: ' + esc(m.join(', ')) + '.</p>' : '') +
      '<div class="nav"><button type="button" class="btn ghost" data-act="back">Back</button><button type="button" class="btn" data-act="next">' + (i === 5 ? 'See my AI strategy' : 'Next') + '</button></div>';
  }

  // ---------- screens ----------
  /* Openers (design v0.9.1, owner): one framed card; no "In this guide" list. */
  function opener(tab, inner) { return '<section class="opener"><div class="framed main"><span class="ftab">' + esc(tab) + '</span>' + inner + '</div></section>'; }
  var GRIP = '<svg width="16" height="20" viewBox="0 0 16 20"><g fill="currentColor"><circle cx="5" cy="4" r="1.7"/><circle cx="11" cy="4" r="1.7"/><circle cx="5" cy="10" r="1.7"/><circle cx="11" cy="10" r="1.7"/><circle cx="5" cy="16" r="1.7"/><circle cx="11" cy="16" r="1.7"/></g></svg>';
  function welcome() { // v0.9.1 (owner): a short description and one button, nothing else
    return opener('Welcome', '<p class="kicker">welcome</p><h1>The Hotel AI Guide</h1>' +
      '<p class="lead">A guide that helps hotels implement AI: from understanding whether AI is the right solution for them, to setting their strategy and finding the right solutions.</p>' +
      '<div class="nav start"><button type="button" class="btn" data-act="wstart">Start with one problem</button></div>');
  }
  function cover() {
    var started = st.a.rooms || st.a.service || st.a.pms;
    return opener('1 · AI strategy', '<p class="kicker">strategy: your AI target</p><h1>Set your AI strategy</h1>' +
      '<p class="lead">Five short steps place your hotel on a simple map: how much AI should decide, and how connected your systems should be. You get a target, a plain reason and up to five AI ideas to check next.</p>' +
      '<div class="nav start">' + (st.done ? '<button type="button" class="btn" data-act="results">See my AI strategy</button><button type="button" class="btn ghost" data-act="go1">Change my answers</button>'
        : started ? '<button type="button" class="btn" data-act="resume">Continue where I stopped</button>' : '<button type="button" class="btn" data-act="go1">Start</button>') +
      (started || st.done ? '<button type="button" class="linkbtn" data-act="reset">Start again</button>' : '') + '</div>' +
      '<p class="small">Already know which AI idea to test? <button type="button" class="linkbtn" data-go="readiness">Go straight to the readiness check</button>.</p>');
  }
  function aiCheck() { // the five questions offer Yes / No only (v0.10.1, owner) ("Planned" does not fit them)
    var p = st.p, v = pVerdict(), sm = st.showMissing === 20, m = sm ? pMissing() : [], done = pDone(), vt = RL.verdictText(v, false), good = v.key === 'go' || v.key === 'find';
    var box = !done ? '' : v.stop
      ? '<div class="warn" role="note"><p><b>' + esc(RC.STOP.head) + '</b> ' + esc(RC.STOP.why) + '</p><p>' + esc(RC.STOP.instead) + '</p><p class="small">' + esc(RC.STOP.unsure.replace(/\s*If you are unsure[^]*$/, '')) /* v0.10.1: no Don’t know yet answer in the guide, so that advice is left off */ + '</p></div>'
      : '<div class="' + (good ? 'qbox' : 'warn') + ' verdict" role="note"><p><b>' + esc(v.key === 'go' ? 'Worth exploring with AI.' : vt.head) + '</b>' + (vt.second ? ' ' + esc(vt.second) : '') + '</p>' +
        (vt.carried.length ? '<ul>' + vt.carried.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        (vt.find.length ? '<p class="small">To find out:</p><ul>' + vt.find.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        (vt.q1Unsure ? '<p class="small">' + esc(vt.q1Unsure) + '</p>' : '') + '</div>';
    var nav = !done ? '<div class="nav end"><button type="button" class="btn" data-act="pnext">See the answer</button></div>'
      : good ? '<div class="nav"><button type="button" class="btn ghost" data-act="pnew">Check another problem</button><button type="button" class="btn" data-act="pgo">Continue to 1: AI strategy</button></div>'
      : '<div class="nav end"><button type="button" class="btn" data-act="pnew">Check another problem</button></div><p class="small">The strategy looks at the whole hotel, so you can still set it: <button type="button" class="linkbtn" data-act="pgo">Continue to the strategy anyway</button>.</p>';
    return opener('Introduction', '<p class="kicker">Introduction</p><h1>Is AI the answer?</h1>' +
      '<p class="lead">First, check whether you need AI at all. Many hotel problems can be solved with cheaper solutions: a simple rule, a report or a change in the process.</p><p>Think of one problem you would like to solve and answer five questions about it.</p>' +
      '<p class="small">Then the guide has three parts: 1 your AI strategy, 2 your readiness, 3 implementation. About 2 minutes for this page.</p>') + '<section class="panel aiq">' +
      '<div class="q' + (sm && !p.name.trim() ? ' missing' : '') + '"><label class="lbl" for="p-name">Your problem in a few words</label><input type="text" id="p-name" data-p="name" maxlength="80" placeholder="For example: we answer the same guest emails all day" value="' + esc(p.name) + '"></div>' +
      RC.QUESTIONS.map(function (q, i) {
        var mi = sm && !v.stop && !RL.Q_OK[p.Q[q.id]];
        return '<fieldset class="q' + (mi ? ' missing' : '') + '"><legend><span class="qn">' + (i + 1) + '</span> ' + esc(q.q) + '</legend>' + (q.hint ? '<p class="hint">' + esc(q.hint) + '</p>' : '') +
          ans('p-' + q.id, RC.Q1_ANSWERS, p.Q[q.id], 'data-pq') +
          (q.whyShort ? '<details class="fold tiny"><summary>Why this matters</summary><p>' + esc(q.whyShort) + '</p></details>' : '') + '</fieldset>';
      }).join('') +
      (m.length ? '<p class="warnline" role="alert">Still to answer: ' + esc(m.join(', ')) + '.</p>' : '') + box + nav + '</section>';
  }
  /* The problem check as one line for the results and the PDF ('' when it was not done). */
  function pLine() { if (!pDone()) return ''; var v = pVerdict(); return v.stop ? RC.STOP.head : v.key === 'go' ? 'Worth exploring with AI.' : RL.verdictText(v, false).head; }
  function step1() {
    var a = st.a, roles = S.roleOptions(C, a.structure);
    var countries = Object.keys(C.countries).sort(function (x, y) { return C.countries[x].localeCompare(C.countries[y]); });
    return '<section class="panel">' + progress(1) + '<h2>Your hotel</h2>' +
      '<div class="q' + '"><label class="lbl" for="f-name">Hotel name <span class="opt">(optional, for your PDF)</span>' + preTag('name') + '</label><input id="f-name" data-k="name" maxlength="80" value="' + esc(a.name) + '" autocomplete="organization"></div>' +
      field('number of rooms', 1, 'How many rooms?', '<input id="f-rooms" class="num" data-k="roomCount" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-describedby="rooms-b" value="' + esc(a.roomCount) + '">' +
        '<p class="small" id="rooms-b" aria-live="polite">' + esc(roomsLine(a)) + '</p>', '', 'rooms') +
      field('class', 2, 'Class', radios('cls', C.classes, a.cls, 'cls'), 'Class of service, not star rating.', 'cls') +
      field('location', 3, 'Location', radios('location', C.locations, a.location, 'location'), '', 'location') +
      field('country', 4, 'Country', '<select id="f-country" data-k="country"><option value="">Choose a country</option>' + countries.map(function (c) { return '<option value="' + c + '"' + (c === a.country ? ' selected' : '') + '>' + esc(C.countries[c]) + '</option>'; }).join('') + '</select>') +
      field('restaurant or bar', 5, 'Restaurant or bar?', yesNo('fnb', a.fnb), '', 'fnb') +
      field('spa', 6, 'Spa?', yesNo('spa', a.spa), '', 'spa') +
      field('how your hotel is run', 7, 'How is your hotel run?', radios('structure', C.structures, a.structure, 'structure'), '', 'structure') +
      field('your role', 8, 'Your role', radios('role', roles, a.role, 'role') +
        (a.role === 'other' ? '<label class="lbl sub" for="f-roleother">What do you do? <span class="opt">(optional)</span></label><input id="f-roleother" data-k="roleOther" maxlength="' + C.roleOtherMax + '" value="' + esc(a.roleOther) + '">' : ''), '', 'role') +
      navBtns(1) + '</section>';
  }
  function roomsLine(a) {
    var n = S.roomCount(C, a.roomCount);
    if (n != null) return ''; // the size group is used only in the scoring, never shown (team, 9 Dec 2026)
    if (String(a.roomCount || '').trim()) return 'Type a whole number from 1 to ' + C.roomsMax + '.';
    return a.rooms ? 'Please type the exact number of rooms.' : '';
  }
  /* Chips grouped under the catalogue's areas (departments, systems): list rows are [id, label, area]. */
  function byArea(list, attr, pfx, cur) {
    return C.areas.map(function (ar) {
      var xs = list.filter(function (x) { return x[2] === ar[0]; }); if (!xs.length) return '';
      return '<div class="grp"><p class="grph">' + esc(ar[1]) + '</p><div class="chips">' + xs.map(function (x) {
        var on = cur.indexOf(x[0]) >= 0;
        return '<label class="chip' + (on ? ' on' : '') + '" for="' + pfx + x[0] + '"><input type="checkbox" id="' + pfx + x[0] + '" ' + attr + '="' + x[0] + '"' + (on ? ' checked' : '') + '><span class="cl">' + esc(x[1]) + '</span></label>';
      }).join('') + '</div></div>';
    }).join('');
  }
  function step2() {
    var a = st.a, rank = S.rankOf(C, a);
    return '<section class="panel">' + progress(2) + '<h2>What matters to you</h2>' +
      field('service', 9, 'What service do your guests expect?', radios('service', C.service, a.service, 'service', { cards: true })) +
      field('ranking', 10, 'Rank these areas from biggest headache to smallest', '<ol class="rank">' + rank.map(function (r, i) {
        return '<li data-area="' + r + '"><span class="rh" aria-hidden="true" title="Drag to move">' + GRIP + '</span><span class="rk">' + (i + 1) + '</span><span class="rn">' + esc(L(C.areas, r)) + '<span class="cs">' + esc(areaLine(r)) + '</span></span><span class="rb"><button type="button" class="mini" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Move ' + esc(L(C.areas, r)) + ' up">↑</button><button type="button" class="mini" data-down="' + i + '"' + (i < rank.length - 1 ? '' : ' disabled') + ' aria-label="Move ' + esc(L(C.areas, r)) + ' down">↓</button></span></li>';
      }).join('') + '</ol>' + (a.rankSet ? '<p class="okline">Order saved. Move an area to change it.</p>' : '<button type="button" class="btn ghost small" data-act="rankok">This order is right</button>'), 'Drag an area by its handle, or use the arrows. Your biggest headache counts most in your target.') +
      field('departments', 11, 'Which departments feel it most?', byArea(C.departments, 'data-dept', 'd-', a.depts), 'Tick any. Optional. The same departments as the use-case catalogue.') +
      navBtns(2) + '</section>';
  }
  /* v0.10.0 (owner, 12 Dec 2026): questions 13 and 14 in one. Each ticked system tile opens a "Connected" switch (the same
     data-csys / connSys answer as the old question 14); "None of them" stays for a hotel whose systems pass nothing on. */
  function sysTiles(a) {
    var cs = S.connSysOf(a);
    return C.areas.map(function (ar) {
      var xs = C.systems.filter(function (x) { return x[2] === ar[0]; }); if (!xs.length) return '';
      return '<div class="grp"><p class="grph">' + esc(ar[1]) + '</p><div class="systiles">' + xs.map(function (x) {
        var on = a.systems.indexOf(x[0]) >= 0, c = cs.indexOf(x[0]) >= 0;
        return '<div class="systile' + (on ? ' on' : '') + '"><label class="pick" for="s-' + x[0] + '"><input type="checkbox" id="s-' + x[0] + '" data-sys="' + x[0] + '"' + (on ? ' checked' : '') + '><span class="cl">' + esc(x[1]) + '</span></label>' +
          (on ? '<label class="conn" for="c-' + x[0] + '"><span>Connected</span><span class="sw"><input type="checkbox" role="switch" id="c-' + x[0] + '" data-csys="' + x[0] + '"' + (c ? ' checked' : '') + '><i aria-hidden="true"></i></span></label>' : '') + '</div>';
      }).join('') + '</div></div>';
    }).join('');
  }
  function connSum(a) {
    if (!a.systems.length) return '';
    var n = a.systems.length, c = S.connSysOf(a).length, w = S.connectedOf(C, a);
    return '<div class="connsum"><label class="chip' + (a.connSet && a.connNone ? ' on' : '') + '" for="c-none"><input type="checkbox" id="c-none" data-csys="none"' + (a.connSet && a.connNone ? ' checked' : '') + '><span class="cl">None of them</span></label>' +
      '<p class="connres" aria-live="polite">Connected: <b>' + (w ? esc(S.label(C.connected, w)) : 'not answered yet') + '</b>' + (c ? ' · ' + c + ' of ' + n + ' systems pass data on by themselves' : '') + '</p></div>';
  }
  function areaLine(id) { for (var i = 0; i < C.areas.length; i++) if (C.areas[i][0] === id) return C.areas[i][2] || ''; return ''; }
  function step3() {
    var a = st.a;
    return '<section class="panel">' + progress(3) + '<h2>Your systems today</h2>' +
      field('PMS', 12, 'Which property management system (PMS)?', '<select id="f-pms" data-k="pms"><option value="">Choose your PMS</option>' + C.pms.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === a.pms ? ' selected' : '') + '>' + esc(p[1]) + '</option>'; }).join('') + '</select>' +
        (a.pms === 'other' ? '<label class="lbl sub' + (miss('the name of your PMS') ? ' warnline' : '') + '" for="f-pmsother">Which PMS is it?</label><input id="f-pmsother" data-k="pmsOther" maxlength="' + C.pmsOtherMax + '" value="' + esc(a.pmsOther) + '" placeholder="Name of your PMS">' : ''),
        'Pick the version you use: on-premise (installed at the hotel) or cloud.', 'pms') +
      '<fieldset class="q' + (miss('systems') || miss('which systems are connected')) + '" data-field="systems"><legend><span class="qn">13</span> Which other systems do you use, and which are connected?' + preTag(st.pre.indexOf('systems') >= 0 ? 'systems' : 'connected') + '</legend>' +
        '<p class="hint">Tick all you have. Then switch on Connected for each one that passes data to your PMS or to other systems by itself, so nobody types it in twice.</p>' + sysTiles(a) + connSum(a) + '</fieldset>' +
      navBtns(3) + '</section>';
  }
  function step4() {
    var a = st.a;
    return '<section class="panel">' + progress(4) + '<h2>AI you already use</h2>' +
      field('tools', 14, 'Which AI tools do you use, and do they work well?', '<ul class="tools">' + C.aiTools.map(function (t) {
        var on = Object.prototype.hasOwnProperty.call(a.tools, t[0]), r = a.tools[t[0]] || '';
        return '<li class="' + (on ? 'on' : '') + (on && st.showMissing === 4 && !r ? ' missing' : '') + '"><label class="tick" for="t-' + t[0] + '"><input type="checkbox" id="t-' + t[0] + '" data-tool="' + t[0] + '"' + (on ? ' checked' : '') + '> ' + esc(t[1]) + '</label>' +
          (on ? '<span class="rate" role="radiogroup" aria-label="' + esc(t[1]) + ': does it work well?">' + [['works', 'Works well'], ['not', 'Not really']].map(function (o) {
            return '<label class="chip sm' + (r === o[0] ? ' on' : '') + '"><input type="radio" name="rate-' + t[0] + '" data-rate="' + t[0] + '" value="' + o[0] + '"' + (r === o[0] ? ' checked' : '') + '><span class="cl">' + o[1] + '</span></label>';
          }).join('') + '</span>' : '') +
          (on && t[0] === 'other' ? '<span class="rate oarea"><label for="f-otherarea" class="small">Which area is it for?</label> <select id="f-otherarea" data-k="otherArea"' + (st.showMissing === 4 && !a.otherArea ? ' class="missing"' : '') + '><option value="">Choose an area</option>' + C.areas.map(function (x) { return '<option value="' + x[0] + '"' + (a.otherArea === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></span>' : '') + '</li>';
      }).join('') + '</ul>', 'Tick the ones you use. None yet? Just go on. Each tool counts for its own area: AI that works in one area only keeps your hotel low overall.' + preTagText('tools')) +
      navBtns(4) + '</section>';
  }
  function preTagText(k) { return st.pre.indexOf(k) >= 0 ? ' (Filled in from your earlier answers.)' : ''; }
  /* v0.10.0 (owner, 12 Dec 2026): the ambition answers as sliders with four stops (the same 0-3 value as the old radios).
     The text under each slider shows what the chosen stop means and changes while dragging; nothing is saved until release. */
  function sliderText(name, v) {
    if (v == null) return 'Not answered yet. Drag the slider or tap a point on the line.';
    return name === 'conn' ? '<b>' + esc(C.connStops[v]) + '</b>' : '<b>' + esc(C.agencyStops[v]) + '</b>' + esc(C.agencyExplain[v][1]);
  }
  function slider(name, cur, label) {
    var set = typeof cur === 'number' && cur >= 0 && cur <= 3, v = set ? cur : 0, pc = v / 3 * 100;
    var ticks = name === 'conn' ? ['1', '2', '3', '4'] : C.agencyExplain.map(function (x) { return x[0]; });
    return '<div class="sld' + (set ? '' : ' unset') + '" data-sld="' + name + '"><div class="strack"><span class="srail"></span><span class="sfill" style="width:' + (set ? pc : 0) + '%"></span>' +
      [0, 1, 2, 3].map(function (i) { return '<span class="sdot' + (set && i <= v ? ' on' : '') + '" style="left:' + (i / 3 * 100) + '%"></span>'; }).join('') +
      '<span class="sthumb" style="left:' + pc + '%"></span><input type="range" id="a-' + name + '" min="0" max="3" step="1" value="' + v + '" data-amb="' + name + '"' + (set ? '' : ' data-unset="1"') +
      ' aria-label="' + esc(label) + '" aria-valuetext="' + esc(set ? (name === 'conn' ? C.connStops[v] : C.agencyStops[v]) : 'Not answered yet') + '"></div>' +
      '<div class="sticks">' + ticks.map(function (t, i) { return '<span' + (set && i === v ? ' class="on"' : '') + '>' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<p class="slive">' + sliderText(name, set ? v : null) + '</p></div>';
  }
  function sliderLive(t) { // while dragging: move the picture and the text only
    var box = t.closest('.sld'), v = +t.value, name = t.getAttribute('data-amb'); if (!box) return;
    box.classList.remove('unset');
    box.querySelector('.sfill').style.width = (v / 3 * 100) + '%'; box.querySelector('.sthumb').style.left = (v / 3 * 100) + '%';
    [].forEach.call(box.querySelectorAll('.sdot'), function (d, i) { d.classList.toggle('on', i <= v); });
    [].forEach.call(box.querySelectorAll('.sticks span'), function (d, i) { d.classList.toggle('on', i === v); });
    box.querySelector('.slive').innerHTML = sliderText(name, v);
  }
  function step5() {
    var a = st.a, rank = S.rankOf(C, a);
    return '<section class="panel">' + progress(5) + '<h2>Your ambition</h2>' +
      '<details class="fold qbox explain"><summary>What the answers mean</summary><p>' + esc(C.agencyIntro) + '</p><dl>' + C.agencyExplain.map(function (x, i) { return '<div><dt><span class="sn">' + (i + 1) + '</span> ' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl></details>' +
      '<p class="hint">For each situation, drag to how you would like it handled ' + esc(C.horizon) + '. Areas are in your headache order.</p>' +
      rank.map(function (r, i) { return field(L(C.areas, r), 15 + i, L(C.areas, r), '<p class="scen">' + esc(C.scenarios[r]) + '</p>' + slider(r, a.ambition[r], L(C.areas, r) + ': ' + C.scenarios[r])); }).join('') +
      field('connectivity', 15 + rank.length, 'How connected should your tools be?', '<p class="scen">' + esc(C.connScenario) + '</p>' + slider('conn', a.conn, C.connScenario)) +
      navBtns(5) + '</section>';
  }

  // ---------- results ----------
  function matrixSvg(sc) {
    var W = 300, P = 34, X = function (v) { return P + v / 100 * W; }, Y = function (v) { return P + (100 - v) / 100 * W; };
    var tq = sc.target.q, qx = { explore: [0, 0], automate: [1, 0], integrate: [0, 1], orchestrate: [1, 1] };
    var cells = S.QUADS.map(function (q) {
      var c = qx[q], x = P + c[0] * W / 2, y = P + (1 - c[1]) * W / 2;
      return '<rect x="' + x + '" y="' + y + '" width="' + W / 2 + '" height="' + W / 2 + '" class="cell' + (q === tq ? ' tgt' : '') + '"/>' +
        '<text x="' + (x + W / 4) + '" y="' + (y + (c[1] ? 22 : W / 2 - 12)) + '" class="ql' + (q === tq ? ' on' : '') + '" text-anchor="middle">' + C.quadrants[q].name + '</text>';
    }).join('');
    var tx = X(sc.target.agency), ty = Y(sc.target.conn), dx = X(sc.today.agency), dy = Y(sc.today.conn), d = Math.hypot(tx - dx, ty - dy);
    var arrow = d > 18 ? (function () { var ux = (tx - dx) / d, uy = (ty - dy) / d; return '<line x1="' + (dx + ux * 8) + '" y1="' + (dy + uy * 8) + '" x2="' + (tx - ux * 15) + '" y2="' + (ty - uy * 15) + '" class="arrow" marker-end="url(#hg-ah)"/>'; })() : '';
    return '<svg class="matrix" viewBox="0 0 ' + (W + 2 * P) + ' ' + (W + 2 * P) + '" role="img" aria-label="Matrix: today ' + C.quadrants[sc.today.q].name + ' (' + sc.today.agency + ', ' + sc.today.conn + '), target ' + C.quadrants[tq].name + ' (' + sc.target.agency + ', ' + sc.target.conn + ')">' +
      '<defs><marker id="hg-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahead"/></marker></defs>' + cells +
      '<line x1="' + X(50) + '" y1="' + P + '" x2="' + X(50) + '" y2="' + (P + W) + '" class="mid"/><line x1="' + P + '" y1="' + Y(50) + '" x2="' + (P + W) + '" y2="' + Y(50) + '" class="mid"/>' +
      '<text x="' + P + '" y="' + (P + W + 22) + '" class="ax">AI suggests</text><text x="' + (P + W) + '" y="' + (P + W + 22) + '" class="ax" text-anchor="end">AI decides →</text>' +
      '<text transform="translate(' + (P - 12) + ' ' + (P + W) + ') rotate(-90)" class="ax">Standalone</text><text transform="translate(' + (P - 12) + ' ' + P + ') rotate(-90)" class="ax" text-anchor="end">Interconnected →</text>' +
      arrow + '<circle cx="' + dx + '" cy="' + dy + '" r="6" class="today"/><circle cx="' + tx + '" cy="' + ty + '" r="11" class="target"/></svg>' +
      '<p class="legend"><span class="lg today"></span> Today · <span class="lg target"></span> Your target</p>';
  }
  /* v0.11.0: one line under the strategy's numbers: how long until the target, from the timeline. */
  function reachHtml() {
    var m = timeline(); if (!m) return '';
    return '<div class="reach"><p class="lbl">Reaching your target</p><p class="num">About ' + esc(TL.span(m.end[0], m.end[1])) + '</p><p class="tm">An estimate from your plan in Implementation: ranges, not dates.</p></div>';
  }
  function results() {
    var a = st.a, sc = S.score(C, a), recs = S.recommend(C, a, sc.target.q), Q = C.quadrants[sc.target.q];
    writeProfile(sc, recs);
    var others = S.QUADS.filter(function (q) { return q !== sc.target.q; });
    var brand = a.structure === 'management-company' || a.structure === 'franchise' ? C.brandWarning : a.structure === 'soft-brand-consortium' ? C.softBrandNote : '';
    return '<section class="panel results">' + progress(6) +
      '<div class="band"><p class="kicker">Your AI target</p><h1 class="headline">' + esc(Q.name) + '</h1><p class="lead">' + esc(S.reason(C, a, sc)) + '</p></div>' +
      '<div class="tiles" aria-label="Your numbers">' +
        '<div class="tile"><p class="lbl">Your target · ' + esc(Q.name) + '</p><p class="num giant pair"><span>' + sc.target.agency + '<small>AI decides</small></span><span>' + sc.target.conn + '<small>Connected</small></span></p><p class="tm">Out of 100 on each line of the map</p></div>' +
        '<div class="tile"><p class="lbl">Today · ' + esc(C.quadrants[sc.today.q].name) + '</p><p class="num pair"><span>' + sc.today.agency + '<small>AI decides</small></span><span>' + sc.today.conn + '<small>Connected</small></span></p><p class="tm">Out of 100 on each line of the map</p></div>' +
        '<div class="tile"><p class="lbl">AI ideas to check</p><p class="num">' + recs.length + '</p><p class="tm">From your target and your biggest headaches</p></div></div>' +
      reachHtml() +
      '<div class="two"><div class="mx">' + matrixSvg(sc) + '</div><div class="qbox framed"><h2>What ' + esc(Q.name) + ' means</h2><p>' + esc(Q.text) + '</p><p class="ex"><b>Example.</b> ' + esc(Q.example) + '</p><p class="small">' + esc(C.exampleNote) + '</p>' +
      '<p class="small">Today you are in <b>' + esc(C.quadrants[sc.today.q].name) + '</b>.</p></div></div>' +
      '<details class="fold"><summary>The other three</summary>' + others.map(function (q) { return '<div class="oq"><h3>' + C.quadrants[q].name + '</h3><p>' + esc(C.quadrants[q].text) + '</p><p class="ex"><b>Example.</b> ' + esc(C.quadrants[q].example) + '</p></div>'; }).join('') + '</details>' +
      '<details class="fold"><summary>How we placed you</summary><ul class="placed">' + S.placement(C, a, sc).map(function (l) { return '<li><b>' + esc(l.k) + ': ' + l.v + '</b> of 100. ' + esc(l.t) + '</li>'; }).join('') + '</ul><p class="small">Both lines are cut at 50. The rules are a draft and not yet tested with hotels.</p></details>' +
      (brand ? '<p class="warn">' + esc(brand) + '</p>' : '') +
      (pLine() ? '<p class="small pline">Is AI the answer? Your problem “' + esc(st.p.name.trim()) + '”: <b>' + esc(pLine()) + '</b> <button type="button" class="linkbtn" data-act="go0">See or change</button></p>' : '') +
      '<h2>AI ideas to check next</h2><p class="hint">From your target (' + esc(Q.name) + ') and your biggest headaches. Check each one for readiness.</p>' +
      '<ol class="recs">' + recs.map(function (r) { return '<li><span class="ra">' + esc(L(C.areas, r.area)) + '</span><span class="rn">' + esc(ucName(r.id)) + '</span>' + (r.loop ? '<span class="rl">' + esc(C.loopNote) + '</span>' : '') + '<button type="button" class="btn ghost rc" data-ract="checkOne" data-use="' + r.id + '">Check readiness →</button></li>'; }).join('') + '</ol>' +
      '<div class="nav actbar"><button type="button" class="btn ghost" data-act="pdf">Download strategy summary (PDF)</button><button type="button" class="linkbtn" data-act="go1">Change my answers</button><button type="button" class="btn primary" data-go="readiness">Continue to readiness →</button></div>' +
      '<p class="small"><button type="button" class="linkbtn" data-act="reset">Start again</button></p></section>';
  }

  // ---------- sections 2 and 3 ----------
  // ---------- section 2: readiness for several ideas (rules and texts of the live readiness check, R2Logic / R2Content) ----------
  var RS = ['Your ideas', 'Must-haves', 'Questions per idea', 'Your readiness'];
  var RSEQ = ['r1', 'r3', 'r4', 'rres']; // v0.3.0: the shared "Is it an AI problem?" step (r2) is gone
  function rProg(i) {
    return '<div class="prog p2prog" aria-label="Step ' + i + ' of 4"><div class="bar"><span style="width:' + Math.round(i / 4 * 100) + '%"></span></div>' +
      '<ol class="steps">' + RS.map(function (t, j) { return '<li class="' + (j + 1 === i ? 'on' : j + 1 < i ? 'past' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ol></div>';
  }
  function rNav(i, nextLabel) {
    var m = st.showMissing === 10 + i ? HR.missing(st.r, i) : [];
    if (i === 1 && m.length) m = ['choose at least one idea, or add your own below'];
    return (m.length ? '<p class="warnline" role="alert">Still to answer: ' + esc(m.join(', ')) + '.</p>' : '') +
      '<div class="nav"><button type="button" class="btn ghost" data-ract="back">Back</button><button type="button" class="btn" data-ract="next">' + esc(nextLabel || 'Next') + '</button></div>';
  }
  function target() { return st.done ? S.score(C, st.a).target.q : ''; }
  function recIds() {
    if (st.done) { var sc = S.score(C, st.a); return S.recommend(C, st.a, sc.target.q).map(function (x) { return x.id; }); }
    var p = readProfile(); return p && p.strategy && Array.isArray(p.strategy.recommended) ? p.strategy.recommended.filter(function (id) { return NAMES[id]; }) : [];
  }
  function ans(name, list, cur, attr) { // v0.10.0 (owner): one joined answer bar (real radios inside)
    list = list.filter(function (o) { return DKS.indexOf(o[0]) < 0; }); // v0.10.1 (owner): "Don't know yet" taken out
    return '<div class="chips seg n' + list.length + '" role="radiogroup">' + list.map(function (o) {
      var id = 'x-' + name.replace(/[^\w-]/g, '_') + '-' + o[0];
      return '<label class="chip' + (o[0] === cur ? ' on' : '') + '" for="' + id + '"><input type="radio" id="' + id + '" name="' + esc(name) + '" value="' + o[0] + '" ' + attr + '="' + esc(name) + '"' + (o[0] === cur ? ' checked' : '') + '><span class="cl">' + esc(o[1]) + '</span></label>';
    }).join('') + '</div>';
  }
  function offLine(id) {
    var q = HR.offStrategy(C, id, target()); if (!q || st.r.kept[id]) return '';
    return '<div class="off" role="note"><p>This idea sits in <b>' + esc(C.quadrants[q].name) + '</b>. Your target is <b>' + esc(C.quadrants[target()].name) + '</b>. You can still check it, or go back and change your ambition.</p>' +
      '<div class="offb"><button type="button" class="btn ghost small" data-keep="' + id + '">Keep it</button><button type="button" class="btn ghost small" data-drop="' + id + '">Remove it</button><button type="button" class="btn ghost small" data-go="s5">Change my strategy</button></div></div>';
  }
  function readiness() {
    var recs = recIds(), a = st.a, hotel = [a.name, C.countries[a.country], S.label(C.structures, a.structure), S.pmsName(C, a)].filter(Boolean).join(' · ');
    var started = st.r.uses.length || Object.keys(st.r.A).length;
    return '<div class="p2">' + opener('2 · AI readiness', '<p class="kicker">readiness: your hotel</p><h1>AI readiness</h1>' +
      '<p class="lead">Check what your hotel has in place for each AI idea: people, money, systems and data. You get a verdict for the hotel and for each idea, an action plan and questions to ask vendors.</p>' +
      (hotel ? '<p class="small">Your hotel: ' + esc(hotel) + ' (from your strategy).</p>' : '') +
      (recs.length ? '' : '<p class="small">No strategy yet: you can still check any idea. <button type="button" class="linkbtn" data-go="strategy">Set your AI strategy first (7 minutes)</button>.</p>') +
      '<div class="nav start"><button type="button" class="btn" data-ract="start">' + (started ? 'Continue my check' : 'Start the check') + '</button>' +
      (st.r.done ? '<button type="button" class="btn ghost" data-rgo="rres">See my readiness</button>' : '') +
      (started ? '<button type="button" class="linkbtn" data-ract="rreset">Start the check again</button>' : '') + '</div>' +
      '<p class="small">Prefer the single-idea check? <a href="' + esc(READINESS_URL) + '">Open the earlier readiness check</a>.</p>') + '</div>';
  }
  function r1() {
    var r = st.r, recs = recIds(), chosen = {};
    r.uses.forEach(function (id) { chosen[id] = 1; });
    function row(id, rec) {
      var on = !!chosen[id];
      return '<li class="idea' + (on ? ' on' : '') + '"><label class="tick" for="i-' + id + '"><input type="checkbox" id="i-' + id + '" data-idea="' + id + '"' + (on ? ' checked' : '') + '> <span>' + esc(ucName(id)) + '</span>' + (rec ? ' <span class="tag rec">Recommended</span>' : '') + '</label>' + (on ? offLine(id) : '') + '</li>';
    }
    var recSet = {}; recs.forEach(function (id) { recSet[id] = 1; });
    return '<section class="panel p2">' + rProg(1) + '<h2>Choose your ideas</h2>' +
      '<p class="hint">Pick as many as you like, but most hotels do best with two or three at a time. Each idea needs an owner, a budget and staff time, and every extra one adds about 3 minutes of questions here.</p>' +
      '<p class="count" aria-live="polite"><b>' + r.uses.length + '</b> ' + (r.uses.length === 1 ? 'idea' : 'ideas') + ' chosen</p>' +
      (recs.length ? '<h3>From your strategy</h3><ul class="ideas">' + recs.map(function (id) { return row(id, true); }).join('') + '</ul>' : '') +
      '<h3>All ideas, by department</h3>' + DEPTS.map(function (d) {
        var ids = d.uses.filter(function (id) { return !recSet[id]; }), n = ids.filter(function (id) { return chosen[id]; }).length;
        if (!ids.length) return '';
        return '<details class="fold dept"' + (n ? ' open' : '') + '><summary>' + esc(d.name) + ' <span class="small">(' + ids.length + (n ? ', ' + n + ' chosen' : '') + ')</span></summary><ul class="ideas">' + ids.map(function (id) { return row(id, false); }).join('') + '</ul></details>';
      }).join('') +
      ownBlock() + rNav(1) + '</section>';
  }
  /* v0.7.0 (owner): an idea of the GM's own joins by name only; the five questions now open the guide ("Is AI the answer?").
     The problem checked there, if AI was not ruled out, is offered here once, with its five answers. */
  function seedOwn() {
    var r = st.r, o = HR.ownOf(r);
    if (r.ownSeeded || o.name.trim() || !pDone() || pVerdict().stop) return;
    r.own = { name: st.p.name.trim(), Q: JSON.parse(JSON.stringify(st.p.Q)), from: 'start' }; r.ownSeeded = true; save();
  }
  function ownBlock() {
    seedOwn();
    var r = st.r, o = HR.ownOf(r), added = r.uses.indexOf(HR.OWN) >= 0, fromStart = r.own && r.own.from === 'start', open = added || !!o.name || st.ownOpen || st.showMissing === 19;
    var miss = st.showMissing === 19 ? HR.ownMissing(r) : [];
    return '<details class="fold own" id="own"' + (open ? ' open' : '') + '><summary>Didn’t find what you were looking for? <span class="small">Add an idea of your own</span></summary>' +
      '<p class="hint">It joins your check with the must-haves. It has no tailored questions, because it is not in the catalogue.</p>' +
      '<div class="q' + (miss.length ? ' missing' : '') + '"><label class="lbl" for="own-name">Your idea in a few words</label><input type="text" id="own-name" data-own="name" maxlength="80" placeholder="For example: sort incoming supplier invoices" value="' + esc(o.name) + '"></div>' +
      (fromStart ? '<p class="small">From “Is AI the answer?” at the start: ' + esc(pLine()) + ' Your five answers there count for this idea.</p>'
        : '<p class="small">Not sure it needs AI? <button type="button" class="linkbtn" data-rgo="ai">Check it with the five questions first</button>.</p>') +
      (miss.length ? '<p class="warnline" role="alert">Still to answer: ' + esc(miss.join(', ')) + '.</p>' : '') +
      '<div class="nav start">' + (added ? '<p class="small okline">Added to your check.</p><button type="button" class="btn ghost small" data-ract="ownDrop">Remove it from my check</button>' : '<button type="button" class="btn ghost" data-ract="ownAdd">Add it to my check</button>') + '</div>' +
      '</details>';
  }
  /* v0.10.0 (owner, 12 Dec 2026): "Planned" opens an optional month in place. Kept in st.r.PD; it does not change any verdict. */
  function planMonth(id) {
    var pd = (st.r.PD || {})[id] || '', d = new Date(), o = '';
    for (var i = 0; i < 18; i++) { var x = new Date(d.getFullYear(), d.getMonth() + i, 1), v = x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2); o += '<option value="' + v + '"' + (v === pd ? ' selected' : '') + '>' + esc(x.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })) + '</option>'; }
    if (pd && o.indexOf('"' + pd + '"') < 0) o = '<option value="' + esc(pd) + '" selected>' + esc(pd) + '</option>' + o;
    return '<div class="pmonth"><label for="pd-' + id + '">Done by (optional)</label><select id="pd-' + id + '" data-rpd="' + id + '"><option value="">Choose a month</option>' + o + '</select></div>';
  }
  function r3() {
    var r = st.r, a = st.a, sys = [S.pmsName(C, a)].concat((a.systems || []).map(function (x) { return S.label(C.systems, x); })).filter(Boolean);
    return '<section class="panel p2">' + rProg(2) + '<h2>Must-haves for your hotel</h2>' +
      '<p class="hint">These apply to every AI idea, so they are asked once. Where a question says “the tool”, think of the ideas you chose.</p>' +
      RC.MUSTS.map(function (m, i) {
        var miss = st.showMissing === 13 && !RL.A_OK[r.A[m.id]];
        return '<fieldset class="q' + (miss ? ' missing' : '') + '"><legend><span class="qn">' + (i + 1) + '</span> ' + esc(m.name) + '</legend><p>' + esc(m.q) + '</p>' +
          (m.gloss ? '<p class="hint">' + esc(m.gloss) + '</p>' : '') +
          (m.id === 'm4' && sys.length ? '<p class="hint pre2">Your systems (from your strategy): ' + esc(sys.join(', ')) + (S.connectedOf(C, a) ? '; connected: ' + esc(S.label(C.connected, S.connectedOf(C, a)).toLowerCase()) : '') + '.</p>' : '') +
          ans(m.id, RC.ANSWERS, r.A[m.id], 'data-ra') + (r.A[m.id] === 'pl' ? planMonth(m.id) : '') +
          '<details class="fold tiny"><summary>Why this matters</summary><p>' + esc(m.why) + '</p><p class="small">Good looks like: ' + esc(m.good) + '</p></details></fieldset>';
      }).join('') +
      rNav(3) + '</section>';
  }
  function r4() {
    var r = st.r; if (r.uses.indexOf(r.cur) < 0) r.cur = r.uses[0];
    var id = r.cur, qs = RL.useQs(TQ, id), ix = r.uses.indexOf(id);
    var tabs = '<div class="tabs" role="tablist">' + r.uses.map(function (u) {
      var p = HR.progress(r, u, TQ);
      return '<button type="button" role="tab" class="tab' + (u === id ? ' on' : '') + '" aria-selected="' + (u === id) + '" data-cur="' + u + '"><span class="tn">' + esc(ucName(u)) + '</span><span class="tp">' + (u === HR.OWN ? 'your idea' : p.done + ' of ' + p.n) + '</span></button>';
    }).join('') + '</div>';
    var last = ix === r.uses.length - 1;
    return '<section class="panel p2">' + rProg(3) + '<h2>Questions per idea</h2>' + tabs +
      '<h3 class="ideah">' + esc(ucName(id)) + '</h3>' + offLine(id) +
      (TQ.uses[id] && TQ.uses[id].sensitive ? '<p class="warn">' + esc(RC.SENSITIVE_FLAG) + '</p>' : '') +
      (id === HR.OWN ? '<p>Your own idea is not in the catalogue, so it has no tailored questions. It is checked on the must-haves' + (Object.keys(HR.ownOf(st.r).Q).length ? ' and your five answers about it' : '') + '; its best verdict is “' + esc(RC.LEVELS.almost.name) + '”.</p>' + (Object.keys(HR.ownOf(st.r).Q).length ? ownAnswers() : '') : '') +
      qs.map(function (q, i) {
        return '<fieldset class="q"><legend><span class="qn">' + (i + 1) + '</span> ' + esc(q.q) + '</legend><p class="hint">Who answers: ' + esc(q.whoLabel) + ' · ' + esc(TQ.areas[q.a] || '') + '</p>' +
          ans(q.id, RC.ANSWERS, r.T[q.id], 'data-rt') + (q.why ? '<details class="fold tiny"><summary>Why this matters</summary><p>' + esc(q.why) + '</p></details>' : '') + '</fieldset>';
      }).join('') +
      '<p class="small">A question you skip counts as not answered yet.</p>' +
      '<div class="nav"><button type="button" class="btn ghost" data-ract="' + (ix ? 'prevIdea' : 'back') + '">' + (ix ? 'Previous idea' : 'Back') + '</button>' +
      '<button type="button" class="btn" data-ract="' + (last ? 'next' : 'nextIdea') + '">' + (last ? 'See my readiness' : 'Next idea') + '</button></div></section>';
  }
  var VICON = { ready: '✓', almost: '◐', notready: '✕', noinfo: '?' };
  function lvlTag(level) { return '<span class="lvl ' + level + '">' + esc(RC.LEVELS[level].name) + '</span>'; } // the icon comes from CSS (.lvl::before), so the text stays the verdict
  function rres() {
    var r = st.r, h = HR.hotel(r, TQ), ha = HR.hotelActions(h), rows = HR.overview(r, TQ), tq = target();
    try { var p = readProfile() || {}; p.readiness = HR.toProfile(r, TQ, new Date().toISOString()); p.updatedAt = p.readiness.at; localStorage.setItem(PROFILE, JSON.stringify(p)); } catch (e) { /* stays here */ }
    var who = function (k) { return RC.WHO[k] || k; };
    var nMust = RC.MUSTS.length, nReady = rows.filter(function (x) { return x.ev.level === 'ready'; }).length;
    return '<section class="panel p2 results">' + rProg(4) +
      '<div class="band"><p class="kicker">Your hotel</p><div class="vline"><span class="vi" aria-hidden="true">' + VICON[h.level] + '</span><h1 class="headline h2c">' + esc(RC.LEVELS[h.level].name) + '</h1></div>' +
      '<p class="lead">' + esc(h.reason) + '</p></div>' +
      '<div class="tiles" aria-label="Your numbers">' +
        '<div class="tile"><p class="lbl">Must-haves to do</p><p class="num giant">' + ha.length + '<span class="of"> of ' + nMust + '</span></p><p class="tm">' + (ha.length ? 'For the whole hotel: do these first' : 'Every must-have is in place') + '</p></div>' +
        '<div class="tile"><p class="lbl">Ideas checked</p><p class="num">' + rows.length + '</p><p class="tm">Each with its own verdict below</p></div>' +
        '<div class="tile"><p class="lbl">Ready to start a pilot</p><p class="num">' + nReady + '<span class="of"> of ' + rows.length + '</span></p><p class="tm">Ideas with this verdict</p></div></div>' +
      '<h2>Your ideas</h2><div class="tablewrap"><table class="ovw"><thead><tr><th>Idea</th><th>Verdict</th><th>Score</th></tr></thead><tbody>' + rows.map(function (x) {
        var off = HR.offStrategy(C, x.id, tq);
        return '<tr><td><a href="#idea-' + x.id + '">' + esc(ucName(x.id)) + '</a>' + (off ? '<span class="small offm"> · outside your target (' + esc(C.quadrants[off].name) + ')</span>' : '') + '</td><td>' + lvlTag(x.ev.level) + '</td><td>' + (x.ev.pct == null ? '–' : x.ev.pct + '%') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<h2>For the whole hotel</h2>' + (ha.length ? '<p class="hint">These must-haves apply to every idea. Do them first.</p><ol class="acts">' + ha.map(function (x) { return '<li><span class="aw">' + esc(who(x.who)) + ' · ' + esc(x.word) + '</span>' + esc(x.text) + '</li>'; }).join('') + '</ol>' : '<p>Every must-have is in place.</p>') +
      '<h2>Each idea</h2>' + rows.map(function (x, i) {
        var ev = x.ev, acts = HR.ideaActions(ev), top = acts.slice(0, 3), vq = RL.vendorQs(HR.rec(r, x.id), ev);
        return '<details class="fold card" id="idea-' + x.id + '"' + (i === 0 ? ' open' : '') + '><summary><span class="cn">' + esc(ucName(x.id)) + '</span> ' + lvlTag(ev.level) + (ev.pct == null ? '' : ' <span class="small">Score: ' + ev.pct + '%</span>') + '</summary>' +
          (ev.kind === 'mustNo' || ev.kind === 'fewMust' ? '<p class="boxl">Held back by the must-haves for the whole hotel (above).</p>' + (HR.ownLine(ev) ? '<p>' + esc(HR.ownLine(ev)) + '</p>' : '')
            : (ev.box ? '<p class="boxl">' + esc(ev.box) + '</p>' : '') + '<p>' + esc(ev.reasonShown || ev.reason) + '</p>') +
          (ev.sensitive ? '<p class="warn">' + esc(RC.SENSITIVE_FLAG) + '</p>' : '') +
          (top.length ? '<h3>' + esc(RL.firstLabel(top.length)) + '</h3><ol class="acts">' + top.map(function (a) { return '<li><span class="aw">' + esc(who(a.who)) + ' · ' + esc(a.word) + '</span>' + esc(a.text) + '</li>'; }).join('') + '</ol>' : '<p class="small">Nothing open for this idea’s own questions.</p>') +
          (ha.length ? '<p class="small">Plus the ' + ha.length + ' hotel-wide must-have ' + (ha.length === 1 ? 'action' : 'actions') + ' above.</p>' : '') +
          (acts.length > 3 ? '<details class="fold"><summary>All ' + acts.length + ' open points</summary><ol class="acts">' + acts.slice(3).map(function (a) { return '<li><span class="aw">' + esc(who(a.who)) + ' · ' + esc(a.word) + '</span>' + esc(a.text) + '</li>'; }).join('') + '</ol></details>' : '') +
          '<details class="fold"><summary>Questions for the vendor</summary><ul>' + vq.map(function (q) { return '<li>' + esc(typeof q === 'string' ? q : q.q || q.text || '') + '</li>'; }).join('') + '</ul></details>' +
          (x.id === HR.OWN && Object.keys(HR.ownOf(st.r).Q).length ? '<details class="fold"><summary>Is AI the answer? Your answers</summary>' + ownAnswers() + '</details>' : '') +
          (x.id === HR.OWN ? '' : '<details class="fold"><summary>Your answers</summary><ul class="answ">' + ev.items.filter(function (it) { return it.grp === 'tail'; }).map(function (it) { return '<li><span>' + esc(it.q) + '</span><b>' + esc(RL.answerWord(it)) + '</b></li>'; }).join('') + '</ul></details>') + '</details>';
      }).join('') +
      '<p class="small">' + esc(RC.DISCLAIMER) + ' The verdicts use the same rules as the earlier readiness check; the cut-offs are the team’s judgement and not yet tested with hotels.</p>' +
      '<div class="nav actbar"><button type="button" class="btn ghost" data-ract="rpdf">Download readiness (PDF)</button><button type="button" class="linkbtn" data-rgo="r1">Change my ideas</button><button type="button" class="linkbtn" data-rgo="r3">Change my answers</button><button type="button" class="btn primary" data-go="impl">Continue to implementation →</button></div></section>';
  }
  function ownAnswers() {
    var Q = HR.ownOf(st.r).Q;
    return '<ul class="answ">' + RC.QUESTIONS.map(function (q) { var w = (q.id === 'q1' ? RC.Q1_ANSWERS : RC.Q_ANSWERS).filter(function (x) { return x[0] === Q[q.id]; })[0]; return '<li><span>' + esc(q.q) + '</span><b>' + esc(w ? w[1] : 'Not answered') + '</b></li>'; }).join('') + '</ul>';
  }
  // ---------- section 3: implementation (owner 10–11 Dec 2026, brief 7.0): a pool of vendors, not a recommendation ----------
  var ISEQ = ['i1', 'i2', 'i3', 'i4'];
  function iProg(n) {
    return '<div class="prog p3prog" aria-label="Step ' + n + ' of 4"><div class="bar"><span style="width:' + Math.round(n / 4 * 100) + '%"></span></div>' +
      '<ol class="steps">' + CI.steps.map(function (t, j) { return '<li class="' + (j + 1 === n ? 'on' : j + 1 < n ? 'past' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ol></div>';
  }
  function pmsOf() { return st.a.pms || (readProfile() || {}).pms || ''; }
  function pmsName() { var k = pmsOf(); return k && k !== 'none' && k !== 'other' ? S.label(C.pms, k) : k === 'other' && st.a.pmsOther ? st.a.pmsOther : ''; }
  function levelOf(id) { if (!st.r.done || st.r.uses.indexOf(id) < 0) return ''; return HR.evalIdea(st.r, id, TQ).level; }
  function snapLine() { return CI.snapshot.replace('{date}', new Date(VEND.snap + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })); }
  function brandLine() { var a = st.a; return a.structure === 'management-company' || a.structure === 'franchise' ? C.brandWarning : a.structure === 'soft-brand-consortium' ? C.softBrandNote : ''; }
  function seedI() {
    var I = st.i; if (I.seeded) return;
    var from = st.r.uses.length ? st.r.uses.slice() : recIds();
    I.uses = from.filter(function (id) { return NAMES[id] || id === HR.OWN; }).slice(0, CI.maxUses); I.seeded = true; save();
  }
  function shortOf(u) { return (st.i.short[u] || []).filter(function (id) { return VEND.v[id]; }); }
  function implCover() {
    var started = st.i.seeded && st.i.uses.length, pn = pmsName();
    return '<div class="p3">' + opener('3 · Implementation', '<p class="kicker">implementation: vendors and a plan</p><h1>Implementation</h1>' +
      '<p class="lead">Find vendors you could look into for each AI idea, ask them the right questions and plan a 90-day pilot.</p>' +
      (pn ? '<p class="small">Your PMS: ' + esc(pn) + ' (from your strategy). Best matches use its partner list.</p>' : '') +
      '<div class="nav start"><button type="button" class="btn" data-iact="start">' + (started ? 'Continue' : 'Start') + '</button>' +
      (started ? '<button type="button" class="linkbtn" data-iact="ireset">Start this section again</button>' : '') + '</div>' +
      '<details class="fold"><summary>How vendors get on this list</summary><p>' + esc(CI.inclusion) + '</p><p>' + esc(CI.bestRule) + '</p><p class="small">' + esc(snapLine()) + '</p></details>') + '</div>';
  }
  function i1() {
    seedI();
    var I = st.i, on = {}, recs = recIds(), shown = {};
    I.uses.forEach(function (id) { on[id] = 1; });
    function row(id, tag) {
      shown[id] = 1;
      var n = (VEND.u[id] || []).length, lv = levelOf(id);
      return '<li class="idea' + (on[id] ? ' on' : '') + '"><label class="tick" for="iu-' + id + '"><input type="checkbox" id="iu-' + id + '" data-iuse="' + id + '"' + (on[id] ? ' checked' : '') + '> <span>' + esc(ucName(id)) + '</span>' +
        (lv ? ' ' + lvlTag(lv) : tag ? ' <span class="tag rec">' + esc(tag) + '</span>' : '') + ' <span class="small">' + (id === HR.OWN ? 'your own idea' : n + ' vendors') + '</span></label></li>';
    }
    var fromR = st.r.uses.filter(function (id) { return NAMES[id] || id === HR.OWN; }), fromS = recs.filter(function (id) { return fromR.indexOf(id) < 0; });
    var m = st.showMissing === 31 && !I.uses.length;
    return '<section class="panel p3">' + iProg(1) + '<h2>Which AI ideas do you want to put in place?</h2>' +
      '<p class="hint">Your readiness ideas are ticked. Start with the ones that are ready: most hotels pilot one or two at a time.</p>' +
      '<p class="count" aria-live="polite"><b>' + I.uses.length + '</b> ' + (I.uses.length === 1 ? 'idea' : 'ideas') + ' chosen</p>' +
      (fromR.length ? '<h3>From your readiness check</h3><ul class="ideas">' + fromR.map(function (id) { return row(id, ''); }).join('') + '</ul>' : '') +
      (fromS.length ? '<h3>From your strategy</h3><ul class="ideas">' + fromS.map(function (id) { return row(id, 'Suggested'); }).join('') + '</ul>' : '') +
      '<h3>All ideas, by department</h3>' + DEPTS.map(function (d) {
        var ids = d.uses.filter(function (id) { return !shown[id]; }), n = ids.filter(function (id) { return on[id]; }).length;
        if (!ids.length) return '';
        return '<details class="fold dept"' + (n ? ' open' : '') + '><summary>' + esc(d.name) + ' <span class="small">(' + ids.length + (n ? ', ' + n + ' chosen' : '') + ')</span></summary><ul class="ideas">' + ids.map(function (id) { return row(id, ''); }).join('') + '</ul></details>';
      }).join('') +
      (I.uses.length > CI.maxUses ? '<p class="warnline">That is a lot at once. The plan pilots ' + CI.maxPilots + ' at a time and puts the rest in a next round.</p>' : '') +
      (m ? '<p class="warnline" role="alert">Choose at least one idea.</p>' : '') +
      '<div class="nav"><button type="button" class="btn ghost" data-igo="impl">Back</button><button type="button" class="btn" data-iact="next">Next</button></div></section>';
  }
  function vLinks(c) {
    var L = c.links || {}, out = [];
    [['w', 'Website'], ['i', 'Integrations'], ['f', 'Who it is for'], ['p', 'Data protection']].forEach(function (x) { if (L[x[0]]) out.push('<a href="' + esc(L[x[0]]) + '" target="_blank" rel="noopener noreferrer">' + x[1] + '</a>'); });
    return out.length ? '<p class="vlinks">' + out.join('') + '</p>' : '';
  }
  var KIND = { h: 'Hotel software', s: 'AI start-up', g: 'General business tool' };
  function vCard(c, use, best) {
    var pk = HI.pmsKey(pmsOf()), on = shortOf(use).indexOf(c.id) >= 0, lst = VEND.lists[pk];
    return '<article class="vcard' + (best ? ' best' : '') + '"><div class="vh"><h4>' + esc(c.name) + '</h4>' + (c.kind ? '<span class="tag k' + c.kind + '">' + esc(KIND[c.kind]) + '</span>' : '') +
      '<button type="button" class="star' + (on ? ' on' : '') + '" data-istar="' + esc(use + '|' + c.id) + '" aria-pressed="' + on + '">' + (on ? '★ On your shortlist' : '☆ Add to shortlist') + '</button></div>' +
      (best ? '<p class="why">' + esc(HI.bestWhy(c, VEND, pk).join(' · ')) + '</p>' : '') +
      (c.what ? '<p class="vw">' + esc(c.what) + (c.proof ? ' <a class="src" href="' + esc(c.proof) + '" target="_blank" rel="noopener noreferrer">Source</a>' : '') + '</p>' : '') +
      '<ul class="vf">' + (c.hotel ? '<li>European hotel named: ' + esc(c.hotel) + '</li>' : '') + (c.ai === 1 ? '<li>Its page says AI</li>' : c.ai === 0 ? '<li>Its page does not say AI</li>' : '') +
      (c.hq ? '<li>Head office: ' + esc(c.hq) + ' <span class="small">(not checked)</span></li>' : '') + (c.owner ? '<li>' + esc(c.owner) + '</li>' : '') +
      (c.pms[pk] ? '<li class="ok">On the <a href="' + esc(c.pms[pk]) + '" target="_blank" rel="noopener noreferrer">' + esc(lst ? lst.name : '') + ' partner list</a></li>' : '') + '</ul>' + vLinks(c) + '</article>';
  }
  function i2() {
    var I = st.i; if (I.uses.indexOf(I.cur) < 0) I.cur = I.uses[0];
    var u = I.cur, ix = I.uses.indexOf(u), last = ix === I.uses.length - 1, pk = HI.pmsKey(pmsOf()), lst = VEND.lists[pk];
    var tabs = '<div class="tabs" role="tablist">' + I.uses.map(function (x) {
      return '<button type="button" role="tab" class="tab' + (x === u ? ' on' : '') + '" aria-selected="' + (x === u) + '" data-icur="' + x + '"><span class="tn">' + esc(ucName(x)) + '</span><span class="tp">' + (x === HR.OWN ? 'your idea' : (VEND.u[x] || []).length + ' vendors' + (shortOf(x).length ? ' · ' + shortOf(x).length + ' ★' : '')) + '</span></button>';
    }).join('') + '</div>';
    var body;
    if (u === HR.OWN) body = '<p>' + esc(CI.ownNote) + '</p>';
    else {
      var all = HI.pool(VEND, u), b = HI.best(VEND, u, pk, I.uses.filter(function (x) { return x !== HR.OWN; })), list = HI.filter(all, b.why === 'notread' ? Object.assign({}, I.f, { pms: false }) : I.f, pk), lv = levelOf(u);
      body = (lv ? '<p class="small">Your readiness: ' + lvlTag(lv) + (lv === 'notready' || lv === 'noinfo' ? ' Fix its actions in the prepare phase before a pilot.' : '') + '</p>' : '') +
        '<h3>Best matches</h3>' + (b.list.length ? '<div class="vgrid">' + b.list.map(function (c) { return vCard(c, u, true); }).join('') + '</div>'
          : '<p class="note">' + esc(CI.noBest[b.why] || '') + ((b.why === 'notread' || b.why === 'partial') && lst ? ' <a href="' + esc(lst.url) + '" target="_blank" rel="noopener noreferrer">' + esc(lst.name) + ' partner list</a>' : '') + '</p>') +
        '<details class="fold tiny"><summary>How best matches are chosen</summary><p>' + esc(CI.bestRule) + '</p></details>' +
        '<h3>All vendors for this idea, A–Z</h3>' +
        '<div class="chips filt" role="group" aria-label="Filters">' + [['hotel', 'Hotel software only'], ['eu', 'Named a European hotel']].concat(lst && b.why !== 'notread' ? [['pms', 'On the ' + lst.name + ' partner list']] : []).map(function (x) {
          return '<label class="chip sm' + (I.f[x[0]] ? ' on' : '') + '" for="if-' + x[0] + '"><input type="checkbox" id="if-' + x[0] + '" data-if="' + x[0] + '"' + (I.f[x[0]] ? ' checked' : '') + '><span class="cl">' + esc(x[1]) + '</span></label>';
        }).join('') + '</div>' +
        '<p class="count" aria-live="polite">' + (list.length === all.length ? all.length + ' vendors' : list.length + ' of ' + all.length + ' vendors') + '</p>' +
        (list.length ? '<div class="vgrid">' + list.map(function (c) { return vCard(c, u, false); }).join('') + '</div>' : '<p class="note">No vendor fits these filters. <button type="button" class="linkbtn" data-iact="fclear">Clear the filters</button></p>') +
        '';
    }
    var sev = HI.several(VEND, I.uses.filter(function (x) { return x !== HR.OWN; }));
    var brand = brandLine();
    return '<section class="panel p3">' + iProg(2) + '<h2>Vendors per idea</h2>' + (brand ? '<p class="warn">' + esc(brand) + ' They may already have an approved tool.</p>' : '') + tabs +
      '<h3 class="ideah">' + esc(ucName(u)) + '</h3>' + body +
      (sev.length ? '<details class="fold"><summary>Listed under several of your ideas <span class="small">(' + sev.length + ')</span></summary><p class="hint">One vendor can mean one contract and one connection to your PMS. Check each idea on its own.</p><ul class="sev">' +
        sev.map(function (v) { return '<li><b>' + esc(v.name) + '</b> <span class="small">' + esc(v.uses.map(ucName).join(' · ')) + '</span>' + (v.links && v.links.w ? ' <a href="' + esc(v.links.w) + '" target="_blank" rel="noopener noreferrer">Website</a>' : '') + '</li>'; }).join('') + '</ul></details>' : '') +
      '<p class="small">' + esc(snapLine()) + '</p>' +
      '<div class="nav"><button type="button" class="btn ghost" data-iact="' + (ix ? 'prevUse' : 'back') + '">' + (ix ? 'Previous idea' : 'Back') + '</button>' +
      '<button type="button" class="btn" data-iact="' + (last ? 'next' : 'nextUse') + '">' + (last ? 'Continue to your shortlist' : 'Next idea') + '</button></div></section>';
  }
  function vqs(u) { return RL.vendorQs(HR.rec(st.r, u), HR.evalIdea(st.r, u, TQ)).map(function (q) { return typeof q === 'string' ? q : q.q || q.text || ''; }); }
  function i3() {
    var I = st.i;
    return '<section class="panel p3">' + iProg(3) + '<h2>Shortlist and questions</h2>' +
      '<p class="hint">Ask each vendor on your shortlist these questions. Write down what they say: it stays in this browser and goes into your PDF.</p>' +
      I.uses.map(function (u, k) {
        var sh = shortOf(u), qs = vqs(u);
        return '<details class="fold card"' + (k === 0 || sh.length ? ' open' : '') + '><summary><span class="cn">' + esc(ucName(u)) + '</span> <span class="small">' + (sh.length ? sh.length + ' on your shortlist' : 'no shortlist yet') + '</span></summary>' +
          (!sh.length ? '<p>' + (u === HR.OWN ? esc(CI.ownNote) : 'No vendor on your shortlist yet. <button type="button" class="linkbtn" data-iback="' + u + '">Pick from the vendors</button>') + '</p><details class="fold tiny"><summary>The questions to ask</summary><ol>' + qs.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol></details>'
            : sh.map(function (id) {
              var v = VEND.v[id], key = u + '|' + id;
              return '<div class="vq"><div class="vh"><h4>' + esc(v[0]) + '</h4><label class="chip sm' + (I.pick[u] === id ? ' on' : '') + '" for="pk-' + esc(key) + '"><input type="radio" name="pick-' + esc(u) + '" id="pk-' + esc(key) + '" data-ipick="' + esc(u) + '" value="' + esc(id) + '"' + (I.pick[u] === id ? ' checked' : '') + '><span class="cl">Pilot with this one</span></label>' +
                '<button type="button" class="linkbtn" data-istar="' + esc(key) + '">Remove</button></div>' + vLinks({ links: v[4] }) +
                '<ol class="qa">' + qs.map(function (q, n) {
                  var id2 = 'qa-' + esc(key).replace(/[^\w-]/g, '_') + '-' + n;
                  return '<li><label for="' + id2 + '">' + esc(q) + '</label><textarea id="' + id2 + '" rows="2" maxlength="600" data-ians="' + esc(key + '|' + n) + '" placeholder="What they said">' + esc(I.ans[key + '|' + n] || '') + '</textarea></li>';
                }).join('') + '</ol>' +
                '<label class="lbl sub" for="qn-' + esc(key).replace(/[^\w-]/g, '_') + '">Other notes <span class="opt">(price, demo date, contact)</span></label><textarea id="qn-' + esc(key).replace(/[^\w-]/g, '_') + '" rows="2" maxlength="600" data-ians="' + esc(key + '|note') + '">' + esc(I.ans[key + '|note'] || '') + '</textarea></div>';
            }).join('')) + '</details>';
      }).join('') +
      '<div class="nav"><button type="button" class="btn ghost" data-iact="back">Back</button><button type="button" class="btn" data-iact="next">See your plan and timeline</button></div></section>';
  }
  function planInput() {
    var I = st.i, h = HR.hotel(st.r, TQ);
    return {
      maxPilots: CI.maxPilots,
      hotelActs: st.r.done ? HR.hotelActions(h).map(function (x) { return x.text; }) : [],
      uses: I.uses.map(function (u) {
        var ev = st.r.uses.indexOf(u) >= 0 ? HR.evalIdea(st.r, u, TQ) : null;
        return { id: u, name: ucName(u), level: st.r.done && ev ? ev.level : '', acts: ev && st.r.done ? HR.ideaActions(ev).map(function (a) { return a.text; }) : [], kpi: CI.kpi[u] || [] };
      }),
      short: Object.keys(I.short).reduce(function (o, u) { o[u] = shortOf(u).map(function (id) { return VEND.v[id][0]; }); return o; }, {}),
      pick: Object.keys(I.pick).reduce(function (o, u) { if (VEND.v[I.pick[u]] && shortOf(u).indexOf(I.pick[u]) >= 0) o[u] = VEND.v[I.pick[u]][0]; return o; }, {})
    };
  }
  /* v0.11.0 (owner, 12 Dec 2026): the timeline. The ideas of the plan (or of the readiness check, or the strategy's), in the plan's
     order; get ready from the readiness answers, set-up from the use case, at most maxPilots pilots at once. null with no idea. */
  function areaOf(id) { var d = C.departments.filter(function (x) { return x[0] === String(id).split('-')[0]; })[0]; return d ? d[2] : ''; }
  function timeline() {
    var uses = st.i.uses.length ? st.i.uses : st.r.uses.length ? st.r.uses : st.done ? recIds() : [];
    if (!uses.length) return null;
    var branded = ['management-company', 'franchise', 'soft-brand-consortium'].indexOf(st.a.structure) >= 0, noConn = S.connectedOf(C, st.a) === 'none';
    var ORDER = { ready: 0, almost: 1, notready: 2, noinfo: 3, '': 1 };
    var ideas = uses.map(function (u, i) {
      var ev = st.r.done && st.r.uses.indexOf(u) >= 0 ? HR.evalIdea(st.r, u, TQ) : null;
      return { i: i, id: u, name: ucName(u), level: ev ? ev.level : '',
        g: TL.getReady({ T: CT, done: !!ev, A: st.r.A, PD: st.r.PD, ideaOpen: ev ? HR.ideaActions(ev).length > 0 : false, vendor: !!st.i.pick[u], brand: branded && areaOf(u) === 'guest' }),
        s: TL.setup(CT, u, noConn) };
    }).sort(function (a, b) { return ORDER[a.level] - ORDER[b.level] || a.i - b.i; });
    return TL.build(CT, ideas, CI.maxPilots);
  }
  function tjHtml(t) { return esc(t).replace(/\btj\b/g, '<span class="tj">TJ</span>'); }
  function timelineHtml(m) {
    var maxM = Math.max(12, Math.ceil(m.end[1] / 6) * 6), step = maxM > 24 ? 6 : 3, R = TL.range;
    function pc(x) { return (x / maxM * 100).toFixed(3) + '%'; }
    var grid = '<div class="tl-grid" aria-hidden="true">' + Array.from({ length: maxM / step + 1 }, function (_, k) { return '<i style="left:' + pc(k * step) + '"></i>'; }).join('') + '</div>';
    function seg(c, a, b, label) { return b - a > 0.01 ? '<div class="tl-seg ' + c + '" style="left:' + pc(a) + ';width:' + pc(b - a) + '">' + (c === 'work' && b - a >= 2.5 ? esc(label) : '') + '</div>' : ''; }
    var rows = m.rows.map(function (r) {
      var a = r.lo, b = r.hi;
      return '<li class="tl-row"><div class="tl-name"><b>' + esc(r.name) + '</b>' + (r.level ? ' ' + lvlTag(r.level) : '') + '</div><div class="tl-body">' +
        '<div class="tl-track" aria-hidden="true">' + grid + seg('work', 0, a.ready, 'Get ready') + seg('wait', a.ready, a.start, '') + seg('work', a.start, a.setEnd, 'Set up') + seg('work', a.setEnd, a.pilEnd, 'Pilot') + seg('work', a.pilEnd, a.end, 'Roll out') + seg('maybe', a.end, b.end, '') + '</div>' +
        '<p class="tl-steps"><b>Get ready</b> ' + R(r.g[0], r.g[1]) + (a.wait > 0.01 || b.wait > 0.01 ? ' · <b>Wait</b> ' + R(a.wait, b.wait) : '') + ' · <b>Set up</b> ' + R(r.s[0], r.s[1]) + ' · <b>Pilot</b> ' + CT.pilot + ' · <b>Roll out</b> ' + R(CT.rollout[0], CT.rollout[1]) +
        ' → in full use in month ' + R(Math.ceil(a.end - 1e-9), Math.ceil(b.end - 1e-9)) + '</p></div></li>';
    }).join('');
    var ticks = Array.from({ length: maxM / step + 1 }, function (_, k) { return '<span style="left:' + pc(k * step) + '"' + (k * step === maxM ? ' class="last"' : '') + '>' + (k ? k * step : 'Today') + '</span>'; }).join('');
    var f = m.first;
    return '<div class="tiles" aria-label="Your timeline in numbers">' +
        '<div class="tile"><p class="lbl">Reaching your target</p><p class="num giant tl-big">' + esc(TL.span(m.end[0], m.end[1])) + '</p><p class="tm">Until your last idea is in full use.</p><p class="src">An estimate from your answers and the times under “Where these times come from”.</p></div>' +
        '<div class="tile"><p class="lbl">First idea in full use</p><p class="num tl-big">Month ' + R(Math.ceil(f.lo.end - 1e-9), Math.ceil(f.hi.end - 1e-9)) + '</p><p class="tm">' + esc(f.name) + '.</p></div>' +
        '<div class="tile"><p class="lbl">Pilots at once</p><p class="num">' + CI.maxPilots + '</p><p class="tm">At most. The other ideas wait for a place.</p></div></div>' +
      '<h2>Your timeline</h2><p class="hint">One row per idea, in months from today. Ideas that are ready go first.</p>' +
      '<div class="tl-legend"><span><i class="tl-sw work"></i>Work, at the shortest</span><span><i class="tl-sw maybe"></i>Can take until here</span><span><i class="tl-sw wait"></i>Waiting for a pilot place</span></div>' +
      '<ol class="tl">' + rows + '</ol><div class="tl-axis" aria-hidden="true"><div></div><div class="tl-ticks">' + ticks + '</div></div>' +
      '<p class="small">High-risk ideas: if the data protection regulator must be consulted first, add ' + R(CT.dpia[0], CT.dpia[1]) + ' months (GDPR Art. 36(2); Swiss FADP Art. 23).</p>' +
      '<div class="tl-value"><p>' + esc(CT.value) + '</p><p class="src">' + esc(CT.valueSrc) + '</p></div>' +
      '<details class="fold"><summary>Where these times come from</summary><p>' + tjHtml(CT.intro) + '</p><div class="scroll"><table class="tl-src"><thead><tr><th>Phase</th><th>Months</th><th>Source and base</th></tr></thead><tbody>' +
        CT.sources.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + tjHtml(x[2]) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
  }
  function i4() {
    var P = HI.plan(planInput());
    function ph(title, days, list) {
      var g = HI.group(list);
      return '<div class="phase"><h3>' + esc(title) + ' <span class="small">' + esc(days) + '</span></h3>' + (g.length ? g.map(function (x) { return '<h4 class="pu">' + esc(x.u || 'For the whole hotel') + '</h4><ul class="acts">' + x.t.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }).join('') : '<p class="small">Nothing here yet.</p>') + '</div>';
    }
    return '<section class="panel p3 results">' + iProg(4) + '<p class="kicker">Your plan</p><h1 class="headline h3c">Your plan and timeline</h1>' +
      '<p class="lead">' + (P.pilots.length ? (P.pilots.length === 1 ? 'Pilot this idea first: ' : 'Pilot these ' + P.pilots.length + ' ideas first: ') + P.pilots.map(ucName).join('; ') + '.' : 'No idea is ready for a pilot yet: the first 30 days close the gaps.') + (P.next.length ? ' The others follow in a next round.' : '') + '</p>' +
      (st.r.done ? '' : '<p class="warn">You have not done the readiness check, so the plan has no actions from it. <button type="button" class="linkbtn" data-go="readiness">Check your readiness</button>.</p>') +
      timelineHtml(timeline()) + '<h2>Your first 90 days</h2>' +
      ph('Prepare', 'days 1 to 30', P.prepare) + ph('Pilot', 'days 31 to 60', P.pilot) + ph('Run and review', 'days 61 to 90', P.review) +
      (P.next.length ? '<h3>Next round</h3><ul>' + P.next.map(function (n) { return '<li><b>' + esc(n.u) + '</b>: ' + esc(n.why) + '.</li>'; }).join('') + '</ul>' : '') +
      '<p class="small">' + esc(CI.disclaimer) + ' ' + esc(snapLine()) + '</p>' +
      '<div class="nav"><button type="button" class="btn ghost" data-iact="back">Back</button><button type="button" class="btn" data-iact="ipdf">Download implementation plan (PDF)</button></div>' +
      '<p class="small"><button type="button" class="linkbtn" data-igo="i1">Change my ideas</button> · <button type="button" class="linkbtn" data-igo="i2">See the vendors</button></p></section>';
  }

  // ---------- render ----------
  /* v0.10.1: a render can set off another one (removing a focused slider fires its pending change while innerHTML is being set);
     the inner one waits until the outer one has finished. */
  var rendering = false, renderAgain = null;
  function render(focus) {
    if (rendering) { renderAgain = [focus]; return; }
    rendering = true;
    try { renderNow(focus); } finally { rendering = false; }
    if (renderAgain) { var f = renderAgain[0]; renderAgain = null; render(f); }
  }
  function renderNow(focus) {
    renderHdr();
    var s = st.screen, html;
    if (s === 'welcome') html = welcome(); else if (s === 'cover') html = cover(); else if (s === 'ai') html = aiCheck();
    else if (s === 's1') html = step1(); else if (s === 's2') html = step2(); else if (s === 's3') html = step3(); else if (s === 's4') html = step4(); else if (s === 's5') html = step5();
    else if (s === 'results') html = results(); else if (s === 'readiness') html = readiness();
    else if (s === 'r1') html = r1(); else if (s === 'r2') { st.screen = 'r1'; html = r1(); } else if (s === 'r3') html = r3(); else if (s === 'r4') html = r4(); else if (s === 'rres') html = st.r.done ? rres() : r1(); else if (s === 'impl') html = implCover(); else if (s === 'i1') html = i1(); else if (s === 'i2') html = st.i.uses.length ? i2() : (st.screen = 'i1', i1()); else if (s === 'i3') html = st.i.uses.length ? i3() : (st.screen = 'i1', i1()); else if (s === 'i4') html = st.i.uses.length ? i4() : (st.screen = 'i1', i1()); else { st.screen = 'cover'; html = cover(); }
    view.innerHTML = html + (storageOk ? '' : '<p class="small warnline">This browser does not keep your answers: finish in one go, or download the PDF.</p>');
    document.getElementById('app').setAttribute('data-screen', st.screen);
    if (focus) { var h = view.querySelector('h1, h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } window.scrollTo(0, 0); }
  }
  function go(screen) { st.screen = screen; st.showMissing = 0; if (screen === 'readiness' || /^r(\d|res)$/.test(screen)) st.r.screen = screen; if (isImpl(screen)) st.i.screen = screen; save(); render(true); }
  function stepNo() { var m = /^s(\d)$/.exec(st.screen); return m ? +m[1] : 0; }
  function firstOpen() { for (var i = 1; i <= 5; i++) if (S.missing(C, st.a, i).length) return 's' + i; return 's5'; }

  function adoptOnce() {
    if (st.adopted) return;
    st.pre = S.adopt(C, st.a, readProfile()); st.adopted = true; save();
  }

  // ---------- events ----------
  view.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    var act = t.getAttribute('data-act'), g = t.getAttribute('data-go');
    if (g) { e.preventDefault(); return go(g === 'intro' ? 'ai' : g === 'strategy' ? (st.done ? 'results' : 'cover') : g); }
    if (t.hasAttribute('data-up') || t.hasAttribute('data-down')) {
      var r = S.rankOf(C, st.a).slice(), i = +(t.getAttribute('data-up') || t.getAttribute('data-down')), j = t.hasAttribute('data-up') ? i - 1 : i + 1;
      var x = r[i]; r[i] = r[j]; r[j] = x; st.a.rank = r; st.a.rankSet = true; save(); render();
      var b = view.querySelector('[data-' + (t.hasAttribute('data-up') ? 'up' : 'down') + '="' + j + '"]') || view.querySelector('[data-up="' + j + '"], [data-down="' + j + '"]'); if (b) b.focus();
      return;
    }
    if (rClick(t)) return;
    if (iClick(t)) return;
    if (act === 'go0' || act === 'wstart') return go('ai');
    if (act === 'go1') { adoptOnce(); return go('s1'); }
    if (act === 'resume') { adoptOnce(); return go(firstOpen()); }
    if (act === 'pnext') { if (!pDone()) { st.showMissing = 20; render(); var pm = view.querySelector('.missing, .warnline'); if (pm) { pm.scrollIntoView({ block: 'center' }); var pi = pm.querySelector('input'); if (pi) pi.focus({ preventScroll: true }); } } return; }
    if (act === 'pnew') { st.p = blankP(); st.showMissing = 0; save(); render(true); var pn = document.getElementById('p-name'); if (pn) pn.focus(); return; }
    if (act === 'pgo') return go(st.done ? 'results' : 'cover');
    if (act === 'results') return go('results');
    if (act === 'rankok') { st.a.rank = S.rankOf(C, st.a); st.a.rankSet = true; save(); return render(); }
    if (act === 'back') { var n = stepNo(); return go(n > 1 ? 's' + (n - 1) : 'cover'); }
    if (act === 'next') {
      var k = stepNo(), m = S.missing(C, st.a, k);
      if (m.length) { st.showMissing = k; render(); var f = view.querySelector('.missing, .warnline'); if (f) { f.scrollIntoView({ block: 'center' }); var inp = f.querySelector('input, select, button'); if (inp) inp.focus({ preventScroll: true }); } return; }
      if (k === 5) { st.done = true; return go('results'); }
      return go('s' + (k + 1));
    }
    if (act === 'reset') {
      if (!window.confirm('Start again? Your strategy answers in this browser will be cleared.')) return;
      st = fresh(); st.adopted = true; save(); return go('cover');
    }
    if (act === 'pdf') { var sc = S.score(C, st.a); window.HGPdf.strategy(C, S, st.a, sc, S.recommend(C, st.a, sc.target.q), NAMES, pLine() ? { name: st.p.name.trim(), verdict: pLine() } : null); }
  });
  hdr.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go]'); if (!t) return;
    var g = t.getAttribute('data-go'); go(g === 'intro' ? 'ai' : g === 'strategy' ? (st.done ? 'results' : stepNo() ? st.screen : 'cover') : g === 'readiness' ? (st.r.screen || 'readiness') : g === 'impl' ? (st.i.screen || 'impl') : g);
  });
  function rStep() { var m = /^r(\d)$/.exec(st.screen); return m ? +m[1] : 0; }
  function rClick(t) {
    var r = st.r, ra = t.getAttribute('data-ract'), rg = t.getAttribute('data-rgo');
    if (rg) { go(rg); return true; }
    var hr = t.getAttribute('href') || ''; if (hr.indexOf('#idea-') === 0) { var dd = document.getElementById(hr.slice(1)); if (dd) dd.open = true; return false; }
    if (t.hasAttribute('data-keep')) { r.kept[t.getAttribute('data-keep')] = true; save(); render(); return true; }
    if (t.hasAttribute('data-drop')) { var d = t.getAttribute('data-drop'); r.uses = r.uses.filter(function (x) { return x !== d; }); if (!r.uses.length) r.done = false; save(); render(); return true; }
    if (t.hasAttribute('data-cur')) { r.cur = t.getAttribute('data-cur'); save(); render(true); return true; }
    if (!ra) return false;
    var k = rStep();
    if (ra === 'checkOne') { // a "Check readiness" link on one recommended idea: that idea is ticked (alone on a first visit)
      var one = t.getAttribute('data-use'); adoptOnce();
      if (!r.seeded) { r.uses = []; r.seeded = true; }
      if (TQ.uses[one] && r.uses.indexOf(one) < 0) r.uses.push(one);
      r.done = false; go('r1'); var cb = document.getElementById('i-' + one); if (cb) { cb.scrollIntoView({ block: 'center' }); cb.focus({ preventScroll: true }); }
      return true;
    }
    if (ra === 'start') {
      adoptOnce();
      if (!r.seeded) { r.uses = recIds().filter(function (id) { return TQ.uses[id]; }); r.seeded = true; return go('r1') || true; }
      go(r.done ? 'rres' : !r.uses.length ? 'r1' : HR.missing(r, 3).length ? 'r3' : 'r4');
    }
    else if (ra === 'rreset') { if (window.confirm('Start the readiness check again? Your readiness answers in this browser will be cleared.')) { st.r = HR.blank(); go('readiness'); } }
    else if (ra === 'back') { var bi = RSEQ.indexOf('r' + k); go(bi > 0 ? RSEQ[bi - 1] : 'readiness'); }
    else if (ra === 'ownAdd') {
      if (!HR.ownReady(r)) { st.showMissing = 19; render(); var fm = view.querySelector('#own .missing, #own .warnline'); if (fm) fm.scrollIntoView({ block: 'center' }); if (!HR.ownOf(r).name.trim()) document.getElementById('own-name').focus({ preventScroll: true }); return true; }
      if (r.uses.indexOf(HR.OWN) < 0) r.uses.push(HR.OWN); st.showMissing = 0; save(); render(); var ob = view.querySelector('[data-ract=ownDrop]'); if (ob) ob.focus({ preventScroll: true });
    }
    else if (ra === 'ownDrop') { r.uses = r.uses.filter(function (x) { return x !== HR.OWN; }); if (!r.uses.length) r.done = false; save(); render(); var oa = view.querySelector('[data-ract=ownAdd]'); if (oa) oa.focus({ preventScroll: true }); }
    else if (ra === 'next') {
      var m = HR.missing(r, k);
      if (m.length) { st.showMissing = 10 + k; render(); var f = view.querySelector('.missing, .warnline'); if (f) { f.scrollIntoView({ block: 'center' }); var inp = f.querySelector('input, button'); if (inp) inp.focus({ preventScroll: true }); } return true; }
      if (k === 4) { r.done = true; return go('rres') || true; }
      if (k === 3) r.cur = r.uses[0];
      go(RSEQ[RSEQ.indexOf('r' + k) + 1]);
    }
    else if (ra === 'nextIdea' || ra === 'prevIdea') { var i = r.uses.indexOf(r.cur) + (ra === 'nextIdea' ? 1 : -1); r.cur = r.uses[Math.max(0, Math.min(r.uses.length - 1, i))]; save(); render(true); }
    else if (ra === 'rpdf') window.HGPdf.readiness(C, S, HR, RL, RC, TQ, st, Object.assign({}, NAMES, { own: ucName('own') }));
    return true;
  }
  function iClick(t) {
    var I = st.i, ia = t.getAttribute('data-iact'), ig = t.getAttribute('data-igo');
    if (ig) { go(ig); return true; }
    if (t.hasAttribute('data-icur')) { I.cur = t.getAttribute('data-icur'); save(); render(true); return true; }
    if (t.hasAttribute('data-iback')) { I.cur = t.getAttribute('data-iback'); go('i2'); return true; }
    if (t.hasAttribute('data-istar')) {
      var kv = t.getAttribute('data-istar').split('|'), u = kv[0], id = kv[1], sh = I.short[u] = shortOf(u), at = sh.indexOf(id);
      if (at >= 0) { sh.splice(at, 1); if (I.pick[u] === id) delete I.pick[u]; } else sh.push(id);
      save(); var sel = '[data-istar="' + t.getAttribute('data-istar') + '"]'; render(); var back = view.querySelector(sel); if (back) back.focus({ preventScroll: true });
      return true;
    }
    if (!ia) return false;
    var k = ISEQ.indexOf(st.screen);
    if (ia === 'start') { seedI(); go(I.uses.length ? (I.screen && I.screen !== 'impl' ? I.screen : 'i1') : 'i1'); }
    else if (ia === 'ireset') { if (window.confirm('Start this section again? Your shortlist and notes in this browser will be cleared.')) { st.i = blankI(); go('impl'); } }
    else if (ia === 'back') go(k > 0 ? ISEQ[k - 1] : 'impl');
    else if (ia === 'next') {
      if (k === 0 && !I.uses.length) { st.showMissing = 31; render(); var w = view.querySelector('.warnline'); if (w) w.scrollIntoView({ block: 'center' }); return true; }
      if (k === 0) I.cur = I.uses[0];
      go(ISEQ[Math.min(k + 1, 3)]);
    }
    else if (ia === 'nextUse' || ia === 'prevUse') { var j = I.uses.indexOf(I.cur) + (ia === 'nextUse' ? 1 : -1); I.cur = I.uses[Math.max(0, Math.min(I.uses.length - 1, j))]; save(); render(true); }
    else if (ia === 'fclear') { I.f = {}; save(); render(); }
    else if (ia === 'ipdf') window.HGPdf.implementation(C, S, st, implModel());
    return true;
  }
  /* Everything the implementation PDF shows, worked out here so the PDF stays a layout. */
  function implModel() {
    var I = st.i, pk = HI.pmsKey(pmsOf()), real = I.uses.filter(function (x) { return x !== HR.OWN; });
    return {
      hotel: [st.a.name, C.countries[st.a.country], S.label(C.structures, st.a.structure), S.pmsName(C, st.a)].filter(Boolean).join(' · '),
      target: st.done ? C.quadrants[S.score(C, st.a).target.q].name : '', snap: snapLine(), brand: brandLine(), plan: HI.plan(planInput()), timeline: timeline(),
      uses: I.uses.map(function (u) {
        var b = u === HR.OWN ? { list: [], why: 'own' } : HI.best(VEND, u, pk, real), lv = levelOf(u);
        return { name: ucName(u), level: lv ? RC.LEVELS[lv].name : '', n: (VEND.u[u] || []).length,
          best: b.list.map(function (c) { return { name: c.name, why: HI.bestWhy(c, VEND, pk).join(' · '), url: c.links.w || c.proof }; }),
          noBest: u === HR.OWN ? CI.ownNote : b.list.length ? '' : (CI.noBest[b.why] || '') + ((b.why === 'notread' || b.why === 'partial') && VEND.lists[pk] ? ' ' + VEND.lists[pk].url : ''),
          qs: vqs(u),
          short: shortOf(u).map(function (id) {
            var v = VEND.v[id], key = u + '|' + id;
            return { name: v[0], pick: I.pick[u] === id, url: v[4].w || '', answers: vqs(u).map(function (q, n) { return { q: q, a: I.ans[key + '|' + n] || '' }; }), note: I.ans[key + '|note'] || '' };
          }) };
      })
    };
  }
  view.addEventListener('change', function (e) {
    var t = e.target, a = st.a;
    if (t.hasAttribute('data-iuse')) { var iu = t.getAttribute('data-iuse'); toggle(st.i.uses, iu, t.checked); if (st.showMissing === 31 && st.i.uses.length) st.showMissing = 0; save(); render(); var ib = document.getElementById('iu-' + iu); if (ib) ib.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-if')) { st.i.f[t.getAttribute('data-if')] = t.checked; save(); var fid = t.id; render(); var fb = document.getElementById(fid); if (fb) fb.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-ipick')) { st.i.pick[t.getAttribute('data-ipick')] = t.value; save(); var pid = t.id; render(); var pb = document.getElementById(pid); if (pb) pb.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-idea')) { var id = t.getAttribute('data-idea'); toggle(st.r.uses, id, t.checked); if (!st.r.uses.length) st.r.done = false; save(); render(); var b = document.getElementById('i-' + id); if (b) b.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-pq')) {
      st.p.Q[t.name.replace(/^p-/, '')] = t.value; if (st.showMissing === 20 && pDone()) st.showMissing = 0;
      save(); var kq = t.id; render(); var kqb = document.getElementById(kq); if (kqb) kqb.focus({ preventScroll: true }); return;
    }
    if (t.hasAttribute('data-rpd')) { st.r.PD = st.r.PD || {}; if (t.value) st.r.PD[t.getAttribute('data-rpd')] = t.value; else delete st.r.PD[t.getAttribute('data-rpd')]; save(); return; }
    if (t.hasAttribute('data-ra') || t.hasAttribute('data-rt')) {
      var box = t.hasAttribute('data-ra') ? st.r.A : st.r.T;
      box[t.name] = t.value; save(); var keep = t.id; render(); var kb = document.getElementById(keep); if (kb) kb.focus({ preventScroll: true }); return;
    }
    if (t.hasAttribute('data-k')) {
      var k = t.getAttribute('data-k');
      a[k] = t.value;
      if (k === 'roomCount') a.rooms = S.roomBucket(C, a.roomCount);
      if (k === 'structure' && a.role && !S.roleOptions(C, a.structure).some(function (r) { return r[0] === a.role; })) a.role = '';
      if (k === 'role' && a.role !== 'other') a.roleOther = '';
    } else if (t.hasAttribute('data-dept')) toggle(a.depts, t.getAttribute('data-dept'), t.checked);
    else if (t.hasAttribute('data-sys')) { toggle(a.systems, t.getAttribute('data-sys'), t.checked); a.connSys = S.connSysOf(a); a.connected = S.connectedOf(C, a); }
    else if (t.hasAttribute('data-csys')) {
      var cv = t.getAttribute('data-csys'); a.connSet = true;
      if (cv === 'none') { a.connNone = t.checked; if (t.checked) a.connSys = []; } else { toggle(a.connSys, cv, t.checked); if (t.checked) a.connNone = false; }
      a.connected = S.connectedOf(C, a);
    }
    else if (t.hasAttribute('data-tool')) { if (t.checked) a.tools[t.getAttribute('data-tool')] = ''; else { delete a.tools[t.getAttribute('data-tool')]; if (t.getAttribute('data-tool') === 'other') a.otherArea = ''; } }
    else if (t.hasAttribute('data-rate')) a.tools[t.getAttribute('data-rate')] = t.value;
    else if (t.hasAttribute('data-amb')) { var w = t.getAttribute('data-amb'); if (w === 'conn') a.conn = +t.value; else a.ambition[w] = +t.value; }
    else return;
    if (st.done) st.done = !S.missing(C, a, 1).length && !S.missing(C, a, 2).length && !S.missing(C, a, 3).length && !S.missing(C, a, 4).length && !S.missing(C, a, 5).length;
    save();
    var id = t.id, keepText = t.tagName === 'INPUT' && t.type === 'text';
    if (keepText) return; // typing: no re-render
    render();
    var back = id && document.getElementById(id); if (back) back.focus({ preventScroll: true });
  });
  view.addEventListener('toggle', function (e) { if (e.target.id === 'own') st.ownOpen = e.target.open; }, true);
  function dropOwnIfNotReady() { if (st.r.uses.indexOf(HR.OWN) >= 0 && !HR.ownReady(st.r)) { st.r.uses = st.r.uses.filter(function (x) { return x !== HR.OWN; }); if (!st.r.uses.length) st.r.done = false; } }
  view.addEventListener('input', function (e) {
    var t = e.target;
    if (t.type === 'range' && t.hasAttribute('data-amb')) { sliderLive(t); return; }
    if (t.getAttribute('data-p') === 'name') { st.p.name = t.value.slice(0, 80); save(); return; }
    if (t.hasAttribute('data-ians')) { var ak = t.getAttribute('data-ians'); if (t.value.trim()) st.i.ans[ak] = t.value.slice(0, 600); else delete st.i.ans[ak]; save(); return; }
    if (t.getAttribute('data-own') === 'name') { st.r.own = HR.ownOf(st.r); st.r.own.name = t.value.slice(0, 80); if (st.r.own.from === 'start' && st.r.own.name.trim() !== st.p.name.trim()) { st.r.own.Q = {}; st.r.own.from = ''; } dropOwnIfNotReady(); save(); return; } if (!t.hasAttribute('data-k') || t.tagName !== 'INPUT' || t.type === 'radio') return;
    st.a[t.getAttribute('data-k')] = t.value.slice(0, +t.getAttribute('maxlength') || 80);
    if (t.getAttribute('data-k') === 'roomCount') { st.a.rooms = S.roomBucket(C, st.a.roomCount); var rb = document.getElementById('rooms-b'); if (rb) rb.textContent = roomsLine(st.a); }
    save();
  });
  /* A slider not yet answered fires no change when tapped on its current stop: take the tap (or a key) as the answer. */
  function commitUnset(e) {
    var t = e.target; if (!t || t.type !== 'range' || !t.hasAttribute('data-unset')) return;
    if (e.type === 'keyup' && !/^(Arrow|Home$|End$|Page)/.test(e.key)) return; // Tab into a slider is not an answer
    t.removeAttribute('data-unset'); var w = t.getAttribute('data-amb'); if (w === 'conn') st.a.conn = +t.value; else st.a.ambition[w] = +t.value;
    save(); render(); var b = document.getElementById(t.id); if (b) b.focus({ preventScroll: true });
  }
  view.addEventListener('pointerup', commitUnset); view.addEventListener('keyup', commitUnset);
  /* v0.10.0 (owner): drag an area by its handle to rank it; the arrows stay for keyboards. Dropping saves the order. */
  var drag = null;
  view.addEventListener('pointerdown', function (e) {
    var h = e.target.closest && e.target.closest('.rank .rh'); if (!h) return;
    e.preventDefault(); var li = h.closest('li'); drag = { li: li, list: li.parentNode, moved: false }; li.classList.add('drag');
    try { h.setPointerCapture(e.pointerId); } catch (x) {}
  });
  view.addEventListener('pointermove', function (e) {
    if (!drag) return; var items = [].slice.call(drag.list.children), to = items.length - 1;
    for (var k = 0; k < items.length; k++) { var r = items[k].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { to = k; break; } }
    var from = items.indexOf(drag.li); if (to === from) return;
    drag.list.insertBefore(drag.li, to > from ? items[to].nextSibling : items[to]); drag.moved = true;
    [].forEach.call(drag.list.children, function (x, i) { x.querySelector('.rk').textContent = i + 1; });
  });
  function endDrag() {
    if (!drag) return; var d = drag; drag = null; d.li.classList.remove('drag'); if (!d.moved) return;
    st.a.rank = [].map.call(d.list.children, function (x) { return x.getAttribute('data-area'); }); st.a.rankSet = true; save(); render();
  }
  view.addEventListener('pointerup', endDrag); view.addEventListener('pointercancel', endDrag);
  function toggle(list, v, on) { var i = list.indexOf(v); if (on && i < 0) list.push(v); if (!on && i >= 0) list.splice(i, 1); }

  if (!st.adopted && st.screen === 'cover') { /* the profile is read when the GM starts, so a cleared profile is not brought back */ }
  /* v0.9.1 (owner): opening the link always lands on the Welcome page, after a short logo animation. A reload in the same tab
     keeps the page you were on (sessionStorage), so answers and place are never lost. */
  var fresh1 = true; try { fresh1 = !sessionStorage.getItem('hg-opened'); sessionStorage.setItem('hg-opened', '1'); } catch (e) { fresh1 = true; }
  if (fresh1) st.screen = 'welcome';
  render();
  if (fresh1) intro();
  function intro() {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !window.HG_LOGO) return;
    var o = document.createElement('div'); o.className = 'intro'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div class="intro-in"><span class="intro-logo">' + window.HG_LOGO + '</span><span class="intro-name">The Hotel AI Guide</span></div>';
    document.body.appendChild(o);
    var done = false, end = function () { if (done) return; done = true; o.classList.add('out'); setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 450); };
    o.addEventListener('click', end); document.addEventListener('keydown', end, { once: true });
    setTimeout(end, 1900);
  }
})();
