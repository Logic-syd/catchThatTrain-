(()=>{
'use strict';
const el=id=>document.getElementById(id);
const world=el('world'),poster=el('poster'),box=el('box');
let mode='menu',game=null,limit=LIMIT,prev=0,acc=0,anim=0,lastPaint=-1;
let audio=null,sound=true,beat=-1,foot=-1,low=-1;
// Keep each finger and physical key independent, including during simultaneous presses.
const heldKeys=new Set();
let started=false,finishAt=0,shownReader=null,idle=0;
let teachSwipe=false;
const options=window.location?.search?new URLSearchParams(window.location.search):null;
const entry=options?.get('start'),classic=options?.get('view')==='top';
const workerScene=entry==='coffee'?(options.get('at')==='ticket'?'ticket':'security'):entry==='door'?'door':null;
const direct=!!workerScene||['metro','rush','escalator','hall'].includes(entry);
const tripKey='hq-home-trip-v1';
const stillHome=window.matchMedia?.('(prefers-reduced-motion: reduce)');
stillHome?.addEventListener?.('change',()=>{lastPaint=-100});
let prefs=null;
if(!direct)try{prefs=JSON.parse(localStorage.getItem(tripKey))}catch{}
const requested=options?.get('station')??prefs?.station;
let selected=typeof requested==='string'&&Object.hasOwn(CITIES,requested)?CITIES[requested]:CITIES.shanghai;
// The dedicated door demo always needs an actual crowded carriage.
if(workerScene==='door'&&!crowdedDoor(selected))selected=CITIES.shanghai;
const requestedRole=workerScene?'worker':entry==='rush'||entry==='escalator'||entry==='hall'?'student':options?.get('role')??prefs?.role;
let worker=requestedRole==='worker',tourist=requestedRole==='tourist';
const legacyRoute=()=>!tourist&&!worker&&classic&&selected.id==='shanghai';
const startsInCar=()=>!legacyRoute()&&crowdedDoor(selected);
if(prefs?.tight===true)limit=45;
const activeRole=()=>worker?'worker':tourist?'tourist':'student';
function rememberTrip(){
 try{localStorage.setItem(tripKey,JSON.stringify({role:activeRole(),station:selected.id,tight:limit!==LIMIT}))}catch{}
}
let packing=null;
function savedStops(key){
 const seen=new Set();
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'[]');
  if(Array.isArray(saved))for(const id of saved)if(Object.hasOwn(CITIES,id))seen.add(id)
 }catch{}
 return seen
}
const studentStops=savedStops('student-cleared'),workerStops=savedStops('worker-cleared');
const delivered=savedStops('worker-gifts');
const visitorStops=savedStops('tourist-cleared');
const cleared=()=>tourist?visitorStops:worker?workerStops:studentStops;
let movePointer=null,actionPointer=null,pressAt=0;
const heldAxis=()=>Number(heldKeys.has('KeyD')||heldKeys.has('ArrowRight'))-Number(heldKeys.has('KeyA')||heldKeys.has('ArrowLeft'));
function size(){
 const css=getComputedStyle(document.body);
 const h=innerHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
 const w=innerWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
 const ratio=Math.min(1.37,w/360,h/618);
 const tall=clamp(Math.floor(h/ratio),618,826);
 box.style.transform='scale('+ratio+')';box.style.height=tall+'px';
 box.classList.toggle('short',tall<653);
 if(el('frontArt').height!==tall){el('frontArt').height=tall;lastPaint=-100}
 if(world.height!==tall-235)world.height=tall-235;
 if(game){art.draw(world,game,idle);syncReader(game)}
}
function renderSound(){
 let path=sound?'M15 7v3h2v4h-2v3h3v-2h1V9h-1V7z M20 4v4h1v8h-1v4h2v-3h1V7h-1V4z':'M15 8h2v2h2V8h2v3h-2v2h2v3h-2v-2h-2v2h-2v-3h2v-2h-2z';
 el('sound').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 8h5V6h3V4h3v16H9v-2H6v-2H1Z '+path+'"/></svg>';
 el('sound').setAttribute('aria-label',sound?'关闭声音':'开启声音');
 el('nightSound').innerHTML=el('sound').innerHTML;lastPaint=-100;
 el('homeSound').setAttribute('aria-label',sound?'关闭声音':'开启声音');
 el('nightSound').setAttribute('aria-label',sound?'关闭声音':'开启声音');
}
function wake(){
 if(!sound)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  audio=audio||new A();if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function tone(hz,len=.08,v=.03,delay=0,shape='triangle',end=hz,pan=0){
 if(!audio||!sound||audio.state!=='running')return;
 let at=audio.currentTime+delay;
 const osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=shape;osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+len);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(v,at+.008);
 gain.gain.exponentialRampToValueAtTime(.0001,at+len);
 osc.connect(gain);
 if(pan&&audio.createStereoPanner){
  const pos=audio.createStereoPanner();pos.pan.value=pan;gain.connect(pos);pos.connect(audio.destination)
 }else gain.connect(audio.destination);
 osc.start(at);osc.stop(at+len+.01)
}
function notify(tag,run){
 if(tag==='cupReady')tone(815,.09,.04,0,'sine',1020);
 if(tag==='delivery'){tone(510,.14,.042);tone(485,.16,.042,.18)}
 if(tag==='wrongExit'){tone(440,.14,.05,.22);tone(294,.22,.05,.36)}
 if(tag==='ball'){
  const dir=run.waves.find(p=>p.type==='child')?.dir||1;
  for(let n=0;n<3;n++)tone(335+n*20,.1,.047,n*.24,'sine',112,dir*(n*.39-.72))
 }
 if(tag==='press'){tone(154,.12,.064,0,'triangle',64);tone(126,.08,.04,.12,'triangle',57)}
 if(tag==='crowd'){tone(122,.14,.07,0,'triangle',54);tone(98,.075,.035,.092,'triangle',67)}
 if(tag==='release'){tone(213,.075,.05,0,'triangle',115);tone(287,.095,.044,.08,'triangle',189)}
 if(tag==='rattle'){tone(660,.055,.03,0,'triangle',370);tone(720,.05,.028,.1,'triangle',430)}
 if(tag==='thud'){tone(160,.22,.11,0,'triangle',44);tone(193,.09,.04,.16,'triangle',70)}
 if(tag==='splash'){
  for(let j=0;j<6;j++)tone(360+j*83,.087,.024,.036*j,'sine',760+j*135)
 }
 if(tag==='skid'){tone(515,.22,.043,0,'triangle',139);tone(198,.085,.03,.22,'triangle',103)}

 if(tag==='wheels'){
  const dir=run.waves.find(p=>p.type==='cross'&&p.state==='peek')?.dir||1;
  // Paired wheels over tile joints, from the side the traveller came from.
  for(let i=0;i<5;i++){
   const pan=dir*(i*.27-.78);
   tone(410,.054,.037,i*.175,'triangle',112,pan);
   tone(635,.036,.023,i*.175+.05,'triangle',210,pan)
  }
 }
 if(tag==='bump')tone(140,.15,.07,0,'triangle',60);
 if(tag==='scold'){
  tone(325,.11,.053,0,'triangle',205);
  tone(405,.18,.046,.09,'triangle',145)
 }
 if(tag==='apology'){
  tone(528,.14,.037,0,'sine',395);
  tone(660,.1,.036,.31,'triangle',710);tone(880,.16,.03,.40,'sine')
 }
 if(tag==='land'){
  tone(155,.24,.105,0,'triangle',42);
  tone(485,.09,.028,.05,'triangle',98);
  tone(219,.09,.025,.11,'sine',85)
 }
 if(tag==='dodge')tone(560,.07,.018,0,'sine',900);
 if(tag==='notice'){tone(660,.16,.05);tone(494,.2,.05,.11)}
 if(tag==='ready')tone(880,.12,.08);
 if(tag==='ticket'){tone(784,.09,.05);tone(1046,.15,.06,.09)}
 if(tag==='scan'){tone(1175,.085,.055,0,'sine');tone(1568,.11,.06,.085,'sine')}
 if(tag==='call'){tone(659,.36,.065);tone(494,.46,.06,.27)}
 if(tag==='gate'){tone(1046,.12,.034,0,'sine');tone(1318,.15,.04,.08)}
 if(['win','lose','hall'].includes(tag)){
  const notes=tag==='win'?[523,659,784,1046,1318]:tag==='lose'?[440,349,294,220]:[392,523,659,784];
  notes.forEach((f,i)=>tone(f,.33,.06,i*.11))
 }
}
// The station bell and caption work on their own. Use a device voice
// only when Mandarin is available offline. Never queue old directions.
const announced=new Set();
let lastCall=-Infinity,utterance=null,readerSince=null;
function silenceCall(){
 if(!utterance)return;
 utterance=null;
 try{window.speechSynthesis.cancel()}catch{}
}
function announce(cue){
 try{
  const synth=window.speechSynthesis;
  const voice=synth?.getVoices().find(v=>v.localService&&/^zh[-_](Hans[-_])?CN$/i.test(v.lang));
  if(!voice||synth.speaking||synth.pending)return;
  const line=new window.SpeechSynthesisUtterance(cue.voice);
  line.voice=voice;line.lang=voice.lang;line.rate=1.12;line.volume=.84;
  line.onend=line.onerror=()=>{if(utterance===line)utterance=null};
  utterance=line;synth.speak(line)
 }catch{utterance=null}
}
function showCue(a,cue){
 const hint=el('hint');
 const late=a.closingSoon,final=late&&STATION.remaining(a.time)<=60;
 hint.classList.toggle('calling',!!cue);
 hint.classList.toggle('lastCall',!!cue&&late);
 hint.setAttribute('data-stop',cue?(final?'最后催检':late?'即将停检':cue.label):'');
 // Only call out a reader when the player is still there after a
 // reasonable tap. An interruption starts the grace period again.
 const waiting=cue&&['scan','id','validate'].includes(cue.id);
 if(!waiting)readerSince=null;
 else if(readerSince===null)readerSince=a.t;
 if(!cue){
  if(mode!=='run'||phone.open||phone.call||a.caught||a.fall||a.outcome||
     a.checkedInAt!=null||a.gate.ready)silenceCall();
  return
 }
 setText(hint,cue.line);
 if(waiting){
  if(a.t-readerSince<1.4)return;
  cue.voice={scan:'轮到你了，快刷码！',id:'快刷身份证！',validate:'快刷证，就差这一步了！'}[cue.id]
 }
 if(announced.has(cue.id))return;
 announced.add(cue.id);
 if(!sound)return;
 if(cue.id==='gate')silenceCall();
 else if(!waiting&&a.t-lastCall<(cue.voice?1.6:2.4))return;
 if(!cue.voice&&(a.focus||late||a.belt||cue.id==='security'))return;
 lastCall=a.t;
 // Gate activation already has its own sound. Reserve the chime for
 // decisions away from the readers and the final approach.
 if(waiting||!a.focus&&!late&&!a.belt&&cue.id!=='hall'&&cue.id!=='train'){
  tone(659,.14,.036,0,'sine');tone(988,.20,.034,.105,'sine')
 }
 if(cue.voice)announce(cue)
}
let lastTread=-1;
function sfx(){
 const a=game,hall=a.stage===3;
 // The joint under the footplate clicks with the belt, even when the
 // runner's shoes have stopped. A braked flight makes no new clicks.
 if(a.onEscalator&&a.gate.motion){
  const step=Math.floor(a.gate.motion[a.ride.lane]/(2*ESC.pitch));
  if(step!==lastTread){
   lastTread=step;
   const pan=a.ride.lane===0?-.3:.3;
   tone(118,.085,.044,0,'triangle',58,pan);
   tone(268,.045,.016,.088,'triangle',105,pan)
  }
 }else lastTread=-1;
 const f=Math.floor(hall?a.stride.phase:(a.z+(a.link?.travelled||0))/34);
 if(f!==foot&&a.speed>46&&(!a.onEscalator||a.ride.walking)){
  const load=hall?a.strideLoad:0;
  tone(f%2?115:132,.047,.021+load*.018,0,'triangle',65);
  if(load>.3)tone(280,.031,.011*load,.012,'triangle',91,f%2?.18:-.18);
  foot=f
 }
 if(a.stage===3){
  let n=Math.floor((a.t-a.hallStart)*4.5);
  if(n!==beat){tone([196,294,392,294,220,330,440,330,174,262,349,262,165,247,330,247][n%16],.155,utterance ? .009 : .026);beat=n}
 }
 if(a.closingSoon&&!a.outcome){
  const interval=Math.ceil(STATION.remaining(a.time)/10);
  if(low<0||interval<=6&&interval!==low){
   if(low<0||interval===6)notify('call');else tone(interval<=3?880:587,.115,.055);
   low=interval
  }
 }
}
function setText(e,t){if(e.textContent!==t)e.textContent=t}
function showEnergy(a){
 const pct=100*a.energy/a.energyMax;
 const state=a.coasting?'coast':a.exhaust?'drained':a.running?'burst':pct<99.99?'charging':'full';
 const touristState=a.tour&&(a.tour.secondWind?'提起劲了':a.tour.state);
 setText(el('energyState'),a.tour?'冲刺体力\n'+touristState:a.work?.reserve?'储备+'+Math.ceil(a.work.reserve):({drained:'恢复中',burst:'冲刺中',coast:'减速中',charging:'蓄力中',full:'冲刺蓄力'})[state]);
 setText(el('charge'),a.tour?Math.round(a.energy)+'/'+a.energyMax:Math.round(pct)+'%');
 if(el('energy').className!==state)el('energy').className=state;
 el('bar').style.width=pct+'%';
 el('cells').setAttribute('aria-valuenow',String(Math.round(pct)));
}
function sprintLabel(a){
 if(a.tour?.break)return [a.tour.place,'提前走无收益'];
 if(a.tour?.route.active)return a.fork?['看路牌',a.tour.route.reading?'确认方向':'选好再走']:['慢行','连廊内禁跑'];
 if(a.work?.call)return ['老板来电','先处理来电'];
 if(a.work?.job){
  const job=a.work.job;
  return [job.action==='now'?'处理中':'回复中',Math.floor(100*job.elapsed/job.total)+'%']
 }
 if(a.work?.coffee?.scene)return ['冲刺',a.work.coffee.wipe?'正在擦咖啡':a.work.coffee.scene==='cup'?'先试喝':'先刷身份证'];
 if(a.work?.joint.jam)return ['箱轮卡住','上提箱子'];
 if(a.tray||a.floorCheck||a.recheck||a.ride?.lift)return ['冲刺',a.tray?(a.profile?'先放行李':'先放背包'):a.floorCheck?'确认楼层':a.recheck?'先看手机':'直梯上行'];
 if(a.fork)return ['冲刺','选路后可用'];
 if(a.needs==='steady')return ['扶梯急停','点车上方'];
 if(a.ride?.pinned)return ['冲刺','前面堵住了'];
 if(a.caught)return ['冲刺',a.caught.encounter.reply!=null?'等一下':a.caught.type==='child'?'被拦住了':'被拉住了'];
 if(a.fall)return ['冲刺',a.fall.age<FALL.rise?'摔倒了':'起身中'];
 if(a.wet)return a.risksSlip?['冲刺','会滑倒！']:['慢行','减速 50%'];
 if(a.slip)return ['冲刺','脚下打滑'];
 if(a.belt||a.ride&&!a.ride.stairs)return ['冲刺',a.belt?(a.tour?'等取行李':a.work?.laptop?'等你取箱':'等你拿包'):a.ride.belt?'安检中':'扶梯上行'];
 if(a.exhaust)return ['冲刺','蓄力中'];
 if(a.focus&&!a.canSprint){
  const g=a.gate;
  if(g.kind==='up')return ['冲刺','准备上楼'];
  if(g.kind==='end')return ['冲刺','检票口'];
  const queue=g.qs[g.single?g.direct:a.lane];
  return ['冲刺',queue.remaining.length?'正在排队':'过闸后可用']
 }
 if(a.inDoor&&!a.holding)return ['按住冲刺','挤得更快'];
 if(a.stage===3&&a.running)return [a.strideLoad<.95?'加速中':'全速跑','松开减速'];
 if(a.running)return ['冲刺中','松开蓄力'];
 if(!a.forward)return [a.holding?'已按住':'按住冲刺','同时按前进'];
 if(a.holding&&a.block)return ['前方受阻','左右滑动'];
 return ['按住冲刺','松开蓄力'];
}
// The signs and the readers own their hit areas. Touching the surrounding
// station cannot move the runner or select the wrong passage.
const reader=el('reader');
function syncReader(a){
 if(cupTouch&&!a.work?.coffee.held)cupTouch=null;
 seenRevision=a.tour?.route.rev;
 for(const side of [-1,1]){
  const button=el(side<0?'forkLeft':'forkRight');
  button.hidden=!a.fork||a.profile?.locked||(a.stage===3&&!a.ticketGate)||phone.open||!!phone.call||mode!=='run'||!!a.outcome;
  if(button.hidden)continue;
  const spot=a.forkSpot(side,world.height);
  button.style.left=spot.left+'px';button.style.top=spot.top+'px';
  button.style.width=spot.w+'px';button.style.height=spot.h+'px';
  button.setAttribute('aria-label',(side<0?'点此向左，':'点此向右，')+spot.name+(a.tour&&spot.detail?'，'+spot.detail:''))
 }
 if(phone.call||mode!=='run'){reader.hidden=true;shownReader=null;return}
 const spot=phone.open?null:art.hotspot(a,world.height);
 if(!spot){reader.hidden=true;shownReader=null;if(movePointer)movePointer.atReader=null;return}
 // A few pixels of thumb wobble shouldn't make a lit reader disappear.
 // A deliberate swipe waiting on a neighbouring queue must stay live.
 if(spot.kind!=='apology'&&movePointer&&!movePointer.atReader&&!a.laneBlocked)movePointer.atReader={target:movePointer.target,lane:a.x};
 if(!shownReader||shownReader.x!==spot.x||shownReader.y!==spot.y||shownReader.kind!==spot.kind||shownReader.name!==spot.name){
  reader.style.left=spot.left+'px';reader.style.top=spot.top+'px';
  reader.style.width=spot.w+'px';reader.style.height=spot.h+'px';
  reader.setAttribute('aria-label',spot.name);
  shownReader=spot;
 }
 reader.hidden=false;
}
function tapReader(){
 if(mode!=='run'||!shownReader||reader.hidden)return;
 const now=art.hotspot(game,world.height);
 if(!now||now.kind!==shownReader.kind||now.x!==shownReader.x||now.y!==shownReader.y)return;
 if(now.kind==='metro'&&!game.profile&&!phone.chats.momReplied){
  // Interrupt this scan only. Ending the call must not validate the exit.
  phone.call='ringing';phone.nextRing=game.t;
  reader.blur();update();return
 }
 if(game.interact(shownReader.kind)){
  if(game.coffeeStart)startClock();
  reader.blur();update()
 }
}
let trayPointer=null,wheelTouch=null,parcelPointer=null;
let cupTouch=null;
function cancelCup(){
 if(cupTouch)game?.work?.coffee?.cancel();
 cupTouch=null
}
function dragCup(e){
 if(Number.isFinite(e.clientY)&&Number.isFinite(cupTouch.y))
  game.work.coffee.move(game,(cupTouch.y-e.clientY)/cupTouch.span)
}
function startParcel(id){
 if(mode!=='run'||reader.hidden||game.needs!=='bag'||!game.work?.parcel.loose)return false;
 if(parcelPointer!==null)return true;
 parcelPointer=id;
 if(id!=='keyboard')reader.setPointerCapture?.(id);
 game.work.holdParcel(true);
 return true
}
function releaseParcel(id,tap){
 if(id!==parcelPointer)return;
 parcelPointer=null;
 const p=game?.work?.parcel;
 if(!p?.held)return;
 const short=p.progress<.36;
 game.work.holdParcel(false);
 if(tap&&short)tapReader()
}
reader.addEventListener('pointerdown',e=>{
 if(e.button>0)return;
 e.preventDefault();
 if(mode==='run'&&!reader.hidden&&(game.needs==='cup'||game.needs==='balance')){
  if(cupTouch||phone.open||phone.call||shownReader?.kind!==game.needs||!game.work.coffee.begin(game))return;
  const scale=(world.getBoundingClientRect().width||360)/360;
  startClock();
  cupTouch={id:e.pointerId,y:e.clientY,span:cupView.distance*scale};
  reader.setPointerCapture?.(e.pointerId);update();return
 }
 if(startParcel(e.pointerId))return;
 if(mode==='run'&&game.needs==='wheel'&&!reader.hidden){
  if(wheelTouch)return;
  wheelTouch={id:e.pointerId,y:e.clientY};
  reader.setPointerCapture?.(e.pointerId);
  game.work.holdWheel(true);return
 }
 if(mode==='run'&&game.tray&&!reader.hidden){
  if(trayPointer!==null)return;
  trayPointer=e.pointerId;reader.setPointerCapture?.(trayPointer);
  game.holdTray(true);return
 }
 tapReader()
});
reader.addEventListener('pointermove',e=>{
 if(mode==='run'&&cupTouch?.id===e.pointerId){dragCup(e);return}
 if(mode!=='run'||wheelTouch?.id!==e.pointerId)return;
 const scale=(world.getBoundingClientRect().width||360)/360;
 if(game.work.pull(game,(wheelTouch.y-e.clientY)/(48*scale))){
  wheelTouch=null;update()
 }
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])reader.addEventListener(event,e=>{
 if(cupTouch?.id===e.pointerId){
  if(event==='pointerup'&&mode==='run'&&!phone.open&&!phone.call){
   dragCup(e);cupTouch=null;game.work.coffee.release(game)
  }else cancelCup();
  update();return
 }
 releaseParcel(e.pointerId,event==='pointerup');
 if(wheelTouch?.id===e.pointerId){wheelTouch=null;game?.work?.holdWheel(false)}
 if(trayPointer===e.pointerId){trayPointer=null;game?.holdTray(false)}
});
reader.onclick=e=>{if(!e?.detail)tapReader()};
// The phone shares the station clock. Opening it never releases a steering
// finger, stops a queue, or taps the scanner behind the phone.
const lookup=el('lookup');
let phone;
function startClock(){
 if(started)return;
 wake();
 started=true;prev=performance.now();acc=0
}
function quickReply(a){
 if(a.tour?.route.active)return a.tour.route.wrong?'绕了点路，还在找出口！':'在连廊里认路呢！';
 if(a.tour?.break)return a.tour.break.kind==='coffee'?'喝杯咖啡提神！':a.tour.break.kind==='seat'?'在歇脚！':'整理下箱子！';
 if(a.fork||a.turn)return a.stage===3?'刚过安检，在看路牌！':'刚出闸，找路呢！';
 if(a.climbing)return '在上楼，快到出站口了！';
 if(a.stage===4&&a.needs==='end')return '到检票口啦！';
 if(a.stage>=3)return '在找 '+a.ticketGate+'，快到了！';
 if(a.stage===2)return a.belt||a.ride?'等拿包呢！':'在过安检啦！';
 if(a.stage===1)return a.detouring?'走岔了，正绕回来！':a.ride?'正上楼呢！':a.bridge?'在连桥上！':'到'+a.city.street+'啦！';
 return a.focus?'在出站口呢！':a.z===0?'刚到'+(a.city.id==='shanghai'?'虹桥':a.city.name)+'！':'刚下地铁！'
}
function togglePhone(sender){
 if(mode!=='run'||phone.call||!game.canUsePhone)return;
 phone.open=!phone.open;
 if(phone.open){
  cancelCup();startClock();
  if(parcelPointer!==null)releaseParcel(parcelPointer,false);
  game.holdTray(false);trayPointer=null;game.checkGate();
  phone.notices.open(game,!!sender);
  phone.chats.select(sender||game.tour?.route.active&&'advisor');phone.rendered=null
 }
 lookup.blur();update()
}
// Secondary touches do not always generate clicks. Accept their pointerdown
// plus keyboard/assistive clicks, ignoring the follow-up physical click.
function phoneTap(id,fn){
 const button=el(id);
 button.addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  e.preventDefault();fn()
 });
 button.onclick=e=>{if(!e?.detail)fn()}
}
phoneTap('lookup',togglePhone);
function takeWay(side){
 if(mode!=='run'||phone.open||phone.call||!game.chooseDirection(side,seenRevision))return;
 el(side<0?'forkLeft':'forkRight').blur();update()
}
phoneTap('forkLeft',()=>takeWay(-1));
phoneTap('forkRight',()=>takeWay(1));
function handleBoss(action){
 const w=game?.work;
 if(mode!=='run'||phone.call!=='work'||!w?.respond(game,w.call,action))return;
 phone.call=null;phone.handledCall=true;
 tone(495,.12,.038,0,'sine',320);
 update()
}
function answerMom(){
 if(phone.call==='work')return handleBoss('reply');
 if(mode!=='run'||phone.call!=='ringing')return;
 phone.call='talking';tone(880,.09,.04);update()
}
function finishMomCall(byText){
 if(phone.call==='work')return handleBoss(byText?'decline':'reply');
 if(mode!=='run'||phone.call!==(byText?'ringing':'talking'))return;
 phone.chats.respondToMomCall(byText);
 phone.call=null;phone.handledCall=true;
 tone(byText?970:495,.12,.038,0,'sine',byText?1320:320);
 update()
}
phoneTap('answerMom',answerMom);
phoneTap('textMom',()=>finishMomCall(true));
phoneTap('finishCall',()=>finishMomCall(false));
function syncCall(a){
 const boss=phone.call==='work',ringing=boss||phone.call==='ringing';
 el('callScreen').hidden=!phone.call;
 el('phoneHome').hidden=!!phone.call;
 if(!phone.call)return;
 el('callScreen').classList.toggle('ringing',ringing);
 setText(el('callStatus'),ringing?'微信语音来电':'微信语音 · 通话中');
 const from=boss?'老板':'妈妈';
 setText(el('callerName'),from);
 el('callerIcon').className='avatar '+(boss?'advisor':'mom');
 el('callScreen').setAttribute('aria-label',from+'的微信语音通话');
 setText(el('callDecline'),boss?'挂断':'挂断并回微信');
 setText(el('callAnswer'),boss?'接听 · '+a.work.cost('reply',a.work.call)+' 秒':'接听');
 el('textMom').setAttribute('aria-label',boss?'挂断老板来电':'挂断并回微信，妈，我在过闸，等会儿回你！');
 if(boss){
  const w=a.work;
  setText(el('callText'),w.call==='first'?'“春节值班表看到了吗？”\n接听后会回复「收到」':w.pending?'还有 '+w.pending+' 条没回，要解释一下。\n接听说明情况，挂断会分心。':'“上车再跟你对一下交接。”\n接听说明情况，挂断会分心。')
 }else setText(el('callText'),ringing?'挂断会自动回复\n「妈，我在过闸，等会儿回你！」':'“怎么一直不回消息呀？\n赶得上车吗？”');
 el('callOptions').hidden=!ringing;
 el('finishCall').hidden=ringing;
 if(mode==='run'&&ringing&&a.t>=phone.nextRing){
  phone.nextRing=a.t+1.45;
  tone(659,.14,.05,0,'sine');tone(880,.16,.05,.11,'sine');
  tone(784,.15,.046,.26,'sine')
 }
}
phoneTap('pocket',()=>{if(phone.open)togglePhone()});
function dismissOffer(){
 if(mode!=='run'||!phone.open||!phone.notices.offer)return;
 phone.notices.offer=null;update()
}
phoneTap('dismiss',dismissOffer);
phoneTap('banner',()=>{
 if(mode!=='run'||el('banner').hidden||phone.open)return;
 if(phone.notices.banner){phone.notices.banner=null;update();return}
 togglePhone(phone.chats.alert.id)
});
for(const id of Object.keys(contacts))phoneTap(id,()=>{
 if(mode!=='run'||!phone.open)return;
 phone.chats.select(id);update()
});
phoneTap('reply',()=>{
 if(mode!=='run'||!phone.open||!phone.chats.send(game.t,quickReply(game)))return;
 tone(850,.12,.038,0,'sine',1350);update()
});
for(const [id,action] of [['workReply','reply'],['workNow','now'],['workLater','later']]){
 phoneTap(id,()=>{
  const w=game?.work;
  if(mode!=='run'||!phone.open||phone.chats.active!=='advisor'||el(id).hidden||el('workActions').hidden||
     !w?.respond(game,phone.topic,action))return;
  phone.open=false;phone.topic=null;update()
 })
}
function showThread(a){
 const chats=phone.chats,thread=chats.current;
 thread.unread=0;
 for(const id of Object.keys(contacts)){
  const badge=el(id+'Count'),count=chats.threads[id].unread;
  badge.hidden=!count;setText(badge,String(count));
  el(id).setAttribute('aria-pressed',String(id===chats.active))
 }
 const log=el('messages');
 const map=!!a.tour&&chats.active==='advisor';
 el('pocketMap').hidden=!map;log.hidden=map;
 if(map){
  phone.topic=null;el('workActions').hidden=el('reply').hidden=true;
  const r=a.tour.route,revision=r.rev+'-'+r.node;
  if(phone.mapRevision!==revision){
   touristScene.map(el('pocketMap'),a);phone.mapRevision=revision
  }
  return
 }
 if(phone.rendered!==thread||phone.lines!==thread.history.length){
  phone.rendered=thread;phone.lines=thread.history.length;
  log.setAttribute('aria-label','微信 · '+chats.labels[chats.active]);
  log.replaceChildren();
  for(const item of thread.history){
   const bubble=document.createElement('div');
   bubble.className=item.mine?'outgoing':'incoming';
   bubble.textContent=item.text;log.appendChild(bubble)
  }
  if(!thread.history.length)setText(log,'还没有新消息');
  log.scrollTop=log.scrollHeight
 }
 const work=chats.active==='advisor'&&a.work;
 phone.topic=work?.request;
 el('workActions').hidden=!phone.topic;
 el('reply').hidden=!!phone.topic;
 if(phone.topic){
  const first=phone.topic==='first';
  setText(el('workReply'),(first?'回复收到 · ':'上车办\n')+work.cost('reply')+' 秒');
  el('workNow').hidden=el('workLater').hidden=first;
  if(!first)setText(el('workNow'),'现在办\n'+work.cost('now')+' 秒');
  return
 }
 const reply=chats.response(quickReply(a));
 el('reply').disabled=!reply;
 setText(el('reply'),work?.pending?'还有 '+work.pending+' 条没回，等老板来电':reply?'回复「'+reply+'」':thread.history.at(-1)?.mine?'已回复':'暂无待回复消息')
}
function syncNotices(a){
 const {chats,notices}=phone;
 const alert=chats.alert,banner=el('banner'),offer=notices.offer;
 const allowed=mode==='run'&&a.canUsePhone&&!phone.open&&!phone.call&&(!a.needs||a.needs==='excuse');
 const important=alert&&(alert.at===0?a.t>=.55&&a.t<2.8:a.t-alert.at<=2.1)&&chats.threads[alert.id].unread;
 // Leave the banner clear for the next incoming chat, even in a short gap.
 const quietGap=notices.banner||!chats.queue.length||chats.queue[0].at-a.t>=1.2;
 if(notices.tick(a,allowed&&!important&&quietGap))tone(635,.11,.025,0,'sine',510);
 const minor=notices.banner;
 banner.hidden=!allowed||(!important&&!minor);
 if(!banner.hidden){
  banner.classList.toggle('minorNotice',!!minor);
  el('senderIcon').className='avatar '+(minor?'notice':alert.id);
  setText(el('sender'),minor?minor.sender:'微信 · '+chats.labels[alert.id]);
  setText(el('preview'),minor?minor.text:alert.text)
 }
 el('offer').hidden=!offer;
 el('journey').classList.toggle('covered',!!offer);
 el('journey').setAttribute('aria-hidden',String(!!offer));
 if(offer){
  el('offer').classList.toggle('burger',offer===notices.offers[1]);
  setText(el('offerShop'),offer[0]);
  setText(el('offerTitle'),offer[1]);
  setText(el('offerNote'),offer[2])
 }
}
function syncPhone(a){
 const available=a.canUsePhone,chats=phone.chats;
 if(a.outcome)phone.call=null;
 else if(a.work?.call&&!phone.call){phone.call='work';phone.nextRing=a.t}
 if(!available||a.recheck)phone.open=false;
 if(!phone.open)phone.notices.offer=null;
 const newWork=chats.syncWork();
 const workBanner=a.work?.request&&chats.alert?.id==='advisor'&&a.t-chats.alert.at<2.1;
 if(mode==='run'&&!a.outcome&&a.checkedInAt==null&&!newWork&&!workBanner&&
    !(a.work&&phone.call)&&chats.tick(a.t,!!phone.call)&&!phone.call){
  tone(980,.1,.036,0,'sine');tone(1340,.17,.036,.12,'sine')
 }
 syncCall(a);
 el('phone').hidden=!phone.open&&!phone.call;
 lookup.hidden=a.checkedInAt!=null;
 lookup.disabled=!available||!!phone.call;
 lookup.setAttribute('aria-expanded',String(phone.open||!!phone.call));
 lookup.classList.toggle('urgent',a.stage>=3&&!a.ticketGate);
 if(phone.open)showThread(a);
 syncNotices(a);
 const unread=chats.unread;
 el('unread').hidden=phone.open||!unread;
 setText(el('unread'),String(unread));
 el('gateNumber').hidden=phone.open||!!phone.call||!a.ticketGate;
 setText(el('gateNumber'),a.ticketGate);
 setText(el('phoneLabel'),phone.call==='work'?'老板来电':phone.call?(phone.call==='ringing'?'妈妈来电':'通话中'):phone.open?'收起手机':a.tour?.route.active?'地图':a.ticketGate?'手机':'手机查票');
 const label=phone.call==='work'?'老板的语音通话':phone.call?'妈妈的语音通话':phone.open?'收起手机':a.tour?.route.active?'打开站内图和车票':a.ticketGate?'打开手机，检票口 '+a.ticketGate:'手机看时间、查票';
 lookup.setAttribute('aria-label',label+(unread?'，'+unread+' 条未读微信':''));
 if(!phone.open)return;
 setText(el('phoneTime'),phone.notices.offer?'':a.clock.clock(a.time));
 el('phoneTime').classList.toggle('urgent',a.closingSoon);
 setText(el('trainNumber'),a.city.train);
 setText(el('phoneGate'),a.ticketGate);
 setText(el('cutoff'),a.clock.clock(0,true));
 setText(el('departure'),a.clock.departure);
 el('railNotice').classList.toggle('urgent',a.closingSoon);
 setText(el('railNotice'),a.closingSoon?'即将停检 · 请尽快到 '+a.ticketGate:a.tour?'末班车 · 站内时间加速流逝':'正在检票 · 请备好身份证')
}
function phoneHint(a){
 if(phone.call==='work')return a.work.call==='first'?'老板来电了，处理后再刷码':'老板来电，挂断会影响认路';
 if(a.work?.job||a.work?.joint.jam)return '';
 if(phone.call==='ringing')return '妈妈来电话了，处理后再刷码';
 if(phone.call==='talking')return '点一下回话，挂断后再刷码';
 if(a.needs==='metro'&&phone.handledCall&&!phone.open&&(a.gate.concourse||a.lane===a.gate.direct))
  return '电话结束了，再点一次闸机刷码';
 if(phone.open){
  if(phone.notices.offer)return '点广告右上角的 × 看时间';
  if(phone.topic)return phone.topic==='first'?'现在回老板，过闸时就不会来电':a.work.finished===1?'两件都办好，老板就不会打来':'先不回，下一次解释要花更久';
  if(a.tour?.route.active&&phone.chats.active==='advisor')return '黄点是当前位置，收起手机再走';
  if(a.tour?.break)return '还在'+a.tour.place+'，可以趁现在看票';
  if(a.fork)return '收起手机，抬头看路牌选方向';
  if(a.needs)return '收起手机，再'+shownAction(a.needs);
  if(a.block)return '前面被挡住了！收起手机看路';
  if(a.focus&&a.gate.kind==='end')return '收起手机，找 '+a.ticketGate+' 检票口';
  return a.forward&&a.speed>0?'还在往前跑，记得看路！':'看手机时也在走表，点收起继续'
 }
 if(!a.canUsePhone||a.needs||a.block||a.wet||a.slip||a.detouring)return '';
 if(a.tour)return '';
 if(a.work){
  if(a.focus&&a.work.request&&!a.speed)return a.work.request==='first'?'趁排队回老板，过闸时免接电话':'排队时能回工作群，队伍照常走';
  return ''
 }
 if(a.focus&&a.gate.kind==='metro'&&(a.gate.concourse||a.lane===a.gate.direct)&&a.gate.qs[a.lane].remaining.length&&a.speed===0&&!phone.chats.momReplied)
  return '趁排队，点手机回妈妈，免得她打来';
 return ''
}
function shownAction(kind){return ({cup:'举杯试喝',balance:'按住身份证',tray:game?.tour?'按住放行李':'按住放包',floor:'确认楼层',excuse:'喊借过',metro:'刷码出站',check:'刷身份证',bag:game?.tour?'取行李':game?.work?'取行李箱':'拿回黄包',laptop:'拿电脑包',wheel:'提箱',end:'刷证检票',steady:'扶一把'})[kind]}
function update(){
 const a=game,wait=!started&&!a.coffeeStart;
 syncPhone(a);
 if(typeof visitorUI!=='undefined')visitorUI.controls(a,mode==='run'&&!a.outcome&&!phone.open&&!phone.call);
 el('time').parentElement.classList.toggle('red',a.closingSoon);
 el('covered').style.width=(100*a.progress)+'%';
 setText(el('time'),a.city.train);
 setText(el('clockLabel'),a.checkedInAt!=null?'检票成功':a.closingSoon?'即将停检':a.tour?'末班车检票':'正在检票');
 setText(el('stage'),a.ticketGate?a.city.dest+' · '+a.ticketGate:'去'+a.city.dest);
 const route=a.tour?.route;
 setText(el('meter'),route?.active?'连廊 · 已走 '+(route.path.length-1)+' 段':a.landmark+' · '+a.left+'米');
 const prompt=a.hint();
 const first=a.inDoor?prompt:
  a.escalatorStart?'按住蓝轨往左，试试这边的扶梯':
  a.rushStart?'按住蓝轨，左右滑开，赶去上楼！':
  a.hallOnly?'按蓝轨起跑，松黄键减速，松蓝轨停':
  a.opening?'按住蓝轨，穿过站台上楼':
  '按住蓝轨下车，看手机也会开始计时';
 const immediate=wait?first:phoneHint(a);
 const cue=mode==='run'&&!immediate?a.journeyCue():null;
 showCue(a,cue);
 if(!cue)setText(el('hint'),immediate||prompt);
 const target=el('opening');
 const asking=a.needs==='excuse'&&!phone.open&&!phone.call;
 const door=a.inDoor&&a.opening.called!=null;
 const seam=a.work?.atJoint(a)&&!a.work.locked;
 target.hidden=!a.precision&&!seam;
 if(seam)target.style.left=((a.work.plateAim-50)*100/260)+'%';
 el('play').classList.toggle('asking',asking);
 const pushing=door&&a.opening.committed;
 el('play').classList.toggle('squeezing',door);
 el('play').classList.toggle('pushing',pushing);
 const twist=a.turnInGap;
 const dir=door&&(twist?-a.doorDir:a.doorDir);
 el('play').classList.toggle('twist',twist);
 el('play').classList.toggle('gapLeft',dir<0);
 if(door){
  if(teachSwipe)el('firstTip').style.setProperty?.('--aim',a.doorDir<0?'30%':'70%');
  if(pushing)teachSwipe=false
 }
 el('firstTip').hidden=!teachSwipe||!door||a.forward||phone.open||mode!=='run';
 if(a.precision)target.style.left=((a.gate.xs[a.gate.direct]-50)*100/260)+'%';
 const direction=door?(dir===1?'右':'左'):'';
 const slide=twist?'往'+direction+'拨':pushing?(a.forward?(a.opening.beat===3?'按住出门':'侧身挤过'):'按住接着挤'):(a.forward?'往':'按住往')+direction+'挤';
 const moveLabel=seam?'滑向绿线':a.stage===3&&a.speed>HALL.jog+8?'松开急停':'左右滑动';
 setText(el('moveLabel'),a.tour?.break?'稍等一下':a.tour?.route.reading?'正在认路':a.work?.locked?(a.work.job?'等发完再走':a.work.call?'先接或挂断':'先提箱子'):a.work?.coffee?.scene?(a.work.coffee.wipe?'正在擦拭':a.work.coffee.scene==='cup'?'安检台前':'检票口前'):a.tray?(a.profile?'放稳行李':'按住放包'):a.floorCheck?'确认楼层':a.ride?.lift?'直梯上行':a.stage>=3&&!a.ticketGate&&(a.fork||a.recheck)?'先查手机':a.fork?'点上方路牌':
  a.caught?(a.caught.encounter.reply==null?'先道歉':'鞠躬中'):a.onEscalator?(a.ride.walking?'向上走':'随梯上行'):door?slide:!a.forward?'按住前进':a.locked?'保持按住':a.precision?'对准绿线':a.focus?'滑动选路':moveLabel);
 el('forward').classList.toggle('choosing',!!a.fork);
 const pos=movePointer&&!a.locked?movePointer.target:a.x;
 const offset=door&&movePointer?.cabin?clamp(movePointer.raw-movePointer.origin,-38,38):0;
 el('thumb').style.left=(door?50+offset*100/260:(pos-50)*100/260)+'%';
 const [label,sub]=asking?['借过！','点一下喊话']:sprintLabel(a);
 setText(el('actLabel'),label);setText(el('actSub'),sub);
 const sprint=el('act'),available=asking||a.sprintButtonActive;
 sprint.classList.toggle('guide',asking);
 sprint.classList.toggle('quiet',!available);
 sprint.setAttribute('aria-disabled',String(!available));
 const resumeTurn=(a.turn||a.tour?.route.segment)&&!a.forward&&!phone.open&&mode==='run';
 el('forward').classList.toggle('guide',resumeTurn||wait&&!a.inDoor||door&&!a.forward);
 showEnergy(a);
 syncReader(a);
 art.draw(world,a,idle)
}
function controlsChanged(){
 const forward=movePointer!==null||heldKeys.has('KeyW')||heldKeys.has('ArrowUp');
 const action=actionPointer!==null||heldKeys.has('Space');
 if(game){
  if(forward&&mode==='run')startClock();
  const wasMoving=game.forward;
  game.setForward(forward);game.setHold(action);
  if(mode==='run'&&wasMoving&&!forward&&game.stride.brake>0){
   tone(510,.095,.028,0,'triangle',155);tone(128,.065,.044,.036,'triangle',57)
  }
 }
 for(const [id,pressed] of [['forward',forward],['act',action]]){
  el(id).classList.toggle('down',pressed);
  el(id).setAttribute('aria-pressed',String(pressed));
 }
}
function release(){
 cancelCup();
 trayPointer=null;game?.holdTray(false);
 if(parcelPointer!==null)releaseParcel(parcelPointer,false);
 wheelTouch=null;game?.work?.holdWheel(false);
 heldKeys.clear();movePointer=null;actionPointer=null;pressAt=0;
 controlsChanged();
 if(game)game.stride.brake=0
}
let lastChallenge=null;
try{
 const saved=localStorage.getItem('hq-last-challenge');
 if(saved!=null&&/^\d{1,10}$/.test(saved)&&Number(saved)<4294967296)lastChallenge=Number(saved)
}catch{}
function freshChallenge(){
 const run=nextChallenge(lastChallenge,notify,limit,new Date().getHours(),selected);
 lastChallenge=run.seed;
 try{localStorage.setItem('hq-last-challenge',String(lastChallenge))}catch{}
 return run
}
function packPage(){
 const p=packing,page=p.page;
 setText(el('packStep'),(p.steps.length+1)+' / 3');
 setText(el('packTitle'),'公司 · 赶往'+selected.name);
 const load=p.gifts?'电脑包 + '+p.gift:'电脑包 + 行李箱';
 setText(el('packLoad'),p.steps.length?load+(p.meal?' · 储备 +10':'')+(p.seconds?' · 晚走 '+p.seconds+' 秒':' · 准点下班'):'上车还得加班，带杯咖啡提神');
 el('officeScene').setAttribute('aria-label',[
  '同事在工位旁递来公司发的'+p.gift+'。桌上有电脑和上车加班要喝的咖啡。',
  '电脑已装包，同事递来一份热盒饭。',
  '同事挥手道别，老板发来春节值班表。'
 ][p.steps.length]);
 for(const [id,value] of Object.entries({speaker:page.speaker,quote:page.text,yesText:page.yes,noText:page.no,benefit:page.benefit,cost:page.cost})){
  setText(el(id),value)
 }
 if(typeof officeView!=='undefined')officeView.paint(el('officeScene'),p,anim)
}
function beginPacking(){
 silenceCall();release();game=null;mode='packing';
 packing=new Packing(selected);
 for(const id of ['cover','play','sleep'])el(id).hidden=true;
 el('packing').hidden=false;packPage()
}
function choosePack(yes,e){
 // The two choices keep their position across pages. Ignore a double tap
 // so that it cannot accept the next offer before its text is visible.
 if(mode!=='packing'||e?.detail>1||!packing.choose(packing.steps.length,yes))return;
 wake();tone(yes?730:520,.065,.028);
 if(packing.ready)start(false,false,packing);
 else packPage()
}
el('packBack').onclick=title;
el('packYes').onclick=e=>choosePack(true,e);
el('packNo').onclick=e=>choosePack(false,e);
let trip=null,nightT=0,ringAt=0,albumId='',seenRevision=-1;
function beginTrip(){
 silenceCall();release();game=null;mode='outing';
 trip=new NightTrip(selected);nightT=0;prev=performance.now();lastPaint=-100;
 setText(el('alight'),startsInCar()?'到站了，挤下车！':'到站了，下车！');
 for(const id of ['cover','play','sleep','packing','album'])el(id).hidden=true;
 el('outing').hidden=false;visitorUI.page(trip,nightT)
}
function tripAction(action){
 if(mode!=='outing'||trip.paused||document.hidden)return;
 if(action==='alight'){
  if(trip.ready)start(false,false,null,trip);
  return
 }
 if(!trip.act(action))return;
 wake();prev=performance.now();
 if(action==='shutter'){
  trip.capturedAt=nightT;
  tone(155,.05,.04,0,'square',55);tone(460,.045,.02,.07,'triangle',165)
 }else tone(action==='wake'?985:648,.09,.028);
 visitorUI.page(trip,nightT)
}
function nightHold(paused){
 if(mode!=='outing'||!trip.moving||trip.paused===paused||(!paused&&document.hidden))return;
 trip.paused=paused;prev=performance.now();
 if(!paused){wake();ringAt=0}
 visitorUI.page(trip,nightT)
}
function advanceNight(ts,dt){
 if(document.hidden||dt>1.3){nightHold(true);return}
 if(trip.paused)return;
 const before=trip.phase;
 nightT+=dt;trip.tick(dt);
 if(trip.phase==='ring'&&trip.age>=ringAt){
  tone(1040,.1,.047,0,'sine');tone(1340,.11,.041,.14,'sine');
  ringAt=trip.age+.39
 }
 // A shutter records the exact last painted position. Timed phases
 // update on every animation frame, including a slow mobile display.
 if(before!==trip.phase)visitorUI.page(trip,nightT);
 else if(trip.moving||ts-lastPaint>=42)visitorUI.paint(trip,nightT);
 else return;
 lastPaint=ts
}
for(const [id,action]of [['stayAwake','watch'],['takeNap','sleep'],['turnBack','return'],['alight','alight'],
  ['alarm3',3],['alarm2',2],['alarm1',1]]){
 el(id).onclick=e=>{if(!(e?.detail>1)&&!el(id).hidden)tripAction(action)}
}
phoneTap('shutter',()=>tripAction('shutter'));
phoneTap('wakeUp',()=>tripAction('wake'));
el('nightBack').onclick=()=>trip?.phase==='alarm'?tripAction('back'):title();
el('nightPause').onclick=()=>nightHold(true);
el('nightResume').onclick=()=>nightHold(false);
function pickPhoto(id){
 albumId=id;visitorUI.album(id,pickPhoto)
}
function flipBook(by){
 const ids=Object.keys(CITIES);
 pickPhoto(ids[(ids.indexOf(albumId)+by+ids.length)%ids.length])
}
let albumOrigin='menu';
function openAlbum(){
 if(!tourist||mode!=='menu'&&(mode!=='result'||el('resultPhoto').hidden))return;
 albumOrigin=mode;
 setText(el('albumBack'),mode==='result'?'‹ 结算':'‹ 选站');
 mode='album';el('cover').hidden=true;el('album').hidden=false;
 pickPhoto(visitorUI.stamps.has(selected.id)?selected.id:visitorUI.stamps.keys().next().value||selected.id)
}
function closeAlbum(){
 if(mode!=='album')return;
 if(albumOrigin==='menu'){title();return}
 el('album').hidden=true;el('cover').hidden=false;
 mode='result';lastPaint=-100
}
el('resultPhoto').onclick=el('albumOpen').onclick=openAlbum;
el('albumBack').onclick=closeAlbum;
el('albumPrev').onclick=()=>flipBook(-1);
el('albumNext').onclick=()=>flipBook(1);
function studyRoute(method){
 if(mode!=='run'||phone.open||el('wayHelp').hidden||!game.tour)return;
 if(game.tour.route.read(game,method,seenRevision))update()
}
phoneTap('routeAsk',()=>studyRoute('ask'));
phoneTap('routeSign',()=>studyRoute('sign'));
function optionalStop(){
 if(mode!=='run'||phone.open||el('stopHere').hidden||!game.tour)return;
 const v=game.tour;
 if(v.break?v.leave(game):v.begin(game,v.available(game)))update()
}
phoneTap('stopHere',optionalStop);
function nightKeys(e){
 const code=e.code;
 if(mode==='album'){
  if(code==='Escape')closeAlbum();
  else if(code==='ArrowLeft'||code==='ArrowRight')flipBook(code==='ArrowLeft'?-1:1);
  else return;
  e.preventDefault();return
 }
 if(code==='Escape'||code==='KeyP'){
  if(trip.moving)nightHold(!trip.paused);
  else if(trip.phase==='alarm')tripAction('back');
  else title()
 }else if(code==='Space'||code==='Enter'){
  if(trip.paused)nightHold(false);
  else if(trip.phase==='photo')tripAction('shutter');
  else if(trip.phase==='ring')tripAction('wake');
  else if(trip.phase==='missed')tripAction('return');
  else if(trip.ready)tripAction('alight');
  else if(trip.phase!=='nap')return
 }else if(['Digit1','Digit2','Digit3'].includes(code)){
  const n=Number(code.slice(-1));
  if(trip.phase==='alarm')tripAction(n);
  else if(trip.phase==='bench'&&n<3)tripAction(n===1?'watch':'sleep')
 }else return;
 e.preventDefault()
}
const studentNotes=el('pauseNotes').innerHTML;
function start(hallOnly=game?.hallOnly,rushStart=game?.rushStart,packed=null,outing=null){
 if(mode==='welcome')return;
 if(mode==='home'||mode==='menu'){
  if(!launchingLink)rememberTrip();
  el('home').hidden=true
 }
 if(tourist&&!outing){beginTrip();return}
 el('outing').hidden=true;trip=null;
 const preview=worker&&(game?.workerPreview||(launchingLink&&workerScene));
 if(preview){
  packed=new Packing(selected);
  [true,false,true].forEach((answer,i)=>packed.choose(i,answer))
 }
 if(worker&&!packed){beginPacking();return}
 el('packing').hidden=true;packing=null;
 silenceCall();announced.clear();lastCall=-Infinity;
 if(!hallOnly&&!rushStart)wake();
 release();game=freshChallenge();
 if(hallOnly){
  // Direct practice link. Use the same movement, crowd, ticket and reader
  // as a full run, without mixing the two sets of best times.
  game.hallOnly=true;game.limit=21;
  game.stage=game.next=3;game.z=2820;
  game.waves=game.waves.filter(p=>p.part===3);
 }
 const legacy=legacyRoute();
 if(!legacy||rushStart)
  game.crowdedRoute(rushStart?(entry==='escalator'?'escalator':'rush'):hallOnly?'hall':'full',selected.id);
 if(worker)new Workday(game,packed||new Packing(selected),STATION.rate,limit!==LIMIT);
 if(preview){
  game.workerPreview=preview;
  if(preview!=='door')game.startAtCounter(preview==='ticket')
 }
 if(tourist)new Tourist(game,outing||new NightTrip(selected),STATION.rate,limit!==LIMIT);
 el('play').classList.toggle('tourist',tourist);
 game.perspective=!legacy;
 el('track').querySelectorAll?.('i').forEach((mark,i)=>{
  mark.style.left=Math.min(99,100*game.progressAt(game.gates[i].z))+'%'
 });
 el('play').classList.toggle('worker',worker);
 el('world').setAttribute('aria-label',(tourist?'戴渔夫帽、拉薄荷绿小箱的游客':worker?'端着咖啡、挎电脑包、拉橙色行李箱的打工人':'戴鸭舌帽、背黄包的大学生')+'是你。用下方蓝色滑轨移动。');
 el('pauseNotes').innerHTML=tourist?'按住蓝轨前进，左右滑开障碍。出闸后看牌或问站务，点通道牌，再按住前进。<br>手机里有时间、车票和站内图。休息也会走表。':worker?'按住蓝轨前进，左右滑动转向。安检先刷证，再轻轻上滑举杯喝一口。先取电脑包，再取箱子。<br>卡轮时向上提箱。检票时按住身份证，指针进绿区再松手。':studentNotes;
 if(typeof paintDepartures==='function'){
  setText(el('phoneOrigin'),game.city.name);setText(el('phoneDest'),game.city.dest)
 }
 phone={open:false,call:null,handledCall:false,chats:new RunChats(seeded(game.seed^0x31415926),game.limit,game.city,game.work,game.tour),
  notices:new RunNotices(seeded(game.seed^0x6821a23f),game.city,game.work,game.tour)};
 setText(el('friendName'),phone.chats.labels.friend);
 setText(el('advisorName'),phone.chats.labels.advisor);
 el('workActions').hidden=true;el('reply').hidden=false;
 el('messages').replaceChildren();
 for(const id of ['phoneGate','phoneTime','reply','railNotice','sender','preview'])setText(el(id),'');
 teachSwipe=needsTip&&game.inDoor;
 if(needsTip&&!preview)saveGuide(game.inDoor?'done':'pending');
 started=false;mode='run';prev=performance.now();acc=idle=0;
 el('cover').hidden=true;el('play').hidden=false;el('sleep').hidden=true;
 beat=foot=low=-1;notify('gate');update();el('go').blur()
}
function pause(){
 if(mode==='outing'){nightHold(true);return}
 if(mode!=='run')return;
 mode='paused';phone.open=false;release();update();el('sleep').hidden=false
}
function restoreSprites(){
 if(typeof person!=='undefined')person.resetCache();
 if(typeof drawCarRider!=='undefined')drawCarRider.resetCache()
}
function resume(){
 if(mode!=='paused'||document.hidden)return;
 // Backgrounded mobile tabs can discard the offscreen sprite canvases.
 restoreSprites();
 wake();release();prev=performance.now();acc=0;mode='run';el('sleep').hidden=true;update()
}
function showPeriod(){
 const slot=streetPeriod(new Date().getHours());
 const period=(tourist&&({morning:'只开一个出口 · 对准绿线',lunch:'小心停下来问路的旅客'})[slot])||streetInfo[slot];
 const taste=worker?HOME_TASTES[selected.id]:'';
 setText(el('street'),tourist?period:worker?period+'　'+taste+' · 特产 '+delivered.size+'/6':'本机时段  ·  '+period)
}
function showMenuControls(){
 showPeriod();
 el('studentRole').setAttribute('aria-pressed',String(!worker&&!tourist));
 el('touristRole').setAttribute('aria-pressed',String(tourist));
 el('workerRole').setAttribute('aria-pressed',String(worker));
 const normal=limit===LIMIT;
 setText(el('go'),tourist?'赶末班车':worker?'从公司出发':'去赶车');
 setText(el('level'),normal?'普通模式':'压线模式');
 el('level').setAttribute('aria-label',normal?'普通模式，切换到压线模式':'压线模式，切换到普通模式');
 setText(el('introText'),legacyRoute()?'下地铁了，别错过检票！':selected.hint);
 if(typeof paintDepartures==='function')paintDepartures(selected,cleared(),worker?delivered:null);
 if(typeof visitorUI!=='undefined')visitorUI.menu(selected,tourist,el('street').textContent);
 if(worker)setText(el('introText'),({
  shanghai:'带着特产跑长廊，箱轮别卡进地缝',
  beijing:'看绿标挑快队，安检后别忘了电脑包',
  guangzhou:'拉箱上楼费力，走连桥还是抄近路？',
  hangzhou:'趁排队回老板，取箱后看票选连廊',
  wuhan:'赶直梯还是提箱上楼？别走错层',
  zhengzhou:'接完电话别忘了核对检票口的数字'
 })[selected.id])
}
function switchRole(next,visitor=false){
 if(mode!=='menu'||next===worker&&tourist===visitor)return;
 tourist=visitor;
 worker=next;lastPaint=-100;showMenuControls();
 if(sound&&audio)tone(next?585:740,.08,.03)
}
el('touristRole').onclick=()=>switchRole(false,true);
el('workerRole').onclick=()=>switchRole(true);
el('studentRole').onclick=()=>switchRole(false);
for(const city of Object.values(CITIES)){
 const button=el('station-'+city.id);
 if(button)button.onclick=()=>{
  selected=city;showMenuControls();lastPaint=-100;
  if(sound&&audio)tone(760,.06,.02)
 }
}
function title(){
 el('outing').hidden=el('album').hidden=true;trip=null;
 el('packing').hidden=true;packing=null;lastPaint=-100;
 showMenuControls();
 release();mode='menu';game=null;
 el('home').hidden=true;el('toHome').hidden=false;
 el('name').hidden=false;el('intro').hidden=false;el('cover').hidden=false;
 el('endcard').hidden=true;el('sleep').hidden=true;el('play').hidden=true
}
function result(){
 phone.open=false;el('phone').hidden=true;release();
 mode='result';finishAt=anim;el('toHome').hidden=true;
 el('name').hidden=true;el('cover').hidden=false;el('play').hidden=true;
 el('endcard').hidden=false;el('intro').hidden=true;
 const win=game.outcome==='win',k=tourist?'tourist-run-'+game.city.id+'-'+limit:worker?'worker-run-'+game.city.id+'-'+limit:game.escalatorStart?'hq-belt-preview-v1':game.rushStart?'hq-rush-v1':game.hallOnly?(game.crowded?'hq-hall-v2':'hq-hall-v1'):
  (game.opening?'hq-run-v7-':game.crowded?'hq-run-v6-':'hq-run-v5-')+limit+(game.city.end?'-'+game.city.id:'');
 el('resultPhoto').hidden=!(win&&game.tour?.trip.photo);
 if(win&&!game.hallOnly&&!game.rushStart&&!game.workerPreview){
  const stops=cleared();
  stops.add(game.city.id);
  if(tourist)visitorUI.save(game.tour.trip);
  try{localStorage.setItem(tourist?'tourist-cleared':worker?'worker-cleared':'student-cleared',JSON.stringify([...stops]))}catch{}
  if(game.work?.gift){
   delivered.add(game.city.id);
   try{localStorage.setItem('worker-gifts',JSON.stringify([...delivered]))}catch{}
  }
 }
 let best=0;
 if(!game.workerPreview)try{best=Number(localStorage.getItem(k))}catch{}
 if(!(best>0&&best<game.limit))best=0;
 if(win&&!game.workerPreview&&(!best||game.elapsed<best)){
  best=game.elapsed;
  try{localStorage.setItem(k,String(best))}catch{}
 }
 setText(el('best'),game.workerPreview?(game.workerPreview==='door'?'车门':'咖啡')+'试玩 · 不计成绩':best?'最早检票 '+game.clock.clock(game.limit-best):game.clock.departure+' 开车');
 setText(el('finishTitle'),win?'赶上了！':game.clock.clock(0,true)+' 已停检');
 const title=win?game.clock.clock(game.time)+' 通过 '+game.ticketGate:game.tour?.route.active?'还在换乘连廊里…':['end','balance'].includes(game.missedAction)?'就差最后一次刷证！':'还差 '+game.left+' 米…';
 setText(el('score'),title);
 const idle=game.events.find(r=>r.name==='check');
 const w=game.work;
 const v=game.tour,m=v?.route;
 const tips=m?.active?(m.segment?.blocked?'推车挡在路中央。按着蓝色滑轨，滑到最左或最右再通过。':'看指示牌或问站务，点通道牌，再按住前进。经过的路会留在手机里。'):
  v?.break?'停下休息也会走表。检票快结束时，点休息按钮提前走。':
  v&&game.belt?'箱子和包还在传送带上，等两件都出来，点「取行李」。':
  v&&game.tray?'按住把箱子和背包放稳，再前进到出口取行李。':
  v?.trip.missed?'睡过站，折返多花了 1 分 20 秒。试试提前三站设闹钟。':
  m?.wrong?'连廊里走错了 '+m.wrong+' 次。下次先看牌，找绿色的「铁路出发」。':
  v?.carrying?'箱轮歪了，拖着跑好费劲。下次试试停下来扶正，或走扶梯。':
  w?.coffee.scene==='cup'?(w.coffee.wipe?'甩太猛，咖啡洒了。轻轻上滑就能喝。':'安检刷证后，把杯子往上提一点，喝一口就能走。'):
  w?.coffee.wipe?'咖啡洒了，擦干净也要花时间。下次看到绿色再松手。':
  w?.coffee.scene==='balance'?'按住身份证，等指针回到绿色再松手刷证。':
  w?.call?'老板来电了。接听需要时间，挂断会让你分心。排队时回工作群能减少催问。':
  w?.job?'工作还没处理完就停检了。下次试试趁排队回复「上车办」。':
  w?.joint.jam?'卡住时按住箱子往上提。下次提前松开冲刺，或走绿板。':
  w&&game.belt?'电脑包和行李箱都得取走。先点亮起的电脑包，再取箱。':
  game.inDoor?'点「借过！」后按住蓝键。左右拨动，钻过三排人。手指不用回到正中。':
  game.tray?'刷证后按住放包，等进度条填满，再往前走拿包。':
  game.floorCheck?'上楼后点一下 2F 出发牌，确认楼层再去安检。':
  game.recheck?'数字和字母都要看清。走错后再点手机核对检票口。':
  game.fork?.prompt?'在路口停下时，'+game.fork.prompt+'，再点对应路牌。':
  game.fork?'出闸后点「铁路出发」的路牌，就能走进商业街。':
  game.missedAction==='steady'?'婴儿车歪了，点车上方的「扶一把」能更快通行。':
  game.caught?.encounter.jostle?'撞到老人了！点「对不起！」，等松手后再绕开。':
  game.caught?.type==='child'?'看到球滚出来，先停一下，等孩子跑过去。撞到人要记得道歉。':
  game.caught?'看到一家三口牵手，松开冲刺，提前从旁边绕开。撞到了就点「对不起！」。':
  game.stage>=3&&!game.ticketGate?(game.hallOnly?'起跑前点「手机查票」，记住检票口再冲。':'下次趁排队点「手机查票」，提前记下检票口。'):
  game.belt?'黄包还在传送带上！到跟前点一下黄包。':
  game.stage===4?game.ticketGate+' 的灯刚刚熄了。到正确的闸机前，点亮起的读卡器刷证。':
  game.missedAction?'轮到你时，点闸机上亮起的读卡器就能通过。':
  game.block||game.stuck>4?'人群里堵了 '+STATION.duration(game.stuck)+'。看到有人停下，提前往旁边绕。':
  game.hallOnly?'直路上按住冲刺。有人横穿时，松开前进急停，等箱子过去再起跑。':
  idle?.wait>2?'安检队里等了 '+STATION.duration(idle.wait)+'。大箱子过检慢，看看背包多的那队。':'下次把冲刺留给安检后的长廊。';
 const homeLine=w?.gift?'“妈，我和'+w.gift+'都上车啦！”':'“妈，我上车啦！给我留碗饭！”';
 const officeLine=w?.coffee.spills?'还剩半杯，够撑到改完表了。':w?.finished===2?'工作群终于安静了。':w?.ignored?'刚坐下，老板又发来一条语音。':'摊开电脑，咖啡还热着。';
 const visitorLine=!v?'':v.trip.photo?'车门关上，翻到刚才拍的「'+v.trip.info.view+'」。还好没睡，带回来一张夜景。':
  v.trip.missed?'坐过一站，跑回两条腿。总算赶上末班车了。这次闹钟定到终点。':
  m.wrong?'连廊里绕了 '+m.wrong+' 次。刚找好座位，旅伴就发来消息，「你还在找出口吗？」':
  v.trip.asleep?'靠窗坐下，刚给妈妈发完「赶上了」，眼睛就又闭上了。':'没拍到夜景，还好赶上了末班车。下次等取景框变绿，再按快门。';
 setText(el('quip'),win&&v?visitorLine:win&&worker?officeLine+homeLine:win?(phone.chats.threads.mom.replied?'刚坐下就给妈妈报了平安。「赶上啦！下次我一定早点出门。」':game.time<2?'刚坐稳，妈妈的消息就来了。「赶上没？」你喘着气回了三个字。「稳得很。」':STATION.departure+'，车开了。你给妈妈回了条消息，「上车啦，到'+(game.city.end?game.city.dest:'杭州')+'再给你打电话。」'):tips);
 const st=el('stats');st.replaceChildren();
 const officeStats=worker?['受阻 '+game.bump+' 次','来电 '+w.calls+' 次',w.gift&&win?'特产 '+delivered.size+' / 6':w.finished?'办妥 '+w.finished+' 件':'回复 '+STATION.duration(w.spent)]:null;
 const touristStats=v?['走错 '+m.wrong+' 次','问路 '+m.asks+' 次',v.trip.photo&&win?'夜景 '+visitorUI.stamps.size+' / 6':v.trip.missed?'坐过 1 站':'疲劳 '+Math.round(v.fatigue)]:null;
 for(const val of touristStats||officeStats||['受阻 '+game.bump+' 次',game.hallOnly?'长廊试跑':'排队 '+STATION.duration(game.wait),game.bridge?'走了连桥':game.link?'绕路 '+Math.ceil((game.detourDistance+(game.detouring?game.link.travelled:0))/12)+' 米':game.crowded?null:'险过 '+game.near+' 次']){
  if(!val)continue;
  const e=document.createElement('span');e.textContent=val;st.appendChild(e)
 }
 art.scene(poster,0,game.outcome,game.ticketGate,game.city,game.work,game.tour)
}
// Only the blue rail starts movement. Its full travel maps to the playable
// width. There is no second touch mapping on the scrolling illustration.
const pad=el('forward');
function aimRail(){
 if(phone.call)return;
 // Do not carry a stationary thumb's lateral shove onto the platform.
 if(movePointer.cabin&&!game.inDoor){
  movePointer.neutral=movePointer.raw;
  movePointer.cabin=false;movePointer.target=180
 }
 const {target,atReader}=movePointer;
 const anchored=atReader&&Math.abs(target-atReader.target)<18;
 if(!anchored)movePointer.atReader=null;
 game.place(anchored?atReader.lane:target)
}
function steer(e){
 const p=movePointer;
 if(!p||e.pointerId!==p.id||mode!=='run'||phone.call)return;
 const track=el('rail').getBoundingClientRect();
 const raw=50+(e.clientX-track.left)*260/track.width;
 const previous=p.target;
 p.target=clamp(raw,50,310);
 if(game.inDoor){
  // A turn is measured from the thumb's last extreme, not the midpoint
  // of the control. A small reversal can be prepared while still passing
  // a passenger. Holding at the edge never synthesises another turn.
  if(!p.cabin){
   p.cabin=true;p.extreme=p.origin=raw;
   p.side=game.opening.committed?game.doorDir:Math.abs(raw-180)>=22?Math.sign(raw-180):0
  }
  const delta=raw-p.extreme;
  if(Math.abs(delta)>=18){
   p.side=Math.sign(delta);p.extreme=raw
  }else if(delta*p.side>0)p.extreme=raw;
  p.target=180+p.side*48
 }else if(p.cabin||p.neutral!=null){
  p.neutral??=p.raw;
  p.cabin=false;
  // Respond to a turn even when the finger started at the far edge.
  // Blend back into normal steering without snapping to the old shove.
  const shift=raw-p.neutral,travel=Math.max(0,Math.abs(shift)-10);
  const turn=Math.sign(shift),lane=(p.target-180)*turn;
  const steer=clamp(lane,Math.min(40,travel*.55),travel*1.8);
  p.target=180+turn*steer;
  if(travel&&steer===lane)p.neutral=null
 }
 p.raw=raw;
 if(game.ride?.pinned){
  // A swipe on a packed escalator turns the shoulders, never the feet.
  const from=p.lastLook??previous;
  if(Math.abs(p.target-from)>15){
   game.ride.look=Math.sign(p.target-from);
   game.ride.lookUntil=game.t+.85;p.lastLook=p.target
  }else if(p.lastLook==null)p.lastLook=previous
 }
 if(!game.locked)aimRail();
}
pad.addEventListener('pointerdown',e=>{
 if(mode!=='run'||movePointer!==null||e.button>0)return;
 if(game.fork&&!phone.open)game.fork.remind=true;
 e.preventDefault();pad.setPointerCapture(e.pointerId);
 movePointer={id:e.pointerId,target:game.x};
 controlsChanged();steer(e)
});
pad.addEventListener('pointermove',steer);
for(const evt of ['pointerup','pointercancel','lostpointercapture']){
 pad.addEventListener(evt,e=>{
  if(movePointer?.id!==e.pointerId)return;
  movePointer=null;controlsChanged()
 })
}
function callOut(){
 if(mode!=='run'||game.needs!=='excuse'||phone.open||phone.call)return;
 startClock();game.interact('excuse');update()
}
el('act').addEventListener('pointerdown',e=>{
 // The first tap is a call, never a held sprint. Lift and press again
 // to boost. The blue rail alone is enough to get through the carriage.
 if(mode==='run'&&game.needs==='excuse'){
  if(e.button>0)return;
  e.preventDefault();callOut();return
 }
 if(mode==='run'&&game.fork&&!phone.open)game.fork.remind=true;
 if(mode!=='run'||actionPointer!==null||e.button>0||!game.sprintButtonActive)return;
 e.preventDefault();el('act').setPointerCapture(e.pointerId);
 actionPointer=e.pointerId;controlsChanged()
});
for(const evt of ['pointerup','pointercancel','lostpointercapture']){
 el('act').addEventListener(evt,e=>{
  if(actionPointer!==e.pointerId)return;
  actionPointer=null;controlsChanged()
 })
}
function onKey(e){
 const code=e.code,down=e.type==='keydown';
 if(mode==='welcome'){
  if(['Enter','Escape','Space'].includes(code)){
   e.preventDefault();if(down&&!e.repeat)dismissWelcome()
  }
  return
 }
 if(!down&&code==='KeyE')releaseParcel('keyboard',true);
 if(!down&&code==='KeyE')game?.work?.holdWheel(false);
 if(!down&&code==='KeyE'&&game?.tray)game.holdTray(false);
 if(down&&!e.repeat){
  if(mode==='outing'||mode==='album'){nightKeys(e);return}
  if(mode==='run'&&game.tour&&(code==='KeyF'||code==='KeyG')){
   e.preventDefault();studyRoute(code==='KeyF'?'sign':'ask');return
  }
  if(mode==='run'&&game.fork&&['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){
   e.preventDefault();takeWay(code==='KeyA'||code==='ArrowLeft'?-1:1);return
  }
  if(mode==='run'&&phone.call&&(code==='Digit1'||code==='Digit2')){
   e.preventDefault();
   if(code==='Digit2')finishMomCall(true);
   else if(phone.call==='ringing'||phone.call==='work')answerMom();
   else finishMomCall(false);
   return
  }
  if(code==='Escape'&&mode==='menu'){e.preventDefault();returnHome();return}
  if(code==='Escape'&&mode==='packing'){e.preventDefault();title();return}
  if(code==='Escape'&&mode==='run'&&phone.notices.offer){e.preventDefault();dismissOffer();return}
  if(code==='Escape'||code==='KeyP'){mode==='paused'?resume():pause();return}
  if(code==='Enter'&&document.activeElement?.tagName!=='BUTTON'){
   if(mode==='home'||mode==='menu'||mode==='result')start();else if(mode==='paused')resume();return
  }
  if(code==='KeyQ'&&mode==='run'){e.preventDefault();togglePhone();return}
  if(code==='KeyE'&&mode==='run'){
   e.preventDefault();
   if(game.tour&&!el('stopHere').hidden){optionalStop();return}
   if(game.needs==='excuse'){callOut();return}
   if(startParcel('keyboard'))return;
   if(game.needs==='wheel'&&!reader.hidden)game.work.holdWheel(true);
   else if(game.tray&&!reader.hidden)game.holdTray(true);
   else tapReader();
   return
  }
  if(code==='KeyR'&&game){start();return}
 }
 if(mode==='run'&&code==='Space'&&down&&!game.sprintButtonActive){e.preventDefault();return}
 if(mode!=='run'||!['KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','KeyW','Space'].includes(code))return;
 e.preventDefault();if(e.repeat)return;
 const old=heldAxis();
 if(down)heldKeys.add(code);else heldKeys.delete(code);
 const axis=heldAxis();
 if(axis&&old!==axis&&!phone.call){game.step(axis);pressAt=game.t}
 controlsChanged()
}
window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKey);
window.addEventListener('blur',pause);
window.addEventListener('pagehide',pause);
document.addEventListener('freeze',pause);
function restoreHome(){
 if(mode==='home'){frontScene.reset();showHome();return}
 if(typeof cityNight!=='undefined'&&tourist){
  cityNight.reset();lastPaint=-100;
  if(mode==='outing')visitorUI.page(trip,nightT);
  if(mode==='album')pickPhoto(albumId)
 }
 if(mode==='packing'&&typeof officeView!=='undefined'){
  officeView.reset();packPage()
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else restoreHome()});
el('nightScene').addEventListener('contextlost',pause);
el('nightScene').addEventListener('contextrestored',restoreHome);
el('souvenir').addEventListener('contextrestored',restoreHome);
el('frontArt').addEventListener('contextrestored',restoreHome);
el('officeScene').addEventListener('contextrestored',restoreHome);
world.addEventListener('contextlost',pause);
world.addEventListener('contextrestored',()=>{
 restoreSprites();
 if(mode==='paused'||mode==='run')update()
});
el('go').onclick=()=>start();
el('backHome').onclick=title;
el('again').onclick=el('retry').onclick=()=>start();
el('pause').onclick=pause;el('resume').onclick=resume;el('menu').onclick=title;
el('sound').onclick=el('homeSound').onclick=el('nightSound').onclick=()=>{sound=!sound;if(sound){wake();tone(800)}else silenceCall();renderSound()};
el('level').onclick=()=>{
 limit=limit===LIMIT?45:LIMIT;showMenuControls()
};
el('threshold').style.left=SPRINT.unlock+'%';
function showHome(){
 mode='home';lastPaint=-100;
 el('cover').hidden=el('play').hidden=el('welcome').hidden=true;
 el('home').hidden=false;
 const name=tourist?'游客':worker?'打工人':'大学生';
 setText(el('homeFrom'),selected.name);setText(el('homeTo'),selected.dest);setText(el('homeCode'),selected.train);
 setText(el('homeRoleText'),name);setText(el('homeLevelText'),limit===LIMIT?'普通模式':'压线模式');
 setText(el('homeGo'),DEPART_LABELS[activeRole()]);
 el('homeRole').setAttribute('aria-label','切换角色，当前是'+name);
 el('homeLevel').setAttribute('aria-label','切换难度，当前是'+el('homeLevelText').textContent);
 el('chooseTrip').setAttribute('aria-label',selected.name+'到'+selected.dest+'，'+selected.train+'，换站');
 showMenuControls()
}
function returnHome(){
 if(mode!=='menu')return;
 rememberTrip();showHome()
}
el('toHome').onclick=returnHome;
el('chooseTrip').onclick=()=>{if(mode==='home')title()};
el('homeGo').onclick=()=>{if(mode==='home')start(false,false)};
el('homeRole').onclick=()=>{
 if(mode!=='home')return;
 const prevRole=activeRole();
 worker=prevRole==='student';tourist=prevRole==='worker';
 rememberTrip();showHome()
};
el('homeLevel').onclick=()=>{
 if(mode!=='home')return;
 limit=limit===LIMIT?45:LIMIT;rememberTrip();showHome()
};
function frame(ts){
 // A queued frame can predate resume(). Never rewind the simulation clock.
 let elapsed=Math.max(0,(ts-prev)/1000);prev=Math.max(ts,prev);anim+=Math.min(.1,elapsed);
 if(mode==='run'){
  if(document.hidden){pause()}
  else if(!started){idle+=Math.min(.1,elapsed);update()}
  else if(elapsed>1.3){pause()}
  else{
   acc+=elapsed;
   while(acc>=1/120&&!game.outcome){
    const axis=heldAxis();
    if(movePointer&&!game.locked)aimRail();
    else if(axis&&!phone.call&&game.t-pressAt>.19&&(!game.focus||game.precision)&&!game.locked)game.place(game.x+axis*24);
    game.tick(1/120);acc-=1/120;
   }
   update();sfx();
   if(game.outcome)result()
  }
 }else if(mode==='outing'){
  advanceNight(ts,elapsed)
 }else if(mode==='packing'&&!document.hidden&&ts-lastPaint>50){
  if(typeof officeView!=='undefined')officeView.paint(el('officeScene'),packing,anim);
  lastPaint=ts
 }else if(mode==='home'||mode==='welcome'&&!el('home').hidden){
  const reduced=stillHome?.matches;
  if(!document.hidden&&(lastPaint<0||!reduced&&mode==='home'&&ts-lastPaint>=40)){
   frontScene.paint(el('frontArt'),selected,activeRole(),reduced?0:anim,limit!==LIMIT,sound);
   lastPaint=ts
  }
 }else if((mode==='menu'||mode==='result'||mode==='welcome')&&ts-lastPaint>41){
  if(mode==='menu'&&Math.floor(ts/1000)!==Math.floor(lastPaint/1000))showPeriod();
  if(mode!=='result'&&tourist)cityNight.poster(poster,selected,anim);
  else if(mode!=='result'&&typeof drawDeparturePoster==='function')drawDeparturePoster(poster,selected,anim,worker);
  else art.scene(poster,mode==='result'?anim-finishAt:anim,game?.outcome,game?.ticketGate,game?.city,game?.work,game?.tour);
  lastPaint=ts
 }
 requestAnimationFrame(frame)
}
window.addEventListener('resize',size);renderSound();size();
// First-time players see a single movement cue in the carriage. The full
// reference is voluntary on the title screen. Preserve direct scene links.
const welcomeKey='hq-welcome-v1';
function returningPlayer(){
 // A first run from the platform must not consume the carriage lesson.
 // Older players may only have a previous draw, without a lesson flag.
 let saved;
 try{
  saved=localStorage.getItem(welcomeKey);
  if(saved==='done'||localStorage.getItem('hq-lesson-v3')==='done')return true
 }catch{}
 try{saved=window.sessionStorage?.getItem(welcomeKey)??saved}catch{}
 return saved==='done'||lastChallenge!=null&&saved!=='pending'
}
let needsTip=!returningPlayer(),launchingLink=direct;
function saveGuide(status){
 needsTip=status!=='done';
 try{localStorage.setItem(welcomeKey,status)}catch{
  try{window.sessionStorage?.setItem(welcomeKey,status)}catch{}
 }
}
function enterGame(){
 start(entry==='hall',entry==='rush'||entry==='escalator');launchingLink=false
}
function dismissWelcome(){
 if(mode!=='welcome')return;
 if(!el('tipDoor').hidden)saveGuide('done');
 el('welcome').hidden=true;el('cover').inert=el('home').inert=false;
 if(launchingLink){mode='menu';enterGame()}
 else{showHome();el('homeHelp').focus?.({preventScroll:true})}
}
function guide(){
 el('tipDoor').hidden=!startsInCar();
 mode='welcome';el('cover').inert=el('home').inert=true;el('welcome').hidden=false;
 el('understood').focus?.({preventScroll:true})
}
el('homeHelp').onclick=()=>{if(mode==='home')guide()};
el('understood').onclick=dismissWelcome;
if(launchingLink){
 showMenuControls();el('home').hidden=true;
 if(needsTip&&entry==='metro'&&startsInCar()){el('cover').hidden=false;guide()}else enterGame()
}else showHome();
// The board is cached. Refresh it once the pixel font is available even
// when the user has asked the OS to reduce motion.
document.fonts?.load?.('32px Arrival','我一定会赶上这趟车').then(()=>{frontScene.reset();lastPaint=-100},()=>{});
el('boarding').hidden=true;
requestAnimationFrame(frame)
})();
