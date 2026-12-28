// Side view at the security belt. The touch area, cup and moving arm all
// use the same origin, including on tall phones with more belt in view.
const sipView=(()=>{
 const rail=h=>Math.round(Math.max(0,h-390)*.35);
 function spot(h){
  const y=h-rail(h)-70;
  return {kind:'cup',name:'上滑或按住咖啡，喝一口',x:158,y,left:104,top:y-87,w:108,h:148}
 }
 const ink='#192239',deep='#273751',blue='#455f81',steel='#7497ad',ice='#d7eded',white='#fff9e2',
  mint='#8fefd3',green='#156a65',gold='#ffc545',lemon='#fff496',red='#da493f';
 const R=Math.round,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 function draw(c,a,h){
  const b=a.work.coffee,t=a.t,d=rail(h),top=d-h;
  const wet=b.wipe>0,drink=b.drinking,passed=drink&&b.elapsed>.33;
  const phase=wet?'spill':passed?'pass':drink?'sip':b.held?'lift':'ask';
  const low=Math.max(0,(b.elapsed-.34)/.19);
  const sip=drink?ease((b.elapsed-.12)/.12)*(1-ease(low)):0;
  const lift=drink?(b.from+(1-b.from)*ease(b.elapsed/.14))*(1-ease(low)):b.lift;
  const spill=wet?1-b.wipe/1.35:0;
  c.save();c.translate(0,h-d);c.imageSmoothingEnabled=false;
  function r(x,y,w,b,k){c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(b))}
  function box(x,y,w,b,k,border=ink,e=3){
   r(x+e,y,w-2*e,b,border);r(x,y+e,w,b-2*e,border);r(x+e,y+e,w-2*e,b-2*e,k)
  }
  function text(msg,x,y,k,size=16){
   c.fillStyle=k;c.textBaseline='middle';c.textAlign='center';c.font=size+'px Arrival,sans-serif';
   c.fillText(msg,R(x),R(y))
  }
  // Daylight through the station glazing and the far side of the queue.
  r(0,top,360,h,'#b7d8df');
  r(0,-328,360,114,'#d7e8e4');r(0,-267,360,77,'#ffefd0');
  for(let i=0;i<18;i++){
   const x=i*22-8,y=-196-(i*47)%46;
   r(x,y,21,59,'#becacc');r(x+2,y,4,58,'#b0c1cc');
   for(let j=1;j<5;j++)r(x+8,y+7*j,10,3,'#d9e3df')
  }
  for(let i=0;i<5;i++){
   const x=i*84+9;
   r(x,top,9,h,steel);r(x+2,top,4,h,ice);r(x+9,top,3,h,'#93b7c8');
   for(let j=0;j<33;j++)r(x+64-j*1.6,-370+j*6,7,6,'#ffffff38')
  }
  for(const y of [-277,-197,-166]){
   r(0,y,360,9,'#7494a7');r(0,y+1,360,4,ice);r(0,y+8,360,2,'#90afba')
  }
  const ceiling=top+R((-303-top)*.34);
  r(0,top,360,ceiling-top,'#68839e');
  for(let x=-90;x<450;x+=81)for(let y=top;y<ceiling;y+=3){
   const u=R(180+(x-180)*(1+(ceiling-y)*.003));
   r(u,y,77,3,'#a0b7bc');r(u+6,y,54,3,'#d4d7cc');r(u+2,y,6,3,ice);
   r(u+18,y,9,3,'#fff6d8')
  }
  r(0,ceiling,360,18,blue);r(0,ceiling+2,360,6,ice);r(0,ceiling+11,360,3,steel);
  const sy=R((ceiling-308)/2)-16;
  for(const x of [57,296]){
   r(x,ceiling+8,7,sy-ceiling,deep);r(x+2,ceiling+8,2,sy-ceiling,steel)
  }
  // Hanging station sign with an X-ray pictogram and a live lane lamp.
  box(26,sy+4,308,57,blue);
  box(26,sy,308,57,deep);r(32,sy+4,296,3,steel);r(32,sy+48,296,4,gold);
  r(46,sy+13,37,22,white);r(51,sy+17,27,19,deep);
  r(40,sy+36,48,3,white);r(55,sy+23,19,11,gold);r(61,sy+19,7,5,gold);
  text('安全检查',151,sy+26,white,24);
  r(222,sy+12,3,28,blue);
  text('0'+(a.lane+1),255,sy+26,white,22);
  box(280,sy+11,30,30,green,ink,2);
  for(let j=0;j<5;j++)r(292-j*2,sy+16+j*2,6+j*4,2,mint);
  r(292,sy+26,6,10,mint);
  // Distant partitions, X-ray curtain and striped casing behind the guard.
  r(0,-158,360,158,'#9bb2bf');r(0,-143,360,22,'#647e95');
  r(0,-148,360,4,'#e8f1e4');r(0,-126,360,4,ice);
  for(let i=0;i<7;i++){
   r(3+i*56,-122,3,122,'#7c99aa');r(6+i*56,-122,2,122,ice)
  }
  box(212,-183,183,187,'#abc8cf',blue);
  box(232,-154,142,147,deep);
  for(let i=0;i<11;i++)r(239+i*12,-150,8,105,'#435673');
  r(220,-175,140,11,steel);r(222,-174,41,4,white);
  r(208,-112,11,61,blue);r(211,-111,5,55,ice);
  drawSipOfficer(c,phase,t);
  drawSipWorker(c,lift,sip,spill,t);
  // A low roller belt in the foreground. Leave the touchable cup exposed.
  const belt=-12;
  r(0,belt,360,19+d,deep);r(0,belt+3,360,6,ice);
  for(let x=-8;x<362;x+=31){
   r(x,belt+12,28,d+5,steel);r(x+3,belt+12,16,d+4,'#bad0d8');
   r(x+6,belt+12,5,d+4,ice);r(x+23,belt+12,4,d+4,blue)
  }
  if(d>22){
   r(0,d-15,360,15,deep);r(0,d-13,360,4,steel);
   for(let i=0;i<360;i+=33)r(i,d-6,20,4,ink)
  }
  if(d>35){
   // A saffron case is just disappearing into the scanner.
   const x=268+R(7*Math.sin(t*.8)),y=R(.68*d);
   box(x+45,y-59,42,18,ink);r(x+51,y-53,30,11,blue);
   box(x,y-48,121,48,'#d66934');box(x+6,y-45,112,39,'#ffb545','#923e38');
   for(let i=1;i<=5;i++){r(x+15*i,y-37,6,23,'#df7936');r(x+15*i,y-37,2,23,gold)}
   r(x+15,y-42,8,32,red);r(x+11,y-34,16,9,white)
  }
  const msg=wet?'慢点，别烫着！':passed?'好，过吧！':'饮料请喝一口。';
  const width=msg.length*19+35,bx=343-width,by=-267;
  box(bx,by+4,width,47,blue);
  box(bx,by,width,47,passed?mint:white,ink,4);
  for(let j=0;j<6;j++){
   r(269+j*2,by+44+2*j,22-2*j,2,ink);
   if(j<4)r(274+j*2,by+42+2*j,13-2*j,3,passed?mint:white)
  }
  text(msg,bx+width/2,by+24,ink,19);
  if(!drink&&!wet){
   // Point up from the lid, on the same axis as the gesture. No cursor
   // target or extra button competes with the cup.
   const dx=159,dy=-141-R(lift*62)-R(3*Math.sin(t*7));
   if(lift<.54){
    for(const pad of [3,0]){
     const color=pad?ink:gold;
     r(dx-6-pad,dy+13-pad,12+pad*2,16+pad*2,color);
     for(let i=0;i<6;i++)r(dx-3-i*3-pad,dy+i*3-pad,6+6*i+pad*2,3+pad*2,color)
    }
    r(dx-3,dy+5,3,20,lemon);
    for(const side of [-1,1]){
     const x=dx+side*35,y=-70-R(lift*62);
     for(const j of [-1,1]){
      const u=x-(side===1?10:0),v=y+j*32;
      r(u-2,v-2,15,8,ink);r(x-3,v+(j===1?-10:0),8,14,ink);
      r(u,v,11,4,gold);r(x-1,v+(j===1?-8:1),4,11,lemon)
     }
    }
   }
  }
  c.restore()
 }
 return {spot,draw}
})();
