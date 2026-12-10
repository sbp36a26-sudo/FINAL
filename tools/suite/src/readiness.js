/* Hotel AI guide: readiness logic for several ideas in one check (pure, no DOM). The rules, the questions and every verdict word are
   the live readiness check's own (tools/readiness-2-questions/src/content.js and logic.js, R2Content and R2Logic, loaded unchanged):
   each idea is scored exactly as the live tool would score one check with the same answers.
   Shared once: the ten must-haves (A); per idea: its own questions (T, keyed by question id, which is unique per idea).
   v0.3.0 (owner, 8 Dec 2026): the five "Is this an AI problem?" questions are no longer asked for catalogue ideas (they are known AI
   use cases). They sit at the end of the catalogue list, for an idea of the GM's own that the catalogue does not hold: r.own =
   { name, Q }. Added to the check, that idea is the id 'own' and is scored as the live tool scores "None of these fits" (use 'none',
   no tailored questions, best verdict "Almost ready") with its five answers. Question 1 Yes stops it, as in the live tool. */
(function (root) {
  var L = root.R2Logic, C = root.R2Content;
  var ORDER = { ready: 0, almost: 1, notready: 2, noinfo: 3 };

  var OWN = 'own';
  function blank() { return { uses: [], seeded: false, own: { name: '', Q: {} }, A: {}, T: {}, cur: '', kept: {} }; }
  function ownOf(r) { var o = r.own && typeof r.own === 'object' ? r.own : {}; return { name: typeof o.name === 'string' ? o.name : '', Q: o.Q && typeof o.Q === 'object' ? o.Q : {}, from: o.from === 'start' ? 'start' : '' }; }

  /* One idea as the live tool's record. */
  function rec(r, id) {
    if (id === OWN) return { Q: ownOf(r).Q, A: r.A || {}, By: {}, T: {}, TBy: {}, use: 'none', dept: '', cat: '' };
    return { Q: {}, A: r.A || {}, By: {}, T: r.T || {}, TBy: {}, use: id || '', dept: id ? id.split('-')[0] : '', cat: '' };
  }

  /* The own idea: question 1 answered Yes ("fixed rules can do it") stops it, as in the live tool. */
  function stopped(r) { return ownOf(r).Q.q1 === L.badAns('q1'); }
  /* v0.7.0 (owner, 10 Dec 2026): the five questions open the guide ("Is AI the answer?"), so an own idea joins by its name alone.
     Its Q holds the answers from the start when it came from there (from: 'start'), else it is empty and the idea is scored on
     the must-haves only. */
  function ownReady(r) { return !!ownOf(r).name.trim() && !stopped(r); }
  function ownMissing(r) { return ownOf(r).name.trim() ? [] : ['a name for your idea']; }

  /* The live tool's words for "None of these fits" and "step 2", said for an idea of the GM's own. */
  function ownWords(t) {
    return typeof t !== 'string' ? t : t
      .replace('No use case was chosen.', 'Your idea is not in the catalogue, so nothing was checked for a particular tool.')
      .replace('no use case was chosen: the must-haves are in place, but nothing was checked for a particular tool.', 'your idea is not in the catalogue: the must-haves are in place, but nothing was checked for a particular tool.')
      .replace(/Some step 2 answers/g, 'Some answers about your idea').replace(/Step 2 suggests/g, 'Your answers suggest')
      .replace(/ in step 2/g, ' about your idea').replace(/from step 2/g, 'about your idea');
  }
  function evalIdea(r, id, TQ) {
    var ev = L.evaluate(rec(r, id), TQ);
    if (id === OWN) { ev.own = true; ['box', 'reason', 'reasonShown', 'why', 'also'].forEach(function (k) { ev[k] = ownWords(ev[k]); }); }
    return ev;
  }
  /* A line for the idea card: the No answers about the own idea ('' for catalogue ideas). */
  function ownLine(ev) { return ev.own && ev.carried.length ? ownWords(C.ALSO_STEP2.replace('{list}', ev.carried.map(function (id) { return L.QBY[id].title + ': No'; }).join('; '))) : ''; }

  /* Hotel-wide readiness: the live rules on the must-haves only. */
  function hotel(r, TQ) { return L.evaluate(rec(r, ''), TQ); }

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
    if (id === OWN) return { n: 0, done: 0 };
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

  /* Step checks (by screen: r1 ideas, r3 must-haves). 3: every must-have answered ("Don't know yet" is an answer). */
  function missing(r, step) {
    if (step === 1) return r.uses.length ? [] : ['choose at least one idea'];
    if (step === 3) return L.MUST_IDS.filter(function (id) { return !L.A_OK[(r.A || {})[id]]; }).map(function (id) { return L.MUST[id].name; });
    return [];
  }

  /* What the profile keeps of a finished check. */
  function toProfile(r, TQ, now) {
    var h = hotel(r, TQ), per = {};
    r.uses.forEach(function (id) { var ev = evalIdea(r, id, TQ); per[id] = { level: ev.level, pct: ev.pct }; });
    return { uses: r.uses.slice(), own: r.uses.indexOf(OWN) >= 0 ? ownOf(r).name : '', hotel: h.level, perUse: per, at: now };
  }

  var API = { OWN: OWN, ownOf: ownOf, ownReady: ownReady, ownMissing: ownMissing, ownLine: ownLine, blank: blank, rec: rec, stopped: stopped, evalIdea: evalIdea, hotel: hotel, hotelActions: hotelActions, ideaActions: ideaActions,
    overview: overview, progress: progress, quadrantOf: quadrantOf, offStrategy: offStrategy, missing: missing, toProfile: toProfile, ORDER: ORDER };
  root.HGReady = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
