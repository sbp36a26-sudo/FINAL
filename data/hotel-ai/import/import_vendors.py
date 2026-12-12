#!/usr/bin/env python3
"""One-time import that built vendors.json and systems.json (11 Dec 2026).

Kept so anyone can see where every row came from. After this import, vendors.json is the master:
edit it by hand (or with a new script) and run `node data/hotel-ai/check.mjs`. Do NOT re-run this
script over a vendors.json that has been edited since, or the edits are lost (it refuses unless --force).

Inputs (all in the repo):
  1. tools/use-case-catalogue/index.html          catalogue: example vendors per use case ("c" sources) and the company list (cos)
  2. research_notes/Vendor research Dec 2026/grok_hotel_ai_vendors_2026-12-07.xlsx   Grok list (per-department sheets, leads, ownership)
  3. research_notes/Vendor research Dec 2026/batch1..5_*.md                          our own search (tables per use case, leads)
  4. research_notes/Vendor research Dec 2026/Sources_for_vendor_matching_2026-12-11.md   links per vendor (Part B)
Run from the repo root:  python3 data/hotel-ai/import/import_vendors.py [--force]
"""
import json, re, sys, os, glob
from urllib.parse import urlparse
import openpyxl

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'data', 'hotel-ai')
RN = os.path.join(ROOT, 'research_notes', 'Vendor research Dec 2026')
TODAY = '2026-12-11'

if os.path.exists(os.path.join(OUT, 'vendors.json')) and '--force' not in sys.argv:
    sys.exit('vendors.json exists and may hold hand edits. Re-run with --force only if you mean to overwrite it.')

# ---------- catalogue ----------
cat_html = open(os.path.join(ROOT, 'tools/use-case-catalogue/index.html'), encoding='utf-8').read()
CAT = json.loads(re.search(r'<script id="data" type="application/json">([\s\S]*?)</script>', cat_html).group(1))
UC = {}
for d in CAT['depts']:
    for i, u in enumerate(d['uses']):
        UC[f"{d['id']}-{i+1}"] = {'dept': d['id'], 'deptName': d['name']}
DEPT_BY_NAME = {d['name']: d['id'] for d in CAT['depts']}

# ---------- name keys and hand-made aliases ----------
def key(name):
    n = (name or '').split(' (')[0]                  # drop " (...)" notes (some are nested)
    n = re.split(r'\s+[–-]\s+|:|,', n)[0]            # drop " – product" / ": product"
    n = n.lower().replace('&', 'and')
    n = re.sub(r'[^a-z0-9]+', '', n)
    return n

# Names that mean the same company (left: key as written somewhere, right: the key we keep). Checked by hand.
ALIAS = {
    'ideassas': 'ideas', 'ideasasascompany': 'ideas', 'duettoinclflyr': 'duetto',
    'mewsrms': 'mews', 'mewsrmspoweredbyatomize': 'mews', 'atomize': 'mews', 'atomizemews': 'mews',
    'oraclehospitality': 'oracle', 'oracleopera': 'oracle', 'oracleoperacloud': 'oracle',
    'amadeushospitality': 'amadeus', 'accessgroup': 'theaccessgroup', 'accesshospitality': 'theaccessgroup',
    'procurewizard': 'theaccessgroup', 'flyr': 'flyrhospitality', 'microsoft365copilot': 'microsoft',
    'sabrehospitality': 'aven', 'quicktext': 'quinta', 'beekeeper': 'lumapps', 'googlecloud': 'google',
    '5minsai': '5mins', 'assaabloyglobalsolutionsvingcard': 'assaabloyvingcard', 'flrobotics': 'flaerobotics',
    'linentechnologytrackinglinentech': 'linentech', 'mapalgroup': 'mapal', 'microsoftcopilotstudio': 'microsoft',
    'quicktextquinta': 'quinta', 'sertifibyflywire': 'sertifi', 'servioo.ai': 'servioo', 'serviooai': 'servioo', 'servioo': 'servioo',
    'awsamazonwebservices': 'amazonwebservices', 'aws': 'amazonwebservices', 'planetprotel': 'planet', 'protel': 'planet',
}
# Display name to keep when a company has been renamed or written several ways
NAME = {'quinta': 'Quinta', 'linentech': 'LinenTech', 'mapal': 'MAPAL Group', 'sertifi': 'Sertifi', 'flaerobotics': 'FLÆ Robotics',
        'assaabloyvingcard': 'ASSA ABLOY / Vingcard', '5mins': '5mins.ai'}
def k2(name):
    k = key(name)
    return ALIAS.get(k, k)

def slug(name):
    s = name.split(' (')[0].strip().lower()
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s or 'vendor'

V = {}        # key -> record
ORDER = []
def rec(name, clean=None):
    k = k2(name)
    if k not in V:
        nm = clean or NAME.get(k) or name.split(' (')[0].strip()
        V[k] = {'id': None, 'name': nm, 'also': [], 'type': None, 'hotelSpecific': None,
                'hq': None, 'owner': None, 'uses': {}, 'links': {}, 'from': set(), 'notes': []}
        ORDER.append(k)
    r = V[k]
    if name != r['name'] and name not in r['also']:
        r['also'].append(name)
    return r

