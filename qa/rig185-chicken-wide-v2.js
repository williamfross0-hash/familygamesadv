/* Narrow Chicken Foot first-start settlement. Reuse the existing emergency
   generic fitter after the complete synchronous renderer, before yielding
   to the browser. Never replace or load the withdrawn shared fitter. */
(() => {
  const screen=$('screen-game'),dock=$('card-hand-dock'),board=$('castle-table');
  if(!screen||!dock||!board)return;
  const mq=matchMedia('all');
  let depth=0,entryKey=null,entryDirty=true,fitting=false,renderedKey=null;
  const dealKey=()=>[gameState?.code,gameState?.roundNumber,gameState?.family?.id,gameState?.family?.hand].join('/');
  const visible=()=>!screen.hidden&&!screen.classList.contains('hidden')&&screen.clientWidth>0&&screen.clientHeight>0;
  function settle(){
    if(!visible()||gameState?.status!=='playing'||gameState.mode!=='chickenfoot'){
      entryDirty=true;
      if(gameState?.status!=='playing'||gameState.mode!=='chickenfoot')renderedKey=null;
      return;
    }
    if(!mq.matches||gameState.players.length<2||gameState.players.length>8){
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
    if(renderedKey!==key||fitting||(!entryDirty&&entryKey===key&&screen.hasAttribute('data-rig-equal')))return;
    if(screen.hasAttribute('data-rig-equal')){entryDirty=false;entryKey=key;return;}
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
