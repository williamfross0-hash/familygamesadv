// Independent QA bridge: exact Yahtzee registered start/moves/render/hold
// functions execute; app transport, finish and scheduling are not exercised.
const reg=registrations.yahtzee;
g.id=1;g.turn=1;gameState.family=g;
const ledger=[], finish=[], renderErrors=[];
let currentMoves=[];
function tableNext(s){gameState.turnIndex=(s+1)%gameState.players.length;}
fgFinish=(a,totals,highest,note)=>{finish.push({totals:[...totals],highest,note});gameState.status='finished';};
function available(){const list=[];reg.moves(g,gameState.turnIndex,null,(label,fn,priority,payload,target)=>list.push({label,fn,priority,payload,target}));return list;}
function state(){return {turn:g.turn,actor:gameState.turnIndex,status:gameState.status,phase:g.phase,dice:[...g.public.dice],held:[...g.public.held],rolls:g.public.rolls,sheets:structuredClone(g.public.sheets),finish:structuredClone(finish),choices:available().map(x=>({label:x.label,target:x.target,priority:x.priority})),ledger:structuredClone(ledger)};}
function repaint(){
 root.replaceChildren();$('card-hand-dock').replaceChildren();cardElement($('card-hand-dock'),'div').id='turn-status-text';
 currentMoves=gameState.status==='playing'&&gameState.turnIndex===0?available():[];
 Object.assign(view,{id:g.id,turn:g.turn,phase:g.phase,table:g.public,note:g.note,choices:currentMoves.map(({label,target})=>({label,target}))});
 reg.render(root,gameState.players[0],view);
 if(g.public.rolls){const sort=node('div');sort.setAttribute('role','group');sort.setAttribute('aria-label','Sort your hand');for(const label of ['Group sort','Run sort']){const q=node('button',label,'castle-action');q.style.cssText='display:block;margin-bottom:4px;min-height:36px';sort.append(q)}const tray=root.querySelector('.y-tray');tray.insertBefore(sort,tray.querySelector('.y-rack'));}
 const loc=screen.querySelector('.y-seat[data-y-local]');loc.classList.add('studio-seat');loc.dataset.seatPets=String(team.length);loc.style.setProperty('--seat-pet-count',String(team.length));screen.toggleAttribute('data-wide-mascots',team.length>1);
 const badge=cardElement(loc,'span','','studio-pet');badge.dataset.localPet='';badge.dataset.team=team.join(' ');badge.dataset.count=String(team.length);badge.dataset.motion='still';
 for(const pet of team)paintMascot(cardElement(badge,'span','','seat-portrait'),pet);
 const dock=$('card-hand-dock'),extra=root.querySelector(':scope>.castle-panel:not(.y-game)');if(extra){const h=extra.querySelector('h3'),pr=cardElement(h,'span',g.public.rolls?'Roll or score · Choose an available move.':'Roll five dice','action-prompt');pr.setAttribute('role','status');pr.setAttribute('aria-live','polite');pr.setAttribute('aria-atomic','true');dock.replaceChildren(extra);}
 syncLocalMascots();
}
function execute(move,source){
 const actor=gameState.turnIndex, before=g.turn;move.fn();g.turn++;ledger.push({source,actor,target:move.target,before,after:g.turn,rolls:g.public.rolls});repaint();
}
broadcastState=()=>{repaint();};
sendAction=a=>{
 actions.push(a);const before=g.turn,actor=gameState.turnIndex;
 if(a.type==='yahtzeeHold'){applyFamilyAction('local',a);ledger.push({source:'native-hold',actor,target:'hold',before,after:g.turn,dice:a.dice,hold:a.hold});return;}
 if(a.type!=='familyMove'||a.round!==g.id||a.turn!==g.turn||actor!==0||!currentMoves[a.choice]){renderErrors.push({action:a,actor,turn:g.turn});return;}
 execute(currentMoves[a.choice],'native-control');
};
window.rigPlay={
 state, errors:()=>structuredClone(renderErrors), repaint,
 // Explicit seeded rule scenarios; no runtime source mutation.
 configure({dice,held,rolls,sheets}){gameState.status='playing';gameState.turnIndex=0;g.turn=1;g.note='';ledger.length=finish.length=renderErrors.length=0;Object.assign(g.public,{dice:[...dice],held:[...held],rolls,sheets:structuredClone(sheets),throwId:(g.public.throwId||0)+1,rollActor:0,rollPhase:g.phase});repaint();},
 bot(target){if(gameState.turnIndex===0||gameState.status!=='playing')throw Error('not bot turn');const move=available().find(x=>x.target===target);if(!move)throw Error('unavailable bot move '+target);execute(move,'synthetic-bot-callback');}
};
repaint();
