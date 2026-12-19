// Keep one physical, face-up discard pile and the existing public draw area.
(()=>{
 function arrangeGolf(){
  const screen=document.getElementById('screen-game');
  if(screen?.dataset.pieceType!=='golf')return;
  const panel=screen.querySelector('#castle-table > .castle-panel');
  const pair=panel?.querySelector('.castle-pile-pair');
  if(!pair)return;
  const discard=pair.querySelector('.counted-deck[aria-label^="Discards:"]');
  const discardRow=[...panel.querySelectorAll(':scope > .labeled-hand')].find(e=>e.querySelector('strong')?.textContent.trim()==='Discard');
  const face=discardRow?.querySelector('.castle-card:not(.back)');
  if(discard&&face){
   const count=discard.getAttribute('aria-label').match(/\d+/)?.[0];
   const pile=discard.closest('.counted-pile');
   const label=pile?.querySelector(':scope > span');
   if(label&&count)label.textContent='Discard · '+count;
   face.classList.add('golf-discard-face');
   if(Number(count)>1)face.dataset.golfStacked='';
   discard.replaceWith(face);discardRow.remove();
  }
  let supply=panel.querySelector(':scope > .golf-supply');
  if(!supply){supply=document.createElement('div');supply.className='golf-supply';panel.insertBefore(supply,pair);supply.append(pair);}
  for(const shown of panel.querySelectorAll(':scope > .labeled-hand'))supply.append(shown);
 }
 const previous=renderGameTable;
 renderGameTable=function(...args){const result=previous.apply(this,args);arrangeGolf();return result;};
})();
