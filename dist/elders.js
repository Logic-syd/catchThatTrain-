// A travelling couple. Coordinates refer to the centre of their feet.
// They keep their places when changing direction, turning just their heads and shoes.
function drawElders(c,x,y,phase,dir,state,solo){
  const looking=state==='look',angry=state==='stop',sign=dir<0?-1:1;
  const k='#192239',n='#303955',v='#535879',g='#7887a1',s='#a8c0ce',
    u='#d4e4e6',w='#fff9e6',skin='#ffd29d',shade='#e68c64',cheek='#ee8c78',br='#914b48',
    pink='#a63a66',ruby='#d95170',rose='#ff8d8c',dust='#682f53',cream='#ffeaa3',
    teal='#31568b',blue='#467bb1',light='#81b5da',rust='#a64937',clay='#e1743f';
  const r=(x,y,a,b,color)=>{if(a>0&&b>0){c.fillStyle=color;c.fillRect(x,y,a,b)}};
  function box(x,y,a,b,z,t=1){
    r(x,y+t,a,b-2*t,z);
    for(let i=0;i<t;i++){r(x+t-i,y+i,a-2*(t-i),1,z);r(x+t-i,y+b-i-1,a-2*(t-i),1,z)}
  }
  function dot(x,y,color){r(x,y,1,1,color)}
  function flower(x,y){r(x+1,y,1,3,w);r(x,y+1,3,1,w);dot(x+1,y+1,cream)}
  function head(man,down){
    // Draw the face from the front and slightly to one side.
    if(!man){
      box(-14,-28,15,12,k,4);box(-12,-27,11,9,g,3);
      box(-11,-27,10,7,u,3);r(-9,-26,5,2,w);r(-11,-24,2,2,w);
      r(-11,-21,10,2,pink);r(-9,-21,6,1,rose)
    }
    const H=man?-25:-23;
    box(-14,H,28,-H,k,7);box(-12,H+2,24,-H-4,shade,5);
    box(-7,H+4,19,-H-7,skin,4);r(-2,-6,9,3,skin);
    // Silver hair in broad highlights, with shorter locks at the temple.
    box(-13,H+1,25,man?13:14,g,6);
    box(-12,H+1,24,man?10:12,u,5);
    box(-9,H+1,18,6,w,3);r(-11,H+5,4,3,w);r(-12,H+9,3,3,u);
    r(-13,-14,5,8,g);r(-10,-16,4,7,s);r(-8,-15,2,5,u);
    if(man){
      box(-4,-20,15,10,skin,3);
      r(-7,-17,4,3,u);r(-6,-18,3,2,w);r(3,-21,6,2,s);r(7,-20,3,2,s);
      r(-3,-17,6,2,g);r(7,-17,4,2,g);
    }else{
      r(-5,-13,15,6,skin);r(-7,-14,5,2,s);r(-3,-16,5,2,u);r(2,-17,5,2,w);r(7,-15,4,2,u);
      r(-3,-14,5,2,br);r(7,-14,3,1,br);
    }
    box(-15,-12,7,9,k,3);box(-13,-11,5,6,shade,2);r(-13,-10,3,3,skin);
    if(!man)r(-12,-5,2,2,cream);
    const blink=(phase+(man ? .42 : 0))%3.1<.10;
    if(man){
      r(-9,-13,22,2,k);
      for(const a of [-6,6]){
        const width=a<0?10:8;
        box(a,-14,width,8,k,2);box(a+1,-13,width-2,5,'#f8e4ba');
        r(a+2,-13,2,2,w);r(a+(a<0?5:3),blink?-11:-12,blink?3:2,blink?1:3,k)
      }
      r(4,-9,2,2,shade);r(-3,-6,3,1,shade);
      box(1,-6,9,3,w);r(1,-4,8,1,s);r(4,-3,3,1,br)
    }else{
      for(const a of [-2,8]){
        if(blink||down)r(a-1,-9,4,1,k);else r(a,-11,2,3,k);
      }
      r(-6,-8,4,2,cheek);r(9,-7,2,1,cheek);r(5,-8,1,2,shade);
      r(2,-5,5,1,br);dot(1,-6,br);dot(7,-6,br)
    }
    if(angry){
      for(let j=0;j<3;j++){
        r(-5+2*j,(man?-18:-15)+j,3,2,k);
        r(9-2*j,(man?-18:-15)+j,3,2,k)
      }
      box(1,man?-5:-6,8,4,br);r(3,man?-5:-6,5,1,w);r(4,man?-3:-4,4,1,rose)
    }
  }
  function arm(man,a,swing){
    const y=-21+a*swing,dx=a*(swing*a>1?1:0);
    c.save();c.translate(dx,0);c.scale(a,1);
    box(9,y-1,8,8,k,2);box(11,y,5,5,shade);r(12,y+1,3,3,skin);
    box(7,-31,10,y+32,k,3);box(8,-30,8,y+30,man?teal:pink,2);
    r(10,-29,5,y+26,man?blue:ruby);r(10,-30,3,2,man?light:rose);
    r(10,y-2,6,2,man?n:dust);c.restore()
  }
  function tote(motion){
    c.save();c.translate(-19,-16+motion);
    box(-2,-5,9,10,k,2);box(0,-4,5,7,cream);
    box(-7,0,18,14,k,2);box(-5,1,14,11,'#cc7850');
    r(-4,2,12,8,'#f0b970');r(-4,3,12,2,cream);r(-4,7,12,1,cream);
    for(let i=-2;i<8;i+=4){r(i,2,1,8,br);dot(i,3,w);dot(i,7,w)}
    r(-4,10,13,1,br);r(-4,0,13,2,k);c.restore()
  }
  function point(){
    // Bent elbow, blue cuff, a single finger pointing up and across.
    box(8,-35,12,13,k,3);box(10,-33,8,9,teal,2);
    box(10,-34,11,9,k,2);box(11,-33,8,6,blue,2);r(12,-33,5,2,light);
    r(16,-35,5,6,k);r(17,-34,3,5,teal);
    box(17,-41,9,10,k,2);box(20,-44,8,5,k);r(19,-41,6,6,k);
    box(18,-40,6,7,shade,2);r(19,-40,4,5,skin);r(21,-43,6,2,skin);
    r(20,-42,4,4,skin);r(23,-37,2,1,skin);r(19,-34,3,1,cream)
  }
  function ticket(beat){
    c.save();c.translate(1,-27+beat);
    box(-7,1,12,10,k,3);box(-6,2,10,7,ruby,2);r(-6,4,4,1,rose);
    box(0,0,20,13,k);r(1,1,18,11,w);r(1,1,18,3,'#4e9ed3');
    r(3,5,8,2,n);r(3,8,6,1,g);r(13,5,5,5,teal);r(14,6,2,2,w);dot(16,8,w);
    for(const a of [-2,16]){
      box(a,7,7,7,k,2);box(a+1,8,5,4,shade);r(a+2,8,3,3,skin)
    }
    c.restore()
  }
  function traveller(man){
    const clock=Math.floor(phase*(state==='leave'?11:8)+(man?0:3));
    const still=looking||angry||state==='pause';
    const frame=clock&7,step=still?0:[0,2,3,2,0,-2,-3,-2][frame];
    const bob=still?(Math.floor(phase*1.6)&1):([0,0,-1,-1][frame%4]);
    const cx=solo?0:man?(looking&&sign<0?23:19):-19,side=looking&&!man?1:sign;
    c.save();c.translate(cx,0);
    box(-17,-4,34,6,'rgba(25,34,57,.22)',3);
    for(const a of [-1,1]){
      const stride=step*a,dy=looking?0:stride<0?-2:0;
      const footX=5*a+stride*side;
      box(footX-4,-17,9,15+dy,k,2);r(footX-3,-14,6,10+dy,n);r(footX-2,-14,3,8+dy,v);
      c.save();c.translate(footX,dy);c.scale(side,1);
      box(-5,-6,12,6,k,2);r(-3,-5,7,2,man?br:dust);r(-3,-3,9,1,man?s:w);
      r(-1,-5,4,1,man?'#d1906b':rose);c.restore();
    }
    c.translate(0,bob);
    if(!(looking&&man&&side<0))arm(man,-1,step);
    if(!looking||(man&&side<0))arm(man,1,step);
    box(-12,-34,24,22,k,4);box(-11,-33,22,19,man?n:dust,3);
    box(-10,-32,20,16,man?teal:pink,2);
    r(-9,-30,8,13,man?blue:ruby);r(4,-30,4,12,man?blue:ruby);
    if(man){
      r(-4,-32,9,17,k);r(-3,-30,7,15,rust);r(-2,-28,5,11,clay);
      r(-4,-31,9,4,w);r(-2,-28,5,2,w);r(-1,-26,3,2,cream);
      r(-9,-21,5,2,n);r(5,-21,4,2,n);r(-7,-26,2,2,cream);
    }else{
      r(1,-27,2,11,dust);r(1,-24,2,2,cream);r(1,-19,2,2,cream);
      box(-11,-34,23,7,dust,2);r(-9,-32,17,4,'#ffb076');r(-7,-31,14,2,cream);
      r(-7,-28,4,6,'#ffb076');r(-7,-23,4,2,cream);
      flower(-8,-20);flower(5,-24);flower(6,-18);
      tote(looking?0:Math.round(-step*.5))
    }
    c.save();c.translate(looking&&!man?1:side,man?(looking?-33:-32):(looking?-28:-30));
    c.scale(side,1);head(man,!man&&looking);c.restore();
    if(looking&&man){c.save();c.translate(0,-(Math.floor(phase*3)&1));c.scale(side,1);point();c.restore()}
    if(looking&&!man)ticket((Math.floor(phase*2)&1));
    c.restore()
  }
  c.save();c.translate(Math.round(x),Math.round(y));
  if(solo)traveller(solo==='grandpa');
  else{traveller(false);traveller(true)}
  c.restore()
}
