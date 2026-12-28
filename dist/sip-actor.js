// Side view of the same rolled sleeves, square glasses and commuter bag.
// The two moving sprites pivot at the mouth and palm on a three-pixel grid.
const drawSipWorker=(()=>{
 const k='#192239',n='#273552',v='#495277',blue='#5479a1',sky='#89bad0',
  w='#fff8e0',shirt='#c8e5e9',skin='#ffcb95',shade='#dc825f',light='#ffe0a6',
  brown='#a75148',red='#ad3942',coral='#ff7753',gold='#ffc545',mint='#99e7ca';
 const R=Math.round,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));

 // Sample the outlines after rotation. All runs, including those on the
 // diagonal of the cup lid, stay on the same pixel grid as the sleeves.
 function sprite(cx,cy,draw){
  const rows=[];
  const r=(x,y,b,h,color)=>{
   for(let j=0;j<h;j++){
    const row=rows[y+j-cy]??=[];
    for(let i=0;i<b;i++)row[x+i-cx]=color
   }
  };
  draw(r);return rows
 }
 function stamp(c,rows,x,y,angle,l,t,b,h){
  const cs=Math.cos(angle),sn=Math.sin(angle);
  for(let j=t;j<t+h;j++){
   let start=l,run;
   for(let i=l;i<=l+b;i++){
    const color=i===l+b?null:rows[R(cs*j-sn*i)]?.[R(cs*i+sn*j)];
    if(color!==run){
     if(run){c.fillStyle=run;c.fillRect(x+start,y+j,i-start,1)}
     run=color;start=i
    }
   }
  }
 }

 function head(closed,sip){
  return sprite(40,-49,r=>{
   // Cropped hair, a short cowlick, and the light on the crown.
   r(12,-72,24,29,k);r(9,-69,30,22,k);r(7,-66,34,16,k);
   r(16,-74,17,5,k);r(28,-75,6,6,k);r(33,-73,3,4,k);
   r(11,-68,26,19,n);r(9,-65,30,13,n);r(14,-70,20,5,n);
   r(17,-72,13,5,n);r(30,-73,2,2,n);
   r(15,-69,13,2,v);r(19,-70,6,1,'#79768d');r(13,-67,6,2,v);
   r(11,-65,3,3,v);r(11,-61,2,2,v);r(28,-68,3,1,v);
   r(8,-55,4,5,k);r(12,-51,10,3,n);r(15,-49,7,2,k);r(9,-56,4,1,n);
   r(13,-54,2,3,v);r(16,-58,2,5,k);
   // Jaw and temple in three-quarter profile.
   r(21,-62,19,17,k);r(24,-60,17,13,k);r(25,-46,13,2,k);
   r(21,-62,17,12,shade);r(23,-62,16,15,skin);
   r(24,-60,16,13,skin);r(25,-48,13,3,shade);
   r(25,-48,13,2,skin);r(36,-62,2,11,light);
   r(20,-64,5,8,k);r(18,-63,5,5,n);r(22,-64,6,3,n);
   r(27,-64,8,2,n);r(27,-63,5,2,n);r(27,-62,3,2,n);
   r(36,-63,3,3,n);r(39,-62,1,3,k);r(34,-65,2,2,v);
   r(18,-56,6,6,k);r(19,-55,4,4,shade);r(19,-55,3,2,skin);
   r(21,-54,2,2,brown);r(23,-54,1,3,skin);
   r(32,-51,4,1,'#f28a6b');r(30,-52,4,1,'#f28a6b');
   r(39,-54,2,3,shade);r(40,-54,2,3,k);r(39,-53,2,1,skin);
   r(28,-60,6,1,brown);r(38,-60,2,1,brown);
   // Dark rims and the long arm over the ear.
   r(20,-58,21,2,k);r(22,-58,4,1,v);r(26,-59,11,8,k);
   r(38,-59,5,7,k);r(28,-58,7,5,light);r(39,-58,3,5,light);
   r(28,-58,4,1,w);r(28,-57,2,1,w);r(39,-58,2,1,w);
   if(closed){r(31,-55,4,1,k);r(40,-55,2,1,k)}
   else{r(32,-57,2,4,k);r(40,-57,2,4,k);r(32,-57,1,1,w)}
   r(37,-49,sip?4:3,sip?2:1,brown);
   if(!sip)r(36,-50,1,1,brown)
  })
 }
 const faces=[head(false,false),head(true,false),head(true,true)];
 const cup=sprite(0,0,r=>{
  // Palm under the sleeve, fingertips curving round its far edge.
  r(-10,0,9,6,k);r(-9,-2,7,8,shade);r(-8,-1,6,6,skin);
  r(4,-3,5,8,k);r(7,-2,3,6,k);r(7,-2,1,6,skin);r(8,-1,1,4,skin);r(7,0,2,1,shade);r(7,2,2,1,shade);
  r(-7,-8,14,12,k);r(-6,2,12,7,k);r(-5,8,10,2,k);
  r(-6,-6,12,8,w);r(-5,2,10,5,w);r(-4,7,8,2,w);
  r(4,-6,2,9,'#e8aa73');r(3,4,2,3,'#e8aa73');r(2,7,2,2,'#e8aa73');
  r(-7,-3,14,8,k);r(-6,-2,12,6,red);
  r(-6,-2,10,6,'#ed4c39');r(-5,-2,1,6,coral);
  r(0,-1,3,1,w);r(-1,0,2,1,w);r(-2,1,2,2,w);
  r(3,0,1,1,w);r(2,1,2,1,w);r(1,2,2,1,w);
  r(-7,-11,14,5,k);r(-8,-9,16,4,k);
  r(-6,-10,12,2,'#633a38');r(-4,-10,7,1,'#ba7455');
  r(-7,-8,14,2,'#75423c');r(-6,-8,8,1,'#9b6150');r(-4,-8,4,1,'#e3a978');
  r(-6,-5,12,1,'#efbf8a');r(-5,-11,3,1,k);
  // Thumb comes back across the cup in front of the red sleeve.
  r(-9,-3,7,5,k);r(-10,-2,4,6,k);r(-9,-1,3,5,skin);
  r(-8,-2,5,3,shade);r(-8,-2,4,2,skin);r(-6,-2,2,1,light);
  r(-9,4,3,1,shade)
 });
 return function drawSipWorker(c,lift,sip,spill,t){
  const wet=spill>0,up=wet?1-ease(spill/.28):clamp(lift),drink=wet?0:clamp(sip);
  const wipe=ease((spill-.17)/.23)*(1-ease((spill-.79)/.18));
  c.save();c.scale(3,3);
  const r=(x,y,b,h,color)=>{c.fillStyle=color;c.fillRect(R(x),R(y),b,h)};
  function line(x,y,u,o,d,color){
   const count=R(Math.max(Math.abs(x-u),Math.abs(y-o),1));
   for(let i=0;i<=count;i++)r(x+(u-x)*i/count-(d>>1),y+(o-y)*i/count-(d>>1),d,d,color)
  }
  // Body, computer bag and shoulder strap.
  r(12,-39,19,42,k);r(21,-46,10,15,k);r(23,-46,7,13,shade);r(28,-44,2,6,skin);
  r(15,-40,15,4,k);r(10,-36,25,38,k);r(17,-34,20,36,k);
  r(14,-38,15,13,shirt);r(12,-35,21,39,sky);r(16,-33,19,39,shirt);
  r(24,-30,10,29,w);r(15,-38,10,3,w);
  line(29,-35,33,-29,3,k);r(32,-30,3,30,n);r(33,-28,1,27,blue);
  line(22,-40,31,-34,4,k);line(22,-40,31,-34,2,w);
  line(31,-33,28,-30,3,k);line(31,-33,28,-30,1,w);
  r(25,-23,6,2,sky);r(28,-26,1,3,red);
  line(22,-37,4,-10,6,k);line(21,-36,4,-10,3,v);
  line(20,-35,6,-14,1,blue);
  line(15,-33,6,-21,6,k);line(14,-33,6,-21,3,v);
  line(14,-33,6,-22,1,blue);
  r(0,-26,10,28,k);r(-2,-24,14,26,k);r(0,-24,9,26,n);
  r(0,-23,7,3,blue);r(0,-23,5,1,sky);r(6,-22,2,3,gold);
  r(0,-16,10,13,k);r(0,-15,8,10,v);r(0,-15,6,2,blue);
  r(0,-17,5,4,k);r(0,-16,3,2,mint);

  const mx=40-R(1.5*drink),my=-49-R(2*drink);
  const shut=wet&&spill<.46||(t+1.6)%3.1<.12;
  stamp(c,faces[drink>.15?2:shut?1:0],mx,my,-.12*drink+.08*wipe,-38,-33,45,46);
  if(wet&&spill<.7){
   const sy=-61+R(spill*10);
   r(13,sy-2,1,6,k);r(12,sy,3,3,k);r(13,sy,1,3,'#52d7d4');r(13,sy+1,1,1,w)
  }

  // The drinking hole stays on the lip when the cup tips further.
  const a=.64*up**2+.32*drink+(wet?.36*(1-ease(spill/.16)):0),cs=Math.cos(a),sn=Math.sin(a);
  const x=R(53+(mx+5*cs+10*sn-53)*up+1.6*Math.sin(up*Math.PI)+2*wipe);
  const y=R(-23+(my-5*sn+10*cs+23)*up+4*wipe);
  const wristX=R(x-8*cs+3*sn),wristY=R(y+8*sn+3*cs);
  // Two-link arm. A fixed upper arm keeps the elbow below the raised wrist.
  const sx=19,sy=-31,dx=wristX-sx,dy=wristY-sy;
  const length=Math.hypot(dx,dy),bend=Math.sqrt(Math.max(0,21**2-length**2/4))/length;
  const ex=R(sx+dx/2-dy*bend),ey=R(sy+dy/2+dx*bend);
  line(sx,sy,ex,ey,14,k);line(sx,sy,ex,ey,11,sky);
  line(sx,sy,ex-1,ey-2,9,shirt);line(sx+1,sy,ex+1,ey-6,5,w);
  r(sx-5,sy-7,10,3,k);r(sx-3,sy-6,7,3,w);
  const cuffX=R(ex*.71+sx*.29),cuffY=R(ey*.71+sy*.29);
  const u=R((ey-sy)*.28),o=R((ex-sx)*.28);
  line(cuffX-u,cuffY+o,cuffX+u,cuffY-o,6,k);
  line(cuffX-u,cuffY+o,cuffX+u,cuffY-o,4,shirt);
  line(cuffX-u,cuffY+o-1,cuffX+u,cuffY-o-1,1,w);
  r(cuffX-u+1,cuffY+o,2,2,blue);
  line(ex,ey,wristX,wristY,10,k);line(ex,ey,wristX,wristY,8,shade);
  line(ex,ey-1,wristX,wristY-1,6,skin);
  line(ex+2,ey-3,wristX-2,wristY-3,2,light);
  // Coffee drops travel from the lip to the rolled cuff. The free
  // hand comes up from behind the forearm with a folded tissue.
  if(wet){
   for(let j=0;j<4;j++){
    const f=clamp((spill-j*.018)*5.5);
    if(f>0&&f<1){
     const u=R(42+j*2-(23+j)*f),o=R(-46-3*Math.sin(f*Math.PI)+f*f*30);
     r(u,o,2,3,'#773d2c');r(u,o,1,2,'#d27946')
    }
   }
   if(spill>.18&&spill<.68){
    r(cuffX-4,cuffY-3,3,3,'#aa582f');r(cuffX-2,cuffY-1,3,3,'#873f2c');
    r(cuffX-3,cuffY-2,4,1,'#da8856');r(cuffX-5,cuffY,2,2,'#aa582f')
   }
   if(wipe>0){
    const fx=R(cuffX+15-(13+Math.sin(24*spill)*4)*wipe);
    const fy=R(11+(cuffY-11+Math.cos(24*spill)*3)*wipe);
    line(36,5,fx+5,fy+2,9,k);line(36,5,fx+5,fy+2,7,shade);
    line(35,5,fx+5,fy+2,5,skin);
    r(fx-8,fy-5,13,12,k);r(fx-7,fy-6,13,11,k);
    r(fx-7,fy-4,10,10,shirt);r(fx-6,fy-5,11,9,w);
    line(fx-6,fy-3,fx-4,fy+2,1,sky);r(fx-1,fy-3,3,1,shirt);
    for(let i=0;i<3;i++){
     const px=fx-3+(i===1?0:1),py=fy-4+i*3;
     r(px,py,12,4,k);r(px+1,py+1,10,2,skin);r(px+2,py+1,2,1,light)
    }
    r(fx+6,fy-3,2,7,skin)
   }
  }
  stamp(c,cup,x,y,-a,-15,-15,31,31);
  c.restore()
 }
})();
