// Fixed architectural details used at three scales: a symbol on a station
// sign, a coloured frieze above the shops and full-size hall trusses.
const cityArt=(()=>{
 const ink='#19263d',paper='#fffbe1',gold='#ffd062',round=Math.round;
 const themes={
  beijing:{en:'BEIJING SOUTH',dark:'#702f3c',main:'#b54839',light:'#ff9571',trim:'#ffcc54',
   sky:'#efad8a',glass:'#a75949',floor:'#edd4b8',stone:'#ddc0ab',zone:'西入口',ceiling:'#ecd3a9',
   shops:['糕点','豆汁','便利','盒饭','茶馆','书店']},
  guangzhou:{en:'GUANGZHOU SOUTH',dark:'#15584f',main:'#18815d',light:'#84df91',trim:'#ffcf69',
   sky:'#7ccddb',glass:'#62b7ae',floor:'#d7e8d2',stone:'#b5dbcb',zone:'中区',ceiling:'#e5f1c4',
   shops:['蛋挞','凉茶','便利','烧味','果汁','报刊']},
  hangzhou:{en:'HANGZHOU EAST',dark:'#155070',main:'#147c8d',light:'#74e0d1',trim:'#a2f6d2',
   sky:'#72bbce',glass:'#4993aa',floor:'#cbe9e8',stone:'#acd7df',zone:'东广场',ceiling:'#b9e6db',
   shops:['酥饼','龙井','便利','杭味','果茶','书屋']},
  wuhan:{en:'WUHAN',dark:'#483775',main:'#7359a4',light:'#c3a9ea',trim:'#ffb573',
   sky:'#abaada',glass:'#807bb8',floor:'#e2d9e7',stone:'#c9c4e1',zone:'2F',ceiling:'#c9c2e9',
   shops:['面窝','豆浆','便利','面馆','果饮','书社']},
  zhengzhou:{en:'ZHENGZHOU EAST',dark:'#754525',main:'#ac6325',light:'#ffc45b',trim:'#ffdd74',
   sky:'#edbe76',glass:'#af8259',floor:'#f1e4be',stone:'#ddcaa8',zone:'中央厅',ceiling:'#ffdf9a',
   shops:['烧饼','咖啡','便利','烩面','果茶','书店']}
 };
 for(const [id,t] of Object.entries(themes))t.id=id;
 const theme=a=>themes[a.city?.id];
 function emblem(c,t,x,y,size){
  c.save();c.translate(round(x),round(y));c.scale(size,size);
  const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
  const line=(x,y,u,b,k,w=2)=>{
   const n=Math.max(Math.abs(x-u),Math.abs(y-b));
   for(let j=0;j<=n;j++)r(round(x+(u-x)*j/n),round(y+(b-y)*j/n),w,w,k)
  };
  if(t.id==='beijing'){
   // Tiered blue eaves of the Hall of Prayer.
   r(-9,6,19,5,'#df6648');r(-6,-4,13,12,'#dc6447');
   for(let x=-7;x<10;x+=5)r(x,5,2,6,gold);
   for(let i=0;i<3;i++){
    const d=7+i*2,b=-7+i*6;
    for(let n=0;n<5;n++)r(-d+n*2,b-n,2*d-4*n+1,2,'#83bed8');
    r(-d-1,b+1,d*2+3,1,gold);r(-d+3,b-1,4,1,paper)
   }
   r(-1,-14,3,4,gold);r(-12,11,25,2,paper)
  }else if(t.id==='guangzhou'){
   // Twisted lattice of Canton Tower.
   for(const s of [-1,1]){
    line(7*s,11,s,-1,t.light);line(s,-1,s*5,-10,t.light);
    line(6*s,9,-s,-2,paper,1);line(4*s,-9,-s,-1,paper,1)
   }
   r(-5,-10,11,3,gold);r(0,-15,2,5,paper);r(-9,11,19,2,paper);
   r(-13,6,5,6,t.light);r(8,3,5,9,t.light)
  }else if(t.id==='hangzhou'){
   // Pagoda, reflected light and the lake's low, round bridges.
   r(-3,-8,7,17,gold);r(0,-14,1,6,paper);
   for(let i=0;i<4;i++){r(-4-i,i*5-10,9+i*2,2,t.light);r(-3-i,i*5-11,7+i*2,1,paper)}
   for(let i=0;i<5;i++)r(-12+i,10-i,4,2,paper);
   r(-7,6,16,2,paper);r(8,8,4,2,paper);
   r(2,10,12,2,t.light);r(-8,13,14,1,paper)
  }else if(t.id==='wuhan'){
   // Two cranes in flight and the double deck river bridge.
   for(const s of [-1,1]){
    r(7*s-1,-3,3,13,t.light);line(0,4,s*7,-2,gold,1);
    line(7*s,-2,13*s,4,gold,1);line(0,-7,s*8,-12,paper);
    line(8*s,-12,12*s,-11,paper,1)
   }
   r(-13,4,27,3,paper);r(-12,10,15,2,t.light);r(5,12,8,2,t.light)
  }else{
   // Twin towers of Zhengzhou's Erqi memorial.
   for(const side of [-1,1]){
    const x=6*side;
    r(x-4,-6,9,18,t.light);r(x,-14,1,6,gold);
    for(let j=0;j<4;j++)r(x-5+j,-7-j,11-2*j,2,paper);
    for(let j=-4;j<12;j+=4)r(x-3,j,7,2,t.dark);
    r(x-1,-4,3,2,paper)
   }
   r(-13,11,27,2,paper)
  }
  c.restore()
 }
 // The cross-section, glazing and column heads vary with each roof.
 function truss(t,mid,y,s,index,{bar,r}){
  const beam=(x,b,u,v,w,k)=>bar(mid+x*s,y+b*s,mid+u*s,y+v*s,Math.max(1,w*s),k);
  const block=(x,b,w,h,k)=>r(mid+x*s,y+b*s,w*s,h*s,k);
  if(t.id==='beijing'){
   // Broad ellipse with two warm concentric fascia rings.
   for(let j=-9;j<9;j++){
    const x=j*29,b=7+.59*j*j,v=7+.59*(j+1)*(j+1);
    beam(x,b,x+29,v,24,t.dark);beam(x,b-3,x+29,v-3,13,paper);
    beam(x,b+24,x+29,v+24,6,t.main);beam(x,b+18,x+29,v+18,5,t.trim);
    block(x-1,b-4,3,31,t.light)
   }
   for(const d of [-185,185]){
    block(d-2,44,4,34,t.dark);block(d-9,74,18,6,gold);
    block(d-15,80,30,22,t.dark);block(d-11,77,22,27,t.main);
    block(d-6,80,4,18,t.light);block(d-8,103,16,5,gold);block(d-2,107,4,13,t.main)
   }
  }else if(t.id==='guangzhou'){
   // Splayed leaf ribs beneath a broad translucent skylight.
   for(const d of [-1,1]){
    for(let i=0;i<5;i++){
     beam(257*d,82,(7+i*58)*d,0,10,t.dark);
     beam(257*d,79,(7+i*58)*d,0,5,paper)
    }
    beam(257*d,82,50*d,33,8,t.main);
    beam(0,19,120*d,29,8,paper);beam(120*d,29,257*d,0,7,paper)
   }
   block(-26,12,52,10,t.dark);block(-21,20,42,6,t.trim)
  }else if(t.id==='hangzhou'){
   // Low rising wave. Adjacent spans have opposite crests.
   const wave=j=>25+19*Math.sin(Math.PI*(j/7+index));
   for(let j=-12;j<12;j++){
    const x=j*22,y0=wave(j),y1=wave(j+1);
    beam(x,y0,x+22,y1,18,t.dark);beam(x,y0-4,x+22,y1-4,9,paper);
    beam(x,y0+16,x+22,y1+16,4,t.main);
    beam(x,y0+11,x+22,y1+11,3,t.trim);
    block(x-1,0,3,y0,t.glass)
   }
  }else if(t.id==='wuhan'){
   for(const d of [-1,1]){
    for(let i=0;i<3;i++){
     beam(0,42+i*14,d*183,i*12,13,t.dark);
     beam(0,38+i*14,d*183,i*12-3,6,i===1?t.trim:paper);
     beam(d*182,i*12,d*263,29+i*12,10,t.main)
    }
    beam(d*113,0,d*16,64,8,t.light);beam(d*256,136,d*182,0,11,paper)
   }
   block(-12,25,24,46,t.dark);block(-6,35,12,32,t.trim)
  }else{
   for(let j=-4;j<=4;j++){
    const x=j*58;
    for(const d of [-1,1]){
     beam(x,39,x+d*30,2,11,t.dark);beam(x,36,x+d*30,0,5,t.trim)
    }
    block(x-18,39,36,9,t.main);block(x-15,45,30,5,paper)
   }
   block(-263,0,526,4,paper)
  }
 }
 return {theme,emblem,truss}
})();
