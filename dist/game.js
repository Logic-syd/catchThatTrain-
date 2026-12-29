/* The playable slice uses real seconds throughout. Positions are in logical stage pixels. */
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const toward=(v,target,d)=>v+clamp(target-v,-d,d);
function seeded(seed){
 let x=seed>>>0;
 return function(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
const END=5230, LIMIT=54, READER_GAP=74;
// Station time is derived from the run, never from a second timer. Movement,
// queues and inputs still use real seconds. A valid scan freezes the clock.
const STATION={
 train:'G7395',
 rate:10,
 cutoff:(18*60+55)*60,
 departure:'19:00',
 remaining(realSeconds){
  // Avoid skipping a displayed second due to fixed-step floating point drift.
  return realSeconds>0?Math.max(1,Math.ceil(realSeconds*this.rate-1e-7)):0
 },
 clock(realSeconds,short=false){
  const at=this.cutoff-this.remaining(realSeconds);
  const pad=n=>String(n).padStart(2,'0');
  const hm=pad(Math.floor(at/3600))+':'+pad(Math.floor(at/60)%60);
  return short&&at%60===0?hm:hm+':'+pad(at%60)
 },
 duration(realSeconds){
  const total=Math.round(realSeconds*this.rate),mins=Math.floor(total/60),secs=total%60;
  return mins?mins+'分'+(secs?secs+'秒':'钟'):secs+'秒'
 }
};
const NIGHT_CLOCK=Object.assign(Object.create(STATION),{cutoff:(22*60+42)*60,departure:'22:47'});
// Routes are fictional. The last train uses the same rate as the day trains.
const DEPART_LABELS={student:'赶车去',worker:'赶车回家',tourist:'赶末班车'};
const CITIES={
 shanghai:{id:'shanghai',name:'上海虹桥',dest:'杭州东',train:'G7395',line:'2',accent:'#db9b45',title:'长廊耐力赛',hint:'挤出车门，给最后的长廊留点体力',hall:'虹桥长廊',street:'商业街'},
 beijing:{id:'beijing',name:'北京南',dest:'上海虹桥',train:'G103',line:'4',accent:'#bd5551',title:'安检观察员',hint:'数箱子、看队速，刷证后按住放稳黄包',hall:'椭圆候车厅',street:'进站通廊',end:4740,gates:['8A','8B','9A']},
 guangzhou:{id:'guangzhou',name:'广州南',dest:'深圳北',train:'G6251',line:'2',accent:'#548d83',title:'连桥与近路',hint:'近路要上楼，外围连桥更远但人少',hall:'南北长廊',street:'中央通道',end:5340,gates:['16A','16B','18A']},
 hangzhou:{id:'hangzhou',name:'杭州东',dest:'南京南',train:'G7564',line:'1',accent:'#509788',title:'东广场长通道',hint:'东广场长通道，进厅时找人缝',hall:'东西连廊',street:'东广场',end:4380,gates:['6B','8B','5B']},
 wuhan:{id:'wuhan',name:'武汉',dest:'长沙南',train:'G1103',line:'4',accent:'#8868ba',title:'三层换乘',hint:'从地铁上楼，找对出发层再进安检',hall:'高架候车厅',street:'换乘大厅',end:4900,gates:['9A','9B','6A']},
 zhengzhou:{id:'zhengzhou',name:'郑州东',dest:'西安北',train:'G2005',line:'1',accent:'#bc963e',title:'双翼找号',hint:'按票上数字选区，再核对完整检票口',hall:'双翼候车厅',street:'中央大厅',end:4620,gates:['21A','12A','21B']}
};
// Place-based encounters use their own random stream. A route owns its
// bottlenecks, ordinary walkers can recur, and surprises are drawn once.
const STATION_EVENTS={
 door:['shanghai','beijing','guangzhou'],
 entrance:{hangzhou:{extra:600,beforeCheck:414}},
 // Use distinct sites for a pair of surprises. A clear platform needs
 // room to start, and Hangzhou reserves the whole security approach.
 sites:{
  platform:{part:0,z:362,replace:[348]},
  plaza:{part:1,z:1580,replace:[]},
  upstairs:{part:2,z:1995,replace:[1950,2083]},
  hall:{part:3,z:3340,replace:[3290,3490]},
  crossing:{part:3,z:3970,replace:[3980]}
 },
 surprises:['child','suitcase','coffee'],
 // These walkers can turn up more than once, in different stretches.
 walkers:{bag:31,office:42,case:22,phone:35},
 parties:{
  student:{id:'classmates',members:['bag','friend','friend','bag'],line:'同学，等我！'},
  worker:{id:'commuters',members:['office','phone','office','case'],line:'先回个消息'},
  tourist:{id:'tourGroup',members:['case','friend','bag','case'],line:'跟上导游！'}
 }
};
const crowdedDoor=city=>STATION_EVENTS.door.includes(city.id);
const FORKS={
 beijing:{prompt:'看清进站标志',signs:[['西侧入口','进站安检'],['东侧出口','只出不进']]},
 guangzhou:{prompt:'近路上楼，连桥绕行',signs:[['中央近路','人多 · 要上楼'],['外围连桥','路远 · 免换层']]},
 hangzhou:{prompt:'找铁路出发',signs:[['东广场','铁路出发'],['西广场','到达接客']]},
 wuhan:{prompt:'找出发层',signs:[['2F 出发','换乘上楼'],['1F 到达','出站接客']]},
 corridor:{prompt:'看票尾字母选连廊',signs:[['B区连廊','B 侧检票'],['A区连廊','A 侧检票']]},
 wing:{prompt:'看检票口数字选区',signs:[['16–30','东区检票'],['01–15','西区检票']]}
};
function shuffle(items,rand){
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function capitalQueues(rand,xs){
 // Rate and luggage both matter. The shortest line often has the longest wait.
 const loads=[
  ['cboc','cbcbc','bbob'], // the fast scanner is buried under luggage
  ['bbb','ccbob','cbbo'],  // a nearly empty slow queue wins
  ['ccc','bbbbob','cbob']
 ][Math.floor(rand()*3)];
 const rows=shuffle([[loads[0],'慢线',1.18],[loads[1],'快线',.73],[loads[2],'常规',1]],rand);
 return rows.map(([types,service,factor],lane)=>{
  let end=0;
  const people=Array.from(types,(key,i)=>{
   const start=end;
   end+=({b:.72,c:2.16,o:.81})[key]*factor*(.93+.14*rand());
   return {type:({b:'bag',c:'case',o:'office'})[key],start,end,i}
  });
  return {x:xs[lane],service,people,remaining:people.slice(),end,tail:0}
 })
}
function chapterBoard(city,seed){
 const rng=seeded(Math.imul(seed^city.end,0x141961));
 // Vary the ticket independently of the lane order. In Hangzhou the whole
 // concourse changes letter. In Zhengzhou lookalike numbers share a board.
 const labels=city.id==='hangzhou'&&rng()<.5?city.gates.map(n=>n.replace('B','A')):city.gates;
 return {labels:shuffle(labels,rng),correct:Math.floor(rng()*labels.length)}
}
function setupChapter(a){
 const city=a.city;
 if(!city.end)return;
 const [,up,check,end]=a.gates;
 Object.assign(end,chapterBoard(city,a.seed),{xs:[86,180,274],z:city.end});
 // Guangzhou has the longest route. Start the station clock a little earlier.
 if(city.id==='guangzhou')a.limit+=4;
 if(city.id==='beijing'){
  check.xs=end.xs.slice();
  check.qs=capitalQueues(seeded(Math.imul(a.seed^0xb300,0x9e3779b1)),check.xs)
 }
 if(city.id==='guangzhou'||city.id==='wuhan'){
  up.liftLane=2;up.liftTime=2.8;up.traffic[2]='lift';
  up.riders=up.riders.filter(p=>p.lane!==up.liftLane)
 }
 // Move both the boarding crowd and its shared trigger with the gates.
 // Shorter halls have room for one crossing before the final squeeze.
 const delta=end.z-END;
 if(delta<0)a.waves=a.waves.filter(p=>p.z0!==4370&&p.z0!==4530);
 for(const p of a.waves){
  if(p.crowd?.kind==='boarding'){
   if(p.lead)p.crowd.z+=delta;
   p.z0+=delta;p.z+=delta
  }else if(p.part===3&&p.z0>3900&&p.z0<4000&&end.z<4700){
   const shift=4700-end.z;
   p.z0-=shift;p.z-=shift
  }
 }
 // Insert the actual walk before the stairs. Keep the same distances
 // between the upper landing, security, baggage and boarding gate.
 const extra=a.plazaLength;
 if(extra){
  check.z+=extra;end.z+=extra;
  for(const p of a.waves)if(p.part>=2){
   p.z0+=extra;p.z+=extra;
   if(p.turnAt!=null)p.turnAt+=extra;
   if(p.lead)p.crowd.z+=extra
  }
 }
}
const SPRINT={floor:19,stairs:29,recover:12,queue:14,blocked:9,unlock:32};
const STREET={normal:84,sprint:154,wetFactor:.5,wetHalfLength:51};
const PLATFORM={front:14,back:10,sill:178,start:394,top:532,rise:78};
// On the open concourse the two releases have different purposes:
// easing off the sprint keeps a few strides, lifting the rail plants both feet.
const HALL={jog:116,top:202,accelerate:224,coast:270,turn:266,fastTurn:163,plant:.27};
const FALL={land:.25,rise:.62,stand:1.55};
const FAMILY={gap:66,back:48,reach:.36,release:.78};
// Combined solid widths in the chase view. Don't include swinging arms
// or the empty corners of a sprite. Behind the runner only walkers yield.
const BODY={front:32,back:18,commuter:29,
 width:{grandma:38,grandpa:34,bag:32,office:32,friend:32,case:37,phone:32,mom:32,dad:32}};
const passengerCentre=(p,x=p.x)=>x+(p.type==='case'?7:0);
const elder=p=>p.type==='grandma'||p.type==='grandpa';
// Both escalators have the same motor. Travellers occupy actual treads.
const ESC={length:154,longFlight:250,pairGap:80,pitch:10,speed:35,walk:43,side:20,space:74,back:46,width:37};
function laneTarget(g,i){
 return g.xs[i]-(g.kind==='up'&&i!==1&&i!==g.liftLane?ESC.side:0)
}
// The two escalators can stop independently. A crowd at the foot of the
// stairs can still be bypassed until the player steps onto the first tread.
const riderSpace=p=>p.pair?ESC.pairGap:ESC.space;
function rushTransfer(up,rng,trial,preview){
 up.length=ESC.longFlight;
 const pramSide=rng()<.5?0:2,hasPram=trial||rng()<.66;
 const lanes=['wall','cases','wall'];
 if(hasPram)lanes[pramSide]='pram';
 if(!hasPram||rng()<.39)lanes[2-pramSide]='single';
 if(rng()<.21)lanes[1]='stairs';
 // The short link lets players compare a packed and an open flight.
 if(preview)lanes.splice(0,3,'wall','stairs','single');
 up.fast=lanes.includes('single')?lanes.indexOf('single'):pramSide;
 up.traffic=lanes;up.motion=[0,0,0];up.approach=0;
 up.delay=4.2+rng()*1.7;
 up.tipAt=.24+rng()*.52;
 const add=(lane,side,type,base)=>{
  const x=up.xs[lane]+side*ESC.side;
  const pair=base===0&&lanes[lane]==='wall';
  up.riders.push({lane,side,type,base,x,z:up.z+base,state:'waiting',pair})
 };
 for(let i=0;i<3;i++){
  const kind=lanes[i];
  if(i!==1)add(i,1,'bag',110);
  if(kind==='pram')add(i,0,'pram',0);
  if(kind==='single'||kind==='wall')add(i,1,'office',0);
  if(kind==='wall')add(i,-1,'friend',0);
  if(kind==='cases'){add(1,-1,'case',18);add(1,1,'case',26)}
 }
}
function advanceTransfer(game,up,dt){
 const ride=game.onEscalator?game.ride:null;
 // The stair runner starts behind us. Wait until the travellers carrying
 // cases have made room. Both the runner and the stairs use world distance.
 if(ride?.pinned&&!up.hurrying&&game.z-up.z>95&&ride.exit-game.z>ESC.pairGap&&
    (up.traffic[1]==='stairs'||up.approach>up.delay+.8)){
  up.hurrying=true;
  up.riders.push({lane:1,side:0,type:'bag',base:0,x:up.xs[1],z:up.z,
   state:'walking',hurryAt:up.approach})
 }
 if(ride&&ride.pram){
  const p=ride.pram;
  p.age+=dt;
  if(p.age>=up.tipAt&&p.stop==null){
   p.stop=0;game.emit('bump')
  }
  if(p.stop!=null){
   p.stop+=dt;
   if(p.release==null&&p.stop>=3.2)p.release=p.stop;
   p.tilt=smooth(p.stop/.40)*(p.release==null?1:1-smooth((p.stop-p.release)/.46));
   p.braked=p.release==null||p.stop-p.release<.46;
   if(p.braked)game.stuck+=dt;
  }
 }
 const stopped=ride?.pram?.braked?ride.lane:-1;
 if(game.z>=up.z-136)up.approach+=dt;
 for(let i=0;i<3;i++){
  if(i===1||i===stopped)continue;
  up.motion[i]+=dt*ESC.speed
 }
 if(up.approach>0&&up.start==null)up.start=up.motion.map(m=>Math.ceil(m/ESC.pitch)*ESC.pitch);
 for(const p of up.riders){
  const lane=p.lane,dir=lane===0?-1:1,column=up.xs[lane]+p.side*ESC.side;
  const start=p.base>=100?0:up.start?.[lane]??Infinity;
  const progress=p.hurryAt!=null?(up.approach-p.hurryAt)*116:
   lane===1?(up.approach-up.delay)*100:up.motion[lane]-start;
  const d=p.base+Math.max(0,progress);
  p.z=up.z+d;
  if(d<=up.length){
   p.state=progress<=0?'waiting':lane===1?'walking':'riding';
   p.x=column
  }else{
   // The pair hesitate at the top. They take the next few steps at belt
   // pace, then clear the landing together. No sudden speed-up at the crest.
   const crawl=p.pair?ESC.pairGap:0;
   const over=d-up.length;
   const elapsed=Math.max(0,over-crawl)/(p.hurryAt!=null?116:lane===1?100:ESC.speed);
   p.state='leaving';p.z=up.z+up.length+Math.min(over,crawl)+elapsed*98;
   const side=lane===1?p.side||1:dir;
   let next=toward(p.x,column+side*220*smooth((elapsed-.24)/1.3),220*dt);
   if(p.z-game.z<ESC.space+ESC.speed*dt&&game.z-p.z<ESC.back)
    next=p.x<game.x?Math.min(next,game.x-ESC.width):Math.max(next,game.x+ESC.width);
   p.x=next
  }
 }
 up.riders=up.riders.filter(p=>p.z<up.z+up.length+210&&p.x> -22&&p.x<382)
}
function advanceRiders(game,dt){
 const up=game.gates[1];
 if(!up||game.stage<1||game.z<up.z-560||game.z>up.z+up.length+296)return;
 if(up.traffic)return advanceTransfer(game,up,dt);
 const travel=game.t*ESC.speed,top=up.z+ESC.length;
 up.travel=travel;
 // Groups join from the side passages until the player reaches the apron.
 // Reserve the next opening so nobody can spawn at the player's feet.
 if(game.z<up.z-174&&!up.entered){
  for(const lane of [0,2]){
   const pair=lane!==up.fast,interval=pair?70:100;
   const last=Math.floor((travel+24)/interval);
   for(let id=up.last[lane]??Math.ceil((travel-ESC.length)/interval);id<=last;id++){
    const start=id*interval;
    for(const side of pair?[-1,1]:[1]){
     const types=side===1?['bag','office','friend']:['mom','friend','office'];
     up.riders.push({lane,side,start,type:types[(id+lane+3)%3],x:0,z:0})
    }
   }
   up.last[lane]=last+1
  }
 }
 for(const p of up.riders){
  const d=travel-p.start,dir=p.lane===0?-1:1;
  const column=up.xs[p.lane]+p.side*ESC.side;
  if(d<=ESC.length){
   p.state=d<0?'boarding':'riding';
   p.x=column+dir*152*smooth(-d/24);
   p.z=up.z+d;
  }else{
   // Step off, then walk out of the landing into the side passages.
   const elapsed=(d-ESC.length)/ESC.speed;
   p.state='leaving';
   p.z=top+elapsed*94;
   const target=column+dir*160*smooth((elapsed-.24)/1.12);
   let next=toward(p.x,target,215*dt);
   // A rider passed on the left must not turn across the player on exit.
   if(p.z-game.z<ESC.space+ESC.speed*dt&&game.z-p.z<ESC.back)
    next=p.x<game.x?Math.min(next,game.x-ESC.width):Math.max(next,game.x+ESC.width);
   p.x=next
  }
 }
 up.riders=up.riders.filter(p=>p.state!=='leaving'||p.x> -22&&p.x<382&&p.z<top+210)
}
// The device hour is sampled once per challenge. The train timetable uses
// the station clock above, independent of the player's time zone.
function streetPeriod(hour){
 if(hour>=5&&hour<10)return 'morning';
 if(hour>=10&&hour<12||hour>=21&&hour<23)return 'delivery';
 if(hour>=12&&hour<14)return 'lunch';
 if(hour>=17&&hour<21)return 'peak';
 return 'cleaning'
}
const streetInfo={
 morning:'早间 · 仅开一个出口',delivery:'商铺进货 · 留意货车',
 lunch:'午间 · 留意问路的旅客',cleaning:'保洁拖地 · 湿地慢行',peak:'晚高峰 · 人流密集'
};
const EXIT_TOLERANCE=15;
function planExits(gate,seed,period){
 const rand=seeded(Math.imul(seed,0x9e3779b1));
 gate.single=period==='morning';
 gate.direct=gate.single?(rand()<.5?0:2):(Math.floor(rand()*3)+1)%3;
 const other=['公交枢纽','虹桥机场'];
 if(rand()<.5)other.reverse();
 gate.exits=gate.xs.map((x,i)=>{
  const name=i===gate.direct?'铁路出发':other.pop();
  const closed=gate.single&&i!==gate.direct;
  const q=gate.qs[i];
  if(closed){q.remaining=[];q.end=0}
  return {name,closed,length:closed||i===gate.direct?0:name==='公交枢纽'?336:432}
 })
}
// Draw this approach separately from the ticket, incidents and gate queues.
function setupPlatform(game){
 const rng=seeded(Math.imul(game.seed^0x5ca7,0x9e3779b1));
 const flip=()=>rng()<.5?-1:1;
 const side=flip(),stairSide=flip(),direct=flip();
 const other=rng()<.5?'虹桥机场':'公交枢纽';
 const door=game.opening={crowded:crowdedDoor(game.city),side,stairSide,direct,other,called:null,rows:[],riders:[],committed:false,beat:0,changedAt:-1,strain:0,follow:0};
 const g=game.gates[0];
 g.concourse=true;
 // All open turnstiles now lead to the same exit hall. The actual
 // route choice is beyond them, independent of which queue was faster.
 for(const exit of g.exits){exit.name='地铁出站';exit.length=0}
 const walker={part:0,age:0,pace:27,dir:stairSide,met:false,reaction:0,half:17,
  role:'climb',type:'bag',x:180+86*stairSide,z:451,stopped:true,state:'look'};
 walker.x0=walker.x;walker.z0=walker.z;game.waves.push(walker);
 if(!door.crowded){
  // The train is already behind us. Retain the platform, stairs and
  // exit metadata, but never create invisible carriage passengers.
  game.z=game.startZ=PLATFORM.sill+80;
  game.waves=game.waves.filter(p=>p.part!==0||p===walker);
  walker.phase=5*rng();
  return
 }
 const queue=game.waves.filter(p=>p.part===0&&!p.incident&&p.type!=='cross');
 // Three staggered rows share one physical gap model with the camera.
 // The first three commuters already belong to this seed's platform queue.
 function board(type,x,z,dir,slot){
  const p={part:0,type,kind:type,x,x0:x,z,z0:z,dir,phase:5*rng(),step:0,
           moving:false,stopped:true,cabin:true,state:'look'};
  if(slot!=null){
   p.role='passenger';
   Object.assign(queue[slot],p);
   return queue[slot]
  }
  door.riders.push(p);return p
 }
 // Keep the stagger separate from the route, appearance and incident draws.
 const reaction=seeded(Math.imul(game.seed^0x4ab1,0x45d9f3b));
 const slowRow=reaction()<.5?0:1;
 for(let i=0;i<3;i++){
  const sign=i===1?-side:side,z=38+56*i;
  // The first commuter's offset is already redrawn without replacement on retry.
  const distance=i===0?44+Math.round((queue[0].x-180)*.18):40+Math.floor(rng()*9);
  const aim=180+sign*distance;
  const inside=board(['phone',rng()<.5?'reader':'office','friend'][i],aim-sign*27,z,-sign,i);
  const outside=board(['case','strap','bag'][i],aim+sign*27,z,sign);
  inside.clearance=inside.type==='phone'?46:42;
  outside.clearance=i===0?53:43;
  const reluctant=i===slowRow?(i===0?outside:inside):null;
  const late=reluctant||(reaction()<.5?inside:outside);
  for(const p of [inside,outside]){
   p.row=i;p.brace=0;
   p.delay=p===late?.10+.07*reaction():.03*reaction();
   p.duration=.24+.10*reaction()
  }
  door.rows.push({z,aim,side:sign,open:0,left:sign>0?inside:outside,right:sign>0?outside:inside,
    age:0,push:0,reluctant,pressure:0,twist:false,patience:.50+reaction()*.08});
  // Fill the rest of each row. These passengers stay outside the aisle.
  for(const [col,kind] of [[-1,['office','mom','strap'][i]],[-2,['bag','dad','reader'][i]],[1,['mom','friend','office'][i]]]){
   const p=board(kind,aim+sign*Math.sign(col)*(31+Math.abs(col)*48),z-6+Math.floor(rng()*13),sign*Math.sign(col));
   p.neighbour=i
  }
 }
 for(const [x,z,kind] of [[-63,-3,'strap'],[64,-1,'reader'],[-116,4,'mom'],[116,8,'dad'],
   [-29,-45,'office'],[36,-44,'bag'],[-89,-39,'friend'],[87,-36,'mom']])
  board(kind,180+side*x,z,side*Math.sign(x));
 walker.phase=5*rng()
}
function leanInCar(game,dt){
 const m=game.opening,row=m.rows[m.beat],held=game.forward&&m.called!=null;
 if(held&&row&&!m.committed&&(game.tx-180)*row.side>=20){
  m.committed=true;game.emit('press')
 }
 m.strain=toward(m.strain,held&&row?(game.braced?1:m.committed?.66:.32):0,dt/.12);
 if(!held)return game.x;
 if(!row)return 180;
 if(!m.committed)return m.beat?m.rows[m.beat-1].aim:180;
 // One hand or bag gets in the way only when the shoulders actually meet.
 // A small turn towards the NEXT gap slips the pack free. The same turn
 // remains buffered for that gap. Even a motionless thumb always gets out.
 const p=row.reluctant;
 if(p&&row.pressure<1&&game.z>=row.z-PLATFORM.front-5&&Math.abs(game.x-row.aim)<=9){
  if(!row.pressure)game.emit('crowd');
  if((game.tx-180)*row.side<=-20)row.twist=true;
  row.pressure=Math.min(1,row.pressure+dt/(row.twist?.16:row.patience));
 }
 // Yield sideways to the other shoulder without undoing forward travel.
 return row.aim-(p?p.dir*p.brace*4:0)
}
function stepInCar(game,dz){
 const m=game.opening,row=m.rows[m.beat];
 if(!row||!dz)return dz;
 const stop=row.z-PLATFORM.front,pass=row.z+PLATFORM.back;
 const clear=m.committed&&(!row.reluctant||row.pressure===1)&&
  game.x>=row.left.x+row.left.clearance&&game.x<=row.right.x-row.right.clearance;
 if(!clear){
  // Let the player gain a few inches, with the feet planted between pushes.
  if(game.braced)dz*=.07+.24*Math.max(0,Math.sin(row.pressure*Math.PI*3));
  return Math.min(dz,Math.max(0,stop-game.z))
 }
 if(game.z+dz>=pass){
  m.changedAt=game.t;m.beat++;m.committed=m.beat===m.rows.length;
  game.record('squeeze',{row:m.beat,side:row.side});
  game.emit(m.committed?'release':'rattle')
 }
 return dz
}
function carriageBounds(game,x,dt){
 const m=game.opening;
 for(const [i,row] of m.rows.entries()){
  // People on opposite sides notice the call at different times. The
  // second foot moves only as the runner shoulders into this particular row.
  const active=i===m.beat&&m.called!=null;
  if(active&&(!m.committed||game.forward)){
   row.age+=dt;
   if(m.committed)row.push+=dt;
  }
  for(const p of [row.left,row.right]){
   const last=p.x;
   const look=smooth((row.age-p.delay)/p.duration);
   const shift=smooth((row.push-p.delay)/p.duration);
   p.step=i<m.beat?1:.32*look+.68*shift;
   if(p===row.reluctant){
    // The case (or elbow) comes back into the opening once. The rider
    // must finish pulling it in before the physical gap can be used.
    const u=row.pressure;
    p.brace=smooth(u/.22)*(1-smooth((u-.62)/.38));
    p.step=Math.min(p.step,.52-.32*p.brace+.48*smooth((u-.76)/.24))
   }
   p.x=p.x0+p.dir*(p.clearance-19)*p.step;
   p.moving=Math.abs(p.x-last)>.01;p.stopped=!p.moving
  }
  row.open=(row.left.step+row.right.step)/2;
  if(game.z>row.z-PLATFORM.front&&game.z<row.z+PLATFORM.back)
   x=clamp(x,row.left.x+row.left.clearance,row.right.x-row.right.clearance)
 }
 for(const p of m.riders)if(p.neighbour!=null){
  const last=p.x,row=m.rows[p.neighbour];
  // Neighbours take a late half-step. They keep that footing if the
  // traveller in front briefly leans back in to pull a bag free.
  const nudge=(p.dir<0?row.left:row.right).step;
  if((game.forward||!m.committed)&&nudge>p.step){
   const target=smooth((nudge-.12-.035*p.phase)/.7);
   p.step=toward(p.step,Math.max(p.step,target),dt/(.18+p.phase*.035))
  }
  p.x=p.x0+p.dir*24*p.step;
  p.moving=Math.abs(p.x-last)>.01
 }
 return x
}
function platformTraveller(p,game,dt){
 p.age+=dt;
 if(p.role==='climb'&&game.z>258){
  p.stopped=false;
  p.state=p.z<PLATFORM.top?'walk':'leave';
  if(p.state==='walk')p.z+=p.pace*dt;
  else p.x+=p.dir*93*dt;
  if(p.x< -24||p.x>384){p.state='gone';p.met=true}
 }
}
function setStreet(waves,seed,period){
 if(period==='lunch'||period==='morning')return;
 // Replace the two existing groups in this stretch. Other incidents and
 // queue draws stay on their original random stream.
 const i=waves.findIndex(p=>p.part===1);
 const rand=seeded(Math.imul(seed^0xa3f23,0x85ebca6b));
 const side=rand()<.5?-1:1,group=[];
 function add(type,x,z,half,data){
  group.push({type,part:1,x,x0:x,z,z0:z,half,dir:side,age:0,reaction:0,met:false,
   state:'walk',stopped:false,...data})
 }
 if(period==='peak'){
  // A moving stream with a pair of neighbouring spaces in each row.
  // The opening migrates across the arcade one lane at a time.
  const types=['office','friend','bag','dad','mom','bag','office'];
  const start=Math.floor(rand()*5);
  for(let row=0;row<5;row++){
   const gap=4-Math.abs(4-(start+row)%8);
   for(let lane=0;lane<6;lane++){
    if(lane===gap||lane===gap+1)continue;
    // Break the line into uneven pairs and singles, leaving the central
    // gap clear even when a pair has slightly different stride lengths.
    const x=180+side*(lane-2.5)*45+(rand()-.5)*11;
    add(types[Math.floor(rand()*types.length)],x,853+row*85+rand()*40,15,
        {commuter:true,phase:rand()*6,pace:25+rand()*7,turnAt:1266+rand()*36})
   }
  }
 }else{
  const z=1030+Math.floor(rand()*64);
  if(period==='delivery')add('delivery',180-side*135,z,68,{stopped:true});
  else add('cleaner',180+side*100,z,41,{stopped:true,wetX:180+side*31,width:196});
  // A lone customer walks away from the shop ahead of the obstruction.
  add('bag',180+side*79,1196,17,{phase:rand()*6,pace:34,turnAt:1275})
 }
 waves.splice(i,2,...group)
}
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
function makeGroups(rng,offset){
 const waves=[];
 const side=()=>rng()<.5?1:-1;
 function traveller(z,type,x,dir=1,part=0,route){
  const half=({family:54,elders:43,cross:27,case:24})[type]||17;
  const state=type==='cross'?'hidden':'walk';
  // Reuse the pose draw so varying a stride never reshuffles the queues.
  const phase=route?.phase??rng()*6;
  const pace=route?.pace??({elders:16,family:14,case:22,phone:35,bag:31,office:42})[type];
  // Leave via the side aisles before the next crossing or queue tail.
  const turnAt=route?.turnAt??[181,1240,2160,type==='bag'?4770:3730][part];
  waves.push({z0:z,z,x0:x,x,dir,part,half,type,state,age:0,met:false,stopped:false,
              phase,pace:pace?pace+phase:0,turnAt,reaction:0,brake:0,spoken:false})
 }
 // Each encounter starts at a place, not at a fixed time in the run.
 // Waiting for the gate must not use up an encounter beyond it.
 const from=side(),turn=side();
 traveller(127,'phone',180+offset);
 traveller(348,'cross',from===1?10:350,from);
 traveller(960,'elders',180-turn*91,turn,1);
 traveller(1147,'case',turn>0?270:82,-turn,1);
 traveller(1950,'family',180+side()*40,side(),2);
 traveller(2083,'office',side()>0?85:271,side(),2);
 // Clear floor on both sides of each group leaves room to open up a sprint.
 // Neighbouring groups take opposite sides, even if a long stop lets
 // one catch the next before both are visible.
 const caseSide=side();
 traveller(3290,'case',180+caseSide*73,side(),3);
 traveller(3490,'phone',180-caseSide*(103+8*side()),side(),3);
 traveller(3980,'cross',from===1?350:10,-from,3);
 traveller(4370,'family',180+side()*48,side(),3);
 const familySide=waves[waves.length-1].dir;
 traveller(4530,'bag',180-familySide*(98+8*side()),side(),3);
 // Two people getting off the same train keep walking when the phone
 // user stops. They peel off to either side before the first crossing.
 traveller(165,'friend',180+turn*105,turn,0,{phase:waves[0].phase,pace:69,turnAt:324});
 traveller(201,'office',180-turn*91,-turn,0,{phase:waves[1].phase,pace:60,turnAt:324});
 return waves
}
// A fresh run samples without replacement. Keep this stream separate so
// a new incident never changes a queue, the escalators or the boarding gate.
function addIncidents(waves,seed){
 const rand=seeded(Math.imul(seed^(seed>>>16),0x9e3779b1));
 const draw=pool=>pool.splice(Math.floor(rand()*pool.length),1)[0];
 const roll=rand(),count=roll<.12?0:roll<.62?1:2;
 const types=STATION_EVENTS.surprises.slice(),parts=['platform','upstairs','hall'];
 for(let i=0;i<count;i++){
  const type=draw(types),section=draw(parts),dir=rand()<.5?1:-1;
  const early=rand()<.5;
  const site=section==='hall'&&!early?'crossing':section;
  const jitter=Math.floor(rand()*26)-13;
  const anchor=180+dir*(18+Math.floor(rand()*40)-20);
  const x=type==='child'?180-192*dir:type==='coffee'?anchor-64*dir:anchor-42*dir;
  const p={incident:true,type,jitter,dir,x0:x,x,anchor,origin:anchor,
           age:-1,started:false,met:false,reaction:0,brake:0,
           state:type==='child'?'hidden':'walk',half:type==='child'?15:type==='coffee'?16:34};
  placeIncident(waves,p,site)
 }
}
function placeIncident(waves,p,site){
 const {part,z,replace}=STATION_EVENTS.sites[site];
 // Remove the whole displaced group, including any companion.
 for(let i=waves.length-1;i>=0;i--){
  const w=waves[i];
  if(w===p||w.part===part&&replace.includes(w.z0))waves.splice(i,1)
 }
 p.site=site;p.part=part;p.z=p.z0=z+p.jitter;
 const index=waves.findIndex(w=>w.z>p.z);
 waves.splice(index<0?waves.length:index,0,p)
}
function planStationEvents(a){
 const entry=STATION_EVENTS.entrance[a.city.id];
 if(entry){
  a.plazaLength=entry.extra;
  a.gates[1].z+=entry.extra
 }
 if(crowdedDoor(a.city))return;
 // Keep the original incident types across station/role setup so the
 // replay selector can still exclude exactly what the player saw.
 const events=a.waves.filter(p=>p.incident);
 const spare=entry?'plaza':'upstairs';
 for(const p of events){
  if(p.part!==0&&!(entry&&p.part===2))continue;
  const taken=events.some(w=>w.site===spare);
  placeIncident(a.waves,p,taken?'hall':spare)
 }
 if(entry){
  a.waves=a.waves.filter(p=>p.part!==2);
  const rng=seeded(Math.imul(a.seed^0xb8a1,0x27d4eb2d));
  const gate=a.gates[2].z-entry.beforeCheck;
  a.entrance=squeeze(a.waves,rng,2,gate,rng()<.5?-1:1,'entrance')
 }
}
// Each pedestrian owns a separate footprint. Their route is fixed before
// the runner chooses a side. There is always a person-sized way through.
function squeeze(waves,rng,part,z,side,kind){
 const late=kind==='boarding',opening=late?63:112;
 const offset=Math.floor(rng()*12)-6;
 const exitX=180+side*opening+offset;
 const group={part,z,exitX,side,kind,delay:3.85+rng()*.95,age:0};
 const positions=late?[-118,-60,0,121]:[-121,-67,-12,48];
 const start=late?[-119,-87,38,124]:[-141,-94,-62,86];
 const types=late?['case','friend','office','bag']:['bag','office','grandpa','grandma'];
 if(!late&&side===-1)[types[2],types[3]]=[types[3],types[2]];
 if(kind==='friends'){types[2]='dad';types[3]='mom'}
 if(kind==='entrance')types.splice(0,4,'office','bag','friend','case');
 for(let i=0;i<4;i++){
  const end=180+side*positions[i]+offset,x=180+side*start[i];
  // Stand on the same line so sliding along the row never hits an invisible ledge.
  const type=types[i],dir=Math.sign(end-x)||side;
  waves.push({type,part,x0:x,x,end,z0:z,z,half:22,age:0,position:i,
   dir,phase:rng()*5,pace:28,met:false,stopped:false,reaction:0,state:'walk',
   crowd:group,lag:[.08,.04,.12,0][i],lead:i===3})
 }
 return group
}
function advanceCrowd(p,game,dt){
 const group=p.crowd;
 if(group.start==null&&group.z-game.z<=(group.part===3?264:224))group.start=game.t;
 const age=group.age=group.start==null?0:game.t-group.start;
 const move=smooth((age-p.lag)/.65);
 const leave=Math.max(0,age-group.delay);
 const walkout=p.end<180?-1:1;
 p.age+=dt;
 p.z=toward(p.z,p.z0+move*12+leave*18,36*dt);
 const next=p.x0+(p.end-p.x0)*move+walkout*leave*88;
 // Resume walking after giving way, without jumping to a missed waypoint.
 p.x=toward(p.x,next,126*dt);
 p.stopped=move===1&&!leave;
 p.state=leave?'leave':p.stopped?'look':'walk';
 if(leave)p.dir=walkout;
 if(p.x< -24||p.x>384){p.state='gone';p.met=true}
}
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function advanceIncident(p,game,dt,step,distance){
 const d=p.dir;
 if(!p.started){
  // Let the player finish the previous encounter. A faster approach
  // reveals the warning farther ahead, within the shortest phone screen.
  const speed=game.approachSpeed(step/dt);
  if(step<=0||distance>clamp(73+speed*1.13,180,254)){
   p.age=-1-(game.t%10);
   return
  }
  p.started=true;p.age=0;
  if(p.type==='child'){
   p.state='peek';p.ballX=p.x0;
   p.pace=clamp(170/Math.max(.5,(distance-73)/speed-.26),204,318);
   game.emit('ball')
  }else if(p.type==='suitcase'){
   p.state='wobble';game.emit('rattle')
  }else p.state='tilt';
 }
 const before=p.age;
 p.age+=dt;
 if(p.type==='child'){
  // The ball is a clue, not a second obstacle. The child keeps crossing
  // if the runner lets go. Neither follows the player's steering.
  p.ballX=p.x0+d*(14+p.pace*p.age);
  if(p.age<.26)p.x=p.x0+d*23*smooth(p.age/.26);
  else {p.state='dash';p.x+=d*p.pace*dt}
  if((p.x-180)*d>211){p.state='gone';p.met=true}
 }else if(p.type==='suitcase'){
  if(before<.65&&p.age>=.65)game.emit('thud');
  p.state=p.age<.24?'wobble':p.age<.65?'fall':p.age<1.95?'down':p.age<2.5?'lift':'leave';
  const fall=clamp((p.age-.24)/.41,0,1);
  const angle=Math.PI*.5*fall*fall*(1-smooth((p.age-1.95)/.55));
  // The new edge follows the rotating handle. The owner's side stays
  // occupied until the bag is upright and both have moved away.
  const edge=-8+41*Math.sin(angle);
  p.anchor=p.origin-d*Math.max(0,p.age-2.5)*93;
  p.half=(76+edge)/2;
  p.x=p.anchor+d*(edge-76)/2;
  if((180-p.anchor)*d>220){p.state='gone';p.met=true}
 }else{
  p.state=p.age<.24?'tilt':p.age<.55?'spill':'wet';
  if(before<.55&&p.age>=.55)game.emit('splash')
 }
}
function advanceTraveller(p,game,dt,step){
 if(p.encounter){
  if(p.state==='yield'){
   p.encounter.reply+=dt;
   if(p.encounter.reply>=1.65||game.z-p.z>110)p.state='gone'
  }
  return
 }
 const distance=p.z-game.z;
 // Start on entry to the largest playfield. An activated traveller keeps
 // moving even if the runner stands still and loses sight of them.
 if(p.part>game.stage||p.state==='gone'||(distance>512&&p.age<=0)||distance< -160)return;
 p.reaction=Math.max(0,p.reaction-dt);
 if(p.role){platformTraveller(p,game,dt);return}
 if(p.crowd){advanceCrowd(p,game,dt);return}
 if(p.incident){advanceIncident(p,game,dt,step,distance);return}
 const d=p.dir;
 if(p.type==='cleaner'){p.age+=dt;return}
 if(p.type==='delivery'){
  if(!p.age){
   if(distance>258||step<=0)return;
   game.emit('delivery')
  }
  p.age+=dt;
  const roll=smooth((p.age-.24)/.95),leave=Math.max(0,p.age-3.3);
  p.x=p.x0+d*(119*roll+leave*117);
  p.stopped=p.age<.24||roll===1&&!leave;
  if((p.x-180)*d>250){p.state='gone';p.met=true}
  return
 }
 if(p.type==='cross'){
  // Commit to a crossing once. A change of pace or a short stop lets
  // the player slip behind the suitcase without it homing in on them.
  if(p.state==='hidden'){
   if(step<=0||distance>55+1.07*game.approachSpeed(step/dt))return;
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
  if(!p.spoken&&(distance<=196||p.age>=1.2)){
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
  if(!p.stopped)p.z+=p.pace*dt;
 }else if(p.type==='family'){
  if(!p.spoken&&(distance<=192||p.age>=3.5)){p.spoken=true;p.joinAt=p.age}
  const join=smooth(((p.spoken?p.age-p.joinAt:0)-.02)/.5);
  p.hands=join;p.half=46+16*join;
  const drift=p.spoken?Math.max(0,p.age-p.joinAt-1.6):0;
  p.x=p.x0+(180-p.x0)*join+d*(12*join+drift*37);
  p.z+=p.pace*dt;
  if(p.x< -66||p.x>426){p.state='gone';p.met=true}
 }else{
  if(p.type==='phone'){
   // The lesson has a fixed target that must wait for a steering input.
   if(game.lesson!==undefined){
    if(!p.stopped&&p.age>.53&&distance<186){p.stopped=true;p.state='look';p.stopAt=p.age}
    p.z=p.z0+Math.min(48,(p.stopAt??p.age)*47);
    return
   }
   if(p.stopAt===undefined&&p.age>.53&&distance<186&&p.state==='walk'){
    p.stopped=true;p.state='look';p.stopAt=p.age
   }
   if(p.stopped){
    if(p.age-p.stopAt<1.85)return;
    p.stopped=false;p.state='walk'
   }
  }
  if(p.z<p.turnAt){
   p.z+=p.pace*dt;
   if(p.part===0&&p.type!=='phone'){
    // Keep walking towards the passage. Give a little more room if
    // somebody is catching up on the same side of the aisle.
    const side=180+d*121;
    if(p.yieldAt===undefined&&distance<154&&Math.abs(game.x-side)<55)p.yieldAt=p.age;
    const room=p.yieldAt===undefined?0:23*smooth((p.age-p.yieldAt)/.38);
    p.x=p.x0+(side-p.x0)*smooth(p.age/1.05)+d*room;
   }else if(p.part===3&&p.type==='case'){
    // Head for the seats, leaving the inside of the bend open. The
    // trajectory is fixed before the player chooses a line.
    p.x=p.x0+Math.sign(p.x0-180)*(36+10*p.dir)*smooth((p.age-.65)/2.15);
   }else if(p.commuter)p.x=p.x0+4*Math.sin(p.age*2+p.phase);
   else if(p.type!=='phone')p.x=p.x0+d*18*smooth(p.age/2.5);
  }else{
   p.state='leave';
   p.z+=p.pace*.55*dt;
   p.x+=(p.x0<180?-1:1)*86*dt;
   if(p.x< -40||p.x>400){p.state='gone';p.met=true}
  }
 }
}
class Rush{
 constructor(seed,notify=()=>{},limit=LIMIT,hour=12){
  const rng=seeded(seed);
  this.city=CITIES.shanghai;this.detourDistance=0;this.startZ=0;this.plazaLength=0;
  this.seed=seed;this.notify=notify;this.limit=limit;
  this.z=0;this.x=180;this.tx=180;this.t=0;this.face=0;this.energy=100;
  this.exhaust=false;this.running=false;this.speed=0;this.block=null;
  this.waves=makeGroups(rng,(seed%3-1)*22);this.outcome=null;this.stage=0;
  addIncidents(this.waves,seed);
  this.slip=0;this.fall=null;this.caught=null;
  this.events=[];this.passes=0;this.near=0;this.stuck=0;this.wait=0;this.bump=0;
  this.bestChain=0;this.chain=0;this.toast='';this.toastTime=0;
  this.forward=false;this.holding=false;this.waterSkid=false;
  
  this.gates=[
   {z:748,kind:'metro',xs:[86,180,274],qs:queues(rng,false)},
   {z:1580,kind:'up',length:ESC.length,xs:[86,180,274],fast:rng()<.5?0:2,riders:[],last:[],travel:0},
   {z:2510,kind:'check',xs:[105,255],qs:queues(rng,true)},
   {z:END,kind:'end',xs:[105,255],correct:rng()<.5?1:0}
  ];
  for(const g of this.gates){g.age=0;g.active=false;g.ready=false;g.entered=false;g.passed=false;g.chosen=-1}
  this.link=null;
  this.period=streetPeriod(hour);
  planExits(this.gates[0],seed,this.period);
  setStreet(this.waves,seed,this.period);
  this.cleaner=this.waves.find(p=>p.type==='cleaner');
  const end=this.gates[3];
  const first=rng()<.5?12:14;
  end.labels=[first+'A',(first+1)+'A'];
  this.ticketGate='';
  this.ride=null;this.belt=false;this.hallStart=0;this.lane=1;this.next=0;
  this.stride={vx:0,brake:0,phase:0};
 }
 crowdedRoute(section,station='shanghai'){
  if(section==='full'&&Object.hasOwn(CITIES,station))this.city=CITIES[station];
  const rng=seeded(Math.imul(this.seed^0x481d92b,0x9e3779b1));
  this.crowded=true;this.perspective=true;
  this.escalatorStart=section==='escalator';
  this.rushStart=section==='rush'||this.escalatorStart;
  if(!this.hallOnly&&!this.rushStart){
   planStationEvents(this);
   setupPlatform(this)
  }
  const up=this.gates[1];
  if(this.rushStart){
   this.limit=38;this.next=this.stage=1;this.z=932;
   this.gates[0].entered=this.gates[0].passed=true
  }
  if(!this.hallOnly){
   rushTransfer(up,rng,this.rushStart,this.escalatorStart);
   if(this.rushStart||['lunch','morning'].includes(this.period)){
    this.waves=this.waves.filter(p=>p.part!==1||p.incident);
    this.cleaner=null;
    squeeze(this.waves,rng,1,1160,rng()<.5?1:-1,'elders')
   }
  }
  const side=rng()<.5?1:-1;
  if(!this.entrance)squeeze(this.waves,rng,3,3088,side,this.rushStart?'friends':'elders');
  squeeze(this.waves,rng,3,4840,-side,'boarding');
  if(this.escalatorStart){
   this.z=up.z-310;this.waves=this.waves.filter(p=>p.part>1)
  }
  setupChapter(this);
  if(section==='full')this.planWalkers();
  // Riders in the doorway already have room reserved for shoulders and luggage.
  for(const p of this.waves)if(!p.cabin)p.clearance=p.commuter?BODY.commuter:BODY.width[p.type]||0;
  this.waves.sort((a,b)=>a.z-b.z);
 }
 planWalkers(){
  const rng=seeded(Math.imul(this.seed^0xc59b,0x85ebca6b));
  const swap=rng()<.5,types=Object.keys(STATION_EVENTS.walkers);
  for(const p of this.waves){
   if(swap&&p.part===3&&p.crowd?.kind==='elders')p.crowd.kind='party';
   if(!p.crowd&&!p.incident&&p.part>=2&&p.type in STATION_EVENTS.walkers){
    p.type=types[Math.floor(rng()*types.length)];
    p.pace=STATION_EVENTS.walkers[p.type]+p.phase;
    p.half=p.type==='case'?24:17
   }
  }
  this.dressParty('student')
 }
 // Profiles are attached after the route is built. Keep the same gap
 // and independent incident draw when changing a party's composition.
 dressParty(role){
  const party=STATION_EVENTS.parties[role];
  for(const p of this.waves){
   if(!p.crowd||p.crowd.kind!=='party'&&p.crowd.kind!=='entrance')continue;
   p.crowd.party=party.id;p.crowd.line=party.line;
   p.type=party.members[p.position];
   p.clearance=BODY.width[p.type]
  }
 }
 // The two direct demo links start at the actual scanner. Onward play uses
 // the same travel, queues and ticket rules as a run from the office.
 startAtCounter(ticket){
  this.coffeeStart=ticket?'ticket':'security';
  this.next=this.stage=ticket?3:2;
  this.limit=this.work.prep+(ticket?12:34);
  this.work.stage=ticket?3:2;
  this.work.laptop=this.work.joint.passed=ticket;
  for(let i=0;i<this.next;i++)this.gates[i].entered=this.gates[i].passed=true;
  this.waves=this.waves.filter(p=>p.part>=this.next);
  const gate=this.gate,lane=ticket?gate.correct:0;
  if(ticket)this.checkGate();
  if(gate.qs)gate.qs[lane].remaining=[];
  this.tx=this.x=gate.xs[lane];this.z=gate.z-READER_GAP;
  this.activate(gate);this.work.coffee.tick(this,0)
 }
 get pressure(){
  if(this.fork||this.turn||this.detouring||!this.crowded||this.caught||this.fall||this.focus||this.outcome)return null;
  const p=this.waves.find(p=>p.crowd&&p.part===this.stage&&!p.met&&p.crowd.start!=null&&
   p.crowd.age<p.crowd.delay+.15&&p.crowd.z-this.z>5);
  return p?.crowd
 }
 get strideLoad(){return clamp((this.speed-HALL.jog)/(HALL.top-HALL.jog),0,1)}
 get coasting(){return this.stage===3&&this.forward&&!this.running&&this.speed>HALL.jog+1}
 approachSpeed(speed){
  // Cue a crossing for the speed we will reach, even when starting a sprint.
  if(this.stage!==3||!this.holding||!this.canSprint)return speed;
  return Math.min(HALL.top,speed+HALL.accelerate*.42)
 }
 steerHall(dt){
  const s=this.stride,dx=this.tx-this.x;
  // A fast runner needs a planted foot to reverse, but never overshoots a
  // stationary finger. Slowing down brings back the full turning rate.
  const load=smooth(this.strideLoad);
  const max=(HALL.turn+(HALL.fastTurn-HALL.turn)*load)*(this.profile?.steer(this)??1);
  const accel=4000-2250*load;
  const goal=Math.sign(dx)*Math.min(max,Math.sqrt(2*accel*Math.abs(dx)));
  s.vx=toward(s.vx,goal,accel*dt);
  if(Math.abs(dx)<=.25||dx*s.vx>0&&Math.abs(s.vx*dt)>=Math.abs(dx)){
   s.vx=0;return this.tx
  }
  const x=clamp(this.x+s.vx*dt,50,310);
  if(x===50||x===310)s.vx=0;
  return x
 }
 // A valid scan beats the deadline, even if the player lifts their
 // thumb and needs another moment to step through the open gate.
 get profile(){return this.work||this.tour}
 get clock(){return this.tour?NIGHT_CLOCK:STATION}
 get elapsed(){return (this.checkedInAt??this.t)+(this.profile?.prep||0)}
 get time(){return Math.max(0,this.limit-this.elapsed)}
 get closingSoon(){return this.checkedInAt==null&&STATION.remaining(this.time)<=120}
 get gate(){return this.gates[this.next]}
 get focus(){return this.gate?.active&&!this.ride&&!this.belt}
 get inDoor(){return !!this.opening?.crowded&&this.stage===0&&this.z<PLATFORM.sill}
 // Keep the hand that pulled the case out of the train until the metro
 // scanner, where the traveller needs to get their phone out.
 get luggageSide(){return this.opening&&this.stage===0&&!this.gates[0].ready?-this.opening.side:1}
 get doorAim(){return this.opening.rows[this.opening.beat]?.aim??180}
 get doorDir(){return this.opening.rows[this.opening.beat]?.side??0}
 get doorProgress(){return Math.min(1,this.z/PLATFORM.sill)}
 get pressing(){return this.inDoor&&this.forward&&this.opening.called!=null&&this.opening.beat<3&&!this.caught}
 get braced(){
  const row=this.inDoor&&this.opening.rows[this.opening.beat];
  return !!row&&row.pressure>0&&row.pressure<1&&!row.twist
 }
 get shoulderLoad(){return this.inDoor?this.opening.rows[this.opening.beat]?.reluctant?.brace||0:0}
 get turnInGap(){
  const row=this.inDoor&&this.opening.rows[this.opening.beat];
  // Keep the cue in the same place until the next turn. No flashing
  // back to the old direction when the person lets go on their own.
  return !!row&&this.forward&&row.pressure>0&&!row.twist&&(this.tx-180)*row.side>-20
 }
 get shoulderDir(){return this.opening.rows[this.opening.beat]?.twist?-this.doorDir:this.doorDir}
 get doorHint(){
  const m=this.opening;
  if(m.called==null)return '门口堵住了，点右下角喊借过';
  if(m.beat===3)return '出车门了，按住往前走！';
  if(m.committed&&!this.forward)return '再按住蓝键，接着往外挤';
  const side=this.doorDir===1?'右':'左';
  if(!m.committed)return m.beat===0?'按住蓝键往'+side+'拨，别松手':(this.forward?'手指往':'按住蓝键往')+side+'拨，钻进人缝';
  if(m.beat===2)return '最后一排，按住挤过去！';
  const next=this.doorDir===1?'左':'右';
  if(this.braced)return (m.beat?'肩膀挤住了':'箱子顶住了')+'，往'+next+'拨更快';
  if(m.rows[m.beat].twist)return '侧过身了，按住接着走';
  return '下一道缝在'+next+'边'
 }
 get climbing(){return !!this.opening&&this.stage===0&&this.z>=PLATFORM.start&&this.z<PLATFORM.top}
 get precision(){return !!(this.focus&&this.gate.single&&!this.gate.ready)}
 get detouring(){return this.stage>0&&this.link!=null&&this.link.travelled<this.link.length}
 get wet(){
  const p=this.cleaner;
  return !!p&&this.stage===1&&Math.abs(this.z-p.z)<=STREET.wetHalfLength&&Math.abs(this.x-p.wetX)<=p.width/2
 }
 get canUsePhone(){return !this.work?.coffee.wipe&&!this.work?.coffee.drinking&&!this.tour?.route.reading&&!this.work?.locked&&!!this.gates[3]&&!this.caught&&!this.fall&&this.checkedInAt==null&&!this.outcome}
 get canCheckGate(){return this.canUsePhone&&!this.ticketGate}
 // Reading the ticket and using the physical scanner are separate actions.
 // Neither the lookup nor its feedback moves the runner or stops the clock.
 checkGate(){
  if(!this.canCheckGate)return false;
  const end=this.gates[3];
  this.ticketGate=end.labels[end.correct];
  this.recheck=false;
  this.emit('ticket');
  return true
 }
 // When a finger crosses several lanes, encounter their tails in order.
 // The single morning exit already stops all approaches at its one queue.
 get adjacentQueueStop(){
  const g=this.gate;
  if(!this.focus||!g.qs||g.ready||g.single)return Infinity;
  const direction=Math.sign(closest(g.xs,this.tx)-this.lane);
  if(!direction)return Infinity;
  return g.z-READER_GAP-g.qs[this.lane+direction].tail
 }
 get laneBlocked(){return this.z>this.adjacentQueueStop}
 // The lit reader belongs to the lane the traveller actually reached.
 get needs(){
  if(this.outcome)return '';
  if(this.work?.joint.jam)return 'wheel';
  if(this.profile?.locked||this.tour?.route.active)return '';
  if(this.tray)return 'tray';
  if(this.floorCheck)return 'floor';
  const pram=this.ride?.pram;
  if(pram?.stop>=.12&&pram.release==null)return 'steady';
  if(this.caught){
   const e=this.caught.encounter;
   return e.age>=e.readyAt&&e.reply==null?'apology':''
  }
  if(this.belt)return this.work&&!this.work.laptop?'laptop':'bag';
  if(this.inDoor&&this.opening.called==null)return 'excuse';
  if(!this.focus)return '';
  const g=this.gate,x=g.xs[this.lane];
  if(g.kind==='up'||g.ready||g.qs?.[this.lane].remaining.length)return '';
  if(g.kind==='end'&&this.ticketGate!==g.labels[this.lane])return '';
  if(g.exits?.[this.lane].closed)return '';
  const tolerance=this.precision?EXIT_TOLERANCE:1;
  if(Math.abs(this.x-x)>tolerance||Math.abs(g.z-this.z-READER_GAP)>.1)return '';
  // The original route has separate airport, bus and rail exits. Don't
  // offer the wrong destination while a change of exit is pending.
  if(Math.abs(this.tx-x)>tolerance&&(!this.laneBlocked||(g.exits&&!g.concourse)))return '';
  if(this.work&&!this.work.practice){
   const b=this.work.coffee;
   if(g.kind==='check'&&g.idRead&&!b.sipped)return 'cup';
   if(g.kind==='end'&&!b.scanned)return 'balance'
  }
  return g.kind
 }
 get locked(){return !!(this.profile?.locked||this.work?.coffee.scene||this.tray||this.floorCheck||this.recheck||this.fork||this.turn||this.caught||this.fall||this.ride||this.belt||(this.focus&&this.gate.ready))}
 get onEscalator(){return !!this.ride&&!this.ride.lift&&!this.ride.stairs&&!this.ride.belt}
 // The suitcase wheels turn only when the runner walks relative to the tread.
 get footSpeed(){return this.onEscalator?Math.max(0,this.speed-ESC.speed):this.speed}
 get left(){
  const extra=this.link?this.link.length-this.link.travelled:0;
  const bridge=this.bridge ? .15*Math.max(0,this.gates[1].z+this.gates[1].length-this.z):0;
  return Math.max(0,Math.ceil(((this.gates[3]?.z||END)-this.z+extra+bridge)/12))
 }
 progressAt(z){
  return (z-this.startZ)/(this.gates[3].z-this.startZ)
 }
 get progress(){
  if(this.tour&&!this.tour.practice){
   // Reserve part of the interchange section for the corridors. Only
   // walking makes this move. Discovering a wrong turn can cost progress.
   const m=this.tour.route,[metro,up]=this.gates;
   const span=(up.z-metro.z)*.46,base=metro.z+span;
   if(m.active){
    const s=m.segment,done=Math.max(0,3-m.stepsLeft);
    const walking=s?s.elapsed/s.total:0;
    return this.progressAt(metro.z+span*(done+walking)/3)
   }
   if(this.stage===1&&this.z<up.z)return this.progressAt(base+(this.z-metro.z)*(up.z-base)/(up.z-metro.z));
  }
  if(this.city.end)return this.progressAt(this.z);
  if(!this.link)return this.z/END;
  const start=this.gates[0].z-READER_GAP,up=this.gates[1].z;
  if(this.z>=up)return this.z/END;
  return (start+(this.z-start+this.link.travelled)*(up-start)/(up-start+this.link.length))/END
 }
 get landmark(){
  if(this.tour?.place)return this.tour.place;
  if(this.fork||this.turn)return this.stage===3?'候车分区':'出站岔口';
  if(this.work?.joint.jam)return '箱轮卡住';
  if(this.work?.job)return '处理工作';
  if(this.floorCheck)return '确认楼层';
  if(this.ride?.lift)return '直梯上行';
  if(this.bridge&&this.stage===1)return '外围连桥';
  if(this.city.id==='wuhan'&&!this.detouring){
   if(this.stage===0&&!this.inDoor&&!this.climbing)return this.focus?'1F 出站':'B1 站台';
   if(this.stage===1&&!this.ride&&!this.focus)return '1F 换乘';
   if(this.stage===2&&!this.belt&&!this.ride)return '2F 安检'
  }
  if(this.climbing)return '出站楼梯';
  if(this.opening&&this.stage===0&&!this.inDoor&&!this.focus)return '地铁站台';
  if(this.stage===0)return this.inDoor||this.z<78?'地铁车厢':'地铁出站';
  if(this.detouring)return '联络通道';
  if(this.stage===1)return this.focus||this.ride?'上出发层':this.city.street;
  if(this.stage===2&&this.entrance&&this.z<this.entrance.z+52)return '进厅口';
  if(this.stage===2)return this.belt||this.ride?'取行李':'进站安检';
  if(this.stage===3)return this.z<3060+this.plazaLength?'候车大厅':this.city.hall;
  return '检票口'
 }
 get energyMax(){return this.profile?.max??100}
 get unlock(){return this.profile?.unlock??SPRINT.unlock}
 get drainRate(){
  const stairs=this.climbing||this.ride?.stairs;
  return this.profile?this.profile.drain(stairs):stairs?SPRINT.stairs:SPRINT.floor
 }
 get recoveryRate(){return this.profile?this.profile.recover(this):this.block?SPRINT.blocked:this.focus?SPRINT.queue:SPRINT.recover}
 get sprintSeconds(){return this.exhaust?0:this.energy/this.drainRate}
 get recoverSeconds(){return this.exhaust?Math.max(0,this.unlock-this.energy)/this.recoveryRate:0}
 get canSprint(){
  if(this.tour?.route.active||this.profile?.locked||this.tray||this.floorCheck||this.recheck||this.fork||this.caught||this.fall||this.wet||this.slip||this.exhaust||this.belt)return false;
  if(this.ride)return !!this.ride.stairs;
  if(!this.focus)return true;
  // Lane selection starts well before the runner actually reaches a queue.
  const g=this.gate;
  if(g.kind==='up')return g.z-this.z>60;
  if(g.kind!=='metro'||g.ready)return false;
  const queue=g.qs[g.single?g.direct:this.lane];
  return g.z-this.z>READER_GAP+queue.tail+36
 }
 get sprintButtonActive(){return this.canSprint||this.risksSlip}
 get risksSlip(){return !this.profile?.locked&&this.wet&&!this.waterSkid&&!this.fall&&!this.exhaust}
 // Sprint never doubles as a station action. A stale tap cannot scan
 // the next reader or a different lane. Scanning does not move the runner.
 holdTray(pressed){
  if(!this.tray||this.outcome)return;
  this.tray.held=pressed;
  if(!pressed)this.tray.progress=0
 }
 finishSecurity(){
  if(this.city.id==='beijing')this.tray={held:false,progress:0};
  else this.gate.ready=true
 }
 interact(kind){
  if(!kind||kind!==this.needs)return false;
  if(kind==='tray'||kind==='wheel'||kind==='cup'||kind==='balance')return false;
  if(kind==='metro'&&this.work&&!this.work.practice&&this.work.ring(this,'first'))return true;
  if(kind==='laptop'){
   this.work.takeComputer(this);return true
  }
  if(kind==='floor'){
   this.floorCheck=false;this.record('floor',{floor:2});this.emit('ready')
  }else if(kind==='excuse'){
   this.opening.called=this.t;
   this.record('excuse',{side:this.opening.side});
   this.emit('ready')
  }else if(kind==='steady'){
   const p=this.ride.pram;
   p.release=p.stop;p.helped=true;
   this.record('steady');this.emit('dodge')
  }else if(kind==='apology'){
   this.caught.encounter.reply=0;
   this.emit('apology')
  }else if(kind==='bag')this.takeBag();
  else{
   const g=this.gate;
   if(kind==='check'){
    if(this.work&&!this.work.practice){
     g.idRead=true;
     this.work.coffee.scene='cup';
     this.record('coffee-id')
    }else this.finishSecurity()
   }else g.ready=true;
   g.prepared=g.z-this.z;
   const exit=g.exits?.[this.lane];
   if(exit?.length)this.startDetour(exit.name,this.lane===0?1:this.lane===2?-1:g.direct===0?-1:1);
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
   this.stride.vx=0;
   this.stride.brake=this.stage===3&&this.speed>HALL.jog+22?HALL.plant:0;
   // Cancel leftover steering as well as forward momentum on release.
   this.running=false;this.speed=0;this.block=null;
   this.tx=this.x;this.face=0;
  }else{
   this.stride.brake=0;
   if(this.focus)this.place(this.x);
  }
 }
 setHold(pressed){
  this.holding=pressed;
  if(!pressed)this.waterSkid=false;
  else if(this.forward&&this.risksSlip&&!this.outcome)this.slipOnWater()
 }
 place(x){
  if(this.locked)return;
  this.tx=this.focus&&!this.precision?laneTarget(this.gate,closest(this.gate.xs,x)):clamp(x,50,310);
 }
 step(dir){
  if(this.locked)return;
  if(this.precision)this.place(this.tx+dir*22);
  else if(this.focus){
   let xs=this.gate.xs;
   this.tx=laneTarget(this.gate,clamp(closest(xs,this.tx)+dir,0,xs.length-1))
  } else this.place(this.x+dir*62);
 }
 activate(g){
  g.active=true;
  // Travellers joining behind the runner never add to the wait ahead.
  if(g.qs&&this.lesson===undefined){
   const types=['friend','office','bag','mom','case'];
   g.qs.forEach((q,i)=>{
    if(g.exits?.[i].closed)return;
    const n=(this.seed+i*3+this.stage)%types.length;
    q.behind={type:types[n],z:this.z-142-i*15,pace:84+n*5,spacing:59+n*4,moving:true}
   })
  }
  if(this.forward)this.place(this.x);
  this.lane=closest(g.xs,this.x);
  this.toastTime=0;this.emit('notice');
  if(g.kind==='end'){this.stage=4;this.stride.vx=this.stride.brake=0}
 }
 record(name,info={}){
  this.events.push({name,at:this.t,...info})
 }
 passage(g){
  g.chosen=this.lane;g.entered=true;
  const lane=this.lane;
  this.record(g.kind,{lane,ready:g.prepared||0,wait:g.wait||0,...(g.exits&&!g.concourse?{exit:g.exits[lane].name,extra:this.link?.length||0}:{})});
  this.emit('gate');
  if(g.kind==='end'){this.outcome='win';return}
  if(g.kind==='up'){
   if(lane===g.liftLane){
    this.ride={lift:true,lane,exit:g.z+g.length,duration:g.liftTime,age:0};
    this.record('lift');return
   }
   const blocked=g.riders.find(p=>Math.abs(p.x-this.x)<ESC.width&&p.z-this.z<riderSpace(p)+.5);
   this.ride={stairs:lane===1,fast:lane===g.fast,exit:g.z+g.length,lane,walking:lane!==1&&!blocked};
   if(blocked?.pair)this.ride.pinned=true;
   const pram=g.riders.find(p=>p.lane===lane&&p.type==='pram'&&p.z-this.z<112);
   if(pram){
    this.ride.pram={age:0,tilt:0,braked:false};
    pram.event=this.ride.pram
   }
  }else if(g.kind==='check'){
   g.startBelt=g.age;this.ride={belt:true,exit:g.z+136,lane};
   this.note(this.tour?'出口取小箱子和背包':this.work?'先拿电脑包，再取行李箱':'身份证通过，等黄包出来',.84);
  }else{
   this.next++;this.stage=1;g.passed=true;
   if(g.concourse){
    if(this.tour){this.tour.route.enter(this);return}
    if(this.city.id==='zhengzhou')this.note('先上楼安检，查票看分区',1.6);
    else this.showFork(this.city.id);
    return
   }
   this.note(streetInfo[this.period],1.6);this.tx=this.x;
  }
 }
 showFork(kind){
  const spec=FORKS[kind],post=this.stage===3;
  const direct=post?(this.seed%2===0?1:-1):this.opening.direct;
  this.fork={kind,direct,other:spec?spec.signs[1][0]:this.opening.other,arrivedAt:this.t,prompt:spec?.prompt};
  this.block=null;this.speed=0;this.running=false;
  this.face=0;this.tx=this.x;this.toastTime=0
 }
 forkSpot(side,h){
  const fork=this.fork||this.turn;
  const spec=FORKS[fork.kind],correct=fork.direct===side;
  const target=this.gates[3],number=target.labels[target.correct];
  const reverse=fork.kind==='wing'?parseInt(number,10)<=15:fork.kind==='corridor'&&number.endsWith('A');
  let [name,detail]=spec?spec.signs[correct!==reverse?0:1]:[correct?'铁路出发':fork.other];
  if(this.tour&&fork.kind==='guangzhou')detail=correct?'人多 · 可坐直梯':'路远 · 平路省力';
  if(fork.kind==='visitor')({name,detail}=this.tour.route.branch(side));
  const x=180+side*90,y=Math.round(h*.29);
  // The destination and the yellow tab are one continuous touch target.
  const top=y-42,tab=y+53;
  return {x,y,name,detail,tab,left:x-84,top,w:168,h:tab+25-top}
 }
 startDetour(name,side){
  const bus=name==='公交枢纽';
  this.link={name,side,length:bus?336:432,post:bus?200:250,travelled:0,type:'rail',x:180-side*60};
  this.emit('wrongExit')
 }
 chooseDirection(side,revision=this.tour?.route.rev){
  if(!this.fork||this.outcome||![-1,1].includes(side))return false;
  if(this.recheck)return false;
  if(this.tour?.route.active)return this.tour.route.choose(this,side,revision);
  const {direct,kind}=this.fork,correct=direct===side;
  const name=this.forkSpot(side,0).name;
  if(this.stage===3&&!this.ticketGate){
   this.fork.remind=true;this.emit('notice');return false
  }
  if(kind==='guangzhou'&&!correct){
   this.bridge=true;this.cleaner=null;
   this.waves=this.waves.filter(p=>p.part!==1);
   // The bridge skips the queues at the stairs. Two walkers still share
   // the path, one stopping to read a phone just beyond the first bend.
   for(const [type,z,x] of [['phone',984,180+side*92],['case',1230,180-side*68]]){
    this.waves.push({type,part:1,z0:z,z,x0:x,x,dir:x>180?-1:1,half:type==='case'?24:17,
     state:'walk',age:0,met:false,stopped:false,phase:0,pace:27,turnAt:1520,
     reaction:0,brake:0,clearance:BODY.width[type]})
   }
   this.waves.sort((a,b)=>a.z-b.z);
   this.next=2;this.gates[1].riders=[];
   this.record('bridge');this.emit('ready')
  }else if(!correct){
   this.startDetour(name,-side);
   if(this.stage===3){
    this.link.length=kind==='wing'?360:300;
    this.link.post=172;this.link.returnTo=kind
   }
  }else{
   if(kind==='wing'||kind==='corridor')this.zone=name.replace('连廊','');
   this.emit('ready')
  }
  this.record('direction',{side,exit:name,extra:this.detouring?this.link.length:0});
  this.turn={...this.fork,side,from:this.x,progress:0};
  this.fork=null;
  return true
 }
 walkTurn(dt){
  if(this.fork||!this.forward){this.applyMotion(0,false,dt);return}
  const turn=this.turn,fast=this.holding&&this.canSprint;
  const speed=(fast?STREET.sprint:STREET.normal)*(this.profile?.speed(this)??1);
  turn.progress=Math.min(1,turn.progress+dt*speed/68);
  if(turn.progress>.55&&turn.revealAt==null)turn.revealAt=this.t;
  this.face=turn.side*Math.sin(Math.PI*turn.progress);
  this.x=this.tx=turn.from+(180+turn.side*94-turn.from)*smooth(turn.progress);
  this.applyMotion(speed*dt,fast,dt);
  if(turn.progress===1){
   this.turn=null;this.face=0;
   if(this.bridge)this.note('连桥直达安检，趁人少快跑！',1.6);
   else if(this.zone)this.note(this.zone+' · 去 '+this.ticketGate+' 检票',1.6);
   else if(!this.link)this.note(streetInfo[this.period],1.6)
  }
 }
 takeBag(){
  this.work?.collect(this);
  this.belt=false;this.gate.passed=true;this.next=3;this.stage=3;
  this.hallStart=this.t;this.record('bag');this.emit('hall');
  if(this.city.id==='hangzhou')this.showFork('corridor');
  if(this.city.id==='zhengzhou')this.showFork('wing');
  this.toastTime=0;
 }
 walkLink(dz,dt){
  const b=this.link;
  const stop=b.post-66;
  // The barrier has a real opening. Once through, the runner can turn
  // back towards the middle of the arcade.
  if(dz>0&&b.travelled<=stop&&b.travelled+dz>stop&&(this.x-180)*b.side<50){
   dz=stop-b.travelled;this.block=b;this.stuck+=dt;
   if(!b.hit){b.hit=true;this.bump++;this.emit('bump')}
  }
  if(b.travelled>stop&&b.travelled<b.post+8)this.x=180+b.side*Math.max(50,(this.x-180)*b.side);
  b.travelled=Math.min(b.length,b.travelled+dz);
  if(b.travelled===b.length){
   this.detourDistance+=b.length;
   if(b.returnTo){
    if(b.returnTo==='wing')this.requireRecheck();
    this.showFork(b.returnTo)
   }else this.note('回到'+this.city.street+'！跟着铁路标志走',1.15)
  }
  return dz
 }
 slipOnWater(){
  this.fall={age:0,water:true,dir:-this.cleaner.dir};
  this.waterSkid=true;this.bump++;this.chain=0;
  this.tx=this.x;this.face=0;this.toastTime=0;
  this.block=null;this.running=false;this.speed=0;
  this.emit('skid')
 }
 recoverFall(dt){
  const fall=this.fall;
  this.block=null;
  // Only the runner is down. The suitcase, commuters and deadline keep moving.
  this.moveAroundRunner(dt);
  this.applyMotion(0,false,dt);
  this.stuck+=dt;
  const before=fall.age;
  fall.age+=dt;
  if(before<FALL.land&&fall.age>=FALL.land)this.emit('land');
  if(fall.age>=FALL.stand-1e-9){
   // A continuous press can carry on at walking speed after a fall.
   if(fall.water)this.waterSkid=this.holding;
   this.fall=null
  }
 }
 catchFamily(p){
  // The parents stop where the impact happened. Dad steps up to the
  // nearest shoulder, while the other two make space for the runner.
  const dadX=p.x+31+14*(p.hands||0);
  const dad=this.x<85?1:this.x>275?-1:dadX>=this.x?1:-1;
  const pair=this.x<115?1:this.x>245?-1:p.x-18>=this.x?1:-1;
  this.stopForApology(p,{dad,pair,readyAt:FAMILY.reach})
 }
 catchChild(p){
  // The guardian follows the child out of the same side passage.
  const side=this.x<115?1:this.x>245?-1:p.dir;
  const arrival=.28+Math.abs(this.x-p.x0)/600;
  this.stopForApology(p,{side,arrival,readyAt:arrival+.16})
 }
 stopForApology(p,scene){
  p.encounter={age:0,reply:null,x:this.x,z:this.z,prior:p.state,still:p.stopped,...scene};
  p.state='stop';p.hit=p.stopped=true;
  this.caught=this.block=p;this.bump++;this.chain=0;
  this.tx=this.x;this.face=0;this.toastTime=0;
  this.speed=0;this.running=false;
  this.stride.vx=0;
  this.emit('bump')
 }
 // Resolve the player's step against the walker's previous position.
 // A passer-by drifting sideways or catching up cannot cause an impact.
 shoulderContact(p,prevX,oldX,oldZ,dz,dt){
  const width=p.clearance;
  const oldGap=oldZ-this.z,oldCentre=passengerCentre(p,oldX);
  const side=prevX<oldCentre?-1:1;
  const gap=p.z-this.z;
  if(p.state==='gone'||gap>BODY.front+dz||gap<=-BODY.back)return dz;
  const advancing=dz>0&&this.forward;
  let impact=false;
  if(gap<=0||oldGap<=0){
   // The runner is already past. Only the walker waits for space.
   if(Math.abs(this.x-passengerCentre(p))<width){
    p.x=oldX;p.z=oldZ
   }
   return dz
  }
  if(oldGap<BODY.front-1e-6){
   const edge=oldCentre+side*width;
   if((this.x-edge)*side< -1e-6){
    impact=advancing&&(this.x-prevX)*side< -1e-6;
    this.x=clamp(edge,Math.min(this.x,prevX),Math.max(this.x,prevX));
    this.stride.vx=0
   }
   if((this.x-passengerCentre(p))*side<width){
    p.x+=this.x-side*width-passengerCentre(p);
   }
  }else if(advancing&&Math.abs(this.x-passengerCentre(p))<width){
   const room=Math.max(0,gap-BODY.front);
   if(dz>room+1e-7){
    impact=true;
    dz=room
   }
  }
  if(impact){
   this.block=p;this.chain=0;
   const group=p.crowd;
   if(!p.hit&&!group?.tugged&&!group?.contacted){
    // Sliding along one queue is a single encounter, even if a second
    // person keeps the way blocked until the runner reaches the gap.
    if(group?.party)group.contacted=true;
    this.record('contact',{type:p.type,...(group?.party?{group:group.kind,party:group.party}:{})});
    if(elder(p)){
     const dx=p.x-this.x;
     const arm=Math.abs(dx)>12?Math.sign(dx):p.crowd?.side||(this.x>180?-1:1);
     if(p.crowd)p.crowd.tugged=true;
     this.stopForApology(p,{jostle:true,side:arm,readyAt:.32});
     return 0
    }
    p.hit=true;p.reaction=.3;this.bump++;this.emit('bump')
   }
   if(!dz)this.stuck+=dt
  }
  return dz
 }
 finishStep(p){
  const gap=p.z-this.z;
  p.alongside=gap<BODY.front-1e-6&&gap> -BODY.back;
  if(!p.met&&gap<=0){p.met=true;this.passes++}
 }
 moveAroundRunner(dt){
  for(const other of this.waves)if(other!==this.caught){
   const x=other.x,z=other.z;
   advanceTraveller(other,this,dt,0);
   if(other.clearance&&!other.cabin&&other.part===this.stage)this.shoulderContact(other,this.x,x,z,0,dt)
  }
 }
 waitForApology(dt){
  const p=this.caught,e=p.encounter;
  this.moveAroundRunner(dt);
  this.stuck+=dt;this.applyMotion(0,false,dt);
  const before=e.age;
  e.age+=dt;
  if(p.type==='child'&&before<e.arrival&&e.age>=e.arrival)this.emit('scold');
  if(e.jostle){
   if(e.reply!=null)e.reply+=dt;
   if(e.reply>=.60){
    // Let go of the pack, not the traveller's footprint. A held key
    // cannot carry the runner through the same person after apologising.
    p.encounter=null;p.state=e.prior;p.stopped=e.still;
    this.caught=this.block=null
   }
   return
  }
  if(e.reply==null)return;
  e.reply+=dt;
  if(e.reply>=FAMILY.release){
   if(!p.met)this.passes++;
   p.state='yield';p.stopped=false;p.met=true;
   this.caught=this.block=null
  }
 }
 requireRecheck(){
  this.ticketGate='';this.recheck=true;this.record('recheck');this.emit('notice')
 }
 arriveUp(){
  this.stage=2;this.next=2;this.gates[1].passed=true;
  if(this.city.id==='wuhan'){this.floorCheck=true;this.emit('notice')}
 }
 travel(dt){
  if(this.tour?.route.active){this.tour.route.walk(this,dt);return}
  if(this.tray||this.floorCheck||this.recheck){
   this.applyMotion(0,false,dt);
   if(this.tray?.held&&(this.tray.progress+=dt/.62)>=1){
    this.tray=null;this.gate.ready=true;this.record('tray');this.emit('ready')
   }
   return
  }
  if(this.ride?.lift){
   const r=this.ride;
   r.age+=dt;this.wait+=dt;
   this.z=this.gate.z+this.gate.length*smooth(r.age/r.duration);
   this.applyMotion(0,false,dt);
   if(r.age>=r.duration){this.z=r.exit;this.ride=null;this.arriveUp()}
   return
  }
  if(this.fork||this.turn){this.walkTurn(dt);return}
  if(this.bridge&&this.stage===1&&this.z>=this.gates[1].z+this.gates[1].length)this.arriveUp();
  if(this.inDoor){
   const m=this.opening;
   m.follow+=(this.x-180-m.follow)*(1-Math.exp(-dt*12))
  }
  if(!this.bridge)advanceRiders(this,dt);
  if(this.caught){this.waitForApology(dt);return}
  if(this.fall){this.recoverFall(dt);return}
  const g=this.gate;
  if(!g.active&&this.z>=g.z-(g.kind==='end'?160:328))this.activate(g);
  // The metro exit stays in view for a little while after crossing.
  for(const gate of this.gates){
   if(!gate.active||gate!==g&&!(gate.kind==='metro'&&this.z<gate.z+320))continue;
   gate.age+=dt;
   if(gate.qs)for(const q of gate.qs){
    if(q.remaining.length&&q.remaining[0].end<=gate.age)q.remaining.shift();
    const front=q.remaining[0];
    const advance=front?clamp((gate.age-front.end+.28)/.28,0,1):0;
    q.advance=advance;
    q.tail=(q.remaining.length-advance)*32;
    const p=q.behind;
    if(p){
     const stop=Math.min(this.z,gate.z-READER_GAP-q.tail)-p.spacing;
     const next=Math.min(stop,p.z+p.pace*dt);
     p.moving=next>p.z;p.z=next
    }
   }
  }
  const hall=this.stage===3;
  this.stride.brake=Math.max(0,this.stride.brake-dt);
  // Keep the requested lane in tx. If its tail is already behind us,
  // stay in this lane until the line moves or the thumb changes course.
  const sideStop=this.adjacentQueueStop,blocked=sideStop<this.z;
  const steerTo=this.inDoor?leanInCar(this,dt):blocked?g.xs[this.lane]:this.tx;
  const prevX=this.x;
  let nextX=hall?this.steerHall(dt):toward(this.x,steerTo,(this.focus?279:250)*dt*(this.profile?.steer(this)??1));
  this.face=toward(this.face,Math.sign(nextX-this.x),dt*8);
  const up=this.gates[1],riders=up?.riders;
  if(riders)for(const p of riders){
   // Keep the landing clear for the rider still coming up behind us.
   const rear=p.state==='riding'?up.z+up.length:p.z;
   if(p.z-this.z>=riderSpace(p)||this.z-rear>=ESC.back)continue;
   if(this.x<p.x)nextX=Math.min(nextX,p.x-ESC.width);
   else nextX=Math.max(nextX,p.x+ESC.width)
  }
  this.x=nextX;
  // Steer inside the doorway first. Keep the requested lane so a held
  // swipe continues naturally once the runner clears the two door posts.
  if(this.opening?this.z<PLATFORM.sill+80:this.z<90){
   // Keep the pack between the posts until the rear shoulder clears
   // the passenger who stepped aside, even if the thumb is at the edge.
   const reach=68+62*(this.opening?smooth((this.z-PLATFORM.sill-26)/54):smooth((this.z-72)/18));
   this.x=clamp(this.x,180-reach,180+reach);
   if(this.opening)this.x=carriageBounds(this,this.x,dt)
  }
  this.lane=closest(g.xs,this.x);
  // Walking, the station clock and queue service are independent.
  const wet=this.wet;
  let wants=this.forward&&this.holding&&this.canSprint;
  // Steering into a puddle and starting to sprint in it both count.
  if(!wet)this.waterSkid=false;
  else if(this.forward&&this.holding&&this.risksSlip){this.slipOnWater();return}
  const factor=this.profile?.speed(this)??1;
  const pace=(wants?STREET.sprint:STREET.normal)*factor;
  let dz=(wet?pace*STREET.wetFactor:pace)*dt;
  if(hall){
   const target=(wants?HALL.top:HALL.jog)*factor;
   const rate=wants?HALL.accelerate:HALL.coast;
   dz=toward(Math.max(STREET.normal,this.speed),target,rate*dt)*dt
  }
  if(this.slip>0)dz=42*dt;
  if(this.onEscalator){
   // Only the belt moves an idle player. Walking is possible in a free column.
   const r=this.ride;
   // A side-by-side pair occupies both columns. They only pin us once
   // we've actually caught up, not just because we picked their lane.
   if(!r.pinned&&riders.some(p=>p.pair&&p.lane===r.lane&&p.z<=r.exit+ESC.pairGap&&
      p.z>this.z&&p.z-this.z<=ESC.pairGap+ESC.speed*dt+.01))r.pinned=true;
   if(r.pinned){
    r.blockedTime=(r.blockedTime||0)+dt;
    const look=r.lookUntil>this.t?r.look:Math.sin(Math.min(2.6,r.blockedTime)*2.42);
    r.lean=toward(r.lean||0,this.forward?look:0,dt/.22);
    if(this.forward)this.stuck+=dt
   }
   dz=r.pram?.braked?0:(ESC.speed+(this.forward&&!r.pinned?ESC.walk:0))*dt;
  }else if(!this.forward||this.belt){dz=0}
  else if(this.ride)dz=(this.ride.belt?110:(wants?119:56)*factor)*dt;
  else if(this.opening&&this.z<PLATFORM.sill){
   // Short, sideways steps until both shoulders are past the bottleneck.
   const free=this.opening.beat===3;
   const shuffle=(free?(wants?121:89):(wants?100:74))*factor;
   dz=(shuffle+(pace-shuffle)*smooth((this.z-153)/(PLATFORM.sill-153)))*dt
  }
  else if(this.climbing)dz=(wants?119:65)*factor*dt;
  else if(this.focus&&!wants)dz=113*dt;
  if(this.bridge&&this.stage===1)dz/=1.15;
  if(this.inDoor)dz=stepInCar(this,dz);
  if(riders&&dz>0)for(const p of riders){
   const gap=p.z-this.z;
   if(gap>0&&Math.abs(p.x-this.x)<ESC.width){
    dz=Math.min(dz,Math.max(0,gap-riderSpace(p)))
   }
  }
  if(this.ride){
   const ride=this.ride;
   ride.walking=this.onEscalator&&dz>(ESC.speed+.1)*dt;
   if(this.z+dz>=ride.exit){
    this.z=ride.exit;
    this.running=false;this.speed=0;
    if(ride.belt){this.belt=true;this.speed=0;this.emit('notice')}
    else this.arriveUp();
    this.ride=null;return
   }
  } else if(this.focus&&this.forward&&!this.belt){
   let q=g.qs?.[g.single?g.direct:this.lane], c=laneTarget(g,this.lane);
   let wait=q&&q.remaining.length;
   let wrong=g.kind==='end'&&this.ticketGate!==g.labels[this.lane];
   const scan=g.kind!=='up'&&!g.ready;
   let stop=!!wait||wrong||scan||this.tx!==c||Math.abs(this.x-c)>1;
   const dest=g.z-(stop?(scan?READER_GAP:28):0)-(q?.tail||0);
   // During a reachable change, stop at the new tail before crossing
   // the lane divider. A longer queue can never pull the runner back.
   const stopAt=blocked?dest:Math.min(dest,sideStop);
   dz=clamp(stopAt-this.z,0,dz);
   if(wrong&&this.ticketGate&&this.city.id==='zhengzhou'&&this.tx===c&&Math.abs(this.x-c)<=1&&
      dest-this.z<=dz+.01&&g.rejected!==this.lane){
    g.rejected=this.lane;this.requireRecheck()
   }
   if(wait&&Math.abs(dest-this.z)<.1){this.wait+=dt;g.wait=(g.wait||0)+dt}
   // Gate entry must respect the same clearance as a normal step.
   if(!stop&&g.kind==='up'&&g.traffic&&g.riders.some(p=>p.lane===this.lane&&
     Math.abs(p.x-this.x)<ESC.width&&p.z<g.z+riderSpace(p)))stop=true;
   if(!stop&&this.z+dz>=g.z-1e-8){this.x=c;this.tx=c;this.z=g.z;this.passage(g);return}
  }
  this.block=null;
  if(this.detouring){
   this.applyMotion(this.walkLink(dz,dt),wants,dt);
   return
  }
  for(const a of this.waves){
   if(a.cabin)continue; // Already resolved by the two edges of the active gap.
   const prevActorX=a.x,prevActorZ=a.z;
   advanceTraveller(a,this,dt,dz);
   if(a.part!==this.stage)continue;
   if(a.clearance){
    dz=this.shoulderContact(a,prevX,prevActorX,prevActorZ,dz,dt);
    if(this.caught)return;
    continue
   }
   if(a.type==='family'&&!a.encounter&&a.state!=='gone'){
    const gap=a.z-this.z,width=a.half+(this.perspective?12:17);
    const front=this.perspective?BODY.front:FAMILY.gap;
    if(gap> -FAMILY.back&&gap<=front+dz&&Math.abs(this.x-a.x)<width){
     // Keep checking on the way alongside the whole row. A player
     // who has passed their feet or is waiting should never be grabbed.
     if(dz>0&&gap>0&&!a.met){this.catchFamily(a);return}
     const side=prevX<prevActorX?-1:1;
     const edge=a.x+side*width;
     this.x=clamp(edge,Math.min(this.x,prevX),Math.max(this.x,prevX));
     a.x=this.x-side*width
    }
   }
   if(a.type==='coffee'&&a.state==='wet'&&!a.slipped&&dz>0){
    // Only the runner's shoes touch the spill. Walking across is safe.
    const width=46*clamp((a.age-.55)/.28,0,1);
    const across=(this.x-a.anchor)/(width+6),along=(this.z+dz-a.z)/19;
    if(across*across+along*along<=1){
     a.stepped=true;
     if(wants){
      this.slip=.68;a.slipped=true;this.chain=0;
      this.emit('skid');this.note('踩到咖啡，脚下一滑！',.75)
     }
    }
   }
   if(a.met||a.state==='hidden')continue;
   const near=a.z-this.z;
   if(near>350)continue;
   const centre=a.type==='cross'?a.x-a.dir*10:a.type==='case'?a.x+7:a.x;
   const dx=Math.abs(this.x-centre);
   // The child can run into our path after we pass the row's front.
   // The ball alone and a child going past a stationary player are safe.
   if(a.type==='child'&&a.state==='dash'&&dz>0&&near>0&&
      near<=(this.perspective?BODY.front:66)+dz&&dx<a.half+(this.perspective?10:14)){
    this.catchChild(a);return
   }
   // Leave the traveller visible in front of the cap. Once we have run
   // alongside them, a late sidestep must not pull the runner backwards.
   const crossing=a.type==='cross';
   const gap=crossing?(this.perspective?BODY.front:58):73;
   // A sideways dash can enter our path *after* passing the front edge.
   // Include the case trailing 26px behind, but let a stationary runner wait.
   const across=(this.x-a.x)*a.dir;
   const contact=crossing
    ? !a.hit&&near>6&&across> -48&&across<25
    : a.type!=='family'&&a.type!=='child'&&!a.alongside&&dx<a.half+14;
   if(dz>0&&near>=0&&near<=dz+gap&&contact){
    this.block=a;dz=crossing?0:Math.min(dz,Math.max(0,near-gap));this.stuck+=dt;
    this.chain=0;
    if(!a.hit){
     this.bump++;a.hit=true;a.reaction=.48;
     if(crossing){
      this.fall={age:0,dir:a.dir,contact:clamp(-across,-16,16)*a.dir,depth:near};
      this.stride.vx=0;
      this.tx=this.x;this.face=0;this.toastTime=0;
      a.brake=.32;a.state='stop'
     }
     this.emit('bump')
    }
   }
   if(!crossing&&a.type!=='family'&&a.type!=='child'&&dz>0&&near-dz<gap-3)a.alongside=true;
   if(near<=dz){
    a.met=true;this.passes++;
    if(!this.crowded&&!a.hit&&!a.slipped&&dx<a.half+31){
     this.near++;this.chain++;this.bestChain=Math.max(this.bestChain,this.chain);
     this.emit('dodge');this.note('擦肩而过'+(this.chain>1?' ×'+this.chain:''),.56)
    }
   }
  }
  if(this.opening&&this.z<PLATFORM.sill&&this.z+dz>=PLATFORM.sill){
   this.tx=180;
   this.record('door',{side:this.opening.side})
  }
  if(this.climbing&&this.z+dz>=PLATFORM.top)this.record('landing');
  if(this.work)dz=this.work.crossJoint(this,dz,wants);
  this.z+=dz;
  if(this.crowded&&dz>0)for(const p of this.waves){
   if(p.clearance&&p.part===this.stage&&p.state!=='gone')this.finishStep(p)
  }
  // Only the fraction of this step past the water's edge uses the new speed.
  if(this.cleaner&&dz>0&&!this.block&&wet!==this.wet){
   const edge=this.cleaner.z+(wet?1:-1)*STREET.wetHalfLength;
   const fraction=(this.z-edge)/dz;
   if(this.wet&&wants){this.z=edge;this.slipOnWater();return}
   this.waterSkid=false;
   wants=this.holding&&this.canSprint;
   dz=(this.wet?pace*STREET.wetFactor:(wants?STREET.sprint:STREET.normal)*factor)*dt;
   this.z=edge+fraction*dz
  }
  this.applyMotion(dz,wants,dt)
 }
 applyMotion(dz,wants,dt){
  this.speed=Math.max(0,dz/dt);
  this.running=!!(wants&&!this.wet&&!this.slip&&!this.block&&this.speed>83);
  if(this.stage===3)this.stride.phase+=Math.max(0,dz)/36;
  // Coasting is free, but alternating taps cannot refill energy at top speed.
  this.energy=clamp(this.energy+dt*(this.running?-this.drainRate:this.coasting?0:this.recoveryRate),0,this.energyMax);
  if(this.work&&this.running)this.work.useReserve(this);
  if(this.energy<.001&&!this.exhaust){this.exhaust=true;this.note('继续前进，等冲刺蓄力',1)}
  if(this.energy>=this.unlock)this.exhaust=false;
 }
 tick(dt){
  if(this.outcome)return;
  this.t+=dt;
  // Snap the last fixed step to the cutoff, even if the sum is a few
  // trillionths short. There is no extra frame for a scan at 18:55:00.
  const cutoff=this.limit-(this.profile?.prep||0);
  if(cutoff-this.t<1e-9)this.t=cutoff;
  this.toastTime=Math.max(0,this.toastTime-dt);
  this.slip=Math.max(0,this.slip-dt);
  // Stop the runner, not the station. A working passenger can still
  // ride an escalator, see a queue move, and run out of time.
  if(this.profile?.locked){
   const f=this.forward,h=this.holding;
   this.forward=this.holding=false;this.tx=this.x;this.stride.vx=0;
   this.travel(dt);
   this.forward=f;this.holding=h
  }else this.travel(dt);
  this.profile?.update(this,dt);
  if(!this.outcome&&this.time<=0){this.missedAction=this.needs;this.outcome='lose'}
  if(this.outcome)this.emit(this.outcome);
 }
 // Choose the next *action* from the live route. Nothing is queued: a
 // completed scan, a new lane or a ticket lookup invalidates the old cue.
 journeyCue(){
  if(this.profile&&!this.profile.practice&&!this.outcome&&!this.caught&&!this.fall&&this.checkedInAt==null){
   const call=this.profile.cue(this);
   if(call)return {id:(this.work?'work-':'tour-')+call[0],label:call[0],line:call[1],voice:''}
  }
  if(this.lesson!==undefined||this.outcome||this.checkedInAt!=null||
     this.caught||this.fall||this.block||this.wet||this.slip||this.pressure)return null;
  const gate=this.gate,action=this.needs,number=this.ticketGate;
  const cue=(id,label,line,voice='')=>({id,label,line,voice});
  if(this.recheck)return cue('lookup','走错了','再点手机，核对完整号码');
  if(this.tray)return cue('tray','安检','按住放包，等进度条填满');
  if(this.floorCheck)return cue('floor','到站','到 2F 了，点牌子确认出发层');
  if(this.fork&&this.stage===3&&!number)return cue('lookup','查票','先点手机，看看检票口');
  if(this.fork?.prompt)return cue('fork','选路','点路牌，'+this.fork.prompt);
  if(this.detouring&&this.stage===3)return cue('detour','走错了',this.link.travelled>this.link.post?'返回岔口，重新看牌！':'从'+(this.link.side===1?'右':'左')+'边缺口绕回去');
  if(this.fork)return cue('fork','选方向','点上方路牌，去「铁路出发」','点一下路牌，去铁路出发！');
  if(this.turn)return null;
  if(this.inDoor){
   if(action==='excuse')return cue('train','下车',this.doorHint,'已经开始检票了！');
   return cue(this.forward?'squeeze':'gap','下车',this.doorHint)
  }
  if(action==='metro'){
   if(!gate.concourse&&this.lane!==gate.direct)return cue('wrong','绕路','这个口要绕路！找铁路出发');
   return cue('scan','出站','轮到你了！点闸机刷码')
  }
  if(action==='check')return cue('id','验身份','快！点读卡器刷身份证');
  if(action==='bag')return cue('bag','取包','黄包出来了！快点一下','别忘了拿包！');
  if(action==='end')return cue('validate','检票',number+' 到了！快点读卡器刷证');
  if(gate.ready)return null;
  // Keep the existing, more immediate instructions for evasive manoeuvres.
  if(this.waves.some(p=>p.part===this.stage&&!p.met&&p.z>=this.z&&(
   p.incident&&p.started||p.type==='cross'&&p.state!=='hidden'||
   p.type==='family'&&p.z-this.z<255||p.type==='delivery'&&p.age>0||
   p.type==='cleaner'&&p.z-this.z<240)))return null;
  if(this.stage===0){
   if(this.climbing&&gate.single&&this.focus)return cue('climb','上楼','只开一个口！对准绿线');
   if(this.climbing)return cue('climb','上楼','按住前进，上楼挑人少的队');
   if(this.opening&&!this.focus)return cue('platform','站台','穿过站台，走楼梯出站');
   if(this.z<215&&this.t<2.8)return cue('train',this.city.train,'已经在检票了！快出地铁','已经开始检票了！');
   if(!this.focus)return null;
   if(gate.single)return cue('exit','出站','只开一个口！对准绿线');
   if(gate.concourse)return gate.age<2?cue('exit','出站','找通畅的闸机，准备刷码'):null;
   if(this.lane!==gate.direct||gate.age<1.6)return cue('exit','出站','快找「铁路出发」那个口！');
   return null
  }
  if(this.stage===1){
   if(this.detouring)return cue('detour','绕路',this.link.travelled>this.link.post?'快拐回'+this.city.street+'！':'走错了！从'+(this.link.side===1?'右':'左')+'边绕过去');
   if(this.ride?.pinned&&this.ride.blockedTime>=3.35&&this.ride.blockedTime<5.85&&this.ride.exit-this.z>39){
    const train=this.city.train;
    return cue('beltCall','广播',train+' 次旅客请抓紧检票','请乘坐'+train+'次列车的旅客，抓紧时间检票。')
   }
   if(this.ride)return null;
   if(this.bridge)return cue('bridge','连桥','前面是安检，趁人少冲过去！');
   if(this.focus&&gate.liftLane!=null&&gate.z-this.z>165)return cue('up','换层','走楼梯能冲刺，坐直梯能歇脚');
   if(this.focus&&gate.traffic)return null;
   if(this.focus)return cue('up','上楼','哪边快？选扶梯或走楼梯');
   if(this.z<1060&&!this.link)return cue('shops',this.city.street,'快穿过去，找上楼的扶梯！','快，上楼去安检！');
   return null
  }
  if(this.stage===2){
   if(this.focus){
    if(gate.age<2.1&&gate.qs.length===3)return cue('queue','安检','看队速和行李，滑动换队');
    if(gate.age<2.1)return cue('queue','安检','看行李！挑箱子少的队','准备好身份证！');
    return null
   }
   if(!this.ride)return cue('security','出发层','还得过安检，身份证拿好！');
   return null
  }
  if(!number)return cue('lookup','查票','哪个检票口？快点手机查票','快查一下检票口！');
  const side=gate.labels.length===3?['左边','中间','右边'][gate.labels.indexOf(number)]:gate.labels.indexOf(number)===0?'左边':'右边';
  // If the last call would run into the turn instruction, give the
  // platform direction immediately and keep the red closing badge.
  if(this.left<=55||this.closingSoon&&this.left<=95){
   const wrong=this.focus&&gate.labels[this.lane]!==number;
   return cue('gate','检票',wrong?'走错了！去'+side+' '+number+'！':number+' 在前面'+side+'，快！',number+'，在'+side+'！')
  }
  if(this.closingSoon)return cue('closing','催检',this.city.dest+'！快去 '+number+' 检票！',this.city.dest+'方向，即将停止检票！');
  const hallZ=this.z-this.plazaLength;
  if(hallZ<3150)return cue('hall','长廊','去 '+number+' 检票，往前冲！','往前跑，去'+number+'检票！');
  if(hallZ>=3500&&hallZ<3930)return cue('dash',number,this.city.dest+'还在检票，抓紧！');
  return null
 }
 hint(){
  const g=this.gate;
  if(this.profile&&!this.caught&&!this.fall){
   const prompt=this.profile.cue(this);
   if(prompt)return prompt[1]
  }
  if(this.recheck)return '走错了，重新查票核对号码';
  if(this.floorCheck)return '点一下 2F 出发，确认楼层';
  if(this.tray)return '按住放包，等传送带亮绿灯';
  if(this.ride?.lift)return '直梯上行中，趁现在查票';
  if(this.fork)return '点左边或右边的路牌';
  if(this.turn)return this.forward?'转过路口，继续赶车！':'选好了！按住蓝轨继续跑';
  if(this.caught?.encounter.jostle){
   const p=this.caught,e=p.encounter;
   if(e.reply!=null)return '等对方松手，往旁边绕！';
   if(!this.needs)return (p.type==='grandma'?'奶奶':'大爷')+'拽住了你的书包！';
   return '快点「对不起！」道歉'
  }
  if(this.inDoor)return this.doorHint;
  const rush=this.pressure;
  if(rush){
   const side=rush.exitX<this.x?'左':'右';
   if(this.block?.crowd)return '堵住了！蓝轨往'+side+'滑，钻空当';
   if(!this.forward)return '按住蓝轨，从人缝里穿过去';
   if(rush.kind==='entrance')return '进厅口堵了，往'+(rush.side>0?'右':'左')+'边空隙走';
   if(rush.kind==='boarding')return '检票口前挤起来了，找人缝！';
   return rush.kind==='elders'?'大爷在招手，两个人要往中间靠！':'前面突然停了，找空当穿过去！'
  }
  if(this.ride?.pram){
   const p=this.ride.pram;
   if(this.needs==='steady')return '车要翻了！快点「扶一把」';
   if(p.braked)return p.release==null?'扶梯急停！':'稳住了，等扶梯启动';
   if(p.helped&&p.stop-p.release<1.6)return '「谢谢你！」扶梯又动了';
  }
  if(this.focus&&g.traffic&&!this.ride){
   const lane=g.traffic[this.lane],front=g.riders.find(p=>p.lane===this.lane&&p.base<100);
   if(lane==='lift')return '直梯直达出发层，乘梯能恢复体力';
   if(lane==='cases'&&g.approach<g.delay)return '楼梯口箱子卡了！往两边滑换路';
   if(lane==='wall'&&front&&front.z<=g.z+g.length)return '两个人并排站，上去就没法超了';
   if(this.lane!==1&&(!front||front.z-g.z>=112))return '前面的人上去了，按住前进';
   if(lane==='pram')return '婴儿车就在前面，小心车轮';
   return lane==='single'?'左边空着，按住前进能往上走':'楼梯通了，按住冲刺上楼！'
  }
  if(this.caught){
   const child=this.caught.type==='child';
   if(this.caught.encounter.reply!=null){
    if(child)return this.forward?'等家长把孩子牵走，接着跑！':'等他们让开，按住前进';
    return this.forward?'等爸爸松手，接着跑！':'等爸爸松手，按住前进'
   }
   if(!this.needs)return child?'撞到小朋友了，家长跑过来了！':'哎，爸爸揪住了你的书包！';
   return '点「对不起！」向他们道歉'
  }
  if(this.fall){
   if(this.fall.water)return this.fall.age<FALL.rise?'踩水冲刺，滑倒了！':'正在爬起来，先慢慢走出水痕';
   if(this.fall.age<FALL.rise)return '撞倒了！';
   return this.forward?'正在爬起来，按住就能接着跑':'正在爬起来，站稳后按住前进'
  }
  if(this.detouring){
   const side=this.link.side===1?'右':'左';
   if(this.link.travelled>this.link.post)return '拐回'+(this.stage===3?'候车厅，重新看路牌':this.city.street+'，跟着「铁路出发」走');
   return this.forward?'走到'+this.link.name+'了，从'+side+'侧缺口绕回去':'按住前进，从隔离栏'+side+'侧绕回去'
  }
  if(this.focus&&g.exits){
   if(g.concourse&&g.ready)return '刷码成功，往前走出闸机';
   if(g.concourse&&this.needs)return '点亮起的读卡器刷码出站';
   if(g.ready&&this.link)return '走错出口了，跟着箭头绕回商业街';
   if(this.needs){
    if(this.lane!==g.direct)return '这是'+g.exits[this.lane].name+'！可换到绿色出口';
    return '对准了，点「刷码」去铁路出发层'
   }
   if(this.precision){
    if(Math.abs(this.tx-g.xs[g.direct])>EXIT_TOLERANCE){
     const side=this.tx>g.xs[g.direct]?'左':'右';
     return '只开一个口，向'+side+'微调对准绿线'
    }
    return g.qs[g.direct].remaining.length?'对准绿线，等前面的旅客刷码':'对准绿线，按住前进到闸机前'
   }
   if(!g.ready){
    if(g.concourse)return g.qs[this.lane].remaining[0]?.type==='phone'?'有人找不到码，看看旁边的队':'排到最前面，点闸机刷码';
    if(this.lane!==g.direct)return '看路牌，滑到「铁路出发」那一队';
    if(g.qs[this.lane].remaining[0]?.type==='phone')return '直达口有人找码，旁边出口要绕路';
    return '选对了！排到最前面刷码'
   }
  }
  if(this.wet)return this.waterSkid?'速度减半，往'+(this.cleaner.dir===1?'左':'右')+'走回干地':'踩水减速 50%，冲刺会滑倒！';
  if(this.block?.type==='cleaner')return '保洁在拖地，从警示牌旁边绕过';
  if(this.block?.type==='delivery')return '货车挡路，从车尾绕，或等它开走';
  if(this.needs)return ({metro:'点闸机上的「刷码」出站',check:'点读卡器刷身份证进站',bag:'点传送带上的黄包，拿回背包',end:'点 '+this.ticketGate+' 读卡器，刷证上车！'})[this.needs];
  if(this.checkedInAt!=null)return '检票成功！按住前进，去站台';
  if(this.stage>=3&&this.canCheckGate&&(!this.forward||this.focus||this.left<=55||this.z<2970+this.plazaLength)&&!this.block)
   return '点「手机查票」，确认检票口';
  if(this.focus&&g.kind==='end'&&this.lane!==g.correct)return '这里是 '+g.labels[this.lane]+'，滑到 '+this.ticketGate+'！';
  if(this.focus&&g.ready)return !this.forward?'闸门已开，按住蓝色滑轨通过':g.kind==='check'?(this.profile?'已验身份，跟着行李过安检':'身份证已验，跟着黄包过安检'):'闸门已开，继续往前跑！';
  if(this.onEscalator){
   if(this.ride.pinned){
    if(this.ride.exit-this.z<39)return '快到顶了，准备往前走';
    if(this.ride.blockedTime>2.2&&!this.ticketGate)return '挤不过去，趁现在用手机查票';
    return this.ride.blockedTime>3?'怎么还没到顶……':'两个人并排站，只能跟着扶梯走'
   }
   if(!this.forward)return '扶梯自动上行，到顶后按住前进';
   return this.ride.walking?'左侧有空位，按住往上走':'前面站满了，跟着扶梯上楼'
  }
  if(!this.forward)return this.holding?'按住蓝色滑轨才能往前跑':'按住蓝色滑轨前进';
  if(this.slip>0)return '踩到咖啡，脚下一滑！';
  if(this.block)return ({child:'等小朋友跑过去再走',suitcase:'箱子倒了！绕开或等人扶起',coffee:'绕过端咖啡的旅客',family:'他们牵起手了，从旁边绕',elders:'老两口在找路，从旁边绕一下',cross:'让箱子先过，跟在后面穿过去',phone:'前面停下看手机了，左右滑动绕开'})[this.block.type]||'左右滑动，绕过前面的旅客';
  if(this.ride)return this.ride.belt?(this.profile?'保持前进，到出口取两件行李':'保持前进，等黄包出来'):'按住冲刺，跑上楼梯';
  if(this.focus){
   if(g.kind==='end')return '到 '+this.ticketGate+' 了，靠近闸机刷证';
   if(g.kind==='up')return '选左侧留空的扶梯，或走中间楼梯';
   const q=g.qs[this.lane],first=q.remaining[0];
   if(!first)return '这道空了，到跟前刷身份证';
   if(first.type==='case')return '大箱子过检慢，看看另一队';
   return '先验身份证，背包多的队更快'
  }
  const hazard=this.waves.find(p=>p.incident&&p.started&&!p.met&&p.z>=this.z);
  if(hazard){
   if(hazard.type==='child'&&hazard.state!=='peek')return '小朋友追球，稍等一下再过';
   if(hazard.type==='coffee'&&hazard.state!=='tilt')return '咖啡洒了，松开冲刺或绕过去';
   if(hazard.state==='down'||hazard.state==='lift')return '箱子倒了！绕开或等人扶起'
  }
  if(this.stage===1){
   if(this.bridge)return '连桥直达安检，按住冲刺！';
   if(this.cleaner&&this.cleaner.z-this.z>0&&this.cleaner.z-this.z<240)
    return '前面刚拖过，走'+(this.cleaner.dir===1?'左':'右')+'侧干地能冲刺';
   if(this.waves.some(p=>p.type==='delivery'&&!p.met&&p.age>0))
    return '进货车出来了！绕过车尾或等它开走';
   if(this.period==='peak')return '晚高峰，跟着人流找空隙穿过去'
  }
  if(this.stage===3&&this.running&&this.waves.some(p=>p.part===3&&p.type==='family'&&
     !p.met&&p.z>this.z&&p.z-this.z<255&&Math.abs(this.x-180)<94))
   return '一家三口！松黄键，从旁边绕';
  if(this.toastTime>0)return this.toast;
  if(this.waves.some(p=>p.type==='cross'&&!p.hit&&!p.met&&p.state!=='hidden'))return '有人横穿！松一下，或者绕到箱子后面';
  if(this.stage===0)return this.z<72?'往前跑出车厢，注意门口的人':this.z<245?'左右滑动，绕开堵在车门口的人':g.single?'只开一个口，找绿色通道':'看出口指示，找「铁路出发」';
  if(this.stage===1)return '沿'+this.city.street+'转弯，找上楼的扶梯';
  if(this.stage===2)return '往前跑，先验身份证再安检';
  if(this.stage===3&&this.z<3210+this.plazaLength)return '松黄键减速转弯，松蓝轨急停';
  if(this.stage>=3&&this.canCheckGate)return '去'+this.city.dest+'，记得先查检票口！';
  if(this.left<=55)return '看清牌子，左右滑到 '+this.ticketGate;
  if(!this.running&&this.time<(this.gate.z-160-this.z)/HALL.jog+1.6)return '时间紧了，找空当冲刺！';
  return '沿长廊跑，找 '+this.ticketGate+' 检票口'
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
  this.waves[0].x0=this.waves[0].x=180;
  this.waves[0].z0=this.waves[0].z=182;
  this.gates=this.gates.slice(0,1);
  delete this.gate.exits;
  this.gate.z=Infinity;
  for(const q of this.gate.qs)q.remaining=[];
 }
 get canSprint(){return this.lesson<3&&super.canSprint}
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
// Walk a full-period 32-bit sequence so even repeated restarts don't reuse
// a layout. Only the seed of the last challenge is needed across reloads.
function nextChallenge(lastSeed,notify,limit,hour=new Date().getHours(),city=CITIES.shanghai){
 const range=4294967296;
 if(lastSeed==null)return new Rush(Math.floor(Math.random()*range),notify,limit,hour);
 const last=new Rush(lastSeed,undefined,limit,hour);
 const prior=new Set(last.waves.filter(p=>p.incident).map(p=>p.type));
 const metro=run=>run.gates[0].qs.map(q=>q.people.map(p=>p.type).join(',')).join('|');
 const boarding=run=>{
  const board=city.end?chapterBoard(city,run.seed):run.gates[3];
  return board.labels[board.correct]
 };
 const lastMetro=metro(last),lastGate=boarding(last),draw=seeded(lastSeed);
 for(;;){
  const run=new Rush(Math.floor(draw()*range),notify,limit,hour);
  if(run.gates[0].direct===last.gates[0].direct)continue;
  if(boarding(run)===lastGate||run.waves[0].x===last.waves[0].x||metro(run)===lastMetro)continue;
  const events=run.waves.filter(p=>p.incident);
  if(!prior.size&&!events.length)continue;
  if(!events.some(p=>prior.has(p.type)))return run
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={CITIES,Rush,Practice,nextChallenge,streetPeriod};
