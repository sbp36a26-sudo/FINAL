/* Hotel AI guide: implementation logic (pure, no DOM). Owner decisions 10–11 Dec 2026 (brief 7.0): a pool of vendors per use case,
   not a recommendation. Up to 2 best matches first, each resting on a checked fact with its link (today: on the hotel's PMS partner
   list), then every vendor for the use case A–Z. The vendor data is the central list (data/hotel-ai), shipped by build.mjs as VEND:
     VEND.v[id] = [name, kind, head office, ownership note, links]   VEND.u[use] = [[id, what, hotel, ai, proof], ...]
     VEND.pms[id] = { pms id: partner page }                        VEND.lists[pms id] = { name, url, checked } */
(function (root) {
  /* The PMS list a hotel's PMS is checked against: Protel on-premise and Protel Air share Planet's one marketplace. */
  function pmsKey(pms) { return pms || ''; }

  function card(VEND, row) {
    var v = VEND.v[row[0]] || ['', '', '', '', {}];
    return { id: row[0], name: v[0], kind: v[1], hq: v[2], owner: v[3], links: v[4] || {}, what: row[1], hotel: row[2], ai: row[3], proof: row[4], pms: VEND.pms[row[0]] || {} };
  }
  function byName(a, b) { return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }); }

  /* Every vendor listed for a use case, A–Z. */
  function pool(VEND, use) { return (VEND.u[use] || []).map(function (r) { return card(VEND, r); }).sort(byName); }

  /* How many of the hotel's chosen use cases a vendor is listed under. */
  function coverage(VEND, id, uses) { return uses.filter(function (u) { return (VEND.u[u] || []).some(function (r) { return r[0] === id; }); }).length; }

  /* Up to 2 best matches for a use case. why: 'ok' | 'nopms' (no PMS named) | 'nolist' (the PMS publishes no partner list) |
     'notread' (its list is not read into the data yet) | 'none' (none of this use case's vendors is on it) |
     'partial' (none found, but only part of the list could be read). */
  function best(VEND, use, pms, uses) {
    var k = pmsKey(pms), out = { list: [], why: '', pms: k, list_: VEND.lists[k] || null };
    if (!k || k === 'other' || k === 'none') { out.why = 'nopms'; return out; }
    if (!VEND.lists[k]) { out.why = 'nolist'; return out; }
    var read = VEND.lists[k].read != null ? VEND.lists[k].read : Object.keys(VEND.pms).some(function (id) { return VEND.pms[id][k]; }) ? 1 : 0;
    if (!read) { out.why = 'notread'; return out; }
    var cand = pool(VEND, use).filter(function (c) { return c.pms[k]; });
    if (!cand.length) { out.why = read === 2 ? 'partial' : 'none'; return out; }
    cand.forEach(function (c) { c.cover = coverage(VEND, c.id, uses || [use]); });
    cand.sort(function (a, b) {
      return (b.hotel ? 1 : 0) - (a.hotel ? 1 : 0) || (b.ai === 1 ? 1 : 0) - (a.ai === 1 ? 1 : 0) || (b.kind !== 'g' ? 1 : 0) - (a.kind !== 'g' ? 1 : 0) || b.cover - a.cover || byName(a, b);
    });
    out.list = cand.slice(0, 2); out.why = 'ok';
    return out;
  }
  /* The reasons shown under a best match, in words. */
  function bestWhy(c, VEND, pms) {
    var l = VEND.lists[pms], w = ['On the ' + (l ? l.name : 'PMS') + ' partner list'];
    if (c.hotel) w.push('names a European hotel');
    if (c.ai === 1) w.push('its page says AI');
    if (c.cover > 1) w.push('listed under ' + c.cover + ' of your use cases');
    return w;
  }

  /* The GM's filters: f = { hotel: hotel software only, eu: named a European hotel, pms: on my PMS's partner list }. */
  function filter(list, f, pms) {
    f = f || {};
    return list.filter(function (c) { return (!f.hotel || c.kind === 'h' || c.kind === 's') && (!f.eu || !!c.hotel) && (!f.pms || !!c.pms[pmsKey(pms)]); });
  }

  /* Vendors listed under 2 or more of the chosen use cases, A–Z: [{ id, name, uses: [...] }]. */
  function several(VEND, uses) {
    var m = {};
    uses.forEach(function (u) { (VEND.u[u] || []).forEach(function (r) { (m[r[0]] = m[r[0]] || []).push(u); }); });
    return Object.keys(m).filter(function (id) { return m[id].length > 1; }).map(function (id) { return { id: id, name: VEND.v[id][0], kind: VEND.v[id][1], links: VEND.v[id][4], uses: m[id] }; }).sort(byName);
  }

  /* The 90-day plan (brief 7.8, owner 7.0). x = { uses: [{ id, name, level, acts: [text], kpi: [..] }], hotelActs: [text],
     short: { use: [vendor names] }, pick: { use: vendor name }, maxPilots }. Returns { prepare, pilot, review, next }: tasks
     { t: text, u: use name or '' }. Ready ideas pilot first; at most maxPilots pilots at once; the rest are "next round". */
  function plan(x) {
    var ORDER = { ready: 0, almost: 1, notready: 2, noinfo: 3, '': 1 };
    var uses = x.uses.slice().sort(function (a, b) { return (ORDER[a.level || ''] - ORDER[b.level || '']); });
    var pilots = uses.filter(function (u) { return u.level !== 'notready' && u.level !== 'noinfo'; }).slice(0, x.maxPilots || 2);
    var pIds = pilots.map(function (u) { return u.id; });
    var P = [], L = [], R = [];
    x.hotelActs.forEach(function (t) { P.push({ t: t, u: '' }); });
    uses.forEach(function (u) {
      u.acts.slice(0, 3).forEach(function (t) { P.push({ t: t, u: u.name }); });
      var sh = x.short[u.id] || [], pk = x.pick[u.id];
      if (pk) P.push({ t: 'Sign a contract with ' + pk + ' for a pilot, with a way to stop and to take your data back.', u: u.name });
      else if (sh.length) P.push({ t: 'Ask ' + sh.join(', ') + ' your questions (Shortlist step) and choose one for the pilot.', u: u.name });
      else P.push({ t: 'Shortlist 2 or 3 vendors and ask them your questions.', u: u.name });
      P.push({ t: 'Measure today, before the pilot: ' + (u.kpi.length ? u.kpi.join('; ') : 'agree 1 or 2 measures with the vendor') + '.', u: u.name });
      P.push({ t: 'Name one person who owns the tool and its results.', u: u.name });
    });
    pilots.forEach(function (u) {
      var who = x.pick[u.id] ? x.pick[u.id] + ': ' : '';
      L.push({ t: who + 'Start with one team, shift or channel. Train the staff who use it.', u: u.name });
      L.push({ t: 'Staff check what the tool does before it counts. If it acts on its own, set its limits and test the off switch.', u: u.name });
      L.push({ t: 'Track the measures every week.', u: u.name });
      L.push({ t: 'Add the tool to your AI inventory: what it does, who owns it, what data it uses.', u: u.name });
      R.push({ t: 'Use it in full. Compare the measures with today\'s. Ask staff what works.', u: u.name });
      R.push({ t: 'Decide: go, adjust or stop.', u: u.name });
    });
    var next = uses.filter(function (u) { return pIds.indexOf(u.id) < 0; }).map(function (u) {
      return { u: u.name, why: u.level === 'notready' || u.level === 'noinfo' ? 'its readiness is not there yet: finish its actions first' : 'at most ' + (x.maxPilots || 2) + ' pilots at once' };
    });
    if (uses.length) R.push({ t: next.length ? 'Choose the next use case from the "next round" list.' : 'Choose your next use case: back to the strategy or the catalogue.', u: 'After the 90 days' });
    return { prepare: P, pilot: L, review: R, next: next, pilots: pIds };
  }

  /* Plan tasks grouped by idea, in order of first appearance: [{ u, t: [texts] }] ('' = the whole hotel). */
  function group(list) {
    var out = [], at = {};
    list.forEach(function (x) { if (!(x.u in at)) { at[x.u] = out.length; out.push({ u: x.u, t: [] }); } out[at[x.u]].t.push(x.t); });
    return out;
  }

  var API = { group: group, pool: pool, best: best, bestWhy: bestWhy, filter: filter, several: several, coverage: coverage, plan: plan, pmsKey: pmsKey };
  root.HGImpl = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
