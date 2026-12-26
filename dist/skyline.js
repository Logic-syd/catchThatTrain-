// Hongqiao at sunset. All shapes are scan-converted on the 360 × 236 pixel grid.
var drawShanghai = (() => {
  const ink='#192239', navy='#303955', slate='#505b7b', cream='#fff8df',
    gold='#ffbd46', salmon='#ef645b', steel='#49708b', mint='#b1e6e1';
  let c, backdrop, shore, tile, bounds;
  function r(x,y,w,h,color) {
    if (w<1 || h<1) return;
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  }
  function poly(color,...pts) {
    let a=pts.filter((_,i)=>i&1);
    for(let y=Math.min(...a);y<Math.max(...a);y++){
      const cut=[];
      for(let i=0;i<pts.length;i+=2){
        const j=(i+2)%pts.length;
        if((pts[i+1]>y)!==(pts[j+1]>y))
          cut.push(Math.round(pts[i]+(y+.5-pts[i+1])*(pts[j]-pts[i])/(pts[j+1]-pts[i+1])));
      }
      cut.sort((a,b)=>a-b);
      for(let i=0;i<cut.length;i+=2) r(cut[i],y,cut[i+1]-cut[i],1,color);
    }
  }
  function oval(x,y,w,h,color) {
    for(let i=0;i<h;i++){
      const n=Math.round(w*Math.sqrt(1-i*i/(h*h)));
      r(x-n,y+i,n*2+1,1,color);
      if(i)r(x-n,y-i,n*2+1,1,color);
    }
  }
  function box(x,y,w,h,color) {
    r(x+1,y,w-2,h,color);r(x,y+1,w,h-2,color);
  }
  function marks(color,...pts) {
    for(let i=0;i<pts.length;i+=3)r(pts[i],pts[i+1],pts[i+2],1,color);
  }
  function sky() {
    const bands=['#469ed7','#54acdf','#5eb6e2','#6bc0e6','#79cbe9','#88d3ec','#96d9ea',
      '#a4e1e9','#b6e7e6','#c8ebdf','#e3efd9','#f9efce','#ffdeaf','#ffc68d'];
    bands.forEach((v,i)=>r(0,i*10,360,10,v));
    oval(323,91,60,55,'rgba(255,230,154,.15)');
    oval(323,91,45,43,'rgba(255,229,148,.22)');
    oval(323,91,32,31,'rgba(255,221,139,.42)');
    oval(323,91,25,25,'#ffe79e');
    oval(323,91,21,21,'#fff5b7');
    oval(323,91,19,19,'#fffde0');
    marks('#fff7c0',289,76,15,295,75,7,336,84,21,353,83,4,284,85,11,308,113,37);
    marks('#ffc491',305,97,30,328,99,30,317,103,23,333,104,27);
  }
  // Individually stepped cumulus heads, pale gold rims and cool undersides.
  function cloud(x,y,s) {
    const b=(i,j,w,h,col)=>r(x+Math.round((y%2?70-i-w:i)*s),y+Math.round(j*s),Math.round(w*s),Math.round(h*s),col);
    const rim='#fffce3', shade='#c4e6ed', middle='#ecf7f2';
    for(const [i,w,h] of [[5,17,5],[14,14,9],[22,22,12],[27,14,16],[31,8,18],[42,8,8],[47,11,4],[55,11,2]]) {
      b(i,-h,w,h,rim);b(i-2,2-h,w+4,h-2,rim);
    }
    b(1,-2,67,3,middle);b(15,-6,9,5,middle);b(28,-9,16,7,middle);
    b(33,-13,7,5,middle);b(25,-5,25,6,middle);
    b(9,0,50,2,shade);b(18,-2,7,2,shade);b(33,-4,9,4,shade);b(41,-2,5,3,shade);
    b(20,2,18,1,shade);b(-8,-2,7,1,rim);b(63,-1,12,1,rim);b(19,-13,4,1,middle);
  }
  function breeze(t) {
    for(const [x,y,s,v] of [[-42,32,1.7,1.6],[69,18,.6,1.6],[195,29,.48,1.6],[291,47,1.65,1.6],
      [-70,86,2.4,3.8],[36,73,.85,3.8],[114,89,1.35,3.8],[166,87,.72,3.8],[316,61,.44,3.8]]) {
      const n=((x+200-Math.floor(t*v))%590+590)%590-200;
      if(n<380)cloud(n,y,s);
    }
    for(const [x,y,k] of [[98,40,0],[83,45,1],[108,51,3],[238,17,2],[247,12,0]]) {
      const px=((x+20+Math.floor(t*(y<20?5:7)))%416)-20;
      const frame=Math.floor(4*t+k)%4;
      const py=y+Math.round(2*Math.sin(t+.5*k));
      r(px,py,2,1,steel);
      r(px-2,py-1,2,1,steel);r(px+2,py-1,2,1,steel);
      const h=frame===0?-2:frame===2?0:-1;
      r(px-3,py+h,1,1,steel);r(px+4,py+h,1,1,steel);
    }
  }
  function orient() {
    const x=52, glaze='#ab4d6c', highlight='#fff4bf', edge='#4e637e', alloy='#a4bec4';
    r(x,16,1,51,glaze); r(x-1,24,3,36,edge);r(x+1,24,1,32,highlight);
    for(let y=24;y<53;y+=5)r(x-1,y,3,2,salmon);
    for(let i=-1;i<=1;i++) {
      r(x-1+i*3,59,3,65,edge);r(x+i*3,60,1,64,i===1?highlight:alloy);
      const bx=x+i*19;
      poly(edge,x-3,93,x+3,93,bx+4,128,bx-4,128);
      poly(i===1?highlight:alloy,x,95,x+2,95,bx+3,128,bx-1,128);
    }
    for(let y=78;y<93;y+=5){box(x-5,y,11,4,edge);r(x-3,y,6,2,alloy);r(x+3,y,2,2,highlight)}
    for (const [cy,w] of [[42,3],[62,9],[100,14]]) {
      oval(x,cy,w,w,edge);oval(x,cy,w-1,w-1,glaze);
      oval(x+1,cy-1,w-2,w-2,salmon);
      if(w>3){
        const h=Math.floor(w/2);
        oval(x+h-1,cy-h+1,h-2,h-2,'#ffb071');
        marks(highlight,x+1,cy-h-2,h-1,x+1,cy-h-1,2,x+4,cy-h-3,1);
        for(let i=-w+3;i<w-3;i+=4) {
          r(x+i,cy+3,2,1,'#ffb086');
          if(w>10 && i>-9 && i<6)r(x+i+2,cy+6,2,1,'#ca5263');
        }
        r(x-w,cy-1,w*2+1,3,edge);r(x-w+1,cy-1,w*2-1,1,'#ffcee0');
        for(let i=-w+2;i<w;i+=3)r(x+i,cy,1,1,alloy);
        r(x+w-2,cy-1,2,2,highlight);
      }
    }
    box(x-1,15,3,3,salmon);r(x,15,1,1,cream);
  }
  function towers() {
    const glass='#71b6c8', shade='#45738f', sun='#fff4c0', glint='#b6eddd', side='#548fae';
    // Jin Mao's stacked pagoda crown.
    r(220,51,1,36,shade);r(219,61,3,32,side);
    for(let i=0;i<8;i++){
      let w=2+i, y=66+i*5;
      r(220-w,y,2*w+1,47,shade);
      r(220-w+2,y,2*w-3,7,glass);r(219,y,2,5,side);r(219+w,y,2,6,sun);
      r(220-w,y,2*w+1,1,glint);
    }
    // Shanghai World Financial Center.
    poly(shade,239,37,258,37,263,125,232,125);
    poly(glass,240,39,257,39,260,125,235,125);
    poly(side,240,38,243,57,253,125,234,125);
    poly(glint,257,45,258,59,243,125,239,125);
    poly(sun,257,38,258,38,263,125,260,125);
    r(239,37,19,1,shade);r(240,38,17,1,sun);
    poly(shade,241,40,256,40,253,54,244,54);
    c.save();c.globalCompositeOperation='destination-out';
    poly('#fff',242,42,255,42,252,52,245,52);
    c.restore();
    for(let i=58;i<113;i+=6)r(239,i,11,1,'#85c5cf');
    // Shanghai Tower's twisting curtain wall.
    poly(shade,269,126,273,79,275,32,273,19,282,16,291,18,293,33,293,57,297,100,302,126);
    poly(glass,270,126,274,79,276,32,275,20,283,18,290,19,292,41,292,57,296,100,300,126);
    poly(side,270,126,274,79,276,32,275,20,283,21,286,35,284,58,279,79,275,126);
    poly(glint,274,126,279,79,285,58,286,40,283,21,287,20,290,40,289,58,280,98,279,126);
    poly('#fbe8b6',290,19,292,31,292,57,297,100,300,126,292,126,291,100,290,57);
    for(let y=30;y<117;y+=9) {
      let x=Math.min(275,277-Math.floor((y-30)/10));
      r(x,y,11,1,'#5da0b8');r(x+11,y-1,5,1,glint);
    }
    r(274,19,9,1,glint);r(282,18,8,1,sun);
  }
  function city() {
    let seed=217;
    const rnd=n=>{seed=seed*16807%2147483647;return seed%n;};
    for(let x=-5;x<360;x+=10+rnd(6)){
      const y=86+rnd(23)+(x>291&&x<334?13:0),w=10+rnd(9);
      r(x,y,w,124-y,'#97c3c6');r(x+2,y-3,6,4,'#97c3c6');r(x+w-4,y,4,124-y,'#f1e4ba');
      for(let j=y+2;j<115;j+=5)r(x+1,j,w-6,2,'#b3d6cc');
    }
    orient();towers();
    for(const [x,y,w] of [[-6,88,16],[8,81,12],[21,106,12],[69,102,17],[83,87,16],[102,99,14],[115,108,10],[163,106,15],[176,95,11],[190,88,15],[205,102,32],[265,97,14],[293,95,15],[311,109,14],[334,91,17],[346,76,18]]) {
      r(x,y,w,124-y,'#537d99');r(x+1,y+1,w-2,122-y,'#70a6b6');
      r(x+w-4,y,4,123-y,'#ffcf92');r(x,y,w,1,cream);
      r(x+3,y-3,w-7,3,'#7797a2');
      for(let i=x+2;i<x+w-5;i+=4)for(let j=y+3;j<121;j+=5)r(i,j,2,2,rnd(4)?'#4d7896':'#ffdf95');
    }
    // Riverfront clock tower.
    r(138,80,2,10,steel);poly(steel,130,91,139,82,147,91);
    r(131,91,15,23,steel);r(134,91,12,23,'#d99b76');r(143,91,3,23,'#ffe2a6');
    oval(139,96,5,5,steel);oval(139,96,4,4,cream);
    r(139,93,1,4,navy);r(140,97,2,1,navy);
    r(120,105,43,17,steel);r(122,107,39,13,'#c38d74');r(120,105,42,1,'#ffe2a6');
    for(let x=123;x<161;x+=5){r(x,109,2,7,steel);r(x+2,109,1,7,'#f2ca8b');}
    marks('#ffe79e',130,90,17,134,102,12,120,115,42);
    for(let x=-6;x<366;x+=6){
      const y=116+rnd(6);
      box(x,y,11,9,'#438a84');box(x+4,y-1,6,4,'#87bc74');r(x+7,y-1,3,1,'#fce58e');
    }
    r(0,122,360,5,'#396883');r(0,124,360,2,'#8bd2d2');
    r(0,128,360,62,navy);
    for(let y=128;y<190;y+=7)r(0,y,360,2,slate);
    for(let x=-20;x<360;x+=32){
      r(x,121,3,50,steel);r(x+3,121,1,50,cream);
    }
    for(let y=127;y<162;y+=8)r(0,y,360,1,'#a9d8db');
    r(0,184,360,4,ink);r(0,185,360,1,'#b6b6b7');
  }
  function train() {
    const body='#f3fbef', mist='#c9e2e5', silver='#91adbf', blue='#2875bd', cyan='#54cbe3', glass='#2f5676';
    r(0,177,277,8,ink);
    for(const x of [20,41,97,118,225,246]) {
      oval(x,181,7,7,ink);oval(x,181,5,5,slate);oval(x,181,3,3,ink);oval(x,181,2,2,silver);
      r(x-6,181,4,2,steel);
    }
    for(const x of [20,97,225]){
      r(x,177,20,5,navy);
      for(let j=178;j<183;j+=2)r(x+6,j,8,1,slate);
    }
    // The roof contour continues across the windscreen into a long swept nose.
    poly(ink,0,128,222,128,235,129,249,132,260,136,278,145,294,151,318,156,334,161,343,166,
      348,171,348,176,344,180,329,184,287,184,265,181,0,181);
    poly(body,0,130,221,130,235,131,249,134,259,138,277,147,293,153,318,158,334,163,342,168,
      346,172,346,175,341,178,327,181,287,182,264,179,0,179);
    poly('#ffedbf',0,130,221,130,235,131,249,134,259,138,277,147,293,153,318,158,334,163,
      342,168,346,172,346,174,327,164,293,156,239,135,222,133,0,133);
    poly(mist,0,163,192,163,219,161,246,157,271,156,293,157,309,161,320,165,305,163,285,163,
      259,170,231,173,0,173);
    poly(silver,0,173,248,173,279,170,306,169,322,171,343,177,328,181,287,182,264,179,0,179);
    poly(slate,0,176,265,176,289,179,324,180,342,177,329,182,287,182,264,179,0,179);
    // Long blue belt sweeps up at the driver's cab.
    poly(blue,0,165,189,165,216,163,245,158,268,157,285,158,299,161,273,160,249,162,210,169,184,170,0,170);
    poly(cyan,0,164,189,164,216,162,245,157,268,156,285,157,299,161,283,158,266,157,245,158,216,164,190,166,0,166);
    marks('#fffff2',0,135,184,289,159,9,307,164,11,312,165,10,321,166,4,240,172,25,277,169,31,331,174,6);
    r(0,140,188,17,navy);r(0,140,190,1,slate);r(0,156,190,1,ink);
    for(const x of [-10,19,48,100,129,158]){
      box(x,141,25,15,ink);box(x+2,143,21,11,'#406686');
      r(x+3,143,19,2,'#85c4d2');r(x+3,152,19,1,'#5589a8');
      poly('#588eac',x+8,143,x+15,143,x+9,153,x+2,153);
      poly(mint,x+8,143,x+15,143,x+14,145,x+7,145);
      r(x+19,148,3,4,glass);r(x+17,149,2,2,glass);
      r(x+18,143,3,1,cream);
    }
    // Flush doors, recessed windows, step, push button and status lamp.
    for(const x of [75,187]){
      r(x-1,138,23,24,body);box(x,135,21,41,slate);box(x+1,136,19,39,mist);
      r(x+3,137,16,36,body);r(x+1,164,19,2,cyan);r(x+1,166,19,4,blue);
      box(x+5,141,11,16,ink);box(x+7,143,7,11,glass);
      r(x+8,143,5,3,'#699fc2'); r(x+8,143,4,1,mint);
      r(x+15,158,3,4,navy);r(x+16,159,1,2,gold);
      r(x+7,137,7,2,ink);r(x+8,137,4,1,salmon);
      r(x+1,174,19,1,silver);r(x+2,177,17,1,ink);
    }
    // Two windscreen panes with sharply cut reflections.
    poly(ink,224,145,231,135,238,132,249,133,260,137,277,146,295,153,274,153,254,151,228,149);
    poly(glass,227,145,232,137,238,135,248,136,258,147,230,147);
    poly('#588aa1',228,144,234,137,239,136,232,145);
    poly(mint,234,137,239,136,237,138,232,139);
    poly(glass,251,135,260,138,276,147,286,151,265,149);
    poly('#6cb4c9',252,135,260,138,276,147,268,146);
    poly(cream,252,135,262,139,269,143,261,140);
    marks('#93bed2',231,145,8,241,145,3,265,147,5,212,137,10);
    // Side hatch and swept warm LED headlight.
    poly(silver,266,172,280,170,315,170,328,174,330,178,314,178,284,174);
    poly(ink,290,165,300,163,312,164,324,169,311,169,300,168);
    poly(gold,296,165,302,164,311,165,318,168,307,167,301,167);
    r(301,165,10,1,cream);r(305,166,8,1,'#ffffff');
    marks(slate,219,170,11,219,172,11,268,176,7,274,177,5,320,174,5,328,175,5);
    marks(cream,342,171,2,338,169,3,220,168,8,253,165,10);
    r(55,172,2,2,salmon);r(58,172,5,2,silver);
    r(65,172,2,2,silver); r(146,135,25,1,silver);
    // Far track rail and stanchion shadows.
    r(0,188,360,2,ink);r(0,188,360,1,'#776477');
  }
  function platform() {
    const joint='#be9d87', light='#fff1cc', stone='#f0d7b4';
    r(0,0,360,46,stone);
    r(0,0,360,2,light);r(0,2,360,3,joint);
    r(0,3,360,1,'#e7caaa');
    r(0,7,360,2,salmon);
    r(0,9,360,1,'#db9470');
    for(let i=0;i<360;i+=30){r(i,0,2,4,slate);r(i+1,0,1,2,cream);}
    r(0,14,360,1,joint);r(0,15,360,1,light);
    r(0,20,360,1,joint);r(0,21,360,1,light);
    for(let x=0;x<360;x+=60){
      r(x,5,1,9,joint);r(x+1,5,1,9,light);
      for(let j=0;j<5;j++) {
        r(x+22+j*2,22+j*3,2,3,joint);
        r(x+24+j*2,22+j*3,2,3,light);
      }
      r(x+14,16,1,4,joint);
      marks('#e0bfa4',x+5,11,4,x+8,12,2,x+10,29,6,x+39,24,5,x+43,25,6,x+38,32,2);
      marks(light,x+14,32,6,x+10,33,3,x+4,17,5,x+3,26,6,x+6,25,2,x+50,30,3);
    }
    r(0,36,360,1,'#af826d');r(0,37,360,8,gold);r(0,45,360,1,'#ad795f');
    for(let x=0;x<360;x+=18) {
      r(x,37,1,8,'#ce763f');r(x+1,37,1,8,'#ffe48a');
      for(let y=38;y<=42;y+=4){r(x+3,y,13,1,light);r(x+3,y+1,13,2,'#f2943c');}
    }
    for(let x=-90;x<360;x+=180)
      poly('rgba(67,74,130,.18)',x,0,x+40,0,x+75,46,x+24,46);
  }
  function layer(h,paint) {
    const out=typeof OffscreenCanvas==='function'?new OffscreenCanvas(360,h):document.createElement('canvas');
    out.width=360;out.height=h;
    c=out.getContext('2d');paint();c=null;
    return out;
  }
  function drawShanghai(ctx,t=0) {
    if(!backdrop) {
      backdrop=layer(128,sky);
      shore=layer(190,()=>{city();train()});
      tile=layer(46,platform);
      bounds=new Path2D();bounds.rect(0,0,360,236);
    }
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.clip(bounds);
    ctx.drawImage(backdrop,0,0);
    c=ctx;breeze(t);c=null;
    ctx.drawImage(shore,0,0);
    if(t%2<.35) {
      ctx.fillStyle=cream;
      ctx.fillRect(50,16,5,1);ctx.fillRect(52,14,1,5);
    }
    const shift=(Math.floor(t*54)%360+360)%360;
    ctx.drawImage(tile,-shift,190);
    if(shift)ctx.drawImage(tile,360-shift,190);
    ctx.restore();
  }
  // Also let the title screen move the train independently of the skyline.
  drawShanghai.engine=()=>layer(190,train);
  return drawShanghai;
})();
