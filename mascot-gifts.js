// A seat-side reaction. The normal reaction queue owns and removes its layer.
function beachCocktailVisit({layer,visitor,balloon},badge,still){
  const rect=badge?.firstElementChild?.getBoundingClientRect()||badge?.getBoundingClientRect();
  const size=Math.min(100,Math.max(42,rect?.width||64));
  const x=rect?rect.left+rect.width/2:innerWidth/2;
  const y=rect?rect.top+rect.height/2:innerHeight*.55;
  const side=x<innerWidth/2?1:-1;
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  const beside=clamp(x+side*size*1.12,size/2,innerWidth-size/2);
  const from=clamp(beside+side*size*.65,size/2,innerWidth-size/2);
  const glassSize=Math.max(36,size*.84), hand=beside-side*size*.30;
  const receive=clamp(x+side*size*.24,glassSize/2,innerWidth-glassSize/2);
  const pose=(px,py,r=0)=>'translate('+px+'px,'+py+'px) translate(-50%,-50%) rotate('+r+'deg)';
  const rest=pose(beside,y);
  visitor.style.width=size+'px';visitor.style.transform=rest;
  const stillVisit=still||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 80 100');svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Tropical cocktail with a paper umbrella and lime');
  svg.innerHTML='<defs><linearGradient id="beach-juice" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#ffd459"/><stop offset=".5" stop-color="#ff9543"/><stop offset="1" stop-color="#d93b68"/></linearGradient></defs>'+
    '<path d="m33 61 27-54" stroke="#805237" stroke-width="2.4"/><path d="M38 15Q48 1 63 4Q73 10 78 24L69 20 61 21 54 17 47 18Z" fill="#ff6f80" stroke="#ae384e"/><path d="m63 4-9 13 7 4 3-17 5 16 9 4Q73 11 63 4" fill="#ffb67f"/>'+
    '<path d="m41 59-6-32-7-7" fill="none" stroke="#fbfaf3" stroke-width="4"/><path d="m41 59-6-32-7-7" fill="none" stroke="#43aabb" stroke-width="4" stroke-dasharray="4 5"/>'+
    '<path d="M49 43Q45 25 56 23Q59 32 49 43M49 42Q55 27 64 30Q61 39 49 42" fill="#33945c"/>'+
    '<path d="M23 41Q27 55 23 62Q19 76 37 80V89L27 93Q24 96 40 96T53 93L43 89V80Q60 76 56 62Q52 53 57 41Z" fill="#c6f2fa" fill-opacity=".68" stroke="#ecffff" stroke-width="1.6"/>'+
    '<path d="M26 46Q41 50 54 45Q50 56 54 64Q58 76 40 78Q22 76 26 64Q30 55 26 46Z" fill="url(#beach-juice)"/><ellipse cx="40" cy="46" rx="14" ry="2.2" fill="#ffe49d"/>'+
    '<circle cx="24" cy="40" r="9" fill="#86bf39" stroke="#3c802e" stroke-width="1.6"/><circle cx="24" cy="40" r="6.8" fill="#dce98a"/><path d="m24 33 0 14m-6-11 12 8m-12-1 12-7" stroke="#f6f6ba"/>'+
    '<circle cx="45" cy="42" r="4.5" fill="#d72851"/><path d="M45 38q0-5 4-6" fill="none" stroke="#73513c"/><path d="M30 52q2 6-1 13m4 7 3 2" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/>';
  Object.assign(svg.style,{position:'absolute',left:'0',top:'0',width:glassSize+'px',height:glassSize*1.25+'px',
    filter:'drop-shadow(0 2px 3px #0007)',pointerEvents:'none',transform:pose(receive,y-size*.12)});
  layer.insertBefore(svg,balloon);
  balloon.style.left=clamp((beside+x)/2-balloon.offsetWidth/2,4,innerWidth-balloon.offsetWidth-4)+'px';
  const above=y-size*.75-balloon.offsetHeight;
  balloon.style.top=clamp(above>=4?above:y+size*.63,4,innerHeight-balloon.offsetHeight-4)+'px';
  // Underlying styles are the held pose, reached at impact and cleared at reset.
  balloon.animate([{opacity:0},{opacity:0}],{duration:pokeImpactMs,fill:'backwards'});
  if(stillVisit){
    svg.animate([{opacity:0},{opacity:0}],{duration:pokeImpactMs,fill:'backwards'});
    return;
  }
  visitor.animate([{opacity:0,transform:pose(from,y)},{offset:.33,opacity:1,transform:rest},
    {offset:.67,transform:rest},{offset:.87,transform:pose(beside-side*size*.12,y,-side*9)},{transform:rest}],{duration:pokeImpactMs});
  svg.animate([{opacity:0,transform:pose(from-side*size*.30,y-size*.14)},
    {offset:.33,opacity:1,transform:pose(hand,y-size*.14)},{offset:.66,transform:pose(hand,y-size*.14)},
    {offset:.86,transform:pose((hand+receive)/2,y-size*.31,side*6)},
    {transform:pose(receive,y-size*.12)}],{duration:pokeImpactMs,easing:'ease-in-out'});
}
