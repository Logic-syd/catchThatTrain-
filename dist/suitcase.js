// The ground reference is the centre of the fall, mirrored for a left fall.
function drawSuitcase(c,x,y,age,dir){
  const k='#192239',n='#303955',slate='#53638a',fog='#94b7cc',ice='#d4eced',w='#fff8df',
    burnt='#9d3e3a',red='#e25033',orange='#ff8536',apricot='#ffbf5d',butter='#ffe48d',
    blue='#396cb2',sky='#66bbdf',plum='#713c48',brick='#b66145',tan='#ec916d',
    face='#ffd199',shadow='#26395249';
  const unit=t=>Math.max(0,Math.min(1,t));
  const ease=t=>unit(t)**2*(3-2*unit(t));
  const fall=unit((age-.24)/.41),rise=ease((age-1.95)/.55);
  const tilt=age<0?0:age<.24?-.155*Math.sin(age*26.18):
    age<.65?Math.PI*.5*fall*fall:
    Math.PI*.5*(1-rise)-(age<.83?.165*Math.sin((age-.65)*Math.PI/.18):age<.93?.044*Math.sin((age-.83)*Math.PI/.1):0);
  const ca=Math.cos(tilt),sa=Math.sin(tilt);
  const pivot=-10-Math.round(10*fall**3*(1-rise));
  const sink=Math.round(ease((age-.45)/.47)*8+ease((age-1.72)/.28)*2-ease((age-2)/.5)*10);
  const reach=age<0?0:ease((age-.17)/.32)*(1-rise);
  const stride=age<0||age>2.5?Math.round(Math.sin(age*13)*4):0;
  const bob=Math.round(Math.abs(stride)*.3),lean=Math.round(reach*8);
  const wide=Math.round(reach*5);
  function r(x,y,a,b,z){c.fillStyle=z;c.fillRect(x,y,a,b)}
  function box(x,y,a,b,z,t=1){
    r(x,y+t,a,b-t*2,z);
    for(let i=0;i<t;i++){r(x+t-i,y+i,a-2*(t-i),1,z);r(x+t-i,y+b-i-1,a-2*(t-i),1,z)}
  }
  function link(ax,ay,bx,by,v,z){
    const steps=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay)),off=v>>1;
    for(let i=0;i<=steps;i++)r(Math.round(ax+(bx-ax)*i/steps)-off,Math.round(ay+(by-ay)*i/steps)-off,v,v,z)
  }
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir<0?-1:1,1);
  box(-76-wide,-4,33+wide*2,5,shadow,2);
  box(-37,-3,31+Math.round(Math.max(0,sa)*35),5,shadow,2);
  // Widen the stance, bend both knees and lunge for the case.
  c.save();c.translate(-60,-2);
  for(const d of [1,-1]){
    const foot=d*(5+stride+wide),fy=-4-Math.max(0,-d*stride),hip=-15+Math.round(sink*.66);
    const knee=foot+Math.round(sink*.52);
    for(const [a,z] of [[9,k],[6,d===1?n:slate]]){
      link(d*3+lean,hip,knee,-9+Math.round(sink*.26),a,z);
      link(knee,-9+Math.round(sink*.26),foot,fy,a,z)
    }
    box(foot-4,fy,12,6,k,2);r(foot-3,fy+1,7,2,red);r(foot-3,fy+3,10,2,w)
  }
  c.translate(lean,-bob+sink);
  const handX=22+Math.round(reach*8);
  const handY=-26+Math.round(reach*4+ease((age-.48)/.45)*2*(1-rise));
  for(const [a,z] of [[8,k],[5,blue]])link(6,-26,handX,handY,a,z);
  box(handX-2,handY-3,7,7,k,2);r(handX-1,handY-2,5,4,face);
  box(-10,-32,22,20,k,4);box(-8,-30,18,16,blue,3);r(-5,-28,14,12,sky);
  for(const j of [-26,-20])r(-4,j,13,2,w);
  r(4,-29,2,14,n);r(8,-25,2,11,blue);
  // Small tan day pack, striped overshirt and a broad blue sun hat.
  box(-15,-27,12,16,k,3);box(-13,-25,8,12,brick);r(-13,-25,6,9,apricot);
  r(-12,-21,6,2,burnt);r(-11,-20,3,2,w);
  const turn=Math.round(reach*4);
  c.save();c.translate(turn,Math.round(2*reach));
  box(-11,-50,24,21,k,6);box(-10,-49,21,19,plum,5);
  box(-4,-47,18,17,k,4);box(-3,-46,16,15,tan,4);box(-1,-45,14,13,face,3);
  box(11,-38,5,4,k);r(11,-37,4,2,face);
  r(-9,-47,12,5,plum);r(-8,-45,7,7,plum);r(-2,-44,3,4,brick);
  box(-4,-39,6,7,k,2);box(-3,-38,4,5,tan);r(-2,-37,2,2,face);
  const surprise=age>.2&&age<1.78;
  r(7,-43,5,1,k);r(8,-41,4,5,w);r(10,-41,2,5,k);r(6,-36,3,2,tan);
  if(surprise){box(8,-36,5,5,k);r(9,-34,3,2,red);r(9,-35,3,1,w)}else r(9,-34,3,1,plum);
  box(-11,-55,23,11,k,4);box(-9,-53,19,8,blue,3);r(-7,-53,11,4,sky);r(-5,-53,6,1,ice);
  r(-10,-49,21,3,w);r(-7,-49,5,3,red);
  box(-15,-47,32,5,k,2);r(-13,-46,27,2,sky);r(-11,-46,15,1,ice);
  if(surprise){box(-10,-42,5,6,k);r(-9,-41,3,4,sky);r(-8,-41,1,2,w)}
  c.restore();
  const elbow=2+Math.round(6*reach),palm=13+Math.round(reach*11);
  const down=-19+Math.round(ease((age-.3)/.6)*(1-rise)*3)-stride;
  for(const [a,z] of [[9,k],[6,blue]]){
    link(-4,-27,elbow,-18,a,z);link(elbow,-18,palm,down,a,z)
  }
  link(-4,-28,elbow,-19,3,sky);link(elbow,-19,palm,down-1,3,sky);
  box(palm-3,down-3,8,7,k,2);r(palm-2,down-2,6,5,tan);r(palm-2,down-2,5,3,face);
  c.restore();

  // Sample an indexed upright sprite backwards round the right caster.
  // This keeps every animated angle on the pixel grid without smoothing.
  let tex=drawSuitcase.tex;
  if(!tex){
    tex=drawSuitcase.tex=Array.from({length:53},()=>Array(30));
    function paint(a,b,width,height,col,cut=0){
      for(let j=0;j<height;j++){
        const pad=Math.max(0,cut-Math.min(j,height-1-j));
        tex[b+52+j].fill(col,a+15+pad,a+15+width-pad)
      }
    }
    for(const dx of [-7,5]){
      paint(dx,-49,4,21,k);paint(dx+1,-47,2,17,fog);paint(dx+1,-47,1,17,ice);
      paint(dx-2,-6,7,7,k,2);paint(dx,-3,3,3,slate);paint(dx,-3,2,1,ice)
    }
    paint(-9,-52,20,6,k,2);paint(-7,-51,16,2,slate);paint(-5,-51,6,1,ice);
    paint(-14,-35,28,32,k,4);paint(-12,-33,24,28,burnt,3);
    paint(-12,-33,21,25,red,2);paint(-11,-33,19,22,orange,2);
    paint(-10,-32,17,3,apricot);paint(-8,-32,9,1,w);
    for(let a=-9;a<9;a+=5){
      paint(a,-28,3,20,red,1);paint(a,-28,1,18,apricot);paint(a+3,-26,1,17,burnt)
    }
    paint(8,-30,2,23,burnt);paint(10,-29,1,20,apricot);
    paint(-12,-21,24,6,burnt);paint(-12,-20,24,4,butter);paint(-12,-20,21,2,w);
    paint(2,-21,6,6,k,1);paint(3,-20,4,4,slate);paint(4,-20,2,3,fog);
    paint(-9,-27,9,6,blue,1);paint(-8,-26,7,4,sky);paint(-7,-25,4,2,w);
    paint(-8,-13,7,6,w,1);paint(-7,-12,5,3,'#238f81');
    paint(-11,-7,4,3,k,1);paint(7,-7,4,3,k,1);
  }
  for(let j=-54;j<2;j++){
    let runStart=-34,prev;
    for(let i=-34;i<=56;i++){
      const u=Math.floor((i+.5)*ca+(j+.5)*sa)+27;
      const v=Math.floor(-(i+.5)*sa+(j+.5)*ca)+52;
      const col=i<56&&u>=0&&u<30&&v>=0&&v<53?tex[v][u]:undefined;
      if(col!==prev){
        if(prev)r(pivot+runStart,j,i-runStart,1,prev);
        runStart=i;prev=col
      }
    }
  }
  if(age>.63&&age<.89){
    const t=unit((age-.63)/.26);
    for(const [i,j] of [[16,-12],[24,-5],[6,-30]]){
      const a=i+Math.round(12*t),b=j-Math.round(9*t);
      link(a,b,a+4,b-3,3,k);link(a,b,a+4,b-3,1,butter)
    }
  }
  c.restore()
}
