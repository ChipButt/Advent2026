// Christmas Day closing ceremony. Injected inside the player runtime, after
// the village and guide bridges. Workshop preview never edits competition data.
(function installFinale(){
"use strict";
const cutoff=Date.parse("2026-12-25T00:30:00Z");
const isolated=conf.isolated===true&&location.hostname==="elflympics-workshop-2026.pages.dev";
const previewRequested=isolated&&new URLSearchParams(location.search).get("preview-ceremony")==="1";
if(workshop)return;
const awards=[
 ["dedication","Dedicated Competitor","24 events completed","🏅"],
 ["spirit","Spirit of Christmas","Gifts sent","🎁"],
 ["snowball","Snowball Champion","Successful snowball hits","❄️"],
 ["personal","Personal Awards Champion","Personal awards collected","🏆"]
];
const medalNames={3:"Bronze",2:"Silver",1:"Gold"};
const logo="./assets/elflympics-logo-approved.png";
const dialog=document.createElement("dialog");dialog.id="elfFinale";dialog.setAttribute("aria-label","Elflympics Closing Ceremony");
dialog.innerHTML='<div class="finale-shell"><header class="finale-header"><img src="'+logo+'" alt="Elflympics 2026"><strong>Closing Ceremony</strong><button class="finale-sound" type="button" aria-label="Enable ceremony sound" aria-pressed="false">🔇</button><button class="finale-close" type="button" aria-label="Close ceremony">×</button></header><main class="finale-main"><div class="finale-arena" aria-label="Elflympics celebration arena"><div class="finale-sky" aria-hidden="true"></div><div class="finale-fireworks" aria-hidden="true"></div><div class="finale-mountains" aria-hidden="true"></div><div class="finale-forest" aria-hidden="true"></div><div class="finale-snowfield" aria-hidden="true"></div><div class="finale-stage-lights" aria-hidden="true"></div><div class="finale-stage"><section class="elf-podium finale-podium" aria-label="Medal podium" data-paused="true"></section></div><div class="finale-crowd-scroll" aria-label="Competitor crowd"><div class="finale-crowd"></div></div></div><div class="finale-announcement"><div class="finale-card"><div class="finale-copy" aria-live="polite"></div><div class="finale-support"></div></div></div></main><footer class="finale-controls"><button type="button" class="finale-back">‹ Back</button><button type="button" class="finale-show-action" hidden aria-pressed="false">Pause</button><div class="finale-track"><i aria-hidden="true"></i><input class="finale-scrub" type="range" min="0" max="108.3" step="0.01" value="0" aria-label="Ceremony timeline"></div><span class="finale-counter"></span><button type="button" class="finale-next">Next ›</button></footer></div>';
document.body.append(dialog);
const style=document.createElement("style");style.textContent=`
#elfFinale{position:fixed;inset:0;margin:0!important;width:100%!important;max-width:none!important;height:100%;height:100dvh;max-height:none!important;padding:0!important;border:0!important;border-radius:0!important;color:#fff7e0;background:#0c243a;box-sizing:border-box;overflow:hidden;z-index:9999;font-family:inherit}
#elfFinale::backdrop{background:#071c24}#elfFinale [hidden]{display:none!important}
html.elf-finale-exclusive .app-shell{display:none!important}
html.elf-finale-exclusive .app-shell *,html.elf-finale-exclusive .app-shell *::before,html.elf-finale-exclusive .app-shell *::after{animation-play-state:paused!important;transition:none!important}
#elfFinale .crowd-elf:not(.is-cheering){animation:none!important}
#elfFinale .crowd-elf:not(.is-spotlight) img{filter:none!important}
#elfFinale.is-paused .crowd-elf{animation-play-state:paused!important}
#elfFinale .finale-shell{height:100%;max-width:680px;margin:auto;display:flex;flex-direction:column;box-sizing:border-box;background:#0b2335;overflow:hidden;position:relative;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
#elfFinale .finale-header{display:flex;align-items:center;gap:10px;padding:6px 12px;flex:none;background:#071b2b;color:#fff1c9}
#elfFinale .finale-header img{width:83px;height:36px;object-fit:contain}#elfFinale .finale-header strong{flex:1;font-size:19px;text-align:center;line-height:1.1}
#elfFinale button{font-family:inherit;cursor:pointer;border:0;border-radius:30px;min-height:42px;color:#fff4d5;background:#204354;font-weight:800;font-size:15px;padding:8px 15px}
#elfFinale button:disabled{opacity:.35;cursor:default}#elfFinale .finale-close{font-size:25px;padding:0;width:42px;min-width:42px;background:transparent}
#elfFinale .finale-sound{font-size:20px;width:40px;min-width:40px;padding:0;background:transparent}
#elfFinale .finale-main{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;text-align:center;position:relative;background:#0a2234}
#elfFinale .finale-arena{position:relative;flex:1 0 275px;min-height:275px;overflow:hidden;isolation:isolate;background:#1c4669}
#elfFinale .finale-sky{position:absolute;inset:0;background:radial-gradient(ellipse at 48% 37%,#76c0c967 0%,transparent 43%),radial-gradient(ellipse at 17% 22%,#a3e0c960 0,transparent 30%),linear-gradient(180deg,#07142e 0%,#15365a 43%,#487f98 77%,#a0c3cc 100%)}
#elfFinale .finale-sky:after{content:"";position:absolute;inset:0;background:radial-gradient(circle,#fff8cc 0 1px,transparent 1.6px) 15px 6px/57px 53px,radial-gradient(circle,#d8efff 0 .6px,transparent 1.3px) 12px 21px/31px 43px;opacity:.62}
#elfFinale .finale-mountains{position:absolute;inset:25% -5% 19%;background:linear-gradient(175deg,#baebfa,#416c8b 42%,#1d4669 100%);clip-path:polygon(0 60%,12% 21%,20% 51%,33% 5%,48% 53%,60% 15%,73% 55%,86% 9%,100% 56%,100% 100%,0 100%);opacity:.64}
#elfFinale .finale-forest{position:absolute;inset:35% 0 22%;pointer-events:none}
#elfFinale .finale-pine{position:absolute;bottom:var(--y);left:var(--x);width:var(--w);height:var(--h);background:linear-gradient(107deg,#1b5361 0 50%,#153c52 51%);clip-path:polygon(50% 0,67% 27%,59% 27%,81% 49%,70% 49%,95% 76%,58% 76%,58% 100%,42% 100%,42% 76%,5% 76%,30% 49%,19% 49%,41% 27%,33% 27%);opacity:.9}
#elfFinale .finale-pine:after{content:"";position:absolute;inset:0;background:#c5e8ed;clip-path:polygon(50% 0,65% 24%,53% 20%,47% 24%,38% 20%,34% 27%,43% 11%);opacity:.8}
#elfFinale .finale-snowfield{position:absolute;left:-12%;right:-12%;bottom:-3%;height:48%;border-radius:48% 48% 0 0 / 24% 24% 0 0;background:radial-gradient(ellipse at 50% 9%,#f8fcfc 0,#bddae4 42%,#698da4 100%);box-shadow:0 -3px 24px #c9f2fc40}
#elfFinale .finale-stage-lights{position:absolute;inset:0;background:conic-gradient(from 350deg at 0% 70%,transparent 0deg,#fff4b12e 25deg,transparent 41deg),conic-gradient(from 315deg at 100% 70%,transparent 0deg,#fff4b12b 21deg,transparent 35deg);pointer-events:none}
#elfFinale .finale-stage{position:absolute;left:0;right:0;top:16%;bottom:29%;display:flex;align-items:end;justify-content:center;z-index:2;pointer-events:none}
#elfFinale .finale-stage:before{position:absolute;content:"";width:82%;max-width:520px;height:20%;bottom:-4%;border-radius:50%;background:radial-gradient(ellipse,#284f6f65,#3b678780 49%,transparent 70%);z-index:-1}
#elfFinale .finale-podium{position:relative!important;z-index:2;width:min(76%,390px);max-width:100%;margin:0!important;min-height:0!important;border:0!important;padding:0!important;border-radius:0!important;overflow:visible!important;box-shadow:none!important;background:transparent!important;isolation:auto!important}
#elfFinale .finale-podium:before,#elfFinale .finale-podium:after,#elfFinale .elf-podium-spark,#elfFinale .elf-podium-title{display:none!important}
#elfFinale .finale-podium .elf-podium-stage{min-height:0!important;max-width:none!important;padding:0!important;gap:1px}
#elfFinale .finale-podium .elf-podium-place.is-revealing .elf-podium-figure{animation:finale-entrance .55s ease-out both}
@keyframes finale-entrance{from{opacity:0;transform:translateY(18px) scale(.85)}to{opacity:1;transform:translateY(0) scale(1)}}
#elfFinale .finale-podium .elf-podium-figure.is-spotlight .podium-elf-svg{filter:drop-shadow(0 0 6px #ffec9c)}
#elfFinale .finale-podium .elf-podium-figure figcaption{font-size:clamp(9px,2.5vw,13px);color:#fff6d5;text-shadow:0 1px 3px #0a2540,0 1px 4px #0a2540}
#elfFinale .finale-crowd-scroll{position:absolute;z-index:4;bottom:0;left:0;right:0;height:33%;display:flex;justify-content:safe center;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:#b1d3e3 #244961;overscroll-behavior-x:contain}
#elfFinale .finale-crowd{position:relative;flex:0 0 auto;width:max(100%,var(--crowd-width,100%));min-width:100%;height:100%;max-width:2500px}
#elfFinale .crowd-elf{position:absolute;left:var(--elf-left);bottom:var(--elf-bottom);height:var(--elf-height);width:auto;max-height:none;aspect-ratio:320/492;min-width:0;max-width:none;margin:0;display:flex;align-items:end;justify-content:center;translate:-50% 0;rotate:var(--elf-tilt,0deg);z-index:var(--elf-depth);transform-origin:50% 95%;animation:crowd-cheer 3.9s ease-in-out infinite;animation-delay:var(--delay)}
#elfFinale .crowd-elf img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 2px 1px #2340525c)}
#elfFinale .crowd-elf.is-spotlight img{filter:drop-shadow(0 0 5px #ffec9c) drop-shadow(0 2px 2px #785c1c)}
#elfFinale .crowd-elf.is-you:after{content:"YOU";position:absolute;top:4%;left:50%;transform:translate(-50%,-45%);font-size:8px;color:#203a4f;background:#ffe5a2;padding:1px 4px;border-radius:7px;font-weight:900;white-space:nowrap;line-height:1.2}
#elfFinale .finale-fireworks{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
#elfFinale .finale-fireworks canvas{display:block;width:100%;height:100%;pointer-events:none}
#elfFinale .finale-fireworks:not([data-active]){display:none}
#elfFinale .finale-main.is-fireworks{overflow:hidden;isolation:isolate}
#elfFinale .finale-main.is-fireworks .finale-arena{flex:1 1 auto;min-height:0;background:#050e25}
#elfFinale .finale-main.is-fireworks .finale-sky{background:radial-gradient(ellipse at 25% 34%,#3d779445 0,transparent 43%),radial-gradient(ellipse at 79% 24%,#51778836 0,transparent 38%),linear-gradient(180deg,#030820 0%,#10243e 52%,#254e62 84%,#45697d 100%)}
#elfFinale .finale-main.is-fireworks .finale-sky:after{opacity:.88}
#elfFinale .finale-main.is-fireworks .finale-sky:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 15% 58%,#aaf7d4 0%,#69dbb824 18%,transparent 39%),radial-gradient(ellipse at 86% 48%,#7ee8fa77 0%,transparent 25%);opacity:.18;filter:blur(10px);transform:skewY(-7deg)}
#elfFinale .finale-main.is-fireworks .finale-mountains{inset:46% -5% 15%;opacity:.74;background:linear-gradient(166deg,#7097ac,#27445d 46%,#142e43 100%)}
#elfFinale .finale-main.is-fireworks .finale-forest{inset:57% 0 12%;opacity:.85}
#elfFinale .finale-main.is-fireworks .finale-snowfield{height:30%;background:radial-gradient(ellipse at 50% 1%,#dbeaf1 0,#8faec0 37%,#4c728c 100%);box-shadow:0 -4px 38px #9bcad34c}
#elfFinale .finale-main.is-fireworks .finale-stage-lights{opacity:.65}
#elfFinale .finale-main.is-fireworks .finale-stage{top:48%;bottom:17%}
#elfFinale .finale-main.is-fireworks .finale-podium{width:min(72%,380px)}
#elfFinale .finale-main.is-fireworks .finale-crowd-scroll{height:24%}
#elfFinale .finale-main.is-fireworks .finale-announcement{pointer-events:none;position:absolute;inset:0 0 auto;z-index:5;padding:9px 16px 22px;min-height:0;background:linear-gradient(180deg,#040a1dd9,#040a1d55 75%,transparent);box-shadow:none}
#elfFinale .finale-main.is-fireworks .finale-copy{animation:none}
#elfFinale .finale-main.is-fireworks .finale-eyebrow{font-size:9px;letter-spacing:.22em;color:#f6d79c;margin-bottom:1px}
#elfFinale .finale-main.is-fireworks h1{font-size:clamp(22px,6vw,32px);line-height:1.04;letter-spacing:.015em;text-shadow:0 1px 6px #000}
#elfFinale .finale-main.is-fireworks p{font-size:11px;color:#ddeaf3;margin:3px auto}
#elfFinale .finale-show-progress{height:2px;max-width:105px;margin:6px auto 0;border-radius:10px;overflow:hidden;background:#e9d1a244}
#elfFinale .finale-show-progress i{height:100%;width:0;display:block;background:#ffde94;will-change:width}
#elfFinale .finale-show-status{display:block;font-size:10px;line-height:1.15;color:#b5c9d7;margin:3px 0 0}
#elfFinale .finale-show-action{min-width:62px;padding:7px 10px;font-size:13px;white-space:nowrap;background:#15384d;border:1px solid #b9d4e066}

#elfFinale .finale-controls.is-fireworks .finale-next{min-width:78px;padding-inline:10px}
#elfFinale .finale-controls.is-fireworks{gap:6px;padding-inline:9px}
#elfFinale .finale-fireworks[data-fallback]{background:radial-gradient(ellipse at 22% 30%,#ffd88d77,transparent 15%),radial-gradient(ellipse at 73% 23%,#87dbff66,transparent 19%),radial-gradient(ellipse at 51% 45%,#fca4b344,transparent 17%)}
@media(max-height:640px){#elfFinale .finale-main.is-fireworks .finale-stage{top:47%;bottom:15%}#elfFinale .finale-main.is-fireworks .finale-podium{width:min(62%,295px)}#elfFinale .finale-main.is-fireworks .finale-announcement{padding-top:7px}}
@media(min-width:600px){#elfFinale .finale-main.is-fireworks .finale-podium{width:min(66%,390px)}#elfFinale .finale-main.is-fireworks .finale-stage{bottom:19%}}
#elfFinale .finale-announcement{position:relative;flex:0 0 auto;min-height:0;padding:12px 15px 8px;background:linear-gradient(180deg,#183a4f,#0a2335 60%);box-shadow:0 -4px 18px #17354a55}
#elfFinale .finale-copy,#elfFinale .finale-support{position:relative;z-index:1}
#elfFinale .finale-copy{animation:finale-in .4s ease both}
#elfFinale .finale-eyebrow{display:block;color:#ffe0a0;font-size:10px;letter-spacing:.15em;text-transform:uppercase;font-weight:850;margin-bottom:4px}
#elfFinale h1{font-size:clamp(23px,6vw,34px);line-height:1.05;color:#fff3cd;margin:1px 0 4px;text-shadow:0 2px 8px #0007;font-weight:850}
#elfFinale p{font-size:14px;line-height:1.3;margin:4px auto;max-width:39em;color:#fff3dc}
#elfFinale .finale-medal{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;font-size:18px;font-weight:900;box-shadow:0 2px 12px #0008,inset 0 0 0 3px #fff6;color:#42260d;margin:0 0 4px}
#elfFinale .medal-1{background:linear-gradient(140deg,#fff1aa,#e0a432)}#elfFinale .medal-2{background:linear-gradient(140deg,#f4f9ff,#a4b4c6)}#elfFinale .medal-3{background:linear-gradient(140deg,#ffd8a5,#b16a3a)}
#elfFinale .finale-names{display:flex;justify-content:center;flex-wrap:wrap;gap:2px 9px;margin:5px auto 0;font-size:18px;font-weight:850;overflow-wrap:anywhere;color:#fff1bf}
#elfFinale .finale-names span:not(:last-child):after{content:" ·";color:#c7dcea}
#elfFinale .finale-award-icon{font-size:34px;line-height:1}
#elfFinale .finale-stats{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 14px;margin:8px 0 0}
#elfFinale .finale-stat{display:grid;gap:2px;align-content:center;min-width:74px;max-width:140px;padding:0;overflow-wrap:anywhere}
#elfFinale .finale-stat strong{color:#ffdc90;font-size:clamp(18px,5vw,24px);line-height:1.05}#elfFinale .finale-stat small{color:#f7eedd;font-size:10px;line-height:1.2}
#elfFinale .finale-controls{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:#071b2b}
#elfFinale .finale-track{height:3px;flex:1;background:#e7d9bf30;border-radius:9px;overflow:hidden}#elfFinale .finale-track i{height:100%;display:block;background:linear-gradient(90deg,#c9943f,#ffdf8c);transition:width .35s}
#elfFinale .finale-counter{font-size:11px;color:#f0d6a1;white-space:nowrap}
#elfFinale .finale-next{background:linear-gradient(#ffe4a2,#cc9542);color:#33200d;min-width:90px}#elfFinale .finale-back{min-width:68px}

@keyframes crowd-cheer{0%,100%{transform:translateY(0) rotate(-1deg)}28%{transform:translateY(-2%) rotate(1.5deg)}34%{transform:translateY(-7%) rotate(-2deg)}41%,65%{transform:translateY(0) rotate(1deg)}}
@keyframes finale-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@media(max-height:640px){#elfFinale .finale-header img{width:65px;height:32px}#elfFinale .finale-header strong{font-size:17px}#elfFinale .finale-arena{min-height:230px;flex-basis:230px}#elfFinale .finale-announcement{padding:7px 10px 5px}#elfFinale h1{font-size:22px}#elfFinale p{font-size:12px}#elfFinale .finale-podium{width:min(66%,330px)}#elfFinale .finale-stat{min-width:65px}}
@media(min-width:600px){#elfFinale .finale-stage{top:18%;bottom:27%}#elfFinale .finale-podium{width:min(62%,410px)}#elfFinale .finale-crowd-scroll{height:31%}}
@media(prefers-reduced-motion:reduce){#elfFinale *,#elfFinale *::before,#elfFinale *::after{animation:none!important;transition:none!important}}

/* Special awards and personal totals are discrete celebration cards over
   the completed medal ceremony; the background is not another result card. */
#elfFinale .finale-main.is-popup{overflow:hidden}
#elfFinale .finale-main.is-popup .finale-announcement{position:absolute;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(5,20,34,.70);box-shadow:none;overflow:hidden}
#elfFinale .finale-main.is-popup .finale-card{width:min(100%,375px);max-height:100%;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;border-radius:25px;border:2px solid #d6b775;background:radial-gradient(ellipse at 50% 1%,#416573 0,transparent 55%),linear-gradient(155deg,#183b4c,#102a39 63%,#16313f);box-shadow:0 12px 45px #0009,inset 0 0 0 3px #efd08e19;position:relative;padding:22px 16px 17px;animation:finale-card-in .32s ease-out both}
#elfFinale .finale-main.is-popup .finale-card:before{content:"";position:absolute;top:0;left:25%;right:25%;height:3px;background:linear-gradient(90deg,transparent,#fff1ab,transparent);pointer-events:none}
#elfFinale .finale-main.is-popup .finale-eyebrow{font-size:11px;margin:5px 0 8px}
#elfFinale .finale-main.is-popup h1{font-size:clamp(23px,6.5vw,32px);margin-bottom:7px}
#elfFinale .finale-main.is-popup p{font-size:14px;line-height:1.35}
#elfFinale .finale-main.is-popup .finale-award-icon{font-size:53px;line-height:1.05;margin-bottom:8px;filter:drop-shadow(0 0 10px #fbd4817a)}
#elfFinale .finale-winners{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:15px 0 9px}
#elfFinale .finale-winner{display:grid;justify-items:center;align-content:start;gap:6px;min-width:80px;max-width:145px;flex:1 1 86px;padding:4px;overflow-wrap:anywhere}
#elfFinale .finale-winner img.competitor-avatar,#elfFinale .finale-player img.competitor-avatar{display:block;object-fit:contain;border-radius:50%;background:#d8eef1;border:3px solid #ecd09b;box-shadow:0 3px 8px #081d2a90}
#elfFinale .finale-winner img.competitor-avatar{width:76px!important;height:76px!important}
#elfFinale .finale-winner strong{font-size:15px;color:#fff1ce;line-height:1.2}
#elfFinale .finale-player{display:grid;place-items:center;margin:12px 0}
#elfFinale .finale-player img.competitor-avatar{width:90px!important;height:90px!important}
#elfFinale .finale-main.is-popup .finale-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 4px}
#elfFinale .finale-main.is-popup .finale-stat{max-width:none;min-height:64px;padding:8px 4px;border:1px solid #d6b77566;border-radius:12px;background:#ffffff0a;box-sizing:border-box}
#elfFinale .finale-main.is-popup .finale-stat:last-child{grid-column:1/-1}
#elfFinale .finale-main.is-popup .finale-stat strong{font-size:clamp(22px,6vw,28px)}
#elfFinale .finale-main.is-popup .finale-stat small{font-size:11px}
#elfFinale .finale-main.is-popup .finale-arena .crowd-elf{animation-play-state:paused!important}
#elfFinale .finale-popup-value{color:#ffdf90;font-size:31px!important;line-height:1.05!important;margin:10px 0 3px!important;font-weight:800}
#elfFinale .finale-popup-label{color:#fff1d3}
@keyframes finale-card-in{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(max-height:620px){#elfFinale .finale-main.is-popup .finale-card{padding:12px 13px 10px}#elfFinale .finale-player img.competitor-avatar{width:64px!important;height:64px!important}#elfFinale .finale-main.is-popup .finale-stat{min-height:47px;padding:5px 3px}#elfFinale .finale-main.is-popup .finale-award-icon{font-size:37px}#elfFinale .finale-winner img.competitor-avatar{width:62px!important;height:62px!important}}
@media(prefers-reduced-motion:reduce){#elfFinale .finale-main.is-popup .finale-card{animation:none!important}}
`;
style.textContent+=`
#elfFinale .finale-main.is-closing-popup .finale-announcement{inset:0;display:flex;align-items:center;justify-content:center;padding:14px;background:#03122555;pointer-events:auto;animation:finale-popup-fade .9s ease both}
#elfFinale .finale-main.is-closing-popup .finale-crowd-scroll .crowd-elf{animation-play-state:running!important}
#elfFinale .finale-main.is-closing-popup .finale-card{animation:finale-popup-fade .9s ease both}
#elfFinale .finale-main.is-finishing .finale-announcement{opacity:0;transition:opacity 1s;pointer-events:none}
#elfFinale .finale-controls.is-finishing{opacity:0;transition:opacity .35s;pointer-events:none}
#elfFinale .finale-ending{position:absolute;inset:0;display:grid;place-items:center;background:#000;color:#fff;z-index:99;opacity:0;pointer-events:none;text-align:center}
#elfFinale .finale-ending span{display:block;max-width:min(90vw,680px);font-family:inherit;font-weight:700;font-size:clamp(23px,5.3vw,42px);line-height:1.3;color:#fff;padding:22px;opacity:0;white-space:normal;text-wrap:balance}
#elfFinale .finale-ending.to-black{opacity:1;pointer-events:auto}
#elfFinale .finale-rebrand-logo{position:fixed;z-index:100;pointer-events:none;display:block;will-change:left,top,width,height,opacity}
#elfFinale .finale-rebrand-logo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
#elfFinale.is-returning{background:transparent!important;pointer-events:none}
#elfFinale.is-returning .finale-shell{visibility:hidden}
#elfFinale.is-returning::backdrop{opacity:0;background:transparent}
#elfFinale.is-returning .finale-ending{pointer-events:none}
@keyframes finale-popup-fade{from{opacity:0}to{opacity:1}}
`;
style.textContent+=`
#elfFinale .finale-main.is-sky-copy{overflow:hidden}
#elfFinale .finale-main.is-sky-copy .finale-arena{flex:1 1 auto;min-height:0}
#elfFinale .finale-main.is-sky-copy .finale-stage{top:39%;bottom:24%}
#elfFinale .finale-main.is-sky-copy .finale-crowd-scroll{height:28%}
#elfFinale .finale-main.is-sky-copy .finale-announcement{position:absolute;inset:4% 4% auto;z-index:7;background:none;box-shadow:none;text-align:center;padding:0;pointer-events:none}
#elfFinale .finale-main.is-sky-copy .finale-card{background:none;border:0;box-shadow:none;max-width:510px;margin:auto}
#elfFinale .finale-main.is-sky-copy .finale-eyebrow{font-size:11px;letter-spacing:.18em;color:#ffe5a7;text-shadow:0 1px 5px #061526}
#elfFinale .finale-main.is-sky-copy h1{font-size:clamp(28px,8vw,42px);line-height:1.08;color:#fff3cd;text-shadow:0 2px 8px #000,0 0 14px #d6b36966;margin:5px 0}
#elfFinale .finale-main.is-sky-copy p{font-size:clamp(13px,4vw,18px);color:#f5f7f5;text-shadow:0 1px 6px #031225,0 2px 4px #031225}
#elfFinale .finale-main.is-sky-copy .finale-names{font-size:clamp(18px,5.3vw,25px);color:#fff2bf;text-shadow:0 2px 6px #031225,0 0 9px #e3b35055;line-height:1.15;gap:3px 8px;margin-top:8px}
#elfFinale .finale-main.is-sky-copy .finale-medal{display:none}
@media(max-height:620px){#elfFinale .finale-main.is-sky-copy .finale-announcement{inset:2% 4% auto}#elfFinale .finale-main.is-sky-copy h1{font-size:25px}#elfFinale .finale-main.is-sky-copy .finale-names{font-size:16px;margin-top:4px}#elfFinale .finale-main.is-sky-copy p{font-size:12px;margin:2px auto}#elfFinale .finale-main.is-sky-copy .finale-stage{top:40%;bottom:23%}}
#elfFinale .finale-main.is-signature .finale-announcement,#elfFinale .finale-main.is-fireworks:not(.is-closing-popup) .finale-announcement{display:none!important}
#elfFinale .finale-copy,#elfFinale .finale-support,#elfFinale .finale-main.is-popup .finale-card,#elfFinale .finale-main.is-closing-popup .finale-announcement{animation:none!important}
#elfFinale .finale-controls{gap:14px;height:65px;min-height:65px;flex:0 0 65px;box-sizing:border-box;padding:10px 16px;background:linear-gradient(180deg,#153449,#091e2e);border-top:1px solid #8dabbb38;box-shadow:0 -4px 18px #03142030}
#elfFinale .finale-controls:not(.is-playing){justify-content:center}
#elfFinale .finale-controls.is-playing{position:relative;z-index:101;background:linear-gradient(180deg,#142d3be8,#071926f5);backdrop-filter:blur(9px);transition:opacity .35s ease,visibility 0s linear;opacity:1;visibility:visible}
#elfFinale .finale-controls.is-playing.is-hidden{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .35s ease,visibility 0s linear .35s}
#elfFinale .finale-controls.is-playing.is-finishing{opacity:0;pointer-events:none}
#elfFinale .finale-main .finale-arena{flex:1 1 auto;min-height:0}
#elfFinale .finale-main.is-popup .finale-card{max-height:100%}
#elfFinale.is-paused .crowd-elf,#elfFinale.is-paused .elf-podium *{animation-play-state:paused!important}
#elfFinale .finale-controls:not(.is-playing) .finale-track{display:none}
#elfFinale .finale-controls .finale-next{min-width:180px;min-height:44px;padding:9px 24px;border:1px solid #ffe4a2;background:linear-gradient(180deg,#ffe9b3,#d7a24b);box-shadow:0 3px 10px #0005;color:#36270f}
#elfFinale .finale-controls .finale-show-action{display:flex;align-items:center;justify-content:center;gap:7px;min-width:98px;min-height:42px;padding:8px 13px;border:1px solid #edd2947a;border-radius:24px;background:linear-gradient(160deg,#365669,#20394c);color:#fff3cf;font-size:14px;box-shadow:0 2px 7px #0004}
#elfFinale .finale-show-action::before{content:"";width:12px;height:12px;flex:none;box-sizing:border-box;border-left:4px solid currentColor;border-right:4px solid currentColor;border-radius:1px}
#elfFinale .finale-show-action[aria-pressed="true"]::before{border:0;background:currentColor;clip-path:polygon(20% 0,100% 50%,20% 100%);border-radius:0}
#elfFinale .finale-controls .finale-track{position:relative;height:44px;flex:1;min-width:44px;background:transparent;box-shadow:none;overflow:visible}
#elfFinale .finale-track::before,#elfFinale .finale-track i{position:absolute;top:50%;left:0;transform:translateY(-50%);height:5px;border-radius:9px;pointer-events:none}
#elfFinale .finale-track::before{content:"";width:100%;background:linear-gradient(90deg,#a1956a80 var(--watched,0%),#dce7ed25 var(--watched,0%))}
#elfFinale .finale-controls .finale-track i{background:linear-gradient(90deg,#d8a44f,#fff0bc);border-radius:9px;transition:none}
#elfFinale .finale-scrub{position:absolute;inset:0;appearance:none;-webkit-appearance:none;display:block;width:100%;min-width:0;height:44px;box-sizing:border-box;margin:0;padding:0;background:transparent;border:0;box-shadow:none;cursor:pointer;touch-action:none;outline:none}
#elfFinale .finale-scrub::-webkit-slider-runnable-track{height:5px;background:transparent;border:0}
#elfFinale .finale-scrub::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:16px;height:16px;border:1px solid #fff1cd;border-radius:50%;background:#ffdb8b;margin-top:-5.5px;box-shadow:0 1px 7px #0007}
#elfFinale .finale-scrub::-moz-range-track{height:5px;background:transparent;border:0}
#elfFinale .finale-scrub::-moz-range-thumb{width:14px;height:14px;border:1px solid #fff1cd;border-radius:50%;background:#ffdb8b;box-shadow:0 1px 7px #0007}
#elfFinale .finale-scrub:focus-visible{outline:2px solid #fff1a0;outline-offset:2px;border-radius:8px}
#elfFinale .finale-controls .finale-counter{font-variant-numeric:tabular-nums;font-size:11px;font-weight:650;color:#dbe4e9;min-width:64px;letter-spacing:.01em;text-align:right;display:block}
#elfFinale .finale-controls .finale-counter[hidden]{display:none!important}
#elfFinale .finale-controls button:focus-visible{outline:2px solid #fff1a0;outline-offset:3px}
@media(max-width:350px){#elfFinale .finale-controls{gap:9px;padding-inline:10px}#elfFinale .finale-controls .finale-show-action{min-width:88px;padding-inline:10px}}
#elfFinale .finale-controls button[hidden]{display:none!important}
#elfFinale .finale-next{min-width:132px}
#elfFinale .finale-main.is-popup .finale-card{overscroll-behavior:contain}
#elfFinale .finale-main.is-popup.is-celebrating .finale-announcement{align-items:flex-start;padding-top:clamp(64px,13dvh,112px);padding-bottom:12px;background:linear-gradient(180deg,rgba(5,20,34,.04) 0%,rgba(5,20,34,.12) 24%,rgba(5,20,34,.42) 48%,rgba(5,20,34,.58) 100%)}
@media(max-height:620px){#elfFinale .finale-main.is-popup.is-celebrating .finale-announcement{padding-top:52px;padding-bottom:8px}}
#elfFinale .finale-winners.is-dense{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px 6px}
#elfFinale .finale-winners.is-dense .finale-winner{min-width:0;max-width:none;padding:3px 1px}
#elfFinale .finale-winners.is-dense .finale-winner strong{font-size:clamp(11px,3.1vw,14px)}
`;
document.head.append(style);
const copy=dialog.querySelector(".finale-copy"),support=dialog.querySelector(".finale-support"),podium=dialog.querySelector(".finale-podium"),main=dialog.querySelector(".finale-main"),crowd=dialog.querySelector(".finale-crowd"),crowdScroll=dialog.querySelector(".finale-crowd-scroll"),forest=dialog.querySelector(".finale-forest"),fireworkLayer=dialog.querySelector(".finale-fireworks");
const next=dialog.querySelector(".finale-next"),back=dialog.querySelector(".finale-back"),close=dialog.querySelector(".finale-close"),track=dialog.querySelector(".finale-track"),counter=dialog.querySelector(".finale-counter"),showAction=dialog.querySelector(".finale-show-action"),controls=dialog.querySelector(".finale-controls"),scrub=dialog.querySelector(".finale-scrub");
const entry=document.createElement("button");entry.id="elfFinaleEntry";entry.type="button";entry.className="primary full";entry.hidden=true;
const entryHost=document.querySelector("#standingsView .workshop-standing-menu")||document.querySelector("#standingsView .wrap.content");entryHost?.prepend(entry);
// Only the isolated Workshop has a separate preview/replay choice.
const workshopButton=(id)=>{if(!isolated)return null;const b=document.createElement("button");b.id=id;b.type="button";b.className="secondary full";b.hidden=true;entry.after(b);return b};
const replayEntry=workshopButton("elfFinaleReplay"),freshEntry=workshopButton("elfFinaleFresh");
// Safari sometimes ends a real button tap without synthesising a click.
// Accept a stationary touch-pointer release, but leave scrolling, drag,
// keyboard activation and desktop clicks intact. Suppress only its paired
// native click so no gesture starts/stops the same show twice.
let lastFinaleTouch=-Infinity;
function bindFinalePress(button,handler){
 let press=null;
 button.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"&&e.isPrimary)press={id:e.pointerId,x:e.clientX,y:e.clientY};});
 button.addEventListener("pointercancel",()=>{press=null;});
 button.addEventListener("pointerup",e=>{
  const p=press;press=null;if(!p||e.pointerId!==p.id||button.disabled||button.hidden||Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)return;
  const rect=button.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
  lastFinaleTouch=performance.now();if(e.cancelable)e.preventDefault();handler(e);
 });
 button.onclick=e=>{if((e.detail||e.pointerType==="touch")&&performance.now()-lastFinaleTouch<750){e.preventDefault();return;}handler(e);};
}

let requestedReplay=false,closingCeremony=false,hallReplayRequested=false;
const hallMenuActive=()=>!!document.querySelector("#standingsView.elfington-hall-active");
let owner=null,payload=null,slides=[],index=0,loading=false,lastTry=0,previewOpened=false,autoPausedOwner=null,previouslyFocused=null,resumePoint=null,lastCheckpoint=-Infinity;
const exclusive=on=>document.documentElement.classList.toggle("elf-finale-exclusive",!!on);
const progressKey=id=>seenKey(id)+":progress-v2";
function readProgress(id){
 if(!id)return null;try{const v=JSON.parse(localStorage.getItem(progressKey(id))||"null");
 if(!v||v.v!==2||(isolated?typeof v.replay!=="boolean":v.replay!==seen(id))||!Number.isFinite(v.t)||!Number.isFinite(v.w)||!Number.isFinite(v.at)||Date.now()-v.at>86400000||Date.now()-v.at< -60000||v.t<2||v.t>=(v.replay?94.95:106.2)||v.w<v.t||v.w>(v.replay?94.95:106.2))return null;return v;}catch{return null}
}
function clearProgress(id){if(id)try{localStorage.removeItem(progressKey(id))}catch{};lastCheckpoint=-Infinity}
function writeProgress(force=false){
 if(hallReplayRequested||!showStarted||!owner||owner!==current()||dialog.classList.contains("is-returning")||showElapsed>=showReturnAt())return;
 if(!force&&Math.abs(showElapsed-lastCheckpoint)<1.5)return;
 lastCheckpoint=showElapsed;try{localStorage.setItem(progressKey(owner),JSON.stringify({v:2,t:Math.max(0,showElapsed),w:Math.max(showElapsed,watchedUntil),replay:showReplay,at:Date.now()}))}catch{}
}
const finalReady=()=>Date.now()>=cutoff;
const current=()=>state.session?.user?.id;
const seenKey=id=>(isolated?"elflympics-workshop-final-ceremony-v1:":"elflympics-final-ceremony-v1:")+id;
const seen=id=>{try{return localStorage.getItem(seenKey(id))==="complete"}catch{return false}};
const safeToOpen=id=>winterCurrent(id)&&introCompleteFor(state.session.user)&&!document.hidden&&!state.race&&!document.querySelector("dialog[open]")&&!awardPlaying&&!eventRewardVisual&&!dailyGiftVisual&&!officialStartBusy&&!pendingOfficialSaves&&!familyAuthPending&&!familyBusyFlag&&eventRewardMain();
// The historical Hall playback is read-only and has no personal awards or
// competition eligibility. Stale event-queue flags must not strand its button.
const safeHallReplay=id=>winterCurrent(id)&&hallMenuActive()&&state.view==="standings"&&!document.hidden&&!state.race&&!document.querySelector("dialog[open]");
const mark=()=>{if(owner&&current()===owner&&(isolated||finalReady())){try{localStorage.setItem(seenKey(owner),"complete")}catch{}}};
const title=(eyebrow,heading,body="")=>'<span class="finale-eyebrow">'+clean(eyebrow)+'</span><h1>'+clean(heading)+'</h1>'+(body?'<p>'+clean(body)+'</p>':'');
const names=rows=>'<div class="finale-names">'+rows.map(r=>'<span>'+clean(r.display_name)+'</span>').join("")+'</div>';
const portrait=r=>portraitMarkup(r.avatar_config,"",r.team_flag||null,null);
const points=r=>standingNumber(r.total_points_display,r.total_points);
const stat=(value,label)=>'<div class="finale-stat"><strong>'+clean(value)+'</strong><small>'+clean(label)+'</small></div>';
const ordinal=n=>{const k=Number(n);return k>0?k+([11,12,13].includes(k%100)?"th":({1:"st",2:"nd",3:"rd"}[k%10]||"th")):"Unranked"};
const makeSlides=d=>[
 {type:"intro"},
 ...[3,2,1].map(rank=>({type:"medal",rank})).filter(s=>d.medals.some(r=>Number(r.position)===s.rank)),
 ...awards.filter(a=>d.awards.some(r=>r.kind===a[0])).map(a=>({type:"award",award:a})),
 {type:"personal"},{type:"fireworks"},{type:"farewell"},{type:"signature"}
];
// The scenery is persistent: the same real elves remain in the arena as
// medals are awarded. Only the three physically represented podium elves
// per place leave the crowd (additional tied participants remain visible).
const avatarCache=new Map();
let crowdSignature="";
function buildScenery(){
 forest.replaceChildren();
 for(let i=0;i<18;i++){
  const p=document.createElement("i"),x=(i*37+2)%100;
  p.className="finale-pine";p.style.cssText="--x:"+x+"%;--y:"+(i%4)*7+"%;--w:"+(5+(i*3%7))+"%;--h:"+(35+(i*11%57))+"%";forest.append(p);
 }
 // Sky remains calm until the dedicated closing display.
}

// One finite, deterministic display. No network, scoring, or account work
// happens here. A single Canvas replaces the old perpetual DOM dot rings.
// Timing measured from the supplied 89.2 s recording (approximately 118 BPM).
const SHOW_AUDIO_END=89.2,SHOW_EVENTS=52.72108,SHOW_FAREWELL=77.633,SHOW_SIGNATURE=84.242,SHOW_TITLE_HIT=85.767,SHOW_BLACK=86.95,SHOW_AUDIO_FADE=86.55,SHOW_TEXT=90.0,SHOW_TEXT_OUT=93.8,SHOW_BUT=95.0,SHOW_BUT_OUT=98.3,SHOW_VILLAGE=99.0,SHOW_VILLAGE_OUT=102.9,SHOW_REBRAND=103.45,SHOW_RETURN=106.2,SHOW_DONE=108.3;
const EVENT_INTERVAL=1.0168,EVENT_FLIGHT=.33,TITLE_LAUNCH=.508,TITLE_HIT=SHOW_TITLE_HIT-SHOW_SIGNATURE;
let showReplay=false;const showReturnAt=()=>showReplay?94.95:SHOW_RETURN,showDoneAt=()=>showReplay?96.1:SHOW_DONE;
let showStarted=false,showPaused=false,showStarting=false,showElapsed=0,showOffset=0,showPerf=0,showFrame=null,showPlan=[],showHiddenPause=false;
let watchedUntil=0,controlsTimer=null,scrubbing=false,scrubWasPlaying=false,lastShowPaint=-Infinity;
// Thirty full visual paints per second retain smooth motion and audio-clock
// synchronization while halving canvas and DOM work on mobile high-refresh screens.
const SHOW_PAINT_INTERVAL=1000/30;
const CONTROL_IDLE=2600;
function hideControls(){clearTimeout(controlsTimer);controlsTimer=null;if(showStarted&&!showPaused&&!scrubbing)controls.classList.add("is-hidden")}
function revealControls(){
 if(!showStarted||dialog.classList.contains("is-returning"))return;
 controls.classList.remove("is-hidden");clearTimeout(controlsTimer);controlsTimer=null;
 if(!showPaused&&!scrubbing)controlsTimer=setTimeout(hideControls,CONTROL_IDLE);
}
function resetControls(){
 clearTimeout(controlsTimer);controlsTimer=null;controls.classList.remove("is-hidden");dialog.classList.remove("is-paused");watchedUntil=0;scrubbing=false;scrubWasPlaying=false;scrub.value="0";track.style.setProperty("--watched","0%");
}
dialog.addEventListener("pointerdown",revealControls,{passive:true});
dialog.addEventListener("keydown",revealControls);
controls.addEventListener("pointermove",e=>{if(e.pointerType==="mouse")revealControls()},{passive:true});
const clockText=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
const beat=t=>.35588+Math.round((t-.35588)/.5084)*.5084;
function makeShowPlan(items){
 const pre=items.filter(x=>!["fireworks","farewell","signature"].includes(x.type));
 const weights=pre.map(x=>x.type==="intro"?4.1:x.type==="medal"?(x.rank===1?6.65:x.rank===2?6.6:6.55):x.type==="award"?5.55:6.62);
 let a=0,sum=weights.reduce((x,y)=>x+y,0);
 const result=pre.map((x,i)=>{const start=i===0?0:beat(a/sum*SHOW_EVENTS);a+=weights[i];return {...x,start}});
 return [...result,{type:"fireworks",start:SHOW_EVENTS},{type:"farewell",start:SHOW_FAREWELL},{type:"signature",start:SHOW_SIGNATURE}];
}
// Reuse the four supplied recordings. Drive effects from the visual clock,
// never from a prerecorded soundscape or a wall-clock timer.
const soundButton=dialog.querySelector(".finale-sound");
const fwClipNames={launch:"cc0-launch",burst:"cc0-burst",aerial:"cc0-aerial",crackle:"cc0-crackle",finale:"cc0-finale"};
let fwAudio=null,fwAudioLoad=null,fwAudioMuted=false,fwAudioGain=null,fwFadeGain=null,fwAudioReady=false;
const fwBuffers={},fwSources=new Map();
function releaseAudioNodes(nodes){for(const n of nodes||[])try{n.disconnect?.()}catch{}}
// User supplied the stereo ceremony recording. Keep music independent
// from the short effects, and pause both when the display is paused.
let musicBuffer=null,musicLoad=null,musicSource=null,musicGain=null,musicOffset=0,musicStarted=0;
function musicPrepare(){
 if(!fwAudio||musicLoad)return;
 musicLoad=fetch("./assets/elflympics-ui/finale-audio/ceremony-music.m4a").then(r=>{if(!r.ok)throw Error("Unavailable");return r.arrayBuffer()}).then(b=>fwAudio.decodeAudioData(b)).then(b=>{musicBuffer=b;musicPlay();return b}).catch(()=>{musicLoad=null});
}
// Fade the complete mix (music and fireworks) on the same timeline as the
// black screen. Re-schedule on each resume without changing the mute state.
function scheduleMixFade(){
 if(!fwAudio||!fwFadeGain)return;
 const g=fwFadeGain.gain,now=fwAudio.currentTime,t=showElapsed;
 g.cancelScheduledValues(now);
 const start=Math.max(0,Math.min(1,(SHOW_AUDIO_END-t)/(SHOW_AUDIO_END-SHOW_AUDIO_FADE)));
 g.setValueAtTime(start,now);
 if(t<SHOW_AUDIO_FADE)g.setValueAtTime(1,now+SHOW_AUDIO_FADE-t);
 if(t<SHOW_AUDIO_END)g.linearRampToValueAtTime(0,now+SHOW_AUDIO_END-t);
}
function resetMixFade(){if(fwAudio&&fwFadeGain){const g=fwFadeGain.gain;g.cancelScheduledValues(fwAudio.currentTime);g.setValueAtTime(1,fwAudio.currentTime)}}
function musicPlay(){
 if(!showStarted||showPaused||!musicBuffer||musicSource||fwAudio?.state!=="running"||showElapsed>=SHOW_AUDIO_END||showElapsed>=musicBuffer.duration-.025||document.hidden||!dialog.open)return;
 try{
  const a=fwAudio.createBufferSource(),g=fwAudio.createGain(),now=fwAudio.currentTime;
  a.buffer=musicBuffer;a.loop=false;g.gain.setValueAtTime(.57,now);a.connect(g);g.connect(fwAudioGain);
  musicOffset=Math.min(showElapsed,musicBuffer.duration);musicStarted=now;musicSource=a;musicGain=g;
  a.onended=()=>{releaseAudioNodes([a,g]);if(musicSource===a){const played=Math.min(SHOW_AUDIO_END,musicOffset+Math.max(0,fwAudio.currentTime-musicStarted));musicSource=null;musicGain=null;showOffset=Math.max(showElapsed,played);showPerf=performance.now()}};
  a.start(0,musicOffset);
 }catch{musicSource=null;musicGain=null}
}
function musicPause(reset=false){
 if(musicSource){const a=musicSource,g=musicGain;musicSource=null;musicGain=null;a.onended=null;try{a.stop()}catch{}releaseAudioNodes([a,g])}
 if(reset)musicOffset=0;
}
function fwSoundUI(){const on=!fwAudioMuted&&fwAudio?.state==="running";soundButton.textContent=on?"🔊":"🔇";soundButton.setAttribute("aria-pressed",String(!!on));soundButton.setAttribute("aria-label",on?"Mute ceremony sound":"Enable ceremony sound");}
function fwAudioUnlock(){
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  if(!fwAudio){fwAudio=new C();fwAudioGain=fwAudio.createGain();fwFadeGain=fwAudio.createGain();fwAudioGain.gain.value=fwAudioMuted?0:.78;fwFadeGain.gain.value=1;fwAudioGain.connect(fwFadeGain);
   // Protect the output when the opening volley layers several real recordings.
   // The original soundtrack remains a separate, continuous source.
   if(typeof fwAudio.createDynamicsCompressor==="function"){const limiter=fwAudio.createDynamicsCompressor();limiter.threshold.value=-6;limiter.knee.value=8;limiter.ratio.value=4;limiter.attack.value=.005;limiter.release.value=.18;fwFadeGain.connect(limiter);limiter.connect(fwAudio.destination);}else fwFadeGain.connect(fwAudio.destination);
   fwAudio.onstatechange=()=>{fwSoundUI();if(fwAudio.state==="running")musicPlay()};}
  if(fwAudio.state!=="running")void fwAudio.resume().then(()=>{fwSoundUI();musicPlay()}).catch(()=>{});
  if(!fwAudioLoad)fwAudioLoad=Promise.all(Object.entries(fwClipNames).map(async ([key,name])=>{const response=await fetch("./assets/elflympics-ui/finale-audio/"+name+".mp3");if(!response.ok)throw Error("Unavailable");fwBuffers[key]=await fwAudio.decodeAudioData(await response.arrayBuffer());})).then(()=>{fwAudioReady=true}).catch(()=>{fwAudioLoad=null});
  musicPrepare();musicPlay();fwSoundUI();
 }catch{}
}
function fwSilence(){for(const [node,nodes] of fwSources){node.onended=null;try{node.stop()}catch{}releaseAudioNodes(nodes)}fwSources.clear()}
function fwSound(key,x=.5,volume=.4,rate=1){
 if(fwRebuilding||fwAudioMuted||!fwAudioReady||fwAudio?.state!=="running"||showPaused||showElapsed>=SHOW_AUDIO_END||document.hidden||!dialog.open)return;
 try{const a=fwAudio.createBufferSource(),g=fwAudio.createGain();a.buffer=fwBuffers[key];a.playbackRate.value=rate;g.gain.value=volume;a.connect(g);
  const nodes=[a,g];
  if(fwAudio.createStereoPanner){const pan=fwAudio.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,(x-.5)*1.6));g.connect(pan);pan.connect(fwAudioGain);nodes.push(pan)}else g.connect(fwAudioGain);
  fwSources.set(a,nodes);a.onended=()=>{fwSources.delete(a);releaseAudioNodes(nodes)};a.start();
 }catch{}
}
dialog.addEventListener("pointerdown",e=>{if(e.target!==soundButton)fwAudioUnlock()},{passive:true});
dialog.addEventListener("keydown",e=>{if(e.target!==soundButton)fwAudioUnlock()});
bindFinalePress(soundButton,()=>{fwAudioMuted=!fwAudioMuted&&fwAudio?.state==="running";if(fwAudioGain)fwAudioGain.gain.value=fwAudioMuted?0:.78;if(fwAudioMuted)fwSilence();else fwAudioUnlock();fwSoundUI()});
let fwFestivalSoundCue=0;
const eventSounds=[];
for(let i=0;i<24;i++)eventSounds.push([i*EVENT_INTERVAL,"launch",i],[i*EVENT_INTERVAL+EVENT_FLIGHT,"burst",i]);
const titleSounds=[[TITLE_LAUNCH,"title-launch"],[TITLE_HIT,"title-burst"]];
function fwFestivalAudio(){
 const cues=fwMode==="signature"?titleSounds:eventSounds;
 while(fwFestivalSoundCue<cues.length&&cues[fwFestivalSoundCue][0]<=fwTime){
  const [at,kind,i=0]=cues[fwFestivalSoundCue++];
  if(fwTime-at>.32)continue;
  if(kind==="launch"){fwSound("launch",i%2?.66:.34,.32,1.12)}
  else if(kind==="burst"){fwSound("burst",i%2?.66:.34,.58);fwSound("crackle",i%2?.66:.34,.21)}
  else if(kind==="title-launch"){fwSound("launch",.18,.42);fwSound("launch",.82,.36)}
  else{fwSound("finale",.5,.88);fwSound("aerial",.75,.33);fwSound("crackle",.5,.26)}
 }
}
const festivalNames=["Cookie Creation","Jigsaw","Frostpeak Downhill","Word Salad","Snowball Defence","Santa’s Syrup Sort","Snowy Sweets","Workshop Watch","North Pole Dash","Ice Links","Snowball Knockdown","Festive Blocks","Santa’s Sorting Shift","FourFold","Snowy Crossing","Santa’s Arrow Escape","Ice Breaker","Snow Vacuum","Bauble Burst","Santa’s Letter Sort","Chimney Drop-In","Santa’s Present Stack","Shifting Maze","Christmas Village Hunt"];
// Distinct line-art silhouettes: cookie, jigsaw, downhill, letter tiles,
// shield, syrup bottles, wrapped sweet, stopwatch/present, boot, linked ice,
// targets, block stack, parcels, four groups, crossing, arrow escape,
// cracked ice, vacuum, bauble, envelope, chimney, gifts, maze, village hunt.
const festivalGlyphs=[
 ["M80 17a63 63 0 1 0 0 126 63 63 0 1 0 0-126Z","M52 48h1m32-10h1m27 30h1M43 84h1m36-8h1m24 31h1m-48 17h1"],
 ["M28 29h36c-8-23 25-23 18 0h49v38c-24-8-24 25 0 18v46H86c8-24-25-24-18 0H28V86c23 8 23-25 0-18Z"],
 ["M11 112 56 34 81 78 105 46 149 112M43 58l13 14 11-14M93 67l12 13 8-10","M35 128q41 13 84-13"],
 ["M31 28h98v104H31Z","M53 109 80 47l27 62M65 85h30"],
 ["M80 18 135 39v48q-6 36-55 55Q31 123 25 87V39Z","M80 52a24 24 0 1 0 0 48 24 24 0 1 0 0-48Z"],
 ["M64 17h32v26l18 23v76H46V66l18-23ZM64 28h32","M80 76q-25 29-15 39 15 15 30 0 10-10-15-39Z"],
 ["M52 58q28-34 56 0v44q-28 34-56 0ZM52 62 12 43l12 37-12 37 40-19m56-36 40-19-12 37 12 37-40-19","M64 65q33 12 0 30"],
 ["M80 26a54 54 0 1 0 0 108 54 54 0 1 0 0-108ZM68 13h24M80 13v13","M80 49v31l25 15M80 34v9M80 118v8M34 80h9M117 80h9"],
 ["M25 31h42v47l41 21q28 2 34 21v17H20v-28l5-20Z","M17 149h129M42 48h25M42 61h25"],
 ["M79 80c-20-28-51-40-63-12-19 48 25 70 63 12 38-58 82-36 63 12-12 28-43 16-63-12Z","M79 80l18-23M79 80l-18 23"],
 ["M80 18a55 55 0 1 0 0 110 55 55 0 1 0 0-110ZM58 128l-10 17m54-17 10 17","M80 42a31 31 0 1 0 0 62 31 31 0 1 0 0-62ZM80 63a10 10 0 1 0 0 20 10 10 0 1 0 0-20Z"],
 ["M18 64h42V22h40v42h42v40h-42v40H60v-40H18Z","M60 64h40v40H60ZM60 64v40M100 64v40"],
 ["M32 40 80 18 128 40v83l-48 22-48-22ZM32 40l48 22 48-22M80 62v83","M49 92h21m-8-9 8 9-8 9M92 77h20"],
 ["M21 21h118v118H21Z","M80 21v118M21 80h118"],
 ["M20 41h120v78H20Z","M80 131V29m-22 22 22-22 22 22M44 80h15m42 0h15"],
 ["M26 22h76v40h-43v36h43v40H26Z","M58 80h84m-21-21 21 21-21 21"],
 ["M17 35 138 22 147 121 27 143Z","M78 29l-6 31 27 20-26 24 10 30M72 60 32 69M99 80l43-22M73 104l-43 19"],
 ["M29 141h49v-19H46V64Q46 25 80 25q32 0 32 35v18H88v55h50V78h-26M46 122h32","M114 99a12 12 0 1 0 0 24 12 12 0 1 0 0-24Z"],
 ["M66 18h28v15H66ZM80 18V9M80 33a53 53 0 1 0 0 106 53 53 0 1 0 0-106Z","M35 77q45 24 90 0M46 111q34-13 68 0"],
 ["M15 45h130v86H15ZM15 45l65 56 65-56M15 131l47-47m83 47L98 84"],
 ["M26 60h108v83H26ZM15 60h130V44H15ZM58 60v83m44-83v83M26 103h108","M80 13v31m-16-16 16 16 16-16"],
 ["M27 100h106v45H27ZM44 58h72v42H44ZM57 24h46v34H57Z","M80 24v121M70 24q-19-28-27-9-3 13 27 9m10 0q21-28 29-9 3 13-29 9"],
 ["M16 16h128v128H16V49h96v30H46v34h98M48 16v33M112 79v34M80 49V16M79 113v31","M16 65v30M144 35v30"],
 ["M16 66 80 20 144 66H16ZM27 66v73h106V66M50 139v-43h29v43","M108 87a14 14 0 1 0 0 28 14 14 0 1 0 0-28Zm10 25 12 15"]
];
const festivalColors=[
 ["#ffd088","#fff3cf"],["#db9fff","#a7e9ff"],["#a8ecff","#ffffff"],["#ffbc72","#ff92b2"],
 ["#a7f2ff","#d6f9ff"],["#ffc273","#ffecba"],["#ff91c8","#c3adff"],["#fff0a3","#9ef6df"],
 ["#a1f6a1","#f9ec9c"],["#86dfff","#d7fcff"],["#ffb4b5","#e5f9ff"],["#c0afff","#fbd47d"],
 ["#ffa886","#ffe7a8"],["#bca7ff","#a2ffe1"],["#a7e9ff","#e7f5c0"],["#ffab81","#b7f4ff"],
 ["#83e5ff","#e7f9ff"],["#c5d7ff","#f5ffc7"],["#ff94bd","#ffd385"],["#ffdfac","#a6efd4"],
 ["#ef9c83","#ffedcf"],["#a4f5c2","#ffb8b9"],["#d1acff","#fff0a3"],["#f4c17b","#baf3db"]
];
const festivalTargets=festivalGlyphs.map((paths,n)=>{
 const src=document.createElement("canvas");src.width=160;src.height=160;const c=src.getContext("2d",{willReadFrequently:true});
 c.lineCap="round";c.lineJoin="round";c.lineWidth=7;c.strokeStyle=festivalColors[n][0];c.stroke(new Path2D(paths[0]));
 if(paths[1]){c.strokeStyle=festivalColors[n][1];c.lineWidth=7;c.stroke(new Path2D(paths[1]));}
 const a=c.getImageData(0,0,160,160).data,pts=[];
 for(let y=3;y<157;y+=4)for(let x=3;x<157;x+=4){const k=(y*160+x)*4;if(a[k+3]<110)continue;pts.push({x:(x-80)/160,y:(y-80)/160,color:"rgb("+[a[k],a[k+1],a[k+2]].join(",")+")",edge:true,phase:(x*13+y*7)%37});}
 return pts;
});
const festivalAtlasReady=festivalTargets.length===24&&festivalTargets.every(p=>p.length>25);
let titleTargets=null;
function festivalTitle(){
 if(titleTargets)return titleTargets;
 const c=document.createElement("canvas");c.width=960;c.height=182;const ctx=c.getContext("2d",{willReadFrequently:true});
 const word="Elflympics";ctx.font="bold 138px Arial,sans-serif";ctx.textBaseline="middle";ctx.textAlign="left";ctx.fillStyle="#fff";
 const widths=[...word].map(x=>ctx.measureText(x).width),total=widths.reduce((a,b)=>a+b,0);let left=(960-total)/2;
 titleTargets=[];
 for(let i=0;i<word.length;i++){
  ctx.clearRect(0,0,960,182);ctx.fillText(word[i],left,92);
  const a=ctx.getImageData(0,0,960,182).data,center=left+widths[i]/2;
  for(let y=6;y<176;y+=6)for(let x=Math.max(6,Math.floor(left)-6);x<Math.min(954,left+widths[i]+6);x+=6){
   const k=(y*960+x)*4+3;if(a[k]<160)continue;
   const edge=[k-24,k+24,k-23040,k+23040].some(j=>a[j]<100);
   if(!edge&&(x+y)%3===0)continue;
   titleTargets.push({x:(x-center)/960,y:(y-92)/960,origin:(center-480)/960,color:(i%3===0?"#fff5d1":i%3===1?"#ffc66a":"#ffd98e"),edge,phase:(x*13+y*7)%37});
  }
  left+=widths[i];
 }
 return titleTargets;
}
let fwAmbient=false,ambientCue=0,fwMode="events";
const ambientPositions=[[.16,.25],[.82,.22],[.51,.25],[.29,.30],[.72,.28],[.12,.35],[.88,.30]];
// Broad, staggered first-place volley followed by changing effects. The upper
// sky remains clear of the award card; standard shells end before the event show.
const celebrationCues=[
 {at:0,x:.18,y:.28,kind:"brocade",palette:"gold",size:1.02,flight:.56,startX:.045},
 {at:.10,x:.82,y:.23,kind:"pistil",palette:"violet",size:.94,flight:.61,startX:.955},
 {at:.22,x:.28,y:.43,kind:"palm",palette:"copper",size:.80,flight:.47,startX:.08},
 {at:.35,x:.74,y:.43,kind:"ring",palette:"ice",size:.78,flight:.55,startX:.92},
 {at:.93,x:.51,y:.15,kind:"peony",palette:"emerald",size:.87,flight:.62,startX:.50},
 ...Array.from({length:22},(_,i)=>{
  const types=["willow","peony","ring","crossette","brocade","pistil","palm","strobe","chrysanthemum","ring","crossette"];
  const colors=["gold","ice","ruby","emerald","copper","violet","gold","silver","aqua","ruby","violet"];
  const xs=[.22,.79,.35,.68,.14,.84,.49,.25,.75,.13,.85],x=xs[i%xs.length];
  const y=i<3?[.36,.23,.40][i]:[.115,.17,.105,.13,.093,.155][i%6];
  return {at:2.20+i*1.56+[0,.11,-.12,.24][i%4],x,y,kind:types[i%types.length],palette:colors[i%colors.length],
   size:[.94,.78,.91,.73,1.10,.88,.65,.80][i%8],flight:[.67,.80,.53,.59,.74][i%5],startX:Math.max(.04,Math.min(.96,x+(i%2?.16:-.16)))};
 }),
 // An occasional second shell creates staggered layers rather than a metronome.
 ...[{at:7.8,x:.82,y:.12,kind:"peony",palette:"ruby",size:.70,flight:.58,startX:.95},
 {at:13.4,x:.19,y:.115,kind:"pistil",palette:"aqua",size:.86,flight:.56,startX:.05},
 {at:19.5,x:.70,y:.13,kind:"palm",palette:"gold",size:.80,flight:.50,startX:.88},
 {at:25.7,x:.27,y:.105,kind:"ring",palette:"violet",size:.78,flight:.60,startX:.10},
 {at:30.8,x:.76,y:.12,kind:"strobe",palette:"silver",size:.84,flight:.58,startX:.93}]
].sort((a,b)=>a.at-b.at);
const celebrationStart=()=>showPlan.find(s=>s.type==="medal"&&s.rank===1)?.start;
function festivalSpark(c,pt,x,y,scale,p,alpha,signature=false){
 const life=signature?3.5:1.04,age=Math.max(0,p),grow=1-Math.pow(1-Math.min(1,age/(signature?.78:.27)),3);
 const drift=Math.max(0,age-(signature?1.02:.62)),dx=pt.x*scale,dy=pt.y*scale;
 const wobble=Math.sin(pt.phase*4.3+age*11)*.6,px=x+dx*grow+drift*dx*.056+wobble,py=y+dy*grow+drift*drift*(signature?5:7);
 const fadeStart=signature?.75:.66,fade=Math.max(0,1-Math.max(0,age-fadeStart)/(life-fadeStart)),flicker=.78+.22*Math.sin(pt.phase*2.2+age*28);
 const rad=Math.max(.85,Math.min(1.9,scale/145))*(pt.edge?1.15:.85);
 const tail=signature?(.29*(1-grow)+.19+drift*.06):((1-grow)*.28+.07+drift*.025);
 c.strokeStyle=pt.color;c.lineCap="round";c.globalAlpha=alpha*fade*flicker*.21;c.lineWidth=rad*3;c.beginPath();c.moveTo(px-dx*tail,py-dy*tail-drift*1.2);c.lineTo(px,py);c.stroke();
 c.globalAlpha=alpha*fade*flicker*.90;c.lineWidth=rad*.75;c.beginPath();c.moveTo(px-dx*tail,py-dy*tail);c.lineTo(px,py);c.stroke();
 c.fillStyle="#fff7df";c.globalAlpha=alpha*fade*flicker;c.beginPath();c.arc(px,py,rad*.55,0,Math.PI*2);c.fill();
}
function eventGlyphSpark(c,pt,x,y,scale,age){
 if(age<0||age>1.12)return;
 const dx=pt.x*scale,dy=pt.y*scale,seed=pt.phase;
 const point=t=>{
  const expand=1-Math.pow(1-Math.min(1,t/.26),3),fall=Math.max(0,t-.58);
  return [x+dx*expand+dx*fall*.12+Math.sin(seed*4.1+t*7)*fall*4,y+dy*expand+scale*(.13*fall+.5*fall*fall)*( .75+(seed%7)*.08)];
 };
 const [px,py]=point(age),[tx,ty]=point(Math.max(0,age-.075));
 const fade=Math.max(0,1-Math.max(0,age-.65)/.47)*Math.min(1,age*12),twinkle=.72+.28*Math.sin(seed*2.7+age*23);
 const rad=Math.max(.8,Math.min(1.8,scale/155));
 c.lineCap="round";c.strokeStyle=pt.color;c.globalAlpha=fade*twinkle*.25;c.lineWidth=rad*3.1;c.beginPath();c.moveTo(tx,ty);c.lineTo(px,py);c.stroke();
 c.globalAlpha=fade*twinkle*.95;c.lineWidth=rad*.9;c.beginPath();c.moveTo(tx,ty);c.lineTo(px,py);c.stroke();
 c.fillStyle="#fff6dd";c.globalAlpha=fade*twinkle;c.beginPath();c.arc(px,py,rad*.56,0,Math.PI*2);c.fill();
}
function eventFallout(c,index,x,y,scale,age){
 if(age<0||age>1.85||fwMotion?.matches)return 0;
 let drawn=0;
 for(let n=0;n<52;n++){
  const angle=(n*2.399963+index*.83),speed=scale*(.26+((n*17+index*7)%29)/100),life=1.05+((n*13+index)%17)*.05;
  if(age>life)continue;
  const point=t=>{const distance=speed*(1-Math.exp(-t*2.6)),gravity=scale*.24*t*t;return [x+Math.cos(angle)*distance,y+Math.sin(angle)*distance+gravity]};
  const [px,py]=point(age),[tx,ty]=point(Math.max(0,age-.13));
  const glow=Math.min(1,age*18)*Math.pow(Math.max(0,1-age/life),.8)*(.68+.32*Math.sin(age*27+n*1.9));
  if(glow<.025)continue;
  c.lineCap="round";c.strokeStyle=age>.8?"#e69b46":festivalColors[index][n%2];c.globalAlpha=glow*.25;c.lineWidth=3;c.beginPath();c.moveTo(tx,ty);c.lineTo(px,py);c.stroke();
  c.globalAlpha=glow*.8;c.lineWidth=.9;c.beginPath();c.moveTo(tx,ty);c.lineTo(px,py);c.stroke();c.fillStyle="#fff5d9";c.beginPath();c.arc(px,py,.65,0,Math.PI*2);c.fill();drawn++;
 }
 return drawn;
}
function festivalRocket(c,root,x,y,phase,flight){
 const k=Math.max(0,Math.min(1,phase/flight)),from=fwH*.77;
 const point=u=>[root+(x-root)*u,from+(y-from)*(1-Math.pow(1-u,1.28))];
 const head=point(k);for(let j=10;j>=1;j--){const a=point(Math.max(0,k-j*.022)),b=point(Math.max(0,k-(j-1)*.022));c.strokeStyle=j>4?"#f6a65a":"#fff2ca";c.globalAlpha=.72*(1-j/11);c.lineWidth=1.2+2.1*(1-j/11);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 c.fillStyle="#fff9ec";c.globalAlpha=1;c.beginPath();c.arc(...head,2.2,0,Math.PI*2);c.fill();
}
function festivalFlash(c,x,y,p,size){
 if(p<0||p>.28)return;const r=size*(.18+p*.55),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"#fffbe9");g.addColorStop(.23,"#ffe0a3");g.addColorStop(1,"transparent");c.globalAlpha=.22*(1-p/.28);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function festivalDraw(c){
 if(fwAmbient)return;
 fireworkLayer.dataset.atlasReady=String(festivalAtlasReady);
 const time=fwTime;
 if(fwMode==="events"){
  const current=Math.min(23,Math.floor(time/EVENT_INTERVAL)),side=Math.min(fwW*.66,fwH*.34);
  fireworkLayer.dataset.iconIndex=String(current+1);
  fireworkLayer.dataset.iconSide=current%2?"right":"left";
  // Exactly one rising shell at a time, a single central flash, then
  // the outline's stars and independent amber fallout from that origin.
  let rockets=0,fallout=0;
  for(let idx=Math.max(0,current-2);idx<=current;idx++){
   const phase=time-idx*EVENT_INTERVAL,x=fwW*(idx%2?.59:.41),y=fwH*(idx%2?.27:.30),p=phase-EVENT_FLIGHT;
   if(fwMotion?.matches&&idx!==current)continue;
   if(p<0&&!fwMotion?.matches){festivalRocket(c,fwW*(idx%2?.88:.12),x,y,phase,EVENT_FLIGHT);rockets++;continue}
   const age=fwMotion?.matches ? .48 : Math.max(0,p);
   fallout+=eventFallout(c,idx,x,y,side,age);
   if(age>1.12)continue;
   festivalFlash(c,x,y,age,side*.85);
   for(const pt of festivalTargets[idx])eventGlyphSpark(c,pt,x,y,side,age);
  }
  fireworkLayer.dataset.activeRockets=String(rockets);fireworkLayer.dataset.falloutCount=String(fallout);
 }else if(fwMode==="signature"){
  delete fireworkLayer.dataset.iconIndex;delete fireworkLayer.dataset.iconSide;delete fireworkLayer.dataset.activeRockets;delete fireworkLayer.dataset.falloutCount;
  const p=time-TITLE_HIT,scale=Math.min(fwW*1.18,fwH*1.5),y=fwH*.29,pts=festivalTitle();
  if(time<TITLE_LAUNCH)return;
  if(p<0&&!fwMotion?.matches){for(const x of [...new Set(pts.map(pt=>pt.origin))]){const tx=fwW*.5+x*scale;festivalRocket(c,fwW*.5+x*scale*.72,tx,y,time-TITLE_LAUNCH,TITLE_HIT-TITLE_LAUNCH)}return}
  const age=fwMotion?.matches?1.02:Math.max(0,p),alpha=Math.min(1,age*8,Math.max(0,(3.6-age)/.8));fireworkLayer.dataset.word="Elflympics";
  for(const [letter,x] of [...new Set(pts.map(pt=>pt.origin))].entries()){
   const cx=fwW*.5+x*scale;festivalFlash(c,cx,y,age,scale*.12);
   // A letter is made by a cluster of burning stars, surrounded by real
   // ballistic-looking gold and white embers. Their tails persist and fall.
   for(let i=0;i<18;i++){
    const a=i*Math.PI*2/18+letter*.91,velocity=(.052+((i*13+letter*7)%9)*.008)*scale;
    const q=Math.max(0,age),drag=1-Math.exp(-q*1.25),prev=1-Math.exp(-Math.max(0,q-.16)*1.25);
    const px=cx+Math.cos(a)*velocity*drag*2.3,py=y+Math.sin(a)*velocity*drag*2.3+q*q*7;
    const tx=cx+Math.cos(a)*velocity*prev*2.3,ty=y+Math.sin(a)*velocity*prev*2.3+Math.max(0,q-.16)**2*7;
    const glow=Math.max(0,1-q/2.5)*(.72+.28*Math.sin(i*1.9+q*19));
    c.lineCap="round";c.strokeStyle=i%3===0?"#fff3c2":"#f5a945";c.globalAlpha=glow*.25;c.lineWidth=3;c.beginPath();c.moveTo(tx,ty);c.lineTo(px,py);c.stroke();
    c.globalAlpha=glow*.78;c.lineWidth=.8;c.beginPath();c.moveTo(tx,ty);c.lineTo(px,py);c.stroke();c.fillStyle="#fff9e7";c.beginPath();c.arc(px,py,.65,0,Math.PI*2);c.fill();
   }
  }
  for(const pt of pts)festivalSpark(c,pt,fwW*.5+pt.origin*scale,y,scale,age,alpha,true);
 }
}
const fireworksCues=[
 [28.5,.12,.36,"willow","gold",.65],[28.5,.88,.36,"willow","gold",.65],
 [30.8,.12,.42,"chrysanthemum","ice",.68],[30.8,.88,.42,"chrysanthemum","ruby",.68],
 [33.5,.22,.43,"willow","gold",.82],[33.5,.78,.43,"willow","gold",.82]
];
const fireworksPalettes={
 gold:["#ffe6a3","#ffc35a","#fff5d7","#f2a843"],
 ice:["#d9feff","#86dfff","#e5f4ff","#acd0ff"],
 ruby:["#ff9eaf","#ff6578","#ffe5db","#ffbd7e"],
 aurora:["#dbbaff","#95b8ff","#f7dfff","#e4faff"],
 emerald:["#acffbe","#35ef84","#edfff0","#54ffac"],
 violet:["#e1b8ff","#b16dff","#f5c3ff","#8d91ff"],
 copper:["#ffd496","#ff9e48","#fff0bd","#f58039"],
 silver:["#ffffff","#d5edff","#f4f6ff","#b4d0f0"],
 aqua:["#7cfff0","#32d9ec","#e2fffa","#9df8ec"]
};
const fwCanvas=document.createElement("canvas");
fwCanvas.setAttribute("aria-hidden","true");fireworkLayer.append(fwCanvas);
let fwCtx=null;try{fwCtx=fwCanvas.getContext("2d",{alpha:true})}catch{}
const fwMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
let fwFrame=null,fwRunning=false,fwPaused=false,fwFinished=false,fwStatic=false,fwLast=0,fwTime=0,fwCue=0,fwSeed=10524,fwW=0,fwH=0,fwScale=1,fwDpr=1,fwUiAt=-1;
let fwRockets=[],fwParticles=[],fwBlooms=[],fwRebuilding=false,fwBurstKinds=new Set();
const fwRand=()=>{fwSeed=(Math.imul(fwSeed,1664525)+1013904223)>>>0;return fwSeed/4294967296};
const fwPick=a=>a[Math.floor(fwRand()*a.length)];
const fwLimit=950;
function fwSize(){
 const r=fireworkLayer.getBoundingClientRect(),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height)),dpr=Math.min(1.6,window.devicePixelRatio||1);
 if(w===fwW&&h===fwH&&dpr===fwDpr)return false;
 const sx=fwW?w/fwW:1,sy=fwH?h/fwH:1;
 for(const p of fwParticles){p.x*=sx;p.y*=sy;p.vx*=sx;p.vy*=sy}
 for(const b of fwBlooms){b.x*=sx;b.y*=sy;b.radius*=Math.min(sx,sy)}
 fwW=w;fwH=h;fwDpr=dpr;fwScale=Math.min(w,h)/320;
 fwCanvas.width=Math.max(1,Math.round(w*dpr));fwCanvas.height=Math.max(1,Math.round(h*dpr));
 if(fwCtx)fwCtx.setTransform(dpr,0,0,dpr,0,0);
 return true;
}
const fwProfiles={
 brocade:{drag:.987,gravity:47,width:1.15,tail:.19},willow:{drag:.989,gravity:62,width:.88,tail:.23},
 palm:{drag:.985,gravity:42,width:1.5,tail:.18},chrysanthemum:{drag:.975,gravity:30,width:1.12,tail:.12},
 peony:{drag:.973,gravity:24,width:1.55,tail:.027},pistil:{drag:.975,gravity:27,width:1.22,tail:.058},
 ring:{drag:.98,gravity:24,width:1.25,tail:.045},crossette:{drag:.980,gravity:31,width:1.35,tail:.10},
 crossStar:{drag:.95,gravity:34,width:1.15,tail:.075},strobe:{drag:.976,gravity:35,width:1.50,tail:.023},
 core:{drag:.96,gravity:25,width:.85,tail:.045}
};
function fwParticle(x,y,vx,vy,color,life,kind,scale=1){
 if(fwParticles.length>=fwLimit)return;
 const p=fwProfiles[kind]||fwProfiles.chrysanthemum;
 fwParticles.push({x,y,vx,vy,color,life,age:0,drag:p.drag,gravity:p.gravity*fwScale,
  width:p.width*Math.min(1.45,Math.max(.8,fwScale))*scale,tail:p.tail,
  kind,phase:fwRand()*Math.PI*2,split:false});
}
function fwBurst(q){
 const sound=q.kind==="willow"||q.kind==="brocade"?"aerial":q.kind==="strobe"||q.kind==="crossette"?"crackle":"burst";
 const volume=fwMode==="celebration"?(q.at<1?.54:.43):.43;
 if(fwTime-q.at-q.flight<.20){
  fwSound(sound,q.x,volume,q.kind==="palm"?.87:q.kind==="peony"?1.12:1);
  if(q.kind==="willow"||q.kind==="brocade"||q.kind==="strobe")fwSound("crackle",q.x,.21,.94);
 }
 const x=q.x*fwW,y=q.y*fwH,kind=q.kind,palette=fireworksPalettes[q.palette],scale=fwScale*q.size;
 fwBurstKinds.add(kind);
 fwBlooms.push({x,y,color:palette[0],radius:(kind==="brocade"?78:63)*scale,age:0,life:.45});
 const a0=fwRand()*Math.PI*2,tau=Math.PI*2;
 const launch=(angle,speed,life,color=fwPick(palette),size=1,k=kind)=>fwParticle(x,y,Math.cos(angle)*speed*scale,Math.sin(angle)*speed*scale,color,life,k,size);
 const circle=(amount,speed,life,variance,colors=palette,size=1,k=kind)=>{
  for(let i=0;i<amount;i++){const angle=a0+i*tau/amount+(fwRand()-.5)*.065;
   launch(angle,speed+fwRand()*variance,life+fwRand()*.38,colors[i%colors.length],size*(.78+fwRand()*.33),k)}
 };
 if(kind==="brocade"){
  circle(72,125,2.6,86,palette,.95);
  circle(26,72,1.85,36,["#ffecc4","#ffbd65"],.72);
 }else if(kind==="willow"){
  // Long, softly curving gold waterfall, no evenly spaced ring.
  for(let i=0;i<76;i++){const angle=a0+i*tau/76+(fwRand()-.5)*.12;launch(angle,106+fwRand()*98,2.55+fwRand()*.88,palette[i%palette.length],.74+fwRand()*.42)}
 }else if(kind==="palm"){
  for(let a=0;a<9;a++){const angle=a0+a*tau/9;
   for(let k=0;k<5;k++)launch(angle+(k-2)*.028,105+k*24,1.9+fwRand()*.62,k%2?palette[0]:palette[1],1.09-(k*.07));
  }
 }else if(kind==="ring"){
  // Two genuinely elliptical rings inclined on different planes.
  const tilt=a0*.75;
  for(let i=0;i<60;i++){const a=i*tau/60,xx=Math.cos(a)*187,yy=Math.sin(a)*102;
   const vx=xx*Math.cos(tilt)-yy*Math.sin(tilt),vy=xx*Math.sin(tilt)+yy*Math.cos(tilt);
   fwParticle(x,y,vx*scale,vy*scale,palette[i%palette.length],1.75+fwRand()*.22,kind,1.12);
  }
  for(let i=0;i<28;i++){const a=i*tau/28;launch(a,85,1.35+fwRand()*.25,"#fff1cc",.78)}
 }else if(kind==="crossette"){
  // A few large stars split into individual crosses while still travelling.
  for(let i=0;i<15;i++)launch(a0+i*tau/15,165+fwRand()*35,1.44+fwRand()*.22,palette[i%palette.length],1.10);
 }else if(kind==="peony"){
  circle(69,152,1.60,43,palette,1.10);
  circle(12,65,1.10,40,[palette[1],palette[0]],.82);
 }else if(kind==="pistil"){
  circle(63,165,1.8,25,[palette[1],palette[0],palette[1]],1.1);
  circle(34,74,1.4,18,["#fff8d9","#ffd77e","#ffffff"],.97);
 }else if(kind==="strobe"){
  circle(76,115,2.1,90,palette,1);
 }else{
  circle(78,132,1.75,70,palette,1);
 }
 // Short white core, never as dominant as the differently coloured shell.
 for(let k=0;k<(kind==="ring"?6:12);k++)launch(fwRand()*tau,22+fwRand()*52,.42+fwRand()*.36,"#fff4d4",.63,"core");
}
function fwMove(dt){
 const count=fwParticles.length;
 for(let i=0;i<count;i++){
  const p=fwParticles[i];p.age+=dt;const drag=Math.pow(p.drag,dt*60);
  p.vx*=drag;p.vy=p.vy*drag+p.gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.kind==="crossette"&&!p.split&&p.age>=.51){
   p.split=true;p.life=Math.min(p.life,p.age+.16);
   const direction=p.phase,velocity=58*fwScale;
   for(let j=0;j<4;j++){
    const a=direction+j*Math.PI/2;
    fwParticle(p.x,p.y,p.vx*.28+Math.cos(a)*velocity,p.vy*.25+Math.sin(a)*velocity,p.color,.76+fwRand()*.18,"crossStar",.86);
   }
   if(p.phase<.66&&!fwRebuilding)fwSound("crackle",p.x/fwW,.11,1.15);
  }
 }
 fwParticles=fwParticles.filter(p=>p.age<p.life&&p.y<fwH+100&&p.x>-100&&p.x<fwW+100);
 for(const b of fwBlooms)b.age+=dt;
 fwBlooms=fwBlooms.filter(b=>b.age<b.life);
}
function fwAdvance(dt){
 fwMove(dt);
 if(!fwAmbient)fwFestivalAudio();
 if(fwMode==="celebration"){
  const end=SHOW_EVENTS-(celebrationStart()??SHOW_EVENTS);
  while(ambientCue<celebrationCues.length&&celebrationCues[ambientCue].at<=fwTime){
   const q=celebrationCues[ambientCue++];if(q.at+q.flight>=end-.35)continue;
   fwRockets.push({...q});if(fwTime-q.at<.24)fwSound("launch",q.x,.24);
  }
 }else if(fwAmbient){while(ambientCue*1.65<=fwTime){const n=ambientCue++,xy=ambientPositions[n%ambientPositions.length];fwRockets.push({at:n*1.65,x:xy[0],y:xy[1],kind:["brocade","pistil","palm","crossette","ring","strobe"][n%6],palette:["gold","violet","ice","emerald","ruby","silver"][n%6],size:[.95,.82,.79,.83,.90,.77][n%6],startX:n%2?.95:.05,flight:.78});if(fwTime-n*1.65<.3)fwSound("launch",xy[0],.24);}}
 for(const q of fwRockets)if(fwTime-q.at>=q.flight&&!q.burst){q.burst=true;fwBurst(q)}
 fwRockets=fwRockets.filter(q=>!q.burst);
 if(fwMode==="celebration"){fireworkLayer.dataset.celebrationCues=String(ambientCue);fireworkLayer.dataset.celebrationSparks=String(fwParticles.length);fireworkLayer.dataset.celebrationKinds=[...fwBurstKinds].join(",");}
}
function fwRocketPoint(q,p){
 p=Math.max(0,Math.min(1,p));const eased=1-Math.pow(1-p,1.35),bow=(q.x-q.startX)*.32*Math.sin(Math.PI*p);
 return [fwW*(q.startX+(q.x-q.startX)*p-bow),fwH*(.80+(q.y-.80)*eased)];
}
function fwDraw(){
 if(!fwCtx||!fwW||!fwH)return;
 const c=fwCtx;c.save();c.setTransform(fwDpr,0,0,fwDpr,0,0);c.clearRect(0,0,fwW,fwH);
 c.globalCompositeOperation="lighter";c.lineCap="round";
 for(const b of fwBlooms){
  const p=b.age/b.life,rad=Math.max(1,b.radius*(.28+p*.75));
  const g=c.createRadialGradient(b.x,b.y,0,b.x,b.y,rad);
  g.addColorStop(0,b.color);g.addColorStop(.25,b.color);g.addColorStop(1,"transparent");
  c.fillStyle=g;c.globalAlpha=.105*(1-p);c.fillRect(b.x-rad,b.y-rad,rad*2,rad*2);
 }
 for(const q of fwRockets){
  const t=Math.max(0,Math.min(1,(fwTime-q.at)/q.flight)),head=fwRocketPoint(q,t),palette=fireworksPalettes[q.palette];
  for(let n=6;n>=1;n--){
   const a=fwRocketPoint(q,t-n*.022),b=fwRocketPoint(q,t-(n-1)*.022);
   c.strokeStyle=n>3?palette[1]:palette[0];c.globalAlpha=.72*(1-(n-1)/7);c.lineWidth=Math.max(.7,3.2-n*.26)*Math.min(1.4,fwScale);
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
  }
  c.fillStyle="#fff5d3";c.globalAlpha=.98;c.beginPath();c.arc(head[0],head[1],Math.max(1.4,2.1*fwScale),0,Math.PI*2);c.fill();
 }
 for(const p of fwParticles){
  const progress=p.age/p.life,fade=Math.pow(Math.max(0,1-progress),p.kind==="willow"?.70:1.08);
  const wave=Math.sin(p.phase+p.age*(p.kind==="strobe"?34:p.kind==="brocade"?23:17));
  const sparkle=p.kind==="strobe"?(wave>.18?1:.16):.79+.21*wave,alpha=fade*sparkle;
  if(alpha<.025)continue;
  const tx=p.x-p.vx*p.tail,ty=p.y-p.vy*p.tail+p.gravity*p.tail*p.tail*.5;
  // Long moving embers, bending as they fall; peonies and strobes retain
  // distinctive compact points instead of identical straight radial lines.
  c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(p.x-p.vx*p.tail*.56,p.y-p.vy*p.tail*.56,p.x,p.y);
  c.strokeStyle=progress>.65&&(p.kind==="brocade"||p.kind==="willow"||p.kind==="palm"||p.kind==="chrysanthemum")?"#ffad62":p.color;
  c.globalAlpha=alpha*.20;c.lineWidth=p.width*3.1;c.stroke();c.globalAlpha=alpha*.96;c.lineWidth=p.width;c.stroke();
  c.globalAlpha=alpha*.91;c.fillStyle=p.color;c.beginPath();c.arc(p.x,p.y,p.width*.70,0,Math.PI*2);c.fill();
  if(alpha>.50&&p.kind!=="peony"){c.globalAlpha=alpha*.85;c.fillStyle="#fff9df";c.beginPath();c.arc(p.x,p.y,p.width*.38,0,Math.PI*2);c.fill()}
 }
 festivalDraw(c);c.restore();
}
function stopFireworks(){
 fwSilence();fwRunning=false;fwAmbient=false;fwParticles=[];fwRockets=[];fwBlooms=[];fwBurstKinds.clear();
 delete fireworkLayer.dataset.active;delete fireworkLayer.dataset.state;delete fireworkLayer.dataset.fallback;delete fireworkLayer.dataset.iconIndex;delete fireworkLayer.dataset.iconSide;delete fireworkLayer.dataset.activeRockets;delete fireworkLayer.dataset.falloutCount;delete fireworkLayer.dataset.iconNames;delete fireworkLayer.dataset.word;delete fireworkLayer.dataset.celebrationCues;delete fireworkLayer.dataset.celebrationSparks;delete fireworkLayer.dataset.celebrationKinds;
 if(fwCtx){fwCtx.setTransform(fwDpr,0,0,fwDpr,0,0);fwCtx.clearRect(0,0,fwW,fwH)}
}
function startFireworks(mode){
 stopFireworks();fwMode=mode;fwRunning=true;fwAmbient=mode==="ambient"||mode==="celebration";ambientCue=0;fwFestivalSoundCue=0;fwTime=0;fwSeed=10524;
 fireworkLayer.dataset.active="true";fireworkLayer.dataset.state=mode;fwSize();
 if(!fwCtx)fireworkLayer.dataset.fallback="true";
}
function renderFireworksAt(t){
 if(!fwRunning)return;
 const dt=Math.max(0,Math.min(.12,t-fwTime));fwTime=Math.max(0,t);fwAdvance(dt);fwDraw();
}
function fireworksResize(){if(fwRunning&&fwSize())fwDraw()}
window.addEventListener("resize",fireworksResize);
if(window.ResizeObserver)new ResizeObserver(fireworksResize).observe(fireworkLayer);

