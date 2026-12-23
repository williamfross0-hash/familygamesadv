/* Isolated native touch pan experiment only: maintain physical common art,
   leave normal game-drag.js rack pointer path untouched. */
(()=>{
 const screen=document.getElementById('screen-game');
 if(!screen)return;
 let pan=null;
 window.rig184Pan=[];
 const stop=e=>{
  if(!pan||e.pointerId!==pan.id)return;
  if(pan.active){window.rig184Pan.push({kind:'end',trusted:e.isTrusted,left:pan.chain.scrollLeft,top:pan.chain.scrollTop});try{pan.chain.releasePointerCapture(e.pointerId)}catch{}}
  pan=null;
 };
 screen.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||screen.dataset.pieceType!=='chickenfoot'||!screen.hasAttribute('data-rig-long'))return;
  const chain=e.target.closest('.chicken-branches');
  if(!chain||e.target.closest('button,[role="button"],.fg-drag-ghost'))return;
  pan={id:e.pointerId,chain,x:e.clientX,y:e.clientY,left:chain.scrollLeft,top:chain.scrollTop,active:false};
 },true);
 screen.addEventListener('pointermove',e=>{
  if(!pan||pan.id!==e.pointerId)return;
  const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
  if(!pan.active&&Math.hypot(dx,dy)<5)return;
  if(!pan.active){pan.active=true;try{pan.chain.setPointerCapture(e.pointerId)}catch{}window.rig184Pan.push({kind:'start',trusted:e.isTrusted,left:pan.left,top:pan.top});}
  e.preventDefault();
  const z=pan.chain.currentCSSZoom||1;
  pan.chain.scrollLeft=pan.left-dx/z;pan.chain.scrollTop=pan.top-dy/z;
 },{capture:true,passive:false});
 screen.addEventListener('pointerup',stop,true);screen.addEventListener('pointercancel',stop,true);
})();
