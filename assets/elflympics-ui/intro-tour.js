(function(){
"use strict";
const logo="./assets/elflympics-logo-approved.png";
const ico=(n)=>'<span class="elf-icon elf-icon--'+n+'" aria-hidden="true"></span>';
const nav=(chosen)=>'<div class="tour-nav">'+[["home","Home"],["events","Events"],["standings","Standings"],["profile","Profile"]].map(([k,n])=>'<div class="tour-nav-item '+(k===chosen?'tour-highlight':'')+'">'+ico(k)+'<span>'+n+'</span></div>').join("")+'</div>';
const btn=(label,cls="")=>'<span class="tour-button '+cls+'">'+label+'</span>';
const bar=(label)=>'<div class="tour-bar">'+label+'</div>';
const exampleFlag={name:"Example team",design:{shape:"rectangle",pattern:"horizontal",symbol:"snowflake",primary:"#b92f45",secondary:"#22663e",emblem:"#f8f5ee"}};
const elf=(flag=false)=>window.ElfAvatar?.full({...window.ElfAvatar.defaults(),held:flag?3:0},flag?exampleFlag:null)||"";
function render(host,kind){
 let content="";
 switch(kind){
 case "home":content=bar("Elflympics Clubhouse")+'<div class="tour-feature"><img src="'+logo+'" alt=""><strong>Today’s event</strong>'+btn("Play today's event","tour-highlight")+'</div><div class="tour-line">'+ico("standings")+' Event leaderboard</div><div class="tour-line">'+ico("trophy")+' Overall leaderboard</div>'+nav("home");break;
 case "events":content=bar("The event calendar")+'<div class="tour-calendar">'+[1,2,3,4,5,6].map((n)=>'<span class="'+(n===1?'tour-highlight':'')+'"><strong>'+n+'</strong><small>Dec</small>'+ico(n===1?"unlocked":"locked")+'</span>').join("")+'</div>'+nav("events");break;
 case "guide":content='<div class="tour-guide-heading"><span class="tour-arrow tour-highlight"><img src="./games/assets/gamebox/kenney/icons/Game%20Icons/White/2x/arrowLeft.png" alt=""></span><strong>Word Salad</strong><span class="tour-arrow next tour-highlight"><img src="./games/assets/gamebox/kenney/icons/Game%20Icons/White/2x/arrowLeft.png" alt=""></span></div><div class="tour-line tour-center">How to play</div><div class="tour-letters">'+["S","N","O","W","E","L","F","J","G","I","F","T","B","E","L","L"].map((v,i)=>'<span class="'+(i<4?'chosen':'')+'">'+v+'</span>').join("")+'</div><div class="tour-line tour-center">SNOW</div>';break;
 case "practice":content=bar("Choose how to play")+'<div class="tour-buttons">'+btn("Practice","tour-highlight")+btn("Event Attempt","tour-green tour-highlight")+'</div>';break;
 case "standings":content=bar("Overall standings")+'<div class="tour-podium" aria-hidden="true">'+[2,1,3].map(n=>'<div class="tour-mini-place" data-rank="'+n+'">'+window.ElfAvatar.celebration({...window.ElfAvatar.defaults(),outfitColor:n},n===1?exampleFlag:null,n)+'<strong>'+n+(n===1?"st":n===2?"nd":"rd")+'</strong></div>').join("")+'</div><div class="tour-line">'+ico("standings")+' Event leaderboards</div>'+nav("standings");break;
 case "profile":content=bar("Competitor profile")+'<div class="tour-avatar">'+elf()+'</div><div class="tour-buttons">'+btn("Change Name")+btn("Edit My Elf","tour-highlight")+'</div>'+nav("profile");break;
 case "team":content=bar("Edit My Elf")+'<div class="tour-team-visual"><div class="tour-team-nav">'+btn("Backdrop")+btn("Team Flag","tour-highlight")+'</div><div class="tour-avatar">'+elf(true)+'</div></div><div class="tour-buttons">'+btn("Create Team Flag")+btn("Find Team Flag")+'</div>';break;
 case "family":content=bar("Family Clubhouse")+'<div class="tour-buttons">'+btn("Manage Family","tour-highlight")+btn("Switch Competitor","tour-green tour-highlight")+'</div>'+nav("profile");break;
 case "install":content='<div class="tour-install"><img src="./icon-192.png?v=2" alt="Elflympics app icon"><strong>Elflympics</strong></div>';break;
 case "help":content=bar("Elflympics")+'<div class="tour-buttons">'+btn("How it works","tour-highlight")+btn(ico("settings")+" Settings","tour-highlight")+'</div><div class="tour-line tour-center">How to play · Sound</div>';break;
 }
 host.innerHTML=content;host.setAttribute("aria-label",kind==="install"?"Elflympics home-screen icon":"Illustrated example using Elflympics controls");
}
window.ElfIntroVisual=Object.freeze({render});
})();