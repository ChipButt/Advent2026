// Mirrors the unchanged authoritative letter_step and letter_issue score terms.
// This estimates pace; exact SQL verification is the separate sql.log.
const profiles=[["careful",2600,14],["steady",1800,24],["quick",1100,40]];
for (const [profile,delay,wrongEvery] of profiles) {
 let good=0,streak=0,stamps=3,raw=0,sec=0,t=0,level=1;
 const milestones={};
 while(stamps>0&&t<2000){
  const ms=Math.max(1400,5200-(Math.min(level,30)-1)*240);
  t++;const late=delay>ms+350,wrong=t%wrongEvery===0;
  sec+=(late?ms+350:delay)/1000;
  if(late||wrong){stamps--;streak=0;}
  else {raw+=100+Math.round(Math.max(0,Math.min(1,1-delay/ms))*50)+Math.min(streak,20)*2+(Math.min(6,4+Math.floor((level-1)/2))-4)*15;good++;streak++;level=1+Math.floor(good/6);}
  for(const x of [30,60,120])if(sec>=x&&!milestones[x])milestones[x]={raw,tickets:Math.floor(raw/3500)};
 }
 const ticketSteps=[3500,2500,2000].map(step=>({step,tickets:Math.floor(raw/step),perMinute:+(Math.floor(raw/step)*60/sec).toFixed(2)}));
 console.log(JSON.stringify({profile,delay,wrongEvery,good,level,raw,seconds:+sec.toFixed(2),milestones,ticketSteps}));
}
