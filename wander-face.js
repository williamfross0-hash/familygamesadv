/* Viewer-local animation only. This code only accepts already painted faces. */
(function(root){
  'use strict';
  const speeds={walk:.12,swim:.19,fly:.28,hop:.16,float:.12,glide:.22,roll:.15};
  const lanes=[.24,.5,.76];
  const rim=.30;

  function hash(key) {
    let h=2166136261;
    for(const ch of key) h=Math.imul(h^ch.charCodeAt(0),16777619);
    return h>>>0;
  }
  // The source wheel radii are measured in a 256 px tile. Rolling art uses
  // a fixed fraction of the card width so clipped copies share one phase.
  const rollingScale=.42;
  function rollingFrame(distance, art){
    const circumference=2*Math.PI*(art.wheelRadius/256)*rollingScale;
    const cycles=distance/circumference;
    return Math.floor((cycles-Math.floor(cycles))*art.durations.length);
  }
  function newWorld(seed){
    let randomState=seed>>>0;
    const cards=new Map(),actors=new Map();
    function random(){
      randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;
      return randomState/4294967296;
    }
    function choose(list){return list[Math.floor(random()*list.length)];}
    function occupancy(id,lane,except){
      let count=0;
      for(const actor of actors.values()){
        if(actor===except)continue;
        if((actor.card===id&&actor.lane===lane)||(actor.next===id&&actor.nextLane===lane))count++;
      }
      return count;
    }
    function plan(a){
      const options=[...cards.keys()].filter(id=>id!==a.card);
      if(!options.length){a.next=null;return;}
      const room=options.filter(id=>lanes.some(y=>!occupancy(id,y,a)));
      const straight=a.art.mode==='roll'?options.filter(id=>!occupancy(id,a.lane,a)):[];
      if(straight.length){a.next=choose(straight);a.nextLane=a.lane;return;}
      a.next=choose(room.length?room:options);
      a.nextLane=choose(lanes.filter(y=>occupancy(a.next,y,a)===Math.min(...lanes.map(z=>occupancy(a.next,z,a)))));
    }
    function setCards(list,now){
      cards.clear();
      for(const item of list)cards.set(item.id,item);
      for(const [key,a] of actors){
        if(cards.get(key)?.art.asset!==a.art.asset){actors.delete(key);continue;}
        if(!cards.has(a.card)){a.card=key;a.previous=null;a.lane=choose(lanes);a.started=now;plan(a);}
        if(a.next&&!cards.has(a.next))plan(a);
        if(a.previous&&!cards.has(a.previous))a.previous=null;
      }
      for(const [id,{art}] of cards){
        if(actors.has(id))continue;
        const duration=1000/(speeds[art.mode]||speeds.glide)*(.92+.16*random());
        const a={id,art,card:id,previous:null,next:null,dir:random()<.5?-1:1,
          lane:choose(lanes),distance:0,duration,started:now-duration*(.13+.63*random()),born:now,phase:random()*1790};
        actors.set(id,a);
        plan(a);
      }
      for(const a of actors.values())if(!a.next&&cards.size>1)plan(a);
    }
    function frame(now){
      const output=[];
      if(cards.size<2)return output;
      for(const a of actors.values()){
        let skipped=0;
        while(a.next&&now-a.started>=a.duration&&skipped++<64){
          a.started+=a.duration;
          a.distance+=1;
          a.previous=a.card;
          a.card=a.next;
          a.lane=a.nextLane;
          plan(a);
        }
        if(skipped>64)a.started=now-(now-a.started)%a.duration;
        const p=Math.max(0,Math.min(1,(now-a.started)/a.duration));
        const u=Math.max(0,Math.min(1,(p-.34)/.53)),blend=u*u*(3-2*u);
        const y=a.lane+((a.nextLane??a.lane)-a.lane)*blend;
        const bob=p<rim||p>1-rim?0:Math.sin((p-rim)*Math.PI/(1-2*rim))*Math.sin((now+a.phase)/420);
        const height=a.art.mode==='float'?.031:a.art.mode==='fly'||a.art.mode==='swim'?.019:.007;
        const x=a.dir>0?p:1-p;
        const time=Math.max(0,now-a.born)+a.phase;
        // Keep the planted preparation and compressed landing at ground level.
        // Only the authored airborne poses travel along the flight arc.
        const spring=Math.max(0,Math.min(1,(time%580-135)/325));
        const uplift=a.art.mode==='hop'?.055*4*spring*(1-spring):0;
        const add=(id,gx)=>{if(id)output.push({id,key:a.id,x:gx,y:y+bob*height-uplift,dir:a.dir,time,distance:a.distance+p,art:a.art});};
        add(a.card,x);
        // At the seam the same articulated pose is clipped on both cards.
        if(p>1-rim)add(a.next,x-a.dir);
        if(p<rim)add(a.previous,x+a.dir);
      }
      const separation=new Map(),byCard=new Map();
      for(const actor of output){
        if(!byCard.has(actor.id))byCard.set(actor.id,[]);
        byCard.get(actor.id).push(actor);
      }
      for(const occupants of byCard.values())for(let i=0;i<occupants.length;i++)for(let j=i+1;j<occupants.length;j++){
        const a=occupants[i],b=occupants[j];
        if(a.key===b.key)continue;
        // Yield gradually in the interior. During a transfer, both clipped
        // copies keep one matching vertical position.
        const away=Math.max(0,Math.min(1,(Math.min(a.x,b.x,1-a.x,1-b.x)-rim)/.13));
        const across=Math.max(0,1-Math.abs(a.x-b.x)/.40);
        const beside=Math.max(0,1-Math.abs(a.y-b.y)/.20);
        const d=away*across*beside*.126;
        const side=a.y===b.y?a.key<b.key?-1:1:Math.sign(a.y-b.y);
        separation.set(a,(separation.get(a)||0)+d*side);
        separation.set(b,(separation.get(b)||0)-d*side);
      }
      for(const [a,offset] of separation)a.y=Math.max(.17,Math.min(.83,a.y+offset));
      return output;
    }
    return {setCards,frame};
  }
  if(typeof module==='object'&&module.exports){module.exports={newWorld,hash,rollingFrame};return;}

  const library=new Map(root.FGWanderFaceArt.map(a=>[a.deck+'/'+a.rank,a]));
  const physicalBack='.back,.face-down,.card-back,.table-seat-card,.table-pile-back,[data-table-back],[data-face-down=true],[data-revealed=false]';
  const allowedRoot='#screen-game,#screen-solitaire,#design-preview';
  const reduced=root.matchMedia('(prefers-reduced-motion: reduce)');
  const records=new Map(),atlasCache=new Map(),observed=new WeakSet();
  const world=newWorld(hash(String(Date.now())));
  let stateDirty=true,frameId=0,scope='';
  const previousPaint=paintFace;
  paintFace=function(card,item){
    // A freshly faced card is the only source of rank-art identity.
    const old=records.get(card);
    if(old)remove(old);
    const result=previousPaint.apply(this,arguments);
    const art=library.get(item?.id+'/'+card.dataset.rank);
    if(art&&!card.matches(physicalBack)){
      const source=card.querySelector('.fg-koi-actor,.insect-track,.bird-flight,img.rank-creature');
      if(source){records.set(card,{card,source,art,suit:card.dataset.suit,visible:false});stateDirty=true;wake();}
    }
    return result;
  };

  function clearPaint(r){
    if(!r.canvas)return;
    r.canvas.remove();r.canvas=null;
    r.source.classList.remove('fg-wander-muted');
    r.card.classList.remove('fg-wander-card','fg-wander-anchor');
    root.FGFrameMotion?.refreshVisibility();
  }
  function remove(r){
    clearPaint(r);
    records.delete(r.card);
    if(observed.has(r.card)){io?.unobserve(r.card);observed.delete(r.card);}
    stateDirty=true;
  }
  function valid(r){
    const {card,source,art}=r;
    if(!card.isConnected||!source.isConnected||!card.contains(source)||card.matches(physicalBack))return null;
    const table=card.closest(allowedRoot);
    if(!table||card.closest('[hidden],[aria-hidden=true],[inert],.hidden')||art.rank!==card.dataset.rank||r.suit!==card.dataset.suit)return null;
    const c=root.getComputedStyle(card);
    if(c.visibility!=='visible'||c.display==='none'||!card.offsetWidth||!card.offsetHeight)return null;
    return table;
  }
  const topModal=()=>[...document.querySelectorAll('dialog:modal')].at(-1);
  function displayable(r){
    if(document.hidden||reduced.matches||!r.visible||!r.table)return false;
    const modal=topModal();
    if(modal)return modal.contains(r.card);
    const shop=document.getElementById('modal-shop');
    return !shop||shop.hidden||shop.classList.contains('hidden')||!shop.offsetWidth;
  }
  function keepAtlas(art){
    let item=atlasCache.get(art.asset);
    if(item){item.touched=performance.now();return item;}
    const img=new Image();
    const frames=art.durations.reduce((times,ms)=>[...times,times.at(-1)+ms],[0]);
    item={img,frames,touched:performance.now(),ready:false,failed:false};
    atlasCache.set(art.asset,item);
    img.onload=()=>{item.ready=img.naturalWidth===576&&img.naturalHeight===96*Math.ceil(art.durations.length/6);wake();};
    img.onerror=()=>{item.failed=true;};
    img.src='wander-art/'+art.asset+'.webp?v=1';
    if(art.stationary){
      const still=new Image();
      item.still=still;
      still.onload=wake;
      still.src='wander-art/'+art.stationary+'.webp?v=1';
    }
    return item;
  }
  function draw(r,items,now){
    const origin=keepAtlas(r.art);
    if(!origin.ready){clearPaint(r);return;}
    if(!r.canvas){
      r.canvas=document.createElement('canvas');r.canvas.className='fg-wander-surface';
      r.canvas.setAttribute('aria-hidden','true');
      r.card.classList.add('fg-wander-card');
      if(root.getComputedStyle(r.card).position==='static')r.card.classList.add('fg-wander-anchor');
      r.card.append(r.canvas);r.source.classList.add('fg-wander-muted');
      root.FGFrameMotion?.refreshVisibility();
    }
    const c=r.canvas,scale=Math.min(2,root.devicePixelRatio||1);
    const w=Math.max(1,Math.round(c.clientWidth*scale)),h=Math.max(1,Math.round(c.clientHeight*scale));
    if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
    const context=c.getContext('2d');if(!context)return;
    context.clearRect(0,0,w,h);
    const s=Math.min(w*.60,h*.43);
    if(origin.still?.naturalWidth){
      const size=Math.min(w*.82,h*.65);
      context.drawImage(origin.still,(w-size)/2,h*.81-size,size,size);
    }
    for(const a of items){
      const atlas=keepAtlas(a.art);
      if(!atlas.ready)continue;
      const t=(a.time*(r.table.id==='design-preview'&&a.art.mode!=='hop'?.72:1))%atlas.frames.at(-1);
      let i=0;
      const rolling=a.art.mode==='roll';
      if(rolling)i=rollingFrame(a.distance,a.art);
      else while(atlas.frames[i+1]<=t)i++;
      const drawSize=rolling?w*rollingScale:s;
      context.save();
      context.translate(a.x*w,a.y*h);
      if(a.dir<0)context.scale(-1,1);
      context.drawImage(atlas.img,(i%6)*96,Math.floor(i/6)*96,96,96,-drawSize/2,-drawSize/2,drawSize,drawSize);
      context.restore();
    }
  }
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(rows=>{
    for(const e of rows){
      const r=records.get(e.target);
      if(r){r.visible=e.isIntersecting&&e.intersectionRatio>0;if(!r.visible)clearPaint(r);}
    }
    wake();
  }):null;
  function refresh(now){
    const groups=new Map(),order=new Map();
    for(const [card,r] of records){
      r.table=valid(r);
      if(!r.table){
        clearPaint(r);
        if(!card.isConnected||!card.contains(r.source)||card.matches(physicalBack))remove(r);
        continue;
      }
      if(!observed.has(card)){
        observed.add(card);
        if(io)io.observe(card);else r.visible=true;
      }
      const zone=card.closest('[data-back-owner],.card-hand,.card-hand-dock,.preview-felt,.sol-lane')?.getAttribute('data-back-owner')||'face';
      const key=[r.table.id,r.art.deck,zone,r.art.rank,card.dataset.suit].join('/');
      const ordinal=order.get(key)||0;
      order.set(key,ordinal+1);r.id=key+'/'+ordinal;
      if(!groups.has(r.table.id))groups.set(r.table.id,[]);
      groups.get(r.table.id).push(r);
    }
    const modal=topModal();
    const active=modal?.id==='design-preview'?'design-preview':groups.has('screen-solitaire')?'screen-solitaire':'screen-game';
    if(scope!==active){scope=active;world.setCards([],now);}
    const list=groups.get(active)||[];
    for(const r of records.values())if(!list.includes(r))clearPaint(r);
    world.setCards(list.map(r=>({id:r.id,art:r.art})),now);
    return list;
  }
  let current=[];
  let lastDraw=0;
  function tick(now){
    frameId=0;
    if(stateDirty){stateDirty=false;current=refresh(now);}
    const visible=current.length>1?current.filter(r=>displayable(r)&&!r.card.matches(physicalBack)):[];
    if(!visible.length){
      for(const r of current)clearPaint(r);
      return;
    }
    if(now-lastDraw>=30){
      lastDraw=now;
      const snapshots=new Map();
      for(const a of world.frame(now)){
        if(!snapshots.has(a.id))snapshots.set(a.id,[]);
        snapshots.get(a.id).push(a);
      }
      for(const r of visible)draw(r,snapshots.get(r.id)||[],now);
      for(const [id,a] of atlasCache)if(now-a.touched>25000)atlasCache.delete(id);
    }
    wake();
  }
  function wake(){if(!frameId&&!document.hidden)frameId=requestAnimationFrame(tick);}
  let scheduled=false;
  new MutationObserver(rows=>{
    if(rows.some(row=>row.target.nodeName!=='CANVAS'&&
        (row.type!=='childList'||[...row.addedNodes,...row.removedNodes].some(n=>n.nodeName!=='CANVAS'))))markDirty();
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','inert','open','data-rank','data-suit','data-face-down','data-revealed','data-table-back']});
  function markDirty(){
    if(scheduled)return;
    scheduled=true;
    queueMicrotask(()=>{scheduled=false;stateDirty=true;wake();});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frameId);frameId=0;for(const r of records.values())clearPaint(r);}markDirty();});
  root.addEventListener('resize',markDirty);
  reduced.addEventListener('change',markDirty);
  root.FGWanderFaces={inventory:()=>library.size};
})(globalThis);
