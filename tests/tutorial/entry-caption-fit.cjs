const {chromium}=require('playwright');
const acorn=require('acorn'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=process.cwd(),app=fs.readFileSync('app.js','utf8'),html=fs.readFileSync('index.html','utf8');
const read=p=>fs.readFileSync(p,'utf8');
const games=JSON.parse(app.match(/const games=(\[[\s\S]*?\]);/)[1]);
const goals=JSON.parse(app.match(/const entryGoals=(\{[^\n]+\});/)[1]),opening=JSON.parse(app.match(/const demoCaptions=(\{[^\n]+\});/)[1]);
assert.equal(games.length,24);
function walk(node,visit){if(!node||typeof node!=='object')return;if(node.type)visit(node);for(const val of Object.values(node)){if(Array.isArray(val))val.forEach(x=>walk(x,visit));else if(val&&typeof val==='object')walk(val,visit);}}
function stringVariants(expr){
 if(!expr)return [];
 if(expr.type==='Literal'&&typeof expr.value==='string')return [expr.value];
 if(expr.type==='TemplateLiteral'&&!expr.expressions.length)return [expr.quasis.map(q=>q.value.cooked).join('')];
 if(expr.type==='ConditionalExpression')return [...stringVariants(expr.consequent),...stringVariants(expr.alternate)];
 if(expr.type==='BinaryExpression'&&expr.operator==='+')return stringVariants(expr.left).flatMap(l=>stringVariants(expr.right).map(r=>l+r));
 return [];
}
function tutorialAST(g){
 const entry=path.join('games',g.path,g.entry||'index.html'),source=read(entry),scripts=[];
 for(const m of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  const src=m[1].match(/\bsrc=["']([^"']+)["']/i);
  if(src){if(/^https?:/.test(src[1]))continue;const p=path.resolve(path.dirname(entry),src[1].split('?')[0]);if(p.startsWith(root+path.sep)&&fs.existsSync(p)){const body=read(p);if(body.includes('ElfDemo.run('))scripts.push(body);}}
  else if(m[2].includes('ElfDemo.run('))scripts.push(m[2]);
 }
 const found=[];for(const source of scripts){const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module',allowReturnOutsideFunction:true});walk(ast,node=>{if(node.type==='CallExpression'&&node.callee.type==='MemberExpression'&&node.callee.property.name==='run'&&(node.callee.object.name==='ElfDemo'||node.callee.object.property?.name==='ElfDemo'))found.push(node.arguments[0]);});}
 assert.equal(found.length,1,'Exactly one actual tutorial script for '+g.key);return found[0];
}
const events=games.map((g,index)=>{
 const node=tutorialAST(g),lines=[],unknown=[],helpers=[],special=[],descriptions=[],hop=[];
 let sayCount=0;
 walk(node,n=>{
  if(n.type==='CallExpression'){
   if(n.callee.type==='MemberExpression'&&n.callee.object.name==='d'&&n.callee.property.name==='say'){
    sayCount++;const variants=stringVariants(n.arguments[0]);if(variants.length)lines.push(...variants);else unknown.push(n.arguments[0]);
   }
   if(g.key==='workshop-watch'&&['choose','build','select'].includes(n.callee.name))helpers.push(...stringVariants(n.arguments[1]));
  }
  if(n.type==='VariableDeclarator'&&n.id.name==='special'&&n.init?.type==='ArrayExpression')for(const item of n.init.elements)special.push(...stringVariants(item.elements?.[1]));
  if(n.type==='VariableDeclarator'&&n.id.name==='descriptions'&&n.init?.type==='ArrayExpression')for(const item of n.init.elements)descriptions.push(...stringVariants(item));
  if(n.type==='ForOfStatement'&&g.key==='snowy-crossing'&&n.right.type==='ArrayExpression')for(const item of n.right.elements)hop.push(...stringVariants(item.elements?.[1]));
 });
 if(g.key==='workshop-watch'){
  assert.ok(unknown.length===4&&special.length===5&&helpers.length>=4,'Workshop dynamic dialogue changed');
  lines.push(...helpers,...special.map(x=>x+' Drag it onto clear snow.'));
 }else if(g.key==='snow-shoveller'){
  assert.ok(unknown.length===1&&descriptions.length===4,'Vacuum dynamic dialogue changed');lines.push(...descriptions.map(x=>x+' Tap to buy the upgrade.'));
 }else if(g.key==='snowy-crossing'){
  assert.ok(unknown.length===1&&hop.length===3,'Crossing dynamic dialogue changed');lines.push(...hop);
 }else assert.equal(unknown.length,0,'Unhandled actual dialogue expression in '+g.key);
 assert.ok(sayCount>0&&lines.length>0,'No audit dialogue for '+g.key);
 const cases=[...new Set([opening[g.key],g.desc,...lines,goals[g.key],...(g.key==='jigsaw'?['Complete the picture as quickly as you can. Harder puzzles and more pieces earn more points.']:[])])].filter(Boolean);
 return {...g,day:index+1,cases,goal:goals[g.key],sayCount};
});
const titleCount=events.reduce((n,g)=>n+g.cases.length,0);
console.log('AUDIT_DIALOGUE_COUNT:'+titleCount+' captions across '+events.length+' events');
for(const g of events)console.log('CAPTIONS '+g.day+' '+g.name+': '+g.cases.length+' variants, longest '+Math.max(...g.cases.map(s=>s.length))+' characters');
const dialog=html.match(/<dialog id="eventDialog"[\s\S]*?<\/dialog>/)[0];
const css=Array.from(html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g),m=>m[0]).join('\n');
const manual=html.match(/<style id="manualTutorialControls">[\s\S]*?<\/style>/)[0];
const fit=app.slice(app.indexOf('const demoDimensions='),app.indexOf('new ResizeObserver(fitEntryDemo).observe(demoStage);')+'new ResizeObserver(fitEntryDemo).observe(demoStage);'.length);
assert.ok(fit.includes('function fitEntryDemo()')&&fit.includes('demoFitGeometry'));
const fixture='<!doctype html><html class="elf-w3 elf-frost-ui elf-cozy-ui"><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+css+manual+'</head><body>'+dialog+'<script src="/assets/elflympics-ui/judges.js"></script><script>const demoStage=document.getElementById("entryDemo");'+fit+';window.fixtureFit=fitEntryDemo;window.fixtureSize=demoSize;</script></body></html>';
const types={'.html':'text/html','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
(async()=>{
 const b=await chromium.launch({headless:true});try{
 for(const [width,height,deviceScaleFactor] of [[320,568,2],[375,667,2],[390,784,2],[390,844,2.425],[1280,900,1]]){
  const pg=await b.newPage({viewport:{width,height},deviceScaleFactor,isMobile:width<600,hasTouch:width<600});
  await pg.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!=='https://fixture.invalid')return route.abort();if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:fixture});const p=path.join(root,decodeURIComponent(u.pathname.slice(1)));if(!p.startsWith(root)||!fs.existsSync(p))return route.fulfill({status:404});return route.fulfill({contentType:types[path.extname(p)]||'application/octet-stream',body:fs.readFileSync(p)});});
  await pg.goto('https://fixture.invalid/');await pg.evaluate(async()=>{await document.fonts.ready;document.getElementById('eventDialog').showModal();window.judge=ElfJudges.create(document.getElementById('demoCaptionArea'),{mode:'inline'});await ElfJudges.preload();const frame=document.getElementById('demoFrame');frame.className='demo-buffer';frame.dataset.active='true';frame.dataset.keepHud='true';frame.srcdoc='<html lang="en"><head><style>*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;background:#a5c9dd;color:#284962;font:700 20px system-ui;display:grid;place-items:center}body{border:5px solid #4a7591}main{text-align:center;padding:16px}</style></head><body><main><strong>Game viewport fixture</strong><p>Exact virtual frame size</p></main></body></html>';document.getElementById('entryDemo').dataset.guided='true';document.getElementById('entryDemo').classList.add('is-ready');document.getElementById('demoLoading').hidden=true;document.getElementById('demoCaptionFallback').hidden=true;document.getElementById('elfGuideTraining').hidden=false;document.getElementById('demoPrev').disabled=false;document.getElementById('demoNext').disabled=false;});
  let minimum=Infinity,count=0;
  for(const event of events){
   await pg.evaluate(g=>{document.getElementById('eventName').textContent=g.name;document.getElementById('eventEyebrow').textContent='EVENT '+String(g.day).padStart(2,'0');const [w,h]=fixtureSize(g.path||g.key);const f=document.getElementById('demoFrame');f.style.setProperty('--demo-width',w+'px');f.style.setProperty('--demo-height',h+'px');f.dataset.demoWidth=w;f.dataset.demoHeight=h;f.dataset.game=g.key;document.getElementById('entryDemo').dataset.game=g.key;document.getElementById('eventStatus').hidden=true;},event);
   for(const caption of event.cases){
    const result=await pg.evaluate(async({g,caption})=>{const judgeId=g.day%2?'cal':'ad';if(!await judge.show({judge:judgeId,side:judgeId==='cal'?'left':'right',text:caption}))throw Error('Real judge artwork could not show');fixtureFit();const rect=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {top:r.top,right:r.right,bottom:r.bottom,left:r.left,width:r.width,height:r.height};};const stage=rect('#entryDemo'),bubble=rect('#demoCaptionArea .elf-judge-bubble'),copy=rect('#demoCaptionArea .elf-judge-copy'),portrait=rect('#demoCaptionArea .elf-judge-portrait'),captionArea=rect('#demoCaptionArea'),footer=rect('.entry-footer'),content=rect('.entry-content'),dialog=rect('#eventDialog'),frame=rect('#demoFrame'),header=rect('.entry-heading');const c=document.querySelector('.entry-content');return {stage,bubble,copy,portrait,captionArea,footer,content,dialog,frame,header,scroll:c.scrollHeight-c.clientHeight,buttons:['#elfGuideTraining','#practiceButton','#officialButton','#entryBack','#demoPrev','#demoNext'].map(s=>({name:s,...rect(s)})),text:document.querySelector('#demoCaptionArea .elf-judge-copy').textContent};},{g:event,caption});
    assert.equal(result.text,caption);
    const {stage,bubble,copy,portrait,captionArea,footer,content,dialog,frame,header,scroll,buttons}=result;
    const tag=width+'×'+height+' event '+event.day+' '+caption.slice(0,60)+' '+JSON.stringify(result);
    assert.ok(bubble.top>=captionArea.top-1&&bubble.bottom<=captionArea.bottom+1&&copy.top>=bubble.top-1&&copy.bottom<=bubble.bottom+1,tag);
    assert.ok(portrait.top>=captionArea.top-1&&portrait.bottom<=captionArea.bottom+1,tag);
    assert.ok(stage.bottom<=captionArea.top+1&&captionArea.bottom<=footer.top+1&&captionArea.bottom<=content.bottom+1&&header.bottom<=stage.top+1,tag);
    assert.ok(scroll<=2,tag);assert.ok(stage.height>=70&&stage.width>=160,tag);
    assert.ok(frame.width>0&&frame.height>0,tag);
    if(event.key!=='tiny-ski-run')assert.ok(frame.top>=stage.top-2&&frame.bottom<=stage.bottom+2&&frame.left>=stage.left-2&&frame.right<=stage.right+2,tag);
    for(const button of buttons){assert.ok(button.height>=30&&button.width>=30&&button.top>=dialog.top-1&&button.bottom<=dialog.bottom+1&&button.top>=0&&button.bottom<=height+1,tag);}
    minimum=Math.min(minimum,stage.height);count++;
   }
   if(event.day===24){await pg.evaluate(async(g)=>{await judge.show({judge:'ad',side:'right',text:g.goal});fixtureFit()},event);
    if(width===320||width===390&&height===844)console.log('DAY24_LAYOUT_FIXTURE_'+width+':'+(await pg.locator('#eventDialog').screenshot({type:'jpeg',quality:76,scale:'css'})).toString('base64'));
   }
   // An already-used attempt may add a long notice. For unusually constrained
   // displays, verify the single content area can scroll, and footer stays separate.
   const noteResult=await pg.evaluate(async g=>{const longest=g.cases.reduce((a,b)=>a.length>b.length?a:b);await judge.show({judge:'ad',side:'right',text:longest});const note=document.getElementById('eventStatus');note.replaceChildren(...["Today's event attempt has already been used.","Practice remains available.","Come back tomorrow for another attempt to improve your score."].map(t=>{const s=document.createElement('span');s.className='attempt-status-line';s.textContent=t;return s}));note.hidden=false;fixtureFit();const c=document.querySelector('.entry-content');const end=c.scrollHeight-c.clientHeight;c.scrollTop=end;const caption=document.querySelector('#demoCaptionArea .elf-judge-bubble').getBoundingClientRect(),n=note.getBoundingClientRect(),ct=c.getBoundingClientRect(),f=document.querySelector('.entry-footer').getBoundingClientRect();c.scrollTop=0;return {scroll:end,captionBottom:caption.bottom,noteBottom:n.bottom,contentBottom:ct.bottom,footerTop:f.top,footerBottom:f.bottom};},event);
   assert.ok(noteResult.noteBottom<=noteResult.contentBottom+2&&noteResult.contentBottom<=noteResult.footerTop+1&&noteResult.footerBottom<=height+1,width+' '+event.name+' notice '+JSON.stringify(noteResult));
  }
  console.log('PASS '+width+'×'+height+': '+count+' actual dialogue variants, 24 used-attempt notices, stage min '+minimum.toFixed(1)+'px; full caption and footer visible.');await pg.close();
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
