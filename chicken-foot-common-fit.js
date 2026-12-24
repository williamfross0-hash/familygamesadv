/* Candidate, HOLD. Chicken Foot only: adapt the V5 isolated common physical
   unit to the existing native generic fitter. No fixture URL or game rules. */
(() => {
  const screen=$('screen-game'),dock=$('card-hand-dock'),board=$('castle-table');
  const previous=fitTabletopCards, centeredLong=new WeakSet();
  const active=()=>gameState?.status==='playing'&&gameState.mode==='chickenfoot'&&screen.dataset.pieceType==='chickenfoot'&&screen.clientWidth&&screen.clientHeight;
  function clear(){
    for(const a of ['equal','refined','reserve','full-fit','long','choice'])screen.removeAttribute('data-cf-'+a);
  }
  function apply(){
    if(!active())return;
    const chain=board.querySelector('.fg-domino-table>.chicken-branches');
    const roster=board.querySelector('.fg-domino-table>.domino-seats');
    if(!chain||!roster||!dock.querySelector('.stable-card-panel'))return;
    const items=[...screen.querySelectorAll('.domino-count,.chicken-table-tile,#card-hand-dock .domino-piece')];
    const zoom=e=>{
      if(e.currentCSSZoom>0)return e.currentCSSZoom;
      let z=1;for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n).zoom,v=parseFloat(s);if(v>0)z*=s.endsWith('%')?v/100:v;}
      return z;
    };
    let u=Math.max(20,...items.flatMap(e=>{const s=getComputedStyle(e),z=zoom(e);return [parseFloat(s.width)*z/2,parseFloat(s.height)*z].filter(Number.isFinite)}));
    if(innerWidth<=359&&innerWidth<innerHeight&&gameState.players.length>=5&&!roster.querySelector('.studio-pet')){
      const available=[...roster.querySelectorAll(':scope>.extra-seat')].map(e=>{const s=getComputedStyle(e);return(e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight))*zoom(e)});
      if(available.length)u=Math.min(u,Math.max(20,(Math.min(...available)-1)/2));
    }
    // Calculate the compact landscape constraint from the actual dock, not
    // the generic fitter's largest tile. Two columns share one physical unit.
    if(innerWidth<=599&&innerHeight<=400&&innerWidth>innerHeight){
      const row=dock.querySelector('.dock-cards'),panel=dock.querySelector('.stable-card-panel');
      const count=row?.querySelectorAll(':scope>.domino-piece').length||0;
      if(row&&panel&&count){
        dock.style.setProperty('--cf-dock-physical-zoom',String(zoom(panel)));
        const r=row.getBoundingClientRect(),d=dock.getBoundingClientRect();
        const gap=(parseFloat(getComputedStyle(row).gap)||0)*zoom(row);
        const trailing=[...panel.children].filter(e=>e!==row&&e.compareDocumentPosition(row)&Node.DOCUMENT_POSITION_PRECEDING).reduce((h,e)=>h+e.getBoundingClientRect().height+gap,0);
        const available=Math.max(0,d.bottom-r.top-trailing-8);
        const rows=Math.ceil(count/2);
        const cap=Math.min((r.width-gap-2)/4,(available-gap*(rows-1))/rows);
        if(Number.isFinite(cap)&&cap>=20)u=Math.min(u,cap);
        else if(Number.isFinite(cap))u=Math.min(u,20);
      }
    }
    chain.style.setProperty('--cf-chain-u',u/zoom(chain)+'px');
    for(const e of items)if(!e.classList.contains('chicken-table-tile'))e.style.setProperty('--cf-item-u',u/zoom(e.parentElement)+'px');
    for(const a of ['equal','refined','reserve','full-fit'])screen.setAttribute('data-cf-'+a,'');
    const long=chain.querySelectorAll('.chicken-table-tile').length>=12;
    screen.toggleAttribute('data-cf-long',long);
    screen.toggleAttribute('data-cf-choice',gameState.family?.selected!=null);
    if(long&&!centeredLong.has(chain)){
      centeredLong.add(chain);
      const r=chain.querySelector('.chicken-center')?.getBoundingClientRect(),a=chain.getBoundingClientRect();
      if(r){chain.scrollLeft+=r.left+r.width/2-a.left-chain.clientWidth/2;chain.scrollTop+=r.top+r.height/2-a.top-chain.clientHeight/2;}
    }
  }
  fitTabletopCards=function(...args){
    const chain=active()?board.querySelector('.chicken-branches'):null;
    const prior=chain&&centeredLong.has(chain)?[chain.scrollLeft,chain.scrollTop]:null;
    clear();
    const result=previous.apply(this,args);
    apply();if(prior){chain.scrollLeft=prior[0];chain.scrollTop=prior[1];}
    return result;
  };
  let depth=0;
  function wrap(render){return function(...args){
    depth++;let ok=false;
    try{const result=render.apply(this,args);ok=true;return result;}finally{
      if(--depth===0&&ok){if(active()&&board.querySelector('.chicken-branches')&&dock.querySelector('.stable-card-panel'))fitTabletopCards();else clear();}
    }
  }}
  renderCurrentScreen=wrap(renderCurrentScreen);renderGameTable=wrap(renderGameTable);showScreen=wrap(showScreen);
})();

