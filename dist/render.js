const art=(()=>{
 const ink='#192239',white='#fff8df',green='#11786f',mint='#72e7bf',gold='#ffc341',red='#ee6151',deep='#364d67',blue='#6e91b1',mist='#cde1e0';
 let c,t,forkLayer;
 function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function plate(x,y,w,h,body,edge=ink){
  r(x+2,y,w-4,h,edge);r(x,y+2,w,h-4,edge);r(x+2,y+2,w-4,h-4,body)
 }
 function text(s,x,y,color=white,size=12){
  c.font=size+'px Arrival,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,Math.round(x),Math.round(y))
 }
 function sign(s,x,y,w,color=ink,size=14){
  plate(x-w/2,y-13,w,26,color);
  r(x-w/2+2,y+11,w-4,2,'#17243a');text(s,x,y,white,size);
 }
 function sparkle(x,y,col){r(x-3,y,7,1,col);r(x,y-3,1,7,col);r(x-1,y-1,3,3,col)}
 function hintArrow(x,y,col){
  for(let n=0;n<6;n++){r(x-n*2-2,y+n,4,3,col);r(x+n*2-2,y+n,4,3,col)}
 }
 function door(x,y,active,open){
  for(let s of [-1,1]){
   const xx=x+s*32;
   r(xx-9,y-19,18,40,'#2330474d');
   plate(xx-8,y-25,16,42,'#6291a4');r(xx-6,y-23,12,30,'#cce8e7');r(xx-4,y-22,3,28,white);
   r(xx-5,y-9,10,9,ink);r(xx-3,y-7,6,5,active?gold:mint);
   r(xx-4,y+11,8,2,open?mint:gold);
   if(!open){const xo=xx+(s===-1?7:-24);r(xo,y-9,17,7,ink);r(xo+1,y-8,15,4,active?gold:'#8198ac')}
  }
 }
 function paintQueue(g,q,i,y,selected){
  const x=q.x;
  const pc=q.remaining;
  let front=pc[0];
  const waiting=front&&(front.type==='phone'||front.type==='case');
  const advance=q.advance||0,ty=y+(pc.length-advance)*32+39;
  if(selected&&pc.length){r(x-19,y+18,38,ty-y-15,'#ffb32144');r(x-21,y+12,2,ty-y-12,gold);r(x+19,y+12,2,ty-y-12,gold)}
  for(let j=0;j<pc.length;j++){
   person(c,x,y+34+(j-advance)*32,pc[j].type,t+i*.49+j*.23,advance>0?1:0,0,1.08)
  }
  if(front){
   plate(x-23,y-38,46,8,deep);
   r(x-21,y-36,42*clamp((g.age-front.start)/(front.end-front.start),0,1),4,waiting?gold:mint);
   if(waiting&&g.age>0){
    plate(x-30,y-24,60,21,white);text(front.type==='phone'?'找码中':'开箱中',x,y-14,ink,14);
   }
  }else if(!g.passed&&!(selected&&g.ready)){
   hintArrow(x,y-25+Math.round(Math.sin(6*t)*2),green);
  }
  if(selected&&!g.entered&&pc.length)hintArrow(x,ty+3,gold)
  const back=q.behind;
  if(back&&y+g.z-back.z<c.canvas.height+64){
   person(c,x,y+g.z-back.z,back.type,t+i*.31,back.moving?1:0,0,1.18)
  }
 }
 // Keep the same passenger visible from the final queue step until
 // they turn into the passage beyond the exit signs.
 function leavingMetro(g,q,i,y){
  if(!g.active||!g.exits)return;
  for(const traveller of q.people){
   const age=g.age-traveller.end;
   if(age<0||age>3.1)continue;
   const side=i===0?-1:i===2?1:traveller.i%2?1:-1;
   const x=q.x+side*Math.max(0,age-.76)*108;
   const feet=y+2-100*Math.min(age,1.1)-54*Math.max(0,age-1.1);
   if(feet<0||x<10||x>350)continue;
   person(c,x,feet,traveller.type,t+i*.49,1,age>.76?side:0,1.08)
  }
 }
 function belt(x,y,g,selected){
  plate(x-52,y-154,104,97,'#8299a5');
  for(let j=0;j<8;j++){
   let yy=y-149+j*11+Math.floor(t*28)%10;
   r(x-49,yy,98,8,'#b3c9cf');r(x-49,yy,98,2,'#dfefeb');
  }
  plate(x-55,y-106,110,40,deep);r(x-51,y-102,102,18,blue);r(x-48,y-99,96,10,'#b2d8d6');
  r(x-45,y-81,90,12,ink);
  for(let n=-42;n<45;n+=6)r(x+n,y-80,3,10,deep);
  r(x+44,y-100,4,6,mint);
  if(g.entered&&selected&&!g.passed){
   const b=y-60-clamp((g.age-g.startBelt)*68,0,81);
   if(b>y-84||b<y-115){
    plate(x+11,b-16,24,26,gold);r(x+16,b-19,14,4,ink);r(x+13,b,20,7,'#df7832');
    r(x+15,b-3,16,3,white);sparkle(x+38,b-11+Math.sin(t*6)*4,gold);
   }
  }
 }
 function exitSigns(a,g,y){
  if(g.ready||g.entered||!g.active&&y<70)return;
  const top=Math.max(9,Math.round(y)-132);
  for(let i=0;i<3;i++){
   const x=g.xs[i],route=g.exits[i],selected=g.active&&a.lane===i;
   const rail=g.direct===i;
   const color=rail?'#106c5d':route.closed?'#65434a':deep;
   plate(x-45,top,90,54,color,selected?gold:ink);
   r(x-42,top+23,84,1,rail?'#66bc9a':'#8797ad');
   text((i+1)+'号出口',x,top+13,rail?mint:white,14);
   text(route.closed?'暂未开放':route.name,x,top+38,route.closed?'#ffb4a1':white,17);
   if(selected)for(let k=0;k<6;k++)r(x-7+k,top+54+k,14-2*k,1,gold)
  }
 }
 function closedExit(x,y){
  plate(x-32,y-17,64,23,'#9b3b40');
  for(let k=0;k<12;k++)r(x-29+k*5,y-15,2,18,'#632e34');
  plate(x-11,y-22,22,22,'#cd403e');
  r(x-7,y-13,14,4,white);
  for(let i=-1;i<=1;i++)r(x+i*21-5,y+7,10,3,'#ec6952')
 }
 function escalators(a,g,y,active){
  const top=g.length;
  for(let i=0;i<3;i++){
   const x=g.xs[i],on=active&&a.lane===i||a.ride&&g===a.gate&&g.chosen===i,stair=i===1;
   plate(x-45,y-top-3,90,top+21,stair?'#9aaab0':'#253c54');
   // Rider feet and yellow tread edges share a single world-space phase.
   c.save();c.beginPath();c.rect(x-37,Math.round(y-top),74,top+7);c.clip();
   const travel=g.motion?.[i]??g.travel;
   const phase=stair?0:travel%ESC.pitch;
   for(let d=phase-ESC.pitch;d<top+ESC.pitch;d+=ESC.pitch){
    const yy=Math.round(y-d);
    r(x-37,yy-7,74,7,stair?'#f1e4c9':'#7593a5');
    r(x-37,yy,74,2,stair?'#b4a893':'#bfd8d5');
    if(!stair){
     for(let j=-34;j<=34;j+=4)r(x+j,yy-6,1,6,'#55758b');
     for(const side of [-1,1])r(x+side*32-4,yy,9,2,'#ffd56b');
    }
   }
   c.restore();
   for(const side of [-1,1]){
    const rail=x+side*41;
    r(rail-3,y-top,6,top+9,stair?'#dde6dd':'#47778c');
    r(rail-2,y-top,3,top+9,on?gold:'#d5eef0');
    if(!stair)for(let d=travel%40;d<top-4;d+=40)r(rail-2,y-d-3,3,5,'#243751')
   }
   r(x-37,y-top,74,4,stair?mist:'#f4bf52');
   r(x-37,y+7,74,5,on?gold:mist);
  }
  if(!g.entered&&g.z-a.z>92){
   for(let i=0;i<3;i++)
    sign(i===1?'楼梯':'扶梯',g.xs[i],y+19,62,active&&a.lane===i?green:ink)
  }
  if(!g.entered)sign('出发 2F',180,y-top-24,90,deep,16)
 }
 function drawRiders(g,scroll,passengerX){
  for(const p of g.traffic?g.riders.slice().sort((a,b)=>b.z-a.z):g.riders){
   const y=scroll-p.z;
   if(y<0||y>c.canvas.height+55)continue;
   const moving=p.state!=='riding'&&p.state!=='waiting',edge=p.state==='boarding'?46:34;
   c.save();c.translate(passengerX(p.z),0);
   // Follow the bend upstairs and disappear behind the side walls.
   c.beginPath();c.rect(edge,0,360-2*edge,c.canvas.height);c.clip();
   if(p.type==='pram')drawPram(c,p.x,y,p.lane===0?1:-1,p.event?.tilt||0,t);
   else person(c,p.x,y,p.type,t+p.side,moving?1:0,
          moving?(p.lane===0?-1:1)*(p.state==='boarding'?-1:1):0,g.traffic?1.26:1.10);
   c.restore()
  }
 }
 function paintGate(a,g,y){
  const isCurrent=g===a.gate,active=isCurrent&&g.active;
  const isUp=g.kind==='up',check=g.kind==='check',last=g.kind==='end';
  if(y<-55||y>c.canvas.height+(isUp?418:215))return;
  r(34,y-12,292,24,'#41596e40');
  if(isUp){
   escalators(a,g,y,active)
  }else{
   if(check&&!g.entered)sign('先验身份证  再安检',180,y-181,190,ink,16);
   if(last&&!g.entered)departureBoard(y-157+clamp(464-c.canvas.height,0,14),a);
   if(check&&a.belt)sign('安检出口',180,y-263,110,green,16);
   if(g.kind==='metro'&&!g.entered&&!g.exits)sign('地铁出站',180,y-100,114,green,16);
   for(let i=0;i<g.xs.length;i++){
    const x=g.xs[i],sel=(active&&closest(g.xs,a.tx)===i),chose=g.chosen===i;
    if(g.exits?.[i].closed){
     door(x,y,false,false);closedExit(x,y);continue
    }
    if(g.single&&!g.ready&&active){
     const len=Math.max(0,c.canvas.height-85-y-17);
     r(x-15,y+17,30,len,'#3ae7a642');
     for(const edge of [x-16,x+14])r(edge,y+17,3,len,'#128d67');
     if(!g.qs[i].remaining.length)hintArrow(x,y+47,green)
    }
    if(g.kind==='metro')leavingMetro(g,g.qs[i],i,y);
    if(check)belt(x,y,g,chose);
    if(last){
     // Both numbers stay neutral until the runner actually reaches a lane.
     const atReader=sel&&g.z-a.z<=READER_GAP+.1&&Math.abs(a.x-x)<1;
     const wrong=atReader&&a.ticketGate&&a.ticketGate!==g.labels[i];
     const matched=atReader&&a.ticketGate===g.labels[i];
     r(x-48,y-115,96,39,ink);r(x-46,y-113,92,35,matched?green:deep);
     text(g.labels[i],x,y-96,white,25);
     if(wrong){r(x-26,y,52,5,red);sign('请换口',x,y-43,78,'#a13e37',16)}
    }
    if(sel&&!g.entered){r(x-41,y+17,82,4,gold);r(x-41,y+21,82,2,'#bd722e')}
    door(x,y,sel,chose||(!g.entered&&sel&&g.ready&&!g.qs?.[i].remaining.length&&(!last||g.correct===i)));
    if(g.qs)paintQueue(g,g.qs[i],i,y,sel);
    else if(sel&&!g.entered&&!a.needs&&!g.ready)hintArrow(x,y+27,gold)
   }
   if(g.exits)exitSigns(a,g,y)
  }
 }
 // All offsets are measured from the runner's shoes at impact.
 function familyPose(p){
  const e=p.encounter,reply=e.reply??0;
  const reach=smooth(e.age/FAMILY.reach),leave=smooth((reply-.22)/.56);
  const drift=224*Math.max(0,reply-.64),sep=31+14*(p.hands||0);
  const mix=(from,to)=>from+(to-from)*reach;
  const pair=e.pair*(73+48*leave+drift);
  return {
   dadX:mix(p.x+sep-e.x,e.dad*(39+49*leave+drift)),
   dadY:mix(e.z-p.z,-19-8*leave),
   momX:mix(p.x-sep-e.x,pair-21),kidX:mix(p.x-e.x,pair+21),
   pairY:mix(e.z-p.z,-127-12*leave),
   grip:smooth((e.age-.14)/.22)*(1-smooth(reply/.18)),
   walking:reach<1||reply>.22,turned:e.age>=.14&&reply<.48
  }
 }
 function stoppedFamily(p,y){
  const e=p.encounter,f=familyPose(p),dir=e.dad;
  const base=y+p.z-e.z,walk=f.walking?1:0;
  const mx=e.x+f.momX,kx=e.x+f.kidX,my=base+f.pairY;
  // Mum keeps hold of the child when Dad lets go to turn around.
  r(mx+10,my-23,kx-mx-20,7,ink);r(mx+10,my-21,kx-mx-20,3,'#ffb879');
  person(c,mx,my,'mom',t,walk,e.pair,1.43);
  person(c,kx,my+2,'kid',t+.21,walk,e.pair,1.5);
  c.save();c.translate(Math.round(e.x+f.dadX),Math.round(base+f.dadY));c.scale(dir,1);
  person(c,0,0,'dad',t,f.turned?0:1,1,1.52,f.turned?(e.reply>=.18?2:1):0);
  c.restore()
 }
 function family(p,y){
  if(p.encounter){stoppedFamily(p,y);return}
  const x=p.x,ph=p.age*clamp(p.pace/30,.55,.88)+p.phase,join=p.hands||0,sep=31+14*join;
  const lag=12*(1-join);
  if(join>.12){
   for(const d of [-1,1]){
    for(let i=12;i<=sep-9;i++){
     const ay=y-20+lag*(1-i/sep)-Math.sin((i-12)/(sep-21)*Math.PI)*6*join;
     r(x+i*d-2,ay-3,5,7,ink);r(x+i*d-1,ay-2,3,5,'#ffb879')
    }
   }
  }
  person(c,x-sep,y,'mom',ph,.83,-.4,1.43);
  person(c,x+sep,y,'dad',ph+.22,.95,.4,1.46);
  person(c,x,y+lag,'kid',ph+.21,1,0,1.5)
 }
 function grabPack(x,hy,p){
  const e=p.encounter,f=familyPose(p);
  if(!f.turned||e.reply>=.18)return;
  c.save();c.translate(Math.round(x),hy);c.scale(e.dad,1);
  const ax=Math.abs(f.dadX)-12,ay=f.dadY-28;
  const gx=Math.round(ax+(11-ax)*f.grip),gy=Math.round(ay+14+(-36-ay-14)*f.grip);
  // A bent sleeve and a closed hand reach over the visible yellow strap.
  for(const [w,col] of [[6,ink],[4,'#355799'],[3,'#3385c6']]){
   for(let i=0;i<=12;i++){
    const u=i/12;
    r(ax+(gx-ax)*u-w,ay+(gy-ay)*u+Math.sin(u*Math.PI)*5-w,w*2,w*2,col)
   }
  }
  plate(gx-6,gy-5,12,11,'#eb905e');r(gx-4,gy-4,7,6,'#ffd199');
  r(gx-5,gy-2,5,2,'#fff2bb');r(gx-4,gy+1,4,1,'#b55a42');
  if(e.age>.29&&e.age<.57)for(let i=0;i<3;i++)r(gx-2+6*i,gy-16+2*i,3,6,gold);
  c.restore()
 }
 function familyTalk(a,x,hy){
  const e=a.caught.encounter,f=familyPose(a.caught),said=e.reply!=null;
  if(e.age<.32)return;
  const dx=x+f.dadX,reply=said&&e.reply>.22;
  const line=reply?'没事，慢点啊！':'哎！撞到人啦！';
  const cx=clamp(Math.round(dx-45*e.pair),74,286);
  const tail=clamp(Math.round(dx),cx-54,cx+54);
  const cy=hy-108,bg=reply?'#e1fff2':'#fff8df';
  if(!said||e.reply<.71){
   plate(cx-68,cy-18,136,36,bg);
   for(let j=0;j<10;j++)r(tail-9+j,cy+17+j,19-2*j,1,ink);
   for(let j=0;j<8;j++)r(tail-7+j,cy+15+j,15-2*j,1,bg);
   text(line,cx,cy,ink,17)
  }
 }
 function guardian(p,y){
  const e=p.encounter,side=e.side,base=y+p.z-e.z,reply=e.reply??0;
  const arrived=e.age>=e.arrival,leaving=reply>.21;
  const run=smooth((e.age-.09)/(e.arrival-.09)),retreat=smooth(e.age/.29);
  const off=side*(104*smooth((reply-.21)/.57)+260*Math.max(0,reply-.78));
  const ax=p.x0+(e.x-12*side-p.x0)*run+off,ay=base-82-9*(1-run);
  const kx=p.x+(e.x+42*side-p.x)*retreat+off,ky=y+(base-82-y)*retreat;
  // The ball continues past the collision without waiting for the reply.
  const elapsed=e.age+reply;
  drawBall(c,p.ballX+p.dir*p.pace*elapsed,y+2,p.age+elapsed,p.dir);
  if(leaving){
   r(Math.min(ax,kx)+12,ay-26,32,7,ink);
   r(Math.min(ax,kx)+12,ay-24,32,3,'#ffb879')
  }
  drawDashingChild(c,kx,ky,p.age+elapsed,leaving?side:-side,leaving?'dash':'stop');
  if(!arrived||leaving){
   person(c,ax,ay,'guardian',t,leaving?1:2,leaving?side:p.dir,1.76);
   return
  }
  c.save();c.translate(Math.round(ax),Math.round(ay));c.scale(side,1);
  person(c,0,0,'guardian',t,0,0,1.76,1);
  // Point down towards the runner, with two quick jabs on arrival.
  const age=e.age-e.arrival;
  const jab=age<.42?Math.round(4*Math.sin(age*30)):0;
  plate(-26,-37,14,21,'#b65343');r(-23,-34,5,16,red);
  plate(-25,-26+jab,18,12,red);r(-22,-24+jab,11,3,'#ff9b7a');
  plate(-13,-23+jab,13,13,'#ffb879');
  for(let i=0;i<5;i++)r(-6+2*i,-17+jab+2*i,8,7,ink);
  for(let i=0;i<5;i++)r(-5+2*i,-16+jab+2*i,5,4,'#ffd199');
  r(-11,-21+jab,9,4,'#ffd199');r(-9,-16+jab,5,2,'#b55a42');
  for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   r(19+u*5,-62+v*5,5,5,ink);r(20+u*5,-61+v*5,3,3,red);
   r(21+u*5,-61+v*7,2,4,red);r(20+u*7,-60+v*5,4,2,red)
  }
  c.restore()
 }
 function scolding(a,x,hy){
  const e=a.caught.encounter,age=e.age-e.arrival;
  if(age<0){
   if(e.age>.09)sign('哎呀！',clamp(x+42*e.side,44,316),hy-139,70,deep,16);
   return
  }
  if(e.reply!=null)return;
  const ax=x-12*e.side;
  const cx=clamp(Math.round(ax),85,275),cy=hy-186+(age<.17?Math.round(3*Math.sin(age*84)):0);
  const tail=clamp(Math.round(ax),cx-61,cx+61);
  plate(cx-79,cy-24,158,50,ink);
  plate(cx-77,cy-22,154,44,'#a32e32','#ffbd5b');
  for(let i=0;i<12;i++)r(tail-11+i,cy+21+i,23-2*i,1,ink);
  for(let i=0;i<10;i++)r(tail-9+i,cy+19+i,19-2*i,1,'#ffbd5b');
  for(let i=0;i<7;i++)r(tail-6+i,cy+18+i,13-2*i,1,'#a32e32');
  text('没长眼吗？！',cx+4,cy,white,22)
 }
 function apologyBubble(a,x,hy){
  const e=a.caught.encounter;
  if(e.reply!=null){
   if(e.reply<.59)sign('对不起！',clamp(x,60,300),hy+40,92,green,17);
   return
  }
  const s=hotspot(a,c.canvas.height);
  if(!s)return;
  const bx=s.x,by=s.y,pointer=clamp(Math.round(x),bx-55,bx+55);
  // A reply bubble at thumb height. Its hit area never moves or pulses.
  plate(bx-71,by-26,142,54,'#cd7029');
  plate(bx-71,by-28,142,51,'#ffc549');r(bx-67,by-25,134,3,'#ffeda1');
  for(let j=0;j<8;j++)r(pointer-j,by-35+j,2*j+1,1,ink);
  for(let j=0;j<8;j++)r(pointer-j,by-31+j,2*j+1,1,'#ffc549');
  plate(bx-55,by-13,25,18,white);r(bx-51,by+3,6,6,ink);r(bx-49,by+2,3,4,white);
  for(let j=0;j<3;j++)r(bx-51+j*6,by-6,4,4,ink);
  text(s.name,bx+20,by-2,ink,20)
 }
 function passengerDoor(p,y,dir){
  if(y<-20||y>c.canvas.height+92)return;
  c.save();
  if(dir<0){c.translate(360,0);c.scale(-1,1)}
  // A break in the wall and light cast from the connecting passage.
  const exit=p.part===0,wall=exit?'#1f777d':'#586588';
  r(0,y-87,41,108,ink);r(0,y-81,39,97,wall);
  r(0,y-58,44,74,'#2e4659');r(0,y-36,46,52,exit?'#9cc0bc':'#c3b19c');
  for(let i=0;i<5;i++){
   r(0,y-27+i*8,43,2,'#34536752');
   r(8+i*8,y-57,2,22,'#1c344f')
  }
  r(0,y+11,43,4,gold);
  r(0,y-83,43,22,deep);r(0,y-63,43,3,gold);
  for(const yy of [y-86,y+16]){
   plate(-6,yy,53,8,'#9cc8ce');r(0,yy+2,43,2,white)
  }
  if(dir===p.dir&&(p.state==='peek'||p.state==='dash'&&p.age<.8)){
   for(let j=0;j<21;j++)r(40+j*4,y-36+j,4,50-j,'#fff2ab55')
  }
  c.restore();
  text(exit?'换乘':'出口',dir===1?20:340,y-72,white,14)
 }
 function npc(p,y,a){
  if(p.state==='gone')return;
  const x=p.x;
  if(p.type==='grandma'||p.type==='grandpa'){
   const scold=a.rebuke?.p===p;
   const state=scold?'stop':p.type==='grandpa'&&p.stopped&&p.z-a.z<62?'pause':p.state;
   drawElders(c,x,y,p.age,scold?a.rebuke.side:p.dir,state,p.type);return
  }
  if(p.type==='delivery'){drawDelivery(c,x,y,p.dir,t,!p.stopped);return}
  if(p.type==='cleaner'){drawCleaner(c,x+p.dir*5,y,p.dir,t);return}
  if(p.incident){
   if(p.state==='gone'||p.state==='hidden')return;
   if(p.type==='child'){
    if(p.encounter){guardian(p,y);return}
    drawBall(c,p.ballX,y+2,p.age,p.dir);
    if(p.age>.15)drawDashingChild(c,x,y,p.age,p.dir,p.state)
   }else if(p.type==='coffee')drawCoffee(c,p.anchor,y,p.age,p.dir);
   else drawSuitcase(c,p.anchor,y,p.age,p.dir);
   return
  }
  if(p.type==='cross'){
   if(p.state==='hidden'||p.state==='gone')return;
   if(p.state==='dash')for(let k=0;k<3;k++){
    const len=7+(k+Math.floor(t*13))%3*5;
    r(x-p.dir*(24+len/2)-len/2,y-31+k*6,len,2,k===1?'#c55743':'#fffdf4')
   }
   drawCrosser(c,Math.round(x),Math.round(y),p.age,p.dir,p.state,p.part===3)
  }else if(p.type==='elders'){
   if(p.state==='gone')return;
   drawElders(c,Math.round(x),Math.round(y),p.age,p.dir,p.state)
  }else if(p.type==='family')family(p,y);
  else{
   const leaving=p.state==='leave';
   const ph=p.age*clamp(p.pace/40,.56,1.16)+p.phase;
   person(c,x,y,p.type,ph,p.stopped?0:1,leaving?Math.sign(x-180):0,p.commuter?1.32:1.48)
  }
 }
 function complaint(line,px,py,calm=false){
  const w=line.length*17+26,x=clamp(Math.round(px),w/2+6,354-w/2);
  const y=Math.max(26,Math.round(py)),tail=clamp(px,x-w/2+12,x+w/2-12);
  const bg=calm?'#215855':'#992f2a',edge=calm?mint:'#ffbf52';
  plate(x-w/2-2,y-20,w+4,42,ink);
  plate(x-w/2,y-19,w,38,bg,edge);
  for(let j=0;j<10;j++)r(tail-10+j,y+19+j,21-2*j,1,ink);
  for(let j=0;j<8;j++)r(tail-8+j,y+18+j,17-2*j,1,edge);
  for(let j=0;j<6;j++)r(tail-6+j,y+16+j,13-2*j,1,bg);
  text(line,x,y,white,17)
 }
 // Keep the passenger planted where contact happened. The upper body
 // comes forward and the hand closes over the nearest backpack strap.
 function jostle(p,x,hy,view,passengerX){
  const e=p.encounter,dir=e.side;
  const cabin=p.cabin&&view?.cabin;
  const pos=cabin?cabin(p.x,p.z):view?.project?.(p.x,p.z);
  const s=pos?.s??view?.scale(p.z-e.z)??1;
  const zoom=cabin?view.zoom:1;
  const bx=view?(pos?.x??view.X(p.x,s)):p.x+passengerX(p.z);
  const by=view?(pos?.y??view.Y(s)):hy+e.z-p.z;
  const out=e.brief?smooth((e.age-.43)/.25):smooth(((e.reply??0)-.16)/.44);
  const step=smooth(e.age/.22)*(1-out),grip=smooth((e.age-.06)/.19)*(1-out);
  const pull=Math.sin(Math.min(1,Math.max(0,e.age-.21)/.25)*Math.PI)*grip;
  const px=roundMix(bx,x+dir*48*zoom,step),py=roundMix(by,hy-19*zoom,step);
  const size=s+(zoom-s)*step;
  c.save();c.translate(px,py);c.scale(size,size);
  if(elder(p))drawElders(c,0,0,t,-dir,'stop',p.type);
  else person(c,0,0,p.type,t,0,-dir,cabin?1.8:1.48);
  c.restore();
  return {px,py,grip,dir,pull}
 }
 function roundMix(from,to,k){return Math.round(from+(to-from)*k)}
 function tug(p,pose,x,hy){
  const {px,py,grip,dir}=pose,e=p.encounter;
  if(grip>.02){
   const sx=px-dir*10,sy=py-27;
   const gx=roundMix(sx,x+dir*12,grip),gy=roundMix(sy+12,hy-33,grip);
   const coat=p.type==='grandma'?'#d95170':p.type==='grandpa'?'#467bb1':'#5c7197';
   for(const [w,k] of [[5,ink],[3,coat]])for(let i=0;i<15;i++){
    const q=i/14;
    r(sx+(gx-sx)*q-w,sy+(gy-sy)*q+Math.sin(q*Math.PI)*6-w,2*w,2*w,k)
   }
   plate(gx-6,gy-5,12,11,'#eb905e');r(gx-4,gy-3,7,5,'#ffcb94');
   r(gx-4,gy-3,6,2,white);
   if(e.age<.52)for(let i=0;i<3;i++)r(gx-5+i*6,gy-14-Math.abs(1-i)*3,3,5,gold)
  }
  const calm=e.reply!=null&&e.reply>.2;
  const line=calm?'下次看着点！':p.type==='grandma'?'哎哟！撞着我了！':
   p.type==='grandpa'?'撞了人还想跑？':'挤什么挤！';
  if(e.age>.09)complaint(line,px,Math.min(hy-109,py-88),calm)
 }
 function brush(a,x,hy){
  const {p,age,side}=a.rebuke;
  const line=p.type==='grandma'?'挤什么挤呀！':p.type==='grandpa'?'没长眼啊！':
   p.type==='case'?'别蹭我箱子！':'走路看着点！';
  const u=clamp(x-side*58,33,327);
  complaint(line,u,hy-105-8*smooth(age/.15)-10*smooth((age-.75)/.3));
  if(age<.4)for(let i=0;i<3;i++){
   r(x-side*(23+i*4),hy-38-i*7,4,5,ink);
   r(x-side*(23+i*4),hy-39-i*7,3,4,gold)
  }
 }
 function dialogue(p,y,game,view){
  if(game.lesson!==undefined||p.met||p.z-game.z>205||y<78)return;
  let line='',who=p.x,offset=82;
  if(p.crowd){
   if(!p.lead||p.crowd.age>1.8)return;
   line=p.crowd.kind==='elders'?'老伴，等我！':p.crowd.kind==='friends'?'走哪边？':'就在这儿排！'
  }else if(p.incident){
   if(!p.started)return;
   if(p.type==='child'){
    if(p.age>.25&&p.age<1.46)line=p.state==='stop'?'哎呀！':'我的球！';
    offset=69
   }else if(p.type==='suitcase'){
    if(p.age>.34&&p.age<1.9)line='哎，我的箱子！';
    who=p.anchor-59*p.dir
   }else{
    if(p.age>.32&&p.age<1.98)line='小心烫！';
    offset=100
   }
  }else if(p.type==='delivery'&&p.age>.15&&p.age<2.1){
   line='送货，借过！';offset=98
  }else if(p.type==='cleaner'&&p.z-game.z>35){
   line='当心地滑！';offset=86
  }else if(p.type==='cross'&&p.state!=='hidden'){
   if(p.hit)line=p.state==='stop'?'哎！':game.fall&&game.fall.age<.90?'对不起！':'';
   else if(p.age>.15&&p.age<1.46)line=p.part===3?'来不及啦！':'借过！';
  }else if(p.type==='elders'&&p.state==='look'){
   const reply=p.age-p.findAt>1.55;
   line=reply?'那边有扶梯！':'老伴，往哪走？';who+=reply?19:-19;
  }else if(p.type==='family'&&p.spoken&&p.age-p.joinAt<1.7){
   line='牵好手！';who-=34
  }else if(p.type==='phone'&&p.stopped&&p.age-p.stopAt<1.45)line='几号出口来着？';
  if(!line)return;
  if(view){
   const s=view.scale(p.z-game.z);
   const pt=view.project?.(who,p.z);
   who=pt?pt.x:view.X(who,s);y=pt?pt.y:view.Y(s);offset=offset*s+5
  }
  const w=line.length*16+20,cy=Math.max(18,Math.round(y)-offset);
  const x=clamp(Math.round(who),Math.max(76,w/2+5),Math.min(284,355-w/2));
  const tail=clamp(Math.round(who),x-w/2+13,x+w/2-13);
  const bg=p.state==='stop'?'#ffdd8a':'#fffbed';
  plate(x-w/2,cy-15,w,30,bg);
  for(let k=0;k<8;k++)r(tail-7+k,cy+14+k,15-2*k,1,ink);
  for(let k=0;k<6;k++)r(tail-5+k,cy+12+k,11-2*k,1,bg);
  text(line,x,cy,ink,16)
 }
 // Hanging wayfinding panels stay upright as the concourse changes direction.
 function direction(y,label,dir,colour){
  const x=180,w=label.length*17+65;
  plate(x-w/2+2,y-14,w,36,'#1c344b43');
  plate(x-w/2,y-18,w,35,colour);
  r(x-w/2+2,y+12,w-4,3,gold);
  const ax=x-w/2+21;
  r(ax-11,y-13,23,22,white);
  c.save();c.translate(ax,y-2);c.rotate(dir*Math.PI/4);
  r(-2,-6,4,14,ink);
  for(let n=0;n<6;n++)r(-2-n,-8+n,4+2*n,2,ink);
  c.restore();
  text(label,x+15,y-2,white,17)
 }
 function departureBoard(y,a){
  if(y<-24||y>c.canvas.height+24)return;
  plate(13,y-19,334,39,ink);r(16,y+16,328,2,gold);
  for(const x of [100,207,265])r(x,y-14,2,25,deep);
  text(a.city.train,57,y-2,white,19);
  text(a.city.dest,153,y-2,gold,19);
  text(a.ticketGate||'--',236,y-2,a.ticketGate?gold:mist,19);
  text(a.checkedInAt!=null?'检票成功':a.closingSoon?'即将停检':'正在检票',305,y-2,a.closingSoon?'#ff8570':mint,16)
 }
 function hallSigns(a,hy,project){
  // Number the earlier gates in order along the same concourse.
  const first=parseInt(a.gate.labels[0],10)-4;
  for(let n=0;n<4;n++){
   const z=3090+490*n,y=hy+a.z-z;
   if(y<(a.z<3040?50:-38)||y>hy-58)continue;
   const side=n%2===0,shift=project(z);
   const x=clamp((side?0:304)+shift,0,304);
   plate(x,y,56,35,ink);r(x+3,y+30,50,3,gold);
   text((first+n)+'A',x+28,y+15,white,18);
   if(n>=2)for(let v=0;v<3;v++)hintArrow(180+shift,y+v*13,'#c39663');
  }
  const pace=a.strideLoad;
  if(pace>0){
   for(let i=0;i<Math.round(12*pace);i++){
    const x=i%2?7+i%5*5:353-i%5*5;
    const y=(a.z*1.9+73*i)%(hy+120)-50;
    r(x,y,2,(35+i%3*13)*pace,'#fffceaab')
   }
  }
 }
 // A reader only lights up when the traveller has stopped at it. Its
 // pointer and generous touch area also include the physical pad or bag.
 function hotspot(a,h){
  const kind=a.needs;
  if(!kind||kind==='excuse')return null;
  if(kind==='cup'||kind==='balance')return a.work.coffee.wipe?null:cupView.spot(a,h);
  if(kind==='wheel')return workerView.spot(a,h);
  if(kind==='floor'||kind==='tray')return chapterView.spot(a,h);
  if(a.perspective&&a.stage<3&&kind!=='apology')return transferView.reader(a,h);
  if(kind==='steady'){
   const p=a.gate.riders.find(p=>p.event===a.ride.pram);
   const x=Math.round(p.x),y=Math.max(36,Math.round(h-85+a.z-p.z-112));
   return {x,y,left:x-56,top:y-32,w:112,h:105,kind,name:'扶一把'}
  }
  if(kind==='apology'){
   const px=a.perspective?hallView.camera(a,h).hero:a.x;
   const x=Math.round(Math.max(86,Math.min(274,px))),y=h-34;
   return {x,y,left:x-74,top:y-30,w:148,h:60,kind,name:'对不起！'}
  }
  if(kind==='end'&&a.perspective)return hallView.reader(a,h);
  const bag=kind==='bag',g=a.gate;
  const x=g.xs[a.lane]+(bag?23:27);
  const y=Math.round(h-85+a.z-g.z-(bag?228:41));
  const name=kind==='metro'?'刷码':bag?'拿包':'刷证';
  return {x,y,left:x-49,top:y-31,w:98,h:bag?136:85,kind,name};
 }
 const reducedMotion=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)');
 function scanner(s){
  const {x,y,kind,name}=s,bag=kind==='bag'||kind==='laptop';
  const flash=Math.sin(t*7)>0;
  if(kind==='steady'){
   plate(x-48,y-25,96,50,ink,flash?gold:white);
   plate(x-46,y-23,92,46,'#ffb835');
   r(x-41,y-20,82,3,'#fff0ab');r(x-42,y+16,84,4,'#c95727');
   for(let j=0;j<10;j++)r(x-10+j,y+24+j,21-2*j,1,ink);
   for(let j=0;j<7;j++)r(x-7+j,y+22+j,15-2*j,1,gold);
   text(name,x,y,ink,22);return
  }
  const padX=x+(bag?0:5),padY=y+(bag?77:37);
  if(!bag){
   plate(padX-11,padY-9,22,18,ink);
   r(padX-8,padY-6,16,12,flash?gold:'#fff5af');
   r(padX-6,padY-1,12,3,ink)
  }else{
   for(let d of [-1,1])for(let u of [-1,1]){
    r(padX+d*17-1,padY+u*18-1,3,3,white);
    r(padX+d*14-4,padY+u*17-1,9,3,gold);
    r(padX+d*18-1,padY+u*14-4,3,9,gold)
   }
  }
  // The target stays fixed. Only the rim and the reader light pulse.
  plate(x-45,y-25,90,52,ink,flash?white:ink);
  plate(x-43,y-23,86,47,'#ffc549');r(x-39,y-21,78,3,'#ffec9c');r(x-40,y+17,80,4,'#e28a39');
  for(let j=0;j<8;j++)r(padX-8+j,y+22+j,16-2*j,1,ink);
  for(let j=0;j<6;j++)r(padX-6+j,y+21+j,12-2*j,1,gold);
  if(kind==='metro'){
   plate(x-33,y-13,19,27,white);r(x-27,y+9,7,2,ink);
   for(let j=0;j<7;j++)for(let k=0;k<7;k++)
    if([119,85,119,4,87,53,87][j]&(1<<k))r(x-30+k*2,y-9+j*2,2,2,ink)
  }else if(bag){
   plate(x-30,y-13,15,12,ink);plate(x-35,y-9,25,21,'#ec7844');r(x-32,y+2,19,3,white)
  }else{
   plate(x-36,y-10,27,20,white);r(x-32,y-6,6,6,green);r(x-33,y+1,8,4,green);r(x-22,y-5,10,3,deep);r(x-22,y+1,7,2,deep)
  }
  text(name,x+15,y-1,ink,name.length>=3?16:21)
 }
 function knockdown(x,y,fall,a){
  const {age,contact,depth}=fall;
  const dir=x<48?1:x>312?-1:fall.dir;
  if(fall.water&&age<.55){
   // The shoes skid across the reflected light before the pack hits.
   const k=smooth(age/FALL.land);
   for(const side of [-1,1]){
    const sx=x+side*7-dir*k*21;
    r(sx,y-6,dir*(8+13*k),3,'#2989ab');
    r(sx,y-7,dir*(7+11*k),2,'#e1ffff')
   }
  }
  if(a.tour)touristView.actor(c,a,x,y,1.64,t,dir,0);
  else if(a.work)workerView.actor(c,a,x,y,1.64,t,dir,0);
  else person.fall(c,x,y,age,dir,1.64);
  if(fall.water){
   // Two sprays, one from the heel and one on landing.
   for(const [start,origin] of [[0,x],[FALL.land,x+dir*11]]){
    const k=(age-start)/.45;
    if(k<0||k>=1)continue;
    for(let i=0;i<10;i++){
     const side=i%2?1:-1,range=21+(i*19)%36;
     const px=origin+side*(10+range*k),py=y-4-(14+(i*13)%24)*4*k*(1-k);
     const s=Math.ceil((1-k)*(i%3+3));
     r(px-1,py-2,s+2,s+4,'#1c7996');r(px,py-1,s,s+2,'#72deed');
     r(px,py-1,Math.min(2,s),2,white)
    }
   }
   return
  }
  if(age<.20){
   // A short, local flash where the two silhouettes meet.
   const fx=x+contact,fy=y-depth,k=age/.20;
   for(const [u,v] of [[-1,-1],[0,-1],[1,-1],[1,0],[-1,0],[-1,1],[1,1]]){
    for(let i=0;i<3;i++){
     const d=7+k*19+i*3;
     r(fx+u*d-2,fy+v*d-2,5,5,ink);
     r(fx+u*d-1,fy+v*d-1,3,3,i===2?white:gold)
    }
   }
  }
  const p=(age-FALL.land)/.31;
  if(p>=0&&p<1){
   for(const side of [-1,1])for(let n=0;n<3;n++){
    const dx=side*(21+n*7+p*16);
    const dy=-4-n*3-Math.sin(p*Math.PI)*(5+n*2);
    const size=Math.ceil((1-p)*(6-n));
    r(x+dx,y+dy,size+2,size,'#766a60');
    r(x+dx,y+dy-1,size+1,size,white)
   }
  }
 }
 function overhead(a,h,hy,lesson){
  const scroll=hy+a.z,cam=lesson?0:stationRoute.camera(a.z);
  const project=z=>lesson?0:Math.round(stationRoute.centre(z))-cam;
  // Close encounters line up at the runner's stopping distance so a
  // sidestep on a bend has the same clearance as one on a straight.
  const runnerOffset=project(a.z);
  const passengerX=z=>runnerOffset+Math.round((project(z)-runnerOffset)*smooth((Math.abs(z-a.z)-73)/98));
  // Insert the extra corridor between the exit and the arcade. The far
  // floor and its occupants only reach the player after walking its length.
  const link=a.link,nearScroll=scroll+(link?.travelled||0);
  const farScroll=nearScroll-(link?.length||0);
  if(lesson)drawFloor(c,360,h,scroll,'practice',t);
  else{
   stationRoute.paint(c,farScroll,cam,h);
   if(link&&farScroll-a.gates[0].z<h){
    const bottom=nearScroll-a.gates[0].z;
    if(bottom<h){
     c.save();c.beginPath();c.rect(0,Math.round(bottom),360,h);c.clip();
     stationRoute.paint(c,nearScroll,cam,h);c.restore()
    }
    drawExitLink(c,link,bottom,t)
   }
  }
  if(a.z<212)drawCarriage(c,scroll,smooth(.10+t/.4));
  for(const p of a.waves)if(p.type==='cross'||p.type==='child'||p.incident&&p.part===0){
   const dx=project(p.z0);
   c.save();c.translate(dx,0);
   const doorY=(p.part?farScroll:nearScroll)-p.z0;
   passengerDoor(p,doorY,p.dir);
   passengerDoor(p,doorY-10,-p.dir);
   c.restore()
  }
  if(a.stage===3)hallSigns(a,hy,project);
  if(a.stage>=3)drawTracks(c,scroll-END,t,a.checkedInAt!=null);
  for(const g of a.gates){
   if(g.kind==='end'&&a.stage<3)continue;
   c.save();c.translate(project(g.z),0);
   paintGate(a,g,(g.kind==='metro'?nearScroll:farScroll)-g.z);c.restore()
   if(g.kind==='up')drawRiders(g,farScroll,passengerX)
  }
  const approachingStreet=a.stage===0&&a.gate.ready&&!lesson;
  if(a.cleaner&&(a.stage===1||approachingStreet)&&Math.abs(farScroll-a.cleaner.z)<h+60){
   const p=a.cleaner;
   drawWetFloor(c,passengerX(p.z)+p.wetX,farScroll-p.z,p.width,t)
  }
  for(let i=a.waves.length-1;i>=0;i--){
   const p=a.waves[i],y=(p.part?farScroll:nearScroll)-p.z;
   if(p.encounter?.jostle||p.part>a.stage&&!(p.part===1&&approachingStreet)||y>h+70||y<-1)continue;
   c.save();c.translate(passengerX(p.z),0);
   if(p.type==='family'||p.part>=2&&p.state==='leave'){
    c.beginPath();c.rect(34,0,292,h);c.clip()
   }
   npc(p,y,a);c.restore()
  }
  return passengerX
 }
 function pursuit(a,view){
  if(a.fork||(a.turn&&a.turn.revealAt==null)){drawExitFork(c,view,a);return}
  if(a.ride?.lift){chapterView.lift(c,a,view);return}
  if(a.detouring&&a.stage===3){
   hallView.paint(c,{...a,z:a.z+a.link.travelled-a.link.length},view);
   chapterView.detour(c,a,view);return
  }
  const transfer=a.stage<3;
  if(transfer)transferView.paint(c,a,view);
  else hallView.paint(c,a,view);
  if(a.work)workerView.joint(c,a,view);
  const part=Math.min(3,a.stage),near=view.z??a.z;
  const people=a.waves.filter(p=>p.part===part&&!p.cabin&&p.state!=='gone'&&p.z>=near-155);
  const up=a.gates[1];
  if(transfer&&a.stage>=1&&near<up.z+up.length+276){
   people.push(...up.riders.filter(p=>p.z>=near-150));
   if(a.stage===1&&near>up.z+up.length-66)
    people.push(...a.waves.filter(p=>p.part===2&&p.state!=='gone'))
  }
  if(transfer&&a.gate.active&&a.gate.qs){
   for(const q of a.gate.qs)if(q.behind)people.push({...q.behind,x:q.x,behind:true})
  }
  people.sort((p,q)=>q.z-p.z);
  for(const p of people){
   if(p.encounter?.jostle)continue;
   c.save();
   if(a.stage===1&&p.part===2)c.globalAlpha=smooth((near-up.z-up.length+66)/51);
   // The glass doors hide people who've already crossed the upper landing.
   if(p.state==='leaving'&&p.lane!=null){
    const top=up.z+up.length;
    c.globalAlpha*=1-smooth((p.z-top)/34)*smooth((top-near-77)/28)
   }
   if(p.encounter){
    // The grab and apology poses are measured from the player's shoes.
    c.translate(-view.follow,0);npc(p,view.feet+a.z-p.z)
   }else{
    const s=view.scale(p.z-near),pt=view.project?.(0,p.z);
    // At shoulder height the two sprites must agree with the physical
    // clearance, even when the camera is following a turn at the edge.
    const align=p.clearance?1-smooth((Math.abs(p.z-near)-28)/60):0;
    const scale=s+(1-s)*align;
    const origin=pt?pt.x:view.X(0,s);
    c.translate(origin+(view.X(0,1)-origin)*align,Math.round(pt?pt.y:view.Y(s)));
    c.scale(scale,scale);
    if(p.behind)person(c,p.x,0,p.type,t,p.moving?1:0,0,1.12);
    else if(p.type==='pram')drawPram(c,p.x,0,p.lane===0?1:-1,p.event?.tilt||0,t);
    else if(p.lane!==undefined){
     const moving=p.state==='leaving'||p.state==='walking';
     const glance=p.pair&&p.state==='riding'&&a.ride?.pinned&&a.ride.lane===p.lane;
     const turn=glance&&a.ride.blockedTime>(p.side===1?.4:1.55)&&a.ride.blockedTime<3.6;
     const haste=p.hurryAt!=null;
     person(c,p.x,0,p.type,t+p.side,moving?(haste?2:1):0,turn?-p.side:p.state==='leaving'?Math.sign(p.x-180):0,glance?1.38:1.26)
    }else npc(p,0,a)
   }
   c.restore()
  }
  if(a.stage===0&&(view.cabin||!a.opening&&a.z<=160)){
   drawMetroCar(c,view,a);
   if(view.cabin)drawCarCrowd(c,view,a,false,t)
  }
  // Blend the whole junction away as the camera turns, keeping the
  // runner and controls crisp in front of both environments.
  // Finish the dissolve even if the player releases the rail halfway.
  if(a.turn&&a.t-a.turn.revealAt<.2){
   if(!forkLayer)forkLayer=document.createElement('canvas');
   if(forkLayer.width!==360||forkLayer.height!==view.h){
    forkLayer.width=360;forkLayer.height=view.h
   }
   const layer=forkLayer.getContext('2d');
   layer.imageSmoothingEnabled=false;
   drawExitFork(layer,view,a);
   c.save();c.globalAlpha=smooth(Math.min((1-a.turn.progress)/.45,1-(a.t-a.turn.revealAt)/.2));
   c.drawImage(forkLayer,0,0);c.restore()
  }
 }
 function draw(canvas,a,idle=0){
  c=canvas.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
  t=a.t+(a.inDoor?idle:0);
  const hall=a.stage===3,lesson=a.lesson!==undefined;
  const load=hall?a.strideLoad:a.running?1:0;
  const h=canvas.height,view=a.perspective?(a.stage<3?transferView:hallView).camera(a,h):null;
  if(a.work?.coffee.scene==='cup'){sipView.draw(c,a,h);return}
  if(a.tour?.route.active){touristScene.route(c,a,h,t,view);return}
  const hy=view?view.feet:h-85+Math.round(2*load);
  const passengerX=view?null:overhead(a,h,hy,lesson);
  if(view)pursuit(a,view);
  const base=view?view.hero:a.x+passengerX(a.z);
  const grab=a.caught?.encounter.jostle?jostle(a.caught,base,hy,view,passengerX):null;
  const x=base+(grab?Math.round(grab.dir*grab.pull*5):0);
  const scroll=hy+a.z,link=a.link;
  if(load>0){
   for(let i=0;i<Math.round(7*load);i++){
    const drift=Math.floor((hall?a.stride.phase*19:t*106)+7*i)%37;
    const trail=x+(i%2?1:-1)*(7+i*2)-(hall?a.stride.vx*drift/420:0);
    r(trail,hy+drift,i%2+1,(7+i%4)*load,i%2?white:'#ffdc56');
   }
  }
  // Warm player marker keeps the cap readable amid commuters.
  const lean=!view&&!lesson&&a.speed>0&&!a.focus?stationRoute.heading(a.z):0;
  const atCounter=!!a.work?.coffee?.scene;
  if(!a.caught&&!atCounter){
   plate(x-23,hy+6,46,7,gold);
   for(let k=0;k<7;k++)r(x-7+k,hy+13+k,15-2*k,1,ink);
   for(let k=0;k<5;k++)r(x-5+k,hy+11+k,11-2*k,1,gold)
  }
  if(a.slip>0){
   // Feet remain anchored even when the runner is steadying their upper body.
   const k=1-a.slip/.68;
   for(let j=0;j<6;j++){
    const d=j%2?1:-1,rise=Math.sin(Math.PI*k);
    const sx=x+d*(13+k*(24+j*3)),sy=hy-rise*(7+j*3)+j;
    r(sx,sy,4,3,'#6b3328');r(sx,sy,2,1,'#ffdea4')
   }
   c.save();c.translate(x,hy);c.rotate(Math.sin(3*Math.PI*k)*(1-k)*.38);c.translate(-x,-hy)
  }
  if(a.fall)knockdown(x,hy,a.fall,a);
  else if(!atCounter){
   const still=a.speed<5||a.belt||a.ride?.belt||a.onEscalator&&!a.ride.walking;
   const reply=a.caught?.encounter.reply??0;
   const bow=Math.round(5*smooth(reply/.21)*(1-smooth((reply-.29)/.28)));
   const squeezing=a.pressing;
   const blocked=a.ride?.pinned;
   // Lift the shoulders to look for a gap, then settle back without
   // moving either foot. Input pressure sets the amplitude of the lean.
   const glance=blocked&&!reducedMotion?.matches?a.ride.lean||0:0;
   const dir=blocked?glance*1.65:squeezing?a.shoulderDir:a.inDoor&&a.opening.beat===3?a.opening.side:Math.abs(a.face)>.3?a.face:lean*1.6;
   if(a.tour)touristView.actor(c,a,x,hy,1.64*(view?.zoom||1),t,dir,bow);
   else if(a.work)workerView.actor(c,a,x,hy,a.work.actorScale*(view?.zoom||1),t,dir,bow);
   else if(blocked)person.peek(c,x,hy,t,Math.sign(glance)||1,Math.abs(glance),1.64);
   else if(hall&&!a.caught&&!a.slip){
    const stride=a.stride,brake=stride.brake/HALL.plant;
    const dash=a.running||a.coasting;
    // Both gaits use eight frames per two steps. Keep the planted foot
    // in phase when switching gaits and when the runner lets off the gas.
    const time=still?t:stride.phase*4/(dash?22:14);
    const tilt=still?0:clamp(stride.vx/170,-1,1)*(.41+.59*load);
    if(brake>0){
     for(const side of [-1,1])for(let n=0;n<3;n++){
      const sx=x+side*(15+(1-brake)*(16+9*n)),sy=hy-1-(1-brake)*(4+8*n);
      r(sx,sy,1+brake*5,3,'#675d52');r(sx,sy-1,1+brake*5,2,white)
     }
    }
    person.stride(c,x,hy,time,still?0:dash?2:1,dir,1.64,tilt,brake,a.running?1-load:0)
   }else if(view?.cabin&&squeezing){
    person.squeeze(c,x,hy,a.shoulderLoad>.6?3/12:t,dir,a.opening.strain,1.64*view.zoom)
   }else if(view?.cabin){
    const lean=a.inDoor&&a.speed>0?a.opening.side*(1-smooth((a.z-118)/60))*.64:0;
    person.stride(c,x,hy,t*.86,still?0:1,dir,1.64*view.zoom,lean,0,0)
   }else person(c,x,hy,a.belt||a.ride?.belt?'unpacked':'hero',t,still?0:a.running?2:1,dir,1.64,bow)
  }
  if(view?.cabin)drawCarCrowd(c,view,a,true,t);
  if(a.caught){
   if(grab)tug(a.caught,grab,x,hy);
   else if(a.caught.type==='child')scolding(a,x,hy);
   else{grabPack(x,hy,a.caught);familyTalk(a,x,hy)}
   if(!a.caught.encounter.brief)apologyBubble(a,x,hy)
  }
  if(a.slip>0)c.restore();
  if(a.gate?.ready&&a.focus){
   c.save();c.translate(9,-9);plate(x+14,hy-45,17,16,green);r(x+18,hy-37,2,2,white);r(x+20,hy-35,3,2,white);r(x+22,hy-37,2,2,white);r(x+24,hy-39,2,2,white);r(x+26,hy-41,2,2,white);c.restore();
  }
  if(a.tray||a.floorCheck)chapterView.action(c,a,h);
  else if(a.needs&&!atCounter&&!['wheel','excuse','cup','balance'].includes(a.needs)&&!a.caught)scanner(hotspot(a,h));
  if(view?.cabin&&a.inDoor&&a.opening.called!=null&&!a.caught){
   // Only the spoken reply uses a speech balloon, after the tap.
   if(a.t-a.opening.called<.48){
    const u=clamp(Math.round(view.hero)-a.opening.side*18,42,318),v=Math.round(hy-78*view.zoom);
    plate(u-38,v-16,76,32,white);text('借过！',u+3,v,ink,18);
    const tail=u+a.opening.side*16;
    for(let i=0;i<8;i++)r(tail-8+i,v+15+i,17-i*2,1,ink);
    for(let i=0;i<6;i++)r(tail-6+i,v+13+i,13-i*2,1,white)
   }
   // Put the next direction in the gap itself, clear of the backpack.
   const m=a.opening,turn=a.turnInGap,d=turn?-a.doorDir:a.doorDir;
   const motion=!reducedMotion?.matches;
   if(m.beat<3){
    const pulse=motion?Math.sin(t*12):0;
    const row=m.rows[m.beat+Number(turn)],gap=view.cabin(row.aim,row.z);
    const show=!m.committed||turn;
    const u=clamp(gap.x+d*(3*pulse-6),32,328),v=gap.y-26*gap.s;
    if(show)for(const offset of [0,14])for(let i=-5;i<=5;i++){
     const px=u+d*(offset-2*Math.abs(i)),py=v+i*2;
     r(px-5,py-2,11,6,ink)
    }
    if(show)for(const offset of [0,14])for(let i=-5;i<=5;i++){
     const px=u+d*(offset-2*Math.abs(i)),py=v+i*2;
     r(px-3,py,7,2,offset?(a.braced?gold:mint):white)
    }
    // Two small pressure marks sit on the side that actually closed in.
    if(a.shoulderLoad>.35){
     const side=m.rows[m.beat].reluctant.dir;
     const cx=x+side*36,cy=hy-53;
     for(const edge of [2,0])for(const dy of [-1,1])for(let j=0;j<4;j++){
      const px=cx+j*side*3,py=cy+dy*(4+j*2);
      r(px-edge,py-edge,4+2*edge,3+2*edge,edge?ink:gold)
     }
    }
    if(motion&&a.forward&&m.strain>.5){
     const beat=t*1.9%1;
     const sx=x-a.shoulderDir*(27+beat*10)*view.zoom,sy=hy-(53-beat*beat*14)*view.zoom;
     if(beat<.85){
      r(sx-3,sy-3,7,9,ink);r(sx-1,sy-6,3,6,ink);
      r(sx-1,sy-2,3,6,'#5de5ff');r(sx-1,sy-2,2,3,white)
     }
    }
   }
   const age=a.t-m.changedAt;
   if(motion&&age<.24){
    const side=m.rows[m.beat-1].side;
    for(let i=-1;i<=1;i++){
     const reach=45+age*72,px=x+side*reach,py=hy-55+i*(10+age*28);
     for(let j=0;j<4;j++)r(px+j*side*3,py+j*i*2,4,4,ink);
     for(let j=0;j<4;j++)r(px+1+j*side*3,py+1+j*i*2,3,2,i?white:gold)
    }
   }
  }
  if(a.ride?.pram?.helped){
   const p=a.ride.pram;
   const pos=view?.project(a.gate.xs[a.ride.lane],a.z+74,85);
   if(p.stop-p.release<1.28)sign('谢谢你！',pos?.x??a.gate.xs[a.ride.lane],pos?pos.y-21:hy-178,96,green,17)
  }
  if(a.ride?.pinned){
   const age=a.ride.blockedTime||0;
   const side=age<1.6?-1:1;
   const speaker=a.gate.riders.find(p=>p.pair&&p.lane===a.ride.lane&&p.side===side);
   if(speaker&&age>.26&&age<3.3){
    const pos=view?.project(speaker.x,speaker.z,76);
    const u=clamp(pos?.x??speaker.x,56,304),v=(pos?.y??hy-144)-18;
    plate(u-49,v-15,98,30,'#fffbed');
    text(side===-1?'几号口啊？':'我找找票…',u,v,ink,16);
    for(let i=0;i<8;i++)r(u-7+i,v+13+i,15-2*i,1,ink);
    for(let i=0;i<6;i++)r(u-5+i,v+12+i,11-2*i,1,'#fffbed')
   }
  }
  if(a.block?.crowd&&a.pressure){
   const gap=a.pressure,dist=gap.z-a.z;
   const s=view?.scale(dist);
   const u=view?(view.project?.(gap.exitX,gap.z).x??view.X(gap.exitX,s)):gap.exitX+passengerX(gap.z);
   const v=(view?view.Y(s):hy-dist)+10+3*Math.sin(t*9);
   hintArrow(u,v,green);hintArrow(u,v+9,gold)
  }
  if(a.block&&!a.fall){
   const b=a.block;
   if(b.reaction>0){
    for(const dir of [-1,1])for(let n=0;n<3;n++){
     const px=x+dir*(23+n*3),py=hy-40-n*9;
     r(px-1,py,6,3,ink);r(px,py,4,2,gold)
    }
   }
   if(a.lesson===1)for(let d of [-1,1]){
    if(x+d*48<33||x+d*48>327)continue;
    for(let i=0;i<6;i++)r(x+d*(41-i+Math.sin(t*12)*3),hy-25-i,4,2*i+2,i===5?white:'#d4472d')
   }
  }
  if(a.rebuke&&!a.caught&&!a.fall&&!a.needs&&!a.ride)brush(a,x,hy);
  else if(!a.focus&&!a.inDoor&&(!a.locked||a.fall)&&!a.detouring)for(const p of a.waves){
   if(a.fall&&!(a.fall.water?p.type==='cleaner':p.hit&&p.type==='cross'))continue;
   if(p.part>a.stage||p.met||p.z-a.z>205)continue;
   c.save();if(!view)c.translate(passengerX(p.z),0);
   dialogue(p,scroll-p.z,a,view);c.restore()
  }
  if((!view&&a.t===0||a.lesson===0)&&a.z<62){
   plate(x-15,hy-109,30,24,ink);
   text('你',x,hy-98,gold,16);
   for(let j=0;j<6;j++)r(x-6+j,hy-85+j,12-2*j,1,ink)
  }
  if(a.lesson===1){
   const y=hy+a.z-a.waves[0].z;
   if(y<hy-4)for(const lane of [102,258]){
    hintArrow(lane,y-10+4*Math.sin(t*5),green);
    hintArrow(lane,y+2+4*Math.sin(t*5),green);
   }
  }
  if(!lesson){
   if(!view&&a.z<110)direction(29,'铁路出发',1,'#166456');
   if(link&&!a.turn&&(a.detouring||a.stage===0)){
    const next=link.travelled>link.post;
    direction(29,next?(link.returnTo?'返回岔口':'返回'+a.city.street):'绕行 '+(link.length/12)+' 米',next?0:link.side,'#86442f')
   }else if(!view&&a.stage===1&&a.z<910)direction(29,'虹桥商业街',-1,'#694030');
   if(!view&&a.z>=1060&&a.z<1252)direction(29,'铁路出发',1,'#24496b');
   if(!view&&a.z>=a.gates[1].z+a.gates[1].length&&a.z<1940)direction(29,'进站安检',-1,'#145e60');
  }
  if(!view&&a.stage===3&&a.z<3040&&a.hallStart)departureBoard(29,a);
  if(!view&&a.stage===3&&a.closingSoon&&a.z>=3040){
   const left=STATION.remaining(a.time);
   if(left>106||left<=60&&left>46)sign(a.city.dest+'  '+(a.ticketGate||'')+'  即将停检',180,32,226,ink,16)
  }
  if(a.crowded&&(a.block?.crowd||a.ride?.pram?.braked)){
   const pulse=1+Math.sin(t*7.5);
   for(const side of [0,1]){
    for(let i=1;i<=5;i++){
     const w=2+i*(3+pulse);
     r(side?360-w:0,0,w,h,'#fa42241c')
    }
   }
  }
  if(atCounter)cupView.draw(c,a,h);
  else if(a.work)workerView.feedback(c,a,h);
  if(a.closingSoon&&STATION.remaining(a.time)<=60){
   const flash=Math.round(t*5)%2;
   r(0,0,360,4,flash?gold:red);r(0,h-4,360,4,flash?gold:red);
  }
 }
 function scene(canvas,seconds,end,ticketGate,city,work,tour){
  c=canvas.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
  if(end){drawDeparture(c,seconds,end==='win',ticketGate,city,work,tour);return}
  drawShanghai(c,seconds);
  const x=133+Math.round(4*Math.sin(seconds*4));
  r(x-1,222,72,5,'#8e747a');r(x+5,227,57,2,'#bf9685');
  if(work){
   workerView.portrait(c,x+25,224,1.82,seconds,1,true);
   workerView.luggage(c,x+61,225,1.52,true)
  }else paintStudent(c,x,148,'go',Math.floor(seconds*9));
 }
 return {draw,scene,hotspot}
})();
