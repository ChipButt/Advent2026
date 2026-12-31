/* A virtual glass activity. Motion never leaves this device; only an eligible
   server-owned session may complete a selected resolution. */
(() => {
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const el=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt)e.textContent=txt;return e};
 let active=null;
 const css=document.createElement('link');css.rel='stylesheet';css.href='wellness-hydration.css';document.head.append(css);
 const send=(method,args={})=>villageRequest(method,args);
 const eligible=()=>window.elfResolutionMayQualify?.('hydration-water')===true;
 function closeProof(s){if(!s||s.cancelled||s.settled)return;s.cancelled=true;if(s.id)void send('hydrationFinish',{p_id:s.id,p_op:'cancel'}).catch(()=>{});}
 async function startProof(s){if(!eligible())return;try{const r=await send('hydrationStart');if(!r?.accepted||!r.session_id)return;s.id=r.session_id;if(s.cancelled){void send('hydrationFinish',{p_id:s.id,p_op:'cancel'}).catch(()=>{});return;}if(s.finished)void finishProof(s);}catch{}}
 async function finishProof(s){if(s.cancelled||s.settled||!s.id)return;s.settled=true;try{const r=await send('hydrationFinish',{p_id:s.id,p_op:'finish'});if(r?.accepted&&r.complete){window.dispatchEvent(new CustomEvent('elf-wellness-proof',{detail:{kind:'complete',activity:'hydration-water'}}));if(r.newly_complete===true&&active===s&&s.panel.isConnected){const notice=el('div','hydration-celebration');notice.setAttribute('role','status');notice.append(el('strong','','✓'),el('span','',"New Year's resolution task complete"));s.panel.append(notice);}}}catch{}}
 function immersive(on){document.documentElement.classList.toggle('hydration-immersive',on);try{parent.ElfVillageHydrationMode?.(window,on)}catch{}}
 function stop(){immersive(false);const s=active;active=null;if(!s)return;cancelAnimationFrame(s.raf);clearTimeout(s.finishTimer);window.removeEventListener('deviceorientation',s.motion);window.removeEventListener('blur',s.blur);closeProof(s);}
 function hide(){if(!active||active.phase==='complete')return;const s=active;stop();if(s.panel.isConnected){s.status.textContent='Glass paused';s.status.hidden=false;s.action.hidden=false;s.action.textContent='Start again';s.action.disabled=false;s.action.onclick=()=>s.restart();}}
 function render(host,back){
  stop();host.replaceChildren();const panel=el('section','hydration-shell');host.append(panel);immersive(true);
  document.querySelector('#title').textContent='Water Cooler';
  const exit=el('button','hydration-exit','×');exit.type='button';exit.setAttribute('aria-label','Back to Wellness Centre');exit.onclick=()=>{stop();back()};panel.append(exit);
  const glass=el('div','hydration-glass');glass.tabIndex=0;glass.setAttribute('role','application');glass.setAttribute('aria-label','Virtual water glass. Tilt phone toward you or hold glass to drink.');glass.innerHTML=`<svg viewBox="0 0 260 500" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
  <linearGradient id="hydration-glass-shade"><stop stop-color="#b3e9ef" stop-opacity=".54"/><stop offset=".10" stop-color="#f0ffff" stop-opacity=".43"/><stop offset=".26" stop-color="#e6ffff" stop-opacity=".12"/><stop offset=".66" stop-color="#f4ffff" stop-opacity=".04"/><stop offset=".87" stop-color="#bde8ee" stop-opacity=".32"/><stop offset="1" stop-color="#285a70" stop-opacity=".6"/></linearGradient>
  <linearGradient id="hydration-liquid" x1="0" y1="0" x2=".15" y2="1"><stop stop-color="#c4f6f7" stop-opacity=".91"/><stop offset=".20" stop-color="#91dfe7" stop-opacity=".83"/><stop offset=".61" stop-color="#409fbc" stop-opacity=".90"/><stop offset="1" stop-color="#28758f" stop-opacity=".96"/></linearGradient>
  <linearGradient id="hydration-stream"><stop stop-color="#bbeef1" stop-opacity=".72"/><stop offset=".4" stop-color="#f8ffff" stop-opacity=".95"/><stop offset="1" stop-color="#7cc9db" stop-opacity=".65"/></linearGradient>
  <linearGradient id="hydration-rim" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".96"/><stop offset=".6" stop-color="#b0ebef" stop-opacity=".9"/><stop offset="1" stop-color="#558d9e" stop-opacity=".92"/></linearGradient>
  <clipPath id="hydration-inside"><path d="M13 17Q130 2 247 17L218 450Q214 477 130 478Q46 477 42 450Z"/></clipPath></defs>
  <ellipse cx="130" cy="480" rx="95" ry="11" fill="#133f40" opacity=".20"/>
  <path d="M5 16Q130 -5 255 16L227 451Q222 486 130 486Q38 486 33 451Z" fill="url(#hydration-glass-shade)" stroke="#639eac" stroke-width="2.4"/>
  <g clip-path="url(#hydration-inside)"><path data-liquid fill="url(#hydration-liquid)"/><path data-surface-shadow fill="none" stroke="#387c9b" stroke-width="2.2" opacity=".22"/><path data-surface fill="none" stroke="#e6ffff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><g data-bubbles fill="none" stroke="#ecffff" stroke-width="1.15" opacity=".75"></g>
  <path data-stream fill="none" stroke="url(#hydration-stream)" stroke-width="11" stroke-linecap="round" opacity="0"/><ellipse data-splash cx="130" cy="0" rx="17" ry="3" fill="none" stroke="#efffff" stroke-width="1.8" opacity="0"/></g>
  <ellipse cx="130" cy="17" rx="124" ry="12" fill="#eaffff" fill-opacity=".14" stroke="url(#hydration-rim)" stroke-width="3.5"/><path d="M8 18Q130 32 252 18" fill="none" stroke="#5c9aa8" stroke-width="1.4"/>
  <path d="M16 34L43 440Q45 457 62 463" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/><path d="M23 54L51 438" fill="none" stroke="#c8f5fa" stroke-width="1.8" opacity=".58"/><path d="M246 34L217 440" fill="none" stroke="#ebffff" stroke-width="2.5" opacity=".53" stroke-linecap="round"/><path d="M43 458Q130 489 217 458" fill="none" stroke="#d9f9fd" stroke-width="4" opacity=".9"/><path d="M48 469Q130 489 212 469" fill="none" stroke="#4489a5" stroke-width="1.8" opacity=".65"/>
  <path data-pour fill="none" stroke="url(#hydration-stream)" stroke-width="18" stroke-linecap="round" opacity="0"/>
  </svg>`;panel.append(glass);const intro=el('div','hydration-intro');intro.innerHTML='<img src="wellness-water-cooler.svg" alt="">';panel.append(intro);setTimeout(()=>intro.remove(),700);
  const dock=el('div','hydration-dock');const status=el('p','hydration-status');status.hidden=true;const action=el('button','hydration-action','Tap to fill');action.type='button';dock.append(status,action);panel.append(dock);
  const s={panel,glass,status,action,phase:'ready',fill:0,angle:0,target:0,roll:0,targetRoll:0,held:false,last:0,activeMs:0,finished:false,cancelled:false,settled:false,started:0,motionReady:false,restart:()=>render(host,back)};active=s;
  const liquid=glass.querySelector('[data-liquid]'),surface=glass.querySelector('[data-surface]'),surfaceShadow=glass.querySelector('[data-surface-shadow]'),stream=glass.querySelector('[data-stream]'),splash=glass.querySelector('[data-splash]'),pour=glass.querySelector('[data-pour]'),bubbles=glass.querySelector('[data-bubbles]');
  for(let i=0;i<12;i++){const b=document.createElementNS('http://www.w3.org/2000/svg','circle');b.setAttribute('r',String(1.3+(i%4)*.65));bubbles.append(b);}
  const polygon=[[13,17],[247,17],[218,450],[130,478],[42,450]];
  const area=p=>Math.abs(p.reduce((v,a,i)=>{const b=p[(i+1)%p.length];return v+a[0]*b[1]-a[1]*b[0]},0))/2,total=area(polygon);
  function below(m,b){const out=[];for(let i=0;i<polygon.length;i++){const a=polygon[i],c=polygon[(i+1)%polygon.length],da=a[1]-m*(a[0]-130)-b,dc=c[1]-m*(c[0]-130)-b;if(da>=0)out.push(a);if((da>=0)!==(dc>=0)){const t=da/(da-dc);out.push([a[0]+t*(c[0]-a[0]),a[1]+t*(c[1]-a[1])]);}}return out;}
  function paint(now){const m=Math.tan(clamp(s.roll,-34,34)*Math.PI/180),target=total*s.fill*.94;let lo=-300,hi=800;for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(area(below(m,mid))>target)lo=mid;else hi=mid;}const b=(lo+hi)/2,yl=b-130*m,yr=b+130*m,wave=s.phase==='fill'?3:Math.min(3,Math.abs(s.angle-s.target)*.3+.65),q=Math.sin(now*.005)*wave;
    const line=`M0 ${yl} Q65 ${b-65*m+q} 130 ${b} T260 ${yr}`;liquid.setAttribute('d',line+' V780H0Z');surface.setAttribute('d',line);surfaceShadow.setAttribute('d',line);surfaceShadow.setAttribute('transform','translate(0 2)');liquid.style.opacity=surface.style.opacity=s.fill>.003?'1':'0';surfaceShadow.style.opacity=s.fill>.003?'.25':'0';
    [...bubbles.children].forEach((c,i)=>{const x=45+(i*73%171),y=480-((now*.045+i*47)%450);c.setAttribute('cx',x+Math.sin(now*.001+i)*1.7);c.setAttribute('cy',y);c.style.opacity=s.fill>.01&&y>b+m*(x-130)?String(s.phase==='fill'?.8:.36):'0'});
    const filling=s.phase==='fill',streamY=clamp(b,22,475);stream.setAttribute('d',`M130 2 Q${129+Math.sin(now*.009)*2} ${streamY*.5} 130 ${streamY}`);stream.setAttribute('opacity',filling?'.88':'0');splash.setAttribute('cy',String(streamY));splash.setAttribute('rx',String(9+Math.sin(now*.014)*4));splash.setAttribute('opacity',filling?'.72':'0');
    const drinking=s.phase==='drain'&&s.angle>47&&s.fill>0;pour.setAttribute('d','M118 19 Q130 7 130 -18');pour.setAttribute('opacity',drinking?'.65':'0');glass.dataset.fill=s.fill.toFixed(3);glass.dataset.angle=s.angle.toFixed(1);glass.dataset.phase=s.phase;
  }
  function tick(now){if(active!==s)return;const dt=s.last?clamp(now-s.last,0,60):0;s.last=now;s.angle+=(s.target-s.angle)*Math.min(1,dt/100);s.roll+=(s.targetRoll-s.roll)*Math.min(1,dt/100);
    if(s.phase==='fill'){s.fill=Math.min(1,s.fill+dt/1600);if(s.fill===1){s.phase='drain';status.hidden=false;status.textContent=s.motionReady?'Tilt towards you · or hold the glass':'Hold the glass to drink';glass.focus({preventScroll:true});}}
    else if(s.phase==='drain'){if(s.angle>47){const speed=clamp((s.angle-47)/15,0,1);s.activeMs+=dt*speed;s.fill=Math.max(0,1-s.activeMs/8000);}if(s.fill===0){s.finished=true;s.phase='empty';s.target=0;s.targetRoll=0;status.hidden=true;s.finishTimer=setTimeout(()=>{if(active!==s)return;s.phase='complete';action.hidden=false;action.disabled=false;action.textContent='Back to Wellness Centre';action.onclick=()=>{if(s.ignoreClickUntil>performance.now())return;stop();back()};void finishProof(s);},2000);}}
    paint(now);if(s.phase!=='complete'||Math.abs(s.angle)>.05)s.raf=requestAnimationFrame(tick);
  }
  let neutral=null;s.motion=e=>{if(active!==s||s.held||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;if(!neutral)neutral={g:e.gamma,b:e.beta};const roll=e.gamma-neutral.g,pitch=e.beta-neutral.b;s.targetRoll=clamp(roll,-34,34);s.target=clamp(Math.abs(pitch),0,78);};
  async function enableMotion(){try{const E=window.DeviceOrientationEvent;if(!E)throw Error();if(typeof E.requestPermission==='function'&&await E.requestPermission()!=='granted')throw Error();if(active!==s)return;s.motionReady=true;glass.dataset.motion='enabled';window.addEventListener('deviceorientation',s.motion);if(s.phase==='drain')status.textContent='Tilt towards you · or hold the glass';}catch{glass.dataset.motion='unavailable';if(s.phase==='drain')status.textContent='Hold the glass to drink';}}
  function start(){if(s.phase!=='ready')return;s.phase='fill';s.started=performance.now();action.hidden=true;action.disabled=true;void enableMotion();void startProof(s);s.last=0;s.raf=requestAnimationFrame(tick);}
  action.onclick=start;
  function hold(e){if(s.phase!=='drain')return;e.preventDefault();s.held=true;s.target=70;s.targetRoll=0;try{glass.setPointerCapture(e.pointerId)}catch{}}
  function release(){if(s.held&&s.phase!=='drain')s.ignoreClickUntil=performance.now()+350;s.held=false;if(s.phase==='drain'){s.target=0;s.targetRoll=0;}}
  glass.addEventListener('pointerdown',hold);for(const e of ['pointerup','pointercancel','lostpointercapture'])glass.addEventListener(e,release);
  glass.addEventListener('keydown',e=>{if(s.phase==='drain'&&(e.key===' '||e.key==='Enter')){e.preventDefault();s.held=true;s.target=70;s.targetRoll=0}});glass.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')release()});
  s.blur=release;window.addEventListener('blur',s.blur);paint(0);
 }
 window.WellnessHydration={render,stop,hide};
})();
