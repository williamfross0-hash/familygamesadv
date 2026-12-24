"""Strict RGB repeat-frame and cross-arm comparison, no tolerance."""
import json,sys
from pathlib import Path
from PIL import Image,ImageChops
root=Path(sys.argv[1]); report=json.loads((root/'report.json').read_text())
expected=json.loads(Path(__file__).with_name('affected.json').read_text())
assert not report['errors'], report['errors']
assert [x['id'] for x in report['cases']]==[x['id'] for x in expected]
def delta(a,b):
    assert a.size==b.size
    d=ImageChops.difference(a,b)
    return {'pixels':sum(p!=(0,0,0) for p in d.getdata()),'bbox':d.getbbox()}
rows=[]
for c in report['cases']:
    a,b=(c['arms'][arm] for arm in ('baseline','candidate'))
    assert a==b,(c['id'],'capture state mismatch',a,b)
    imgs={arm:[Image.open(root/f"{c['id']}-{arm}-{i}.png").convert('RGB') for i in range(3)] for arm in ('baseline','candidate')}
    within={arm:[delta(x[0],y) for y in x[1:]] for arm,x in imgs.items()}
    cross=delta(imgs['baseline'][0],imgs['candidate'][0])
    stable=not any(z['pixels'] for x in within.values() for z in x)
    rows.append({'id':c['id'],'priorPixelDiff':c['priorPixelDiff'],'stable':stable,'within':within,'cross':cross,'pass':stable and cross['pixels']==0})
result={'cases':len(rows),'stable':sum(x['stable'] for x in rows),'exact':sum(x['pass'] for x in rows),'rows':rows}
print(json.dumps(result,indent=2))
sys.exit(0 if result['exact']==len(rows) else 1)
