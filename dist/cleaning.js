// The wet tiles sit under everyone's shoes. The worker, sign, and moving
// mop are a separate layer so passing travellers keep their depth order.
function drawWetFloor(c,x,y,width,t){
  if(!(width>0))return;
  const round=Math.round,w=round(width),ice='#eaffff',white='#fffff1';
  c.save();c.translate(round(x-w/2),round(y));
  const r=(u,v,a,b,z)=>{c.fillStyle=z;c.fillRect(round(u),v,round(a),b)};
  // Shallow, scalloped edges from successive passes of a flat mop.
  const rows=[
    [6,85],[3,92],[1,96],[0,98],[2,100],[5,100],[2,98],[1,92],[0,98],[0,100],
    [2,99],[5,96],[1,90],[0,96],[0,100],[1,99],[4,97],[1,100],[3,97],[8,91]
  ];
  for(let i=0;i<rows.length;i++){
    const v=i*5-50,left=round(w*rows[i][0]/100),right=round(w*rows[i][1]/100);
    r(left,v,right-left,5,'#3aadd16f');
    r(left,v,2,5,'#2587a894');r(right-2,v,2,5,'#237da291');
    r(left+2,v,2,5,'#cdffffb9');r(right-4,v,2,5,'#dcffffae');
    // Reflections of the arcade lights run across the tile joints.
    for(let start of [.18,.57,.92]){
      const u=round(w*(start-v*.006));
      const a=Math.max(left+4,u),b=Math.min(right-4,u+round(w*.15));
      if(b>a)r(a,v,b-a,5,'#e5ffff67')
    }
  }
  // Split tips and beads on the last strokes soften the tile boundary.
  for(const [a,b,size] of [[.06,-50,.19],[.24,-48,.11],[.37,-50,.43],[.56,-46,.38],
    [.04,43,.23],[.10,48,.43],[.58,46,.23],[.80,48,.09]]){
    r(a*w,b,w*size,2,'#277e9c98');r(a*w,b+(b<0?2:-2),w*size,2,'#d7ffffce')
  }
  for(const [a,b] of [[.02,-23],[.02,6],[.98,-13],[.96,-16],[.98,13],[.07,-46],[.06,46]]){
    r(a*w-2,b,4,3,'#309ab681');r(a*w-1,b,2,1,white)
  }
  for(const [a,b,size] of [[.12,-36,.43],[.37,-33,.47],[.5,-24,.26],[.18,-15,.31],
    [.4,-11,.53],[.05,7,.54],[.16,10,.26],[.45,22,.39],[.13,32,.39],[.55,38,.22]]){
    r(w*a,b,w*size,2,'#cbfbffa9');r(w*a,b,w*size*.43,1,white);
    r(w*a+w*size*.85,b+3,w*.06,1,'#2776a776')
  }
  for(const [a,b] of [[.07,30],[.11,35],[.91,7],[.87,12],[.72,-39],[.47,-5],[.32,18]]){
    const u=round(a*w);
    r(u-2,b-2,5,5,'#438eaea8');r(u-1,b-3,3,6,ice);r(u-3,b-1,7,3,ice);
    r(u-1,b-1,3,3,'#8bd2d7');r(u-1,b-2,2,2,white)
  }
  for(const [a,b,delay] of [[.26,-25,.3],[.81,-18,1.3],[.56,31,2.1],[.20,11,3.8]]){
    const u=round(a*w),d=round(4*Math.max(0,Math.sin(t*4+delay)));
    if(d){
      r(u-1,b-d-1,2,d*2+3,white);r(u-d,b-1,d*2,2,white);
      r(u+5,b+3,3,1,ice)
    }
  }
  c.restore()
}

