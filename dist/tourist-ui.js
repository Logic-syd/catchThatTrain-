// The intro, active controls and souvenir album all read the same trip.
// All IDs and dialogue are local to the game. No camera access is used.
const visitorUI=(()=>{
 const el=id=>document.getElementById(id);
 function set(id,value){const e=el(id);if(e.textContent!==value)e.textContent=value}
 const stamps=new Map();
 try{
  for(const [id,p] of Object.entries(JSON.parse(localStorage.getItem('tourist-photos')||'{}'))){
   if(Object.hasOwn(CITIES,id)&&Number.isInteger(p?.x)&&Math.abs(p.x-180)<=54&&Number.isFinite(p.t))stamps.set(id,p)
  }
 }catch{}
 const captions={
  shanghai:'船开走了，水面上还有一座塔。\n这是离开上海前的最后一张。',
  beijing:'月亮升起来时，屋檐也亮了。\n下回想在这里多住一天。',
  guangzhou:'刚想拍船，广州塔就挤进了镜头。\n晚风好舒服，不想走了。',
  hangzhou:'湖边坐了半小时，脚还是酸的。\n再给我一天，我还想从这里走回去。',
  wuhan:'今天过了两回江。第二回过江时，\n满城的灯都亮起来了。',
  zhengzhou:'湖面静下来的时候，楼是金色的。\n回去想把这张洗出来。'
 };
 function save(trip){
  if(!trip.photo||!Number.isFinite(trip.shot))return;
  stamps.set(trip.city.id,{x:trip.shot,t:trip.capturedAt||0});
  try{localStorage.setItem('tourist-photos',JSON.stringify(Object.fromEntries(stamps)))}catch{}
 }
 function album(id,onPick){
  const city=CITIES[id],photo=stamps.get(id),img=el('souvenir'),c=img.getContext('2d');
  c.imageSmoothingEnabled=false;
  set('albumCount',stamps.size+' / 6');
  set('albumPlace',city.name+'  ·  '+(photo?NIGHT_STOPS[id].view:'还缺一张'));
  set('albumStory',photo?captions[id]:'在地铁上选「撑着不睡」，框变绿时按快门。赶上车，就能把照片带回来。');
  if(photo)cityNight.river(c,id,photo.x,photo.t);
  else{
   const {box,r,label}=touristView.draw(c);
   r(0,0,360,208,'#263455');r(0,144,360,64,'#15223b');
   for(let j=0;j<43;j++)r(j*173%360,j*91%141,2,2,j%2?'#a7c7cf':'#f9d189');
   for(let j=0;j<31;j++)r(j*113%360,151+j*7%54,j%11*2+9,2,j%2?'#7391a2':'#45648b');
   box(130,58,98,63,'#516481','#15223b',4);box(153,45,45,20,'#a5bac3','#15223b',4);
   box(157,66,44,45,'#a5bac3','#15223b',4);box(164,73,30,31,'#263455');
   r(207,66,12,8,'#ffb74c');label('?',179,88,'#fff7da',19);
   label(NIGHT_STOPS[id].view,180,167,'#fff7da',24)
  }
  img.setAttribute('aria-label',el('albumPlace').textContent);
  const strip=el('film');
  for(const city of Object.values(CITIES)){
   const key='frame-'+city.id;
   let b=el(key);
   if(!b){
    b=document.createElement('button');b.id=key;
    b.onclick=()=>onPick(city.id);strip.appendChild(b)
   }
   const got=stamps.has(city.id);
   b.setAttribute('aria-label',city.name+(got?'，已拍到':'，未收集'));
   b.setAttribute('aria-pressed',String(city.id===id));
   b.textContent=city.name.slice(0,2)+(got?' ✓':'')
  }
 }
 function page(q,t,touch){
  const {phase:f,paused,city,info}=q;
  const awake='photo'===f||q.shot!=null,buttons={bench:'nightChoice',alarm:'alarms',photo:'shutter',nap:'wakeUp',ring:'wakeUp',missed:'turnBack',arrived:'alight'};
  const verb=touch?'点':'按空格或点';
  const lines={
   bench:['今天走了 23,487 步，已经退房','今晚回去就剩这趟车了。\n地铁上还有几站，睡一会儿吗？'],
   alarm:['提前几站叫醒自己？','睡得越久，留给你点醒的时间越短。\n没醒就得坐回来。'],
   photo:['最后一张 · '+info.view,'等框变绿，再'+verb+'快门。\n赶上车，这张照片就能收入夜景册。'],
   nap:['闹钟已定好 · 提前 '+q.alarm+' 站','等闹钟响，再'+verb+'「快醒醒」。\n抱紧小箱子，先闭会儿眼。'],
   ring:['下一站别坐过了！','快'+verb+'「快醒醒」！'],
   missed:['睁开眼，车门刚刚关上','坐过站了！折返多花 1 分 20 秒，\n拖着箱子跑丢了 6 点体力。'],
   arrived:[info.station+'，到了！',q.asleep?(q.missed?'绕了一圈，总算回来了！':'打了个盹，腿有劲多了。')+'\n人群里看准出口，出闸后记得认路。':(q.photo?'拍到了！上车后收进夜景册。':'没拍到，还有车要赶。')+'\n记住了第一段，出闸后往'+(info.flip<0?'左':'右')+'走。']
  };
  if(paused)lines[f]=['已暂停，闹钟也停了','准备好再继续。'];
  const [lead,quote]=lines[f];
  set('nightLead',lead);set('nightQuote',quote);
  set('nightStrip','体力 '+q.energy+'/35 · 疲劳 '+q.fatigue+' · 小箱子 + 背包');
  set('nightBack',f==='alarm'?'‹ 返回':'‹ 选站');
  set('nightTitle',city.name+' · '+(f==='bench'?'最后一晚':f==='alarm'?'设闹钟':awake?'拍夜景':'回程地铁'));
  set('wakeUp',f==='nap'?'等闹钟响…':'快醒醒！');
  el('wakeUp').disabled=f==='nap';
  el('nightTime').hidden=q.moving;
  el('nightPause').hidden=!q.moving||paused;
  for(const id of [...Object.values(buttons),'nightResume'])el(id).hidden=(paused?'nightResume':buttons[f])!==id;
  el('nightScene').setAttribute('aria-label',lead+'。'+quote);
  paint(q,t)
 }
 function paint(q,t){
  cityNight.paint(el('nightScene'),q,t);
  el('shutter').classList.toggle('hit',q.phase==='photo'&&q.inFrame)
 }
 function menu(city,active,period){
  el('albumOpen').hidden=!active;
  el('boardingTip').classList.toggle('travel',active);
  for(const {id,name}of Object.values(CITIES)){
   const b=el('station-'+id),got=active&&stamps.has(id);
   b.classList.toggle('photographed',got);
   if(active){
    set('trait-'+id,NIGHT_STOPS[id].view);
    b.setAttribute('aria-label',name+'站，'+NIGHT_STOPS[id].view+(got?'，夜景已收藏':b.classList.contains('cleared')?'，已赶上':''))
   }
  }
  if(!active)return;
  set('introText','走了 23,487 步，赶末班车');
  set('street',period);
  set('albumOpen','夜景册 '+stamps.size+'/6');
 }
 const stops={
  coffee:['咖啡 · 50 秒','体力 +10  疲劳 -15','在喝咖啡'],
  seat:['坐下 · 30 秒','体力 +10  疲劳 -5','歇一歇脚'],
  wheel:['扶正轮子','15 秒 · 恢复速度','在修箱轮']
 };
 function stopIcon(kind){
  const c=el('stopIcon').getContext('2d'),{box,r,line}=touristView.draw(c);
  c.clearRect(0,0,38,44);
  if(kind==='wheel'){
   touristView.carry(c,19,38,1.67);r(26,35,7,5,'#c1492e');
   r(30,8,4,14,'#bf4732');r(30,24,4,4,'#bf4732')
  }else if(kind==='coffee'){
   box(19,15,16,14,'#ffca73','#1a2639',2);box(24,18,8,7,'#ffedcc');
   box(4,13,23,22,'#fff7eb','#1a2639',2);
   r(6,15,19,6,'#a25037');r(6,22,19,6,'#58bdad');
   box(2,34,32,5,'#324967');
   for(let i=0;i<2;i++){
    line(11+i*8,10,14+i*8,7,2,'#966453');line(14+i*8,7,11+i*8,4,2,'#966453')
   }
  }else{
   for(let i=0;i<2;i++)box(6+i*20,24,6,16,'#44617f');
   box(4,6,31,17,'#4e98b9','#1a2639',2);r(6,8,27,3,'#a4e8ec');
   box(1,21,36,9,'#469685','#1a2639',2);r(4,23,30,2,'#9bedd4')
  }
 }
 let lastKind='';
 function controls(a,visible,touch){
  const v=a.tour,m=v?.route,q=v?.break;
  el('wayHelp').hidden=!(visible&&m?.active&&a.fork&&!m.reading&&!m.revealed);
  const kind=visible&&v&&(q?.kind||v.available(a)),b=el('stopHere');
  b.hidden=!kind;
  if(!kind){lastKind='';return}
  if(kind!==lastKind){stopIcon(kind);lastKind=kind}
  b.classList.toggle('resting',!!q);
  const [name,price,doing]=stops[kind];
  set('stopName',(touch?'':'E ')+(q?doing:name));
  set('stopPrice',q?kind==='wheel'?'放弃修理':'提前走 · 不恢复':price);
  el('stopFill').style.width=(q?100*q.elapsed/q.total:0)+'%'
 }
 return {menu,stamps,save,album,page,paint,controls}
})();
