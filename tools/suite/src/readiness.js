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
  function blank() { return { uses: [], seeded: false, own: { name: '', Q: {} }, A: {}, T: {}, AI: {}, run: '', cur: '', kept: {} }; }

  /* v0.13.0 (team copy 18 Dec 2026, owner yes): the team's content edits, applied in the guide only (the shared content.js stays
     unchanged; the edits change the loaded objects). E is data/readiness-team.json.
     - Vendor questions leave the check: you need no vendor to answer it. A question in E.vendorq (55) or E.qedit.vextra (6) is taken
       out of TQ, so it is not scored, and becomes a question to ask vendors before you sign (VQ[use id]).
     - Reworded questions (txt), "desk" wording (repl), who answers (who, role by department, roleq).
     - Must-haves 1, 6 and 8 reworded; clearer names for 1, 3, 5 and 7.
     Returns { VQ, QLAB } (QLAB: question id -> who answers, for the plan). Runs once per loaded TQ. */
  var MUST_NAME = { m1: 'One person in charge, with time for it', m3: 'An agreed target to measure success', m5: 'Knowing which personal data it uses', m7: 'The data it needs, kept correct' };
  var WHOLAB = { gm: 'General manager', owner: 'Owner or head office', fin: 'Finance', it: 'IT' };
  function applyTeam(TQ, RC, E) {
    var QE = E.qedit, VQ = {}, QLAB = {};
    if (TQ.teamApplied) return TQ.teamApplied;
    function rp(t) { return QE.repl.reduce(function (x, ab) { return x.split(ab[0]).join(ab[1]); }, String(t || '')); }
    Object.keys(TQ.uses).forEach(function (id) {
      var u = TQ.uses[id], dept = id.split('-')[0]; VQ[id] = [];
      u.qs = u.qs.filter(function (q) {
        var v = E.vendorq[q.id];
        if (v) { VQ[id].push('Can you confirm in writing that ' + v.clause.replace(/^the tool/, 'your tool').replace(/^the assistant/, 'your assistant').replace(/^the agent/, 'your agent') + '?'); return false; }
        if (QE.vextra[q.id]) { VQ[id].push(QE.vextra[q.id]); return false; }
        var t = QE.txt[q.id] || {}; if (t.q) q.q = t.q; if (t.why) q.why = t.why; if (t.act) q.act = t.act;
        q.q = rp(q.q); q.why = rp(q.why); q.act = rp(q.act);
        if (QE.who[q.id]) q.who = QE.who[q.id];
        q.whoLabel = q.who === 'dept' ? (QE.roleq[q.id] || QE.role[dept] || 'Head of the department') : (WHOLAB[q.who] || q.whoLabel);
        QLAB[q.id] = q.whoLabel; return true;
      });
    });
    RC.MUSTS.forEach(function (m) { if (MUST_NAME[m.id]) m.name = MUST_NAME[m.id]; var x = QE.must[m.id] || {}; Object.keys(x).forEach(function (k) { m[k] = x[k]; }); });
    TQ.teamApplied = { VQ: VQ, QLAB: QLAB };
    return TQ.teamApplied;
  }

  /* v0.13.0 (team copy 18 Dec 2026, owner yes): with two or more ideas, the owner, the budget and the target (m1-m3) may be answered
     "Differs per AI idea" ('d'), which opens one answer per idea (r.AI[id][m]). Each idea is scored with its own answer; the hotel
     line takes the best one once every idea has an answer. */
  var DIFF = ['m1', 'm2', 'm3'];
  function isD(r, k) { return DIFF.indexOf(k) >= 0 && (r.A || {})[k] === 'd'; }
  function rFor(r, id) {
    var pi = (r.AI || {})[id] || {}, A = {}; Object.keys(r.A || {}).forEach(function (k) { A[k] = r.A[k]; });
    DIFF.forEach(function (k) { if (A[k] === 'd') { if (pi[k]) A[k] = pi[k]; else delete A[k]; } });
    var o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; }); o.A = A; return o;
  }
  function rHotel(r) {
    var A = {}; Object.keys(r.A || {}).forEach(function (k) { A[k] = r.A[k]; });
    DIFF.forEach(function (k) { if (A[k] !== 'd') return; var v = r.uses.map(function (id) { return ((r.AI || {})[id] || {})[k]; }); delete A[k];
      if (v.length && v.every(function (x) { return x; })) A[k] = v.indexOf('y') >= 0 ? 'y' : v.indexOf('pl') >= 0 ? 'pl' : 'n'; });
    var o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; }); o.A = A; return o;
  }
  function diffMissing(r, k) { return isD(r, k) && r.uses.some(function (id) { return !L.A_OK[((r.AI || {})[id] || {})[k]]; }); }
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
    var ev = L.evaluate(rec(rFor(r, id), id), TQ);
    if (id === OWN) { ev.own = true; ['box', 'reason', 'reasonShown', 'why', 'also'].forEach(function (k) { ev[k] = ownWords(ev[k]); }); }
    return ev;
  }
  /* A line for the idea card: the No answers about the own idea ('' for catalogue ideas). */
  function ownLine(ev) { return ev.own && ev.carried.length ? ownWords(C.ALSO_STEP2.replace('{list}', ev.carried.map(function (id) { return L.QBY[id].title + ': No'; }).join('; '))) : ''; }

  /* Hotel-wide readiness: the live rules on the must-haves only. */
  function hotel(r, TQ) { return L.evaluate(rec(rHotel(r), ''), TQ); }

  /* Open must-haves as tasks, once for the hotel: { key, who, name, state, text }. */
  function hotelActions(ev, r) { return L.open(ev).filter(function (a) { return a.must && !(r && isD(r, a.key)); }); }
  /* An idea's own open questions as tasks (must-haves left out: they are hotel-wide). */
  function ideaActions(ev, r) { return L.open(ev).filter(function (a) { return !a.must || (r && isD(r, a.key)); }); }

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
    if (step === 3) return L.MUST_IDS.filter(function (id) { return isD(r, id) ? diffMissing(r, id) : !L.A_OK[(r.A || {})[id]]; }).map(function (id) { return L.MUST[id].name; });
    return [];
  }

  /* What the profile keeps of a finished check. */
  function toProfile(r, TQ, now) {
    var h = hotel(r, TQ), per = {};
    r.uses.forEach(function (id) { var ev = evalIdea(r, id, TQ); per[id] = { level: ev.level, pct: ev.pct }; });
    return { uses: r.uses.slice(), own: r.uses.indexOf(OWN) >= 0 ? ownOf(r).name : '', hotel: h.level, perUse: per, at: now };
  }

  var API = { applyTeam: applyTeam, DIFF: DIFF, isD: isD, rFor: rFor, rHotel: rHotel, diffMissing: diffMissing, OWN: OWN, ownOf: ownOf, ownReady: ownReady, ownMissing: ownMissing, ownLine: ownLine, blank: blank, rec: rec, stopped: stopped, evalIdea: evalIdea, hotel: hotel, hotelActions: hotelActions, ideaActions: ideaActions,
    overview: overview, progress: progress, quadrantOf: quadrantOf, offStrategy: offStrategy, missing: missing, toProfile: toProfile, ORDER: ORDER };
  root.HGReady = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
