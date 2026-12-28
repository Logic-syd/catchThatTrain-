// The metro platform and exit hall are one flight apart. The chase camera
// follows the slope; offset each tread back to a level surface for rendering.
function drawPlatformStairs(c,v){
 const foot=PLATFORM.start,top=PLATFORM.top,count=13,step=(top-foot)/count,rise=PLATFORM.rise/count;
 if(v.z>top+146)return;
 const P=v.project,round=Math.round;
 const ink='#19263d',deep='#334e66',slate='#5d7b91',silver='#a7c7cc';
 const ice='#e1eeea',white='#fffee9',gold='#ffc348',teal='#087568';
 function rect(x,y,w,h,tint){
  c.fillStyle=tint;c.fillRect(round(x),round(y),round(x+w)-round(x),round(y+h)-round(y))
 }
 function face(tint,b,d,e,f){
  c.fillStyle=tint;c.beginPath();c.moveTo(round(b.x),round(b.y));
  c.lineTo(round(d.x),round(d.y));c.lineTo(round(e.x),round(e.y));
  c.lineTo(round(f.x),round(f.y));c.closePath();c.fill()
 }
 function strip(l,r,n,f,tint,h=0,k=h){
  face(tint,P(l,n,h),P(l,f,k),P(r,f,k),P(r,n,h))
 }
 function panel(x,n,f,lo,hi,tint){
  face(tint,P(x,n,lo),P(x,n,hi),P(x,f,hi),P(x,f,lo))
 }
 function tactile(n){
  const b=P(180,n),d=P(180,n+23);
  if(d.y>v.h||b.y<0)return;
  strip(20,340,n,n+23,'#bc7132');
  strip(21,339,n+2,n+22,gold);
  strip(21,339,n+20,n+22,'#fff5a2');
  if(b.y-d.y<5)return;
  for(let j=0;j<2;j++){
   const z=n+7+j*9,p=P(180,z),s=p.s;
   for(let i=-16;i<16;i++){
    const x=p.x+(i+.5)*9.8*s;
    rect(x-2*s,p.y-1,4*s,3,'#c18234');
    rect(x-2*s,p.y-1,3*s,1.5,'#fff0a1')
   }
  }
 }
 tactile(top+9);
 tactile(foot-32);
 // Grey granite risers, inset rubber grips and brass safety nosings.
 for(let i=count-1;i>=0;i--){
  const n=foot+i*step,f=n+step;
  const l=P(11,n),r=P(349,n),back=P(180,f);
  if(back.y>v.h||l.y<0)continue;
  const s=l.s,y=round(l.y-rise*s),width=round(r.x)-round(l.x);
  rect(round(l.x),y,width,round(l.y)-y,slate);
  rect(round(l.x),y,width,Math.max(1,2*s),deep);
  strip(11,349,n,f,i%2?'#c3d5d9':'#cbdcde',rise,0);
  // Keep the edge readable even at the far end of the platform.
  const edge=i===count-1||i===0;
  rect(round(l.x),y-1,width,1,edge?gold:ice);
  if(y-back.y>3){
   rect(round(l.x),y-3,width,1,edge?'#ffe791':'#748d9e');
   for(const off of [-71,71]){
    const x=l.x+(169+off)*s;
    rect(x,y-4,1,round(l.y)-y+4,'#203d553e')
   }
  }
  for(const side of [-1,1]){
   const x=side<0?l.x:r.x;
   rect(x,y-1,-side*24*s,Math.max(1,2*s),gold);
   if(y-back.y>5){
    rect(x-side*18*s,y-1,-side*5*s,1,'#ffec9f');
    rect(x-side*39*s,y-4,-side*9*s,1,'#edf6ec');
    rect(x-side*52*s,y-4,-side*4*s,1,'#edf6ec')
   }
  }
 }
 for(const d of [-1,1]){
  const x=180+d*157;
  // Side stringers hide the ends of the treads. Two levels of handrail
  // run out onto the flat landings rather than ending at the last riser.
  for(const [n,f] of [[top,top+24],[foot,top],[foot-20,foot]]){
   strip(x-18*d,x+18*d,n,f,'#203b5838');
   strip(x-5*d,x+16*d,n,f,deep,8);
   strip(x-5*d,x+13*d,n,f,silver,10);
   panel(x-5*d,n,f,0,9,slate);
   panel(x,n,f,10,57,'#46889eda');
   panel(x,n,f,14,54,'#94e4e6a3');
   panel(x,n,f,16,19,ice);
   panel(x,n,f,33,38,deep);
   panel(x,n,f,37,39,ice);
   panel(x,n,f,54,60,ink);
   strip(x-6*d,x+6*d,n,f,ink,60);
   strip(x-4*d,x+4*d,n,f,teal,62);
   strip(x-3*d,x,n,f,'#80e2c3',63)
  }
  for(const z of [foot+9,foot+54,foot+112]){
   for(const shift of [0,10]){
    const b=z+shift;
    face('#effffa77',P(x,b,21),P(x,b+5,21),P(x,b+16,53),P(x,b+11,53))
   }
  }
  for(const z of [top+24,top,foot+step*9,foot+step*4,foot,foot-20]){
   const p=P(x,z),s=p.s;
   function bar(dx,dy,w,h,k){rect(p.x+dx*s,p.y+dy*s,w*s,h*s,k)}
   bar(-5,-62,10,64,ink);bar(-4,-59,8,59,slate);
   bar(-3,-58,5,57,silver);bar(-3,-57,2,54,white);
   bar(-5,-65,10,7,deep);bar(-4,-64,8,3,teal);
   bar(-6,-8,12,10,deep);bar(-5,-7,8,3,ice);
   if(z===foot-20){
    bar(-11,-54,22,32,ink);bar(-9,-52,18,28,teal);
    for(let i=0;i<6;i++)bar(-1-i,-47+i,2+2*i,1.5,white);
    bar(-2,-42,4,10,white);bar(-7,-29,14,2,gold)
   }
  }
 }
}
