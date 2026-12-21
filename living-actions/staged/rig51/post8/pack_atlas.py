from PIL import Image
from pathlib import Path
import numpy as np, hashlib, json
root=Path(__file__).parent
source=root.parent/'post89-agent/living-actions/native/post-8-game.webp'
out=root/'living-actions/ground'; out.mkdir(parents=True,exist_ok=True)
im=Image.open(source); assert im.n_frames==16 and im.size==(256,256)
poses=[]; registrations=[]; near_front=[]; near_rear=[]
for i in range(im.n_frames):
    im.seek(i); pose=im.convert('RGBA')
    aa=np.array(pose)[:,:,3]
    # Rigid pixel alignment only. The authored near-side front tire (x>80,<125)
    # defines ground contact. Whole-actor shift keeps both wheel orientations intact.
    y,x=np.where((aa>100)&(np.indices(aa.shape)[1]>80)&(np.indices(aa.shape)[1]<125))
    dy=207-int(y.max())
    aligned=Image.new('RGBA',pose.size); aligned.paste(pose,(0,dy))
    a=np.array(aligned)[:,:,3]
    yf=np.where((a>100)&(np.indices(a.shape)[1]>80)&(np.indices(a.shape)[1]<125))[0]
    yr=np.where((a>100)&(np.indices(a.shape)[1]>165)&(np.indices(a.shape)[1]<215))[0]
    near_front.append(int(yf.max())); near_rear.append(int(yr.max())); registrations.append(dy)
    poses.append(aligned)
metrics=[]
for mode,cell,cycle in [('game',256,1360),('thumb',112,2240)]:
    atlas=Image.new('RGBA',(4*cell,4*cell)); frames=[]; bounds=[]
    for i,pose in enumerate(poses):
        f=pose if cell==256 else pose.resize((cell,cell),Image.Resampling.LANCZOS)
        atlas.paste(f,(i%4*cell,i//4*cell))
    target=out/f'post-8-actor-atlas-{mode}.webp';atlas.save(target,lossless=True,method=4)
    decoded=Image.open(target).convert('RGBA');assert decoded.size==(cell*4,cell*4)
    for i in range(16):
        f=decoded.crop((i%4*cell,i//4*cell,(i%4+1)*cell,(i//4+1)*cell))
        a=np.array(f)[:,:,3]; y,x=np.where(a>20); bounds.append([int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1)])
        bg=Image.new('RGBA',f.size,'#fffdf4');bg.alpha_composite(f);frames.append(np.asarray(bg.convert('RGB'),dtype=np.float32))
    vals=[round(float(np.abs(a-b).mean()),3) for a,b in zip(frames,frames[1:]+frames[:1])]
    B=np.array(bounds); envelope=[int(B[:,0].min()),int(B[:,1].min()),int(B[:,2].max()),int(B[:,3].max())]
    metrics.append(dict(mode=mode,cell=cell,cycle=cycle,frameCount=16,uniqueFrames=len(set(f.tobytes() for f in frames)),bounds=envelope,normalizedBounds=[round(x/cell,5) for x in envelope],margin=min(envelope[0],envelope[1],cell-envelope[2],cell-envelope[3]),seam=vals[-1],interior=[min(vals[:-1]),max(vals[:-1])],sha256=hashlib.sha256(target.read_bytes()).hexdigest()))
    sw=Image.new('RGBA',decoded.size,'#fffdf4');sw.alpha_composite(decoded);sw.convert('RGB').save(root/f'post8-aligned-{mode}.jpg',quality=92)
report=dict(source_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),registration_y=registrations,front_contact=near_front,rear_contact=near_rear,metrics=metrics)
print(json.dumps(report,indent=2));(root/'asset-metrics.json').write_text(json.dumps(report,indent=2)+'\n')
