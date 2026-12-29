// Office decisions are committed once, before the station clock starts. All
// in-station replies use Rush.tick, including while a queue advances.
const HOME_TASTES={
 shanghai:'桂花糕',beijing:'枣糕',guangzhou:'腊肠',hangzhou:'龙井茶',wuhan:'藕夹',zhengzhou:'枣馍'
};
class Packing {
 constructor(city){
  this.city=city;
  this.gift=HOME_TASTES[city.id];
  this.steps=[];
 }
 get ready(){return this.steps.length===3}
 get gifts(){return this.steps[0]===true}
 get meal(){return this.steps[1]===true}
 get replied(){return this.steps[2]===true}
 get seconds(){return (this.meal?20:0)+(this.replied?20:0)}
 get load(){return this.gifts?50:35}
 get page(){
  return [
   {speaker:'同事',text:'“公司发的'+this.gift+'，带回家过年吧。”',
    yes:'绑在箱子上',benefit:'负重增加 · 上车集章',no:'分给同事',cost:'轻装赶车'},
   {speaker:'同事',text:'“盒饭还热着，吃两口再走？”',
    yes:'吃两口',benefit:'晚走 20 秒 · 长廊体力 +10',no:'来不及了',cost:'不耽误时间'},
   {speaker:'老板 · 微信',text:'“'+WORK_TEXT.first+'”',
    yes:'回完再走',benefit:'晚走 20 秒 · 能预判快队',no:'直接出发',cost:'过闸不回会来电'}
  ][this.steps.length]
 }
 choose(index,yes){
  if(this.ready||index!==this.steps.length||typeof yes!=='boolean')return false;
  this.steps.push(yes);return true
 }
}
const WORK_TEXT={
 first:'春节值班表发了，收到请回。',
 ping:'帮忙核一下值班名单，行吗？',
 revision:'值班表改了，把新版发群里吧。',
 final:'上车前再对一下交接。'
};
const WORK_LIMITS={
 shanghai:[66,59],beijing:[64,57],guangzhou:[70,63],
 hangzhou:[62,55],wuhan:[67,60],zhengzhou:[63,56]
};
// The worker keeps the same cup. The inspection is a sip after the ID
// reader. Only the later ticket reader uses the old balance-and-release.
class CommuteCoffee {
 constructor(){
  this.sipped=false;this.scanned=false;this.spills=0;
  this.scene='';this.wipe=0;this.drinking=false;this.cancel()
 }
 cancel(){
  if(this.wipe||this.drinking)return;
  this.lift=0;this.tilt=0;this.held=false;this.elapsed=0;this.fling=false
 }
 get ready(){
  if(!this.held||this.wipe)return false;
  return this.scene==='cup'?this.lift>=.7:this.scene==='balance'&&Math.abs(this.tilt)<=.30
 }
 get hint(){
  if(this.scene==='cup'){
   if(this.wipe)return '洒到袖子上了，擦一下…';
   if(this.drinking)return '喝一口就能走了';
   if(this.ready)return '可以松手了';
   return this.held?'轻轻往上提，别甩杯子':'上滑举杯喝一口，也可按住'
  }
  if(this.wipe)return '身份证湿了，正在擦干…';
  if(this.ready)return '绿了！松手刷证';
  return this.held?'指针回到绿色，松手刷证':'按住身份证，指针进绿区再松手'
 }
 begin(a){
  const kind=a.needs;
  if(this.held||this.drinking||this.wipe||!['cup','balance'].includes(kind))return false;
  this.cancel();this.scene=kind;this.held=true;
  this.tilt=kind==='balance'?.96:0;
  return true
 }
 move(a,value){
  if(!this.held||this.scene!=='cup'||a.needs!=='cup'||!Number.isFinite(value))return;
  // A short upward pull is enough. An overshoot has to be both long and
  // fast to spill. A wobble while lifting the finger cannot undo a sip.
  this.lift=Math.max(this.lift,Math.min(1,value));
  if(value>=1.65&&this.elapsed<=.2)this.fling=true
 }
 release(a){
  if(!this.held||this.wipe)return false;
  if(a.needs!==this.scene||a.outcome||(this.scene==='cup'&&!this.ready)){
   this.cancel();return false
  }
  const steady=this.ready;
  this.held=false;
  if(this.scene==='cup'&&!this.fling){
   this.drinking=true;this.elapsed=0;this.from=this.lift;
   return true
  }
  if(this.scene==='balance'&&steady)return this.complete(a);
  this.spills++;this.wipe=1.35;
  a.record('coffee-spill',{atGate:this.scene});a.emit('splash');
  return false
 }
 complete(a){
  if(a.time<=0||a.outcome||a.needs!==this.scene)return false;
  const sip=this.scene==='cup';
  this.scene='';this.drinking=false;this.cancel();
  if(sip){
   this.sipped=true;a.record('coffee-sip');a.finishSecurity();a.emit('ready')
  }else{
   this.scanned=true;
   a.interact('end');a.record('coffee-scan')
  }
  return true
 }
 tick(a,dt){
  const action=a.needs;
  if(action!=='cup'&&action!=='balance')return;
  if(!this.scene)this.scene=action;
  if(this.wipe){
   this.wipe=Math.max(0,this.wipe-dt);
   if(this.wipe<1e-8){
    this.wipe=0;
    if(action==='cup'){
     this.drinking=true;this.from=0;this.elapsed=0;this.lift=0
    }else this.complete(a)
   }
  }else if(this.drinking){
   this.elapsed+=dt;
   if(this.elapsed>=.55)this.complete(a)
  }else if(this.held){
   const wasReady=this.ready;
   this.elapsed+=dt;
   if(action==='cup'){
    // A long press is an alternative for one-handed play, never a timer
    // that the player must hit. No need to release at a precise moment.
    this.lift=Math.max(this.lift,Math.min(1,this.elapsed/.65));
    if(this.elapsed>=.65)this.release(a);
    return
   }
   this.tilt=.96*Math.cos(Math.PI*this.elapsed/1.1)*Math.exp(-this.elapsed*.55);
   if(this.ready&&!wasReady)a.emit('cupReady')
  }
 }
}
class Workday {
 constructor(a,packing,rate=10,tight=a.limit<51){
  this.rate=rate;
  this.gift=packing.gifts?packing.gift:'';
  this.meal=packing.meal;
  this.prep=packing.seconds/rate;
  this.load=packing.load;
  this.focus=packing.replied?90:82;
  this.reserve=this.meal?10:0;
  this.used=0;
  this.max=60;this.unlock=19.2;
  this.lastX=a.x;this.sway=0;this.roll=0;this.tuck=0;
  this.actorScale=1.64;
  this.stage=0;this.pending=0;this.ignored=0;this.calls=0;
  this.replies=0;this.finished=0;this.spent=0;
  this.call=null;this.job=null;this.log=[];
  this.request=packing.replied?null:'first';
  this.say(WORK_TEXT.first,false,0);
  if(packing.replied)this.say('收到。',true,0);
  this.laptop=false;
  this.coffee=new CommuteCoffee();
  this.parcel={loose:false,held:false,progress:0,carried:false,bound:false};
  this.joint={z:2840+a.plazaLength,inner:22,outer:164,side:(Math.imul(a.seed^0x2a39,0x9e3779b1)>>>31)?1:-1,
              jam:false,held:false,lift:0,passed:false,freeAt:-1,stuck:0};
  this.practice=a.lesson!==undefined;
  if(!this.practice){
   if(a.opening)a.dressParty('worker');
   this.level=tight?'tight':'normal';
   a.limit=WORK_LIMITS[a.city.id][tight?1:0];
   a.record('home',{gift:this.gift,meal:this.meal,replied:packing.replied,seconds:packing.seconds})
  }
  a.energy=this.max;a.work=this
 }
 get heavy(){return this.load>35}
 get instinct(){return this.focus>=85}
 get locked(){return !!(this.job||this.call||this.joint.jam)}
 get turn(){return this.parcel.carried?.68:this.heavy?.82:.91}
 // The display reports percentages. The actual stamina never exceeds 60.
 drain(stairs){return stairs?(this.heavy?25:22):this.heavy?14.1:12.9}
 recover(a){return (a.focus?9.5:a.block?6:7.25)*(this.heavy?.95:1)*(a.closingSoon?1.1:1)}
 speed(a){
  const stairs=a.climbing||a.ride?.stairs;
  return (stairs?(this.heavy?.82:.91):this.heavy?.88:.935)
 }
 steer(a){return Math.min(.99,this.turn+(a.closingSoon?.08:0))}
 useReserve(a){
  // Keep the meal for the long run after security. A sprint to an early
  // queue must not spend it just before a free rest.
  if(a.stage!==3||!this.reserve)return;
  const amount=Math.max(0,Math.min(this.reserve,this.max-a.energy));
  this.reserve-=amount;this.used+=amount;a.energy+=amount;
  if(this.reserve<1e-8)this.reserve=0
 }
 // A jolt can dislodge the parcel. The player notices at the other end
 // of the scanner. Handling it costs time only if they choose to tie it.
 takeComputer(a){
  this.laptop=true;
  a.record('laptop');a.emit('ready');
  if(this.gift&&a.bump>0){
   this.parcel.loose=true;
   a.record('loose');a.emit('rattle')
  }
 }
 holdParcel(on){
  const p=this.parcel;
  p.held=on&&p.loose;
  if(!p.held)p.progress=0
 }
 collect(a){
  const p=this.parcel;
  if(p.loose){
   p.bound=p.progress>=1;
   p.carried=!p.bound;p.loose=false;
   this.holdParcel(false);
   a.record(p.bound?'tie':'carry')
  }
 }
 // The suitcase trails by a few pixels during a change of direction. On a
 // crowded train or an escalator the runner pulls the case in tight.
 trail(a,dt){
  this.sway=Math.max(-17,Math.min(17,(this.sway+this.lastX-a.x)*Math.exp(-dt*9)));
  this.lastX=a.x;
  this.roll+=Math.min(a.footSpeed,200)*dt;
  // On the crowded side, turn the suitcase in behind the runner before
  // it overlaps the walker. Keep the wheels visible at the floor seam.
  const narrow=!this.atJoint(a)&&a.waves.some(p=>p.part===a.stage&&p.state!=='gone'&&
   p.state!=='hidden'&&(p.x-a.x)*a.luggageSide>0&&Math.abs(p.x-a.x)<88&&p.z-a.z<92&&p.z-a.z>-70);
  this.tuck+=Math.min(1,dt*13)*((narrow?1:0)-this.tuck)
 }
 caseOffset(a){
  if(this.joint.jam)return this.joint.caughtX;
  const tight=a.inDoor||a.focus||a.onEscalator||a.climbing;
  const side=a.luggageSide??1;
  const step=a.speed>6?Math.sin(this.roll/30):0;
  const offset=side*(tight?11:15)+Math.round(this.sway*.38+step);
  return Math.round(offset+(side*6-offset)*this.tuck)
 }
 onPlate(a){
  // Same floor coordinates, case sway, sprite scale and axle as the art.
  const b=this.joint,centre=(a.x+this.caseOffset(a)*this.actorScale-180)*b.side;
  const halfAxle=6*.84*this.actorScale;
  return centre>=b.inner+halfAxle-.5&&centre<=b.outer-halfAxle+.5
 }
 get plateAim(){
  const b=this.joint;
  return Math.max(70,180+(b.inner+b.outer)*b.side/2-15*this.actorScale)
 }
 shortcut(a){
  const g=a.gate;
  if(!this.instinct||!a.focus||!g.qs||g.ready||g.single||a.tray)return -1;
  let best=-1,delay=Infinity,count=0;
  for(let i=0;i<g.qs.length;i++){
   if(g.exits?.[i].closed)continue;
   const wait=Math.max(0,g.qs[i].end-g.age);
   if(wait>0)count++;
   if(wait<delay){delay=wait;best=i}
  }
  return count?best:-1
 }
 get side(){return this.joint.side>0?'右':'左'}
 get lifted(){return this.joint.passed&&this.joint.freeAt>=0}
 atJoint(a){
  return !this.practice&&a.stage===3&&!a.turn&&!a.fork&&!a.detouring&&!this.joint.passed&&
    a.z>=this.joint.z-245
 }
 crossJoint(a,dz,fast){
  const b=this.joint;
  if(dz<=0||!this.atJoint(a)||a.z+dz<b.z)return dz;
  const onPlate=this.onPlate(a);
  if(onPlate||(!fast&&a.speed<=130)){
   b.passed=true;
   a.record('seam',{way:onPlate?'plate':'slow'});a.emit('dodge');
   return dz
  }
  b.caughtX=this.caseOffset(a);b.jam=true;a.stride.vx=0;a.stride.brake=0;
  a.record('wheel-jam');a.bump++;a.emit('rattle');
  return Math.max(0,b.z-a.z)
 }
 holdWheel(on){
  const b=this.joint;
  if(!b.jam)return;
  b.held=on;
  if(!on)b.lift=0
 }
 pull(a,fraction){
  const b=this.joint;
  if(!b.held||!b.jam||a.outcome||!Number.isFinite(fraction))return false;
  b.lift=Math.max(b.lift,Math.min(1,fraction));
  if(b.lift<1)return false;
  b.jam=b.held=false;b.passed=true;b.freeAt=a.t;
  a.record('seam',{way:'lift',wait:b.stuck});a.emit('ready');
  return true
 }
 say(text,mine,at){
  this.log.push({text,mine,at})
 }
 next(a,key){
  if(this.request)this.defer(a);
  this.request=key;this.stage=key==='ping'?1:2;
  this.say(WORK_TEXT[key],false,a.t);
  a.record('work-note',{topic:key});a.emit('notice')
 }
 defer(a){
  if(!this.request||this.request==='first'||this.job||a.outcome)return false;
  this.pending++;this.ignored++;
  a.record('work-later',{topic:this.request,pending:this.pending});
  this.request=null;return true
 }
 // No time jumps during the run. A reply is only credited when the work
 // finishes. The quote is derived again at the time of input.
 cost(action,topic=this.request){
  if(action==='decline'||action==='later')return 0;
  if(topic==='first')return 20;
  if(topic==='final')return 12+this.pending*15;
  return action==='now'?40:8+this.pending*12
 }
 ring(a,topic){
  if(this.locked||a.outcome||a.checkedInAt!=null)return false;
  if(topic==='first'){
   if(this.request!=='first'||a.needs!=='metro')return false;
  }else if(topic==='final'&&this.stage===2){
   if(this.request)this.defer(a);
   this.stage=3
  }else return false;
  this.call=topic;this.request=null;this.calls++;
  if(topic==='final')this.say(WORK_TEXT.final,false,a.t);
  a.stride.vx=0;
  a.record('work-call',{topic,pending:this.pending});
  return true
 }
 respond(a,topic,action){
  if(a.outcome||this.job||!topic||topic!==(this.call||this.request))return false;
  if(this.call){
   if(action==='decline'){
    this.focus=Math.max(0,this.focus-(topic==='first'?3:8));
    this.ignored++;this.pending=0;this.call=null;
    this.say('已挂断 · 正在赶车',true,a.t);
    a.record('decline',{topic});a.emit('notice');return true
   }
   if(action!=='reply')return false
  }else{
   if(action==='later')return this.defer(a);
   if(action!=='reply'&&(action!=='now'||topic==='first'))return false
  }
  const total=this.cost(action,topic)/this.rate;
  const text=topic==='first'?'收到。':topic==='final'?'我在赶车，上车回您电话。':
    action==='now'?(topic==='ping'?'名单已确认。':'新版表格发群里了。'):'正在赶车，上车处理。';
  this.job={topic,action,text,total,elapsed:0};
  this.call=this.request=null;
  a.stride.vx=0;
  a.record('work-start',{topic,action,total});
  return true
 }
 update(a,dt){
  if(a.outcome)return;
  this.trail(a,dt);
  if(this.practice||a.checkedInAt!=null)return;
  if(!this.job&&!this.call&&(a.stage===2||a.stage===4))this.coffee.tick(a,dt);
  const parcel=this.parcel;
  if(parcel.held&&parcel.loose&&a.needs==='bag'){
   parcel.progress=Math.min(1,parcel.progress+dt/.84);
   if(parcel.progress>=1)a.interact('bag');
   return
  }
  const b=this.joint;
  if(b.jam){
   b.stuck+=dt;
   if(b.held)this.pull(a,b.lift+dt/(this.heavy?.95:.72));
   return
  }
  if(this.job){
   const j=this.job;
   this.spent+=Math.min(dt,Math.max(0,j.total-j.elapsed));
   j.elapsed+=dt;
   if(j.elapsed+1e-8>=j.total){
    if(j.topic==='first')this.focus=90;
    this.say(j.text,true,a.t);this.pending=0;this.replies++;
    if(j.action==='now')this.finished++;
    this.job=null;a.record('work-done',{topic:j.topic,action:j.action});a.emit('ready')
   }
   return
  }
  if(this.call||a.caught||a.fall||a.turn||a.fork||a.detouring||a.ride||a.floorCheck||a.tray)return;
  if(!this.stage&&a.stage===1&&a.z>=830)this.next(a,'ping');
  else if(this.stage===1&&a.stage===2&&a.z>=1850+a.plazaLength&&!a.pressure)this.next(a,'revision');
  else if(this.stage===2&&a.stage===3&&a.z>=3390+a.plazaLength&&!a.block&&!a.pressure){
   if(this.finished===2){
    this.stage=3;this.say('两件事都办好了，路上注意安全！',false,a.t);
    a.record('work-clear');a.emit('notice')
   }else this.ring(a,'final')
  }
 }
 cue(a){
  if(this.job)return ['工作群',this.job.action==='now'?'正在处理，发完继续赶车':'正在回复，等一下就好'];
  if(this.call)return ['老板来电','接听说明情况，或挂断继续跑'];
  if(this.joint.jam)return ['卡轮了','按住箱子往上提，或长按'];
  if(this.coffee.scene)return [this.coffee.scene==='cup'?'安检':'检票',this.coffee.hint];
  if(a.needs==='laptop')return ['安检','先拿电脑包，再取行李箱'];
  if(this.parcel.loose&&a.needs==='bag')return ['袋子松了','长按扎紧，轻点直接拎走'];
  if(a.needs==='bag')return ['取箱','还差一件，点一下行李箱'];
  if(a.tray)return ['放稳','按住按钮，把行李放稳'];
  if(this.atJoint(a))return ['地缝',this.onPlate(a)?'箱轮对准绿板了，继续前进':'走'+this.side+'侧绿板，或提前松开冲刺'];
  const best=this.shortcut(a);
  if(best>=0&&!a.needs&&a.gate.z-a.z>112)
   return ['熟路', (best+1)+' 号通道更快，跟着绿标走'];
  if(a.stage===3&&this.instinct&&a.ticketGate&&a.left<105&&a.left>55){
   const g=a.gates[3];
   const side=g.xs.length===3?['左边','中间','右边'][g.correct]:g.correct?'右边':'左边';
   return ['认路',a.ticketGate+' 在'+side+'，提前靠过去']
  }
  return null
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={Packing,Workday,WORK_LIMITS,HOME_TASTES};
