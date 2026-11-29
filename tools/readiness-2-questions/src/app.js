/* "Can AI solve your problems?" v2.8.1 (standalone; folder, tool id and storage key: readiness-2-questions, hftp-readiness2q-v1): the page.
   State machines and the store live in src/flow.js (R2Flow), rules in src/logic.js (R2Logic), words in src/content.js (R2Content),
   the public build's data notice and sending in src/collect.js (R2Collect). This file only draws the current state and turns clicks
   into send(event).
   Two builds (build.mjs): index.html, the claude.ai artifact (window.storage and the downloads capability when the viewer offers
   them; nothing is sent anywhere), and public/index.html (--public: window.R2_PUBLIC holds { collectUrl, contact }; localStorage, else
   this page's memory; ordinary browser downloads; the answers are sent to the project team unless the person ticks "Don't send
   my answers").
   store = everything saved (localStorage['hftp-readiness2q-v1'], version 4): the checks of this browser and which one is open.
   rec   = the open check (F.cur(store)).
   ui    = what is on screen now, never saved:
     confirm  CONFIRM machine (F.confirmNext): null | { kind: 'remove', id, from } | { kind: 'file', from } | { kind: 'new', from }
              (from: the control that opened it; focus goes back there on Cancel / Keep, inventory L4)
     missing  after a refused "Next": the id of the first unanswered question ('type' on step 1, 'where' on step 4), outlined; else null
     copy     COPY BOX (clipboard refused): null | { from: 'who:<role key>' | 'vendor' | 'plan' | 'saved', text }; drawn next to the
              button that opened it; cleared by the next copy or any step change
     layer    DETAIL layer: null | { use, from (opener id), step, check }, drawn in this page's own dialog. Closed by Close, Esc, a click
              outside the drawer, and by any step or check change. #app[data-layer] holds the open use id.
     open     which folded explanations are open (kept across re-renders)
     dl       DOWNLOAD machine (F.dlNext): 'idle' | 'making' | 'saving'; dlKind: 'pdf' | 'answers' | 'file' | null (which one);
              dlBlocked: the last download failed or was blocked (cleared when the next one starts, inventory L1)
     print    the printable page (result or stop only); it has its own Back/forward entry (inventory L7)
     file     a check read from a file that is waiting for the "replace?" answer; else null. fileInfo / fileOlder / fileGone: what
              that file's check lost or carried on the way in, said once it opens
     notice   'useChanged' (shown on step 4) | 'questionsChanged' (shown on step 5) | null
     older    { kept, fresh } after opening a check made with an older question list; said in the header until step 5 is left
     gone     a check's use case was taken off the list (lg-2): said once
     elsewhere  TABS (F.mergeTabs): null | 'changed' | 'removed': another tab of this browser changed or removed the open check
     fileNote 'old' after a file from the earlier Readiness check was chosen; else null
     corrupt  true when the saved store could not be read (set aside under F.CORRUPT_KEY), until the line is read
   storage    STORAGE machine (F.storageNext): 'ok' | 'blocked' (nothing can be kept) | 'newer' (saved by a newer version: shown,
              never written over)
   hist       HISTORY machine (F.histAction): { d, prev, len } of the current Back/forward entry
   Downloads: on the claude.ai build, whenever window.claude exists, through the artifact downloads capability
   (claude.use('downloads').save); when that gives nothing, fails or never answers (60 s), a line says so and Copy / Print sit right
   there. In any other tab (and always on the public build) a plain blob link. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var C = window.R2Content, L = window.R2Logic, F = window.R2Flow, P = window.R2Pdf;
  var D, CAT, TQ;
  try { D = JSON.parse($('r2-data').textContent); CAT = D.cat; TQ = D.tq; }
  catch (e) { $('app').setAttribute('data-state', 'error'); $('view').innerHTML = '<p class="panel" role="alert">The data in this page could not be read. Reload the page; if this stays, tell the project team the page needs rebuilding.</p>'; throw e; }
  var USE = {}, DEPT = {};
  CAT.depts.forEach(function (d) { DEPT[d.id] = d; d.uses.forEach(function (u) { USE[u.id] = Object.assign({ dept: d }, u); }); });
  var ENV = { cat: CAT, tq: {}, sig: {}, prev: {}, removed: CAT.removed || [], countries: C.COUNTRIES };
  Object.keys(TQ.uses).forEach(function (k) { ENV.tq[k] = TQ.uses[k].qs.map(function (q) { return { id: q.id, carry: q.carry || null, k27: !!q.k27 }; }); ENV.sig[k] = TQ.uses[k].sig || ''; ENV.prev[k] = TQ.uses[k].prev || ''; });
  var PROFILE = 'hftp-hotel-profile-v1';
  var NAME = 'Can AI solve your problems?';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* v2.8.0 (B12): a short name, and the rest of a long name (after its colon) as a subtitle on its own line. */
  function nameHtml(name) { var p = L.nameParts(name); return esc(p.main) + (p.sub ? '<span class="namesub">' + esc(p.sub) + '</span>' : ''); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : (b || a + 's')); }
  function opt(v, l, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>'; }

  // ---------- storage (versioned store, see F.migrate) ----------
  /* v2.8.0 (B7): where checks are kept, in this order: window.storage (the artifact viewer's own store) when the page has it, then
     localStorage (inside try/catch), then only this page's memory, with the "Use Save as file" line on every screen (storage 'blocked').
     window.storage is not promised by the viewer, so it is only used when present (async get/set); localStorage is read first because
     it answers at once, and window.storage fills in when localStorage holds nothing. A check is never removed automatically. */
  /* v2.8.1 (council BUILD NOW 3): the public build never uses window.storage (answers are only in localStorage or this page's memory). */
  var PUB = window.R2_PUBLIC && typeof window.R2_PUBLIC === 'object' ? window.R2_PUBLIC : null;
  var WS = PUB ? null : (function () { try { var w = window.storage; return w && typeof w.get === 'function' && typeof w.set === 'function' ? w : null; } catch (e) { return null; } })();
  var storage = 'ok', lsBlocked = false, loadInfo = {}, corrupt = false;
  var wsBase = null, wsChain = Promise.resolve(); // M3: what this tab last read from or wrote to window.storage (F.mergeWS)
  /* TABS (audit M3): which check is open belongs to the tab (sessionStorage), not to the shared store, so two tabs can hold two checks. */
  function tabCur() { try { return sessionStorage.getItem(F.CUR_KEY) || ''; } catch (e) { return ''; } }
  function setTabCur() { try { sessionStorage.setItem(F.CUR_KEY, store.cur); } catch (e) { /* blocked */ } }
  /* What is saved now → { store, info } | { blocked } | { corrupt: text } | null (nothing saved). Changes nothing. */
  function readStore(keep, key) {
    var s; try { s = localStorage.getItem(key || F.KEY); } catch (e) { return { blocked: true }; }
    if (!s) return null;
    var raw; try { raw = JSON.parse(s); } catch (e) { return { corrupt: s }; }
    var info = { keep: keep }, r = F.migrate(raw, ENV, info);
    return r ? { store: r, info: info } : { corrupt: s };
  }
  function load() {
    var x = readStore(tabCur());
    /* v2.7.0: the first visit reads a store kept by v2.6.1 / v2.7 under its own key (same browser, same address), once; it is never
       written back there or removed. Its open check's step-5 answers are carried by carry_answer_from (R2Flow.cleanRec). */
    if (!x) { x = readStore(tabCur(), F.OLD_KEY); if (x && x.store) x.info.fromOldKey = true; }
    if (!x) return null;
    if (x.blocked) { lsBlocked = true; return null; }
    if (x.corrupt != null && x.info && x.info.fromOldKey) return null; // an unreadable old store is left alone
    if (x.corrupt != null) { // audit L12: say so and set the unreadable text aside before the first save replaces it
      corrupt = true; try { localStorage.setItem(F.CORRUPT_KEY, x.corrupt); } catch (e) { /* blocked */ }
      return null;
    }
    loadInfo = x.info;
    return x.store; // v2.8.0 (B7): nothing is dropped on load
  }
  /* STORAGE machine: every change of `storage` goes through here (inventory item 3). */
  function storageEv(ev, draw) { var to = F.storageNext(storage, ev); if (to === storage) return; storage = to; if (draw) render(); }
  /* v2.8.1 (inventory L6): the store is written as it is; reduce() dates a check when its answers change. */
  function save() {
    setTabCur();
    if (storage === 'newer') return;
    var lsOk = false;
    if (!lsBlocked) { try { localStorage.setItem(F.KEY, JSON.stringify(store)); lsOk = true; } catch (e) { /* blocked or full */ } }
    if (lsOk) storageEv('saved');
    else if (!WS) storageEv('failed');
    if (WS) wsSave(lsOk);
    writeProfile();
  }
  /* window.storage (claude.ai build): read, merge with what another tab wrote (F.mergeWS), then write; one at a time (inventory M3).
     A newer store found there is never written over (M2). When localStorage did not take the save, the result of this write decides
     'ok' or 'blocked' (L3: no flicker between the two). */
  function wsRead(v) {
    var t = v && typeof v === 'object' && 'value' in v ? v.value : v; if (typeof t !== 'string' || !t) return null;
    var raw; try { raw = JSON.parse(t); } catch (e) { return null; }
    var info = { keep: store.cur }, m = F.migrate(raw, ENV, info); return m ? { store: m, info: info } : null;
  }
  function wsSave(lsOk) {
    wsChain = wsChain.then(function () {
      return Promise.resolve(WS.get(F.KEY)).then(wsRead, function () { return null; }).then(function (x) {
        if (storage === 'newer') return;
        if (x && x.info.newer) { storageEv('newer', true); return; }
        if (x) { var m = F.mergeWS(store, x.store, wsBase); if (m.changed) { store = m.store; rec = F.cur(store); render(); } }
        var json = JSON.stringify(store), b = F.baseOf(store);
        return Promise.resolve(WS.set(F.KEY, json)).then(function () { wsBase = b; if (!lsOk) storageEv('saved', true); }, function () { if (!lsOk) storageEv('failed', true); });
      });
    }).then(null, function () { if (!lsOk) storageEv('failed', true); });
  }
  /* Shared hotel profile (key hftp-hotel-profile-v1), read and written exactly as the readiness check does:
     empty fields of a check are filled from it; name, country (as a code) and type are written back. */
  function readProfile() { try { var p = JSON.parse(localStorage.getItem(PROFILE) || 'null'); return p && typeof p === 'object' ? p : null; } catch (e) { return null; } }
  function adoptProfile() {
    var p = readProfile(); if (!p) return;
    var r = F.reduce(store, 'profile', { name: p.name, country: p.country ? C.CC[p.country] || 'Other' : '', type: p.type }, ENV);
    if (r.ok) apply(r);
  }
  function writeProfile() {
    var H = rec.hotel; if (!(H.name || H.country || H.type) || storage !== 'ok') return;
    var p = readProfile() || {}, code = '';
    Object.keys(C.CC).forEach(function (k) { if (C.CC[k] === H.country) code = k; });
    if (H.name) p.name = H.name; if (code) p.country = code; if (H.type) p.type = H.type;
    p.updatedAt = new Date().toISOString(); p.from = 'readiness';
    try { localStorage.setItem(PROFILE, JSON.stringify(p)); } catch (e) { /* blocked */ }
  }
  /* Audit L2: "empty means cleared". A field the person empties on step 1 is taken out of the shared profile too, so it does not
     come back on the next load. (Country "Other" has no code in the profile, so it clears the profile's country as well.) */
  function clearProfile(k) {
    if (storage !== 'ok') return;
    var p = readProfile(); if (!p || !Object.prototype.hasOwnProperty.call(p, k)) return;
    Reflect.deleteProperty(p, k); p.updatedAt = new Date().toISOString(); p.from = 'readiness';
    try { localStorage.setItem(PROFILE, JSON.stringify(p)); } catch (e) { /* blocked */ }
  }

  var store = load() || F.blankStore();
  var rec = F.cur(store);
  storage = F.storageStart(lsBlocked, !!WS, !!loadInfo.newer); // inventory L3: with window.storage, a blocked localStorage is not "nothing is kept"
  /* v2.8.0 (B7): localStorage held nothing (or is blocked): take what window.storage holds, once, if the person has not started yet. */
  function fromWindowStorage() {
    if (!WS || storage === 'newer' || F.listed(rec)) return;
    try {
      Promise.resolve(WS.get(F.KEY)).then(function (v) {
        if (F.listed(rec)) return;
        var t = v && typeof v === 'object' && 'value' in v ? v.value : v; if (typeof t !== 'string' || !t) return;
        var raw; try { raw = JSON.parse(t); } catch (e) { return; }
        var info = { keep: tabCur() }, m = F.migrate(raw, ENV, info); if (!m) return;
        store = m; rec = F.cur(store); loadInfo = info; ui.older = olderOf(info); ui.gone = !!info.removedUse; ui.notice = noticeOf(info);
        if (info.newer) storageEv('newer'); else { wsBase = F.baseOf(store); storageEv('saved'); } // inventory M2: never 'ok' over a newer store
        histAssert(); takeSnap(); if (rec.step === 'result') save(); render();
      }, function () {});
    } catch (e) { /* not available */ }
  }
  /* v2.7.0: { kept, fresh } when the open check was answered against the older (v2.6.1) question list, else null. */
  function olderOf(info) { return info && info.olderList ? { kept: info.olderList.kept, fresh: info.olderList.fresh } : null; }
  function olderText(o) { return C.OLDER_LIST.replace('{n}', o.kept === 1 ? '1 answer was' : o.kept + ' answers were').replace('{m}', o.fresh === 1 ? '1 question is' : o.fresh + ' questions are'); }
  function noticeOf(info) { return info && info.useChanged ? 'useChanged' : info && info.questionsChanged ? 'questionsChanged' : null; }
  var ui = { older: olderOf(loadInfo), olderShown: false, gone: !!loadInfo.removedUse, confirm: null, missing: null, copy: null, open: {}, layer: null, dl: 'idle', dlKind: null, file: null, fileInfo: null, notice: noticeOf(loadInfo), elsewhere: null, fileNote: null, corrupt: corrupt };
  function ctx() { return F.ctxOf(rec, ENV); }
  function env() { return { cat: CAT, TQ: TQ, ex: D.ex, detail: D.detail, today: L.localIso() }; }
  /* v2.2: the name shown for a use case (the team's plain name; ids and the catalogue name stay in the record). */
  function uName(u) { return L.useLabel(TQ, u); }
  function recOf(id) { return Object.prototype.hasOwnProperty.call(store.checks, id) ? store.checks[id] : null; }
  function model() { return L.resultModel(rec, env()); }
  function tailQs() { return L.useQs(TQ, rec.use); }

  // ---------- send: the only way anything changes ----------
  function firstOpen(step) {
    if (step === 'hotel') return ctx().hotelDone ? null : 'type';
    if (step === 'q') return F.QIDS.filter(function (id) { return !L.Q_OK[rec.Q[id]]; })[0] || null;
    if (step === 'must') return F.MUST_IDS.filter(function (id) { return !L.A_OK[rec.A[id]]; })[0] || null;
    if (step === 'where') return ctx().whereDone ? null : 'where';
    if (step === 'tailored') return (tailQs().filter(function (q) { return !L.A_OK[rec.T[q.id]]; })[0] || {}).id || null; // v2.3: an old Partly / Doesn't apply is not an answer
    return null;
  }
  // HISTORY machine (F.histAction): the only writer of history entries
  var hist = (function () { var h = F.histRead(history.state); return { d: h.ours ? h.d : 0, prev: h.ours && h.step === rec.step && h.id === rec.id ? h.prev : null, len: history.length }; })();
  function histWrite(act, entry) {
    try {
      if (act === 'back') history.back();
      else history[act === 'push' ? 'pushState' : 'replaceState'](entry, '', location.pathname + location.search);
    } catch (e) { /* sandboxed: steps just do not join Back/forward */ }
    if (act !== 'back') { hist.d = entry.d; hist.prev = entry.prev; }
    else { hist.d = Math.max(0, hist.d - 1); hist.prev = null; }
    hist.len = history.length;
  }
  function histMove(ev, from) {
    var act = F.histAction(ev, hist, rec.step, history.length);
    histWrite(act, act === 'back' ? null : F.histEntry(act, hist, rec.step, from, rec.id));
  }
  function histAssert() { histWrite('replace', { r2: rec.step, d: hist.d, prev: hist.prev, id: rec.id }); }

  var STORE_EV = { 'new': 1, open: 1, remove: 1, 'import': 1, preselect: 1 };
  function apply(r) { store = r.store; rec = F.cur(store); }
  /* opt.quiet: save without redrawing (typing in the hotel name). */
  /* Remove a check now (the CONFIRM machine has already fired). */
  function removeNow(id, msg) {
    var prev = rec.step, prevId = rec.id, r = F.reduce(store, 'remove', id, ENV); if (!r.ok) { render(); return false; }
    apply(r); if (rec.id !== prevId) { adoptProfile(); afterMove(prev, 'remove', true); } else { save(); render(); }
    toast(msg); return true;
  }
  function send(ev, arg, opt) {
    var prev = rec.step, prevId = rec.id, c, r;
    /* v2.8.0 (B6): "Start a new check" asks "same hotel or a different hotel?" when step 1 holds anything */
    if (ev === 'new' && arg == null && (rec.hotel.name || rec.hotel.type)) { ui.confirm = F.confirmNext(ui.confirm, 'ask', 'new', '', opener).c; render(); var ns = $('new-same'); if (ns) { ns.scrollIntoView({ block: 'center' }); ns.focus(); } return true; }
    if (ev === 'new-same' || ev === 'new-other') {
      c = F.confirmNext(ui.confirm, 'yes', 'new'); ui.confirm = c.c; if (!c.fire) { render(); return false; }
      return send('new', { same: ev === 'new-same' }); // "A different hotel": the record carries noProfile (inventory M1)
    }
    /* v2.8.0 (B1): the printable page. v2.8.1 (inventory L7): it has its own Back/forward entry, so browser Back closes it. */
    if (ev === 'print') {
      if (ui.print || (rec.step !== 'result' && rec.step !== 'stop')) return false;
      ui.print = true; histWrite('push', { r2: rec.step, d: hist.d + 1, prev: rec.step, id: rec.id, print: 1 }); render(); window.scrollTo(0, 0); return true;
    }
    if (ev === 'print-off') {
      if (!ui.print) return false;
      var hs = F.histRead(history.state); ui.print = false;
      if (hs.ours && hs.print) { try { history.back(); } catch (e) { /* sandboxed */ } } // the popstate that follows finds the view closed
      render(); return true;
    }
    if (ev === 'remove') { c = F.confirmNext(ui.confirm, 'ask', 'remove', arg, 'rm-' + arg); ui.confirm = c.c; render(); var y = $('rm-yes'); if (y) y.focus(); return true; }
    if (ev === 'confirm-no') {
      var back = ui.confirm && ui.confirm.from; ui.confirm = F.confirmNext(ui.confirm, 'no').c; ui.file = null; ui.fileInfo = null; ui.fileOlder = null; render();
      var bk = back && $(back); if (bk) bk.focus({ preventScroll: true }); // inventory L4: focus goes back to the control that asked
      return true;
    }
    if (ev === 'remove-yes') {
      c = F.confirmNext(ui.confirm, 'yes', 'remove', arg); ui.confirm = c.c;
      if (!c.fire) { render(); return false; }
      return removeNow(arg, 'Check removed from this browser.');
    }
    if (ev === 'adopt') {
      /* TABS: take the other tab's version of the open check. */
      var x = readStore(rec.id);
      if (x && x.store && x.store.checks[rec.id]) { store.checks[rec.id] = x.store.checks[rec.id]; rec = F.cur(store); ui.notice = noticeOf(x.info); ui.older = olderOf(x.info); ui.olderShown = false; ui.gone = !!x.info.removedUse; }
      ui.elsewhere = null; ui.missing = null; histAssert(); render(); return true;
    }
    if (ev === 'older-ok') { ui.older = null; render(); return true; }
    if (ev === 'gone-ok') { ui.gone = false; render(); return true; }
    if (ev === 'seen' && ui.corrupt) { ui.corrupt = false; if (!store.notice) { render(); return true; } }
    if (ev === 'import-yes') {
      c = F.confirmNext(ui.confirm, 'yes', 'file'); ui.confirm = c.c; var f = ui.file; ui.file = null;
      if (!c.fire || !f) { render(); return false; }
      return send('import', f, { notice: ui.fileInfo, older: ui.fileOlder, gone: ui.fileGone });
    }
    if (ev === 'next' && F.flowNext(rec.step, 'next', ctx()) === null) {
      /* Refused "Next": point at the first open question (Q1 Yes always goes on to the stop screen, so never here). */
      ui.missing = firstOpen(rec.step); render();
      var m = document.querySelector('.missing'); if (m) { m.scrollIntoView({ block: 'center' }); var fi = m.querySelector('input, select'); if (fi) fi.focus({ preventScroll: true }); }
      return false;
    }
    r = F.reduce(store, ev, arg, ENV);
    if (ev === 'pop') {
      apply(r);
      if (!r.ok) histWrite('replace', { r2: rec.step, d: hist.d, prev: null, id: rec.id });
      afterMove(prev, null); return r.ok;
    }
    if (!r.ok) { if (r.full) toast(C.TOO_MANY); return false; }
    apply(r);
    if (STORE_EV[ev]) {
      adoptProfile(); ui.open = {}; ui.print = false; ui.dlBlocked = false; ui.notice = ev === 'import' && opt && opt.notice ? opt.notice : null; ui.older = ev === 'import' && opt && opt.older ? opt.older : null; ui.olderShown = false; ui.gone = ev === 'import' && !!(opt && opt.gone); ui.elsewhere = null; ui.fileNote = null;
      if (ev === 'import') toast('Check opened from the file.');
      afterMove(prev, ev, true); return true;
    }
    if (ev === 'hotel' && arg.v === '' && arg.k !== 'role') clearProfile(arg.k);
    if (ev === 'hotel' && arg.k === 'country' && arg.v === 'Other') clearProfile('country');
    if (ev === 'begin' || ev === 'next') ui.corrupt = false;
    if ((ev === 'begin' || ev === 'next') && store.notice) apply(F.reduce(store, 'seen', null, ENV)); // the one-time notice has been read
    if (rec.step !== prev) { afterMove(prev, ev); return true; }
    if (ev === 'use') ui.notice = null;
    if (ui.missing && (ev === 'answer' || ev === 'use' || ev === 'hotel')) ui.missing = firstOpen(rec.step) === ui.missing ? ui.missing : null;
    save();
    if (!(opt && opt.quiet)) render();
    return true;
  }
  /* ev: the event that moved the step (written into history by the HISTORY machine), or null for a pop (already in history). */
  function afterMove(prev, ev, force) {
    ui.confirm = F.confirmNext(ui.confirm, 'nav').c; ui.missing = null; ui.copy = null; ui.file = null; ui.fileInfo = null; ui.fileOlder = null; skipRun = 0;
    if (ui.layer && (rec.step !== prev || force)) closeDetail(true); // audit v3 M1, M2: the layer belongs to one step of one check
    if (ui.older && prev === 'tailored' && rec.step !== prev) ui.older = null; // said once: gone after step 5 was left
    if (rec.step !== prev || force) { ui.notice = (ui.notice === 'useChanged' && rec.step === 'where') || (ui.notice === 'questionsChanged' && rec.step === 'tailored') ? ui.notice : null; ui.elsewhere = null; ui.fileNote = null; }
    if (ev && (rec.step !== prev || force)) histMove(ev, prev);
    takeSnap();
    save(); render();
    /* public build: a step left with Next is done; arriving at the result or the stop screen is the result */
    if (ev === 'next' && rec.step !== prev && F.STEPS.indexOf(prev) >= 0) {
      if (prev !== 'start') collect('step_done', prev);
      if (rec.step === 'result' || rec.step === 'stop') collect('result', rec.step);
    }
    if (rec.step !== prev || force) { window.scrollTo(0, 0); $('view').focus({ preventScroll: true }); }
    if (rec.step !== prev) arrive();
  }
  /* Design pass: a short arrival when the step changes, and the result bars grow once. Started here, at the event, because render()
     replaces #view on every answer (CSS entry animations would replay). Reduced motion: opacity only, no movement. */
  var calm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function ease(el, dy, ms) {
    if (!el || !el.animate) return;
    try { el.animate(calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(' + dy + 'px)' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.23,1,.32,1)' }); } catch (e) {}
  }
  function arrive() {
    ease($('view'), 6, 180);
    if (rec.step !== 'result' || calm.matches) return;
    Array.prototype.forEach.call(document.querySelectorAll('#areas .track i'), function (i) { try { i.animate([{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left' }], { duration: 400, easing: 'cubic-bezier(.23,1,.32,1)' }); } catch (e) {} });
  }
  /* Return visits: on the result page, keep a dated snapshot whenever the result differs from the last one kept. */
  function takeSnap() {
    if (rec.step !== 'result' || storage === 'newer') return;
    var sn = L.snapshot(L.evaluate(rec, TQ), new Date().toISOString(), rec.use, (TQ.uses[rec.use] || {}).sig || ''), last = rec.snaps[rec.snaps.length - 1];
    if (L.sameSnap(last, sn)) return;
    var r = F.reduce(store, 'snap', sn, ENV); if (r.ok) apply(r);
  }

  // ---------- pieces ----------
  var STEP_LINE = { hotel: ['Step 1 of 5', 'About your hotel'], q: ['Step 2 of 5', C.STEP2_HEAD], stop: ['Result', 'Not suitable for AI'], must: ['Step 3 of 5', 'Must-haves'],
    where: ['Step 4 of 5', 'Where in the hotel?'], tailored: ['Step 5 of 5', 'Questions for this use case'], result: ['Result', ''] };
  function storeLine() {
    var h = '';
    /* v2.8.1 (council BUILD NOW 2): the banner holds the Copy saved check button it names, on every screen */
    if (storage === 'blocked') h += '<div class="savewarn notsaved" id="not-saved-box"><p id="not-saved" role="status">' + esc(PUB ? C.PUB.NOT_SAVED : C.NOT_SAVED) + '</p>' +
      '<div class="btnrow"><button type="button" class="btn small" data-act="copy-saved" id="copy-saved">Copy saved check</button></div>' + copyBox('saved') + '</div>';
    if (storage === 'newer') h += '<p class="savewarn" id="not-saved" role="status">' + esc(C.NEWER) + '</p>';
    if (store.notice === 'v1') h += '<p class="savewarn" id="from-v1" role="status">' + esc(C.FROM_V1) + ' <button type="button" class="linkbtn" data-act="seen" id="seen">OK</button></p>';
    if (ui.confirm && ui.confirm.kind === 'new') h += '<div class="confirmline" data-confirm="new" role="group" aria-label="Start a new check"><p><strong>' + esc(C.NEW_ASK.replace('{name}', rec.hotel.name || 'no name given')) + '</strong></p>' +
      '<div class="btnrow"><button type="button" class="btn primary" data-act="new-same" id="new-same">Same hotel' + (rec.hotel.name ? ' (' + esc(rec.hotel.name) + ')' : '') + '</button><button type="button" class="btn" data-act="new-other" id="new-other">A different hotel</button><button type="button" class="linkbtn" data-act="confirm-no" id="new-cancel">Cancel</button></div></div>';
    if (ui.gone) h += '<p class="savewarn" id="use-removed" role="status">' + esc(C.USE_REMOVED) + ' <button type="button" class="linkbtn" data-act="gone-ok" id="gone-ok">OK</button></p>';
    if (ui.older) h += '<p class="savewarn" id="older-list" role="status" data-kept="' + ui.older.kept + '" data-fresh="' + ui.older.fresh + '">' + esc(olderText(ui.older)) + ' <button type="button" class="linkbtn" data-act="older-ok" id="older-ok">OK</button></p>';
    if (ui.corrupt) h += '<p class="savewarn" id="corrupt" role="status">' + esc(C.CORRUPT) + ' <button type="button" class="linkbtn" data-act="seen" id="corrupt-ok">OK</button></p>';
    if (ui.elsewhere) h += '<p class="savewarn" id="elsewhere" data-elsewhere="' + ui.elsewhere + '" role="status">' + esc(C.ELSEWHERE[ui.elsewhere]) + (ui.elsewhere === 'changed' ? ' Going on here keeps this tab’s answers. <button type="button" class="linkbtn" data-act="adopt" id="adopt">Load the other tab’s version</button>' : '') + '</p>';
    return h;
  }
  function listedIds() { return Object.keys(store.checks).filter(function (k) { return F.listed(store.checks[k]); }).sort(function (a, b) { return String(store.checks[b].updated).localeCompare(String(store.checks[a].updated)); }); }
  function header() {
    if (rec.step === 'start') {
      return '<div class="hdrtop"><p class="meta">A student project by EHL for HFTP · prototype</p></div><h1>' + esc(NAME) + '</h1>' +
        '<p class="sub"><strong>Is AI the answer, and is your hotel ready for it?</strong></p>' +
        '<p class="meta honest" id="honest">' + esc(C.HONEST) + '</p>' + storeLine();
    }
    var s = STEP_LINE[rec.step], pr = F.progress(rec.step);
    var bar = pr ? '<div class="steps3 steps5" aria-hidden="true">' + pr.map(function (c) { return '<span class="' + c + '"></span>'; }).join('') + '</div>' : '';
    var hn = rec.step === 'result' && rec.hotel && rec.hotel.name ? ' · <span id="hdr-hotel">' + esc(rec.hotel.name) + '</span>' : ''; // v2.8.2 (owner): the hotel name in the result header
    return '<div class="hdrtop"><p class="hdrline"><strong>' + esc(NAME) + '</strong> · ' + esc(s[0]) + (s[1] ? ' · ' + esc(s[1]) : '') + hn + '</p>' +
      (rec.step === 'stop' || rec.step === 'result' ? '' : '<button type="button" class="linkbtn" data-act="new" id="new-top">Start a new check</button>') + '</div>' + bar + storeLine();
  }
  function fold(key, label, body) {
    return '<details class="more" data-fold="' + key + '"' + (ui.open[key] || (ui.print && /^(earlier|src-|srcs-)/.test(key)) ? ' open' : '') + '><summary>' + esc(label) + '</summary><div class="morebody">' + body + '</div></details>';
  }
  function row(key, title, body, attrs) {
    return '<details class="panel fold" data-fold="' + key + '"' + (attrs || '') + (ui.open[key] || ui.print ? ' open' : '') + '><summary><span>' + title + '</span></summary><div class="foldbody">' + body + '</div></details>';
  }
  function srcText(t) { return String(t).replace(/\{N\}/g, TQ.matrixTotal).replace(/\{U\}/g, CAT.nUses).replace(/\{D\}/g, TQ.nDraft); }
  function sources(step) {
    var list = C.SOURCES[step] || [], note = C.SOURCES[step + 'Note'] || '';
    var body = (note ? '<p>' + esc(srcText(note)) + (step === 'where' ? ' ' + esc(CAT.nUses + ' use cases in ' + CAT.nDepts + ' departments; page built ' + D.builtOn + '.') : '') + '</p>' : '') +
      (list.length ? '<ul>' + list.map(function (s) { return '<li>' + citeHtml(s) + '</li>'; }).join('') + '</ul>' : '');
    return '<section class="sources">' + fold('src-' + step, 'Where this comes from', body) + '</section>';
  }
  /* v2.8.0: a citation of steps 1 to 3 ([text, url]) is a link that opens in a new tab, with "Copy address" */
  function linkHtml(url) { return /^https:\/\//.test(url || '') ? ' <a class="citelink" href="' + esc(url) + '" target="_blank" rel="noopener" title="' + esc(url) + '">' + esc(L.shortLink(url)) + '</a>' : ''; } // v2.8.2: one short link label, the full address in the link
  function citeHtml(s) { return Array.isArray(s) ? esc(srcText(s[0])) + linkHtml(s[1]) : esc(srcText(s)); }
  function evidence(ev, share) {
    var h = '';
    if (share && share.length) h += '<div class="ev" data-ev="share"><b>In the team’s own analysis</b>' + share.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>';
    if (ev && ev.length) h += '<div class="ev" data-ev="sources"><b>Evidence</b>' + ev.map(function (e) { return '<p>' + esc(e[0]) + '<span class="src">Source: ' + esc(e[1]) + linkHtml(e[2]) + '</span></p>'; }).join('') + '</div>';
    return h;
  }
  function radios(name, opts, cur) {
    return '<div class="opts" role="radiogroup" aria-labelledby="t-' + name + '">' + opts.map(function (o) {
      var on = cur === o[0], id = 'a-' + name + '-' + o[0];
      return '<label class="opt' + (on ? ' on' : '') + '" for="' + id + '"><input type="radio" name="' + name + '" id="' + id + '" value="' + o[0] + '" data-answer="' + name + '"' + (on ? ' checked' : '') + '>' + esc(o[1]) + '</label>';
    }).join('') + '</div>';
  }
  /* v2.3: a saved answer that is no longer offered (Partly, Doesn't apply): no option is checked, and this line says why. */
  function oldLine(id, raw) { var t = L.oldLine(raw); return t ? '<p class="oldans" id="old-' + id + '" data-old="' + esc(L.oldOf(raw)) + '" role="note">' + esc(t) + '</p>' : ''; }
  /* v2.7.1 (owner): a blank answer does not stop Next. The step says how many questions are still not answered. */
  function unansweredNote(id, n, of, noun) { return n ? '<p class="meta unanswered" id="' + id + '" role="status">' + n + ' of ' + of + ' ' + noun + ' ' + (n === 1 ? 'is' : 'are') + ' still not answered. A blank answer counts as not answered yet, and you can go on.</p>' : ''; }
  function nav(backLabel, nextLabel) {
    return '<div class="navrow"><button type="button" class="btn back" data-act="back" id="back">' + esc(backLabel || 'Back') + '</button><span class="spacer"></span>' +
      '<button type="button" class="btn primary" data-act="next" id="next">' + esc(nextLabel) + '</button></div>';
  }
  function byField(id, v, by) {
    if (v !== 'pl') return '';
    var past = by && by < L.localIso(); // a date saved earlier that has passed: shown and said, a new one cannot lie in the past (audit L5)
    return '<div class="byfield"><label for="by-' + id + '">By when? (optional)</label><input type="date" id="by-' + id + '" data-by="' + id + '" min="' + L.localIso() + '" value="' + esc(by || '') + '">' +
      (past ? '<span class="meta" id="overdue-' + id + '"><strong>This date has passed (overdue).</strong> Set a new one or clear it.</span>' : '') +
      '<span class="meta">Planned is not in place yet: it stays on your to-do list until it is done.</span></div>';
  }
  function vClass(key) { return key === 'stop' ? 'v-stop' : key === 'go' ? 'v-go' : key === 'find' || key === 'open' ? 'v-open' : 'v-hold'; }
  function verdictBody(t) {
    var h = '<p class="vsent" id="verdict-head">' + esc(t.head) + '</p>' + (t.second ? '<p><strong>' + esc(t.second) + '</strong></p>' : '');
    if (t.carried.length) h += '<div><p><strong>' + esc(t.carriedLabel) + '</strong></p><ul>' + t.carried.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>';
    if (t.find.length) h += '<div><p><strong>To find out</strong></p><ul>' + t.find.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';
    if (t.q1Unsure) h += '<p>' + esc(t.q1Unsure) + '</p>';
    return h;
  }
  /* v2.5.1 (owner, 24 Nov 2026): the result's "Is this an AI problem?" card explains every one of the five answers (title, the
     person's answer, what it means for this decision: R2Logic.aiMeaning), under the verdict word. Full width, sized to content. */
  /* v2.6: the chip's colour follows what the answer means (a.good), not the word: question 1 No is the good answer. */
  function aiChip(a) { return a.good === true ? 'a-yes' : a.good === false ? 'a-no' : a.state === 'u' ? 'a-unknown' : 'a-na'; }
  function aiCard(m) {
    return '<div class="aiv ' + vClass(L.verdict(rec.Q).key) + '"><p class="vsent" id="ai-head">' + esc(m.ai.head) + '</p>' + (m.ai.second ? '<p><strong>' + esc(m.ai.second) + '</strong></p>' : '') +
      '<ol class="aiq" id="ai-rows">' + m.answers.map(function (a) {
        /* v2.8.0 (B5): the badge is the condition (Met / Not met / To find out), the answer stands under it */
        return '<li data-q="' + a.id + '" data-a="' + (a.state || 'none') + '" data-cond="' + esc(a.cond) + '"><div class="aiqhead"><b>' + esc(a.title) + '</b><span class="chip ' + aiChip(a) + '">' + esc(a.cond) + '</span></div>' +
          '<p class="meta youranswer">Your answer: ' + esc(a.a) + '</p>' +
          '<p>' + esc(a.line) + (a.ask ? ' <strong>' + esc(a.ask) + '</strong>' : '') + '</p>' + (a.ifNo ? '<p class="meta">' + esc(a.ifNo) + '</p>' : '') + '</li>';
      }).join('') + '</ol></div>';
  }
  var LV_CLASS = { ready: 'v-go', almost: 'v-hold', notready: 'v-stop', noinfo: 'v-open' };

  // ---------- "Your checks in this browser" and files ----------
  /* v2.8.0 (B7): "<hotel> · <use case> · <date>"; unfinished "Not finished: step N".
     v2.8.1: a Q1 Yes reads "Not suitable for AI" in the name, and "Stopped at step 2" only once the stop screen was reached
     (inventory L8). Two listed checks with the same name get the time of their last change, then a number (inventory L9). */
  var STEP_NO = { start: 0, hotel: 1, q: 2, must: 3, where: 4, tailored: 5 };
  function checkLine(r) {
    var v = L.verdict(r.Q), u = USE[r.use], date = r.updated ? L.fmtDate(r.updated) : L.fmtDate(L.localIso());
    var what = v.stop ? C.NOT_SUITABLE : u ? uName(u) : r.use === 'none' ? 'None of these fits' : 'No use case chosen yet';
    var name = [r.hotel.name || 'Hotel not named', what, date].join(' · ');
    var status;
    if (r.step === 'stop') status = C.STOPPED;
    else if (r.step === 'result') { var e = L.evaluate(r, TQ); status = C.LEVELS[e.level].name + ' · ' + L.scoreHead(e).replace(/\.$/, ''); }
    else status = STEP_NO[r.step] ? 'Not finished: step ' + STEP_NO[r.step] : 'Not finished: not started';
    return { name: name, status: status };
  }
  function hhmm(when) { var d = new Date(when); if (!when || isNaN(d.getTime())) return ''; var p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); }
  /* the list's lines, with a twin name made unique (L9): first the time of the last change, then (2), (3) … in list order */
  function checkLines(ids) {
    var lines = {}, by = {};
    function group(map, n, k) { (map[n] = map[n] || []).push(k); }
    ids.forEach(function (k) { lines[k] = checkLine(store.checks[k]); group(by, lines[k].name, k); });
    Object.keys(by).forEach(function (n) {
      if (by[n].length < 2) return;
      var t2 = {};
      by[n].forEach(function (k) { var t = hhmm(store.checks[k].updated); lines[k].name = n + (t ? ' · ' + t : ''); group(t2, lines[k].name, k); });
      Object.keys(t2).forEach(function (m) { t2[m].forEach(function (k, i) { if (i) lines[k].name = m + ' (' + (i + 1) + ')'; }); });
    });
    return lines;
  }
  function fileConfirm() {
    if (!ui.confirm || ui.confirm.kind !== 'file' || !ui.file) return '';
    return '<div class="confirmline" data-confirm="file" role="group" aria-label="Replace this check?"><p><strong>This check is already in this browser.</strong> Replace it with the one from the file?</p>' +
      '<div class="btnrow"><button type="button" class="btn warn" data-act="import-yes" id="import-yes">Replace with the file</button><button type="button" class="btn" data-act="confirm-no" id="import-no">Keep the one here</button></div></div>';
  }
  function myChecks() {
    var ids = listedIds();
    var h = '<section class="panel" id="mychecks" data-count="' + ids.length + '"><h2>Your checks in this browser</h2>';
    if (storage !== 'ok') h += '<p class="meta" id="no-keep">' + esc(C.NO_KEEP) + '</p>'; // audit L6: never "kept here" while nothing is kept
    else if (!ids.length) h += '<p class="meta">None yet. Each check you start is kept here until you remove it.</p>';
    var lines = checkLines(ids);
    if (ids.length) h += '<div class="mylist">' + ids.map(function (k) {
      var l = lines[k], isCur = k === store.cur, cRm = ui.confirm && ui.confirm.kind === 'remove' && ui.confirm.id === k;
      return '<div class="mycheck" data-check="' + esc(k) + '"><div class="g1"><strong class="checkname">' + esc(l.name) + '</strong><span class="meta checkstatus">' + esc(l.status) + (isCur ? ' · open now' : '') + '</span></div>' +
        '<div class="btnrow">' + (isCur ? '' : '<button type="button" class="btn" data-act="open" data-id="' + esc(k) + '">Open</button>') +
        (cRm ? '<button type="button" class="btn warn" data-act="remove-yes" data-id="' + esc(k) + '" id="rm-yes">Remove for good</button><button type="button" class="btn" data-act="confirm-no" id="rm-no">Keep</button>'
          : '<button type="button" class="linkbtn" data-act="remove" data-id="' + esc(k) + '" id="rm-' + esc(k) + '">Remove</button>') + '</div>' +
        (cRm ? '<p class="meta" data-confirm="remove">' + esc(PUB ? C.PUB.REMOVE_NOTE : 'Remove this check from this browser? Files you saved are not affected.') + '</p>' : '') + '</div>';
    }).join('') + '</div>';
    h += fileConfirm() + (ui.fileNote === 'old' ? '<p class="savewarn" id="old-file" role="status">' + esc(C.OLD_FILE) + '</p>' : '') +
      '<div class="btnrow"><label class="btn filebtn" for="file-open">Open a saved file<input type="file" id="file-open" accept="application/json,.json" class="sr"></label>' +
      (rec.step === 'result' ? '<button type="button" class="btn" data-act="save-file" id="save-file"' + (ui.dl !== 'idle' ? ' disabled' : '') + '>Save as file</button>' : '') + // owner: Save as file sits here, not in the download row
      (storage === 'ok' ? '<span class="meta">' + esc(PUB ? C.PUB.LIST_HERE : 'Checks stay in this browser only. Save a file to keep one elsewhere.') + '</span>' : '') + '</div></section>';
    return h;
  }

  // ---------- v2.8.1: the public build's data notice and sending (owner, 26 Nov 2026) ----------
  /* CO: R2Collect (src/collect.js, public build only). Events: 'step_done' when a step is left with Next (its number), 'result' on
     arriving at the result or the stop screen. Nothing is sent when collectUrl is empty or the person ticked "Don't send my answers". */
  var CO = PUB && window.R2Collect ? window.R2Collect.make({ url: PUB.collectUrl || '', fetch: typeof window.fetch === 'function' ? window.fetch.bind(window) : null,
    beacon: navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null, storage: (function () { try { return window.localStorage; } catch (e) { return null; } })() }) : null;
  function collect(event, step) {
    if (!CO) return false;
    var ev = event === 'result' && rec.step === 'result' ? L.evaluate(rec, TQ) : null;
    return CO.send(event, rec, { step: step, version: C.VERSION, verdict: event !== 'result' ? '' : rec.step === 'stop' ? 'stop' : ev.level, score: ev ? ev.pct : null,
      qIds: F.QIDS, mustIds: F.MUST_IDS, tailIds: tailQs().map(function (q) { return q.id; }) });
  }
  function optedOut() { return !!(CO && CO.optedOut()); }
  function optBox(id) {
    return '<label class="optout" for="' + id + '"><input type="checkbox" id="' + id + '" data-nosend' + (optedOut() ? ' checked' : '') + '> ' + esc(C.PUB.OPT_OUT) + '</label>' +
      (optedOut() ? '<p class="meta" id="' + id + '-on" role="status">' + esc(C.PUB.OPT_OUT_ON) + '</p>' : '');
  }
  function contactLine() { var c = (PUB && typeof PUB.contact === 'string' ? PUB.contact : '').trim(); return c ? C.PUB.CONTACT.replace('{contact}', c) : C.PUB.CONTACT_NONE; }
  function dataNotice() {
    if (!PUB) return '';
    return '<div class="datanote" id="data-notice"><p><b>' + esc(C.PUB.COVER_HEAD) + '</b></p><p>' + esc(C.PUB.COVER) + '</p>' + optBox('no-send') +
      '<p><button type="button" class="linkbtn" data-act="data" id="data-more">' + esc(C.PUB.MORE) + '</button></p></div>';
  }
  function dataHtml() {
    var P2 = C.PUB;
    return '<div class="dhead"><div><p class="kicker">' + esc(NAME) + '</p><h2 id="data-title">' + esc(P2.TITLE) + '</h2></div><button type="button" class="btn" data-act="data-close" id="data-close">' + esc(P2.CLOSE) + '</button></div>' +
      '<div class="dbody"><p>' + esc(P2.COVER) + '</p>' +
      '<h3>' + esc(P2.WHAT_HEAD) + '</h3><ul class="tight">' + P2.WHAT.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p>' + esc(P2.NOT) + '</p>' +
      '<h3>' + esc(P2.WHO_HEAD) + '</h3><p>' + esc(P2.WHO) + '</p><h3>' + esc(P2.WHY_HEAD) + '</h3><p>' + esc(P2.WHY) + '</p><h3>' + esc(P2.LONG_HEAD) + '</h3><p>' + esc(P2.LONG) + '</p>' +
      '<h3>' + esc(P2.STOP_HEAD) + '</h3><p>' + esc(P2.STOP) + '</p>' + optBox('no-send-2') + '<p>' + esc(P2.HERE) + '</p><p id="data-contact"><b>' + esc(contactLine()) + '</b></p></div>';
  }
  /* The full notice, in a dialog like the detail layer (opened from the cover and the footer's "Data"); focus goes back to the opener. */
  var dataFrom = null;
  function openData(from) {
    var dlg = $('datanote'); if (!PUB || !dlg) return;
    dataFrom = from || null; dlg.innerHTML = dataHtml(); $('app').setAttribute('data-data', 'open');
    if (!dlg.open) { if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', ''); }
    var c = $('data-close'); if (c) c.focus();
  }
  function closeData() {
    var dlg = $('datanote'); $('app').removeAttribute('data-data');
    if (dlg && dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
    var b = dataFrom && $(dataFrom); dataFrom = null; if (b) b.focus({ preventScroll: true });
  }
  function setNoSend(on) {
    if (!CO) return; CO.setOptOut(on);
    var dlg = $('datanote'); if (dlg && dlg.open) { var keep = document.activeElement && document.activeElement.id; dlg.innerHTML = dataHtml(); if (keep && $(keep)) $(keep).focus(); }
    render();
  }
  (function () {
    if (!PUB) return;
    var dlg = document.createElement('dialog'); dlg.id = 'datanote'; dlg.className = 'detail'; dlg.setAttribute('aria-labelledby', 'data-title'); document.body.appendChild(dlg);
    dlg.addEventListener('close', function () { if ($('app').hasAttribute('data-data')) closeData(); });
    dlg.addEventListener('click', function (e) { if (e.target !== dlg) return; var r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeData(); });
    var fk = $('foot-keep'); if (fk) fk.textContent = C.PUB.FOOT_KEEP;
    var fv = $('foot-version');
    var foot = fv && fv.parentNode && fv.parentNode.parentNode; // its own line under the footer text (the 44 px button would stretch a text line)
    if (foot) { var sp = document.createElement('p'); sp.id = 'foot-data'; sp.className = 'meta'; sp.innerHTML = '<button type="button" class="linkbtn" data-act="data" id="foot-data-btn">' + esc(C.PUB.FOOT) + '</button> · ' + esc(contactLine()); foot.appendChild(sp); }
  })();

  // ---------- screens ----------
  function vStart() {
    var pre = rec.from === 'link' ? USE[rec.use] : null, range = L.tailRange(TQ); // audit L3: only for a use case that came from a link
    var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], num = function (n) { return NUM[n] || String(n); };
    var rangeText = range[0] === range[1] ? num(range[0]) : num(range[0]) + ' to ' + num(range[1]);
    return (pre ? '<p class="pathline" id="preselected">You came here for: <b>' + esc(uName(pre)) + '</b>. It is already chosen in step 4.</p>' : '') +
      '<section class="panel intro" id="intro-why"><h2>Why this tool</h2>' +
      '<p>Hotels are offered more and more AI tools, often before anyone has checked whether AI is the right answer to the problem. This tool helps you check that first, before you spend time and money with vendors: does the job need AI at all, are the basics in place, and what does this particular use need?</p>' +
      '<p class="meta">Why it matters: among EU accommodation businesses with 10 or more staff that had considered AI but did not use it, the most common reasons were a lack of expertise (70%) and systems that do not fit together (46%). Source: Eurostat, ICT usage survey, early 2025 (dataset isoc_eb_ain2).' + linkHtml(C.EUROSTAT_URL) + '</p></section>' +
      '<section class="panel intro" id="intro-how"><h2>How to use it</h2>' +
      '<p>Think of <b>one problem</b> in your hotel, for example “we answer the same guest emails all day”. Then go through five steps:</p>' +
      /* v2.8.1 (council BUILD NOW 6): 5 + 10 + the fewest and the most step-5 questions, from the data */
      '<p class="meta" id="cover-count" data-min="' + (F.QIDS.length + F.MUST_IDS.length + range[0]) + '" data-max="' + (F.QIDS.length + F.MUST_IDS.length + range[1]) + '">' + esc(C.COVER_COUNT.replace('{min}', F.QIDS.length + F.MUST_IDS.length + range[0]).replace('{max}', F.QIDS.length + F.MUST_IDS.length + range[1])) + '</p><p class="sittings" id="cover-sittings"><b>' + esc(storage === 'blocked' ? C.COVER_SITTINGS_FILE : C.COVER_SITTINGS) + '</b></p><ol class="journey">' +
      '<li><b>About your hotel</b><span>How it is run, and if you like its name, your role and the country.</span></li>' +
      '<li><b>' + esc(C.STEP2_HEAD) + '</b><span>Five short questions. If fixed rules can do the job, the tool says so and stops there.</span></li>' +
      '<li><b>Must-haves</b><span>' + esc(C.MUST_COVER) + '</span></li>' +
      '<li><b>Where in the hotel?</b><span>Pick the area, the department and the use case, among ' + esc(CAT.nUses + ' use cases in ' + CAT.nDepts + ' departments') + '.</span></li>' +
      '<li><b>Questions for this use case</b><span id="cover-range" data-min="' + range[0] + '" data-max="' + range[1] + '">' + esc(rangeText.charAt(0).toUpperCase() + rangeText.slice(1)) + ' questions on what this use needs: people, skills, money, technology, data and rules.</span></li></ol>' +
      '<p class="sub">Answer honestly. A question you leave blank counts as not answered yet and goes on your to-do list. Each question has a “Why this matters” link if you want more.' + (storage === 'ok' ? esc(PUB ? ' Your list of checks stays in this browser.' : ' Your answers stay in this browser.') : '') + '</p></section>' +
      '<section class="panel intro" id="intro-get"><h2>What you get</h2><ul class="tight">' +
      '<li><b>A clear answer:</b> is this a job for AI, for simple rules, or not yet?</li>' +
      '<li id="get-score"><b>' + esc(C.GET_SCORE[0]) + '</b> ' + esc(C.GET_SCORE[1]) + '</li>' +
      '<li><b>What is missing:</b> the three things to start with, and an action plan by person that you can copy and send.</li>' +
      '<li><b>Questions for the vendor</b> about the use case.</li>' +
      '<li><b>Two PDFs and a file:</b> the result, and your answers to every question, to share with your owner or team, and a file to come back to later.</li></ul>' +
      '<p class="disclaimer" id="cover-disclaimer"><strong>' + esc(C.DISCLAIMER) + '</strong></p>' + dataNotice() +
      '<div class="navrow"><button type="button" class="btn primary" data-act="begin" id="begin">Start</button></div></section>' + myChecks();
  }
  function vHotel() {
    var H = rec.hotel, need = ui.missing === 'type';
    return '<div class="stephead"><p class="kicker">Step 1 of 5</p><h1>About your hotel</h1><p class="sub">Only “how the hotel is run” is needed. The rest is for your own report.</p></div>' +
      '<section class="panel"><div class="formgrid">' +
      '<label class="fld' + (need ? ' missing' : '') + '" id="box-type"><span>How the hotel is run</span><select id="h-type" data-h="type">' + opt('', 'Choose', H.type) + C.TYPES.map(function (t) { return opt(t[0], t[1], H.type); }).join('') + '</select>' +
      (need ? '<p class="needline" role="alert">Choose one to continue</p>' : '') + '<span class="meta">In a managed or franchised hotel the owner approves spending.</span></label>' +
      '<label class="fld"><span>Hotel name (optional)</span><input type="text" id="h-name" data-h="name" value="' + esc(H.name) + '" autocomplete="organization" maxlength="120"><span class="meta">Only for your own report.</span></label>' +
      '<label class="fld"><span>Your role (optional)</span><select id="h-role" data-h="role">' + opt('', 'Choose', H.role) + C.ROLES.map(function (t) { return opt(t[0], t[1], H.role); }).join('') + '</select>' +
        (H.role === 'other' ? '<input type="text" id="h-role-other" data-h="roleOther" value="' + esc(H.roleOther || '') + '" maxlength="32" placeholder="' + esc(C.ROLE_OTHER_HINT) + '" aria-label="Your role, in a few words">' : '') + '</label>' + // v2.8.3 (coach)
      '<label class="fld"><span>Country (optional)</span><select id="h-country" data-h="country">' + opt('', 'Choose', H.country) + C.COUNTRIES.map(function (c) { return opt(c, C.COUNTRY_LABEL[c] || c, H.country); }).join('') + '</select><span class="meta">Only for your own report.</span></label>' +
      '</div></section>' +
      nav('Back', 'Next: is this an AI problem?');
  }
  function vQ() {
    var v = L.verdict(rec.Q), h = '<div class="stephead"><p class="kicker">Step 2 of 5</p>' +
      '<h1 id="q-head">' + esc(C.STEP2_HEAD) + '</h1>' +
      '<p class="qnames" id="q-names">' + C.QUESTIONS.map(function (q) { return '<span>' + esc(q.title) + '</span>'; }).join(' · ') + '</p>' + // v2.8.0 (B10): the five plain names, no letters
      '<p class="sub">Think of one problem in your hotel. Five questions: a No to question 1 and a Yes to the others point towards AI. If you are not sure, say so: it becomes something to find out.</p></div>';
    if (rec.Qnew && rec.Qnew.length) h += '<p class="savewarn" id="q-changed" role="status">' + esc(C.Q_CHANGED) + '</p>'; // v2.6: a check saved before the questions changed
    h += '<section class="panel">' + C.QUESTIONS.map(function (q, i) {
      return '<fieldset class="qa' + (ui.missing === q.id ? ' missing' : '') + '" id="f-' + q.id + '" aria-labelledby="t-' + q.id + '"><div class="qrow"><span class="qno" aria-hidden="true">' + (i + 1) + '</span><div class="qbody">' +
        '<p class="itemname" id="title-' + q.id + '">' + esc(q.title) + '</p>' +
        '<p class="qtext" id="t-' + q.id + '">' + esc(q.q) + '</p>' +
        (rec.Qnew && rec.Qnew.indexOf(q.id) >= 0 ? '<p class="oldans" id="qnew-' + q.id + '" role="note">' + esc(C.Q_NEW_LINE) + '</p>' : '') +
        radios(q.id, q.id === 'q1' ? C.Q1_ANSWERS : C.Q_ANSWERS, rec.Q[q.id]) + (ui.missing === q.id ? '<p class="needline" role="alert">Answer this to continue (“Don’t know yet” is fine).</p>' : '') +
        /* v2.6: the box colours follow what the answer means: for question 1 "Yes" (fixed rules) is the red box */
        fold('why-' + q.id, 'Why this matters', '<p class="whyshort" id="whyshort-' + q.id + '"><strong>' + esc(q.whyShort) + '</strong></p>' +
          '<div class="yn"><div class="yn-box ' + (q.stopOn === 'y' ? 'yn-no' : 'yn-yes') + '" id="yes-' + q.id + '"><p class="yn-head">Answer Yes if</p><p>' + esc(q.yesIf) + '</p><p class="yn-ex"><b>Example:</b> ' + esc(q.yes) + '</p></div>' +
          '<div class="yn-box ' + (q.stopOn === 'y' ? 'yn-yes' : 'yn-no') + '" id="no-' + q.id + '"><p class="yn-head">Answer No if</p><p>' + esc(q.noIf) + '</p><p class="yn-ex"><b>Example:</b> ' + esc(q.no) + '</p></div></div>' +
          (q.guard ? '<div class="yn-unsure"><p class="yn-head">Don’t know yet?</p><p id="guard-' + q.id + '">' + esc(q.guard) + '</p></div>' : '') +
          '<p class="meta yn-more">' + esc(q.why) + '</p>') +
        '</div></div></fieldset>';
    }).join('') + '</section>';
    if (v.key === 'stop') h += '<section class="verdict v-stop" id="verdict" data-verdict="stop"><p class="vsent">Question 1 is Yes.</p><p>Press “See the result”: there is no need to answer the rest.</p></section>';
    else if (v.complete) h += '<section class="verdict ' + vClass(v.key) + '" id="verdict" data-verdict="' + v.key + '">' + verdictBody(L.verdictText(v)) +
      (v.key !== 'go' ? '<p class="meta">You can still go on. The result keeps these conditions.</p>' : '') + '</section>';
    h += sources('q');
    h += nav('Back', v.key === 'stop' ? 'See the result' : 'Next: must-haves');
    return h;
  }
  function vStop() {
    return '<section class="verdict v-stop stopcard" id="stopcard" data-verdict="stop"><h1 id="stop-head">' + esc(C.STOP.head) + '</h1>' +
      '<p>' + esc(C.STOP.why) + '</p><p><strong>' + esc(C.STOP.instead) + '</strong></p><p id="stop-unsure">' + esc(C.STOP.unsure) + '</p>' +
      '<p class="meta">Because you answered Yes to: “' + esc(L.QBY.q1.q) + '”</p>' +
      '<div class="btnrow"><button type="button" class="btn primary" data-act="change" id="change">Change my answers</button><button type="button" class="btn" data-act="new" id="restart">Start again</button>' +
      pdfButton('Download (PDF)', 'result') + '</div>' + fallbackRow() + '</section>' + sources('q');
  }
  function vMust() {
    var sy = L.systemsFor(rec), cons = L.consistLines(rec); // v2.5, council BUILD NOW 7
    var h = '<div class="stephead"><p class="kicker">Step 3 of 5</p><h1>Must-haves</h1>' +
      '<p class="sub" id="must-intro">' + esc(srcText(C.MUST_INTRO)) + ' Answer each one you can. A blank one counts as not answered yet and goes on your to-do list.</p>' +
      '<p class="meta honest" id="honest">' + esc(C.HONEST) + '</p>' +
      '<p class="meta" id="cap-note">The top verdict is only possible when every must-have is Yes. You can go on either way.</p></div>';
    h += unansweredNote('unanswered-must', F.MUST_IDS.filter(function (id) { return !L.A_OK[rec.A[id]]; }).length, F.MUST_IDS.length, 'must-haves') + '<section class="panel">' + C.MUSTS.map(function (m, i) {
      var gloss = m.gloss && !(m.ex && /^PMS:/.test(m.gloss) && !sy.pms) ? m.gloss : '';
      var more = '<p class="whyshort"><strong>' + esc(m.why) + '</strong></p><p><b>What counts as Yes:</b> ' + esc(m.good) + '</p>' +
        (m.ex ? '<p class="qex" id="ex-' + m.id + '">' + esc(sy.line) + '</p>' : '') + (gloss ? '<p class="gloss" id="gloss-' + m.id + '">' + esc(gloss) + '</p>' : '') +
        evidence(m.ev, L.shareLines(m, TQ));
      return '<fieldset class="qa' + (ui.missing === m.id ? ' missing' : '') + '" id="f-' + m.id + '" aria-labelledby="t-' + m.id + '"><div class="qrow"><span class="qno" aria-hidden="true">' + (i + 1) + '</span><div class="qbody">' +
        '<p class="itemname">' + esc(m.name) + '</p><p class="qtext" id="t-' + m.id + '">' + esc(m.q) + '</p>' +
        radios(m.id, C.ANSWERS, rec.A[m.id]) + oldLine(m.id, rec.A[m.id]) + (cons[m.id] ? '<p class="consist" id="consist-' + m.id + '" role="note">' + esc(cons[m.id]) + '</p>' : '') + byField(m.id, rec.A[m.id], rec.By[m.id]) +
        fold('why-' + m.id, 'Why this matters', more) + '</div></div></fieldset>';
    }).join('') + '</section>';
    h += sources('must') + nav('Back', 'Next: where in the hotel?');
    return h;
  }
  var useLevel = L.useLevel;
  function detailButton(u) {
    /* v2.4 (owner): no leaving the tool. "Details and sources" opens the detail layer over this page. */
    return '<button type="button" class="exbtn" data-act="detail" data-detail="' + esc(u.id) + '" data-x="row" id="dt-' + esc(u.id) + '">Details and sources</button>';
  }
  function vWhere() {
    var h = '<div class="stephead"><p class="kicker">Step 4 of 5</p><h1>Where in the hotel?</h1>' +
      '<p class="sub">Pick the area, then the department. If one of its use cases matches your problem, choose it: the next step asks what that use needs. If none does, say so: the result then rests on the must-haves only.</p>' +
      '<p class="meta">' + esc(CAT.nUses + ' use cases in ' + CAT.nDepts + ' departments, from the project team’s Use-Case Catalogue.') + '</p></div>' +
      (ui.notice === 'useChanged' ? '<p class="savewarn" id="use-changed" role="status">' + esc(C.USE_CHANGED) + '</p>' : '');
    h += '<section class="panel' + (ui.missing === 'where' ? ' missing' : '') + '" id="where"><h3>1. Area</h3><div class="tiles" role="group" aria-label="Area">' + CAT.cats.map(function (c) {
      var ds = CAT.depts.filter(function (d) { return d.cat === c.name; }), n = ds.reduce(function (a, d) { return a + d.uses.length; }, 0);
      return '<button type="button" class="tile" data-act="cat" data-cat="' + esc(c.name) + '" id="cat-' + esc(c.name.toLowerCase().replace(/[^a-z]/g, '')) + '" aria-pressed="' + (rec.cat === c.name) + '"><b>' + esc(c.name) + '</b>' +
        (c.line ? '<span>' + esc(c.line) + '</span>' : '') + '<span>' + esc(plural(ds.length, 'department') + ' · ' + plural(n, 'use case')) + '</span></button>';
    }).join('') + '</div>';
    if (rec.cat) {
      h += '<h3>2. Department</h3><div class="tiles" role="group" aria-label="Department">' + CAT.depts.filter(function (d) { return d.cat === rec.cat; }).map(function (d) {
        return '<button type="button" class="tile" data-act="dept" data-dept="' + esc(d.id) + '" id="dept-' + esc(d.id) + '" aria-pressed="' + (rec.dept === d.id) + '"><b>' + esc(d.name) + '</b><span>' + esc(plural(d.uses.length, 'use case')) + '</span></button>';
      }).join('') + '</div>';
    }
    var d = DEPT[rec.dept];
    if (d && d.cat === rec.cat) {
      h += '<h3>3. Use case</h3><p class="meta">Choose the one that matches your problem. “How common” is the catalogue’s rating of how widely hotels use it.</p><div class="ucs" role="radiogroup" aria-label="Use case">' + d.uses.map(function (u) {
        var on = rec.use === u.id; // owner 24 Nov 2026: one button per row, "Details and sources" (opens the detail layer)
        return '<label class="uc' + (on ? ' on' : '') + '" for="u-' + u.id + '"><input type="radio" name="use" id="u-' + u.id + '" value="' + u.id + '" data-use="' + u.id + '"' + (on ? ' checked' : '') + '>' +
          '<span class="ucbody"><span class="ucn">' + nameHtml(uName(u)) + '</span>' +
          '<span class="ucm"><span>How common in hotels: <span class="lvl">' + esc(useLevel(u)) + '</span></span>' + detailButton(u) + '</span></span></label>';
      }).join('') + '</div>';
    }
    var noneOn = rec.use === 'none';
    h += '<div class="ucs nonefits"><label class="uc' + (noneOn ? ' on' : '') + '" for="u-none"><input type="radio" name="use" id="u-none" value="none" data-use="none"' + (noneOn ? ' checked' : '') + '>' +
      '<span class="ucbody"><span class="ucn">None of these fits my problem</span><span class="uct">Step 5 is skipped. The result uses the must-haves only, and says so.</span></span></label></div>';
    if (ui.missing === 'where') h += '<p class="needline" role="alert">Choose the use case that matches your problem, or “None of these fits my problem”.</p>';
    h += '</section>';
    var p = L.pathParts(rec, CAT, TQ);
    h += '<p class="pathline" id="pathline">' + (p.length ? 'Your choice: ' + p.map(function (x, i) { return i === p.length - 1 ? '<b>' + esc(x) + '</b>' : esc(x); }).join(' › ') : 'Nothing chosen yet.') + '</p>';
    h += sources('where');
    h += nav('Back', noneOn ? 'See the result' : 'Next: questions for this use case');
    return h;
  }
  function vTailored() {
    var u = USE[rec.use], tu = TQ.uses[rec.use], qs = tu.qs;
    var h = '<div class="stephead"><p class="kicker">Step 5 of 5</p><h1>Questions for this use case</h1>' +
      '<p class="sub"><b id="tail-use">' + nameHtml(uName(u)) + '</b>' + esc(plural(qs.length, 'question')) + ' on what this use needs. The must-haves are not asked again.</p>' +
      '<p class="sub" id="tail-today">' + esc(C.TAIL_TODAY) + '</p>' +
      (ui.notice === 'questionsChanged' ? '<p class="savewarn" id="questions-changed" role="status">' + esc(C.QUESTIONS_CHANGED) + '</p>' : '') + '</div>';
    /* v2.8.0 (owner decision 4): this use case's examples and sources, inside the use case */
    var dx = detailData(rec.use);
    h += '<section class="panel srcpanel" id="tail-sources">' + fold('srcs-tail', 'Examples and sources (' + dx.srcs.length + ')', L.sourcesBox(dx, rec.use)) + '</section>';
    /* v2.7.0: each question exactly as in data/usecase_questions_only.json: text, "why it matters", area, who answers. */
    h += unansweredNote('unanswered-tail', qs.filter(function (q) { return !L.A_OK[rec.T[q.id]]; }).length, qs.length, 'questions for this use case') + '<section class="panel">' + qs.map(function (q, i) {
      var v = rec.T[q.id], why = L.tailWhy(TQ, rec.use, q);
      var more = '<p class="whyshort" data-why="' + esc(q.id) + '"><strong>' + esc(why[0]) + '</strong></p><p class="meta whyarea">' + esc(why[1]) + ' ' + esc(why[2]) + '</p>';
      return '<fieldset class="qa' + (ui.missing === q.id ? ' missing' : '') + '" id="f-' + esc(q.id) + '" aria-labelledby="t-' + esc(q.id) + '" data-q="' + esc(q.id) + '" data-area="' + q.a + '" data-who="' + esc(q.whoLabel) + '"><div class="qrow"><span class="qno" aria-hidden="true">' + (i + 1) + '</span><div class="qbody">' +
        '<p class="itemname">' + esc(TQ.areas[q.a]) + ' · ' + esc(q.whoLabel) + '</p><p class="qtext" id="t-' + esc(q.id) + '">' + esc(q.q) + '</p>' +
        radios(q.id, C.ANSWERS, v) + oldLine(q.id, v) + byField(q.id, v, rec.TBy[q.id]) +
        fold('why-' + q.id, 'Why this matters', more) + '</div></div></fieldset>';
    }).join('') + '</section>';
    h += sources('tailored') + nav('Back', 'See the result');
    return h;
  }

  // ---------- result ----------
  function vResult() {
    var m = model(), ev = m.ev, u = USE[rec.use], h = '';
    h += '<p class="resulthead" id="result-hotel"><b>' + esc(m.hotel || 'Hotel not named') + '</b> · ' + esc(m.date) + '</p>'; // v2.8.2: shown on screen and on paper (no print-only text)
    /* Owner, 24 Nov 2026 (25 Nov: two PDFs): the top row holds "Download result (PDF)", "Download answers (PDF)" and "Start a new check" (commit 7e0530e). "Save as file" sits in
       "Your checks in this browser"; Copy summary and Print are gone. */
    var acts = '<div class="btnrow toprow noprint" id="actions">' + pdfButton('Download result (PDF)', 'result') + pdfButton('Download answers (PDF)', 'answers') + '<button type="button" class="btn" data-act="new" id="new-check">Start a new check</button></div>' +
      fallbackRow(); // owner 25 Nov 2026: two PDFs, then Start a new check; the Copy and Print fallbacks under them
    if (m.since) h += '<section class="panel since" id="since"><h3>' + esc(m.since.head) + '</h3><ul class="tight">' + m.since.lines.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      (m.since.earlier.length > 1 ? fold('earlier', 'Earlier results', '<ul>' + m.since.earlier.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>') : '') + '</section>';
    h += '<section class="verdict result ' + LV_CLASS[m.level] + '" id="result" data-level="' + m.level + '" data-pct="' + (ev.pct == null ? '' : ev.pct) + '">' +
      /* Owner, 24 Nov 2026: the box shows only the verdict, the score and the must-haves line. The reason and the notes move to
         "Start with …"; the points, the honesty text and the verdict's line to "How this was worked out".
         v2.5 (owner O5): one short line in the box, only for "Not ready yet" and a held verdict (#box-reason). */
      /* v2.8.0: the must-haves line first, in bold (B3); the score "of points from all questions"; the hold or reason once (B4);
         the step-2 "Also" line (B2) */
      '<h1 id="level-name">' + esc(m.levelName) + '</h1>' +
      '<p class="countline mustfirst" id="must-line"><strong>' + esc(m.mustLine) + '</strong></p>' +
      '<div class="scorerow"><span class="score' + (ev.pct == null ? ' noscore' : '') + '" id="score">' + scoreHtml(m.scoreHead) + '</span></div>' +
      (m.boxLine ? '<p class="boxline" id="box-reason">' + esc(m.boxLine) + '</p>' : '') +
      (m.alsoLine ? '<p class="boxline also" id="also-step2">' + esc(m.alsoLine) + '</p>' : '') + '</section>';
    if (m.pilot) h += '<p class="meta pilotgloss" id="pilot-gloss">' + esc(m.pilot) + '</p>'; // v2.5, council BUILD NOW 11
    h += '<p class="disclaimer" id="result-disclaimer"><strong>' + esc(C.DISCLAIMER) + '</strong></p>'; // v2.7.0 (owner)
    h += acts; // design pass: the verdict first, then what to do with it
    h += '<section class="panel first" id="first"><h2>' + esc(m.firstLabel) + '</h2>' +
      (m.reasonShown ? '<p id="reason"' + (m.held.length ? ' data-held="' + m.held.join(' ') + '"' : '') + '><strong>' + esc(m.reasonShown) + '</strong></p>' : '') +
      (m.flag ? '<p class="flagline" id="sensitive-flag" role="note"><strong>' + esc(m.flag) + '</strong></p>' : '') + (m.cap ? '<p class="meta" id="cap">' + esc(m.cap) + '</p>' : '') +
      (m.mustOnly ? '<p id="must-only">' + esc(m.mustOnly) + '</p>' : '') + (m.first.length ? '<ol>' + m.first.map(function (f) { return '<li' + (f.hold ? ' data-hold="' + f.hold + '"' : '') + '>' + (f.who ? '<b>' + esc(f.who) + ':</b> ' : '') + esc(f.text) + '<span class="meta">' + esc(f.sub) + '</span></li>'; }).join('') + '</ol>' : '<p>Every question is answered Yes.</p>') +
      (m.nothingElse ? '<p id="nothing-else">' + esc(m.nothingElse) + '</p>' : '') + '</section>';
    h += '<div class="sumgrid"><section class="panel" id="sum-ai"><h3>' + esc(C.STEP2_HEAD) + '</h3>' + aiCard(m) + '</section>' +
      '<section class="panel" id="sum-where"><h3>Where it sits</h3><p><b id="path">' + esc(m.path) + '</b></p>' + (m.useTask ? '<p id="use-does">' + esc(m.useTask) + '</p>' + (m.useHow ? '<p id="use-how">' + esc(m.useHow) + '</p>' : '') + '<p class="meta">' + esc(m.useLevel) + '</p>' +
        '<p class="noprint"><button type="button" class="linkbtn" data-act="detail" data-detail="' + esc(rec.use) + '" data-x="result" id="dr-' + esc(rec.use) + '">More detail</button></p>' +
        fold('srcs-result', 'Examples and sources (' + detailData(rec.use).srcs.length + ')', L.sourcesBox(detailData(rec.use), rec.use)) : '') + (m.none ? '<p>' + esc(m.none) + '</p>' : '') + '</section></div>';
    h += '<section class="panel" id="areas"><h2>' + esc(m.areasHead) + '</h2><div class="bars">' + m.areas.map(function (a) {
      return '<div class="brow" data-area="' + a.k + '"><span class="lbl">' + esc(a.name) + '</span><span class="track" aria-hidden="true"><i class="w-' + a.cls + '" style="width:' + (a.yes ? Math.max(3, a.share) : 0) + '%"></i></span><span class="pct">' + esc(a.count) + '</span><span class="word w-' + a.cls + '">' + esc([a.word, a.unknown ? a.unknown + ' not answered yet' : ''].filter(Boolean).join(' · ')) + '</span></div>';
    }).join('') + '</div><p class="meta">“In place” counts the questions you answered Yes, out of those asked in the area. A word (Strong, Gaps to close, Weak) is given only where an area has two or more answers.</p></section>';
    h += '<section class="panel" id="plan"><h2>Action plan by person</h2>' + (m.people.length ? '<p class="meta">One list per person. Copy it into an email or a message.</p>' + m.people.map(function (p) {
      return '<div class="person" data-who="' + p.who + '"><div class="personhead"><h3>' + esc(p.name) + ' <span class="meta">(' + p.items.length + ')</span></h3><button type="button" class="btn small" data-act="copy-who" data-who="' + p.who + '" id="copy-' + p.who + '">' + esc(copyLabel(p.name)) + '</button></div><ul class="todo">' +
        p.items.map(function (a) { return '<li><span>' + esc(a.text) + '</span><span class="meta">' + esc(a.tag) + '</span></li>'; }).join('') + '</ul>' + copyBox('who:' + p.who) + '</div>';
    }).join('') : '<p>Nothing open.</p>') + '</section>';
    if (m.vendor.length) h += row('vendor', 'Questions for the vendor (' + m.vendor.length + ')', '<div class="btnrow"><button type="button" class="btn small" data-act="copy-vendor" id="copy-vendor">Copy all</button></div>' + copyBox('vendor') + '<ol class="tight" id="vendor-list">' + m.vendor.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>', ' id="vendor"');
    var grp = '';
    h += row('answers', 'Every question and your answer (' + m.itemList.length + ')', m.itemList.map(function (itm) {
      var g = itm.grp === 'must' ? 'Must-haves' : 'Questions for this use case', head = g !== grp ? '<h4>' + g + '</h4>' : ''; grp = g;
      return head + '<div class="arow"><span class="chip a-' + itm.state + '">' + esc(itm.answer) + '</span><span><b>' + esc(itm.name) + ':</b> ' + esc(itm.q) + '</span></div>';
    }).join(''), ' id="answers"');
    h += row('method', 'How this was worked out', '<p id="score-sub">' + esc(m.scoreSub) + '</p><p class="meta" id="level-line">' + esc(m.levelLine) + '</p><ol class="tight" id="method">' + m.method.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>', ' id="how"');
    h += '<div class="noprint">' + myChecks() + '</div>';
    h += sources('result');
    h += '<div class="navrow noprint"><button type="button" class="btn back" data-act="back" id="back">Back</button><span class="spacer"></span><button type="button" class="linkbtn" data-act="edit" id="edit">Change answers from the start</button></div>';
    return h;
  }
  /* v2.8.0 (B1): downloads may give no file in the artifact frame, so these are always offered: the plan and the saved check as text
     on the clipboard (a copy box when the clipboard is refused), and the printable page (the person prints with Ctrl+P). When a
     download fails or is blocked, one line says so. */
  function fallbackRow() {
    return '<div class="btnrow fallback noprint" id="fallbacks"><span class="meta">No file arrived?</span>' +
      (rec.step === 'result' ? '<button type="button" class="btn small" data-act="copy-plan" id="copy-plan">Copy plan</button>' : '') +
      (storage === 'blocked' ? '' : '<button type="button" class="btn small" data-act="copy-saved" id="copy-saved">Copy saved check</button>') + // blocked: it sits in the banner
      '<button type="button" class="btn small" data-act="print" id="print-open">Open printable page</button></div>' +
      (ui.dlBlocked ? '<p class="savewarn" id="dl-blocked" role="status">' + esc(C.DL_BLOCKED) + '</p>' : '') + copyBox('plan') + (storage === 'blocked' ? '' : copyBox('saved'));
  }
  function printBar() {
    return ui.print ? '<div class="printbar noprint" id="printbar" role="status"><p><strong>' + esc(C.PRINT_BAR) + '</strong></p><div class="btnrow"><button type="button" class="btn primary" data-act="print-now" id="print-now">Print</button><button type="button" class="btn" data-act="print-off" id="print-off">Back to the page</button></div></div>' : '';
  }
  /* v2.8.0 (B3): "Score: 73%" large, "of points from all questions" smaller after it (one text, so it wraps on a phone) */
  function scoreHtml(t) { var i = t.indexOf(' ' + C.SCORE_OF); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<span class="scoreof"> ' + esc(C.SCORE_OF) + '</span>'; }
  /* v2.5 (council BUILD NOW 6): the role's display name, never lower-cased ("Copy for IT"); only a leading "The" reads "the". */
  function copyLabel(name) { return 'Copy for ' + String(name).replace(/^The /, 'the '); }
  /* Audit v3 M5: the copy box (clipboard refused) is drawn next to the button that asked for it. */
  function copyBox(from) {
    return ui.copy && ui.copy.from === from ? '<div class="copybox" id="copybox" data-from="' + esc(from) + '"><p class="meta">Copying is blocked here. Select the text and copy it:</p><textarea id="copytext" rows="12" readonly>' + esc(ui.copy.text) + '</textarea></div>' : '';
  }
  function copyText(t, what, from) {
    function fallback() { ui.copy = { from: from, text: t }; render(); var ta = $('copytext'); if (ta) { ta.focus({ preventScroll: true }); ta.select(); ta.scrollIntoView({ block: 'nearest' }); } }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(what + ' copied.'); }, fallback);
      else fallback();
    } catch (e) { fallback(); }
  }
  var toastT;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3800); }

  // ---------- downloads (PDF and file) ----------
  var DL_LABEL = { making: 'Preparing the PDF…', saving: 'Saving the PDF…' };
  var DL_TIMEOUT = 60000; // inventory H1: a viewer prompt left open ends as 'timeout' (an event), never as a stuck button
  /* v2.7 (owner, 25 Nov 2026): two PDFs on the result page, "Download result (PDF)" (#pdf, primary) and "Download answers (PDF)"
     (#pdf-answers); the stop screen keeps one "Download (PDF)" (#pdf). One download at a time: while one runs both are disabled and
     only the one that was pressed says it is working. */
  function pdfButton(label, kind) {
    var busy = ui.dl !== 'idle', ans = kind === 'answers', mine = ui.dlKind === (ans ? 'answers' : 'pdf');
    return '<button type="button" class="btn' + (!ans && rec.step === 'result' ? ' primary' : '') + '" data-act="' + (ans ? 'pdf-answers' : 'pdf') + '" id="' + (ans ? 'pdf-answers' : 'pdf') + '"' + (busy ? ' disabled' + (mine ? ' aria-busy="true"' : '') : '') + '>' + esc(busy && mine ? DL_LABEL[ui.dl] : label) + '</button>';
  }
  var dlTimer = null;
  function dlSend(ev) {
    var to = F.dlNext(ui.dl, ev); if (to === null) return false;
    if (ev === 'start') ui.dlBlocked = false; // inventory L1: the last download's "blocked" line goes when a new one starts
    clearTimeout(dlTimer); dlTimer = null;
    if (to === 'saving') dlTimer = setTimeout(function () { if (dlSend('timeout')) { ui.dlBlocked = true; render(); } }, DL_TIMEOUT);
    ui.dl = to; $('app').setAttribute('data-dl', to);
    var sf = $('save-file'); if (sf) sf.disabled = to !== 'idle';
    var bs = [['pdf', 'pdf'], ['pdf-answers', 'answers']].map(function (x) { return [$(x[0]), x[1]]; }).filter(function (x) { return x[0]; });
    bs.forEach(function (x) { x[0].disabled = to !== 'idle'; if (to !== 'idle' && ui.dlKind === x[1]) { x[0].setAttribute('aria-busy', 'true'); x[0].textContent = DL_LABEL[to]; } });
    if ((to === 'idle' && bs.length) || ev === 'start') render();
    return true;
  }
  $('app').setAttribute('data-dl', ui.dl);
  /* Where the file goes (DOWNLOAD ROUTE).
     'capability'  the claude.ai build whenever window.claude exists (v2.8.1, inventory L2): the downloads capability
                   (claude.use('downloads')) saves the file and the viewer confirms; no capability, a failure or no answer → the
                   blocked line, with Copy and Print right there.
     'link'        any other browser tab, and always the public build: a plain blob link. */
  function dlRoute() { return !PUB && window.claude ? 'capability' : 'link'; }
  function saveFile(name, blob) {
    function blocked() { if (!dlSend('fail')) return; ui.dlBlocked = true; render(); toast(C.DL_BLOCKED); var bl = $('dl-blocked'); if (bl) bl.scrollIntoView({ block: 'nearest' }); }
    if (dlRoute() === 'link') {
      try { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); dlSend('done'); toast(C.DL_STARTED.replace('{name}', name)); }
      catch (e) { blocked(); }
      return;
    }
    /* inventory H1: every path ends in 'done' or 'fail': a use() or save() that throws, gives no promise or rejects with anything */
    Promise.resolve().then(function () { if (typeof window.claude.use !== 'function') return null; return window.claude.use('downloads'); }).then(function (dl) {
      if (!dl || typeof dl.save !== 'function') { blocked(); return; }
      return Promise.resolve().then(function () { var r = dl.save({ filename: name, data: blob }); if (!r || typeof r.then !== 'function') throw new Error('no answer'); return r; }).then(function () { if (dlSend('done')) toast('Saved ' + name); }, function (e) {
        var code = e && e.code;
        if (code === 'declined') { if (dlSend('fail')) toast('Download cancelled.'); }
        else if (code === 'rate_limited') { if (dlSend('fail')) toast('Another download is waiting for your answer. Try again in a moment.'); }
        else blocked();
      });
    }).then(null, function () { blocked(); });
  }
  /* The plan as text (Copy plan): the result, the action plan by person and the vendor questions. */
  function planText() {
    var m = model(), u = USE[rec.use], name = u ? uName(u) : '';
    var out = [NAME + (name ? ' · ' + name : '') + (m.hotel ? ' (' + m.hotel + ')' : ''), m.levelName + ' · ' + m.scoreHead, m.reason, C.DISCLAIMER, ''];
    if (m.flag) out.splice(3, 0, m.flag);
    m.people.forEach(function (p) { out.push(p.name + ':'); p.items.forEach(function (a, i) { out.push((i + 1) + '. ' + a.text + (a.must ? ' (must-have)' : '')); }); out.push(''); });
    if (m.vendor.length) { out.push('Questions for the vendor:'); m.vendor.forEach(function (q, i) { out.push((i + 1) + '. ' + q); }); }
    return out.join('\n');
  }
  var PDF_FONT = null;
  function pdfFont() { return PDF_FONT || (PDF_FONT = (function () { try { return JSON.parse($('r2-font').textContent); } catch (e) { return null; } })()); }
  function pdfName(kind) { return P.fileName(rec.hotel.name, L.localIso(), kind); } // kind: 'result' (default) | 'answers' | 'file' (no suffix)
  function downloadPdf(kind) {
    if (rec.step !== 'result' && rec.step !== 'stop') return false;
    if (kind === 'answers' && rec.step !== 'result') return false;
    if (ui.dl !== 'idle') { toast('A download is still being prepared.'); return false; } // one at a time: the kind of the running one is not overwritten
    ui.dlKind = kind === 'answers' ? 'answers' : 'pdf';
    if (!dlSend('start')) { toast('A download is still being prepared.'); return false; }
    var mdl = P.model(rec, env(), kind === 'answers' ? 'answers' : 'result'), name = pdfName(kind === 'answers' ? 'answers' : 'result');
    setTimeout(function () {
      var blob;
      try {
        if (!window.jspdf) throw new Error('jsPDF not bundled');
        blob = P.draw(mdl, window.jspdf, pdfFont()).doc.output('blob');
      } catch (e) { dlSend('fail'); toast('The PDF could not be made here. Use “Save as file” in “Your checks in this browser” instead.'); return; }
      dlSend('made'); saveFile(name, blob);
    }, 30);
    return true;
  }
  /* The check as a file (JSON) the hotel keeps: { kind: 'hftp-do-you-need-ai', v: 3 (F.V), rules, savedAt, check }. */
  var FILE_KIND = 'hftp-do-you-need-ai';
  var OLD_KIND = 'hftp-readiness-check'; // files of the earlier Readiness check (audit L8)
  function fileDoc() { return { kind: FILE_KIND, v: F.V, version: C.VERSION, rules: L.RULES, savedAt: new Date().toISOString(), check: JSON.parse(JSON.stringify(F.forFile(rec))) }; } // v2.8.0: the tool version
  function saveRecord() {
    if (rec.step !== 'result') return false;
    if (ui.dl !== 'idle') { toast('A download is still being prepared.'); return false; }
    ui.dlKind = 'file';
    if (!dlSend('start')) { toast('A download is still being prepared.'); return false; }
    var name = pdfName('file').replace(/\.pdf$/, '.json'), blob = new Blob([JSON.stringify(fileDoc(), null, 1)], { type: 'application/json' });
    /* Audit L1: 'made' in a later tick, as the PDF does, so the button stays disabled across a double-click. */
    setTimeout(function () { dlSend('made'); saveFile(name, blob); }, 30);
    return true;
  }
  function loadRecord(file) {
    var fr = new FileReader();
    fr.onload = function () { openFileText(String(fr.result)); };
    fr.onerror = function () { toast('That file could not be read.'); };
    fr.readAsText(file);
  }
  function openFileText(text) {
    var r = null, info = {}, old = false;
    try {
      var o = JSON.parse(text);
      if (o && o.kind === FILE_KIND && o.check && typeof o.v === 'number' && o.v <= F.V) r = F.cleanRec(o.check, ENV, info, { file: true });
      /* v2.7.0: a browser store record of v2.6.1 (or of this page), e.g. copied out of the browser: its open check is opened */
      else if (o && !o.kind && o.checks && typeof o.checks === 'object' && typeof o.v === 'number' && o.v <= F.V && o.checks[o.cur]) r = F.cleanRec(o.checks[o.cur], ENV, info, { file: true });
      else if (o && o.kind === FILE_KIND && o.v > F.V) { toast('That file was saved by a newer version of this page.'); return false; }
      else if (o && o.kind === OLD_KIND) old = true;
    } catch (e) { r = null; }
    if (old) { ui.fileNote = 'old'; render(); toast(C.OLD_FILE); return false; }
    if (!r) { toast('That file is not a check saved from this page.'); return false; }
    ui.fileNote = null; r.tqSig = r.tqSig || ''; ui.fileInfo = noticeOf(info); ui.fileOlder = olderOf(info); ui.fileGone = !!info.removedUse; // what the file's check lost on the way in (audit M5): said after it opens
    if (store.checks[r.id] && F.listed(store.checks[r.id])) { ui.file = r; ui.confirm = F.confirmNext(ui.confirm, 'ask', 'file').c; render(); var y = $('import-yes'); if (y) { y.scrollIntoView({ block: 'center' }); y.focus(); } return true; }
    return send('import', r, { notice: ui.fileInfo, older: ui.fileOlder, gone: ui.fileGone });
  }

  // ---------- render ----------
  var VIEWS = { start: vStart, hotel: vHotel, q: vQ, stop: vStop, must: vMust, where: vWhere, tailored: vTailored, result: vResult };
  function render() {
    var a = document.activeElement, keep = a && a.id && a !== document.body ? a.id : null;
    var app = $('app');
    app.setAttribute('data-state', rec.step);
    app.setAttribute('data-verdict', L.verdict(rec.Q).key);
    app.setAttribute('data-storage', storage);
    app.setAttribute('data-check', rec.id);
    if (rec.step === 'result') app.setAttribute('data-level', L.evaluate(rec, TQ).level); else app.removeAttribute('data-level');
    var fk = $('foot-keep'); if (fk) fk.hidden = storage !== 'ok';
    if (ui.print && rec.step !== 'result' && rec.step !== 'stop') ui.print = false;
    app.classList.toggle('printview', !!ui.print);
    $('hdr').innerHTML = header();
    $('view').innerHTML = printBar() + VIEWS[rec.step]();
    syncDetail();
    /* v2.7.0: after opening a check made with the older question list, step 5 opens on its first unanswered question */
    if (ui.older && !ui.olderShown && rec.step === 'tailored') {
      ui.olderShown = true;
      var fq = (tailQs().filter(function (q) { return !L.A_OK[rec.T[q.id]]; })[0] || {}).id, fe = fq && $('f-' + fq);
      if (fe) { setTimeout(function () { fe.scrollIntoView({ block: 'center' }); var fi = fe.querySelector('input'); if (fi) fi.focus({ preventScroll: true }); }, 0); return; }
    }
    if (keep && $(keep) && keep !== 'view' && !(ui.layer && !$('detail').contains($(keep)))) $(keep).focus({ preventScroll: true });
  }

  /* ---------- v2.4 (owner, 24 Nov 2026): the detail layer ----------
     A native <dialog> (#detail, outside #view) opened with showModal(): a drawer on the right on a desktop, a full-screen sheet on
     a phone. ui.layer = { use, from, step, check } (v2.5, audit v3 M1 to M3: one field instead of two, and it remembers the step and
     the check it was opened on), so the layer survives render() and focus goes back to the opener when it closes (Close, Esc, a
     click outside the drawer). The page behind keeps its step, its state and its scroll. Any step or check change closes it. */
  /* v2.7.0 (standalone): the layer is always drawn in this page's own dialog; its source names are plain links (target _blank). */
  function detailData(id) { return L.detailData(D, USE[id], DEPT[(F.deptOfUse(ENV, id) || {}).id], TQ); }
  function detailHtml(id) {
    var x = detailData(id);
    return '<div class="dhead"><div><p class="kicker">' + esc(x.kicker) + '</p><h2 id="detail-title">' + nameHtml(x.title) + '</h2>' + '</div>' +
      '<button type="button" class="btn" data-act="detail-close" id="detail-close">Close</button></div><div class="dbody">' +
      (x.does ? '<p><b>What it does:</b> ' + esc(x.does) + '</p>' : '') + (x.how ? '<p><b>How the AI works:</b> ' + esc(x.how) + '</p>' : '') +
      '<p id="detail-level"><b>' + esc(x.level) + '</b></p>' +
      /* v2.5 (council BUILD NOW 8): no research or fact-check notes; v2.7.0: no catalogue description either ("What it does" replaces it). */
      '<h3>Examples and sources (' + x.srcs.length + ')</h3>' + L.sourcesBox(x, id).replace('<ul class="dsrcs">', '<ul class="dsrcs" id="detail-srcs">') +
      '<p class="meta">' + esc(x.foot) + '</p></div>';
  }
  function syncDetail() {
    var dlg = $('detail'), L2 = ui.layer, id = L2 && USE[L2.use] && L2.step === rec.step && L2.check === rec.id ? L2.use : null;
    if (!id) { ui.layer = null; $('app').removeAttribute('data-layer'); if (dlg && dlg.open) dlg.close(); return; }
    $('app').setAttribute('data-layer', id);
    if (!dlg || typeof dlg.showModal !== 'function') return;
    if (dlg.getAttribute('data-use') !== id) { dlg.innerHTML = detailHtml(id); dlg.setAttribute('data-use', id); }
    if (!dlg.open) { dlg.showModal(); var c = $('detail-close'); if (c) c.focus(); }
  }
  function openDetail(id, from) {
    if (!USE[id]) return;
    ui.layer = { use: id, from: from || null, step: rec.step, check: rec.id };
    syncDetail();
  }
  /* Every way out (Close, Esc, a click on the backdrop) runs this at once, so the state never waits for the dialog's own
     asynchronous close event (a render() in between would open it again). */
  /* moved: true when the step or the check changed (afterMove then puts focus on #view). */
  function closeDetail(moved, noFocus) {
    var dlg = $('detail'), from = ui.layer && ui.layer.from; ui.layer = null; $('app').removeAttribute('data-layer');
    if (dlg) { dlg.removeAttribute('data-use'); if (dlg.open) dlg.close(); }
    var b = !moved && !noFocus && from && $(from); if (b) b.focus({ preventScroll: true });
  }
  (function () { var dlg = $('detail'); if (!dlg) return;
    dlg.addEventListener('cancel', function () { closeDetail(); }); // Esc
    dlg.addEventListener('close', function () { if (ui.layer) closeDetail(); }); // any other close
    /* A click on the backdrop. Audit v3 M3: the dialog element itself also fills the empty part of the drawer under short content,
       so the click must also fall outside the drawer's box. */
    dlg.addEventListener('click', function (e) { if (e.target !== dlg) return; var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDetail(); }); })();

  // ---------- events ----------
  var opener = null; // the control whose click is being handled (CONFIRM 'from', inventory L4)
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var act = t.getAttribute('data-act'), m; opener = t.id || null;
    if (act === 'detail') { e.preventDefault(); openDetail(t.getAttribute('data-detail'), t.id); return; } // v2.4: never chooses the row, never leaves the tool
    if (act === 'detail-close') { e.preventDefault(); closeDetail(); return; }
    if (act === 'data') { e.preventDefault(); openData(t.id); return; }
    if (act === 'data-close') { e.preventDefault(); closeData(); return; }
    if (act === 'cat') send('cat', t.getAttribute('data-cat'));
    else if (act === 'dept') send('dept', t.getAttribute('data-dept'));
    else if (act === 'copy-src') { e.preventDefault(); var su = t.getAttribute('data-url'), sp = t.parentNode && t.parentNode.querySelector('.srcurl');
      var selectIt = function () { if (!sp) return; var r = document.createRange(); r.selectNodeContents(sp); var w = window.getSelection(); w.removeAllRanges(); w.addRange(r); t.textContent = 'Selected: press Ctrl+C or Cmd+C'; };
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(su).then(function () { t.textContent = 'Copied'; }, selectIt); else selectIt(); } catch (x) { selectIt(); } }
    else if (act === 'copy-who') { m = model(); var p = m.people.filter(function (x) { return x.who === t.getAttribute('data-who'); })[0]; if (p) copyText(L.personText(m, p, USE[rec.use] ? '· ' + uName(USE[rec.use]) : ''), 'List for ' + p.name.replace(/^The /, 'the '), 'who:' + p.who); }
    else if (act === 'copy-vendor') { m = model(); copyText('Questions about ' + (USE[rec.use] ? uName(USE[rec.use]) : 'the tool') + ':\n\n' + m.vendor.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n'), 'Vendor questions', 'vendor'); }
    else if (act === 'copy-plan') copyText(planText(), 'The action plan', 'plan');
    else if (act === 'copy-saved') copyText(JSON.stringify(fileDoc(), null, 1), 'The saved check', 'saved');
    else if (act === 'print-now') { try { window.print(); } catch (x) { toast(C.PRINT_BAR); } }
    else if (act === 'pdf') { if (!t.disabled) downloadPdf('result'); }
    else if (act === 'pdf-answers') { if (!t.disabled) downloadPdf('answers'); }
    else if (act === 'save-file') { if (!t.disabled) saveRecord(); }
    else if (act === 'open' || act === 'remove' || act === 'remove-yes') send(act, t.getAttribute('data-id'));
    else send(act);
    opener = null;
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('input[data-answer]')) send('answer', { id: t.getAttribute('data-answer'), value: t.value });
    else if (t.matches('input[data-use]')) send('use', t.value);
    else if (t.matches('input[data-by]')) send('by', { id: t.getAttribute('data-by'), date: t.value || '' });
    else if (t.matches('select[data-h]')) send('hotel', { k: t.getAttribute('data-h'), v: t.value });
    else if (t.id === 'file-open') { if (t.files && t.files[0]) loadRecord(t.files[0]); t.value = ''; }
    else if (t.matches('input[data-nosend]')) setNoSend(t.checked);
  });
  document.addEventListener('input', function (e) { var t = e.target; if (t.matches && t.matches('input[data-h="name"], input[data-h="roleOther"]')) send('hotel', { k: t.getAttribute('data-h'), v: t.value }, { quiet: true }); });
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.getAttribute && d.getAttribute('data-fold') && !d.hasAttribute('data-print-open')) { var k = d.getAttribute('data-fold'), was = !!ui.open[k]; ui.open[k] = d.open; if (d.open && !was) ease(d.querySelector(':scope > .morebody, :scope > .foldbody'), 4, 150); } }, true);
  /* Print (audit, "unverified"): a closed fold prints nothing, so the result's folds (vendor questions, every answer,
     the working-out) are opened for printing and closed again afterwards. */
  window.addEventListener('beforeprint', function () { [].forEach.call(document.querySelectorAll('#view details.fold'), function (d) { if (!d.open) { d.setAttribute('data-print-open', ''); d.open = true; } }); });
  window.addEventListener('afterprint', function () { [].forEach.call(document.querySelectorAll('#view details[data-print-open]'), function (d) { d.open = false; setTimeout(function () { d.removeAttribute('data-print-open'); }, 0); }); });
  /* Back/forward. Our own entry for this check → pop to its step. Anything else (a hash change, a hub entry, another check's entry) is
     not a step of this check: the step stays and the entry is marked as ours. */
  var skipRun = 0; // HISTORY: entries passed over by the Back/forward press in progress (F.histSkip)
  window.addEventListener('popstate', function (e) {
    var h = F.histRead(e.state), run = skipRun; skipRun = 0;
    if (!h.ours) {
      if (fromHash()) return; // a hash link (#use=<id>) arrives as a popstate first: handle it before the entry is rewritten without its hash
      hist.d += 1; hist.prev = rec.step; histAssert(); return;
    }
    /* v2.1 (audit M4, L10): an entry of another check, or one that would only show a substitute screen, is passed over, so Back never goes dead. */
    var dir = F.histSkip(h, { id: rec.id, d: hist.d, step: rec.step, placed: F.placeStep(h.step, ctx()), run: run });
    hist.d = h.d; hist.prev = dir ? null : h.prev; hist.len = history.length;
    if (dir) { skipRun = run + 1; try { history.go(dir); } catch (err) { skipRun = 0; } return; }
    ui.print = !!h.print && h.step === rec.step && (rec.step === 'result' || rec.step === 'stop'); // inventory L7: the printable page's own entry
    send('pop', h.step);
  });
  /* TABS (audit M3): another tab of this browser saved the store. The open check stays this tab's own; the other checks are
     taken over; if the other tab changed or removed the open check itself, a line says so (F.mergeTabs). */
  function follow() {
    var x = readStore(store.cur); if (!x || !x.store) return;
    /* v2.6.1 (inventory v4 B3): a newer version saved the store in another tab: shown, never written over (as on load). */
    if (x.info.newer) storageEv('newer');
    var m = F.mergeTabs(store, x.store, { older: !!x.info.older });
    store = m.store; rec = F.cur(store); ui.elsewhere = m.elsewhere;
    /* inventory L5: an open question stays unless what it is about is gone (a removal of a check another tab removed) */
    if (ui.confirm && ui.confirm.kind === 'remove' && !store.checks[ui.confirm.id]) ui.confirm = null;
    if (m.elsewhere === 'removed' && ui.layer) closeDetail(true); // audit v3 M2
    render();
  }
  window.addEventListener('storage', function (e) { if (e.key === F.KEY) follow(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) follow(); });

  /* Old links: #use=<use id> starts a check with that use case already chosen in step 4. */
  function fromHash() {
    var m = /(?:^|[#&])use=([a-z]+-\d+)/.exec(location.hash || ''); if (!m || !USE[m[1]]) return false;
    return send('preselect', m[1]);
  }
  adoptProfile();
  setTabCur();
  if (!fromHash()) { histAssert(); takeSnap(); if (rec.step === 'result' || loadInfo.fromOldKey) save(); render(); }
  fromWindowStorage(); // v2.7.0: a store read from the old key is saved under the new one at once
  window.addEventListener('hashchange', function () { fromHash(); });

  /* AX: read the state without scraping the page; drive it with the same events the buttons send. */
  window.Readiness2 = {
    state: function () {
      var v = L.verdict(rec.Q), c = ctx(), ev = rec.step === 'result' ? L.evaluate(rec, TQ) : null;
      return { step: rec.step, id: rec.id, hotel: Object.assign({}, rec.hotel), Q: Object.assign({}, rec.Q), verdict: v.key, carried: v.carried.map(function (x) { return x.id; }), find: v.find.map(function (x) { return x.id; }),
        A: Object.assign({}, rec.A), By: Object.assign({}, rec.By), cat: rec.cat, dept: rec.dept, use: rec.use, T: Object.assign({}, rec.T), TBy: Object.assign({}, rec.TBy), tailored: tailQs().map(function (q) { return q.id; }),
        from: rec.from || '', tqSig: rec.tqSig || '', elsewhere: ui.elsewhere, fileNote: ui.fileNote, corrupt: ui.corrupt, rules: L.RULES, judgement: Object.assign({}, L.JUDGEMENT),
        reason: ev ? ev.reason : null, held: ev ? ev.held.slice() : null, score: ev ? L.scoreHead(ev) : null,
        ctx: c, events: F.events(rec.step, c), level: ev ? ev.level : null, pct: ev ? ev.pct : null, counts: ev ? ev.counts : null, must: ev ? ev.must : null,
        confirm: ui.confirm, missing: ui.missing, print: !!ui.print, dlBlocked: !!ui.dlBlocked, version: C.VERSION, copyBox: !!ui.copy, copyFrom: ui.copy ? ui.copy.from : null, detail: ui.layer ? ui.layer.use : null, layer: ui.layer ? Object.assign({}, ui.layer) : null,
        questions: tailQs().map(function (q) { return { id: q.id, text: q.q, why: q.why, area: TQ.areas[q.a], who: q.whoLabel }; }),
        dlKind: ui.dlKind, fileInfo: ui.fileInfo, older: ui.older ? Object.assign({}, ui.older) : null, storage: storage, notice: ui.notice, storeNotice: store.notice || null, checks: listedIds(), snaps: rec.snaps.length,
        download: ui.dl, downloadRoute: dlRoute(), build: PUB ? 'public' : 'artifact', noSend: optedOut(), collectOn: !!(CO && CO.active()), dataOpen: $('app').hasAttribute('data-data'),
        history: { d: hist.d, prev: hist.prev } };
    },
    record: function () { return JSON.parse(JSON.stringify(rec)); },
    store: function () { return JSON.parse(JSON.stringify(store)); },
    send: send,
    events: function () { return F.events(rec.step, ctx()); },
    resultModel: function () { var m = model(); Reflect.deleteProperty(m, 'ev'); return m; },
    pdfModel: function (kind) { return P.model(rec, env(), kind || 'result'); },
    pdfName: pdfName,
    fileDoc: fileDoc,
    openFileText: openFileText,
    catalogue: { uses: CAT.nUses, depts: CAT.nDepts }
  };
})();