function crowdImage(r,i){
 const id=String(r.player_id);
 if(avatarCache.has(id))return avatarCache.get(id);
 const svg=window.ElfAvatar?.celebration(r.avatar_config,r.team_flag||null,i,[]);
 // The approved transparent full-body renderer is used as an image, not
 // inserted as dozens of animated SVG DOM trees. The dance is composited.
 const src=svg?"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg):"";
 avatarCache.set(id,src);return src;
}
function renderCrowd(revealed,spot){
 const placed=new Set([1,2,3].flatMap(rank=>revealed.filter(r=>Number(r.position)===rank).sort((a,b)=>String(a.player_id).localeCompare(String(b.player_id))).slice(0,3).map(r=>r.player_id)));
 const rows=(payload.crowd||[]).filter(r=>!placed.has(r.player_id));
 const signature=JSON.stringify(rows.map(r=>r.player_id)); 
 if(crowdSignature!==signature){
  crowdSignature=signature;crowd.replaceChildren();
  const people=rows.filter(r=>r.player_id!==owner),me=rows.find(r=>r.player_id===owner),count=rows.length;
  // Pack a standing crowd, not rigid rows. Use a deterministic best-candidate
  // scatter in perspective: farther elves are smaller and stand higher.
  // Compare head ellipses and foot positions to avoid stacking faces.
  const logicalW=count<=25?320:Math.max(320,Math.ceil(count/3)*58+22),logicalH=176,positions=[];
  crowd.style.setProperty("--crowd-width",logicalW+"px");
  let seed=2166136261;for(const r of rows)for(const ch of String(r.player_id)){seed^=ch.charCodeAt(0);seed=Math.imul(seed,16777619)}
  const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
  const candidate=(x,depth,sizeNoise=0)=>{
   const height=Math.max(.40,Math.min(.69,.64-.205*depth+sizeNoise)),bottom=.015+.43*depth,faceY=1-bottom-height*.71;
   return {x,depth,height,bottom,faceY};
  };
  if(me)positions.push({...candidate(.50,.08,.025),r:me});
  for(const r of people){
   let best=null,bestScore=-Infinity;
   for(let k=0;k<110;k++){
    const q=candidate(.045+noise()*.91,noise(),(noise()-.5)*.095);
    let min=Infinity;
    for(const o of positions){
     const dx=(q.x-o.x)*logicalW,dy=(q.faceY-o.faceY)*logicalH;
     const faceW=15+(q.height+o.height)*12,faceH=10+(q.height+o.height)*13;
     const heads=Math.hypot(dx/faceW,dy/faceH);
     const feet=Math.hypot(dx/30,(q.bottom-o.bottom)*logicalH/22);
     min=Math.min(min,heads,feet*1.14);
    }
    const score=positions.length?min+noise()*.025:1-Math.abs(q.x-.5)+noise()*.025;
    if(score>bestScore){bestScore=score;best=q;}
   }
   positions.push({...best,r});
  }
  positions.sort((a,b)=>b.depth-a.depth);
  const cheerLimit=Math.min(14,Math.max(3,Math.ceil(count*.35)));let cheerCount=0;
  positions.forEach((q,i)=>{
   const r=q.r,cheer=r.player_id===owner||(q.depth<.65&&i%2===0&&cheerCount<cheerLimit);if(cheer)cheerCount++;
   const fig=document.createElement("figure");fig.className="crowd-elf"+(cheer?" is-cheering":"")+(r.player_id===owner?" is-you":"");fig.dataset.playerId=r.player_id;fig.title=r.display_name;fig.setAttribute("aria-label",r.display_name+(r.player_id===owner?" (you)":""));
   fig.style.cssText="--elf-left:"+(q.x*100).toFixed(2)+"%;--elf-bottom:"+(q.bottom*100).toFixed(2)+"%;--elf-height:"+(q.height*100).toFixed(2)+"%;--elf-depth:"+(i+1)+";--elf-tilt:"+((noise()-.5)*3.6).toFixed(2)+"deg;--delay:"+(-noise()*3.9).toFixed(2)+"s";
   const img=document.createElement("img");img.alt=r.display_name;img.decoding="async";img.src=crowdImage(r,i);fig.append(img);crowd.append(fig);
  });
  requestAnimationFrame(()=>{crowdScroll.scrollLeft=Math.max(0,(crowdScroll.scrollWidth-crowdScroll.clientWidth)/2);});
 }
 for(const elf of crowd.querySelectorAll(".crowd-elf"))elf.classList.toggle("is-spotlight",spot.has(elf.dataset.playerId));
}
function paint(seek=false){
 if(!payload||!slides[index])return;
 const s=slides[index],me=payload.me||{},last=index===slides.length-1;
 copy.innerHTML="";support.innerHTML="";
 const closingPopup=s.type==="farewell",popup=s.type==="award"||s.type==="personal"||closingPopup,display=s.type==="fireworks"||s.type==="signature";
 const goldAt=celebrationStart(),celebrating=showStarted&&goldAt!==undefined&&s.start>=goldAt&&s.start<SHOW_EVENTS;
 const keepCelebration=celebrating&&!seek&&fwRunning&&fwMode==="celebration";
 if(!keepCelebration)stopFireworks();main.classList.toggle("is-celebrating",celebrating);main.classList.toggle("is-sky-copy",s.type==="intro"||s.type==="medal");main.classList.toggle("is-popup",popup);main.classList.toggle("is-fireworks",display||closingPopup);main.classList.toggle("is-closing-popup",closingPopup);main.classList.toggle("is-signature",s.type==="signature");controls.classList.toggle("is-fireworks",display);showAction.hidden=!showStarted;
 const ranks=slides.slice(0,index+1).filter(x=>x.type==="medal").map(x=>x.rank);
 const revealed=payload.medals.filter(r=>ranks.includes(Number(r.position)));
 const spot=new Set();
 if(s.type==="award")for(const r of payload.awards.filter(r=>r.kind===s.award[0]))spot.add(r.player_id);
 if(s.type==="personal"&&!payload.archiveShared)spot.add(owner);
 podium.hidden=false;podium.dataset.paused=String(popup&&!closingPopup);
 window.ElfPodium?.render(podium,revealed,false,()=>[],id=>revealed.find(r=>r.player_id===id)?.companion,false,true);
 renderCrowd(revealed,spot);
 for(const place of podium.querySelectorAll(".elf-podium-place")){
  place.classList.toggle("is-revealing",s.type==="medal"&&Number(place.dataset.rank)===s.rank);
  const ranked=revealed.filter(r=>Number(r.position)===Number(place.dataset.rank)).sort((a,b)=>String(a.player_id).localeCompare(String(b.player_id)));
  place.querySelectorAll(".elf-podium-figure").forEach((f,i)=>f.classList.toggle("is-spotlight",spot.has(ranked[i]?.player_id)));
 }
 if(s.type==="intro"){
  copy.innerHTML=title("The closing address","Welcome, competitors!","24 days of challenges. One unforgettable Christmas.");
  support.innerHTML="";
 }else if(s.type==="medal"){
  const rows=payload.medals.filter(r=>Number(r.position)===s.rank);
  copy.innerHTML='<span class="finale-medal medal-'+s.rank+'">'+s.rank+'</span>'+title("Championship medals",medalNames[s.rank]+" Medal"+(rows.length>1?"s":""),rows.length>1?"Joint "+ordinal(s.rank)+" place":ordinal(s.rank)+" place");
  support.innerHTML=names(rows)+'<p><strong>'+clean(points(rows[0]))+' '+(Number(rows[0].total_points)===1?"point":"points")+'</strong></p>';
 }else if(s.type==="award"){
  const [kind,name,label,symbol]=s.award,rows=payload.awards.filter(r=>r.kind===kind);
  copy.innerHTML='<div class="finale-award-icon" aria-hidden="true">'+symbol+'</div>'+title("Special awards",name,kind==="dedication"?"For completing every official event":rows.length>1?"Joint winners":"Congratulations!");
  support.innerHTML='<div class="finale-winners'+(rows.length>6?' is-dense':'')+'">'+rows.map(r=>'<div class="finale-winner">'+(rows.length>6?'':portrait(r))+'<strong>'+clean(r.display_name)+'</strong></div>').join("")+'</div><p class="finale-popup-value">'+clean(rows[0].value)+'</p><p class="finale-popup-label">'+clean(kind==="dedication"?"events completed":label.toLowerCase())+'</p>';
 }else if(s.type==="personal"&&payload.archiveShared){
  copy.innerHTML=title("Elflympics 2026","Our championship","24 days of challenges");
  support.innerHTML='<div class="finale-stats">'+stat(payload.crowd.length,"Competitors")+stat(24,"Events")+stat(payload.crowd.reduce((n,r)=>n+Number(r.events_finished||0),0),"Official results")+stat(payload.crowd.filter(r=>r.events_finished===24).length,"Completed every event")+'</div>';
 }else if(s.type==="personal"){
  copy.innerHTML=title("Your Elflympics",me.display_name||"Competitor","Your championship in numbers");
  support.innerHTML='<div class="finale-player">'+portrait(me)+'</div><div class="finale-stats">'+stat(ordinal(me.position),"Final position")+stat(points(me),"Championship points")+stat((me.events_finished||0)+" / 24","Events completed")+stat(me.podiums||0,"Top-three finishes")+stat(me.personal_awards||0,"Personal awards")+'</div>';
 }else if(s.type==="fireworks"){
  copy.innerHTML="";support.innerHTML="";
 }else if(s.type==="farewell"){
  copy.innerHTML=title("Elflympics 2026","Merry Christmas!",payload.archiveShared?"Thank you for competing. You made the North Pole a little brighter.":"Thank you for competing, "+(me.display_name||"elf")+". You made the North Pole a little brighter.");
  support.innerHTML='<p>Until next time, keep the Christmas spirit alive!</p>';
 }else{copy.innerHTML="";support.innerHTML=""}
 counter.hidden=!showStarted;back.hidden=true;next.hidden=true;showAction.hidden=!showStarted;controls.classList.toggle("is-playing",showStarted);
 main.scrollTop=0;
 if(celebrating){if(!keepCelebration)startFireworks("celebration")}else if(s.type==="fireworks")startFireworks("events");else if(closingPopup)startFireworks("ambient");else if(s.type==="signature")startFireworks("signature");
}
function showNow(){
 if(!showStarted)return 0;if(showPaused)return showElapsed;
 const wall=showOffset+(performance.now()-showPerf)/1000;
 // iOS can report a running audio context even while its hardware clock
 // has stopped (interruption, output route changes). Visual playback must
 // still progress and return to the Hall; use the monotonic wall clock as
 // a lower bound, and keep following audio when its clock is ahead.
 const audio=musicSource&&fwAudio?.state==="running"?musicOffset+fwAudio.currentTime-musicStarted:0;
 return Math.max(showElapsed,wall,Number.isFinite(audio)?audio:0);
}
function showSchedule(){if(showStarted&&!showPaused&&!document.hidden&&dialog.open&&showFrame===null)showFrame=requestAnimationFrame(showTick)}
function paintShowAt(seek=false){
 let target=0;for(let i=1;i<showPlan.length&&showElapsed>=showPlan[i].start;i++)target=i;
 if(target!==index||seek){index=target;paint(seek)}
 window.ElfPodium?.ceremonyPose?.(podium,Object.fromEntries(showPlan.filter(x=>x.type==='medal').map(x=>[x.rank,x.start])),showElapsed,!!fwMotion?.matches);
 const start=showPlan[index].start,end=showPlan[index+1]?.start??SHOW_BLACK,alpha=showElapsed===0?0:Math.min(1,(showElapsed-start)/.52,Math.max(0,(end-showElapsed)/.52));
 const opacity=fwMotion?.matches?"1":String(Math.max(0,alpha));copy.style.opacity=opacity;support.style.opacity=opacity;
 if(slides[index].type==="award"||slides[index].type==="personal"||slides[index].type==="farewell")main.querySelector(".finale-announcement").style.opacity=opacity;
 else main.querySelector(".finale-announcement").style.opacity="1";
 if(fwRunning&&showElapsed<SHOW_AUDIO_END){
  const elapsed=showElapsed-(fwMode==="celebration"?(celebrationStart()??start):start);
  // Seek recreates visible ambient rockets without firing past sound cues.
  // Start simulation just before still-visible stars rather than replaying 30s.
  if(seek&&fwAmbient){
   const from=fwMode==="celebration"?Math.max(0,elapsed-4):0;
   if(fwMode==="celebration"){ambientCue=celebrationCues.findIndex(q=>q.at>=from);if(ambientCue<0)ambientCue=celebrationCues.length;fwTime=from;}
   fwRebuilding=true;try{for(let t=from+.06;t<elapsed;t+=.06){fwTime=t;fwAdvance(.06)}}finally{fwRebuilding=false}
  }
  renderFireworksAt(elapsed);
 }
 const duration=showDoneAt(),elapsed=Math.min(duration,showElapsed);
 if(!scrubbing)scrub.value=String(elapsed);
 track.firstElementChild.style.width=Math.min(100,elapsed/duration*100)+"%";
 track.style.setProperty("--watched",Math.min(100,watchedUntil/duration*100)+"%");
 scrub.setAttribute("aria-valuetext",clockText(elapsed)+" of "+clockText(duration));
 counter.textContent=clockText(elapsed)+" / "+clockText(duration);
 const black=elapsed>=SHOW_BLACK;
 closingFade.classList.toggle("to-black",black);
 closingFade.style.opacity=black?String(Math.min(1,(elapsed-SHOW_BLACK)/(SHOW_AUDIO_END-SHOW_BLACK))):"0";
 if(elapsed>=SHOW_AUDIO_END&&(!ending||seek)){ending=true;musicPause();stopFireworks()}else if(elapsed<SHOW_AUDIO_END)ending=false;
 paintEndReveal(elapsed);
}
function showTick(timestamp){
 showFrame=null;if(!showStarted||showPaused||!dialog.open||document.hidden)return;
 if(Number.isFinite(timestamp)&&timestamp-lastShowPaint<SHOW_PAINT_INTERVAL-1){showSchedule();return}
 lastShowPaint=Number.isFinite(timestamp)?timestamp:performance.now();
 const wasBlack=showElapsed>=SHOW_BLACK;showElapsed=showNow();watchedUntil=Math.max(watchedUntil,Math.min(showElapsed,showReturnAt()-.05));paintShowAt();writeProgress();
 if(!wasBlack&&showElapsed>=SHOW_BLACK)hideControls();
 if(showElapsed>=showReturnAt()&&!dialog.classList.contains("is-returning"))beginBrandLanding();
 if(dialog.classList.contains("is-returning"))paintEndReveal(showElapsed);
 if(showElapsed>=showDoneAt()){restoreBrandLanding();dismiss(true);return}
 showSchedule();
}
function showPause(auto=false){
 if(!showStarted||showPaused||dialog.classList.contains("is-returning"))return;showElapsed=showNow();watchedUntil=Math.max(watchedUntil,Math.min(showElapsed,showReturnAt()-.05));showOffset=showElapsed;showPaused=true;showHiddenPause=auto;dialog.classList.add("is-paused");
 if(showFrame!==null)cancelAnimationFrame(showFrame);showFrame=null;musicPause();fwSilence();writeProgress(true);showAction.textContent="Play";showAction.setAttribute("aria-pressed","true");revealControls();
}
function showResume(){
 if(!showStarted||!showPaused||dialog.classList.contains("is-returning"))return;showPaused=false;showHiddenPause=false;lastShowPaint=-Infinity;dialog.classList.remove("is-paused");showOffset=showElapsed;showPerf=performance.now();fwAudioUnlock();musicPlay();showAction.textContent="Pause";showAction.setAttribute("aria-pressed","false");scheduleMixFade();revealControls();showSchedule();
}
async function beginShow(){
 if(showStarted||showStarting||!dialog.open)return;
 showStarting=true;next.disabled=true;next.textContent="Preparing…";const requestOwner=owner;fwAudioUnlock();
 await Promise.race([Promise.allSettled([musicLoad,fwAudioLoad]),new Promise(r=>setTimeout(r,4500))]);
 if(!dialog.open||owner!==requestOwner){showStarting=false;return}
 showStarting=false;showReplay=hallReplayRequested||(isolated?requestedReplay:seen(owner));scrub.max=String(showDoneAt());showPlan=makeShowPlan(slides);slides=showPlan;index=0;
 const point=resumePoint;resumePoint=null;showElapsed=point?.t||0;showOffset=showElapsed;showPerf=performance.now();showStarted=true;showPaused=false;ending=false;lastShowPaint=-Infinity;resetControls();
 if(point)watchedUntil=Math.min(Math.max(point.w,point.t),showReturnAt()-.05);
 next.hidden=true;next.disabled=false;close.hidden=false;showAction.hidden=false;showAction.textContent="Pause";showAction.setAttribute("aria-pressed","false");
 if(point)paintShowAt(true);else paint();writeProgress(true);scheduleMixFade();musicPlay();revealControls();showSchedule();
}
bindFinalePress(showAction,()=>showPaused?showResume():showPause());
function beginScrub(){
 if(!showStarted||scrubbing||dialog.classList.contains("is-returning"))return;
 scrubWasPlaying=!showPaused;scrubbing=true;
 if(scrubWasPlaying)showPause();else revealControls();
}
function seekTo(value){
 if(!showStarted||dialog.classList.contains("is-returning"))return;
 const t=Math.max(0,Math.min(watchedUntil,Number(value)||0));
 showElapsed=t;showOffset=t;showPerf=performance.now();musicPause();fwSilence();
 scrub.value=String(t);controls.classList.remove("is-finishing");paintShowAt(true);
}
function finishScrub(){
 if(!scrubbing)return;const resume=scrubWasPlaying;scrubbing=false;scrubWasPlaying=false;
 writeProgress(true);if(resume&&!document.hidden)showResume();else revealControls();
}
scrub.addEventListener("pointerdown",beginScrub);
// WebKit may retarget the departing Play tap to the newly visible range
// input. An input event alone is not proof of intentional scrubbing.
// A pointer-down or keyboard slider command must initiate the seek.
scrub.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(e.key))beginScrub();});
scrub.addEventListener("keyup",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(e.key))finishScrub();});
scrub.addEventListener("input",()=>{if(!scrubbing){scrub.value=String(showElapsed);return;}seekTo(Number(scrub.value));});
scrub.addEventListener("change",finishScrub);
window.addEventListener("pointerup",finishScrub);
window.addEventListener("pointercancel",finishScrub);
scrub.addEventListener("blur",finishScrub);
function fireworksVisibility(){if(document.hidden)showPause(true);else if(dialog.classList.contains("is-returning")&&dialog.open)showSchedule();else if(showHiddenPause)showResume()}
function dismiss(explicit=false){
 if(!hallReplayRequested){if(explicit)clearProgress(owner);else writeProgress(true);}
 if(dialog.open){closingCeremony=true;paintEntry();dialog.close();}
}
dialog.addEventListener("close",()=>{
 if(showFrame!==null)cancelAnimationFrame(showFrame);showFrame=null;resetControls();exclusive(false);resumePoint=null;lastCheckpoint=-Infinity;
 showReplay=false;scrub.max=String(SHOW_DONE);showStarted=false;showPaused=false;showStarting=false;showHiddenPause=false;showElapsed=0;showOffset=0;showPlan=[];
 stopFireworks();musicPause(true);resetMixFade();ending=false;restoreBrandLanding();closingFade.className="finale-ending";closingFade.style.opacity="0";closingTitle.style.opacity="0";closingTitle.textContent="";rebrandLogo.hidden=true;dialog.classList.remove("is-returning");main.classList.remove("is-fireworks","is-finishing","is-closing-popup","is-signature","is-sky-copy","is-celebrating");controls.classList.remove("is-fireworks","is-finishing","is-playing");
 copy.style.opacity="1";support.style.opacity="1";main.querySelector(".finale-announcement").style.opacity="1";close.disabled=false;close.hidden=false;next.disabled=false;next.hidden=false;back.hidden=true;showAction.hidden=true;
 podium.dataset.paused="true";window.ElfPodium?.render(podium,[],false);podium.hidden=true;
 if(owner)autoPausedOwner=owner;hallReplayRequested=false;payload=null;slides=[];owner=null;index=0;crowd.replaceChildren();avatarCache.clear();crowdSignature="";
 if(previouslyFocused?.isConnected)previouslyFocused.focus({preventScroll:true});previouslyFocused=null;closingCeremony=false;paintEntry();
});
dialog.addEventListener("cancel",e=>{e.preventDefault();dismiss(true)});
bindFinalePress(close,()=>dismiss(true));back.onclick=null;
let ending=false;
const closingFade=document.createElement("div");closingFade.className="finale-ending";closingFade.setAttribute("aria-live","polite");closingFade.innerHTML="<span></span>";dialog.append(closingFade);
const closingTitle=closingFade.querySelector("span");
const rebrandLogo=document.createElement("div");rebrandLogo.className="finale-rebrand-logo";rebrandLogo.hidden=true;
rebrandLogo.innerHTML='<img class="finale-rebrand-dark" src="./assets/elfington/wordmark-dark.svg" alt="Elfington" decoding="async"><img class="finale-rebrand-light" src="./assets/elfington/wordmark.svg" alt="" aria-hidden="true" decoding="async">';
dialog.append(rebrandLogo);
const rebrandDark=rebrandLogo.querySelector(".finale-rebrand-dark"),rebrandLight=rebrandLogo.querySelector(".finale-rebrand-light");
let landingTarget=null,landingSavedVisibility="";
const clamp01=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
function restoreBrandLanding(){
 if(landingTarget){landingTarget.style.visibility=landingSavedVisibility;landingTarget=null;landingSavedVisibility=""}
}
function beginBrandLanding(){
 controls.classList.add("is-finishing");exclusive(false);if(!hallReplayRequested){mark();clearProgress(owner);}
 if(isolated&&!hallReplayRequested){window.ElfSetFinalPreviewMedals?.(payload.medals);window.ElfFinalStandingsPreview?.()}
 if(typeof show==="function")show("standings");
 if(typeof paintElfingtonBrand==="function")paintElfingtonBrand();
 const candidate=document.querySelector(".masthead .brand-logo");
 // Only hide the exact new wordmark, never a different player's existing brand.
 if(!showReplay&&candidate&&candidate.getAttribute("src")?.includes("/elfington/wordmark.svg")){
  landingTarget=candidate;landingSavedVisibility=candidate.style.visibility;candidate.style.visibility="hidden";
 }
 dialog.classList.add("is-returning");
}
function paintEndReveal(t){
 const phrases=[
  [SHOW_TEXT,SHOW_TEXT_OUT,"The Elflympics Will Return"],
  [SHOW_BUT,SHOW_BUT_OUT,"but for now..."],
  [SHOW_VILLAGE,SHOW_VILLAGE_OUT,"the village shall begin to return to being..."]
 ];
 const cue=(showReplay?phrases.slice(0,1):phrases).find(([start,end])=>t>=start&&t<end);
 if(closingTitle.textContent!==(cue?.[2]||""))closingTitle.textContent=cue?.[2]||"";
 closingFade.classList.toggle("show-title",!!cue);
 closingTitle.style.opacity=cue?String(smooth(Math.min((t-cue[0])/.72,(cue[1]-t)/.72))):"0";
 if(showReplay){rebrandLogo.hidden=true;if(dialog.classList.contains("is-returning"))closingFade.style.opacity=String(1-smooth((t-showReturnAt())/(showDoneAt()-showReturnAt())));return;}
 const active=t>=SHOW_REBRAND&&t<SHOW_DONE;
 rebrandLogo.hidden=!active;
 if(!active)return;
 const r=dialog.getBoundingClientRect(),w=Math.min(r.width*.78,520),h=w*384/1200;
 const source={left:r.left+(r.width-w)/2,top:r.top+(r.height-h)/2,width:w,height:h};
 const returning=dialog.classList.contains("is-returning");
 const k=returning?smooth((t-SHOW_RETURN)/(SHOW_DONE-SHOW_RETURN)):0;
 let dest=landingTarget?.getBoundingClientRect()||source;
 if(!dest.width||!dest.height)dest=source;
 // The dark wordmark fades into the approved green banner wordmark as it travels.
 const motion=fwMotion?.matches?0:k;
 const lerp=(a,b)=>a+(b-a)*motion;
 rebrandLogo.style.left=lerp(source.left,dest.left)+"px";rebrandLogo.style.top=lerp(source.top,dest.top)+"px";
 rebrandLogo.style.width=lerp(source.width,dest.width)+"px";rebrandLogo.style.height=lerp(source.height,dest.height)+"px";
 const blend=returning?smooth((k-.66)/.32):0;
 rebrandDark.style.opacity=String(1-blend);rebrandLight.style.opacity=String(blend);
 rebrandLogo.style.opacity=String(returning&&(!landingTarget||fwMotion?.matches)?1-k:smooth((t-SHOW_REBRAND)/.78));
 if(returning)closingFade.style.opacity=String(1-k);
}
bindFinalePress(next,()=>void beginShow());
function paintEntry(){
 entry.hidden=!(winterCurrent(current())&&(finalReady()||isolated));
 entry.disabled=loading||closingCeremony;
 const complete=seen(current()),saved=readProgress(current());
 if(hallMenuActive()){
  const label=loading?"Loading ceremony…":"Replay 2026 Closing Ceremony";if(entry.textContent!==label)entry.textContent=label;
  if(replayEntry)replayEntry.hidden=true;if(freshEntry)freshEntry.hidden=true;return;
 }
 if(isolated){
  entry.textContent=loading?"Loading ceremony…":saved&&!saved.replay?"Resume full ceremony preview":"Preview full closing ceremony (first-time)";
  replayEntry.hidden=entry.hidden||(!complete&&!saved?.replay);replayEntry.disabled=loading||closingCeremony;
  replayEntry.textContent=saved?.replay?"Resume ceremony replay":"Replay closing ceremony (short ending)";
  freshEntry.hidden=entry.hidden||!(saved&&!saved.replay);freshEntry.disabled=loading||closingCeremony;freshEntry.textContent="Start full preview again";
 }else entry.textContent=loading?"Loading ceremony…":saved?"Resume The 2026 Elflympics Closing Ceremony":complete?(document.querySelector("#standingsView.elfington-hall-active")?"Replay Closing Ceremony":"Replay The 2026 Elflympics Closing Ceremony"):"2026 Elflympics Closing Ceremony";
}
window.ElfFinalePaintEntry=paintEntry;
async function loadCrowd(id){
 const rows=[];
 for(let offset=0;;offset+=200){
  const page=await api("overall_standings?select=position,player_id,display_name,avatar_config,team_flag,events_finished,total_points,total_points_display&order=player_id.asc&limit=200&offset="+offset,{expectedOwner:id});
  if(!Array.isArray(page))throw Error("Competitor crowd unavailable.");
  rows.push(...page);if(page.length<200)return rows;
 }
}
// This entirely fictional ceremony shows every screen, all medals and a busy
// arena even if the Workshop has very few test scores. No database call is made
// for it. Only the current authenticated Workshop avatar is used for "you".
function workshopCeremonyFixture(id,directory,standings){
 if(!Array.isArray(directory?.players)||!Array.isArray(standings))throw Error("Workshop village unavailable.");
 const standingsById=new Map(standings.map(r=>[r.player_id,r]));
 const people=directory.players.filter(p=>p.id&&p.name).map(p=>{const r=standingsById.get(p.id)||{};return {...r,player_id:p.id,display_name:p.name,avatar_config:p.avatar||r.avatar_config||{},team_flag:r.team_flag||null,companion:p.companion||null}});
 if(!people.some(p=>p.player_id===id))throw Error("Workshop competitor not found in village.");
 people.sort((a,b)=>((Number(a.position)||1e6)-(Number(b.position)||1e6))||a.display_name.localeCompare(b.display_name)||String(a.player_id).localeCompare(String(b.player_id)));
 const meRow=people.find(p=>p.player_id===id),meIndex=people.indexOf(meRow);
 const medals=people.slice(0,3).map((r,i)=>({...r,position:i+1,total_points:[2450,2180,1960][i],total_points_display:String([2450,2180,1960][i]),events_finished:24}));
 const me={...meRow,position:meIndex+1,total_points:medals.find(x=>x.player_id===id)?.total_points||1234,total_points_display:medals.find(x=>x.player_id===id)?.total_points_display||"1234",events_finished:24,podiums:5,personal_awards:19};
 const who=n=>people[n%people.length];
 const awards=[{...who(3),kind:"dedication",value:24},{...me,kind:"dedication",value:24},{...who(4),kind:"spirit",value:32},{...who(5),kind:"snowball",value:47},{...who(6),kind:"personal",value:51}].filter((r,i,arr)=>arr.findIndex(x=>x.kind===r.kind&&x.player_id===r.player_id)===i);
 return {owner:id,medals,awards,me,crowd:people};
}
async function openCeremony(manual=false,mode=null){
 const id=current(),preview=isolated,hall=manual&&mode==="hall-replay"&&hallMenuActive();
 if(loading||closingCeremony||dialog.open)return;
 const canOpen=()=>hall?safeHallReplay(id):safeToOpen(id);
 if((!finalReady()&&!preview)||!canOpen()){if(manual)toast("The ceremony is not ready yet. Please try again.");return;}
 if(!manual&&(isNewWorldResident(state.session?.user)||(isolated&&state.session?.user?.user_metadata?.elfington_intro_completed_newcomer===true)))return;
 let saved=hall?null:readProgress(id);
 if(!manual&&!(saved&&autoPausedOwner!==id)&&!(preview?previewRequested&&!previewOpened:!seen(id)&&autoPausedOwner!==id))return;
 const replay=hall||(preview?(mode==="replay"||(mode===null&&saved?.replay===true)):seen(id));
 if(preview&&!hall&&(mode==="fresh"||saved&&saved.replay!==replay)){clearProgress(id);saved=null;}
 // Existing Workshop completion never forces the full-preview action to replay.
 // Production still derives replay only from the genuine seen key.
 loading=true;lastTry=Date.now();paintEntry();
 try{
  let d,participants;
  if(hall){
   // Both environments replay the same immutable public rankings/avatars
   // without requiring a new resident to have any 2026 competition records.
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
   let archive;
   try{const response=await fetch("./assets/elfington/2026-ceremony-public-archive.json",{credentials:"same-origin",signal:controller.signal});if(!response.ok)throw Error("Official public archive unavailable");archive=await response.json();}
   finally{clearTimeout(timeout)}
   if(archive?.version!==1||!Array.isArray(archive.crowd)||!Array.isArray(archive.medals))throw Error("Official public archive unavailable");
   participants=archive.crowd;d={owner:id,medals:archive.medals,awards:[],me:{},crowd:participants,archiveShared:true};
  }else if(preview){const [directory,standings]=await Promise.all([api("rpc/elf_village_directory",{method:"POST",body:{},expectedOwner:id}),loadCrowd(id)]);d=workshopCeremonyFixture(id,directory,standings);participants=d.crowd;}
  else [d,participants]=await Promise.all([api("rpc/elf_finale_summary",{method:"POST",body:{},expectedOwner:id}),loadCrowd(id)]);
  if(!d||d.owner!==id||!Array.isArray(d.medals)||!Array.isArray(d.awards)||!d.me)throw Error("Ceremony results unavailable.");
  if(!Array.isArray(participants))throw Error("Competitor crowd unavailable.");
  // The public championship standings include every eligible competitor, including zero-score players.
  d.crowd=participants;
  if(!canOpen()){if(manual&&id===current()&&(!hall||hallMenuActive()))toast("The ceremony could not open yet. Please try again.");return;}
  buildScenery();crowdSignature="";avatarCache.clear();
  previouslyFocused=document.activeElement;
  if(preview&&!hall&&!replay&&!saved)window.ElfResetFinalStandingsPreview?.();
  hallReplayRequested=hall;owner=id;payload=d;slides=makeSlides(d);index=0;resumePoint=saved;requestedReplay=replay;
  dialog.showModal();exclusive(true);if(preview&&!hall)previewOpened=true;showStarted=false;showPaused=false;showElapsed=0;paint();
 copy.style.opacity="1";support.style.opacity="1";main.querySelector(".finale-announcement").style.opacity="1";
 copy.innerHTML=title("Elflympics 2026","Closing Ceremony",resumePoint?"Your place has been saved.":payload.archiveShared?"Official public championship archive":"A celebration of every competitor.");support.innerHTML=resumePoint?"<p>Continue from "+clockText(resumePoint.t)+".</p>":"<p>Turn up your sound and sit back. The ceremony plays automatically.</p>";
 back.hidden=true;next.hidden=false;next.disabled=false;next.textContent=resumePoint?"Resume ceremony":hall?"Play replay":"Begin ceremony";showAction.hidden=true;next.focus({preventScroll:true});
 }catch(e){if(manual)toast("Could not open the ceremony. Please try again.");console.warn("Elflympics ceremony:",e?.message||e)}
 finally{loading=false;paintEntry()}
}
bindFinalePress(entry,()=>{fwAudioUnlock();void openCeremony(true,hallMenuActive()?"hall-replay":isolated?"full":null)});
if(replayEntry)bindFinalePress(replayEntry,()=>{fwAudioUnlock();void openCeremony(true,"replay")});
if(freshEntry)bindFinalePress(freshEntry,()=>{fwAudioUnlock();void openCeremony(true,"fresh")});
function tick(){
 if(dialog.open&&(!winterCurrent(owner)||owner!==current())){dismiss();return}
 paintEntry();
 if(dialog.open||Date.now()-lastTry<15000)return;
 if(readProgress(current())||(!isolated&&finalReady())||(previewRequested&&!previewOpened))void openCeremony(false);
}
window.addEventListener("pagehide",()=>writeProgress(true));
document.addEventListener("visibilitychange",()=>{fireworksVisibility();if(document.hidden)writeProgress(true);else tick()});
window.addEventListener("focus",tick);setInterval(tick,1500);
})();
