// Foreground props for the worker's two coffee gestures. Coordinates are
// logical stage pixels, measured from the lower edge of the playfield.
const cupView=(()=>{
 const start=78,target=262,distance=target-start;
 const ink='#192239',navy='#273552',slate='#495277',blue='#5479a1',sky='#89bad0',
  white='#fff8e0',shirt='#c8e5e9',skin='#ffcb95',shade='#d98260',coral='#f56743',
  red='#ad3942',gold='#ffc545',lemon='#ffec8c',mint='#99e7ca',green='#126857';
 const R=Math.round,clamp=x=>Math.min(1,Math.max(0,x));
 function spot(a,h){
  const b=a.work?.coffee;
  if(!b||b.wipe>0)return null;
  if(b.scene==='cup')return {kind:'cup',name:'拖动咖啡',x:start,y:h-82,left:start-51,top:h-138,w:102,h:115};
  if(b.scene==='balance')return {kind:'balance',name:'按住刷证',x:274,y:h-70,left:198,top:h-148,w:162,h:148};
  return null
 }
 function draw(c,a,h){
  const b=a.work?.coffee;
  if(!b||!(b.scene==='cup'||b.scene==='balance'))return;
  const scan=b.scene==='balance',t=a.t||0,held=b.held,ready=b.ready,wet=b.wipe>0;
  const progress=wet?clamp(1-b.wipe/1.35):0;
  const tilt=(b.tilt||0)*(1-clamp(progress*3)),signal=ready?mint:held||wet?coral:gold;
  function r(x,y,w,d,k){c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(d))}
  function box(x,y,w,d,k,border=ink,s=3){
   r(x+s,y,w-2*s,d,border);r(x,y+s,w,d-2*s,border);r(x+s,y+s,w-2*s,d-2*s,k)
  }
  function oval(x,y,w,d,k){
   for(let j=1;j<d;j+=2){
    const l=2*R(w/2*Math.sqrt(1-(j/d)**2));
    r(x-l,y+j-1,l*2,2,k);r(x-l,y-j-1,l*2,2,k)
   }
  }
  function label(msg,x,y,k){
   c.fillStyle=k;c.font='16px Arrival,sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(msg,R(x),R(y))
  }
  function steel(){
   r(0,-95,360,95,ink);r(0,-92,360,92,blue);r(0,-92,360,3,white);
   r(0,-84,360,63,'#aac4cd');r(0,-80,360,3,shirt);
   for(const x of [37,143,218,316]){
    for(let i=0;i<15;i++){
     const u=x+(x-180)*i/88,y=-80+i*4;
     r(u,y,2,4,'#82a2b3');r(u+2,y,2,4,shirt)
    }
   }
   r(0,-22,360,4,white);r(0,-18,360,2,sky);r(0,-11,360,11,navy);
   for(let x=14;x<360;x+=36){r(x,-9,21,5,ink);r(x,-9,21,1,blue)}
  }
  function coaster(){
   const x=target;
   oval(x,-46,70,25,ink);oval(x,-49,68,24,blue);oval(x,-50,65,21,navy);
   oval(x,-50,60,19,signal);oval(x,-50,54,15,slate);
   oval(x,-50,35,11,sky);oval(x,-50,32,9,navy);
   if(!held&&!wet){
    for(let i=0;i<3;i++){
     const u=128+i*18,k=(Math.floor(t*5)%3===i)?white:gold;
     for(let j=-3;j<=3;j++)r(u-3*Math.abs(j),-60+j*3,11,4,navy);
     for(let j=-2;j<=2;j++)r(u+2-3*Math.abs(j),-59+j*3,6,3,k)
    }
   }
   const y=-178;
   for(const u of [x-46,x+38]){
    r(u,y+30,9,58,ink);r(u+2,y+30,5,55,blue);r(u+2,y+30,2,55,sky)
   }
   box(x-61,y,122,39,navy);box(x-57,y+4,114,31,ready?green:held||wet?red:gold,signal,2);
   label(wet?'洒了！':ready?'松手放下':held?(b.x<.8?'慢慢右移':'等杯稳住'):'拖到这里',x,y+20,held||wet?white:ink);
   for(let j=0;j<4;j++)r(x-12+3*j,y+38+j*3,24-6*j,3,ink);
   for(let j=0;j<3;j++)r(x-8+3*j,y+37+j*3,16-6*j,3,signal)
  }
  function meter(){
   const x=86,y=-169;
   box(x-74,y,148,29,slate);r(x-68,y+5,136,18,ink);
   r(x-64,y+8,128,12,coral);r(x-64,y+15,128,5,red);
   r(x-19,y+8,38,12,'#57dca1');r(x-19,y+15,38,5,green);
   for(let i=-6;i<=6;i++)r(x+i*10-1,y+8,2,4,ink);
   if(!held)return;
   const u=x+R(64*tilt);
   box(u-5,y-3,10,32,white,ink,2);
   for(let j=0;j<4;j++)r(u-10+2*j,y-6+3*j,20-4*j,3,ink);
   for(let j=0;j<3;j++)r(u-6+2*j,y-4+3*j,12-4*j,3,gold)
  }
  function card(x,y){
   c.save();c.translate(x,y);
   box(-53,-32,106,65,'#d7f0ed',ink,3);r(-50,-29,100,5,white);
   r(-50,20,100,10,'#86c5d4');r(-50,20,100,3,'#b5dfdf');
   // Simplified portrait and printed bands without personal details.
   box(11,-20,32,36,'#96c9dd',sky,2);
   r(20,-14,14,16,skin);r(18,-12,18,6,navy);r(21,-15,12,4,navy);
   r(23,1,8,7,shade);r(17,7,20,7,blue);r(21,5,12,5,blue);
   r(-41,-18,30,4,blue);r(-41,-8,40,3,sky);r(-41,1,26,3,sky);r(-41,10,35,3,sky);
   if(wet){c.restore();return}
   // Thumb and fingers of the hand presenting the ID.
   box(39,-7,31,52,shade);box(22,-12,36,23,shade);r(25,-9,30,13,skin);
   r(28,-7,11,7,'#ffe7c0');r(42,-3,19,10,skin);r(48,4,17,28,skin);
   for(let i=0;i<15;i++){
    const u=46+i*3,v=26+i*4;
    r(u,v,38,4,ink);r(u+3,v,32,4,shade);r(u+11,v,23,4,skin)
   }
   c.restore()
  }
  function reader(){
   const x=264;
   box(x-68,-167,136,131,blue);box(x-64,-162,128,50,navy,sky,2);
   const msg=wet?'洒了！':ready?'松手刷证':held?'等指针回绿':'按住身份证';
   box(x-58,-156,116,34,ready?green:held||wet?red:gold,signal,2);
   label(msg,x,-139,held||wet?white:ink);
   for(let j=0;j<6;j++){
    r(x-70-j*3,-116+j*15,140+j*6,18,ink);
    r(x-67-j*3,-116+j*15,134+j*6,18,sky);
    r(x-64-j*3,-116+j*15,128+j*6,18,blue)
   }
   box(x-88,-26,176,26,slate);r(x-85,-21,170,3,blue);
   box(x-67,-113,134,91,navy);box(x-62,-108,124,81,ink,slate,2);
   for(const s of [-1,1]){
    r(x+s*53-2,-101,4,16,signal);
    r(x+s*47-8,-101,16,4,signal);
    r(x+s*53-2,-50,4,16,signal);
    r(x+s*47-8,-38,16,4,signal)
   }
   if(!held&&!wet){
    for(let j=0;j<3;j++){
     r(x-14+j*3,-90-j*5,28-j*6,3,shirt);
     for(const s of [-1,1])r(x+s*(13-j*3)-2,-87-j*5,5,3,shirt)
    }
   }
   if(held||wet)card(x,-68);
   else card(x+23,-43+R(2*Math.sin(t*5)))
  }
  function cup(x,y){
   c.save();c.translate(R(x),R(y));c.rotate(.35*tilt);
   // Shirt cuff and palm behind the cup.
   for(let i=0;i<36;i++){
    const u=-49-3*i,v=7+4*i,w=43+Math.min(i*2,24);
    r(u,v,w,5,ink);
    r(u+4,v,w-8,5,i<8?shade:sky);
    r(u+5,v,w-21,5,i<8?skin:shirt);
    if(i>9)r(u+6,v,8,5,white)
   }
   for(let i=0;i<12;i++){
    const u=-65+i*4,v=18+3*i;
    r(u,v,5,28,ink);r(u,v+4,5,20,sky);r(u,v+4,5,13,shirt);
    r(u,v+4,5,4,white)
   }
   box(-42,45,9,9,white,blue,2);
   box(-50,-19,52,55,shade);r(-47,-16,38,38,skin);
   for(let j=0;j<3;j++){
    box(16,-17+15*j,19,17,shade);r(19,-14+15*j,12,8,skin)
   }
   // Foam-white taper, red cardboard sleeve and bean.
   for(let i=0;i<5;i++){
    const u=32-i*2,v=-33+i*15;
    r(-u,v,2*u,17,ink);r(3-u,v,2*u-6,17,'#e1aa78');
    r(3-u,v,2*u-14,17,white);r(6-u,v,4,17,'#ffe6ad')
   }
   r(-23,39,46,5,ink);r(-21,39,42,2,'#ffd895');
   for(let i=0;i<3;i++){
    const u=31-i*2,v=-12+i*12;
    r(-u,v,2*u,13,ink);r(3-u,v,2*u-6,13,red);r(3-u,v,2*u-14,13,'#ea4739');
    r(6-u,v,5,13,coral)
   }
   r(-30,-15,60,3,ink);r(-28,-12,55,3,coral);r(-26,22,52,3,ink);
   for(let j=0;j<7;j++){
    const w=[4,8,9,10,9,8,4][j],u=[6,4,2,0,-2,-4,-6][j];
    r(u-w,-5+3*j,2*w,3,white);r([6,3,0,-1,-1,-3,-6][j]-1,-5+j*3,3,3,red)
   }
   // Dark stepped lid.
   box(-32,-46,64,15,'#653c3f');r(-26,-43,32,3,'#c28764');r(-16,-49,14,3,ink);
   box(-37,-38,74,13,'#4e3241');r(-33,-35,58,3,'#9b6150');r(-28,-35,16,3,'#e3a978');
   r(-28,-25,55,4,'#dfad80');
   if(b.spills||wet){
    r(12,-25,7,5,'#8e4834');r(15,-21,4,5,'#8e4834');
    r(17,-24,2,4,'#c28764')
   }
   box(-48,-14,30,20,shade);r(-45,-11,24,11,skin);r(-33,-9,9,6,'#ffe7c0');
   r(-47,0,14,11,skin);r(-39,7,11,3,shade);
   c.restore()
  }
  function steam(x,y){
   c.save();
   for(let i=0;i<3;i++){
    const p=(t*1.1+i*.36)%1;
    c.globalAlpha=.9*(1-p*p);
    for(let j=0;j<4;j++)r(x+12*i-14+R(2*Math.sin(j+6*p)),y-p*14-j*3,4,3,white)
   }
   c.restore()
  }
  function wipe(){
   const p=progress;
   // A few drops arc off the rim before the napkin reaches the counter.
   const lip=scan?111:start+distance*b.x-20;
   for(let i=0;i<5;i++){
    const f=clamp(p*6-i*.12);
    if(f>0&&f<1){
     const x=lip+((scan?250:182)-lip+9*i-18)*f;
     const y=-111-(scan?20:8)*f-44*Math.sin(f*3.14)+f*f*79;
     oval(x,y,5,5,'#5e3836');oval(x-1,y-1,3,3,'#da8856')
    }
   }
   c.save();c.translate(scan?94:25,scan?-28:0);
   c.globalAlpha=clamp(2.5-p*3)*clamp((p-.11)*10);
   for(const [x,y,w,d] of [[152,-38,29,9],[184,-43,15,7],[135,-55,6,4],[177,-29,5,3],[115,-44,4,3]]){
    oval(x,y,w,d,'#593941');oval(x,y-2,w-2,d-1,'#995339')
   }
   c.globalAlpha=1;
   c.translate(R(168+Math.cos(11*p)*41),-42+R(5*Math.sin(16*p))+R(86*clamp(1-5*p)));
   box(-36,-18,74,41,shirt);r(-32,-14,59,28,white);r(-24,17,41,3,sky);
   for(let i=0;i<3;i++){
    box(-18-i*5,-17+11*i,60,15,shade);r(-15-i*5,-14+11*i,54,7,skin)
   }
   box(17,-10,51,60,shade);r(17,-7,43,33,skin);box(36,21,43,82,shirt);c.restore()
  }
  c.save();c.beginPath();c.rect(0,0,360,h);c.clip();c.translate(0,h);
  steel();
  if(scan)reader();else coaster();
  const x=scan?86:start+distance*clamp(b.x||0),y=scan?-78:-82-(held?5:0);
  oval(x,-39,40,9,'#49647e');
  cup(x,y);
  if(!scan&&!held&&!wet)steam(x-6,y-54);
  if(scan)meter();
  if(wet)wipe();
  c.restore()
 }
 return {draw,spot,distance}
})();