def add_use(r, uc, src, **f):
    if uc not in UC:
        r['notes'].append(f'{src}: use case "{uc}" is not in the catalogue, row skipped')
        return
    u = r['uses'].setdefault(uc, {'id': uc, 'evidence': []})
    ev = {k: v for k, v in f.items() if v not in (None, '', 'none found', '-', '–')}
    pr = str(ev.get('proof') or '')
    links = re.findall(r'https?://[^\s;),]+', pr)
    if pr and (len(links) != 1 or links[0] != pr.strip()):   # proof cell with text or several links: first link is the proof
        if links:
            ev['proof'] = links[0]
        else:
            ev.pop('proof')
        ev['proofNote'] = pr
    ev['from'] = src
    u['evidence'].append(ev)
    r['from'].add(src)

# ---------- 1. catalogue ----------
TYPE = {'Hospitality software': 'hospitality-software', 'AI-native startup': 'ai-startup', 'Horizontal tech': 'general-tech'}
for c in CAT['cos']:
    r = rec(c['n'])
    r['type'] = TYPE.get(c['t'], c['t'])
    if c['t'] == 'Horizontal tech':
        r['hotelSpecific'] = False
    r['catalogueName'] = c['n']
    r['from'].add('catalogue')
    r['catalogueDepts'] = sorted({DEPT_BY_NAME.get(dn, dn) for dn in (c.get('d') or {})})
for d in CAT['depts']:
    for i, u in enumerate(d['uses']):
        uc = f"{d['id']}-{i+1}"
        for s in u.get('srcs') or []:
            if s[0] == 'c':
                r = rec(s[1])
                r.setdefault('catalogueName', s[1])
                add_use(r, uc, 'catalogue', what=s[2], proof=s[3] if len(s) > 3 else None, proofType='as cited in the catalogue')

# ---------- 2. Grok xlsx ----------
wb = openpyxl.load_workbook(os.path.join(RN, 'grok_hotel_ai_vendors_2026-12-07.xlsx'), read_only=True)
LEADS = []
OWNER = []
def hq_parse(s):
    s = (s or '').strip()
    if not s or s.lower().startswith('not confirmed'):
        return None
    m = re.match(r'^([^(]+?)\s*(\((.*)\))?$', s)
    country = (m.group(1) if m else s).strip()
    url = re.search(r'https?://\S+?(?=[),\s]|$)', s)
    # onPage: the source says it gave a page; checked: our team opened it (always False at import)
    return {'country': country, 'source': url.group(0) if url else None, 'onPage': bool(url), 'checked': False, 'note': s}
for ws in wb.worksheets:
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        continue
    h = [str(x or '') for x in rows[0]]
    if h and h[0] == 'Use-case ID' and len(h) >= 8:
        for row in rows[1:]:
            if not row or not row[0]:
                continue
            uc, vendor, product, what, hq, eu, ai, proof, ptype = (list(row) + [None] * 9)[:9]
            r = rec(str(vendor))
            if not r['hq']:
                r['hq'] = hq_parse(hq)
            add_use(r, str(uc).strip(), 'grok', product=product, what=what, euHotel=eu,
                    aiStated=(str(ai).lower().startswith('yes') if ai else None), proof=proof, proofType=ptype)
    elif ws.title == 'Unverified leads':
        for row in rows[1:]:
            if row and row[2]:
                LEADS.append({'uses': str(row[1] or ''), 'name': str(row[2]), 'why': str(row[3] or ''), 'from': 'grok'})
    elif ws.title == 'Ownership changes':
        for row in rows[1:]:
            if row and row[0]:
                OWNER.append({'vendor': str(row[0]), 'change': str(row[1] or ''), 'source': str(row[2] or ''), 'from': 'grok'})

# ---------- 3. own search (batch files) ----------
def cells(line):
    return [c.strip() for c in line.strip().strip('|').split('|')]
for f in sorted(glob.glob(os.path.join(RN, 'batch*.md'))):
    cur, mode, hdr = None, None, None
    for line in open(f, encoding='utf-8'):
        if line.startswith('#'):
            m = re.search(r'\b([a-z]{2,3}-\d+)\b', line)
            low = line.lower()
            if 'unverified' in low:
                mode, cur = 'leads', None
            elif m and line.startswith('##'):
                mode, cur = 'rows', m.group(1)
            elif line.startswith('## '):
                mode, cur = None, None
            hdr = None
            continue
        if not line.startswith('|'):
            continue
        c = cells(line)
        if set(''.join(c)) <= set('-: '):
            continue
        if hdr is None:
            hdr = [x.lower() for x in c]
            continue
        if mode == 'rows' and cur and hdr[0] == 'vendor':
            row = dict(zip(hdr, c))
            r = rec(row['vendor'])
            hq = row.get('hq', '')
            if not r['hq'] and hq and not hq.lower().startswith('not on page'):
                r['hq'] = {'country': re.sub(r'\s*\(.*\)', '', hq).strip(), 'source': None,
                           'onPage': '(page)' in hq, 'checked': False, 'note': hq}
            add_use(r, cur, 'own', what=row.get('what it does'), euHotel=row.get('european hotel evidence'),
                    proof=row.get('source url'), proofType=row.get('type of proof'))
        elif mode == 'leads' and len(c) >= 3 and hdr[0].startswith('use case'):
            LEADS.append({'uses': c[0], 'name': c[1], 'why': c[2], 'from': 'own'})

