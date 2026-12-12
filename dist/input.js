(()=>{
'use strict';
const el=id=>document.getElementById(id);
const world=el('world'),poster=el('poster'),box=el('box');
let mode='menu',game=null,limit=LIMIT,seed=1,prev=0,acc=0,anim=0,lastPaint=-1;
let audio=null,sound=true,beat=-1,foot=-1,low=-1;
// Keep each finger and physical key independent, including during simultaneous presses.
const heldKeys=new Set();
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
 world.height=tall-196;
 if(game)art.draw(world,game)
}
function renderSound(){
 let path=sound?'M15 7v3h2v4h-2v3h3v-2h1V9h-1V7z M20 4v4h1v8h-1v4h2v-3h1V7h-1V4z':'M15 8h2v2h2V8h2v3h-2v2h2v3h-2v-2h-2v2h-2v-3h2v-2h-2z';
 el('sound').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 8h5V6h3V4h3v16H9v-2H6v-2H1Z '+path+'"/></svg>';
 el('sound').setAttribute('aria-label',sound?'关闭声音':'开启声音');
}
function wake(){
 if(!sound)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  audio=audio||new A();if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function tone(hz,len=.08,v=.03,delay=0,shape='triangle',end=hz){
 if(!audio||!sound||audio.state!=='running')return;
 let at=audio.currentTime+delay;
 const osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=shape;osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+len);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(v,at+.008);
 gain.gain.exponentialRampToValueAtTime(.0001,at+len);
 osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+len+.01)
}
function notify(tag){
 if(tag==='bump')tone(140,.15,.07,0,'triangle',60);
 if(tag==='dodge')tone(560,.07,.018,0,'sine',900);
 if(tag==='notice'){tone(660,.16,.05);tone(494,.2,.05,.11)}
 if(tag==='ready')tone(880,.12,.08);
 if(tag==='gate'){tone(1046,.12,.034,0,'sine');tone(1318,.15,.04,.08)}
 if(['win','lose','hall'].includes(tag)){
  const notes=tag==='win'?[523,659,784,1046,1318]:tag==='lose'?[440,349,294,220]:[392,523,659,784];
  notes.forEach((f,i)=>tone(f,.33,.06,i*.11))
 }
}
function sfx(){
 const a=game, f=Math.floor(a.z/34);
 if(f!==foot&&a.speed>46){tone(f%2?115:132,.047,.021,0,'triangle',65);foot=f}
 if(a.stage===3){
  let n=Math.floor((a.t-a.hallStart)*4.5);
  if(n!==beat){tone([196,294,392,294,220,330,440,330,174,262,349,262,165,247,330,247][n%16],.155,.026);beat=n}
 }
 const sec=Math.ceil(a.time);
 if(sec<=10&&sec!==low){tone(sec<4?880:587,.115,.055);low=sec}
}
function setText(e,t){if(e.textContent!==t)e.textContent=t}
function update(){
 const a=game,g=a.gate,action=a.needs;
 const n=Math.ceil(a.time*10);
 const stamp=(n/10).toFixed(1).padStart(4,'0');
 setText(el('time'),stamp+'s');
 el('time').parentElement.classList.toggle('red',a.time<=10);
 setText(el('stage'),CHAPTERS[a.stage]);
 setText(el('meter'),'12A · '+a.left+' 米');
 el('covered').style.width=(100*a.z/END)+'%';
 setText(el('hint'),a.hint());
 setText(el('moveLabel'),a.forward?(a.belt?'等待拿包':a.block?'绕开人群':a.running?'加速中':a.speed>2?'前进中':'按住前进'):'按住前进');
 setText(el('steerLabel'),a.locked?'保持按住':a.focus?'左右滑动选路':'左右滑动转向');
 el('thumb').style.left=(9+82*(a.x-50)/260)+'%';
 const label=action?(a.actionNeed?'松开再按':('按住'+({metro:'亮码',check:'取证',bag:'拿包',end:'刷证'})[action])):a.belt?'拿包':a.ride?.belt?'安检中':a.ride&&!a.ride.stairs?'扶梯上行':a.focus?(g.kind==='up'?'左右选路':g.kind==='metro'?'已亮码':'证件就绪'):a.exhaust?'恢复体力':a.running?'松开减速':'按住加速';
 setText(el('actLabel'),label);
 el('act').classList.toggle('alert',!!action);
 el('act').firstElementChild.style.width=(action?clamp(a.fill,0,1)*100:0)+'%';
 el('bar').style.width=a.energy+'%';
 el('bar').style.background=a.energy<24?'#ee7256':'#63d6ad';
 art.draw(world,a)
}
function controlsChanged(){
 const forward=movePointer!==null||heldKeys.has('KeyW')||heldKeys.has('ArrowUp');
 const action=actionPointer!==null||heldKeys.has('Space');
 if(game){game.setForward(forward);game.setHold(action)}
 for(const [id,pressed] of [['forward',forward],['act',action]]){
  el(id).classList.toggle('down',pressed);
  el(id).setAttribute('aria-pressed',String(pressed));
 }
}
function release(){
 heldKeys.clear();movePointer=null;actionPointer=null;pressAt=0;
 controlsChanged()
}
function start(id){
 wake();seed=id>>>0;release();game=new Rush(seed,notify,limit);mode='run';prev=performance.now();acc=0;
 el('cover').hidden=true;el('play').hidden=false;el('sleep').hidden=true;
 beat=foot=low=-1;notify('gate');update();el('go').blur()
}
const newSeed=()=>Math.floor(Math.random()*4294967296);
function pause(){
 if(mode!=='run')return;
 mode='paused';release();el('sleep').hidden=false
}
function resume(){
 if(mode!=='paused')return;
 wake();release();prev=performance.now();acc=0;mode='run';el('sleep').hidden=true
}
function title(){
 release();mode='menu';game=null;
 el('name').hidden=false;el('intro').hidden=false;el('cover').hidden=false;
 el('endcard').hidden=true;el('sleep').hidden=true;el('play').hidden=true
}
function result(){
 release();mode='result';
 el('name').hidden=true;el('cover').hidden=false;el('play').hidden=true;
 el('endcard').hidden=false;el('intro').hidden=true;
 const win=game.outcome==='win',k='hq-run-v1-'+limit;
 let best=0;
 try{best=Number(localStorage.getItem(k))||0;
  if(win&&(!best||game.t<best)){best=game.t;localStorage.setItem(k,best.toFixed(2))}
 }catch{}
 setText(el('best'),best?'最快 '+best.toFixed(1)+' 秒':'限时 '+limit+' 秒');
 setText(el('finishTitle'),win?'赶上了！':'停止检票');
 let title=win?'提前 '+game.time.toFixed(1)+' 秒通过 12A':game.left>3?'还差 '+game.left+' 米…':'就差最后一次刷证！';
 setText(el('score'),title);
 const idle=game.events.find(r=>r.name==='check');
 let tips=game.belt?'包到啦！看见黄包时，松开黄键再按住拿包。':game.stage===4?'先看清 12A 在哪边，按住刷证后直接过去。':game.block||game.stuck>4?'提前从侧面绕过人群，堵住就赶紧往旁边挪。':game.needs?'到了闸机，松开黄键，再按住把进度蓄满。':idle?.wait>2?'大箱子开包慢。下次试试背包多的那一队。':'按住前进，空地同时按住加速，别在闸机前松开前进。';
 setText(el('quip'),win?(game.time<2?'刚坐稳，妈妈的消息就来了。「赶上没？」你喘着气回了三个字。「稳得很。」':'妈妈发来消息「上车了吗？」你坐下来喘了口气，回了句「早就到了。」'):tips);
 const st=el('stats');st.replaceChildren();
 for(const val of ['受阻 '+game.bump+' 次','排队 '+game.wait.toFixed(1)+' 秒','险过 '+game.near+' 次']){
  const e=document.createElement('span');e.textContent=val;st.appendChild(e)
 }
 setText(el('fresh'),'换一批人');art.scene(poster,anim,game.outcome)
}
const xpos=e=>360*(e.clientX-world.getBoundingClientRect().left)/world.getBoundingClientRect().width;
function bindMovement(control,isPad){
 control.addEventListener('pointerdown',e=>{
  if(mode!=='run'||movePointer!==null||e.button>0)return;
  e.preventDefault();
  control.setPointerCapture(e.pointerId);
  const x=xpos(e);
  movePointer={id:e.pointerId,x,target:game.x,zone:game.next,focus:game.focus,locked:game.locked};
  controlsChanged();
  if(!isPad)game.place(x)
 });
 control.addEventListener('pointermove',e=>{
  const p=movePointer;
  if(mode!=='run'||p===null||p.id!==e.pointerId)return;
  const x=xpos(e);
  if(!isPad){game.place(x);return}
  // Relative steering keeps the first contact straight, wherever the thumb lands.
  if(p.locked!==game.locked||p.focus!==game.focus||p.zone!==game.next){
   p.target=game.focus?game.tx:game.x;
   p.focus=game.focus;p.locked=game.locked;p.zone=game.next
  }
  const dx=x-p.x;
  if(Math.abs(dx)<1.6)return;
  p.x=x;
  if(game.locked)return;
  p.target=clamp(p.target+dx*2.35,50,310);
  game.place(p.target)
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture']){
  control.addEventListener(evt,e=>{
   if(movePointer?.id!==e.pointerId)return;
   movePointer=null;controlsChanged()
  })
 }
}
bindMovement(el('forward'),true);
bindMovement(world,false);
el('act').addEventListener('pointerdown',e=>{
 if(mode!=='run'||actionPointer!==null||e.button>0)return;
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
 if(down&&!e.repeat){
  if(code==='Escape'||code==='KeyP'){mode==='paused'?resume():pause();return}
  if(code==='Enter'&&document.activeElement?.tagName!=='BUTTON'){
   if(mode==='menu')start(newSeed());else if(mode==='result')start(seed);else if(mode==='paused')resume();return
  }
  if(code==='KeyR'&&game){start(seed);return}
 }
 if(mode!=='run'||!['KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','KeyW','Space'].includes(code))return;
 e.preventDefault();if(e.repeat)return;
 const old=heldAxis();
 if(down)heldKeys.add(code);else heldKeys.delete(code);
 const axis=heldAxis();
 if(axis&&old!==axis){game.step(axis);pressAt=game.t}
 controlsChanged()
}
window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKey);
window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
el('go').onclick=el('fresh').onclick=()=>start(newSeed());
el('again').onclick=el('retry').onclick=()=>start(seed);
el('pause').onclick=pause;el('resume').onclick=resume;el('menu').onclick=title;
el('sound').onclick=()=>{sound=!sound;if(sound){wake();tone(800)}renderSound()};
el('level').onclick=()=>{
 limit=limit===LIMIT?45:LIMIT;setText(el('level'),limit===45?'压线模式':'周五返杭');setText(el('seconds'),limit+' 秒')
};
if(navigator.maxTouchPoints>0)setText(el('device'),'也可以按住路面前进，拖动转向');
function frame(ts){
 let elapsed=Math.max(0,(ts-prev)/1000);prev=ts;anim+=Math.min(.1,elapsed);
 if(mode==='run'){
  if(elapsed>1.3){pause()}
  else{
   acc+=elapsed;
   while(acc>=1/120&&!game.outcome){
    const axis=heldAxis();
    if(axis&&game.t-pressAt>.19&&!game.focus&&!game.locked)game.place(game.x+axis*24);
    game.tick(1/120);acc-=1/120;
   }
   update();sfx();
   if(game.outcome)result()
  }
 }else if(mode!=='paused'&&ts-lastPaint>41){art.scene(poster,anim,game?.outcome);lastPaint=ts}
 requestAnimationFrame(frame)
}
window.addEventListener('resize',size);renderSound();size();requestAnimationFrame(frame)
})();
