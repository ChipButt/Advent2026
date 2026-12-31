// Independent deterministic JS model of the reviewed native Kitchen loop.
import fs from 'node:fs';
export const catalog=JSON.parse(fs.readFileSync(new URL('./catalog.json',import.meta.url),'utf8'));
const familyGroups=[['milk','plant-milk','yogurt','plant-yogurt'],['cheese','feta','halloumi','paneer','mozzarella','vegan-cheese'],['sausage','veg-sausage','vegan-sausage'],['beef','turkey','veg-mince','pork','chicken'],['fish','salmon','tuna'],['beans','butterbeans','chickpeas','lentils','peas','corn'],['rice','barley','couscous','oats','flaxseed','flour','chickpea-flour'],['onion','leek','spring-onion','celery'],['potato','sweet-potato','squash'],['courgette','cucumber','green-beans'],['broccoli','cauliflower','lettuce','spinach'],['bread','pitta','wrap'],['pasta','spaghetti','noodles'],['tomato','passata','pepper'],['apple','lemon','banana','berries']];
const family=id=>familyGroups.findIndex(x=>x.includes(id)),sweet=['decoy-cake','decoy-chocolate','decoy-sweets'];
export function solve(targets,geo,{miss=false,constant=false,penaltyMs=0}={}){
 const goals=[1,2,1,3,2,3],count=[0,0,0,0,0,0],frames=[];let falling=[],nt=0,nd=270,serial=0,ti=0,di=0,wrong=0,missed=0;
 const pos=i=>.105+.79*((i*.61803398875+.137)%1);
 const [, ,w,h,bw,bh,item,bottom]=geo,r=item/2,py=h-bottom-bh*.61;
 const center=f=>r+(w-2*r)*f.x;
 const spawn=(id,time)=>falling.push({id,time,x:pos(++serial),tested:false,resolved:false});
 const pending=()=>targets.filter((id,i)=>count[i]<goals[i]);
 const need=id=>goals[targets.indexOf(id)]-count[targets.indexOf(id)]-falling.filter(f=>f.id===id).length;
 const outside=catalog.ingredients.filter(id=>!targets.includes(id)),families=new Set(targets.map(family)),similar=outside.filter(id=>families.has(family(id)));
 for(let t=0;t<=60000;t+=50){
  while(nt<=t){const p=pending();if(p.length){const sorted=p.map((id,i)=>({id,need:need(id),tie:(i-ti%p.length+p.length)%p.length})).sort((a,b)=>b.need-a.need||a.tie-b.tie);ti++;spawn(sorted[0].id,nt);}nt+=2320;}
  while(nd<=t){const done=targets.filter(id=>!pending().includes(id));const choices=(di%5===0)?sweet:(di%4===1&&done.length)?done:(di%3===0&&similar.length)?similar:outside;spawn(choices[(di*7+3)%choices.length],nd);di++;nd+=810;}
  let x=.05;
  if(!constant){
   if(miss&&t<5500)x=(r+(w-2*r)*pos(2))/w;
   else{const focus=falling.find(f=>!f.tested&&pending().includes(f.id));if(focus)x=center(focus)/w;}
  }
  frames.push([t,x]);const px=Math.max(bw/2,Math.min(w-bw/2,x*w));
  for(const f of falling){const idx=targets.indexOf(f.id),cy=-r+(py+r)*(t-f.time)/5100;
   if(t-f.time>=5100&&!f.tested){f.tested=true;
    if(Math.abs(center(f)-px)<=bw*.35+r*.18){if(idx<0||count[idx]>=goals[idx])wrong++;else count[idx]++;f.resolved=true;}
    else if(idx>=0&&count[idx]<goals[idx])missed++;
   }
   if(!f.resolved&&cy-r>h)f.resolved=true;
  }
  falling=falling.filter(f=>!f.resolved);
  const total=count.reduce((a,b)=>a+b,0);
  if((total===12&&t>=30000)||t+wrong*penaltyMs>=60000)return {frames,result:{valid:true,complete:total===12,terminal:true,counts:count,total,misses:missed,wrong,elapsed_ms:t,frames:frames.length,spawned:serial}};
 }
}
