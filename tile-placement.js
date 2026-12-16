// Direct tabletop placement for Family Games tile modes. All actions use
// the existing rules engine and multiplayer host validation.
(() => {
  const modes=new Set(['classic','twist','tournament','megawrap']);
  const active=()=>gameState && modes.has(gameState.mode) && gameState.status==='playing' &&
    !gameState.tableWait && !isHostDisconnected && gameState.players[gameState.turnIndex]?.id===myPlayerId;
  const tabletop=$('tabletop-area'), board=$('board-sets-container'), rack=$('player-rack'), newSet=$('new-set-dropzone');
  if(!tabletop||!board||!rack||!newSet)return;
  // Keep the compatibility element for the shared engine but remove it
  // from layout, interaction, and the accessibility tree.
  newSet.hidden=true;newSet.tabIndex=-1;newSet.setAttribute('aria-hidden','true');
  board.setAttribute('role','region');
  board.setAttribute('aria-description','Select a tile, then press Enter or Space here to start a set.');
  board.addEventListener('keydown',e=>{
    if(e.target!==board||e.repeat||!['Enter',' '].includes(e.key)||!active()||!selectedTile)return;
    e.preventDefault();place(selectedTile,{type:'new_set'});
  });
  const payloadFrom=tile=>{
    const raw=tile.dataset.piece;
    if(!raw)return null;
    if(rack.contains(tile))return {source:'rack',tileId:raw};
    if(board.contains(tile)){
      const slash=raw.indexOf('/');
      if(slash>=0)return {source:'board',setUid: Number(raw.slice(0,slash)),tileId:raw.slice(slash+1)};
    }
    return null;
  };
  function destination(el,x,payload){
    if(!el||!payload)return null;
    if(rack.contains(el))return payload.source==='board'?{type:'return_to_rack'}:null;
    if(newSet.contains(el))return {type:'new_set'};
    if(!tabletop.contains(el)||$('table-seats').contains(el)||$('castle-table').contains(el))return null;
    if(board.contains(el)){
      let box=el.closest('#board-sets-container > div');
      const tile=box?.querySelector('.rummy-tile[data-piece]');
      const match=tile?.dataset.piece?.match(/^(\d+)\//);
      if(match){
        const r=box.getBoundingClientRect();
        return {type:'move_to_set',targetSetUid:Number(match[1]),position:x<r.left+r.width/2?'start':'end'};
      }
      return {type:'new_set'};
    }
    if(el===tabletop)return {type:'new_set'};
    return null;
  }
  const place=(payload,target)=>{
    if(!active()||!payload||!target)return;
    selectedTile=null;dragPayload=null;
    sendAction({...target,source:payload.source,tileId:payload.tileId,fromSetUid:payload.setUid});
  };
  const clear=()=>{board.classList.remove('direct-placement-ready');board.querySelectorAll('.direct-placement-target').forEach(e=>e.classList.remove('direct-placement-target'));};
  const highlight=(el,d)=>{
    clear();if(!d)return;
    if(d.type==='new_set')board.classList.add('direct-placement-ready');
    if(d.type==='move_to_set')el.closest('#board-sets-container > div')?.classList.add('direct-placement-target');
  };
  // Desktop mouse drag: drop directly onto empty board space, or the
  // left/right half of an existing set to prepend/append.
  tabletop.addEventListener('dragover',e=>{
    if(!active()||!dragPayload)return;
    const d=destination(e.target,e.clientX,dragPayload);
    if(!d)return;
    e.preventDefault();e.dataTransfer.dropEffect='move';highlight(e.target,d);
  },true);
  tabletop.addEventListener('drop',e=>{
    const payload=dragPayload,d=destination(e.target,e.clientX,payload);
    if(!active()||!d)return;
    e.preventDefault();e.stopImmediatePropagation();clear();place(payload,d);
  },true);
  document.addEventListener('dragend',clear,true);
  // Clicking or tapping blank tabletop space also starts a new set when
  // a tile is selected. Existing set buttons remain the keyboard alternative.
  tabletop.addEventListener('click',e=>{
    if(!active()||!selectedTile||newSet.contains(e.target))return;
    const d=destination(e.target,e.clientX,selectedTile);
    if(d?.type!=='new_set')return;
    e.preventDefault();e.stopImmediatePropagation();place(selectedTile,d);
  },true);
  // Touch dragging uses the same destinations; the ghost never receives clicks.
  let gesture=null, blockedTarget=null, blockClickUntil=0;
  function cleanTouch(){
    if(!gesture)return;
    gesture.ghost?.remove();gesture=null;clear();
  }
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||!e.isPrimary||!active())return;
    const tile=e.target.closest('.rummy-tile[data-piece]');
    if(!tile||!tile.draggable)return;
    const payload=payloadFrom(tile);if(!payload)return;
    cleanTouch();
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,tile,payload,ghost:null};
  },true);
  document.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    if(!active()){cleanTouch();return;}
    if(!gesture.ghost&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<9)return;
    if(!gesture.ghost){
      try{gesture.tile.setPointerCapture(e.pointerId)}catch{}
      const g=gesture.tile.cloneNode(true),r=gesture.tile.getBoundingClientRect();
      g.classList.add('tile-drag-ghost');g.style.width=r.width+'px';g.style.height=r.height+'px';
      g.style.zoom='1';g.style.setProperty('pointer-events','none','important');
      document.body.appendChild(g);gesture.ghost=g;
    }
    e.preventDefault();
    gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';
    const el=document.elementFromPoint(e.clientX,e.clientY);
    highlight(el,destination(el,e.clientX,gesture.payload));
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const {ghost,payload,tile}=gesture;const el=document.elementFromPoint(e.clientX,e.clientY);
    const d=ghost?destination(el,e.clientX,payload):null;
    cleanTouch();
    if(ghost){blockedTarget=tile;blockClickUntil=performance.now()+400;e.preventDefault();place(payload,d);}
    else if(active()){
      // Touch input should select a tile even if the browser suppresses a
      // click after a prior drag. Avoid toggling it again on a synthetic click.
      blockedTarget=tile;blockClickUntil=performance.now()+400;e.preventDefault();
      const wasSelected=selectedTile?.source===payload.source&&selectedTile?.tileId===payload.tileId;
      selectedTile=wasSelected?null:payload;renderGameTable();
    }
  },true);
  document.addEventListener('pointercancel',cleanTouch,true);
  document.addEventListener('click',e=>{
    if(performance.now()<blockClickUntil&&blockedTarget&&(e.target===blockedTarget||blockedTarget.contains(e.target)||e.target.closest('.rummy-tile')?.dataset.piece===blockedTarget.dataset.piece)){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  const render=renderGameTable;
  renderGameTable=function(...args){
    const result=render.apply(this,args);
    board.tabIndex=active()?0:-1;
    if(active()&&selectedTile)board.classList.add('direct-placement-select');
    else board.classList.remove('direct-placement-select');
    return result;
  };
})();
