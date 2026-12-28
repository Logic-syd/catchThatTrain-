// Faces turned across the carriage. Draw once per discrete pose to keep
// one-pixel details crisp at the fractional scales of the chase camera.
const drawCarRider=(()=>{
 const cache=new Map();
 // Local +x points into the gap. Lead with the outside shoe, fold in
 // the elbow, then plant the trailing heel as the backpack goes by.
 //          left lift  right lift   waist  head   arm
 const sidestep=[
  [ 0,0, 0,0, 0, 0,0],
  [-1,1, 1,0,-1, 0,0],
  [-3,2, 2,0,-2,-1,1],
  [-2,1, 3,0,-3,-1,2],
  [-1,0, 2,1,-2,-2,3],
  [ 0,0, 0,3,-2,-2,4],
  [ 0,0,-1,2,-1,-1,4],
  [ 0,0,-1,0,-1, 0,3]
 ];
 const coats={
  strap:['#eea436','#ae552a','#ffde78'],
  reader:['#4599c6','#2e578a','#93dbe6'],
  phone:['#ac7ac1','#71529e','#e8abcc'],
  office:['#495774','#29324b','#8699ae'],
  case:['#ee7659','#ad4a45','#ffb68a'],
  friend:['#cf4d40','#863d48','#ff8d52'],
  bag:['#c9e4dc','#678eab','#fff8d8']
 };
 function pose(kind,blink,bob,frame,brace){
  const [outside,heel,inside,toe,waist,head,arm]=sidestep[frame];
  const shop=kind==='strap',phone=kind==='phone'||kind==='reader';
  const suit=kind==='office',travel=kind==='case',pack=kind==='bag';
  const sheet=document.createElement('canvas');
  sheet.width=44;sheet.height=60;
  const c=sheet.getContext('2d');
  c.translate(22,56);
  const k='#192239',n='#343956',v='#586283',w='#fff9e5',skin='#ffd29e',shade='#e78d66';
  const [coat,hem,light]=coats[kind];
  function r(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
  function box(x,y,a,b,color,d=1){
   r(x,y+d,a,b-2*d,color);
   for(let i=0;i<d;i++){r(x+d-i,y+i,a-2*(d-i),1,color);r(x+d-i,y+b-i-1,a-2*(d-i),1,color)}
  }
  box(-12,-3,25,5,'#19223940',2);
  for(const s of [-1,1]){
   const x=s*4-3+(s>0?inside:outside),lift=Math.max(0,(s>0?toe:heel)-brace);
   r(x,-13,6,11-lift,k);r(x+1,-11,4,8-lift,n);r(x+2,-10,2,6-lift,v);
   box(x-1,-4-lift,9,4,k);r(x,-3-lift,6,2,suit?v:w);r(x+1,-3-lift,3,1,shop?'#b74938':hem)
  }
  if(shop){
   // A sleeved arm and curled fingers around a triangular grab handle.
   box(-14,-38,7,21,k,2);r(-13,-36,5,16,hem);r(-12,-34,3,14,coat);r(-13,-36,5,2,light);
   box(-13,-55,5,7,k);r(-12,-54,3,5,'#9bbed2');r(-12,-54,1,4,w);
   for(const h of [2,1])for(let i=0;i<8;i++)for(const d of [-1,1])
    r(-11+d*Math.round(i*.75)-h,-48-h+i,h*2+1,h+1,h===2?k:'#ffc038');
   box(-19,-43,17,5,k);r(-18,-42,15,3,'#ffb631');r(-18,-42,14,1,'#ffee83');
   box(-14,-44,7,8,k,2);r(-13,-43,5,6,shade);r(-13,-43,5,4,skin);r(-12,-40,1,2,shade)
  }
  c.translate(waist,bob);
  box(-8,-24,17,15,k,2);box(-7,-23,15,13,hem,2);box(-7,-22,13,11,coat,2);
  r(1,-21,3,11,shop?hem:w);r(-5,-15,4,1,hem);
  for(const y of [-17,-13])r(1,y,1,1,light);
  if(!shop){
   box(-11,-22,6,12,k,2);r(-10,-20,4,9,hem);r(-10,-20,3,7,coat);
   if(!brace){r(-10,-12,4,1,light);r(-10,-11,4,2,k);r(-9,-11,2,1,skin)}
   r(-5,-18,4,3,hem);r(-5,-18,4,1,light)
  }
  const elbow=6-Math.round(arm*.5);
  box(elbow,-22,6,12,k);r(elbow+1,-21,4,9,hem);r(elbow+2,-20,3,7,coat);r(elbow+2,-20,2,1,light);
  function briefcase(){
   // Briefcase pulled in behind the knees.
   box(-14,-12,7,4,k);r(-12,-11,3,2,shade);
   box(-18,-10,14,9,k);r(-17,-9,12,7,'#704344');r(-17,-9,12,3,'#90534c');r(-12,-7,2,2,'#ffd056');
  }
  if(suit){
   if(!brace)briefcase();
   r(1,-19,2,6,'#a54048');r(-1,-19,2,2,w)
  }
  if(pack){
   box(-16,-23,14,16,k,3);box(-15,-22,12,14,'#335b92',2);
   r(-14,-21,9,4,'#5988c6');r(-15,-17,13,2,k);r(-13,-14,9,2,'#a4dde9');r(-5,-17,1,3,'#ffc038')
  }
  box(-6,-24,14,5,k);r(-5,-23,12,3,shop?'#237c6d':light);
  if(shop){r(-4,-21,3,5,'#237c6d');r(-4,-18,3,1,'#89dcaa')}
  if(kind==='friend'){
   box(-9,-25,16,6,k);r(-8,-24,14,4,'#55b69f');r(-6,-21,3,7,'#24756b');r(-6,-17,3,1,w)
  }
  // Plant both feet and tuck the chin as the approaching shoulder
  // catches the passenger. The luggage moves independently below.
  c.save();c.translate((shop?0:1)+head,brace||(phone&&!arm?1:0));
  const warm=shop||travel,hair=warm?'#733e38':n,shine=warm?'#b45f3d':v;
  if(travel){
   box(-11,-43,10,9,k,3);box(-10,-42,8,7,hair,2);r(-8,-41,3,2,shine);r(-9,-38,6,2,'#fdb943')
  }
  box(-10,-40,19,19,k,5);box(-9,-39,17,17,hair,4);
  if(shop){box(-10,-31,6,11,k,2);r(-9,-30,4,8,hair);r(-9,-28,1,4,shine)}
  box(-6,-34,16,13,k,3);box(-5,-33,14,11,shade,2);box(-4,-33,13,10,skin,2);
  box(-7,-38,13,6,shine,2);r(-5,-37,4,1,warm?'#e4955b':'#8594b0');
  r(-7,-35,7,4,hair);r(-5,-33,3,4,hair);r(-1,-35,5,2,hair);r(5,-35,3,3,hair);
  if(kind==='phone'){
   box(-10,-32,6,8,k,2);r(-9,-31,4,6,'#eb7033');r(-8,-30,2,4,'#ffcb64');
   r(-7,-36,2,5,'#e88945');r(-5,-38,2,3,'#ffc14c')
  }
  if(kind==='reader'){
   r(-6,-31,3,5,shade);r(-5,-30,2,2,w);r(-5,-28,1,7,w);
   r(-2,-34,3,4,hair);r(0,-34,4,2,hair);r(-3,-34,2,1,shine)
  }
  if(kind==='friend'){
   // Red knit cap and a cream band.
   box(-10,-42,19,10,k,4);box(-9,-41,17,8,hem,3);box(-8,-40,14,7,coat,2);
   for(const x of [-6,-2,2])r(x,-39,1,5,light);
   box(-11,-36,21,5,k);r(-10,-35,19,3,'#eeaa69');r(-10,-35,17,2,w);
   box(-6,-45,7,5,k,2);r(-5,-44,5,3,w)
  }
  if(suit){
   r(-8,-33,3,6,'#93a9bf');r(-8,-32,2,3,'#c9d6d2');
   r(-5,-35,9,2,skin);r(-2,-36,5,1,skin);
   r(-7,-29,17,1,k);
   for(const x of [-3,4]){box(x,-30,6,6,k);r(x+1,-29,4,4,w);r(x+1,-29,4,1,'#addbe1')}
  }
  // From looking down at the phone to glancing back at the runner.
  const glance=arm>=2;
  for(const x of [0,6]){
   r(x-1,-31,3,1,hair);
   if(blink)r(x-1,-27,3,1,k);
   else if(brace)r(x-Number(suit),suit?-28:-27,2,2,k);
   else r(x-Number(glance),phone&&!glance?-28:-29,2,suit?3:2,k)
  }
  if(pack){
   r(-7,-29,2,2,w);r(-5,-28,3,1,w);r(-4,-27,4,2,w);
   box(-2,-27,12,6,'#35848f');box(-1,-27,10,5,'#b1e6e3');r(0,-26,8,1,w)
  }else{
   if(!suit)r(-2,-26,3,1,'#f58971');
   if(brace)r(2,-24,4,1,'#9a4c40');
   else r(3,-24,glance?2:3,glance?2:1,glance?k:'#9a4c40')
  }
  c.restore();
  // The spare hand reaches across to secure the item. Work in whole
  // pixels so the fold in the sleeve stays readable in the second row.
  if(brace){
   const hand=-9+brace*(travel?3:2),height=-12-brace-(travel?bob:0);
   box(-11,height-2,hand+13,7,k,2);r(-10,height-1,hand+11,5,hem);r(-10,height-1,hand+11,3,coat);
   r(hand-2,height-1,2,4,light);
   box(hand,height-2,6,6,k);r(hand+1,height-1,4,4,shade);r(hand+1,height-1,4,3,skin)
  }
  if(suit&&brace){
   // Lift the briefcase against the chest, clasp facing outward.
   c.save();c.translate(4*brace,-2*brace);briefcase();
   box(-13,-13,6,4,k);r(-12,-12,4,2,skin);
   c.restore();
   box(elbow,-13,6,5,k);r(elbow+1,-12,4,3,shade);r(elbow+1,-12,4,2,skin)
  }else if(shop){
   c.translate(-arm,-Math.round(arm*.5));
   box(7,-15,7,6,k);r(8,-14,5,4,shade);r(9,-14,3,3,skin);
   for(const x of [8,12])r(x,-11,1,4,k);
   box(4,-9,13,9,k);r(5,-8,11,7,'#912f39');r(5,-8,9,6,'#e65841');
   for(let j=-2;j<=2;j++)r(10+Math.abs(j)-2,j-5,5-2*Math.abs(j),1,'#ffde78')
  }else if(phone){
   if(brace>=2){
    box(elbow,-14,5,5,k);r(elbow+1,-13,3,3,shade);r(elbow+1,-13,3,2,skin)
   }
   c.translate(-arm-2*brace,arm+brace);
   box(9,-26,8,12,k);r(10,-25,6,9,'#52d7d4');r(11,-24,4,2,w);r(11,-20,3,1,w);
   box(7,-19,7,6,k);r(8,-18,5,4,shade);r(8,-18,4,3,skin);r(8,-20,2,4,skin)
  }else if(travel){
   // The wheels stay on the floor while the rider ducks and draws back.
   c.translate(-Math.round(arm*.65)-4*brace,-bob);
   box(10,-19,8,6,k);r(11,-18,6,4,shade);r(12,-18,5,3,skin);
   box(9,-15,10,6,k);r(11,-13,6,4,v);r(12,-13,4,4,k);
   box(7,-11,15,12,k,2);r(8,-10,13,10,'#ee892f');r(8,-10,12,8,'#ffc342');
   for(const x of [10,13,16])r(x,-9,1,6,'#e4862a');
   r(12,-8,5,3,w);r(13,-7,3,1,'#df4438');r(9,1,3,2,k);r(16,1,3,2,k)
  }else{
   box(elbow+1-arm,-13,5+arm,5,k);r(elbow+2-arm,-12,3+arm,3,shade);
   r(elbow+2-arm,-12,3+arm,2,skin)
  }
  return sheet
 }
 function draw(c,x,y,kind,t,dir,scale=1,step=0,pressure=0){
  const shop=kind==='strap',phase=t+(shop?.31:1.04);
  const frame=Math.round(7*Math.min(1,Math.max(0,step)));
  const blink=phase%3.2<.12,bob=frame>0&&frame<7?Number(frame>=3&&frame<=5):Math.floor(phase*1.6)&1;
  const brace=Math.round(3*Math.min(1,Math.max(0,pressure)));
  const key=kind+Number(blink)+bob+frame+brace;
  if(!cache.has(key))cache.set(key,pose(kind,blink,bob,frame,brace));
  c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));c.scale(dir<0?-1:1,1);
  c.drawImage(cache.get(key),-Math.round(22*scale),-Math.round(56*scale),Math.round(44*scale),Math.round(60*scale));
  c.restore()
 }
 draw.resetCache=()=>cache.clear();
 return draw
})();

