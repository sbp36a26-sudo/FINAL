/* Hotel AI guide: every option, number and text of the strategy section in one place (handoff brief, 8 Dec 2026).
   Marked here:  AGREED = decided by the team in interviews;  DRAFT = proposed, build as default, easy to change;  OPEN = undecided,
   a stated fallback is used. Change values here, not in strategy.js or app.js. Loaded in the page and in the node tests. */
(function (root) {
  var CFG = {
    version: '0.11.0',

    /* ---------- Step 1. Your hotel (options AGREED, wording DRAFT) ---------- */
    /* v0.5.0 (team, 9 Dec 2026): the GM types the exact number of rooms; the tool puts it in a bucket (upper limits below,
       inclusive: 50 rooms = 0–50, 51 = 50–100). The buckets stay the profile's and the PDF's wording. */
    rooms: [['0-50', '0–50'], ['50-100', '50–100'], ['100-200', '100–200'], ['200-300', '200–300'], ['300-plus', '300 or more']],
    roomLimits: [50, 100, 200, 300],
    roomsMax: 5000,
    classes: [['economy', 'Economy'], ['midscale', 'Midscale'], ['upscale', 'Upscale'], ['luxury', 'Luxury']],
    locations: [['city', 'City'], ['resort', 'Resort'], ['rural', 'Rural'], ['airport', 'Airport']],
    /* OPEN item 9 (EU-27 only, or also EEA, Switzerland, UK). Fallback: the same 29 countries as the live readiness check
       (EU-27 + Switzerland + United Kingdom), so the two tools agree. */
    countries: { AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', HR: 'Croatia', CY: 'Cyprus', CZ: 'Czechia', DK: 'Denmark', EE: 'Estonia', FI: 'Finland', FR: 'France', DE: 'Germany', GR: 'Greece', HU: 'Hungary', IE: 'Ireland', IT: 'Italy', LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg', MT: 'Malta', NL: 'Netherlands', PL: 'Poland', PT: 'Portugal', RO: 'Romania', SK: 'Slovakia', SI: 'Slovenia', ES: 'Spain', SE: 'Sweden', CH: 'Switzerland', GB: 'United Kingdom' },
    structures: [['owner-operated', 'Owner-operated'], ['management-company', 'Run by a management company'], ['franchise', 'Franchise'], ['soft-brand-consortium', 'Soft brand or consortium']],
    roles: [['gm', 'General manager'], ['owner', 'Owner'], ['dept', 'Department head'], ['head-office', 'Head office'], ['other', 'Other']],
    /* AGREED: role options depend on structure. DRAFT rule (OPEN item 11). */
    rolesByStructure: {
      'owner-operated': ['gm', 'owner', 'dept', 'other'],
      'management-company': ['gm', 'owner', 'dept', 'head-office', 'other'],
      franchise: ['gm', 'owner', 'dept', 'head-office', 'other'],
      'soft-brand-consortium': ['gm', 'owner', 'dept', 'head-office', 'other']
    },
    roleOtherMax: 32,

    /* ---------- Step 2. What matters to you ---------- */
    service: [['self', 'Self-service', 'Guests like to do things themselves: online check-in, chat, no queue.'], ['standard', 'Standard', 'A friendly, efficient service.'], ['high-touch', 'High-touch', 'Guests expect a person who knows them.']],
    /* v0.5.0 (team, 9 Dec 2026): areas and departments are the use-case catalogue's, in its order (tools/use-case-catalogue).
       build.mjs stops if they differ from the catalogue. A department's id is its use-case prefix (rm-1 belongs to rm). */
    areas: [['commercial', 'Commercial', 'Selling rooms and setting prices'], ['guest', 'Guest-facing', 'Serving the guest before and during the stay'], ['ops', 'Operational', 'Running the building, rooms and kitchen'], ['admin', 'Administrative', 'Finance, people, management and control']],
    areaOfCatalogue: { Commercial: 'commercial', 'Guest-facing': 'guest', Operational: 'ops', Administrative: 'admin' },
    departments: [['rm', 'Revenue Management', 'commercial'], ['res', 'Reservations & Distribution', 'commercial'], ['sm', 'Sales & Marketing', 'commercial'],
      ['fo', 'Front Office', 'guest'], ['gx', 'Guest Experience & Customer Service', 'guest'], ['fb', 'Food & Beverage service', 'guest'],
      ['hk', 'Housekeeping', 'ops'], ['me', 'Maintenance & Engineering', 'ops'], ['kc', 'Kitchen & Culinary Operations', 'ops'], ['pr', 'Procurement & Purchasing', 'ops'],
      ['fa', 'Finance & Accounting', 'admin'], ['hr', 'Human Resources', 'admin'], ['gm', 'General Management & Administration', 'admin'], ['it', 'IT & Security', 'admin'], ['lg', 'Sustainability & Governance', 'admin']],
    /* Answers saved before v0.5.0 are read once with these maps. */
    oldAreas: { revenue: 'commercial', marketing: 'commercial', guest: 'guest', ops: 'ops', admin: 'admin' },
    oldDepts: { fo: 'fo', res: 'res', rm: 'rm', hk: 'hk', fb: 'fb', sales: 'sm', mkt: 'sm', hr: 'hr', fin: 'fa' },

    /* ---------- Step 3. Your systems today ---------- */
    /* OPEN item 1: the PMS list for Europe and which have an open API or marketplace (sets the +20 bonus). DRAFT list and flags,
       to be checked by the team before release. */
    pms: [
      ['opera-onprem', 'Oracle Opera (on-premise)', false],
      ['opera-cloud', 'Oracle Opera Cloud', true],
      ['mews', 'Mews', true],
      ['apaleo', 'Apaleo', true],
      ['protel-onprem', 'Protel (on-premise)', false],
      ['protel-air', 'Protel Air (cloud)', true],
      ['cloudbeds', 'Cloudbeds', true],
      ['roomraccoon', 'RoomRaccoon', true],
      ['sabeeapp', 'SabeeApp', true],
      ['guestline', 'Guestline', true],
      ['clock', 'Clock PMS+', true],
      ['other', 'Other PMS (please name it)', false],
      ['none', 'No PMS', false]
    ],
    pmsOtherMax: 40,
    /* v0.5.0 (team, 9 Dec 2026): more systems, grouped by the catalogue's areas. The added ones are those the catalogue and the
       readiness questions name (GDS, CRS, payments, door locks, building and energy, maintenance, HR and payroll, ERP and others).
       DRAFT list; ids already in use are kept. */
    systems: [
      ['channel-manager', 'Channel manager', 'commercial'], ['booking-engine', 'Booking engine', 'commercial'], ['crs', 'Central reservation system (CRS)', 'commercial'],
      ['gds', 'Global distribution system (GDS, e.g. Amadeus, Sabre)', 'commercial'], ['rms', 'Revenue management system (RMS)', 'commercial'], ['rate-shopper', 'Rate shopper / market data', 'commercial'],
      ['crm', 'Guest database (CRM)', 'commercial'], ['reputation', 'Review and reputation management', 'commercial'], ['sales-catering', 'Sales, catering and events', 'commercial'],
      ['messaging', 'Guest messaging', 'guest'], ['guest-app', 'Guest app or online check-in', 'guest'], ['kiosk', 'Self-service kiosk', 'guest'], ['door-locks', 'Door locks / mobile key', 'guest'],
      ['payments', 'Payment terminals and gateway', 'guest'], ['pos', 'Point of sale (POS)', 'guest'], ['table-booking', 'Restaurant table booking', 'guest'], ['spa-booking', 'Spa or activity booking', 'guest'], ['wifi', 'Guest Wi-Fi', 'guest'], ['phone', 'Phone system (PBX)', 'guest'],
      ['housekeeping-app', 'Housekeeping app', 'ops'], ['maintenance', 'Maintenance system (CMMS)', 'ops'], ['bms', 'Building or energy management (BMS)', 'ops'], ['sensors', 'Room sensors (IoT)', 'ops'], ['procurement', 'Purchasing and stock', 'ops'],
      ['accounting', 'Accounting', 'admin'], ['erp', 'ERP', 'admin'], ['hr-payroll', 'HR, payroll and staff scheduling', 'admin'], ['bi', 'Reporting / business intelligence', 'admin']
    ],
    connected: [['none', 'None', 'We type data in twice'], ['some', 'Some', 'A few systems pass data on'], ['most', 'Most', 'Most systems pass data on by themselves']],
    /* v0.6.0 (team, 9 Dec 2026): question 14 asks WHICH systems are connected; the tool works out None / Some / Most:
       none ticked = None; more than connMost of the ticked systems = Most; otherwise Some. DRAFT cut-off. */
    connMost: 0.5,

    /* ---------- Step 4. AI you already use ---------- */
    /* OPEN item 2: agency defaults per category (0 / 33 / 67). DRAFT values. */
    /* v0.4.0 (owner, 8 Dec 2026): each tool belongs to one area (DRAFT links); "Other" gets the area the GM picks.
       Today's "how much AI decides" = the plain average of the areas, each area at its best working tool (0 with none).
       v0.5.0: the catalogue's four areas; review replies are Guest-facing there (gx-3). */
    aiTools: [['chatbot', 'Guest chatbot', 67, 'guest'], ['pricing', 'Revenue or pricing tool', 67, 'commercial'], ['reviews', 'Review replies', 33, 'guest'], ['translation', 'Translation', 33, 'guest'], ['chatgpt', 'Staff using ChatGPT or similar', 0, 'admin'], ['upselling', 'Upselling', 67, 'commercial'], ['other', 'Other', 33, '']],

    /* ---------- Step 5. Your ambition (scenario wording DRAFT, horizon DRAFT: OPEN item 12) ---------- */
    horizon: 'in two to three years',
    /* v0.6.0 (team): the four answers explained at the top of "Your ambition", with one running example. DRAFT wording. */
    agencyIntro: 'Each answer says how much the AI does before a person steps in. Example: a guest asks for a late checkout.',
    agencyExplain: [
      ['AI drafts', 'The AI writes something for a person to finish. It suggests a reply to the guest; a receptionist reads it, edits it if needed and decides what to do. Nothing happens until a person acts.'],
      ['AI proposes', 'The AI prepares a complete decision. "Late checkout until 13:00 for €30, room not needed until 16:00": a receptionist only clicks Approve or Decline, and the reply and the PMS update follow.'],
      ['AI acts, we check afterwards', 'The AI answers the guest and updates the PMS itself. A person reviews what it did later, for example in a daily list.'],
      ['AI acts alone within limits', 'The AI decides alone inside rules you set (for example: free until 12:00 if the room is not needed). People set the rules and look at the results, not each case.']
    ],
    agencyStops: ['AI drafts, we decide', 'AI proposes, we approve with one click', 'AI acts, we check afterwards', 'AI acts alone within limits we set'],
    scenarios: {
      commercial: 'Demand for next Saturday suddenly jumps.',
      guest: 'A guest asks on WhatsApp at 23:00 for a late checkout.',
      ops: 'Two room attendants call in sick at 07:00.',
      admin: '40 supplier invoices arrive at month end.'
    },
    connScenario: 'A guest books a spa treatment through the chatbot.',
    connStops: ['Tools work alone: staff re-type it', 'Some tools pass it on', 'Most tools pass it on', 'Tools share data and act together (PMS, POS, housekeeping all updated)'],

    /* ---------- Scoring (whole block DRAFT; OPEN items 4 and 10) ---------- */
    stopValues: [0, 33, 67, 100],
    rankWeights: [4, 3, 2, 1], // v0.5.0: four areas
    cut: 50,
    connToday: { none: 0, some: 40, most: 80 },
    openApiBonus: 20,
    notReallyWeight: 0, // OPEN item 10: "Not really" tools are ignored (weight 0); set 0.5 for half weight

    /* ---------- Quadrants (names AGREED; paragraphs and examples DRAFT, examples invented: OPEN item 6) ---------- */
    quadrants: {
      explore: { name: 'Explore', text: 'AI helps your team write, translate and think, one tool at a time. People decide everything. Low risk, quick to start, a good way to learn what works.', example: 'A 35-room rural owner-operated hotel uses ChatGPT to draft review replies and a translation tool for guest emails. The owner reads and sends each one.' },
      automate: { name: 'Automate', text: 'Single tools take over clear, repetitive tasks on their own, within limits you set. Staff step in only for exceptions.', example: 'A 60-room midscale city hotel lets its pricing tool publish rates between a set minimum and maximum, and a WhatsApp assistant answers routine questions 24/7, handing over when stuck.' },
      integrate: { name: 'Integrate', text: 'Your systems share data, so AI can suggest across departments. People still make the call.', example: 'A 120-room upscale resort links PMS, POS and CRM. AI suggests a personal upsell for each arrival; the front desk decides whether to offer it.' },
      orchestrate: { name: 'Orchestrate', text: 'Connected AI agents act together across your systems. People set the rules and review the results.', example: 'A 220-room city hotel: when a group cancels, AI updates the forecast, reprices, reopens channels and adjusts housekeeping rosters. The revenue manager reviews each morning.' }
    },
    exampleNote: 'Example made up for illustration; real European hotel examples will replace it.',

    /* ---------- Recommended use cases (DRAFT mapping; OPEN items 7 and 15: only these 40 of 99 have a quadrant) ---------- */
    pick: [2, 2, 1, 0], // per pain area in rank order; a dropped pick passes to the next area
    /* v0.5.0: regrouped by the catalogue's areas (each use case sits in its department's area); ops explore, guest automate and
       orchestrate, ops integrate and admin automate topped up from the catalogue (kc-5, hk-1, fo-1, fo-2, pr-2, fa-6). DRAFT. */
    mapping: {
      commercial: { explore: ['rm-4', 'sm-1', 'rm-3', 'sm-4'], automate: ['rm-2', 'sm-5', 'res-1', 'rm-9', 'sm-2'], integrate: ['rm-1', 'sm-3', 'res-5', 'sm-7'], orchestrate: ['rm-5', 'res-4', 'res-2', 'res-3', 'res-7'] },
      guest: { explore: ['gx-3', 'gx-1'], automate: ['gx-2', 'fo-1'], integrate: ['gx-4', 'gx-5'], orchestrate: ['fo-4', 'fo-2'] },
      ops: { explore: ['hk-1', 'kc-5'], automate: ['hk-6', 'me-2', 'pr-3'], integrate: ['kc-4', 'pr-2'], orchestrate: ['hk-4', 'me-1'] },
      admin: { explore: ['gm-6', 'gm-2', 'hr-3', 'gm-3'], automate: ['fa-1', 'fa-6'], integrate: ['hr-1', 'gm-1', 'fa-4'], orchestrate: ['fa-3', 'fa-5'] }
    },
    needsRestaurant: ['fb', 'kc'], // prefixes dropped when the hotel has no restaurant or bar
    needsSpa: ['rm-8'],
    /* DRAFT: service promise. Self-service: guest-facing conversation-replacing use cases move up. High-touch: staff-time-freeing
       ones move up and guest bots get a "keep a person in the loop" note. */
    guestBots: ['gx-2', 'res-1', 'gx-5', 'res-4', 'fo-4', 'res-7'],
    staffTime: ['hk-6', 'hr-1', 'gm-6', 'gm-3', 'fa-1', 'pr-3', 'fa-3', 'fa-5', 'gm-2', 'res-2', 'gx-3', 'me-2'],
    loopNote: 'Keep a person in the loop: your guests expect a personal touch.',

    /* ---------- Results texts (DRAFT) ---------- */
    brandWarning: 'Your hotel follows brand or management standards. They may decide which systems you use and whether guest-facing AI needs approval. Check with your brand or management company before choosing a vendor.',
    softBrandNote: 'Your soft brand or consortium may have preferred suppliers or rules for guest-facing tools. Worth a quick check before choosing a vendor.',
    /* ---------- Section 3. Implementation (owner 10–11 Dec 2026, brief 7.0; wording DRAFT) ---------- */
    impl: {
      steps: ['Your use cases', 'Vendors', 'Shortlist and questions', 'Your plan and timeline'],
      maxPilots: 2, // brief 7.8: at most 2 pilots at once (OPEN)
      maxUses: 6,
      inclusion: 'A vendor is listed under a use case when a public page, its own or the press, says its product does that job. Names we could not confirm are left out. The list is not complete and not a ranking: no vendor is endorsed and none paid to be listed.',
      snapshot: 'Vendor information from public pages read between 7 and {date}. Check every detail with the vendor.',
      bestRule: 'A best match needs a fact we checked, with its link: today, that the vendor is on your PMS’s public partner list. Among those, vendors that name a European hotel come first, then those whose page says AI, then hotel software, then those listed under more of your use cases.',
      noBest: {
        nopms: 'Tell us your PMS in the strategy (question 12) to see best matches: they are based on your PMS’s partner list.',
        nolist: 'Your PMS does not publish a partner list we could check, so no best match is shown. Ask each vendor whether it connects to your PMS.',
        notread: 'We have not read your PMS’s partner list into the guide yet, so no best match is shown. Look the vendors up on it yourself:',
        none: 'None of these vendors is on your PMS’s partner list as we read it. That does not mean they cannot connect: ask them.',
        partial: 'We could read only part of your PMS’s partner list, and none of these vendors is on the part we read. Look them up on the full list, or ask them:'
      },
      ownNote: 'Your own idea is not in the catalogue, so there is no vendor list for it. Use the questions in the next step when you talk to vendors.',
      // brief 7.8 KPI list (DRAFT, 1–2 per use case); the other use cases: "agree 1 or 2 measures with the vendor"
      kpi: { 'rm-2': ['RevPAR against the same period last year', 'hours a week spent setting prices'], 'res-1': ['share of calls answered', 'bookings made by phone'],
        'res-2': ['average reply time', 'share of email enquiries that book'], 'gx-1': ['review score', 'days until a recurring complaint is spotted'],
        'gx-2': ['share of questions answered without staff', 'average reply time'], 'gx-3': ['share of reviews answered within 48 hours', 'minutes per reply'],
        'sm-1': ['hours a week spent writing', 'languages published'], 'hk-6': ['rooms cleaned per attendant hour', 'time until rooms are ready'],
        'fa-1': ['minutes per invoice', 'share of invoices needing correction'], 'hr-1': ['overtime hours a month', 'labour cost per occupied room'],
        'kc-1': ['kg of food waste per cover'], 'me-4': ['kWh per occupied room'] },
      disclaimer: 'Vendors are listed from public pages. SBP Group 36 does not endorse or rank vendors; best matches only show facts we checked against your answers. No vendor paid to be listed.'
    },
    /* ---------- v0.11.0 (owner, 12 Dec 2026): the timeline. Months, [shortest, longest]. Sources in
       research_notes/Timeline durations/ (proposed_timeline_model.md, approved). tj: team judgement, no source found. ---------- */
    timeline: {
      // Get ready: an open must-have (not Yes) takes this long; the phase is the longest open item, not the sum, at most capMonths.
      // A must-have "Planned" with a "Done by" month takes until that month instead.
      must: { m1: [0, 1], m2: [0, 3], m3: [1, 2], m4: [1, 2], m5: [1, 2], m6: [1, 2], m7: [1, 3], m8: [0, 1], m9: [1, 2], m10: [0, 1] },
      vendor: [1, 3],      // no vendor chosen in the Shortlist step (Capterra buyer surveys)
      ideaOpen: [1, 2],    // the idea's own questions not all Yes (tj)
      unknown: [0, 3],     // readiness not checked yet
      capMonths: 3,
      brand: [1, 2],       // guest-facing idea, franchise, management company or soft brand (tj)
      setup: { quick: [0, 1], medium: [1, 3], build: [2, 4], other: [1, 3] },
      setupOf: { 'gx-2': 'quick', 'res-1': 'quick', 'gx-3': 'quick', 'fo-1': 'quick', 'me-1': 'quick',
        'rm-1': 'medium', 'rm-2': 'medium', 'rm-7': 'medium', 'fo-5': 'medium', 'fa-1': 'medium', 'pr-3': 'medium', 'kc-1': 'medium', 'me-4': 'build' },
      noConnection: 1,     // no connected systems: +1 month set-up (tj)
      pilot: 3,
      rollout: [1, 3],
      dpia: [2, 3.5],      // shown as a note, not added: the guide cannot tell whether the regulator must be consulted
      sources: [
        ['Get ready: choose a vendor', '1–3', 'About 3 months for satisfied buyers, 5 on average. Capterra software buying surveys 2024–2026, about 3,400–3,500 buyers a year, all industries.'],
        ['Get ready: agree the budget', '0–3', 'Up to about 3 months in the yearly budget cycle of managed hotels. One industry account; weak.'],
        ['Get ready: train a manager', '1–2', 'About 6 weeks part-time. Course lengths of Elements of AI (University of Helsinki) and eCornell.'],
        ['Get ready: measure today', '1–2', '4–8 weeks to set a baseline. Practitioner guidance; weak.'],
        ['Get ready: connect systems', '1–2', 'Changing or connecting a PMS: 1–2 months. Vendors’ own statements.'],
        ['Get ready: staff told and trained', '0–1', 'Hours to 2 days per person; confident use in 2–4 weeks. Vendor and training providers’ statements.'],
        ['Get ready: other must-haves and the idea’s own questions', '0–3', 'Data clean-up, staff rules on AI, a way to work when the tool is down. tj'],
        ['Get ready: overall', '0–3', 'The longest open item, not the sum: they run side by side. A “Done by” month replaces its item. tj'],
        ['Data protection check', '+2–3½', 'Only for high-risk ideas where the regulator must be consulted first. GDPR Art. 36(2): answer within 8 weeks, plus up to 6 (ICO guidance). Swiss FADP Art. 23: 2 months, plus 1.'],
        ['Brand approval', '+1–2', 'Guest-facing ideas in a franchise, managed hotel or soft brand. tj'],
        ['Set up: quick tools', '0–1', 'Guest chat, voice, review replies, online check-in, energy software. Vendors’ own statements (chat under 1 day to 10 days; one independent hotelier: about a month to answer well).'],
        ['Set up: medium tools', '1–3', 'Revenue management (a few days to 12 weeks), upselling (7–30 days), invoices (4–6 weeks), food waste (2–4 weeks to first data). Vendors’ own statements.'],
        ['Set up: building work', '2–4', 'Guest-room energy controls: 8–16 weeks for 200 rooms. One vendor statement.'],
        ['Set up: other tools', '1–3', 'Not enough found for the other use cases. tj'],
        ['Set up: no connected systems', '+1', 'tj'],
        ['Pilot', '3', 'The guide’s 90-day plan. Hotel cases: 4 weeks (Carlson Rezidor pricing test, 23 hotels, US, 2008, academic paper), 2 months (Ovolo, vendor case), 90 days (Langham, CoStar column).'],
        ['Roll out in the hotel', '1–3', 'MIT NANDA 2025: top mid-market firms about 90 days from pilot to full use (52 interviews, 153 survey answers, not random). Gartner: 8 months on average, prototype to production (644 organisations, US, Germany, UK, Q4 2023), mostly large firms.']
      ],
      value: 'Most organisations see a satisfactory return on a typical AI use case within two to four years; only 6% saw it within a year.',
      valueSrc: 'Deloitte, State of AI in the Enterprise 2025: 1,854 executives in 12 European countries plus Saudi Arabia and the UAE, surveyed Aug–Sep 2025. All industries, not hotels only.',
      intro: 'No survey measures how long a hotel takes from choosing an AI tool to full use. The times are put together phase by phase. tj marks team judgement, where no source was found.'
    },
    disclaimer: 'Made by SBP Group 36. Scoring and texts are drafts, not yet tested with hotels. Your answers stay in this browser.'
  };
  root.HG_CFG = CFG;
  if (typeof module !== 'undefined' && module.exports) module.exports = CFG;
})(typeof window !== 'undefined' ? window : globalThis);
