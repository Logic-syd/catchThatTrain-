(()=>{
'use strict';
const el=id=>document.getElementById(id);
const world=el('world'),poster=el('poster'),box=el('box');
let mode='menu',game=null,limit=LIMIT,seed=1,prev=0,acc=0,anim=0,lastPaint=-1;
let audio=null,sound=true,beat=-1,foot=-1,low=-1;
const keys={left:false,right:false,act:false};
let pointer=null,pressAt=0,dragX=0,fingerX=0;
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
 const label=action?(a.actionNeed?'松开再按':('按住'+({metro:'亮码',check:'取证',bag:'拿包',end:'刷证'})[action])):a.belt?'拿包':a.ride?.belt?'安检中':a.ride&&!a.ride.stairs?'扶梯上行':a.focus?(g.kind==='up'?'左右选路':g.kind==='metro'?'已亮码':'证件就绪'):a.block?'左右绕开':a.exhaust?'恢复体力':a.running?'冲刺中':'按住冲刺';
 setText(el('actLabel'),label);
 el('act').classList.toggle('alert',!!action);
 el('act').firstElementChild.style.width=(action?clamp(a.fill,0,1)*100:0)+'%';
 el('bar').style.width=a.energy+'%';
 el('bar').style.background=a.energy<24?'#ee7256':'#63d6ad';
 art.draw(world,a)
}
function release(){
 for(const key of Object.keys(keys)){keys[key]=false;el(key).classList.remove('down')}
 if(game)game.setHold(false);
 pointer=null;pressAt=0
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
 let tips=game.belt?'包到啦！看见黄包时，松开冲刺再按住拿包。':game.stage===4?'先看清 12A 在哪边，按住刷证后直接过去。':game.block||game.stuck>4?'提前从侧面绕过人群，堵住就赶紧往旁边挪。':game.needs?'到了闸机，松开黄键，再按住把进度蓄满。':idle?.wait>2?'大箱子开包慢。下次试试背包多的那一队。':'空地上按住冲刺。到闸机再松手，留着体力跑大厅。';
 setText(el('quip'),win?(game.time<2?'刚坐稳，妈妈的消息就来了。「赶上没？」你喘着气回了三个字。「稳得很。」':'妈妈发来消息「上车了吗？」你坐下来喘了口气，回了句「早就到了。」'):tips);
 const st=el('stats');st.replaceChildren();
 for(const val of ['受阻 '+game.bump+' 次','排队 '+game.wait.toFixed(1)+' 秒','险过 '+game.near+' 次']){
  const e=document.createElement('span');e.textContent=val;st.appendChild(e)
 }
 setText(el('fresh'),'换一批人');art.scene(poster,anim,game.outcome)
}
function input(key,on){
 if(mode!=='run'||keys[key]===on)return;
 keys[key]=on;el(key).classList.toggle('down',on);
 if(key==='act'){game.setHold(on);return}
 if(on){game.step(key==='left'?-1:1);pressAt=game.t}
}
for(const key of Object.keys(keys)){
 const b=el(key);
 b.addEventListener('pointerdown',e=>{
  if(mode!=='run')return;e.preventDefault();b.setPointerCapture(e.pointerId);input(key,true);
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,()=>input(key,false))
}
const xpos=e=>360*(e.clientX-world.getBoundingClientRect().left)/world.getBoundingClientRect().width;
world.addEventListener('pointerdown',e=>{
 if(mode!=='run'||pointer!==null)return;
 e.preventDefault();pointer=e.pointerId;world.setPointerCapture(pointer);
 fingerX=xpos(e);dragX=game.x;
 if(game.focus||Math.abs(fingerX-game.x)>20)game.place(fingerX)
});
world.addEventListener('pointermove',e=>{
 if(pointer===e.pointerId&&mode==='run'){
  const x=xpos(e);
  if(game.focus)game.place(x);else game.place(Math.abs(fingerX-dragX)<22?dragX+x-fingerX:x)
 }
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(evt,e=>{if(pointer===e.pointerId)pointer=null});
function onKey(e){
 const key=({KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'act'})[e.code];
 if(e.type==='keydown'&&!e.repeat){
  if(e.code==='Escape'||e.code==='KeyP'){mode==='paused'?resume():pause();return}
  if(e.code==='Enter'&&document.activeElement?.tagName!=='BUTTON'){
   if(mode==='menu')start(newSeed());else if(mode==='result')start(seed);else if(mode==='paused')resume();return
  }
  if(e.code==='KeyR'&&game){start(seed);return}
 }
 if(!key||mode!=='run')return;
 e.preventDefault();if(!e.repeat)input(key,e.type==='keydown');
}
window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKey);
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
el('go').onclick=el('fresh').onclick=()=>start(newSeed());
el('again').onclick=el('retry').onclick=()=>start(seed);
el('pause').onclick=pause;el('resume').onclick=resume;el('menu').onclick=title;
el('sound').onclick=()=>{sound=!sound;if(sound){wake();tone(800)}renderSound()};
el('level').onclick=()=>{
 limit=limit===LIMIT?45:LIMIT;setText(el('level'),limit===45?'压线模式':'周五返杭');setText(el('seconds'),limit+' 秒')
};
if(navigator.maxTouchPoints>0)setText(el('device'),'也可以拖动小人走位，点选队伍');
function frame(ts){
 let elapsed=Math.max(0,(ts-prev)/1000);prev=ts;anim+=Math.min(.1,elapsed);
 if(mode==='run'){
  if(elapsed>1.3){pause()}
  else{
   acc+=elapsed;
   while(acc>=1/120&&!game.outcome){
    let axis=Number(keys.right)-Number(keys.left);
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