function drawCleaner(c,x,y,side,t){
  const k='#192239',n='#303955',steel='#536183',mist='#a3c5d2',ice='#d4e4e6',w='#fff9e6',
    jade='#1d6381',teal='#158f9c',aqua='#41c4bf',mint='#99eddc',skin='#ffd29d',shade='#e68c64',
    orange='#ea763a',gold='#ffbc45',lemon='#ffdc53',shadow='#26395249';
  const round=Math.round;
  const r=(u,v,a,b,z)=>{c.fillStyle=z;c.fillRect(round(u),round(v),a,b)};
  function box(u,v,a,b,z,d=1){
    if(b>2*d)r(u,v+d,a,b-2*d,z);
    for(let i=0;i<d;i++){
      r(u+d-i,v+i,a-2*(d-i),1,z);r(u+d-i,v+b-i-1,a-2*(d-i),1,z)
    }
  }
  function line(a,b,size,z){
    const span=Math.max(1,Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])),d=size>>1;
    for(let i=0;i<=span;i++)r(a[0]+(b[0]-a[0])*i/span-d,a[1]+(b[1]-a[1])*i/span-d,size,size,z)
  }
  function sleeve(a,b,hand){
    for(const [d,z] of [[9,k],[6,teal],[3,aqua]]){
      line(a,b,d,z);line(b,hand,d,z)
    }
  }
  function glove([u,v]){
    box(u-4,v-4,9,9,k,2);box(u-3,v-3,7,6,orange);
    box(u-2,v-3,6,5,gold);r(u,v-3,3,2,w);r(u-2,v,2,1,orange)
  }
  function caution(){
    // A folding yellow board with a recessed handle and a slipping figure.
    c.save();c.translate(35,-15);
    box(-14,-3,31,6,shadow,3);
    line([7,-27],[14,-3],6,k);line([7,-27],[14,-3],3,orange);
    box(-9,-32,19,32,k,2);box(-8,-31,17,29,gold);
    r(-7,-30,14,25,lemon);r(-7,-30,1,24,w);r(-10,-19,20,19,k);
    r(-9,-19,18,17,gold);r(-8,-21,16,15,lemon);
    box(-5,-30,11,4,k);r(-3,-29,7,1,mist);
    r(-8,-24,16,1,orange);r(-8,-7,16,1,orange);
    box(-7,-21,5,5,k);line([-3,-16],[2,-14],3,k);
    line([-1,-16],[2,-21],2,k);line([-2,-16],[-6,-12],2,k);
    line([2,-14],[6,-17],2,k);line([2,-14],[5,-10],2,k);
    r(-6,-10,5,1,k);r(-4,-9,6,1,k);
    r(-11,-3,7,4,k);r(5,-3,7,4,k);r(-10,-3,5,2,gold);r(6,-3,5,2,gold);
    c.restore()
  }
  function bucket(){
    box(-37,-3,26,6,shadow,3);
    box(-34,-17,20,18,k,3);box(-33,-16,18,15,jade,2);r(-32,-13,15,10,teal);
    r(-31,-12,4,9,aqua);r(-30,-11,2,4,ice);r(-23,-10,6,3,mint);
    box(-36,-20,24,8,k,2);box(-35,-19,22,6,aqua,2);box(-33,-18,18,4,jade);
    r(-31,-16,13,2,mint);r(-30,-16,6,1,w);
    r(-33,-23,2,8,k);r(-17,-23,2,8,k);r(-32,-25,16,2,k);
    r(-29,-26,10,4,n);r(-28,-26,8,1,ice)
  }
  c.save();c.translate(round(x),round(y));if(side>0)c.scale(-1,1);
  caution();bucket();
  const swing=(1+Math.sin(t*4.2))*.5,lean=round(4*swing)-2;
  const head=[round(33+27*swing),round(15+4*Math.cos(t*4.2))];
  // Both gloves follow the same rigid pole as the mop head changes angle.
  const angle=.60+swing*.32;
  const shaft=d=>[head[0]-round(d*Math.sin(angle)),head[1]-round(d*Math.cos(angle))];
  const near=shaft(54),far=shaft(37);
  box(-16,-4,36,7,shadow,3);
  for(const s of [-1,1]){
    const shoe=s*9,hip=[s*4,-17],foot=[shoe,-5];
    line(hip,foot,9,k);line(hip,foot,6,n);line(hip,foot,2,steel);
    box(shoe-4,-6,12,7,k,2);r(shoe-2,-5,7,2,teal);r(shoe-3,-2,10,2,ice)
  }
  sleeve([8,-27],[15+lean,-22],far);
  box(-11,-34,23,22,k,4);box(-10,-32,21,18,jade,3);
  box(-9,-32,18,16,teal,3);r(-7,-31,5,14,aqua);
  r(4,-30,2,16,jade);r(-10,-19,21,3,mint);r(-10,-19,21,1,w);
  r(6,-26,5,5,w);r(7,-24,3,2,jade);
  c.save();c.translate(lean,round(2*swing));
  // Folded cap, dark hair, and a pale pleated mask.
  box(-13,-57,28,26,k,7);box(-11,-55,25,22,n,6);
  box(-8,-50,21,17,shade,4);box(-4,-49,17,14,skin,3);
  r(-10,-47,5,7,n);r(-8,-48,5,5,k);
  box(-12,-44,7,8,k,2);box(-11,-43,6,6,shade);r(-10,-43,4,4,skin);
  r(-1,-46,4,1,n);r(9,-46,3,1,n);
  for(const u of [1,10])r(u,-44,2,t%3.1<.12?1:3,k);
  box(-3,-41,18,10,k,2);box(-2,-40,16,8,mist,2);r(-1,-39,14,5,ice);
  r(-1,-40,13,2,w);r(-6,-42,5,2,w);r(2,-36,10,1,mist);
  box(-14,-60,28,13,k,5);box(-12,-58,24,10,jade,4);
  box(-10,-58,21,8,teal,3);r(-8,-57,10,2,aqua);r(-11,-54,5,2,mint);
  r(5,-56,4,5,w);r(4,-55,6,2,w);
  box(-8,-51,27,5,k,2);r(-7,-50,24,2,aqua);r(2,-50,13,1,mint);
  c.restore();
  sleeve([-7+lean,-28],[-9,-20],near);
  const end=shaft(63);
  line(end,head,5,k);line(end,head,3,mist);line(end,head,1,w);
  line(end,shaft(57),5,jade);line(end,shaft(57),2,aqua);
  glove(near);glove(far);
  c.translate(...head);
  box(-16,-2,33,8,shadow,3);
  box(-15,-4,31,9,k,2);box(-14,-3,29,7,ice,2);
  for(let u=-12;u<=12;u+=4){
    r(u,0,2,4,mist);r(u+1,1,2,2,w)
  }
  box(-13,-5,27,5,k);r(-12,-4,25,3,teal);r(-11,-4,21,1,mint);
  box(-4,-7,8,6,k);r(-3,-6,6,4,orange);r(-2,-6,4,2,lemon);
  c.restore()
}
