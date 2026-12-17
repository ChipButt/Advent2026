/* Workshop-only: gift thank-you post. Uses the existing cottage and parent RPC bridge. */
window.installVillageThanks=function installVillageThanks(){
 'use strict';
 if(location.origin!=='https://elflympics-workshop-2026.pages.dev'||introView||parent===window)return;
 const style=document.createElement('style');
 style.textContent=`
 #cottageThanksButton{position:absolute;z-index:9;top:74px;right:8px;width:62px;height:62px;display:grid;place-items:center;background:transparent!important;border:0!important;box-shadow:none!important;padding:0;overflow:visible;border-radius:0}
 #cottageThanksButton img{width:58px;height:58px;object-fit:contain;pointer-events:none}
 #cottageThanksCount{position:absolute;right:-3px;top:-3px;border-radius:50%;min-width:20px;height:20px;padding:1px 4px;background:#a92d42;color:white;display:grid;place-items:center;font:700 12px Fredoka,sans-serif;box-sizing:border-box}
 #cottageThanksButton[hidden],#cottageThanksCount[hidden],#cottageThanks[hidden]{display:none!important}
 #cottageThanksButton.gift-new img{animation:giftSpark 1.4s ease-in-out infinite}
 #cottageThanks{position:absolute;inset:0;z-index:18;display:flex;flex-direction:column;min-height:0;padding:12px;box-sizing:border-box;background:linear-gradient(155deg,#eff9fc,#d0e6ee);border:1px solid #8cb3c5;color:#214653;overflow:hidden;transform-origin:calc(100% - 39px) 104px}
 #cottageThanks .gift-inbox-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none;padding-bottom:8px;border-bottom:1px solid #a4c3d2}
 #cottageThanks h2,#cottageThanks p{margin:0;color:#214653}
 #cottageThanks .gift-inbox-scroll{flex:1;min-height:0;overflow:auto;padding:6px 0;overscroll-behavior:contain}
 .thanks-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}
 .thanks-tabs button{min-height:40px;border:1px solid #91b3c3;background:#eef8fc;color:#244b61;border-radius:9px;font:600 14px Fredoka,sans-serif}
 .thanks-tabs button[aria-pressed=true]{background:#286341;color:white;border-color:#205137;box-shadow:inset 0 -3px #19452d}
 .thanks-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin:6px 0;padding:8px;border:1px solid #abc8d4;border-radius:11px;background:#fff;color:#214653;min-height:63px;font-family:Fredoka,sans-serif}
 .thanks-row img,.thanks-row canvas{width:45px;height:45px;object-fit:contain;flex:none}
 .thanks-row>span{display:block;min-width:0;flex:1}
 .thanks-row strong,.thanks-row small{display:block;overflow-wrap:anywhere;color:#214653}
 .thanks-row strong{font-weight:650;font-size:15px}.thanks-row small{font-size:12px;margin-top:3px}
 .thanks-row.read{background:#e9eff0}.thanks-row.read img{opacity:.65}.thanks-row:disabled{opacity:.85;cursor:default}
 .thanks-row .thanks-arrow{flex:none;font:700 16px Fredoka,sans-serif;color:#286341}
 .thanks-overlay{position:fixed;inset:0;z-index:9999;background:#0c2b3dbb;overflow:hidden;isolation:isolate;display:grid;place-items:center;padding:8px;box-sizing:border-box}
 .thanks-paper{position:absolute;top:50%;left:50%;width:min(calc(100% - 28px),310px);padding:19px 17px 12px;box-sizing:border-box;transform:translate(-50%,-50%);background:#fff5dc!important;color:#234b36!important;border:2px solid #b99750;border-radius:8px;text-align:center;box-shadow:0 8px 25px #091f2a45;z-index:3;max-height:none}
 .thanks-paper:before{content:"";position:absolute;inset:5px;border:1px solid #d5bf8a;border-radius:4px;pointer-events:none}
 .thanks-paper h1{font:bold italic clamp(28px,8.5vw,35px)/1.05 Georgia,serif;color:#982831!important;margin:7px 0 8px;letter-spacing:-1px;white-space:nowrap}
 .thanks-paper p{font:16px/1.32 Georgia,serif;color:#234b36!important;margin:0 0 9px;opacity:1!important;text-shadow:none!important;overflow-wrap:anywhere}
 .thanks-paper .thanks-intro{margin-bottom:3px}.thanks-paper .thanks-name{font:bold 20px/1.17 Georgia,serif;color:#234b36!important;margin:0 0 13px}
 .thanks-paper .thanks-sign{font:bold italic 23px Georgia,serif;color:#982831!important;margin:11px 0 12px}
 .thanks-rule{display:flex;align-items:center;gap:8px;max-width:105px;margin:0 auto 10px;color:#997020!important;font-size:10px}
 .thanks-rule:before,.thanks-rule:after{content:"";height:1px;flex:1;background:#c3a366}
 .thanks-holly{position:absolute;width:43px;height:32px;top:8px;pointer-events:none}.thanks-holly.left{left:8px}.thanks-holly.right{right:8px;transform:scaleX(-1)}
 .thanks-primary{display:block;width:100%;min-height:42px;border:1px solid #205137;border-bottom:3px solid #19452d;border-radius:7px;padding:10px 6px;background:#286341!important;color:white!important;font:650 14px Fredoka,system-ui,sans-serif;margin:8px 0 0}
 .thanks-secondary{display:block;margin:6px auto 0;border:0;background:transparent!important;color:#244b35!important;text-decoration:underline;font:600 13px Fredoka,system-ui,sans-serif;padding:8px;min-height:38px}
 .thanks-stage{position:absolute;inset:0;overflow:hidden}.thanks-env{position:absolute;width:210px;height:125px;left:50%;bottom:30px;transform:translateX(-50%)}
 .thanks-env.back{z-index:1;background:#c9a76b;border:1px solid #a58247;border-radius:6px;box-shadow:0 8px 25px #061e2c60}
 .thanks-env.front{z-index:4;background:linear-gradient(145deg,#fff2d1,#dbbd83);clip-path:polygon(0 0,50% 60%,100% 0,100% 100%,0 100%);border-radius:6px;pointer-events:none}
 .thanks-env.flap{z-index:5;background:#fff0c8;clip-path:polygon(0 0,100% 0,50% 65%);transform-origin:50% 0;pointer-events:none}
 .thanks-env.openflap{z-index:1;bottom:155px;height:81px;background:#e8d1a1;clip-path:polygon(50% 0,100% 100%,0 100%);opacity:0}
 .thanks-seal{position:absolute;z-index:6;bottom:58px;left:50%;transform:translateX(-50%);width:30px;height:30px;border-radius:50%;border:3px double #e5c777;background:#ad7c29;color:#fff3c9!important;display:grid;place-items:center;pointer-events:none}
 .thanks-extract{position:absolute;inset:0;z-index:2;clip-path:inset(0 0 30px 0)}
 .thanks-confirm img{width:115px;height:115px;object-fit:contain}
 @media(max-width:340px){.thanks-paper{padding:16px 12px 9px}.thanks-paper p{font-size:15px}.thanks-paper .thanks-name{font-size:18px}.thanks-holly{width:35px}}
 @media(prefers-reduced-motion:reduce){#cottageThanksButton.gift-new img{animation:none!important}}
 `;
 document.head.append(style);
 const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const envelope=()=>{const i=new Image();i.src='thank-you-envelope.svg';i.alt='';return i;};
 const postButton=node('button');postButton.id='cottageThanksButton';postButton.type='button';postButton.hidden=true;postButton.append(envelope());
 const count=node('span');count.id='cottageThanksCount';count.hidden=true;postButton.append(count);
 const panel=node('section');panel.id='cottageThanks';panel.hidden=true;panel.setAttribute('aria-label','Thank-you Cards');
 $('overview').append(postButton,panel);
 let data={received:[],eligible:[]},tab='received',opened=false,busy=false,layer=null,seq=0;
 const unread=()=>data.received.filter(c=>!c.read).length;
 const label=(id)=>{try{return giftLabel(id)}catch{return String(id)}};
 const btn=(host,text,fn,cls)=>{const b=node('button',cls,text);b.type='button';b.onclick=fn;host.append(b);return b;};
 function iconState(){postButton.hidden=giftButton.hidden;count.hidden=unread()===0;count.textContent=unread();postButton.classList.toggle('gift-new',unread()>0);postButton.setAttribute('aria-label','Thank-you cards · '+unread()+' unopened');if(postButton.hidden&&(opened||layer))hide();}
 function hide(){opened=false;panel.hidden=true;layer?.remove();layer=null;busy=false;}
 const oldIcon=giftIconState;giftIconState=function(...a){oldIcon(...a);iconState();};
 function update(d){if(!Array.isArray(d?.received)||!Array.isArray(d?.eligible))return;if(typeof d.name==='string')window.ElfThanksOwnName=d.name;data=d;iconState();if(opened&&!busy&&!layer)paint();}
 async function refresh(){const n=++seq;const d=await villageRequest('thanksList');if(n===seq)update(d);return d;}
 function paint(){
  panel.replaceChildren();const h=node('div','gift-inbox-head');h.append(node('h2','','Thank-you Cards'));btn(h,'Close',close,'retail-secondary');panel.append(h);
  const tabs=node('div','thanks-tabs');for(const [k,t] of [['received','Received ('+unread()+')'],['send','Send a Thank You']]){const b=btn(tabs,t,()=>{tab=k;paint();void refresh().catch(()=>{})});b.setAttribute('aria-pressed',String(tab===k));}panel.append(tabs);
  const scroll=node('div','gift-inbox-scroll');panel.append(scroll);const rows=tab==='received'?data.received:data.eligible;
  if(!rows.length){const e=node('div','gift-empty');e.append(envelope(),node('p','',tab==='received'?'No thank-you cards yet':'No collected gifts yet'));scroll.append(e);return;}
  for(const c of rows){
   const b=btn(scroll,'',()=>{if(!busy)void openCard(c,tab==='send');},'thanks-row'+((tab==='received'?c.read:c.sent)?' read':''));
   if(tab==='received')b.append(envelope());else b.append(giftCanvas(0));
   const words=node('span');words.append(node('strong','',tab==='received'?'From '+c.sender:label(c.item)),node('small','',tab==='received'?label(c.item):'From '+c.sender));b.append(words);
   b.append(node('span','thanks-arrow',tab==='send'&&c.sent?'✓ Sent':'›'));if(tab==='send'&&c.sent)b.disabled=true;
  }
 }
 async function open(which='received'){if(postButton.hidden||giftBusy)return;if(giftPanelOpen)await closeGiftInbox();if(!opened){opened=true;for(const a of panel.getAnimations())a.cancel();panel.hidden=false;void giftMotion(panel,[{transform:'scale(.05)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:340,easing:'cubic-bezier(.17,.7,.25,1)'});}tab=which;paint();try{await refresh()}catch(e){notify(e.message)}}
 async function close(){if(busy)return;opened=false;for(const a of panel.getAnimations())a.cancel();await giftMotion(panel,[{transform:'scale(1)',opacity:1},{transform:'scale(.05)',opacity:0}],{duration:300,easing:'ease-in'});if(!opened)panel.hidden=true;}
 postButton.onclick=()=>void open();
 const oldGiftOpen=giftButton.onclick;giftButton.onclick=function(...a){hide();return oldGiftOpen.apply(this,a);};
 function wording(c,preview){
  const n=c.companion_name||(preview?state.plots.me.companion?.appearance?.name:null)||'my companion';
  if(c.item?.startsWith('toy:')&&c.usage_zone==='pet')return [(n==='my companion'?'My companion':n)+' loves playing with it! Pop by and join in the fun.',n==='my companion'?'Come and see my companion':'Come and see '+n,'pet'];
  switch(c.usage_zone){
   case 'elf':return ['I love it so much I put it straight on. Pop by and see me if you want to see how it fits.','Come and see me','elf'];
   case 'pet':return ['It looks adorable on '+n+'! Pop by and see us if you want to see how it looks.',n==='my companion'?'Come and see my companion':'Come and see '+n,'pet'];
   case 'house':return ['I love it so much I’ve put it up on my cottage. Pop by and have a look!','Come and see my cottage','house'];
   case 'tree':return ['I love it! I’ve found the perfect spot for it on my Christmas tree. Pop by and have a look!','Come and see my tree','tree'];
   default:return ['It was so lovely of you to think of me!'];
  }
 }
 function holly(cls){const div=node('div','thanks-holly '+cls);div.innerHTML='<svg viewBox="0 0 100 70"><path d="M28 37Q3 29 5 7L25 15 29 4 42 21 55 10 59 33Q44 42 28 37M28 38Q46 17 72 18L65 30 89 32 73 45 83 55 54 60Q39 51 28 38" fill="#326b47" stroke="#205539" stroke-width="2"/><path d="M13 15L39 38 73 37" stroke="#9cb878" stroke-width="2" fill="none"/><g fill="#b83340" stroke="#862e35"><circle cx="31" cy="42" r="8"/><circle cx="43" cy="47" r="8"/><circle cx="32" cy="54" r="8"/></g></svg>';return div;}
 function showLayer(){layer?.remove();layer=node('div','thanks-overlay');layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','Thank-you card');document.body.append(layer);return layer;}
 function closeLayer(){layer?.remove();layer=null;busy=false;if(opened)paint();}
 function animateCard(stage,p,ext,back,front,flap,seal,openflap,animate){
  const H=stage.clientHeight,W=stage.clientWidth,h=p.offsetHeight,w=p.offsetWidth,fit=Math.min(1,(H-16)/h,(W-12)/w),mini=Math.min(.58,192/w,112/h),inside=H-92.5-H/2,above=H-155-h*mini/2-8-H/2;
  const pose=(y,k)=>'translate(-50%,-50%) translateY('+y+'px) scale('+k+')';
  p.style.transform=pose(0,fit);
  const complete=()=>{[back,front,flap,seal,openflap].forEach(e=>e.remove());ext.style.clipPath='none';p.style.pointerEvents='auto';};
  if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches||!p.animate){complete();return;}
  p.style.pointerEvents='none';
  const fx=(el,k,opts)=>el.animate(k,{fill:'both',...opts});
  [back,front,flap,seal].forEach(e=>fx(e,[{opacity:0,transform:'translateX(-50%) translateY(70px) scale(.8)'},{opacity:1,transform:'translateX(-50%)'}],{duration:360}));
  fx(seal,[{opacity:1},{opacity:0}],{duration:180,delay:460,fill:'forwards'});
  fx(flap,[{transform:'translateX(-50%) rotateX(0deg)',opacity:1},{transform:'translateX(-50%) rotateX(180deg)',opacity:0}],{duration:440,delay:550,fill:'forwards'});
  fx(openflap,[{opacity:0},{opacity:1}],{duration:150,delay:850,fill:'forwards'});
  const card=fx(p,[{opacity:0,transform:pose(inside,mini),offset:0},{opacity:0,transform:pose(inside,mini),offset:.34},{opacity:1,transform:pose(inside,mini),offset:.38},{opacity:1,transform:pose(above,mini),offset:.71},{opacity:1,transform:pose(0,fit),offset:1}],{duration:2600,easing:'ease-in-out'});
  [back,front,openflap].forEach(e=>fx(e,[{opacity:1,transform:'translateX(-50%)'},{opacity:0,transform:'translateX(-50%) translateY(180px)'}],{duration:500,delay:1860,fill:'forwards'}));
  fx(ext,[{clipPath:'inset(0 0 30px 0)'},{clipPath:'inset(0)'}],{duration:30,delay:1880,fill:'forwards'});
  card.finished.then(complete).catch(()=>{});
 }
 async function openCard(c,preview,immediate=false){
  if(busy||layer)return;busy=true;const firstRead=!preview&&!c.read;
  if(firstRead){try{await villageRequest('thanksRead',{p_id:c.id});c.read=true;c.announced=true;data.received=data.received.map(x=>x.id===c.id?{...x,read:true,announced:true}:x);iconState();}catch(e){busy=false;notify(e.message);return;}}
  if(postButton.hidden){busy=false;return;}
  const o=showLayer(),stage=node('div','thanks-stage'),back=node('div','thanks-env back'),front=node('div','thanks-env front'),flap=node('div','thanks-env flap'),seal=node('div','thanks-seal','♥'),openflap=node('div','thanks-env openflap'),ext=node('div','thanks-extract'),paper=node('article','thanks-paper');
  const w=wording(c,preview),self=state.plots.me;let ownName=self?.playerName||null;
  // Player name is supplied by the parent separately (directory labels own profile as "You").
  ownName=window.ElfThanksOwnName||ownName||'Me';
  paper.append(holly('left'),holly('right'),node('h1','','Thank You!'),node('div','thanks-rule','✦'),node('p','thanks-intro','Thank you for my'),node('p','thanks-name',label(c.item)+'!'),node('p','',w[0]),node('p','thanks-sign','From '+(preview?ownName:c.sender)));
  const finish=()=>{closeLayer();if(immediate&&unopenedGifts().length)void openGiftInbox();};
  if(preview){
   const send=btn(paper,'Send a Thank You',async()=>{if(send.disabled)return;send.disabled=true;cancel.disabled=true;try{
    await cottageWrites;await villageRequest('thanksSend',{p_id:c.id});c.sent=true;data.eligible=data.eligible.map(x=>x.id===c.id?{...x,sent:true}:x);
    paper.replaceChildren(node('h1','','Thank You!'),envelope(),node('p','','Card sent to '+c.sender+'!'));paper.classList.add('thanks-confirm');const img=paper.querySelector('img');
    await giftMotion(img,[{transform:'scale(.5)',opacity:0},{transform:'scale(1) rotate(-5deg)',opacity:1,offset:.35},{transform:'translate(115px,-95px) scale(.12) rotate(18deg)',opacity:0}],{duration:1200,easing:'ease-in-out'});
    finish();void refresh().catch(()=>{});
   }catch(e){send.disabled=false;cancel.disabled=false;notify(e.message);}},'thanks-primary');
   const cancel=btn(paper,immediate?'Maybe later':'Cancel',finish,'thanks-secondary');
  }else{
   if(w[1])btn(paper,w[1],()=>{closeLayer();hide();const target=c.sender_id;if(!state.plots[target]){notify('That cottage is not available right now.');return;}visitCompetitor(target);if(w[2]!=='elf')openZone(w[2]);},'thanks-primary');
   btn(paper,'Close card',closeLayer,'thanks-secondary');
  }
  ext.append(paper);stage.append(openflap,back,ext,front,flap,seal);o.append(stage);animateCard(stage,paper,ext,back,front,flap,seal,openflap,firstRead);
 }
 window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin)return;if(e.data?.type==='elf-village-thanks'){if(typeof e.data.name==='string')window.ElfThanksOwnName=e.data.name;seq++;update(e.data.rows);}});
 window.ElfVillageThanks={offer:async id=>{try{await refresh();const c=data.eligible.find(g=>g.id===id&&!g.sent);if(!c||postButton.hidden||busy)return false;giftPanelOpen=false;giftPanel.hidden=true;await openCard(c,true,true);return true;}catch{return false;}}};
 iconState();
};
