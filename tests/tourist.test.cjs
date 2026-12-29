'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {CITIES,Rush,Practice}=require('../dist/game.js');
const {Tourist,NightTrip,NIGHT_STOPS,NAP_OPTIONS}=require('../dist/tourist.js');
const {RunChats,RunNotices}=require('../dist/wechat.js');
const names=Object.keys(CITIES);
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' !== '+b);
function tick(g,seconds){
 for(let f=0;f<Math.round(120*seconds);f++)g.tick(1/120)
}
function trip(id='shanghai',alarm=2,miss=false){
 const q=new NightTrip(CITIES[id]);
 if(alarm){
  assert(q.act('sleep'));assert(q.act(alarm));
  q.tick(2.2);assert.equal(q.phase,'ring');
  if(miss){
   q.tick(q.ringing+.001);assert(q.missed);assert(q.act('return'))
  }else assert(q.act('wake'));
 }else{
  assert(q.act('watch'));q.tick(2.2);assert(q.act('shutter'));assert(q.photo)
 }
 assert(q.ready);return q
}
function run(id='shanghai',alarm=2,miss=false,tight=false){
 const g=new Rush(500,()=>{},tight?45:54,12);g.crowdedRoute('full',id);
 new Tourist(g,trip(id,alarm,miss));
 return g
}
// Isolate the walk from the upstream door and metro interaction. The
// pointer-based tests cover reaching this state from a fresh title screen.
function fork(id,alarm){
 const g=run(id,alarm);
 g.z=g.gates[0].z;g.gates[0].passed=true;g.stage=g.next=1;
 g.tour.route.enter(g);
 return g
}
function walk(g,wrong=false){
 const m=g.tour.route;
 assert(g.chooseDirection(m.direct*(wrong?-1:1),m.rev));
 const start=g.t,energy=g.energy;
 g.setForward(true);g.place(50);g.setHold(true);
 tick(g,2);
 close(g.t-start,2);close(g.energy,Math.max(0,energy-2));
 assert(!m.segment)
}
test('Six station clocks stay isolated from the daytime roles',()=>{
 assert.deepEqual(names,Object.keys(NIGHT_STOPS));
 const day=new Rush(500,()=>{},54,12);
 const practice=new Practice(()=>{});
 new Tourist(practice,new NightTrip(CITIES.shanghai));
 assert(practice.tour.practice);assert.equal(practice.energy,35);assert.equal(practice.limit,Infinity);
 assert.equal(practice.tour.available(practice),'');
 for(const id of names){
  const g=run(id),tight=run(id,0,false,true);
  assert(g.limit>tight.limit);
  assert.equal(g.clock.clock(0,true),'22:42');
  assert.equal(g.clock.departure,'22:47');
  assert.equal(g.clock.clock(1),'22:41:50');
  assert.equal(g.clock.clock(.000001),'22:41:59');
  assert.equal(g.energyMax,35);assert.equal(g.energy,29);
  assert.equal(g.tour.fatigue,58);assert.equal(g.tour.state,'有点累');
  assert.equal(g.elapsed,0);assert.equal(tight.energy,15);
  assert.equal(g.tour.route.known.size,0);
  assert(tight.tour.route.known.has(0));
 }
 assert.equal(day.clock.clock(0,true),'18:55');assert.equal(day.clock.departure,'19:00');
 assert.equal(day.energyMax,100)
});
test('A shutter freezes the visibly framed landmark, with no random draw or repeat shot',()=>{
 for(const id of names)for(const seconds of [.05,1,1.9,2.2,2.48,3.8,4.35]){
  const q=new NightTrip(CITIES[id]);
  assert(!q.act('shutter'));assert(q.act('watch'));q.tick(seconds);
  const x=q.subject,hit=q.inFrame;
  assert.equal(hit,Math.abs(180-x)<=54);
  assert.equal(hit,seconds>1.8&&seconds<2.5);
  assert(q.act('shutter'));assert.equal(q.photo,hit);assert.equal(q.shot,x);
  assert(!q.act('shutter'));q.tick(8);assert.equal(q.shot,x);assert.equal(q.fatigue,74);
  const r=new NightTrip(CITIES[id]);
  r.act('watch');r.paused=true;r.tick(20);assert(!r.act('shutter'));
  r.paused=false;r.tick(4.41);assert(!r.photo&&r.ready&&r.shot===null)
 }
});
for(const n of [1,2,3])test('Alarm '+n+' cannot be dismissed early and can be missed by one tick',()=>{
 const q=new NightTrip(CITIES.hangzhou),o=NAP_OPTIONS[n];
 assert(q.act('sleep'));assert(!q.act(4)&&!q.act('1')&&!q.act('watch'));
 assert(q.act('back'));assert.equal(q.energy,15);
 q.act('sleep');assert(q.act(n));assert(!q.act(n)&&!q.act('wake'));
 assert.equal(q.energy,15+o.energy);assert.equal(q.fatigue,70-o.ease);
 q.tick(.4);q.paused=true;q.tick(5);assert.equal(q.age,.4);
 q.paused=false;q.tick(2.2);assert.equal(q.phase,'ring');
 q.tick(o.window-.01);q.paused=true;q.tick(2);assert(!q.act('wake'));
 q.paused=false;assert(q.act('wake'));assert(q.ready&&!q.missed);
 const g=run('hangzhou',n,true),timely=run('hangzhou',n,false),s=g.tour.trip;
 assert.equal(s.penalty,80);assert.equal(g.elapsed,8);assert.equal(timely.elapsed,0);
 assert.equal(g.clock.remaining(timely.time)-g.clock.remaining(g.time),80);
 assert.equal(g.energy,q.energy-6);assert(!s.act('return'));assert(!s.act('wake'));
 assert(!g.inDoor && !g.interact('excuse'));
 g.setForward(true);g.tick(1/120);g.setForward(false);
 assert(g.z>g.startZ);
 tick(g,g.time-1/120);assert(!g.outcome);tick(g,1/120);assert.equal(g.outcome,'lose');
 close(g.time,0)
});
for(const id of names)test(id+' travel, direction, paid clues, loops and one-way finish',()=>{
 const g=fork(id,2),m=g.tour.route,anchor=g.z,initial=g.progress;
 const active=g.energy;
 assert(m.active&&!m.revealed&&m.stepsLeft===3);
 assert(!g.needs&&!g.canSprint);
 assert.equal(g.tour.available(g),'');
 for(const side of [-1,1]){
  const a=g.forkSpot(side,383),b=g.forkSpot(side,591);
  assert.equal(a.name,b.name);assert.equal(a.detail,b.detail);
  assert(!/铁路|出发/.test(a.detail))
 }
 const before=m.rev;
 assert(!m.read(g,'x',before));assert(m.read(g,'sign',before));
 assert(!m.read(g,'ask',before));assert(!g.canUsePhone&&g.locked);
 tick(g,.8-1/120);assert(m.reading);
 tick(g,1/120);assert(m.revealed);assert.equal(m.signs,1);
 assert.equal(g.energy,active);assert.equal(g.progress,initial);
 assert(!m.read(g,'ask',m.rev));assert(!g.chooseDirection(m.direct,before));
 assert.equal(g.forkSpot(m.direct,383).detail,'往铁路出发');
 const first=m.direct,rev=m.rev;
 // 0 -> 3 -> 0. No second charge after returning to a known intersection.
 walk(g,true);assert.equal(m.node,3);assert.equal(m.stepsLeft,3);
 walk(g,true);assert.equal(m.node,0);assert(m.revealed&&m.revisited);
 assert(!m.read(g,'sign',m.rev));assert.equal(m.direct,first);
 assert(!g.chooseDirection(m.direct,rev));assert.equal(m.wrong,2);
 walk(g);assert.equal(m.node,1);assert.equal(m.stepsLeft,2);
 assert(m.read(g,'ask',m.rev));tick(g,1.2);
 assert.equal(m.asks,1);assert.equal(m.last,'ask');
 // 1 -> 4 -> 1. Take both paths out of the parcel area.
 walk(g,true);assert.equal(m.node,4);walk(g,true);assert.equal(m.node,1);
 assert(!m.read(g,'sign',m.rev));walk(g,true);walk(g);
 assert.equal(m.node,2);assert.equal(m.stepsLeft,1);
 // 2 -> 3 -> 1 -> 2. Visit all directed exits.
 walk(g,true);walk(g);walk(g);walk(g);
 assert.deepEqual(m.path,[0,3,0,1,4,1,4,2,3,1,2,5]);
 assert.equal(m.seen.size,6);assert(!m.active);assert.equal(g.z,anchor);
 assert.equal(m.extraSeconds,6*20+4);
 close(g.energy,active-22);close(g.t,24);
 assert(g.progress>initial);assert.equal(g.wait,0);
 assert(!m.read(g,'ask',m.rev)&&!m.choose(g,-1,m.rev));
 if(id==='guangzhou')assert.equal(g.fork.kind,'guangzhou');
 else assert(!g.fork);
 assert.equal(g.events.filter(e=>e.name==='found-exit').length,1)
});
test('Passages only advance under held movement, charge no idle stamina and record arrival once',()=>{
 const g=fork('beijing',0),m=g.tour.route;
 const p=g.progress,energy=g.energy;
 assert(g.chooseDirection(m.direct));g.setHold(true);tick(g,4);
 assert.equal(g.progress,p);assert.equal(g.energy,energy);assert.equal(m.path.length,1);
 g.setForward(true);tick(g,.75);assert(g.progress>p);
 const half=g.progress;assert.equal(m.path.length,1);assert(!g.running);
 g.setForward(false);tick(g,3);close(g.progress,half);close(g.energy,energy-.75);
 g.setForward(true);tick(g,1.25);
 assert.equal(g.landmark,'商店岔路');assert.equal(m.path.length,2);
 close(g.energy,energy-2);assert.equal(g.wait,0)
});
for(const [x,side]of [[50,-1],[310,1]])test('Trolley stops both sprinting and returning to centre on side '+side,()=>{
 const g=fork('wuhan',0),m=g.tour.route;
 walk(g);const start=g.energy;
 assert(g.chooseDirection(m.direct));g.setForward(true);g.place(180);g.setHold(true);
 tick(g,1.2);
 const s=m.segment;assert(s.cart&&s.blocked);close(s.elapsed,.96);
 close(g.energy,start-.96);assert.equal(g.speed,0);assert(!g.running);
 const clock=g.time;
 tick(g,1);close(g.time,clock-1);close(s.elapsed,.96);
 assert(!g.chooseDirection(1));assert(!m.read(g,'sign',m.rev));
 assert(!g.tour.begin(g,'coffee'));
 g.place(x);tick(g,.47);assert(!s.blocked);
 g.place(180);tick(g,.34);assert(Math.abs(g.x-180)>=77);
 tick(g,.82);assert.equal(m.node,2);assert.equal(g.x,180);
 close(g.energy,start-2)
});
test('Costly choices, caffeine, seat, wheel repair and cancellation are local to the trip',()=>{
 for(const kind of ['coffee','seat','wheel']){
  const g=run(),v=g.tour;
  const [stage,z,total,rest]=kind==='coffee'?[1,897,5,15]:kind==='seat'?[3,3399,3,5]:[2,1860,1.5,0];
  g.stage=g.next=stage;g.z=z;g.energy=14;g.opening=null;g.waves=[];
  if(kind==='wheel')v.wheel='crooked';
  g.setForward(true);g.setHold(true);
  assert.equal(v.available(g),kind);
  assert(!v.begin(g,'invalid'));assert(v.begin(g,kind));assert(!v.begin(g,kind));
  assert(g.canUsePhone&&g.locked&&!g.canSprint);
  tick(g,.25);assert.equal(g.z,z);assert.equal(g.energy,14);
  assert(v.leave(g));assert(!v.leave(g));assert.equal(g.energy,14);
  assert.equal(v.fatigue,58);const slow=v.speed(g);
  assert(v.begin(g,kind));tick(g,total-1/120);assert(v.break);
  tick(g,1/120);assert(!v.break);
  close(g.energy,kind==='wheel'?14:24);close(v.fatigue,58-rest);
  close(g.elapsed,total+.25);close(g.z,z);
  if(kind==='wheel'){assert(v.speed(g)>slow);assert(v.repaired)}
  assert(!v.begin(g,kind));
  assert.equal(g.events.filter(e=>e.name==='rested').length,1)
 }
});
test('One-time boost reduces fatigue penalties at the scheduled last call without refunding time',()=>{
 const g=run(),v=g.tour;
 g.stage=g.next=3;g.z=3550;g.waves=[];g.opening=null;
 v.fatigue=82;
 const old=v.speed(g),base=v.recover(g),cost=v.drain(false);
 assert.equal(v.state,'快睡着');assert.equal(v.tired,3);
 g.t=g.limit-12-.2;tick(g,.18);assert(!v.secondWind);
 tick(g,.1);assert(v.secondWind);assert.equal(v.tired,2);
 assert(v.speed(g)>old&&v.recover(g)>base&&v.drain(false)<cost);
 close(g.time,12+.2-34/120);
 tick(g,1);assert.equal(g.events.filter(e=>e.name==='second-wind').length,1)
});
test('Recognising a route or drinking cannot add time past the last scan',()=>{
 const g=fork('beijing',2),m=g.tour.route;
 g.t=g.limit-.4;assert(m.read(g,'ask',m.rev));tick(g,.4);
 assert.equal(g.outcome,'lose');assert(!m.revealed&&!m.asks);
 assert(!g.chooseDirection(m.direct));const energy=g.energy;tick(g,3);assert.equal(energy,g.energy);
 const h=run();h.stage=h.next=1;h.z=913;h.waves=[];h.opening=null;
 h.t=h.limit-1;assert(h.tour.begin(h,'coffee'));tick(h,5);
 assert.equal(h.outcome,'lose');assert(!h.tour.coffee);assert(!h.tour.leave(h))
});
test('Visitor phone has a map, a travelling companion and local notices without campus or office calls',()=>{
 for(const city of names){
  const g=run(city),rand=()=>.3;
  const chat=new RunChats(rand,g.limit,g.city,null,g.tour);
  assert.equal(chat.labels.advisor,'站内图');assert.equal(chat.labels.friend,'旅伴');
  for(let i=0;i<80;i++){chat.tick(i);assert(!chat.syncWork())}
  assert.equal(chat.threads.advisor.history.length,0);
  assert(chat.threads.friend.history.length>=2);
  const notices=new RunNotices(rand,g.city,null,g.tour);
  const texts=JSON.stringify([chat.threads,notices.pool,notices.offers]);
  assert(!/辅导员|工作群|校园|学生证|老板/.test(texts));
  assert(/小箱|箱子|行李/.test(texts))
 }
});
