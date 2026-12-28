'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {CITIES,Rush,Practice}=require('../dist/game.js');
const {Workday,Packing,WORK_LIMITS,HOME_TASTES}=require('../dist/work.js');
const {RunChats,RunNotices}=require('../dist/wechat.js');

function pack(city,choices){
 const p=new Packing(CITIES[city]);
 for(const b of choices)assert(p.choose(p.steps.length,b==='1'));
 return p
}
function start(choices='101',city='shanghai',tight=false,seed=500,hour=12){
 const a=new Rush(seed,()=>{},tight?45:54,hour);
 a.crowdedRoute('full',city);
 new Workday(a,pack(city,choices));
 return a
}
function tick(a,seconds){
 for(let f=0;f<Math.round(120*seconds);f++)a.tick(1/120)
}
const almost=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const events=(a,name)=>a.events.filter(e=>e.name===name);
function enterQueue(a,index=0){
 a.waves=[];a.stage=a.next=index;
 a.z=a.gate.z-74;
 a.tx=a.x=a.gate.xs[1];
 a.activate(a.gate)
}
function atBelt(a){
 enterQueue(a,2);
 a.belt=true;a.gate.entered=true;a.gate.chosen=1;a.z=2646
}

test('three office choices are ordered, and repeat clicks cannot charge a step twice',()=>{
 const p=new Packing(CITIES.beijing);
 assert.equal(p.choose(1,true),false);
 assert.equal(p.choose(0,'yes'),false);
 assert(p.choose(0,true));assert.equal(p.choose(0,false),false);
 assert.equal(p.load,50);assert.equal(p.seconds,0);
 assert(p.choose(1,true));assert.equal(p.seconds,20);
 assert(p.choose(2,true));assert.equal(p.seconds,40);
 assert(p.ready);assert.equal(p.choose(3,true),false);
 assert.equal(p.page,undefined);assert.equal(p.seconds,40);
 assert.equal(pack('beijing','000').load,35)
});
test('the holiday handover and the message home follow the packing choices',()=>{
 for(const city of Object.keys(CITIES))for(const flags of ['000','101','010','111']){
  const p=new Packing(CITIES[city]);
  p.choose(0,flags[0]==='1');p.choose(1,flags[1]==='1');
  const a=start(flags,city),w=a.work;
  assert.equal(p.page.text,'“'+w.log[0].text+'”');
  assert.match(w.log[0].text,/春节值班表/);
  if(flags[2]==='1')assert.equal(w.log[1].text,'收到。');
  const chats=new RunChats(()=>.9,a.limit,a.city,w);
  chats.select('mom');
  assert.match(chats.current.history[0].text,/年货/);
  assert.equal(chats.response(''),w.gift?'给你带了'+w.gift+'！':'好，今年就带我自己！');
  assert.equal(chats.current.lines[0][1],w.meal?'在公司吃了两口':'还没顾上吃呢')
 }
});
test('six distinct local gifts, all packing combinations and both time budgets',()=>{
 assert.equal(new Set(Object.values(HOME_TASTES)).size,6);
 for(const id of Object.keys(CITIES))for(const tight of [true,false]){
  for(let n=0;n<8;n++){
   const choices=n.toString(2).padStart(3,'0');
   const a=start(choices,id,tight),w=a.work;
   assert.equal(a.limit,WORK_LIMITS[id][+tight]);
   assert.equal(w.level,tight?'tight':'normal');
   assert.equal(a.elapsed,2*(+(!!(n&2))+(n&1)));
   assert.equal(a.time,a.limit-a.elapsed);
   assert.equal(w.gift,n&4?HOME_TASTES[id]:'');
   assert.equal(w.reserve,n&2?10:0);
   assert.equal(w.request,n&1?null:'first');
   assert.equal(w.instinct,!!(n&1));
   assert.equal(a.energy,60);assert.equal(events(a,'home').length,1)
  }
 }
});
test('a meal creates a finite reserve and never breaks the 60 point stamina cap',()=>{
 const a=start('111'),w=a.work;
 a.applyMotion(60,true,.5);assert(a.energy<60);assert.equal(w.reserve,10);
 a.applyMotion(0,false,2);a.stage=a.next=3;
 for(let i=0;i<180;i++){
  a.applyMotion(1,true,1/120);
  assert(a.energy<=60&&w.reserve>=0)
 }
 assert.equal(w.reserve,0);almost(w.used,10);
 assert(a.energy<60);a.applyMotion(0,false,12);
 assert.equal(a.energy,60);assert.equal(w.reserve,0);
 a.applyMotion(60,true,.5);assert(a.energy<60);almost(w.used,10)
});
test('gifts cost turning speed, running speed and extra power on stairs',()=>{
 const heavy=start(),light=start('001');
 assert(heavy.work.steer(heavy)<light.work.steer(light));
 assert(heavy.work.speed(heavy)<light.work.speed(light));
 assert(heavy.work.recover(heavy)<light.work.recover(light));
 for(const w of [light.work,heavy.work])assert(w.drain(true)>w.drain(false));
 assert(heavy.work.drain(true)>light.work.drain(true))
});
test('the first unanswered message interrupts the actual metro reader exactly once',()=>{
 const a=start('100'),w=a.work;
 assert(!w.ring(a,'first'));
 enterQueue(a);a.gate.qs[1].remaining=[];
 assert.equal(a.needs,'metro');assert(a.interact('metro'));
 assert.equal(w.call,'first');assert(!a.gate.ready&&!a.needs&&!a.canUsePhone);
 assert(!a.interact('metro'));assert(!w.respond(a,'final','reply'));
 assert(w.respond(a,'first','reply'));assert(!w.respond(a,'first','reply'));
 tick(a,1);assert(!w.instinct&&w.job);assert(!a.interact('metro'));
 tick(a,1);assert(!w.job&&w.instinct);assert.equal(a.needs,'metro');
 assert(a.interact('metro'));assert(a.gate.ready);
 assert.equal(w.calls,1);almost(w.spent,2)
});
test('the queue moves, the game clock runs, and the runner stops during a reply',()=>{
 const a=start('000'),w=a.work;
 enterQueue(a);
 const z=a.z,age=a.gate.age;
 a.setForward(true);a.setHold(true);
 assert(w.respond(a,'first','reply'));tick(a,1.8);
 almost(a.gate.age-age,1.8);almost(a.elapsed,1.8);almost(a.z,z);
 assert(a.forward&&w.job);
 tick(a,.2);assert(!w.job);assert(w.instinct);
 assert.equal(w.request,null);assert.equal(w.calls,0)
});
test('only an open multi-lane queue with current waiting time can be recommended',()=>{
 const a=start('101','beijing'),w=a.work;
 enterQueue(a,2);
 const g=a.gate;
 g.qs[0].end=4;g.qs[1].end=1;g.qs[2].end=2;
 assert.equal(w.shortcut(a),1);
 g.exits=[{},{closed:true},{}];
 assert.equal(w.shortcut(a),2);
 g.age=4;assert.equal(w.shortcut(a),-1);
 g.age=0;g.single=true;assert.equal(w.shortcut(a),-1);
 g.single=false;w.focus=79;assert.equal(w.shortcut(a),-1)
});
test('new work replaces a pending topic once, and catching up costs only the quoted time',()=>{
 const a=start(),w=a.work;
 w.next(a,'ping');assert.equal(w.cost('reply'),8);
 w.next(a,'revision');assert.equal(w.pending,1);assert.equal(w.cost('reply'),20);
 assert(!w.respond(a,'ping','now'));
 assert(w.respond(a,'revision','reply'));assert(!w.respond(a,'revision','reply'));
 tick(a,2);almost(w.spent,2);assert.equal(w.pending,0);assert.equal(w.replies,1)
});
test('skipping two messages makes the final call longer, hanging up consumes no extra time',()=>{
 for(const action of ['decline','reply']){
  const a=start(),w=a.work;
  w.next(a,'ping');assert(w.respond(a,'ping','later'));
  assert(!w.respond(a,'ping','later'));w.next(a,'revision');
  assert(w.ring(a,'final'));assert(!w.ring(a,'final'));
  assert.equal(w.pending,2);assert.equal(w.cost('reply','final'),42);
  assert(w.respond(a,'final',action));
  assert.equal(w.instinct,action==='reply');
  tick(a,4.2);assert.equal(w.pending,0);assert.equal(w.calls,1);
  almost(w.spent,action==='reply'?4.2:0)
 }
});
test('doing both jobs cancels the last interruption',()=>{
 const a=start(),w=a.work;
 for(const topic of ['ping','revision']){
  w.next(a,topic);assert(w.respond(a,topic,'now'));tick(a,4)
 }
 assert.equal(w.finished,2);almost(w.spent,8);
 a.stage=a.next=3;a.z=3400;a.waves=[];w.joint.passed=true;
 tick(a,1);assert.equal(w.calls,0);assert.equal(w.stage,3);
 assert.equal(events(a,'work-clear').length,1)
});
test('the boss thread mirrors the simulated log once, without borrowing student dialogue',()=>{
 for(const id of Object.keys(CITIES))for(const flags of ['111','000']){
  const a=start(flags,id),w=a.work;
  const chats=new RunChats(()=>.3,a.limit,a.city,w),ads=new RunNotices(()=>.3,a.city,w);
  const thread=chats.threads.advisor;
  assert.equal(chats.labels.advisor,'工作群');assert.equal(chats.labels.friend,'同事');
  assert.equal(thread.unread,flags==='111'?0:1);
  assert(!chats.syncWork());
  assert.doesNotMatch(JSON.stringify([chats.threads,ads.pool,ads.offers]),/学生|校园|辅导员|室友|登记表|寝室|食堂/);
  if(w.request){
   chats.select();assert.equal(chats.active,'advisor');
   assert(!chats.send(0,'收到'));w.respond(a,'first','reply');tick(a,2);
   assert(chats.syncWork());assert(!chats.syncWork())
  }
  w.next(a,'ping');assert(chats.syncWork());assert.equal(thread.unread,1);
  assert.equal(chats.alert.id,'advisor');assert.equal(thread.history.length,w.log.length);
  assert(!chats.queue.some(item=>item.id==='advisor'))
 }
});
test('a late reply cannot extend the cutoff or count as a completed job',()=>{
 const a=start('111'),w=a.work;
 a.t=a.limit-w.prep-.2;w.next(a,'ping');w.respond(a,'ping','now');tick(a,1);
 assert.equal(a.outcome,'lose');almost(a.time,0);almost(a.elapsed,a.limit);
 assert.equal(w.finished,0);assert.equal(w.replies,0);almost(w.spent,.2);
 assert(!w.respond(a,'ping','reply'));assert(!w.ring(a,'final'))
});
test('computer and suitcase must both be collected; gifts stay tied after a clean run',()=>{
 for(const flags of ['001','101']){
  const a=start(flags);atBelt(a);
  assert.equal(a.needs,'laptop');assert(!a.interact('bag'));assert(a.interact('laptop'));
  assert.equal(a.needs,'bag');assert(!a.interact('laptop'));assert(a.belt);
  assert(!a.work.parcel.loose);assert(a.interact('bag'));assert(!a.belt);
  assert(!a.interact('bag'));assert.equal(a.stage,3);
  assert.equal(events(a,'laptop').length,1);assert.equal(events(a,'bag').length,1)
 }
});
test('after a collision, tying and carrying are exclusive and only apply to a loose gift',()=>{
 for(const flags of ['001','101'])for(const tie of [true,false]){
  const a=start(flags),w=a.work,p=w.parcel;
  atBelt(a);a.bump=1;a.interact('laptop');
  assert.equal(p.loose,!!w.gift);
  const turn=w.turn;
  if(w.gift&&tie){
   w.holdParcel(true);tick(a,.25);assert(p.progress>0);w.holdParcel(false);
   assert.equal(p.progress,0);assert(a.belt);w.holdParcel(true);tick(a,.85)
  }else a.interact('bag');
  assert.equal(p.carried,!!w.gift&&!tie);assert.equal(p.bound,!!w.gift&&tie);
  assert.equal(w.turn<turn,p.carried);
  assert(!p.held&&!p.loose&&!a.belt);assert.equal(events(a,'bag').length,1)
 }
});
test('the joint lets a slow runner through and a fast runner must use the visible plate',()=>{
 for(const direction of [1,-1])for(const fast of [true,false])for(const correct of [true,false]){
  const a=start(),w=a.work,j=w.joint;
  a.stage=a.next=3;j.side=direction;a.z=j.z-1;a.speed=fast?180:108;
  a.x=180+(correct?1:-1)*direction*80;
  const jam=fast&&!correct;
  assert.equal(w.crossJoint(a,2,fast),jam?1:2);
  assert.equal(j.jam,jam);assert.equal(j.passed,!jam);
  if(jam){
   assert(!a.canUsePhone&&!a.canSprint);assert.equal(a.needs,'wheel');
   assert(!a.interact('wheel'));assert(!w.pull(a,1));
   w.holdWheel(true);assert(!w.pull(a,NaN));assert(!w.pull(a,.6));almost(j.lift,.6);
   w.holdWheel(false);assert(!j.lift);w.holdWheel(true);assert(w.pull(a,1));
   assert(!w.pull(a,1));assert(w.lifted);assert(!j.jam&&!j.held);
   assert.equal(events(a,'wheel-jam').length,1)
  }
  assert.equal(events(a,'seam').length,1);
  assert.equal(w.crossJoint(a,2,true),2)
 }
});
test('a fork, forced detour or active call cannot create a second wheel interaction',()=>{
 const a=start(),w=a.work;a.stage=a.next=3;
 a.z=w.joint.z-1;a.x=180;a.speed=180;
 for(const flag of ['fork','turn']){
  a[flag]={};assert.equal(w.crossJoint(a,2,true),2);assert(!w.joint.jam);
  a[flag]=null
 }
 a.link={travelled:1,length:100};assert(a.detouring);assert.equal(w.crossJoint(a,2,true),2);
 a.link=null;
 w.stage=2;assert(w.ring(a,'final'));a.setForward(true);a.setHold(true);
 const z=a.z;tick(a,.5);assert.equal(a.z,z);
 assert(!w.joint.jam);assert.equal(w.calls,1);
 assert(w.respond(a,'final','decline'));assert(!w.ring(a,'final'))
});
test('practice is untimed and never interrupted, and a fresh student has no work state',()=>{
 const lesson=new Practice();
 new Workday(lesson,pack('shanghai','000'));
 lesson.setForward(true);tick(lesson,1);
 assert.equal(lesson.limit,Infinity);assert(!lesson.work.call&&!lesson.work.job);
 assert(lesson.work.roll>0);assert.equal(events(lesson,'home').length,0);
 const a=new Rush(500);a.crowdedRoute('full','shanghai');
 assert.equal(a.work,undefined);assert.equal(a.energy,100);assert.equal(a.limit,54);
 atBelt(a);assert.equal(a.needs,'bag');assert(a.interact('bag'))
});
test('the rail marker and both drawn wheels line up on either plate, including during lateral sway',()=>{
 const a=start(),w=a.work;
 a.stage=a.next=3;a.z=w.joint.z-10;
 for(const side of [-1,1]){
  w.joint.side=side;
  for(const sway of [-17,0,17]){
   w.sway=sway;
   a.x=w.plateAim;assert(w.onPlate(a));
   assert(a.x>=65&&a.x<=295);
   a.x=180-110*side;assert(!w.onPlate(a))
  }
 }
 w.sway=0;w.joint.side=1;a.x=195;assert(w.onPlate(a));
 w.joint.side=-1;a.x=136;assert(!w.onPlate(a));
 a.x=115;assert(w.onPlate(a))
});
test('a runner pulls the case behind them when a walker passes on the right, then lets it roll back',()=>{
 const a=start(),w=a.work;
 a.z=3580;a.stage=3;w.joint.passed=true;
 const wide=w.caseOffset(a);
 a.waves=[{part:3,state:'walk',x:a.x+53,z:a.z+10}];
 for(let i=0;i<48;i++)w.trail(a,1/120);
 assert(w.caseOffset(a)<wide-6);
 a.waves[0].state='gone';
 for(let i=0;i<48;i++)w.trail(a,1/120);
 assert.equal(w.caseOffset(a),wide)
});

