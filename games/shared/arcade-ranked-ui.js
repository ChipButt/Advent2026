/* Scoped presentation only. No game state, scores, timers, proof, or message changes. */
(()=>{"use strict";
const game=document.documentElement.dataset.eaGame, map={
 "snowy-crossing":{hud:["#hud"],stat:[".hudStat"],featured:[".hudStat.gold"],move:[".move"],action:["[data-move=up]"],primary:["#start","#resume","#again"],secondary:["#sound"],danger:["#restart"],panel:[".overlay .panel"],dock:["#controls"],hide:["#hud>a","#pause",".overlay .kicker","#startOverlay .title",".overlay a[href='../']"]},
 "santa-invaders":{hud:[".hud"],stat:[".hudStat"],featured:[".hudStat:first-of-type"],move:["#moveLeft","#moveRight"],action:["#fire"],primary:["#primaryButton"],secondary:["#secondaryButton","#soundButton"],panel:[".menuCard"],dock:[".controls"],hide:[".hud>a","#menuButton",".homeLink",".menuCard .eyebrow"]},
 "christmas-dash":{hud:[".hud"],stat:[".hudscore",".hudgifts",".huddistance"],featured:[".hudscore"],move:[".duckControl"],action:[".jumpControl"],icon:["#pauseBtn"],primary:["#startBtn","#resumeBtn","#retryBtn"],secondary:["#soundBtn"],danger:["#restartBtn"],panel:[".overlay .menu"],hide:[".hud>a","#startOverlay .kicker","#startOverlay h1","#startOverlay .smallprint","#pauseOverlay .kicker"]},
 "fleet-battle":{hud:[".top-controls"],primary:["#start"],secondary:["#view","#retry","#sound","#random","#rotate","#closeResults"],caption:["#status","#ownCount","#enemyCount"],panel:["#results"],hide:["main>header"]},
 "word-tiles":{hud:[".scores"],stat:[".player-card",".match-info"],featured:["#p0"],primary:["#play"],secondary:["#undo","#mix","#exchange","#pass","#retry","#cancelBlank"],caption:["#status"],panel:["#blankDialog"],hide:["main>header",".ranked-settings>strong"]},
 "star-battle":{hud:[".stats"],stat:[".stats>span"],featured:["#time"],primary:["#star"],secondary:["#mark","#undo"],caption:["#status"],hide:["main>h1","main>header","#reset"]}
};
const roles={primary:1,secondary:1,danger:1,move:1,action:1,icon:1};
function activate(){const conf=map[game];if(!conf)return;document.documentElement.dataset.elfArcadeUi=game;
 for(const [role,selectors] of Object.entries(conf))for(const selector of selectors)document.querySelectorAll(selector).forEach(el=>{if(roles[role])el.dataset.eaControl=role;else if(role==="hide")el.setAttribute("data-ea-hidden","");else if(role==="featured")el.dataset.eaStat="featured";else if(role==="stat")el.dataset.eaStat="";else el.setAttribute("data-ea-"+role,"")});
}
function start(){if(new URLSearchParams(location.search).get("arcade")==="ranked")activate();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
window.addEventListener("message",e=>{if(e.source===parent&&e.data?.type==="elf-arcade-init"&&e.data.game===game&&e.data.challenge)activate()});
})();