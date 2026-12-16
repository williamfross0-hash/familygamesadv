// Native game renderers retain tap/keyboard controls. Dragging invokes the same
// validated actions; committed cards cannot be withdrawn from public play.
(()=>{
  const root=$('castle-table');
  const cards='button.castle-card,button.uno-card,button.skipbo-card,button.special-face,button.num-card,button.domino-piece';
  const buttons=scope=>[...scope.querySelectorAll(cards)].filter(b=>!b.disabled);
  const text=b=>b.textContent.trim();
  const action=(scope,re)=>[...scope.querySelectorAll('button.castle-action')].find(b=>!b.disabled&&re.test(text(b)));
  const panels=()=>[...root.querySelectorAll(':scope > .castle-panel')];
  const hand=()=>$('card-hand-dock')?.querySelector(':scope > .castle-panel')||panels().at(-1);
  const table=()=>panels()[0];
  const within=FGDrag.within;
  function bindClick(b,target){FGDrag.bind(b,el=>within(el,target),()=>b.click());}
  function standard(name,setup){
    const original=window[name];if(typeof original!=='function')return;
    window[name]=function(...args){const result=original.apply(this,args);if(gameState?.status==='playing'&&!isHostDisconnected&&hand()&&table())setup();return result;};
  }
  // Existing click selectors implement legal multi-card selection. A drop
  // commits the selected group, or selects the dragged card first.
  function staged(scope,target,re){
    for(const b of buttons(scope)){
      const selected=()=>b.getAttribute('aria-pressed')==='true';
      FGDrag.bind(b,el=>within(el,target),()=>{
        if(!selected())b.click();
        const control=action(hand()||scope,re);
        if(control)control.click();
      },()=>selected()?[...scope.querySelectorAll('[aria-pressed="true"]')].filter(n=>n.matches(cards)):[b]);
    }
  }
  standard('renderCastleTable',()=>{
    if(gameState.castle.setup)return;
    const dest=table().querySelector('.castle-pile-summary');
    staged(hand(),dest,/^Play selected cards$/);
    const me=gameState.players.find(p=>p.id===myPlayerId);
    const own=panels().find(p=>p.dataset.backOwner===me?.id);
    if(own){for(const b of buttons(own).filter(b=>b.classList.contains('back')))bindClick(b,dest);
      for(const b of buttons(own).filter(b=>!b.classList.contains('back')))FGDrag.bind(b,el=>within(el,dest),()=>{if(b.getAttribute('aria-pressed')!=='true')b.click();action(hand(),/^Play selected cards$/)?.click();},
      ()=>b.getAttribute('aria-pressed')==='true'?[...own.querySelectorAll('[aria-pressed="true"]')]:[b]);}
  });
  standard('renderHeartsTable',()=>{if(gameState.hearts.passing)staged(hand(),table(),/^Pass /);else buttons(hand()).forEach(b=>bindClick(b,table()));});
  standard('renderSpadesTable',()=>buttons(hand()).forEach(b=>bindClick(b,table())));
  standard('renderCribTable',()=>{if(gameState.cribbage.phase==='discard')staged(hand(),table(),/^Send .* to crib$/);else if(gameState.cribbage.phase==='peg')buttons(hand()).forEach(b=>bindClick(b,table()));});
  standard('renderGinTable',()=>staged(hand(),table().querySelector('.castle-pile-summary'),/^Discard$/));
  standard('renderUnoTable',()=>buttons(hand()).forEach(b=>bindClick(b,table().querySelector('.castle-pile-summary'))));
  standard('renderSkipbo',()=>{
    const me=root.querySelector('.skipbo-seat[data-back-owner="'+CSS.escape(myPlayerId)+'"]');
    const sources=[...buttons(hand()),...(me?buttons(me):[])];
    for(const b of sources){
      // A discard pile can be both source and target; only the active seat's
      // own piles are permitted. Resolve the destination again after selection.
      if(b.closest('.skipbo-history-detail')||b.getAttribute('aria-label')?.startsWith('Discard selected'))continue;
      FGDrag.bind(b,el=>{
        const p=el?.closest('.skipbo-pile');
        if(!p||p.contains(b))return null;
        if(p.closest('.skipbo-builds'))return p;
        return p.closest('.skipbo-discards')&&p.closest('.skipbo-seat')===me&&hand().contains(b)?p:null;
      },p=>{
        const all=[...root.querySelectorAll('.skipbo-pile')],i=all.indexOf(p);
        if(!b.classList.contains('selected'))b.click();
        const fresh=[...root.querySelectorAll('.skipbo-pile')][i];
        fresh?.querySelector('button:not(:disabled)')?.click();
      });
    }
  });
  let key='',chosen=[];
  const groupModes=new Set(['president','yaniv','rummy500','canasta']);
  const original=renderFamily;
  renderFamily=function(me){
    const result=original.apply(this,arguments);
    if(!me||gameState.status!=='playing'||isHostDisconnected||gameState.tableWait||casinoModes.has(gameState.mode))return result;
    const mode=gameState.mode,view=isHost?fgView(gameState.players.indexOf(me)):gameState.family;
    if(!view?.choices?.length||!hand()||!table()||hand()===table())return result;
    if(groupModes.has(mode)&&view.choices.some(m=>/^(?:Play|Discard|Meld|Open ·) /.test(m.label))){
      const k=[gameState.code,mode,view.id,view.turn].join('/');
      if(key!==k){key=k;chosen=[];}
      const row=hand().querySelector('.castle-row');
      const visible=Array.from(row?.querySelectorAll('.castle-card:not(.back)')||[]);
      const sorted=me.rack.slice().sort((a,b)=>a.suit-b.suit||a.rank-b.rank);
      if(visible.length!==sorted.length)return result;
      // A choice is matched by exact displayed card multiset, never by a
      // partial rank or substring. Duplicate equivalent actions are rejected.
      const names=ids=>ids.map(id=>fgName(sorted.find(c=>c.id===id))).sort().join('|');
      function choicesFor(ids){
        const wanted=names(ids);
        return view.choices.flatMap((m,i)=>{
          let match=m.label.match(/^(?:Play|Discard|Meld|Open ·) (.+)$/);
          if(!match)return [];
          const body=match[1].split(' on ')[0].replace(/\s*\/\s*/g,' ');
          return body.trim().split(/\s+/).sort().join('|')===wanted?[i]:[];
        });
      }
      const refresh=()=>visible.forEach((b,i)=>{b.toggleAttribute('data-fg-selected',chosen.includes(sorted[i].id));b.setAttribute('aria-pressed',String(chosen.includes(sorted[i].id)));});
      visible.forEach((old,i)=>{
        const c=sorted[i],eligible=view.choices.some(m=>m.card===c.id||m.label.includes(fgName(c)));
        if(!eligible)return;
        let b=old;
        if(b.tagName!=='BUTTON'){b=document.createElement('button');b.className=old.className;b.innerHTML=old.innerHTML;old.replaceWith(b);visible[i]=b;}
        b.type='button';b.onclick=()=>{chosen=chosen.includes(c.id)?chosen.filter(id=>id!==c.id):[...chosen,c.id];refresh();};
        FGDrag.bind(b,el=>{
          if(within(el,hand()))return hand();
          if(!within(el,table()))return null;
          const ids=chosen.includes(c.id)?chosen:[c.id];return choicesFor(ids).length===1?table():null;
        },t=>{
          if(t===hand()){chosen=chosen.filter(id=>id!==c.id);refresh();return;}
          const ids=chosen.includes(c.id)?chosen:[c.id],matches=choicesFor(ids);
          if(matches.length===1){chosen=[];sendAction({type:'familyMove',round:view.id,turn:view.turn,choice:matches[0]});}
        },()=>chosen.includes(c.id)?visible.filter((n,j)=>chosen.includes(sorted[j].id)):[b]);
      });
      refresh();
      const confirm=cardElement(hand(),'button','Play selected cards','castle-action');
      confirm.onclick=()=>{const matches=choicesFor(chosen);if(matches.length!==1)return showToast('Select a legal group or one legal card.','warn');chosen=[];sendAction({type:'familyMove',round:view.id,turn:view.turn,choice:matches[0]});};
      return result;
    }
    // Card actions with a single unambiguous source. Target-only/deck
    // actions (memory, voting, bidding, automatic movement) are untouched.
    const row=hand().querySelector('.castle-row');
    if(row&&!['ratatatcat','gofish','oldmaid','war','slapjack','concentration'].includes(mode))for(const b of buttons(row))if(!b.hasAttribute('data-fg-drag'))bindClick(b,table());
    return result;
  };
})();
