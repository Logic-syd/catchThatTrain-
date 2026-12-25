// The last train uses a different wall clock. Its time still advances from
// the same 120 Hz station simulation as the other two travellers.
const NIGHT_STOPS={
 shanghai:{view:'外滩夜色',station:'虹桥火车站',flip:1,limits:[72,67],hall:'高架大厅',
  shops:'书店,便当铺,茶铺,寄存柜,服务台,出租车'.split(','),tip:'留点力气跑长廊'},
 beijing:{view:'天坛月色',station:'北京南站',flip:-1,limits:[67,63],hall:'西侧大厅',
  shops:'京味铺,寄存柜,报亭,出租车,茶馆,北广场'.split(','),tip:'安检排背包多的队'},
 guangzhou:{view:'珠江灯火',station:'广州南站',flip:1,limits:[77,72],hall:'换乘大厅',
  shops:'糖水铺,饼家,花店,寄存柜,茶楼,出租车'.split(','),tip:'拉箱坐直梯省力'},
 hangzhou:{view:'西湖晚钟',station:'火车东站',flip:-1,limits:[68,63],hall:'东广场',
  shops:'龙井铺,寄存柜,面馆,出租车,丝绸店,西广场'.split(','),tip:'查车票末尾的字母'},
 wuhan:{view:'江城晚风',station:'武汉火车站',flip:-1,limits:[72,66],hall:'出发楼层',
  shops:'面馆,寄存柜,书店,便利店,服务台,出租车'.split(','),tip:'坐直梯去二楼'},
 zhengzhou:{view:'如意湖畔',station:'郑州东站',flip:1,limits:[69,64],hall:'东站大厅',
  shops:'烩面馆,花店,寄存柜,茶铺,便利店,出租车'.split(','),tip:'看检票口数字分区'}
};
const NAP_OPTIONS={
 3:{energy:8,ease:6,window:3.35},
 2:{energy:14,ease:12,window:2.35},
 1:{energy:20,ease:20,window:1.55}
};
class NightTrip {
 constructor(city){
  this.city=city;
  this.info=NIGHT_STOPS[city.id];
  this.phase='bench';this.age=0;this.paused=false;
  this.alarm=0;this.missed=false;this.photo=false;this.shot=null;
  this.fatigue=70;this.energy=15;this.penalty=0
 }
 go(phase){this.phase=phase;this.age=0;return true}
 get ready(){return this.phase==='arrived'}
 get asleep(){return this.alarm>0}
 get moving(){return ['photo','nap','ring'].includes(this.phase)}
 get subject(){
  // The reticle, the picture saved at shutter time and the hit test share
  // the exact same horizontal position. No hidden dice roll.
  return Math.round(180+232*Math.cos(Math.PI*Math.min(1,this.age/4.4)))
 }
 get inFrame(){return Math.abs(this.subject-180)<=54}
 get ringing(){return NAP_OPTIONS[this.alarm]?.window||0}
 act(action){
  if(this.paused)return false;
  switch(this.phase){
   case 'bench':
    if(action==='sleep')return this.go('alarm');
    if(action==='watch'){this.fatigue+=4;return this.go('photo')}
    break;
   case 'alarm':{
    if(action==='back')return this.go('bench');
    const option=NAP_OPTIONS[action];
    if(![1,2,3].includes(action))return false;
    this.alarm=action;this.energy+=option.energy;this.fatigue-=option.ease;
    return this.go('nap')
   }
   case 'photo':
    if(action!=='shutter')return false;
    this.shot=this.subject;this.photo=this.inFrame;
    return this.go('arrived');
   case 'ring':
    if(action==='wake'&&this.age<this.ringing)return this.go('arrived');
    break;
   case 'missed':
    if(action==='return')return this.go('arrived');
    break;
  }
  return false
 }
 tick(dt){
  if(this.paused||!Number.isFinite(dt)||dt<=0)return;
  this.age+=dt;
  if(this.phase==='nap'&&this.age>=1.55+(3-this.alarm)*.3)this.go('ring');
  else if(this.phase==='ring'&&this.age>=this.ringing){
   this.missed=true;this.penalty=80;this.energy=Math.max(0,this.energy-6);
   this.go('missed')
  }else if(this.phase==='photo'&&this.age>=4.4)this.go('arrived')
 }
}
// A station has a stable, reversible layout. Edges are recorded on arrival,
// not when a sign is read. From every node there is a known way out.
const PASSAGES=[
 [1,3],[2,4],[5,3],[1,0],[2,1]
];
const EXIT_SIDE=[1,-1,1,-1,1];
const SIDE_SHOPS=[['售票机','地铁站'],['餐厅','纪念品店']];
// The suitcase rolls slightly to the right of the traveller. Do not let
// that wider shoulder enter the cart when passing on its left.
const clearsCart=x=>x<=89||x>=258;
class VisitorRoute {
 constructor(trip){
  this.layout=trip.info;
  this.labels=['地铁出口','商店岔路',this.layout.hall,'到达通道','寄存区','铁路出发'];
  this.node=0;this.path=[0];this.seen=new Set([0]);this.known=new Set(trip.asleep?[]:[0]);
  this.asks=0;this.signs=0;this.wrong=0;this.rev=0;this.active=false;
  this.segment=null;this.reading=null;this.last=null;this.revisited=false;this.detour=false;
 }
 get direct(){return this.layout.flip*EXIT_SIDE[this.node]}
 get extraSeconds(){return this.wrong*20+this.asks*4}
 get revealed(){return this.known.has(this.node)}
 get label(){return this.labels[this.node]}
 get crowdSide(){return this.direct*([1,3].includes(this.node)?-1:1)}
 get stepsLeft(){return [3,2,1,3,2,0][this.node]}
 get marker(){return this.direct===-1?'左':'右'}
 branch(side){
  const best=side===this.direct;
  const exit=PASSAGES[this.node][best?0:1];
  const letter=side<0?'A':'B',name=letter+' 通道';
  const i=best?0:1;
  const shop=this.node<3?this.layout.shops[2*this.node+i]:SIDE_SHOPS[this.node-3][i];
  const discovered=this.path.some((n,i)=>n===this.node&&this.path[i+1]===exit);
  const detail=this.revealed?(best?'往铁路出发':this.labels[exit]):discovered?'去过 · '+this.labels[exit]:shop+'旁';
  return {exit,name,detail,best,shop}
 }
 enter(a){
  this.active=true;this.rev++;
  a.fork={kind:'visitor',direct:this.direct,prompt:this.label+' · 选通道',arrivedAt:a.t};
  a.block=null;a.speed=0;a.running=false;a.toastTime=0;
  a.tx=a.x=180;a.face=0;
  a.record('junction',{node:this.node,rev:this.rev})
 }
 read(a,method,rev){
  if(!this.active||rev!==this.rev||this.reading||this.segment||!a.fork||this.revealed||
     a.outcome||!['sign','ask'].includes(method))return false;
  this.reading={method,elapsed:0,total:(method==='sign'?8:12)/a.tour.rate};
  this.rev++;a.emit('notice');return true
 }
 choose(a,side,rev){
  if(!this.active||rev!==this.rev||this.segment||this.reading||!a.fork||a.outcome||
     ![-1,1].includes(side))return false;
  const {exit,best,name}=this.branch(side);
  this.segment={from:this.node,to:exit,side,best,elapsed:0,total:20/a.tour.rate,
   cart:this.node===1||this.node===3,blocked:false};
  this.rev++;a.fork=null;
  a.record('direction',{side,exit:name,node:this.node,rev:this.rev});
  a.emit('gate');return true
 }
 walk(a,dt){
  a.running=false;a.speed=0;
  if(this.reading){
   const q=this.reading;
   q.elapsed=Math.min(q.total,q.elapsed+dt);
   if(q.elapsed>=q.total-1e-8){
    this.known.add(this.node);this.last=q.method;
    if(q.method==='ask')this.asks++;else this.signs++;
    this.reading=null;this.rev++;
    a.record('route-'+q.method,{node:this.node});a.emit('ready')
   }
   return
  }
  const s=this.segment;
  if(!s)return;
  const step=Math.min(dt,s.total-s.elapsed);
  const advance=Math.max(-260*dt,Math.min(260*dt,a.tx-a.x));
  if(a.forward){
   a.face=Math.sign(advance);
   const target=Math.max(50,Math.min(310,a.x+advance));
   // A narrow trolley stands across the middle of the second passage.
   // Clear its rear wheels before cutting back into the middle.
   const inside=s.cart&&s.elapsed>=s.total*.48-1e-8&&s.elapsed<s.total*.74;
   a.x=inside&&clearsCart(a.x)&&!clearsCart(target)?a.x:target;
   let amount=step;
   s.blocked=s.cart&&s.elapsed<s.total*.74&&s.elapsed+step>=s.total*.48&&!clearsCart(a.x);
   if(s.blocked)amount=Math.max(0,s.total*.48-s.elapsed);
   s.elapsed+=amount;a.speed=amount*105/dt;
   a.energy=Math.max(0,a.energy-2*amount/s.total);
   if(a.energy<.001)a.exhaust=true
  }
  if(s.elapsed<s.total-1e-8)return;
  this.segment=null;this.node=s.to;this.last=null;
  this.revisited=this.seen.has(s.to);this.detour=!s.best;
  this.path.push(s.to);this.seen.add(s.to);
  if(!s.best)this.wrong++;
  a.record('passage',{from:s.from,to:s.to,wrong:!s.best});
  a.speed=0;a.face=0;
  if(this.node!==5){this.enter(a);return}
  this.active=false;this.rev++;a.tx=a.x=180;
  a.record('found-exit');a.emit('ready');
  if(a.city.id==='guangzhou')a.showFork('guangzhou');
  else a.note('找到铁路出发了！',1.25)
 }
}
class Tourist {
 constructor(a,trip,rate=10,tight=a.limit<51){
  this.trip=trip;this.rate=rate;this.practice=a.lesson!==undefined;
  this.prep=trip.penalty/rate;this.max=35;this.unlock=this.max*.32;
  this.fatigue=trip.fatigue;this.route=new VisitorRoute(trip);
  this.break=null;this.coffee=false;this.seated=false;this.secondWind=false;
  this.wheel='ok';this.scuff=false;this.repaired=false;
  this.roll=0;this.lastX=a.x;this.sway=0;this.breath=0;
  if(!this.practice){
   a.limit=trip.info.limits[tight?1:0];
   a.record('outing',{alarm:trip.alarm,missed:trip.missed,photo:trip.photo,seconds:trip.penalty});
   a.energy=trip.energy
  }else a.energy=this.max;
  a.tour=this
 }
 get locked(){return !!(this.break||this.route.reading)}
 get band(){return this.fatigue>=80?3:this.fatigue>=60?2:this.fatigue>=30?1:0}
 get tired(){return Math.max(0,this.band-(this.secondWind?1:0))}
 get state(){return ['清醒','有点累','很累','快睡着'][this.band]}
 get carrying(){return this.wheel==='crooked'}
 get place(){
  const m=this.route;
  if(m.active)return m.segment?'换乘连廊':m.label;
  if(this.break)return {coffee:'在喝咖啡',seat:'歇歇脚',wheel:'扶正箱轮'}[this.break.kind];
  return ''
 }
 drain(stairs){return (stairs?17.2:8.7)*(this.tired===3?1.11:1)+(this.carrying?1:0)}
 recover(a){
  if(this.break)return 0;
  const rate=a.onEscalator||a.ride?.lift?7.2:a.focus?5.8:!a.forward?5.1:a.block?3:3.7;
  return rate*([1,1,.85,.75][this.tired])
 }
 speed(a){
  return (a.climbing ? .89 : .957)*
   (this.carrying ? .9 : 1)*(this.secondWind?1.04:1)
 }
 steer(a){return (this.carrying ? .78 : .92)*(this.secondWind?1.04:1)}
 available(a){
  if(this.practice||a.outcome||this.route.active||this.break||a.caught||a.fall||a.inDoor||
     a.turn||a.fork||a.detouring||a.ride||a.tray||a.floorCheck||a.recheck||a.belt||
     a.needs||a.block||a.pressure||a.checkedInAt!=null||a.wet||a.slip)return '';
  if(a.stage===1&&a.z>=830&&a.z<1290&&!this.coffee)return 'coffee';
  if(a.stage===2&&this.carrying)return 'wheel';
  if(a.stage===3&&a.z>=3020&&a.z<Math.min(4130,a.gate.z-180)&&!this.seated)return 'seat';
  return ''
 }
 begin(a,kind){
  if(!kind||kind!==this.available(a))return false;
  const [seconds,energy,ease]={coffee:[50,10,15],seat:[30,10,5],wheel:[15,0,0]}[kind];
  this.break={kind,total:seconds/this.rate,elapsed:0,energy,ease};
  a.stride.vx=a.stride.brake=0;a.speed=0;a.running=false;
  a.record('stop',{kind});a.emit('gate');return true
 }
 leave(a){
  if(!this.break||a.outcome)return false;
  const {kind}=this.break;this.break=null;
  a.record('leave',{kind});return true
 }
 update(a,dt){
  if(a.outcome)return;
  this.sway=Math.max(-12,Math.min(12,(this.sway+this.lastX-a.x)*Math.exp(-dt*10)));
  this.lastX=a.x;this.roll+=a.speed*dt;
  if(this.practice||a.checkedInAt!=null)return;
  if(a.closingSoon&&!this.secondWind){
   this.secondWind=true;a.record('second-wind');a.emit('ready')
  }
  if(this.route.active)return;
  if(this.break){
   const q=this.break;
   q.elapsed+=dt;
   if(q.elapsed>=q.total-1e-8){
    if(q.kind==='coffee')this.coffee=true;
    if(q.kind==='seat')this.seated=true;
    if(q.kind==='wheel'){this.wheel='ok';this.repaired=true}
    const before=a.energy;
    a.energy=Math.min(this.max,a.energy+q.energy);
    if(a.energy>=this.unlock)a.exhaust=false;
    this.fatigue=Math.max(0,this.fatigue-q.ease);
    this.break=null;
    a.record('rested',{kind:q.kind,energy:a.energy-before,ease:q.ease});a.emit('ready')
   }
   return
  }
  if(!this.scuff&&a.stage===2&&!a.floorCheck&&!a.ride){
   this.scuff=true;
   // Stair impacts are avoidable. The bridge and the lift are gentler.
   const up=a.gates[1];
   if(!a.bridge&&up.chosen===1&&a.bump>=3){
    this.wheel='crooked';a.record('wheel-skew');a.emit('rattle')
   }
  }
  const resting=a.onEscalator||a.ride?.lift;
  const effort=resting?-1.35:a.running?(a.climbing||a.ride?.stairs?1.75:1.02):a.speed>2?.16:0;
  this.fatigue=Math.max(0,Math.min(100,this.fatigue+effort*dt));
  this.breath=Math.max(0,Math.min(1.25,this.breath+(a.running?.9:-.6)*dt))
 }
 cue(a,touch){
  if(this.practice||a.outcome||a.checkedInAt!=null)return null;
  const r=this.route,s=r.segment;
  if(r.reading)return ['认路',r.reading.method==='ask'?'站务员在指路，等一下':'正在看指示牌…'];
  if(r.active&&!s&&r.detour&&!r.revealed)return ['走岔了','可以看指示牌，或问站务怎么走'];
  if(r.active&&!s&&r.revisited&&r.revealed)return ['绕回来了','认得这里，点上方'+r.marker+'边的路牌'];
  if(r.active&&!s)return r.revealed?['看清了','点上方'+r.marker+'边的路牌，再按住前进']:['找出发层','看牌或问路，再点上方通道'];
  if(s){
   if(s.blocked)return ['过不去',touch?'按住蓝轨，滑到最左或最右':'按住 W，用 A 或 D 绕开货车'];
   return ['连廊',!a.forward?(touch?'按住蓝色滑轨走到下个路口':'按住 W 走到下个路口'):s.cart?'前面有推车，提前靠边走':'沿着通道走，留意下个路口']
  }
  if(this.break)return [this.place,'可以看手机，也可以提前走'];
  if(a.needs==='bag')return ['安检',touch?'点取行李，一起拿走箱子和包':'按 E 取回箱子和背包'];
  if(a.tray)return ['安检',touch?'按住按钮，放稳箱子和背包':'按住 E 放稳箱子和背包'];
  if(a.fork?.kind==='guangzhou'&&a.period==='peak')return ['晚高峰','拖箱走连桥能避开人流'];
  if(a.fall||a.caught||a.block||a.pressure||a.needs||a.fork||a.turn||a.recheck||a.detouring||a.wet||a.slip)return null;
  if(a.onEscalator&&!a.ride.pram)return ['歇脚','扶梯能回体力，别忘了看票'];
  if(this.available(a)==='wheel'&&!a.focus)return ['轮子歪了','可以停下扶正，硬拖会慢一点'];
  if(this.secondWind&&a.stage===3&&!a.focus&&a.ticketGate&&a.left<78)
   return ['打起精神',a.ticketGate+' 就在前面，抓紧！'];
  return null
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={NightTrip,Tourist,VisitorRoute,NIGHT_STOPS,NAP_OPTIONS};