// Draw in the same depth order as the runner. Someone we have just
// squeezed past briefly occludes a shoulder before leaving the frame.
function drawCarCrowd(c,v,a,behind,clock){
 const people=a.opening.riders.concat(a.waves.filter(p=>p.cabin));
 people.sort((p,q)=>q.z-p.z);
 // Let the foreground fall below the backpack when we turn into the
 // next gap. Keep the riders already behind us in the opening shot.
 function project(p){
  const point=v.cabin(p.x,p.z);
  if(p.z<a.z)point.y=Math.max(point.y,v.feet+3.8*Math.min(a.z,a.z-p.z));
  return point
 }
 // Vertical straps disappear up into the overhead rail, behind the
 // commuters. The hands stay on the grips during a lateral step.
 if(!behind)for(const p of people){
  if((p.kind||p.type)!=='strap')continue;
  const {x,y,s}=project(p);
  const grip=Math.round(x+p.dir*11*1.66*s),top=Math.round(y-52*1.66*s);
  const rail=Math.round(Math.max(0,v.h*.21-a.z*.74));
  if(grip<0||grip>360||top>v.h)continue;
  c.save();c.globalAlpha*=Math.min(1,(v.h-top)/70);
  c.fillStyle='#19263d';c.fillRect(grip-4,rail,8,top-rail);
  c.fillStyle='#7393ab';c.fillRect(grip-2,rail,4,top-rail);
  c.fillStyle='#dfedda';c.fillRect(grip-2,rail,1,top-rail);
  c.restore()
 }
 for(const p of people){
  if(p===a.caught||p.z<a.z-106||(p.z<a.z)!==behind)continue;
  const {x,y,s}=project(p),kind=p.kind||p.type;
  const scale=s*(kind==='strap'?1.66:kind==='case'?1.71:1.80);
  if(x<-60||x>420||y-56*scale>v.h)continue;
  const time=clock+(p.phase||0);
  if(kind==='strap'||kind==='reader'||p.row!=null&&['case','phone','office','friend','bag'].includes(kind)){
   drawCarRider(c,x,y,kind,time,-p.dir,scale,p.step,p.brace);
  }else{
   const moving=p.kind?p.moving:!p.stopped;
   c.save();c.translate(Math.round(x),Math.round(y));
   // The trolley projects into the aisle. Its extra width is included
   // in the clearance of that passenger, down to the wheels.
   if(kind==='case'&&p.dir>0||kind==='phone'&&a.opening.side<0)c.scale(-1,1);
   const face=kind==='dad'&&!moving?2:0;
   person(c,0,0,kind,time,moving?1:0,moving?p.dir:0,scale,face);
   c.restore()
  }
 }
}
