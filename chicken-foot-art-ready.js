/* Chicken Foot candidate only. Prewarm known equipped/published public seat
   artwork without delaying the normal shell. The first visible game render
   waits for the exact native poster, and paints it synchronously beneath the
   unchanged SVG layer. No game-rule/network/state mutations. HOLD. */
(() => {
  const screen=$('screen-game');
  if(!screen||typeof Image!=='function'||typeof document!=='object')return;
  const svgIds=new Set(['ivory','obsidian','bamboo','gold','mint-check','dawn-gradient','porcelain-dots','lemon-pinstripe','lavender-rings','coral-gingham','ice-facets','peach-scallop','silver-diagonal','rose-graph']);
  const sceneIds=new Set(['honey-ivory','sea-glass','lilac-satin']);
  const assets=new Map(),overlays=new WeakMap();
  const mode=()=>gameState?.mode==='chickenfoot';
  const playing=()=>mode()&&gameState?.status==='playing';
  const shown=()=>!screen.hidden&&!screen.classList.contains('hidden')&&screen.clientWidth>0&&screen.clientHeight>0;
  const known=id=>svgIds.has(id)||sceneIds.has(id)?id:'ivory';
  const local=()=>known(wallet?.equippedTiles);
  const styleId=p=>p?.id===myPlayerId?local():p?.isBot?styleId(gameState.players.find(x=>x.isHost&&!x.isBot)):known(p?.tileStyleId);
  const required=()=>[...new Set([local(),...gameState.players.map(styleId)])];
  const message=document.createElement('div');message.className='fg-chicken-ready';message.hidden=true;message.setAttribute('role','status');
  const caption=document.createElement('span');message.append(caption);
  const retry=document.createElement('button');retry.type='button';retry.textContent='Retry';retry.hidden=true;message.append(retry);
  document.body.append(message);
  const setNotice=(text,failed=false)=>{caption.textContent=text;retry.hidden=!failed;message.hidden=false;};
  function warm(id){
    if(assets.has(id))return assets.get(id).promise;
    const item={ready:false,image:new Image()};
    assets.set(id,item);
    item.image.src=sceneIds.has(id)?'tile-art/scenes/'+id+'.webp':'tile-art/'+id+'.webp';
    item.promise=item.image.decode().then(()=>{
      if(!item.image.naturalWidth||!item.image.naturalHeight)throw Error('Empty Chicken Foot artwork');
      item.ready=true;
    }).catch(error=>{assets.delete(id);throw error});
    return item.promise;
  }
  const prewarm=()=>{warm(local()).catch(()=>{});if(mode())for(const id of required())warm(id).catch(()=>{})};
  function paint(){
    if(!playing())return;
    for(const e of screen.querySelectorAll('.domino-piece:not(.chicken-toe-slot),.domino-count')){
      if(overlays.get(e)?.canvas.isConnected&&e.style.background==='none')continue;
      const old=overlays.get(e);if(old){old.canvas.remove();old.layer.remove();overlays.delete(e);e.classList.remove('fg-chicken-painted')}
      const background=e.style.background;
      const match=background.match(/tile-art\/(?:scenes\/)?([a-z0-9-]+)\.(?:svg|webp)/);
      const id=match&&match[1],item=assets.get(id);
      if(!item?.ready)continue;
      const c=document.createElement('canvas'),layer=document.createElement('span');
      c.width=item.image.naturalWidth;c.height=item.image.naturalHeight;
      c.getContext('2d').drawImage(item.image,0,0);
      c.className='fg-chicken-poster';c.setAttribute('aria-hidden','true');
      layer.className='fg-chicken-svg';layer.setAttribute('aria-hidden','true');layer.style.background=background;
      e.classList.add('fg-chicken-painted');
      if(getComputedStyle(e).position==='static')e.classList.add('fg-chicken-poster-position');
      e.style.background='none';e.prepend(c,layer);
      overlays.set(e,{canvas:c,layer});
    }
  }
  const beforeCurrent=renderCurrentScreen,beforeShow=showScreen,beforeTable=renderGameTable;
  let waitKey=null,generation=0,queued=false;
  function reset(){generation++;waitKey=null;queued=false;message.hidden=true}
  function wait(){
    const ids=required();
    if(ids.every(id=>assets.get(id)?.ready))return false;
    const key=[gameState.code,gameState.roundNumber,gameState.family?.id,...ids].join('/');
    if(waitKey===key)return true;
    waitKey=key;const ticket=++generation;setNotice('Preparing Chicken Foot artwork…');
    Promise.all(ids.map(warm)).then(()=>{
      if(ticket!==generation||!playing())return;
      waitKey=null;message.hidden=true;
      // Re-read authoritative current state instead of retaining stale render args.
      if(!queued){queued=true;queueMicrotask(()=>{queued=false;if(ticket===generation&&playing())renderCurrentScreen()})}
    },()=>{if(ticket===generation&&playing()){waitKey=null;setNotice('Chicken Foot artwork unavailable.',true)}});
    return true;
  }
  retry.onclick=()=>{if(playing())renderCurrentScreen();else reset()};
  renderCurrentScreen=function(...args){
    prewarm();if(!playing()){reset();return beforeCurrent.apply(this,args)}
    if(!shown()&&wait())return;
    const result=beforeCurrent.apply(this,args);paint();return result;
  };
  showScreen=function(id,...args){
    if(id==='screen-game'&&playing()&&!shown()&&wait())return;
    if(id!=='screen-game'&&!playing())reset();
    return beforeShow.call(this,id,...args);
  };
  renderGameTable=function(...args){
    prewarm();if(playing()&&!shown()&&wait())return;
    const result=beforeTable.apply(this,args);paint();return result;
  };
  const beforeCosmetics=applyCosmetics;
  applyCosmetics=function(...args){const result=beforeCosmetics.apply(this,args);prewarm();paint();return result};
  prewarm();
})();
