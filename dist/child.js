// A small traveller chasing a loose ball. Both drawing anchors sit on the floor.
function drawDashingChild(c,x,y,age,dir,state){
  const k='#192239',hair='#493043',shine='#784446',tangerine='#ef7737',orange='#d85235',
    gold='#ffb52e',light='#ffe783',cream='#fff9e2',ice='#a5dce2',pink='#f57c68',
    skin='#ffdaaa',tan='#ee9d73',denim='#3d66a4',blue='#419bd5',navy='#253961',
    red='#ea4849',shadow='#27334850';
  const dash=state==='dash',stop=state==='stop',frame=Math.floor(age*16)&7;
  const bob=dash?[0,1,-1,-2][frame%4]:stop?0:Math.floor(age*4)&1;
  function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function b(x,y,w,h,col,d=1){
    r(x,y+d,w,h-2*d,col);
    for(let i=0;i<d;i++){
      r(x+d-i,y+i,w-2*(d-i),1,col);
      r(x+d-i,y+h-1-i,w-2*(d-i),1,col)
    }
  }
  function line(a,b,x,y,w,col){
    const len=Math.max(1,Math.abs(a-x),Math.abs(y-b)),d=w>>1;
    c.fillStyle=col;
    for(let i=0;i<=len;i++)c.fillRect(a+Math.round((x-a)*i/len)-d,b+Math.round((y-b)*i/len)-d,w,w)
  }
  c.save();
  c.translate(Math.round(x),Math.round(y));c.scale(dir<0?-1:1,1);
  b(-12,-2,24,4,shadow,1);

  // The knees lift nearly to the hem of the jacket; little red shoes kick back.
  const kicks=[[6,-7,8,0],[4,-7,2,0],[0,-7,-4,-1],[-3,-7,-10,-4],
    [-3,-7,-10,-6],[0,-7,-6,-6],[4,-8,0,-5],[6,-9,6,-3]];
  for(const near of [false,true]){
    const [kx,ky,sx,sy]=dash?kicks[(frame+(near?0:4))&7]:
      stop?(near?[5,-7,7,0]:[-4,-7,-6,0]):(near?[3,-7,4,0]:[-3,-7,-5,0]);
    const hip=near?2:-2;
    for(const w of [7,5]){
      line(hip,-11+bob,kx,ky,w,w===7?k:near?denim:navy);
      line(kx,ky,sx,sy-3,w,w===7?k:near?cream:ice)
    }
    b(sx-3,sy-5,9,5,k);r(sx-2,sy-4,4,2,red);r(sx+2,sy-3,2,1,pink);
    r(sx-2,sy-2,7,1,near?cream:ice)
  }

  c.translate(0,bob);
  const tilt=stop?-2:dash?2:3+bob;
  const reach=dash?[1,2,4,5,4,3,2,1][frame]:stop?1:0;
  // Small outstretched fingers. The arms trade places, reaching ahead of the feet.
  function hand(hx,hy,facing){
    b(hx-3,hy-3,7,7,k,2);b(hx-2,hy-2,5,5,tan);
    r(hx-2,hy-2,4,3,skin);
    r(hx+(facing>0?2:-4),hy-2,3,4,k);
    r(hx+(facing>0?1:-3),hy-1,3,2,skin);
    r(hx-1,hy-4,3,3,k);r(hx,hy-3,1,2,skin)
  }
  function sleeve(x0,y0,hx,hy,far){
    line(x0,y0,hx,hy,7,k);line(x0,y0,hx,hy,5,far?orange:tangerine);
    line(x0,y0-1,hx,hy-1,3,far?tangerine:gold);
    hand(hx,hy,hx>x0?1:-1)
  }
  sleeve(5,-16,stop?13:dash?21-reach:14,stop?-12:dash?-15-reach:-12,true);
  b(-8,-14,16,7,k,2);r(-6,-12,12,4,navy);r(-4,-10,5,2,denim);
  b(-8+tilt,-22,16,13,k,3);b(-7+tilt,-21,14,11,orange,2);
  b(-5+tilt,-20,12,9,gold);r(3+tilt,-17,2,6,light);
  r(4+tilt,-14,2,2,k);r(-4+tilt,-12,6,1,tangerine);
  // Tiny sky-blue schoolbag.
  b(-11+tilt,-20,9,11,k,2);b(-10+tilt,-19,7,9,denim,2);
  r(-10+tilt,-17,5,5,blue);r(-9+tilt,-18,4,2,ice);
  r(-9+tilt,-14,3,2,cream);
  if(stop)sleeve(-3,-16,-13,-13,false);
  else if(dash&&frame>=2&&frame<=5)sleeve(-2,-16,[-12,-14,-13,-8][frame-2],-13+(frame===5?2:0),false);
  else sleeve(tilt-3,-16,dash?[9,5,0,0,0,0,-3,6][frame]:9,dash?-11:-13,false);
  b(tilt-7,-23,14,6,k,2);r(tilt-5,-21,10,3,cream);r(tilt-4,-19,5,1,ice);

  // Rounded rabbit hood. One ear folds in the slipstream; the other springs up.
  c.translate(tilt+(stop?0:1),0);
  const flutter=dash?[0,1,2,1,0,0,-1,-1][frame]:0;
  function ear(ax,ay,bx,by){
    line(ax,ay,bx,by,6,k);line(ax,ay,bx,by,4,gold);
    line(ax,ay,bx,by,2,cream)
  }
  ear(-6,-33,dash?-14:-9,dash?-36+flutter:-39);
  ear(2,-34,dash?-2:3,dash?-39+Math.min(1,flutter):-40);
  b(-11,-37,23,19,k,6);b(-10,-36,21,17,tangerine,5);
  b(-9,-36,19,14,gold,5);b(-6,-35,7,3,light);r(-8,-33,2,2,light);
  r(-9,-27,3,5,orange);r(-7,-23,2,3,orange);
  const left=stop?-9:-5;
  b(left,-32,13-left,14,k,4);b(left+1,-31,11-left,12,hair,3);
  b(left+2,-29,10-left,10,tan,3);b(left+3,-29,9-left,9,skin,3);
  b(left+1,-31,9-left,4,hair);r(left+4,-28,3,3,hair);
  r(left+7,-28,3,2,hair);r(left+3,-30,4,1,shine);
  b(left-1,-26,5,6,hair);r(left,-25,3,4,tan);r(left+1,-25,2,2,skin);
  function eye(ex){
    r(ex,-26,3,4,k);r(ex,-26,2,1,cream);
    r(ex-1,-22,3,1,pink)
  }
  if(stop){
    eye(-4);eye(6);b(1,-23,4,4,hair);r(2,-21,2,1,pink)
  }else{
    eye(6);r(1,-23,3,2,pink);r(8,-22,4,1,hair);
    if(dash)r(9,-21,2,1,red)
  }
  c.restore()
}

// Short parabolic hops, plus a rotating two-tone panel and fixed specular highlight.
function drawBall(c,x,y,age,dir){
  const t=(age*2.7)%1,height=Math.round(48*t*(1-t));
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir<0?-1:1,1);
  c.fillStyle='#19223946';const sw=7-Math.floor(height/4);
  c.fillRect(-sw,-1,sw*2,2);c.fillRect(1-sw,1,2*sw-2,1);
  c.translate(0,-7-height);
  const angle=Math.floor(age*19)*Math.PI/8,cs=Math.cos(angle),sn=Math.sin(angle);
  for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
    const d=i*i+j*j;
    if(d>54)continue;
    const band=Math.abs(i*cs+j*sn),shaded=j>3||i>4;
    c.fillStyle=d>37?'#192239':band<1.6?(shaded?'#9ccdd3':'#fff8df'):
      band>4.8?(shaded?'#a4334c':'#ef5848'):(shaded?'#b3284d':'#fa4049');
    c.fillRect(i,j,1,1)
  }
  c.fillStyle='#fff8df';c.fillRect(-4,-4,3,2);c.fillRect(-5,-3,2,2);
  c.restore()
}