function counter(city='shanghai',ticket=false,read=true){
 const g=start('101',city);
 g.waves=[];g.stage=g.next=ticket?3:2;
 const gate=g.gate,lane=ticket?gate.correct:0;
 if(ticket&&read)assert(g.checkGate());
 if(gate.qs)gate.qs[lane].remaining=[];
 g.z=gate.z-74;g.x=g.tx=gate.xs[lane];g.activate(gate);
 tick(g,.025);
 return g
}
test('the security officer asks for a sip only after ID, then Beijing still needs a tray',()=>{
 for(const city of Object.keys(HOME_TASTES)){
  const g=counter(city),b=g.work.coffee;
  assert.equal(g.needs,'check');assert(!b.scene&&!b.begin(g)&&!g.interact('cup'));
  assert(g.interact('check'));assert(!g.interact('check'));
  assert.equal(g.needs,'cup');assert.equal(b.scene,'cup');
  const z=g.z,x=g.x;g.setForward(true);g.setHold(true);g.step(1);
  tick(g,.25);assert.equal(g.z,z);assert.equal(g.x,x);
  assert(b.begin(g));assert(!b.begin(g));
  b.move(g,.32);tick(g,.10);assert(!b.ready);assert(!b.release(g));
  assert.equal(b.spills,0);assert.equal(b.lift,0);
  assert(b.begin(g));b.move(g,.77);b.move(g,.68);assert(b.ready);
  assert(b.release(g));assert(!b.release(g));assert(b.drinking&&!b.sipped);
  assert(!b.begin(g)&&!g.interact('check')&&!g.gate.ready);
  tick(g,.5);assert(!b.sipped&&g.z===z&&!g.canUsePhone);
  tick(g,.1);assert(b.sipped&&!b.scene&&g.canUsePhone);
  if(city==='beijing'){
   assert.equal(g.needs,'tray');g.holdTray(true);tick(g,.5);
   assert(b.sipped&&!g.gate.ready)
  }else assert(g.gate.ready);
  tick(g,1.3);
  assert.equal(events(g,'coffee-id').length,1);assert.equal(events(g,'coffee-sip').length,1);
  assert.equal(events(g,'check').length,1)
 }
});
test('a steady hold drinks by itself and a long slow gesture never spills',()=>{
 for(const mode of ['hold','drag']){
  const g=counter(),b=g.work.coffee;
  assert(g.interact('check'));assert(b.begin(g));
  tick(g,.34);
  if(mode==='drag'){b.move(g,2);b.release(g)}
  tick(g,.38);assert(b.drinking&&!b.held&&!b.spills);
  tick(g,.6);assert(b.sipped&&g.gate.ready&&!b.spills);
  assert(!b.release(g));
  assert.equal(events(g,'coffee-sip').length,1);
 }
});
test('only an excessive flick spills, a wiped sleeve still requires the sip',()=>{
 const g=counter(),b=g.work.coffee,t=g.time,z=g.z;
 assert(g.interact('check'));assert(b.begin(g));b.move(g,1.8);b.cancel();
 assert(!b.spills&&!b.held);assert(b.begin(g));b.move(g,1.8);b.release(g);
 assert.equal(b.spills,1);assert(b.wipe>0);assert(!g.canUsePhone);
 assert(!b.begin(g));b.cancel();tick(g,1.25);
 assert(!b.sipped);assert(!g.interact('check'));assert(!g.gate.ready);
 tick(g,.10);assert(b.drinking&&!g.canUsePhone&&!g.gate.ready);
 assert.equal(g.z,z);almost(t-g.time,1.35);
 tick(g,.6);assert(b.sipped&&g.gate.ready&&g.canUsePhone);
 assert.equal(events(g,'coffee-spill').length,1);assert.equal(events(g,'coffee-sip').length,1)
});
test('a security sip cannot finish past the ticket deadline',()=>{
 const g=counter(),b=g.work.coffee;
 g.interact('check');b.begin(g);b.move(g,1);b.release(g);
 g.t=g.limit-g.work.prep-.21;tick(g,.6);
 assert.equal(g.outcome,'lose');assert.equal(g.missedAction,'cup');
 assert(!g.gate.ready&&!b.sipped&&g.checkedInAt==null)
});
test('ticket balance requires a lookup and the correct lane; repeated green windows accept release',()=>{
 for(const moment of [.55,1.65,2.4]){
  const g=counter('shanghai',true,false),b=g.work.coffee;
  assert(!g.needs&&!b.begin(g));
  const lane=g.lane;g.lane=1-lane;g.x=g.tx=g.gate.xs[g.lane];assert(g.checkGate());
  tick(g,.05);assert(!b.scene&&!g.needs&&!b.begin(g));
  g.lane=lane;g.x=g.tx=g.gate.xs[lane];tick(g,.025);
  assert.equal(g.needs,'balance');assert(!g.interact('end')&&!g.interact('balance'));
  assert(b.begin(g));tick(g,.25);assert(!b.ready);
  tick(g,moment-.25);assert(b.ready);assert(g.checkedInAt==null);
  assert(b.release(g));assert(!b.release(g));assert(g.gate.ready&&b.scanned);
  assert.equal(g.checkedInAt,g.t);assert.equal(events(g,'coffee-scan').length,1)
 }
});
test('an early or late lift wets the ID and never stops the clock before the wipe finishes',()=>{
 for(const moment of [.12,1]){
  const g=counter('shanghai',true),b=g.work.coffee;
  b.begin(g);tick(g,moment);assert(!b.ready);
  assert(!b.release(g));assert.equal(b.spills,1);tick(g,1.30);
  assert(!g.gate.ready);assert(g.checkedInAt==null);
  tick(g,.05);assert(g.gate.ready);assert.equal(g.checkedInAt,g.t)
 }
});
test('a spill finishing exactly at cutoff loses, while a steady release before cutoff counts',()=>{
 for(const spill of [false,true]){
  const g=counter('shanghai',true),b=g.work.coffee;
  b.begin(g);tick(g,spill?.15:.55);
  g.t=g.limit-g.work.prep-(spill?1.35:.05);b.release(g);
  tick(g,1.5);
  if(spill){
   assert.equal(g.outcome,'lose');assert(!b.scanned);assert(g.checkedInAt==null);
   assert.equal(g.missedAction,'balance')
  }else{
   assert(b.scanned&&g.time>0);g.setForward(true);tick(g,1);
   assert.equal(g.outcome,'win')
  }
 }
});
