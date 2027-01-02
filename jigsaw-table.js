/* Native canvas artwork and pointer/keyboard controls. No network or wallet access. */
(function (root) {
  'use strict';

  const E = root.FGJigsawEngine;
  const create = (tag,className,text) => {
    const e=document.createElement(tag);
    if (className) e.className=className;
    if (text) e.textContent=text;
    return e;
  };

  function trace(ctx,piece) {
    ctx.beginPath();
    ctx.moveTo(...piece.start);
    for (const edge of piece.edges) {
      for (const segment of edge) {
        if (segment.line) ctx.lineTo(...segment.line);
        else ctx.bezierCurveTo(...segment.controls[0],...segment.controls[1],...segment.end);
      }
    }
    ctx.closePath();
  }

  function mount(parent, options) {
    const rootEl=create('section','fg-jigsaw');
    const head=create('header','fg-jigsaw-header');
    const photoLabel=create('strong','fg-jigsaw-photo');
    head.append(photoLabel);
    if (options.canChoose) {
      const nextPhoto=create('button','','Next random photo');
      nextPhoto.type='button';
      nextPhoto.onclick=()=>{
        if (!state || state.finished || root.confirm('Leave this puzzle and choose a different random photo?')) options.choose();
      };
      head.append(nextPhoto);
    }
    const record=create('button','','Finish puzzle');
    record.type='button';record.hidden=true;
    if (options.finish) {record.onclick=options.finish;head.append(record);}
    const status=create('div','fg-jigsaw-status');
    status.setAttribute('role','status');
    const sourcePanel=create('details','fg-jigsaw-credit');
    sourcePanel.append(create('summary','','Photo credit'),create('div',''));
    const rotateNote=create('small','fg-jigsaw-rotate-note','Right-click a piece to rotate it 90°. On touch, press and hold.');
    rotateNote.hidden=true;
    head.append(status,sourcePanel,rotateNote);
    const canvas=create('canvas','fg-jigsaw-canvas');
    canvas.setAttribute('aria-label','Jigsaw pieces. Drag to move. Right-click or touch and hold a piece to rotate it.');
    const area=create('div','fg-jigsaw-area');
    const matchHint=create('div','fg-jigsaw-match');
    matchHint.setAttribute('role','status');
    area.append(canvas,matchHint);
    const ctx=canvas.getContext('2d');
    const hitCtx=document.createElement('canvas').getContext('2d');
    let state=null,scene=null,artwork=null,parts=[],pickPaths=[],paintFrame=null,drag=null;
    let identity=null,zoom=.45,offset=[0,0],loading=false,pixelRatio=1;
    let sortedGroups=[],groupsById=new Map(),width=0,height=0,assetError=false;
    let hintUntil=0,hintTimer=0,touchRotatedAt=-Infinity;
    const hintButton=create('button','fg-jigsaw-hint','Hint');
    hintButton.type='button';
    hintButton.setAttribute('aria-label','Activate matching hints for 60 seconds');
    hintButton.setAttribute('aria-pressed','false');
    hintButton.addEventListener('click',()=>{
      if (!state || state.finished) return;
      clearTimeout(hintTimer);
      hintUntil=performance.now()+60000;
      hintButton.textContent='Hint on';
      hintButton.setAttribute('aria-pressed','true');
      hintTimer=setTimeout(clearHint,60000);
      schedulePaint();
    });
    head.insertBefore(hintButton,sourcePanel);

    function clearHint() {
      clearTimeout(hintTimer);
      hintTimer=0;
      hintUntil=0;
      hintButton.textContent='Hint';
      hintButton.setAttribute('aria-pressed','false');
      schedulePaint();
    }

    function rotate(group) {
      if (!group || !state || state.finished || loading || E.countFor(state)!==E.COUNT) return;
      options.drop({type:'rotate',id:group.id,revision:group.revision});
      schedulePaint();
    }

    rootEl.append(head,area);
    parent.append(rootEl);

    function dimensions() {
      const nextWidth=canvas.clientWidth,nextHeight=canvas.clientHeight;
      const nextRatio=Math.min(2,root.devicePixelRatio||1);
      if (!nextWidth || !nextHeight)return;
      if (nextWidth!==width || nextHeight!==height || nextRatio!==pixelRatio){
        width=nextWidth;height=nextHeight;pixelRatio=nextRatio;
        canvas.width=Math.round(width*pixelRatio);
        canvas.height=Math.round(height*pixelRatio);
        clearDrag();
      }
      fit();
    }
    const ro=new ResizeObserver(dimensions);
    ro.observe(canvas);

    function fit() {
      if (state && width && height){
        zoom=Math.min((width-18)/state.extent[0],(height-18)/state.extent[1],1.2);
        offset=[(width-state.extent[0]*zoom)/2,(height-state.extent[1]*zoom)/2];
      }
      schedulePaint();
    }

    function schedulePaint() {
      if (paintFrame!==null)return;
      paintFrame=requestAnimationFrame(()=>{
        paintFrame=null;
        paint();
      });
    }

    function buildBitmaps() {
      const pad=scene.pad;
      parts=scene.pieces.map(p=>{
        const buffer=document.createElement('canvas');
        buffer.width=Math.ceil(scene.cellWidth+2*pad+1);
        buffer.height=Math.ceil(scene.cellHeight+2*pad+1);
        const c=buffer.getContext('2d');
        c.translate(pad-p.x,pad-p.y);
        c.save();
        trace(c,p);
        c.clip();
        c.drawImage(artwork,0,0,scene.width,scene.height);
        c.restore();
        c.lineWidth=.9;
        c.strokeStyle='rgba(245,232,196,.60)';
        c.stroke();
        return buffer;
      });
      pickPaths=scene.pieces.map(piece=>{
        const p=new Path2D();
        p.moveTo(...piece.start);
        for (const edge of piece.edges) for (const part of edge) {
          if (part.line) p.lineTo(...part.line);
          else p.bezierCurveTo(...part.controls[0],...part.controls[1],...part.end);
        }
        p.closePath();
        return p;
      });
    }

    function drawGroup(group,dx,dy,highlight,viewport,matching=false) {
      if (!group || !parts.length)return;
      const rotation=group.rotation||0,inverse=(4-rotation)%4;
      const [x1,y1]=E.quarterTurn(viewport.left-dx,viewport.top-dy,inverse);
      const [x2,y2]=E.quarterTurn(viewport.right-dx,viewport.bottom-dy,inverse);
      const leftEdge=Math.min(x1,x2), rightEdge=Math.max(x1,x2);
      const topEdge=Math.min(y1,y2), bottomEdge=Math.max(y1,y2);
      let painted=false;
      for (const id of group.pieces) {
        const part=parts[id],p=scene.pieces[id];
        const left=p.x-scene.pad,top=p.y-scene.pad;
        if (left>rightEdge || top>bottomEdge || left+part.width<leftEdge || top+part.height<topEdge) continue;
        if(!painted){
          painted=true;
          ctx.save();
          ctx.translate(dx,dy);
          if(rotation)ctx.rotate(rotation*Math.PI/2);
        }
        ctx.drawImage(part,left,top);
        if(highlight){
          ctx.lineWidth=(matching?4:2)/zoom;
          ctx.strokeStyle=matching?'#a1ffd2':'#ffde87';
          if(matching){ctx.shadowColor='#69ffb7';ctx.shadowBlur=7;}
          ctx.stroke(pickPaths[id]);
          if(matching)ctx.shadowBlur=0;
        }
      }
      if(painted)ctx.restore();
    }

    function showMatch(matching) {
      const message=matching?'Matching piece':'';
      if(matchHint.textContent!==message)matchHint.textContent=message;
    }

    function paint() {
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      ctx.clearRect(0,0,width,height);
      if (!state || !artwork || loading || assetError) {
        showMatch(null);
        ctx.font='16px system-ui';ctx.fillStyle='#f0ead7';ctx.textAlign='center';
        ctx.fillText(assetError?'Photo could not load. Reopen the table to retry.':
          loading?'Loading puzzle pieces…':'The host can choose a puzzle photo.',width/2,height/2);
        return;
      }
      if (state.finished) {
        showMatch(null);
        const f=Math.min((width-28)/scene.width,(height-28)/scene.height);
        const w=scene.width*f,h=scene.height*f;
        ctx.drawImage(artwork,(width-w)/2,(height-h)/2,w,h);
        return;
      }
      ctx.translate(...offset);
      ctx.scale(zoom,zoom);
      // Keep drawing order and full-resolution bitmaps. Extra backing pixels
      // at the edges preserve image filtering where a tile enters the viewport.
      const bleed=2/(zoom*pixelRatio);
      const viewport={
        left:-offset[0]/zoom-bleed,top:-offset[1]/zoom-bleed,
        right:(width-offset[0])/zoom+bleed,bottom:(height-offset[1])/zoom+bleed
      };
      const active=drag;
      for (const group of sortedGroups) {
        if (group.id === active?.group.id)continue;
        drawGroup(group,group.dx,group.dy,false,viewport);
      }
      const moved=active&&(active.dx!==active.group.dx||active.dy!==active.group.dy);
      const fit=moved?E.findFit(state.groups,scene,active.group,active.dx,active.dy):null;
      const showingHint=active&&moved&&performance.now()<hintUntil;
      const beneath=showingHint&&Number.isFinite(active.pointerX)
        ? hit(active.pointerX,active.pointerY,active.group.id) : null;
      const matching=Boolean(showingHint&&(fit||E.canJoin(scene,active.group,beneath)));
      if (active)drawGroup(active.group,fit?.dx??active.dx,fit?.dy??active.dy,true,viewport,matching);
      showMatch(matching);
    }

    function load(next) {
      const identityAtStart=identity;
      const photo=options.photos.find(item=>item.id===next.photo);
      artwork=null;parts=[];pickPaths=[];loading=true;assetError=false;
      const image=new Image();
      image.onload=()=>{
        if (identity!==identityAtStart)return;
        if (image.naturalWidth!==next.width || image.naturalHeight!==next.height) {
          loading=false;assetError=true;schedulePaint();return;
        }
        artwork=image;buildBitmaps();loading=false;dimensions();fit();
      };
      image.onerror=()=>{
        if (identity===identityAtStart){loading=false;assetError=true;schedulePaint();}
      };
      if (!photo) {loading=false;assetError=true;schedulePaint();return;}
      image.src=photo.file;

      const text=create('span','',photo.author+' · ');
      const source=create('a','','Original photo');source.href=photo.sourceUrl;
      const license=create('a','',photo.license);license.href=photo.licenseUrl;
      for (const link of [source,license]) {link.target='_blank';link.rel='noopener noreferrer';}
      sourcePanel.querySelector('div').replaceChildren(text,source,document.createTextNode(' · '),license,
        document.createTextNode(' · '+photo.changes));
    }

    function update(next) {
      state=next;
      const nextIdentity=next ? [next.photo,next.seed,next.width,next.height,E.countFor(next)].join('/') : null;
      if (identity!==nextIdentity) {
        identity=nextIdentity;
        clearDrag();clearHint();
        if (next) {
          scene=E.geometry(next.width,next.height,next.seed,E.countFor(next));
          photoLabel.textContent=options.photos.find(photo=>photo.id===next.photo)?.title||'Jigsaw puzzle';
          load(next);
        }
      }
      sortedGroups=(next?.groups||[]).slice().sort((a,b)=>a.z-b.z);
      groupsById=new Map(sortedGroups.map(group=>[group.id,group]));
      if(drag && groupsById.get(drag.group.id)?.revision!==drag.group.revision)clearDrag();
      record.hidden=!options.finish||!next?.finished;
      const count=next?E.countFor(next):E.COUNT;
      hintButton.disabled=!next||next.finished;
      rotateNote.hidden=!next||next.finished||count!==E.COUNT;
      const message=next ? next.finished ? 'Puzzle complete · all '+count+' pieces joined'
        : (count-next.groups.length)+' of '+(count-1)+' joins · '+next.groups.length+' groups'
        : 'Waiting for a puzzle photo';
      if (status.textContent!==message)status.textContent=message;
      schedulePaint();
    }

    function coords(event) {
      const rect=canvas.getBoundingClientRect();
      const px=event.clientX-rect.left,py=event.clientY-rect.top;
      return [px,py,(px-offset[0])/zoom,(py-offset[1])/zoom];
    }
    function hit(x,y,except=null) {
      for (let j=sortedGroups.length-1;j>=0;j--) {
        const group=sortedGroups[j];
        if(group.id===except)continue;
        const [lx,ly]=E.quarterTurn(x-group.dx,y-group.dy,(4-(group.rotation||0))%4);
        for (const id of group.pieces) {
          const p=scene.pieces[id],m=scene.pad;
          if (lx<p.x-m||ly<p.y-m||lx>p.x+scene.cellWidth+m||ly>p.y+scene.cellHeight+m)continue;
          if (hitCtx.isPointInPath(pickPaths[id],lx,ly))return group;
        }
      }
      return null;
    }
    function finish(active) {
      const [dx,dy]=E.bounded(active.group,scene,state.extent,active.dx,active.dy);
      if (dx!==active.group.dx || dy!==active.group.dy) {
        options.drop({type:'drop',id:active.group.id,revision:active.group.revision,dx,dy});
      }
    }
    function clearDrag() {
      const active=drag;
      if(!active)return;
      clearTimeout(active.hold);
      drag=null;
      if(canvas.hasPointerCapture(active.pointer))canvas.releasePointerCapture(active.pointer);
    }

    canvas.addEventListener('pointerdown',event=>{
      if (!artwork || !state || state.finished || drag || event.button!==0) return;
      const [, , x,y]=coords(event);
      const group=hit(x,y);
      if(!group)return;
      const active=drag={pointer:event.pointerId,group,x,y,dx:group.dx,dy:group.dy,moved:false,hold:0};
      if(event.pointerType==='touch' && E.countFor(state)===E.COUNT){
        active.hold=setTimeout(()=>{
          if(drag!==active||active.moved)return;
          touchRotatedAt=performance.now();
          clearDrag();
          rotate(group);
        },500);
      }
      canvas.setPointerCapture(event.pointerId);
      schedulePaint();
    });
    canvas.addEventListener('pointermove',event=>{
      const active=drag;
      if (active?.pointer!==event.pointerId)return;
      const [, , x,y]=coords(event);
      if(!active.moved && Math.hypot(x-active.x,y-active.y)*zoom<4)return;
      active.moved=true;
      clearTimeout(active.hold);
      active.pointerX=x;active.pointerY=y;
      [active.dx,active.dy]=E.bounded(active.group,scene,state.extent,
        active.group.dx+x-active.x,active.group.dy+y-active.y);
      schedulePaint();
    });
    canvas.addEventListener('pointerup',event=>{
      const active=drag;
      if (active?.pointer!==event.pointerId)return;
      clearDrag();
      if (active.moved)finish(active);
      schedulePaint();
    });
    for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,event=>{
      if(drag?.pointer===event.pointerId){clearDrag();schedulePaint();}
    });
    canvas.addEventListener('contextmenu',event=>{
      if (!state || state.finished || !artwork) return;
      event.preventDefault();
      if(drag || performance.now()-touchRotatedAt<850)return;
      const [, , x,y]=coords(event);
      rotate(hit(x,y));
    });
    dimensions();
    return {element:rootEl,update,destroy(){
      ro.disconnect();
      clearDrag();
      clearTimeout(hintTimer);
      if(paintFrame!==null)cancelAnimationFrame(paintFrame);
      rootEl.remove();
    }};
  }

  root.FGJigsawTable={mount};
})(globalThis);
