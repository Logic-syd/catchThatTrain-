// The two routes share a concourse. Draw the boards and their approach
// from the same coordinates used by the accessible station buttons.
function drawExitFork(c,v,a){
 const skin=typeof cityArt!=='undefined'&&cityArt.theme(a);
 const ink='#19263d',deep=skin?.dark||'#32506a',steel=skin?.glass||'#7795aa',silver=skin?.stone||'#c2d7d9',
   white='#fffbe8',mint='#9feac9',teal=skin?.main||'#087167',gold='#ffc348',round=Math.round;
 const trail=a.tour?.route.active?a.tour.route:null;
 const {h}=v,sign=round(h*.29),floor=round(h*.665),head=sign-41;
 const turn=a.turn,u=smooth(turn?.progress||0),dir=turn?.side||0;
 const waiting=a.fork?a.t-a.fork.arrivedAt:0;
 const remind=a.fork&&(waiting>=1.2||a.fork.remind);
 const r=(x,y,w,b,k)=>{
  const l=round(x),t=round(y);
  c.fillStyle=k;c.fillRect(l,t,round(x+w)-l,round(y+b)-t)
 };
 function box(x,y,w,b,k,edge=ink,trim=2){
  r(x,y,w,b,edge);r(x+trim,y+trim,w-2*trim,b-2*trim,k)
 }
 function face(k,x,y,...p){
  c.fillStyle=k;c.beginPath();c.moveTo(round(x),round(y));
  for(let i=0;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));
  c.closePath();c.fill()
 }
 function label(msg,x,y,k,size){
  c.font=size+'px Arrival,sans-serif';c.textAlign='center';
  c.textBaseline='middle';c.fillStyle=k;c.fillText(msg,round(x),round(y))
 }
 function arrow(x,y,d,k){
  r(x-10,y-2,20,5,k);
  for(let j=0;j<10;j++)r(x+(9-j)*d-2,y-j,5,2*j+1,k);
  for(let j=0;j<6;j++){
   r(x+(3-j)*d-2,y-j-5,5,5,k);
   r(x+(3-j)*d-2,y+j+1,5,5,k)
  }
 }
 // Both directions use the same touch affordance. Only the player
 // decides which destination they want, even after the reminder.
 function tapHand(x,y){
  const beat=waiting%1.35;
  const press=beat<.42?round(3*Math.sin(beat/.42*Math.PI)):0;
  y+=press;
  for(const [d,color] of [[2,ink],[0,white]]){
   r(x-5-d,y-9-d,3+2*d,13+2*d,color);
   r(x-5-d,y-2-d,12+2*d,8+2*d,color);
   r(x-8-d,y+1-d,4+2*d,3+2*d,color);
   r(x-3-d,y+5-d,9+2*d,3+2*d,color)
  }
  r(x-2,y-2,1,5,steel);r(x+1,y-2,1,4,steel);r(x+4,y-2,1,4,steel);
  r(x-3,y+6,9,2,silver);
  if(press>=2){
   r(x-6,y-16,3,3,ink);r(x-12,y-13,3,3,ink);r(x+1,y-13,3,3,ink)
  }
 }
 function action(x,y,side,chosen){
  // Confirm the direction without signalling that a detour was correct.
  if(trail?.reading){
   box(x-62,y-18,124,35,deep,ink,2);label('稍等…',x,y,white,16);return
  }
  if(trail?.revealed&&trail.direct===side){
   box(x-71,y-21,142,42,'#087164',mint,3);
   tapHand(x-47,y-1);label(side<0?'点此向左':'点此向右',x+11,y-1,white,19);return
  }
  box(x-66,y-19,132,39,chosen?steel:'#cc682b',ink,3);
  r(x-63,y-16,126,28,chosen?'#b9e8ef':gold);r(x-62,y-16,124,3,white);
  if(chosen)arrow(x-44,y-2,side,deep);
  else tapHand(x-45,y-1);
  const message=chosen?(side<0?'已选左侧':'已选右侧'):(side<0?'点此向左':'点此向右');
  label(message,x+11,y-1,ink,19)
 }
 function icon(kind){
  if(kind==='虹桥机场'){
   for(let j=0;j<10;j++)r(8-j*2,-10+j*2,5,5,white);
   for(let j=0;j<13;j++){
    r(-11+j,-6+Math.floor(j/3),2,3,white);
    r(2-Math.floor(j/3),j-1,3,2,white)
   }
   r(-10,6,6,2,white);r(-7,7,2,5,white)
  }else{
   const train=kind==='铁路出发';
   box(-10,-12,21,21,white,white);r(-8,-10,17,7,ink);
   if(train)r(-1,-10,3,7,white);
   r(-7,2,4,4,ink);r(4,2,4,4,ink);
   for(let j=0;j<5;j++)for(const d of [-1,1])r(d*(train?4+j:7)-1,8+j,3,1,white);
   if(train)r(-8,11,17,2,white)
  }
 }
 c.save();
 // Pan towards the selected tunnel as its lintel comes overhead.
 const zoom=1+u*1.35;
 c.translate(180,sign+50);c.scale(zoom,zoom);
 c.translate(-180-dir*u*82,-sign-50-u*24);
 r(-240,-80,840,h+180,skin?.ceiling||'#94b4c3');
 for(let j=-6;j<=6;j++){
  const x=180+j*68;
  face(deep,x-3,-20,x+3,-20,180+j*36+2,head+7,180+j*36-2,head+7);
  face(white,x+8,-10,x+27,-10,180+j*36+14,head,180+j*36+4,head)
 }
 for(let j=1;j<=4;j++)r(-70,head-j*j*5,500,j+1,steel);
 r(-90,head,540,floor-head,deep);
 r(-180,floor,720,h,skin?.floor||'#bdd6d3');
 for(let i=-6;i<=6;i++){
  face('#7d9fa1',179+i*40,floor,181+i*40,floor,182+i*130,h,179+i*130,h);
  if(i>=0){
   const y=floor+i*22+i*i*4;
   r(-200,y,760,2,'#83a0a9');r(-200,y+2,760,2,'#eef5eb')
  }
 }
 for(const side of [-1,1]){
  const {name,x,detail}=a.forkSpot(side,h),rail=detail?side<0:name==='铁路出发';
  const glow=skin?(rail?skin.trim:skin.light):rail?'#ffd180':'#83d8e6';
  const wall=skin?(rail?skin.main:skin.glass):rail?'#af7452':'#4388a8';
  const start=head+12,base=floor-47,inside=start+(base-start)*.54;
  c.save();c.translate(x,0);
  // Two receding corridors with different destinations in the distance.
  box(-90,start,180,floor-start,wall,ink,4);
  face(silver,-86,start,86,start,30,inside,-30,inside);
  face(rail?'#f1cb9f':'#a0c4d5',-86,floor,86,floor,26,base,-26,base);
  for(const d of [-1,1]){
   for(let i=0;i<4;i++){
    const b=d*(84-15*i),top=start+(inside-start)*i*.25,bottom=floor-12*i;
    face(ink,b,top,b-d*13,top+9,b-d*13,bottom-12,b,bottom);
    face(glow,b,top+7,b-d*11,top+13,b-d*11,top+24,b,top+21);
    face('#8eb6bf',b,top+25,b-d*11,top+29,b-d*11,bottom-17,b,bottom-7);
    r(b-1,top,3,bottom-top,silver);
    r(b-2,top+7,3,11,white)
   }
   face('#fffffbb3',d*36,start,d*49,start,d*14,inside,d*10,inside);
   face('#fff3b798',d*30,floor,d*45,floor,d*12,base,d*9,base)
  }
  box(-29,inside,58,base-inside,steel);
  for(let i=-2;i<2;i++)r(i*13.5+1,inside+3,11,base-inside-6,glow);
  r(-26,inside+12,52,4,white);
  person(c,-24+Math.sin(a.t*.7)*9,base+7,'office',a.t,1,0,.79);
  person(c,22+Math.cos(a.t)*6,base+16,rail?'case':'bag',a.t+.5,1,0,.96);
  c.restore();
  // Painted direction arrows and grooved tactile paths.
  for(let j=0;j<6;j++){
   const line=(k,w)=>face(k,180+side*(14+j*3),floor+137,180+side*(14+j*3+w),floor+137,
     x+side*(j*2+w),floor,x+side*j*2,floor);
   line('#ad8543',3);line('#ffd373',2)
  }
  const ax=180+side*119;
  for(const k of [0,1]){
   const b=floor+32+18*k;
   face(k?'#dbfaf0':teal,ax-side*20,b,ax-side*10,b-13,ax+side*23,b-13,
    ax+side*12,b,ax+side*8,b-7,ax-side*5,b-7)
  }
 }
 // Square column carrying the level marker between the passages.
 for(const x of [0,180,360]){
  box(x-17,head,34,floor-head+2,silver);
  r(x-13,head,8,floor-head-6,white);r(x+10,head,5,floor-head-3,steel);
  r(x-15,floor-12,31,11,deep);r(x-15,floor-49,31,9,teal);
  if(x===180){
   box(163,floor-80,34,32,teal);
   label(a.stage===3?'2F':a.city?.id==='wuhan'?'1F':'B1',180,floor-64,white,16)
  }
 }
 for(const side of [-1,1]){
  const {name,x,y,tab,detail}=a.forkSpot(side,h),rail=!!detail||name==='铁路出发';
  const en=rail?'Railway Departures':name==='虹桥机场'?'Terminal 2':'Bus Terminal';
  const seen=trail?.revealed&&side===trail.direct;
  const chosen=dir===side,trim=seen?mint:chosen||!dir?gold:steel;
  for(const d of [-1,1]){
   r(x+d*48-3,-12,7,head+18,deep);r(x+d*48-2,-12,2,head+18,white)
  }
  box(x-84,y-39,168,79,deep,ink,3);box(x-81,y-36,162,72,seen?'#09594f':ink,trim,2);
  r(x-78,y+29,156,5,trim);
  if(skin)cityArt.emblem(c,skin,x-side*59,y-10,.95);
  else{c.save();c.translate(x-side*59,y-10);icon(name);c.restore()}
  label(name,x,y-10,white,21);
  label(detail||en,x,y+14,seen?gold:rail?mint:'#badff2',detail?(detail.length>8?14:16):13);
  arrow(x+side*(60+round(2*Math.sin(a.t*6))),y-10,side,gold);
  if(a.fork&&a.stage===3&&!a.ticketGate){box(x-65,tab-17,130,34,deep);label('先查手机',x,tab,white,17)}
  else if(!dir||chosen)action(x,tab,side,chosen);
  else r(x-81,y-36,162,72,'#16233e80')
 }
 if(a.fork?.prompt){
  const lookup=a.stage===3&&!a.ticketGate;
  const message=trail?trail.label+' · '+(trail.revealed?'铁路出发往'+trail.marker:trail.reading?'确认方向':remind?'点路牌选方向':'选通道'):lookup?(a.recheck?'走错了，重新查票':'先点手机查检票口'):a.stage===3?a.ticketGate+'   '+a.fork.prompt:(remind?'点路牌选方向':a.fork.prompt);
  const y=Math.max(22,sign-71);
  box(42,y-20,276,40,ink,deep);label(message,180,y,lookup?gold:white,18)
 }else if(remind){
  const y=sign-73;
  box(73,y-19,214,38,ink,deep);
  label('点一下路牌选方向',180,y,white,18);
  for(const x of [90,270]){
   for(let j=0;j<7;j++)r(x-8+j,y-2+j,17-2*j,2,gold);
   r(x-3,y-9,7,9,gold)
  }
 }
 c.restore()
}
