// Shared mascot visit choreography. All Pokes and Peeks use the same timing.
// Flight: 5 seconds. Perform the action, then show the speech bubble for 2 seconds.
const pokeImpactMs=5000, peekHoldMs=2000, pokeEndMs=8200;
const mascotPokes=makeVisitRegistry(),mascotPeeks=makeVisitRegistry();
function makeVisitRegistry(){
  const entries=new Map();
  return {register(id,e){if(entries.has(id)||!e.label||!e.caption||typeof e.play!=='function')throw Error('Invalid or duplicate visit '+id);
    entries.set(id,{id,...e,flightMs:pokeImpactMs,actionMs:e.actionMs||1200,stillDuration:pokeImpactMs+(e.actionMs||1200)+peekHoldMs});},
    get(id){return entries.get(id)||entries.values().next().value;},ids(){return [...entries.keys()];}};
}
// The final Bezier tangent points toward the target from the chosen approach.
function mascotFlight(w,h,x,y,size,above,random=Math.random){
  const side=x<w/2?1:-1;
  const ex=above?x:x+side*size*1.1,ey=above?y-size:y;
  const edges=[[-size,h*random()],[w+size,h*random()],[w*random(),-size],[w*random(),h+size]];
  const [sx,sy]=edges[Math.floor(random()*4)];
  const c1x=w*(.12+.76*random()),c1y=h*(.12+.76*random());
  const distance=Math.max(size*1.8,Math.min(w,h)*.2);
  const c2x=ex+(above?0:side*distance),c2y=ey-(above?distance:0);
  const frames=[];let length=0,px=sx,py=sy;
  for(let j=0;j<=100;j++){
    const t=j/100,u=1-t;
    const a=u*u*u*sx+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*ex;
    const b=u*u*u*sy+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*ey;
    length+=Math.hypot(a-px,b-py);frames.push({x:a,y:b,offset:length});px=a;py=b;
  }
  return frames.map(f=>({...f,offset:f.offset/length}));
}
function visitPose(x,y,angle=0,scale=1){return 'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+angle+'deg) scale('+scale+')';}
function visitElement(layer,cls,txt=''){const el=document.createElement('span');el.className=cls;el.textContent=txt;layer.append(el);return el;}
function animateVisit(el,frames,duration){return el.animate(frames,{duration,easing:'ease-in-out',fill:'both'});}
function visitBody(el,frames,duration){return animateVisit(el.querySelector('img')||el,frames.map(transform=>({transform})),duration);}
function visitProp(s,cls,txt,atX=s.vx,atY=s.vy){
  const el=visitElement(s.layer,'fg-visit-prop '+cls,txt);
  el.style.width=el.style.height=s.size+'px';el.style.fontSize=s.size*.54+'px';
  el.style.transform=visitPose(atX,atY);return el;
}
function visitBurst(s,icons,count=14,delay=0){
  s.after(delay,()=>{for(let i=0;i<count;i++){
    const p=visitProp(s,'fg-visit-particle',icons[i%icons.length],s.x,s.y);
    const a=(i/count)*Math.PI*2,rad=s.size*(1.1+Math.random()*1.8);
    p.style.fontSize=s.size*(.24+Math.random()*.2)+'px';
    const endX=s.x+Math.cos(a)*rad,endY=s.y+Math.sin(a)*rad;
    animateVisit(p,[{transform:visitPose(s.x,s.y,0,.3),opacity:1},
      {transform:visitPose((s.x+endX)/2, (s.y+endY)/2-s.size*.5,90,.9),opacity:1},
      {transform:visitPose(endX,endY,180,1),opacity:0}],Math.max(150,s.actionMs-delay));
  }});
}
function visitorMotion(s,frames){visitBody(s.visitor,frames,s.actionMs);}
function targetMotion(s,frames){if(s.target)visitBody(s.target,frames,s.actionMs);}
function toss(s,cls,txt,lob=false,retain=false){
  const p=visitProp(s,cls,txt);const d=s.actionMs*.56;
  const frames=Array.from({length:31},(_,i)=>{const t=i/30;return {transform:visitPose(s.vx+(s.x-s.vx)*t,s.vy+(s.y-s.vy)*t-(lob?4*s.size*1.2*t*(1-t):0),lob?360*t:0,.65)};});
  animateVisit(p,frames,d);s.after(d,()=>{if(!retain)p.remove();});
}
const neutral='translate(0,0) rotate(0deg) scale(1)';
const lean='translate(5%,0) rotate(18deg) scale(1.03)';
const squish='translateY(15%) scale(1.24,.58)';
const jump='translateY(-30%) scale(.96,1.08)';
const shake=[neutral,'rotate(-15deg)','rotate(15deg)','rotate(-12deg)','rotate(12deg)',neutral];
const bounce=[neutral,squish,jump,neutral,squish,jump,neutral];
function poke(id,label,caption,above,play,actionMs=1400){mascotPokes.register(id,{kind:'poke',label,caption,above,play,actionMs});}
poke('bump','Boop','Booped by',false,s=>{visitorMotion(s,[neutral,'translateX('+(-s.side*35)+'%) rotate('+(-s.side*18)+'deg)',neutral]);targetMotion(s,[neutral,'translateX('+(-s.side*45)+'%) rotate('+(-s.side*120)+'deg)',neutral]);visitBurst(s,['💫','⭐'],9,250);});
poke('cannon','Beep','Beeped by',false,s=>{const cannon=visitProp(s,'fg-cannon-prop','');cannon.style.backgroundImage='url("mascot-art/social-props.webp")';cannon.style.backgroundSize='400% 400%';cannon.style.backgroundPosition='66.6667% 0%';animateVisit(cannon,[{opacity:0},{opacity:1},{opacity:1},{opacity:0}],s.actionMs);visitorMotion(s,[neutral,'scale(.85) rotate(15deg)',lean,neutral]);toss(s,'fg-visit-projectile','💥');targetMotion(s,[neutral,neutral,...shake]);visitBurst(s,['💥','✨'],14,s.actionMs*.55);});
poke('drop','Squish','Squished by',true,s=>{visitorMotion(s,[neutral,'translateY(80%)',squish,neutral]);targetMotion(s,[neutral,neutral,squish,squish,neutral]);visitBurst(s,['🌸','✨'],14,400);});
poke('bubble','Bubble','Bubbled away by',true,s=>{s.layer.classList.add('poke-trick-bubble');s.target?.classList.add('trapped');visitorMotion(s,bounce);targetMotion(s,[neutral,'translateY(-45%) rotate(-12deg)','translateY(-75%) rotate(10deg)',neutral]);visitBurst(s,['🫧','✨'],10,250);});
poke('twirl','Twirl','Spun silly by',false,s=>{s.layer.classList.add('poke-trick-twirl');s.visitor.classList.add('poke-prop');visitorMotion(s,[neutral,'rotate(360deg)','rotate(720deg)']);targetMotion(s,[neutral,'rotate(-360deg)','rotate(-720deg)']);visitBurst(s,['🎵','✨'],9,200);});
poke('tada','Ta-da','Upstaged by',false,s=>{s.layer.classList.add('poke-trick-tada');s.visitor.classList.add('poke-prop');visitorMotion(s,[neutral,jump,'scale(1.15) rotate(-18deg)',neutral]);visitBurst(s,['🎊','🎉','⭐'],22,300);});
poke('ufo','UFO','Beamed up by',true,s=>{s.layer.classList.add('poke-trick-ufo');s.visitor.classList.add('poke-prop');visitorMotion(s,[neutral,'translateY(-25%)',neutral]);targetMotion(s,[neutral,'translateY(-50%) scale(.6)','translateY(-100%) scale(.2)',neutral]);visitBurst(s,['✨','🛸'],10,200);});
poke('photo','Photo Bomb','Photobombed by',false,s=>{s.layer.classList.add('poke-trick-photo');s.visitor.classList.add('poke-prop');visitorMotion(s,[neutral,lean,'scale(1.18)',neutral]);targetMotion(s,[neutral,'rotate(-12deg) scale(1.12)',neutral]);visitBurst(s,['📸','✨'],9,400);});
poke('popcorn','Popcorn','Outpopped by',true,s=>{s.layer.classList.add('poke-trick-popcorn');s.visitor.classList.add('poke-prop');visitorMotion(s,bounce);targetMotion(s,[neutral,squish,jump,neutral]);visitBurst(s,['🍿','✨'],22,280);});
poke('yoyo','Yo-yo','Taken for a spin by',true,s=>{s.layer.classList.add('poke-trick-yoyo');s.visitor.classList.add('poke-prop');visitorMotion(s,[neutral,'translateY(70%) rotate(180deg)','translateY(-15%) rotate(360deg)',neutral]);targetMotion(s,[neutral,squish,jump,neutral]);visitBurst(s,['💧','💫'],13,400);});
poke('lightning','Lightning Bolt','Zapped by',false,s=>{visitorMotion(s,[neutral,'rotate(20deg)',lean,neutral]);toss(s,'fg-visit-bolt','⚡');targetMotion(s,[neutral,neutral,...shake]);visitBurst(s,['⚡','✨'],12,s.actionMs*.55);});
poke('gem-grenade','Gem Grenade','Bedazzled by',false,s=>{visitorMotion(s,[neutral,'rotate(25deg)','rotate(-25deg)',neutral]);toss(s,'poke-grenade','',true);targetMotion(s,[neutral,neutral,squish,jump,neutral]);visitBurst(s,['💎','✨','💠'],24,s.actionMs*.55);},1700);
const peekSpecs=[
 ['Nice play!',['⭐','✨'],[neutral,jump,lean,neutral]],
 ['So close!',['🤏','💫'],[neutral,'scale(.83) rotate(-18deg)',lean,neutral]],
 ['👏 Applause',['👏','🎉'],bounce],
 ['Good game!',['🏆','🎊'],[neutral,jump,'rotate(360deg)',neutral]],
 ['I’m thrilled!',['🎉','✨'],bounce],
 ['What a relief!',['💨','😅'],[neutral,'scale(1.15)','scale(.85)',neutral]],
 ['Oh no!',['😱','❗'],shake],
 ['Plot twist!',['❔','💫'],[neutral,'rotate(360deg)','rotate(-360deg)',neutral]],
 ['I’m on the edge of my seat!',['👀','❕'],[neutral,'translateY(-20%) rotate(20deg)',squish,neutral]],
 ['You got me laughing!',['😂','🤣'],shake],
 ['That made my day!',['🌞','💛'],[neutral,jump,'scale(1.2)',neutral]]];
