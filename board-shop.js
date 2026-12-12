// Board cosmetics are owned and equipped independently for each game.
function registerBoardShop({mode,title,themes,ownedKey,selectedKey,cost,skin,token}){
  const currentTheme=()=>themes.find(t=>t[0]===wallet[selectedKey]&&(wallet[ownedKey]||[]).includes(t[0]))||themes[0];
  function open(){
    const d=document.createElement('dialog');d.className='estate-shop';document.body.append(d);
    d.onclose=()=>d.remove();
    function paint(){
      d.replaceChildren();cardElement(d,'h2',title);
      cardElement(d,'p','Your balance · '+wallet.coins+' coins. Equipped sets appear only on your screen.');
      for(const theme of themes){
        const [id,name]=theme,row=cardElement(d,'section','','estate-offer');skin(row,theme);
        cardElement(row,'div','','estate-swatch');const info=cardElement(row,'div');cardElement(info,'strong',name);
        if(theme[4])cardElement(info,'small',theme[4],'estate-description');
        const icons=cardElement(info,'div','','estate-examples');for(let i=0;i<8;i++)token(icons,theme,i);
        const owned=id==='basic'||(wallet[ownedKey]||[]).includes(id),active=currentTheme()[0]===id;
        const btn=cardElement(row,'button',active?'Equipped':owned?'Equip':'Buy & equip · '+cost+' coins','castle-action');
        btn.disabled=active||(!owned&&wallet.coins<cost);
        btn.onclick=()=>{
          wallet=loadWallet();if(id!=='basic'&&!(wallet[ownedKey]||[]).includes(id)){
            if(wallet.coins<cost)return paint();wallet.coins-=cost;(wallet[ownedKey]||=[]).push(id);
          }
          wallet[selectedKey]=id;saveWallet();updateWalletDisplays();paint();
          if(gameState?.mode===mode)renderCurrentScreen();
        };
      }
      cardElement(d,'button','Close','castle-action').onclick=()=>d.close();
    }
    paint();d.showModal();
  }
  const shopButton=cardElement(document.querySelector('.studio-tools'),'button',title);shopButton.onclick=open;
  return currentTheme;
}
