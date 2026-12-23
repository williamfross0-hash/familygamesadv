const {chromium}=require('playwright'),fs=require('node:fs');
const out='rig185-skipbo-native-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox']});const r={scope:'Synthetic Skip-Bo DOM only, exact stage02 and stage03 fitter/CSS native browser; no gameplay, no equipped art',pairs:[],errors:[]};try{
for(const [w,h] of [[568,320],[844,390],[651,844],[1024,768],[1920,975]])for(const n of [2,6]){
const pair={w,h,n};for(const arm of ['parent','candidate']){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();p.on('pageerror',e=>r.errors.push(String(e)));await p.goto(origin+'/rig185-skipbo-'+arm+'.html?n='+n);await p.waitForTimeout(250);const initial=await p.evaluate(()=>snap());await p.screenshot({path:out+'/'+w+'-'+h+'-'+n+'-'+arm+'-initial.png'});await p.evaluate(()=>longCaption());await p.waitForTimeout(250);const caption=await p.evaluate(()=>snap());await p.screenshot({path:out+'/'+w+'-'+h+'-'+n+'-'+arm+'-caption.png'});pair[arm]={initial,caption};await ctx.close();}
r.pairs.push(pair);console.log(w,h,n,pair.parent.initial.dock,pair.candidate.initial.dock);
}
}finally{await b.close();fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));}if(r.errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
