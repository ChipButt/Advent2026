const assert=require('node:assert/strict');
const E=require('../../assets/elfington/seasons/2027-02/feb-heart-v1/engine.js');
function shot(round,actor,t){E.advance(round,t);const p=E.positions(round,t).find(p=>p.actor.id===actor.id);return E.shoot(round,p.x,p.y,t)}
function pairs(n,seed=17){
 const round=E.newRound(seed);let t=0;
 for(let i=0;i<n;i++){
  E.advance(round,t+=600);
  const actors=round.actors.filter(a=>!a.matched),first=actors[0],second=actors.find(a=>a.key===first.key&&a.id!==first.id);
  assert.equal(shot(round,first,t+=120).type,'mark');assert.equal(shot(round,second,t+=120).type,'pair');
 }
 return round;
}
const initial=E.community();assert.equal(initial.total,0);assert.deepEqual(initial.earned,[]);
const r=E.newRound(45),actors=r.actors;
assert.equal(new Set(actors.map(a=>a.art)).size,6);assert.equal(new Set(actors.map(a=>a.key)).size,3);
assert.equal(E.shoot(r,0,0,100).type,'miss');assert.equal(r.misses,1);
assert.equal(shot(r,actors[0],200).type,'mark');
assert.equal(shot(r,actors[0],250).type,'ignored');assert.equal(r.arrows,16);
const wrong=actors.find(a=>a.key!==actors[0].key);
assert.equal(shot(r,wrong,300).type,'wrong');assert.equal(r.pairs,0);assert.equal(r.misses,2);
assert.equal(shot(r,actors[0],400).type,'mark');
assert.equal(shot(r,actors.find(a=>a.key===actors[0].key&&a.id!==actors[0].id),500).type,'pair');assert.equal(r.score,100);
assert.equal(E.replay(45,r.trace).pairs,1);
const tampered=r.trace.map(x=>({...x}));tampered.at(-1).target=999;assert.equal(E.replay(45,tampered),null);
for(const [fixture,reward,total] of [['quarter','glasses',250],['half','balloon',500],['threequarters','roses',750],['full','lantern',1000]]){
 const community=E.community(fixture),round=pairs(1),result=E.settle(community,round);
 assert.equal(result.credit,1);assert.equal(community.total,total);assert.ok(result.unlocked.includes(reward));assert.equal(E.settle(community,round),null);
 if(fixture==='full')assert.ok(community.bonusOpen&&result.bonusOpened);
}
const final=E.community('final');E.settle(final,pairs(1));assert.equal(final.total,1000);assert.equal(final.bonusOpen,false);
assert.equal(E.nextDay(final),false);
const late=E.community('late');assert.deepEqual(late.earned,[]);const lateResult=E.settle(late,pairs(5));assert.deepEqual(lateResult.unlocked,['glasses','balloon']);assert.equal(late.monthPairs,5);
const cap=E.community();for(let i=0;i<3;i++)E.settle(cap,pairs(8,i+1));assert.equal(cap.today,20);assert.equal(cap.monthPairs,20);assert.equal(cap.total,20);
const practice=E.settle(cap,pairs(3));assert.equal(practice.credit,0);assert.equal(cap.monthPairs,20);
assert.equal(E.nextDay(cap),true);assert.equal(cap.today,0);E.settle(cap,pairs(2));assert.equal(cap.total,22);
const max=E.community('early');max.total=1499;const bonus=E.settle(max,pairs(2));assert.equal(max.total,1500);assert.equal(bonus.addedToHeart,1);assert.ok(bonus.unlocked.includes('golden'));
for(const aspect of [.42,.6,.9,1.4,2]){
 const base=E.newRound(992,aspect),advanced=pairs(5);advanced.aspect=aspect;
 for(const r of [base,advanced])for(let t=0;t<45000;t+=120){
  const pos=E.positions(r,t).filter(p=>!p.actor.matched);
  for(const p of pos){assert.ok(p.x-p.width/2>=0&&p.x+p.width/2<=1&&p.y-p.height/2>=0&&p.y+p.height/2<.79);}
  for(let i=0;i<pos.length;i++)for(let j=i+1;j<pos.length;j++)assert.ok(Math.abs(pos[i].x-pos[j].x)>=(pos[i].width+pos[j].width)/2||Math.abs(pos[i].y-pos[j].y)>=(pos[i].height+pos[j].height)/2,'overlapping hitboxes');
 }
}
const strong=pairs(5);assert.equal(strong.slots,8);const replay=E.replay(strong.seed,strong.trace);assert.equal(replay.pairs,strong.pairs);assert.equal(replay.score,strong.score);
assert.ok(E.rewardRows(E.community('stretch')).every(r=>r.reached&&r.earned));
for(const name of Object.keys(E.FIXTURES))assert.equal(E.community(name).fixture,name);
console.log('PASS deterministic aim and replay, correct/incorrect shots, streak/8-target escalation, once-only settlement, four milestones, 5-pair retroactive eligibility, 20-pair daily cap/reset, early stretch and final-day no stretch');
