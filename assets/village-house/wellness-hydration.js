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
 function stop(){const s=active;active=null;if(!s)return;cancelAnimationFrame(s.raf);clearTimeout(s.finishTimer);window.removeEventListener('deviceorientation',s.motion);window.removeEventListener('blur',s.blur);closeProof(s);}
 function hide(){if(!active||active.phase==='complete')return;const s=active;stop();if(s.panel.isConnected){s.status.textContent='Glass paused. Start again when ready.';s.action.textContent='Start again';s.action.disabled=false;s.action.onclick=()=>s.restart();s.mode.hidden=true;}}
 function render(host,back){
  stop();host.replaceChildren();const panel=el('section','hydration-shell');host.append(panel);
  document.querySelector('#title').textContent='Water Cooler';
  const exit=el('button','gym-close gym-back','Back to Wellness Centre');exit.type='button';exit.onclick=()=>{stop();back()};panel.append(exit);
  const glass=el('div','hydration-glass');glass.innerHTML=`<svg viewBox="0 0 260 380" xmlns="http://www.w3.org/2000/svg" aria-label="Virtual water glass" role="img">
  <defs><linearGradient id="hydration-glass-shade"><stop stop-color="#b3e9ef" stop-opacity=".48"/><stop offset=".2" stop-color="#e6ffff" stop-opacity=".2"/><stop offset=".65" stop-color="#f4ffff" stop-opacity=".08"/><stop offset="1" stop-color="#579cb2" stop-opacity=".35"/></linearGradient><linearGradient id="hydration-liquid" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a8f2f4" stop-opacity=".89"/><stop offset=".55" stop-color="#36aaca" stop-opacity=".88"/><stop offset="1" stop-color="#1c779b" stop-opacity=".92"/></linearGradient><clipPath id="hydration-inside"><path d="M32 47Q130 18 228 47L202 329Q195 349 130 350Q65 349 58 329Z"/></clipPath></defs>
  <ellipse cx="130" cy="356" rx="82" ry="14" fill="#133f40" opacity=".22"/>
  <path d="M24 45Q130 12 236 45L210 332Q203 360 130 361Q57 360 50 332Z" fill="url(#hydration-glass-shade)" stroke="#639eac" stroke-width="3"/>
  <g clip-path="url(#hydration-inside)"><path data-liquid fill="url(#hydration-liquid)"/><path data-surface fill="none" stroke="#dffffe" stroke-width="3.8" stroke-linecap="round" opacity=".9"/><g data-bubbles fill="none" stroke="#ecffff" stroke-width="1.6" opacity=".75"></g></g>
  <ellipse cx="130" cy="45" rx="106" ry="22" fill="#eaffff" fill-opacity=".12" stroke="#bcf0f2" stroke-width="4"/><path d="M31 47Q130 64 229 47" fill="none" stroke="#5c9aa8" stroke-width="1.5"/>
  <path d="M41 70L66 319Q68 330 81 334" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".68"/><path d="M222 69L198 319" fill="none" stroke="#e1ffff" stroke-width="3" opacity=".55" stroke-linecap="round"/><path d="M64 337Q130 358 196 337" fill="none" stroke="#d9f9fd" stroke-width="5" opacity=".8"/><path data-pour fill="none" stroke="#95e6ee" stroke-width="7" stroke-linecap="round" opacity="0"/>
  </svg>`;panel.append(glass);const intro=el('div','hydration-intro');intro.innerHTML='<img src="wellness-water-cooler.svg" alt="">';panel.append(intro);setTimeout(()=>intro.remove(),700);
  const dock=el('div','hydration-dock');const status=el('p','hydration-status','Fill your glass');const action=el('button','hydration-action','Tap to fill');action.type='button';const mode=el('button','hydration-mode','Use phone tilt');mode.type='button';mode.hidden=true;dock.append(status,action,mode);panel.append(dock);
  const s={panel,glass,status,action,mode,phase:'ready',fill:0,angle:0,target:0,held:false,last:0,activeMs:0,finished:false,cancelled:false,settled:false,started:0,restart:()=>render(host,back)};active=s;
  const liquid=glass.querySelector('[data-liquid]'),surface=glass.querySelector('[data-surface]'),pour=glass.querySelector('[data-pour]'),bubbles=glass.querySelector('[data-bubbles]');
  for(let i=0;i<15;i++){const b=document.createElementNS('http://www.w3.org/2000/svg','circle');b.setAttribute('r',String(1.8+(i%4)*.8));bubbles.append(b);}
  // The water surface is a plane, clipped against the glass; solve its
  // intercept by area so a tilt doesn't mysteriously change water volume.
  const polygon=[[32,47],[228,47],[202,329],[130,350],[58,329]];
  const area=p=>Math.abs(p.reduce((v,a,i)=>{const b=p[(i+1)%p.length];return v+a[0]*b[1]-a[1]*b[0]},0))/2;
  const total=area(polygon);
  function below(m,b){const out=[];for(let i=0;i<polygon.length;i++){const a=polygon[i],c=polygon[(i+1)%polygon.length],da=a[1]-m*(a[0]-130)-b,dc=c[1]-m*(c[0]-130)-b;if(da>=0)out.push(a);if((da>=0)!==(dc>=0)){const t=da/(da-dc);out.push([a[0]+t*(c[0]-a[0]),a[1]+t*(c[1]-a[1])]);}}return out;}
  function paint(now){const m=Math.tan(s.angle*Math.PI/180),target=total*s.fill*.93;let lo=-400,hi=800;for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(area(below(m,mid))>target)lo=mid;else hi=mid;}const b=(lo+hi)/2,yl=b-130*m,yr=b+130*m;liquid.setAttribute('d',`M0 ${yl}L260 ${yr}V760H0Z`);surface.setAttribute('d',`M0 ${yl}L260 ${yr}`);surface.style.opacity=s.fill>.005?'1':'0';liquid.style.opacity=s.fill>.005?'1':'0';
   [...bubbles.children].forEach((c,i)=>{const x=62+(i*71%137),y=350-((now*.035+i*31)%300);c.setAttribute('cx',x);c.setAttribute('cy',y);c.style.opacity=s.fill>.01&&y>b+m*(x-130)?'.75':'0'});
   const spilling=s.phase==='drain'&&Math.abs(s.angle)>47&&s.fill>0;pour.setAttribute('d',s.angle>0?'M36 48Q-4 46 -15 100':'M224 48Q264 46 275 100');pour.setAttribute('opacity',spilling?'.8':'0');glass.dataset.fill=s.fill.toFixed(3);glass.dataset.angle=s.angle.toFixed(1);glass.dataset.phase=s.phase;
  }
  function tick(now){if(active!==s)return;const dt=s.last?clamp(now-s.last,0,60):0;s.last=now;s.angle+=(s.target-s.angle)*Math.min(1,dt/100);
   if(s.phase==='fill'){s.fill=Math.min(1,s.fill+dt/1200);if(s.fill===1){s.phase='drain';status.textContent='Tilt your phone or hold to drink';action.textContent='Hold to drink';action.disabled=false;mode.hidden=false;}}
   else if(s.phase==='drain'){if(Math.abs(s.angle)>47){const speed=clamp((Math.abs(s.angle)-47)/15,0,1);s.activeMs+=dt*speed;s.fill=Math.max(0,1-s.activeMs/8000);}if(s.fill===0){s.finished=true;s.phase='empty';s.target=0;status.textContent='Glass empty';mode.hidden=true;action.disabled=true;action.textContent='Well done';s.finishTimer=setTimeout(()=>{if(active!==s)return;s.phase='complete';action.disabled=false;action.textContent='Back to Wellness Centre';action.onclick=()=>{if(s.ignoreClickUntil>performance.now())return;stop();back()};void finishProof(s);},2000);}}
   paint(now);if(s.phase!=='complete'||Math.abs(s.angle)>.05)s.raf=requestAnimationFrame(tick);
  }
  function start(){if(s.phase!=='ready')return;s.phase='fill';s.started=performance.now();action.disabled=true;status.textContent='Filling your glass…';void startProof(s);}
  action.onclick=start;
  function hold(e){if(s.phase!=='drain')return;e.preventDefault();s.held=true;s.target=70;try{action.setPointerCapture(e.pointerId)}catch{}}
  function release(){if(s.held&&s.phase!=='drain')s.ignoreClickUntil=performance.now()+350;s.held=false;if(s.phase==='drain')s.target=0;}
  action.addEventListener('pointerdown',hold);for(const e of ['pointerup','pointercancel','lostpointercapture'])action.addEventListener(e,release);
  action.addEventListener('keydown',e=>{if(s.phase==='drain'&&(e.key===' '||e.key==='Enter')){e.preventDefault();s.held=true;s.target=70}});action.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')release()});
  s.blur=release;window.addEventListener('blur',s.blur);
  let neutral=null;s.motion=e=>{if(active!==s||s.phase!=='drain'||s.held||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;if(!neutral)neutral={g:e.gamma,b:e.beta};const roll=e.gamma-neutral.g,pitch=e.beta-neutral.b;s.target=clamp(Math.abs(roll)>=Math.abs(pitch)?roll:Math.sign(pitch)*Math.abs(pitch),-78,78);};
  mode.onclick=async()=>{try{const E=window.DeviceOrientationEvent;if(!E)throw Error();if(typeof E.requestPermission==='function'&&await E.requestPermission()!=='granted')throw Error();if(active!==s)return;neutral=null;window.addEventListener('deviceorientation',s.motion);mode.textContent='Tilt enabled';mode.disabled=true;status.textContent='Tilt your phone to drink, or hold below';}catch{status.textContent='Hold the button to drink';mode.textContent='Tilt unavailable';mode.disabled=true;}};
  paint(0);s.raf=requestAnimationFrame(tick);
 }
 window.WellnessHydration={render,stop,hide};
})();
