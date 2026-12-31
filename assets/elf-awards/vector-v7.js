/* Elflympics winter championship shields V7. Pure, deterministic, self-contained SVG; no external art or fonts. */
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
resolutions:()=>group(0,0,1.05,
 p("M-49 -65H45Q57 -65 57 -51V40Q57 57 39 57H-49Q-61 57 -61 43V-50Q-61 -65 -49 -65Z","#f6dfae","#936637",3)+
 r(-67,-70,132,15,7,"#dbab65","#936637",3)+r(-67,50,132,15,7,"#dbab65","#936637",3)+
 [-36,-10,16].map(y=>p("M-40 "+y+"l7 8 13 -16","none","#438068",5)+p("M-10 "+y+"H36","none","#b89360",4)).join("")+star(52,-47,18)),
wellness:()=>heart(0,-18,1.20)+group(0,35,.92,r(-54,-6,108,12,3,"#c3d1d1")+r(-52,-24,19,48,5,"#557d86")+r(33,-24,19,48,5,"#557d86")+r(-66,-15,14,30,4,"#779ca0")+r(52,-15,14,30,4,"#779ca0")),
arcade:()=>group(0,0,1.05,p("M-48 -67H48L58 -16 50 13V62H-50V13L-58 -16Z","#6f91ae","#344d62",4)+r(-43,-59,86,18,4,"#eac260","#8a602e",2)+r(-40,-36,80,49,6,"#334b63","#213646",3)+
 p("M-20 -13H6V-26H18V-13H30V-1H18V7H6V-1H-20Z","#9ee3c0","none")+p("M-50 14H50L58 29H-58Z","#c95b64","#743540",3)+p("M-29 20V7","none","#40545d",5)+c(-29,6,8,"#e3ba62","#8c632d",2)+e(22,21,9,4,"#f0d88a","#936637",2)+e(39,21,7,4,"#93d2bc","#406e69",2)+r(-14,40,28,13,3,"#314853","#233843",2)+p("M-6 46H6","none","#f1c45a",3)),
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
const palettes={resolutions:["#408473","#275b4d"],wellness:["#8c637e","#5d4257"],arcade:["#5677ac","#334b79"],events:["#286c78","#174751"],fashion:["#795c92","#514064"],practice:["#3b7f70","#285848"],sniper:["#417d9c","#27536d"],magnet:["#5888a3","#365a76"],streak:["#a35d4c","#743f38"],podium:["#657693","#45516e"],gold:["#88704a","#5c482f"],tree:["#38836c","#235c49"],house:["#a6654e","#754733"],social:["#427f9b","#2c576d"],spender:["#597e61","#365b43"],care:["#806499","#56456e"],petfashion:["#b65d72","#804456"],explore:["#377f83","#245759"],firsts:["#377b7d","#24545a"]};
function fit(s,max,size){return Math.min(size,Math.floor(max/(Math.max(1,String(s).length)*.57)))}
function wrap(s,max=26){const out=[""];for(const w of String(s).split(/\s+/)){let i=out.length-1;if(out[i]&&(out[i]+" "+w).length>max)out.push(w);else out[i]+=(out[i]?" ":"")+w}return out}

