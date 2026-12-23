/* Narrow Chicken Foot first-start settlement. Reuse the existing emergency
   generic fitter after the complete synchronous renderer, before yielding
   to the browser. Never replace or load the withdrawn shared fitter. */
(() => {
  const screen=$('screen-game'),dock=$('card-hand-dock'),board=$('castle-table');
  if(!screen||!dock||!board)return;
  const mq=matchMedia('(max-width:359px) and (orientation:portrait)');
  let depth=0,entryKey=null,entryDirty=true,fitting=false,renderedKey=null;
  // Scope to independently verified exact-original SVG embedded poster pairs.
  // No change to actual animated source or catalog identity; no asset substitution.
  // Non-DOM host/entry test contexts have no art subsystems. Preserve original
  // settlement regardless of optional artwork readiness.
  const hasArtworkRuntime=typeof Image==='function'&&typeof document==='object'&&typeof wallet==='object'&&typeof applyCosmetics==='function';
  const exactPosters=new Set(['ivory','obsidian','bamboo','gold','mint-check','dawn-gradient','porcelain-dots','lemon-pinstripe','lavender-rings','coral-gingham','ice-facets','peach-scallop','silver-diagonal','rose-graph']);
  const posters=new Map(),painted=new WeakMap();
  const svgId=bg=>{
    const m=String(bg).match(/tile-art\/([a-z0-9-]+)\.svg(?:['"]|\))/);
    return m&&exactPosters.has(m[1])?m[1]:null;
  };
  const ready=()=>visible()&&gameState?.status==='playing'&&gameState.mode==='chickenfoot'&&screen.dataset.pieceType==='chickenfoot';
  function warm(id){
    if(!hasArtworkRuntime||!exactPosters.has(id)||posters.has(id))return;
    const image=new Image(),item={image,decoded:false};
    posters.set(id,item);
    image.src='tile-art/'+id+'.webp';
    image.decode().then(()=>{
      item.decoded=!!image.naturalWidth;
      if(ready())paintArtwork();
    },()=>{posters.delete(id);});
  }
  function warmCurrent(){
    if(!hasArtworkRuntime)return;
    // Only the local equipped ID and the already public visible seat styles.
    // Never purchase, change ownership, or read a hidden rack/action.
    warm(wallet?.ownedTiles?.includes(wallet?.equippedTiles)?wallet.equippedTiles:'ivory');
    if(gameState?.mode==='chickenfoot'){
      for(const seat of gameState.players||[]){
        if(!seat.isBot&&seat.id!==myPlayerId)warm(seat.tileStyleId);
      }
    }
  }
  function paintArtwork(){
    if(!hasArtworkRuntime||!ready())return;
    for(const e of screen.querySelectorAll('.domino-piece:not(.chicken-toe-slot),.domino-count')){
      const prior=painted.get(e),bg=e.style.background;
      if(prior){
        if(bg==='none'&&prior.canvas.parentNode===e&&prior.overlay.parentNode===e)continue;
        prior.canvas.remove();prior.overlay.remove();e.classList.remove('fg-chicken-painted');painted.delete(e);
        if(bg==='none')e.style.background=prior.background;
      }
      const background=e.style.background,id=svgId(background);
      if(!id)continue;
      warm(id);
      const source=posters.get(id);
      if(!source?.decoded)continue; // Cold/unavailable asset keeps untouched original SVG.
      try{
        const canvas=document.createElement('canvas'),overlay=document.createElement('span');
        canvas.width=source.image.naturalWidth;canvas.height=source.image.naturalHeight;
        const ctx=canvas.getContext('2d');if(!ctx)continue;
        ctx.drawImage(source.image,0,0);
        canvas.className='fg-chicken-poster';canvas.setAttribute('aria-hidden','true');
        overlay.className='fg-chicken-svg';overlay.setAttribute('aria-hidden','true');overlay.style.background=background;
        if(getComputedStyle(e).position==='static')e.classList.add('fg-chicken-poster-position');
        e.classList.add('fg-chicken-painted');e.style.background='none';e.prepend(canvas,overlay);
        painted.set(e,{canvas,overlay,background});
      }catch(_error){e.style.background=background;e.classList.remove('fg-chicken-painted');e.querySelector(':scope > .fg-chicken-poster')?.remove();e.querySelector(':scope > .fg-chicken-svg')?.remove();}
    }
  }
  warmCurrent();
  if(hasArtworkRuntime){
    const applyBefore=applyCosmetics;
    applyCosmetics=function(...args){
      const result=applyBefore.apply(this,args);warmCurrent();if(ready())paintArtwork();return result;
    };
  }
  const dealKey=()=>[gameState?.code,gameState?.roundNumber,gameState?.family?.id,gameState?.family?.hand].join('/');
  const visible=()=>!screen.hidden&&!screen.classList.contains('hidden')&&screen.clientWidth>0&&screen.clientHeight>0;
  function settle(){
    if(!visible()||gameState?.status!=='playing'||gameState.mode!=='chickenfoot'){
      entryDirty=true;
      if(gameState?.status!=='playing'||gameState.mode!=='chickenfoot')renderedKey=null;
      return;
    }
    warmCurrent();paintArtwork();
    if(!mq.matches||gameState.players.length<5||gameState.players.length>8){
      entryDirty=true;
      return;
    }
    // The generic fit needs both the new public tree and the actual rack
    // panel. Calling before either is rendered can cache old lobby geometry.
    const roster=board.querySelector('.fg-domino-table > .domino-seats');
    if(screen.dataset.pieceType!=='chickenfoot'||
       Number(roster?.dataset.seatCount)!==gameState.players.length||
       !board.querySelector('.fg-domino-table > .chicken-branches')||
       !dock.querySelector('.stable-card-panel')||!dock.clientWidth||!dock.clientHeight)return;
    const key=dealKey();
    if(renderedKey!==key||fitting||!entryDirty&&entryKey===key)return;
    fitting=true;
    try {
      // Resolve fresh physical zoom/floor on real, already assembled DOM.
      // Keep requestTabletopFit's ordinary later fit/resize scheduling intact.
      fitTabletopCards();
      entryDirty=false;
      entryKey=key;
    } catch(error) {
      // Never let an opportunistic entry pass alter gameplay or suppress
      // the ordinary scheduled fit; leave the lease dirty and retry.
      console.warn('Chicken Foot first-start fit deferred',error);
    } finally { fitting=false; }
  }
  // Install last to include later renderCurrentScreen/renderer decorations,
  // but also cover engines that render before or after showing the screen.
  // Only the outermost complete synchronous transaction settles.
  function wrap(render,kind){
    return function(...args){
      depth++;
      let completed=false;
      try {
        const result=render.apply(this,args);
        if(kind==='table')renderedKey=gameState?.mode==='chickenfoot'?dealKey():null;
        if(kind==='show'&&args[0]!=='screen-game'){entryDirty=true;renderedKey=null;}
        completed=true;return result;
      } finally { if(--depth===0&&completed&&!fitting)settle(); }
    };
  }
  renderCurrentScreen=wrap(renderCurrentScreen,'current');
  renderGameTable=wrap(renderGameTable,'table');
  showScreen=wrap(showScreen,'show');
})();
