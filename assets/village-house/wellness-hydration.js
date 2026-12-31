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
 function celebrateOnReturn(s){if(!s.returned||!s.freshReceipt||s.celebrated)return;s.celebrated=true;window.dispatchEvent(new CustomEvent('elf-resolution-celebrate',{detail:{key:'hydration-water'}}));}
 async function finishProof(s){if(s.cancelled||s.settled||!s.id)return;s.settled=true;try{const r=await send('hydrationFinish',{p_id:s.id,p_op:'finish'});if(r?.accepted&&r.complete){window.dispatchEvent(new CustomEvent('elf-wellness-proof',{detail:{kind:'complete',activity:'hydration-water',deferCelebration:true}}));s.freshReceipt=r.newly_complete===true;celebrateOnReturn(s);}}catch{}}
 function immersive(on){document.documentElement.classList.toggle('hydration-immersive',on);try{parent.ElfVillageHydrationMode?.(window,on)}catch{}}
 function stop(){immersive(false);const s=active;active=null;if(!s)return;cancelAnimationFrame(s.raf);clearTimeout(s.finishTimer);window.removeEventListener('deviceorientation',s.motion);window.removeEventListener('blur',s.blur);closeProof(s);}
 function hide(){if(!active||active.phase==='complete')return;const s=active;stop();if(s.panel.isConnected){s.status.textContent='Glass paused';s.status.hidden=false;s.action.hidden=false;s.action.textContent='Start again';s.action.disabled=false;s.action.onclick=()=>s.restart();}}
 function render(host,back){
  stop();host.replaceChildren();const panel=el('section','hydration-shell');host.append(panel);immersive(true);
  document.querySelector('#title').textContent='Water Cooler';
  const exit=el('button','hydration-exit','×');exit.type='button';exit.setAttribute('aria-label','Back to Wellness Centre');exit.onclick=()=>{if(s.phase==='complete')returnToReception();else{stop();back()}};panel.append(exit);
  const glass=el('div','hydration-glass');glass.tabIndex=0;glass.setAttribute('role','application');glass.setAttribute('aria-label','Virtual water glass. Tilt phone toward you or hold glass to drink.');glass.innerHTML=`<svg viewBox="0 0 260 500" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
  <linearGradient id="hydration-glass-shade"><stop stop-color="#b3e9ef" stop-opacity=".54"/><stop offset=".10" stop-color="#f0ffff" stop-opacity=".43"/><stop offset=".26" stop-color="#e6ffff" stop-opacity=".12"/><stop offset=".66" stop-color="#f4ffff" stop-opacity=".04"/><stop offset=".87" stop-color="#bde8ee" stop-opacity=".32"/><stop offset="1" stop-color="#285a70" stop-opacity=".6"/></linearGradient>
  <linearGradient id="hydration-liquid" x1="0" y1="0" x2=".12" y2="1"><stop stop-color="#f2ffff" stop-opacity=".38"/><stop offset=".16" stop-color="#c1eeee" stop-opacity=".31"/><stop offset=".62" stop-color="#84cbd3" stop-opacity=".45"/><stop offset="1" stop-color="#68aabe" stop-opacity=".57"/></linearGradient>
  <linearGradient id="hydration-refraction"><stop stop-color="#3d8995" stop-opacity=".32"/><stop offset=".09" stop-color="#f1ffff" stop-opacity=".64"/><stop offset=".17" stop-color="#d0f2ef" stop-opacity=".16"/><stop offset=".45" stop-color="#e6ffff" stop-opacity=".08"/><stop offset=".76" stop-color="#eaffff" stop-opacity=".13"/><stop offset=".91" stop-color="#faffff" stop-opacity=".55"/><stop offset="1" stop-color="#377f8b" stop-opacity=".29"/></linearGradient>
  <linearGradient id="hydration-stream"><stop stop-color="#bbeef1" stop-opacity=".72"/><stop offset=".4" stop-color="#f8ffff" stop-opacity=".95"/><stop offset="1" stop-color="#7cc9db" stop-opacity=".65"/></linearGradient>
  
  <clipPath id="hydration-water-plane"><path data-water-clip/></clipPath><clipPath id="hydration-inside"><path d="M2 -4H258L218 450Q214 477 130 478Q46 477 42 450Z"/></clipPath></defs>
  <ellipse cx="130" cy="480" rx="95" ry="11" fill="#133f40" opacity=".20"/>
  <path d="M0 -4H260L227 451Q222 486 130 486Q38 486 33 451Z" fill="url(#hydration-glass-shade)" stroke="#639eac" stroke-width="2.4"/>
  <g clip-path="url(#hydration-inside)"><path data-liquid fill="url(#hydration-liquid)"/><g data-refraction clip-path="url(#hydration-water-plane)"><path d="M2 -4H258L218 450Q214 477 130 478Q46 477 42 450Z" fill="url(#hydration-refraction)"/><path d="M18 -2Q20 210 51 455M243 -2Q241 225 209 455" fill="none" stroke="#f5ffff" stroke-width="3.5" opacity=".21"/><path d="M40 442Q130 476 220 442M48 454Q130 471 212 454" fill="none" stroke="#f1fdff" stroke-width="2.5" opacity=".4"/></g><path data-surface-shadow fill="none" stroke="#387c9b" stroke-width="2.2" opacity=".22"/><path data-surface fill="none" stroke="#e6ffff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
  <path data-stream fill="none" stroke="url(#hydration-stream)" stroke-width="11" stroke-linecap="round" opacity="0"/><ellipse data-splash cx="130" cy="0" rx="17" ry="3" fill="none" stroke="#efffff" stroke-width="1.8" opacity="0"/><ellipse data-ripple cx="130" cy="0" rx="24" ry="4" fill="none" stroke="#d7ffff" stroke-width=".9" opacity="0"/></g>
  
  <path d="M2 -4L43 440Q45 457 62 463" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/><path d="M8 -4L51 438" fill="none" stroke="#c8f5fa" stroke-width="1.8" opacity=".58"/><path d="M258 -4L217 440" fill="none" stroke="#ebffff" stroke-width="2.5" opacity=".53" stroke-linecap="round"/><path d="M43 458Q130 489 217 458" fill="none" stroke="#d9f9fd" stroke-width="4" opacity=".9"/><path d="M48 469Q130 489 212 469" fill="none" stroke="#4489a5" stroke-width="1.8" opacity=".65"/>
  <path data-pour fill="none" stroke="url(#hydration-stream)" stroke-width="18" stroke-linecap="round" opacity="0"/>
  </svg>`;panel.append(glass);const intro=el('div','hydration-intro');intro.innerHTML='<img src="wellness-water-cooler.svg" alt="">';panel.append(intro);setTimeout(()=>intro.remove(),700);
  const dock=el('div','hydration-dock');const status=el('p','hydration-status');status.hidden=true;const action=el('button','hydration-action','Tap to fill');action.type='button';dock.append(status,action);panel.append(dock);
  const s={panel,glass,status,action,phase:'ready',fill:0,angle:0,target:0,roll:0,targetRoll:0,held:false,last:0,activeMs:0,finished:false,cancelled:false,settled:false,started:0,motionReady:false,restart:()=>render(host,back)};active=s;
  const liquid=glass.querySelector('[data-liquid]'),waterClip=glass.querySelector('[data-water-clip]'),refraction=glass.querySelector('[data-refraction]'),ripple=glass.querySelector('[data-ripple]'),surface=glass.querySelector('[data-surface]'),surfaceShadow=glass.querySelector('[data-surface-shadow]'),stream=glass.querySelector('[data-stream]'),splash=glass.querySelector('[data-splash]'),pour=glass.querySelector('[data-pour]');
  // A lightweight 33-node damped spring surface with nearest-neighbour
  // coupling. Each point responds to the glass's acceleration and to the
  // incoming stream. Numerical column integration solves the surface's
  // intercept against the actual glass cross-section, conserving fill area
  // during slosh even when a wave meets the top edge or tapered glass walls.
  const polygon=[[2,0],[258,0],[218,450],[130,478],[42,450]],N=33,W=260;
  const wave=new Float64Array(N),velocity=new Float64Array(N),accel=new Float64Array(N),columns=[];
  for(let i=0;i<72;i++){const x=(i+.5)*W/72,ys=[];for(let j=0;j<polygon.length;j++){const a=polygon[j],b=polygon[(j+1)%polygon.length];if(x>=Math.min(a[0],b[0])&&x<Math.max(a[0],b[0]))ys.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));}if(ys.length===2){const ix=x/W*(N-1);columns.push({x,top:Math.min(...ys),bottom:Math.max(...ys),i:Math.min(N-2,Math.floor(ix)),f:ix-Math.floor(ix)});}}
  const total=columns.reduce((a,c)=>a+c.bottom-c.top,0);
  let previousRoll=0,previousAngle=0;
  function advanceFluid(dt){
   const rollKick=s.roll-previousRoll,pitchKick=s.angle-previousAngle;previousRoll=s.roll;previousAngle=s.angle;
   for(let i=0;i<N;i++){const n=(i-(N-1)/2)/((N-1)/2);velocity[i]+=rollKick*n*.9+pitchKick*(1-2*n*n)*.3;}
   const sub=Math.max(1,Math.ceil(dt/8.333)),h=dt/sub/1000;
   for(let step=0;step<sub;step++){for(let i=0;i<N;i++){const l=wave[Math.max(0,i-1)],r=wave[Math.min(N-1,i+1)],distance=(i-(N-1)/2)/1.7;const pressure=s.phase==='fill'?90*Math.exp(-distance*distance):0;accel[i]=190*(l+r-2*wave[i])-25*wave[i]-7.6*velocity[i]+pressure;}
    for(let i=0;i<N;i++){velocity[i]+=accel[i]*h;wave[i]=clamp(wave[i]+velocity[i]*h,-12,12);}}
  }
  function areaAt(m,b){let result=0;for(const c of columns){const y=b+m*(c.x-130)+wave[c.i]*(1-c.f)+wave[c.i+1]*c.f;result+=Math.max(0,c.bottom-Math.max(c.top,y));}return result;}
  function paint(now){const m=Math.tan(clamp(s.roll,-34,34)*Math.PI/180),target=total*s.fill*.986;let lo=-300,hi=800;for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(areaAt(m,mid)>target)lo=mid;else hi=mid;}const b=(lo+hi)/2;
    const points=[];for(let i=0;i<N;i++){const x=i*W/(N-1);points.push([x,b+m*(x-130)+wave[i]]);}
    // Shape-preserving quadratic segments through adjacent node midpoints.
    let line=`M0 ${points[0][1]}`;for(let i=1;i<N-1;i++){const a=points[i],c=points[i+1];line+=` Q${a[0]} ${a[1]} ${(a[0]+c[0])/2} ${(a[1]+c[1])/2}`;}line+=` L260 ${points[N-1][1]}`;
    liquid.setAttribute('d',line+' V780H0Z');waterClip.setAttribute('d',line+' V780H0Z');refraction.style.opacity=s.fill>.003?'1':'0';surface.setAttribute('d',line);surfaceShadow.setAttribute('d',line);surfaceShadow.setAttribute('transform','translate(0 2)');liquid.style.opacity=surface.style.opacity=s.fill>.003?'1':'0';surfaceShadow.style.opacity=s.fill>.003?'.25':'0';

    const filling=s.phase==='fill',streamY=clamp(points[(N-1)/2][1],5,475);stream.setAttribute('d',`M130 -2 Q${129+Math.sin(now*.009)*2} ${streamY*.5} 130 ${streamY}`);stream.setAttribute('opacity',filling?'.88':'0');splash.setAttribute('cy',String(streamY));splash.setAttribute('rx',String(9+Math.sin(now*.014)*4));splash.setAttribute('opacity',filling?'.72':'0');ripple.setAttribute('cy',String(streamY+1));const pulse=(now%440)/440;ripple.setAttribute('rx',String(13+21*pulse));ripple.setAttribute('ry',String(2.5+2*pulse));ripple.setAttribute('opacity',filling?String(.44*(1-pulse)):'0');
    const drinking=s.phase==='drain'&&s.angle>47&&s.fill>0;pour.setAttribute('d','M122 7 Q130 2 130 -18');pour.setAttribute('opacity',drinking?'.65':'0');glass.dataset.fill=s.fill.toFixed(3);glass.dataset.angle=s.angle.toFixed(1);glass.dataset.phase=s.phase;glass.dataset.surfaceArea=String(total?areaAt(m,b)/total:0);glass.dataset.slosh=String(Math.max(...wave)-Math.min(...wave));
  }
  function tick(now){if(active!==s)return;const dt=s.last?clamp(now-s.last,0,60):0;s.last=now;s.angle+=(s.target-s.angle)*Math.min(1,dt/100);s.roll+=(s.targetRoll-s.roll)*Math.min(1,dt/100);advanceFluid(dt);
    if(s.phase==='fill'){s.fill=Math.min(1,s.fill+dt/1600);if(s.fill===1){s.phase='drain';status.hidden=false;status.textContent=s.motionReady?'Tilt towards you · or hold the glass':'Hold the glass to drink';glass.focus({preventScroll:true});}}
    else if(s.phase==='drain'){if(s.angle>47){const speed=clamp((s.angle-47)/15,0,1);s.activeMs+=dt*speed;s.fill=Math.max(0,1-s.activeMs/8000);}if(s.fill===0){s.finished=true;s.phase='empty';s.target=0;s.targetRoll=0;status.hidden=true;s.finishTimer=setTimeout(()=>{if(active!==s)return;s.phase='complete';const result=el('h2','hydration-result','Thirst quenched!');result.setAttribute('role','status');panel.append(result);action.hidden=false;action.disabled=false;action.textContent='Back to Wellness Centre';action.onclick=()=>{if(s.ignoreClickUntil>performance.now())return;returnToReception()};void finishProof(s);},2000);}}
    paint(now);if(s.phase!=='complete'||Math.abs(s.angle)>.05)s.raf=requestAnimationFrame(tick);
  }
  function returnToReception(){s.returned=true;stop();back();queueMicrotask(()=>celebrateOnReturn(s));}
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
