// Compact view keeps the move and common actions visible; these are the original controls.
(() => {
  const screen=document.getElementById('screen-game');
  const chat=document.getElementById('btn-toggle-chat');
  const poke=chat?.parentElement?.querySelector('.poke-tools');
  const peek=poke?.previousElementSibling;
  const voice=document.getElementById('btn-voice-hud');
  const mute=document.getElementById('btn-mute-hud');
  const receive=document.getElementById('incoming-mascot-visits');
  if(!screen||!chat||!poke||!voice||!mute||!receive||!('showPopover' in HTMLElement.prototype))return;
  const controls=[voice,mute,peek?.textContent.trim()==='Peek'?peek:null,poke,receive].filter(Boolean);
  const homes=controls.map(control=>{
    const anchor=document.createComment('table control');
    control.before(anchor);
    return anchor;
  });
  const compact=matchMedia('(max-width: 820px), (max-height: 480px) and (pointer: coarse)');
  const button=document.createElement('button');
  button.type='button';
  button.className='social-button fg-table-tools-button';
  button.textContent='Table tools';
  button.hidden=true;
  button.setAttribute('popovertarget','fg-table-tools');
  const menu=document.createElement('section');
  menu.id='fg-table-tools';
  menu.setAttribute('popover','auto');
  menu.setAttribute('aria-label','Table tools');
  chat.before(button);
  // Keep the original controls inside the header for game-specific layout rules.
  chat.parentElement.append(menu);
  const style=document.createElement('style');
  style.textContent=`
    #screen-game .fg-table-tools-button{flex:none;min-height:44px;white-space:nowrap}
    #fg-table-tools{position:fixed;inset:var(--fg-tools-top,52px) 6px auto auto;margin:0;
      max-width:calc(100vw - 12px);width:max-content;max-height:calc(100dvh - var(--fg-tools-top,52px) - 8px);
      overflow:auto;box-sizing:border-box;padding:10px;background:#12392d;color:#fff7dc;
      border:1px solid #77a991;border-radius:10px;box-shadow:0 5px 18px #0008}
    #fg-table-tools:popover-open{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
    #fg-table-tools :is(button,select){min-height:44px;max-width:100%;color:inherit;background-color:#1c5848;
      border:1px solid #669985;border-radius:6px;padding:4px 8px}
    #fg-table-tools :disabled{opacity:.6}
    #fg-table-tools .poke-tools{display:flex;flex-wrap:wrap;gap:4px}
  `;
  document.head.append(style);
  function position(){
    menu.style.setProperty('--fg-tools-top',Math.ceil(button.getBoundingClientRect().bottom+5)+'px');
  }
  button.addEventListener('click',position);
  function sync(){
    if(menu.matches(':popover-open'))menu.hidePopover();
    button.hidden=!compact.matches;
    controls.forEach((control,index)=>{
      if(compact.matches)menu.append(control);
      else homes[index].after(control);
    });
  }
  compact.addEventListener('change',sync);
  new MutationObserver(()=>{
    if(!screen.getClientRects().length&&menu.matches(':popover-open'))menu.hidePopover();
  }).observe(screen,{attributes:true,attributeFilter:['class','hidden']});
  sync();
})();
