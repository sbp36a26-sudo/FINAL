/* The Hotel AI Guide: the timeline (v0.11.0, owner 12 Dec 2026). Pure functions, no DOM.
   Months from today, each as [shortest, longest]. Times and sources: CFG.timeline (config.js) and
   research_notes/Timeline durations/proposed_timeline_model.md. */
(function (root) {
  'use strict';

  /* Months from now until the end of a "Done by" month 'YYYY-MM' (0 for this month or a past one). */
  function monthsUntil(ym, now) {
    var m = /^(\d{4})-(\d{2})$/.exec(ym || ''); if (!m) return null;
    var d = now || new Date();
    return Math.max(0, (+m[1] * 12 + (+m[2] - 1)) - (d.getFullYear() * 12 + d.getMonth()));
  }

  /* Get ready for one idea. x = { T: CFG.timeline, done: readiness checked, A: must-have answers, PD: "Done by" months,
     ideaOpen: the idea's own questions not all Yes, vendor: a vendor chosen, brand: guest-facing in a branded or managed hotel, now }.
     Returns [lo, hi]. */
  function getReady(x) {
    var T = x.T, lo = 0, hi = 0, dated = 0;
    function add(r) { lo = Math.max(lo, r[0]); hi = Math.max(hi, r[1]); }
    if (!x.done) add(T.unknown);
    else {
      Object.keys(T.must).forEach(function (id) {
        var a = (x.A || {})[id];
        if (a === 'y') return;
        var m = a === 'pl' ? monthsUntil((x.PD || {})[id], x.now) : null;
        if (m !== null) dated = Math.max(dated, m); else add(T.must[id]);
      });
      if (x.ideaOpen) add(T.ideaOpen);
    }
    if (!x.vendor) add(T.vendor);
    lo = Math.min(lo, T.capMonths); hi = Math.min(hi, T.capMonths);
    lo = Math.max(lo, dated); hi = Math.max(hi, dated);
    if (x.brand) { lo += T.brand[0]; hi += T.brand[1]; }
    return [lo, hi];
  }

  function setup(T, id, noConn) {
    var r = T.setup[T.setupOf[id] || 'other'].slice();
    if (noConn) { r[0] += T.noConnection; r[1] += T.noConnection; }
    return r;
  }

  /* ideas = [{ id, name, level, g: [lo, hi], s: [lo, hi] }] in plan order. At most maxPilots pilots at once: an idea waits for a
     place after it is ready, then sets up and pilots; the place frees when its pilot ends. k = 0 shortest, 1 longest. */
  function run(T, ideas, maxPilots, k) {
    var slots = []; for (var i = 0; i < (maxPilots || 2); i++) slots.push(0);
    return ideas.map(function (u) {
      var ready = u.g[k], si = 0;
      slots.forEach(function (f, j) { if (f < slots[si]) si = j; });
      var start = Math.max(ready, slots[si]), setEnd = start + u.s[k], pilEnd = setEnd + T.pilot;
      slots[si] = pilEnd;
      return { ready: ready, wait: start - ready, start: start, setEnd: setEnd, pilEnd: pilEnd, end: pilEnd + T.rollout[k] };
    });
  }

  /* The whole timeline. Returns { rows: [{ id, name, level, g, s, lo, hi }], end: [lo, hi], first: row or null }. */
  function build(T, ideas, maxPilots) {
    var a = run(T, ideas, maxPilots, 0), b = run(T, ideas, maxPilots, 1);
    var rows = ideas.map(function (u, i) { return { id: u.id, name: u.name, level: u.level, g: u.g, s: u.s, lo: a[i], hi: b[i] }; });
    var end = [0, 0], first = null;
    rows.forEach(function (r) {
      end = [Math.max(end[0], r.lo.end), Math.max(end[1], r.hi.end)];
      if (!first || r.lo.end < first.lo.end) first = r;
    });
    return { rows: rows, end: end, first: first };
  }

  /* 2.5 → "2½"; quarters only. */
  function fm(x) {
    var w = Math.floor(x + 1e-9), f = x - w, fr = f >= 0.74 ? '¾' : f >= 0.49 ? '½' : f >= 0.24 ? '¼' : '';
    return (w || !fr ? String(w) : '') + fr;
  }
  function range(a, b) { return Math.abs(a - b) < 0.01 ? fm(a) : fm(a) + '–' + fm(b); }
  /* "7 to 12 months" under a year, else "1 to 1¾ years", in quarters (shortest rounded to the nearest quarter, longest up). */
  function span(a, b) {
    if (b < 12) return Math.max(1, Math.floor(a)) + ' to ' + Math.max(1, Math.ceil(b)) + ' months';
    var qa = Math.max(0.25, Math.round(a / 3) / 4), qb = Math.ceil(b / 3) / 4;
    function y(x) { return x < 1 ? Math.round(x * 12) + ' months' : fm(x) + (x === 1 ? ' year' : ' years'); }
    return (qa < 1 ? y(qa) : fm(qa)) + ' to ' + y(qb);
  }

  var API = { monthsUntil: monthsUntil, getReady: getReady, setup: setup, build: build, fm: fm, range: range, span: span };
  root.HGTimeline = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
