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
 function stop(){document.documentElement.classList.remove('hydration-cooler-active');immersive(false);const s=active;active=null;if(!s)return;cancelAnimationFrame(s.raf);clearTimeout(s.finishTimer);window.removeEventListener('deviceorientation',s.motion);window.removeEventListener('blur',s.blur);window.removeEventListener('orientationchange',s.orientationChanged);window.removeEventListener('resize',s.orientationChanged);screen.orientation?.removeEventListener?.('change',s.orientationChanged);if(s.orientationLocked){try{screen.orientation?.unlock?.()}catch{}}closeProof(s);}
 function hide(){if(!active||active.phase==='complete')return;const s=active;stop();if(s.panel.isConnected){s.status.textContent='Glass paused';s.status.hidden=false;s.action.hidden=false;s.action.textContent='Start again';s.action.disabled=false;s.action.onclick=()=>s.restart();}}
 function render(host,back){
  stop();host.replaceChildren();document.documentElement.classList.add('hydration-cooler-active');document.querySelector('#title').textContent='Water Cooler';const panel=el('section','hydration-cooler-stage');
  const exit=el('button','gym-back hydration-cooler-back','Back to Wellness Centre');exit.type='button';exit.onclick=back;panel.append(exit);
  const scene=el('div','hydration-cooler-scene'),board=el('div','hydration-cooler-board'),machine=el('img','hydration-cooler-art');machine.src='wellness-water-cooler.svg';machine.alt='Water cooler';board.append(machine);
  const pick=el('button','hydration-pickup');pick.type='button';pick.dataset.hydrationPickup='';pick.setAttribute('aria-label','Pick up empty glass');pick.innerHTML='<svg viewBox="0 0 260 500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pickup-clear"><stop stop-color="#a8e0e8" stop-opacity=".58"/><stop offset=".3" stop-color="#eaffff" stop-opacity=".25"/><stop offset=".78" stop-color="#eaffff" stop-opacity=".16"/><stop offset="1" stop-color="#6fa2b0" stop-opacity=".52"/></linearGradient></defs><path d="M0 4H260L227 451Q222 486 130 486Q38 486 33 451Z" fill="url(#pickup-clear)" stroke="#9dc7ce" stroke-width="8" stroke-linejoin="round"/><path d="M33 451Q38 486 130 486Q222 486 227 451L218 450Q214 477 130 478Q46 477 42 450Z" fill="#d9fffa" opacity=".45"/></svg>';pick.onclick=()=>renderGlass(host,back);board.append(pick);scene.append(board);panel.append(scene,el('p','hydration-pickup-hint','Tap the glass to pick it up'));host.append(panel);
 }
 function renderGlass(host,back){
  stop();host.replaceChildren();const panel=el('section','hydration-shell');host.append(panel);immersive(true);
  document.querySelector('#title').textContent='Water Cooler';
  const glass=el('div','hydration-glass');glass.tabIndex=0;glass.setAttribute('role','application');glass.setAttribute('aria-label','Virtual water glass. Tilt phone toward you or hold glass to drink.');glass.innerHTML=`<svg viewBox="0 0 260 500" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
  <linearGradient id="hydration-glass-shade"><stop stop-color="#b3e9ef" stop-opacity=".54"/><stop offset=".10" stop-color="#f0ffff" stop-opacity=".43"/><stop offset=".26" stop-color="#e6ffff" stop-opacity=".12"/><stop offset=".66" stop-color="#f4ffff" stop-opacity=".04"/><stop offset=".87" stop-color="#bde8ee" stop-opacity=".32"/><stop offset="1" stop-color="#285a70" stop-opacity=".6"/></linearGradient>
  <linearGradient id="hydration-liquid" x1="0%" y1="0%" x2="18%" y2="100%"><stop stop-color="#f3ffff" stop-opacity=".53"/><stop offset=".16" stop-color="#d6f7fb" stop-opacity=".34"/><stop offset=".64" stop-color="#94d1e1" stop-opacity=".50"/><stop offset="1" stop-color="#689eb7" stop-opacity=".62"/></linearGradient>
  <linearGradient id="hydration-meniscus" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#eaffff" stop-opacity=".24"/><stop offset=".66" stop-color="#a9dee6" stop-opacity=".55"/><stop offset="1" stop-color="#6ca7bf" stop-opacity=".36"/></linearGradient>
  <linearGradient id="hydration-refraction"><stop stop-color="#3d8995" stop-opacity=".32"/><stop offset=".09" stop-color="#f1ffff" stop-opacity=".64"/><stop offset=".17" stop-color="#d0f2ef" stop-opacity=".16"/><stop offset=".45" stop-color="#e6ffff" stop-opacity=".08"/><stop offset=".76" stop-color="#eaffff" stop-opacity=".13"/><stop offset=".91" stop-color="#faffff" stop-opacity=".55"/><stop offset="1" stop-color="#377f8b" stop-opacity=".29"/></linearGradient>
  <linearGradient id="hydration-base" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d9fff8" stop-opacity=".04"/><stop offset=".64" stop-color="#f0fffc" stop-opacity=".52"/><stop offset="1" stop-color="#497c86" stop-opacity=".35"/></linearGradient>
  <linearGradient id="hydration-stream"><stop stop-color="#bbeef1" stop-opacity=".72"/><stop offset=".4" stop-color="#f8ffff" stop-opacity=".95"/><stop offset="1" stop-color="#7cc9db" stop-opacity=".65"/></linearGradient>
  
  <clipPath id="hydration-water-plane"><path data-water-clip/></clipPath><clipPath id="hydration-inside"><path d="M2 -4H258L218 450Q214 477 130 478Q46 477 42 450Z"/></clipPath></defs>
  <ellipse cx="130" cy="480" rx="95" ry="11" fill="#133f40" opacity=".20"/>
  <path d="M0 -4H260L227 451Q222 486 130 486Q38 486 33 451Z" fill="url(#hydration-glass-shade)" stroke="#6297a0" stroke-opacity=".66" stroke-width="1.35"/>
  <g clip-path="url(#hydration-inside)"><path data-liquid fill="url(#hydration-liquid)"/><g data-refraction clip-path="url(#hydration-water-plane)"><path d="M2 -4H258L218 450Q214 477 130 478Q46 477 42 450Z" fill="url(#hydration-refraction)"/></g><path data-depth-plane fill="url(#hydration-meniscus)" opacity="0"/><path data-pitch-liquid fill="url(#hydration-liquid)" opacity="0"/><path data-pitch-surface fill="none" stroke="#efffff" stroke-width="2.5" opacity="0"/><path data-surface-shadow fill="none" stroke="#387c9b" stroke-width="2.2" opacity=".22"/><path data-surface fill="none" stroke="#e6ffff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
  <path data-stream fill="none" stroke="url(#hydration-stream)" stroke-width="11" stroke-linecap="round" opacity="0"/><ellipse data-splash cx="130" cy="0" rx="17" ry="3" fill="none" stroke="#efffff" stroke-width="1.8" opacity="0"/><ellipse data-ripple cx="130" cy="0" rx="24" ry="4" fill="none" stroke="#d7ffff" stroke-width=".9" opacity="0"/></g>
  
  <path d="M33 451Q38 486 130 486Q222 486 227 451L218 450Q214 477 130 478Q46 477 42 450Z" fill="url(#hydration-base)"/>
  </svg>`;panel.append(glass);
  const dock=el('div','hydration-dock');const status=el('p','hydration-status');status.hidden=true;const action=el('button','hydration-action','Tap to fill');action.type='button';dock.append(status,action);panel.append(dock);
  const s={panel,glass,status,action,phase:'ready',fill:0,fillProgress:0,angle:0,roll:0,gravity:{x:0,y:1,z:0},targetGravity:{x:0,y:1,z:0},held:false,last:0,spill:0,finished:false,cancelled:false,settled:false,started:0,motionReady:false,restart:()=>renderGlass(host,back)};active=s;
  const liquid=glass.querySelector('[data-liquid]'),waterClip=glass.querySelector('[data-water-clip]'),refraction=glass.querySelector('[data-refraction]'),ripple=glass.querySelector('[data-ripple]'),depthPlane=glass.querySelector('[data-depth-plane]'),pitchLiquid=glass.querySelector('[data-pitch-liquid]'),pitchSurface=glass.querySelector('[data-pitch-surface]'),surface=glass.querySelector('[data-surface]'),surfaceShadow=glass.querySelector('[data-surface-shadow]'),stream=glass.querySelector('[data-stream]'),splash=glass.querySelector('[data-splash]');
  // A lightweight 33-node damped spring surface with nearest-neighbour
  // coupling. Each point responds to the glass's acceleration and to the
  // incoming stream. Numerical column integration solves the surface's
  // intercept against the actual glass cross-section, conserving fill area
  // during slosh even when a wave meets the top edge or tapered glass walls.
  const polygon=[[2,0],[258,0],[218,450],[130,478],[42,450]],N=33,W=260;
  const wave=new Float64Array(N),velocity=new Float64Array(N),accel=new Float64Array(N),columns=[];
  for(let i=0;i<72;i++){const x=(i+.5)*W/72,ys=[];for(let j=0;j<polygon.length;j++){const a=polygon[j],b=polygon[(j+1)%polygon.length];if(x>=Math.min(a[0],b[0])&&x<Math.max(a[0],b[0]))ys.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));}if(ys.length===2){const ix=x/W*(N-1);columns.push({x,top:Math.min(...ys),bottom:Math.max(...ys),i:Math.min(N-2,Math.floor(ix)),f:ix-Math.floor(ix)});}}
  const total=columns.reduce((a,c)=>a+c.bottom-c.top,0);
  let previousX=0,previousZ=0,lastPourMark=0;
  function advanceFluid(dt){
   const {x,z}=s.gravity,rollKick=(x-previousX)*180/Math.PI,pitchKick=(z-previousZ)*180/Math.PI;previousX=x;previousZ=z;
   // Edge-localized acceleration launches real travelling crests and troughs
   // across the connected free surface. Inertial kicks happen only when the
   // glass changes tilt; static water is not animated by a time oscillator.
   const pouring=s.phase==='fill'&&!s.fillPaused,fillEnergy=pouring?clamp((1-s.fillProgress)/.24,0,1):0;
   const mark=Math.floor(s.fillProgress*8),pourKick=pouring&&mark>lastPourMark;lastPourMark=s.phase==='fill'?mark:0;
   for(let i=0;i<N;i++){const n=(i-(N-1)/2)/((N-1)/2),left=Math.exp(-Math.pow((i-2)/3.15,2)),right=Math.exp(-Math.pow((i-(N-3))/3.15,2)),centre=Math.exp(-Math.pow((i-(N-1)/2)/2.2,2));
     velocity[i]+=rollKick*(n*.4+6.8*(left-right))+pitchKick*(3.2*centre-1.7*(left+right))+(pourKick?23*centre*fillEnergy:0);
     velocity[i]=clamp(velocity[i],-155,155);
   }
   const sub=Math.max(1,Math.ceil(dt/8.333)),h=dt/sub/1000;
   for(let step=0;step<sub;step++){for(let i=0;i<N;i++){const l=wave[Math.max(0,i-1)],r=wave[Math.min(N-1,i+1)],distance=(i-(N-1)/2)/1.7;const pressure=135*Math.exp(-distance*distance)*fillEnergy;const damping=4+(pouring?18*(1-fillEnergy):0);accel[i]=285*(l+r-2*wave[i])-24*wave[i]-damping*velocity[i]+pressure;}
    for(let i=0;i<N;i++){velocity[i]+=accel[i]*h;wave[i]=clamp(wave[i]+velocity[i]*h,-13,13);}}
  }
  // Integrate the volume over the depth of a tapered glass. Each x-column
  // is a vertical segment of the rigid SVG interior, extruded in z. The
  // antiderivative of clamp(height,0,H) integrates it exactly over z without
  // thousands of depth samples. Gravity sets slopes in x (roll) and z (pitch).
  // The open lip is the top boundary y=0; there is no sealed top plane.
  const DEPTH=108,fullVolume=total*.986;
  function integral(t,H){const a=Math.max(0,t),c=Math.max(0,t-H);return .5*(a*a-c*c);}
  function volumeAt(m,b,p){let result=0;const P=Math.abs(p);for(const c of columns){const y=b+m*(c.x-130)+wave[c.i]*(1-c.f)+wave[c.i+1]*c.f,H=c.bottom-c.top,t=c.bottom-y;result+=P<.001?clamp(t,0,H):(integral(t+P,H)-integral(t-P,H))/(2*P);}return clamp(result,0,total);}
  const rad=Math.PI/180;
  // The browser reports intrinsic Z-X'-Y'' rotations, not independent
  // screen-relative pitch and roll. Transform world-down into the phone's
  // frame (right, down, toward viewer). Y is one when the glass is upright;
  // when Y reaches zero, its open top is horizontal or beyond. Alpha is
  // intentionally irrelevant: spinning around world vertical cannot alter
  // gravity. This also avoids Euler's singularity at beta=90 on real iPhones.
  function gravityFromOrientation(beta,gamma){
   const b=beta*rad,g=gamma*rad,c=Math.cos(b);
   return {x:c*Math.sin(g),y:Math.sin(b),z:-c*Math.cos(g)};
  }
  const upright=()=>({x:0,y:1,z:0});
  const manualTilt=()=>({x:0,y:Math.cos(100*rad),z:Math.sin(100*rad)});
  function setGravity(target){s.targetGravity=target;}
  function updateGravity(dt){
   const f=1-Math.exp(-dt/68),u=s.gravity,v=s.targetGravity;
   const x=u.x+(v.x-u.x)*f,y=u.y+(v.y-u.y)*f,z=u.z+(v.z-u.z)*f,n=Math.hypot(x,y,z);
   s.gravity=n>.001?{x:x/n,y:y/n,z:z/n}:v;
   const q=s.gravity;s.angle=Math.atan2(q.z,q.y)/rad;s.roll=Math.atan2(q.x,q.y)/rad;
  }
  function slopes(){
   const q=s.gravity,t=s.targetGravity;
   // The open lip has no retaining capacity when physically horizontal or
   // inverted. A small numerical floor prevents infinite SVG coordinates,
   // but does not itself count as a horizontal input or discard the last drop.
   const horizontal=t.y<=1e-7&&q.y<=Math.cos(89*rad),down=Math.max(.00262,q.y),aspect=s.aspectScale||1;
   return {m:-q.x/down*aspect,p:-q.z/down*DEPTH,horizontal};
  }
  function intercept(m,p,volume){const extent=1000+Math.abs(m)*W+Math.abs(p);let lo=-extent,hi=extent;for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(volumeAt(m,mid,p)>volume)lo=mid;else hi=mid;}return (lo+hi)/2;}
  function lipGeometry(m,p,horizontal){let lip=-Infinity,lipX=130;for(let i=0;i<N;i++){const x=2+i*256/(N-1),q=-m*(x-130)-wave[i]+Math.abs(p);if(q>lip){lip=q;lipX=x;}}if(Math.abs(m)<.015)lipX=130;
   // A virtual horizontal glass has its opening below the entire body: the
   // remaining optical film is drained, rather than holding numerical crumbs.
   const capacity=horizontal?0:clamp(volumeAt(m,lip,p)/fullVolume,.003,1);return {lip,lipX,capacity};}
  let g={m:0,p:0,horizontal:false,lip:0,lipX:130,capacity:1,b:800,spill:0};
  function resolveGeometry(dt,allowSpill){
   const {m,p,horizontal}=slopes(),lip=lipGeometry(m,p,horizontal);let b=intercept(m,p,s.fill*fullVolume),spill=0;
   const excess=Math.max(0,s.fill-lip.capacity),head=Math.max(0,lip.lip-b);
   // Hydrostatic head determines the flux; an upright/contained glass has
   // zero discharge. A bounded mouth flow avoids instant clipping and never
   // removes more water than actually lies above the lip.
   if(allowSpill&&excess>1e-7&&(head>0||horizontal)){const effectiveHead=horizontal?Math.max(head,4+30*s.fill):head;const rate=Math.min(.17,.021*Math.sqrt(Math.max(0,effectiveHead)));spill=Math.min(excess,rate*dt/1000);s.fill=Math.max(0,s.fill-spill);if(horizontal&&s.fill<.0003)s.fill=0;b=intercept(m,p,s.fill*fullVolume);}
   g={m,p,horizontal,...lip,b,spill,excess};
  }
  function paint(now){const {m,p,lip,lipX,b,spill}=g,front=Math.abs(p);
    // Render the actual retained mass; the open-top clipping plane hides
    // water above the lip during discharge without prematurely drawing an
    // empty glass. Signed near/far intersections make pitch visible.
    const planeB=b,frontB=planeB+p,backB=planeB-p;
    const points=[],backPoints=[];for(let i=0;i<N;i++){const x=i*W/(N-1);points.push([x,frontB+m*(x-130)+wave[i]]);backPoints.push([x,backB+m*(x-130)+wave[i]]);}
    function trace(a){
      // Shape-preserving cubic Hermite through the physical surface nodes.
      // Unlike isolated wave blobs this is one connected smooth waterline.
      const slopes=[];for(let i=0;i<a.length;i++){const before=i?(a[i][1]-a[i-1][1])/(a[i][0]-a[i-1][0]):0,after=i<a.length-1?(a[i+1][1]-a[i][1])/(a[i+1][0]-a[i][0]):0;slopes.push(i===0?after:i===a.length-1?before:before*after<=0?0:2*before*after/(before+after));}
      let line=`M${a[0][0]} ${a[0][1]}`;for(let i=0;i<a.length-1;i++){const v=a[i],c=a[i+1],dx=(c[0]-v[0])/3;line+=` C${v[0]+dx} ${v[1]+slopes[i]*dx} ${c[0]-dx} ${c[1]-slopes[i+1]*dx} ${c[0]} ${c[1]}`;}return line;
    }
    const line=trace(points),backLine=trace(backPoints);
    // The free surface itself is translucent, with a subtly darker back edge.
    depthPlane.setAttribute('d',line+` L260 ${backPoints[N-1][1]}`+backPoints.slice(0,-1).reverse().map(v=>` L${v[0]} ${v[1]}`).join('')+' Z');
    // At strong pitch the phone is showing the near-horizontal glass
    // from above rather than its upright elevation. Project the measured
    // mass into the screen-top cross-section: the water runs toward the
    // opening and the rear meniscus retreats upward as that mass leaves.
    // A continuous perspective blend prevents any apparent volume jump.
    const {x:gx,y:gy,z:gz}=s.gravity,across=Math.hypot(gx,gz),pitchWeight=across<.001?(gy<0?1:0):Math.abs(gz)/across;
    const tiltBlend=clamp((Math.acos(clamp(gy,-1,1))/rad-58)/31.85,0,1)*pitchWeight,topIntercept=tiltBlend>0?intercept(m,0,total-s.fill*fullVolume):0;
    const projected=[];for(let i=0;i<N;i++){const x=i*W/(N-1);projected.push([x,topIntercept+m*(x-130)+wave[i]*.55]);}
    const topLine=trace(projected);
    pitchLiquid.setAttribute('d',topLine+' V-20H0Z');pitchSurface.setAttribute('d',topLine);
    pitchLiquid.setAttribute('opacity',s.fill>.0001?String(tiltBlend):'0');pitchSurface.setAttribute('opacity',s.fill>.0001?String(tiltBlend):'0');
    depthPlane.setAttribute('opacity',s.fill>.0001?String(Math.min(.34,front/140*.27)*(1-tiltBlend)):'0');
    liquid.setAttribute('d',line+' V780H0Z');waterClip.setAttribute('d',line+' V780H0Z');refraction.style.opacity=s.fill>.0001?String(1-tiltBlend):'0';surface.setAttribute('d',line);surfaceShadow.setAttribute('d',line);surfaceShadow.setAttribute('transform','translate(0 2)');liquid.style.opacity=surface.style.opacity=s.fill>.0001?String(1-tiltBlend):'0';surfaceShadow.style.opacity=s.fill>.0001?String(.25*(1-tiltBlend)):'0';

    const filling=s.phase==='fill'&&!s.fillPaused,streamY=clamp(points[(N-1)/2][1],5,475);stream.setAttribute('d',`M130 -2 Q${129+Math.sin(now*.009)*2} ${streamY*.5} 130 ${streamY}`);stream.setAttribute('opacity',filling?'.88':'0');splash.setAttribute('cy',String(streamY));splash.setAttribute('rx',String(9+Math.sin(now*.014)*4));splash.setAttribute('opacity',filling?'.72':'0');ripple.setAttribute('cy',String(streamY+1));const pulse=(now%440)/440;ripple.setAttribute('rx',String(13+21*pulse));ripple.setAttribute('ry',String(2.5+2*pulse));ripple.setAttribute('opacity',filling?String(.44*(1-pulse)):'0');
    const exitX=Math.abs(m)<.06?130:lipX;glass.dataset.fill=s.fill.toFixed(4);glass.dataset.angle=s.angle.toFixed(1);glass.dataset.roll=s.roll.toFixed(1);glass.dataset.phase=s.phase;glass.dataset.gravityX=s.gravity.x.toFixed(5);glass.dataset.gravityY=s.gravity.y.toFixed(5);glass.dataset.gravityZ=s.gravity.z.toFixed(5);glass.dataset.tilt=(Math.acos(clamp(s.gravity.y,-1,1))/rad).toFixed(1);glass.dataset.pitchBlend=tiltBlend.toFixed(3);glass.dataset.surfaceArea=String(total?volumeAt(m,b,p)/total:0);glass.dataset.slosh=String(Math.max(...wave)-Math.min(...wave));const chord=wave.map((a,i)=>a-(wave[0]+(wave[N-1]-wave[0])*i/(N-1)));glass.dataset.ripple=String(Math.max(...chord)-Math.min(...chord));glass.dataset.spill=String(spill);glass.dataset.lipX=String(exitX);glass.dataset.capacity=String(g.capacity);
  }
  function tick(now){if(active!==s)return;const dt=s.last?clamp(now-s.last,0,60):0;s.last=now;updateGravity(dt);advanceFluid(dt);
    // Do not redraw dozens of SVG path segments and re-integrate the same
    // free surface every refresh while a player holds a settled glass.
    const still=s.phase==='drain'&&Math.hypot(s.gravity.x-s.targetGravity.x,s.gravity.y-s.targetGravity.y,s.gravity.z-s.targetGravity.z)<.0003&&Math.max(...wave.map(Math.abs))<.04&&Math.max(...velocity.map(Math.abs))<.09&&g.excess<1e-5&&g.spill<1e-7;
    if(still&&now-(s.lastPaint||0)<220){s.raf=requestAnimationFrame(tick);return;}
    if(s.phase==='fill'){const paused=!!(s.landscape||s.hasMotionSample&&s.targetGravity.y<.65);if(paused!==s.fillPaused){s.fillPaused=paused;status.hidden=!paused;if(paused)status.textContent='Hold your glass upright to fill';}if(!paused){
      s.fillProgress=Math.min(1,s.fillProgress+dt/1600);
      // A glass can only be filled up to its open lip at the current pose.
      // Reserve a tiny meniscus margin, so the end of filling cannot turn
      // into an unrequested pour when the phone is held at a reading angle.
      const {m,p,horizontal}=slopes(),lip=lipGeometry(m,p,horizontal);
      const safeCapacity=clamp(volumeAt(m,lip.lip+3,p)/fullVolume,0,1);
      s.fill=s.fillProgress*safeCapacity;
      if(s.fillProgress===1){resolveGeometry(0,false);s.phase='drain';status.hidden=false;status.textContent=s.hasMotionSample?'Tilt to drink':s.motionReady?'Tilt to drink, or hold the glass':'Hold the glass to drink';glass.focus({preventScroll:true});}
     }}
    else if(s.phase==='drain'){resolveGeometry(dt,!s.landscape&&now>=(s.rotationSettledAt||0));if(s.fill===0){s.finished=true;s.phase='empty';setGravity(upright());status.hidden=true;s.finishTimer=setTimeout(()=>{if(active!==s)return;s.phase='complete';const result=el('h2','hydration-result','Thirst quenched!');result.setAttribute('role','status');panel.append(result);action.hidden=false;action.disabled=false;action.textContent='Back to Wellness Centre';action.onclick=()=>{if(s.ignoreClickUntil>performance.now())return;returnToReception()};void finishProof(s);},2000);}}
    if(s.phase!=='drain')resolveGeometry(0,false);paint(now);s.lastPaint=now;if(s.phase!=='complete'||Math.abs(s.angle)>.05)s.raf=requestAnimationFrame(tick);
  }
  function returnToReception(){s.returned=true;stop();back();queueMicrotask(()=>celebrateOnReturn(s));}
  s.orientationChanged=()=>{const landscape=matchMedia('(orientation: landscape)').matches;const rect=glass.getBoundingClientRect();s.aspectScale=rect.height>0&&rect.width>0?(rect.width/W)/(rect.height/500):1;if(s.landscape===landscape)return;s.landscape=landscape;if(s.phase==='drain'){status.hidden=false;status.textContent=landscape?'Turn back upright or use portrait rotation lock':(s.motionReady?'Tilt to drink, or hold the glass':'Hold the glass to drink');}s.rotationSettledAt=performance.now()+250;s.hasMotionSample=false;s.held=false;s.gravity=upright();setGravity(upright());s.angle=s.roll=0;};s.orientationChanged();window.addEventListener('orientationchange',s.orientationChanged);window.addEventListener('resize',s.orientationChanged,{passive:true});screen.orientation?.addEventListener?.('change',s.orientationChanged);try{const lock=screen.orientation?.lock?.('portrait-primary');if(lock)Promise.resolve(lock).then(()=>{if(active===s)s.orientationLocked=true;else if(!active?.orientationLocked)screen.orientation?.unlock?.();}).catch(()=>{});}catch{}s.motion=e=>{if(active!==s||s.landscape||s.held||!['fill','drain'].includes(s.phase)||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
   if(!s.hasMotionSample&&s.phase==='drain')status.textContent='Tilt to drink';s.hasMotionSample=true;
   setGravity(gravityFromOrientation(e.beta,e.gamma));};
  async function enableMotion(){try{const E=window.DeviceOrientationEvent;if(!E)throw Error();if(typeof E.requestPermission==='function'&&await E.requestPermission()!=='granted')throw Error();if(active!==s)return;s.motionReady=true;glass.dataset.motion='enabled';window.addEventListener('deviceorientation',s.motion);if(s.phase==='drain')status.textContent='Tilt to drink, or hold the glass';}catch{glass.dataset.motion='unavailable';if(s.phase==='drain')status.textContent='Hold the glass to drink';}}
  function start(){if(s.phase!=='ready')return;s.phase='fill';s.started=performance.now();action.hidden=true;action.disabled=true;void enableMotion();void startProof(s);s.last=0;s.raf=requestAnimationFrame(tick);}
  action.onclick=start;
  function hold(e){if(s.phase!=='drain'||s.hasMotionSample)return;e.preventDefault();s.held=true;setGravity(manualTilt());try{glass.setPointerCapture(e.pointerId)}catch{}}
  function release(){if(!s.held)return;if(s.phase!=='drain')s.ignoreClickUntil=performance.now()+350;s.held=false;if(s.phase==='drain'){setGravity(upright());}}
  glass.addEventListener('pointerdown',hold);for(const e of ['pointerup','pointercancel','lostpointercapture'])glass.addEventListener(e,release);
  glass.addEventListener('keydown',e=>{if(s.phase==='drain'&&(e.key===' '||e.key==='Enter')){e.preventDefault();s.held=true;setGravity(manualTilt())}});glass.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')release()});
  s.blur=release;window.addEventListener('blur',s.blur);resolveGeometry(0,false);paint(0);
 }
 window.WellnessHydration={render,stop,hide};
})();
