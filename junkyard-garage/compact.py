import json,sys,math
from pathlib import Path
items=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig'))['objects']
result=[]
seen=set()
for item in items:
    key=item['id']
    assert key not in seen and (not item['parent'] or item['parent'] in seen)
    seen.add(key)
    def vector(field):
        raw=item[field]
        return [round(raw[k],6) for k in ('xyzw' if field=='rotation' else 'xyz')]
    row=dict(id=key,parent=item['parent'],p=vector('position'),s=vector('scale'),q=vector('rotation'),components=item['components'])
    assert all(math.isfinite(x) for x in row['p']+row['s']+row['q'])
    if item['color']:row['color']=item['color']
    if item['texture']:row['texture']=item['texture']
    if 'BoxCollider' in row['components']:row.update(size=vector('size'),center=vector('center'))
    result.append(row)
assert len(result)>1 and len([i for i in seen if '/Shop%20collision.' in i])==13
Path('bay.json').write_text('[\n'+',\n'.join(json.dumps(x,separators=(',',':')) for x in result)+'\n]\n',encoding='utf8')
print(len(seen),'unique scene IDs')
