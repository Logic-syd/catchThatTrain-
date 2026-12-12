const art=(()=>{
 const ink='#192239',white='#fff8df',green='#11786f',mint='#72e7bf',gold='#ffc341',red='#ee6151',deep='#364d67',blue='#6e91b1',mist='#cde1e0';
 let c,t;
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
  const ty=y+(pc.length-q.advance)*32+39;
  if(selected&&pc.length){r(x-19,y+18,38,ty-y-15,'#ffb32144');r(x-21,y+12,2,ty-y-12,gold);r(x+19,y+12,2,ty-y-12,gold)}
  for(let j=0;j<pc.length;j++){
   person(c,x,y+34+(j-q.advance)*32,pc[j].type,t+i*.49+j*.23,q.advance>0||j>0&&Math.sin(t*5+j)>.75?.8:0,0,.92)
  }
  if(front){
   plate(x-23,y-38,46,8,deep);
   r(x-21,y-36,42*clamp((g.age-front.start)/(front.end-front.start),0,1),4,waiting?gold:mint);
   if(waiting&&front.type==='phone'&&g.age>0){
    plate(x+11,y-15,28,16,white);text('···',x+25,y-9,ink);
   }
  }else if(!g.passed){
   hintArrow(x,y-25+Math.round(Math.sin(6*t)*2),green);
  }
  if(selected&&!g.entered)hintArrow(x,ty+3,gold)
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
 function paintGate(a,g,y){
  const isCurrent=g===a.gate,active=isCurrent&&g.active;
  const isUp=g.kind==='up',check=g.kind==='check',last=g.kind==='end';
  if(y<-55||y>c.canvas.height+215)return;
  r(34,y-12,292,24,'#41596e40');
  if(isUp){
   for(let i=0;i<3;i++){
    const x=g.xs[i],on=active&&a.lane===i,stair=i===1;
    plate(x-45,y-157,90,175,stair?'#9aaab0':'#466984');
    for(let n=0;n<16;n++){
     let yy=y-152+n*10+(stair?0:9-Math.floor(t*30)%10);
     r(x-37,yy,74,7,stair?'#f1e4c9':'#8ca8b3');
     r(x-37,yy+7,74,2,stair?'#b4a893':'#bfd8d5');
    }
    for(let j of [-44,38])r(x+j,y-152,6,160,on?gold:'#dde6dd');
    r(x-37,y+7,74,5,on?gold:mist);
    if(!stair){
     if(g.fast===i)person(c,x+18,y-103-(t*5%32),'office',t,0);
     else{person(c,x-15,y-58,'case',t,0);person(c,x+16,y-56,'bag',t,0);person(c,x-12,y-114,'office',t,0);person(c,x+13,y-111,'phone',t,0)}
    }
    if(!g.entered)sign(stair?'楼梯':'扶梯',x,y-12,62,on?green:ink)
   }
   sign('铁路出发   2F',180,y-183,142,deep,16)
  }else{
   if(check&&!g.entered)sign('先验身份证  再安检',180,y-181,190,ink,16);
   if(check&&a.belt)sign('拿回黄包！',g.chosen===0?105:255,y-216,120,green,16);
   if(g.kind==='metro')sign('地铁出站',180,y-62,114,green,16);
   for(let i=0;i<g.xs.length;i++){
    const x=g.xs[i],sel=(active&&closest(g.xs,a.tx)===i),chose=g.chosen===i;
    if(check)belt(x,y,g,chose);
    if(last){
     const isGoal=g.correct===i;
     r(x-48,y-79,96,43,ink);r(x-46,y-77,92,39,isGoal?green:deep);
     text(isGoal?'12A':i===0?'11A':'13A',x,y-58,white,25);
     if(!isGoal)r(x-26,y,52,5,red);
    }
    if(sel&&!g.entered){r(x-41,y+17,82,4,gold);r(x-41,y+21,82,2,'#bd722e')}
    door(x,y,sel,chose||(!g.entered&&sel&&g.ready&&!g.qs?.[i].remaining.length&&(!last||g.correct===i)));
    if(g.qs)paintQueue(g,g.qs[i],i,y,sel);
    else if(sel&&!g.entered)hintArrow(x,y+27,gold)
   }
  }
 }
 function family(x,y,t){
  for(let dx of [-17,17]){
   r(x+dx-7,y-14,15,6,ink);r(x+dx-6,y-13,13,3,'#ffcc90');
  }
  person(c,x-31,y,'mom',t,.83);
  person(c,x+31,y,'dad',t+.22,.95);
  person(c,x,y+1,'kid',t+.21,1)
 }
 function npc(a,y){
  let x=a.x,vel=a.type==='friend'?2:a.stopped?0:1,ph=t+a.phase;
  if(a.type==='family')family(x,y,ph);
  else person(c,x,y,a.type,ph,vel,Math.cos(ph)*.45);
  if(a.emote>0){plate(x-9,y-62,18,20,white);text('!',x,y-52,red,16)}
 }
 function platform(y,t){
  r(34,y+10,292,14,'#dc9e36');r(34,y+10,292,10,'#ffda57');
  for(let x=36;x<323;x+=7)r(x,y+14,4,4,'#d5942d');
  r(0,y+26,360,87,ink);r(0,y+29,360,74,deep);r(0,y+77,360,23,'#72929c');
  for(let x of [-9,253]){
   plate(x,y+29,116,76,white);r(x+2,y+65,112,7,green);r(x+15,y+35,85,27,deep);
   r(x+18,y+37,79,12,'#64879c')
  }
 }
 function hallSigns(a,hy){
  for(let n=0;n<4;n++){
   const y=hy+a.z-(3010+480*n);
   if(y<-27||y>hy-58)continue;
   let x=n%2===0?37:261;
   r(x,y+4,62,28,ink);r(x+2,y+6,58,24,deep);text((8+n)+'A',x+31,y+18,white,16)
  }
 }
 function draw(canvas,a){
  c=canvas.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
  t=a.t;
  let h=canvas.height,hy=h-(a.running?83:85);
  let zone=a.stage>=3?'hall':['metro','up','check'][a.stage];
  drawFloor(c,360,h,hy+a.z,zone,t);
  if(a.z<120)platform(hy+a.z,t);
  if(a.stage===3)hallSigns(a,hy);
  for(const g of a.gates)paintGate(a,g,hy+a.z-g.z);
  for(const p of a.waves){
   const y=hy+a.z-p.z;
   if(y>h+50||y<-1||p.z<a.z-5)continue;
   npc(p,y)
  }
  if(a.running){
   for(let i=0;i<7;i++){
    const k=(i%2?1:-1),x=a.x+k*(7+i*2);
    r(x,hy+(Math.floor(t*106+7*i)%37),i%2+1,7+i%4,i%2?white:'#ffdc56');
   }
  }
  // Warm player marker keeps the cap readable amid commuters.
  let x=a.x;
  r(x-16,hy+5,32,3,ink);r(x-13,hy+5,26,2,gold);
  person(c,x,hy,a.belt||a.ride?.belt?'unpacked':'hero',t,a.speed<5||a.belt||a.ride&&!a.ride.stairs?0:a.running?2:1,a.face);
  if(a.gate?.ready&&a.focus){
   plate(x+14,hy-45,17,16,green);r(x+18,hy-37,2,2,white);r(x+20,hy-35,3,2,white);r(x+22,hy-37,2,2,white);r(x+24,hy-39,2,2,white);r(x+26,hy-41,2,2,white);
  }
  if(a.needs){
   plate(x-23,hy+12,46,10,deep);r(x-21,hy+14,42*clamp(a.fill,0,1),6,gold)
  }
  if(a.block){
   for(let d of [-1,1]){if(x+d*48<33||x+d*48>327)continue;
    for(let i=0;i<6;i++)r(x+d*(41-i+Math.sin(t*12)*3),hy-19-i,4,2*i+2,i===5?white:'#d4472d')
   }
  }
  for(const p of a.waves){
   const y=hy+a.z-p.z;
   if(y>hy+5&&y<h+43)npc(p,y)
  }
  if((a.t===0||a.lesson===0)&&a.z<62){
   plate(x-15,hy-81,30,24,ink);
   text('你',x,hy-70,gold,16);
   for(let j=0;j<6;j++)r(x-6+j,hy-57+j,12-2*j,1,ink)
  }
  if(a.lesson===1){
   const y=hy+a.z-a.waves[0].z;
   if(y<hy-4)for(const lane of [102,258]){
    hintArrow(lane,y-10+4*Math.sin(t*5),green);
    hintArrow(lane,y+2+4*Math.sin(t*5),green);
   }
  }
  if(a.lesson===undefined&&a.t<.78&&hy>395){
   sign('虹桥火车站  到了！',180,32,172,green,16)
  }
  if(a.stage===3&&a.z<2790&&a.hallStart)sign('最后一段  直奔 12A',180,29,186,ink,16);
  if(a.time<=10){
   const flash=Math.round(t*5)%2;
   r(0,0,360,4,flash?gold:red);r(0,h-4,360,4,flash?gold:red);
  }
 }
 function scene(canvas,seconds,end){
  c=canvas.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
  drawShanghai(c,end?0:seconds);
  const x=end==='win'?160:133+Math.round(4*Math.sin(seconds*4));
  r(x-1,222,72,5,'#8e747a');r(x+5,227,57,2,'#bf9685');
  paintStudent(c,x,148,end?'look':'go',Math.floor(seconds*9));
  if(end){sign(end==='win'?'上车啦！':'差一点点…',x+92,117,90,end==='win'?green:ink,16);}
 }
 return {draw,scene}
})();
