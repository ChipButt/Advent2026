/* SVG-only Elflympics award design preview. No raster or network artwork. */
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x]));
let serial=0;
const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const C=(x,y,r,f,s="none",w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const R=(x,y,w,h,r,f,s="none",sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
const E=(x,y,rx,ry,f,s="none",w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const G=(x,y,s,art)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+art+'</g>';
const T=(x,y,txt,size,fill="#fff2c7",weight=700)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Georgia,serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'">'+esc(txt)+'</text>';
const star=(x,y,r,fill="#ffdf75")=>P(Array.from({length:10},(_,i)=>{let a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.43:r;return(i?"L":"M")+(x+Math.cos(a)*q).toFixed(2)+" "+(y+Math.sin(a)*q).toFixed(2)}).join(" ")+"Z",fill,"#a76726",1.5);
const snowball=(x,y,r)=>C(x,y,r,"#eaf8fc","#5e9aac",2)+E(x-r*.25,y-r*.33,r*.45,r*.22,"#fff")+P("M"+(x-r*.6)+" "+(y+r*.5)+" Q"+x+" "+(y+r*.85)+" "+(x+r*.7)+" "+(y+r*.3),"none","#a5cadc",2);
const gift=(x,y,s,col="#b83f48")=>G(x,y,s,R(-35,-4,70,55,4,col,"#573b35",2)+R(-40,-12,80,16,3,col,"#573b35",2)+R(-7,-12,14,63,0,"#f5d17b")+P("M0 -12 C-50 -12 -31 -48 -5 -23L0 -12 C50 -12 31 -48 5 -23Z","#efc466","#875426",2));
const pine=(x,y,s,tier=0)=>G(x,y,s,R(-7,4,14,18,2,"#8d5a38")+P("M0 -122L-34 -70H-21L-48 -27H-29L-59 10Q0 26 59 10L29 -27H48L21 -70H34Z","#34775e","#204c41",2)+P("M0 -122L-17 -96Q0 -89 17 -96Z M-26 -63Q-3 -53 26 -63L34 -49Q0 -40 -34 -49Z M-39 -17Q0 -6 39 -17L48 -2Q0 12 -48 -2Z","#e6f3f0")+Array.from({length:Math.min(14,3+tier*2)},(_,i)=>C((i%2?1:-1)*(8+(i*13)%35),-12-(i*19)%74,4,i%3?"#ce4650":"#ffcf65","#744b2f",1)).join("")+(tier?star(0,-128,12):""));
const house=(x,y,s,tier=0)=>G(x,y,s,E(0,37,83,13,"#a5c4cb")+R(-61,-40,122,80,5,"#bc8860","#624836",3)+R(30,-87,14,39,2,"#a35d4e","#624836",2)+P("M-78 -40L0 -104 78 -40 67 -34 0 -86 -67 -34Z","#7b453b","#503b35",3)+P("M-78 -42L0 -108 78 -42 69 -34 0 -92 -69 -34Z","#f2fbfc","#a6c2cb",2)+R(-18,-14,36,54,12,"#a93f43","#654539",3)+C(10,13,3,"#f5cf72")+R(-47,-18,23,24,4,"#fbd985","#67462e",3)+R(25,-18,23,24,4,"#fbd985","#67462e",3)+P("M-35 -18V6M-47 -6H-24M36 -18V6M25 -6H48","none","#936036",2)+C(0,-28,12,"#397b5a","#254e3c",2)+C(0,-28,6,"#bc8860")+C(0,-18,4,"#c13c44")+(tier?P("M-64 -43L0 -91 64 -43","none","#427c52",5)+Array.from({length:11},(_,i)=>C(-59+i*11.8,-46-(5-Math.abs(i-5))*9,2.7,["#ffdb6b","#ed6866","#bce3f5"][i%3])).join(""):"")+ (tier>2?pine(69,28,.47,tier-1):""));
const medal=(x,y,s)=>G(x,y,s,P("M-30 -50L-9 -4 0 -25 12 -4 31 -50 9 -50 0 -30 -8 -50Z","#bc3d49","#642d36",2)+C(0,3,27,"#c28631","#f9d77c",3)+C(0,3,20,"#f1ca65","#885625",2)+star(0,3,14));
const trophy=(x,y,s)=>G(x,y,s,P("M-33 -43H33L27 -12Q21 9 5 12V28H23V38H-23V28H-5V12Q-21 9 -27 -12Z","#edc15d","#8d5924",3)+P("M-33 -35H-51V-22Q-49 -4 -26 -6M33 -35H51V-22Q49 -4 26 -6","none","#e0a94a",7)+P("M-22 -37H22M-13 32H13","none","#fff0ac",3)+star(0,-17,12));
const target=(x,y,s)=>G(x,y,s,C(0,0,53,"#f7e5c6","#664735",4)+C(0,0,39,"#bd444b")+C(0,0,27,"#f9edd6")+C(0,0,14,"#bd444b")+C(0,0,5,"#f9d17a")+P("M-67 -67L0 0M-19 -5L0 0 -5 -19","none","#f1c768",5));
const map=(x,y,s)=>G(x,y,s,P("M-65 -40L-22 -51 23 -34 65 -46 65 40 23 52 -22 35 -65 48Z","#f8e1a9","#855c38",3)+P("M-22 -51V35M23 -34V52","none","#c29c62",2)+P("M-46 25Q-8 -28 12 1T48 -20","none","#b44d45",4)+C(-46,25,6,"#467d5f")+C(48,-20,7,"#bf4249")+G(-21,-18,.26,house(0,0,1))+G(33,19,.27,pine(0,0,1)));
const calendar=(x,y,s,n)=>G(x,y,s,R(-54,-48,108,98,7,"#f8ebcd","#5c5140",3)+R(-54,-48,108,25,6,"#a83745")+R(-29,-58,9,24,4,"#dfb85d")+R(21,-58,9,24,4,"#dfb85d")+T(0,-4,"DEC",16,"#a83745")+T(0,31,n,34,"#294d42"));
const shirt=(x,y,s,col)=>G(x,y,s,P("M-27 -45L-50 -32 -64 3 -39 14 -29 -6 -29 47H29V-6L39 14 64 3 50 -32 27 -45Q0 -22 -27 -45Z",col,"#554336",3)+P("M-27 -45Q0 -18 27 -45M-28 34H28","none","#f4e5cf",6)+star(0,3,17));
const bag=(x,y,s)=>G(x,y,s,P("M-52 -25H52L43 51H-43Z","#b83e48","#603a34",3)+P("M-25 -23V-43Q0 -73 25 -43V-23","none","#e3bb64",7)+star(0,11,22)+R(35,-13,18,29,3,"#f4dca1","#855d36",2));
const heart=(x,y,s)=>G(x,y,s,P("M0 37C-16 22 -58 -7 -40 -33 -25 -52 -7 -40 0 -25 7 -40 25 -52 40 -33 58 -7 16 22 0 37Z","#c64c59","#6c3944",3)+P("M-31 -19Q-25 -31 -15 -23","none","#ffd5d5",4));
const paw=(x,y,s,col="#e9ba76")=>G(x,y,s,E(0,12,27,22,col,"#805331",2)+[-1,1].map(i=>E(i*28,-13,11,15,col,"#805331",2)+E(i*10,-31,10,13,col,"#805331",2)).join(""));
const pet=(x,y,s,tier=0,kind=0)=>G(x,y,s,E(0,51,65,12,"#a9c8cf")+(kind===1?E(0,8,49,60,"#354957","#2b3943",3)+E(0,20,37,45,"#f6f1e8")+C(-18,-27,15,"#f6f1e8")+C(18,-27,15,"#f6f1e8")+C(-13,-25,4,"#26353d")+C(13,-25,4,"#26353d")+P("M-8 -15L8 -15 0 -4Z","#e6a548"):P("M-42 -23L-46 -68 -11 -47Q0 -52 11 -47L46 -68 42 -23Q56 7 28 35H-28Q-56 7 -42 -23Z","#94a8b1","#405563",3)+P("M-38 -33L-40 -57 -17 -42Z M38 -33L40 -57 17 -42Z","#e5b9b3")+P("M0 -37Q-10 -1 -36 -13Q-39 35 0 37 39 35 36 -13Q10 -1 0 -37Z","#f5f4e9")+C(-21,-11,5,"#26353d")+C(21,-11,5,"#26353d")+E(0,9,8,5,"#37444b")+P("M0 13Q-4 24 -14 18M0 13Q4 24 14 18","none","#48545b",2)+E(0,44,45,20,"#a6b9c1","#506573",2))+(tier?P("M-39 29Q0 42 39 29L36 43Q0 56 -36 43Z",["#c13b48","#307d5e","#8566a9"][tier%3],"#653c3d",2)+C(0,44,9,"#e8bd60","#805426",2):"")+(tier>2?P("M-39 -42Q0 -59 39 -42L29 -66Q0 -91 -25 -66Z","#a83d49","#643747",2)+P("M-39 -42Q0 -52 39 -42","none","#fff4df",7)+C(1,-77,8,"#fff4df"):""));
function elf(x,y,w,h,seed,held=0){
 if(!window.ElfAvatar)return "";
 const cfg={...ElfAvatar.defaults(),skin:seed%8,hair:seed%24,hairColor:seed%8,hat:seed%3,hatColor:seed%3,outfit:seed%7,outfitColor:(seed+1)%3,mouth:1,held};
 let art=ElfAvatar.playtestPose(cfg,1,0);
 return art.replace("<svg ","<svg x=\""+x+"\" y=\""+y+"\" width=\""+w+"\" height=\""+h+"\" ");
}
function scene(id,tier,n,seed){
 let bg=Array.from({length:9},(_,i)=>pine(37+i*55,340+(i%3)*10,.85+(i%2)*.15,0)).join("");
 let foreground=P("M15 330Q136 284 256 330T497 320V435H15Z","#dcebef","#9fbcc8",2)+P("M15 366Q150 333 260 365T497 351V435H15Z","#f5f6e9");
 let art="";
 switch(id){
 case "tree": art=pine(258,359,1.48,tier+1)+elf(47,207,166,197,seed,15)+gift(355,329,.65)+gift(400,343,.42,"#39765a");break;
 case "house": art=house(261,352,1.53,tier+1)+elf(47,245,132,150,seed,11);break;
 case "social": art=house(364,310,.91,tier)+house(150,290,.68,1)+P("M256 403Q225 351 347 314","none","#d6bb90",19)+elf(70,220,174,181,seed,7)+elf(310,255,133,148,seed+3,0);break;
 case "explore": art=house(370,298,.73,1)+house(112,284,.58,0)+map(279,321,1.2)+elf(56,218,170,184,seed,11);break;
 case "spender": art=bag(256,313,1.36)+gift(370,323,.87)+gift(120,344,.72,"#317b5d")+snowball(356,379,22)+snowball(397,360,18)+elf(54,207,144,176,seed,2);break;
 case "care": art=elf(80,195,200,208,seed,0)+pet(327,330,1.15,tier+1,seed%2)+heart(289,257,.49)+paw(394,270,.45);break;
 case "petfashion": art=pet(252,315,1.56,tier+1,seed%2)+shirt(109,310,.65,"#b8444f")+P("M367 274Q406 269 411 295Q385 317 367 299Q349 317 323 295Q328 269 367 274Z","#b53d4d","#623849",3)+C(367,287,8,"#f0ca76");break;
 case "fashion": art=elf(55,197,185,205,seed,0)+shirt(314,306,1.27,["#ba414b","#3a8464","#659fca","#8b64a0","#d6ab55"][tier%5])+gift(402,351,.44);break;
 case "practice": art=target(313,305,.9)+elf(60,201,184,204,seed,1)+medal(398,352,.57);break;
 case "sniper": art=target(343,300,1.03)+elf(52,197,190,209,seed,8)+snowball(267,356,20)+P("M211 290Q263 245 300 274","none","#a1d9e7",4);break;
 case "magnet": art=elf(145,194,221,213,seed,8)+snowball(111,292,27)+snowball(374,275,25)+snowball(392,354,20)+snowball(115,366,21);break;
 case "streak": art=calendar(303,302,1.15,n)+elf(54,206,181,199,seed,11);break;
 case "podium": art=R(165,330,78,62,3,"#c8d9db","#667d85",2)+R(243,303,85,89,3,"#d4af58","#8b622e",2)+R(328,349,78,43,3,"#bb8768","#855c44",2)+T(204,369,"2",25,"#52636a")+T(285,359,"1",30,"#654526")+T(366,380,"3",22,"#754d34")+elf(211,189,145,148,seed,9)+elf(124,235,125,123,seed+1,0)+elf(315,252,113,111,seed+2,0);break;
 case "gold": art=trophy(309,300,1.34)+elf(55,195,185,208,seed,9)+medal(398,352,.59);break;
 default:art=elf(62,194,201,210,seed,9)+medal(322,294,1.42)+gift(385,345,.6);
 }
 return bg+foreground+art;
}
const units={events:"Official Events Completed",fashion:"Outfit Changes",practice:"Successful Practices",sniper:"Snowballs Landed",magnet:"Snowballs Received",streak:"Consecutive Days",podium:"Event Podiums",gold:"Event Wins"};
function wrapWords(s,max=26){let words=s.split(" "),rows=[""];for(let w of words){if(rows[rows.length-1]&&rows[rows.length-1].length+w.length+1>max)rows.push(w);else rows[rows.length-1]+=(rows[rows.length-1]?" ":"")+w;}return rows;}
function render(set,a,tier){
 const id="ea"+(++serial),art=a.art||set.id,first=set.id==="firsts",number=first?"":String(a.milestone),unit=first?a.requirement:set.unit||units[set.id]||"";
 const numsize=number.length>=4?79:number.length>=3?94:112;
 const defs='<defs><linearGradient id="'+id+'g" x2=".86" y2="1"><stop stop-color="#fff4be"/><stop offset=".18" stop-color="#f7d577"/><stop offset=".42" stop-color="#b47725"/><stop offset=".59" stop-color="#f6d47b"/><stop offset=".83" stop-color="#d7a13d"/><stop offset="1" stop-color="#8d5924"/></linearGradient><linearGradient id="'+id+'t" x2="0" y2="1"><stop stop-color="#277a71"/><stop offset="1" stop-color="#0d4148"/></linearGradient><linearGradient id="'+id+'r" x2="0" y2="1"><stop stop-color="#cb4b59"/><stop offset=".53" stop-color="#a32142"/><stop offset="1" stop-color="#711f38"/></linearGradient><linearGradient id="'+id+'p" x2="0" y2="1"><stop stop-color="#fff0a9"/><stop offset=".52" stop-color="#eac668"/><stop offset="1" stop-color="#b78531"/></linearGradient><clipPath id="'+id+'clip"><circle cx="256" cy="256" r="225"/></clipPath><path id="'+id+'arc" d="M62 139 A225 225 0 0 1 450 139"/></defs>';
 const g="url(#"+id+"g)",r="url(#"+id+"r)",t="url(#"+id+"t)",p="url(#"+id+"p)";
 let beads=Array.from({length:112},(_,i)=>{let a=i*Math.PI*2/112,x=256+Math.cos(a)*242,y=256+Math.sin(a)*242;return C(x,y,5.5,g,"#8d5924",.8)+C(x-1.7,y-1.7,1.6,"#fff4bd")}).join("");
 let snowy=Array.from({length:22},(_,i)=>C(30+i*23%465,135+i*37%142,1+i%3*.65,"#d9f3f3")).join("");
 let lines=wrapWords(unit,first?24:24),unitSize=first?21:21;
 let top=first?'<g>'+heart(256,161,.68)+'</g>':'<g><text x="256" y="198" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="'+numsize+'" fill="'+p+'" stroke="#6a4826" stroke-width="5" paint-order="stroke">'+number+'</text><text x="256" y="198" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="'+numsize+'" fill="none" stroke="#ffe6a3" stroke-width="1">'+number+'</text>'+P("M"+(256-number.length*numsize*.24)+" "+(198-numsize*.70)+"q10 -11 20 -6t23 -4 20 6q8 -6 15 1v8q-9 7 -18 1t-20 1 -23 -1 -17 5Z","#f9ffff","#adc9d4",1.5)+'</g>';
 if(first)lines=wrapWords(unit,23);
 const requirement=lines.map((v,i)=>'<text x="256" y="'+((first?213:222)+i*23)+'" text-anchor="middle" font-family="Georgia,serif" font-size="'+unitSize+'" font-weight="700" fill="#fff4d4" stroke="#254446" stroke-width="4" paint-order="stroke">'+esc(v)+'</text>').join("");
 const titleSize=Math.min(32,Math.max(18,570/a.name.length)),collectionSize=Math.min(28,Math.max(16,460/set.name.length));
 const rank=!first&&!["fashion","sniper","magnet","streak"].includes(set.id)?Array.from({length:tier+1},(_,i)=>star(256+(i-tier/2)*22,372,9)).join(""):"";
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="'+esc(set.name+": "+a.name+", "+(first?unit:number+" "+unit))+'">'+defs+C(256,256,250,"#563e23")+C(256,256,247,g,"#f9d57a",2)+C(256,256,234,"#825825","#ffe2a0",2)+C(256,256,228,t,"#684d2a",2)+beads+'<g clip-path="url(#'+id+'clip)">'+R(20,20,472,472,0,t)+snowy+P("M20 265L120 156 205 255 323 158 495 273V420H20Z","#4b797c")+scene(art,tier,a.milestone,serial)+P("M20 133Q256 -81 492 133L446 153Q256 -29 66 153Z",t,"#f5d17c",3)+top+requirement+rank+'</g><text font-family="Georgia,serif" font-weight="bold" font-size="28" letter-spacing="1.2" fill="#fbe1a0" stroke="#563b25" stroke-width="1.2" paint-order="stroke"><textPath href="#'+id+'arc" startOffset="50%" text-anchor="middle">ELFLYMPICS AWARD</textPath></text>'+P("M111 382H401L409 395V419L400 431H112L103 419V395Z",p,"#805022",3)+P("M115 387H397L404 397V416L397 426H115L108 416V397Z","none","#fff0b0",2)+T(256,416,a.name,titleSize,"#352a22")+P("M118 435Q256 466 394 435L416 452 392 458 400 475Q256 510 112 475L120 458 96 452Z",r,"#6e2436",2)+P("M120 438Q256 468 392 438M118 472Q256 504 394 472","none","#efbd66",2)+T(256,474,set.name,collectionSize,"#fff0cf")+'</svg>';
}
window.ElfAwardVector=Object.freeze({render});
})();