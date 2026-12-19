// Use only the rank and suit already displayed publicly in each Hearts seat.
(()=>{
 function arrangeHearts(){
  const screen=document.getElementById('screen-game');
  if(screen?.dataset.pieceType!=='hearts')return;
  const panel=screen.querySelector('#castle-table > .castle-panel');
  const roster=panel?.querySelector(':scope > .hearts-seats');
  if(!roster||!panel.querySelector(':scope > h3')?.textContent.includes('Trick'))return;
  const existing=panel.querySelector(':scope > .hearts-trick');
  if(existing)return;
  const trick=document.createElement('div');trick.className='hearts-trick';
  trick.setAttribute('aria-label','Current trick');
  for(const seat of roster.querySelectorAll(':scope > .hearts-seat')){
   const slot=document.createElement('div');slot.className='hearts-trick-play';
   const shown=seat.querySelector(':scope > .live-play');
   const label=shown?.textContent.trim().replace(/\s/g,'')||'';
   const face=window.FGPublicCardFace?.(label,'hearts-trick-face');
   if(face){
    const name=document.createElement('small');
    name.textContent=seat.querySelector('.table-seat-name')?.textContent.trim().replace(/^▸\s*/,'')||'Player';
    face.dataset.zone='hearts-'+seat.dataset.backOwner;
    slot.append(face,name);
   }
   if(shown&&(face||label==='—'||!label)){shown.replaceChildren();shown.dataset.heartsMoved='';}
   trick.append(slot);
  }
  panel.append(trick);
 }
 const original=renderGameTable;
 renderGameTable=function(...args){const result=original.apply(this,args);arrangeHearts();return result;};
})();