# ---------- 4. links (Part B of the sources list) ----------
SRC_MD = open(os.path.join(RN, 'Sources_for_vendor_matching_2026-12-11.md'), encoding='utf-8').read()
partb = SRC_MD.split('## Part B', 1)[1]
def urls(cell):
    out = []
    for m in re.finditer(r'(https?://[^\s;)]+)\s*(\((map|search|opened|proof)[^)]*\))?', cell):
        out.append({'url': m.group(1).rstrip('.,'), 'seen': m.group(3) or 'listed'})
    return out
LINK_COLS = ['home', 'about', 'integrations', 'whoFor', 'languages', 'privacy']
GENERIC_WORDS = ('not hotel-specific', 'generic', 'enterprise hr', 'consulting firm', 'an agency', 'consultancy')
for line in partb.splitlines():
    if not line.startswith('| ') or line.startswith('| Vendor') or line.startswith('|---'):
        continue
    c = cells(line)
    if len(c) < 9:
        continue
    r = rec(c[0])
    for col, cell in zip(LINK_COLS, c[2:8]):
        for u in urls(cell):
            lst = r['links'].setdefault(col, [])
            if u['url'] not in [x['url'] for x in lst]:
                lst.append(u)
    note = c[8].strip()
    if note and note not in r['notes']:
        r['notes'].append(note)
    if any(w in note.lower() for w in GENERIC_WORDS):
        r['hotelSpecific'] = False
    r['from'].add('links')

# Generic business tools named in the sources list's notes
gen = re.search(r'Not hotel-specific[^\n]*?: for example ([^\n]*)', SRC_MD)
if gen:
    for n in re.split(r',\s*|;\s*', gen.group(1)):
        n = re.sub(r'\b(Hanse Holding is.*|Three Sixty Marketing.*)$', '', n).strip(' .')
        if n and k2(n) in V:
            V[k2(n)]['hotelSpecific'] = False

# Ownership changes: Grok sheet + the sources list's notes (as text with its source)
OWN_NOTES = re.search(r'Ownership changes seen: ([^\n]*)', SRC_MD).group(1)
for o in OWNER:
    k = k2(o['vendor'])
    if k in V:
        V[k]['owner'] = {'note': o['change'], 'source': o['source'], 'checked': False}

# ---------- assemble ----------
# Removed by the owner on 12 Dec 2026: the companies changed business (thegro.ai now sells AI sales
# software, miravela.ai is now an AI image and video tool), so they no longer fit their use cases.
REMOVED = {'gro', 'miravela'}
ORDER = [k for k in ORDER if k not in REMOVED]
ids = set()
vendors = []
for k in sorted(ORDER, key=lambda k: V[k]['name'].lower()):
    r = V[k]
    vid = slug(r['name'])
    while vid in ids:
        vid += '-2'
    ids.add(vid)
    uses = sorted(r['uses'].values(), key=lambda u: (list(UC).index(u['id'])))
    status = 'catalogue' if 'catalogue' in r['from'] else ('researched' if uses else 'lead')
    out = {
        'id': vid, 'name': r['name'], 'also': r['also'], 'status': status,
        'type': r['type'], 'hotelSpecific': r['hotelSpecific'],
        'hq': r['hq'], 'owner': r['owner'],
        'uses': uses,
        'catalogueDepts': r.get('catalogueDepts', []),
        'links': r['links'],
        'match': {'pms': {}, 'size': None, 'languages': None, 'dataInEurope': None},
        'from': sorted(r['from']), 'notes': r['notes'],
    }
    vendors.append(out)

doc = {
    'meta': {
        'name': 'Hotel AI vendors (central list)',
        'version': '1.0', 'updated': TODAY,
        'status': 'Imported 11 Dec 2026 from the catalogue, the Grok list, our own search and the sources list. Facts marked checked:false and every link marked "map" or "search" must be opened before use.',
        'rules': ['No ranking and no recommendation: the guide shows a pool.', 'Never cite AIHA; no Wikipedia.',
                  'A match fact counts only with a URL and the date it was checked.'],
        'ownershipNotes': OWN_NOTES,
    },
    'vendors': vendors,
    'leads': LEADS,
}
os.makedirs(OUT, exist_ok=True)
json.dump(doc, open(os.path.join(OUT, 'vendors.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('vendors', len(vendors), 'leads', len(LEADS))
from collections import Counter
print(Counter(v['status'] for v in vendors))
