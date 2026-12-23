'use strict';
const fs=require('node:fs'),p='status-drag.js',s=fs.readFileSync(p,'utf8');
const old=`        Object.assign(visual.style,{position:'absolute',inset:'0 auto auto 0',margin:'0',padding:getComputedStyle(source).padding,
          width:box.width/zoom+'px',height:box.height/zoom+'px',boxSizing:'border-box',minWidth:'0',minHeight:'0',maxWidth:'none',maxHeight:'none',
          transform:'scale('+zoom+')',transformOrigin:'top left',translate:'none',rotate:'none',scale:'none',transition:'none',animation:'none',opacity:'1',visibility:'visible',pointerEvents:'none'});`;
const patch=`        // Source CSS zoom is supplied natively once, not a transform after layout. Computed logical width and
        // height are copied by cloneText as well as physical size; reset both
        // sets explicitly so they cannot override the portal's content width.
        const rawWidth=box.width/zoom+'px',rawHeight=box.height/zoom+'px';
        Object.assign(visual.style,{position:'absolute',inset:'0 auto auto 0',margin:'0',padding:getComputedStyle(source).padding,
          width:rawWidth,inlineSize:rawWidth,height:rawHeight,blockSize:rawHeight,boxSizing:'border-box',
          minWidth:'0',minInlineSize:'0',minHeight:'0',minBlockSize:'0',maxWidth:'none',maxInlineSize:'none',maxHeight:'none',maxBlockSize:'none',
          zoom:String(zoom),transform:'none',transformOrigin:'top left',translate:'none',rotate:'none',scale:'none',transition:'none',animation:'none',opacity:'1',visibility:'visible',pointerEvents:'none'});`;
if(s.split(old).length!==2)throw Error('Exact original portal slice missing or duplicated');
fs.writeFileSync('status-drag-candidate.js',s.replace(old,patch));
