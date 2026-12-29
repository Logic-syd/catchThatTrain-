// End-to-end playthrough with synthetic pointer events, real input.js handlers,
// a small in-memory DOM, and native Canvas keyframes. This does not test CSS.
// No assigned game state, teleports, clock jumps within a run, or skipped gates.
//
// From the project root (tested with Node 24):
//   npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
//   node tests/playthrough.cjs
//   FRONT=1 MODES=normal SIZES=390x844 node tests/playthrough.cjs
//   MENU=1 SERIES=1 MODES=normal SIZES=320x568 node tests/playthrough.cjs
//   WRONG=all WRONGLANE=1 DELAYLOOKUP=1 TRAYINTERRUPT=1 MODES=normal node tests/playthrough.cjs
//   CITY=wuhan LIFT=1 IMAGES=1 JSON=out.json node tests/playthrough.cjs
//   CITY=hangzhou BLOCK_ENTRANCE=1 MODES=normal node tests/playthrough.cjs
//   WORKER=1 PACK=101 node tests/playthrough.cjs
//   ONE_THUMB=1 MODES=normal node tests/playthrough.cjs
//   CITY=shanghai SIZES=320x568 MODES=normal DOOR_CLIP=/tmp/metro node tests/playthrough.cjs
//   WORKER=1 SPILL=1 IMAGES=1 MODES=normal SIZES=320x568 CITY=shanghai node tests/playthrough.cjs
//   WORKER=1 CUPINTERRUPT=1 MODES=normal CITY=beijing node tests/playthrough.cjs
//   WORKER=1 SIP_HOLD=1 MODES=normal CITY=beijing node tests/playthrough.cjs
//   WORKER=1 SIP_CLIP=1 CUP_CLIP=/tmp/sip CITY=shanghai SIZES=320x568 MODES=normal node tests/playthrough.cjs
//   WORKER=1 PACK=110 JAM=1 REPLY=later SWIPE=1 MODES=normal node tests/playthrough.cjs
// A copied script can locate dist via GAME_DIST=/absolute/path/to/dist.
// DETAIL=1 traces every turn. DRAW=all draws every frame, DRAW=none disables
// playfield images. SLOW=1 joins Beijing's slowest security queue.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const path=require('node:path'),env=process.env;
const dir=path.resolve(env.GAME_DIST||path.join(__dirname,'../dist'))+path.sep;
const html=fs.readFileSync(dir+'index.html','utf8');
const tourist=!!env.TOURIST,nap=+(env.NAP??0);
const worker=!!env.WORKER||!!env.DOOR_CLIP&&!tourist&&!env.STUDENT,packing=env.PACK||'101';
const cityList='shanghai,beijing,guangzhou,hangzhou,wuhan,zhengzhou'.split(',');
const files=Array.from(html.matchAll(/script src="([^"?]+)/g), ([,file])=>{
  let code=fs.readFileSync(dir+file,'utf8');
  if(file==='input.js')code=code.replace("'use strict';", "'use strict'; window.inspect=()=>({mode,game,phone,movePointer,actionPointer,worker,packing,tourist,trip});");
  return new vm.Script(code,{filename:file});
});
GlobalFonts.registerFromPath(dir+'arrival.woff2','Arrival');
const nil=()=>{},shared=new Map(),cleared=new Set();
function run(city,mode,seed,width,height){
 const tight=mode==='tight',front=!!env.FRONT,menu=!!env.MENU||tight&&!front,prefix='playthrough-'+city+'-'+mode+'-'+width+'-'+seed;
 const fromCar=['shanghai','beijing','guangzhou'].includes(city);
 const lift=env.LIFT===undefined?tight:env.LIFT==='1';
 const el={},data=env.SERIES?shared:new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 let tm=0,raf;
 function mock(e={}){
  const events={},classes=new Set();
  return Object.assign(e,{firstElementChild:{style:{}},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),
   toggle(k,v=!classes.has(k)){if(v)classes.add(k);else classes.delete(k)},contains:k=>classes.has(k)},
   dataset:{},style:{setProperty(k,v){this[k]=v}},parentElement:{classList:{toggle(){}}},textContent:'',children:[],
   getBoundingClientRect:()=>({width:360,left:0}),addEventListener:(k,fn)=>(events[k]??=[]).push(fn),attrs:{},
   setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]},
   setPointerCapture:nil,releasePointerCapture:nil,focus:nil,blur:nil,appendChild(ch){this.children.push(ch)},
   replaceChildren(...ch){this.children=ch},send(k,data){for(const fn of events[k]||[])fn({target:this,currentTarget:this,type:k, preventDefault:nil,stopPropagation:nil,pointerId:1,...data})}})
 }
 for(const [raw,tag,id] of html.matchAll(/<([a-z0-9]+)[^>]*?\bid="([^"]+)"[^>]*>/g)){
  const [w,h]=['width','height'].map(k=>Number(new RegExp(k+'="([0-9]+)"').exec(raw)?.[1]));
  el[id]=mock(tag==='canvas'?createCanvas(w||360,h||236):{});
  if(/ hidden[ >]/.test(raw))el[id].hidden=true;
 }
 const doc=mock({createElement:s=>s==='canvas'?createCanvas(1,1):mock(),getElementById:id=>el[id]||el.film.children.find(v=>v.id===id),body:mock(),documentElement:mock()});
 const role=worker?'worker':tourist?'tourist':'student';
 const search=env.BELT_CLIP?'?start=escalator':env.MENU?'':'?station='+city+'&role='+role+(menu||front?'':'&start=metro');
 const win=mock({location:{search},localStorage:storage});
 const c=vm.createContext({window:win,document:doc,console,URLSearchParams,Math:Object.create(Math),Date:class extends Date{getHours(){return +(env.HOUR||12)}},
  localStorage:storage,innerWidth:width,innerHeight:height,navigator:{maxTouchPoints:3},Path2D,performance:{now:()=>tm},requestAnimationFrame:cb=>raf=cb,
  getComputedStyle:()=>({paddingBottom:'0',paddingTop:'0',paddingLeft:'0',paddingRight:'0'})});
 c.Math.random=()=>seed/4294967296;
 for(const script of files)script.runInContext(c);
 const state=win.inspect,art=vm.runInContext('art',c),draw=art.draw;
 if(env.DRAW!=='all')art.draw=nil;
 const tick=ms=>{tm+=ms;raf(tm)};
 const clip=env.CUP_CLIP&&require('./cup-clip.cjs')(el,draw,tick,env.CUP_CLIP);
 const ratio=Math.min(1.37,width/360,height/618);
 const rail={left:(width-360*ratio)/2+33*ratio,width:156*ratio};
 el.rail.getBoundingClientRect=()=>rail;
 el.world.getBoundingClientRect=()=>({left:(width-360*ratio)/2,top:(height-(el.world.height+235)*ratio)/2+69*ratio,width:360*ratio,height:el.world.height*ratio});
 const touch=(id,type,num,clientX=111,clientY=200)=>el[id].send('pointer'+type,{pointerId:num,clientX,clientY,button:0});
 function tap(id){
  const target=el[id];assert(target,'not in HTML '+id);assert(!target.hidden,'hidden tap '+id);assert(!target.disabled,'disabled tap '+id);
  let point=[];
  if(['reader','forkLeft','forkRight'].includes(id)){
   const [x,y,w,h]=['left','top','width','height'].map(k=>parseFloat(target.style[k]));
   assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=360&&y+h<=el.world.height,'invalid target '+[id,x,y,w,h]);
   const rect=el.world.getBoundingClientRect();
   point=[rect.left+(x+w/2)*ratio,rect.top+(y+h/2)*ratio]
  }
  touch(id,'down',8,...point);touch(id,'up',8,...point);
  const event={detail:1,button:0,preventDefault:nil,target,currentTarget:target};
  target.send('click',event);
  target.onclick?.(event);
 }
 function picture(id,tag){
  if(env.IMAGES)fs.writeFileSync(prefix+'-'+tag+'.png',el[id].toBuffer('image/png'))
 }
 let greeted=false;
 let attempts=0,passedCart=false,inspectedMap=false,totalPassages=0;
 function onHoliday(){
  const q=state().trip;
  const snap=(id,tag)=>{if(!attempts)picture(id,tag)};
  assert.equal(state().mode,'outing');
  assert(!el.outing.hidden&&el.play.hidden&&el.cover.hidden);
  assert(q&&q.phase==='bench'&&q.energy===15&&q.shot===null);
  assert.equal(q.city.id,city);
  snap('nightScene','waterfront');
  if(nap){
   tap('takeNap');assert.equal(q.phase,'alarm');
   if(env.BACKGROUND){tap('nightBack');assert.equal(q.phase,'bench');tap('takeNap')}
   tap('alarm'+nap);
   assert.equal(q.phase,'nap');
   tick(620);snap('nightScene','train');
   assert(el.wakeUp.disabled);
   for(let i=0;i<48&&q.phase==='nap';i++)tick(100);
   assert.equal(q.phase,'ring');
   assert(!el.wakeUp.hidden&&!el.wakeUp.disabled);
   tick(150);snap('nightScene','alarm');
  }else{
   tap('stayAwake');tick(220);
   assert.equal(q.phase,'photo');snap('nightScene','before');
  }
  if(env.BACKGROUND){
   const f=q.phase,t=q.age;
   tap('nightPause');assert(q.paused);tick(2300);tap('nightResume');
   assert(!q.paused);assert.equal(q.age,t);
   doc.hidden=true;doc.send('visibilitychange');tick(3500);
   doc.hidden=false;doc.send('visibilitychange');el.nightScene.send('contextrestored');tick(150);
   assert(q.paused);assert.equal(q.age,t);assert.equal(q.phase,f);
   tap('nightResume');assert(!q.paused);
  }
  if(!nap){
   tick(960);tick(940);
   assert(q.inFrame&&el.shutter.classList.contains('hit'));
   const point=q.subject;snap('nightScene','frame');
   tap('shutter');assert(q.photo);assert.equal(point,q.shot)
  }else if(env.MISS){
   for(let i=0;i<5&&q.phase==='ring';i++)tick(830);
   assert(q.missed&&q.penalty===80);
   snap('nightScene','missed');tap('turnBack')
  }else tap('wakeUp');
  assert(q.ready);tick(160);snap('nightScene','arrived');
  assert.equal(el.alight.textContent,fromCar?'到站了，挤下车！':'到站了，下车！');
  tap('alight');tick(40);
  assert.equal(state().mode,'run');
  assert(el.outing.hidden&&!el.play.hidden);
  const a=state().game;
  assert.equal(a.tour.trip,q);assert.equal(a.energy,q.energy);assert.equal(a.energyMax,35);
  assert.equal(a.elapsed,q.penalty/10);
  assert.equal(el.advisorName.textContent,'站内图');assert.equal(el.friendName.textContent,'旅伴');
  attempts++;
 }
 function beforeDeparture(){
  if(tourist)return onHoliday();
  if(!worker)return;
  assert.equal(state().mode,'packing');
  assert(!el.packing.hidden&&el.play.hidden&&el.cover.hidden);
  assert.equal(el.packTitle.textContent,'公司 · 赶往'+state().packing.city.name);
  for(let i=0;i<3;i++){
   tick(80);assert.equal(el.packStep.textContent,(i+1)+' / 3');
   assert.equal(el.speaker.textContent,i<2?'同事':'老板 · 微信');
   if(i===0)assert(el.quote.textContent.includes('公司发的'+state().packing.gift+'，带回家过年'));
   if(i===1)assert.match(el.quote.textContent,/盒饭/);
   if(clip&&!env.SIP_CLIP&&env.SPILL!=='1'&&!greeted)clip.office(i);
   if(i===2)assert.match(el.quote.textContent,/春节值班表/);
   if(i===1&&env.BACKGROUND){
    const snapshot=JSON.stringify(state().packing.steps);
    doc.hidden=true;doc.send('visibilitychange');tick(2500);doc.hidden=false;
    doc.send('visibilitychange');el.officeScene.send('contextrestored');tick(150);
    assert.equal(state().game,null);assert.equal(snapshot,JSON.stringify(state().packing.steps));
    assert.equal(el.packStep.textContent,'2 / 3')
   }
   assert(el.quote.textContent&&el.yesText.textContent&&el.noText.textContent);
   tap(packing[i]==='1'?'packYes':'packNo')
  }
  tick(50);
  greeted=true;
  assert(el.packing.hidden&&!el.play.hidden);
  assert.equal(state().mode,'run');
  assert.equal(state().game.work.heavy,packing[0]==='1');
  assert.equal(state().game.work.meal,packing[1]==='1');
  assert.equal(state().game.work.request,packing[2]==='1'?null:'first');
  assert.equal(el.advisorName.textContent,'工作群');
  assert.equal(el.friendName.textContent,'同事');
  assert.equal(el.charge.textContent,'100%')
 }
 tick(50);
 if(env.BELT_CLIP)return require('./belt-clip.cjs')({g:state().game,el,draw,rail,touch,tick,output:env.BELT_CLIP});
 if(menu||front){
  assert.equal(state().mode,'home');
  assert(!el.home.hidden&&el.cover.hidden&&el.welcome.hidden&&!state().game);
  const scene=el.frontArt;
  assert.equal(scene.height,parseFloat(el.box.style.height));
  const pixels=scene.getContext('2d').getImageData(0,0,scene.width,scene.height).data;
  assert(pixels.some((v,i)=>i%4===3&&v>0),'empty title scene');
  picture('frontArt','front');
 }
 if(state().mode==='welcome'){
  assert(fromCar,'platform starts must not ask for a carriage tutorial');
  assert(!el.welcome.hidden&&el.cover.inert&&!state().game);
  tick(550);tap('understood');assert(el.welcome.hidden&&!el.cover.inert)
 }
 // A series may remember the previous difficulty on reload. Set the
 // requested mode explicitly instead of assuming every visit starts normal.
 if(menu){
  tap('chooseTrip');assert.equal(state().mode,'menu');
  assert(el.home.hidden&&!el.cover.hidden);
  if(env.MENU)tap(role+'Role');
  assert.equal(state().tourist,tourist);
  assert.equal(state().worker,worker);
  if(env.MENU)tap('station-'+city);
  if((el.level.textContent==='压线模式')!==tight)tap('level');
  tick(50);
  assert.equal(el['station-'+city].getAttribute('aria-pressed'),'true');
  assert.equal(cityList.filter(id=>el['station-'+id].getAttribute('aria-pressed')==='true').length,1);
  if(env.SERIES)assert.equal(el.stationCount.textContent,'已赶上 '+cleared.size+' / 6');
  picture('poster','poster');
  if(front){tap('toHome');tick(100);assert.equal(state().mode,'home')}
  else{tap('go');tick(40)}
 }
 if(front){
  if((el.homeLevelText.textContent==='压线模式')!==tight)tap('homeLevel');
  assert.equal(el.homeRoleText.textContent,worker?'打工人':tourist?'游客':'大学生');
  assert.equal(el.homeGo.textContent,worker?'赶车回家':tourist?'赶末班车':'赶车去');
  tap('homeGo');tick(40)
 }
 assert(el.home.hidden&&el.cover.hidden&&el.welcome.hidden);
 beforeDeparture();
 const g=state().game,frames=new Set(),wrongKinds=new Set(),goal=fromCar?g.doorAim:180-g.opening.stairSide*96;
 assert.equal(el.level.textContent,tight?'压线模式':'普通模式');
 let paused=false,interrupted=false,looked=false,choices=0,previous='',via=goal,wrongSeen=0,wrongLane=false,interruptions=0,rechecks=0;
 const trace=()=>[g.t.toFixed(2),Math.round(g.x),Math.round(g.z),g.landmark,g.fork?.kind,g.needs,g.block?.type,g.caught?.type,g.fall?.age,el.hint.textContent].join(' ');
 function save(tag){
  if(frames.has(tag))return;
  frames.add(tag);
  if(env.DRAW!=='none')draw(el.world,g);
  if(env.IMAGES)fs.writeFileSync(prefix+'-'+tag+'.png',el.world.toBuffer('image/png'));
 }
 function aim(x){
  const v=rail.left+(x-50)/260*rail.width;
  touch('forward',state().movePointer?'move':'down',4,v);
  if(state().actionPointer===null&&g.sprintButtonActive)touch('act','down',5);
 }
 function handleCoffee(action){
  if(state().movePointer!==null)touch('forward','up',4);
  if(state().actionPointer!==null)touch('act','up',5);
  const b=g.work.coffee,spill=env.SPILL==='1',first=action==='cup',z=g.z,spills=b.spills;
  assert.equal(b.scene,action);
  assert(!b.held&&!b.wipe&&!el.reader.hidden&&!el.reader.disabled);
  const [x,y,w,h]=['left','top','width','height'].map(k=>parseFloat(el.reader.style[k]));
  assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=360&&y+h<=el.world.height,'invalid coffee target '+[x,y,w,h]);
  const point=art.hotspot(g,el.world.height);
  assert(point.x>=x&&point.x<=x+w&&point.y>=y&&point.y<=y+h);
  const rect=el.world.getBoundingClientRect(),s=rect.width/360;
  const press=(type,lift=0,offset=0)=>touch('reader',type,8,rect.left+(point.x+offset)*s,rect.top+(point.y-lift)*s);
  save('coffee-'+action);
  if(clip&&(first||!env.SIP_CLIP))return clip.gesture({g,first,spill,press,x:point.x,y:point.y});
  if(env.CUPINTERRUPT){
   const intact=()=>assert(!b.held&&!b.wipe&&!b.drinking&&b.spills===spills&&g.needs===action&&g.z===z);
   if(first){
    // Neither a partial lift nor moving sideways should count as a sip.
    for(const [lift,side] of [[22,0],[0,110]]){
     press('down');press('move',lift,side);press('up',lift,side);intact()
    }
   }
   press('down');tick(80);press('cancel');intact();
   press('down');tick(80);tap('pause');tick(700);tap('resume');press('up');intact();
   press('down');tick(80);tap('lookup');assert(state().phone.open);
   press('up');tap('pocket');intact()
  }
  press('down');assert(b.held&&!b.ready);
  let lift=0;
  if(first){
   if(!spill&&env.SIP_HOLD==='1'){
    for(let i=0;i<16&&b.held;i++)tick(50);
    assert(!b.held&&b.drinking,'long press must start drinking before release')
   }else{
    const steps=spill?2:6;
    for(let j=1;j<=steps;j++){
     tick(40);lift=(spill?136:60)*j/steps;press('move',lift);
     if(j===3)save('coffee-lift')
    }
   }
  }else if(!spill){
   for(let j=0;j<90&&!b.ready;j++)tick(20);
   assert(b.ready);save('coffee-ready')
  }else assert(!b.ready);
  press('up',lift);
  assert(!b.held);assert.equal(b.spills,spills+Number(spill));
  if(spill){
   assert(b.wipe>0&&!g.gate.ready&&g.checkedInAt==null);
   tick(180);assert(!g.canUsePhone&&el.reader.hidden);save(first?'coffee-spill':'coffee-balance-spill');
   for(let j=0;j<80&&b.wipe>0;j++)tick(20);
   assert(!b.wipe)
  }
  if(first){
   assert(b.drinking&&!b.sipped);
   if(env.CUPINTERRUPT){
    tap('pause');tick(800);tap('resume');assert(b.drinking&&!b.sipped)
   }
   for(let j=0;j<32&&!b.sipped;j++){
    assert.equal(g.needs,'cup');assert(!g.gate.ready&&!b.held&&!g.canUsePhone&&el.reader.hidden);
    tick(20);if(j===7)save('coffee-sip')
   }
   assert(b.sipped);
   assert.equal(g.needs,city==='beijing'?'tray':'');
   assert.equal(g.gate.ready,city!=='beijing')
  }else{
   assert(b.scanned&&g.gate.ready&&g.checkedInAt!=null);assert.equal(g.needs,'')
  }
  assert.equal(g.z,z)
 }
 function excuse(){
  const a=state().game;
  assert.equal(a.needs,'excuse');
  assert(el.reader.hidden&&el.firstTip.hidden,'no floating button over the crowd');
  assert.equal(el.actLabel.textContent,'借过！');
  assert(!el.act.hidden&&!el.act.disabled&&el.act.attrs['aria-disabled']!=='true');
  touch('act','down',5);
  assert.notEqual(a.opening.called,null,'the shout must fire on pointerdown');
  assert.notEqual(a.needs,'excuse');
  touch('act','up',5);
  assert.equal(state().actionPointer,null);
  assert(!a.holding&&!a.forward,'the shout must not latch sprint or movement');
  assert.equal(a.events.filter(e=>e.name==='excuse').length,1);
 }
 if(env.DOOR_CLIP)return require('./door-clip.cjs')({el,g,draw,excuse,rail,touch,tick,output:env.DOOR_CLIP});
 const beats=[],oneThumb=env.ONE_THUMB==='1',middle=rail.left+rail.width/2;
 let offset=0;
 function squeeze(){
  const beat=g.opening.beat;
  if(beat!==beats.at(-1)){
   assert.equal(beat,beats.length,'skipped a doorway manoeuvre');
   beats.push(beat);
   save('squeeze-'+beat);
   if(beat<3){
    const side=beat===1?-g.opening.side:g.opening.side;
    assert.equal(g.doorDir,side);
    assert((g.doorAim-180)*side>0,'lean toward the actual opening');
    assert(!g.opening.committed,'each row needs its own nudge');
    if(oneThumb){
     // Thumb stays on the same small patch of glass. The second move
     // returns to centre, never reaching the other half of the rail.
     offset+=22*side;
     touch('forward','move',4,middle+offset*ratio)
    }else aim(g.doorAim)
   }
  }else if(beat<3){
   assert(g.opening.committed,'one nudge should carry through a whole row');
   if(oneThumb){
    const thumb=(parseFloat(el.thumb.style.left)-50)*1.56;
    assert(Math.abs(thumb-offset)<1,'the knob should follow the short nudge')
   }
  }
  assert(el.opening.hidden,'no precision target in the carriage');
  assert.equal(state().movePointer?.id,4,'keep the same finger on the rail');
  assert(g.forward);
  if(oneThumb)assert(!g.holding&&state().actionPointer===null)
 }
 const id=()=>state().game.city?.id||'shanghai';
 const startZ=g.z;
 function checkStart(){
  const a=state().game;
  assert.equal(id(),city,'wrong city');
  assert.equal(a.stage,0);assert.equal(a.z,startZ);
  assert.equal(a.opening.crowded,fromCar);
  assert.equal(a.inDoor,fromCar);
  assert.equal(a.t,0);assert(!a.forward&&!a.holding);
  if(fromCar){
   assert.equal(a.z,0);assert.equal(a.needs,'excuse');
  }else{
   assert(a.z>0&&!a.climbing&&!a.focus,'start on the platform before the stairs');
   assert.equal(a.needs,'');
   assert(el.firstTip.hidden&&el.opening.hidden&&el.reader.hidden);
   assert.doesNotMatch(el.actLabel.textContent+el.hint.textContent,/借过|车厢/);
  }
 }
 checkStart();
 if(!env.SERIES)assert.equal(g.seed,seed);
 assert.equal(el.ticketOrigin.textContent,g.city.name);assert.equal(el.ticketDest.textContent,g.city.dest);
 if(front){
  assert.equal(el.homeFrom.textContent,g.city.name);assert.equal(el.homeTo.textContent,g.city.dest);
  assert.equal(el.homeCode.textContent,g.city.train)
 }
 assert.equal(el.ticketTrain.textContent,g.city.train);
 assert.equal(el.phoneOrigin.textContent,g.city.name);assert.equal(el.phoneDest.textContent,g.city.dest);
 const first=g.seed;
 const accidents=game=>new Set(game.waves.filter(e=>e.incident).map(e=>e.type));
 const firstAccidents=accidents(g);
 const fresh=(previous,next)=>{
  assert(previous.size||next.size,'no new accident');
  for(const name of previous)assert(!next.has(name),'repeated accident '+name)
 };
 try{
  tap('world');tick(450);checkStart();
  save('start');
  if(fromCar){
   excuse();tick(80);save('shout');
   if(!env.SERIES)assert.equal(el.firstTip.hidden,!menu&&!front,'teach the first swipe only if no full guide was shown');
  }
  assert(el.reader.hidden&&el.opening.hidden);
  assert.notEqual(el.actLabel.textContent,'借过！');
  // Fast route starts on the open side. One thumb starts in the middle.
  if(oneThumb){touch('forward','down',4,middle);tick(70)}
  if(fromCar)squeeze();
  else{
   if(!oneThumb)aim(goal);
   tick(60);
   assert(g.t>0&&g.forward&&g.z>startZ,'the first rail press must move the runner');
   assert(!state().movePointer?.cabin);
   save('platform')
  }
  if(!oneThumb)assert(g.holding&&state().actionPointer===5,'second finger now controls sprint');
  // In Hangzhou exercise the extra walk beyond the usual escalator location.
  const pauseAt=city==='hangzhou'?g.gates[0].z+1050:917;
  let settled=!fromCar,entrance=false,blockedEntrance=false;
  for(let n=0;n<1500&&!g.outcome;n++){
   tick(+(env.STEP||60));
   const signature=[g.stage,g.landmark,g.caught?.type,g.fall?.water,g.block?.type,g.focus,g.lane,g.needs,g.ride?.lane,g.fork?.kind,g.detouring].join('/');
   if(env.DETAIL&&(signature!==previous||n%20===0))console.log(trace());
   previous=signature;
   if(g.outcome)break;
   if(g.inDoor){squeeze();continue}
   if(oneThumb&&!settled){
    assert.equal(state().movePointer?.id,4);
    assert(g.forward&&!g.holding);
    // Test the hand-off after the last row, before the first crossing.
    if(g.z<265)continue;
    assert(Math.abs(g.x-180)<8,'carriage push leaked into platform steering');
    assert.equal(g.bump,0,'hit a passenger leaving the carriage');
    save('platform');settled=true
   }
   if(g.tour){
    const v=g.tour,m=v.route;
    if(v.break){save('stop-'+v.break.kind);continue}
    const stop=v.available(g);
    if(stop&&(stop==='coffee'?env.COFFEE:stop==='seat'?env.SEAT:env.REPAIR)){
     assert(!el.stopHere.hidden);
     tap('stopHere');assert.equal(v.break?.kind,stop);
     if(env.BACKGROUND){
      const t=g.t;tap('pause');tick(1500);tap('resume');assert.equal(g.t,t);
      tap('lookup');assert(!el.phone.hidden&&el.stopHere.hidden);
      tick(160);tap('lookup');assert(!el.stopHere.hidden&&v.break.kind===stop);
     }
     continue
    }
    if(m.active){
     assert.equal(g.stage,1);assert.equal(el.act.attrs['aria-disabled'],'true');
     if(m.reading){assert(el.forkLeft.hidden&&el.forkRight.hidden);save('studying');continue}
     const s=m.segment;
     if(s){
      assert(!g.fork&&el.wayHelp.hidden);
      if(s.cart){
       if(!passedCart&&env.FORCE){
        if(!s.blocked){aim(180);save('trolley');continue}
        save('blocked-cart');const p=s.elapsed;tick(250);assert.equal(s.elapsed,p);
        passedCart=true;
       }
       if(s.elapsed>.18)save('cart');
      }else if(s.elapsed>.25)save('passage');
      aim(s.side===1?288:72);
      continue
     }
     if(m.node===1&&!inspectedMap&&!env.DELAYLOOKUP){
      tap('lookup');assert(state().phone.open);
      if(!el.offer.hidden)tap('dismiss');
      tap('advisor');assert(!el.pocketMap.hidden&&el.messages.hidden&&el.reply.hidden);
      assert(el.pocketMap.attrs['aria-label'].includes('商店岔路'));
      assert(el.wayHelp.hidden&&el.forkLeft.hidden);
      picture('pocketMap','map');
      tap('mom');assert(el.pocketMap.hidden&&!el.messages.hidden);
      tap('pocket');inspectedMap=true;
     }
     if(!m.revealed){
      assert(!el.wayHelp.hidden&&g.fork);
      assert(!el.forkLeft.attrs['aria-label'].includes('铁路出发')&&!el.forkRight.attrs['aria-label'].includes('铁路出发'));
      save('unknown-'+m.node);
      tap(env.ASK?'routeAsk':'routeSign');assert(el.wayHelp.hidden&&m.reading);
      if(env.BACKGROUND){
       tick(320);const t=g.t,p=m.reading.elapsed;tap('pause');tick(800);tap('resume');
       assert.equal(m.reading.elapsed,p);assert.equal(g.t,t)
      }
      continue
     }
     assert(el.wayHelp.hidden);
     save('found-'+m.node);tick(125);
     const boards=['forkLeft','forkRight'],match=boards.filter(id=>el[id].attrs['aria-label'].includes('铁路出发'));
     assert.equal(match.length,1);
     const want=totalPassages===Number(env.LOOP)-1?boards.find(id=>id!==match[0]):match[0];
     tap(want);totalPassages++;assert(m.segment);continue
    }
   }
   if(g.work?.call){
    assert.equal(state().phone.call,'work');
    assert.equal(el.callerName.textContent,'老板');
    assert(!el.callScreen.hidden&&el.reader.hidden);
    const reason=g.work.call;
    if(reason==='first')interruptions++;
    if(env.PAUSECALL){
     const t=g.t;tap('pause');tick(800);tap('resume');assert.equal(g.t,t);
     assert.equal(g.work.call,reason);assert(!el.phone.hidden)
    }
    tick(180);tap(env.DECLINE?'textMom':'answerMom');
    assert.equal(state().phone.call,null);assert(!g.work.call);continue
   }
   if(g.work?.job){save('work');continue}
   // Opening the group chat also reveals the ticket. On the delayed lookup
   // route keep the phone in the pocket until the junction has been tested.
   if(g.work?.request&&g.work.request!=='first'&&g.canUsePhone&&!g.caught&&!g.fall&&!g.recheck&&
      !env.IGNORE&&(!env.DELAYLOOKUP||looked)){
    const topic=g.work.request;
    tap('lookup');assert(state().phone.open);assert.equal(state().phone.chats.active,'advisor');
    if(!el.offer.hidden)tap('dismiss');
    tap('advisor');assert(!el.workActions.hidden);
    assert.match(el.workReply.textContent,/上车办\n\d+ 秒/);
    assert.match(el.workNow.textContent,/现在办\n\d+ 秒/);
    tick(80);tap(env.REPLY==='later'?'workLater':env.REPLY==='now'?'workNow':'workReply');
    assert(!state().phone.open);assert.notEqual(g.work.request,topic);
    continue
   }
   if(g.recheck){rechecks++;tap('lookup');assert(state().phone.open && g.ticketGate);tick(100);tap('lookup');continue}
   if(g.needs){
    const action=g.needs;
    save('act-'+action);
    if(action==='cup'||action==='balance'){handleCoffee(action);continue}
    if(action==='bag'&&g.work?.parcel.loose&&env.TIE){
     const p=g.work.parcel;
     const stillLoose=()=>assert(!p.held&&!p.progress&&p.loose&&!p.carried&&!p.bound&&g.needs==='bag');
     touch('reader','down',8);tick(370);assert(p.held&&p.progress>.35);
     touch('reader','up',8);stillLoose();
     touch('reader','down',8);tick(60);touch('reader','cancel',8);stillLoose();
     touch('reader','down',8);tick(180);tap('pause');tick(800);tap('resume');stillLoose();
     touch('reader','down',8);tick(90);tap('lookup');assert(state().phone.open);
     touch('reader','up',8);tap('pocket');stillLoose();
     touch('reader','down',8);tick(520);save('tying');
     tick(360);touch('reader','up',8);
     assert(p.bound&&!p.loose&&!p.held&&!p.carried&&g.stage===3);
    }else if(action==='wheel'){
     assert(!el.reader.hidden&&el.reader.attrs['aria-label'].includes('行李箱'));
     const z=g.z;
     touch('reader','down',8);tick(240);assert(g.work.joint.lift>0);
     touch('reader','cancel',8);assert.equal(g.work.joint.lift,0);assert.equal(g.z,z);
     touch('reader','down',8);tick(180);tap('pause');tick(600);tap('resume');
     assert.equal(g.work.joint.lift,0);assert(!g.work.joint.held);assert.equal(g.z,z);
     touch('reader','down',8);
     if(env.SWIPE)touch('reader','move',8,111,200-65*ratio);
     else for(let j=0;j<20&&g.needs==='wheel';j++)tick(55);
     touch('reader','up',8);
     assert(g.work.lifted);
    }else if(action==='tray'){
     const {left,top,width,height}=el.reader.style;
     assert(!el.reader.hidden && parseFloat(left)>=0 && parseFloat(top)>=0 && parseFloat(width)>0 && parseFloat(height)>0 &&
       parseFloat(left)+parseFloat(width)<=360 && parseFloat(top)+parseFloat(height)<=el.world.height);
     if(env.TRAYINTERRUPT){
      touch('reader','down',8);tick(305);assert(g.tray?.held&&g.tray?.progress>.2);
      touch('reader','cancel',8);assert(!g.tray?.held&&g.tray?.progress===0);
      touch('reader','down',8);tick(240);tap('pause');tick(800);tap('resume');assert(!g.tray?.held&&g.tray?.progress===0)
     }
     touch('reader','down',8);for(let hold=0;hold<28&&g.needs==='tray';hold++)tick(50);touch('reader','up',8);
     assert.notEqual(g.needs,'tray','held tray never completed');
    }else if(worker&&action==='check'){
     assert(!g.work.coffee.sipped&&!g.work.coffee.scene);
     if(clip)clip.security(g);
     tap('reader');
     assert.equal(g.needs,'cup');
     assert(!g.gate.ready&&!g.tray&&!g.work.coffee.held)
    }else{
     tap('reader');
     if(!worker&&state().phone.call){interruptions++;tick(110);tap('textMom');tick(90);assert.equal(g.needs,'metro');tap('reader')}
    }
    continue;
   }
   if(g.caught||g.fall)continue;
   if(!paused&&g.climbing){
    const snapshot=JSON.stringify([g.z,g.x,g.t,g.waves,g.opening]);
    tap('pause');tick(800);assert.equal(state().mode,'paused');
    assert.equal(JSON.stringify([g.z,g.x,g.t,g.waves,g.opening]),snapshot);
    tap('resume');assert(!g.forward&&!g.holding);assert.equal(state().mode,'run');paused=true;
   }
   if(!interrupted&&g.stage===1&&g.z>pauseAt&&!g.detouring&&!g.fork&&!g.turn){
    if(city==='hangzhou'){
     assert(!g.ride&&!g.focus,'the long walk should still be open here');
     save('long-walk');
    }
    const snapshot=JSON.stringify([g.z,g.x,g.t,g.waves]);
    doc.hidden=true;doc.send('visibilitychange');tick(2400);assert.equal(state().mode,'paused');
    assert.equal(JSON.stringify([g.z,g.x,g.t,g.waves]),snapshot);
    doc.hidden=false;doc.send('visibilitychange');tick(600);assert.equal(state().mode,'paused');
    tap('resume');assert(!g.forward&&!g.holding);assert.equal(state().mode,'run');
    assert.equal(JSON.stringify([g.z,g.x,g.t,g.waves]),snapshot);interrupted=true;
   }
   if(!looked && (env.DELAYLOOKUP?g.stage>=3:g.focus&&g.gate.kind==='metro') && g.canUsePhone){
    if(g.fork){
     save('blocked-fork');assert(el.forkLeft.hidden&&el.forkRight.hidden);
     const z=g.z;tick(300);assert.equal(g.z,z);assert(g.fork)
    }
    tap('lookup');assert(state().phone.open && g.ticketGate);assert.equal(el.phoneGate.textContent,g.ticketGate);assert.equal(el.trainNumber.textContent,g.city.train);
    if(tourist){
     if(!el.offer.hidden)tap('dismiss');
     assert.match(el.phoneTime.textContent,/^22:/);assert.equal(el.cutoff.textContent,'22:42');
     assert.equal(el.departure.textContent,'22:47');
    }
    if(g.work?.request==='first'&&env.EARLY){
     assert(!el.workActions.hidden&&!el.workReply.hidden);
     assert(el.workNow.hidden&&el.workLater.hidden);tap('workReply');
     assert(!state().phone.open&&g.work.job)
    }else{tick(80);tap('lookup')}
    looked=true;
   }
   if(g.fork){
    ++choices;save('fork-'+choices);
    const z=g.z;tick(200);assert.equal(g.z,z);assert(g.fork);
    // Follow the sign shown to the player. A route wired backwards must fail.
    const kind=g.fork.kind||city;
    const names={
     shanghai:'铁路出发',beijing:'西侧入口',guangzhou:'中央近路',
     hangzhou:'东广场',wuhan:'2F 出发',
     wing:parseInt(g.ticketGate,10)>15?'16–30':'01–15',
     corridor:(g.ticketGate||'').slice(-1)+'区连廊'
    };
    const matches=['forkLeft','forkRight'].map(id=>el[id].getAttribute('aria-label').includes(names[kind]));
    assert.equal(matches.filter(Boolean).length,1,'missing or duplicate sign '+names[kind]);
    const correct=matches[0]?-1:1;
    assert.equal(correct,g.fork.direct,'route conflicts with ticket or sign');
    const wrong=(env.WRONG==='all'||+env.WRONG===choices)&&!wrongKinds.has(kind),side=correct*(wrong?-1:1);
    if(wrong){wrongSeen++;wrongKinds.add(kind)}
    tap(side===1?'forkRight':'forkLeft');continue;
   }
   if(g.detouring){via=180+g.link.side*110;save('detour')}
   else if(g.focus){
    const gate=g.gate;
    let lane;
    if(gate.labels)lane=gate.labels.indexOf(g.ticketGate);
    else if(gate.kind==='up'){
     if(gate.liftLane===2)lane=env.LEFT?0:lift?2:1;
     else lane=gate.traffic?.[1]==='stairs'?1:(gate.fast??1);
    }else if(gate.single)lane=gate.direct;
    else lane=gate.qs.reduce((p,q,i)=>q.end<gate.qs[p].end?i:p,0);
    if(env.SLOW&&gate.kind==='check'&&city==='beijing')lane=gate.qs.findIndex(q=>q.service==='慢线');
    if(gate.labels&&city==='zhengzhou'&&env.WRONGLANE&&gate.rejected==null){lane=(lane+1)%3;wrongLane=true}
    via=gate.xs[lane];save('gate-'+gate.kind);
   }
   else if(g.stage===0){
    via=g.z<219?goal:180-g.opening.stairSide*96;
    if(g.block)via=g.block.x>180?60:300;
   }
   else{
    if(g.stage===1&&g.z>905)save('approach');
    if(g.stage===3&&g.z>3200)save('hall');
    if(g.ride)save('ride-'+g.ride.lane);
    const front=g.waves.filter(p=>p.part===g.stage&&!p.met&&p.z>=g.z&&p.z-g.z<300&&p.state!=='gone'&&p.state!=='hidden');
    const cross=front.find(p=>p.type==='cross'&&!p.hit);
    const obstacle=front.find(p=>!p.crowd&&['bag','case','phone','office'].includes(p.type)&&p.z>g.z+50);
    if(g.pressure){
     const crowd=g.pressure;
     if(crowd.kind==='entrance'){
      assert.equal(city,'hangzhou');assert.equal(g.stage,2);
      assert(g.z<g.gates[2].z&&!g.gates[2].passed);
      save('hall-entrance');
      entrance=true;
      if(env.BLOCK_ENTRANCE&&!blockedEntrance){
       if(g.block?.crowd!==crowd){aim(180);continue}
       const z=g.z;save('blocked-entrance');tick(250);
       assert(g.forward&&!g.caught&&g.block?.crowd===crowd);
       assert.equal(g.z,z,'holding forward must not walk through a crowd');
       blockedEntrance=true;
      }
     }
     via=crowd.exitX;
    }
    else if(cross)via=cross.dir<0?306:54;
    else if(obstacle&&Math.abs(via-obstacle.x)<65)via=obstacle.x<180?302:58;
    else if(g.block)via=g.block.x<180?302:58;
    else if(g.waves.some(p=>p.type==='family'&&p.part===g.stage&&!p.met&&p.z-g.z<245&&p.z>g.z))via=306;
   }
   if(g.work?.atJoint(g)){
    if(g.z>=g.work.joint.z-160)save('seam');
    via=180+g.work.joint.side*(env.JAM?-108:108)
   }
   aim(via);
  }
  const elapsed=g.elapsed.toFixed(2),events=g.events.map(e=>e.name), margin=+(g.limit-g.elapsed).toFixed(2);
  if(!env.QUIET)console.log(g.outcome,city,mode,width,g.seed,'time',elapsed,'limit',g.limit,'margin',margin,'ticket',g.ticketGate,'bumps',g.bump,'events',events.join(' '));
  assert.equal(state().mode,'result');
  assert.equal(g.outcome,'win','failed to finish '+prefix);
  if(oneThumb)assert(settled);
  assert.deepEqual(beats,fromCar?[0,1,2,3]:[]);
  const rows=Array.from(g.events.filter(e=>e.name==='squeeze'),e=>[e.row,e.side]);
  assert.deepEqual(rows,fromCar?[[1,g.opening.side],[2,-g.opening.side],[3,g.opening.side]]:[]);
  for(const name of ['excuse','door'])assert.equal(events.filter(e=>e===name).length,Number(fromCar),name);
  assert(paused&&interrupted&&looked&&(choices>0||totalPassages>=3));
  tick(190);picture('poster','win');
  for(const name of ['landing','metro','check','bag','end'])assert(events.includes(name),'missing event '+name);
  if(worker){
   assert.equal(g.work.coffee.spills,env.SPILL==='1'?2:0);
   assert.deepEqual(Array.from(g.events.filter(e=>e.name==='coffee-spill'),e=>e.atGate),env.SPILL==='1'?['cup','balance']:[]);
   for(const name of ['coffee-id','coffee-sip','coffee-scan'])assert.equal(events.filter(n=>n===name).length,1);
   assert(events.indexOf('coffee-id')<events.indexOf('coffee-sip')&&events.indexOf('coffee-sip')<events.indexOf('check'));
   if(city==='beijing')assert(events.indexOf('coffee-sip')<events.indexOf('tray')&&events.indexOf('tray')<events.indexOf('check'));
   assert(events.indexOf('coffee-scan')>events.indexOf('bag')&&events.indexOf('coffee-scan')<events.indexOf('end'));
   assert(el.quip.textContent.includes(g.work.gift?'我和'+g.work.gift+'都上车啦':'我上车啦'));
   assert.equal(interruptions,packing[2]==='0'&&!env.EARLY?1:0,'wrong number of boss calls at the metro gate');
   assert(events.indexOf('laptop')>events.indexOf('check')&&events.indexOf('bag')>events.indexOf('laptop'));
   if(events.includes('loose')){
    assert(events.includes(env.TIE?'tie':'carry'));
    assert.equal(g.work.parcel.carried,!env.TIE);
    assert.equal(g.work.parcel.bound,!!env.TIE)
   }
   if(packing[0]==='0')assert(!events.includes('loose'));
   assert(events.includes('seam'),'missing seam');
   if(env.JAM)assert(g.work.lifted,'no wheel lift');
   assert.equal(g.work.stage,3);
   assert.equal(g.work.calls,interruptions+(env.REPLY==='now'&&!env.IGNORE?0:1));
   assert(data.get('worker-cleared')?.includes(city));assert(!data.has('student-cleared'));
   assert.equal(!!data.get('worker-gifts')?.includes(city),packing[0]==='1')
  }else if(tourist){
   const v=g.tour,m=v.route;
   assert.equal(interruptions,0);
   assert.equal(m.node,5);assert(!m.active);assert.equal(m.path.length,totalPassages+1);
   assert.equal(m.wrong,env.LOOP?1:0);
   if(env.FORCE)assert(passedCart);
   if(!env.DELAYLOOKUP)assert(inspectedMap);
   if(env.ASK)assert.equal(m.signs,0);else assert.equal(m.asks,0);
   if(!env.LOOP)assert.equal(m.asks+m.signs,nap?3:2);
   for(const name of ['outing','passage','found-exit'])assert(events.includes(name));
   if(env.COFFEE)assert(v.coffee,'did not get coffee');
   if(env.SEAT)assert(v.seated,'did not rest');
   if(env.REPAIR&&events.includes('wheel-skew'))assert(v.repaired);
   assert(data.get('tourist-cleared')?.includes(city));assert(!data.has('student-cleared')&&!data.has('worker-cleared'));
   assert.equal(!!data.get('tourist-photos')?.includes(city),!nap)
   assert.equal(el.resultPhoto.hidden,!!nap);
   if(!nap){
    tap('resultPhoto');assert.equal(state().mode,'album');
    assert(el.albumPlace.textContent.includes(g.tour.trip.info.view));
    tap('albumBack');assert.equal(state().mode,'result');
    assert.equal(state().game,g);assert(!el.endcard.hidden)
   }
  }else assert.equal(interruptions,1,'expected Mom to interrupt scan once');
  if(city==='beijing'){
   assert(events.includes('tray'));
   const gate=g.gates.find(p=>p.kind==='check');
   if(env.SLOW)assert.equal(gate.qs[gate.chosen].service,'慢线');
   else assert.equal(gate.qs[gate.chosen].end,Math.min(...gate.qs.map(q=>q.end)));
  }
  if(city==='wuhan')assert(events.includes('floor'));
  if(city==='guangzhou'&&wrongSeen)assert(events.includes('bridge')&&!events.includes('up'));
  if(city==='hangzhou'){
   assert(choices>=(tourist?1:2));
   assert(entrance,'missing crowd before security');
   if(env.BLOCK_ENTRANCE)assert(blockedEntrance,'running straight never met the crowd');
  }
  if(city==='zhengzhou'&&env.WRONGLANE)assert(wrongLane&&rechecks>=1);
  if(env.WRONG)assert(wrongSeen,'no alternative route tested');
  if(lift&&!env.LEFT&&['guangzhou','wuhan'].includes(city)&&!events.includes('bridge'))assert(events.includes('lift'),'did not ride lift');
  if(env.WRONG&&city==='zhengzhou')assert(rechecks>0,'wrong wing did not invalidate ticket');
  if(env.WRONG&&city!=='guangzhou')assert(g.detourDistance>0,'wrong turn without detour');
  if(env.TIMEOUT!=='0'){
   tap('again');beforeDeparture();checkStart();assert.notEqual(state().game.seed,first);assert.equal(state().game.limit,g.limit);
   const next=state().game.gates[3];
   assert.notEqual(next.labels[next.correct],g.ticketGate);
   const secondAccidents=accidents(state().game);fresh(firstAccidents,secondAccidents);
   if(fromCar){
    excuse();tick(80);assert(el.firstTip.hidden,'retry must not repeat the swipe tutorial');
   }else{
    touch('forward','down',4,middle);tick(60);touch('forward','up',4);
    assert(state().game.z>startZ&&!state().game.forward);
   }
   for(let i=0;i<80&&state().mode==='run';i++)tick(1000);
   assert.equal(state().mode,'result');assert.equal(state().game.outcome,'lose');
   if(tourist){assert.match(el.finishTitle.textContent,/22:42/);assert(el.resultPhoto.hidden)}
   tick(300);picture('poster','lose');
   const lastSeed=state().game.seed;tap('again');beforeDeparture();checkStart();
   assert.notEqual(state().game.seed,lastSeed);
   fresh(secondAccidents,accidents(state().game));
   tap('pause');tap('retry');beforeDeparture();checkStart();
  }
  if(state().mode==='run'){tap('pause');tap('menu')}else tap('backHome');
  assert.equal(state().mode,'menu');
  if(env.SERIES)cleared.add(city);
  assert.equal(el.stationCount.textContent,'已赶上 '+(env.SERIES?cleared.size:1)+' / 6');
  assert(el['station-'+city].classList.contains('cleared'));
  if(worker){
   assert.equal(el['station-'+city].classList.contains('gifted'),packing[0]==='1');
   tap('studentRole');assert.equal(el.stationCount.textContent,'已赶上 0 / 6');
   assert(!el['station-'+city].classList.contains('cleared'));
   assert(!el['station-'+city].classList.contains('gifted'));
   tap('workerRole');tap('go');tap('packBack');assert.equal(state().mode,'menu');
   assert.equal(el['station-'+city].attrs['aria-pressed'],'true')
  }
  if(tourist){
   assert.equal(el['station-'+city].classList.contains('photographed'),!nap);
   tap('albumOpen');assert.equal(state().mode,'album');assert(!el.album.hidden);
   assert.equal(el.film.children.length,6);
   assert.equal(el.albumCount.textContent,(nap?0:env.SERIES?cleared.size:1)+' / 6');
   if(!nap)assert(el.albumPlace.textContent.includes(g.tour.trip.info.view));
   picture('souvenir','souvenir');tap('albumNext');tap('albumPrev');
   assert.equal(el.film.children.length,6);tap('albumBack');
   for(const role of ['student','worker']){
    tap(role+'Role');assert.equal(el.stationCount.textContent,'已赶上 0 / 6');
    assert(el.albumOpen.hidden&&!el['station-'+city].classList.contains('photographed'));
   }
   tap('touristRole');tap('go');tap('nightBack');assert.equal(state().mode,'menu')
  }
  return {city,mode,width,height,seed:g.seed,elapsed,margin,choices,wrongSeen,rechecks,events};
 }catch(e){if(env.DETAIL||!env.QUIET)console.error('stopped',prefix,trace());throw e}
}
const ok=[],bad=[];
const seeds=(env.SEEDS||env.SEED||'500').split(',').map(Number);
const sizes=(env.SIZES||'320x568,390x926').split(',');
const modes=(env.MODES||'normal,tight').split(',');
for(const city of (env.CITY?.split(',')||cityList))for(const mode of modes)for(const size of sizes){
 assert(cityList.includes(city),'unknown city');
 assert(['normal','tight'].includes(mode),'unknown mode');
 const [w,h]=size.split('x').map(Number);
 for(const seed of seeds){
  try{ok.push(run(city,mode,seed,w,h))}
  catch(e){
   bad.push([city,mode,size,seed,e.message]);
   if(env.FAILFAST)throw e;
   console.error(String(e.stack).split('\n').slice(0,5).join('\n'))
  }
 }
}
if(env.JSON)fs.writeFileSync(env.JSON,JSON.stringify({ok,bad},null,2));
console.log('PASS',ok.length,'FAIL',bad.length,JSON.stringify(bad.slice(0,6)));
if(bad.length)process.exitCode=1;
