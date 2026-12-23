// Rig174 independent physical fit study, deliberately NOT a runtime module.
// Input geometry from stable outer viewport/header. No fitted child dimensions.
'use strict';
const MIN=20,MAX=56,GAP=4,OUTER=8,BRANCH_PAD=12,SCROLLBAR=8;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const finite=(...ns)=>ns.every(Number.isFinite);
function validate(i){
 if(!finite(i.W,i.H,i.header,i.extentW,i.extentH,i.seats,i.rack)||i.W<=0||i.H<=0||i.header<0||i.header>=i.H||i.extentW<1||i.extentH<1||i.seats<2||i.seats>8||i.rack<0||!Number.isInteger(i.seats)||!Number.isInteger(i.rack))throw Error('invalid structural inputs');
}
function* rails(i){
 const H=i.H-i.header;
 // Candidate dock widths depend exclusively on physical viewport; preserve
 // bottom layout as an alternative. Never consume fitted inner dimensions.
 yield {rail:'bottom',tableW:i.W,dockW:i.W,bodyH:H};
 if(i.W>i.H&&i.H<=480)for(const share of [.26,.31,.36,.42]){
   let dockW=clamp(Math.round(i.W*share),148,Math.min(i.W-200,340));
   if(dockW<148||dockW>=i.W-150)continue;
   yield {rail:'side',tableW:i.W-dockW-GAP,dockW,bodyH:H};
 }
}
const viewW=x=>Math.max(0,x-2*OUTER);
function layout(i,r,u,cols,rosterRail) {
 // Exactly one physical tile: each tile rect, including seat/boneyard,
 // is 2U × U after ancestor-zoom compensation. Reserve full rows.
 const rows=Math.ceil(i.seats/cols);
 const compact=i.W<=600||i.H<=480;
 const mascotSize=(i.W<=600||(i.H<=500&&i.W<=1023))?40:42;
 const mascotWidth=i.mascots?mascotSize+GAP:0;
 // Names + scores remain allocated even if no mascot; mascot uses count row.
 // Conservative rail budget; text wrapping/large labels require browser check.
 const seatChrome=(compact?26:41)+(i.wideMascots?32:0);
 const seatHeight=Math.max(u,i.mascots?mascotSize:0)+seatChrome;
 const rosterW=cols*(2*u+mascotWidth+8)+(cols-1)*GAP;
 const rosterH=rows*seatHeight+(rows-1)*GAP;
 const dockInner=viewW(r.dockW);
 const rackCols=Math.max(1,Math.floor((dockInner+GAP)/(2*u+GAP)));
 const rackRows=Math.ceil(i.rack/rackCols);
 const rackNatural=rackRows*u+Math.max(0,rackRows-1)*GAP;
 const dockChrome=r.rail==='side'?72:54;
 const wantedDock=r.rail==='side'?r.bodyH:Math.max(64,dockChrome+rackNatural+2*OUTER);
 // If full raster can't fit, reserve enough for at least one complete row;
 // remaining content gets explicit region overflow rather than reducing U.
 const dockH=r.rail==='side'?r.bodyH:Math.min(wantedDock,Math.max(0,r.bodyH-i.minTableH));
 const tableH=r.rail==='side'?r.bodyH:Math.max(0,r.bodyH-dockH-GAP);
 // Fixed structural budget for heading/score/dividers, boneyard tile and
 // stable empty message slot. No feedback from the branch's own canvas.
 const sideShort=i.W>i.H&&i.H<=400&&r.rail==='side';
 const chrome=sideShort?Math.max(24,u)+8:(compact?42:69)+u;
 const tableInnerW=viewW(r.tableW),tableInnerH=Math.max(0,tableH-2*OUTER-chrome);
 const boardH=Math.max(0,tableInnerH-(rosterRail==='top'?rosterH+GAP:0));
 const boardW=Math.max(0,tableInnerW-(rosterRail==='left'?rosterW+GAP:0));
 const branchW=i.extentW*u+BRANCH_PAD;
 const branchH=i.extentH*u+BRANCH_PAD;
 const rackH=Math.max(0,dockH-dockChrome-2*OUTER);
 const residual={
   boardX:Math.max(0,branchW-boardW),
   boardY:Math.max(0,branchH-boardH),
   rosterX:Math.max(0,rosterW-tableInnerW),
   rosterY:Math.max(0,rosterH-tableInnerH),
   rackX:Math.max(0,2*u-dockInner),
   rackY:Math.max(0,rackNatural-rackH)
 };
 // If any overflow exists, reserve scrollbar space in the affected region.
 // Positive origins + explicit canvas breadth keep every branch reachable.
 const fallbackW=Math.max(0,boardW-(residual.boardY?SCROLLBAR:0));
 const fallbackH=Math.max(0,boardH-(residual.boardX?SCROLLBAR:0));
 const canvasW=Math.max(fallbackW,branchW);
 const canvasH=Math.max(fallbackH,branchH);
 // Limited geometry still gets the same U, but is never declared accepted.
 const limited=Object.values(residual).some(x=>x>1e-7);
 const hardCost=residual.rosterX/Math.max(1,tableInnerW)+residual.rosterY/Math.max(1,tableInnerH)+residual.rackX/Math.max(1,dockInner)+residual.rackY/Math.max(1,rackH);
 const overflowCost=residual.boardX/Math.max(1,boardW)+residual.boardY/Math.max(1,boardH);
 return {unit:u,sideShort,chrome,mascotSize,seatHeight,seatChrome,rail:r.rail,rosterRail,hardCost,rosterCols:cols,rosterRows:rows,rosterW,rosterH,tableW:r.tableW,tableH,dockW:r.dockW,dockH,boardW,boardH,branchW,branchH,canvasW,canvasH,rackCols,rackRows,rackH,rackNatural,residual,overflowCost,limited,physicalTile:{w:2*u,h:u}};
}
function plan(i){
 validate(i); i={...i,minTableH:i.minTableH??Math.min(160,(i.H-i.header)*.55)};
 const choices=[...rails(i)];
 function at(u) {
   let best=null;
   for(const rail of choices)for(let cols=1;cols<=i.seats;cols++)for(const rosterRail of ['top','left']){
     if(rosterRail==='top'&&cols<2)continue;
     if(rosterRail==='left'&&rail.tableW<330)continue;
     const p=layout(i,rail,u,cols,rosterRail);
     if(!p.limited) {
       if(!best||best.limited||p.boardH*p.boardW>best.boardH*best.boardW+1e-7)best=p;
     } else if(!best||best.limited&&(p.hardCost<best.hardCost-1e-7||
         Math.abs(p.hardCost-best.hardCost)<1e-7&&p.overflowCost<best.overflowCost-1e-7))best=p;
   }
   return best;
 }
 // Feasibility is monotone in physical size for fixed structural tracks:
 // a larger tile cannot reserve fewer rack rows or require less footprint.
 // Binary search quarter-pixels; impossible minimum remains explicit HOLD.
 let best=at(MIN);
 if(best.limited)return best;
 let low=MIN*4,high=MAX*4;
 while(low<high){
   const mid=Math.ceil((low+high)/2),p=at(mid/4);
   if(p.limited)high=mid-1;else{low=mid;best=p;}
 }
 return best;
}
function select(i,footprints){
 let best=null;
 for(const box of footprints){
   const p=plan({...i,extentW:box.w,extentH:box.h});
   if(!best||!p.limited&&best.plan.limited||p.limited===best.plan.limited&&(p.unit>best.plan.unit||p.unit===best.plan.unit&&(p.hardCost<best.plan.hardCost-1e-7||Math.abs(p.hardCost-best.plan.hardCost)<1e-7&&(p.overflowCost<best.plan.overflowCost-1e-7||Math.abs(p.overflowCost-best.plan.overflowCost)<1e-7&&box.w*box.h<best.box.w*best.box.h-1e-7))))best={box,plan:p};
 }
 return best;
}
// Physical target width/height translated to the actual ancestor zoom.
// Never include the tile's existing CSS zoom, previous fitted rect or scroll.
function localTile(p,ancestorZoom,vertical=false){
 if(!Number.isFinite(ancestorZoom)||ancestorZoom<=0)throw Error('bad ancestor zoom');
 return {width:(vertical?p.unit:p.unit*2)/ancestorZoom,height:(vertical?p.unit*2:p.unit)/ancestorZoom};
}
module.exports={plan,select,localTile,MIN,MAX};
