// A short-haired commuter in rolled sleeves, with a cross-body computer
// bag and a separate wheeled case. Geometry is relative to the shoes.
const workerView=(()=>{
 const ink='#192239',navy='#273552',slate='#495277',blue='#5479a1',sky='#89bad0',
  white='#fff8e0',shirt='#c8e5e9',skin='#ffcb95',shade='#d98260',coral='#f56743',
  red='#ad3942',gold='#ffc545',lemon='#ffec8c',mint='#99e7ca',green='#126857';
 const R=Math.round;
 function draw(c){
  function r(x,y,w,h,k){
   c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))
  }
  function box(x,y,w,h,k,b=ink,d=1){
   r(x+d,y,w-d*2,h,b);r(x,y+d,w,h-d*2,b);r(x+d,y+d,w-d*2,h-d*2,k)
  }
  function line(x,y,u,v,size,k){
   const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
   for(let j=0;j<=n;j++)r(x+(u-x)*j/n-size/2,y+(v-y)*j/n-size/2,size,size,k)
  }
  function label(msg,x,y,k,size){
   c.font=size+'px Arrival,sans-serif';c.fillStyle=k;
   c.textAlign='center';c.textBaseline='middle';c.fillText(msg,R(x),R(y))
  }
  return {r,box,line,label}
 }
 function hair(c,front=false,blink=false){
  const {r,box}=draw(c);
  box(-10,-13,20,16,ink);box(-8,-16,16,20,ink);r(-5,-17,9,2,ink);
  r(4,-16,3,2,ink);r(3,-18,4,2,ink);r(-9,-12,18,11,navy);
  r(-7,-15,14,9,navy);r(-5,-16,6,2,navy);
  r(-5,-14,8,2,slate);r(-7,-12,4,2,slate);r(-8,-10,2,2,slate);
  r(-4,-14,4,1,'#7c7890');r(4,-13,2,1,slate);
  for(const d of [-1,1]){
   box(d*9-2,-4,5,6,shade);r(d*9-1,-3,3,2,skin)
  }
  if(!front){
   r(-8,-3,16,3,navy);r(-8,-1,2,3,ink);
   for(let i=0;i<5;i++)r(-7+i*3,1+i%2,3,2,ink);
   r(4,-9,4,7,ink);r(2,-5,4,6,ink);r(6,-11,2,3,navy);
   r(-7,-7,4,1,slate);
   r(-10,-6,3,2,ink);r(7,-6,3,2,ink);return
  }
  box(-9,-9,18,15,shade);r(-7,-9,14,12,skin);r(-6,3,11,1,skin);
  for(let i=0;i<4;i++){r(-9+i,-10,3,6-i,navy);r(6-i,-10,3,3-i/2,navy)}
  r(-2,-11,5,3,navy);r(-3,-10,2,3,navy);
  for(const d of [-1,1]){
   const x=d*5;
   box(x-4,-6,8,6,'#ffe7bb');r(x-2,-5,3,1,white);
   r(x-1,-4+(blink?2:0),2,blink?1:3,ink);r(x-2,0,4,1,'#f49a77')
  }
  r(-2,-4,4,1,ink);r(-1,1,3,1,'#934350');r(2,0,1,1,'#934350')
 }
 function computer(c,x,y,scale=1){
  const {r,box}=draw(c);
  c.save();c.translate(R(x),R(y));c.scale(scale,scale);
  box(-5,-15,10,6,slate);r(-3,-13,6,3,ink);
  box(-10,-12,21,14,navy);
  r(-8,-11,17,3,blue);r(-7,-11,11,1,sky);r(-9,-8,2,7,slate);
  box(-8,-6,17,7,slate);r(-6,-5,12,1,blue);
  r(-2,-7,5,4,ink);r(-1,-6,3,2,mint);r(6,-10,2,3,gold);
  c.restore()
 }
 const parcels={
  '桂花糕':['#ad3942','#f56743','#ffe39a'],
  '枣糕':['#8e2f42','#c7473a','#ffc153'],
  '腊肠':['#964337','#d98643','#fff4c4'],
  '龙井茶':['#135d52','#1a9071','#fbe5a0'],
  '藕夹':['#7a3d62','#c65876','#ffdfa0'],
  '枣馍':['#b56739','#ffbb64','#fff9de']
 };
 function bundle(c,x,y,k=1,gift){
  c.save();c.translate(R(x),R(y));c.scale(k,k);
  const {r,box,line}=draw(c);
  const [trim,wrap,ribbon]=parcels[gift]||parcels['桂花糕'];
  line(-4,-8,-2,-15,2,ink);line(4,-8,2,-15,2,ink);r(-2,-15,5,2,ink);
  box(-8,-10,17,11,trim);
  r(-7,-9,14,7,wrap);r(-6,-9,12,1,ribbon);
  for(const i of [-5,0,5])r(i,-8,2,7,'#fff6b833');
  r(-7,-6,15,1,ribbon);r(-6,-3,13,1,ribbon);
  box(-3,-8,7,7,white,trim);r(-1,-6,3,3,trim);
  c.restore()
 }
 function luggage(c,x,y,k=1,gift=false,phase=0){
  c.save();c.translate(R(x),R(y));c.scale(k,k);
  const {r,box}=draw(c);
  for(const d of [-1,1]){
   box(d*6-2,-3,5,5,slate);r(d*6,-1+(R(phase)&1),2,1,sky)
  }
  box(-9,-22,19,21,red);box(-8,-21,16,19,coral,shade);
  r(-7,-20,13,16,'#f88734');r(-7,-20,13,2,gold);
  for(const u of [-5,-1,3]){r(u,-17,2,12,'#cd4d2a');r(u,-17,1,10,'#ffb84c')}
  r(-8,-8,16,2,ink);r(-6,-8,3,1,sky);r(4,-8,2,1,sky);
  box(1,-17,7,6,white,red);r(3,-15,3,2,green);
  r(-7,-3,3,2,ink);r(5,-3,3,2,ink);
  if(gift)bundle(c,-2,-19,.87,gift);
  c.restore()
 }
 function torso(c,front,blink,bag=true){
  const {r,box,line}=draw(c);
  box(-9,-2,18,17,shirt);r(-8,0,3,12,white);r(5,1,3,11,sky);
  r(-6,11,12,2,sky);r(-4,-4,8,5,ink);r(-3,-3,6,5,shade);
  r(-6,0,12,2,white);
  if(front){
   r(-2,3,4,2,ink);r(-1,5,2,8,blue);r(-1,6,1,6,navy);
   r(3,6,4,1,blue);r(4,4,1,2,red)
  }
  if(bag){
   line(7,1,-7,12,3,ink);line(7,1,-7,12,1,slate);
   if(!front)computer(c,-2,15,.86);
   else{r(-11,9,4,8,ink);r(-10,10,2,6,slate)}
  }
  c.save();c.translate(0,front?-4:-1);hair(c,front,blink);c.restore()
 }
 // Bottom-centre anchor for the same paper cup on a desk and in either hand.
 function takeaway(c,x,y,k,t,hand=0,tilt=0,spills=0){
  const {r,box}=draw(c);
  // Pivot at the thumb so a tilted cup stays in the player's grip.
  c.save();c.translate(R(x)-hand*5*k,R(y)-6*k);c.rotate(tilt);
  c.scale((hand||1)*k,k);c.translate(hand?5:0,6);
  for(let i=0;i<2;i++){
   const phase=(t*.9+i*.48)%1,dx=R(Math.sin(phase*7+i)),dy=R(phase*7);
   const steam=phase>.66?'#fff9e26b':'#fff9e2d9';
   r(i*4-2+dx,-17-dy,1,2,steam);r(i*4-3+dx,-18-dy,1,1,steam)
  }
  r(-5,-13,11,8,ink);r(-4,-6,9,6,ink);
  r(-4,-12,9,7,white);r(-3,-6,7,5,white);
  r(3,-11,2,6,'#efbf8a');r(2,-5,2,4,'#efbf8a');
  r(-4,-9,9,6,red);r(-4,-9,7,5,'#e44538');r(-4,-9,1,5,coral);
  // Two white lobes separated by the stepped groove of a coffee bean.
  r(0,-8,2,1,white);r(-1,-7,2,1,white);r(-1,-6,1,1,white);
  r(2,-7,1,1,white);r(1,-6,2,1,white);r(0,-5,2,1,white);
  box(-5,-16,11,4,'#653735');r(-6,-14,13,3,ink);
  r(-5,-13,11,1,'#77433b');r(-3,-15,5,1,'#b86e4c');
  if(spills){r(2,-12,2,2,'#9b4e31');r(3,-10,1,spills>1?4:2,'#9b4e31')}
  if(hand){
   box(-7,-9,6,6,skin);r(-5,-8,3,1,'#ffdea6');r(-5,-6,3,1,shade)
  }
  c.restore()
 }
 function portrait(c,x,y,k,t,dir=1,phone=false,bag=true,cup=true){
  // Front three-quarter pose for the office and the train window.
  c.save();c.translate(R(x),R(y));c.scale(dir*k,k);
  const {r,box,line}=draw(c);
  box(-9,-15,18,7,navy);
  for(const d of [-1,1]){
   box(d*5-4,-13,8,12,navy);r(d*5-3,-12,2,9,slate);
   box(d*5-4,-4,10,5,slate);r(d*5-3,-3,6,2,sky);r(d*5-3,-1,8,1,white)
  }
  c.translate(0,-28+(Math.sin(t*3)>.4?1:0));
  for(const d of [-1,1]){
   box(d*9-3,0,6,10,white);r(d*9-2,6,4,2,sky);
   const busy=d>0?phone:cup;
   if(!busy)box(d*9-2,8,5,6,skin)
  }
  torso(c,true,t%3.8>3.6,bag);
  if(cup){
   line(-9,10,-14,8,6,ink);line(-9,10,-14,8,4,skin);
   takeaway(c,-18,14,1,t,-1)
  }
  if(phone){
   line(10,10,11,6,6,ink);line(10,10,11,6,4,skin);
   box(5,-2,8,12,green);r(6,-1,6,9,mint);r(6,7,6,2,'#36a694');
   r(7,0,2,3,ink);r(8,0,1,1,sky);r(10,1,1,1,white);
   box(10,5,5,5,skin);r(11,7,3,1,shade)
  }
  c.restore()
 }
 function actor(c,a,x,y,k,t,dir,bow){
  const w=a.work,step=w.roll/15,fall=a.fall;
  const pressing=a.pressing;
  const motion=pressing||a.speed>6&&(!a.onEscalator||a.ride.walking)&&!a.ride?.belt;
  const brace=a.shoulderLoad||0;
  const pulse=pressing?Math.sin(t*14)*(.72-.62*brace):motion?Math.sin(step):0;
  const hurt=fall?Math.min(1,fall.age/.24,Math.max(0,(1.5-fall.age)/.85)):0;
  const lean=R(Math.max(-4,Math.min(4,-w.sway*.18+dir*(pressing?3.5:1.6))));
  const lift=w.joint.jam?w.joint.lift:w.lifted?Math.max(0,1-(a.t-w.joint.freeAt)*2):0;
  const bag=!a.belt&&!a.ride?.belt&&!a.tray;
  const carrying=bag||w.laptop;
  const {r,box,line}=draw(c);
  c.save();c.translate(R(x),R(y));c.scale(k,k);
  r(-13,0,26,2,'#17243c4d');
  // Alternating knees, soles and trouser cuffs, with a shorter step on stairs.
  for(const d of [-1,1]){
   const swing=d*pulse,heel=R(Math.max(0,swing)*(a.running?7:4)+hurt*2);
   const sx=d*4+R(swing*2),sy=-3-heel;
   line(d*4,-12,sx,sy,7,ink);line(d*4,-12,sx,sy,5,navy);
   line(d*4-1,-10,sx-1,sy,2,slate);
   box(sx-4,sy-1,8,5,ink);r(sx-3,sy,6,2,blue);
   r(sx-2,sy+1,4,1,white);r(sx-2,sy+2,4,1,slate)
  }
  box(-8,-15,16,6,navy);
  const bob=motion?R(-Math.abs(pulse)*(a.running?2:1)):Math.floor(t*1.6)%2;
  const bodyY=-28+bob+bow+(pressing?2:0)+R(hurt*18+brace*2);
  const side=a.luggageSide??1;
  const tight=a.inDoor||a.focus||a.onEscalator||a.climbing;
  const parked=w.coffee?.parked===true;
  // Plant the feet and lift the cup close to the chest as the gap narrows.
  const cupX=lean-side*(tight?16-R(6*brace):19),cupY=bodyY+14+R(pulse*1.5-6*brace);
  const handX=side*(11+(a.inDoor?-2:1))+R(w.sway*.18),handY=-13+R(hurt*9-lift*6);
  for(const d of [-1,1]){
   const swing=R(d*pulse*(a.running?5:3)),drag=bag&&d===side;
   const holding=d===-side&&!parked;
   const ex=drag?handX:lean+d*(holding?12:11),ey=drag?handY:bodyY+(holding?11:13+swing);
   line(lean+d*7,bodyY+4,ex,ey,6,ink);line(lean+d*7,bodyY+4,ex,ey,4,skin);
   box(lean+d*9-3,bodyY+1,7,10,shirt);r(lean+d*9-2,bodyY+2,4,4,white);
   r(lean+d*9-2,bodyY+8,5,1,blue);
   if(!drag){
    if(bag&&w.parcel.carried)bundle(c,ex,ey+13,.86,w.gift);
    if(holding){
     // Carry the parcel by the elbow and keep the wrist level.
     line(ex,ey,cupX+side*5,cupY-6,6,ink);line(ex,ey,cupX+side*5,cupY-6,4,skin)
    }else box(ex-2,ey-2,5,5,skin)
   }
  }
  c.save();c.translate(lean,bodyY);
  if(hurt)c.rotate(hurt*fall.dir*.86);
  torso(c,false,false,carrying);c.restore();
  if(parked){
   const tx=-side*24;
   r(tx-10,0,20,2,'#17243c4d');
   box(tx-7,-14,14,15,blue);r(tx-6,-10,12,2,slate);r(tx-5,-8,2,7,sky);
   box(tx-10,-15,20,5,sky);r(tx-9,-14,18,1,white);
   takeaway(c,tx,-14,1,t,0,0,w.coffee.spills)
  }else{
   const tilt=pulse*(a.running?.10:.055)-w.sway*.004+(hurt?hurt*fall.dir*.38:0);
   takeaway(c,cupX,cupY,1,t,-side,tilt,w.coffee?.spills)
  }
  if(bag){
   const bx=w.caseOffset(a)+R(hurt*11);
   const by=R((tight?10:12)-(a.running?3:0)-lift*9+hurt*4);
   r(bx-7,by,15,2,'#1b24354d');
   for(const dx of [-2,2]){
    line(handX+dx,handY,bx+dx,by-16,2,ink);
    line(handX+dx,handY,bx+dx,by-16,1,sky)
   }
   r(handX-4,handY-1,9,3,ink);box(handX-2,handY-3,6,5,skin);
   c.save();c.translate(bx,by);c.rotate((a.running?.13:0)+w.sway*.006-hurt*1.1);
   luggage(c,0,0,.84,w.parcel.carried?false:w.gift,w.roll*.14);c.restore()
  }
  c.restore()
 }
 function joint(c,a,v){
  const w=a.work,b=w.joint;
  if(!w.atJoint(a))return;
  const {r,box,label}=draw(c);
  const s=v.scale(b.z-a.z),y=v.Y(s),mid=v.X(180,s),left=b.side>0?b.inner:-b.outer;
  const width=b.outer-b.inner;
  c.save();c.translate(R(mid),R(y));c.scale(s,s);
  r(-300,-8,600,18,ink);r(-300,-7,600,4,'#768797');r(-300,6,600,3,'#ecdbbc');
  for(let i=-20;i<=20;i++){
   r(i*16,-3,7,9,'#667180');r(i*16,-3,7,2,white)
  }
  r(left,-15,width,31,ink);r(left+2,-13,width-4,27,green);
  for(let x=left+5;x<left+width-2;x+=9)r(x,-11,3,23,'#2d9080');
  for(const x of [left+9,left+114]){
   for(let i=0;i<8;i++)r(x+8-i,i-7,2*i+2,2,mint);
   r(x+6,-1,6,9,mint)
  }
  box(left+37,-14,69,28,green,white,2);label('走这里',left+71,0,white,17);
  c.restore()
 }
 function spot(a,h){
  const x=R(Math.min(275,Math.max(85,hallView.camera(a,h).hero+22)));
  const y=h-201;
  return {kind:'wheel',name:'上提行李箱',x,y,left:x-79,top:y-36,w:158,h:190}
 }
 function feedback(c,a,h){
  const w=a.work,{r,box,label}=draw(c);
  if(w.parcel.loose&&a.needs==='bag'){
   const p=w.parcel;
   box(31,13,298,80,ink,gold,2);
   bundle(c,61,63,2.1,w.gift);
   label(p.held?'把袋口扎紧…':w.gift+'的袋子松了！',202,37,gold,19);
   label(p.held?'进度满了自动拿走':'长按扎紧 · 轻点拎走转向慢',202,62,white,16);
   r(45,76,270,7,slate);r(45,76,270*p.progress,7,mint);
   return
  }
  if(w.joint.jam){
   const p=spot(a,h);
   const top=p.y-25;
   box(p.x-71,top,142,49,ink,gold,2);
   label('上提箱子',p.x+9,top+19,white,20);
   for(let j=0;j<8;j++)r(p.x-48-j,top+10+j,2*j+1,2,gold);
   r(p.x-51,top+17,7,9,gold);r(p.x-64,top+34,128,8,slate);
   r(p.x-64,top+34,128*w.joint.lift,8,gold);
   const arrowX=p.x+36,arrowY=h-111-Math.round(6*Math.sin(a.t*7));
   for(let j=0;j<9;j++)r(arrowX-j,arrowY+j,2*j+1,2,ink);
   r(arrowX-4,arrowY+8,9,15,ink);
   for(let j=0;j<6;j++)r(arrowX-j,arrowY+3+j,2*j+1,1,gold);
   r(arrowX-2,arrowY+9,5,12,gold);
   return
  }
  if(w.job){
   const q=w.job;
   box(71,15,218,58,ink,white,2);
   label(q.action==='now'?'处理群文件中':'正在回复老板',180,36,white,18);
   r(86,54,188,8,slate);r(86,54,188*q.elapsed/q.total,8,mint)
  }
 }
 return {draw,actor,hair,computer,luggage,bundle,takeaway,portrait,spot,feedback,joint}
})();
