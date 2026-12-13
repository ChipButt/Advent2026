/* Elflympics winter championship shields V3. Pure, deterministic, self-contained SVG; no external art or fonts. */
(function(root){
"use strict";
const ink="#33434b",gold="#edc260",light="#fff3bb",cream="#fff7e2";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const p=(d,f,s=ink,w=3)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const c=(x,y,r,f,s=ink,w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const r=(x,y,w,h,rx,f,s=ink,sw=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
const e=(x,y,rx,ry,f,s=ink,w=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const group=(x,y,k,art)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+art+'</g>';
const star=(x,y,z,f=gold)=>p(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?z*.44:z;return(i?'L':'M')+(x+Math.cos(a)*q).toFixed(2)+' '+(y+Math.sin(a)*q).toFixed(2)}).join(' ')+'Z',f,"#99682e",1.8);
const snow=(x,y,k,color="#fff9ec")=>group(x,y,k,[0,60,120].map(a=>'<g transform="rotate('+a+')">'+p("M0 -26V26M-9 -17L0 -9 9 -17M-9 17L0 9 9 17","none",color,4)+'</g>').join(""));
const heart=(x,y,k)=>group(x,y,k,p("M0 38C-13 26 -50 4 -43 -21Q-30 -45 0 -22 30 -45 43 -21C50 4 13 26 0 38Z","#df5461","#863644",3)+p("M-31 -16Q-27 -25 -18 -23","none","#ffc3be",4));
const ball=(x,y,k)=>group(x,y,k,c(0,0,30,"#e8f6fb","#628fa5",3)+p("M-21 15Q0 30 22 13","none","#b0d5e3",5)+e(-9,-12,11,6,"#fff","none")+snow(5,2,.53,"#82b6ca"));
const bow=(x,y,k)=>group(x,y,k,p("M-8 -3Q-48 -34 -50 -7L-48 15Q-35 28 -8 8L-20 42 -1 31 0 10 20 42 34 24 9 5Q49 27 50 6L48 -13Q43 -35 8 -3Z","#c7434e","#792f3b",3)+r(-10,-12,20,25,7,"#e56867","#792f3b",2));
const tree=(x,y,k)=>group(x,y,k,r(-12,40,24,27,4,"#a37145")+p("M0 -86L-49 -27H-29L-68 17H-40L-82 53Q0 76 82 53L40 17H68L29 -27H49Z","#38846c","#255749",3)+p("M0 -86L-24 -57Q0 -48 24 -57Z M-37 -14Q0 3 37 -14L48 -2Q0 17 -48 -2Z M-59 38Q0 53 59 38L70 49Q0 68 -70 49Z","#eef7f5","none")+c(-23,-15,8,"#d7474f","#92313d",2)+c(25,18,8,"#e9c15c","#9e6a2b",2)+c(-41,42,8,"#d7474f","#92313d",2)+c(40,44,7,"#d7474f","#92313d",2)+star(0,-94,17));
const house=(x,y,k)=>group(x,y,k,r(-60,-23,120,87,7,"#bc7453","#6b4b3a",3)+r(30,-66,16,37,2,"#a75949","#6b4b3a",3)+p("M-75 -24L0 -91 75 -24 62 -16 0 -70 -62 -16Z","#804b3d","#573b34",3)+p("M-75 -26L0 -94 75 -26 63 -18 0 -77 -63 -18Z","#f2fbfc","#a1bdc8",2)+r(-17,9,34,55,15,"#934449","#603b34")+c(8,38,3,gold,"none")+r(-47,5,23,25,4,"#ffd681","#6b4b3a",3)+r(24,5,23,25,4,"#ffd681","#6b4b3a",3)+p("M-35 5V30M-47 17H-24M35 5V30M24 17H47","none","#926638",2)+c(0,-29,15,"#3f8867","#245a48",2)+c(0,-29,8,"#bc7453","none")+bow(0,-40,.26));
const coat=(x,y,k)=>group(x,y,k,p("M-20 -67L-52 -53 -77 7 -46 20 -33 -5 -40 65H40L33 -5 46 20 77 7 52 -53 20 -67Q0 -45 -20 -67Z","#b9414e","#74333c",3)+p("M-20 -67Q0 -37 20 -67L33 -57Q25 -31 0 -40 -25 -31 -33 -57Z","#fff8e9","#c8d8d8",2)+p("M-75 3L-47 16 -51 27 -81 14Z M75 3L47 16 51 27 81 14Z M-40 56H40V68H-40Z","#fff8e9","#c8d8d8",2)+r(-38,20,76,15,2,"#563d35","#3c312e",2)+r(-14,17,28,21,4,gold,"#98672b",2)+r(-7,23,14,10,2,"#563d35","none")+c(0,-22,5,gold,"#98672b",1.5)+c(0,-2,5,gold,"#98672b",1.5));
const gift=(x,y,k)=>group(x,y,k,r(-39,-12,78,66,5,"#e9bd63","#98682f",3)+r(-44,-18,88,17,4,"#f5d182","#98682f",2)+r(-9,-18,18,72,0,"#c7464f","none")+bow(0,-24,.54));
const bag=(x,y,k)=>group(x,y,k,p("M-54 -34H54L48 57H-48Z","#c24650","#793843",3)+p("M-54 -34L-43 -43H43L54 -34Z","#e86c6b","#793843",2)+p("M-25 -27V-51Q0 -82 25 -51V-27","none","#f1d07c",8)+snow(0,12,1.04));
const trophy=(x,y,k)=>group(x,y,k,p("M-43 -54H43L36 -16Q30 15 7 20V39H29V50H-29V39H-7V20Q-30 15 -36 -16Z",gold,"#946128",3)+p("M-43 -42H-61V-20Q-58 3 -34 -5M43 -42H61V-20Q58 3 34 -5","none","#e8b958",8)+p("M-32 -43H32M-20 44H20","none","#fff0ae",4)+star(0,-17,17,"#fff0ae"));
const target=(x,y,k)=>group(x,y,k,c(0,0,59,"#fff1d9","#7a5140",3)+c(0,0,43,"#c84b56","none")+c(0,0,29,"#fff1d9","none")+c(0,0,15,"#c84b56","none")+p("M-63 -63L0 0M-22 -5L0 0 -5 -22","none","#e9bd62",6));
const calendar=(x,y,k)=>group(x,y,k,r(-62,-55,124,117,10,"#fff6df","#5b5750",3)+r(-62,-55,124,29,8,"#ba424f","#803a43",2)+r(-37,-66,10,25,4,gold)+r(27,-66,10,25,4,gold)+[-1,0,1].flatMap(i=>[-1,0,1].map(j=>r(i*30-9,j*24+4,18,15,3,i===0&&j===1?"#c24955":"#dce6de","none"))).join("")+p("M-6 35L-1 41 8 29","none","#fff7e2",3));
const pet=(x,y,k)=>group(x,y,k,p("M-54 -19L-56 -72 -13 -47Q0 -51 13 -47L56 -72 54 -19Q69 25 39 42Q0 63 -39 42 -69 25 -54 -19Z","#9aafb9","#465d69",3)+p("M-48 -32L-48 -57 -24 -42Z M48 -32L48 -57 24 -42Z","#eac1bc","none")+p("M0 -38Q-10 -6 -46 -12Q-48 43 0 46 48 43 46 -12Q10 -6 0 -38Z","#f6f4e9","none")+c(-25,-7,5.5,ink,"none")+c(25,-7,5.5,ink,"none")+e(0,14,9,6,ink,"none")+p("M0 20Q-6 32 -17 23M0 20Q6 32 17 23","none",ink,3)+p("M-37 42Q0 55 37 42L33 56Q0 69 -33 56Z","#be4651","#793b43",2)+c(0,57,9,gold,"#99682e",2));
const map=(x,y,k)=>group(x,y,k,p("M-66 -40L-22 -55 23 -38 66 -53V43L23 58 -22 41 -66 56Z","#f2dca2","#8d673d",3)+p("M-22 -55V41M23 -38V58","none","#c49b5f",2)+p("M-48 29Q-6 -34 13 12T49 -28","none","#bd5551",5)+c(-48,29,6,"#42816a","none")+p("M49 -30C22 -59 75 -59 49 -30Z","#c54a53","#803c40",2)+c(49,-47,6,cream,"none"));
const podium=(x,y,k)=>group(x,y,k,r(-76,4,48,48,4,"#bbd0d9","#6b8997",3)+r(-28,-27,56,79,4,gold,"#a57b37",3)+r(28,20,48,32,4,"#c98c68","#9b6247",3)+star(0,-49,26)+text(0,19,"1",29,"#72532e")+text(-52,34,"2",20,"#526c79")+text(52,44,"3",18,"#754632"));
const paw=(x,y,k)=>group(x,y,k,e(0,16,30,24,"#e8bc80","#8a643d",3)+e(-35,-12,13,17,"#e8bc80","#8a643d",3)+e(-13,-34,12,17,"#e8bc80","#8a643d",3)+e(13,-34,12,17,"#e8bc80","#8a643d",3)+e(35,-12,13,17,"#e8bc80","#8a643d",3));
function text(x,y,s,sz,color=cream,weight=800,spacing=0){return '<text x="'+x+'" y="'+y+'" font-family="Arial, sans-serif" font-weight="'+weight+'" font-size="'+sz+'" letter-spacing="'+spacing+'" text-anchor="middle" fill="'+color+'">'+esc(s)+'</text>'}
const icons={
events:()=>calendar(0,0,1.0)+star(52,-52,25),
fashion:()=>coat(0,0,1.0),
practice:()=>target(-10,0,.89)+star(53,43,24),
sniper:()=>target(15,-3,.87)+ball(-53,40,.88),
magnet:()=>ball(0,-11,1.47)+ball(-54,43,.71)+ball(54,36,.76),
streak:()=>calendar(0,0,1.04),
podium:()=>podium(0,0,.96),
gold:()=>trophy(0,0,1.14),
tree:()=>tree(0,12,.82),
house:()=>house(0,9,.93),
social:()=>house(-42,9,.59)+house(45,16,.64)+heart(0,-49,.48),
spender:()=>bag(-19,-3,1.0)+ball(54,44,.93),
care:()=>pet(-12,0,.93)+heart(56,-43,.52),
petfashion:()=>pet(-5,0,.93)+bow(51,-49,.52),
explore:()=>map(0,0,1.05)+star(63,42,20),
adopt:()=>pet(-12,0,.93)+heart(55,-43,.55),
groom:()=>pet(-20,3,.83)+group(53,-28,.75,r(-22,-27,44,30,7,"#dba35f","#875e39",3)+r(-7,3,14,44,5,"#b17d48","#875e39",3)+[-15,-5,5,15].map(x=>p("M"+x+" -27V-38","none","#f1e4c7",5)).join("")),
treat:()=>group(0,0,1.13,p("M-37 -16C-72 -43 -81 -3 -57 2 -82 29 -39 45 -34 18H34C39 45 82 29 57 2 81 -3 72 -43 37 -16Z","#d6a165","#8a603d",3)+paw(0,1,.38)),
bow:()=>bow(0,-8,1.33),
bauble:()=>c(0,11,60,"#c54b55","#79343e",3)+r(-15,-59,30,17,4,gold,"#98672b",2)+c(0,-66,8,"none",gold,4)+snow(0,11,1.24)+e(-23,-18,16,8,"#f3918d","none"),
topper:()=>star(0,-5,68)+star(0,-5,36,"#ffe6a3"),
lights:()=>p("M-75 -39Q0 20 75 -39","none","#335d51",6)+[-60,-30,0,30,60].map((x,i)=>{let y=3-Math.abs(x)*.49;return r(x-6,y-8,12,13,3,"#426454",ink,1.6)+p("M"+(x-7)+" "+(y+4)+"Q"+(x-15)+" "+(y+23)+" "+x+" "+(y+37)+"Q"+(x+15)+" "+(y+23)+" "+(x+7)+" "+(y+4)+"Z",["#dc5b60","#f3ce67","#75b8d0","#71b88a","#dc5b60"][i],ink,2)}).join("")
};
const palettes={events:["#286c78","#174751"],fashion:["#795c92","#514064"],practice:["#3b7f70","#285848"],sniper:["#417d9c","#27536d"],magnet:["#5888a3","#365a76"],streak:["#a35d4c","#743f38"],podium:["#657693","#45516e"],gold:["#88704a","#5c482f"],tree:["#38836c","#235c49"],house:["#a6654e","#754733"],social:["#427f9b","#2c576d"],spender:["#597e61","#365b43"],care:["#806499","#56456e"],petfashion:["#b65d72","#804456"],explore:["#377f83","#245759"],firsts:["#377b7d","#24545a"]};
function fit(s,max,size){return Math.min(size,Math.floor(max/(Math.max(1,String(s).length)*.57)))}
function wrap(s,max=26){const out=[""];for(const w of String(s).split(/\s+/)){let i=out.length-1;if(out[i]&&(out[i]+" "+w).length>max)out.push(w);else out[i]+=(out[i]?" ":"")+w}return out}
// Sculpted gold championship shield with a simple winter scene and reusable icon.
const frame="M200 10Q235 25 278 28L341 35Q371 38 371 70V287Q371 331 337 349L200 388 63 349Q29 331 29 287V70Q29 38 59 35L122 28Q165 25 200 10Z";
const inner="M200 31Q235 43 275 46L336 53Q351 55 351 74V284Q351 315 327 331L200 365 73 331Q49 315 49 284V74Q49 55 64 53L125 46Q165 43 200 31Z";
function render(a){
 if(!a||!a.title||!a.collection||!a.requirement)throw Error("Title, collection and requirement required");
 const [color,dark]=palettes[a.palette]||palettes[a.icon]||palettes.events;
 const symbol=icons[a.icon]||icons.events;
 const value=a.value===null||a.value===undefined?"":String(a.value);
 const rank=Math.max(0,Math.min(5,Math.floor(Number(a.rank)||0)));
 const titleLines=wrap(a.title,23),req=wrap(a.requirement,30);
 if(titleLines.length>2||req.length>3)throw Error("Badge text is too long");
 // Stable unique gradient identifiers avoid cross-badge colour leakage in galleries.
 let hash=2166136261;for(const ch of JSON.stringify(a))hash=Math.imul(hash^ch.charCodeAt(0),16777619);const id="v3"+(hash>>>0).toString(36);
 const defs='<defs><linearGradient id="v3-metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff4bd"/><stop offset=".23" stop-color="#efc96c"/><stop offset=".52" stop-color="#bd8735"/><stop offset=".76" stop-color="#f9db88"/><stop offset="1" stop-color="#a36c29"/></linearGradient><linearGradient id="v3-enamel" x2="0" y2="1"><stop stop-color="'+color+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><linearGradient id="v3-red" x2="0" y2="1"><stop stop-color="#c64d55"/><stop offset="1" stop-color="#852d42"/></linearGradient><linearGradient id="v3-ivory" x2="0" y2="1"><stop stop-color="#fff8e8"/><stop offset="1" stop-color="#f0dfb8"/></linearGradient><clipPath id="v3-inner"><path d="'+inner+'"/></clipPath></defs>';
 const metal="url(#v3-metal)";
 let scene='<g clip-path="url(#v3-inner)">'+c(200,163,119,"#ffffff","none").replace('/>',' opacity=".075"/>')+c(200,163,94,"#ffffff","none").replace('/>',' opacity=".055"/>');
 scene+=p("M49 211Q107 191 158 221T262 214T351 203V370H49Z","#bbdce7","none")+p("M49 231Q106 210 168 235T286 223T351 222V380H49Z","#eff7f6","none");
 scene+=star(86,130,9,"#f9df9b")+star(315,146,10,"#f9df9b")+c(103,184,3,"#e5f6f6","none")+c(294,105,3,"#e5f6f6","none");
 scene+=e(200,231,91,10,"#759ca9","none").replace('/>',' opacity=".30"/>')+group(200,164,1.04,symbol())+'</g>';
 const brand=text(200,55,"ELFLYMPICS",13,"#fff2c4",800,2.6);
 const collection=text(200,78,a.collection.toUpperCase(),fit(a.collection.toUpperCase(),274,20),"#fff8e9",800,.35);
 const snowcap=p("M34 65Q33 43 60 38L105 34Q119 34 116 43Q110 53 92 51Q75 50 65 61Q55 69 47 63L38 70Z","#f4fbfc","#afcbd4",2)+p("M366 65Q367 43 340 38L295 34Q281 34 284 43Q290 53 308 51Q325 50 335 61Q345 69 353 63L362 70Z","#f4fbfc","#afcbd4",2);
 const ribbon=p("M9 244Q200 222 391 244L377 269 391 298Q200 276 9 298L23 269Z","#732c3b","#543d30",3)+p("M31 240Q200 221 369 240V286Q200 268 31 286Z","url(#v3-red)",metal,4)+p("M41 244Q200 229 359 244","none","#f9a6a4",1.5);
 const title=titleLines.map((s,i)=>text(200,titleLines.length===1?265:250+i*22,s,fit(s,307,titleLines.length===1?28:22),"#fff5de",800)).join("");
 const plaque=p("M66 285Q200 272 334 285L324 326Q313 340 291 346L200 372 109 346Q87 340 76 326Z","url(#v3-ivory)","#a97a38",2.5);
 const val=value?text(200,312,value,fit(value,200,32),"#274653",800):"";
 const reqText=req.map((s,i)=>text(200,(value?(req.length===3?322:329):(req.length===3?302:311))+i*(req.length>2?11:15),s,fit(s,244,req.length>2?11:14),"#3c4850",700)).join("");
 const rankArt=rank?Array.from({length:rank},(_,i)=>star(200+(i-(rank-1)/2)*18,354,8,"#e9ba5a")).join(""):p("M187 350L200 359 213 350","none","#bc914a",2.2);
 const leaves=rank>=4?[-1,1].map(sign=>'<g transform="translate(200 0) scale('+sign+' 1)">'+p("M132 209Q153 208 151 184Q132 185 132 209Z","#f4d183","#a77737",1.5)+p("M131 225Q154 224 154 202Q133 202 131 225Z","#e7b65d","#a77737",1.5)+'</g>').join(""):"";
 return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="'+esc(a.title+" — "+(value?value+" ":"")+a.requirement)+'"><title>'+esc(a.title)+'</title>'+defs+p(frame,"#77532f","#4f4033",5)+p(frame,metal,"#a36e31",2)+p(inner,"url(#v3-enamel)","#795529",3)+scene+leaves+brand+collection+snowcap+plaque+ribbon+title+val+reqText+rankArt+'</svg>').replaceAll("v3-",id+"-");
}
const api=Object.freeze({render,icons:Object.keys(icons),palettes:Object.keys(palettes)});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ElfAwardsV3=api;
})(typeof window!=="undefined"?window:globalThis);
