/* One-time builder for systems.json (11 Dec 2026). Ids and names come from the guide's own lists (tools/suite/src/config.js) so the
   two never drift; the partner-list links come from Part A of
   research_notes/Vendor research Dec 2026/Sources_for_vendor_matching_2026-12-11.md (pages opened 11 Dec 2026 unless marked).
   After this, systems.json is the master: edit it by hand and run `node data/hotel-ai/check.mjs`.
   Run from the repo root: node data/hotel-ai/import/make_systems.mjs [--force] */
import { readFileSync, writeFileSync, existsSync } from 'fs';
import vm from 'vm';
const ctx = {}; vm.runInNewContext(readFileSync(new URL('../../../tools/suite/src/config.js', import.meta.url), 'utf8'), { window: ctx, globalThis: ctx });
const CFG = ctx.HG_CFG;
const OUT = new URL('../systems.json', import.meta.url);
if (existsSync(OUT) && !process.argv.includes('--force')) { console.error('systems.json exists and may hold hand edits. Use --force to overwrite.'); process.exit(1); }

const L = (url, what, opened = true, official = true) => ({ url, what, opened, official });
/* Per PMS: who owns it now, the public partner list, the count the page states, and what is missing. */
const PMS = {
  'opera-onprem': { maker: 'Oracle', partnerList: null,
    nearest: L('https://marketplace.oracle.com/listings?productsGroup=APPLICATION&product=Hospitality%20Cloud', 'Oracle Marketplace, filter "OPERA 5 Hosted" (101 listings)'),
    count: null, gap: 'No own public partner list. On-premise interfaces are certified case by case and not published.' },
  'opera-cloud': { maker: 'Oracle',
    partnerList: L('https://marketplace.oracle.com/listings?productsGroup=APPLICATION&product=Hospitality%20Cloud', 'Oracle Marketplace, Hospitality Cloud'),
    count: 'OPERA Cloud 427, OHIP 442 listings (page, 11 Dec 2026)', partnerPage: 'Search by vendor name: listing URLs have no single pattern.',
    tiers: 'Oracle Validated badge', gap: null },
  'mews': { maker: 'Mews', partnerList: L('https://www.mews.com/en/products/marketplace', 'Mews Marketplace, A–Z with category tags'),
    count: '1,000+ integrations (page, 11 Dec 2026)', partnerPage: 'https://www.mews.com/en/products/marketplace/<partner-slug>', gap: null },
  'apaleo': { maker: 'Apaleo', partnerList: L('https://store.apaleo.com/', 'Apaleo Store, with category pages and an AI-powered collection'),
    count: '"100 apps" in the page description (looks out of date, unverified)', partnerPage: 'https://store.apaleo.com/apps/<app-slug>', gap: null },
  'protel-onprem': { maker: 'Planet (formerly Protel)', partnerList: L('https://store.protel.io/', 'planet Marketplace (one list for all Planet PMSs)'),
    count: 'more than 1,000 apps (page, 11 Dec 2026)', partnerPage: 'https://store.protel.io/#/service-store/detailed/<app-id>',
    tiers: 'Preferred / Certified / Registered', gap: 'The list does not separate on-premise from Protel Air: check each partner page.' },
  'protel-air': { maker: 'Planet (formerly Protel)', partnerList: L('https://store.protel.io/', 'planet Marketplace (one list for all Planet PMSs)'),
    count: 'more than 1,000 apps (page, 11 Dec 2026)', partnerPage: 'https://store.protel.io/#/service-store/detailed/<app-id>',
    tiers: 'Preferred / Certified / Registered', gap: 'The list does not separate on-premise from Protel Air: check each partner page.' },
  'cloudbeds': { maker: 'Cloudbeds', partnerList: L('https://www.cloudbeds.com/integrations/', 'Cloudbeds Marketplace, filters by category, language, country'),
    count: '450+ integration partners (API page, 11 Dec 2026)', partnerPage: 'https://www.cloudbeds.com/integrations/<partner-slug>/', gap: null },
  'roomraccoon': { maker: 'RoomRaccoon', partnerList: L('https://roomraccoon.com/integrations/', 'Integrations Hub with category filter'),
    count: null, partnerPage: 'https://roomraccoon.com/integrations/<category>/<partner> (not always)', gap: 'No count on the page; the hub is hidden from search engines.' },
  'sabeeapp': { maker: 'SabeeApp', partnerList: L('https://www.sabeeapp.com/marketplace', 'SabeeApp Marketplace, filters by country and category'),
    count: '91 integrations (page, 11 Dec 2026)', partnerPage: 'https://www.sabeeapp.com/marketplace/<partner>', tiers: 'Preferred Partners', gap: null },
  'guestline': { maker: 'Access Hospitality (The Access Group), since July 2023',
    partnerList: L('https://www.theaccessgroup.com/en-gb/hotels/resources/partnerships-and-integrations/', 'Access Hospitality partner names, "a selection", shared by all Access hotel products'),
    count: null, crossCheck: L('https://hoteltechreport.com/operations/property-management-systems/rezlynx', 'Hotel Tech Report, Rezlynx profile', true, false),
    gap: 'Only a name list, no partner pages, not only Guestline: treat as incomplete.' },
  'clock': { maker: 'Clock Software', partnerList: L('https://www.clock-software.com/products/integrations', 'All partners on one page, grouped by type'),
    count: null, crossCheck: L('https://hoteltechreport.com/clock-software/integrations', 'Hotel Tech Report, 111 recommended apps', true, false),
    gap: 'No count and no partner pages.' }
};
const pms = CFG.pms.map(([id, name, open]) => {
  if (id === 'other' || id === 'none') return { id, name, kind: 'choice' };
  const p = PMS[id];
  if (!p) throw new Error('No partner-list entry for PMS ' + id);
  return { id, name, kind: 'pms', openApiInGuide: open, ...p, checkedOn: '2026-12-11' };
});
const types = CFG.systems.map(([id, name, area]) => ({ id, name, area, note: 'Asked as a type, not a product: matched from each vendor\'s integrations page.' }));
const doc = {
  meta: { name: 'Hotel systems: PMS partner lists and system types', version: '1.0', updated: '2026-12-11',
    status: 'Ids and names copied from tools/suite/src/config.js (the check stops if they differ). Partner lists from the sources list, Part A.',
    caution: 'A marketplace listing means the vendor claims an integration. It does not say how deep it is (read-only, two-way, certified).' },
  pms, types
};
writeFileSync(OUT, JSON.stringify(doc, null, 1) + '\n');
console.log('pms', pms.length, 'types', types.length);
