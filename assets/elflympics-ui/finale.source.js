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
dialog.innerHTML='<div class="finale-shell"><header class="finale-header"><img src="'+logo+'" alt="Elflympics 2026"><strong>Closing Ceremony</strong><button class="finale-sound" type="button" aria-label="Enable ceremony sound" aria-pressed="false">🔇</button><button class="finale-close" type="button" aria-label="Close ceremony">×</button></header><main class="finale-main"><div class="finale-arena" aria-label="Elflympics celebration arena"><div class="finale-sky" aria-hidden="true"></div><div class="finale-fireworks" aria-hidden="true"></div><div class="finale-mountains" aria-hidden="true"></div><div class="finale-forest" aria-hidden="true"></div><div class="finale-snowfield" aria-hidden="true"></div><div class="finale-stage-lights" aria-hidden="true"></div><div class="finale-stage"><section class="elf-podium finale-podium" aria-label="Medal podium" data-paused="true"></section></div><div class="finale-crowd-scroll" aria-label="Competitor crowd"><div class="finale-crowd"></div></div></div><div class="finale-announcement"><div class="finale-card"><div class="finale-copy" aria-live="polite"></div><div class="finale-support"></div></div></div></main><footer class="finale-controls"><button type="button" class="finale-back">‹ Back</button><button type="button" class="finale-show-action" hidden aria-pressed="false">Pause</button><div class="finale-track" role="progressbar" aria-label="Ceremony progress"><i></i></div><span class="finale-counter"></span><button type="button" class="finale-next">Next ›</button></footer></div>';
document.body.append(dialog);
const style=document.createElement("style");style.textContent=`
#elfFinale{position:fixed;inset:0;margin:0!important;width:100%!important;max-width:none!important;height:100%;height:100dvh;max-height:none!important;padding:0!important;border:0!important;border-radius:0!important;color:#fff7e0;background:#0c243a;box-sizing:border-box;overflow:hidden;z-index:9999;font-family:inherit}
#elfFinale::backdrop{background:#071c24}#elfFinale [hidden]{display:none!important}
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
#elfFinale .crowd-row{position:absolute;inset-inline:0;bottom:var(--row-bottom);height:var(--row-height);display:flex;justify-content:center;align-items:end;gap:0;z-index:var(--row-z);transform:translateX(var(--row-shift,0px))}
#elfFinale .crowd-elf{position:relative;height:auto;max-height:100%;aspect-ratio:320/492;width:var(--elf-width);min-width:0;flex:0 0 var(--elf-width);margin:0 -3px;display:flex;align-items:end;justify-content:center;transform-origin:50% 95%;animation:crowd-cheer 3.9s ease-in-out infinite;animation-delay:var(--delay)}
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
#elfFinale .finale-controls.is-fireworks .finale-counter{display:none}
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
#elfFinale .finale-preview{display:block;color:#b3c9d5;font-size:10px;margin-top:3px}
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
#elfFinale .finale-controls.is-finishing{opacity:0;transition:opacity 1s;pointer-events:none}
#elfFinale .finale-ending{position:absolute;inset:0;display:grid;place-items:center;background:#000;color:#fff;z-index:99;opacity:0;pointer-events:none;transition:opacity 1.35s;text-align:center}
#elfFinale .finale-ending span{font-family:inherit;font-weight:700;font-size:clamp(20px,5.3vw,40px);line-height:1.3;color:#fff;padding:22px;opacity:0;transition:opacity 1.1s}
#elfFinale .finale-ending.to-black{opacity:1;pointer-events:auto}
#elfFinale .finale-ending.show-title span{opacity:1}
#elfFinale.is-returning{opacity:0;transition:opacity 1.15s ease;pointer-events:none}
#elfFinale.is-returning::backdrop{opacity:0;transition:opacity 1.15s ease}
@keyframes finale-popup-fade{from{opacity:0}to{opacity:1}}
`;
document.head.append(style);
const copy=dialog.querySelector(".finale-copy"),support=dialog.querySelector(".finale-support"),podium=dialog.querySelector(".finale-podium"),main=dialog.querySelector(".finale-main"),crowd=dialog.querySelector(".finale-crowd"),crowdScroll=dialog.querySelector(".finale-crowd-scroll"),forest=dialog.querySelector(".finale-forest"),fireworkLayer=dialog.querySelector(".finale-fireworks");
const next=dialog.querySelector(".finale-next"),back=dialog.querySelector(".finale-back"),close=dialog.querySelector(".finale-close"),track=dialog.querySelector(".finale-track"),counter=dialog.querySelector(".finale-counter"),showAction=dialog.querySelector(".finale-show-action"),controls=dialog.querySelector(".finale-controls");
const entry=document.createElement("button");entry.id="elfFinaleEntry";entry.type="button";entry.className="primary full";entry.hidden=true;
const entryHost=document.querySelector("#standingsView .workshop-standing-menu")||document.querySelector("#standingsView .wrap.content");entryHost?.prepend(entry);
// The Profile preview button is only ever constructed on the exact isolated
// Workshop host. It lives outside profileContent, which is rebuilt on sign-in.
let profilePreview=null;
if(isolated){
 const host=document.querySelector("#profileView .wrap.content");
 if(host){
  profilePreview=document.createElement("button");profilePreview.type="button";profilePreview.id="elfFinaleProfilePreview";profilePreview.className="primary full";profilePreview.hidden=true;
  profilePreview.style.marginBottom="12px";host.prepend(profilePreview);
 }
}
let owner=null,payload=null,slides=[],index=0,loading=false,lastTry=0,previewOpened=false,autoPausedOwner=null,previouslyFocused=null;
const finalReady=()=>Date.now()>=cutoff;
const current=()=>state.session?.user?.id;
const seenKey=id=>"elflympics-final-ceremony-v1:"+id;
const seen=id=>{try{return localStorage.getItem(seenKey(id))==="complete"}catch{return false}};
const safeToOpen=id=>winterCurrent(id)&&introCompleteFor(state.session.user)&&!document.hidden&&!state.race&&!document.querySelector("dialog[open]")&&!awardPlaying&&!eventRewardVisual&&!dailyGiftVisual&&!officialStartBusy&&!pendingOfficialSaves&&!familyAuthPending&&!familyBusyFlag&&eventRewardMain();
const mark=()=>{if(!isolated&&owner&&current()===owner&&finalReady()){try{localStorage.setItem(seenKey(owner),"complete")}catch{}}};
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
 {type:"personal"},{type:"fireworks"},{type:"farewell"},{type:"complete"}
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
const fireworksDuration=36;
// Reuse the four supplied recordings. Drive effects from the visual clock,
// never from a prerecorded soundscape or a wall-clock timer.
const soundButton=dialog.querySelector(".finale-sound");
const fwClipNames={launch:"rocket-launch-whistle",burst:"large-aerial-burst",crackle:"sparkling-crackle",finale:"grand-finale-boom"};
let fwAudio=null,fwAudioLoad=null,fwAudioMuted=false,fwAudioGain=null,fwAudioReady=false;
const fwBuffers={},fwSources=new Set();
// User supplied the stereo ceremony recording. Keep music independent
// from the short effects, and pause both when the display is paused.
let musicBuffer=null,musicLoad=null,musicSource=null,musicGain=null,musicOffset=0,musicStarted=0;
function musicPrepare(){
 if(!fwAudio||musicLoad)return;
 musicLoad=fetch("./assets/elflympics-ui/finale-audio/ceremony-music.m4a").then(r=>{if(!r.ok)throw Error("Unavailable");return r.arrayBuffer()}).then(b=>fwAudio.decodeAudioData(b)).then(b=>{musicBuffer=b;musicPlay()}).catch(()=>{musicLoad=null});
}
function musicPlay(){
 if(!musicBuffer||musicSource||fwAudioMuted||fwAudio?.state!=="running"||fwPaused||ending||document.hidden||!dialog.open)return;
 try{
  const a=fwAudio.createBufferSource(),g=fwAudio.createGain(),now=fwAudio.currentTime;
  a.buffer=musicBuffer;a.loop=true;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.48,now+.35);
  a.connect(g);g.connect(fwAudioGain);musicStarted=now;musicSource=a;musicGain=g;
  a.start(0,musicOffset%musicBuffer.duration);
 }catch{musicSource=null;musicGain=null}
}
function musicPause(reset=false){
 if(musicSource){if(!reset&&musicBuffer)musicOffset=(musicOffset+Math.max(0,fwAudio.currentTime-musicStarted))%musicBuffer.duration;try{musicSource.stop()}catch{}musicSource=null;musicGain=null}
 if(reset)musicOffset=0;
}
function musicFade(seconds){
 if(!musicGain||!fwAudio)return;
 const now=fwAudio.currentTime,p=musicGain.gain;p.cancelScheduledValues(now);p.setValueAtTime(p.value,now);p.linearRampToValueAtTime(0,now+seconds);
}
function fwSoundUI(){const on=!fwAudioMuted&&fwAudio?.state==="running";soundButton.textContent=on?"🔊":"🔇";soundButton.setAttribute("aria-pressed",String(!!on));soundButton.setAttribute("aria-label",on?"Mute ceremony sound":"Enable ceremony sound");}
function fwAudioUnlock(){
 if(fwAudioMuted)return;
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  if(!fwAudio){fwAudio=new C();fwAudioGain=fwAudio.createGain();fwAudioGain.gain.value=.76;fwAudioGain.connect(fwAudio.destination);
   fwAudio.onstatechange=()=>{fwSoundUI();if(fwAudio.state==="running")musicPlay()};}
  if(fwAudio.state!=="running")void fwAudio.resume().then(()=>{fwSoundUI();musicPlay()}).catch(()=>{});
  if(!fwAudioLoad)fwAudioLoad=Promise.all(Object.entries(fwClipNames).map(async ([key,name])=>{const response=await fetch("./assets/elflympics-ui/finale-audio/"+name+".mp3");if(!response.ok)throw Error("Unavailable");fwBuffers[key]=await fwAudio.decodeAudioData(await response.arrayBuffer());})).then(()=>{fwAudioReady=true}).catch(()=>{fwAudioLoad=null});
  musicPrepare();musicPlay();fwSoundUI();
 }catch{}
}
function fwSilence(){for(const node of fwSources){try{node.stop()}catch{}}fwSources.clear()}
function fwSound(key,x=.5,volume=.4,rate=1){
 if(fwAudioMuted||!fwAudioReady||fwAudio?.state!=="running"||fwPaused||document.hidden||!dialog.open)return;
 try{const a=fwAudio.createBufferSource(),g=fwAudio.createGain();a.buffer=fwBuffers[key];a.playbackRate.value=rate;g.gain.value=volume;a.connect(g);
  if(fwAudio.createStereoPanner){const pan=fwAudio.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,(x-.5)*1.6));g.connect(pan);pan.connect(fwAudioGain)}else g.connect(fwAudioGain);
  fwSources.add(a);a.onended=()=>fwSources.delete(a);a.start();
 }catch{}
}
dialog.addEventListener("pointerdown",e=>{if(e.target!==soundButton)fwAudioUnlock()},{passive:true});
dialog.addEventListener("keydown",e=>{if(e.target!==soundButton)fwAudioUnlock()});
soundButton.onclick=()=>{if(!fwAudioMuted&&fwAudio?.state==="running"){fwAudioMuted=true;fwSilence();musicPause()}else{fwAudioMuted=false;fwAudioUnlock()}fwSoundUI()};
let fwFestivalSoundCue=0;
const fwFestivalSounds=[];
for(let group=0;group<6;group++)fwFestivalSounds.push([group*4.7,"launch"],[group*4.7+.85,"burst"]);
fwFestivalSounds.push([28.2,"title-launch"],[29,"title-burst"]);
function fwFestivalAudio(){
 while(fwFestivalSoundCue<fwFestivalSounds.length&&fwFestivalSounds[fwFestivalSoundCue][0]<=fwTime){
  const [at,kind]=fwFestivalSounds[fwFestivalSoundCue++];
  if(kind==="launch"){fwSound("launch",.25,.28,1.75);fwSound("launch",.75,.28,1.94)}
  else if(kind==="burst"){fwSound("burst",.28,.37,1);fwSound("burst",.72,.30,1.13);fwSound("crackle",.5,.23,1.06)}
  else if(kind==="title-launch"){fwSound("launch",.15,.36,1.97);fwSound("launch",.85,.36,1.83)}
  else{fwSound("finale",.5,.82);fwSound("crackle",.5,.40)}
 }
}
const festivalNames=["Cookie Creation","Jigsaw","Frostpeak Downhill","Word Salad","Snowball Defence","Santa’s Syrup Sort","Snowy Sweets","Workshop Watch","North Pole Dash","Ice Links","Snowball Knockdown","Festive Blocks","Santa’s Sorting Shift","FourFold","Snowy Crossing","Santa’s Arrow Escape","Ice Breaker","Snow Vacuum","Bauble Burst","Santa’s Letter Sort","Chimney Drop-In","Santa’s Present Stack","Shifting Maze","Christmas Village Hunt"];
const festivalAtlas=new Image();
const festivalTargets=[];let festivalAtlasReady=false;
festivalAtlas.onload=()=>{
 try {
 const src=document.createElement("canvas");src.width=160;src.height=160;const c=src.getContext("2d",{willReadFrequently:true});
 for(let n=0;n<24;n++){
  c.clearRect(0,0,160,160);c.drawImage(festivalAtlas,n%6*160,Math.floor(n/6)*160,160,160,0,0,160,160);
  const a=c.getImageData(0,0,160,160).data,pts=[];
  for(let y=5;y<155;y+=7)for(let x=5;x<155;x+=7){
   const i=(y*160+x)*4;if(a[i+3]<170)continue;
   const r=a[i],g=a[i+1],b=a[i+2],v=Math.max(r,g,b),edge=[i-28,i+28,i-4480,i+4480].some(j=>a[j+3]<100);
   if(v<60&&!edge)continue;
   const color= v<75?"#ffe7b2":"rgb("+[r,g,b].map(v=>Math.min(255,Math.round(v*.66+83))).join(",")+")";
   pts.push({x:(x-80)/160,y:(y-80)/160,color,edge,phase:(x*13+y*7)%37});
  }
  festivalTargets.push(pts);
 }
 festivalAtlasReady=festivalTargets.length===24&&festivalTargets.every(p=>p.length>30);
 }catch(e){console.warn("Ceremony icon atlas unavailable",e)}
};
festivalAtlas.src="./assets/elflympics-ui/elflympics-icons-atlas.png";
let titleTargets=null;
function festivalTitle(){
 if(titleTargets)return titleTargets;
 const c=document.createElement("canvas");c.width=600;c.height=130;const ctx=c.getContext("2d",{willReadFrequently:true});
 ctx.fillStyle="#fff";ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 100px Arial, sans-serif";ctx.fillText("Elflympics",300,66,570);
 const a=ctx.getImageData(0,0,600,130).data;titleTargets=[];
 for(let y=3;y<127;y+=5)for(let x=3;x<597;x+=5)if(a[(y*600+x)*4+3]>150)titleTargets.push({x:(x-300)/600,y:(y-65)/600,color:(x+y)%3?"#ffd88b":"#fff5d9",edge:true,phase:(x+y)%23});
 return titleTargets;
}
let fwAmbient=false,ambientCue=0;
const ambientPositions=[[.16,.28],[.82,.25],[.51,.29],[.29,.31],[.72,.30],[.12,.35],[.88,.31]];
function festivalSpark(c,pt,x,y,scale,p,alpha){
 const grow=1-Math.pow(1-Math.min(1,p/.66),3),scatter=Math.max(0,p-2.7);
 const dx=pt.x*scale*grow,dy=pt.y*scale*grow;
 const jitter=(Math.sin(pt.phase+p*4)*.6+Math.cos(pt.phase+p*2)*.6);
 const px=x+dx+scatter*dx*.18,py=y+dy+scatter*scatter*7;
 const rad=Math.max(.9,Math.min(1.8,scale/95))*(pt.edge?1.15:.92);
 c.globalAlpha=alpha*.2;c.fillStyle=pt.color;c.beginPath();c.arc(px,py,rad*2.1,0,Math.PI*2);c.fill();
 c.globalAlpha=alpha*(.8+.2*Math.sin(pt.phase+p*18));c.beginPath();c.arc(px,py,rad,0,Math.PI*2);c.fill();
 if(pt.edge||pt.phase%4===0){c.globalAlpha=alpha*.86;c.fillStyle="#fffbe6";c.beginPath();c.arc(px+jitter*.12,py,rad*.42,0,Math.PI*2);c.fill();}
}
function festivalDraw(c){
 if(fwAmbient)return;
 fireworkLayer.dataset.atlasReady=String(festivalAtlasReady);
 const time=fwTime,group=Math.min(5,Math.floor(time/4.7)),phase=time-group*4.7;
 if(time<28.2){
  const side=Math.min(fwW*.34,fwH*.17),ys=[fwH*.22,fwH*.40],xs=[fwW*.28,fwW*.72];
  fireworkLayer.dataset.iconGroup=String(group+1);
  fireworkLayer.dataset.iconNames=festivalNames.slice(group*4,group*4+4).join("|");
  for(let i=0;i<4;i++){
   const x=xs[i%2],y=ys[Math.floor(i/2)],idx=group*4+i;
   if(phase<.85){
    const k=phase/.85,root=fwW*(i%2?.90:.10),from=fwH*.76,headX=root+(x-root)*k,headY=from+(y-from)*(1-Math.pow(1-k,1.3));
    c.strokeStyle="#ffe6ac";c.globalAlpha=.85;c.lineWidth=1.6;c.beginPath();c.moveTo(headX-(x-root)*.04,headY+19);c.lineTo(headX,headY);c.stroke();c.fillStyle="#fff8df";c.beginPath();c.arc(headX,headY,2,0,Math.PI*2);c.fill();continue;
   }
   const p=phase-.85,alpha=Math.min(1,p*4,Math.max(0,(3.65-p)/.65));
   if(alpha<=0)continue;
   for(const pt of (festivalTargets[idx]||[]))festivalSpark(c,pt,x,y,side,p,alpha);
   // Labels support even a loading/failed atlas without pretending the
   // fallback is an actual icon. They sit below the particle silhouettes.
   c.globalCompositeOperation="source-over";c.textAlign="center";c.font="600 "+Math.max(9,Math.min(12,side*.11))+"px Arial";c.globalAlpha=alpha*.9;c.fillStyle="#f5e6bc";c.fillText(festivalNames[idx],x,y+side*.53,side*1.37);c.globalCompositeOperation="lighter";
  }
 }else{
  delete fireworkLayer.dataset.iconGroup;delete fireworkLayer.dataset.iconNames;fireworkLayer.dataset.word="Elflympics";
  const p=time-29.0,scale=Math.min(fwW*.94,fwH*1.1),x=fwW*.5,y=fwH*.28;
  if(p<0){
   for(let i=0;i<10;i++){const k=Math.max(0,(time-28.2)/.8),target=fwW*(.10+i*.8/9),from=fwH*.76; c.globalAlpha=.9;c.strokeStyle="#ffdf98";c.lineWidth=1.4;c.beginPath();c.moveTo(target,from+(y-from)*k+24);c.lineTo(target,from+(y-from)*k);c.stroke();}
  }else{
   const alpha=Math.min(1,p*3,Math.max(0,(6.4-p)/1.1));
   for(const pt of festivalTitle())festivalSpark(c,pt,x,y,scale,Math.min(p,3.1),alpha);
  }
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
 emerald:["#a8ffcf","#53e3b4","#daffe9","#b5f8eb"]
};
const fwCanvas=document.createElement("canvas");
fwCanvas.setAttribute("aria-hidden","true");fireworkLayer.append(fwCanvas);
let fwCtx=null;try{fwCtx=fwCanvas.getContext("2d",{alpha:true})}catch{}
const fwMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
let fwFrame=null,fwRunning=false,fwPaused=false,fwFinished=false,fwStatic=false,fwLast=0,fwTime=0,fwCue=0,fwSeed=10524,fwW=0,fwH=0,fwScale=1,fwDpr=1,fwUiAt=-1;
let fwRockets=[],fwParticles=[],fwBlooms=[];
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
function fwParticle(x,y,vx,vy,color,life,kind,scale=1){
 if(fwParticles.length>=fwLimit)return;
 fwParticles.push({x,y,vx,vy,color,life,age:0,
  drag:kind==="willow"?.988:kind==="palm"?.982:.971,
  gravity:(kind==="willow"?43:kind==="palm"?35:24)*fwScale,
  width:(kind==="willow"?.9:kind==="palm"?1.35:1.05)*Math.min(1.4,Math.max(.8,fwScale))*scale,
  tail:kind==="willow"?.12:kind==="palm"?.10:.055,
  kind,phase:fwRand()*Math.PI*2});
}
function fwBurst(q){
 fwSound(q.kind==="willow"?"crackle":"burst",q.x,fwAmbient?.25:.32,1);
 const x=q.x*fwW,y=q.y*fwH,kind=q.kind,palette=fireworksPalettes[q.palette],scale=fwScale*q.size;
 fwBlooms.push({x,y,color:palette[0],radius:48*scale,age:0,life:.52});
 const a0=fwRand()*Math.PI*2;
 const launch=(angle,speed,life,color=fwPick(palette),size=1)=>fwParticle(x,y,Math.cos(angle)*speed*scale,Math.sin(angle)*speed*scale,color,life,kind,size);
 if(kind==="snowflake"){
  // Six branching crystal arms, with a small starry core.
  for(let a=0;a<6;a++){
   const angle=a0+a*Math.PI/3;
   for(let k=1;k<=7;k++)launch(angle+(fwRand()-.5)*.017,22+k*21,1.68+fwRand()*.32,palette[k%2],1.05);
   for(const side of [-1,1])for(let k=1;k<=3;k++){
    const vx=Math.cos(angle)*89+Math.cos(angle+side*Math.PI/3)*k*20,vy=Math.sin(angle)*89+Math.sin(angle+side*Math.PI/3)*k*20;
    launch(Math.atan2(vy,vx),Math.hypot(vx,vy),1.62+fwRand()*.33,palette[0],.9);
   }
  }
 }else if(kind==="heart"){
  for(let i=0;i<64;i++){
   const t=i/64*Math.PI*2,dx=16*Math.pow(Math.sin(t),3),dy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
   launch(Math.atan2(dy,dx),Math.hypot(dx,dy)*9.3,1.7+fwRand()*.45,palette[i%palette.length],1.08);
  }
 }else if(kind==="star"){
  for(let i=0;i<75;i++){
   // Outline a five-point celestial star, not another circular peony.
   const edge=Math.floor(i/7.5)%10,u=(i/7.5)%1,r1=edge%2===0?151:69,r2=edge%2===0?69:151;
   const t=-Math.PI/2+edge*Math.PI/5,t2=t+Math.PI/5,dx=(1-u)*Math.cos(t)*r1+u*Math.cos(t2)*r2,dy=(1-u)*Math.sin(t)*r1+u*Math.sin(t2)*r2;
   launch(Math.atan2(dy,dx),Math.hypot(dx,dy),1.6+fwRand()*.38,palette[i%palette.length],1.0);
  }
 }else if(kind==="palm"){
  for(let a=0;a<12;a++){
   const angle=a0+a*Math.PI/6;
   for(let k=0;k<4;k++)launch(angle+(k-1.5)*.035,96+k*19,2.05+fwRand()*.65,k%2?palette[0]:palette[1],1.15);
  }
 }else if(kind==="willow"){
  for(let k=0;k<82;k++){
   const angle=a0+k/82*Math.PI*2+(fwRand()-.5)*.08;
   launch(angle,77+fwRand()*81,2.2+fwRand()*1.0,palette[k%palette.length],.88+fwRand()*.26);
  }
 }else{
  const amount=kind==="chrysanthemum"?88:kind==="ring"?60:72;
  for(let k=0;k<amount;k++){
   const angle=a0+k/amount*Math.PI*2+(fwRand()-.5)*.06,
    speed=kind==="ring"?135+fwRand()*6:96+fwRand()*57;
   launch(angle,speed,1.3+fwRand()*.85,palette[k%palette.length],.8+fwRand()*.45);
  }
 }
 // Tiny white/gold sparks illuminate the centres, then fade first.
 for(let k=0;k<13;k++)launch(fwRand()*Math.PI*2,18+fwRand()*42,.55+fwRand()*.6,"#fff0c7",.65);
}
function fwMove(dt){
 for(const p of fwParticles){
  p.age+=dt;const drag=Math.pow(p.drag,dt*60);
  p.vx*=drag;p.vy=p.vy*drag+p.gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
 }
 fwParticles=fwParticles.filter(p=>p.age<p.life&&p.y<fwH+100&&p.x>-100&&p.x<fwW+100);
 for(const b of fwBlooms)b.age+=dt;
 fwBlooms=fwBlooms.filter(b=>b.age<b.life);
}
function fwAdvance(dt){
 fwMove(dt);
 if(!fwAmbient)fwFestivalAudio();
 if(fwAmbient){while(ambientCue*1.8<=fwTime){const n=ambientCue++,xy=ambientPositions[n%ambientPositions.length];fwRockets.push({at:n*1.8,x:xy[0],y:xy[1],kind:n%3?"willow":"chrysanthemum",palette:["gold","ice","ruby","emerald"][n%4],size:.85,startX:n%2?.95:.05,flight:.85});fwSound("launch",xy[0],.20,1.88);}}
 while(!fwAmbient&&fwCue<fireworksCues.length&&fireworksCues[fwCue][0]<=fwTime&&fwTime>=28.2){
  const [at,x,y,kind,palette,size]=fireworksCues[fwCue++];
  const startX=x<.46?.06:x>.54?.94:(fwCue%2?.24:.76),flight=.72+fwRand()*.24;
  fwRockets.push({at,x,y,kind,palette,size,startX,flight});fwSound("launch",x,.18,1.6/.85);
 }
 for(const q of fwRockets)if(fwTime-q.at>=q.flight&&!q.burst){q.burst=true;fwBurst(q)}
 fwRockets=fwRockets.filter(q=>!q.burst);
}
function fwRocketPoint(q,p){
 p=Math.max(0,Math.min(1,p));const eased=1-Math.pow(1-p,1.24);
 return [fwW*(q.startX+(q.x-q.startX)*p),fwH*(.80+(q.y-.80)*eased)];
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
  const progress=p.age/p.life,fade=Math.pow(Math.max(0,1-progress),.85),sparkle=.72+.28*Math.sin(p.phase+p.age*(p.kind==="willow"?32:19)),alpha=fade*sparkle;
  const tx=p.x-p.vx*p.tail,ty=p.y-p.vy*p.tail;
  c.strokeStyle=p.color;c.globalAlpha=alpha*.17;c.lineWidth=p.width*3.8;
  c.beginPath();c.moveTo(tx,ty);c.lineTo(p.x,p.y);c.stroke();
  c.globalAlpha=alpha*.86;c.lineWidth=p.width;
  c.beginPath();c.moveTo(tx,ty);c.lineTo(p.x,p.y);c.stroke();
  if(alpha>.42){
   c.globalAlpha=alpha*.8;c.fillStyle="#fff5d8";c.beginPath();c.arc(p.x,p.y,p.width*.62,0,Math.PI*2);c.fill();
  }
 }
 festivalDraw(c);c.restore();
}
function fwStill(){
 fwParticles=[];fwRockets=[];fwBlooms=[];fwSeed=10524;
 for(const [x,y,kind,palette,size] of [[.17,.33,"chrysanthemum","ice",.92],[.82,.31,"heart","ruby",.83],[.50,.23,"snowflake","ice",1.05],[.35,.44,"willow","gold",.77],[.67,.43,"willow","gold",.77]])fwBurst({x,y,kind,palette,size});
 for(let i=0;i<34;i++)fwMove(1/60);
 if(!fwAmbient)fwTime=30.5;
 fwDraw();
}
function fwUi(){
 const status=support.querySelector(".finale-show-status"),bar=support.querySelector(".finale-show-progress i");
 if(!status)return;
 if(bar)bar.style.width=(fwFinished?100:Math.min(100,fwTime/fireworksDuration*100))+"%";
 const state=fwStatic?"static":fwFinished?"complete":fwPaused?"paused":"playing";
 fireworkLayer.dataset.state=state;
 if(status.dataset.state!==state){
  status.dataset.state=state;status.textContent=fwStatic?"Still celebration · reduced motion":fwFinished?"Thank you, competitors!":fwPaused?"Display paused":"A Christmas celebration in the sky";
 }
 showAction.hidden=fwStatic;showAction.textContent=fwFinished?"Replay":fwPaused?"Resume":"Pause";
 showAction.setAttribute("aria-pressed",String(fwPaused));showAction.setAttribute("aria-label",fwFinished?"Replay fireworks":fwPaused?"Resume fireworks":"Pause fireworks");
 next.textContent=fwFinished?"Continue ›":"Skip ›";next.setAttribute("aria-label",fwFinished?"Continue ceremony":"Skip fireworks and continue ceremony");
}
function fwCancelFrame(){if(fwFrame!==null)cancelAnimationFrame(fwFrame);fwFrame=null;fwLast=0}
function fwSchedule(){
 if(fwRunning&&!fwFinished&&!fwPaused&&!document.hidden&&dialog.open&&fwFrame===null)fwFrame=requestAnimationFrame(fwTick);
}
function fwTick(now){
 fwFrame=null;
 if(!fwRunning||fwFinished||fwPaused||document.hidden||!dialog.open){fwLast=0;return}
 const dt=fwLast?Math.max(0,Math.min(.12,(now-fwLast)/1000)):0;
 fwLast=now;fwTime=fwAmbient?fwTime+dt:Math.min(fireworksDuration,fwTime+dt);
 fwAdvance(dt);fwDraw();
 if(fwTime-fwUiAt>.10){fwUiAt=fwTime;const bar=support.querySelector(".finale-show-progress i");if(bar)bar.style.width=(100*fwTime/fireworksDuration)+"%";}
 if(!fwAmbient&&fwTime>=fireworksDuration){
  index++;paint();return;
 }
 fwSchedule();
}
function stopFireworks(){
 fwSilence();fwRunning=false;fwFinished=false;fwPaused=false;fwStatic=false;fwAmbient=false;fwCancelFrame();fwParticles=[];fwRockets=[];fwBlooms=[];
 delete fireworkLayer.dataset.active;delete fireworkLayer.dataset.state;delete fireworkLayer.dataset.fallback;delete fireworkLayer.dataset.iconGroup;delete fireworkLayer.dataset.iconNames;delete fireworkLayer.dataset.word;
 if(fwCtx){fwCtx.setTransform(fwDpr,0,0,fwDpr,0,0);fwCtx.clearRect(0,0,fwW,fwH)}
 next.removeAttribute("aria-label");
}
function startFireworks(ambient=false){
 stopFireworks();fwRunning=true;fwAmbient=ambient;ambientCue=0;fwFestivalSoundCue=0;fireworkLayer.dataset.active="true";fwTime=0;fwCue=0;fwSeed=10524;fwUiAt=-1;
 fwSize();
 if(!fwCtx){fwFinished=true;fwStatic=true;fireworkLayer.dataset.fallback="true";if(!fwAmbient)fwUi();return}
 if(fwMotion?.matches){fwFinished=true;fwStatic=true;fwStill();if(!fwAmbient)fwUi();else fireworkLayer.dataset.state="static";return}
 if(fwAmbient)fireworkLayer.dataset.state="ambient";else fwUi();fwSchedule();
}
showAction.onclick=()=>{
 if(!fwRunning||fwStatic)return;
 if(fwFinished){startFireworks();return}
 fwPaused=!fwPaused;if(fwPaused){fwCancelFrame();fwSilence();musicPause()}else{fwAudioUnlock();musicPlay();fwSchedule()}fwUi();
};
function fireworksVisibility(){if(document.hidden)musicPause();else musicPlay();if(!fwRunning)return;if(document.hidden){fwCancelFrame();fwSilence()}else fwSchedule()}
function fireworksResize(){if(!fwRunning)return;if(fwSize()){if(fwFinished)fwStill();else fwDraw()}}
window.addEventListener("resize",fireworksResize);
if(window.ResizeObserver)new ResizeObserver(fireworksResize).observe(fireworkLayer);
if(fwMotion?.addEventListener)fwMotion.addEventListener("change",()=>{if(fwRunning)startFireworks(fwAmbient)});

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
  const people=rows.filter(r=>r.player_id!==owner),me=rows.find(r=>r.player_id===owner);
  // Arrange smaller, more distant rows behind a larger foreground row.
  const count=rows.length,n=count<=3?1:count<=12?2:count<=24?3:4,maxCols=Math.ceil(count/n);
  const width=Math.max(0,maxCols*44+16);crowd.style.setProperty("--crowd-width",width+"px");
  const groups=Array.from({length:n},()=>[]);
  for(let i=0;i<people.length;i++)groups[i%n].push(people[i]);
  if(me){const idx=n-1;groups[idx].splice(Math.floor(groups[idx].length/2),0,me);}
  const sizes={1:[94],2:[66,88],3:[55,69,84],4:[46,57,68,82]}[n];
  const bottoms={1:[0],2:[34,0],3:[43,23,0],4:[53,36,17,0]}[n];
  for(let j=0;j<n;j++){
   const row=document.createElement("div");row.className="crowd-row";
   row.style.cssText="--row-height:"+sizes[j]+"%;--row-bottom:"+bottoms[j]+"%;--row-z:"+(j+1)+";--row-shift:"+(j%2===0&&j<n-1?12:0)+"px;--elf-width:clamp(36px,"+(100/Math.max(1,maxCols))+"%, "+(j===n-1?95:78)+"px)";
   for(const [i,r] of groups[j].entries()){
    const fig=document.createElement("figure");fig.className="crowd-elf"+(r.player_id===owner?" is-you":"");fig.dataset.playerId=r.player_id;fig.title=r.display_name;fig.setAttribute("aria-label",r.display_name+(r.player_id===owner?" (you)":""));fig.style.setProperty("--delay",(-((i*1.17+j*.63)%3.9))+"s");
    const img=document.createElement("img");img.alt=r.display_name;img.decoding="async";img.src=crowdImage(r,i+j*11);fig.append(img);row.append(fig);
   }
   crowd.append(row);
  }
  requestAnimationFrame(()=>{crowdScroll.scrollLeft=Math.max(0,(crowdScroll.scrollWidth-crowdScroll.clientWidth)/2);});
 }
 for(const elf of crowd.querySelectorAll(".crowd-elf"))elf.classList.toggle("is-spotlight",spot.has(elf.dataset.playerId));
}
function paint(){
 if(!payload||!slides[index])return;
 const s=slides[index],me=payload.me||{},last=index===slides.length-1;
 copy.innerHTML="";support.innerHTML="";
 const closingPopup=s.type==="farewell"||s.type==="complete",popup=s.type==="award"||s.type==="personal"||closingPopup,display=s.type==="fireworks";
 const keepAmbient=closingPopup&&fwAmbient&&fwRunning;if(!keepAmbient)stopFireworks();main.classList.toggle("is-popup",popup);main.classList.toggle("is-fireworks",display||closingPopup);main.classList.toggle("is-closing-popup",closingPopup);controls.classList.toggle("is-fireworks",display);showAction.hidden=!display;
 const ranks=slides.slice(0,index+1).filter(x=>x.type==="medal").map(x=>x.rank);
 const revealed=payload.medals.filter(r=>ranks.includes(Number(r.position)));
 const spot=new Set();
 if(s.type==="award")for(const r of payload.awards.filter(r=>r.kind===s.award[0]))spot.add(r.player_id);
 if(s.type==="personal")spot.add(owner);
 podium.hidden=false;podium.dataset.paused=String(popup&&!closingPopup);
 window.ElfPodium?.render(podium,revealed,false,()=>[],id=>revealed.find(r=>r.player_id===id)?.companion);
 renderCrowd(revealed,spot);
 for(const place of podium.querySelectorAll(".elf-podium-place")){
  place.classList.toggle("is-revealing",s.type==="medal"&&Number(place.dataset.rank)===s.rank);
  const ranked=revealed.filter(r=>Number(r.position)===Number(place.dataset.rank)).sort((a,b)=>String(a.player_id).localeCompare(String(b.player_id)));
  place.querySelectorAll(".elf-podium-figure").forEach((f,i)=>f.classList.toggle("is-spotlight",spot.has(ranked[i]?.player_id)));
 }
 if(s.type==="intro"){
  copy.innerHTML=title("The closing address","Welcome, competitors!","Twenty-four days of festive challenges, friendship and Christmas magic. Today we celebrate every elf who took part.");
  support.innerHTML='<p>Let the awards ceremony begin!</p>';
 }else if(s.type==="medal"){
  const rows=payload.medals.filter(r=>Number(r.position)===s.rank);
  copy.innerHTML='<span class="finale-medal medal-'+s.rank+'">'+s.rank+'</span>'+title("Championship medals",medalNames[s.rank]+" Medal"+(rows.length>1?"s":""),rows.length>1?"Joint "+ordinal(s.rank)+" place":ordinal(s.rank)+" place");
  support.innerHTML=names(rows)+'<p><strong>'+clean(points(rows[0]))+' '+(Number(rows[0].total_points)===1?"point":"points")+'</strong></p>';
 }else if(s.type==="award"){
  const [kind,name,label,symbol]=s.award,rows=payload.awards.filter(r=>r.kind===kind);
  copy.innerHTML='<div class="finale-award-icon" aria-hidden="true">'+symbol+'</div>'+title("Special awards",name,kind==="dedication"?"For completing every official event":rows.length>1?"Joint winners":"Congratulations!");
  support.innerHTML='<div class="finale-winners">'+rows.map(r=>'<div class="finale-winner">'+portrait(r)+'<strong>'+clean(r.display_name)+'</strong></div>').join("")+'</div><p class="finale-popup-value">'+clean(rows[0].value)+'</p><p class="finale-popup-label">'+clean(kind==="dedication"?"events completed":label.toLowerCase())+'</p>';
 }else if(s.type==="personal"){
  copy.innerHTML=title("Your Elflympics",me.display_name||"Competitor","Your championship in numbers");
  support.innerHTML='<div class="finale-player">'+portrait(me)+'</div><div class="finale-stats">'+stat(ordinal(me.position),"Final position")+stat(points(me),"Championship points")+stat((me.events_finished||0)+" / 24","Events completed")+stat(me.podiums||0,"Top-three finishes")+stat(me.personal_awards||0,"Personal awards")+'</div>';
 }else if(s.type==="fireworks"){
  copy.innerHTML=title("A celebration for every elf","The Grand Finale");
  support.innerHTML='<div class="finale-show-progress" aria-hidden="true"><i></i></div><span class="finale-show-status" role="status"></span>';
 }else if(s.type==="farewell"){
  copy.innerHTML=title("Elflympics 2026","Merry Christmas!","Thank you for being part of the Elflympics 2026. You made the North Pole a little brighter.");
  support.innerHTML='<p>Until next time, keep the Christmas spirit alive!</p>';
 }else{
  copy.innerHTML=title("Elflympics 2026","That’s a wrap!","The ceremony is complete. You can watch it again from Standings.");
  support.innerHTML='<p>Thank you for competing, '+clean(me.display_name||"elf")+'!</p>';
 }
 if(isolated) support.insertAdjacentHTML("beforeend",'<span class="finale-preview">Workshop preview · demonstration results only</span>');
 track.setAttribute("aria-valuemin","1");track.setAttribute("aria-valuemax",String(slides.length));track.setAttribute("aria-valuenow",String(index+1));track.firstElementChild.style.width=((index+1)/slides.length*100)+"%";
 counter.textContent=(index+1)+" / "+slides.length;back.disabled=index===0;next.textContent=last?"Finish":s.type==="intro"?"Begin ›":"Next ›";
 main.scrollTop=0;
 if(display)startFireworks();else if(closingPopup&&!keepAmbient)startFireworks(true);musicPlay();
}
function dismiss(){
 if(dialog.open)dialog.close();
}
dialog.addEventListener("close",()=>{
 stopFireworks();musicPause(true);ending=false;for(const timer of endingTimers)clearTimeout(timer);endingTimers=[];closingFade.className="finale-ending";dialog.classList.remove("is-returning");main.classList.remove("is-fireworks","is-finishing","is-closing-popup");controls.classList.remove("is-fireworks","is-finishing");close.disabled=false;next.disabled=false;showAction.hidden=true;
 podium.dataset.paused="true";window.ElfPodium?.render(podium,[],false);podium.hidden=true;
 if(owner)autoPausedOwner=owner;
 payload=null;slides=[];owner=null;index=0;crowd.replaceChildren();avatarCache.clear();crowdSignature="";
 if(previouslyFocused?.isConnected)previouslyFocused.focus({preventScroll:true});
 previouslyFocused=null;paintEntry();
});
dialog.addEventListener("cancel",e=>{e.preventDefault();dismiss()});
close.onclick=dismiss;back.onclick=()=>{if(index>0){index--;paint()}};
let ending=false,endingTimers=[];
const closingFade=document.createElement("div");closingFade.className="finale-ending";closingFade.setAttribute("aria-live","polite");closingFade.innerHTML='<span>The Elflympics Will Return</span>';dialog.querySelector(".finale-shell").append(closingFade);
function finishCeremony(){
 if(ending||!dialog.open)return;ending=true;mark();
 main.classList.add("is-finishing");controls.classList.add("is-finishing");close.disabled=true;back.disabled=true;next.disabled=true;
 const reduced=fwMotion?.matches;musicFade(reduced?1.4:3.3);
 const later=(fn,ms)=>endingTimers.push(setTimeout(()=>{if(ending&&dialog.open)fn()},ms));
 later(()=>closingFade.classList.add("to-black"),reduced?0:1900);
 later(()=>{stopFireworks();closingFade.classList.add("show-title")},reduced?100:3300);
 later(()=>closingFade.classList.remove("show-title"),reduced?1700:6600);
 later(()=>{if(isolated)window.ElfFinalStandingsPreview?.();if(typeof show==="function")show("standings");dialog.classList.add("is-returning")},reduced?1800:8100);
 later(()=>dismiss(),reduced?1850:9400);
}
next.onclick=()=>{if(ending)return;if(index+1<slides.length){index++;paint()}else finishCeremony()};
function paintEntry(){
 entry.hidden=!(winterCurrent(current())&&(finalReady()||isolated));
 entry.disabled=loading;
 entry.textContent=loading?"Loading ceremony…":isolated?"Preview Closing Ceremony":seen(current())?"Replay Closing Ceremony":"Closing Ceremony";
 if(profilePreview){profilePreview.hidden=!winterCurrent(current());profilePreview.disabled=loading;profilePreview.textContent=loading?"Loading preview…":"Preview Closing Ceremony";}
}
async function loadCrowd(id){
 const rows=[];
 for(let offset=0;;offset+=200){
  const page=await api("overall_standings?select=player_id,display_name,avatar_config,team_flag&order=player_id.asc&limit=200&offset="+offset,{expectedOwner:id});
  if(!Array.isArray(page))throw Error("Competitor crowd unavailable.");
  rows.push(...page);if(page.length<200)return rows;
 }
}
// This entirely fictional ceremony shows every screen, all medals and a busy
// arena even if the Workshop has very few test scores. No database call is made
// for it. Only the current authenticated Workshop avatar is used for "you".
function workshopCeremonyFixture(id){
 const colors=[2,4,1,0,6,3,5],hats=[0,1,3,4,5,6,7,9,2];
 const demoNames=["Demo Aurora","Demo Frost","Demo Holly","Demo Clover","Demo Pine","Demo Ember","Demo Snow","Demo Maple","Demo Berry","Demo Tinsel","Demo Wren","Demo Star","Demo Cocoa","Demo Ivy","Demo North","Demo Bell","Demo Jingle","Demo Mint","Demo Cedar","Demo Gleam","Demo Oak","Demo Noel"];
 const cfg=i=>({skin:i%8,face:i%4,hair:(i*5)%24,hairColor:(i*3)%8,eyes:i%6,eyeColor:(i*5)%6,mouth:i%3,hat:hats[i%hats.length],hatColor:colors[i%7],outfit:(i*3)%31,outfitColor:colors[(i+3)%7]});
 const flag=i=>i%4===0?{design:{shape:"rectangle",pattern:"horizontal",symbol:"snowflake",primary:"#b92f45",secondary:"#22663e",emblem:"#f8f5ee"}}:null;
 const people=demoNames.map((display_name,i)=>({player_id:"workshop-ceremony-demo-"+i,display_name,avatar_config:cfg(i),team_flag:flag(i)}));
 const me={player_id:id,display_name:"Your elf (preview)",avatar_config:state.profile?.avatar_config||cfg(5),team_flag:null,position:7,total_points:1234,total_points_display:"1234",events_finished:24,podiums:5,personal_awards:19};
 const medals=[1,2,3].map((position,i)=>({...people[i],position,total_points:[2450,2180,1960][i],total_points_display:String([2450,2180,1960][i]),events_finished:24}));
 const awards=[
  {...people[3],kind:"dedication",value:24},
  {...me,kind:"dedication",value:24},
  {...people[4],kind:"spirit",value:32},
  {...people[5],kind:"snowball",value:47},
  {...people[6],kind:"personal",value:51}
 ];
 return {owner:id,medals,awards,me,crowd:[...people,me]};
}
async function openCeremony(manual=false){
 const id=current(),preview=isolated;
 if(loading||(!finalReady()&&!preview)||!safeToOpen(id))return;
 if(!manual&&!(preview?previewRequested&&!previewOpened:!seen(id)&&autoPausedOwner!==id))return;
 loading=true;lastTry=Date.now();paintEntry();
 try{
  const [d,participants]=preview?(()=>{const d=workshopCeremonyFixture(id);return [d,d.crowd]})():await Promise.all([api("rpc/elf_finale_summary",{method:"POST",body:{},expectedOwner:id}),loadCrowd(id)]);
  if(!d||d.owner!==id||!Array.isArray(d.medals)||!Array.isArray(d.awards)||!d.me)throw Error("Ceremony results unavailable.");
  if(!Array.isArray(participants))throw Error("Competitor crowd unavailable.");
  // The public championship standings include every eligible competitor, including zero-score players.
  d.crowd=participants;
  if(!safeToOpen(id))return;
  buildScenery();crowdSignature="";avatarCache.clear();
  previouslyFocused=document.activeElement;owner=id;payload=d;slides=makeSlides(d);index=0;
  dialog.showModal();if(preview)previewOpened=true;paint();musicPlay();next.focus({preventScroll:true});
 }catch(e){if(manual)toast("Could not open the ceremony. Please try again.");console.warn("Elflympics ceremony:",e?.message||e)}
 finally{loading=false;paintEntry()}
}
entry.onclick=()=>{fwAudioUnlock();void openCeremony(true)};if(profilePreview)profilePreview.onclick=()=>{fwAudioUnlock();void openCeremony(true)};
function tick(){
 if(dialog.open&&(!winterCurrent(owner)||owner!==current())){dismiss();return}
 paintEntry();
 if(dialog.open||Date.now()-lastTry<15000)return;
 if((!isolated&&finalReady())||(previewRequested&&!previewOpened))void openCeremony(false);
}
document.addEventListener("visibilitychange",()=>{fireworksVisibility();if(!document.hidden)tick()});
window.addEventListener("focus",tick);setInterval(tick,1500);
})();
