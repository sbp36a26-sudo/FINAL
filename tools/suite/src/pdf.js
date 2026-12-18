/* Hotel AI guide: the strategy summary PDF (v0.12.0: flows over pages). jsPDF and the "Register Sans" font are inlined by build.mjs. */
(function (root) {
  var COL = { ink: [30, 36, 39], ink2: [62, 74, 78], ink3: [85, 101, 106], line: [201, 209, 211], green: [46, 125, 91], greenS: [255, 255, 255], amber: [154, 91, 16], amberS: [255, 255, 255], cell: [255, 255, 255], plum: [123, 74, 143] }; // design v0.9: skill neutrals, no tints
  function safe(t) { return String(t == null ? '' : t).replace(/[→←↑↓]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...'); }

  function build(C, S, a, sc, recs, names, jspdf, font, pc) {
    var doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }), W = 210, M = 18, TW = W - 2 * M, y = 18, FACE = 'helvetica';
    if (font && font.regular && font.bold) {
      doc.addFileToVFS('rs-regular.ttf', font.regular); doc.addFont('rs-regular.ttf', 'RS', 'normal');
      doc.addFileToVFS('rs-bold.ttf', font.bold); doc.addFont('rs-bold.ttf', 'RS', 'bold'); FACE = 'RS';
    }
    function f(st, sz, col) { doc.setFont(FACE, st); doc.setFontSize(sz); var c = COL[col || 'ink']; doc.setTextColor(c[0], c[1], c[2]); }
    function lh(sz) { return sz * 0.3528 * 1.3; }
    var BOT = 276; function room(h) { if (y + h > BOT) { doc.addPage(); y = 18; } }
    function para(t, x, w, sz, st, col) { f(st, sz, col); var ls = doc.splitTextToSize(safe(t), w); ls.forEach(function (l) { room(lh(sz)); doc.text(l, x, y + lh(sz) * 0.75); y += lh(sz); }); }
    function fill(c) { c = COL[c]; doc.setFillColor(c[0], c[1], c[2]); }
    function stroke(c, w) { c = COL[c]; doc.setDrawColor(c[0], c[1], c[2]); doc.setLineWidth(w); }
    var L = S.label, Q = C.quadrants[sc.target.q];

    f('bold', 8, 'green'); doc.text('THE HOTEL AI GUIDE · 1 OF 3: AI STRATEGY', M, y); y += 5;
    para('Your AI strategy' + (a.name ? ': ' + a.name : ''), M, TW, 20, 'bold');
    y += 1;
    var hotel = [(S.roomCount(C, a.roomCount) != null ? S.roomCount(C, a.roomCount) + ' rooms' : ''), L(C.classes, a.cls), L(C.locations, a.location).toLowerCase(), C.countries[a.country], L(C.structures, a.structure).toLowerCase(), S.pmsName(C, a)].filter(Boolean).join(' · ');
    para(hotel, M, TW, 9, 'normal', 'ink3');
    para('Made on ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), M, TW, 9, 'normal', 'ink3');
    if (pc) { y += 1.5; para('Is AI the answer? The step you checked, "' + pc.name + '": ' + pc.verdict, M, TW, 9, 'bold', 'ink2'); }
    y += 4;

    // matrix (left) and target box (right)
    var mx = M, my = y, ms = 70, h2 = ms / 2, pos = { explore: [0, 1], automate: [1, 1], integrate: [0, 0], orchestrate: [1, 0] };
    S.QUADS.forEach(function (q) { var p = pos[q]; fill(q === sc.target.q ? 'greenS' : 'cell'); doc.rect(mx + p[0] * h2, my + p[1] * h2, h2, h2, 'F'); f(q === sc.target.q ? 'bold' : 'normal', 8, q === sc.target.q ? 'green' : 'ink3'); doc.text(C.quadrants[q].name, mx + p[0] * h2 + h2 / 2, my + p[1] * h2 + (p[1] ? h2 - 3 : 5), { align: 'center' }); });
    stroke('line', 0.3); doc.rect(mx, my, ms, ms); doc.line(mx + h2, my, mx + h2, my + ms); doc.line(mx, my + h2, mx + ms, my + h2);
    (function () { var p = pos[sc.target.q]; stroke('green', 0.7); doc.rect(mx + p[0] * h2, my + p[1] * h2, h2, h2); })(); // the target quadrant: outlined in the page colour
    function px(v) { return mx + v / 100 * ms; } function py(v) { return my + (100 - v) / 100 * ms; }
    var tx = px(sc.target.agency), ty = py(sc.target.conn), dx = px(sc.today.agency), dy = py(sc.today.conn), d = Math.hypot(tx - dx, ty - dy);
    if (d > 6) { stroke('ink2', 0.35); doc.setLineDashPattern([1.2, 1], 0); var ux = (tx - dx) / d, uy = (ty - dy) / d; doc.line(dx + ux * 2.5, dy + uy * 2.5, tx - ux * 4, ty - uy * 4); doc.setLineDashPattern([], 0); }
    stroke('ink', 0.5); doc.setFillColor(255, 255, 255); doc.circle(dx, dy, 1.8, 'FD'); fill('green'); doc.circle(tx, ty, 3, 'F');
    f('normal', 7, 'ink3'); doc.text('AI suggests', mx, my + ms + 4); doc.text('AI decides', mx + ms, my + ms + 4, { align: 'right' });
    doc.text('Standalone', mx - 2, my + ms, { angle: 90 }); doc.text('Connected', mx - 2, my + doc.getTextWidth('Connected'), { angle: 90 });
    stroke('ink', 0.4); doc.setFillColor(255, 255, 255); doc.circle(mx + 1.2, my + ms + 7.3, 1.1, 'FD'); fill('green'); doc.circle(mx + 15, my + ms + 7.3, 1.6, 'F');
    f('normal', 7, 'ink3'); doc.text('today', mx + 3.2, my + ms + 8.3); doc.text('target', mx + 17.5, my + ms + 8.3);

    var bx = M + ms + 10, bw = TW - ms - 10; y = my;
    f('bold', 8, 'green'); doc.text('YOUR AI TARGET', bx, y + 3); y += 5;
    para(Q.name, bx, bw, 18, 'bold', 'green'); y += 1;
    para(Q.mean, bx, bw, 9.5, 'normal', 'ink'); y += 2;
    para(Q.text, bx, bw, 9, 'normal', 'ink2'); y += 1.5;
    para('Example: ' + Q.example, bx, bw, 8.5, 'normal', 'ink2');
    para(C.exampleNote, bx, bw, 7, 'normal', 'ink3'); y += 1.5;
    para('Target: ' + sc.target.agency + ' on "how much AI decides", ' + sc.target.conn + ' on "how connected". Today: ' + sc.today.agency + ' and ' + sc.today.conn + ' (' + C.quadrants[sc.today.q].name + '). Both lines are cut at 50.', bx, bw, 8, 'normal', 'ink3'); y += 1;
    para(C.ceiling, bx, bw, 8, 'normal', 'ink2');
    y = Math.max(y, my + ms + 12) + 4;

    /* v0.12.0 (team copy, owner yes): each area with its level and why; your tools; what to watch out for; ideas by area. */
    function head(t) { room(14); y += 3; para(t, M, TW, 13, 'bold'); y += 0.5; }
    function bullets(xs, sz) { xs.forEach(function (t) { f('normal', sz || 8.5, 'ink2'); room(lh(sz || 8.5)); doc.text('-', M + 4, y + lh(sz || 8.5) * 0.75); para(t, M + 8, TW - 8, sz || 8.5, 'normal', 'ink2'); }); }
    var rank = S.rankOf(C, a);
    head('How much AI in each area');
    rank.forEach(function (r, i) { room(12); para((i + 1) + '. ' + L(C.areas, r) + ': ' + C.agencyStops[a.ambition[r]], M, TW, 10, 'bold'); bullets(S.areaWhy(C, a, r, i)); y += 1.5; });
    room(12); para('Your tools: ' + C.connStops[a.conn], M, TW, 10, 'bold'); bullets(S.connWhy(C, a, sc));
    var brand = a.structure === 'management-company' || a.structure === 'franchise' ? C.brandWarning : a.structure === 'soft-brand-consortium' ? C.softBrandNote : '';
    var watch = [].concat(brand ? [brand] : [], S.isShadow(a) ? [C.shadow.head + ': ' + C.shadow.text + ' ' + C.shadow.steps.join(' ')] : []), reg = S.registerList(C, a);
    if (watch.length) { head('Watch out'); bullets(watch, 9); }
    if (reg.length) { head(C.register.head); bullets(reg, 9); }
    head('Potential use cases');
    para('Each area’s use cases match the level you chose for it; most go to the areas you ranked first.', M, TW, 8.5, 'normal', 'ink3'); y += 1.5;
    var n = 0;
    rank.forEach(function (r) {
      var xs = recs.filter(function (x) { return x.area === r; }); if (!xs.length) return;
      room(14); para(L(C.areas, r) + ' (' + C.quadrants[xs[0].q || sc.target.q].name + ')', M, TW, 9.5, 'bold', 'green');
      xs.forEach(function (x) { n++; f('bold', 9.5, 'green'); room(lh(9.5)); doc.text(String(n), M, y + lh(9.5) * 0.75); para(names[x.id] || x.id, M + 6, TW - 6, 9.5, 'bold'); if (x.loop) para(C.loopNote, M + 6, TW - 6, 8, 'normal', 'ink3'); y += 1; });
      y += 1.5;
    });
    y += 2; room(14);
    para('Next step', M, TW, 11, 'bold');
    para('Check each idea in the readiness check (section 2): it shows what your hotel needs in place and what to ask vendors.', M, TW, 9, 'normal', 'ink2');

    for (var pg = 1, np = doc.getNumberOfPages(); pg <= np; pg++) {
      doc.setPage(pg); stroke('line', 0.2); doc.line(M, 282, W - M, 282);
      f('normal', 7, 'ink3'); doc.text(doc.splitTextToSize(safe(C.disclaimer + ' Hotel AI guide v' + C.version + '.' + (np > 1 ? ' Page ' + pg + ' of ' + np + '.' : '')), TW), M, 286);
    }
    return doc;
  }
  function strategy(C, S, a, sc, recs, names, pc) {
    var fe = document.getElementById('hg-font'), font = null; try { font = fe ? JSON.parse(fe.textContent) : null; } catch (e) { font = null; }
    var doc = build(C, S, a, sc, recs, names, window.jspdf, font, pc);
    var slug = (a.name || 'hotel').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'hotel';
    doc.save(slug + '_ai-strategy.pdf');
  }

  /* The readiness PDF: summary page (hotel, hotel-wide verdict, overview, hotel-wide actions), then one section per idea. Flowing
     text with page breaks; footer "page n of N" and the disclaimer on every page. */
  function readinessDoc(C, S, HR, RL, RC, TQ, st, names, jspdf, font) {
    var doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }), W = 210, M = 18, TW = W - 2 * M, TOP = 18, BOT = 276, y = TOP, FACE = 'helvetica';
    if (font && font.regular && font.bold) {
      doc.addFileToVFS('rs-regular.ttf', font.regular); doc.addFont('rs-regular.ttf', 'RS', 'normal');
      doc.addFileToVFS('rs-bold.ttf', font.bold); doc.addFont('rs-bold.ttf', 'RS', 'bold'); FACE = 'RS';
    }
    var BLUE = [31, 110, 140], LV = { ready: BLUE, almost: BLUE, notready: BLUE, noinfo: [85, 101, 106] }; // design v0.9: the verdict word carries the meaning, one page colour
    function f(stl, sz, col) { doc.setFont(FACE, stl); doc.setFontSize(sz); var c = col || COL.ink; doc.setTextColor(c[0], c[1], c[2]); }
    function lh(sz) { return sz * 0.3528 * 1.32; }
    function room(h) { if (y + h > BOT) { doc.addPage(); y = TOP; } }
    function para(t, sz, stl, col, x, w) { x = x || M; w = w || TW; f(stl || 'normal', sz, col); var ls = doc.splitTextToSize(safe(t), w); ls.forEach(function (l) { room(lh(sz)); doc.text(l, x, y + lh(sz) * 0.75); y += lh(sz); }); }
    function head(t, sz) { room(14); y += 3; para(t, sz || 13, 'bold'); y += 1; }
    function list(items) { items.forEach(function (it, i) { var y0 = y; room(lh(9.5) * 2); f('bold', 9.5, BLUE); doc.text(String(i + 1), M, y + lh(9.5) * 0.75); if (it.tag) para(it.tag, 7.5, 'normal', COL.ink3, M + 6, TW - 6); para(it.text, 9.5, 'normal', COL.ink, M + 6, TW - 6); y += 1.5; }); }
    var r = st.r, a = st.a, h = HR.hotel(r, TQ), ha = HR.hotelActions(h), rows = HR.overview(r, TQ), who = function (k) { return RC.WHO[k] || k; };
    var tq = st.done ? S.score(C, a).target.q : '';
    f('bold', 8, BLUE); doc.text('THE HOTEL AI GUIDE · 2 OF 3: AI READINESS', M, y); y += 5;
    para('Your AI readiness' + (a.name ? ': ' + a.name : ''), 20, 'bold');
    para([C.countries[a.country], S.label(C.structures, a.structure), S.pmsName(C, a), tq ? 'AI target: ' + C.quadrants[tq].name : ''].filter(Boolean).join(' · '), 9, 'normal', COL.ink3);
    para('Made on ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), 9, 'normal', COL.ink3);
    y += 4; f('bold', 8, COL.ink3); doc.text('YOUR HOTEL', M, y + 3); y += 5;
    para(RC.LEVELS[h.level].name, 17, 'bold', LV[h.level]); para(h.reason, 9.5);
    head('Your ideas');
    rows.forEach(function (x) {
      room(10); var y0 = y, off = HR.offStrategy(C, x.id, tq);
      para(names[x.id] || x.id, 9.5, 'bold', COL.ink, M, TW - 62);
      if (off) para('Outside your target (' + C.quadrants[off].name + ')', 7.5, 'normal', COL.ink2, M, TW - 62);
      f('bold', 9, LV[x.ev.level]); doc.text(safe(RC.LEVELS[x.ev.level].name), W - M - 58, y0 + 3.6);
      f('normal', 9, COL.ink2); doc.text(x.ev.pct == null ? '-' : x.ev.pct + '%', W - M, y0 + 3.6, { align: 'right' });
      y += 1.5; doc.setDrawColor(222, 220, 212); doc.setLineWidth(0.2); doc.line(M, y, W - M, y); y += 2;
    });
    head('For the whole hotel: do these first');
    if (ha.length) list(ha.map(function (x) { return { tag: who(x.who) + ' · ' + x.word, text: x.text }; })); else para('Every must-have is in place.', 9.5);
    rows.forEach(function (x) {
      doc.addPage(); y = TOP; var ev = x.ev, acts = HR.ideaActions(ev);
      f('bold', 8, BLUE); doc.text('IDEA', M, y); y += 4;
      para(names[x.id] || x.id, 15, 'bold');
      para(RC.LEVELS[ev.level].name + (ev.pct == null ? '' : ' · Score: ' + ev.pct + '%'), 12, 'bold', LV[ev.level]);
      if (ev.kind === 'mustNo' || ev.kind === 'fewMust') { para('Held back by the must-haves for the whole hotel (page 1).', 9.5, 'bold'); if (HR.ownLine(ev)) para(HR.ownLine(ev), 9.5); }
      else { if (ev.box) para(ev.box, 9.5, 'bold'); para(ev.reasonShown || ev.reason, 9.5); }
      if (ev.sensitive) { y += 1; para(RC.SENSITIVE_FLAG, 9, 'normal', COL.ink); }
      if (ev.own && Object.keys(HR.ownOf(r).Q).length) {
        head('Is AI the answer? Your answers', 11); var OQ = HR.ownOf(r).Q;
        RC.QUESTIONS.forEach(function (q) { var w = (q.id === 'q1' ? C.intro.q1Answers : RC.Q_ANSWERS).filter(function (z) { return z[0] === OQ[q.id]; })[0]; para((C.intro.questions[q.id] || {}).q || q.q, 9, 'normal', COL.ink2); para(w ? w[1] : 'Not answered', 9.5, 'bold'); y += 1; });
      }
      head('What to do for this idea', 11);
      if (acts.length) list(acts.map(function (q) { return { tag: who(q.who) + ' · ' + q.word, text: q.text }; })); else para('Nothing open for this idea\'s own questions.', 9.5);
      if (ha.length) para('Plus the hotel-wide must-have actions on page 1.', 8.5, 'normal', COL.ink3);
      head('Questions for the vendor', 11);
      list(RL.vendorQs(HR.rec(r, x.id), ev).map(function (q) { return { text: typeof q === 'string' ? q : (q.q || q.text || '') }; }));
    });
    var n = doc.getNumberOfPages();
    for (var i = 1; i <= n; i++) { doc.setPage(i); doc.setDrawColor(222, 220, 212); doc.setLineWidth(0.2); doc.line(M, 282, W - M, 282); f('normal', 7, COL.ink3); doc.text(doc.splitTextToSize(safe(RC.DISCLAIMER + ' ' + C.disclaimer), TW - 22), M, 286); doc.text('Page ' + i + ' of ' + n, W - M, 286, { align: 'right' }); }
    return doc;
  }
  function readiness(C, S, HR, RL, RC, TQ, st, names) {
    var fe = document.getElementById('hg-font'), font = null; try { font = fe ? JSON.parse(fe.textContent) : null; } catch (e) { font = null; }
    var doc = readinessDoc(C, S, HR, RL, RC, TQ, st, names, window.jspdf, font);
    var slug = (st.a.name || 'hotel').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'hotel';
    doc.save(slug + '_ai-readiness.pdf');
  }
  /* v0.8.0: the implementation PDF. m: implModel() of app.js (hotel, plan, per idea: best matches, shortlist with the hotel's notes). */
  function implementationDoc(C, a, m, jspdf, font) {
    var doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }), W = 210, M = 18, TW = W - 2 * M, TOP = 18, BOT = 276, y = TOP, FACE = 'helvetica';
    if (font && font.regular && font.bold) {
      doc.addFileToVFS('rs-regular.ttf', font.regular); doc.addFont('rs-regular.ttf', 'RS', 'normal');
      doc.addFileToVFS('rs-bold.ttf', font.bold); doc.addFont('rs-bold.ttf', 'RS', 'bold'); FACE = 'RS';
    }
    var AMB = COL.plum; // design v0.9: implementation is plum
    function f(stl, sz, col) { doc.setFont(FACE, stl); doc.setFontSize(sz); var c = col || COL.ink; doc.setTextColor(c[0], c[1], c[2]); }
    function lh(sz) { return sz * 0.3528 * 1.32; }
    function room(h) { if (y + h > BOT) { doc.addPage(); y = TOP; } }
    function para(t, sz, stl, col, x, w) { x = x || M; w = w || TW; f(stl || 'normal', sz, col); doc.splitTextToSize(safe(t), w).forEach(function (l) { room(lh(sz)); doc.text(l, x, y + lh(sz) * 0.75); y += lh(sz); }); }
    function head(t, sz) { room(14); y += 3; para(t, sz || 13, 'bold'); y += 1; }
    function link(t, url, sz) { if (!url) return; f('normal', sz || 8, COL.ink3); room(lh(sz || 8)); doc.textWithLink(safe(t), M + 6, y + lh(sz || 8) * 0.75, { url: url }); y += lh(sz || 8); }
    function list(items) { items.forEach(function (it, i) { room(lh(9.5) * 2); f('bold', 9.5, AMB); doc.text(String(i + 1), M, y + lh(9.5) * 0.75); if (it.tag) para(it.tag, 7.5, 'normal', COL.ink3, M + 6, TW - 6); para(it.text, 9.5, 'normal', COL.ink, M + 6, TW - 6); y += 1.2; }); }
    f('bold', 8, AMB); doc.text('THE HOTEL AI GUIDE · 3 OF 3: IMPLEMENTATION', M, y); y += 5;
    para('Your implementation plan' + (a.name ? ': ' + a.name : ''), 20, 'bold');
    para([m.hotel, m.target ? 'AI target: ' + m.target : ''].filter(Boolean).join(' · '), 9, 'normal', COL.ink3);
    para('Made on ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '. ' + m.snap, 9, 'normal', COL.ink3);
    if (m.brand) { y += 2; para(m.brand, 9, 'normal', AMB); }
    head('Your ideas');
    m.uses.forEach(function (u) {
      room(12); para(u.name, 10, 'bold'); para([u.level ? 'Readiness: ' + u.level : '', u.n ? u.n + ' vendors listed' : ''].filter(Boolean).join(' · '), 8.5, 'normal', COL.ink3);
      var pk = u.short.filter(function (s) { return s.pick; })[0]; para(pk ? 'Pilot with: ' + pk.name : u.short.length ? 'Shortlist: ' + u.short.map(function (s) { return s.name; }).join(', ') : 'No shortlist yet', 9, 'normal', COL.ink2); y += 1.5;
    });
    /* v0.11.0: the timeline, drawn as in the guide: filled = work at the shortest, striped = can take until here, dashed = waiting. */
    var TLm = m.timeline, TLF = window.HGTimeline, CT = C.timeline;
    if (TLm && TLF) {
      head('Your timeline');
      para('Reaching your target: about ' + TLF.span(TLm.end[0], TLm.end[1]) + '. An estimate in months from today: ranges, not dates.', 10, 'bold', AMB);
      var maxM = Math.max(12, Math.ceil(TLm.end[1] / 6) * 6), LX = M + 52, LW = TW - 52, step = maxM > 24 ? 6 : 3;
      var X = function (v) { return LX + v / maxM * LW; };
      TLm.rows.forEach(function (r) {
        room(22); var a = r.lo, b = r.hi, ty = y;
        para(r.name, 9, 'bold', COL.ink, M, 48); if (r.level) para(window.R2Content.LEVELS[r.level] ? window.R2Content.LEVELS[r.level].name : '', 7.5, 'normal', COL.ink3, M, 48);
        doc.setDrawColor(AMB[0], AMB[1], AMB[2]); doc.setFillColor(AMB[0], AMB[1], AMB[2]); doc.setLineWidth(0.3);
        [[0, a.ready], [a.start, a.setEnd], [a.setEnd, a.pilEnd], [a.pilEnd, a.end]].forEach(function (s) { if (s[1] - s[0] > 0.01) doc.rect(X(s[0]), ty + 0.5, X(s[1]) - X(s[0]) - 0.4, 5, 'F'); });
        if (a.start - a.ready > 0.01) { doc.setLineDashPattern([0.8, 0.6], 0); doc.rect(X(a.ready), ty + 0.5, X(a.start) - X(a.ready), 5, 'S'); doc.setLineDashPattern([], 0); }
        if (b.end - a.end > 0.01) { doc.rect(X(a.end), ty + 0.5, X(b.end) - X(a.end), 5, 'S'); for (var hx = X(a.end) + 1.2; hx < X(b.end); hx += 1.6) doc.line(hx, ty + 5.5, Math.min(hx + 1.2, X(b.end)), ty + 0.5); }
        var R = TLF.range;
        y = Math.max(y, ty + 7);
        para('Get ready ' + R(r.g[0], r.g[1]) + (a.wait > 0.01 || b.wait > 0.01 ? ' · Wait ' + R(a.wait, b.wait) : '') + ' · Set up ' + R(r.s[0], r.s[1]) + ' · Pilot ' + CT.pilot + ' · Roll out ' + R(CT.rollout[0], CT.rollout[1]) + ' → in full use in month ' + R(Math.ceil(a.end - 1e-9), Math.ceil(b.end - 1e-9)), 7.5, 'normal', COL.ink2, LX, LW);
        y += 2;
      });
      room(6); f('normal', 7, COL.ink3);
      for (var k = 0; k <= maxM; k += step) doc.text(k ? String(k) : 'Today', X(k), y + 3, { align: k === 0 ? 'left' : k === maxM ? 'right' : 'center' });
      y += 6;
      para('Filled: work, at the shortest. Striped: can take until here. Dashed: waiting for a pilot place (at most ' + C.impl.maxPilots + ' pilots at once).', 7.5, 'normal', COL.ink3);
      para('High-risk ideas: if the data protection regulator must be consulted first, add ' + TLF.range(CT.dpia[0], CT.dpia[1]) + ' months (GDPR Art. 36(2); Swiss FADP Art. 23).', 7.5, 'normal', COL.ink3);
      y += 2; para(CT.value, 9, 'normal', COL.ink); para(CT.valueSrc, 7.5, 'normal', COL.ink3);
      head('Where these times come from', 11); para(CT.intro.replace(/\btj\b/g, 'TJ'), 8, 'normal', COL.ink2);
      CT.sources.forEach(function (x) { room(10); para(x[0] + ': ' + x[1] + ' months', 8, 'bold', COL.ink, M, TW); para(x[2].replace(/\btj\b/g, 'TJ'), 7.5, 'normal', COL.ink2, M + 4, TW - 4); y += 0.6; });
    }
    var P = m.plan;
    head('Your first 90 days');
    [['Prepare (days 1 to 30)', P.prepare], ['Pilot (days 31 to 60)', P.pilot], ['Run and review (days 61 to 90)', P.review]].forEach(function (ph) {
      head(ph[0], 11); if (!ph[1].length) para('Nothing here yet.', 9, 'normal', COL.ink3);
      window.HGImpl.group(ph[1]).forEach(function (g) { room(12); para(g.u || 'For the whole hotel', 8.5, 'bold', COL.ink2); list(g.t.map(function (t) { return { text: t }; })); y += 1; });
    });
    if (P.next.length) { head('Next round', 11); P.next.forEach(function (n) { para(n.u + ': ' + n.why + '.', 9.5); }); }
    m.uses.forEach(function (u) {
      doc.addPage(); y = TOP; f('bold', 8, AMB); doc.text('IDEA', M, y); y += 4; para(u.name, 15, 'bold');
      head('Best matches', 11);
      if (u.best.length) u.best.forEach(function (b) { para(b.name, 10, 'bold'); para(b.why, 8.5, 'normal', COL.ink2); link(b.url, b.url); y += 1; }); else para(u.noBest, 9, 'normal', COL.ink2);
      head('Your shortlist and what the vendors said', 11);
      if (!u.short.length) { para('No vendor on your shortlist yet. Ask the vendors you contact:', 9, 'normal', COL.ink2); list(u.qs.map(function (q) { return { text: q }; })); }
      u.short.forEach(function (s) {
        room(16); para(s.name + (s.pick ? ' (pilot with this one)' : ''), 10.5, 'bold'); link(s.url, s.url);
        s.answers.forEach(function (x) { para(x.q, 8.5, 'normal', COL.ink2, M + 6, TW - 6); para(x.a || '(no answer yet)', 9, x.a ? 'bold' : 'normal', x.a ? COL.ink : COL.ink3, M + 6, TW - 6); y += 0.8; });
        if (s.note) { para('Notes', 8.5, 'normal', COL.ink2, M + 6, TW - 6); para(s.note, 9, 'normal', COL.ink, M + 6, TW - 6); }
        y += 2;
      });
    });
    var n = doc.getNumberOfPages();
    for (var i = 1; i <= n; i++) { doc.setPage(i); doc.setDrawColor(222, 220, 212); doc.setLineWidth(0.2); doc.line(M, 282, W - M, 282); f('normal', 7, COL.ink3); doc.text(doc.splitTextToSize(safe(C.impl.disclaimer + ' ' + C.disclaimer), TW - 22), M, 286); doc.text('Page ' + i + ' of ' + n, W - M, 286, { align: 'right' }); }
    return doc;
  }
  function implementation(C, S, st, m) {
    var fe = document.getElementById('hg-font'), font = null; try { font = fe ? JSON.parse(fe.textContent) : null; } catch (e) { font = null; }
    var doc = implementationDoc(C, st.a, m, window.jspdf, font);
    var slug = (st.a.name || 'hotel').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'hotel';
    doc.save(slug + '_ai-implementation.pdf');
  }
  root.HGPdf = { build: build, strategy: strategy, readinessDoc: readinessDoc, readiness: readiness, implementationDoc: implementationDoc, implementation: implementation };
})(typeof window !== 'undefined' ? window : globalThis);