// Rounded hand-lettered vector alphabet, with proportional advances and no font dependencies.
// Coordinates are in a 24-unit cap-height grid with baseline y=0.
const glyph={
A:[19,"M1 0L8 -23Q9 -25 11 -23L18 0M4 -9H15"],B:[18,"M2 0V-24H9Q17 -24 17 -18Q17 -12 9 -12H2M9 -12Q18 -12 18 -6Q18 0 9 0H2"],C:[18,"M17 -21Q12 -26 6 -22Q1 -19 1 -12Q1 -5 6 -2Q12 2 17 -3"],D:[20,"M2 0V-24H8Q19 -24 19 -12Q19 0 8 0Z"],E:[17,"M16 -24H2V0H16M2 -12H13"],F:[17,"M2 0V-24H16M2 -12H13"],G:[20,"M18 -21Q12 -26 6 -22Q1 -19 1 -12Q1 -4 7 -1Q14 2 19 -3V-11H11"],H:[20,"M2 -24V0M18 -24V0M2 -12H18"],I:[9,"M4.5 -24V0"],J:[15,"M13 -24V-7Q13 1 7 0Q2 0 1 -5"],K:[19,"M2 -24V0M17 -24L2 -9M7 -14L18 0"],L:[16,"M2 -24V0H15"],M:[24,"M2 0V-24L12 -9 22 -24V0"],N:[20,"M2 0V-24L18 0V-24"],O:[21,"M10.5 -24Q1 -24 1 -12T10.5 0Q20 0 20 -12T10.5 -24Z"],P:[18,"M2 0V-24H10Q18 -24 18 -16T10 -8H2"],Q:[21,"M10.5 -24Q1 -24 1 -12T10.5 0Q20 0 20 -12T10.5 -24ZM12 -6L21 2"],R:[19,"M2 0V-24H10Q18 -24 18 -16T10 -8H2M10 -8L18 0"],S:[18,"M16 -21Q10 -27 4 -22Q-2 -16 8 -12Q22 -8 15 -2Q8 3 1 -3"],T:[19,"M1 -24H18M9.5 -24V0"],U:[20,"M2 -24V-8Q2 0 10 0T18 -8V-24"],V:[19,"M1 -24L9.5 0 18 -24"],W:[26,"M1 -24L6 0 13 -17 20 0 25 -24"],X:[19,"M1 -24L18 0M18 -24L1 0"],Y:[19,"M1 -24L9.5 -12 18 -24M9.5 -12V0"],Z:[18,"M1 -24H17L1 0H17"],
a:[16,"M14 -15V0M14 -12Q10 -18 5 -15Q1 -13 1 -8T5 -1Q10 2 14 -4"],b:[16,"M2 -24V0M2 -12Q7 -19 12 -14Q19 -8 12 -2Q7 3 2 -4"],c:[15,"M14 -13Q9 -19 4 -14Q-2 -8 4 -2Q9 3 14 -3"],d:[16,"M14 -24V0M14 -12Q9 -19 4 -14Q-2 -8 4 -2Q9 3 14 -4"],e:[16,"M2 -8H14Q15 -16 8 -16Q1 -16 1 -8Q1 0 8 0Q12 0 15 -3"],f:[11,"M4 0V-18Q4 -26 10 -23M0 -16H10"],g:[16,"M14 -16V2Q14 10 7 8Q3 8 1 5M14 -12Q9 -19 4 -14Q-2 -8 4 -2Q9 3 14 -4"],h:[16,"M2 -24V0M2 -11Q6 -17 10 -16Q14 -16 14 -9V0"],i:[6,"M3 -16V0M3 -22h.01"],j:[7,"M5 -16V2Q5 8 0 8M5 -22h.01"],k:[16,"M2 -24V0M14 -16L2 -5M7 -9L15 0"],l:[6,"M3 -24V0"],m:[24,"M2 -16V0M2 -11Q7 -20 12 -12V0M12 -11Q17 -20 22 -12V0"],n:[16,"M2 -16V0M2 -11Q6 -17 10 -16Q14 -16 14 -9V0"],o:[17,"M8.5 -16Q1 -16 1 -8T8.5 0Q16 0 16 -8T8.5 -16Z"],p:[16,"M2 -16V8M2 -12Q7 -19 12 -14Q19 -8 12 -2Q7 3 2 -4"],q:[16,"M14 -16V8M14 -12Q9 -19 4 -14Q-2 -8 4 -2Q9 3 14 -4"],r:[12,"M2 -16V0M2 -10Q5 -18 11 -15"],s:[14,"M13 -13Q8 -19 3 -14Q-1 -10 7 -8Q16 -5 11 -1Q6 2 1 -3"],t:[11,"M4 -22V-5Q4 1 10 -1M0 -16H10"],u:[16,"M2 -16V-6Q2 1 7 0Q11 0 14 -5M14 -16V0"],v:[16,"M1 -16L8 0 15 -16"],w:[22,"M1 -16L5 0 11 -12 17 0 21 -16"],x:[15,"M1 -16L14 0M14 -16L1 0"],y:[16,"M1 -16L8 -1M15 -16L6 8"],z:[15,"M1 -16H14L1 0H14"],
0:[18,"M9 -24Q1 -24 1 -12T9 0Q17 0 17 -12T9 -24Z"],1:[12,"M1 -18L8 -24V0"],2:[18,"M1 -19Q6 -27 13 -23Q22 -17 10 -8L1 0H17"],3:[18,"M2 -22Q16 -28 17 -18Q17 -12 8 -12Q18 -12 18 -5Q17 3 1 -2"],4:[19,"M13 0V-24L1 -7H18"],5:[18,"M16 -24H3L2 -12Q14 -16 17 -7Q19 3 1 -2"],6:[18,"M16 -22Q5 -29 2 -13Q-2 0 9 0Q17 0 17 -8Q16 -16 2 -11"],7:[17,"M1 -24H16L6 0"],8:[18,"M9 -24Q1 -24 1 -18Q1 -12 9 -12Q17 -12 17 -18Q17 -24 9 -24ZM9 -12Q1 -12 1 -6Q1 0 9 0Q17 0 17 -6Q17 -12 9 -12Z"],9:[18,"M2 -2Q13 5 16 -11Q20 -24 9 -24Q1 -24 1 -16Q2 -8 16 -13"],
" ":[8,""],"-":[11,"M1 -9H10"],"’":[5,"M3 -23L1 -18"],"'":[5,"M3 -23L1 -18"],".":[6,"M3 0h.01"],",":[6,"M4 -1L1 4"],":":[6,"M3 -12h.01M3 -2h.01"],"&":[19,"M17 0L4 -17Q0 -24 8 -24Q15 -24 12 -17L4 -10Q-3 -2 7 0Q15 1 18 -10"],"!":[6,"M3 -24V-7M3 0h.01"],"?":[14,"M1 -20Q7 -28 12 -21Q16 -15 7 -10V-6M7 0h.01"],"/":[13,"M1 2L12 -25"],"+":[15,"M1 -10H14M7.5 -17V-3"]
};
// Rounded-stroke font metrics use the full Bezier control hull, including descenders.
function glyphBounds(d){
 const ts=d.match(/[A-Za-z]|[-+]?(?:\d*\.?\d+)/g)||[];let i=0,cmd="",x=0,y=0,sx=0,sy=0,qx=0,qy=0,prev="",p=[];
 const n=()=>Number(ts[i++]),add=(a,b)=>p.push([a,b]);
 while(i<ts.length){
  if(/[A-Za-z]/.test(ts[i]))cmd=ts[i++];
  switch(cmd){
   case "M":x=n();y=n();sx=x;sy=y;add(x,y);prev="M";cmd="L";break;
   case "L":x=n();y=n();add(x,y);prev="L";break;
   case "H":x=n();add(x,y);prev="H";break;
   case "h":x+=n();add(x,y);prev="h";break;
   case "V":y=n();add(x,y);prev="V";break;
   case "Q":case "T":{
    const a=cmd==="Q"?n():prev==="Q"||prev==="T"?2*x-qx:x;
    const b=cmd==="Q"?n():prev==="Q"||prev==="T"?2*y-qy:y;
    x=n();y=n();add(a,b);add(x,y);qx=a;qy=b;prev=cmd;break;}
   case "Z":x=sx;y=sy;add(x,y);prev="Z";cmd="";break;
   default:throw Error("Unknown glyph command "+cmd);
  }
 }
 return p.length?[Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))]:[0,0,0,0];
}
const glyphBoxes=Object.fromEntries(Object.entries(glyph).map(([k,g])=>[k,glyphBounds(g[1])]));
// Safe regions are inset from the drawn panel contours. The ribbon's exact quadratic
// upper/lower edges are 230.5+9.5*u² and 277+9*u² (u=(x-200)/169).
const safeAreas={
 brand:(x,y)=>x>=122&&x<=278&&y>=39+12*Math.abs(x-200)/78&&y<=65+8*((x-200)/78)**2,
 collection:(x,y)=>x>=75&&x<=325&&y>=68+5*((x-200)/125)**2&&y<=98,
 ribbon:(x,y)=>x>=39&&x<=361&&y>=235.5+9.5*((x-200)/169)**2&&y<=272+9*((x-200)/169)**2,
 // Conservative inner polygon of the tapered ivory plaque; always at least 5 units from the rim.
 plaque:(x,y)=>y>=291&&y<=344&&Math.abs(x-200)<=Math.min(123,123-1.55*Math.max(0,y-320)),
 value:(x,y)=>y>=291&&y<=314&&Math.abs(x-200)<=115
};
function letterLayout(str,x,y,max,cap,curve,weight=3.8,shadow=false,safe=null,centerInk=false,locked=false){
 const chars=Array.from(String(str).normalize("NFKD").replace(/[\u0300-\u036f]/g,"")).map(ch=>[glyph[ch]||glyph["?"],glyphBoxes[ch]||glyphBoxes["?"]]);
 const advance=chars.reduce((v,[g])=>v+g[0]+3.6,0)-3.6;
 const inkBoxes=chars.filter(([g])=>g[1]).map(([,box])=>box);
 const inkMid=(Math.min(...inkBoxes.map(b=>b[1]))+Math.max(...inkBoxes.map(b=>b[3]))+(shadow?1.7:0))/2;
 function layout(scale){
  let cursor=-advance*scale/2;
  return chars.map(([[w,d],box])=>{
   const cx=cursor+w*scale/2;cursor+=(w+3.6)*scale;
   const xx=x+cx,yy=y-(centerInk?inkMid*scale:0)+curve*(cx/(max/2))**2,theta=Math.atan(2*curve*cx/(max/2)**2);
   const pad=(weight+(shadow?1:0))/2+.2;
   const [l,t,r,b]=[box[0]-pad,box[1]-pad,box[2]+pad,box[3]+pad+(shadow?1.7:0)];
   let inside=true;
   // Conservative bounding rectangle, rotated exactly as the character is rendered.
   // Sample all rectangle edges and centre, not just the baseline or nominal advance.
   if(d&&safe)for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
    const px=(l+(r-l)*i/4-w/2)*scale,py=(t+(b-t)*j/4)*scale;
    if(!safe(xx+px*Math.cos(theta)-py*Math.sin(theta),yy+px*Math.sin(theta)+py*Math.cos(theta)))inside=false;
   }
   return {w,d,xx,yy,angle:theta*180/Math.PI,scale,inside};
  });
 }
 let hi=locked?cap/24:Math.min(cap/24,max/Math.max(1,advance+weight)),lo=0,items=layout(hi);
 if(locked&&(hi*(advance+weight)>max+1e-7||!items.every(g=>g.inside)))throw Error("Title does not fit at the collection's shared size: "+str);
 if(!locked&&safe&&!items.every(g=>g.inside)){
  for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(layout(mid).every(g=>g.inside))lo=mid;else hi=mid;}
  items=layout(lo);hi=lo;
 }
 if(hi<.10||!items.every(g=>g.inside))throw Error("Lettering does not fit: "+str);
 return {items,cap:hi*24};
}
function letters(str,x,y,max,cap,curve,fill,weight=3.8,shadow=false,safe=null,centerInk=false,locked=false){
 const {items}=letterLayout(str,x,y,max,cap,curve,weight,shadow,safe,centerInk,locked);
 return '<g role="presentation" fill="none" stroke-linecap="round" stroke-linejoin="round">'+items.map(({w,d,xx,yy,angle,scale})=>{
  if(!d)return "";
  return '<g transform="translate('+xx.toFixed(3)+' '+yy.toFixed(3)+') rotate('+angle.toFixed(3)+') scale('+scale.toFixed(5)+') translate('+(-w/2)+' 0)">'+(shadow?'<path d="'+d+'" stroke="#562c37" stroke-width="'+(weight+1)+'" transform="translate(0 1.7)"/>':'')+'<path d="'+d+'" stroke="'+fill+'" stroke-width="'+weight+'"/></g>';
 }).join("")+'</g>';
}
// Sculpted gold championship shield with a simple winter scene and reusable icon.
const frame="M200 10Q235 25 278 28L341 35Q371 38 371 70V287Q371 331 337 349L200 388 63 349Q29 331 29 287V70Q29 38 59 35L122 28Q165 25 200 10Z";
const inner="M200 31Q235 43 275 46L336 53Q351 55 351 74V284Q351 315 327 331L200 365 73 331Q49 315 49 284V74Q49 55 64 53L125 46Q165 43 200 31Z";
// A collection owns one title size: use the most restrictive full title's safe fit.
function fitTitleCap(title){
 return letterLayout(title,200,257.5,316,26,8.1,5,true,safeAreas.ribbon,true).cap;
}
function collectionTitleCaps(catalogue){
 return Object.fromEntries(catalogue.map(s=>{
  const cap=Math.min(...s.awards.map(a=>fitTitleCap(a.name)));
  // Round down only, so every badge passes the strict same-size fit.
  return [s.id,Math.floor(cap*10000)/10000];
 }));
}
function render(a){
 if(!a||!a.title||!a.collection||!a.requirement)throw Error("Title, collection and requirement required");
 const [color,dark]=palettes[a.palette]||palettes[a.icon]||palettes.events;
 const symbol=icons[a.icon]||icons.events;
 const value=a.value===null||a.value===undefined?"":String(a.value);
 const rank=Math.max(0,Math.min(5,Math.floor(Number(a.rank)||0)));
 const titleLines=wrap(a.title,23),req=wrap(a.requirement,30);
 if(titleLines.length>2||req.length>3)throw Error("Badge text is too long");
 // Stable unique gradient identifiers avoid cross-badge colour leakage in galleries.
 let hash=2166136261;for(const ch of JSON.stringify(a))hash=Math.imul(hash^ch.charCodeAt(0),16777619);const id="v7"+(hash>>>0).toString(36);
 let defs='<defs><linearGradient id="v3-metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff4bd"/><stop offset=".23" stop-color="#efc96c"/><stop offset=".52" stop-color="#bd8735"/><stop offset=".76" stop-color="#f9db88"/><stop offset="1" stop-color="#a36c29"/></linearGradient><linearGradient id="v3-enamel" x2="0" y2="1"><stop stop-color="'+color+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><linearGradient id="v3-red" x2="0" y2="1"><stop stop-color="#c64d55"/><stop offset="1" stop-color="#852d42"/></linearGradient><linearGradient id="v3-ivory" x2="0" y2="1"><stop stop-color="#fff8e8"/><stop offset="1" stop-color="#f0dfb8"/></linearGradient><clipPath id="v3-inner"><path d="'+inner+'"/></clipPath></defs>';
 // Satin enamel shading for the existing hand-drawn icons; no raster imagery or filters.
 const tint=(hex,t)=>{
  const n=parseInt(hex.slice(1),16),rgb=[n>>16&255,n>>8&255,n&255];
  return "#"+rgb.map(v=>Math.round(t>=0?v+(255-v)*t:v*(1+t)).toString(16).padStart(2,"0")).join("");
 };
 let art=symbol(),artDefs="";
 const colors=[...new Set([...art.matchAll(/fill="(#[0-9a-fA-F]{6})"/g)].map(m=>m[1]))];
 for(const [i,col] of colors.entries()){
  const gid="v3-art"+i;
  artDefs+='<linearGradient id="'+gid+'" x1="0" y1="0" x2=".76" y2="1"><stop stop-color="'+tint(col,.24)+'"/><stop offset=".5" stop-color="'+col+'"/><stop offset="1" stop-color="'+tint(col,-.15)+'"/></linearGradient>';
  art=art.replaceAll('fill="'+col+'"','fill="url(#'+gid+')"');
 }
 defs=defs.replace("</defs>",artDefs+'<radialGradient id="v3-glow"><stop stop-color="#fff" stop-opacity=".20"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>');
 const metal="url(#v3-metal)";
 let scene='<g clip-path="url(#v3-inner)">'+c(200,159,133,"url(#v3-glow)","none");
 scene+=p("M49 211Q107 191 158 221T262 214T351 203V370H49Z","#bbdce7","none")+p("M49 231Q106 210 168 235T286 223T351 222V380H49Z","#eff7f6","none");
 scene+=star(86,130,9,"#f9df9b")+star(315,146,10,"#f9df9b")+c(103,184,3,"#e5f6f6","none")+c(294,105,3,"#e5f6f6","none");
 scene+=e(200,231,91,10,"#759ca9","none").replace('/>',' opacity=".30"/>')+group(200,173,.91,art)+'</g>';
 const brand=letters(["resolutions","wellness","arcade"].includes(a.palette)?"ELFINGTON":"ELFLYMPICS",200,59,156,12,9,"#fff0b9",3.4,false,safeAreas.brand);
 const collection=letters(a.collection,200,88,250,17,7,"#fff7df",3.7,false,safeAreas.collection);
 const snowcap=p("M34 65Q33 43 60 38L105 34Q119 34 116 43Q110 53 92 51Q75 50 65 61Q55 69 47 63L38 70Z","#f4fbfc","#afcbd4",2)+p("M366 65Q367 43 340 38L295 34Q281 34 284 43Q290 53 308 51Q325 50 335 61Q345 69 353 63L362 70Z","#f4fbfc","#afcbd4",2);
 const ribbon=p("M9 244Q200 222 391 244L377 269 391 298Q200 276 9 298L23 269Z","#732c3b","#543d30",3)+p("M31 240Q200 221 369 240V286Q200 268 31 286Z","url(#v3-red)",metal,4)+p("M41 244Q200 225 359 244","none","#f9a6a4",1.4)+p("M41 280Q200 263 359 280","none","#641e34",1.6)+p("M10 244L31 240V250Z","#5c2636","none")+p("M390 244L369 240V250Z","#5c2636","none");
 // y is the centre of the visible lettering, not the baseline; slight optical downward bias.
 const lockedTitle=a.titleCap!==undefined&&a.titleCap!==null;
 const titleCap=lockedTitle?Number(a.titleCap):26;
 if(!Number.isFinite(titleCap)||titleCap<=0||titleCap>26)throw Error("Invalid shared title size");
 const title='<g data-role="award-title">'+letters(a.title,200,257.5,316,titleCap,8.1,"#fff7e7",5.0,true,safeAreas.ribbon,true,lockedTitle)+'</g>';
 const plaque=p("M66 285Q200 272 334 285L324 326Q313 340 291 346L200 372 109 346Q87 340 76 326Z","url(#v3-ivory)","#a97a38",2.5);
 const val=value?letters(value,200,310,174,23,0,"#274653",5,false,safeAreas.value):"";
 const reqText=req.map((s,i)=>{
 const baseline=(value?(req.length===3?322:req.length===2?325:332):(req.length===3?303:req.length===2?313:326))+i*(req.length===3?9:13);
 const cap=req.length===3?8:req.length===2?10:13;
 return letters(s,200,baseline,244,cap,0,"#3c4850",3.5,false,(x,y)=>safeAreas.plaque(x,y)&&(!value||y>=314));
 }).join("");
 const rankArt=rank?Array.from({length:rank},(_,i)=>star(200+(i-(rank-1)/2)*18,354,8,"#e9ba5a")).join(""):p("M187 350L200 359 213 350","none","#bc914a",2.2);
 const leaves=rank>=4?[-1,1].map(sign=>'<g transform="translate(200 0) scale('+sign+' 1)">'+p("M120 207Q138 197 123 176Q107 188 120 207Z","#f4d183","#a77737",1.5)+p("M116 225Q137 218 130 197Q108 202 116 225Z","#e7b65d","#a77737",1.5)+'</g>').join(""):"";
 return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="'+esc(a.title+" — "+(value?value+" ":"")+a.requirement)+'"><title>'+esc(a.title)+'</title>'+defs+p(frame,"#77532f","#4f4033",5)+p(frame,metal,"#a36e31",2)+p(inner,"url(#v3-enamel)","#795529",3)+scene+p("M42 218V75Q42 51 65 48L123 42Q167 38 200 23Q233 38 277 42L335 48Q358 51 358 75V218","none","#fff1b3",2.3)+p("M42 300Q44 326 70 339L200 376 330 339Q356 326 358 300","none","#f6d67d",2.1)+leaves+brand+collection+snowcap+plaque+ribbon+title+val+reqText+rankArt+'</svg>').replaceAll("v3-",id+"-");
}
const api=Object.freeze({render,fitTitleCap,collectionTitleCaps,icons:Object.keys(icons),palettes:Object.keys(palettes)});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ElfAwardsV7=api;
})(typeof window!=="undefined"?window:globalThis);
