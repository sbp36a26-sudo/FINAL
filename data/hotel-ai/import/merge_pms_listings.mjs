// One-time merge of pms_listings_2026-12-11.json into vendors.json (match.pms) and systems.json (listRead).
// Rows the reading agent flagged as doubtful are left out (see SKIP). Run: node data/hotel-ai/import/merge_pms_listings.mjs
import fs from 'node:fs';
const D = new URL('../', import.meta.url);
const read = f => JSON.parse(fs.readFileSync(new URL(f, D)));
const L = read('import/pms_listings_2026-12-11.json'), V = read('vendors.json'), S = read('systems.json');
// listed, but not as the product the vendor row covers: left out
const SKIP = [['siemens', 'protel-air'], ['siemens', 'protel-onprem'], ['apaleo', 'guestline'], ['mews', 'guestline'], ['cloudbeds', 'guestline']];
const skip = r => SKIP.some(([v, p]) => r.vendor === v && r.pms === p);
const byId = Object.fromEntries(V.vendors.map(v => [v.id, v]));
let n = 0, left = 0;
for (const r of L.listed) {
  if (skip(r)) { left++; continue; }
  const v = byId[r.vendor]; if (!v) throw new Error('unknown vendor ' + r.vendor);
  v.match = v.match || {}; v.match.pms = v.match.pms || {};
  v.match.pms[r.pms] = { listed: true, url: r.url, checked: L.checked, nameOnList: r.name_on_list };
  n++;
}
// a list counts as read only when at least one vendor was matched on it
const matched = new Set(L.listed.filter(r => !skip(r)).map(r => r.pms));
for (const p of S.pms) {
  const l = L.lists[p.id];
  if (l && matched.has(p.id)) p.listRead = { checked: L.checked, complete: !!l.complete, partnersSeen: l.partnersSeen, source: l.source, note: l.note || '' };
}
fs.writeFileSync(new URL('vendors.json', D), JSON.stringify(V, null, 1) + '\n');
fs.writeFileSync(new URL('systems.json', D), JSON.stringify(S, null, 1) + '\n');
console.log('match.pms facts written:', n, '· left out:', left, '· lists read:', [...matched].join(', '));
