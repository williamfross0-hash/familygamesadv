// Skip-Bo physical discard piles must fit the actual roster tracks. Reuse the
// game's existing card scale, applying one shared fit factor to all its cards.
(() => {
  const screen=document.getElementById('screen-game');
  if(!screen)return;
  const style=document.createElement('style');
  style.textContent=`
    @media(min-width:951px) and (min-height:750px){
      #screen-game#screen-game.skipbo-game .skipbo-players[data-fg-seat-anchor="horizontal"] > .skipbo-seat[data-fg-seat-order]{
        /* Do not retain an opponent offsetWidth captured before the opening
           table-fit zoom settles. The current physical roster and its actual
           column count/gap determine equal tracks from the first render. */
        --fg-seat-fit:calc((100% - 8px - (var(--fg-seat-columns,1) - 1) * var(--fg-seat-gap,0px)) / var(--fg-seat-columns,1));
        width:var(--fg-seat-fit)!important;flex-basis:var(--fg-seat-fit)!important;
      }
      /* A player/action caption changes on every move. Keep its face slot
         fixed horizontally so the actual Build pile tracks do not wander. */
      #screen-game#screen-game.skipbo-game .skipbo-table-head > .skipbo-last{
        --fg-skipbo-last-width:calc(var(--piece-width,48px) * var(--table-card-scale,1) * var(--fg-skipbo-fit,1));
        width:var(--fg-skipbo-last-width)!important;max-width:var(--fg-skipbo-last-width)!important;
      }
      #screen-game#screen-game.skipbo-game .skipbo-table-head > .skipbo-last > :is(strong,span){
        max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:center;
      }
    }
    #screen-game#screen-game.skipbo-game :is(.skipbo-card,.counted-deck){
      zoom:calc(var(--table-card-scale,1) * var(--fg-skipbo-fit,1))!important;
    }
    /* The draw pile, concealed hands and stock/discard/build/hand faces all
       use the same physical factor. The central last-played slot must also
       grow with its zoomed card (the core fixed 5.4rem basis can overlap draw). */
    #screen-game#screen-game.skipbo-game .skipbo-table-head > .skipbo-last{
      flex:0 0 auto!important;
      min-width:calc(var(--piece-width,48px) * var(--table-card-scale,1) * var(--fg-skipbo-fit,1))!important;
    }
    /* Core 360–600px uses fixed 3rem/3.5rem grid columns. At compact
       landscape the independently zoomed draw face can exceed its grid track,
       even though the last slot has a min-width. Keep both actual face slots
       within their tracks, reserving 2 logical px against rounding. */
    @media(min-width:360px) and (max-width:600px){
      #screen-game#screen-game.skipbo-game .skipbo-table-head:has(> .skipbo-last){
        --fg-skipbo-head-card:calc(var(--piece-width,48px) * var(--table-card-scale,1) * var(--fg-skipbo-fit,1) + 2px);
        grid-template-columns:max(3rem,var(--fg-skipbo-head-card)) max(3.5rem,var(--fg-skipbo-head-card)) minmax(0,1fr)!important;
      }
    }
    #screen-game#screen-game.skipbo-game .skipbo-discards > .skipbo-pile > span{
      max-width:100%;white-space:normal!important;overflow-wrap:anywhere;text-align:center;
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