for(const [phrase,icons,frames] of peekSpecs)mascotPeeks.register(phrase,{kind:'peek',label:phrase,caption:phrase,actionMs:1400,play(s){visitorMotion(s,frames);visitBurst(s,icons,9,250);}});
for(const [phrase,cls] of [['For You!!!','gift-cocktail'],['HUG','gift-roses']])mascotPeeks.register(phrase,{label:phrase,caption:phrase,actionMs:1600,play(s){visitorMotion(s,[neutral,lean,'translateX('+(-s.side*12)+'%) rotate('+(-s.side*12)+'deg)',neutral]);toss(s,cls,'',false,true);visitBurst(s,['💗','✨'],12,s.actionMs*.55);}});
// The flight rig has independent body and prop tracks. The body is never blurred
// or resampled into a low-resolution screenshot. Animal art uses its native animated WebP.
const visitAnimals=new Set(['fox','dragon','cat','penguin','bee','octopus','rabbit','turtle','bat','kangaroo','crab','dolphin','butterfly']);
const flightRig={
  bump:{bank:17,bob:7,cycle:2},cannon:{bank:6,bob:3,cycle:2},
  drop:{bank:7,bob:5,cycle:2},bubble:{bank:8,bob:12,cycle:3,sprite:[3,3]},
  twirl:{bank:18,bob:5,cycle:3,sprite:[2,2]},tada:{bank:10,bob:8,cycle:2,sprite:[3,2]},
  ufo:{bank:6,bob:4,cycle:2,sprite:[1,3]},photo:{bank:5,bob:4,cycle:2,sprite:[0,3]},
  popcorn:{bank:10,bob:10,cycle:4,sprite:[2,3]},yoyo:{bank:12,bob:14,cycle:3,sprite:[1,2]},
  lightning:{bank:13,bob:5,cycle:3},'gem-grenade':{bank:11,bob:6,cycle:2,sprite:[3,0]},
  'For You!!!':{bank:5,bob:4,cycle:2,sprite:[0,0]},HUG:{bank:7,bob:5,cycle:2,sprite:[1,0]}
};
function flightProgress(t){return (1-Math.cos(Math.PI*Math.max(0,Math.min(1,t))))/2;}
function flightBody(effect,t){
  const r=flightRig[effect.id]||{bank:10,bob:7,cycle:2};
  // The envelope makes the pose and its slope settle continuously at both ends.
  const e=Math.sin(Math.PI*t)**2,w=t*Math.PI*2*r.cycle;
  return {angle:r.bank*Math.sin(w)*e,bob:r.bob*Math.cos(w)*e,
    lean:effect.id==='drop'?10*e:effect.id==='twirl'?14*Math.sin(w)*e:0};
}
function motionPortrait(el,pet,enabled){
  const img=el.querySelector('img');
  if(!img||!visitAnimals.has(pet))return;
  const original=img.getAttribute('src');
  if(!enabled)return;
  const moving=new Image();moving.src='mascot-art/motion/'+pet+'.webp';
  const use=()=>{if(el.isConnected&&el.dataset.visitMotion==='active')img.src=moving.src;};
  el.dataset.visitMotion='active';
  if(moving.complete&&moving.naturalWidth)use();else moving.addEventListener('load',use,{once:true});
  return ()=>{el.dataset.visitMotion='still';if(original)img.src=original;};
}
function attachFlightRig(visitor,effect){
  const r=flightRig[effect.id];if(!r?.sprite)return null;
  const prop=visitElement(visitor,'fg-flight-attachment flight-'+effect.id.replace(/[^a-z0-9-]/gi,'-'));
  prop.style.backgroundPosition=(r.sprite[0]*100/3)+'% '+(r.sprite[1]*100/3)+'%';
  return prop;
}
// The anchor is a function so a redraw or drag during flight resolves to the current mascot.
function startMascotVisit({name,pet,effect,anchor,paint,still=false,onDone=()=>{}}){
  const layer=document.createElement('div');layer.className='poke-layer fg-mascot-visit';
  const visitor=visitElement(layer,'poke-visitor');paint(visitor,pet);
  const balloon=document.createElement('div');balloon.className='poke-balloon';balloon.hidden=true;balloon.setAttribute('role','status');balloon.textContent=effect.caption;
  const who=document.createElement('strong');who.textContent=name;balloon.append(who);layer.append(balloon);document.body.append(layer);
  const timers=[],hiddenTargets=new Set();let stopped=false,frame,target=null;
  const after=(ms,fn)=>timers.push(setTimeout(()=>{if(!stopped)fn();},ms));
  const hide=el=>{if(el){hiddenTargets.add(el);el.classList.add('fg-visit-hidden');}};
  const stop=()=>{if(stopped)return;stopped=true;timers.forEach(clearTimeout);cancelAnimationFrame(frame);hiddenTargets.forEach(el=>el.classList.remove('fg-visit-hidden'));layer.remove();onDone();};
  const bounds=()=>{const el=anchor?.(),r=el?.getBoundingClientRect();return r?.width?{el,x:r.left+r.width/2,y:r.top+r.height/2,size:r.width}:{el:null,x:innerWidth/2,y:innerHeight*.5,size:52};};
  const initial=bounds(),size=initial.size;visitor.style.width=visitor.style.height=size+'px';
  const path=mascotFlight(innerWidth,innerHeight,initial.x,initial.y,size,effect.above);
  const end=path.at(-1),isPoke=effect.kind==='poke';
  const reduced=still||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body=visitor.querySelector('img'),restoreArt=motionPortrait(visitor,pet,!reduced);
  const rig=reduced?null:attachFlightRig(visitor,effect);
  let lastX=initial.x,lastY=initial.y,side=initial.x<innerWidth/2?1:-1;
  function location(b){return {side,vx:effect.above?b.x:b.x+side*b.size*1.1,vy:effect.above?b.y-b.size:b.y};}
  function fly(now){
    if(stopped)return;
    const t=Math.min(1,(now-start)/pokeImpactMs),p=flightProgress(t),j=path.findIndex(f=>f.offset>=p),i=Math.max(1,j<0?path.length-1:j);
    const a=path[i-1],b=path[i],fraction=(p-a.offset)/Math.max(.00001,b.offset-a.offset);
    const anchorNow=bounds(),follow=.24+.76*t**12;lastX+=(anchorNow.x-lastX)*follow;lastY+=(anchorNow.y-lastY)*follow;
    const dest=location({x:lastX,y:lastY,size:anchorNow.size}),weight=p*p*p,pose=flightBody(effect,t);
    const x=a.x+(b.x-a.x)*fraction+(dest.vx-end.x)*weight,y=a.y+(b.y-a.y)*fraction+(dest.vy-end.y)*weight+pose.bob;
    visitor.style.transform=visitPose(x,y,pose.angle);
    if(body)body.style.transform='rotate('+pose.lean+'deg)';
    if(t<1)frame=requestAnimationFrame(fly);
  }
  function settleHold(){
    target?.remove();rig?.remove();restoreArt?.();visitor.classList.remove('poke-prop');
    body?.getAnimations?.().forEach(a=>a.cancel());if(body)body.style.transform='';
    // Clear effect-only decorations, so the replacement pose remains crisp and still.
    layer.className='poke-layer fg-mascot-visit fg-visit-hold';
    if(isPoke)for(const prop of layer.querySelectorAll('.fg-visit-prop'))prop.remove();
    balloon.hidden=false;
    const holdFrame=()=>{if(stopped)return;const b=bounds(),dest=location(b);
      if(isPoke)hide(b.el);
      const x=isPoke?b.x:dest.vx,y=isPoke?b.y:dest.vy;
      visitor.style.width=visitor.style.height=b.size+'px';visitor.style.transform=visitPose(x,y);
      const bw=balloon.offsetWidth,bh=balloon.offsetHeight,up=y-b.size*.6-bh;
      balloon.style.left=Math.max(4,Math.min(innerWidth-bw-4,x-bw/2))+'px';
      balloon.style.top=Math.max(4,Math.min(innerHeight-bh-4,up>=4?up:y+b.size*.6))+'px';
      frame=requestAnimationFrame(holdFrame);
    };
    holdFrame();after(peekHoldMs,stop);
  }
  const start=performance.now();
  if(reduced)visitor.hidden=true;else frame=requestAnimationFrame(fly);
  after(pokeImpactMs,()=>{
    cancelAnimationFrame(frame);rig?.remove();if(body)body.style.transform='';visitor.hidden=false;
    const b=bounds(),{vx,vy}=location(b);visitor.style.transform=visitPose(vx,vy);
    if(isPoke&&b.el){
      hide(b.el);
      if(!reduced){target=visitElement(layer,'poke-roller');layer.prepend(target);paint(target,b.el.dataset.pet);target.style.width=target.style.height=b.size+'px';target.style.transform=visitPose(b.x,b.y);}
    }
    const scene={layer,visitor,target,x:b.x,y:b.y,vx,vy,side,size,actionMs:effect.actionMs,after};
    if(!reduced){
      effect.play(scene);
      if(isPoke){
        // Let the trick finish before the displaced mascot exits and the visitor takes its place.
        if(target)target.animate([{opacity:1,offset:0},{opacity:1,offset:.57},{opacity:0,offset:.82},{opacity:0,offset:1}],{duration:effect.actionMs,fill:'both',easing:'linear'});
        const actionStart=performance.now();
        const moveIntoSeat=now=>{if(stopped)return;const t=Math.min(1,(now-actionStart)/effect.actionMs),live=bounds(),dest=location(live);hide(live.el);
          const q=flightProgress((t-.62)/.38);
          visitor.style.transform=visitPose(dest.vx+(live.x-dest.vx)*q,dest.vy+(live.y-dest.vy)*q);
          visitor.style.width=visitor.style.height=live.size+'px';
          if(t<1)frame=requestAnimationFrame(moveIntoSeat);
        };frame=requestAnimationFrame(moveIntoSeat);
      }
    }
    after(effect.actionMs,()=>{cancelAnimationFrame(frame);settleHold();});
  });
  return {stop,layer};
}
// Position persistence is device local. Each mascot holds its own screen-relative point.
function bindMascotDrag(el,onMove){
  let drag=null;el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect();drag={id:e.pointerId,dx:e.clientX-r.left-r.width/2,dy:e.clientY-r.top-r.height/2};el.setPointerCapture(e.pointerId);});
  el.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const r=el.getBoundingClientRect(),half=r.width/2;
    const x=Math.max(half,Math.min(innerWidth-half,e.clientX-drag.dx)),y=Math.max(half,Math.min(innerHeight-half,e.clientY-drag.dy));onMove(x,y);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{drag=null;});
}
