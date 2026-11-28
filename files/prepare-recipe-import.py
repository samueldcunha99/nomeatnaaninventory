"""Extract recipe blocks with provenance. Never edit or execute workbook content."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sheets = json.loads((ROOT / 'recipe-workbook-cells-2026-10-10.json').read_text(encoding='utf-8'))
extra_titles = {
    'No meat naan': [1334, 1346, 1358, 1370, 1382, 1394, 1407, 1420],
    'Cloud kitchen dessert': [210, 1304, 1331],
}

def clean(value):
    return re.sub(r'\s+', ' ', value or '').strip()

blocks = []
for sheet in sheets:
    cols = ('B', 'C', 'D') if sheet['name'] == 'No meat naan' else ('A', 'B', 'C')
    rows = sheet['rows']
    def values(row):
        return {re.match('[A-Z]+', c['cell'])[0]: clean(c.get('value')) for c in row['cells']}
    starts = {int(rows[i-1]['row']) for i, row in enumerate(rows)
              if values(row).get(cols[0], '').lower() in ('ingredients', 'ingredient')}
    starts.update(extra_titles[sheet['name']])
    starts = sorted(starts)
    for i, start in enumerate(starts):
        end = starts[i+1] if i+1 < len(starts) else 100000
        title = next(row for row in rows if int(row['row']) == start)
        tv = values(title)
        content = []
        for row in rows:
            n = int(row['row'])
            if not start < n < end:
                continue
            v = values(row)
            content.append({'row': n, 'name': v.get(cols[0], ''),
                            'quantity': v.get(cols[1], ''), 'referenceRs': v.get(cols[2], ''),
                            'other': {k: value for k, value in v.items() if k not in cols}})
        blocks.append({'sheet': sheet['name'], 'titleRow': start,
                       'name': tv.get(cols[0], ''), 'titleQuantity': tv.get(cols[1], ''),
                       'rows': content})

out = ROOT / 'recipe-workbook-blocks-2026-10-10.json'
out.write_text(json.dumps(blocks, ensure_ascii=True, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'blocks': len(blocks), 'sheets': {s['name']: sum(b['sheet'] == s['name'] for b in blocks) for s in sheets}}))
explicit = []
for block in blocks:
    yields = [r['referenceRs'] for r in block['rows'] if r['quantity'].lower() in ('yield', 'yeild')]
    if any(re.search(r'\b(gm|g|kg|ml|pcs|pce|loaf|lofe|bread|biscuit|shell|cheesecake)\b', y, re.I) for y in yields):
        explicit.append({'sheet': block['sheet'], 'row': block['titleRow'], 'name': block['name'], 'yield': yields,
                         'lines': [{'name': r['name'], 'qty': r['quantity']} for r in block['rows'] if r['name'] and r['name'].lower() not in ('ingredients', 'ingredient') and r['quantity'].lower() not in ('yield', 'yeild', 'total', 'each', 'nos')]})
print(json.dumps(explicit, ensure_ascii=True))
