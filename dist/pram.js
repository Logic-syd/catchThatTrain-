// The front wheel stays planted. Both hands follow the handle as the
// rear wheel lifts and the passenger leans forward to catch the pram.
const drawPram=(()=>{
 const k='#192239',navy='#313955',steel='#768ca7',pale='#bcd5d8',w='#fff9df',
   red='#c13b52',coral='#f45858',pink='#ff9481',wine='#822f4c',lemon='#ffdb70',
   hair='#4c3241',chestnut='#854449',brown='#ba674b',skin='#ffda9d',tan='#e58162',
   blue='#28688d',aqua='#369dc0',ice='#89e0e0';
 function painter(c){
  function r(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
  function box(x,y,a,b,color,d=1){
   r(x,y+d,a,b-2*d,color);
   for(let j=1;j<=d;j++){
    r(x+j,y+d-j,a-j*2,1,color);
    r(x+j,y+b-d+j-1,a-j*2,1,color)
   }
  }
  function line(x,y,u,v,size,color){
   const steps=Math.max(1,Math.abs(x-u),Math.abs(y-v)),s=size>>1;
   c.fillStyle=color;
   for(let i=0;i<=steps;i++){
    c.fillRect(Math.round(x+(u-x)*i/steps)-s,Math.round(y+(v-y)*i/steps)-s,size,size)
   }
  }
  return {r,box,line}
 }
 let cart;
 function chassis(){
  if(cart)return cart;
  cart=document.createElement('canvas');
  cart.width=56;cart.height=54;
  const c=cart.getContext('2d');c.translate(28,54);
  const {r,box,line}=painter(c);
  // Front and back hubs, crossed steel supports, foam handle.
  for(const [x,y,u,v] of [[-13,-5,13,-23],[13,-5,-16,-24],[-14,-22,-18,-36]]){
   line(x,y,u,v,5,k);line(x,y,u,v,2,pale)
  }
  for(const x of [-14,13]){
   box(x-5,-10,10,10,k,3);box(x-3,-8,6,6,steel,2);
   r(x-2,-7,4,4,w);r(x-1,-6,2,2,navy)
  }
  box(-22,-39,18,6,k,2);r(-20,-38,14,2,steel);
  box(-3,-16,7,7,k,2);r(-1,-14,3,3,lemon);
  // A scalloped hood with a cream lining and a folding joint.
  box(-1,-49,26,29,k,9);box(1,-47,22,25,red,8);
  box(1,-47,19,23,coral,8);box(5,-46,10,4,pink,2);
  line(14,-46,19,-38,2,red);r(18,-39,2,9,red);
  line(20,-42,22,-36,1,pink);r(22,-36,1,6,pink);
  box(-2,-45,15,23,k,6);box(0,-43,11,20,w,4);box(0,-41,9,19,wine,4);
  // A tucked blanket under the canopy.
  box(-14,-35,23,12,k,5);box(-12,-34,19,10,ice,4);
  box(-9,-36,13,9,w,3);r(-7,-33,5,3,lemon);
  box(-19,-31,43,14,k,5);box(-17,-29,39,10,wine,4);
  box(-17,-29,38,8,coral,3);r(-15,-29,31,2,pink);
  r(-14,-24,31,2,red);r(-11,-22,27,1,pink);
  r(-4,-28,3,2,w);r(1,-28,3,2,w);r(-3,-26,6,2,w);r(-1,-24,2,1,w);
  box(14,-33,9,9,k,3);box(16,-31,5,5,lemon);r(17,-30,2,2,w);
  return cart
 }
 return function drawPram(c,x,y,dir,tilt=0,t=0){
  const round=Math.round,f=Math.max(0,Math.min(1,tilt)),angle=round(11*f)*.034;
  const {r,box,line}=painter(c);
  c.save();
  c.translate(round(x),round(y));c.scale(dir<0?-1:1,1);
  c.imageSmoothingEnabled=false;
  box(-28,-4,52,6,'#19223947',3);
  const lean=round(f*7),rise=round(f*3)+(Math.floor(t*2)&1);
  // Braced feet and a blue jacket, seen over the left shoulder.
  for(const foot of [-22,-10]){
   const toe=foot+(foot< -15?-round(4*f):round(4*f));
   line(foot,-28,toe,-10,9,k);line(foot,-28,toe,-10,6,navy);
   line(foot-1,-27,toe-1,-11,2,steel);
   box(toe-4,-12,12,6,k,2);r(toe-2,-10,8,2,w)
  }
  const arm=-22+lean,sy=-43+rise;
  box(-22+lean,-54+rise,14,10,k,2);r(-20+lean,-52+rise,10,7,tan);
  box(-28+lean,-49+rise,23,25,k,5);box(-26+lean,-47+rise,19,21,blue,4);
  box(-25+lean,-46+rise,15,17,aqua,4);r(-23+lean,-45+rise,8,3,ice);
  c.save();c.translate(-15+lean,-49+rise);
  box(-13,-24,27,25,k,7);box(-11,-22,23,21,tan,6);
  box(-5,-19,17,17,skin,4);r(10,-10,4,4,k);r(11,-10,2,3,skin);
  box(-12,-23,23,14,hair,6);box(-11,-22,19,10,chestnut,4);
  r(-7,-21,10,2,brown);r(-9,-19,5,2,brown);
  box(-12,-17,13,15,hair,3);r(-10,-16,6,9,chestnut);
  r(0,-15,4,5,hair);r(4,-14,4,2,hair);
  r(4,-13,7,5,skin);r(6,-14,4,2,hair);
  box(-15,-16,9,10,k,3);box(-14,-15,7,8,chestnut,2);r(-13,-14,4,2,brown);
  r(-9,-15,2,6,lemon);r(-1,-10,4,5,tan);r(0,-9,3,3,skin);
  r(8,-11,3,4,k);r(8,-11,1,1,w);r(4,-6,3,2,pink);
  if(f>.15){
   r(7,-5,4,3,k);r(8,-4,2,1,coral);
   r(-5,-13,2,3,ice);box(-6,-11,4,5,ice);r(-5,-10,1,2,w)
  }else r(8,-4,3,1,hair);
  c.restore();
  c.save();c.translate(13,-5);c.rotate(angle);
  c.drawImage(chassis(),-41,-49);c.restore();
  // Follow the same pivot as the frame. The leading arm reaches out
  // for the rim while the other one hangs onto the padded grip.
  for(const near of [false,true]){
   const a=near?-30:-21+round(11*f),b=near?-31:-31+round(8*f);
   const hx=13+round(a*Math.cos(angle)-b*Math.sin(angle));
   const hy=-5+round(a*Math.sin(angle)+b*Math.cos(angle));
   const sx=near?arm:arm+12,ex=round((sx+hx)/2),ey=Math.max(sy,hy)+6-round(f*6);
   for(const [size,col] of [[9,k],[6,near?aqua:blue]]){
    line(sx,sy,ex,ey,size,col);line(ex,ey,hx,hy,size,col)
   }
   if(near)line(sx,sy-2,ex,ey-2,2,ice);
   box(hx-4,hy-4,8,8,k,2);box(hx-3,hy-3,6,6,tan);
   r(hx-2,hy-3,4,4,skin)
  }
  if(f>.08){
   const pulse=Math.floor(t*4)%2;
   for(const [sx,sy,ex,ey] of [[7,-58,7,-66],[13,-56,19,-62],[17,-51,24,-53]]){
    line(sx,sy,ex,ey,5,k);line(sx,sy,ex,ey,3,pulse?w:lemon)
   }
  }
  c.restore()
 }
})();
