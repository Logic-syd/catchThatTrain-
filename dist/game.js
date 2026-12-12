/* The playable slice uses real seconds throughout. Positions are in logical stage pixels. */
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const toward=(v,target,d)=>v+clamp(target-v,-d,d);
function seeded(seed){
 let x=seed>>>0;
 return function(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
const END=5230, LIMIT=54, READER_GAP=74;
const SPRINT={floor:19,stairs:29,recover:12,queue:14,blocked:9,unlock:32};
const CHAPTERS=['地铁出站','上出发层','进站安检','虹桥长廊','检票口'];
const closest=(a,x)=>a.reduce((k,v,i)=>Math.abs(v-x)<Math.abs(a[k]-x)?i:k,0);
function queues(rng,security){
 const variants=security?[
  ['ccc','bbbbob'],['ocbc','obobo'],['coc','bbobb'],['bcb','obbcbb'],['ccc','bbbbbc'],['cboc','obobo'],['ob','bbccb'],['cco','boobbb']
 ]:[['pp','obb','bop'],['po','bobo','bpo'],['pbp','pp','obb'],['boob','op','ppb'],['pob','po','obb']];
 const types={p:'phone',c:'case',o:'office',b:'bag'};
 const set=variants[Math.floor(rng()*variants.length)].slice();
 for(let i=set.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[set[i],set[j]]=[set[j],set[i]]}
 return set.map((s,i)=>{
  let end=0;
  let people=Array.from(s,(key,j)=>{
   const fee=security?{b:.65,c:2.08,o:.72}[key]:{p:2.36,o:.63,b:.72}[key];
   const start=end;end+=fee*(.94+.14*rng());
   return {type:types[key],start,end,i:j};
  });
  return {x:(security?[105,255]:[86,180,274])[i],people,end,remaining:people.slice(),tail:0}
 })
}
function makeGroups(rng){
 const waves=[];
 const side=()=>rng()<.5?1:-1;
 function traveller(z,type,x,dir=1,part=0){
  const half=({family:54,elders:43,cross:27,case:24})[type]||17;
  const state=type==='cross'?'hidden':'walk';
  waves.push({z0:z,z,x0:x,x,dir,part,half,type,state,age:0,met:false,stopped:false,
              phase:rng()*6,reaction:0,brake:0,spoken:false})
 }
 // Each encounter starts at a place, not at a fixed time in the run.
 // Waiting for the gate must not use up an encounter beyond it.
 const from=side(),turn=side();
 traveller(127,'phone',180);
 traveller(348,'cross',from===1?10:350,from);
 traveller(960,'elders',180-turn*91,turn,1);
 traveller(1147,'case',turn>0?270:82,-turn,1);
 traveller(1950,'family',180+side()*40,side(),2);
 traveller(2083,'office',side()>0?85:271,side(),2);
 // Clear floor on both sides of each group leaves room to open up a sprint.
 traveller(3290,'case',180+side()*55,side(),3);
 traveller(3490,'phone',180+side()*74,side(),3);
 traveller(3980,'cross',from===1?350:10,-from,3);
 traveller(4370,'family',180+side()*48,side(),3);
 traveller(4530,'bag',side()>0?92:264,side(),3);
 return waves
}
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function advanceTraveller(p,game,dt,step){
 const distance=p.z-game.z;
 if(p.part>game.stage||distance>350||distance< -160)return;
 p.reaction=Math.max(0,p.reaction-dt);
 const d=p.dir;
 if(p.type==='cross'){
  // Commit to a crossing once. A change of pace or a short stop lets
  // the player slip behind the suitcase without it homing in on them.
  if(p.state==='hidden'){
   if(step<=0||distance>Math.max(164,61+1.09*step/dt))return;
   p.state='peek';game.emit('wheels');
  }
  if(p.brake>0){
   p.brake=Math.max(0,p.brake-dt);p.state='stop';return
  }
  p.age+=dt;
  const run=Math.max(0,p.age-.21);
  p.state=run>0?'dash':'peek';
  p.x=p.x0+d*(25*smooth(p.age/.21)+run*184);
  p.z=p.z0+10*smooth(run/1.6);
  if(run>2.12){p.state='gone';p.met=true}
  return
 }
 p.age+=dt;
 if(p.type==='elders'){
  if(!p.spoken&&distance<=196){
   p.spoken=true;p.findAt=p.age;
  }
  const elapsed=p.spoken?p.age-p.findAt:0;
  // They drift into the aisle, read their ticket together, then head
  // for the escalator they picked. The direction is fixed by the seed.
  p.state=!p.spoken||elapsed<.53?'walk':elapsed<2.6?'look':'leave';
  p.stopped=p.state==='look';
  const going=smooth((elapsed-2.6)/1.4);
  const exit=Math.max(0,elapsed-4)*78;
  p.x=p.x0+d*(22*smooth(p.age/.57)+62*smooth(elapsed/.53)+108*going+exit);
  if(p.x< -48||p.x>408){p.state='gone';p.met=true}
  p.z=p.z0+Math.min(18,p.age*17)-17*going;
 }else if(p.type==='phone'){
  if(!p.stopped&&p.age>.53&&distance<186){p.stopped=true;p.state='look';p.stopAt=p.age}
  p.z=p.z0+Math.min(48,(p.stopAt??p.age)*47);
 }else if(p.type==='family'){
  if(!p.spoken&&distance<=192){p.spoken=true;p.joinAt=p.age}
  const join=smooth(((p.spoken?p.age-p.joinAt:0)-.02)/.5);
  p.hands=join;p.half=46+16*join;
  const drift=p.spoken?Math.max(0,p.age-p.joinAt-1.6):0;
  p.x=p.x0+(180-p.x0)*join+d*(12*join+drift*37);
  p.z=p.z0+Math.min(p.age*16,90);
  if(p.x< -66||p.x>426){p.state='gone';p.met=true}
 }else{
  p.z=p.z0+Math.min(p.age*25,71);
  p.x=p.x0+d*24*smooth(p.age/2.5);
 }
}
class Rush{
 constructor(seed,notify=()=>{},limit=LIMIT){
  const rng=seeded(seed);
  this.seed=seed;this.notify=notify;this.limit=limit;
  this.z=0;this.x=180;this.tx=180;this.t=0;this.face=0;this.energy=100;
  this.exhaust=false;this.running=false;this.speed=0;this.block=null;
  this.waves=makeGroups(rng);this.outcome=null;this.stage=0;
  this.events=[];this.passes=0;this.near=0;this.stuck=0;this.wait=0;this.bump=0;
  this.bestChain=0;this.chain=0;this.toast='';this.toastTime=0;
  this.forward=false;this.holding=false;
  
  this.gates=[
   {z:748,kind:'metro',xs:[86,180,274],qs:queues(rng,false)},
   {z:1580,kind:'up',xs:[86,180,274],fast:rng()<.5?0:2},
   {z:2510,kind:'check',xs:[105,255],qs:queues(rng,true)},
   {z:END,kind:'end',xs:[105,255],correct:rng()<.5?1:0}
  ];
  for(const g of this.gates){g.age=0;g.active=false;g.ready=false;g.entered=false;g.passed=false;g.chosen=-1}
  this.ride=null;this.belt=false;this.hallStart=0;this.lane=1;this.next=0;
 }
 // A valid 12A scan beats the deadline, even if the player lifts their
 // thumb and needs another moment to step through the open gate.
 get elapsed(){return this.checkedInAt??this.t}
 get time(){return Math.max(0,this.limit-this.elapsed)}
 get gate(){return this.gates[this.next]}
 get focus(){return this.gate?.active&&!this.ride&&!this.belt}
 // The lit reader belongs to the lane the traveller actually reached.
 get needs(){
  if(this.outcome)return '';
  if(this.belt)return 'bag';
  if(!this.focus)return '';
  const g=this.gate,x=g.xs[this.lane];
  if(g.kind==='up'||g.ready||g.qs?.[this.lane].remaining.length)return '';
  if(g.kind==='end'&&this.lane!==g.correct)return '';
  if(Math.abs(this.x-x)>1||Math.abs(this.tx-x)>1||Math.abs(g.z-this.z-READER_GAP)>.1)return '';
  return g.kind
 }
 get locked(){return !!(this.ride||this.belt||(this.focus&&this.gate.ready))}
 get left(){return Math.max(0,Math.ceil((END-this.z)/12))}
 get drainRate(){return this.ride?.stairs?SPRINT.stairs:SPRINT.floor}
 get recoveryRate(){return this.block?SPRINT.blocked:this.focus?SPRINT.queue:SPRINT.recover}
 get sprintSeconds(){return this.exhaust?0:this.energy/this.drainRate}
 get recoverSeconds(){return this.exhaust?Math.max(0,SPRINT.unlock-this.energy)/this.recoveryRate:0}
 get canSprint(){return !this.exhaust&&!this.focus&&(!this.ride||this.ride.stairs)&&!this.belt}
 // Sprint never doubles as a station action. A stale tap cannot scan
 // the next reader or a different lane. Scanning does not move the runner.
 interact(kind){
  if(!kind||kind!==this.needs)return false;
  if(kind==='bag')this.takeBag();
  else{
   const g=this.gate;
   g.ready=true;g.prepared=g.z-this.z;
   if(kind==='end')this.checkedInAt=this.t;
   this.tx=this.x=g.xs[this.lane];this.emit('scan');
  }
  return true
 }
 emit(tag){this.notify(tag,this)}
 note(txt,sec=1.1){this.toast=txt;this.toastTime=sec}
 setForward(pressed){
  if(this.forward===pressed)return;
  this.forward=pressed;
  if(!pressed){
   // Cancel leftover steering as well as forward momentum on release.
   this.running=false;this.speed=0;this.block=null;
   this.tx=this.x;this.face=0;
  }else if(this.focus){
   this.place(this.x);
  }
 }
 setHold(pressed){this.holding=pressed}
 place(x){
  if(this.locked)return;
  this.tx=this.focus?this.gate.xs[closest(this.gate.xs,x)]:clamp(x,50,310);
 }
 step(dir){
  if(this.locked)return;
  if(this.focus){
   let xs=this.gate.xs;
   this.tx=xs[clamp(closest(xs,this.tx)+dir,0,xs.length-1)]
  } else this.place(this.x+dir*62);
 }
 activate(g){
  g.active=true;
  if(this.forward)this.place(this.x);
  this.lane=closest(g.xs,this.x);
  this.toastTime=0;this.emit('notice');
  if(g.kind==='end')this.stage=4;
 }
 record(name,info={}){
  this.events.push({name,at:this.t,...info})
 }
 passage(g){
  g.chosen=this.lane;g.entered=true;
  const lane=this.lane;
  this.record(g.kind,{lane,ready:g.prepared||0,wait:g.wait||0});
  this.emit('gate');
  if(g.kind==='end'){this.outcome='win';return}
  if(g.kind==='up'){
   this.ride={stairs:lane===1,fast:lane===g.fast,exit:g.z+154,lane};
   this.note(this.ride.stairs?'走楼梯！按住加速':this.ride.fast?'这边通畅！':'前面并排站满了',1.25)
  }else if(g.kind==='check'){
   g.startBelt=g.age;this.ride={belt:true,exit:g.z+136,lane};
   this.note('身份证通过，等黄包出来',.84);
  }else{
   this.next++;this.stage=1;g.passed=true;
   this.note('已出地铁，往铁路出发层跑',1.6);this.tx=this.x;
  }
 }
 takeBag(){
  this.belt=false;this.gate.passed=true;this.next=3;this.stage=3;
  this.hallStart=this.t;this.record('bag');this.emit('hall');
  this.note('杭州东正在检票！直奔 12A',1.9);
 }
 travel(dt){
  const g=this.gate;
  if(!g.active&&this.z>=g.z-(g.kind==='end'?160:328))this.activate(g);
  if(g.active){
   g.age+=dt;
   if(g.qs)for(const q of g.qs){
    if(q.remaining.length&&q.remaining[0].end<=g.age)q.remaining.shift();
    const front=q.remaining[0];
    const advance=front?clamp((g.age-front.end+.28)/.28,0,1):0;
    q.advance=advance;
    q.tail=(q.remaining.length-advance)*32;
   }
  }
  this.face=toward(this.face,Math.sign(this.tx-this.x),dt*8);
  this.x=toward(this.x,this.tx,(this.focus?279:250)*dt);
  this.lane=closest(g.xs,this.x);
  // Walking, the station clock and queue service are independent.
  const wants=this.forward&&this.holding&&this.canSprint;
  const hall=this.stage===3;
  let dz=(hall?(wants?184:100):(wants?154:84))*dt;
  if(!this.forward||this.belt){dz=0}
  else if(this.ride){
   const ride=this.ride;
   dz=(ride.belt?110:ride.stairs?(wants?119:56):ride.fast?78:35)*dt;
   if(this.z+dz>=ride.exit){
    this.z=ride.exit;
    if(ride.belt){this.belt=true;this.speed=0;this.emit('notice')}
    else{this.stage=2;this.next=2;g.passed=true}
    this.ride=null;return
   }
  } else if(this.focus){
   let q=g.qs?.[this.lane], c=g.xs[this.lane];
   let wait=q&&q.remaining.length;
   let wrong=g.kind==='end'&&this.lane!==g.correct;
   const scan=g.kind!=='up'&&!g.ready;
   let stop=!!wait||wrong||scan||this.tx!==c||Math.abs(this.x-c)>1;
   const dest=g.z-(stop?(scan?READER_GAP:28):0)-(q?.tail||0);
   dz=clamp(dest-this.z,-180*dt,dt*113);
   if(wait&&Math.abs(dest-this.z)<.1){this.wait+=dt;g.wait=(g.wait||0)+dt}
   if(!stop&&this.z+dz>=g.z-.02){this.x=c;this.tx=c;this.z=g.z;this.passage(g);return}
  }
  this.block=null;
  for(const a of this.waves){
   advanceTraveller(a,this,dt,dz);
   if(a.met||a.state==='hidden'||a.part>this.stage)continue;
   const near=a.z-this.z;
   if(near>350)continue;
   const centre=a.type==='cross'?a.x-a.dir*10:a.type==='case'?a.x+7:a.x;
   const dx=Math.abs(this.x-centre);
   // Leave the traveller visible in front of the cap. Once we have run
   // alongside them, a late sidestep must not pull the runner backwards.
   const gap=73;
   if(dz>0&&near>=0&&near<=dz+gap&&!a.alongside&&dx<a.half+14){
    this.block=a;dz=Math.min(dz,Math.max(0,near-gap));this.stuck+=dt;
    this.chain=0;
    if(!a.hit){
     this.bump++;a.hit=true;a.reaction=.48;
     if(a.type==='cross')a.brake=.28;
     this.emit('bump')
    }
   }
   if(dz>0&&near-dz<gap-3)a.alongside=true;
   if(near<=dz){
    a.met=true;this.passes++;
    if(!a.hit&&dx<a.half+31){this.near++;this.chain++;this.bestChain=Math.max(this.bestChain,this.chain);this.emit('dodge');this.note('擦肩而过'+(this.chain>1?' ×'+this.chain:''),.56)}
   }
  }
  this.z+=dz;this.speed=Math.max(0,dz/dt);
  this.running=!!(wants&&!this.block&&this.speed>83);
  this.energy=clamp(this.energy+dt*(this.running?-this.drainRate:this.recoveryRate),0,100);
  if(this.energy<.001&&!this.exhaust){this.exhaust=true;this.note('继续前进，等冲刺蓄力',1)}
  if(this.energy>=SPRINT.unlock)this.exhaust=false;
 }
 tick(dt){
  if(this.outcome)return;
  this.t=Math.min(this.limit,this.t+dt);
  this.toastTime=Math.max(0,this.toastTime-dt);
  this.travel(dt);
  if(!this.outcome&&this.time<=0){this.missedAction=this.needs;this.outcome='lose'}
  if(this.outcome)this.emit(this.outcome);
 }
 hint(){
  const g=this.gate;
  if(this.needs)return ({metro:'点闸机上的「刷码」出站',check:'点读卡器刷身份证进站',bag:'点传送带上的黄包，再去 12A',end:'点 12A 读卡器，刷证上车！'})[this.needs];
  if(this.checkedInAt!=null)return '检票成功！按住前进，去站台';
  if(this.focus&&g.ready)return !this.forward?'闸门已开，按住蓝色滑轨通过':g.kind==='check'?'身份证已验，跟着黄包过安检':'闸门已开，继续往前跑！';
  if(!this.forward)return this.holding?'按住蓝色滑轨才能往前跑':'按住蓝色滑轨前进';
  if(this.block)return ({family:'他们牵起手了，从旁边绕',elders:'老两口在找路，从旁边绕一下',cross:'让箱子先过，跟在后面穿过去',phone:'前面停下看手机了，左右滑动绕开'})[this.block.type]||'左右滑动，绕过前面的旅客';
  if(this.ride)return this.ride.belt?'保持前进，等黄包出来':this.ride.stairs?'按住冲刺，跑上楼梯':'扶梯上行，保持按住前进';
  if(this.focus){
   if(g.kind==='end')return this.lane===g.correct?'到 12A 了，靠近闸机刷证':g.correct?'12A 在右边，向右滑！':'12A 在左边，向左滑！';
   if(g.kind==='up')return '找空的扶梯，或走中间楼梯';
   const q=g.qs[this.lane],first=q.remaining[0];
   if(!first)return g.kind==='metro'?'这道空了，跑到闸机前刷码':'这道空了，到跟前刷身份证';
   if(first.type==='phone')return '前面还在翻手机，看看旁边的队';
   if(first.type==='case')return '大箱子过检慢，看看另一队';
   return g.kind==='metro'?'左右滑动选队，轮到你再刷码':'先验身份证，背包多的队更快'
  }
  if(this.toastTime>0)return this.toast;
  if(this.waves.some(p=>p.type==='cross'&&!p.met&&p.state!=='hidden'))return '有人横穿！松一下，或者绕到箱子后面';
  if(this.stage===0)return this.z<245?'左右滑动，绕开堵在车门口的人':'前面是地铁出口，找空闸机';
  if(this.stage===1)return '跟着「铁路出发」上楼';
  if(this.stage===2)return '上楼先验身份证，再过安检';
  if(this.left<=55)return '快到了，看清检票口 12A！';
  if(!this.running&&this.time<(END-160-this.z)/100+1.6)return '时间紧了，找空当冲刺！';
  return '沿长廊直跑，找 12A 检票口'
 }
}
// A hands-on drill. The clock moves the scenery but has no deadline. The gate
// is introduced only after the learner has actually run under boost.
class Practice extends Rush{
 constructor(notify=()=>{}){
  super(575,notify,Infinity);
  this.lesson=0;
  this.boostTime=0;
  this.waves=this.waves.slice(0,1);
  this.waves[0].z0=this.waves[0].z=182;
  this.gates=this.gates.slice(0,1);
  this.gate.z=Infinity;
  for(const q of this.gate.qs)q.remaining=[];
 }
 get canSprint(){return this.lesson===2&&super.canSprint}
 advance(){
  this.lesson++;
  if(this.lesson===3){
   this.running=false;
   this.gate.z=this.z+296;
   this.activate(this.gate);
  }else if(this.lesson===4){
   this.setForward(false);
   this.outcome='lesson';
   this.emit('win');
  }else this.emit('ready');
 }
 passage(g){
  g.entered=true;g.chosen=this.lane;this.advance();
 }
 tick(dt){
  if(this.outcome)return;
  super.tick(dt);
  if(this.lesson===0&&this.z>=62)this.advance();
  else if(this.lesson===1&&this.waves[0].met&&this.z>=this.waves[0].z+32)this.advance();
  else if(this.lesson===2&&this.running){
   this.boostTime+=dt;
   // Let the player see several segments drain before the first gate appears.
   if(this.boostTime>=1.6)this.advance()
  }
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={Rush,Practice};
