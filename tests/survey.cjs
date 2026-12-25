'use strict';
// Run full games via public model controls, without assigning fields or skipping sections.
// COUNT=60 LIMITS=54,45 CITY=... DELAY=0.25 WRONG=1|2 LIFT=1 JSON=survey.json node tests/survey.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Rush}=require('../dist/game.js');
const {Packing,Workday}=require('../dist/work.js');
const {env}=process;
const hours=(env.HOURS||'12,7,10,16,19').split(',').map(Number);
const count=+(env.COUNT||30),seeds=env.SEEDS?env.SEEDS.split(',').map(Number):Array.from({length:count},(_,i)=>Math.imul(i+1+Number(env.OFFSET||0),2654435761)>>>0);
const reaction=+(env.DELAY||.22),hold=+(env.STEP||7);
const cities=(env.CITY||'shanghai,beijing,guangzhou,hangzhou,wuhan,zhengzhou').split(',');
const limits=(env.LIMITS||'54,45').split(',').map(Number);
function steer(g,lane,last){
 if(g.detouring)return 180+g.link.side*110;
 if(g.work?.atJoint(g))return 180+g.work.joint.side*(env.JAM?-108:108);
 if(g.focus){
  const gate=g.gate;
  if(gate.labels)return gate.xs[gate.labels.indexOf(g.ticketGate)];
  if(gate.kind==='up')return gate.xs[env.LEFT&&gate.liftLane===2?0:env.LIFT&&gate.liftLane===2?2:env.STAIRS?1:gate.traffic?.[1]==='stairs'||gate.liftLane===2?1:gate.fast??1];
  if(gate.single)return gate.xs[gate.direct];
  return gate.xs[gate.qs.reduce((p,q,i)=>q.end<gate.qs[p].end?i:p,0)];
 }
 if(g.stage===0){
  if(g.block)return g.block.x>180?60:300;
  return g.z<219?180+g.opening.side*66:180-g.opening.stairSide*96;
 }
 const front=g.waves.filter(p=>p.part===g.stage&&!p.met&&p.z>=g.z&&p.z-g.z<300&&p.state!=='gone'&&p.state!=='hidden');
 const cross=front.find(p=>p.type==='cross'&&!p.hit);
 const obstacle=front.find(p=>!p.crowd&&['bag','case','phone','office'].includes(p.type)&&p.z>g.z+50);
 if(env.PRO&&g.stage===1&&g.period==='peak'){
  const commuters=g.waves.filter(p=>p.commuter&&p.state!=='gone'&&p.z>=g.z-58&&p.z<=g.z+220);
  if(commuters.length){
   // Find a lateral passage through nearby commuters, giving closest riders precedence.
   let best=Infinity,aim=last;
   for(let x=50;x<=310;x+=4){
    let loss=Math.abs(g.x-x)*.045;
    for(const p of commuters){
     const delta=Math.abs(x-p.x)-p.clearance;
     if(delta>=10)continue;
     const depth=p.z-g.z;
     const penalty=Math.max(0,10-delta);
     const weight=depth>=0&&depth<105?1:depth<0?.12:.35;
     loss+=weight*penalty;
    }
    if(loss<best){best=loss;aim=x}
   }
   return aim;
  }
 }
 if(env.PRO&&g.cleaner&&g.stage===1&&Math.abs(g.z-g.cleaner.z)<220)return g.cleaner.wetX>180?50:310;
 if(env.PRO&&g.stage===1&&front.some(p=>p.type==='delivery'))return front.find(p=>p.type==='delivery').dir>0?50:310;
 if(g.pressure&&g.pressure.age>reaction)return g.pressure.exitX;
 if(cross)return cross.dir<0?306:54;
 if(obstacle&&Math.abs(last-obstacle.x)<65)return obstacle.x<180?302:58;
 if(g.block)return g.block.x<180?302:58;
 if(front.some(p=>p.type==='family'&&p.z-g.z<245))return 306;
 return last;
}
function simulate(city,seed,hour,limit){
 const g=new Rush(seed,()=>{},limit,hour);
 g.crowdedRoute('full',city);
 if(env.WORKER){
  const packing=new Packing(g.city);
  const choices=env.PACK||'101';
  for(let i=0;i<3;i++)packing.choose(i,choices[i]==='1');
  new Workday(g,packing);
 }
 assert.equal(g.city?.id||'shanghai',city);
 assert.equal(g.z,0);
 assert(g.interact('excuse'));
 g.setForward(true);g.setHold(!env.WALK);
 let last=180+g.opening.side*66,wait=0,sign=0,choices=0,lookups=0,prev='',z=0,idle=0,longest=0,at=[],stuck='';
 let seen=0;
 for(let frame=0;frame<10000&&!g.outcome;frame++){
  if(frame%hold===0){
   if(env.DEBUG&&(frame%120===0||prev!==[g.landmark,g.caught?.type,g.needs,g.fork?.kind,g.ride?.lane,g.block?.type].join('/'))){
    prev=[g.landmark,g.caught?.type,g.needs,g.fork?.kind,g.ride?.lane,g.block?.type].join('/');
    console.log(g.t.toFixed(2),Math.round(g.z),Math.round(g.x),g.lane,g.landmark,g.caught?.type,g.needs,g.fork?.kind,g.ride?.lane,g.block?.type,g.pressure?.exitX);
   }
   if(g.recheck||(!g.ticketGate&&g.focus&&g.gate.kind==='metro'&&g.canUsePhone)){
    assert(g.checkGate());lookups++;
   }
   if(g.work?.call||(g.work?.request&&g.work.request!=='first'&&!g.caught&&!g.fall&&g.canUsePhone)){
    const w=g.work;
    seen+=hold;
    if(seen>=120*(reaction+.42)){
     const action=w.call?(env.DECLINE?'decline':'reply'):env.REPLY||'reply';
     assert(w.respond(g,w.call||w.request,action));seen=0
    }
   }else seen=0;
   if(g.needs){
    wait+=hold;
    if(wait>=120*(reaction+(g.needs==='steady'?.23:0))){
     if(g.needs==='tray')g.holdTray(true);
     else if(g.needs==='wheel')g.work.holdWheel(true);
     else if(g.needs==='bag'&&g.work?.parcel.loose&&env.TIE)g.work.holdParcel(true);
     else g.interact(g.needs);
     wait=0
    }
   }else wait=0;
   if(g.fork){
    sign+=hold;
    if(sign>=120*(reaction+.3)){
     choices++;
     g.chooseDirection(g.fork.direct*(choices===+env.WRONG?-1:1));sign=0;
    }
   }else if(!g.locked){
    last=steer(g,g.lane,last);
    g.place(last);
   }
   if(!g.forward)g.setForward(true);
   if(!g.holding&&!env.WALK&&g.sprintButtonActive)g.setHold(true);
   if(Math.abs(g.z-z)<.001){
    idle+=hold;
    if(idle>longest){longest=idle;stuck=g.needs||g.caught?.type||g.block?.type||g.landmark}
   }else idle=0;
   z=g.z;
  }
  g.tick(1/120);
  if(g.work)assert(g.energy>=0&&g.energy<=60&&g.work.reserve>=0&&g.work.reserve<=10);
  if(g.stage>0&&!at[g.stage-1])at[g.stage-1]=+g.t.toFixed(2);
  assert(g.x>=49&&g.x<=311,'out of bounds');
 }
 assert(g.outcome,'non-terminating game');
 return {city,seed,hour,limit:g.limit,won:g.outcome==='win',period:g.period,bump:g.bump,t:+g.elapsed.toFixed(2),z:Math.round(g.z),at,stuck,longest:+(longest/120).toFixed(2),landmark:g.landmark,need:g.needs,choices,lookups,events:g.events.map(e=>e.name)};
}
const mean=a=>a.length?(a.reduce((s,n)=>s+n,0)/a.length).toFixed(1):'–',total=[];
for(const city of cities)for(const limit of limits){
 const runs=seeds.map((seed,i)=>simulate(city,seed,hours[i%hours.length],limit));
 const wins=runs.filter(r=>r.won),fails=runs.filter(r=>!r.won),times=wins.map(r=>r.t).sort((a,b)=>a-b);
 const byHour=hours.map(h=>wins.filter(r=>r.hour===h).length);
 const worst=runs.reduce((a,b)=>a.longest>=b.longest?a:b);
 console.log(city,runs[0].limit,'wins',wins.length+'/'+seeds.length,'hours',byHour.join('/'),'win sec min/med/max',times.at(0),times[Math.floor(times.length/2)],times.at(-1),'avg bumps',mean(runs.map(r=>r.bump)),'loss z',mean(fails.map(r=>r.z)),'longest stop',worst.longest,worst.stuck,worst.seed);
 if(env.DEBUG)console.log(JSON.stringify(runs));
 total.push(...runs);
}
if(env.JSON)fs.writeFileSync(env.JSON,JSON.stringify(total,null,2));
