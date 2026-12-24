"""QA-only native APNG vs WebP causal diagnostic; not a deployable artwork edit.
All original RGBA frames, exact native delays, sizes and loop retained.
Full-frame SOURCE composition prevents blending/disposal artifact. Explicit
APNG chunks preserve the duplicate first pose (Pillow save_all can merge it).
No frame-duration compensation, app-level stepping, or source mutation.
"""
from pathlib import Path
from PIL import Image
from io import BytesIO
from hashlib import sha256
import json, struct, zlib, os

arm=os.environ['RIG219_CONTAINER']
assert arm in ('webp','apng')
def sha(p): return sha256(p.read_bytes()).hexdigest()
def chunk(kind,data):
    return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data)&0xffffffff)
def frames(fp):
    im=Image.open(fp)
    data=[]
    for i in range(im.n_frames):
        im.seek(i); im.load()
        data.append((im.convert('RGBA'),round(im.info['duration'],6)))
    assert im.info.get('loop')==0
    return data
def png_payload(im):
    b=BytesIO(); im.save(b,format='PNG',compress_level=6)
    s=b.getvalue(); i=8; payload=[]
    while i<len(s):
        n=struct.unpack('>I',s[i:i+4])[0]
        if s[i+4:i+8]==b'IDAT': payload.append(s[i+8:i+8+n])
        i+=n+12
    assert i==len(s) and payload
    return b''.join(payload)
def make_apng(data):
    w,h=data[0][0].size
    o=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))
    o+=chunk(b'acTL',struct.pack('>II',len(data),0))
    seq=0
    for i,(im,delay) in enumerate(data):
        assert delay==int(delay) and 0<delay<65536 and im.size==(w,h)
        o+=chunk(b'fcTL',struct.pack('>IIIIIHHBB',seq,w,h,0,0,int(delay),1000,0,0));seq+=1
        p=png_payload(im)
        if i==0: o+=chunk(b'IDAT',p)
        else: o+=chunk(b'fdAT',struct.pack('>I',seq)+p);seq+=1
    return o+chunk(b'IEND',b'')
def once(s,old,new):
    assert s.count(old)==1,(old,s.count(old));return s.replace(old,new)
rows=[]
for root in (Path('living-actions/native/frog-repairs-rig173'),Path('living-actions/native/frog-repairs-rig181'),Path('living-actions/native/frog-repairs-rig195-p12')):
    for p in sorted(root.glob('frog-[67]-*.webp')):
        if p.name.endswith('-still.webp'): continue
        before=sha(p); f=frames(p); mode='thumb' if '-thumb' in p.name else 'game'
        assert len(f) in (29,30) and f[0][0].tobytes()==f[1][0].tobytes()
        assert (f[0][1],f[1][1])==((12,288) if mode=='thumb' else (12,168))
        q=p if arm=='webp' else p.with_suffix('.png')
        if arm=='apng': q.write_bytes(make_apng(f))
        g=frames(q)
        assert len(f)==len(g)
        for (a,da),(b,db) in zip(f,g):
            assert a.size==b.size and a.tobytes()==b.tobytes() and da==db,(p,a.size,b.size,da,db)
        assert sha(p)==before
        rows.append({'source':str(p),'diagnostic_route':str(q),'source_sha256':before,'container_sha256':sha(q),'size':f[0][0].size,'all_rgba_frames_exact':True,'frames':len(f),'delays_ms':[x[1] for x in f],'cycle_ms':sum(x[1] for x in f),'source_unmodified':True,'loop':0})
assert len(rows)==25
p=Path('living-set-motion.js')
changes=[]
if arm=='apng':
    before=sha(p); s=p.read_text()
    substitutions=[
        ("img.dataset.nativeUrl=selected+'.webp';","img.dataset.nativeUrl=selected+'.png';"),
        ("const clip=selected+'.webp',still=selected+'-still.webp';","const clip=selected+'.png',still=selected+'-still.webp';"),
        (r"!/^image\/webp(?:;|$)/i.test",r"!/^image\/png(?:;|$)/i.test")
    ]
    for a,b in substitutions:s=once(s,a,b);changes.append([a,b])
    p.write_text(s)
else: before=sha(p)
Path('frog-qa-evidence/container-diagnostic-audit.json').write_text(json.dumps({'arm':arm,'source_frames_all_exact':True,'source_webp_unchanged':True,'runtime_generated_qa_only':True,'generated_runtime_sha256_before':before,'generated_runtime_sha256_after':sha(p),'generated_runtime_substitutions':changes,'rows':rows},indent=2))
print('25 native container exact RGBA+duration audits',arm)
