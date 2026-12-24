/* Independent measured Number side-dock geometry. The shared compact-off
   policy is the only authority for mascot visibility and social delivery.
   Keep every measurable existing art rectangle at its physical size while
   moving the table/dock wrappers; fail closed on an unpreservable geometry. */
(() => {
  'use strict';
  const scope='data-fg-number-side-dock',mode='data-compact-mascots-off';
  const selector='.counted-deck,.castle-card';
  const props=['box-sizing','width','min-width','max-width','height','min-height','max-height'];
  let root=null,observed=null,lease=null,refreshing=false;
  const screen=()=>document.getElementById('screen-game');
  const physicalScale=e=>{
    let z=1;for(let n=e;n;n=n.parentElement){const v=parseFloat(getComputedStyle(n).zoom);if(Number.isFinite(v)&&v>0)z*=v;}return z;
  };
  const box=e=>{const r=e.getBoundingClientRect();return [r.width,r.height];};
  const isEligible=r=>r&&r.hasAttribute(mode)&&!r.hidden&&!r.classList.contains('hidden')&&
    ['thirtyone','ninetynine'].includes(r.dataset.pieceType)&&innerWidth<=700&&innerHeight<=500&&innerWidth>innerHeight&&
    r.querySelector('#tabletop-area .fg-expanded-card-table')&&r.querySelector('#card-hand-dock:not([hidden])');
  function release(){
    if(lease){for(const [e,values] of lease)for(const [k,v,p] of values){if(v)e.style.setProperty(k,v,p);else e.style.removeProperty(k);}lease=null;}
    root?.removeAttribute(scope);
  }
  function setPhysical(e,w,h){
    const z=physicalScale(e);e.style.setProperty('box-sizing','border-box','important');
    for(const k of ['width','min-width','max-width'])e.style.setProperty(k,(w/z)+'px','important');
    for(const k of ['height','min-height','max-height'])e.style.setProperty(k,(h/z)+'px','important');
  }
  function refresh(){
    if(refreshing)return;
    refreshing=true;
    try{
      release();root=screen();
      if(!isEligible(root))return;
      const art=[...root.querySelectorAll('#tabletop-area '+selector.split(',').join(',#tabletop-area ')+',#card-hand-dock '+selector.split(',').join(',#card-hand-dock '))];
      const targets=art.map(e=>[e,box(e)]).filter(([,q])=>q.every(n=>n>0));
      const head=root.querySelector(':scope > :is(header,:has(+ #tabletop-area))'),rect=e=>{const q=e.getBoundingClientRect();return [q.x,q.y,q.width,q.height]},header=head&&rect(head);
      const font=e=>parseFloat(getComputedStyle(e).fontSize)*physicalScale(e);
      const textNodes=[...root.querySelectorAll('#tabletop-area *,#card-hand-dock *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>[e,font(e)]);
      const rootScroll=[root.scrollWidth-root.clientWidth,root.scrollHeight-root.clientHeight];
      if(!targets.length)return;
      lease=targets.map(([e])=>[e,props.map(k=>[k,e.style.getPropertyValue(k),e.style.getPropertyPriority(k)])]);
      // Activate only after measuring the original scrollport geometry.
      root.setAttribute(scope,'');
      for(const [e,[w,h]] of targets)setPhysical(e,w,h);
      // CSS zoom is measured in the actual candidate context. Never enforce
      // a reduced card to make a candidate fit, never change source media.
      if(targets.some(([e,q])=>box(e).some((n,i)=>Math.abs(n-q[i])>.25))||
         (header&&rect(head).some((n,i)=>Math.abs(n-header[i])>.25))||
         textNodes.some(([e,n])=>Math.abs(font(e)-n)>.01)||
         root.scrollWidth-root.clientWidth>rootScroll[0]+1||root.scrollHeight-root.clientHeight>rootScroll[1]+1)release();
    }finally{refreshing=false;}
  }
  function bind(){
    const r=screen();if(!r||r===observed)return;
    observed=r;root=r;
    const observer=new MutationObserver(records=>{
      if(records.some(x=>x.type==='childList'||x.attributeName===mode||x.attributeName==='data-piece-type'||x.attributeName==='hidden'||x.attributeName==='class'))refresh();
    });
    observer.observe(r,{attributes:true,attributeFilter:[mode,'data-piece-type','hidden','class'],childList:true,subtree:false});
    for(const el of [r.querySelector('#tabletop-area'),r.querySelector('#card-hand-dock')])if(el)observer.observe(el,{childList:true,subtree:true});
    refresh();
  }
  window.FGNumberSideDock={refresh};
  window.addEventListener('resize',refresh);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();
