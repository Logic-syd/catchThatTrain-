// The hall uses the same floor positions, in pixels, as Rush. The vanishing
// point stays fixed; camera travel follows a fraction of each lateral step.
// Compress the far distance less than the first few strides, so that feet
// and wheels are still visible just before contact on a short screen.
const hallView=(()=>{
 const ink='#19243b',light='#e1ece8';
 const cream='#fff8dc',gold='#ffca4e',mint='#84f1c7',teal='#126569',red='#ff7158';
 const round=Math.round;
 function camera(a,h){
  const horizon=round(h*.306),feet=h-85,drop=feet-horizon;
  const follow=(a.x-180)*.48,focal=clamp(72+h*.63,310,430);
  function scale(d){
   const depth=d<0?d*1.87:d*.72+172*d/(147+d);
   return focal/Math.max(focal*.56,focal+depth)
  }
  const X=(x,s)=>180+(x-180-follow)*s;
  const Y=(s,height=0)=>horizon+(drop-height)*s;
  return {h,horizon,feet,drop,follow,scale,X,Y,hero:X(a.x,1)}
 }
 function reader(a,h){
  const v=camera(a,h),s=v.scale(a.gate.z-a.z);
  const x=round(v.X(a.gate.xs[a.lane]+36,s)-5),y=round(v.Y(s,54)-37);
  return {x,y,left:x-49,top:y-31,w:98,h:85,kind:'end',name:'刷证'}
 }

 function paint(c,a,v){
  const skin=typeof cityArt!=='undefined'&&cityArt.theme(a);
  const navy=skin?.dark||'#263b55',slate=skin?.glass||'#486482',silver=skin?.light||'#a7bfcb';
  const {h,horizon,drop,X,Y,scale}=v;
  const night=!!a.tour;
  const z=a.z,finish=a.gate.z,gate=scale(finish-z),back=scale(finish+610-z);
  const routeEnd=a.city?.end||finish;
  const crossing=3980+(finish-routeEnd)-(skin?Math.max(0,4700-routeEnd):0);
  const gateHead=Y(gate)-145*gate-Math.max(21,65*gate)-16-43*gate;
  const roof=drop+235,near=scale(-115);
  function r(x,y,w,b,color){
   const l=round(x),u=round(y);
   c.fillStyle=color;c.fillRect(l,u,round(x+w)-l,round(y+b)-u)
  }
  function poly(color,...p){
   c.fillStyle=color;c.beginPath();c.moveTo(round(p[0]),round(p[1]));
   for(let i=2;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));
   c.closePath();c.fill()
  }
  function bar(x,y,u,w,size,color){
   const d=Math.hypot(u-x,w-y)||1,dx=(w-y)*size/(2*d),dy=(x-u)*size/(2*d);
   poly(color,x+dx,y+dy,u+dx,w+dy,u-dx,w-dy,x-dx,y-dy)
  }
  function label(msg,x,y,color,size){
   c.font=round(size)+'px Arrival,sans-serif';c.fillStyle=color;
   c.textAlign='center';c.textBaseline='middle';c.fillText(msg,round(x),round(y))
  }
  function band(left,right,height,color,s0=back,s1=near){
   const y=Y(s0,height),b=Y(s1,height);
   poly(color,X(left,s0),y,X(right,s0),y,X(right,s1),b,X(left,s1),b)
  }
  function section(s,x,y,fn){
   c.save();c.translate(round(X(x,s)),round(Y(s,y)));c.scale(s,s);
   fn();c.restore()
  }

  // Late sunshine through the departure hall's glass curtain wall.
  function windows(){
   const bottom=Y(back),top=Y(back,roof),sun=X(374,back);
   if(night){
    r(0,0,360,h,'#233052');
    cityNight.panes(c,a.city.id,top,bottom-40*back,X(180,back)-180);
   }else{
   r(0,0,360,h,skin?.sky||'#99c9dc');
   const colors=skin?[skin.sky,skin.ceiling,'#fffada',skin.floor,skin.trim,skin.light,skin.glass]:
    ['#86cce3','#acdce6','#d2ebe2','#fff0c1','#ffdb95','#ffbd7e','#efa178'];
   for(let i=0;i<colors.length;i++){
    const b=(bottom-top)/colors.length;
    r(0,top+i*b,360,b+1,colors[i])
   }
   for(let i=0;i<8;i++){
    const y=Y(back,drop+24-i*15);
    r((i*157)%340-65,y,68+i*8,2,'#fffada99')
   }
   for(let i=-6;i<=6;i++){
    const d=Math.sqrt(37-i*i)*5*back;
    r(sun-d,Y(back,drop-15-i*5),d*2,5*back+1,'#fffde0')
   }
   for(let i=-19;i<=19;i++){
    const x=X(180+i*66,back);
    if(x < -60||x>399)continue;
    const b=64+((i*257+6000)%101);
    r(x,Y(back,b),58*back,b*back,skin?.glass||'#aa8280');
    r(x,Y(back,b),12*back,b*back,'#ffd49f');
    r(x+4,Y(back,b-8),38*back,2,'#ffb780')
   }
   }
   for(let i=-12;i<=12;i++){
    const x=X(180+i*113,back);
    r(x,top,9*back,bottom-top,slate);r(x+1,top,3*back,bottom-top,cream)
   }
   for(const y of [Y(back,roof-40),Y(back,105),bottom-8]){
    r(0,y,360,10*back,navy);r(0,y,360,2*back,light)
   }
   // The blue stripe and lit windows of the train behind the gates.
   section(back,180,4,()=>{
    r(-680,-101,1360,99,navy);r(-680,-96,1360,86,cream);
    r(-680,-84,1360,50,navy);r(-680,-26,1360,9,skin?.main||'#2587c1');
    for(let i=-9;i<10;i++){
     const x=i*76;
     if(i%5===3){
      r(x,-94,62,85,slate);r(x+4,-90,54,78,a.checkedInAt!=null?'#ffc472':light);
      r(x+13,-79,36,39,ink);continue
     }
     r(x,-76,59,34,'#ca7353');r(x,-76,59,22,'#ffca85');r(x,-76,59,3,cream);
     r(x+7,-58,10,16,navy);r(x+38,-60,12,18,slate)
    }
   })
  }
  function canopy(){
   // Continuous raised skylight. Long seams, trusses and lights converge
   // together rather than sliding down a pre-painted background.
   const y=Y(back,roof);
   r(0,0,360,y+1,night?'#273657':skin?.glass||'#718fa4');
   band(82,278,roof,night?'#1e2b51':skin?.sky||'#8bd2ea');
   for(const side of [-1,1]){
    const strip=(x,w,k)=>band(180+side*x,180+side*(x+w),roof,k);
    strip(0,4,slate);strip(5,3,light);strip(52,5,night?'#586f98':'#b6edf7');
    strip(92,16,navy);strip(93,7,cream);strip(108,328,night?'#435476':skin?.ceiling||'#d9ddd4');
    for(let j=112;j<440;j+=21){strip(j,3,night?'#2d4262':'#9bafba');strip(j+4,3,night?'#8297ac':'#fcf1d9')}
    strip(156,15,slate);strip(158,9,cream);strip(186,23,'#688699');
    strip(197,7,navy);strip(241,45,slate);strip(248,21,'#ffd495');strip(252,12,cream);
    strip(337,26,navy);strip(341,14,'#adc7ca')
   }
   for(let k=finish+570;k>=z;k-=83){
    const s=scale(k-z),yy=Y(s,roof);
    if(yy< -10)break;
    r(X(81,s),yy,198*s,7*s,slate);r(X(81,s),yy,198*s,2*s,cream)
   }
  }
  function tiles(){
   const edge=Y(back);
   r(0,edge,360,h-edge,'#91a7b2');
   band(-295,655,0,night?'#6c87a1':skin?.stone||'#a5b8bc');band(12,348,0,night?'#96abbe':skin?.floor||'#cad4d2');
   if(night&&skin)band(12,348,0,skin.main+'2a')
   // Vary the stone across the light troughs, not the camera.
   for(let k=finish+595,n=0;k>=z-170;k-=74,n++){
    const s=scale(k-z),s2=scale(k-z-74),y=Y(s);
    if(y>h)break;
    if(n%2)band(14,346,0,'#718c9c19',s,s2);
    if(n%6<3)band(-240,635,0,night?'#dfeeff32':'#ffe7b34d',s,s2);
    if(n%6===1){
     const x=X(8,s),l=X(357,s);
     poly(night?'#e1fcff58':'#fff4ba7d',x,y,l,y-6*s,X(357,s2),Y(s2),X(8,s2),Y(s2)+12*s);
    }
    r(0,y,360,Math.max(1,2*s),'#566f8266');
    if(s>.47)r(0,y+2*s,360,1,'#fff9e591')
   }
   for(const side of [-1,1]){
    const strip=(x,w,k)=>band(180+side*x,180+side*(x+w),0,k);
    strip(164,16,skin?.main||'#63798c');strip(162,3,skin?.dark||'#304f68');strip(166,4,skin?.trim||'#f1bc64');
    if(skin){strip(104,34,skin.main+'2e');strip(105,3,skin.main+'95');strip(134,3,skin.main+'95')}
    strip(143,5,'#fff3c780');strip(155,1,slate);
    strip(69,29,'#ffeab04a');strip(80,5,'#fffbe67a');
    strip(5,38,night?'#677fc245':'#dbedf445');strip(47,4,'#f8ffed6e');
    for(let i=38;i<280;i+=76){
     strip(i,1.3,'#445f7588');strip(i+1.8,1.3,'#fffffa77')
    }
   }
   // Broken glints from the warm upper windows.
   for(let n=0;n<40;n++){
    const d=finish-n*63-z;
    if(d< -120)break;
    const s=scale(d),x=X(180+(n%2?1:-1)*(65+(n*31%63)),s);
    r(x,Y(s),s*(7+n%7*3),2*s,'#fffdf4ab')
   }
   for(let k=finish-210;k>z-90;k-=360){
    const s=scale(k-z);
    if(s<.28)continue;
    for(const dir of [-1,1])for(let i=0;i<2;i++){
     const x=180+dir*121,d=k-z-i*13;
     const a0=scale(d),a1=scale(d-23),a2=scale(d-8);
     poly(skin?skin.main+'bf':'#466e826f',X(x,a0),Y(a0),X(x-13,a1),Y(a1),X(x-13,a1),Y(a1)+5*s,
       X(x,a2),Y(a2),X(x+13,a1),Y(a1)+5*s,X(x+13,a1),Y(a1))
    }
   }
  }
  function portal(s,index){
   const y=Y(s),t=Y(s,roof),mid=X(180,s),span=263*s;
   const beam=(x,y,u,b,size,k)=>bar(x,y,u,b,Math.max(1,size*s),k);
   // One truss at each pair of columns. A row of V-shaped braces supports
   // the raised roof, white along the sunlit edges, cool on the underside.
   if(skin)cityArt.truss(skin,mid,t,s,index,{bar,r});
   else{
   r(mid-span,t,span*2,16*s,navy);
   r(mid-span,t,span*2,8*s,'#bad0d4');
   r(mid-span,t,span*2,3*s,cream);
   r(mid-span,t+43*s,span*2,6*s,slate);
   r(mid-span,t+43*s,span*2,2*s,light);
   for(let j=0;j<14;j++){
    const x=mid-span+j*span/7;
    beam(x,t+(j%2?13:44)*s,x+span/7,t+(j%2?44:13)*s,4,'#68899d')
   }
   }
   for(const side of [-1,1]){
    const x=mid+span*side,left=x-17*s;
    if(x>=-55&&x<=415){
     r(left-6*s,y-9*s,46*s,19*s,'#273b56');
     r(left-1,t+3*s,36*s,y-t-4*s,navy);
     r(left+2*s,t+5*s,29*s,y-t-5*s,'#819aad');
     r(left+4*s,t+7*s,18*s,y-t-12*s,light);
     r(left+5*s,t+9*s,8*s,y-t-14*s,'#fff0c8');
     r(left+7*s,y-91*s,6*s,85*s,'#fff9e6');
     r(left-3*s,y-41*s,40*s,37*s,slate);
     r(left-3*s,y-38*s,40*s,5*s,silver);
     r(left-4*s,y-14*s,42*s,9*s,navy);
     r(left,y+4*s,32*s,135*s,'#425d791e');
     r(left+9*s,y+5*s,10*s,120*s,'#fffbd638')
    }
    const fork=t+142*s;
    for(const dir of [-1,1]){
     const end=x+dir*111*s;
     beam(x,fork,end,t+8*s,26,navy);
     beam(x,fork-3*s,end,t+5*s,18,silver);
     beam(x,fork-10*s,end,t,8,cream);
     beam(x+dir*22*s,fork-33*s,end-dir*80*s,t+18*s,7,slate);
     beam(x,fork-4*s,x+dir*34*s,t-2*s,14,light)
    }
    r(left-5*s,fork-8*s,44*s,21*s,navy);
    r(left-3*s,fork-5*s,40*s,12*s,silver);
    const lamp=mid+side*124*s;
    r(lamp-24*s,t+45*s,48*s,8*s,slate);
    r(lamp-22*s,t+50*s,44*s,7*s,'#fffddf');
    r(lamp-26*s,t+57*s,52*s,4*s,'#ffec8c70');
    if(index>=1&&index<=4){
     // Keep the entire tassel above the header, even at minimum screen
     // height. Fade the distant pair in as the sign clears the ceiling.
     const u=mid+side*174*s,top=t+65*s,k=1.35*s;
     const gap=round(gateHead)-round(top)-round(42*k);
     if(gap>2){
      c.save();c.globalAlpha*=Math.min(1,(gap-2)/6);
      r(u-s,t+46*s,2*s,21*s,'#734044');
      springTravel.lantern(c,u,top,k);c.restore()
     }
    }
    // Wayfinding flags alternate along the two sides of the concourse.
    if(index>=1&&index<=4&&(index%2?1:-1)===side&&(!skin||s>.37)){
     c.save();
     if(skin)c.globalAlpha*=clamp((s-.37)*11,0,1);
     const u=x-side*36*s,w=94*s,by=Y(s,182);
     const zone=skin&&a.zone&&(skin.id==='hangzhou'||skin.id==='zhengzhou');
     const name=skin?(zone?a.zone.replace(/区?$/,'区'):index%2?a.city.name:'检票口'):(parseInt(a.gate.labels[0],10)-index)+'A';
     r(Math.min(u,x),by,w*.45,6*s,navy);
     r(u-w/2,by-9*s,w,58*s,ink);
     r(u-w/2+3*s,by-6*s,w-6*s,51*s,skin?.dark||'#274765');
     r(u-w/2,by+40*s,w,6*s,gold);
     if(skin){
      r(u-28*s,by-64*s,56*s,56*s,ink);
      cityArt.emblem(c,skin,u,by-36*s,1.52*s)
     }
     label(name,u,by+15*s,cream,(skin?name.length>4?18:24:29)*s);
     c.restore()
    }
   }
  }

  function doors(){
   const front=Y(gate),mid=X(180,gate),arm=202*gate;
   // Blue steel and glass separates the waiting area from the platform.
   r(mid-arm,front-105*gate,2*arm,104*gate,'#1b475672');
   r(mid-arm,front-106*gate,2*arm,6*gate,ink);
   for(let i=-2;i<=2;i++){
    const x=mid+i*95*gate;
    r(x-7*gate,front-234*gate,14*gate,235*gate,navy);
    r(x-4*gate,front-231*gate,5*gate,229*gate,silver)
   }
   const lanes=a.gate.xs.length;
   for(let i=0;i<lanes;i++){
    const lane=a.gate.xs[i],name=a.gate.labels[i];
    const known=a.ticketGate===name,wrong=a.focus&&a.lane===i&&a.ticketGate&&!known;
    const open=known&&a.gate.ready;
    const glow=wrong?red:known?mint:cream;
    const active=known?teal:wrong?'#9b3930':'#243b5a';
    // The pair of illuminated numbers must be legible before the
    // individual readers are visible, even on a compact phone.
    const w=lanes===3?Math.max(38,(a.gate.xs[1]-a.gate.xs[0]-5)*gate):Math.max(33,138*gate);
    const b=Math.max(21,65*gate);
    const spacing=lanes===3?w+2:w/2+1;
    const cx=mid+Math.sign(lane-180)*Math.max(spacing,Math.abs(lane-180)*gate);
    const top=front-145*gate-b;
    r(cx-w/2,top,w,b,ink);
    r(cx-w/2+2,top+2,w-4,b-4,active);
    r(cx-w/2,top+b-3,w,3,known?gold:glow);
    label(name,cx,top+b*.47,known?gold:cream,Math.max(13,(lanes===3&&name.length===3?36:44)*gate));
    if(known){
     const y=top-5;
     for(let j=0;j<7;j++)r(cx-j,y-j,2*j+1,1,ink);
     for(let j=0;j<5;j++)r(cx-j,y-j-2,2*j+1,1,gold)
    }
    // A final group is already past the reader, heading down the ramp.
    // The line thins according to the same station clock as the phone.
    for(let n=0;n<3;n++){
     const until=a.time-(11-4.5*n)-.55*i;
     if(until< -1.4)continue;
     const step=clamp(1-until/2.5,0,1),exit=Math.max(0,-until);
     const ahead=28+(2-n)*63+step*(50+n*63)+exit*85;
     const s=scale(finish-z+ahead),side=n%2?-1:1;
     const x=X(lane+side*(11+exit*45),s);
     c.save();
     c.globalAlpha=clamp((1.4-exit)*2,0,1);
     person(c,x,Y(s),['office','mom','case','friend'][(n+i)%4],
      a.t+.4*n,step>0?1:0,exit>0?side:0,1.34*s);
     c.restore()
    }
    section(gate,lane,0,()=>{
     for(const side of [-1,1]){
      const x=36*side;
      r(x-16,-4,32,8,'#142d4b87');
      r(x-12,-62,24,64,ink);r(x-9,-58,18,57,'#7797aa');
      r(x-8,-48,11,45,'#dbe6dc');r(x-10,-9,21,6,slate);
      r(x-9,-58,18,12,navy);r(x-6,-55,12,5,glow);
      r(x-8,-39,16,16,ink);
      if(wrong){
       for(let j=0;j<9;j++){r(x-5+j,-36+j,3,3,red);r(x-5+j,-28-j,3,3,red)}
      }else{
       for(let j=0;j<5;j++)r(x-j-1,-37+j,3+j*2,2,mint);
       r(x-2,-33,5,7,mint)
      }
      if(!open){
       r(side<0?-24:2,-25,22,17,navy);
       r(side<0?-24:4,-23,20,13,wrong?red:'#8bcbcb');
       r(side<0?-24:4,-23,20,3,cream)
      }
     }
    });
    if(wrong&&gate>.55){
     const y=front-122*gate;
     r(cx-35*gate,y-13*gate,70*gate,27*gate,'#852b27');
     label('换个口',cx,y,cream,18*gate)
    }
   }
   const head=gateHead;
   const sw=Math.max(84,340*gate),sh=Math.max(17,44*gate);
   r(mid-sw/2,head,sw,sh,ink);r(mid-sw/2,head+sh-2,sw,2,gold);
   if(gate<.38){
    label('检票口',mid,head+sh*.44,cream,12)
   }else{
    const status=a.checkedInAt!=null?'检票成功':a.closingSoon?'即将停检':'正在检票';
    label(a.city?.train||STATION.train,mid-sw*.335,head+sh*.45,gold,26*gate);
    label(a.city?.dest||'杭州东',mid,head+sh*.45,cream,25*gate);
    label(status,mid+sw*.316,head+sh*.45,a.closingSoon?red:mint,22*gate)
   }
  }
  windows();canopy();tiles();
  portal(back,0);
  // Paint furnishings back-to-front, leaving both connecting passages
  // open where the child and the traveller with the roller bag emerge.
  for(let n=0;n<8;n++){
   const k=finish-445*n;
   if(k-z< -254)break;
   if(k-z>=-90)portal(scale(k-z),n);
   if(!n&&!a.screening)doors();
   if(n>=5)continue;
   for(const dz of [137,278,370]){
    const d=k-dz-z;
    if(d< -120||Math.abs(k-dz-crossing)<90)continue;
    const s=scale(d);
    for(const side of [-1,1]){
     const x=180+side*178;
     if((X(x,s)-180)*side>186)continue;
     section(s,x,0,()=>drawHallSeats(c,side,2*n+side+dz))
    }
   }
  }
 }
 return {camera,reader,paint}
})();
