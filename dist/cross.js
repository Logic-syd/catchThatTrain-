// A late arrival trying to cross the concourse. Anchor at the traveller's feet.
function drawCrosser(c,x,y,phase,dir,state,hall=false){
  const k='#192239',n='#303955',v='#535879',z='#8590ad',
    navy=hall?'#a34632':'#254388',blue=hall?'#f88138':'#3979cc',sky=hall?'#ffcd68':'#66cce9',ice='#d3f0ee',
    red=hall?'#7556ad':'#ea5647',rose=hall?'#c9acdf':'#ff956a',wine=hall?'#52377b':'#a23747',maroon='#70283d',
    peach='#ffd19c',tan='#ec916d',white='#fff8df',shadow='#26395249';
  const run=state==='dash',stop=state==='stop',f=Math.floor(phase*14)&7;
  const bob=run?[0,1,0,-2,0,1,0,-2][f]:(Math.floor(phase*3)&1);
  function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function box(x,y,w,h,color,d=1){
    r(x,y+d,w,h-2*d,color);
    for(let i=0;i<d;i++){
      r(x+d-i,y+i,w-2*(d-i),1,color);
      r(x+d-i,y+h-1-i,w-2*(d-i),1,color)
    }
  }
  function link(x1,y1,x2,y2,width,color){
    const steps=Math.max(1,Math.abs(x1-x2),Math.abs(y1-y2)),o=width>>1;
    c.fillStyle=color;
    for(let i=0;i<=steps;i++)c.fillRect(Math.round(x1+(x2-x1)*i/steps)-o,Math.round(y1+(y2-y1)*i/steps)-o,width,width);
  }
  function limb(a,b,d,width,fill,light){
    for(const [w,col] of [[width,k],[width-3,fill]]){
      link(...a,...b,w,col);link(...b,...d,w,col)
    }
    link(a[0],a[1]-1,b[0],b[1]-1,2,light)
  }
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir<0?-1:1,1);
  box(-15,-2,30,4,shadow,1);box(-37,-1,22,3,shadow,1);
  // Wheels, aluminium rails and the ribbed hard shell. The upper end
  // leans towards the hand during a dash, then comes upright at the stop.
  const roll=run&&f%4===3?-1:0,slope=run?7:stop?0:3;
  const hand=[run?-15:stop?-22:-19,(run?-24:stop?-25:-22)+bob];
  const base=-26;
  for(let i of [-3,3]){
    link(base+(slope>>1)+i,-14,hand[0]+i,hand[1],3,k);
    link(base+(slope>>1)+i,-14,hand[0]+i,hand[1],1,ice)
  }
  box(hand[0]-5,hand[1]-2,11,4,k);
  for(let dx of [-5,5]){
    const xx=base+dx-(slope>>1);
    box(xx-2,-4+roll,5,5,k);r(xx,-2+roll,2,1,z)
  }
  for(let j=0;j<18;j++){
    const left=base-9+Math.round(slope*(.5-j/17)),top=-20+j+roll;
    const edge=(j===0||j===17)?2:(j===1||j===16)?1:0;
    r(left+edge,top,19-edge*2,1,k);
    if(j<2||j>=16)continue;
    r(left+2,top,15,1,navy);
    r(left+2,top,j<14?12:10,1,j===2?ice:j<14?blue:navy);
    if(j>=4&&j<=12)for(const d of [3,7,11]){
      r(left+d,top,2,1,sky);r(left+d+2,top,1,1,navy)
    }
    if(j>=7&&j<=11){r(left+9,top,6,1,white);if(j===9)r(left+10,top,4,1,red)}
  }
  // Opposing leg arcs, from heel strike through flight.
  const cycle=[
    [8,-10,10,0],[6,-10,3,0],[2,-9,-5,0],[-4,-11,-12,-4],
    [-5,-10,-14,-8],[-1,-10,-10,-11],[5,-12,-4,-8],[9,-14,4,-5]
  ];
  for(const near of [false,true]){
    const [kx,ky,fx,fy]=run?cycle[(f+(near?0:4))&7]:
      stop?(near?[7,-10,10,0]:[-5,-10,-7,0]):(near?[5,-9,4,0]:[-3,-9,-8,0]);
    limb([near?1:-2,-15+bob],[kx,ky],[fx,fy-4],8,near?n:'#273149',near?v:n);
    box(fx-4,fy-6,11,6,k);r(fx-2,fy-5,4,2,near?white:ice);
    r(fx-2,fy-3,8,2,near?white:ice);r(fx-2,fy-4,3,2,red)
  }
  c.translate(0,bob);
  const tilt=run?3:stop?-2:4+bob;
  // Trailing arm and hand on the luggage handle.
  limb([tilt-4,-28],[-10,-24],[hand[0]+3,hand[1]-bob],8,wine,red);
  box(hand[0]-3,hand[1]-bob-3,7,7,k,2);box(hand[0]-2,hand[1]-bob-2,5,5,tan);r(hand[0]-2,hand[1]-bob-2,4,3,peach);
  box(-9,-21,18,8,k,2);r(-7,-19,14,4,n);
  for(let i=0;i<17;i++){
    const left=Math.round(tilt*(1-i/16))-9,yy=-31+i;
    r(left,yy,19,1,k);
    if(i>0&&i<15){
      r(left+2,yy,15,1,i<13?wine:maroon);
      r(left+5,yy,12,1,i<13?red:wine);
      r(left+14,yy,1,1,i<13?white:rose);
      if(i<11)r(left+15,yy,2,1,rose)
    }
  }
  // Free arm swings in opposition to the near leg.
  const swing=[[-7,-21,-1,-17],[-4,-21,3,-17],[0,-21,8,-20],[4,-23,12,-26],
    [6,-23,14,-28],[3,-22,11,-24],[0,-21,7,-19],[-5,-21,2,-17]];
  const [ex,ey,hx,hy]=run?swing[f]:stop?[4,-23,13,-21]:[9,-21,15,-26];
  limb([tilt-3,-28],[ex,ey],[hx,hy],9,wine,rose);
  link(tilt-4,-28,ex-1,ey-1,5,red);link(ex,ey,hx,hy,4,red);
  box(hx-3,hy-3,8,7,k,2);box(hx-2,hy-2,6,5,tan);r(hx-1,hy-2,5,3,peach);
  box(tilt-10,-33,20,7,k,2);r(tilt-8,-31,15,3,white);r(tilt-6,-29,10,1,ice);
  if(run){
    const flick=(f%4<2)?-1:1;
    link(tilt-9,-31,tilt-17,-30+flick,5,k);
    link(tilt-9,-31,tilt-17,-30+flick,3,ice);
    r(tilt-18,-31+flick,4,1,white)
  }
  // Head turns towards the player when startled.
  c.translate(tilt+(stop?-1:2),stop?-1:0);
  box(-13,-54,25,24,k,6);box(-11,-53,22,20,n,5);
  box(-9,-52,16,8,v,3);r(-6,-51,6,2,z);r(-8,-49,3,1,z);
  r(4,-51,3,1,z);r(-6,-55,5,2,k);r(-8,-56,4,2,k);
  r(-10,-49,1,4,v);r(-12,-44,2,1,v);
  box(-11,-43,5,9,v);r(-10,-36,5,3,n);
  const face=stop?-9:-5;
  box(face,-46,13-face,16,k,4);box(face+1,-45,11-face,14,tan,3);
  box(face+3,-45,9-face,12,peach,3);
  if(!stop){r(11,-39,3,4,k);r(10,-38,3,2,peach)}
  box(face-3,-39,6,7,k,2);box(face-2,-38,4,5,peach);r(face,-37,2,2,tan);
  box(-8,-49,20,5,n,2);r(1,-47,6,4,n);r(-6,-46,5,6,n);r(-4,-43,2,4,k);
  r(4,-46,7,2,v);r(5,-46,4,1,z);
  if(hall){
    box(-16,-57,29,11,k,3);box(-14,-56,25,9,wine,2);r(-12,-54,18,3,red);
    box(-17,-50,32,5,k);r(-15,-49,28,3,rose)
  }
  if(stop){
    r(-7,-43,5,1,k);r(5,-43,4,1,k);
    for(const xx of [-6,5]){
      r(xx,-41,4,5,white);r(xx,-41,2,5,k);r(xx,-41,1,1,white)
    }
    box(-1,-35,4,4,k);r(0,-33,2,1,red);
    r(9,-36,2,2,tan);r(-6,-36,3,2,tan)
  }else{
    r(5,-43,4,1,k);r(7,-42,3,1,k);
    r(5,-40,4,5,white);r(7,-40,3,5,k);r(7,-40,1,1,white);
    r(1,-36,4,2,tan);r(7,-34,4,1,k);
    if(run)r(7,-33,3,1,wine);
    if(run){r(-9,-41,2,2,sky);r(-10,-39,3,2,ice)}
  }
  c.restore()
}
