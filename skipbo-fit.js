// Skip-Bo physical discard piles must fit the actual roster tracks. Reuse the
// game's existing card scale, applying one shared fit factor to all its cards.
(() => {
  const screen=document.getElementById('screen-game');
  if(!screen)return;
  const style=document.createElement('style');
  style.textContent=`
    @media(min-width:951px) and (min-height:750px){
      #screen-game#screen-game.skipbo-game .skipbo-players[data-fg-seat-anchor="horizontal"] > .skipbo-seat[data-fg-seat-order]{
        width:var(--fg-seat-fit)!important;flex-basis:var(--fg-seat-fit)!important;
      }
    }
    #screen-game#screen-game.skipbo-game .skipbo-card{
      zoom:calc(var(--table-card-scale,1) * var(--fg-skipbo-fit,1))!important;
    }
  `;document.head.append(style);
  let factor=1,frame=0,observed=[];
  const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);
  function observe(nodes){
    if(nodes.length===observed.length&&nodes.every((n,i)=>n===observed[i]))return;
    if(resize){resize.disconnect();for(const n of nodes)resize.observe(n);}
    observed=nodes;
  }
  function apply(){
    frame=0;
    if(!screen.classList.contains('skipbo-game')||screen.hidden||!screen.getBoundingClientRect().width){
      factor=1;screen.style.removeProperty('--fg-skipbo-fit');observe([screen]);return;
    }
    const roster=screen.querySelector('.skipbo-players');
    const cards=[...screen.querySelectorAll('.skipbo-discards .skipbo-pile .skipbo-card')];
    observe([screen,...(roster?[roster]:[]),...cards]);
    let limit=1,found=false;
    for(const card of cards){
      const pile=card.closest('.skipbo-pile');
      if(!pile)continue;
      const cardWidth=card.getBoundingClientRect().width,pileWidth=pile.getBoundingClientRect().width;
      if(cardWidth<=0||pileWidth<=0)continue;
      // The current measured card already includes the last fit factor.
      // Reserve a fractional CSS pixel to prevent touching/rounding overlap.
      const baseWidth=cardWidth/factor;
      limit=Math.min(limit,Math.max(.01,(pileWidth-.5)/baseWidth));found=true;
    }
    const next=found?Math.min(1,Math.floor(limit*1000)/1000):1;
    if(Math.abs(next-factor)<.001)return;
    factor=next;
    screen.style.setProperty('--fg-skipbo-fit',String(factor));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(apply);}
  new MutationObserver(schedule).observe(screen,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
  window.addEventListener('resize',schedule);
  schedule();
})();
