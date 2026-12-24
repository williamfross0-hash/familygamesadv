/* Presentation only: page original scorecard rows, leaving existing actions,
   score values, rule indices, listener bindings and comparison select intact. */
(()=> {
  const states=new WeakMap();
  const compact=()=>matchMedia('(max-width:740px)').matches;
  const size=()=>{
    const team=document.querySelector('#screen-game[data-piece-type=yahtzee] .y-seat>.studio-pet[data-local-pet]:not([data-count="1"])');
    if(team && (innerWidth<=359 || innerHeight<=400&&innerWidth>=innerHeight || innerWidth<600&&innerHeight<660&&Number(team.dataset.count)>2))return 1;
    if(innerWidth<=359 || (innerHeight<=400 && innerWidth>=innerHeight)) return 2;
    // Tight intermediate portraits cannot fit five real physical score rows after
    // the actual full-size dock prompt; preserve indexed categories via more pages.
    if(innerWidth<600 && innerHeight<660) return 2;
    if(innerWidth<400 && innerHeight<740) return 3;
    return innerWidth<600?5:6;
  };
  function init(table){
    const sheet=table.closest('.y-paper'), compare=sheet.querySelector('.y-compare');
    const pager=document.createElement('nav');
    pager.className='y-pager';pager.setAttribute('aria-label','Scorecard categories');
    const previous=document.createElement('button'), next=document.createElement('button'), label=document.createElement('span');
    previous.type=next.type='button';previous.textContent='‹';next.textContent='›';
    previous.setAttribute('aria-label','Previous score categories');next.setAttribute('aria-label','Next score categories');
    label.setAttribute('aria-live','polite');label.setAttribute('aria-atomic','true');
    pager.append(previous,label,next);pager.hidden=true;
    const st={table,sheet,compare,pager,previous,next,label,page:0};
    states.set(table,st);
    previous.addEventListener('click',()=>{st.page--;render(st)});
    next.addEventListener('click',()=>{st.page++;render(st)});
    return st;
  }
  function render(st){
    const rows=[...st.table.tBodies[0].rows], n=size();
    if(!compact()){
      st.table.removeAttribute('data-y-paged');
      for(const row of rows)row.hidden=false;
      if(st.compare && st.compare.parentElement===st.pager)st.sheet.prepend(st.compare);
      st.pager.remove();return;
    }
    st.table.setAttribute('data-y-paged','');
    if(!st.pager.isConnected)st.sheet.prepend(st.pager);
    if(st.compare&&st.compare.parentElement!==st.pager){
      st.compare.querySelector('select')?.setAttribute('aria-label','Compare with');
      st.pager.append(st.compare);
    }
    const pages=Math.max(1,Math.ceil(rows.length/n));st.page=Math.min(pages-1,Math.max(0,st.page));
    for(let i=0;i<rows.length;i++) rows[i].hidden=i<st.page*n||i>=(st.page+1)*n;
    st.label.textContent=(st.page*n+1)+'–'+Math.min(rows.length,(st.page+1)*n)+' / '+rows.length;
    st.previous.disabled=st.page===0;st.next.disabled=st.page+1>=pages;
    st.pager.hidden=false;
  }
  function refresh(){
    const screen=document.querySelector('#screen-game[data-piece-type="yahtzee"]');
    if(!screen)return;
    for(const table of screen.querySelectorAll('.y-game .y-paper table')){
      const old=states.get(table);
      if(!old&&!compact())continue;
      render(old||init(table));
    }
  }
  // Child-list changes only; updating the pager label is filtered out.
  function observe(){
    refresh();
    const root=document.querySelector('#castle-table');
    if(root)new MutationObserver(records=>{
      if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&
        (n.matches?.('.y-game,.y-paper,table')||n.querySelector?.('.y-game,.y-paper table'))))) refresh();
    }).observe(root,{childList:true,subtree:true});
    const screen=document.querySelector('#screen-game');
    if(screen)new MutationObserver(records=>{if(records.some(r=>r.attributeName==='data-count'||r.attributeName==='data-wide-mascots'||[...r.addedNodes].some(n=>n.nodeType===1&&n.matches?.('.studio-pet[data-local-pet]'))))refresh()}).observe(screen,{subtree:true,childList:true,attributes:true,attributeFilter:['data-count','data-wide-mascots']});
    addEventListener('resize',refresh,{passive:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true});
  else observe();
  window.FGYahtzeeCompactPager={refresh};
})();
