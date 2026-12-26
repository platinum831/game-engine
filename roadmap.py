"""Rebuild public roadmap totals and read-only HTML from ROADMAP.md."""
from pathlib import Path
import re, json, sys
root = Path(__file__).parent
md, html = (root / name for name in ('ROADMAP.md','roadmap.html'))
source, page = (p.read_text(encoding='utf8') for p in (md,html))
labels = ['🟢 Available','🟡 Partial','🔵 Planned','⚪ Later']
statuses = {}
for name, area, label in re.findall(r'^\| ([^|]+) \| ([^|]+) \| ([^|]+) \|$',source,re.M):
    if name in ('---','Feature'):
        continue
    key = area+'/'+name
    if key in statuses:
        raise ValueError(key)
    statuses[key] = labels.index(label)
expected = []
for line in page.split('const data=' + chr(96))[1].split(chr(96))[0].strip().splitlines():
    _, group, *items = line.split('|')
    for item in items:
        expected.append(group+'/'+re.sub(r'^\d+:','',item).rstrip('*+'))
stages = []
for title, gate, body in re.findall(r'<summary><strong>(JG [^<]+)</strong></summary>\n\n\*\*Pass when\*\* — ([^\n]+)\n(.*?)</details>', source, re.S):
    items = re.findall(r'^\| ([^|]+) \| Junkyard Garage \|', body, re.M)
    stages.append([title,gate,items])
    expected.extend('Junkyard Garage/'+item for item in items)
if not stages or any(not items for _,_,items in stages):
    raise ValueError('Missing conversion stage')
if set(expected) != statuses.keys():
    raise ValueError(set(expected).symmetric_difference(statuses))
summary = ' ・ '.join(f'{label} **{list(statuses.values()).count(i)}**' for i,label in enumerate(labels))
new_md = re.sub(r'^🟢 Available .*$',summary,source,flags=re.M)
encoded = json.dumps({k:statuses[k] for k in expected},ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
block = '// published statuses\nObject.entries('+encoded+').forEach(([id,status])=>rows.find(r=>r.id===id).status=status)\n// end statuses\n'
plan = json.dumps(stages,ensure_ascii=False).replace('<',r'\u003c')
new_plan = 'const conversion='+plan+'\n'
page = re.sub(r'^const conversion=.*\n',lambda _:new_plan,page,flags=re.M)
marker = 'const el=(tag,t)=>'
if page.count(marker)!=1:
    raise ValueError('Missing HTML insertion point')
new_page = re.sub(r'// published statuses\n.*?// end statuses\n','',page,flags=re.S).replace(marker,block+marker)
if '--check' in sys.argv:
    if source != new_md or html.read_text(encoding="utf8") != new_page:
        sys.exit('Run python roadmap.py to refresh totals and the searchable roadmap.')
else:
    md.write_bytes(new_md.encode())
    html.write_bytes(new_page.encode())
print(len(statuses),'roadmap entries validated')

