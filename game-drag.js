// Direct gestures are presentation only. Every completed drop uses the existing
// game action (including its turn token and host-side rule checks).
const FGDrag=(()=>{
  const sources=new WeakMap();let gesture=null,block=null;
  const style=document.createElement('style');
  style.textContent=`
  [data-fg-drag]{touch-action:none;cursor:grab;user-select:none}
  [data-fg-drag]:active{cursor:grabbing}
  /* Broad tabletop regions accept drops without a full-area outline; precise destinations still show feedback. */
  .fg-drop-ready:not(:is(#tabletop-area,#castle-table,#board-sets-container,.castle-pile-summary,[aria-label="Staged cards"],[aria-label="Cards staged for play"])){outline:2px solid #ffdc78!important;outline-offset:-2px}
  .fg-drag-ghost{position:fixed;z-index:10000;pointer-events:none!important;display:flex;gap:3px;opacity:.9;left:0;top:0;filter:drop-shadow(0 4px 5px #0009)}
  .fg-drag-ghost .domino-piece.pip-face{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch}
  .fg-drag-ghost .domino-piece.pip-face>.pip-half{display:grid;grid-template:repeat(3,minmax(0,1fr))/repeat(3,minmax(0,1fr));place-items:center;padding:6%}
  .fg-drag-ghost .domino-pip{width:70%;aspect-ratio:1;height:auto;border-radius:50%;background:#252830;border:1px solid #fff9e6}
  .fg-drag-ghost .fg-domino-reversed>.pip-half:first-child{order:1}
  .fg-drag-ghost *{pointer-events:none!important;animation:none!important}
  .fg-drag-ghost .strategy-cell{background:none!important;border-color:transparent!important;box-shadow:none!important}
  .fg-drag-ghost .strategy-cell::before,.fg-drag-ghost .strategy-cell::after,.fg-drag-ghost .strategy-cell [aria-hidden=true]:not(.strategy-artwork){display:none!important}
  [data-fg-lifted]:not(.strategy-cell),[data-fg-lifted].strategy-cell>.strategy-artwork{opacity:.26}
  [data-fg-selected]{outline:2px solid #ffdc78!important;outline-offset:-2px}
  @media(min-width:1024px) and (pointer:fine){
    #screen-game#screen-game:has([data-fg-free-card], [data-fg-free-group]) :is(#card-hand-dock#card-hand-dock,#tabletop-area#tabletop-area){overflow:visible!important;overflow-x:visible!important;overflow-y:visible!important;z-index:auto!important}
    #screen-game [data-fg-free-card]{translate:var(--fg-free-x,0px) var(--fg-free-y,0px)!important;position:relative;z-index:25!important;cursor:grab;touch-action:none}
    #screen-game [data-fg-free-group]{position:relative;z-index:24!important}
  }
  `;document.head.append(style);
  function bind(el,resolve,commit,group=()=>[el],cancel=null,preview=null){
    if(!el)return;el.dataset.fgDrag='';el.draggable=false;sources.set(el,{resolve,commit,group,cancel,preview});
  }
  function clear(){
    if(!gesture)return;
    cancelAnimationFrame(gesture.frame);
    gesture.ghost?.remove();
    gesture.nodes?.forEach(node=>node.removeAttribute('data-fg-lifted'));
    gesture.target?.classList.remove('fg-drop-ready');
    gesture=null;
  }
  function live(){return (gameState?.status==='playing'||gameState?.mode==='solitaire')&&!isHostDisconnected&&!gameState.tableWait;}
  const faceCards='button.castle-card:not(.back),button.uno-card:not(.back),button.skipbo-card:not(.back),button.special-face:not(.back),button.num-card:not(.back)';
  const desktop=()=>innerWidth>=1024&&matchMedia('(pointer:fine)').matches;
  const gameScreen=()=>$('screen-game');
  const handDock=()=>$('card-hand-dock');
  const placements=new Map();
  let placementRound='',arrangeFrame=0;
  function layoutScope(){return [gameState?.code,gameState?.mode,gameState?.roundNumber,gameState?.family?.id].join('/');}
  function refreshScope(){
    const scope=layoutScope();
    if(scope!==placementRound){placements.clear();placementRound=scope;}
  }
  function cardKey(node){
    const scope=node.closest('#card-hand-dock')?'hand':node.closest('[aria-label="Staged cards"],[aria-label="Cards staged for play"],.pino-draft,.poker-draft')?'draft':'table';
    const identify=n=>n.dataset.piece||n.dataset.fgDraftKey||(n.dataset.rank?[n.dataset.rank,n.dataset.suit].join('/'):n.getAttribute('aria-label')||n.title||n.textContent.trim());
    const identity=identify(node);
    const siblings=[...node.parentElement.querySelectorAll(faceCards)].filter(n=>identify(n)===identity);
    return scope+'/'+identity+'/'+siblings.indexOf(node);
  }
  function freeBounds(){
    const r=gameScreen()?.getBoundingClientRect();
    return r&&r.width&&r.height?{left:Math.max(0,r.left),top:Math.max(0,r.top),right:Math.min(innerWidth,r.right),bottom:Math.min(innerHeight,r.bottom)}:null;
  }
  function forgetCard(node){
    placements.delete(cardKey(node));node.removeAttribute('data-fg-free-card');
    node.style.removeProperty('--fg-free-x');node.style.removeProperty('--fg-free-y');
  }
  function positionCard(node,point,bounds){
    node.removeAttribute('data-fg-free-card');
    const r=node.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const x=bounds.left+point.x*Math.max(0,bounds.right-bounds.left-r.width),y=bounds.top+point.y*Math.max(0,bounds.bottom-bounds.top-r.height);
    const zoom=node.currentCSSZoom||r.width/Math.max(1,node.offsetWidth)||1;
    node.style.setProperty('--fg-free-x',(x-r.left)/zoom+'px');
    node.style.setProperty('--fg-free-y',(y-r.top)/zoom+'px');
    node.setAttribute('data-fg-free-card','');
  }
  function arrangeCards(g,x,y){
    if(!desktop())return false;
    const bounds=freeBounds();
    if(!bounds)return false;
    const nodes=g.nodes;
    if(!nodes.length||nodes.some(n=>!n.isConnected||!n.matches(faceCards)||!gameScreen()?.contains(n)))return false;
    refreshScope();
    const rects=g.bounds;
    const left=Math.min(...rects.map(r=>r.left)),right=Math.max(...rects.map(r=>r.right));
    const top=Math.min(...rects.map(r=>r.top)),bottom=Math.max(...rects.map(r=>r.bottom));
    const width=bounds.right-bounds.left,height=bounds.bottom-bounds.top;
    const shiftX=Math.max(bounds.left-left,Math.min(bounds.right-right,x-g.x));
    const shiftY=Math.max(bounds.top-top,Math.min(bounds.bottom-bottom,y-g.y));
    nodes.forEach((node,i)=>{
      const r=rects[i];
      const point={
        x:Math.max(0,Math.min(1,(r.left+shiftX-bounds.left)/Math.max(1,width-r.width))),
        y:Math.max(0,Math.min(1,(r.top+shiftY-bounds.top)/Math.max(1,height-r.height)))
      };
      placements.set(cardKey(node),point);
      positionCard(node,point,bounds);
    });
    return true;
  }
  function restoreCards(){
    arrangeFrame=0;refreshScope();
    const screen=gameScreen();
    if(!screen)return;
    if(!placements.size){for(const node of screen.querySelectorAll('[data-fg-free-card]'))node.removeAttribute('data-fg-free-card');return;}
    const bounds=freeBounds();
    for(const node of screen.querySelectorAll(faceCards)){
      const point=desktop()&&bounds&&(handDock()?.contains(node)||sources.has(node))?placements.get(cardKey(node)):null;
      if(point)positionCard(node,point,bounds);
      else if(node.hasAttribute('data-fg-free-card'))node.removeAttribute('data-fg-free-card');
    }
  }
  function scheduleCards(){if(placements.size&&!arrangeFrame)arrangeFrame=requestAnimationFrame(restoreCards);}
  const screen=gameScreen();
  if(screen)new MutationObserver(scheduleCards).observe(screen,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
  window.addEventListener('resize',scheduleCards);
  const source=e=>e?.closest('[data-fg-drag]')||(desktop()?e?.closest(faceCards):null);
  function privateConfig(el){
    if(!desktop()||!el?.matches(faceCards)||!handDock()?.contains(el))return null;
    const selected=n=>n.hasAttribute('data-fg-selected')||n.getAttribute('aria-pressed')==='true'||n.classList.contains('selected');
    return {resolve:()=>null,commit:()=>{},group:()=>selected(el)?[...handDock().querySelectorAll(faceCards)].filter(selected):[el],cancel:null};
  }
  function targetAt(x,y){return document.elementFromPoint(x,y);}
  document.addEventListener('pointerdown',e=>{
    const el=source(e.target);
    const config=el&&!el.disabled?sources.get(el)||privateConfig(el):privateConfig(el);
    if(!config||!live()||!e.isPrimary||e.button!==0)return;
    clear();block=null;gesture={started:performance.now(),el,config,id:e.pointerId,x:e.clientX,y:e.clientY,mode:gameState.mode,code:gameState.code};
  },true);
  function valid(g){return live()&&g.el.isConnected&&g.mode===gameState.mode&&g.code===gameState.code;}
  document.addEventListener('pointermove',e=>{
    const g=gesture;if(!g||g.id!==e.pointerId||g.cancelled)return;
    if(!valid(g)){clear();return;}
    if(!g.ghost&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<8)return;
    if(!g.ghost){
      const ghost=document.createElement('div');ghost.className='fg-drag-ghost';ghost.setAttribute('aria-hidden','true');
      g.nodes=g.config.group().filter(node=>node?.isConnected);
      const origin=g.el.getBoundingClientRect();
      ghost.style.width=origin.width+'px';
      ghost.style.height=origin.height+'px';
      g.grabX=g.x-origin.left;
      g.grabY=g.y-origin.top;
      const bounds=g.bounds=g.nodes.map(node=>node.getBoundingClientRect());
      for(const [index,node] of g.nodes.entries()){
        const clone=node.cloneNode(true),r=bounds[index];
        clone.removeAttribute('id');clone.removeAttribute('data-incoming');clone.removeAttribute('data-fg-free-card');
        clone.style.cssText+=';position:absolute;inset:auto;margin:0;translate:none;left:'+(r.left-origin.left)+'px;top:'+(r.top-origin.top)+'px;width:'+r.width+'px;height:'+r.height+'px;flex:none;';
        ghost.append(clone);
        if(node.matches('.strategy-cell')){
          const art=node.querySelector('.strategy-artwork');
          const copy=clone.querySelector('.strategy-artwork');
          if(art&&copy)copy.style.backgroundImage=getComputedStyle(art).backgroundImage;
        }
        node.setAttribute('data-fg-lifted','');
      }
      ghost.style.transform='translate3d('+(e.clientX-g.grabX)+'px,'+(e.clientY-g.grabY)+'px,0)';
      document.body.append(ghost);g.ghost=ghost;
      try{g.el.setPointerCapture(e.pointerId)}catch{}
    }
    e.preventDefault();
    g.pointerX=e.clientX;
    g.pointerY=e.clientY;
    if(!g.frame)g.frame=requestAnimationFrame(()=>{
      g.frame=0;
      if(gesture!==g||!valid(g)){if(gesture===g)clear();return;}
      const t=g.config.resolve(targetAt(g.pointerX,g.pointerY),g.pointerX,g.pointerX-g.x,g.pointerY-g.y);
      g.ghost.style.transform='translate3d('+(g.pointerX-g.grabX)+'px,'+(g.pointerY-g.grabY)+'px,0)';
      if(t!==g.target){
        g.target?.classList.remove('fg-drop-ready');
        g.target=t;
        t?.classList.add('fg-drop-ready');
        g.config.preview?.(g.ghost,t);
      }
    });
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    if(g.cancelled){
      clear();e.preventDefault();block={until:performance.now()+400,x:e.clientX,y:e.clientY};return;
    }
    const moved=!!g.ghost,t=moved&&valid(g)?g.config.resolve(targetAt(e.clientX,e.clientY),e.clientX,e.clientX-g.x,e.clientY-g.y):null;
    const cancel=!moved&&g.config.cancel&&valid(g)&&performance.now()-g.started>=500;
    clear();if(!moved&&!cancel)return;e.preventDefault();block={until:performance.now()+400,x:e.clientX,y:e.clientY};
    if(cancel)g.config.cancel();
    else if(t){for(const n of g.nodes||[])if(n.hasAttribute('data-fg-free-card'))forgetCard(n);g.config.commit(t,e.clientX-g.x,e.clientY-g.y);}
    else if (moved && valid(g)&&!arrangeCards(g,e.clientX,e.clientY)) {
      g.el.dispatchEvent(new CustomEvent('table-arrange', {bubbles:true,
        detail:{x:e.clientX, y:e.clientY, startX:g.x, startY:g.y}}));
    }
  },true);
  document.addEventListener('contextmenu',e=>{if(gesture?.config?.cancel&&gesture.el.contains(e.target))e.preventDefault();},true);
  window.addEventListener('blur',clear);
  document.addEventListener('pointercancel',clear,true);
  document.addEventListener('dragstart',e=>{if(source(e.target))e.preventDefault();},true);
  document.addEventListener('click',e=>{if(block&&e.detail&&performance.now()<block.until&&Math.hypot(e.clientX-block.x,e.clientY-block.y)<20){e.preventDefault();e.stopImmediatePropagation();block=null;}},true);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||!gesture?.ghost)return;
    const interrupted=gesture;
    clear();
    gesture={id:interrupted.id,cancelled:true};
  },true);
  const within=(el,region)=>el&&region?.contains(el)?region:null;
  // Private draft selections. Keys are game-owned card IDs or board coordinates.
  function selection(limit=Infinity){
    const picked=new Map();
    function mark(node,on){node.toggleAttribute('data-fg-selected',on);node.setAttribute('aria-pressed',String(on));}
    function clear(){for(const n of picked.values())mark(n,false);picked.clear();}
    function toggle(key,node){
      if(picked.has(key)){picked.delete(key);mark(node,false);}
      else if(picked.size<limit){picked.set(key,node);mark(node,true);}
    }
    return {toggle,clear,keys:key=>picked.has(key)?[...picked.keys()]:[key],
      nodes:(key,node)=>picked.has(key)?[...picked.values()]:[node],all:()=>[...picked.keys()]};
  }
  return {bind,within,selection};
})();

