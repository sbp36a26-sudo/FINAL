/* Hotel AI guide: every option, number and text of the strategy section in one place (handoff brief, 8 Dec 2026).
   Marked here:  AGREED = decided by the team in interviews;  DRAFT = proposed, build as default, easy to change;  OPEN = undecided,
   a stated fallback is used. Change values here, not in strategy.js or app.js. Loaded in the page and in the node tests. */
(function (root) {
  var CFG = {
    version: '0.13.1',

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
      ['gds', 'Global distribution system (GDS)', 'commercial'], ['rms', 'Revenue management system (RMS)', 'commercial'], ['rate-shopper', 'Rate shopper / market data', 'commercial'],
      ['crm', 'Guest database (CRM)', 'commercial'], ['reputation', 'Review and reputation management', 'commercial'], ['sales-catering', 'Sales, catering and events', 'commercial'],
      ['messaging', 'Guest messaging (WhatsApp, chat, email inbox)', 'guest'], ['guest-app', 'Guest app or online check-in', 'guest'], ['kiosk', 'Self-service kiosk', 'guest'], ['door-locks', 'Door locks / mobile key', 'guest'],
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
    /* v0.12.0 (team copy 16 Dec 2026, owner yes 18 Dec 2026): three questions. Tools bought for a job (below, not 'chatgpt' or
       'inside'); general AI assistants ('chatgpt', 0, Administrative); AI features inside software already paid for ('inside', 33 in
       EACH area ticked). Up to ownToolsMax own tools, each ownToolAgency in its own area. Only "In daily use" ('works') counts. */
    aiTools: [['chatbot', 'Guest chatbot or messaging assistant', 67, 'guest'], ['pricing', 'Pricing or revenue tool', 67, 'commercial'], ['upselling', 'Upselling tool', 67, 'commercial'], ['reviews', 'Review replies', 33, 'guest'], ['translation', 'Translation', 33, 'guest'],
      ['chatgpt', 'General AI assistants (ChatGPT, Microsoft Copilot, Gemini, Claude or similar)', 0, 'admin'], ['inside', 'AI features inside software you already pay for', 33, '']],
    jobTools: ['chatbot', 'pricing', 'upselling', 'reviews', 'translation'],
    ownToolAgency: 33,
    ownToolsMax: 5,
    useAnswers: [['works', 'In daily use'], ['not', 'Rarely used']],
    chatAccounts: [['company', 'Accounts the hotel provides', 'Paid for or set up by the hotel'], ['personal', 'Staff’s own accounts', 'Free or paid by staff, even if used for hotel work'], ['both', 'Both', '']],

    /* ---------- Step 5. Your ambition (scenario wording DRAFT, horizon DRAFT: OPEN item 12) ---------- */
    horizon: 'two to three years from now',
    /* v0.12.0 (team copy 16 Dec 2026): four plain boxes per area, a key at the top, and a text for each area at each level. */
    agencyStops: ['AI helps, you do it', 'AI prepares, you approve', 'AI does it, you check after', 'AI does it alone, within your rules'],
    // v0.12.1 (team copy 18 Dec 2026): short names under the four points of each ambition line
    agencyShort: ['AI helps', 'AI prepares', 'AI does it, you check', 'AI alone, in your rules'],
    connShort: ['Separate', 'Some pass it on', 'All through the PMS', 'One shared profile'],
    agencyKey: [['AI drafts or suggests', 'a person decides and does it'], ['AI prepares the whole decision', 'a person approves each one'], ['AI does it straight away', 'a person checks afterwards'], ['AI acts within limits you set', 'people check the results']],
    scenarios: {
      commercial: 'Demand for next Saturday suddenly jumps.',
      guest: 'A guest asks on WhatsApp at 23:00 for a late checkout.',
      ops: 'Two room attendants call in sick at 07:00.',
      admin: '40 supplier invoices arrive at month end.'
    },
    scenarioLevels: {
      commercial: ['The AI flags the jump and suggests a new rate with its reasons. The revenue manager decides and changes the price.',
        'The AI prepares new rates for each room type. The revenue manager clicks Approve, and the rates go out to all channels.',
        'The AI raises the rates and publishes them itself. The revenue manager reviews the changes the next morning.',
        'The AI sets rates on its own between a minimum and a maximum you set. People check the results each week, not each price.'],
      guest: ['The AI writes a reply. The night receptionist reads it, edits it if needed and decides.',
        'The AI checks the room is free until 16:00 and prepares “Yes, until 13:00 for €30”. The receptionist clicks Approve; the reply and the PMS update follow.',
        'The AI answers the guest and updates the PMS itself. The front office manager reviews the night’s replies in the morning.',
        'The AI decides alone within your rules, for example “free until 12:00 if the room is not needed”. People look at the results, not each request.'],
      ops: ['The AI drafts a new room plan. The housekeeping manager reworks it and decides.',
        'The AI rebuilds today’s plan for two fewer attendants, early arrivals first. The housekeeping manager approves it in one tap.',
        'The AI sends the new plan to the attendants’ phones itself. The housekeeping manager checks it on the morning round.',
        'The AI re-plans on its own within rules you set, for example “VIPs and early arrivals first”. People review the day’s results.'],
      admin: ['The AI reads each invoice and fills in a draft entry. The accountant checks every line and books it.',
        'The AI matches each invoice to its order and prepares the booking. The accountant approves them in one batch, looking closely only at the flagged ones.',
        'The AI books the invoices itself. The accountant reviews a list of the unusual ones each Friday.',
        'The AI books and schedules payment on its own, up to a set amount per supplier. People check the monthly report.']
    },
    serviceHint: { 'high-touch': 'Your guests expect a person who knows them: “AI helps” or “AI prepares” keeps a person in front of them.', self: 'Your guests like to do things themselves: letting AI handle routine requests may suit them.' },
    connScenario: 'A guest books a room online and writes in the booking: “nut allergy”.',
    connAsk: 'Where should that note travel by itself?',
    connStops: ['Tools stay separate', 'Some tools pass it on', 'All pass it on, through the PMS', 'One shared guest profile'],
    connText: ['Staff read the note and copy it by hand into the PMS, the restaurant’s list and the housekeeping sheet.',
      'The note reaches the PMS by itself. Reception still tells the restaurant, the spa and housekeeping.',
      'The note reaches every place through the PMS by itself. But each system keeps its own copy of the guest: what the restaurant learns stays in the restaurant.',
      'Every system reads and adds to one guest profile, so what one place learns, every place knows. AI can act on it: it warns the kitchen when the guest books a table and suggests safe dishes.'],
    connPlaces: ['Online booking', 'Restaurant', 'Spa', 'Housekeeping', 'Guest messaging'],
    cdpNote: 'A shared guest profile usually means a guest data platform (CDP) on top of your PMS that merges each system’s record of the guest.',
    /* v0.12.0: what "connected" looks like for each system (step 2, question 6). With no PMS, "PMS" reads "another system". */
    sysEx: {'channel-manager':'rates and availability from the PMS reach Booking.com by themselves','booking-engine':'a booking made online appears in the PMS by itself','crs':'bookings and rates flow between the CRS and the PMS by themselves','gds':'travel agents’ bookings reach the PMS by themselves','rms':'the RMS reads bookings from the PMS and sends prices back by itself','rate-shopper':'competitor prices flow into your pricing by themselves','crm':'guest stays from the PMS appear in the guest database by themselves','reputation':'each review is matched to the guest’s stay in the PMS','sales-catering':'an event booking blocks its rooms in the PMS by itself','messaging':'the inbox shows the guest’s booking and room from the PMS','guest-app':'online check-in updates the booking in the PMS by itself','kiosk':'a guest checks in at the kiosk and the PMS updates by itself','door-locks':'the room key is made from the PMS booking','payments':'a card payment is posted to the guest’s bill in the PMS by itself','pos':'a restaurant bill goes onto the room bill by itself','table-booking':'a table booking shows on the guest’s profile in the PMS','spa-booking':'a spa booking goes onto the room bill by itself','wifi':'Wi-Fi log-in uses the guest’s name and room from the PMS','phone':'call charges go onto the room bill by themselves','housekeeping-app':'a room marked clean shows as ready in the PMS','maintenance':'a room out of order is blocked in the PMS by itself','bms':'heating or cooling starts when the PMS shows a check-in','sensors':'sensors tell the PMS or housekeeping a room is empty','procurement':'stock orders follow the occupancy forecast from the PMS','accounting':'the day’s revenue goes into accounting without re-typing','erp':'revenue from the PMS reaches the ERP by itself','hr-payroll':'staff rotas use the occupancy forecast from the PMS','bi':'reports pull figures from the PMS by themselves'},

    /* ---------- Scoring (whole block DRAFT; OPEN items 4 and 10) ---------- */
    stopValues: [0, 33, 67, 100],
    rankWeights: [4, 3, 2, 1], // v0.5.0: four areas
    cut: 50,
    connToday: { none: 0, some: 40, most: 80 },
    openApiBonus: 20,
    notReallyWeight: 0, // OPEN item 10: "Not really" tools are ignored (weight 0); set 0.5 for half weight

    /* ---------- Quadrants (names AGREED; paragraphs and examples DRAFT, examples invented: OPEN item 6) ---------- */
    quadrants: {
      explore: { name: 'Explore', mean: 'AI helps your team one tool at a time; people decide everything.', text: 'AI helps your team write, translate and think, one tool at a time. People decide everything. Low risk, quick to start, a good way to learn what works.', example: 'A 35-room rural owner-operated hotel uses ChatGPT to draft review replies and a translation tool for guest emails. The owner reads and sends each one.' },
      automate: { name: 'Automate', mean: 'Single tools take over clear, repetitive tasks on their own, within limits.', text: 'Single tools take over clear, repetitive tasks on their own, within limits you set. Staff step in only for exceptions.', example: 'A 60-room midscale city hotel lets its pricing tool publish rates between a set minimum and maximum, and a WhatsApp assistant answers routine questions 24/7, handing over when stuck.' },
      integrate: { name: 'Integrate', mean: 'Your systems share data, so AI can suggest across departments; people decide.', text: 'Your systems share data, so AI can suggest across departments. People still make the call.', example: 'A 120-room upscale resort links PMS, POS and CRM. AI suggests a personal upsell for each arrival; the front desk decides whether to offer it.' },
      orchestrate: { name: 'Orchestrate', mean: 'Connected AI tools act together across your systems, within limits you set.', text: 'Connected AI agents act together across your systems. People set the limits beforehand and check the results afterwards, not each decision.', example: 'A 220-room city hotel: when a group cancels, AI updates the forecast, reprices, reopens channels and adjusts housekeeping rosters. The revenue manager reviews each morning.' }
    },
    quadAxis: { explore: ['AI suggests', 'Tools work alone'], automate: ['AI decides, within limits', 'Tools work alone'], integrate: ['AI suggests', 'Tools share data'], orchestrate: ['AI decides, within limits', 'Tools share data'] },
    ceiling: 'Your target is a ceiling: the most AI you would accept in each area. You do not have to reach it everywhere; move up only where it pays off.',
    shadow: { head: 'Watch out for shadow AI', text: 'Staff use AI assistants on their own accounts. What they type in (guest names, emails, booking details) leaves the hotel with no data processing agreement, and some free plans use chats to train their AI. You cannot see it or delete it.',
      steps: ['Give staff a hotel account for the assistant they already use.', 'Write a one-page rule: what may be typed in, and what never (guest data, passwords, contracts).', 'Add it to your AI Register with an owner.'] },
    register: { head: 'AI already running: add it to your AI Register', shadow: 'General AI assistants on staff’s own accounts.', switchedOn: 'AI features in your software were switched on without a decision. Find out what they do and with which data, then keep them or switch them off.', unsure: 'Ask your software companies which AI features are switched on for you.', own: ': add it with its owner and what it does.' },
    insideUnsure: 'Ask each software company: “Does your product use AI, and is it switched on for us?” You can go on; your result will remind you.',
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
    /* ---------- v0.12.0 (team copy 16 Dec 2026, owner yes 18 Dec 2026): the Introduction, "Is AI the answer?" ----------
       The guide's own wording of the five questions (ids and Yes/No answers as in the shared readiness content, which /FINAL/ uses
       and which stays unchanged). Used in the Introduction and for the readiness check's own idea. The verdict rule is the shared
       one (R2Logic.verdict); only its words are the guide's. */
    intro: {
      lead: 'First, check whether you need AI at all. Many problems have a simpler fix: an automatic email, a checklist or a change in who does what.',
      flowCap: ['Complaints and lost revenue are symptoms. The causes are steps in the process behind them.', 'Follow it from start to end and find the steps that slow it down. Check them here, one at a time.'],
      sym: ['What goes wrong?', 'For example: guests wait for their room at check-in'],
      step: ['A step that causes it', 'For example: planning the cleaning order'],
      /* v0.12.2 (council, owner yes 18 Dec 2026): question 1 asked the same way round as the others, so Yes points towards AI.
         Only the labels turn: the saved values keep the shared rule's meaning ('y' = a rule will do, stop; 'n' = needs judgement). */
      q1Answers: [['n', 'Yes'], ['y', 'No']],
      aiMeans: 'Here, AI means software that learns from examples and handles cases that differ, like drafting replies or forecasting demand. Fixed rules and automatic messages are not AI.',
      notStep: ['Is the problem staffing or demand, not one step?', 'Start with the strategy instead'],
      example: { lead: 'Guests wait at check-in because their room is not ready. The process behind it:',
        chain: [['Guest checks out'], ['Housekeeping learns the room is free', 'They hear late. Fix: the PMS alerts them at each check-out. No AI needed.'], ['Supervisor plans the cleaning order', 'Too many changes to plan by hand. Worth checking for AI.'], ['Room is cleaned and inspected'], ['Room shows as ready in the PMS']] },
      signs: ['information is typed twice or copied between systems', 'someone searches for information or calls a colleague', 'someone waits for another person', 'mistakes are fixed or work is redone', 'the same question is answered again and again', 'information stays on paper, a whiteboard or WhatsApp', 'work runs into overtime', 'only one person knows how to do it'],
      signsNote: 'These show lost time, not that AI is the fix.',
      questions: {
        q1: { q: 'Does this step need judgement, because each case is different?', yes: 'guest emails, tomorrow’s demand', no: 'a fixed rule does it, like “send an email 3 days before arrival” or “reorder towels below 200”',
          why: 'AI only helps when a step needs judgement. If fixed rules can do it, ordinary software is cheaper and easier to fix.', who: 'the head of the department, and your software vendor or IT' },
        q2: { q: 'Does this step happen often enough, or cost enough, to be worth improving?', why: 'AI costs money to set up, run and check. A rare or small step will not pay that back.', who: 'the head of the department, and finance or the GM' },
        q3: { q: 'Are there past records of this step that show what a good result looks like?', yes: 'past emails and replies, arrival times, photos; paper counts once digitised', no: 'never written down',
          why: 'AI learns from examples. Without many past cases, it has little to learn from or be tested on.', who: 'the head of the department, or IT' },
        q4: { q: 'AI is sometimes wrong. If it gets this step wrong, would someone catch it before it harms a guest or the hotel?', yes: 'a person checks each result, or a mistake does little harm', no: 'a chatbot telling guests which dishes are safe for their allergy, with no one checking',
          why: 'No AI is right every time. Where a mistake is caught in time or does little harm, AI helps. Where one mistake could hurt a guest or cost a lot, keep a person in charge or use fixed rules.', who: 'the head of the department, and whoever looks after risk and data protection (often the GM)' },
        q5: { q: 'Is there a number that would show this step got better, and do you know it today?', yes: '“wait at check-in: 12 minutes”, “rooms ready by 15:00: 70%”', no: 'only a general aim, like “better reviews”',
          why: 'This number is your KPI: a time, a count, a share or a score. Without today’s figure you cannot tell later whether AI worked.', who: 'the head of the department or the GM' }
      },
      out: { q2: ['Probably not worth it.', 'Look again if the volume grows, or if software you already pay for adds it.'], q3: ['Too few examples to learn from.', 'Start keeping these cases digitally, then check again.'],
        q4: ['Keep this step with a person, or use fixed rules.', 'AI could still prepare information for the person who decides.'], q5: ['Choose the number first.', 'Write down which number and where it stands today, then check again.'] },
      stop: ['A simpler fix will do for {step}. No AI needed.', 'Set up a rule, a report or an automatic message in the software you already have, or change who does what. Ask your software vendor first.'],
      stopShort: 'A simpler fix will do. No AI needed.',
      go: ['Worth exploring with AI for {step}.', 'A good way to start: AI drafts or proposes, and a person approves.'],
      goShort: 'Worth exploring with AI.',
      fixFirst: 'If the step is slow because of how the work is organised (waiting, typing twice, paper), fix that first. AI on a broken process only goes wrong faster.',
      guess: 'Guessed an answer? Check it with the people named under “Why this matters”.'
    },
    disclaimer: 'Made by SBP Group 36. Scoring and texts are drafts, not yet tested with hotels. Your answers stay in this browser.'
  };
  root.HG_CFG = CFG;
  if (typeof module !== 'undefined' && module.exports) module.exports = CFG;
})(typeof window !== 'undefined' ? window : globalThis);
