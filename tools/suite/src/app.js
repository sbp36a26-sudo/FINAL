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
  // v0.13.0 (team copy 18 Dec 2026): the team's readiness edits, applied to the loaded questions (vendor questions out, rewordings)
  var TEAM = JSON.parse(document.getElementById('hg-rteam').textContent), TEAMX = HR.applyTeam(TQ, RC, TEAM), VQ = TEAMX.VQ, QLAB = TEAMX.QLAB;
  var VEND = JSON.parse(document.getElementById('hg-vend').textContent), CI = C.impl, CT = C.timeline;
  var view = document.getElementById('view'), hdr = document.getElementById('hdr');
  var STEPS = ['What matters to you', 'Your systems today', 'AI you already use', 'Your ambition', 'About your hotel']; // v0.12.0: the hotel last
  var CX = C.intro;

  var DKS = ['k', 'u']; // the ids of "Don't know yet" in the readiness content (Q1_ANSWERS 'u', ANSWERS 'k')
  var st = load(), storageOk = true;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function L(list, id) { return S.label(list, id); }
  function ucName(id) { return id === 'own' ? (st && st.r && HR.ownOf(st.r).name.trim() || 'Your own idea') : NAMES[id] || id; }

  // ---------- storage ----------
  function fresh() { return { v: 1, qfix: 1, a: S.blank(), screen: 'welcome',pre: [], done: false, showMissing: 0, r: HR.blank(), p: blankP(), i: blankI() }; }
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
  /* v0.12.0 (team copy 16 Dec 2026, owner yes): two fields, "What goes wrong?" (sym, optional) and "A step that causes it" (name,
     required). The step is what the five questions are about; it stays `name`, so the results line and the readiness check's own
     idea keep working. */
  function blankP() { return { name: '', sym: '', Q: {} }; }
  function pOf(s) { var p = s && s.p && typeof s.p === 'object' ? s.p : {}; return { name: typeof p.name === 'string' ? p.name : '', sym: typeof p.sym === 'string' ? p.sym : '', Q: p.Q && typeof p.Q === 'object' ? p.Q : {} }; }
  /* The guide's wording of one of the five questions (C.intro), over the shared content's. */
  function PQ(q) { var o = {}, x = CX.questions[q.id] || {}; Object.keys(q).forEach(function (k) { o[k] = q[k]; }); Object.keys(x).forEach(function (k) { o[k] = x[k]; }); return o; }
  var PQS = RC.QUESTIONS.map(PQ);
  var KEYQ = { worth: 'q2', data: 'q3', exact: 'q4', success: 'q5' };
  function pNos(v) { return ['q2', 'q3', 'q4', 'q5'].filter(function (id) { return st.p.Q[id] === 'n'; }); }
  function pVerdict() { return RL.verdict(st.p.Q); }
  function pMissing() {
    var p = st.p, v = pVerdict(), m = [];
    if (!p.name.trim()) m.push('a step that causes it');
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
    // v0.12.0: new questions (AI inside your software, general AI assistants): a strategy finished before them is opened again
    if (s.done && [1, 2, 3, 4, 5].some(function (k) { return S.missing(C, s.a, k).length; })) s.done = false;
    s.showMissing = 0; s.p = pOf(s); s.i = iOf(s);
    /* v0.13.1: v0.12.2 to v0.13.0 saved "Yes" as "No" on questions 2 to 5 of "Is AI the answer?". Those answers are cleared once, so they are asked again. */
    if (!s.qfix) { [s.p && s.p.Q, s.r && s.r.own && s.r.own.from === 'start' && s.r.own.Q].forEach(function (Q) { if (Q) ['q2', 'q3', 'q4', 'q5'].forEach(function (k) { delete Q[k]; }); }); s.qfix = 1; }
    if (s.r && !s.r.ticks) s.r.ticks = {};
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

  /* v0.13.1 (owner): a missing answer is marked in red and the page goes to it. */
  function toMissing(scope) {
    var root = scope || view, all = [].slice.call(root.querySelectorAll('.missing')), f = all.filter(function (x) { return !x.querySelector('.missing'); })[0] || all[0] || root.querySelector('.warnline');
    if (!f) return;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    f.scrollIntoView({ block: 'center' });
    var inp = f.querySelector('[data-mf]') || f.querySelector('input:not([disabled]):not([type=hidden]), select, textarea, button:not([disabled])'); if (inp) inp.focus({ preventScroll: true });
    if (!calm) { f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); }
  }

  // ---------- screens ----------
  /* Openers (design v0.9.1, owner): one framed card; no "In this guide" list. */
  function opener(tab, inner) { return '<section class="opener"><div class="framed main"><span class="ftab">' + esc(tab) + '</span>' + inner + '</div></section>'; }
  var GRIP = '<svg width="16" height="20" viewBox="0 0 16 20"><g fill="currentColor"><circle cx="5" cy="4" r="1.7"/><circle cx="11" cy="4" r="1.7"/><circle cx="5" cy="10" r="1.7"/><circle cx="11" cy="10" r="1.7"/><circle cx="5" cy="16" r="1.7"/><circle cx="11" cy="16" r="1.7"/></g></svg>';
  function welcome() { // v0.9.1 (owner): a short description and one button, nothing else
    /* v0.12.2 (council, owner yes 18 Dec 2026): no kicker repeating the tab; a lead that says what you do; the draft note up front. */
    return opener('Welcome', '<h1>The Hotel AI Guide</h1>' +
      '<p class="lead">Check whether AI fits one problem in your hotel, then set your AI strategy, check your readiness and get a 90-day plan.</p>' +
      '<p class="small draftnote">This is a first version: the questions, scoring and examples have not yet been tested with hotels. Your feedback helps.</p>' +
      '<div class="nav start"><button type="button" class="btn" data-act="wstart">Start with one problem</button></div>');
  }
  function cover() {
    var started = st.a.rooms || st.a.service || st.a.pms;
    return opener('1 · AI strategy', '<p class="kicker">strategy: your AI target</p><h1>Set your AI strategy</h1>' +
      '<p class="lead">Five short steps place your hotel on a simple map: how much AI should decide, and how connected your systems should be. You get a target, a plain reason and up to five potential use cases to check next.</p>' +
      '<div class="nav start">' + (st.done ? '<button type="button" class="btn" data-act="results">See my AI strategy</button><button type="button" class="btn ghost" data-act="go1">Change my answers</button>'
        : started ? '<button type="button" class="btn" data-act="resume">Continue where I stopped</button>' : '<button type="button" class="btn" data-act="go1">Start</button>') +
      (started || st.done ? '<button type="button" class="linkbtn" data-act="reset">Start again</button>' : '') + '</div>' +
      '<p class="small">Already know which AI idea to test? <button type="button" class="linkbtn" data-go="readiness">Go straight to the readiness check</button>.</p>');
  }
  function stepQ(p) { return p.name.trim() ? '“' + p.name.trim() + '”' : 'this step'; }
  function pCard(p) { return '<div class="pcard2"><dl><dt>What goes wrong</dt><dd>' + esc(p.sym.trim() || 'Not named') + '</dd><dt>Step checked</dt><dd>' + esc(p.name.trim()) + '</dd></dl></div>'; }
  function exampleFold() {
    var E = CX.example;
    return '<details class="fold tiny exf" open><summary>See an example</summary><p>' + esc(E.lead) + '</p><div class="vend"><span class="pill">Start</span></div><ol class="chain">' +
      E.chain.map(function (c) { return c[1] ? '<li class="stuck">' + esc(c[0]) + '<span class="ct">← cause</span><span class="cw">' + esc(c[1]) + '</span></li>' : '<li>' + esc(c[0]) + '</li>'; }).join('') +
      '</ol><div class="vend dn"><span class="pill">End</span></div></details>';
  }
  /* v0.12.0 (team copy 16 Dec 2026, owner yes 18 Dec 2026): one step of the work, not a whole process; the guide's own wording
     of the five questions; the shared verdict rule (R2Logic.verdict). */
  function aiCheck() {
    var p = st.p, v = pVerdict(), sm = st.showMissing === 20, m = sm ? pMissing() : [], done = pDone(), J = esc(stepQ(p));
    var nos = pNos(v), good = !v.stop && !nos.length, box = '';
    if (done) {
      if (v.stop) box = '<div class="warn verdict" role="note"><p class="vhead"><span aria-hidden="true">✕ </span>' + CX.stop[0].replace('{step}', J) + '</p><p>' + esc(CX.stop[1]) + '</p><p class="small">' + esc(CX.guess) + '</p>' + pCard(p) + '</div>';
      else {
        var head = good ? CX.go[0].replace('{step}', J) : esc(CX.out[nos[0]][0]), body = good ? '<p>' + esc(CX.go[1]) + '</p>' : '<p>' + esc(CX.out[nos[0]][1]) + '</p>';
        if (nos.length > 1) body += '<ul>' + nos.slice(1).map(function (id) { return '<li><b>' + esc(CX.out[id][0]) + '</b> ' + esc(CX.out[id][1]) + '</li>'; }).join('') + '</ul>';
        box = '<div class="' + (good ? 'qbox' : 'warn') + ' verdict" role="note"><p class="vhead"><span aria-hidden="true">' + (good ? '✓ ' : '◐ ') + '</span>' + head + '</p>' + body +
          '<p class="small">' + esc(CX.fixFirst) + '</p><p class="small">' + esc(CX.guess) + '</p>' + pCard(p) + '</div>';
      }
    }
    /* v0.13.1 (owner): the strategy is the real next step, so its button is the big one, whatever the verdict. */
    var big = '<div class="nav nextbig"><button type="button" class="btn big" data-act="pgo">Continue to 1: AI strategy →</button></div>';
    var nav = !done ? '<div class="nav end"><button type="button" class="btn" data-act="pnext">See the answer</button></div>'
      : good ? big + '<div class="nav after"><button type="button" class="btn ghost" data-act="pstep">Check another step</button></div>'
      : '<p class="small">The strategy looks at the whole hotel, so you can still set it.</p>' + big + '<div class="nav after"><button type="button" class="btn ghost" data-act="pstep">Check another step</button><button type="button" class="btn ghost" data-act="pnew">Start again</button></div>';
    var flow = '<div class="flow" aria-hidden="true"><span class="pill">Start</span>' + ['', ' hot', '', ' hot', ''].map(function (h) { return '<span class="sg"></span><span class="dot' + h + '"><i>' + (h ? 'cause' : 'step') + '</i></span>'; }).join('') + '<span class="sg"></span><span class="pill">End</span></div>';
    return opener('Introduction', '<h1>Is AI the answer?</h1><p class="lead">' + esc(CX.lead) + '</p><p class="small aimeans">' + esc(CX.aiMeans) + '</p>' +
      '<p class="small">' + esc(CX.notStep[0]) + ' <button type="button" class="linkbtn" data-act="pgo">' + esc(CX.notStep[1]) + '</button>.</p>') + '<section class="panel aiq">' +
      '<div class="top">' + flow + '<p class="cap"><b>' + esc(CX.flowCap[0]) + '</b> ' + esc(CX.flowCap[1]) + '</p>' +
      '<div class="pair2"><div class="q"><label class="lbl" for="p-sym">' + esc(CX.sym[0]) + ' <span class="opt">(optional)</span></label><input type="text" id="p-sym" data-p="sym" maxlength="120" aria-describedby="p-sym-h" autocomplete="off" value="' + esc(p.sym) + '"><p class="small hintl" id="p-sym-h">' + esc(CX.sym[1]) + '</p>' + exampleFold() + '</div>' +
      '<span class="arr" aria-hidden="true">→</span>' +
      '<div class="q' + (sm && !p.name.trim() ? ' missing' : '') + '" id="w-step"><label class="lbl" for="p-name">' + esc(CX.step[0]) + '</label><input type="text" id="p-name" data-p="name" maxlength="80" aria-describedby="p-name-h" autocomplete="off" value="' + esc(p.name) + '"><p class="small hintl" id="p-name-h">' + esc(CX.step[1]) + '</p>' +
        '<details class="fold tiny exf"><summary>What could be a bottleneck?</summary><p>Look for a step where:</p><ul class="signs">' + CX.signs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="small">' + esc(CX.signsNote) + '</p></details></div></div></div>' +
      '<div class="qs">' + PQS.map(function (q, i) {
        var mi = sm && !v.stop && !RL.Q_OK[p.Q[q.id]];
        return '<fieldset class="q' + (mi ? ' missing' : '') + '"><legend><span class="qn">' + (i + 1) + '</span> ' + esc(q.q) + '</legend>' +
          (q.yes && CX.questions[q.id].yes ? '<p class="qex"><span><b>Yes:</b> ' + esc(q.yes) + '</span><span><b>No:</b> ' + esc(q.no) + '</span></p>' : '') +
          ans('p-' + q.id, q.id === 'q1' ? CX.q1Answers : RC.Q1_ANSWERS, p.Q[q.id], 'data-pq') +
          '<details class="fold tiny"><summary>Why this matters</summary><p>' + esc(q.why) + '</p><p class="ask">Not sure? Ask ' + esc(q.who) + '.</p></details></fieldset>';
      }).join('') + '</div>' +
      (m.length ? '<p class="warnline" role="alert">Still to answer: ' + esc(m.join(', ')) + '.</p>' : '') + '<div id="verdict">' + box + '</div>' + nav + '</section>';
  }
  /* The problem check as one line for the results and the PDF ('' when it was not done). */
  function pLine() { if (!pDone()) return ''; var v = pVerdict(), n = pNos(v); return v.stop ? CX.stopShort : n.length ? CX.out[n[0]][0] : CX.goShort; }
  /* v0.12.0 (team copy 16 Dec 2026, owner yes): "About your hotel" is the last step, like profile questions at the end of a survey. */
  function step5() {
    var a = st.a, roles = S.roleOptions(C, a.structure);
    var countries = Object.keys(C.countries).sort(function (x, y) { return C.countries[x].localeCompare(C.countries[y]); });
    return '<section class="panel">' + progress(5) + '<h2>About your hotel</h2><p class="hint">Last step. Restaurant, spa and how your hotel is run decide which ideas you see; the rest goes on your summary.</p>' +
      field('restaurant or bar', 15, 'Restaurant or bar?', yesNo('fnb', a.fnb), '', 'fnb') +
      field('spa', 16, 'Spa?', yesNo('spa', a.spa), '', 'spa') +
      field('how your hotel is run', 17, 'How is your hotel run?', radios('structure', C.structures, a.structure, 'structure'), '', 'structure') +
      field('number of rooms', 18, 'How many rooms?', '<input id="f-rooms" class="num" data-k="roomCount" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-describedby="rooms-b" value="' + esc(a.roomCount) + '">' +
        '<p class="small" id="rooms-b" aria-live="polite">' + esc(roomsLine(a)) + '</p>', '', 'rooms') +
      field('class', 19, 'Class of service', radios('cls', C.classes, a.cls, 'cls'), 'Class of service, not star rating.', 'cls') +
      field('location', 20, 'Location', radios('location', C.locations, a.location, 'location'), '', 'location') +
      field('country', 21, 'Country', '<select id="f-country" data-k="country"><option value="">Choose a country</option>' + countries.map(function (c) { return '<option value="' + c + '"' + (c === a.country ? ' selected' : '') + '>' + esc(C.countries[c]) + '</option>'; }).join('') + '</select>') +
      field('your role', 22, 'Your role', radios('role', roles, a.role, 'role') +
        (a.role === 'other' ? '<label class="lbl sub" for="f-roleother">What do you do? <span class="opt">(optional)</span></label><input id="f-roleother" data-k="roleOther" maxlength="' + C.roleOtherMax + '" value="' + esc(a.roleOther) + '">' : ''), '', 'role') +
      '<div class="q"><label class="lbl" for="f-name">Hotel name <span class="opt">(optional, for your PDF)</span>' + preTag('name') + '</label><input id="f-name" data-k="name" maxlength="80" value="' + esc(a.name) + '" autocomplete="organization"></div>' +
      navBtns(5) + '</section>';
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
  function step1() {
    var a = st.a, rank = S.rankOf(C, a), rm = st.showMissing === 1 && !a.rankSet;
    return '<section class="panel">' + progress(1) + '<h2>What matters to you</h2>' +
      field('service', 1, 'What service do your guests expect?', radios('service', C.service, a.service, 'service', { cards: true })) +
      field('confirm the order of the areas', 2, 'Where do you lose the most today?', '<ol class="rank">' + rank.map(function (r, i) {
        return '<li data-area="' + r + '"><span class="rh" aria-hidden="true" title="Drag to move">' + GRIP + '</span><span class="rk">' + (i + 1) + '</span><span class="rn">' + esc(L(C.areas, r)) + '<span class="cs">' + esc(areaLine(r)) + '</span></span><span class="rb"><button type="button" class="mini" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Move ' + esc(L(C.areas, r)) + ' up">↑</button><button type="button" class="mini" data-down="' + i + '"' + (i < rank.length - 1 ? '' : ' disabled') + ' aria-label="Move ' + esc(L(C.areas, r)) + ' down">↓</button></span></li>';
      }).join('') + '</ol>' + (a.rankSet ? '<p class="okline">Order saved. Move an area to change it.</p>' : (rm ? '<p class="misst">Is this order right? Press the button below, or move an area.</p>' : '') + '<button type="button" class="btn ghost small' + (rm ? ' mbtn' : '') + '" data-act="rankok" data-mf>This order is right</button>'),
        'Put first the area where you lose the most time, money or guest satisfaction. Drag an area by its handle, or use the arrows.') +
      field('departments', 3, 'Which departments feel it most? (optional)', byArea(C.departments, 'data-dept', 'd-', a.depts), 'Tick any. Ideas for these departments come first.') +
      navBtns(1) + '</section>';
  }
  /* v0.12.0 (team copy, owner yes): the systems are ticked in tiles (question 5); question 6 asks which pass data on, with an
     example per system, All / None, and a hub drawing whose circles switch too. Not switched on = not connected. */
  function hubSvg(a) {
    var sys = a.systems, n = sys.length; if (!n) return '';
    var cs = S.connSysOf(a), W = 640, H = n > 10 ? 380 : 320, cx = W / 2, cy = H / 2, R = Math.min(H / 2 - 46, 230), rx = n > 10 ? 270 : 240, node = n > 14 ? 15 : 19, fs = n > 14 ? 9.5 : 11;
    var hub = a.pms === 'none' ? 'Main system' : 'PMS', lines = '', nodes = '';
    var short = function (id) { return L(C.systems, id).replace(/ \(.*\)/, '').replace(/ \/.*$/, ''); };
    sys.forEach(function (id, i) {
      var t = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + rx * Math.cos(t), y = cy + R * Math.sin(t), on = cs.indexOf(id) >= 0;
      var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, s0 = 40, e = d - node - 3;
      if (on) lines += '<line x1="' + (cx + ux * s0) + '" y1="' + (cy + uy * s0) + '" x2="' + (cx + ux * e) + '" y2="' + (cy + uy * e) + '" class="hl on"/>';
      else { var m1 = s0 + (e - s0) * 0.38, m2 = s0 + (e - s0) * 0.62; lines += '<line x1="' + (cx + ux * s0) + '" y1="' + (cy + uy * s0) + '" x2="' + (cx + ux * m1) + '" y2="' + (cy + uy * m1) + '" class="hl"/><line x1="' + (cx + ux * m2) + '" y1="' + (cy + uy * m2) + '" x2="' + (cx + ux * e) + '" y2="' + (cy + uy * e) + '" class="hl"/>'; }
      nodes += '<g class="hn' + (on ? ' on' : '') + '" data-node="' + id + '" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + esc(L(C.systems, id)) + ': ' + (on ? 'connected' : 'not connected') + '"><circle cx="' + x + '" cy="' + y + '" r="' + node + '"/>' +
        '<text x="' + x + '" y="' + (y >= cy - 5 ? y + node + 13 : y - node - 6) + '" font-size="' + fs + '" text-anchor="middle">' + esc(short(id)) + '</text></g>';
    });
    return '<div class="hubfig"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + hub + ' with ' + cs.length + ' of ' + n + ' systems connected">' + lines +
      '<circle cx="' + cx + '" cy="' + cy + '" r="40" class="hubo"/><circle cx="' + cx + '" cy="' + cy + '" r="27" class="hubi"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="' + (hub === 'PMS' ? 12 : 8) + '" class="hubt">' + hub + '</text>' + nodes + '</svg>' +
      '<p class="cap2"><b>' + cs.length + ' of ' + n + '</b> pass data to your ' + (a.pms === 'none' ? 'other systems' : 'PMS') + ' by themselves. A broken line: staff re-type or export. Tap a circle to switch it.</p></div>';
  }
  function step2() {
    var a = st.a, noPms = a.pms === 'none', hubW = noPms ? 'your other systems' : 'your PMS', cs = S.connSysOf(a);
    var ex = function (id) { var t = C.sysEx[id] || ''; return noPms ? t.replace(/the PMS|your PMS|PMS/g, 'another system') : t; };
    var rows = a.systems.map(function (id) { var on = cs.indexOf(id) >= 0; return '<li class="' + (on ? 'on' : '') + '"><label class="srow" for="c-' + id + '"><span><span class="sn">' + esc(L(C.systems, id)) + '</span><span class="sx">' + esc(ex(id)) + '</span></span><span class="sw"><input type="checkbox" role="switch" id="c-' + id + '" data-csys="' + id + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(L(C.systems, id)) + ' connected"><i aria-hidden="true"></i></span></label></li>'; }).join('');
    var tiles = C.areas.map(function (ar) {
      var xs = C.systems.filter(function (x) { return x[2] === ar[0]; }); if (!xs.length) return '';
      return '<div class="grp"><p class="grph">' + esc(ar[1]) + '</p><div class="systiles">' + xs.map(function (x) { var on = a.systems.indexOf(x[0]) >= 0; return '<div class="systile' + (on ? ' on' : '') + '"><label class="pick" for="s-' + x[0] + '"><input type="checkbox" id="s-' + x[0] + '" data-sys="' + x[0] + '"' + (on ? ' checked' : '') + '><span class="cl">' + esc(x[1]) + '</span></label></div>'; }).join('') + '</div></div>';
    }).join('');
    return '<section class="panel">' + progress(2) + '<h2>Your systems today</h2>' +
      field('PMS', 4, 'Which property management system (PMS)?', '<select id="f-pms" data-k="pms"><option value="">Choose your PMS</option>' + C.pms.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === a.pms ? ' selected' : '') + '>' + esc(p[1]) + '</option>'; }).join('') + '</select>' +
        (a.pms === 'other' ? '<label class="lbl sub' + (miss('the name of your PMS') ? ' warnline' : '') + '" for="f-pmsother">Which PMS is it?</label><input id="f-pmsother" data-k="pmsOther" maxlength="' + C.pmsOtherMax + '" value="' + esc(a.pmsOther) + '" placeholder="Name of your PMS">' : ''),
        'The system for bookings, rooms and guest bills. Pick the version you use: on-premise (installed at the hotel) or cloud. No PMS? Choose “No PMS”.', 'pms') +
      field('systems', 5, 'Which other systems do you use?', tiles, 'Tick all you use. None of these? Just go on.', 'systems') +
      field('connected', 6, 'Which of them pass data to ' + hubW + ' by themselves?', a.systems.length
        ? '<div class="allrow"><button type="button" class="btn ghost small" data-act="allon"' + (cs.length === a.systems.length ? ' disabled' : '') + '>All connected</button><button type="button" class="btn ghost small" data-act="alloff"' + (cs.length ? '' : ' disabled') + '>None connected</button></div><ul class="sysrows">' + rows + '</ul>' + hubSvg(a)
        : '<p class="small">You ticked no other systems, so there is nothing to connect yet.</p>',
        'Connected means that when something changes in one system, ' + (noPms ? 'the other updates' : 'your PMS updates') + ' by itself, so nobody types it in twice. Linked through another system (for example the booking engine through the channel manager)? That counts. Not sure? Ask whoever looks after ' + (noPms ? 'your systems' : 'your PMS') + '.', 'connected') +
      navBtns(2) + '</section>';
  }
  function areaLine(id) { for (var i = 0; i < C.areas.length; i++) if (C.areas[i][0] === id) return C.areas[i][2] || ''; return ''; }
  function preTagText(k) { return st.pre.indexOf(k) >= 0 ? ' (Filled in from your earlier answers.)' : ''; }
  /* v0.12.0 (team copy, owner yes): AI inside your software · general AI assistants · tools bought for a job (+ up to five own). */
  function step3() {
    var a = st.a, sm = st.showMissing === 3;
    var use = function (id, cur, nm) { return '<span class="yn" role="radiogroup" aria-label="' + esc(nm || 'Used in daily work?') + '">' + C.useAnswers.map(function (o) { var rid = 'u-' + id + '-' + o[0]; return '<label class="chip sm' + (cur === o[0] ? ' on' : '') + '" for="' + rid + '"><input type="radio" id="' + rid + '" name="rt-' + id + '" data-rate="' + id + '" value="' + o[0] + '"' + (cur === o[0] ? ' checked' : '') + '><span class="cl">' + o[1] + '</span></label>'; }).join('') + '</span>'; };
    var fu = function (rows) { return '<div class="fu">' + rows.map(function (r) { return '<div class="fur' + (r[2] ? ' missing' : '') + '"><span class="ful">' + r[0] + '</span>' + r[1] + '</div>'; }).join('') + '</div>'; };
    var jobs = C.jobTools.map(function (id) {
      var on = Object.prototype.hasOwnProperty.call(a.tools, id), r = a.tools[id] || '', m = sm && on && !r;
      return '<li class="' + (on ? 'on' : '') + (m ? ' missing' : '') + '"><div class="row"><label class="tick" for="t-' + id + '"><input type="checkbox" id="t-' + id + '" data-tool="' + id + '"' + (on ? ' checked' : '') + '> ' + esc(L(C.aiTools, id)) + '</label>' + (on ? use(id, r, L(C.aiTools, id) + ': used in daily work?') : '') + '</div></li>';
    }).join('');
    var others = a.others.map(function (o, i) {
      var m = sm && (!String(o.name || '').trim() || !o.area || !o.rate);
      return '<li class="on' + (m ? ' missing' : '') + '"><div class="row"><span class="sub"><label class="vh2" for="o-name-' + i + '">Other tool ' + (i + 1) + '</label><input type="text" id="o-name-' + i + '" data-oname="' + i + '" maxlength="40" placeholder="What does it do?" value="' + esc(o.name) + '"> ' +
        '<select id="o-area-' + i + '" data-oarea="' + i + '" aria-label="Area of other tool ' + (i + 1) + '"><option value="">Choose an area</option>' + C.areas.map(function (x) { return '<option value="' + x[0] + '"' + (o.area === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></span>' +
        '<span class="orb">' + use('o' + i, o.rate, 'Other tool ' + (i + 1) + ': used in daily work?') + '<button type="button" class="linkbtn rm" data-rmother="' + i + '" aria-label="Remove other tool ' + (i + 1) + '">Remove</button></span></div></li>';
    }).join('');
    var aChips = '<div class="chips">' + C.areas.map(function (x) { var on = a.insideAreas.indexOf(x[0]) >= 0; return '<label class="chip' + (on ? ' on' : '') + '" for="ia-' + x[0] + '"><input type="checkbox" id="ia-' + x[0] + '" data-iarea="' + x[0] + '"' + (on ? ' checked' : '') + '><span class="cl">' + esc(x[1]) + '</span></label>'; }).join('') + '</div>';
    var inside = a.insideUse === 'yes' ? fu([['Which areas? Tick all.', aChips, sm && !a.insideAreas.length], ['Is it used in daily work?', use('inside', a.tools.inside || ''), sm && !a.tools.inside], ['Did someone decide to switch it on?', radios('insideOn', [['yes', 'Yes'], ['no', 'No']], a.insideOn, 'insideOn'), sm && !a.insideOn]])
      : a.insideUse === 'unsure' ? '<p class="tip">' + esc(C.insideUnsure) + '</p>' : '';
    var chat = a.chatUse === 'yes' ? fu([['Whose accounts?', radios('chatAcc', C.chatAccounts, a.chatAcc, 'chatAcc', { cards: true }), sm && !a.chatAcc], ['Is it used in daily work?', use('chatgpt', a.tools.chatgpt || ''), sm && !a.tools.chatgpt]]) : '';
    return '<section class="panel">' + progress(3) + '<h2>AI you already use</h2>' +
      field('AI inside your software', 7, 'AI features inside software you already pay for', radios('insideUse', [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']], a.insideUse, 'insideUse') + inside, 'For example AI suggestions in your PMS, booking engine or Microsoft 365. Is any of them switched on?', 'tools') +
      field('general AI assistants', 8, 'General AI assistants your staff use', radios('chatUse', [['yes', 'Yes'], ['no', 'No']], a.chatUse, 'chatUse') + chat, 'ChatGPT, Microsoft Copilot, Gemini, Claude or similar, for writing, translating or questions. Do your staff use them for work?', 'tools') +
      field('jobs', 9, 'AI tools bought for a specific job', '<ul class="tools">' + jobs + others + '</ul>' + (a.others.length < C.ownToolsMax ? '<p><button type="button" class="linkbtn" data-act="addother">+ Another job AI does for you</button></p>' : '<p class="small">Five added: the most for this list.</p>'),
        'Tick the jobs an AI tool does for you, whatever its brand. None? Just go on.' + preTagText('tools')) +
      navBtns(3) + '</section>';
  }
  /* v0.12.0 (team copy, owner yes): four plain boxes per area instead of sliders; a key at the top shows the four levels once. */
  function bars(v) { return '<span class="lb" aria-hidden="true">' + [0, 1, 2, 3].map(function (j) { return '<i' + (typeof v === 'number' && j <= v ? ' class="f"' : '') + '></i>'; }).join('') + '</span>'; }
  /* v0.12.1 (team copy 18 Dec 2026, owner): each area is answered on a line with four points again, not four boxes. Same 0-3 value.
     The box under the line says what the chosen point means and changes while dragging. */
  function sliderText(name, v) {
    if (v == null) return 'Not answered yet. Drag the slider or tap a point on the line.';
    return name === 'conn' ? '<b>' + esc(C.connStops[v]) + '</b>' + esc(C.connText[v]) : '<b>' + esc(C.agencyStops[v]) + '</b>' + esc(C.scenarioLevels[name][v]);
  }
  function slider(name, cur, label) {
    var set = typeof cur === 'number' && cur >= 0 && cur <= 3, v = set ? cur : 0, pc = v / 3 * 100, ticks = name === 'conn' ? C.connShort : C.agencyShort;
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
  function connSvg(v) {
    var sel = typeof v === 'number', W = 400, H = 270, cx = 200, cy = 132, rx = 138, ry = 98, g = '';
    var P = C.connPlaces.map(function (t, k) { var ang = (-126 + 72 * k) * Math.PI / 180; return { t: t, x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) }; });
    var has = function (k) { return k === 0 || (sel && v >= 2); }, linked = function (k) { return sel && (v >= 2 || (v === 1 && k === 0)); }, hubR = v === 3 ? 34 : 26;
    if (v === 3) g += '<polygon points="' + P.map(function (p) { return p.x + ',' + p.y; }).join(' ') + '" class="cpoly"/>';
    P.forEach(function (p, k) {
      var dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, s0 = hubR + 3, e = d - 21;
      if (linked(k)) g += '<line x1="' + (cx + ux * s0) + '" y1="' + (cy + uy * s0) + '" x2="' + (cx + ux * e) + '" y2="' + (cy + uy * e) + '" class="hl on"/>';
      else { var m1 = s0 + (e - s0) * 0.38, m2 = s0 + (e - s0) * 0.62; g += '<line x1="' + (cx + ux * s0) + '" y1="' + (cy + uy * s0) + '" x2="' + (cx + ux * m1) + '" y2="' + (cy + uy * m1) + '" class="hl"/><line x1="' + (cx + ux * m2) + '" y1="' + (cy + uy * m2) + '" x2="' + (cx + ux * e) + '" y2="' + (cy + uy * e) + '" class="hl"/>'; }
    });
    P.forEach(function (p, k) { var c = has(k); g += '<circle cx="' + p.x + '" cy="' + p.y + '" r="18" class="cnode' + (c ? ' on' : '') + '"/>' + (c ? '<text x="' + p.x + '" y="' + (p.y + 5) + '" text-anchor="middle" font-size="14" class="cbang">!</text>' : '') + '<text x="' + p.x + '" y="' + (p.y < cy ? p.y - 26 : p.y + 34) + '" text-anchor="middle" font-size="12" class="ct2' + (c ? ' on' : '') + '">' + esc(p.t) + '</text>'; });
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + hubR + '" class="hubi"/><text x="' + cx + '" y="' + (cy + (v === 3 ? -2 : 4)) + '" text-anchor="middle" font-size="' + (v === 3 ? 9.5 : 11) + '" class="hubt">' + (v === 3 ? 'Shared guest' : 'PMS') + '</text>' + (v === 3 ? '<text x="' + cx + '" y="' + (cy + 10) + '" text-anchor="middle" font-size="9.5" class="hubt">profile</text>' : '');
    return '<figure class="cfig"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Where the allergy note travels at your answer">' + g + '</svg><figcaption><b>!</b> = the allergy note arrives by itself</figcaption></figure>';
  }
  function step4() {
    var a = st.a, rank = S.rankOf(C, a), ORD = ['1st', '2nd', '3rd', '4th'], svc = C.serviceHint[a.service] || '';
    var key = '<div class="key"><p class="kh">The four levels, from least to most AI</p><div class="kg">' + C.agencyStops.map(function (t, i) { return '<div class="kc">' + bars(i) + '<p class="kt">' + esc(t) + '</p><p class="kd">' + esc(C.agencyKey[i][0]) + '; ' + esc(C.agencyKey[i][1]) + '.</p></div>'; }).join('') + '</div></div>';
    return '<section class="panel">' + progress(4) + '<h2>Your ambition</h2>' +
      '<p class="hint">For each situation, pick how much the AI should do before a person steps in, ' + esc(C.horizon) + '. Pick the most you would accept.</p>' + key +
      rank.map(function (r, i) {
        var v = a.ambition[r];
        return '<fieldset class="q' + miss(L(C.areas, r)) + '" data-field="' + esc(L(C.areas, r)) + '"><legend><span class="qn">' + (10 + i) + '</span> ' + esc(L(C.areas, r)) + ' <span class="hd">· ranked ' + ORD[i] + '</span></legend><p class="scen">' + esc(C.scenarios[r]) + '</p>' +
          (r === 'guest' && svc ? '<p class="hint">' + esc(svc) + '</p>' : '') + slider(r, v, L(C.areas, r) + ': ' + C.scenarios[r]) + '</fieldset>';
      }).join('') +
      '<fieldset class="q' + miss('how connected') + '" data-field="how connected"><legend><span class="qn">14</span> How connected should your tools be?</legend><p class="scen">' + esc(C.connScenario) + ' ' + esc(C.connAsk) + '</p>' + slider('conn', a.conn, C.connScenario) +
        '<div class="spa"><div><p class="hint">AI can only act across departments when your tools share data. The picture shows where the allergy note travels at your answer.</p></div>' + connSvg(a.conn) + '</div></fieldset>' +
      navBtns(4) + '</section>';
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
      '<text transform="translate(' + (P - 12) + ' ' + (P + W) + ') rotate(-90)" class="ax">Standalone</text><text transform="translate(' + (P - 12) + ' ' + P + ') rotate(-90)" class="ax" text-anchor="end">Connected →</text>' +
      arrow + '<circle cx="' + dx + '" cy="' + dy + '" r="6" class="today"/><circle cx="' + tx + '" cy="' + ty + '" r="11" class="target"/></svg>' +
      '<p class="legend"><span class="lg today"></span> Today · <span class="lg target"></span> Your target</p>';
  }
  /* v0.12.0 (team copy 16 Dec 2026, owner yes): today and target on two bars, with the gap. */
  function gapRow(label, d, t) {
    var lo = Math.min(d, t), hi = Math.max(d, t), pos = function (v) { return v < 8 ? 'l' : v > 92 ? 'r' : 'c'; };
    return '<div class="gb"><p class="gbl">' + esc(label) + '</p><div class="gtrack"><span class="gfill" style="left:' + lo + '%;width:' + (hi - lo) + '%"></span>' +
      '<span class="gm tgt ' + pos(t) + '" style="left:' + t + '%"><b>Target ' + t + '</b><i></i></span><span class="gm tdy ' + pos(d) + '" style="left:' + d + '%"><i></i><b>Today ' + d + '</b></span></div>' +
      '<p class="gdiff">' + (t > d ? 'Gap: ' + (t - d) + ' points' : t < d ? 'Today is ' + (d - t) + ' above your target' : 'Already at your target') + '</p></div>';
  }
  function qlink(q) { return '<button type="button" class="linkbtn ql2" data-q="' + q + '">' + esc(C.quadrants[q].name) + '</button>'; }
  function axTags(q) { return '<p class="qax"><span>' + esc(C.quadAxis[q][0]) + '</span><span>' + esc(C.quadAxis[q][1]) + '</span></p>'; }
  function results() {
    var a = st.a, sc = S.score(C, a), recs = S.recommend(C, a, sc.target.q), Q = C.quadrants[sc.target.q], rank = S.rankOf(C, a);
    writeProfile(sc, recs);
    var brand = a.structure === 'management-company' || a.structure === 'franchise' ? C.brandWarning : a.structure === 'soft-brand-consortium' ? C.softBrandNote : '';
    var first = S.firstStep(sc), reg = S.registerList(C, a), shadow = S.isShadow(a);
    var rows = rank.map(function (r, i) {
      return '<li><div class="arh"><span class="rkn">' + (i + 1) + '</span><span class="an">' + esc(L(C.areas, r)) + '</span><span class="alv">' + bars(a.ambition[r]) + '<b>' + esc(C.agencyStops[a.ambition[r]]) + '</b></span></div>' +
        '<details class="fold tiny"><summary>Why, and what it means for you</summary><ul class="why">' + S.areaWhy(C, a, r, i).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details></li>';
    }).join('') + '<li><div class="arh"><span class="rkn" aria-hidden="true">⇄</span><span class="an">Your tools</span><span class="alv">' + bars(a.conn) + '<b>' + esc(C.connStops[a.conn]) + '</b></span></div>' +
      '<details class="fold tiny"><summary>Why, and what it means for you</summary><ul class="why">' + S.connWhy(C, a, sc).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details></li>';
    var cmp = '<div class="qgrid">' + ['integrate', 'orchestrate', 'explore', 'automate'].map(function (q) {
      return '<div class="qc' + (q === sc.target.q ? ' tgt' : '') + (q === sc.today.q ? ' tdy' : '') + '" id="qc-' + q + '"><p class="qh">' + esc(C.quadrants[q].name) + (q === sc.today.q ? ' <span class="tag t1">Today</span>' : '') + (q === sc.target.q ? ' <span class="tag t2">Your target</span>' : '') + '</p>' +
        axTags(q) + '<p>' + esc(C.quadrants[q].text) + '</p><p class="ex"><b>Example.</b> ' + esc(C.quadrants[q].example) + '</p></div>';
    }).join('') + '</div><p class="small">Laid out like the map: AI decides more to the right, tools share more data at the top. Examples made up for illustration.</p>';
    var groups = rank.map(function (r, i) {
      var xs = recs.filter(function (x) { return x.area === r; }); if (!xs.length) return '';
      return '<div class="rg"><h3><span class="rkn">' + (i + 1) + '</span>' + esc(L(C.areas, r)) + ' <span class="hd">· ' + esc(C.quadrants[xs[0].q].name) + '</span></h3><ol class="recs">' + xs.map(function (x) {
        return '<li><span class="ra">' + esc(L(C.areas, x.area)) + '</span><span class="rn">' + esc(ucName(x.id)) + '</span>' + (x.loop ? '<span class="rl">' + esc(C.loopNote) + '</span>' : '') + '<button type="button" class="btn ghost rc" data-ract="checkOne" data-use="' + x.id + '">Check readiness →</button></li>';
      }).join('') + '</ol></div>';
    }).join('');
    var other = '<div class="oth"><h3>Another use case in mind?</h3><p class="hint">You can check readiness for any use case, not only these.</p><div class="othrow">' +
      '<label class="vh2" for="oidea">Choose from all ' + Object.keys(NAMES).length + ' use cases</label><select id="oidea"><option value="">Choose from all ' + Object.keys(NAMES).length + ' use cases</option>' + C.departments.map(function (d) {
        return '<optgroup label="' + esc(d[1]) + '">' + Object.keys(NAMES).filter(function (k) { return k.split('-')[0] === d[0]; }).map(function (k) { return '<option value="' + k + '">' + esc(NAMES[k]) + '</option>'; }).join('') + '</optgroup>';
      }).join('') + '</select><span class="small">or</span><label class="vh2" for="oown">Name your own use case</label><input type="text" id="oown" maxlength="80" placeholder="Name your own use case"><button type="button" class="btn ghost" data-act="other">Check readiness →</button></div>' +
      (st.showMissing === 30 ? '<p class="warnline" role="alert">Choose a use case or name your own first.</p>' : '') + '</div>';
    return '<section class="panel results">' + progress(6) +
      '<div class="band"><p class="kicker">Your AI target</p><h1 class="headline">' + esc(Q.name) + '</h1><p class="lead">' + esc(Q.mean) + '</p></div>' +
      '<div class="tiles" aria-label="Your numbers">' +
        '<div class="tile"><p class="lbl">Your target · ' + esc(Q.name) + '</p><p class="num giant pair"><span>' + sc.target.agency + '<small>AI decides</small></span><span>' + sc.target.conn + '<small>Connected</small></span></p><p class="tm">Out of 100 on each line of the map</p></div>' +
        '<div class="tile"><p class="lbl">Today · ' + esc(C.quadrants[sc.today.q].name) + '</p><p class="num pair"><span>' + sc.today.agency + '<small>AI decides</small></span><span>' + sc.today.conn + '<small>Connected</small></span></p><p class="tm">Out of 100 on each line of the map</p></div>' +
        '<div class="tile"><p class="lbl">Potential use cases</p><p class="num">' + recs.length + '</p><p class="tm">From the level you chose in each area</p></div></div>' +
      '<div class="gaps"><p class="gq">Today: ' + qlink(sc.today.q) + ' <span aria-hidden="true">→</span> Your target: ' + qlink(sc.target.q) + '</p>' + gapRow('How much AI decides', sc.today.agency, sc.target.agency) + gapRow('How connected your tools are', sc.today.conn, sc.target.conn) + '</div>' +
      '<p class="limit">' + esc(C.ceiling) + (first ? ' It is two squares away from today: a first step is ' + qlink(first) + '.' : '') + '</p>' +
      '<div class="two"><div class="mx">' + matrixSvg(sc) + '</div><div class="qbox framed"><h2>What ' + esc(Q.name) + ' means</h2>' + axTags(sc.target.q) + '<p>' + esc(Q.text) + '</p><p class="ex"><b>Example.</b> ' + esc(Q.example) + '</p><p class="small">' + esc(C.exampleNote) + '</p>' +
      '<p class="small">Today you are in ' + qlink(sc.today.q) + '. <button type="button" class="linkbtn" data-q="' + sc.target.q + '">Compare the four quadrants</button></p></div></div>' +
      '<details class="fold" id="qcmp"><summary>How the four quadrants differ</summary>' + cmp + '</details>' +
      '<details class="fold"><summary>How we placed you</summary><ul class="placed">' + S.placement(C, a, sc).map(function (l) { return '<li><b>' + esc(l.k) + ': ' + l.v + '</b> of 100. ' + esc(l.t) + '</li>'; }).join('') + '</ul><p class="small">Both lines are cut at 50. The rules are a draft and not yet tested with hotels.</p></details>' +
      '<section class="rsec"><h2>How much AI in each area <button type="button" class="linkbtn chg" data-act="goto4">Change</button></h2><p class="hint">What you chose for each area, in the order you ranked them. Open one to see why it matters for your hotel.</p><ol class="arows">' + rows + '</ol>' +
        (brand ? '<p class="warn">' + esc(brand) + '</p>' : '') +
        (shadow ? '<div class="shadow" role="note"><p class="sh"><span aria-hidden="true">⚠ </span>' + esc(C.shadow.head) + '</p><p>' + esc(C.shadow.text) + '</p><ul>' + C.shadow.steps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : '') +
        (reg.length ? '<div class="reg"><p><b>' + esc(C.register.head) + '</b></p><ul>' + reg.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : '') + '</section>' +
      (pLine() ? '<p class="small pline">Is AI the answer? The step you checked, “' + esc(st.p.name.trim()) + '”: <b>' + esc(pLine()) + '</b> <button type="button" class="linkbtn" data-act="go0">See or change</button></p>' : '') +
      '<section class="isec"><h2>Potential use cases</h2><p class="hint">Each area’s use cases match the level you chose for it; most go to the areas you ranked first' + (a.depts.length ? ', your departments first' : '') + '.</p>' + groups + other + '</section>' +
      '<div class="nav actbar"><button type="button" class="btn ghost" data-act="pdf">Download strategy summary (PDF)</button><button type="button" class="linkbtn" data-act="go1">Change my answers</button><button type="button" class="btn primary" data-go="readiness">Continue to readiness →</button></div>' +
      '<p class="small"><button type="button" class="linkbtn" data-act="reset">Start again</button></p></section>';
  }

  // ---------- sections 2 and 3 ----------
  // ---------- section 2: readiness for several AI ideas (rules and texts of the live readiness check, R2Logic / R2Content) ----------
  /* v0.13.0 (team copy 18 Dec 2026, owner yes): the team's readiness copy built in. Short names and one-line descriptions of the
     98 AI ideas, a plain list with search, area and department folds; nothing ticked on arrival; "More than you chose in your
     strategy" instead of the off-strategy box; must-haves with brand tags, "Differs per AI idea" and click-again-to-clear; vendor
     questions out of the check; results as one overview and one plan. Texts say "AI idea" throughout (W). */
  var RS = ['Your AI ideas', 'Must-haves', 'Questions per AI idea', 'Your readiness'];
  var RSEQ = ['r1', 'r3', 'r4', 'rres']; // v0.3.0: the shared "Is it an AI problem?" step (r2) is gone
  var ORD = ['1st', '2nd', '3rd', '4th'], SUG = 3, DIFF_ANS = [['d', 'Differs per AI idea']];
  var TOOLIDEA = { chatbot: ['gx-2'], pricing: ['rm-2'], upselling: ['fo-5'], reviews: ['gx-1', 'gx-3'], translation: ['sm-1'] };
  var TOOLNAME = { chatbot: 'a guest chatbot', pricing: 'a pricing tool', upselling: 'an upselling tool', reviews: 'a review tool', translation: 'a translation tool' };
  var BRAND_MUST = { 'management-company': ['m2', 'm3', 'm4', 'm5'], 'franchise': ['m2', 'm3', 'm4', 'm5'], 'soft-brand-consortium': ['m4'] };
  var BRAND_TXT = { 'management-company': 'Agree with your management company', 'franchise': 'Agree with your brand', 'soft-brand-consortium': 'Check with your brand or consortium' };
  var RF = { q: '', area: '', open: {} }; // the picker's search and folds (not saved)
  /* v0.13.1 (team copy 18 Dec 2026): "potential use case" everywhere in this section, replacing "AI idea", also in the texts of the live rules ("use case", "idea"). */
  function W(t) {
    return String(t).replace(/(^|[^A-Za-z])(?:(an?|An?) )?(?<!potential )(AI ideas?|[Ii]deas?|[Uu]se cases?)\b/g, function (m, pre, art, w, off, all) {
      var before = all.slice(0, off + pre.length).replace(/\s+$/, ''), start = !before || /[.!?:“"(•·]$/.test(before);
      var out = /s$/.test(w) ? 'potential use cases' : 'potential use case';
      if (art) out = (art[0] === 'A' ? 'A' : 'a') + ' ' + out; else if (start || /^[IU]/.test(w)) out = out[0].toUpperCase() + out.slice(1);
      return pre + out;
    });
  }
  function wordPass(root) { var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = tw.nextNode())) { if (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) continue; var v = W(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } }
  function rName(id) { return id === HR.OWN ? ucName(id) : TEAM.names[id] || NAMES[id] || id; }
  function areaOf(id) { var d = C.departments.filter(function (x) { return x[0] === String(id).split('-')[0]; })[0]; return d ? d[2] : ''; }
  function structureOf() { return st.a.structure || st.r.run || ''; }
  function rProg(i) {
    return '<div class="prog p2prog" aria-label="Step ' + i + ' of 4"><div class="bar"><span style="width:' + Math.round(i / 4 * 100) + '%"></span></div>' +
      '<ol class="steps">' + RS.map(function (t, j) { return '<li class="' + (j + 1 === i ? 'on' : j + 1 < i ? 'past' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ol></div>';
  }
  function rMiss(k) { var m = HR.missing(st.r, k); if (k === 3 && !structureOf()) m.unshift('how your hotel is run'); return m; }
  function rNav(i, nextLabel) {
    var m = st.showMissing === 10 + i ? rMiss(i) : [];
    if (i === 1 && m.length) m = ['choose at least one AI idea, or add your own below'];
    return (m.length ? '<p class="warnline" role="alert">Still to answer: ' + esc(m.join(', ')) + '.</p>' : '') +
      '<div class="nav"><button type="button" class="btn ghost" data-ract="back">Back</button><button type="button" class="btn" data-ract="next">' + esc(nextLabel || 'Next') + '</button></div>';
  }
  function target() { return st.done ? S.score(C, st.a).target.q : ''; }
  /* The strategy's suggestions, with the area and the rank given to it ([] without a strategy). */
  function recList() {
    if (st.done) { var sc = S.score(C, st.a); return S.recommend(C, st.a, sc.target.q).filter(function (x) { return TQ.uses[x.id]; }); }
    var p = readProfile(); return p && p.strategy && Array.isArray(p.strategy.recommended) ? p.strategy.recommended.filter(function (id) { return TQ.uses[id]; }).map(function (id) { return { id: id, area: areaOf(id), rank: -1 }; }) : [];
  }
  function recIds() { return recList().map(function (x) { return x.id; }); }
  function ans(name, list, cur, attr) { // v0.10.0 (owner): one joined answer bar (real radios inside)
    list = list.filter(function (o) { return DKS.indexOf(o[0]) < 0; }); // v0.10.1 (owner): "Don't know yet" taken out
    return '<div class="chips seg n' + list.length + '" role="radiogroup">' + list.map(function (o) {
      var id = 'x-' + name.replace(/[^\w-]/g, '_') + '-' + o[0];
      return '<label class="chip' + (o[0] === cur ? ' on' : '') + '" for="' + id + '"><input type="radio" id="' + id + '" name="' + esc(name) + '" value="' + o[0] + '" ' + attr + '="' + esc(name) + '"' + (o[0] === cur ? ' checked' : '') + '><span class="cl">' + esc(o[1]) + '</span></label>';
    }).join('') + '</div>';
  }
  /* Where an AI idea sits on the strategy's map, and what it needs beyond what the strategy chose for its area (only upwards). */
  function placeOf(id) { var out = null; Object.keys(C.mapping).forEach(function (a) { Object.keys(C.mapping[a]).forEach(function (q) { if (C.mapping[a][q].indexOf(id) >= 0) out = { area: a, q: q }; }); }); return out; }
  function needsAI(q) { return q === 'automate' || q === 'orchestrate'; }
  function needsData(q) { return q === 'integrate' || q === 'orchestrate'; }
  function beyond(id) {
    if (!st.done) return [];
    var p = placeOf(id), a = st.a; if (!p) return [];
    var out = [], lv = a.ambition ? a.ambition[p.area] : null;
    if (needsAI(p.q) && typeof lv === 'number' && lv < 2) out.push('Lets AI act on its own. For ' + L(C.areas, p.area).toLowerCase() + ' work you chose “' + C.agencyStops[lv] + '”. You can still check it, or change that level in your strategy.');
    if (needsData(p.q) && typeof a.conn === 'number' && a.conn < 2) out.push('Needs your systems to share data. You chose “' + C.connStops[a.conn] + '”.');
    return out;
  }
  function axTag(id) { var p = placeOf(id); return p ? '<span class="ax' + (needsAI(p.q) ? ' dec' : '') + '" title="' + (needsAI(p.q) ? 'It acts within limits you set' : 'A person decides') + '">' + (needsAI(p.q) ? 'AI decides' : 'AI suggests') + '</span>' : '<span></span>'; }
  /* "Check what you already have": a tool in daily use for this, or AI switched on in software for its area (from the strategy). */
  function beforeBuy(id) {
    if (!st.done || id === HR.OWN) return [];
    var a = st.a, out = [], t = Object.keys(TOOLIDEA).filter(function (k) { return a.tools && a.tools[k] === 'works' && TOOLIDEA[k].indexOf(id) >= 0; })[0];
    if (t) out.push('You already use ' + TOOLNAME[t] + ' every day. Check whether it can do this before you buy another tool.');
    if (a.insideUse === 'yes' && (a.insideAreas || []).indexOf(areaOf(id)) >= 0) out.push('AI features are switched on in your software for ' + L(C.areas, areaOf(id)).toLowerCase() + ' work. Ask those vendors whether one of them already does this.');
    return out;
  }
  function readiness() {
    var recs = recIds(), a = st.a, hotel = [a.name, C.countries[a.country], S.label(C.structures, a.structure), S.pmsName(C, a)].filter(Boolean).join(' · ');
    var started = st.r.uses.length || Object.keys(st.r.A).length;
    return '<div class="p2">' + opener('2 · AI readiness', '<p class="kicker">readiness: your hotel</p><h1>AI readiness</h1>' +
      '<p class="lead">Check what your hotel has in place for each AI idea: people, money, systems and data. You get a verdict for each AI idea, one plan and questions to ask vendors.</p>' +
      (hotel ? '<p class="small">Your hotel: ' + esc(hotel) + ' (from your strategy).</p>' : '') +
      (recs.length ? '' : '<p class="small">No strategy yet: you can check any AI idea. <button type="button" class="linkbtn" data-go="strategy">Set your AI strategy first (7 minutes)</button> to get suggested AI ideas and a check against your target.</p>') +
      '<div class="nav start"><button type="button" class="btn" data-ract="start">' + (started ? 'Continue my check' : 'Start the check') + '</button>' +
      (st.r.done ? '<button type="button" class="btn ghost" data-rgo="rres">See my readiness</button>' : '') +
      (started ? '<button type="button" class="linkbtn" data-ract="rreset">Start the check again</button>' : '') + '</div>' +
      '<p class="small">Prefer the single-idea check? <a href="' + esc(READINESS_URL) + '">Open the earlier readiness check</a>.</p>') + '</div>';
  }
  function row(id, why, compact) {
    var on = st.r.uses.indexOf(id) >= 0, bz = beyond(id);
    return '<li class="row2' + (on ? ' on' : '') + '"><label for="i-' + id + '"><input type="checkbox" id="i-' + id + '" data-idea="' + id + '"' + (on ? ' checked' : '') + '>' +
      '<span class="rt"><span class="rn2">' + esc(rName(id)) + '</span>' + (why ? '<span class="rw">' + esc(why) + '</span>' : '') + (compact && !on ? '' : '<span class="rd">' + esc(TEAM.cards[id] || '') + '</span>') +
      (bz.length ? '<span class="bz">' + (on ? esc(bz.join(' ')) : 'More than you chose in your strategy') + '</span>' : '') + '</span>' + axTag(id) + '</label></li>';
  }
  function r1() {
    var r = st.r, recs = recList(), sm = st.showMissing === 11 && !r.uses.length, q = RF.q.trim().toLowerCase(), all = Object.keys(TEAM.names).filter(function (id) { return TQ.uses[id]; });
    var hit = function (id) { return !q || (rName(id) + ' ' + (TEAM.cards[id] || '') + ' ' + L(C.departments, id.split('-')[0])).toLowerCase().indexOf(q) >= 0; };
    var inArea = function (id) { return RF.area === 'all' || areaOf(id) === RF.area; };
    var active = !!(RF.area || q), shown = 0;
    var folds = active ? DEPTS.map(function (d) {
      var ids = d.uses.filter(function (id) { return TQ.uses[id] && (q ? true : inArea(id)) && hit(id); }); if (!ids.length) return ''; shown += ids.length;
      var n = ids.filter(function (id) { return r.uses.indexOf(id) >= 0; }).length, open = q || RF.open[d.id] || n;
      return '<details class="dfold" data-dept="' + d.id + '"' + (open ? ' open' : '') + '><summary>' + esc(d.name) + '<span class="dc">' + (n ? '<b>' + n + ' chosen</b> · ' : '') + ids.length + '</span></summary><ul class="rows2">' + ids.map(function (id) { return row(id, ''); }).join('') + '</ul></details>';
    }).join('') : '';
    var picks = r.uses.map(function (id) { return '<span class="pick">' + esc(rName(id)) + '<button type="button" data-unpick="' + id + '" aria-label="Remove ' + esc(rName(id)) + '">✕</button></span>'; }).join('');
    return '<section class="panel p2">' + rProg(1) + '<h2>Choose your AI ideas</h2>' +
      '<p class="hint">We suggest one to three at a time: each needs its own owner and budget, and adds about 3 minutes of questions.</p>' +
      '<div class="tray' + (sm ? ' missing' : '') + '" id="tray" aria-live="polite"><span class="tt">Your check: ' + r.uses.length + '</span>' + (r.uses.length ? picks : '<span class="none">None yet</span>') + '</div>' +
      (r.uses.length > SUG ? '<p class="small">' + r.uses.length + ' AI ideas: that is fine, but the check and your plan get longer. You could keep some for a second check.</p>' : '') +
      (recs.length ? '<h3 class="sech">Based on your strategy</h3><ul class="rows2">' + recs.map(function (x) { return row(x.id, x.area ? L(C.areas, x.area) + (x.rank >= 0 ? ' · ranked ' + ORD[x.rank] : '') : '', true); }).join('') + '</ul>'
        : '<p class="small">No strategy yet. <button type="button" class="linkbtn" data-go="strategy">Set it first (7 minutes)</button> to see AI ideas matched to your hotel.</p>') +
      '<h3 class="sech">' + (recs.length ? 'Or find another AI idea' : 'Find an AI idea') + '</h3>' +
      '<div class="filters"><label class="vh2" for="fq">Search AI ideas</label><input type="search" id="fq" placeholder="Search: “reviews”" value="' + esc(RF.q) + '" autocomplete="off"></div>' +
      '<div class="fchips" role="group" aria-label="Area">' + C.areas.map(function (a) { return '<button type="button" data-farea="' + a[0] + '" class="' + (RF.area === a[0] ? 'on' : '') + '" aria-pressed="' + (RF.area === a[0]) + '">' + esc(a[1]) + ' <span class="nb">' + all.filter(function (id) { return areaOf(id) === a[0]; }).length + '</span></button>'; }).join('') +
        '<button type="button" data-farea="all" class="' + (RF.area === 'all' ? 'on' : '') + '" aria-pressed="' + (RF.area === 'all') + '">All ' + all.length + '</button></div>' +
      (active ? '<p class="cnt" aria-live="polite">' + shown + ' found' + (q ? ' in all ' + all.length : ': open a department') + '</p>' + folds : '') +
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
    return '<details class="fold own" id="own"' + (open ? ' open' : '') + '><summary>Not in the list? <span class="small">Add your own</span></summary>' +
      '<p class="hint">It joins your check with the must-haves. It has no tailored questions, because it is not in the catalogue.</p>' +
      '<div class="q' + (miss.length ? ' missing' : '') + '"><label class="lbl" for="own-name">Your idea in a few words</label><input type="text" id="own-name" data-own="name" maxlength="80" placeholder="For example: sort incoming supplier invoices" value="' + esc(o.name) + '"></div>' +
      (fromStart ? '<p class="small">From “Is AI the answer?” at the start: ' + esc(pLine()) + ' Your five answers there count for this idea.</p>'
        : '<p class="small">Not sure it needs AI? <button type="button" class="linkbtn" data-rgo="ai">Check it first with “Is AI the answer?”</button>.</p>') +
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
  function hotelLine() { var a = st.a; return st.done ? [a.name, a.roomCount ? a.roomCount + ' rooms' : '', S.label(C.structures, a.structure), S.pmsName(C, a)].filter(Boolean).join(' · ') : ''; }
  function r3() {
    var r = st.r, a = st.a, sm = st.showMissing === 13, stc = structureOf(), bm = BRAND_MUST[stc] || [], hl = hotelLine();
    var sys = [S.pmsName(C, a)].concat((a.systems || []).map(function (x) { return S.label(C.systems, x); })).filter(Boolean);
    var runQ = a.structure ? '' : '<fieldset class="q' + (sm && !r.run ? ' missing' : '') + '"><legend><span class="qn">0</span> How is your hotel run?</legend><p class="hint">Some must-haves are not the hotel’s alone to decide in a brand, franchise or managed hotel. With a strategy, this comes from there.</p>' +
      '<div class="chips" role="radiogroup">' + C.structures.map(function (o) { return '<label class="chip' + (r.run === o[0] ? ' on' : '') + '" for="x-run-' + o[0] + '"><input type="radio" id="x-run-' + o[0] + '" name="run" value="' + o[0] + '" data-run="run"' + (r.run === o[0] ? ' checked' : '') + '><span class="cl">' + esc(o[1]) + '</span></label>'; }).join('') + '</div></fieldset>';
    return '<section class="panel p2">' + rProg(2) + '<h2>Must-haves for your hotel</h2>' +
      '<p class="hint">These apply to every AI idea, so they are asked once. Where a question says “the tool”, think of the AI ideas you chose.</p>' +
      (hl ? '<p class="small">Your hotel: ' + esc(hl) + ' (from your strategy).</p>' : '') + runQ +
      RC.MUSTS.map(function (m, i) {
        var dOK = HR.DIFF.indexOf(m.id) >= 0 && (r.uses.length > 1 || r.A[m.id] === 'd'), d = HR.isD(r, m.id);
        var miss = sm && (d ? HR.diffMissing(r, m.id) : !RL.A_OK[r.A[m.id]]);
        var qt = dOK && r.uses.length > 1 ? m.q.replace('this AI project', 'each AI idea you chose').replace('this tool must improve', 'each AI idea must improve') : m.q;
        return '<fieldset class="q' + (miss ? ' missing' : '') + '"><legend><span class="qn">' + (i + 1) + '</span> ' + esc(m.name) + '</legend><p>' + esc(qt) + '</p>' +
          (m.gloss ? '<p class="hint">' + esc(m.gloss) + '</p>' : '') +
          (bm.indexOf(m.id) >= 0 ? '<p class="btag">' + esc(BRAND_TXT[stc]) + '</p>' : '') +
          (m.id === 'm4' && sys.length ? '<p class="hint pre2">Your systems (from your strategy): ' + esc(sys.join(', ')) + (S.connectedOf(C, a) ? '; connected: ' + esc(S.label(C.connected, S.connectedOf(C, a)).toLowerCase()) : '') + '.</p>' : '') +
          ans(m.id, dOK ? RC.ANSWERS.concat(DIFF_ANS) : RC.ANSWERS, r.A[m.id], 'data-ra') + (r.A[m.id] === 'pl' ? planMonth(m.id) : '') +
          (d ? '<div class="per">' + r.uses.map(function (id) { return '<div class="perrow"><p class="pn">' + esc(rName(id)) + '</p>' + ans(m.id + '@' + id, RC.ANSWERS, ((r.AI || {})[id] || {})[m.id], 'data-rai') + '</div>'; }).join('') + '</div>' : '') +
          '<details class="fold tiny"><summary>Why this matters</summary><p>' + esc(m.why) + '</p><p class="small">Good looks like: ' + esc(m.good) + '</p></details></fieldset>';
      }).join('') +
      '<p class="small">Click a chosen answer again to clear it.</p>' + rNav(3) + '</section>';
  }
  function r4() {
    var r = st.r; if (r.uses.indexOf(r.cur) < 0) r.cur = r.uses[0];
    var id = r.cur, qs = RL.useQs(TQ, id), ix = r.uses.indexOf(id), how = TEAM.how[id];
    var tabs = '<div class="tabs" role="tablist">' + r.uses.map(function (u) {
      var p = HR.progress(r, u, TQ);
      return '<button type="button" role="tab" class="tab' + (u === id ? ' on' : '') + '" aria-selected="' + (u === id) + '" data-cur="' + u + '"><span class="tn">' + esc(rName(u)) + '</span><span class="tp">' + (u === HR.OWN ? 'your idea' : p.done + ' of ' + p.n) + '</span></button>';
    }).join('') + '</div>';
    var last = ix === r.uses.length - 1;
    return '<section class="panel p2">' + rProg(3) + '<h2>Questions per AI idea</h2>' + tabs +
      '<h3 class="ideah">' + esc(rName(id)) + '</h3>' +
      (id === HR.OWN ? '<p>Your own idea is not in the catalogue, so it has no tailored questions. It is checked on the must-haves' + (Object.keys(HR.ownOf(st.r).Q).length ? ' and your five answers about it' : '') + '; its best verdict is “' + esc(RC.LEVELS.almost.name) + '”.</p>' + (Object.keys(HR.ownOf(st.r).Q).length ? ownAnswers() : '')
        : '<p class="idesc">' + esc(TEAM.cards[id] || '') + '</p>' + (how ? '<details class="fold tiny"><summary>How the AI works</summary><p>' + esc(how) + '</p></details>' : '') +
          beyond(id).map(function (t) { return '<p class="fit">' + esc(t) + '</p>'; }).join('') +
          (TQ.uses[id] && TQ.uses[id].sensitive ? '<p class="warn">' + esc(RC.SENSITIVE_FLAG) + '</p>' : '')) +
      qs.map(function (q, i) {
        return '<fieldset class="q"><legend><span class="qn">' + (i + 1) + '</span> ' + esc(q.q) + '</legend><p class="hint">Who answers: ' + esc(q.whoLabel) + ' · ' + esc(TQ.areas[q.a] || '') + '</p>' +
          ans(q.id, RC.ANSWERS, r.T[q.id], 'data-rt') + (q.why ? '<details class="fold tiny"><summary>Why this matters</summary><p>' + esc(q.why) + '</p></details>' : '') + '</fieldset>';
      }).join('') +
      (id === HR.OWN ? '' : '<p class="small">A question you skip counts as not answered yet. Questions about what a tool can do are not asked here: they are in your results, to ask vendors before you sign.</p>') +
      '<div class="nav"><button type="button" class="btn ghost" data-ract="' + (ix ? 'prevIdea' : 'back') + '">' + (ix ? 'Previous AI idea' : 'Back') + '</button>' +
      '<button type="button" class="btn" data-ract="' + (last ? 'next' : 'nextIdea') + '">' + (last ? 'See my readiness' : 'Next AI idea') + '</button></div></section>';
  }
  var VICON = { ready: '✓', almost: '◐', notready: '✕', noinfo: '?' };
  function lvlTag(level) { return '<span class="lvl ' + level + '">' + esc(RC.LEVELS[level].name) + '</span>'; } // the icon comes from CSS (.lvl::before), so the text stays the verdict
  var STW = { no: 'You answered No', planned: 'You marked it as planned: finish it', unknown: 'Not answered yet: find out' }, SEGW = { yes: 'In place', planned: 'Planned', no: 'Missing', unknown: 'Not answered' }, ANSW = { yes: 'Yes', planned: 'Planned', no: 'No', unknown: 'not answered' };
  function rwho(k) { return RC.WHO[k] || k; }
  function brandOf(key) { var s = structureOf(); return (BRAND_MUST[s] || []).indexOf(key) >= 0 ? BRAND_TXT[s] : ''; }
  function planText(a) { return a.state === 'unknown' && !a.old ? 'Find out: ' + a.q : String(a.text).replace(/^Finish: /, ''); }
  function planWho(a) { return a.must ? rwho(a.who) : (QLAB[a.key] || rwho(a.who)); }
  /* v0.13.1 (team copy 18 Dec 2026): the plan is a to-do list. A tick is kept in this browser (st.r.ticks) and shown in the PDF; it changes no verdict. */
  function tickKey(a, id) { return (a.must && !HR.isD(st.r, a.key) ? '' : id + ':') + a.key; }
  function todo(text, wl, note, extra, k) {
    var on = !!(k && st.r.ticks && st.r.ticks[k]), id = 'dn-' + String(k || '').replace(/[^A-Za-z0-9_-]/g, '_');
    return '<li' + (on ? ' class="done"' : '') + '>' + (k ? '<input type="checkbox" class="ck" id="' + id + '" data-done="' + esc(k) + '"' + (on ? ' checked' : '') + ' aria-label="Done: ' + esc(text) + '">' : '<span class="ck" aria-hidden="true"></span>') +
      '<div><p class="at">' + esc(text) + (extra || '') + '</p><p class="am"><span>' + esc(wl) + '</span>' + (note ? ' · ' + esc(note) : '') + '</p></div></li>';
  }
  function planLi(a, id) { var b = a.must ? brandOf(a.key) : ''; return todo(planText(a), planWho(a), STW[a.state] || '', b ? ' <span class="btag">' + esc(b) + '</span>' : '', tickKey(a, id)); }
  function counts(ev) { var c = { yes: 0, planned: 0, no: 0, unknown: 0 }; ev.items.forEach(function (it) { if (c[it.state] != null) c[it.state]++; }); return c; }
  function legend(c, words) { return '<p class="ov-lg">' + ['yes', 'planned', 'no', 'unknown'].filter(function (k) { return c[k]; }).map(function (k) { return '<span><i class="ov-sw ' + k + '" aria-hidden="true"></i>' + c[k] + ' ' + esc(words[k]) + '</span>'; }).join('') + '</p>'; }
  function vendorBase(id, ev) { return RL.vendorQs(HR.rec(st.r, id), ev).map(function (q) { return typeof q === 'string' ? q : q.q || q.text || ''; }); }
  var SORDER = ['yes', 'planned', 'no', 'unknown'];
  function byState(p, q) { return SORDER.indexOf(p.state) - SORDER.indexOf(q.state); }
  /* v0.13.1 (team copy 18 Dec 2026): a title band like the strategy's. */
  function rHead(rows) {
    var best = ['ready', 'almost', 'notready', 'noinfo'].filter(function (l) { return rows.some(function (x) { return x.ev.level === l; }); })[0] || 'noinfo', nb = rows.filter(function (x) { return x.ev.level === best; }).length;
    return !rows.length ? 'No AI idea checked yet' : best === 'notready' || best === 'noinfo' ? (rows.length === 1 ? 'Your AI idea is ' : 'Your AI ideas are ') + RC.LEVELS[best].name.toLowerCase()
      : nb + ' of ' + rows.length + ' AI idea' + (rows.length === 1 ? ' ' : 's ') + (best === 'ready' ? 'ready to start a pilot' : 'almost ready');
  }
  function rres() {
    var r = st.r, h = HR.hotel(r, TQ), ha = HR.hotelActions(h, r), rows = HR.overview(r, TQ);
    try { var p = readProfile() || {}; p.readiness = HR.toProfile(r, TQ, new Date().toISOString()); p.updatedAt = p.readiness.at; localStorage.setItem(PROFILE, JSON.stringify(p)); } catch (e) { /* stays here */ }
    var mi = h.items.filter(function (it) { return it.grp === 'must'; }), mc = { yes: 0, planned: 0, no: 0, unknown: 0 }; mi.forEach(function (it) { mc[it.state]++; });
    var basics = '<div class="ov-gl"><p class="ov-kick">The basics for the whole hotel</p><p class="ov-big">' + mc.yes + ' of ' + mi.length + ' <span>must-haves in place</span></p>' +
      '<div class="ov-segs" role="img" aria-label="' + mc.yes + ' of ' + mi.length + ' must-haves in place">' + mi.slice().sort(byState).map(function (it) { return '<span class="ov-seg ' + it.state + '" title="' + esc(it.name + ': ' + SEGW[it.state]) + '"></span>'; }).join('') + '</div>' +
      legend(mc, SEGW) + (mi.length - mc.yes ? '<p class="ov-todo">Still to do: ' + mi.filter(function (it) { return it.state !== 'yes'; }).map(function (it) { return esc(it.name); }).join(' · ') + '. <a href="#plan-a">See the plan</a></p>' : '<p class="ov-todo">Every must-have is in place. These count for every AI idea below.</p>') + '</div>';
    var ideas = '<div class="ov-gi"><p class="ov-kick">Your AI ideas</p>' + rows.map(function (x, i) {
      var ev = x.ev, pc = ev.pct == null ? 0 : ev.pct;
      return '<div class="ov-gr"><div class="ov-gh"><span class="pn">' + String.fromCharCode(66 + i) + '</span><a class="ov-gn" href="#idea-' + x.id + '">' + esc(rName(x.id)) + '</a>' + lvlTag(ev.level) + '</div>' +
        '<div class="ov-sc"><div class="ov-sbar" role="img" aria-label="Score ' + (ev.pct == null ? 'not available' : ev.pct + '%') + '"><span class="ov-sf" style="width:' + pc + '%"></span><span class="ov-tk" style="left:50%"></span><span class="ov-tk" style="left:75%"></span></div><b class="ov-sp">' + (ev.pct == null ? '–' : ev.pct + '%') + '</b></div>' +
        '<div class="ov-tkl" aria-hidden="true"><span style="left:50%">Almost ready</span><span style="left:75%">Ready</span></div>' +
        (ev.box ? '<p class="ov-why">' + esc(ev.box) + '</p>' : '') + legend(counts(ev), ANSW) + (beyond(x.id).length ? '<p class="small ov-offm">More than you chose in your strategy</p>' : '') + '</div>';
    }).join('') + '</div>';
    var how = '<details class="fold howv"><summary>How the verdict and the score work</summary><ul>' +
      '<li><b>Must-haves come first.</b> If one is answered No, the AI idea is “' + esc(RC.LEVELS.notready.name) + '”, whatever the score.</li>' +
      '<li><b>The score</b> counts every question for that AI idea, including the 10 must-haves: Yes is 2 points, Planned 1, No or not answered 0. It is the share of points reached. You answer the must-haves once, and they count for every AI idea.</li>' +
      '<li><b>' + esc(RC.LEVELS.ready.name) + ':</b> every must-have Yes, a score of 75% or more, and fewer than a quarter of the questions not answered. AI ideas that touch personal data or jobs stop one level lower, with advice to see an adviser.</li>' +
      '<li><b>' + esc(RC.LEVELS.almost.name) + ':</b> a score of 50 to 74%, with at least half the must-haves Yes. <b>' + esc(RC.LEVELS.notready.name) + ':</b> below that.</li>' +
      '<li><b>' + esc(RC.LEVELS.noinfo.name) + ':</b> more than half of all its questions, must-haves included, are not answered.</li></ul>' +
      '<p class="small">The cut-offs are the team’s judgement and not yet tested with hotels.</p></details>';
    var plan = '<section class="rsec"><h2>Your plan</h2><p class="hint">Everything to do, in order: first the must-haves for the whole hotel, then each AI idea. Each line says who does it. Tick things off as you go.</p>' +
      '<div class="pblock" id="plan-a"><h3 class="ph"><span class="pn">A</span> For the whole hotel</h3>' + (ha.length ? '<p class="small">These must-haves apply to every AI idea. Do them first.</p><ol class="plan">' + ha.map(function (a) { return planLi(a, 'hotel'); }).join('') + '</ol>' : '<p>Every must-have is in place.</p>') + '</div>' +
      rows.map(function (x, i) {
        var ev = x.ev, acts = HR.ideaActions(ev, r), bb = beforeBuy(x.id), n = 0, kn = acts.filter(function (a) { return a.state !== 'unknown'; }), un = acts.filter(function (a) { return a.state === 'unknown'; });
        var ph = function (t) { return '<h4 class="ph2"><span class="pn2">' + (++n) + '</span> ' + esc(t) + '</h4>'; }, vb = vendorBase(x.id, ev), vc = x.id === HR.OWN ? [] : VQ[x.id] || [];
        return '<details class="fold ideac" id="idea-' + x.id + '""><summary><span class="pn">' + String.fromCharCode(66 + i) + '</span><span class="cn">' + esc(rName(x.id)) + '</span><span class="sv">' + lvlTag(ev.level) + (ev.pct == null ? '' : ' <span class="small">' + ev.pct + '%</span>') + '</span></summary><div class="ib">' +
          (ev.kind === 'mustNo' || ev.kind === 'fewMust' ? '<p class="why">Held back by the must-haves for the whole hotel (A).</p>' + (HR.ownLine(ev) ? '<p>' + esc(HR.ownLine(ev)) + '</p>' : '') : (ev.box ? '<p class="boxl">' + esc(ev.box) + '</p>' : '') + '<p class="why">' + esc(ev.reasonShown || ev.reason) + '</p>') +
          beyond(x.id).map(function (t) { return '<p class="fit">' + esc(t) + '</p>'; }).join('') + (ev.sensitive ? '<p class="warn">' + esc(RC.SENSITIVE_FLAG) + '</p>' : '') +
          (bb.length ? ph('Check what you already have') + '<ol class="plan">' + bb.map(function (t, k) { return todo(t, 'General manager', 'from your strategy', '', 'bb:' + x.id + ':' + k); }).join('') + '</ol>' : '') +
          ph('Close the gaps before a pilot') + (kn.length ? '<ol class="plan">' + kn.map(function (a) { return planLi(a, x.id); }).join('') + '</ol>' : '') +
          (un.length ? '<ol class="plan">' + todo('Answer the ' + un.length + ' open question' + (un.length === 1 ? '' : 's') + ' about this AI idea', 'Several people', 'not answered yet', ' <button type="button" class="linkbtn" data-rgo="r4" data-gocur="' + x.id + '">Answer now</button>', 'un:' + x.id) + '</ol>' +
            '<details class="fold tiny unl"><summary>See the open questions</summary><ol class="plan">' + un.map(function (a) { return planLi(a, x.id); }).join('') + '</ol></details>' : '') +
          (!acts.length ? '<p class="small">Nothing open for this AI idea’s own questions.</p>' : '') +
          (ha.length ? '<p class="small">Plus the ' + ha.length + ' must-have' + (ha.length === 1 ? '' : 's') + ' for the whole hotel (A).</p>' : '') +
          (x.id === HR.OWN ? '' : ph('Ask vendors before you sign') + (vc.length ? '<p class="small">For this AI idea:</p><ul class="vlist">' + vc.map(function (q) { return '<li class="vc">' + esc(q) + '</li>'; }).join('') + '</ul>' : '') +
            '<details class="fold tiny"><summary>' + vb.length + ' questions to ask every vendor</summary><ul class="vlist">' + vb.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul></details>') +
          (x.id === HR.OWN && Object.keys(HR.ownOf(st.r).Q).length ? '<details class="fold tiny"><summary>Is AI the answer? Your answers</summary>' + ownAnswers() + '</details>' : '') +
          (x.id === HR.OWN ? '' : '<details class="fold tiny"><summary>Your answers</summary><ul class="answ">' + ev.items.filter(function (it) { return it.grp === 'tail'; }).sort(byState).map(function (it) { return '<li><span>' + esc(it.q) + '</span><b>' + esc(RL.answerWord(it)) + '</b></li>'; }).join('') + '</ul></details>') + '</div></details>';
      }).join('') + '</section>';
    return '<section class="panel p2 results res">' + rProg(4) + '<div class="band rband"><p class="kicker">Your AI readiness</p><h1 class="headline">' + esc(rHead(rows)) + '</h1><p class="lead">' + mc.yes + ' of ' + mi.length + ' must-haves are in place for the whole hotel. Below: where each AI idea stands, and your plan for what to do next.</p></div>' + basics + ideas + how + plan +
      '<p class="small disc">' + esc(RC.DISCLAIMER) + '</p>' +
      '<div class="nav actbar"><button type="button" class="btn ghost" data-ract="rpdf">Download readiness (PDF)</button><button type="button" class="linkbtn" data-rgo="r1">Change my AI ideas</button><button type="button" class="linkbtn" data-rgo="r3">Change my answers</button><button type="button" class="btn primary" data-go="impl">Continue to implementation →</button></div></section>';
  }
  /* Everything the readiness PDF shows, worked out here so the PDF stays a layout. */
  function readinessModel() {
    var r = st.r, h = HR.hotel(r, TQ), ha = HR.hotelActions(h, r), rows = HR.overview(r, TQ), mi = h.items.filter(function (it) { return it.grp === 'must'; });
    var T = st.r.ticks || {}, row = function (id) { return function (a) { return [STW[a.state] || a.word, planWho(a), planText(a) + (a.must && brandOf(a.key) ? ' (' + brandOf(a.key) + ')' : ''), !!T[tickKey(a, id)]]; }; };
    var base = [];
    var m = {
      name: st.a.name || '', hotel: hotelLine() || [st.a.name, S.label(C.structures, structureOf())].filter(Boolean).join(' · '),
      mustYes: mi.filter(function (it) { return it.state === 'yes'; }).length, mustN: mi.length, mustTodo: mi.filter(function (it) { return it.state !== 'yes'; }).map(function (it) { return it.name; }),
      headline: rHead(rows), ha: ha.map(row('hotel')),
      ideas: rows.map(function (x, i) {
        var ev = x.ev, c = counts(ev); if (x.id !== HR.OWN) base = vendorBase(x.id, ev);
        return { letter: String.fromCharCode(66 + i), name: rName(x.id), level: RC.LEVELS[ev.level].name, pct: ev.pct,
          answers: [['yes', 'Yes'], ['planned', 'Planned'], ['no', 'No'], ['unknown', 'not answered']].filter(function (k) { return c[k[0]]; }).map(function (k) { return c[k[0]] + ' ' + k[1]; }).join(', '),
          reason: ev.kind === 'mustNo' || ev.kind === 'fewMust' ? 'Held back by the must-haves for the whole hotel (A).' : (ev.reasonShown || ev.reason),
          notes: beyond(x.id).concat(ev.sensitive ? [RC.SENSITIVE_FLAG] : []), before: beforeBuy(x.id).map(function (t, k) { return [t, !!T['bb:' + x.id + ':' + k]]; }), acts: HR.ideaActions(ev, r).map(row(x.id)), vendor: x.id === HR.OWN ? [] : VQ[x.id] || [] };
      }),
      disclaimer: RC.DISCLAIMER
    };
    m.base = base;
    return JSON.parse(JSON.stringify(m), function (k, v) { return typeof v === 'string' ? W(v) : v; });
  }
  window.HGApp = { readinessModel: readinessModel, TQ: TQ }; // for the browser checks (tests/browser): the PDF's model of the page shown
  function ownAnswers() {
    var Q = HR.ownOf(st.r).Q;
    return '<ul class="answ">' + PQS.map(function (q) { var w = (q.id === 'q1' ? CX.q1Answers : RC.Q_ANSWERS).filter(function (x) { return x[0] === Q[q.id]; })[0]; return '<li><span>' + esc(q.q) + '</span><b>' + esc(w ? w[1] : 'Not answered') + '</b></li>'; }).join('') + '</ul>';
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
  function vqs(u) { return RL.vendorQs(HR.rec(st.r, u), HR.evalIdea(st.r, u, TQ)).map(function (q) { return typeof q === 'string' ? q : q.q || q.text || ''; }).concat(u === HR.OWN ? [] : VQ[u] || []); } // v0.13.0: the tool's own questions after the general ones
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
    if (s === 'readiness' || /^r(\d|res)$/.test(s)) wordPass(view); // v0.13.0: "AI idea" throughout the readiness section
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
  function toggleNode(id) {
    var a = st.a; a.connSet = true; a.connNone = false; toggle(a.connSys, id, a.connSys.indexOf(id) < 0); a.connected = S.connectedOf(C, a); save(); render();
    var g = view.querySelector('[data-node="' + id + '"]'); if (g) g.focus({ preventScroll: true });
  }
  view.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('[data-node]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggleNode(g.getAttribute('data-node')); } });
  view.addEventListener('click', function (e) {
    var nd = e.target.closest && e.target.closest('[data-node]'); if (nd) return toggleNode(nd.getAttribute('data-node'));
    /* v0.13.0 (team): in the readiness check, clicking a chosen answer again clears it */
    var ct = e.target; if (ct.matches && ct.matches('input[type=radio]') && ct.closest('label.chip.on') && (ct.hasAttribute('data-ra') || ct.hasAttribute('data-rt') || ct.hasAttribute('data-rai') || ct.hasAttribute('data-run'))) {
      var r0 = st.r, nm0 = ct.name;
      if (ct.hasAttribute('data-ra')) { delete r0.A[nm0]; if (r0.PD) delete r0.PD[nm0]; } else if (ct.hasAttribute('data-rt')) delete r0.T[nm0];
      else if (ct.hasAttribute('data-rai')) { var kv0 = nm0.split('@'); if (r0.AI && r0.AI[kv0[1]]) delete r0.AI[kv0[1]][kv0[0]]; } else r0.run = '';
      ct.checked = false; save(); var cid = ct.id; render(); var cb0 = document.getElementById(cid); if (cb0) cb0.focus({ preventScroll: true }); return;
    }
    var t = e.target.closest('button, a'); if (!t) return;
    if (t.hasAttribute('data-q')) { var cf = document.getElementById('qcmp'), qc = document.getElementById('qc-' + t.getAttribute('data-q')); if (cf) cf.open = true; if (qc) qc.scrollIntoView({ block: 'center' }); return; }
    if (t.hasAttribute('data-rmother')) { st.a.others.splice(+t.getAttribute('data-rmother'), 1); save(); render(); var ad = view.querySelector('[data-act=addother]'); if (ad) ad.focus({ preventScroll: true }); return; }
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
    if (act === 'pnext') { if (!pDone()) { st.showMissing = 20; render(); toMissing(); } return; }
    if (act === 'pnew') { st.p = blankP(); st.showMissing = 0; save(); render(true); var pn = document.getElementById('p-sym'); if (pn) pn.focus(); return; }
    if (act === 'pstep') { st.p = { name: '', sym: st.p.sym, Q: {} }; st.showMissing = 0; save(); render(); var ps = document.getElementById('p-name'); if (ps) { ps.scrollIntoView({ block: 'center' }); ps.focus({ preventScroll: true }); } return; }
    if (act === 'pgo') return go(st.done ? 'results' : 'cover');
    if (act === 'results') return go('results');
    if (act === 'allon' || act === 'alloff') { st.a.connSet = true; st.a.connSys = act === 'allon' ? st.a.systems.slice() : []; st.a.connNone = act === 'alloff'; st.a.connected = S.connectedOf(C, st.a); save(); render(); var ab = view.querySelector('[data-act=' + (act === 'allon' ? 'alloff' : 'allon') + ']'); if (ab) ab.focus({ preventScroll: true }); return; }
    if (act === 'addother') { if (st.a.others.length < C.ownToolsMax) st.a.others.push({ name: '', area: '', rate: '' }); save(); render(); var on2 = document.getElementById('o-name-' + (st.a.others.length - 1)); if (on2) on2.focus(); return; }
    if (act === 'goto4') return go('s4');
    if (act === 'other') { // "Another idea in mind?": a catalogue idea joins the readiness check; an own idea opens there with its name
      var oi = document.getElementById('oidea'), ow = document.getElementById('oown'), oid = oi && oi.value, own = ow && ow.value.trim(), rr = st.r;
      if (!oid && !own) { st.showMissing = 30; render(); var oe = document.getElementById('oidea'); if (oe) { oe.scrollIntoView({ block: 'center' }); oe.focus({ preventScroll: true }); } return; }
      adoptOnce(); if (!rr.seeded) { rr.uses = []; rr.seeded = true; } rr.done = false;
      if (oid && TQ.uses[oid] && rr.uses.indexOf(oid) < 0) rr.uses.push(oid);
      if (own) { rr.own = { name: own.slice(0, 80), Q: {}, from: '' }; rr.ownSeeded = true; if (rr.uses.indexOf(HR.OWN) < 0) rr.uses.push(HR.OWN); }
      go('r1'); var tgt = document.getElementById(own ? 'own' : 'i-' + oid); if (tgt) { if (own) tgt.open = true; tgt.scrollIntoView({ block: 'center' }); } return;
    }
    if (act === 'rankok') { st.a.rank = S.rankOf(C, st.a); st.a.rankSet = true; save(); return render(); }
    if (act === 'back') { var n = stepNo(); return go(n > 1 ? 's' + (n - 1) : 'cover'); }
    if (act === 'next') {
      var k = stepNo(), m = S.missing(C, st.a, k);
      if (m.length) {
        st.showMissing = k; render(); toMissing(); // the exact line that is missing
        return;
      }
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
    if (rg) { if (t.hasAttribute('data-gocur')) r.cur = t.getAttribute('data-gocur'); go(rg); return true; }
    if (t.hasAttribute('data-unpick')) { var up = t.getAttribute('data-unpick'); r.uses = r.uses.filter(function (x) { return x !== up; }); if (!r.uses.length) r.done = false; save(); render(); var tr = document.getElementById('tray'); if (tr) { tr.setAttribute('tabindex', '-1'); tr.focus({ preventScroll: true }); } return true; }
    if (t.hasAttribute('data-farea')) { var fa = t.getAttribute('data-farea'); RF.area = RF.area === fa ? '' : fa; render(); var fb = view.querySelector('[data-farea="' + fa + '"]'); if (fb) fb.focus({ preventScroll: true }); return true; }
    var hr = t.getAttribute('href') || ''; if (hr.indexOf('#idea-') === 0) { var dd = document.getElementById(hr.slice(1)); if (dd) dd.open = true; return false; }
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
      if (!r.seeded) { r.seeded = true; return go('r1') || true; } // v0.13.0 (team): no AI idea is ticked on arrival
      go(r.done ? 'rres' : !r.uses.length ? 'r1' : rMiss(3).length ? 'r3' : 'r4');
    }
    else if (ra === 'rreset') { if (window.confirm('Start the readiness check again? Your readiness answers in this browser will be cleared.')) { st.r = HR.blank(); go('readiness'); } }
    else if (ra === 'back') { var bi = RSEQ.indexOf('r' + k); go(bi > 0 ? RSEQ[bi - 1] : 'readiness'); }
    else if (ra === 'ownAdd') {
      if (!HR.ownReady(r)) { st.showMissing = 19; render(); toMissing(document.getElementById('own')); return true; }
      if (r.uses.indexOf(HR.OWN) < 0) r.uses.push(HR.OWN); st.showMissing = 0; save(); render(); var ob = view.querySelector('[data-ract=ownDrop]'); if (ob) ob.focus({ preventScroll: true });
    }
    else if (ra === 'ownDrop') { r.uses = r.uses.filter(function (x) { return x !== HR.OWN; }); if (!r.uses.length) r.done = false; save(); render(); var oa = view.querySelector('[data-ract=ownAdd]'); if (oa) oa.focus({ preventScroll: true }); }
    else if (ra === 'next') {
      var m = rMiss(k);
      if (m.length) { st.showMissing = 10 + k; render(); toMissing(); return true; }
      if (k === 4) { r.done = true; return go('rres') || true; }
      if (k === 3) r.cur = r.uses[0];
      go(RSEQ[RSEQ.indexOf('r' + k) + 1]);
    }
    else if (ra === 'nextIdea' || ra === 'prevIdea') { var i = r.uses.indexOf(r.cur) + (ra === 'nextIdea' ? 1 : -1); r.cur = r.uses[Math.max(0, Math.min(r.uses.length - 1, i))]; save(); render(true); }
    else if (ra === 'rpdf') window.HGPdf.readiness(C, readinessModel());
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
      if (k === 0 && !I.uses.length) { st.showMissing = 31; render(); toMissing(); return true; }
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
    if (t.hasAttribute('data-done')) { st.r.ticks = st.r.ticks || {}; if (t.checked) st.r.ticks[t.getAttribute('data-done')] = true; else delete st.r.ticks[t.getAttribute('data-done')]; var dl = t.closest('li'); if (dl) dl.classList.toggle('done', t.checked); save(); return; }
    if (t.hasAttribute('data-iuse')) { var iu = t.getAttribute('data-iuse'); toggle(st.i.uses, iu, t.checked); if (st.showMissing === 31 && st.i.uses.length) st.showMissing = 0; save(); render(); var ib = document.getElementById('iu-' + iu); if (ib) ib.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-if')) { st.i.f[t.getAttribute('data-if')] = t.checked; save(); var fid = t.id; render(); var fb = document.getElementById(fid); if (fb) fb.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-ipick')) { st.i.pick[t.getAttribute('data-ipick')] = t.value; save(); var pid = t.id; render(); var pb = document.getElementById(pid); if (pb) pb.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-idea')) { var id = t.getAttribute('data-idea'); toggle(st.r.uses, id, t.checked); if (!st.r.uses.length) st.r.done = false; save(); render(); var b = document.getElementById('i-' + id); if (b) b.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-pq')) {
      st.p.Q[t.name.replace(/^p-/, '')] = t.value; if (st.showMissing === 20 && pDone()) st.showMissing = 0;
      save(); var kq = t.id; render(); var kqb = document.getElementById(kq); if (kqb) kqb.focus({ preventScroll: true }); return;
    }
    if (t.hasAttribute('data-rpd')) { st.r.PD = st.r.PD || {}; if (t.value) st.r.PD[t.getAttribute('data-rpd')] = t.value; else delete st.r.PD[t.getAttribute('data-rpd')]; save(); return; }
    if (t.hasAttribute('data-rai')) { var kv = t.name.split('@'); st.r.AI = st.r.AI || {}; (st.r.AI[kv[1]] = st.r.AI[kv[1]] || {})[kv[0]] = t.value; save(); var kr = t.id; render(); var krb = document.getElementById(kr); if (krb) krb.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-run')) { st.r.run = t.value; save(); var ku = t.id; render(); var kub = document.getElementById(ku); if (kub) kub.focus({ preventScroll: true }); return; }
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
      if (k === 'insideUse') { if (a.insideUse === 'yes') { if (!Object.prototype.hasOwnProperty.call(a.tools, 'inside')) a.tools.inside = ''; } else { delete a.tools.inside; a.insideAreas = []; a.insideOn = ''; } }
      if (k === 'chatUse') { if (a.chatUse === 'yes') { if (!Object.prototype.hasOwnProperty.call(a.tools, 'chatgpt')) a.tools.chatgpt = ''; } else { delete a.tools.chatgpt; a.chatAcc = ''; } }
    }
    else if (t.hasAttribute('data-iarea')) toggle(a.insideAreas, t.getAttribute('data-iarea'), t.checked);
    else if (t.hasAttribute('data-oarea')) { var oa2 = a.others[+t.getAttribute('data-oarea')]; if (oa2) oa2.area = t.value; } else if (t.hasAttribute('data-dept')) toggle(a.depts, t.getAttribute('data-dept'), t.checked);
    else if (t.hasAttribute('data-sys')) { toggle(a.systems, t.getAttribute('data-sys'), t.checked); a.connSys = S.connSysOf(a); a.connected = S.connectedOf(C, a); }
    else if (t.hasAttribute('data-csys')) {
      var cv = t.getAttribute('data-csys'); a.connSet = true;
      if (cv === 'none') { a.connNone = t.checked; if (t.checked) a.connSys = []; } else { toggle(a.connSys, cv, t.checked); if (t.checked) a.connNone = false; }
      a.connected = S.connectedOf(C, a);
    }
    else if (t.hasAttribute('data-tool')) { if (t.checked) a.tools[t.getAttribute('data-tool')] = ''; else delete a.tools[t.getAttribute('data-tool')]; }
    else if (t.hasAttribute('data-rate')) { var rid = t.getAttribute('data-rate'), om = /^o(\d)$/.exec(rid); if (om) { if (a.others[+om[1]]) a.others[+om[1]].rate = t.value; } else a.tools[rid] = t.value; }
    else if (t.hasAttribute('data-amb')) { var w = t.getAttribute('data-amb'); if (w === 'conn') a.conn = +t.value; else a.ambition[w] = +t.value; }
    else return;
    if (st.done) st.done = !S.missing(C, a, 1).length && !S.missing(C, a, 2).length && !S.missing(C, a, 3).length && !S.missing(C, a, 4).length && !S.missing(C, a, 5).length;
    save();
    var id = t.id, keepText = t.tagName === 'INPUT' && t.type === 'text';
    if (keepText) return; // typing: no re-render
    render();
    var back = id && document.getElementById(id); if (back) back.focus({ preventScroll: true });
  });
  /* A slider not yet answered fires no change when tapped on its current point: take the tap (or a key) as the answer. */
  function commitUnset(e) {
    var t = e.target; if (!t || t.type !== 'range' || !t.hasAttribute('data-unset')) return;
    if (e.type === 'keyup' && !/^(Arrow|Home$|End$|Page)/.test(e.key)) return; // Tab into a slider is not an answer
    t.removeAttribute('data-unset'); var w = t.getAttribute('data-amb'); if (w === 'conn') st.a.conn = +t.value; else st.a.ambition[w] = +t.value;
    save(); render(); var b = document.getElementById(t.id); if (b) b.focus({ preventScroll: true });
  }
  view.addEventListener('pointerup', commitUnset); view.addEventListener('keyup', commitUnset);
  view.addEventListener('toggle', function (e) { if (e.target.id === 'own') st.ownOpen = e.target.open; if (e.target.classList && e.target.classList.contains('dfold')) RF.open[e.target.getAttribute('data-dept')] = e.target.open; }, true);
  function dropOwnIfNotReady() { if (st.r.uses.indexOf(HR.OWN) >= 0 && !HR.ownReady(st.r)) { st.r.uses = st.r.uses.filter(function (x) { return x !== HR.OWN; }); if (!st.r.uses.length) st.r.done = false; } }
  view.addEventListener('input', function (e) {
    var t = e.target;
    if (t.type === 'range' && t.hasAttribute('data-amb')) { sliderLive(t); return; }
    if (t.id === 'fq') { RF.q = t.value.slice(0, 60); var pos = t.selectionStart; render(); var fq = document.getElementById('fq'); if (fq) { fq.focus({ preventScroll: true }); try { fq.setSelectionRange(pos, pos); } catch (x) {} } return; }
    if (t.hasAttribute('data-oname')) { var ox = st.a.others[+t.getAttribute('data-oname')]; if (ox) { ox.name = t.value.slice(0, 40); save(); } return; }
    if (t.getAttribute('data-p') === 'name') { st.p.name = t.value.slice(0, 80); save(); return; }
    if (t.getAttribute('data-p') === 'sym') { st.p.sym = t.value.slice(0, 120); save(); return; }
    if (t.hasAttribute('data-ians')) { var ak = t.getAttribute('data-ians'); if (t.value.trim()) st.i.ans[ak] = t.value.slice(0, 600); else delete st.i.ans[ak]; save(); return; }
    if (t.getAttribute('data-own') === 'name') { st.r.own = HR.ownOf(st.r); st.r.own.name = t.value.slice(0, 80); if (st.r.own.from === 'start' && st.r.own.name.trim() !== st.p.name.trim()) { st.r.own.Q = {}; st.r.own.from = ''; } dropOwnIfNotReady(); save(); return; } if (!t.hasAttribute('data-k') || t.tagName !== 'INPUT' || t.type === 'radio') return;
    st.a[t.getAttribute('data-k')] = t.value.slice(0, +t.getAttribute('maxlength') || 80);
    if (t.getAttribute('data-k') === 'roomCount') { st.a.rooms = S.roomBucket(C, st.a.roomCount); var rb = document.getElementById('rooms-b'); if (rb) rb.textContent = roomsLine(st.a); }
    save();
  });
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
