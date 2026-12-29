// The train doors, concourse and check-in lanes share the hall camera.
// Distances stay in simulation coordinates. A detour inserts a length of
// passage before the shops, and each tread adds a little elevation.
const transferView=(()=>{
 let landingLayer;
 const ink='#19253e',steel='#89a8b5',
  silver='#bcdbda',ice='#e4f2e9',white='#fffae4',gold='#ffc345',
  green='#09675e',mint='#84f1c7',red='#f36646',round=Math.round;
 function camera(a,h){
  const view=hallView.camera(a,h);
  const z=a.detouring?a.z+a.link.travelled-a.link.length:a.z;
  const base=a.gates[1].z,extra=a.plazaLength||0;
  // Insert the straight section before the escalators. The bend upstairs
  // still starts after the landing, even on the longer Hangzhou approach.
  const curve=extra?pos=>stationRoute.centre(pos-clamp(pos-base+extra,0,extra)):stationRoute.centre;
  // Extend the upper floor at the original grade. Stretching out the
  // same rise would flatten the treads and reduce shoulder clearance.
  const rise=pos=>a.stage===0&&a.opening?
   clamp((pos-PLATFORM.start)/(PLATFORM.top-PLATFORM.start),0,1)*PLATFORM.rise:
   a.bridge?0:clamp(pos-base,0,a.gates[1].length)*(90/ESC.length);
  const altitude=rise(z),centre=curve(z);
  function project(x,pos,height=0){
   const d=pos-z,s=view.scale(d);
   const bend=(curve(pos)-centre)*.57*smooth((Math.abs(d)-73)/152);
   return {x:view.X(x+bend,s),y:view.Y(s,height+rise(pos)-altitude),s}
  }
  if(a.opening&&a.stage===0&&z<PLATFORM.sill+80){
   // Look down the aisle from just above the backpack. The extra pitch
   // separates the three shoulder lines on short screens. A single smooth
   // blend restores the station lens as the door frame passes behind us.
   const inside=1-smooth((z-119)/99);
   const feet=view.feet+23*inside,zoom=1+.56*inside;
   const follow=view.follow+(.61*a.opening.follow-view.follow)*inside;
   const reach=(h-62)-Math.min(h*.465,207);
   function cabin(x,pos,height=0){
    const d=pos-z,ordinary=view.scale(d);
    const close=d>=0?1.56/(1+d/210):1.56*(1+Math.min(.5,-d/160));
    const s=ordinary+(close-ordinary)*inside;
    const drop=d>=0?reach*d*288/((110+d)*178):d*(1.85+reach/180);
    const y=feet+((view.Y(ordinary)-view.feet)*(1-inside)-drop*inside)-height*s;
    return {x:180+(x-180-follow)*s,y,s}
   }
   return {...view,z,project,cabin,zoom,feet,hero:cabin(a.x,z).x}
  }
  return {...view,z,project}
 }
 function beltX(g,i){
  return g.xs[i]+(g.xs.length===3?(i?47:-47):(i?54:-54))
 }
 function baggage(g){
  const i=g.chosen;
  return {x:beltX(g,i),z:g.z+18+Math.min(150,(g.age-g.startBelt)*124)}
 }
 function reader(a,h){
  const v=camera(a,h),g=a.gate,kind=a.needs;
  if(kind==='excuse')return null;
  if(kind==='steady'){
   const p=g.riders.find(p=>p.event===a.ride.pram);
   const car=v.project(p.x,p.z,79);
   const x=round(car.x),y=Math.max(36,round(car.y-36));
   return {x,y,left:x-56,top:y-32,w:112,h:105,kind,name:'扶一把'}
  }
  const bag=kind==='bag'||kind==='laptop',pack=bag&&baggage(g);
  const pad=bag?v.project(pack.x,pack.z,37):v.project(g.xs[a.lane]+34,g.z,53);
  const x=round(pad.x-(bag?0:5)),y=round(pad.y-(bag?77:37));
  return {x,y,left:x-49,top:y-31,w:98,h:bag?136:85,kind,name:bag?(kind==='laptop'?'电脑包':a.tour?'取行李':a.work?'取箱':'拿包'):kind==='metro'?'刷码':'刷证'}
 }
 function paint(c,a,v){
  const skin=typeof cityArt!=='undefined'&&cityArt.theme(a);
  const deep=skin?.dark||'#2d4662',slate=skin?.glass||'#50728a';
  const {h,z,drop,project:P}=v;
  const [metro,up,check,gate]=a.gates,landing=up.z+up.length;
  const entrance=a.entrance;
  const roof=drop+183;
  function r(x,y,w,b,k){
   const l=round(x),t=round(y);
   c.fillStyle=k;c.fillRect(l,t,round(x+w)-l,round(y+b)-t)
  }
  function box(x,y,w,b,k,edge=ink,trim=2){
   r(x,y,w,b,edge);r(x+trim,y+trim,w-2*trim,b-2*trim,k)
  }
  function label(msg,x,y,k,size){
   c.font=round(size)+'px Arrival,sans-serif';c.textAlign='center';
   c.textBaseline='middle';c.fillStyle=k;c.fillText(msg,round(x),round(y))
  }
  function sprite(p,fn){
   c.save();c.translate(round(p.x),round(p.y));c.scale(p.s,p.s);fn();c.restore()
  }
  function poly(k,...points){
   c.fillStyle=k;c.beginPath();c.moveTo(round(points[0].x),round(points[0].y));
   for(let i=1;i<points.length;i++)c.lineTo(round(points[i].x),round(points[i].y));
   c.closePath();c.fill()
  }
  function strip(l,u,near,far,k,y=0){
   poly(k,P(l,near,y),P(l,far,y),P(u,far,y),P(u,near,y))
  }
  function panel(x,near,far,lo,hi,k){
   poly(k,P(x,near,lo),P(x,near,hi),P(x,far,hi),P(x,far,lo))
  }
  function chevron(x,pos,k){
   for(let i=0;i<2;i++){
    const b=pos-13*i;
    poly(k,P(x-13,b-16),P(x,b),P(x+13,b-16),P(x+13,b-22),P(x,b-6),P(x-13,b-22))
   }
  }
  // The metro's pale stone, warm arcade parquet and blue-grey security
  // floor run up to the actual edge of each connecting passage.
  function tiles(start,end,zone){
   const shop=zone===1,subway=zone===0;
   const inkLine=shop?'#997863':subway?'#7ea49f':'#7392a1';
   const colors=skin&&shop?[skin.floor,skin.stone,skin.floor,skin.ceiling]:
    shop?['#eccea3','#dfb98e','#ebc49b','#e2bf9b']:
    subway?['#cae6dc','#c0ded7','#d7eae0','#c9e0db']:['#aec7d2','#bdd2d8','#bfd6dc','#afc6ce'];
   const step=shop?46:68,width=shop?100:75;
   for(let j=0;end-j*step>Math.max(z-125,start);j++){
    const b=end-j*step,f=Math.max(start,b-step);
    if(b-z>1500)continue;
    strip(-185,545,f,b,colors[j%4]);
    strip(-140,500,b-1.6,b,inkLine);
    strip(-140,500,b-3.1,b-1.6,'#fff9e597');
    for(let i=-1;i<=5;i++){
     const x=180+(i-2.5)*width+(j%2&&shop?50:0);
     strip(x,x+1.4,f,b,inkLine);
     if(shop)strip(x+10,x+33,f+8,f+9,'#a04d2c50')
    }
    for(const dir of [-1,1]){
     const line=(d,w,k)=>strip(180+dir*d,180+dir*(d+w),f,b,k);
     line(154,22,skin?.main||(shop?'#7d5140':subway?'#377e7f':slate));
     line(156,4,skin?.trim||(shop?'#ffcb71':subway?'#7ce4bc':white));
     if(skin&&shop){line(127,10,skin.dark);line(132,5,skin.light)}
     line(144,3,inkLine);line(42,22,'#fff9d551');line(46,4,'#fffff47d');
     if(!shop)line(96,10,'#edffff60')
    }
    if(j%4===2&&b>start+50&&b<end-90)chevron(180,b-6,skin?skin.main+'9c':shop?'#94603499':'#30858d99')
   }
  }
  function ceiling(start,end,shop){
   const upper=skin?.main||(shop?'#925f46':'#658393');
   for(let b=end;b>Math.max(start,z-90);b-=95){
    const f=Math.max(start,b-95);
    strip(-150,510,f,b,a.tour?(shop?'#795345':'#485e79'):skin?.ceiling||(shop?'#dfb992':'#b0c9cd'),roof);
    strip(-150,510,b-6,b,upper,roof);
    strip(-150,510,b-9,b-6,white,roof);
    for(const side of [-1,1]){
     const line=(x,w,k)=>strip(180+x*side,180+(x+w)*side,f,b,k,roof);
     line(0,3,slate);line(26,3,upper);line(44,23,deep);line(47,17,white);
     line(49,4,shop?'#ffdf92':'#b2eff9');line(90,14,upper);line(105,3,white);
     line(146,24,deep);line(148,7,shop?gold:mint)
    }
   }
  }
  function metroWalls(start,end,detour){
   const trim=detour?'#477db2':skin?.main||'#16916c';
   for(let b=end;b>Math.max(start,z-108);b-=158){
    const f=Math.max(start,b-158);
    for(const side of [-1,1]){
     const x=180+side*175;
     const wall=(low,hi,k)=>panel(x,f,b,low,hi,k);
     wall(0,roof,'#dfe8de');wall(0,17,deep);wall(18,30,steel);
     wall(163,197,trim);wall(198,202,green);wall(209,roof,steel);
     wall(218,227,white);wall(245,253,slate);
     panel(x,f+15,b-20,34,152,deep);
     panel(x,f+24,b-26,40,146,'#6ab6cb');
     panel(x,f+25,b-27,51,96,'#adc9ce');
     panel(x,f+30,b-30,68,85,white);
     panel(x,f+35,b-36,71,76,trim);
     panel(x,f+18,b-24,111,135,'#aae5e6');
     panel(x,f,f+8,0,roof,slate);
     const p=P(180+side*162,f+14);
     sprite(p,()=>{
      r(-9,-roof,18,roof,ink);r(-7,-roof,13,roof-4,steel);
      r(-6,-roof,6,roof-5,ice);r(-8,-195,16,30,trim);
      r(-7,-34,14,30,slate);
      box(-18,-192,36,26,trim);label(detour?'↗':a.city?.line||'2',0,-179,white,18)
     })
    }
   }
  }
  // Distance is from each physical sign to the foot of the escalators.
  // Keep the next plate above the vanishing point until the first passes.
  function plazaSigns(){
   const head=P(180,landing,247).y;
   for(const metres of [30,60,100]){
    const pos=up.z-12*metres,d=pos-z;
    if(d< -42||d>345)continue;
    const p=P(180,pos,drop+88);
    p.y=Math.min(p.y,head-6-26*p.s);
    sprite(p,()=>{
     c.globalAlpha*=smooth((345-d)/100);
     c.translate(0,-92*smooth((35-d)/77));
     for(const x of [-76,76]){
      r(x-2,-95,5,74,deep);r(x,-95,2,74,ice)
     }
     box(-103,-25,206,51,deep,ink,3);
     r(-100,-22,200,3,ice);r(-100,19,200,4,mint);
     for(let k=0;k<11;k++)r(-76-k,-12+k,2*k+1,2,gold);
     r(-79,-4,7,15,gold);
     label('扶梯 '+metres+'米',15,0,white,27)
    })
   }
  }
  // Glazed mezzanine above the escalators. From the lower storey the
  // landing occludes the security queues and distant platform numbers.
  function mezzanine(sub){
   const pos=sub?metro.z+247:landing,p=P(180,pos);
   const b=p.y,top=b-roof*p.s;
   r(0,0,360,h,a.tour?'#273654':'#bed2dc');
   if(a.tour)cityNight.panes(c,a.city.id,top,b,p.x-180);
   r(0,b,360,h-b,sub?'#d7ad8a':'#93abbb');
   const pitch=61*p.s;
   for(let j=-10;j<10;j++){
    const x=p.x+j*pitch;
    if(x>360||x+pitch<0)continue;
    if(!a.tour)r(x,0,pitch,b,slate);
    for(let i=0;i<5;i++){
     const y=b-(5-i)*roof*p.s/5;
     if(!a.tour)r(x+1,y,pitch-2,roof*p.s/5+1,['#75abce','#96cef0','#b9dee6','#f9edc9','#ffc48b'][i]);
     r(x+1,y,pitch-2,2,steel)
    }
    r(x,0,3*p.s,b,deep);r(x+1,0,1.5*p.s,b,ice);
    r(x+pitch*.13,Math.max(0,top),pitch*.24,Math.min(b,b-top),'#fffce137');
   }
   if(!sub&&!a.bridge){
    // Joints in the pale stone under the mezzanine stay fixed to the
    // building. The floor beam and inset wayfinding band rise into view.
    const step=p.s*52,brick=p.s*88;
    for(let i=0;b+step*i<h;i++){
     const y=b+i*step;
     r(0,y,360,step,i%2?'#b4c6ca':'#c3d1d1');
     r(0,y,360,p.s,slate);r(0,y+p.s,360,p.s,ice);
     for(let j=-10;j<=10;j++){
      const x=p.x+(j+.5*(i%2))*brick;
      if(x>0&&x<360)r(x,y,1,step,'#839da3')
     }
    }
    r(0,b,360,19*p.s,deep);r(0,b+2*p.s,360,10*p.s,slate);
    r(0,b+21*p.s,360,5*p.s,'#78929f');
    r(0,b+12*p.s,360,4*p.s,white);
    for(const dir of [-1,1]){
     const x=p.x+dir*218*p.s;
     if(x< -25||x>385)continue;
     box(x-28*p.s,b+37*p.s,56*p.s,38*p.s,deep,slate);
     label('2F',x,b+56*p.s,white,23*p.s);
     r(x-25*p.s,b+73*p.s,50*p.s,3*p.s,skin?.trim||gold)
    }
   }
   r(0,b-10*p.s,360,10*p.s,slate);
   r(0,b-7*p.s,360,3*p.s,ice);
   sprite(p,()=>{
    for(const side of [-1,1]){
     const x=side*159;
     box(x-13,-roof,26,roof,steel);r(x-10,-roof,12,roof-12,ice);
     r(x-13,-104,26,8,sub?mint:gold);r(x-12,-19,24,14,slate)
    }
    for(let j=-2;j<2;j++){
     const x=j*70;
     box(x,-112,70,111,deep);
     box(x+3,-106,64,100,'#b6dadd',steel,3);
     r(x+8,-99,14,85,'#d7eeed');r(x+4,-44,62,7,sub?gold:green);
     r(x+30,-107,5,104,slate);r(x+30,-75,4,29,white)
    }
    r(-166,-126,332,14,ink);r(-166,-125,332,6,white);
    // Let passers-by clear the opening before the glass moves.
    const away=sub?0:340*smooth((z-landing+245)/140);
    for(const x of [-101,115]){
     const dir=Math.sign(x);
     person(c,x+dir*away,-8,x>0?'bag':'office',a.t+x,1,dir,.93)
    }
    if(sub)return;
    for(const x of [-114,114]){
     r(x,-roof,6,roof-241,deep);r(x+1,-roof,2,roof-241,white)
    }
    box(-157,-247,314,91,slate);box(-153,-244,306,81,ink,white,3);
    r(-151,-164,302,6,gold);
    if(skin){
     cityArt.emblem(c,skin,-111,-202,2.1);
     label(a.bridge?'进站安检':skin.zone+'  出发',32,-216,white,35);
     label(a.city.name+'站  '+skin.en,32,-182,skin.trim,15)
    }else{
     label('铁路出发   2F',0,-216,white,38);
     label('虹桥火车站   HONGQIAO',0,-182,gold,17)
    }
   })
  }
  function barrier(){
   const link=a.link,where=metro.z-link.length+link.post;
   if(where-z< -18)return;
   const p=P(180,where);
   sprite(p,()=>{
    c.scale(link.side,1);
    for(const x of [-140,-53,31]){
     r(x-13,-6,26,9,ink);box(x-5,-70,11,69,steel);
     r(x-4,-67,9,10,gold)
    }
    box(-145,-58,181,35,white);
    for(let j=0;j<10;j++)for(let n=0;n<6;n++)r(-142+j*17+n,-55+5*n,9,5,red);
    r(-139,-17,174,6,deep)
   });
   chevron(180+link.side*100,where+11,green)
  }
  function wetFloor(p){
   const far=P(p.wetX,p.z+51),near=P(p.wetX,p.z-51),mid=P(p.wetX,p.z);
   const size=(near.y-far.y)/100;
   if(size<=0)return;
   c.save();c.translate(round(mid.x),round((near.y+far.y)/2));
   c.scale(mid.s,size);drawWetFloor(c,0,0,p.width,a.t);c.restore()
  }
  // The north link crosses the forecourt without a change of floor.
  // Keep the glazed sides open between ribs. The clay tiles, high-rises
  // and trees outside move more slowly than the green rail in front.
  function bridge(){
   if(z>=landing+12)return;
   const base=metro.z,cap=drop+141;
   const pine='#17634e',leaf='#419970',newLeaf='#92db8c',metal='#12504b';
   tiles(base,landing,1);
   for(let b=landing,i=0;b>Math.max(base,z-110);b-=152,i++){
    const f=Math.max(base,b-152);
    strip(-46,406,f,b,'#95d4cd',cap);
    strip(-46,406,f,b,'#fffada64',cap-4);
    strip(174,186,f,b,metal,cap-8);
    strip(177,183,f,b,white,cap-10);
    for(let d=f;d+12<b;d+=38)strip(-42,402,d,d+4,leaf,cap);
    strip(14,346,f,f+12,'#26786436');
    for(const dir of [-1,1]){
     const side=180+dir*168;
     const fascia=(offset,w,y,k)=>strip(side-dir*offset,side-dir*(offset+w),f,b,k,y);
     panel(side,f,b,0,cap,'#91d9ef');
     panel(side,f,b,0,176,'#c3edf0');panel(side,f,b,0,103,'#ffecb6');
     for(let j=0;j<6;j++){
      const lo=f+(b-f)*j/6,hi=f+(b-f)*(j+1)/6;
      const top=78+((i*73+j*47+dir*9+10)%64);
      panel(side,lo,hi,22,top,'#81afbe');
      panel(side,lo+.4,hi-4,56,top-5,'#b3d0d5');
      for(let y=64;y<top-8;y+=11)panel(side,lo+2,hi-6,y,y+3,'#5096ad');
      panel(side,lo,hi,10,57+j%3*8,leaf);
      panel(side,lo+.4,hi-4,31,54+j%3*8,newLeaf)
     }
     panel(side,f,b,0,18,metal);panel(side,f,b,18,51,'#94d6cf90');
     panel(side,f,b,45,56,pine);panel(side,f,b,51,54,white);
     panel(side,f,b,cap-44,cap,leaf);panel(side,f,b,cap-38,cap-32,white);
     fascia(0,39,cap-4,pine);fascia(20,11,cap-7,newLeaf);
     fascia(68,6,cap-3,leaf);
    }
   }
   // Paint the frames after all the glass to keep the near panes from
   // cutting into both halves of each vertical post at a bend.
   for(let b=landing,i=0;b>Math.max(base,z-110);b-=152,i++){
    const f=Math.max(base,b-152);
    for(const dir of [-1,1]){
     const foot=P(180+dir*164,f);
     sprite(foot,()=>{
      box(-10,-cap,20,cap,pine,metal);
      r(-6,-cap,5,cap-8,newLeaf);r(-12,-19,24,17,metal);
      r(-13,-64,26,10,metal);r(-11,-60,22,3,gold);
      for(let n=0;n<9;n++){
       r(-dir*n*6-8,-cap+66-7*n,16,10,pine);
       r(-dir*n*6-5,-cap+65-7*n,10,4,newLeaf)
      }
      if(i%2){
       for(const y of [16,28,40]){
        r(-14,-80-y,26,6,leaf);r(-12,-79-y,17,3,newLeaf);
        r(dir*11-6,-76-y,12,4,metal)
       }
       r(-16,-88,32,8,metal);r(-10,-81,20,7,'#cd8257')
      }
     })
    }
    sprite(P(180,f,cap),()=>{
     box(-172,0,344,16,leaf,pine);r(-168,2,336,3,newLeaf);
     for(const x of [-73,73]){box(x-24,12,48,13,pine);r(x-20,21,40,4,white)}
     if((i===2||i===5)&&f>z-12){
      c.globalAlpha*=smooth((f-z+12)/45);
      for(const x of [-74,74])r(x,12,4,35,metal);
      box(-98,43,196,54,metal,white,3);
      r(-95,91,190,4,gold);
      if(skin)cityArt.emblem(c,skin,-72,69,1.2);
      label('外围连桥 ↑',17,69,white,26)
     }
    })
   }
  }
  function lift(x,selected){
   // The elevator shares the stairs' bottom landing, not their slope.
   strip(x-46,x+46,up.z,landing,deep);
   strip(x-43,x+43,up.z,landing,steel,4);
   for(let p=up.z+20;p<landing;p+=24)strip(x-42,x+42,p,p+3,silver,5);
   for(const u of [x-42,x+42]){
    panel(u,up.z,landing,0,31,'#70a6b9db');
    strip(u-3,u+3,up.z,landing,deep,33);
    strip(u-2,u+2,up.z,landing,ice,35)
   }
   if(z>up.z+32)return;
   const glow=selected?gold:mint;
   sprite(P(x,up.z),()=>{
    box(-46,-177,92,178,steel);r(-41,-172,82,170,ice);
    box(-38,-169,76,43,deep);label('直梯',0,-148,white,23);
    box(-37,-124,74,124,slate);
    for(const side of [-1,1]){
     const u=side<0?-34:2;
     r(u,-119,32,115,silver);r(u+7,-118,7,112,ice);r(u+17,-118,3,111,white);
     r(u,-114,32,9,glow);r(u,-16,32,8,steel)
    }
    box(-29,-90,58,28,ink);label('上行',0,-76,glow,17);
    r(-41,-5,82,5,glow);box(36,-68,9,21,deep,ink,1);r(38,-64,5,6,gold)
   });
   if(selected)chevron(x,up.z-11,gold)
  }
  function escalators(){
   if(z>landing+115)return;
   const length=landing-up.z,pitch=ESC.pitch;
   // Enclose the return run under the side cladding. Short panels follow
   // the camera's changing perspective even when the lower end is behind us.
   for(const side of [-1,1]){
    const edge=180+side*140,outer=edge+side*22;
    strip(edge,outer,up.z,landing,'#668597');
    strip(edge,outer,up.z,landing,'#afc6ce',5);
    for(let d=Math.floor((length-1)/52)*52;d>=0;d-=52){
     const f=up.z+d,b=Math.min(landing,f+52);
     strip(edge,outer,f,f+1.6,deep,6);
     strip(edge,outer,f+1.6,f+3.4,ice,6);
     panel(edge+8*side,f,b,0,66,'#5993a8df');
     panel(edge+8*side,f,b,11,56,'#b3deda9a');
     strip(edge+3*side,edge+13*side,f,b,deep,67);
     strip(edge+4*side,edge+8*side,f,b,ice,69);
     sprite(P(edge+8*side,f),()=>{box(-4,-69,9,71,steel,deep);r(-1,-66,2,59,white)})
    }
    const foot=P(edge,up.z),far=P(outer,up.z);
    const l=Math.min(foot.x,far.x),w=Math.abs(foot.x-far.x);
    r(l,foot.y-5*foot.s,w,7*foot.s,deep);
    r(l,foot.y-4*foot.s,w,2*foot.s,ice)
   }
   function comb(x,edge,dir){
    const floor=edge+dir*11;
    strip(x-38,x+38,edge,floor,ink);
    strip(x-37,x+37,edge,floor-dir*1.6,'#91a7af');
    strip(x-37,x+37,edge,edge+dir*3,gold);
    if(P(x,edge).s>.65){
     for(let dx=-33;dx<37;dx+=6)
      strip(x+dx,x+dx+2,edge,edge+dir*5,'#526579')
    }
    strip(x-37,x+37,floor-dir*3,floor-dir*2,ice)
   }
   for(let i=0;i<3;i++){
    const stair=i===1,x=up.xs[i],selected=a.stage===1&&up.active&&a.lane===i;
    if(up.liftLane===i){lift(x,selected);continue}
    const travel=stair?0:up.motion[i];
    const brake=a.ride?.pram?.braked&&a.ride.lane===i;
    const glow=brake?red:selected?gold:mint;
    strip(x-46,x+46,up.z-4,landing+1,ink);
    // A rider's anchor coincides with the middle of the flat part of
    // a step. Only the ends disappear into the stationary comb plates.
    const phase=stair?0:(travel+.32*pitch)%pitch;
    for(let d=phase-pitch;d<length;d+=pitch){
     const edge=up.z+d,f=Math.max(up.z,edge),b=Math.min(landing,edge+pitch);
     if(b<=f||P(x,b).y>h+3)continue;
     const flat=Math.max(f,edge+pitch*.36);
     strip(x-38,x+38,f,b,stair?'#ab9a84':'#344e68');
     if(flat>=b)continue;
     strip(x-38,x+38,flat,b,stair?'#f2e4c3':'#91a7b3');
     strip(x-38,x+38,flat,Math.min(b,flat+1.55),stair?white:'#d2e6e8');
     if(stair)continue;
     for(const u of [x-37,x+30])strip(u,u+7,flat,Math.min(flat+2.6,b),gold);
     if(P(x,flat).s>.75&&b-flat>4){
      for(let j=-25;j<=25;j+=5)strip(x+j,x+j+1,flat+1.4,b,'#677f90')
     }
    }
    if(!stair){comb(x,up.z,-1);comb(x,landing,1)}
    for(const dir of [-1,1]){
     const u=x+dir*42;
     if(stair){
      panel(u,up.z,landing,0,31,'#4e7283');
      panel(u,up.z,landing,6,26,'#bae5df');
      strip(u-5,u+5,up.z,landing,ink,34);
      strip(u-3,u+3,up.z,landing,glow,36);
      sprite(P(u,up.z),()=>{
       box(-6,-38,12,39,steel);r(-3,-34,6,10,glow);r(-3,-16,3,14,ice)
      });
      continue
     }
     // Fixed glass and skirt lights under a continuous rubber handrail.
     for(let d=0;d<length;d+=40){
      const f=up.z+d,b=Math.min(landing,f+40);
      panel(u,f,b,0,39,'#52758e');
      panel(u,f,b,6,36,'#a4d5d8');
      strip(u-4,u+4,f,b,'#567282',3);
      strip(u-3,u+3,f,b,glow,5);
      strip(u-5,u+5,f,b,ink,40);
      strip(u-3,u+3,f,b,'#495f77',41);
     }
     // Worn joints stay alongside the exact same step during an abrupt stop.
     for(let d=travel%(pitch*5);d<length;d+=pitch*5){
      const f=up.z+d,b=Math.min(landing,f+6);
      strip(u-3,u+3,f,b,silver,41);
     }
     for(const stop of [landing,up.z])sprite(P(u,stop),()=>{
      box(-6,-34,12,36,steel);
      r(-3,-28,3,26,ice);r(-6,-39,12,12,ink);
      r(-4,-41,8,2,ink);r(-3,-39,6,2,'#546b7e');
      if(stop===up.z){
       r(-5,-28,10,14,ink);
       if(brake)r(-3,-22,6,3,red);
       else{
        r(-1,-25,2,9,mint);
        r(-3,-23,6,2,mint);r(-4,-21,8,2,mint)
       }
      }
     })
    }
    if(stair)strip(x-38,x+38,up.z-4,up.z+2,selected?gold:steel);
    if(selected&&!up.entered)chevron(x,up.z-15,gold)
   }
   if(z<up.z-83&&z>up.z-358){
    const mid=P(180,up.z),pitch=Math.max(54,94*mid.s);
    for(let i=0;i<3;i++){
     const x=mid.x+(i-1)*pitch,y=mid.y+15;
     const sel=up.active&&a.lane===i;
     box(x-26,y-11,52,22,sel?green:ink,sel?gold:steel,1);
     label(i===up.liftLane?'直梯':i===1?'楼梯':'扶梯',x,y,sel?gold:white,15)
    }
   }
  }
  // Keep the scanner and its moving luggage next to the correct lane.
  function conveyor(i){
   const x=beltX(check,i),pos=check.z;
   strip(x-23,x+23,pos+7,pos+189,deep);
   strip(x-20,x+20,pos+9,pos+187,steel,23);
   for(let j=12+(a.t*124)%12;j<188;j+=12){
    strip(x-19,x+19,pos+j,pos+j+7,ice,23)
   }
   for(const side of [-1,1]){
    const u=x+side*22;
    strip(u-2,u+2,pos+8,pos+189,deep,25);
    panel(u,pos+7,pos+189,0,21,slate)
   }
   const pack=check.entered&&!check.passed&&i===check.chosen?baggage(check):null;
   function bag(){
    sprite(P(x,pack.z,23),()=>{
     if(a.tour){
      touristView.carry(c,9,0,1.53);touristView.pack(c,-9,2,1.43);return
     }
     if(a.work){
      const {parcel,gift}=a.work;
      workerView.luggage(c,0,0,1.55,!parcel.loose&&gift);
      if(parcel.loose){
       c.save();c.translate(-12+parcel.progress*9,-24-parcel.progress*5);
       c.rotate(-.43*(1-parcel.progress));
       workerView.bundle(c,0,0,1.39,gift);
       c.restore()
      }
      if(!a.work.laptop)workerView.computer(c,-5,2,1.28);
      return
     }
     box(-8,-33,16,8,steel);box(-14,-29,28,30,gold);
     r(-11,-25,22,4,'#ffec89');box(-11,-17,22,14,'#f68b28');
     r(-7,-13,14,4,white);r(-15,-4,30,3,ink)
    })
   }
   // In the narrower three-lane room the lens passes directly beside
   // the middle scanner. Fade its shell as the backpack comes out.
   const compact=check.xs.length===3;
   if(pack&&pack.z>pos+99&&!compact)bag();
   if(compact){c.save();c.globalAlpha*=smooth((pos+132-z)/40)}
   const deepEnd=P(x,pos+99),front=P(x,pos+43);
   strip(x-26,x+26,pos+43,pos+99,slate,98);
   for(const edge of [x-26,x+26])panel(edge,pos+43,pos+99,0,98,deep);
   // The machine passes to the side of the camera as the player
   // collects the bag. Avoid painting its near wall across the exit.
   if(z<pos+105){
    sprite(front,()=>{
     box(-26,-98,52,98,steel);r(-23,-95,46,16,deep);
     r(-19,-91,20,5,white);r(10,-91,9,6,mint);
     r(-19,-73,38,53,ink);
     for(let j=0;j<6;j++)r(-18+j*6,-71,4,39,deep);
     r(-22,-25,44,4,silver)
    })
   }else if(z<pos+158){
    sprite(deepEnd,()=>{box(-24,-62,48,62,slate);r(-20,-56,40,31,ink)})
   }
   if(compact)c.restore();
   if(pack&&(pack.z<pos+44||compact&&pack.z>pos+99))bag()
  }
  function gates(g){
   const sub=g===metro,passed=g.entered||g.ready;
   if(z>g.z+92)return;
   const mid=P(180,g.z);
   for(let i=0;i<g.xs.length;i++){
    const x=g.xs[i],q=g.qs[i],selected=g.active&&a.lane===i;
    const closed=g.exits?.[i].closed,open=g.ready&&selected;
    const glow=closed?red:selected&&!open?gold:mint;
    const line=q.remaining,advance=q.advance||0;
    if(!passed&&selected){
     const w=g.single?15:23,tail=g.z-Math.max(58,Math.min(295,g.z-z));
     strip(x-w,x+w,tail,g.z-6,g.single?'#27cb8d50':'#ffd24841');
     for(const edge of [x-w,x+w])strip(edge-1.5,edge+1.5,tail,g.z-5,g.single?green:gold)
    }
    if(sub&&g.active)for(const p of q.people){
     const age=g.age-p.end;
     if(age<0||age>2.65)continue;
     const dir=i===0?-1:i===2?1:p.i%2?1:-1;
     const e=P(x+dir*Math.max(0,age-.8)*115,g.z+age*90);
     if(Math.abs(e.x-mid.x)>160*e.s)continue;
     person(c,e.x,e.y,p.type,a.t+i*.55,1,age>.8?dir:0,e.s*1.14)
    }
    const pad=P(x,g.z);
    if(!sub)conveyor(i);
    sprite(pad,()=>{
     for(const dir of [-1,1]){
      const u=dir*34;
      box(u-9,-63,18,65,steel);
      r(u-6,-60,11,45,ice);r(u-5,-59,4,43,white);
      r(u-7,-59,14,12,deep);r(u-5,-56,10,6,glow);
      box(u-6,-42,12,15,deep);
      for(let j=0;j<4;j++)r(u-1-j,-39+j,2*j+2,2,glow);
      r(u-1,-35,3,5,glow);
      r(u-6,-9,12,3,slate);
      if(!open)box(dir<0?-26:2,-26,24,17,closed?red:selected?gold:'#88ced0')
     }
     if(closed){
      box(-26,-48,52,29,'#932c37');
      r(-14,-36,28,6,white)
     }
    });
    if(!closed&&!passed){
     // Stagger shoulders slightly so cases can be seen behind backpacks.
     for(let j=0;j<line.length;j++){
      const p=P(x+(j%2?6:-5),g.z-34-(j-advance)*32);
      person(c,p.x,p.y,line[j].type,a.t+i*.5+j*.23,advance>0?1:0,0,p.s*1.17)
     }
     const front=line[0];
     if(front&&g.active){
      const slow=front.type==='case'||front.type==='phone';
      const b=pad.y-pad.s*82;
      const ratio=clamp((g.age-front.start)/(front.end-front.start),0,1);
      if(slow){
       box(pad.x-25,b-20,50,21,'#8b392a');
       label(sub?'找码中':'开箱中',pad.x,b-10,white,13)
      }
      box(pad.x-22,b,44,7,deep);
      r(pad.x-20,b+2,40*ratio,3,slow?gold:mint)
     }
    }
   }
   if(passed||(!sub&&entrance&&z<entrance.z+8))return;
   if(sub&&z<(g.concourse?PLATFORM.start:142)){
    if(g.concourse)return;
    box(mid.x-34,mid.y-94,68,31,green);
    label('↑ 出站',mid.x,mid.y-79,white,16);return
   }
   // Minimum sizes on overhead wayfinding plates keep exits legible
   // even before the individual gate readers are in reach.
   const triple=!sub&&g.xs.length===3;
   const pitch=sub?clamp(mid.s*100,78,94):triple?clamp(mid.s*105,96,108):clamp(mid.s*155,109,138);
   const width=pitch-3,b=sub?50:46;
   const y=Math.max(48,mid.y-mid.s*126-b-21);
   const cx=clamp(mid.x,7+pitch*g.xs.length/2,353-pitch*g.xs.length/2);
   const wide=pitch*g.xs.length-3;
   for(const side of [-1,1]){
    const x=cx+side*wide*.39;
    r(x-2,Math.max(0,y-135),5,Math.min(135,y)-24,deep);
    r(x-1,Math.max(0,y-135),2,Math.min(135,y)-24,ice)
   }
   box(cx-wide/2,y-36,wide,34,ink,steel);
   const best=a.gate===g?(a.work?.shortcut(a)??-1):-1;
   label(best>=0?'熟路 · '+(best+1)+'号快':sub?'地铁出站':'进站安检',cx,y-20,white,best>=0?16:19);
   for(const side of [-1,1]){
    const u=cx+side*66;
    for(let k=0;k<7;k++)r(u-k-1,y-28+k,3+2*k,2,gold);
    r(u-2,y-22,5,10,gold)
   }
   for(let i=0;i<g.xs.length;i++){
    const x=cx+pitch*(i-(g.xs.length-1)/2);
    const sel=g.active&&i===a.lane;
    const exit=g.exits?.[i],closed=exit?.closed,direct=g.direct===i&&(!g.concourse||g.single);
    const k=closed?'#623945':direct||best===i?green:sel?'#265176':deep;
    box(x-width/2,y,width,b,k,sel?gold:ink);
    r(x-width/2+3,y+22,width-6,1,sel?gold:steel);
    if(sub){
     const count=g.qs[i].remaining.length;
     label((i+1)+(g.concourse?'号闸机':'号出口'),x,y+12,direct?mint:white,14);
     const status=count?count+'人排队':'可通行';
     label(closed?'暂未开放':g.concourse?status:exit.name,x,y+36,closed?'#ffbeb5':white,16)
    }else if(triple){
     const q=g.qs[i],line=q.remaining,cases=line.filter(p=>p.type==='case').length;
     const tone=q.service==='快线'?mint:q.service==='慢线'?'#ffbf95':white;
     label((i+1)+'号 '+q.service,x,y+12,sel?gold:tone,15);
     label(line.length?line.length+'人 '+(cases?cases+'大箱':'无大箱'):'通道空闲',x,y+34,line.length?white:mint,14)
    }else{
     label((i?'右':'左')+'侧安检',x,y+12,sel?gold:white,16);
     const q=g.qs[i].remaining,count=q.filter(p=>p.type==='case').length;
     label(q.length?q.length+'人  '+(count?count+'个大箱':'无大箱'):'通道空闲',x,y+34,q.length?white:mint,14)
    }
    if(sel)for(let j=0;j<7;j++)r(x-7+j,y+b+j,15-2*j,1,gold)
   }
  }
  function hallEntrance(){
   const pos=entrance.z,passed=z-pos;
   if(passed>84)return;
   // Stationary glass pockets lie outside the two playable edges. The
   // real travellers drawn in front of this doorway determine the gap.
   for(const side of [-1,1]){
    const edge=180+side*166;
    panel(edge,pos-92,pos,0,53,'#79bbcfac');
    for(const y of [7,53])strip(edge-4,edge+4,pos-92,pos,deep,y);
    sprite(P(edge,pos),()=>{
     c.scale(side,1);
     box(-10,-drop-72,98,drop+72,deep);
     r(-7,-drop-69,14,drop+67,ice);r(-4,-drop-69,4,drop+67,white);
     box(9,-drop-59,65,drop+54,'#77c3ca',ink,3);
     r(16,-drop-53,9,drop+42,'#d7f3e8');
     r(12,-67,59,9,gold);r(12,-56,59,4,white);
     r(-9,-81,18,35,deep);r(-6,-76,12,25,mint);
     r(-9,-16,18,14,slate)
    })
   }
   if(passed>8)return;
   sprite(P(180,pos,drop+66),()=>{
    c.translate(0,-230*smooth((passed+48)/56));
    box(-177,-46,354,96,deep,ink,4);
    r(-173,-42,346,5,ice);r(-173,40,346,6,gold);
    box(-163,-31,326,64,ink,white,3);
    if(skin)cityArt.emblem(c,skin,-128,0,1.53);
    label('候车大厅入口',22,1,white,36)
   })
  }
  function security(){
   // The glass roof and the waiting hall behind the scanner are already
   // visible before the student picks up the backpack.
   hallView.paint(c,{z,gate,tour:a.tour,city:a.city,zone:a.zone,time:a.time,t:a.t,ticketGate:a.ticketGate,screening:!check.entered,
     closingSoon:a.closingSoon},v);
   const end=check.z+122;
   tiles(landing,end,2);
   for(let j=0;j<4;j++){
    const b=end-246*j,f=b-246;
    if(b<z-98)continue;
    for(const dir of [-1,1]){
     const x=180+dir*173;
     panel(x,f,b,0,66,'#537390');
     panel(x,f,b,18,57,'#a4ccdc');
     panel(x,f,b,68,72,white);
     const p=P(x,f+56);
     sprite(p,()=>{
      box(-10,-92,21,92,steel);r(-6,-88,6,81,white);
      box(-18,-144,36,64,skin?.main||'#2d658d');
      for(let k=0;k<8;k++)r(-2-k,-132+k,4+2*k,2,white);
      r(-3,-126,6,10,white);r(-12,-104,24,3,gold);r(-9,-98,18,3,ice)
     })
    }
   }
   if(z<check.z+82){
    gates(check);
    if(entrance)hallEntrance()
   }else if(z<end+30){
    for(let i=0;i<check.xs.length;i++)conveyor(i)
   }
  }
  if(a.stage===0){
   mezzanine(true);
   const end=metro.z+247;
   tiles(-200,metro.z,0);
   tiles(metro.z,end,1);
   ceiling(-200,end,false);
   metroWalls(-200,end,false);
   if(a.opening)drawPlatformStairs(c,v);
   gates(metro)
  }else{
   if(z>landing-105)security();
   if(z<=landing-105)mezzanine(false);
   else if(z<landing-5){
    // The glass parts first; then we pass under the suspended departure
    // sign. The sign and the security board never show through each other.
    if(!landingLayer)landingLayer=document.createElement('canvas');
    if(landingLayer.height!==h||landingLayer.width!==360){
     landingLayer.width=360;landingLayer.height=h
    }
    const target=c;
    c=landingLayer.getContext('2d');c.imageSmoothingEnabled=false;
    mezzanine(false);c=target;
    const p=P(180,landing),mid=round(p.x),beam=round(p.y-112*p.s);
    const approach=z-landing+105;
    const apart=round(Math.max(mid,360-mid)*smooth(approach/65));
    const rise=round(beam*smooth((approach-44)/56));
    if(rise<beam)c.drawImage(landingLayer,0,rise,360,beam-rise,0,0,360,beam-rise);
    if(apart<mid)c.drawImage(landingLayer,0,beam,mid,h-beam,-apart,beam,mid,h-beam);
    if(apart<360-mid)c.drawImage(landingLayer,mid,beam,360-mid,h-beam,mid+apart,beam,360-mid,h-beam)
   }
   if(z<landing+108){
    if(a.bridge)bridge();
    else if(z<up.z+120){
     tiles(metro.z,up.z,1);
     ceiling(metro.z,up.z,true);
     drawArcade(c,v,a);
     if(a.plazaLength)plazaSigns()
    }
    if(!a.bridge)escalators();
    if(a.detouring){
     tiles(metro.z-a.link.length-115,metro.z,0);
     ceiling(metro.z-a.link.length-115,metro.z,false);
     metroWalls(metro.z-a.link.length-115,metro.z,true);
     barrier()
    }
    if(a.cleaner&&a.cleaner.z>z-140)wetFloor(a.cleaner)
   }
  }
 }
 return {camera,reader,paint}
})();