// A player's table arrangement is local. Only the ordinary game actions change hands or scores.
(() => {
  const table = $('castle-table');
  const area = $('tabletop-area');
  const boundsElement=()=>innerWidth>=1024&&matchMedia('(pointer:fine)').matches?$('screen-game'):area;
  const groups = [
    '#screen-game[data-piece-type="gin"] .castle-pile-summary',
    '#screen-game[data-piece-type="kingscorners"] .extra-cell',
    '.labeled-hand', '.castle-pile-pair', '.castle-panel > .live-play',
    '.castle-panel > .castle-row:has(> .castle-card)', '.casino-hand',
    '.skipbo-builds > .skipbo-pile', '.skipbo-last', '.bull-row', '.number-piles',
    '.special-collection', '.domino-chain:not(.chicken-branches):not(:has(.chicken-arm))', '.chicken-arm',
    '.y-rack', '.castle-panel > .counted-pile',
    '#screen-game[data-piece-type="mexicantrain"] .extra-cell',
    '#screen-game[data-piece-type="sevens"] .extra-cell'
  ];
  const selector = groups.join(',');
  const saved = new Map();
  let round, drag, blockClick, frame;
  function origin(box) {
    const group = groups.find(rule => box.matches(rule));
    const first = box.matches('.labeled-hand') ? box.querySelector('strong')?.textContent : null;
    const index = [...table.querySelectorAll(group)].indexOf(box);
    return group + '/' + (box.dataset.dropTarget ?? first ?? index);
  }
  function apply(box, point, measuredBounds = null) {
    box.style.translate = '';
    const rect = box.getBoundingClientRect();
    const bounds = measuredBounds || boundsElement().getBoundingClientRect();
    if (!rect.width || !bounds.width) return;
    const x = bounds.left + point.x * Math.max(0, bounds.width - rect.width);
    const y = bounds.top + point.y * Math.max(0, bounds.height - rect.height);
    const zoom = box.currentCSSZoom || rect.width / box.offsetWidth;
    box.style.translate = (x - rect.left) / zoom + 'px ' + (y - rect.top) / zoom + 'px';
    box.toggleAttribute('data-fg-free-group',boundsElement()!==area);
  }
  function refreshRound() {
    const id = [gameState.code, gameState.mode, gameState.roundNumber, gameState.family?.id].join('/');
    if (id !== round) {
      saved.clear();
      round = id;
    }
  }
  function restore() {
    frame = 0;
    if (!saved.size || !gameState || table.hidden || !area.clientHeight) return;
    refreshRound();
    if (!saved.size) return;
    for (const box of table.querySelectorAll(selector)) {
      const point = saved.get(origin(box));
      if (point && box !== drag?.box) apply(box, point);
    }
  }
  function schedule() {
    if (saved.size && !frame) frame = requestAnimationFrame(restore);
  }
  new MutationObserver(schedule).observe(table, {childList:true, subtree:true});
  new ResizeObserver(schedule).observe(area);
  function cancel() {
    if (!drag) return;
    drag.box.style.translate = drag.previous;
    drag.box.toggleAttribute('data-fg-free-group',!!drag.previous&&boundsElement()!==area);
    drag.box.classList.remove('moving-table-group');
    drag = null;
  }
  table.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !area.clientHeight ||
        event.target.closest('[data-fg-drag], input, select, summary, a, .castle-action')) return;
    blockClick = null;
    const box = event.target.closest(selector);
    if (!box || !table.contains(box) || gameState?.status !== 'playing') return;
    cancel();
    const rect = box.getBoundingClientRect();
    drag = {box, id:event.pointerId, startX:event.clientX, startY:event.clientY,
      dx:event.clientX-rect.left, dy:event.clientY-rect.top, previous:box.style.translate};
  },true);
  table.addEventListener('dragstart', event => { if (drag) event.preventDefault(); });
  document.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.box.isConnected) return cancel();
    if (!drag.point && Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY) < 8) return;
    const box = drag.box;
    if (!drag.point) {
      box.setPointerCapture(event.pointerId);
      box.classList.add('moving-table-group');
    }
    const bounds = boundsElement().getBoundingClientRect();
    const rect = box.getBoundingClientRect();
    const clamp = n => Math.max(0,Math.min(1,n));
    drag.point = {
      x:clamp((event.clientX-drag.dx-bounds.left)/Math.max(1,bounds.width-rect.width)),
      y:clamp((event.clientY-drag.dy-bounds.top)/Math.max(1,bounds.height-rect.height))
    };
    apply(box, drag.point, bounds);
    event.preventDefault();
  }, {capture:true,passive:false});
  table.addEventListener('table-arrange', event => {
    const box = event.target.closest(selector);
    if (!box || !area.clientHeight) return;
    const {x,y,startX,startY} = event.detail;
    const bounds = boundsElement().getBoundingClientRect();
    if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) return;
    const rect = box.getBoundingClientRect();
    const point = {
      x:Math.min(1,Math.max(0,(rect.left+x-startX-bounds.left)/Math.max(1,bounds.width-rect.width))),
      y:Math.min(1,Math.max(0,(rect.top+y-startY-bounds.top)/Math.max(1,bounds.height-rect.height)))
    };
    drag = {box, point, previous:box.style.translate};
    apply(box,point);
    finish();
  });
  function finish() {
    const {box,point} = drag;
    if (!point || !box.isConnected) return cancel();
    blockClick = box;
    const rect = box.getBoundingClientRect();
    const obstacles = table.querySelectorAll(selector + ',button, input, select, summary, .table-seat, .extra-seat, .y-paper, .hearts-seat, .player-status-header');
    for (const item of obstacles) {
      if (box.contains(item) || item.contains(box)) continue;
      const r = item.getBoundingClientRect();
      if (r.width && r.height && rect.left < r.right && rect.right > r.left &&
          rect.top < r.bottom && rect.bottom > r.top) return cancel();
    }
    refreshRound();
    saved.set(origin(box),point);
    box.classList.remove('moving-table-group');
    drag = null;
  }
  document.addEventListener('pointerup', event => {
    if (drag?.id === event.pointerId) finish();
  },true);
  table.addEventListener('click', event => {
    if (event.detail && blockClick?.contains(event.target)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      blockClick = null;
    }
  },true);
  document.addEventListener('pointercancel', event => { if (drag?.id === event.pointerId) cancel(); });
  window.addEventListener('blur', cancel);
  const style = document.createElement('style');
  style.textContent = '#castle-table :is(' + selector + ') {touch-action:none;user-select:none;cursor:grab;}' +
    '#castle-table .moving-table-group {position:relative;z-index:15;cursor:grabbing;opacity:.85;transition:none;}';
  document.head.append(style);
})();

