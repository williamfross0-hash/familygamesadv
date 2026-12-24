// Independent compact landscape proposal. Move only public existing renderer
// nodes; preserve hand heading ownership, seats, exact game callbacks and sort.
(() => {
  const screen=document.getElementById('screen-game');
  if(!screen||typeof renderGameTable!=='function')return;
  const active=matchMedia('(orientation:landscape) and (min-width:568px) and (max-width:599px) and (min-height:320px) and (max-height:400px)');
  let current=null;
  function restore(){
    const t=current;current=null;
    if(!t)return;
    for(const [el,nodes] of t.nameNodes)if(el.isConnected)el.replaceChildren(...nodes);
    for(const [target,anchor] of t.moves)if(anchor.isConnected&&target.isConnected)anchor.replaceWith(target);
    for(const [el,k,prior] of t.attrs)if(el.isConnected){if(prior===null)el.removeAttribute(k);else el.setAttribute(k,prior);}
    for(const el of t.created)el.remove();
    screen.removeAttribute('data-fg-queens-compact');
    screen.style.removeProperty('--fg-queens-heading-offset');
  }
  function sync(){
    const state=typeof gameState==='undefined'?null:gameState;
    const table=screen.querySelector('#castle-table>.castle-panel:has(>.sleeping-grid)');
    const hand=screen.querySelector('#card-hand-dock>.castle-panel:has(>.special-rack)');
    if(!active.matches||state?.mode!=='sleepingqueens'||state.status!=='playing'||screen.hidden||screen.classList.contains('hidden')||!table||!hand){restore();return;}
    if(current&&current.table===table&&current.hand===hand){offset();return;}
    restore();
    const seats=table.querySelector(':scope>.special-seats'),bed=table.querySelector(':scope>.sleeping-grid'),title=table.querySelector(':scope>h3'),note=table.querySelector(':scope>.special-note');
    const heading=hand.querySelector(':scope>h3'),rack=hand.querySelector(':scope>.special-rack');
    if(!seats||!bed||!title||!heading||!rack)return;
    const slots=[...seats.children],rows=slots.map(s=>s.querySelector(':scope>.special-collection'));
    if(!slots.length||rows.some(r=>!r))return;
    const index=slots.map(s=>state.players.findIndex(p=>String(p.id)===s.dataset.backOwner));
    if(index.some(i=>i<0)||new Set(index).size!==index.length)return;
    const controls=hand.querySelector(':scope>.dock-controls>.castle-row')||[...hand.querySelectorAll(':scope>.castle-row')].find(r=>r!==rack);
    if(!controls)return;
    const groupBox=controls.parentElement;
    const dense=controls.querySelectorAll(':scope>button.castle-action').length>=5;
    // Never replace a board with actionable public cards or bed targets.
    if(dense&&(bed.querySelector('button')||rows.some(r=>r.querySelector('button'))))return;
    const t=current={table,hand,moves:[],attrs:[],created:[],nameNodes:[]};
    const attr=(node,k,val='')=>{t.attrs.push([node,k,node.getAttribute(k)]);node.setAttribute(k,val);};
    const make=(par,tag,cls,txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;par.append(n);t.created.push(n);return n};
    const move=(n,dest)=>{const a=document.createComment('fg-queens-home');n.before(a);dest.append(n);t.moves.push([n,a]);};
    attr(table,'data-fg-queens-table');attr(hand,'data-fg-queens-hand');attr(heading,'data-fg-queens-heading');
    const top=make(table,'div','fg-queens-heading-row');move(title,top);if(note)move(note,top);
    const strip=make(table,'div','fg-queens-owned-strip');
    slots.forEach((slot,k)=>{
      const owner=state.players[index[k]],num=index[k]+1;
      attr(slot,'data-fg-queen-seat',String(num));
      if(String(owner.id)===String(typeof myPlayerId==='undefined'?null:myPlayerId))attr(slot,'data-fg-queen-local');
      const status=slot.querySelector(':scope>.special-seat-status'),small=status?.querySelector('small');
      if(small){const marker=make(small,'span','fg-queen-seat-index',num+' · ');small.prepend(marker);}
      const strong=status?.querySelector(':scope>strong');
      // The renderer's direct full-name + score text is retained verbatim,
      // only split for long inactive names. Existing active-name marker/hit
      // owners are untouched, and original text node restored on scope exit.
      if(strong&&owner.name.length>24&&strong.childNodes.length===1&&strong.firstChild.nodeType===3&&strong.textContent.startsWith(owner.name+' · ')&&strong.getAttribute('aria-current')!=='true'){
        t.nameNodes.push([strong,[...strong.childNodes]]);
        const suffix=strong.textContent.slice(owner.name.length);
        const n=document.createElement('span');n.className='fg-queens-wrap-name';n.textContent=owner.name;
        const p=document.createElement('span');p.className='fg-queens-wrap-points';p.textContent=suffix;
        strong.replaceChildren(n,p);attr(status,'data-fg-queens-long-name');
      }
      const group=make(strip,'div','fg-queens-owned-group');group.dataset.queenOwner=String(owner.id);group.setAttribute('aria-label',owner.name+' collection');
      if(rows[k].childElementCount){const badge=make(group,'span','fg-queens-owner-label',String(num));badge.setAttribute('aria-label','Seat '+num);badge.title='Seat '+num;}else group.hidden=true;
      move(rows[k],group);
    });
    if(groupBox!==hand)attr(groupBox,'data-fg-queens-controls');
    else attr(controls,'data-fg-queens-controls');
    if(dense){
      for(const z of [strip,bed]){attr(z,'data-fg-queens-suspended');attr(z,'inert');attr(z,'aria-hidden','true');}
      const sheet=make(table,'section','fg-queens-trade-sheet');sheet.setAttribute('role','region');sheet.setAttribute('aria-label','Number trade choices');
      make(sheet,'h3','fg-queens-sheet-title','Choose a number trade, or select cards in your hand');
      move(controls,sheet);if(groupBox!==hand)attr(groupBox,'data-fg-queens-controls-empty');
    }
    screen.setAttribute('data-fg-queens-compact','');
    offset();
  }
  function offset(){
    const row=current?.table.querySelector(':scope>.fg-queens-heading-row'),dock=screen.querySelector('#card-hand-dock');
    if(row&&dock){
      // Absolute heading remains in the dock panel for the actual turn hotfix.
      // Convert from the heading row's physical top to the dock padding edge,
      // not the outer border box or a displaced/table-fitted ancestor.
      const y=(row.getBoundingClientRect().top-dock.getBoundingClientRect().top)/(dock.currentCSSZoom||1)-parseFloat(getComputedStyle(dock).borderTopWidth);
      const size=y+'px';if(screen.style.getPropertyValue('--fg-queens-heading-offset')!==size)screen.style.setProperty('--fg-queens-heading-offset',size);
    }
  }
  const previous=renderGameTable;
  renderGameTable=function(...args){restore();const result=previous.apply(this,args);sync();return result;};
  let queued=false;
  function schedule(){if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync();});}}
  active.addEventListener('change',schedule);window.addEventListener('resize',schedule);
  new MutationObserver(schedule).observe(screen,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','data-piece-type']});
  if(typeof ResizeObserver!=='undefined'){
    const ro=new ResizeObserver(offset);
    for(const el of [screen,screen.querySelector('#tabletop-area'),screen.querySelector('#card-hand-dock')])if(el)ro.observe(el);
  }
  sync();
})();
