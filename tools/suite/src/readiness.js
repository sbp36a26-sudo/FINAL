/* Hotel AI guide: readiness logic for several ideas in one check (pure, no DOM). The rules, the questions and every verdict word are
   the live readiness check's own (tools/readiness-2-questions/src/content.js and logic.js, R2Content and R2Logic, loaded unchanged):
   each idea is scored exactly as the live tool would score one check with the same answers.
   Shared once: the five "Is this an AI problem?" answers (Q) and the ten must-haves (A); per idea: its own questions (T, keyed by
   question id, which is unique per idea). */
(function (root) {
  var L = root.R2Logic, C = root.R2Content;
  var ORDER = { ready: 0, almost: 1, notready: 2, noinfo: 3 };

  function blank() { return { uses: [], seeded: false, Q: {}, A: {}, T: {}, cur: '', kept: {}, goOn: false }; }

  /* One idea as the live tool's record. */
  function rec(r, id) { return { Q: r.Q || {}, A: r.A || {}, By: {}, T: r.T || {}, TBy: {}, use: id || '', dept: id ? id.split('-')[0] : '', cat: '' }; }

  /* Question 1 answered Yes ("fixed rules can do it"): the live tool stops there. Here the GM may go on (goOn); then no idea can
     reach the top verdict (DRAFT rule from the brief: continuing after a soft stop caps at "Almost ready"). */
  function stopped(r) { return (r.Q || {}).q1 === L.badAns('q1'); }

  function evalIdea(r, id, TQ) {
    var ev = L.evaluate(rec(r, id), TQ), cap = false;
    if (stopped(r) && ev.level === 'ready') { ev.level = 'almost'; cap = true; }
    ev.cap1 = cap || stopped(r);
    return ev;
  }

  /* Hotel-wide readiness: the live rules on the shared answers only (the must-haves and the five questions, no idea's questions). */
  function hotel(r, TQ) {
    var ev = L.evaluate(rec(r, ''), TQ);
    if (stopped(r) && ev.level === 'ready') ev.level = 'almost';
    return ev;
  }

  /* Open must-haves as tasks, once for the hotel: { key, who, name, state, text }. */
  function hotelActions(ev) { return L.open(ev).filter(function (a) { return a.must; }); }
  /* An idea's own open questions as tasks (must-haves left out: they are hotel-wide). */
  function ideaActions(ev) { return L.open(ev).filter(function (a) { return !a.must; }); }

  /* The overview: one row per idea, best verdict first, then the order chosen. */
  function overview(r, TQ) {
    return r.uses.map(function (id, i) { var ev = evalIdea(r, id, TQ); return { id: id, i: i, ev: ev }; })
      .sort(function (a, b) { return ORDER[a.ev.level] - ORDER[b.ev.level] || a.i - b.i; });
  }

  /* Answer counts for one idea's own questions: { n, done }. */
  function progress(r, id, TQ) {
    var qs = L.useQs(TQ, id), done = qs.filter(function (q) { return L.A_OK[(r.T || {})[q.id]]; }).length;
    return { n: qs.length, done: done };
  }

  /* Which strategy quadrant an idea sits in (config mapping), '' when it has none yet. */
  function quadrantOf(CFG, id) {
    var out = '';
    Object.keys(CFG.mapping).forEach(function (area) { Object.keys(CFG.mapping[area]).forEach(function (q) { if (CFG.mapping[area][q].indexOf(id) >= 0) out = q; }); });
    return out;
  }
  /* Off-strategy: the idea has a quadrant, the hotel has a target, and they differ. */
  function offStrategy(CFG, id, target) { var q = quadrantOf(CFG, id); return !!(q && target && q !== target) ? q : ''; }

  /* Step checks. 2: every one of the five questions answered; 3: every must-have answered ("Don't know yet" is an answer). */
  function missing(r, step) {
    if (step === 1) return r.uses.length ? [] : ['choose at least one idea'];
    if (step === 2) return L.QIDS.filter(function (id) { return !L.Q_OK[(r.Q || {})[id]]; }).map(function (id) { return L.QBY[id].title; });
    if (step === 3) return L.MUST_IDS.filter(function (id) { return !L.A_OK[(r.A || {})[id]]; }).map(function (id) { return L.MUST[id].name; });
    return [];
  }

  /* What the profile keeps of a finished check. */
  function toProfile(r, TQ, now) {
    var h = hotel(r, TQ), per = {};
    r.uses.forEach(function (id) { var ev = evalIdea(r, id, TQ); per[id] = { level: ev.level, pct: ev.pct }; });
    return { uses: r.uses.slice(), hotel: h.level, perUse: per, at: now };
  }

  var API = { blank: blank, rec: rec, stopped: stopped, evalIdea: evalIdea, hotel: hotel, hotelActions: hotelActions, ideaActions: ideaActions,
    overview: overview, progress: progress, quadrantOf: quadrantOf, offStrategy: offStrategy, missing: missing, toProfile: toProfile, ORDER: ORDER };
  root.HGReady = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
