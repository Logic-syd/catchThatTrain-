// Faces turned across the carriage. Draw once per discrete pose to keep
// one-pixel details crisp at the fractional scales of the chase camera.
const drawCarRider=(()=>{
 const cache=new Map();
 function pose(shop,blink,bob,shift){
  const sheet=document.createElement('canvas');
  sheet.width=44;sheet.height=60;
  const c=sheet.getContext('2d');
  c.translate(22,56);
  const k='#192239',n='#343956',v='#586283',w='#fff9e5',skin='#ffd29e',shade='#e78d66';
  const coat=shop?'#eea436':'#4599c6',hem=shop?'#ae552a':'#2e578a',light=shop?'#ffde78':'#93dbe6';
  function r(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
  function box(x,y,a,b,color,d=1){
   r(x,y+d,a,b-2*d,color);
   for(let i=0;i<d;i++){r(x+d-i,y+i,a-2*(d-i),1,color);r(x+d-i,y+b-i-1,a-2*(d-i),1,color)}
  }
  box(-12,-3,25,5,'#19223940',2);
  for(const s of [-1,1]){
   const x=s*4-3,heel=s>0?-shift:0;
   r(x,-13,6,11+heel,k);r(x+1,-11,4,8+heel,n);r(x+2,-10,2,6+heel,v);
   box(x-1,-4+heel,9,4,k);r(x,-3+heel,6,2,w);r(x+1,-3+heel,3,1,shop?'#b74938':hem)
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
  c.translate(0,bob);
  box(-8,-24,17,15,k,2);box(-7,-23,15,13,hem,2);box(-7,-22,13,11,coat,2);
  r(1,-21,3,11,shop?hem:w);r(-5,-15,4,1,hem);
  for(const y of [-17,-13])r(1,y,1,1,light);
  if(!shop){
   box(-11,-22,6,12,k,2);r(-10,-20,4,9,hem);r(-10,-20,3,7,coat);
   r(-10,-12,4,1,light);r(-10,-11,4,2,k);r(-9,-11,2,1,skin);
   r(-5,-18,4,3,hem);r(-5,-18,4,1,light)
  }
  box(6,-22,6,11,k);r(7,-21,4,9,hem);r(8,-20,3,7,coat);r(8,-20,2,1,light);
  box(-6,-24,14,5,k);r(-5,-23,12,3,shop?'#237c6d':light);
  if(shop){r(-4,-21,3,5,'#237c6d');r(-4,-18,3,1,'#89dcaa')}
  c.save();c.translate(shop?0:1,shop?0:1);
  const hair=shop?'#733e38':n,shine=shop?'#b45f3d':v;
  box(-10,-40,19,19,k,5);box(-9,-39,17,17,hair,4);
  if(shop){box(-10,-31,6,11,k,2);r(-9,-30,4,8,hair);r(-9,-28,1,4,shine)}
  box(-6,-34,16,13,k,3);box(-5,-33,14,11,shade,2);box(-4,-33,13,10,skin,2);
  box(-7,-38,13,6,shine,2);r(-5,-37,4,1,shop?'#e4955b':'#8594b0');
  r(-7,-35,7,4,hair);r(-5,-33,3,4,hair);r(-1,-35,5,2,hair);r(5,-35,3,3,hair);
  if(!shop){
   box(-10,-32,6,8,k,2);r(-9,-31,4,6,'#eb7033');r(-8,-30,2,4,'#ffcb64');
   r(-7,-36,2,5,'#e88945');r(-5,-38,2,3,'#ffc14c')
  }
  for(const x of [0,6]){
   r(x-1,-31,3,1,hair);
   if(blink)r(x-1,-27,3,1,k);else r(x,shop?-29:-28,2,shop?3:2,k)
  }
  r(-2,-26,3,1,'#f58971');r(3,-24,3,1,'#9a4c40');
  c.restore();
  if(shop){
   c.translate(shift,0);
   box(7,-15,7,6,k);r(8,-14,5,4,shade);r(9,-14,3,3,skin);
   for(const x of [8,12])r(x,-11,1,4,k);
   box(4,-9,13,9,k);r(5,-8,11,7,'#e4b979');r(5,-8,9,6,w);
   box(8,-6,5,4,'#e65841');r(11,-7,2,1,'#338a5e')
  }else{
   box(9,-26,8,12,k);r(10,-25,6,9,'#52d7d4');r(11,-24,4,2,w);r(11,-20,3,1,w);
   box(7,-19,7,6,k);r(8,-18,5,4,shade);r(8,-18,4,3,skin);r(8,-20,2,4,skin)
  }
  return sheet
 }
 function draw(c,x,y,kind,t,dir,scale=1,step=0){
  const shop=kind==='strap',phase=t+(shop?.31:1.04);
  const blink=phase%3.2<.12,bob=Math.floor(phase*1.6)&1,shift=Math.round(2*Math.sin(step*Math.PI));
  const key=kind+Number(blink)+bob+shift;
  if(!cache.has(key))cache.set(key,pose(shop,blink,bob,shift));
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
 // Vertical straps disappear up into the overhead rail, behind the
 // commuters. The hands stay on the grips during a lateral step.
 if(!behind)for(const p of a.opening.riders){
  if(p.kind!=='strap')continue;
  const {x,y,s}=v.cabin(p.x,p.z);
  const grip=Math.round(x+p.dir*11*1.66*s),top=Math.round(y-52*1.66*s);
  const rail=Math.round(Math.max(0,v.h*.21-a.z*.74));
  if(grip<0||grip>360||top>v.h)continue;
  c.fillStyle='#19263d';c.fillRect(grip-4,rail,8,top-rail);
  c.fillStyle='#7393ab';c.fillRect(grip-2,rail,4,top-rail);
  c.fillStyle='#dfedda';c.fillRect(grip-2,rail,1,top-rail)
 }
 for(const p of people){
  if(p===a.caught||p.z<a.z-106||(p.z<a.z)!==behind)continue;
  const {x,y,s}=v.cabin(p.x,p.z),kind=p.kind||p.type;
  const scale=s*(kind==='strap'?1.66:kind==='case'?1.71:1.80);
  if(x<-60||x>420||y-56*scale>v.h)continue;
  const time=clock+p.phase;
  if(kind==='strap'||kind==='reader'){
   drawCarRider(c,x,y,kind,time,-p.dir,scale,p.step);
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
