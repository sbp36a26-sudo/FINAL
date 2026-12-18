/* Hotel AI guide: strategy logic. Pure functions, no DOM: scoring, quadrants, the plain reason, recommended use cases, step checks
   and the shared-profile mapping. Every number comes from config.js (HG_CFG). Loaded in the page and in the node tests. */
(function (root) {
  var QUADS = ['explore', 'automate', 'integrate', 'orchestrate'];

  function own(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function label(list, id) { for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1]; return ''; }
  function stop(C, i) { return typeof i === 'number' && i >= 0 && i < C.stopValues.length ? C.stopValues[i] : null; }

  /* The empty answer set. */
  function blank() {
    return { name: '', roomCount: '', rooms: '', cls: '', location: '', country: '', fnb: '', spa: '', structure: '', role: '', roleOther: '',
      service: '', rank: [], rankSet: false, depts: [], pms: '', pmsOther: '', systems: [], connSys: [], connNone: false, connSet: false, connected: '', tools: {}, otherArea: '', ambition: {}, conn: null,
      insideUse: '', insideAreas: [], insideOn: '', chatUse: '', chatAcc: '', others: [] };
  }

  /* v0.5.0: the exact number of rooms (1 to roomsMax) and its bucket ('' when not a whole number in range). */
  function roomCount(C, v) { var n = typeof v === 'number' ? v : (/^\s*\d+\s*$/.test(String(v == null ? '' : v)) ? parseInt(v, 10) : NaN); return n >= 1 && n <= C.roomsMax ? n : null; }
  function roomBucket(C, v) {
    var n = roomCount(C, v); if (n == null) return '';
    for (var i = 0; i < C.roomLimits.length; i++) if (n <= C.roomLimits[i]) return C.rooms[i][0];
    return C.rooms[C.rooms.length - 1][0];
  }
  /* The PMS as the GM named it: an "Other" PMS by its typed name. */
  function pmsName(C, a) { return a.pms === 'other' ? (String(a.pmsOther || '').trim() || 'Other PMS') : label(C.pms, a.pms); }
  /* v0.5.0: answers saved before the catalogue's areas and departments are turned round once (revenue and marketing become
     Commercial; Sales & events and Marketing become Sales & Marketing; Finance becomes Finance & Accounting). Idempotent. */
  function migrate(C, a) {
    if (!a || typeof a !== 'object') return a;
    var A = C.oldAreas, D = C.oldDepts, isArea = function (x) { return !!label(C.areas, x); };
    if (Array.isArray(a.rank) && a.rank.some(function (x) { return !isArea(x); })) {
      var r = []; a.rank.forEach(function (x) { var y = isArea(x) ? x : A[x]; if (y && r.indexOf(y) < 0) r.push(y); });
      a.rank = r.length === C.areas.length ? r : [];
      if (!a.rank.length) a.rankSet = false;
    }
    if (a.ambition && typeof a.ambition === 'object' && Object.keys(a.ambition).some(function (x) { return !isArea(x); })) {
      var m = {}; Object.keys(a.ambition).forEach(function (x) { var y = isArea(x) ? x : A[x]; if (y && (m[y] == null || x === 'revenue')) m[y] = a.ambition[x]; });
      a.ambition = m;
    }
    if (a.otherArea && !isArea(a.otherArea)) a.otherArea = A[a.otherArea] || '';
    if (Array.isArray(a.depts)) { var d = []; a.depts.forEach(function (x) { var y = label(C.departments, x) ? x : D[x]; if (y && d.indexOf(y) < 0) d.push(y); }); a.depts = d; }
    if (Array.isArray(a.systems)) a.systems = a.systems.filter(function (x) { return !!label(C.systems, x); });
    if (a.roomCount == null) a.roomCount = '';
    if (a.pmsOther == null) a.pmsOther = '';
    /* v0.12.0: three AI questions. An old "Other" tool becomes the first own tool (name asked again); a ticked ChatGPT answers
       "General AI assistants: Yes" (whose accounts asked again). Idempotent. */
    if (!Array.isArray(a.others)) a.others = [];
    if (!Array.isArray(a.insideAreas)) a.insideAreas = [];
    ['insideUse', 'insideOn', 'chatUse', 'chatAcc'].forEach(function (k) { if (typeof a[k] !== 'string') a[k] = ''; });
    if (a.tools && own(a.tools, 'other')) { if (a.others.length < C.ownToolsMax) a.others.push({ name: '', area: isArea(a.otherArea) ? a.otherArea : '', rate: a.tools.other === 'works' || a.tools.other === 'not' ? a.tools.other : '' }); delete a.tools.other; a.otherArea = ''; }
    if (a.tools && own(a.tools, 'chatgpt') && !a.chatUse) a.chatUse = 'yes';
    if (a.tools && own(a.tools, 'inside') && !a.insideUse) a.insideUse = 'yes';
    if (!Array.isArray(a.connSys)) a.connSys = []; if (typeof a.connNone !== 'boolean') a.connNone = false; if (typeof a.connSet !== 'boolean') a.connSet = false;
    return a;
  }

  /* v0.6.0: how connected the hotel is today, from question 14 (which of the systems ticked in question 13 pass data on by
     themselves). Before the GM answers it, an older None / Some / Most answer counts; with no systems ticked it is None. */
  function connSysOf(a) { var sys = arr(a.systems); return arr(a.connSys).filter(function (x) { return sys.indexOf(x) >= 0; }); }
  /* v0.12.0 (owner yes, 18 Dec 2026): a ticked system not switched on counts as not connected, so the answer is never missing.
     An older None / Some / Most answer (or one from the profile) still counts while no system is switched on and question 6 was
     never touched. */
  function connectedOf(C, a) {
    var sys = arr(a.systems), cs = connSysOf(a);
    if (cs.length) return cs.length / sys.length > C.connMost ? 'most' : 'some';
    if (!a.connSet && label(C.connected, a.connected)) return a.connected;
    return 'none';
  }


  function quadrant(C, agency, conn) {
    var decide = agency >= C.cut, inter = conn >= C.cut;
    return inter ? (decide ? 'orchestrate' : 'integrate') : (decide ? 'automate' : 'explore');
  }

  function pmsOpen(C, id) { for (var i = 0; i < C.pms.length; i++) if (C.pms[i][0] === id) return !!C.pms[i][2]; return false; }
  function toolAgency(C, id) { for (var i = 0; i < C.aiTools.length; i++) if (C.aiTools[i][0] === id) return C.aiTools[i][2]; return 0; }
  /* The area a tool belongs to: from config, or for "Other" the area the GM picked ('' while not picked). */
  function toolArea(C, a, id) { for (var i = 0; i < C.aiTools.length; i++) if (C.aiTools[i][0] === id) return C.aiTools[i][3] || (a && label(C.areas, a.otherArea) ? a.otherArea : ''); return ''; }
  function rankOf(C, a) { var r = arr(a.rank).filter(function (x) { return !!label(C.areas, x); }); return r.length === C.areas.length ? r : C.areas.map(function (x) { return x[0]; }); }

  /* Both axes 0-100. Returns { today:{agency,conn,q}, target:{agency,conn,q}, parts } (parts explain each number). */
  function score(C, a) {
    var rank = rankOf(C, a), num = 0, den = 0, per = [];
    rank.forEach(function (area, i) { var w = C.rankWeights[i] || 0, v = stop(C, a.ambition && a.ambition[area]); per.push({ area: area, w: w, v: v }); if (v != null) { num += w * v; den += w; } });
    var tAg = den ? Math.round(num / den) : 0;
    var tCo = stop(C, a.conn); if (tCo == null) tCo = 0;
    var cn = connectedOf(C, a), base = own(C.connToday, cn) ? C.connToday[cn] : 0, bonus = pmsOpen(C, a.pms) ? C.openApiBonus : 0;
    var dCo = Math.min(100, base + bonus);
    /* v0.4.0: each area at its best working tool (0 with none), then the plain average of the areas. A tool that works can
       raise its area, never lower anything; AI in one area only keeps the hotel low overall. */
    var best = {}, used = [];
    C.areas.forEach(function (x) { best[x[0]] = 0; });
    function up(id, ar, v) { if (!label(C.areas, ar)) return; used.push({ id: id, v: v, area: ar }); if (v > best[ar]) best[ar] = v; }
    /* v0.12.0: only "In daily use" counts. AI inside your software counts in each area ticked; own tools in their own area. */
    Object.keys(a.tools || {}).forEach(function (id) {
      var r = a.tools[id], w = r === 'works' ? 1 : r === 'not' ? C.notReallyWeight : 0;
      if (!label(C.aiTools, id) || !(w > 0)) return;
      if (id === 'inside') { if (a.insideUse === 'yes') arr(a.insideAreas).forEach(function (ar) { up(id, ar, w * toolAgency(C, id)); }); return; }
      if (id === 'chatgpt' && a.chatUse !== 'yes') return;
      up(id, toolArea(C, a, id), w * toolAgency(C, id));
    });
    arr(a.others).forEach(function (o, k) { var w = o && o.rate === 'works' ? 1 : o && o.rate === 'not' ? C.notReallyWeight : 0; if (w > 0) up('own' + k, o.area, w * C.ownToolAgency); });
    var sum = 0; C.areas.forEach(function (x) { sum += best[x[0]]; });
    var dAg = Math.round(sum / C.areas.length);
    return {
      today: { agency: dAg, conn: dCo, q: quadrant(C, dAg, dCo) },
      target: { agency: tAg, conn: tCo, q: quadrant(C, tAg, tCo) },
      parts: { per: per, base: base, bonus: bonus, used: used, areas: best }
    };
  }

  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function list(xs) { return xs.length <= 1 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; }

  /* One plain-language reason for the headline. */
  function reason(C, a, S) {
    var rank = rankOf(C, a), out = [];
    out.push(S.today.conn >= C.cut ? 'Your systems already talk to each other.' : 'Your systems mostly work on their own today.');
    var acting = rank.filter(function (r) { var v = a.ambition && a.ambition[r]; return typeof v === 'number' && v >= 2; }).slice(0, 2).map(function (r) { return shortArea(C, r); });
    var top = rank.slice(0, 2).map(function (r) { return shortArea(C, r); });
    var ag = S.target.agency >= C.cut
      ? 'You want AI to act on its own' + (acting.length ? ' in ' + list(acting) : '')
      : 'You want AI to suggest while your team decides' + (top.length ? ', starting with ' + list(top) : '');
    var co = S.target.conn >= C.cut ? (S.today.conn >= C.cut ? '' : ' You also want your tools to share data.') : ' You want your tools to keep working one task at a time.';
    out.push(ag + '.' + co + ' So your target is ' + C.quadrants[S.target.q].name + '.');
    return out.join(' ');
  }
  function shortArea(C, id) { return lower(label(C.areas, id)); }
  var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

  /* "How we placed you": one line per score. */
  function placement(C, a, S) {
    var P = S.parts, rank = rankOf(C, a), L = [];
    L.push({ k: 'Target: how much AI decides', v: S.target.agency, t: 'Your ' + WORDS[C.areas.length] + ' ambition answers, weighted by your ranking: the area ranked 1st (' + lower(label(C.areas, rank[0])) + ') counts ' + C.rankWeights[0] + ' times, the 4th once.' });
    L.push({ k: 'Target: how connected', v: S.target.conn, t: 'Your answer to the allergy note: "' + (C.connStops[a.conn] || 'not answered') + '".' });
    var pms = pmsName(C, a);
    L.push({ k: 'Today: how connected', v: S.today.conn, t: connLine(C, a, P.base) + (P.bonus ? ', plus ' + P.bonus + ' because ' + pms + ' has an open interface' : '') + '.' });
    L.push({ k: 'Today: how much AI decides', v: S.today.agency, t: P.used.length ? 'The average of your ' + WORDS[C.areas.length] + ' areas, each at its most capable AI tool in daily use (0 where none is): ' + C.areas.map(function (x) { return shortArea(C, x[0]) + ' ' + Math.round(P.areas[x[0]]); }).join(', ') + '.' : 'No AI tool is in daily use yet, so this starts at 0.' });
    return L;
  }

  function connLine(C, a, base) {
    var cn = connectedOf(C, a), sys = arr(a.systems), cs = connSysOf(a);
    if (!cn) return 'Connection not answered (0)';
    if (a.connSet && sys.length) return cs.length + ' of your ' + sys.length + ' other systems pass data on by themselves: "' + label(C.connected, cn) + '" (' + base + ')';
    if (!sys.length && !label(C.connected, a.connected)) return 'No other systems ticked, so nothing is connected yet (' + base + ')';
    return '"' + label(C.connected, cn) + '" of your systems connected (' + base + ')';
  }

  function matches(ids, uid) { return ids.some(function (p) { return p === uid || uid.indexOf(p + '-') === 0; }); }
  function deptHit(C, a, uid) { return arr(a.depts).some(function (d) { return matches([d], uid); }); }
  function serviceHit(C, a, uid) { return (a.service === 'self' && C.guestBots.indexOf(uid) >= 0) || (a.service === 'high-touch' && C.staffTime.indexOf(uid) >= 0); }
  function allowed(C, a, uid) {
    if (a.fnb === 'no' && matches(C.needsRestaurant, uid)) return false;
    if (a.spa === 'no' && matches(C.needsSpa, uid)) return false;
    return true;
  }

  /* Recommended use cases (3-5) from the target quadrant: 2 from each of the top-2 pain areas, 1 from the 3rd; a pick the hotel
     cannot use passes to the next area. Within an area, use cases of a ticked department and those the service promise favours
     come first. Returns [{ id, area, loop }]. */
  function recommend(C, a, q) {
    var rank = rankOf(C, a), out = [], carry = 0;
    rank.forEach(function (area, i) {
      var want = (C.pick[i] || 0) + carry;
      /* v0.12.0 (owner yes, 18 Dec 2026): each area takes ideas from its own quadrant (its own level and the connectivity target);
         q (the overall target) only stands in while the area's level is not answered. */
      var lv = stop(C, a.ambition && a.ambition[area]), tc = stop(C, a.conn), aq = lv == null ? q : quadrant(C, lv, tc == null ? 0 : tc);
      var cand = ((C.mapping[area] || {})[aq] || []).filter(function (u) { return allowed(C, a, u); });
      cand = cand.map(function (u, j) { return { u: u, j: j, s: (deptHit(C, a, u) ? 2 : 0) + (serviceHit(C, a, u) ? 1 : 0) }; })
        .sort(function (x, y) { return y.s - x.s || x.j - y.j; }).map(function (x) { return x.u; });
      var got = cand.slice(0, want);
      got.forEach(function (u) { out.push({ id: u, area: area, q: aq, rank: i, loop: a.service === 'high-touch' && C.guestBots.indexOf(u) >= 0 }); });
      carry = want - got.length;
    });
    return out;
  }

  function roleOptions(C, structure) {
    var ids = C.rolesByStructure[structure] || C.roles.map(function (r) { return r[0]; });
    return C.roles.filter(function (r) { return ids.indexOf(r[0]) >= 0; });
  }

  /* What is still missing on a step (1-5). Empty list = the step is complete. */
  /* v0.12.0 (team copy, owner yes): steps 1 What matters, 2 Systems, 3 AI you use, 4 Ambition, 5 About your hotel (last). */
  function missing(C, a, step) {
    var m = [];
    if (step === 1) { if (!a.service) m.push('service'); if (!a.rankSet) m.push('confirm the order of the areas'); }
    if (step === 2) { if (!a.pms) m.push('PMS'); else if (a.pms === 'other' && !String(a.pmsOther || '').trim()) m.push('the name of your PMS'); }
    if (step === 3) {
      if (!a.insideUse) m.push('AI inside your software');
      else if (a.insideUse === 'yes') { if (!arr(a.insideAreas).length) m.push('which areas'); if (a.tools.inside !== 'works' && a.tools.inside !== 'not') m.push('whether it is used'); if (!a.insideOn) m.push('whether someone switched it on'); }
      if (!a.chatUse) m.push('general AI assistants');
      else if (a.chatUse === 'yes') { if (!a.chatAcc) m.push('whose accounts'); if (a.tools.chatgpt !== 'works' && a.tools.chatgpt !== 'not') m.push('whether assistants are used'); }
      C.jobTools.forEach(function (id) { if (own(a.tools, id) && a.tools[id] !== 'works' && a.tools[id] !== 'not') m.push(label(C.aiTools, id) + ': used or not'); });
      arr(a.others).forEach(function (o, i) { if (!String(o.name || '').trim() || !label(C.areas, o.area) || (o.rate !== 'works' && o.rate !== 'not')) m.push('other tool ' + (i + 1)); });
    }
    if (step === 4) { rankOf(C, a).forEach(function (r) { if (stop(C, a.ambition && a.ambition[r]) == null) m.push(label(C.areas, r)); }); if (stop(C, a.conn) == null) m.push('how connected'); }
    if (step === 5) {
      if (!a.fnb) m.push('restaurant or bar'); if (!a.spa) m.push('spa'); if (!a.structure) m.push('how your hotel is run');
      if (!a.rooms) m.push('number of rooms'); if (!a.cls) m.push('class'); if (!a.location) m.push('location'); if (!own(C.countries, a.country)) m.push('country');
      if (!a.role || !roleOptions(C, a.structure).some(function (r) { return r[0] === a.role; })) m.push('your role');
    }
    return m;
  }

  /* ---------- v0.12.0 results texts (team copy 16 Dec 2026, owner yes) ---------- */
  var ORD = ['1st', '2nd', '3rd', '4th'];
  function isShadow(a) { return a.chatUse === 'yes' && (a.chatAcc === 'personal' || a.chatAcc === 'both'); }
  /* The AI in daily use in one area, by name. */
  function toolsIn(C, a, r) {
    var out = [];
    C.aiTools.forEach(function (t) {
      if (!a.tools || a.tools[t[0]] !== 'works') return;
      if (t[0] === 'inside') { if (a.insideUse === 'yes' && arr(a.insideAreas).indexOf(r) >= 0) out.push('AI features in your software'); }
      else if (t[0] === 'chatgpt') { if (a.chatUse === 'yes' && t[3] === r) out.push('general AI assistants'); }
      else if (t[3] === r) out.push(lower(t[1]));
    });
    arr(a.others).forEach(function (o) { if (o.rate === 'works' && o.area === r && String(o.name || '').trim()) out.push(String(o.name).trim()); });
    return out;
  }
  /* "Why, and what it means for you" for one area (i: its rank). */
  function areaWhy(C, a, r, i) {
    var v = a.ambition[r], out = [], cn = connectedOf(C, a), sys = arr(a.systems), cs = connSysOf(a), now = toolsIn(C, a, r);
    out.push(C.scenarios[r] + ' ' + C.scenarioLevels[r][v]);
    var wsum = C.rankWeights.reduce(function (x, y) { return x + y; }, 0);
    out.push('Ranked ' + ORD[i] + ', so it makes up ' + Math.round(C.rankWeights[i] / wsum * 100) + '% of your target for how much AI decides.');
    out.push(now.length ? 'In daily use here today: ' + list(now) + '.' : 'No AI tool is in daily use here yet.');
    if (r === 'guest' && a.service === 'high-touch') out.push(v >= 2 ? 'Your guests expect a person who knows them. If AI answers guests on its own, keep it to routine requests and hand everything else to a person.' : 'Your guests expect a person who knows them: a person stays in front of the guest, and AI works behind the scenes.');
    if (r === 'guest' && a.service === 'self') out.push(v <= 1 ? 'Your guests like to do things themselves, so they may welcome AI that answers routine requests directly. A higher level could suit you here.' : 'Your guests like to do things themselves, which suits AI that handles routine requests.');
    if (v >= 2 && cn !== 'most') out.push('AI that acts on its own needs the right data: today ' + (sys.length ? cs.length + ' of your ' + sys.length + ' other systems pass data on by themselves' : 'your other systems pass no data on by themselves') + '.');
    if (r === 'guest' && v >= 2 && (a.structure === 'management-company' || a.structure === 'franchise')) out.push('Guest-facing AI that acts on its own may need approval from your brand or management company.');
    return out;
  }
  function connWhy(C, a, sc) {
    var sys = arr(a.systems), cs = connSysOf(a), out = [C.connText[a.conn]];
    out.push('Today: ' + (sys.length ? cs.length + ' of your ' + sys.length + ' other systems pass data to ' + (a.pms === 'none' ? 'another system' : 'your PMS') + ' by themselves' : 'no other systems ticked') + (sc.parts.bonus ? '; your PMS has an open interface, which makes new links easier' : '') + '.');
    if (a.conn === 3) out.push(C.cdpNote);
    return out;
  }
  /* AI already running that belongs in the AI Register. */
  function registerList(C, a) {
    var R = C.register, out = [];
    if (isShadow(a)) out.push(R.shadow);
    if (a.insideUse === 'yes' && a.insideOn === 'no') out.push(R.switchedOn);
    if (a.insideUse === 'unsure') out.push(R.unsure);
    arr(a.others).forEach(function (o) { if (String(o.name || '').trim()) out.push(String(o.name).trim() + R.own); });
    return out;
  }
  /* Today and the target on opposite corners of the map: the quadrant to aim for first (the line with the bigger gap). '' otherwise. */
  function firstStep(sc) {
    var diag = { explore: 'orchestrate', orchestrate: 'explore' };
    if (diag[sc.today.q] !== sc.target.q) return '';
    return sc.target.agency - sc.today.agency >= sc.target.conn - sc.today.conn ? 'automate' : 'integrate';
  }

  /* ---------- Shared hotel profile (localStorage 'hftp-hotel-profile-v1', see tools/hub/CONTRACTS.md) ---------- */
  var FROM_MODEL = { owned: 'owner-operated', managed: 'management-company', franchised: 'franchise' };
  var FROM_TYPE = { independent: 'owner-operated', managed: 'management-company' }; // 'group' is asked again
  var TO_TYPE = { 'owner-operated': 'independent', 'management-company': 'managed', franchise: 'managed', 'soft-brand-consortium': 'independent' };
  var TO_MODEL = { 'owner-operated': 'owned', 'management-company': 'managed', franchise: 'franchised' };

  /* The operating structure of an older profile: structure, else model, else type. '' when it has to be asked again. */
  function structureOf(p) {
    if (!p || typeof p !== 'object') return '';
    if (typeof p.structure === 'string' && TO_TYPE[p.structure]) return p.structure;
    if (own(FROM_MODEL, p.model)) return FROM_MODEL[p.model];
    if (own(FROM_TYPE, p.type)) return FROM_TYPE[p.type];
    return '';
  }

  /* Answers prefilled from a profile: only fields the profile holds, only into empty answers. Returns the list of fields filled. */
  function adopt(C, a, p) {
    var filled = [];
    if (!p || typeof p !== 'object') return filled;
    function put(k, v, ok) { if (ok && (a[k] === '' || a[k] == null || (Array.isArray(a[k]) && !a[k].length))) { a[k] = v; filled.push(k); } }
    put('name', String(p.name || '').slice(0, 80), typeof p.name === 'string' && p.name);
    put('country', p.country, own(C.countries, p.country));
    put('structure', structureOf(p), !!structureOf(p));
    put('role', p.role, typeof p.role === 'string' && !!label(C.roles, p.role));
    if (a.role === 'other') put('roleOther', String(p.roleOther || '').slice(0, C.roleOtherMax), typeof p.roleOther === 'string' && p.roleOther);
    if (roomCount(C, p.roomCount) != null && a.roomCount === '' && !a.rooms) { a.roomCount = roomCount(C, p.roomCount); a.rooms = roomBucket(C, a.roomCount); filled.push('rooms'); }
    else put('rooms', p.rooms, !!label(C.rooms, p.rooms));
    put('cls', p['class'], !!label(C.classes, p['class']));
    put('location', p.location, !!label(C.locations, p.location));
    put('fnb', p.fnb, p.fnb === 'yes' || p.fnb === 'no');
    put('spa', p.spa, p.spa === 'yes' || p.spa === 'no');
    put('pms', p.pms, !!label(C.pms, p.pms));
    if (a.pms === 'other') put('pmsOther', String(p.pmsOther || '').slice(0, C.pmsOtherMax), typeof p.pmsOther === 'string' && p.pmsOther);
    put('systems', arr(p.systems).filter(function (s) { return !!label(C.systems, s); }), arr(p.systems).length > 0);
    put('connected', p.connected, !!label(C.connected, p.connected));
    if (Array.isArray(p.connectedSystems) && !a.connSet) { var pc = p.connectedSystems.filter(function (x) { return arr(a.systems).indexOf(x) >= 0; }); if (pc.length || p.connectedNone) { a.connSys = pc; a.connNone = !pc.length; a.connSet = true; filled.push('connSys'); } }
    var t = null;
    if (p.aiTools && typeof p.aiTools === 'object' && !Object.keys(a.tools || {}).length) {
      t = {}; Object.keys(p.aiTools).forEach(function (k) { if (label(C.aiTools, k) && (p.aiTools[k] === 'works' || p.aiTools[k] === 'not')) t[k] = p.aiTools[k]; });
      if (Object.keys(t).length) { a.tools = t; filled.push('tools'); if (t.chatgpt && !a.chatUse) a.chatUse = 'yes'; if (t.inside && !a.insideUse) { a.insideUse = 'yes'; a.insideAreas = arr(p.strategy && p.strategy.insideAreas).filter(function (x) { return !!label(C.areas, x); }); } }
    }
    var oa = p.strategy && (label(C.areas, p.strategy.otherToolArea) ? p.strategy.otherToolArea : C.oldAreas[p.strategy.otherToolArea]);
    if (t && t.other && oa) put('otherArea', oa, true);
    return filled;
  }

  /* The profile after a finished strategy: merges into the stored object, keeps every field other tools own. type and model (read
     by the live readiness check and the AI Register) are written only when empty. */
  function toProfile(C, prev, a, S, recs, now) {
    var p = {}; if (prev && typeof prev === 'object') Object.keys(prev).forEach(function (k) { p[k] = prev[k]; });
    if (a.name) p.name = a.name;
    p.country = a.country; p.structure = a.structure; p.role = a.role;
    if (a.role === 'other' && a.roleOther) p.roleOther = a.roleOther; else delete p.roleOther;
    p.rooms = a.rooms; if (roomCount(C, a.roomCount) != null) p.roomCount = roomCount(C, a.roomCount); p['class'] = a.cls; p.location = a.location; p.fnb = a.fnb; p.spa = a.spa;
    p.pms = a.pms; if (a.pms === 'other' && a.pmsOther) p.pmsOther = a.pmsOther; else delete p.pmsOther; p.systems = arr(a.systems).slice(); p.connected = connectedOf(C, a); if (a.connSet) { p.connectedSystems = connSysOf(a); p.connectedNone = !connSysOf(a).length; }
    p.aiTools = {}; Object.keys(a.tools || {}).forEach(function (k) { p.aiTools[k] = a.tools[k]; });
    if (!p.type && TO_TYPE[a.structure]) p.type = TO_TYPE[a.structure];
    if (!p.model && TO_MODEL[a.structure]) p.model = TO_MODEL[a.structure];
    p.strategy = { service: a.service, otherToolArea: '', insideUse: a.insideUse, insideAreas: arr(a.insideAreas).slice(), insideOn: a.insideOn, chatUse: a.chatUse, chatAccounts: a.chatAcc, ownTools: arr(a.others).map(function (o) { return { name: o.name, area: o.area, use: o.rate }; }), pain: rankOf(C, a), departments: arr(a.depts).slice(), ambition: Object.assign({}, a.ambition), connectivity: a.conn,
      today: { agency: S.today.agency, conn: S.today.conn, quadrant: S.today.q }, target: { agency: S.target.agency, conn: S.target.conn, quadrant: S.target.q },
      recommended: recs.map(function (r) { return r.id; }), at: now };
    p.updatedAt = now; p.from = 'strategy';
    return p;
  }

  var API = { QUADS: QUADS, blank: blank, quadrant: quadrant, score: score, reason: reason, placement: placement, recommend: recommend,
    roleOptions: roleOptions, missing: missing, areaWhy: areaWhy, connWhy: connWhy, registerList: registerList, isShadow: isShadow, firstStep: firstStep, toolsIn: toolsIn, toolArea: toolArea, structureOf: structureOf, adopt: adopt, migrate: migrate, connectedOf: connectedOf, connSysOf: connSysOf, roomCount: roomCount, roomBucket: roomBucket, pmsName: pmsName, toProfile: toProfile, label: label, rankOf: rankOf };
  root.HGStrategy = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
