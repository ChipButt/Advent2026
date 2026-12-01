(function(){
"use strict";
const shapes={rectangle:"Rectangle",swallowtail:"Swallowtail",pennant:"Pennant",shield:"Shield"},patterns={solid:"Solid",horizontal:"Horizontal stripes",vertical:"Vertical stripes",diagonal:"Diagonal",checks:"Checks",cross:"Cross",chevron:"Chevron",border:"Border"},symbols={none:"None",star:"Star",snowflake:"Snowflake",tree:"Tree",gift:"Gift",crown:"Crown",bell:"Bell",heart:"Heart",candy:"Candy cane",mountain:"Mountain",moon:"Moon"},colours=["#b92f45","#22663e","#d8a549","#f8f5ee","#75b9da","#224e8b","#704e96","#e784aa","#f1a247","#282e3b","#8d5b40","#2ba9a0"];
const defaults=()=>({shape:"rectangle",pattern:"horizontal",symbol:"star",primary:"#b92f45",secondary:"#22663e",emblem:"#f8f5ee"});
function normalize(raw){if(!raw||typeof raw!=="object")return null;const d=defaults();for(const [k,v] of Object.entries({shape:shapes,pattern:patterns,symbol:symbols}))if(Object.prototype.hasOwnProperty.call(v,raw[k]))d[k]=raw[k];for(const k of ["primary","secondary","emblem"])if(typeof raw[k]==="string"&&/^#[0-9a-f]{6}$/i.test(raw[k]))d[k]=raw[k];return d;}
let seq=0;
const path=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
function fabric(raw){
 const d=normalize(raw);if(!d)return "";const id="tf-"+(++seq),a=d.primary,b=d.secondary,c=d.emblem;
 const outline={rectangle:"M0 0 H120 V76 H0Z",swallowtail:"M0 0 H120 V76 H0 L25 38Z",pennant:"M0 38 L120 0 V76Z",shield:"M0 0 H120 V76 H43 Q10 66 0 38Z"}[d.shape];
 let motif=({solid:"",horizontal:"M0 25H120V51H0Z",vertical:"M40 0H80V76H40Z",diagonal:"M-15 60L92 -15L135 7L21 91Z",cross:"M0 30H120V46H0Z M52 0H68V76H52Z",chevron:"M0 0L70 38L0 76Z"})[d.pattern]||"";
 motif=path(motif,b);
 if(d.pattern==="checks"){for(let y=0;y<4;y++)for(let x=0;x<6;x++)if((x+y)%2)motif+='<rect x="'+x*20+'" y="'+y*19+'" width="20" height="19" fill="'+b+'"/>';}
 if(d.pattern==="border")motif='<path d="'+outline+'" fill="none" stroke="'+b+'" stroke-width="16"/>';
 const glyph={none:"",star:"M0 -22L6 -7L23 -7L10 4L14 20L0 10L-14 20L-10 4L-23 -7L-6 -7Z",tree:"M0 -24L17 -6H9L23 11H5V21H-5V11H-23L-9 -6H-17Z",gift:"M-20 -8H20V19H-20Z M-22 -14H22V-8H-22Z",crown:"M-22 -13L-10 -3L0 -20L10 -3L22 -13L17 15H-17Z",bell:"M-17 10Q-10 5 -11 -5Q-11 -18 0 -20Q11 -18 11 -5Q10 5 17 10Z M-4 13A4 4 0 1 0 4 13A4 4 0 1 0 -4 13Z",heart:"M0 21C-39 -5 -18 -29 0 -11C18 -29 39 -5 0 21Z",candy:"M-7 20V-9C-7 -30 21 -30 21 -9V-4H11V-9C11 -17 3 -17 3 -9V20Z",mountain:"M-26 18L-5 -21L8 3L16 -9L29 18Z",moon:"M8 -21A23 23 0 1 0 21 14A21 21 0 0 1 8 -21Z"};
 let art=path(glyph[d.symbol]||"",c);
 if(d.symbol==="snowflake")art='<path d="M0 -23V23M-20 -12L20 12M-20 12L20 -12M-6 -17L0 -10L6 -17M-6 17L0 10L6 17M-18 -5L-10 -6L-11 -15M18 5L10 6L11 15M-18 5L-10 6L-11 15M18 -5L10 -6L11 -15" fill="none" stroke="'+c+'" stroke-width="3.8" stroke-linecap="round"/>';
 if(d.symbol==="gift")art+='<path d="M0 -13V19M0 -14C-32 -16 -10 -37 0 -14C10 -37 32 -16 0 -14" fill="none" stroke="'+c+'" stroke-width="3"/><path d="M0 -8V19" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>';
 if(d.symbol==="candy")art+='<path d="M-7 0L3 6M-7 12L3 18" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>';
 return '<defs><clipPath id="'+id+'"><path d="'+outline+'"/></clipPath><linearGradient id="'+id+'-shade" x1="0%" y1="0%" x2="100%" y2="25%"><stop stop-color="#000" stop-opacity=".20"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#000" stop-opacity=".10"/><stop offset="1" stop-color="#fff" stop-opacity=".18"/></linearGradient></defs><g clip-path="url(#'+id+')"><rect width="120" height="76" fill="'+a+'"/>'+motif+'<g transform="translate(72 38)">'+art+'</g><rect width="120" height="76" fill="url(#'+id+'-shade)"/></g><path d="'+outline+'" fill="none" stroke="#263b48" stroke-opacity=".7" stroke-width="1.7" stroke-linejoin="round"/>';
}

function handheld(flag,maxWidth=48){
 const design=normalize(flag?.design||flag);if(!design)return "";
 const w=Math.max(22,Math.min(48,Number.isFinite(maxWidth)?maxWidth:48)),scale=w/120;
 // The hand is on the viewer's right. Mirror the cloth so its hoist stays on the pole.
 return '<g class="held-team-flag"><g transform="translate('+(w+1)+' -55) scale('+(-scale)+' '+scale+')">'+fabric(design)+'</g></g>';
}

function thumbnail(d){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 124 80" aria-hidden="true">'+fabric(d)+'</svg>';}
function pole(flag,full,animated,ground,viewport){
 const d=normalize(flag?.design||flag);if(!d)return "";
 // The pole is planted on the snow bank behind the competitor, not on their foreground plane.
 // Convert the actual preview's left edge to SVG coordinates, including meet letterboxing.
 let left=0,bottom=full?530:320;
 if(viewport?.width>0&&viewport?.height>0){const scale=Math.min(viewport.width/320,viewport.height/(full?530:320));left=(320-viewport.width/scale)/2;bottom=((full?530:320)+viewport.height/scale)/2;}
 // Move one third of the old pole-to-edge distance. Keep the cloth within the tile.
 // Static circular profile images use an inset so the flag remains readable.
 const circular=!full&&!animated;
 const x=circular?91:Math.max(20,Math.min(75,112-(112-left)/3));
 const y=full?34:73,margin=circular?39:left+8;
 // A zoomed view must use the same cloth dimensions in scene coordinates as the full-body view.
 // Let the close-up crop the fabric instead of shrinking it to fit beside the pole.
 let w=Math.min(full?103:76,x-margin);
 if(!full&&animated){
  const fullScale=viewport?.width>0&&viewport?.height>0?Math.min(viewport.width/320,viewport.height/530):1;
  const fullLeft=viewport?.width>0&&viewport?.height>0?(320-viewport.width/fullScale)/2:0;
  const fullX=Math.max(20,Math.min(75,112-(112-fullLeft)/3));
  w=Math.min(103,fullX-fullLeft-8);
 }
 const h=w*76/120;
 const planted=Math.max(308,Math.min(409,(Number.isFinite(ground)?ground:426)-57));
 // A head-and-shoulders crop must never show the planted end: continue the shaft past the actual lower viewport edge.
 const end=full?planted:Math.max(planted,bottom+16);
 const top=y-8,thick=full?10:8,half=thick/2,cap=full?6.5:5.5,id="pole-"+(++seq);
 const shaft='<defs><linearGradient id="'+id+'" x1="0%" y1="0%" x2="100%" y2="0%"><stop stop-color="#685039"/><stop offset=".25" stop-color="#b28b57"/><stop offset=".47" stop-color="#e2c18a"/><stop offset=".72" stop-color="#a17b4b"/><stop offset="1" stop-color="#634d38"/></linearGradient></defs>'
 +(full?'<ellipse cx="'+x+'" cy="'+(end+2)+'" rx="18" ry="4.5" fill="#385e70" opacity=".15"/>'
 +'<path d="M'+(x-half-5)+' '+(end-1)+' Q'+x+' '+(end-8)+' '+(x+half+6)+' '+(end-1)+' Q'+x+' '+(end+5)+' '+(x-half-5)+' '+(end-1)+'Z" fill="#f1f8fa" opacity=".85"/>':'')
 +'<rect x="'+(x-half)+'" y="'+top+'" width="'+thick+'" height="'+(end-top)+'" rx="'+half+'" fill="url(#'+id+')" stroke="#64523f" stroke-width=".9"/>'
 +'<path d="M'+(x-half*.55)+' '+(top+5)+'V'+(end-5)+'" fill="none" stroke="#f6ddb0" stroke-width="1.1" opacity=".65"/>'
 +(full?'<ellipse cx="'+x+'" cy="'+(end-1)+'" rx="'+half+'" ry="1.5" fill="#9a7b50" opacity=".6"/>':'')
 +'<rect x="'+(x-half-1)+'" y="'+(y-4)+'" width="'+(thick+2)+'" height="4" rx="1.8" fill="#b79252" stroke="#6d5537" stroke-width=".8"/>'
 +'<circle cx="'+x+'" cy="'+(top-2)+'" r="'+cap+'" fill="#c5a35e" stroke="#715331" stroke-width="1.1"/>'
 +'<ellipse cx="'+(x-1.8)+'" cy="'+(top-4)+'" rx="'+(cap*.44)+'" ry="'+(cap*.33)+'" fill="#f8e2a8" opacity=".85"/>';
 // The flag extends left from its hoist, with short ties fixing it to the thicker pole.
 const ties='<path d="M'+(x-half-3)+' '+(y+5)+'h'+(half+5)+' M'+(x-half-3)+' '+(y+h-5)+'h'+(half+5)+'" stroke="#cdb283" stroke-width="2.4" stroke-linecap="round"/>';
 return '<g class="team-flag-art" data-pole-ground="'+end+'" data-pole-x="'+x+'">'+shaft+'<g '+(animated?'class="flag-fabric" style="transform-box:view-box;transform-origin:'+x+'px '+y+'px"':'')+'><svg x="'+(x-w)+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 120 76" overflow="visible">'+fabric(d)+'</svg></g>'+ties+'</g>';
}
const localKey="elflympics-workshop-team-flags-v1";
function localRequest(action,payload={}){
 let db={flags:[],current:null};try{db=JSON.parse(localStorage.getItem(localKey)||"null")||db}catch(_){}
 const owned=()=>db.flags.find(f=>f.owner)||null;
 if(action==="create"){if(owned())throw Error("Edit your existing flag.");const f={id:"local-"+Date.now(),name:payload.name,design:normalize(payload.design),listed:!!payload.listed,owner:true,code:"E1F2026A"};db.flags.push(f);db.current=f.id;}
 if(action==="update"){const f=owned();if(!f)throw Error("No flag to edit.");Object.assign(f,{name:payload.name,design:normalize(payload.design),listed:!!payload.listed});}
 if(action==="fly"){const f=db.flags.find(x=>x.id===payload.id&&(x.listed||x.owner));if(!f)throw Error("Flag unavailable.");db.current=f.id;}
 if(action==="join"){const f=db.flags.find(x=>x.code===String(payload.code).toUpperCase());if(!f)throw Error("Team code not recognised.");db.current=f.id;}
 if(action==="leave")db.current=null;
 if(!["current","browse"].includes(action))try{localStorage.setItem(localKey,JSON.stringify(db))}catch(_){}
 return {current:db.flags.find(f=>f.id===db.current)||null,owned:owned(),flags:action==="browse"?db.flags.filter(f=>f.listed&&f.name.toLowerCase().includes(String(payload.search||"").toLowerCase())):[]};
}
window.ElfTeamFlag=Object.freeze({shapes,patterns,symbols,colours,defaults,normalize,thumbnail,pole,handheld,localRequest});
})();