// The front of each shop runs along the wall. Its projecting light box faces
// the oncoming passengers, so the lettering is readable on either side.
const drawArcade=(()=>{
 const ink='#19233c',slate='#3c4d67',steel='#7796a7',ice='#b9dade',paper='#fff9de',
  honey='#ffba48',cream='#ffe69a',clay='#ae5732',oak='#7c4437',brown='#482f3b',
  peach='#ff9872',jade='#259275',mint='#84ddaa',mintBlue='#69c1cc';
 const shops=[
  ['面包','#b14136','#ed7345',cream],
  ['咖啡','#124d50','#29887d',honey],
  ['便利','#12657a','#28a699',cream],
  ['便当','#a3313b','#e65846',cream],
  ['果茶','#416134','#79a554','#e4f492'],
  ['书店','#3b4979','#627eb7',ice]
 ];
 const order=[[0,2,4],[1,3,5]],start=742,bay=256;
 const round=Math.round;
 function painter(c){
  function r(x,y,w,h,color){
   c.fillStyle=color;c.fillRect(round(x),round(y),round(x+w)-round(x),round(y+h)-round(y))
  }
  function b(x,y,w,h,k,d=2){
   r(x,y+d,w,h-2*d,k);
   for(let j=0;j<d;j++){
    r(x+d-j,y+j,w-2*(d-j),1,k);r(x+d-j,y+h-j-1,w-2*(d-j),1,k)
   }
  }
  function icon(id){
   if(id===0){
    b(-17,-9,34,19,oak,7);b(-15,-8,30,15,honey,5);
    for(let i=-9;i<11;i+=8){
     r(i,-7,4,4,paper);r(i-2,-3,4,3,cream);r(i-4,0,4,2,clay)
    }
   }else if(id===1){
    b(6,-6,9,10,paper,3);r(9,-3,3,4,slate);
    b(-12,-7,22,17,ice,5);b(-12,-7,20,14,paper,5);
    r(-12,-7,22,4,paper);r(-10,-6,18,3,oak);r(-5,-6,7,2,honey);
    r(-14,10,27,2,paper);r(-10,12,18,2,ice);
    for(const i of [-7,1]){r(i,-14,2,3,paper);r(i+1,-11,2,3,cream)}
   }else if(id===2){
    b(-15,-7,30,18,paper);r(-12,0,23,9,mintBlue);r(-4,-1,7,12,slate);
    for(let n=0;n<5;n++)b(-16+n*6,-11,7,10,n%2?paper:honey,2);
    r(-10,1,3,4,paper);r(7,1,3,4,paper)
   }else if(id===3){
    b(-15,-11,30,22,brown,3);b(-13,-9,26,18,paper);
    b(-10,-6,12,12,cream,4);b(-7,-3,6,6,'#e55239');
    r(3,-7,8,7,honey);r(3,1,8,6,jade);r(5,2,6,2,mint)
   }else if(id===4){
    r(3,-14,3,8,paper);b(-10,-7,20,21,paper,3);r(-8,-3,16,14,honey);
    r(-12,-8,24,4,paper);r(-5,-2,3,7,cream);r(-2,-12,7,4,mint);
    for(const x of [-6,-1,4])r(x,7,3,3,oak)
   }else{
    b(-15,-9,30,21,ink);r(-13,-10,12,18,paper);r(1,-10,12,18,cream);
    for(let i=-6;i<5;i+=4){r(-11,i,8,2,steel);r(3,i,8,2,oak)}
   }
  }
  function clerk(k,chef){
   // The counter hides the lower half of the attendant's apron.
   b(-15,-19,30,21,ink,4);b(-13,-17,26,16,paper,3);
   for(const i of [-8,6])r(i,-17,3,11,k);
   r(-9,-10,19,10,k);r(-5,-7,8,3,cream);
   b(-14,-42,28,28,ink,6);b(-12,-40,24,24,brown,5);
   b(-9,-33,21,17,peach,4);b(-6,-33,18,15,'#ffd198',3);
   r(-9,-34,5,9,brown);r(-4,-34,5,5,brown);
   for(const x of [-3,6]){r(x,-27,3,5,ink);r(x-1,-22,3,2,peach)}
   r(1,-20,4,1,clay);
   if(chef){
    for(const i of [-16,-7,2]){
     b(i,-48,14,13,ink,4);b(i+2,-46,10,11,paper,3)
    }
    r(-12,-41,25,7,paper);r(-12,-36,25,3,ice);r(-12,-33,25,2,ink)
   }else{
    b(-14,-45,27,13,ink,5);b(-12,-43,23,10,k,4);r(-2,-40,8,5,cream);
    b(-9,-36,26,6,ink);r(-7,-35,22,3,k)
   }
  }
  return {r,b,icon,clerk}
 }
 return function drawArcade(c,v,a){
  const skin=a&&typeof cityArt!=='undefined'&&cityArt.theme(a);
  const {r,b,icon,clerk}=painter(c);
  const project=(x,z)=>v.project(x,z,0);
  const roof=(v.drop??257)+183;
  c.save();
  for(const side of [-1,1]){
   const wall=180+side*171;
   const face=(z,reach=0)=>project(wall-side*reach,z);
   // Follow the bend one window at a time rather than shearing the whole
   // storefront as the player changes sides.
   function panel(a,b,low,high,k){
    const xa=round(a.x),xb=round(b.x);
    if(xa===xb)return;
    c.fillStyle=k;c.beginPath();c.moveTo(xa,round(a.y-low*a.s));
    c.lineTo(xb,round(b.y-low*b.s));c.lineTo(xb,round(b.y-high*b.s));
    c.lineTo(xa,round(a.y-high*a.s));c.closePath();c.fill()
   }
   function post(p,w,h,color,f=0){
    r(p.x-w*p.s/2,p.y-p.s*h,w*p.s,p.s*(h-f),color)
   }
   // The shops open onto Hangzhou's long gallery. The mural across the
   // last five bays depicts West Lake at sunset or on the last train.
   if(a?.plazaLength&&skin){
    const end=a.gates[1].z,span=(end-start-order[0].length*bay)/5;
    const night=!!a.tour;
    for(let i=0;i<5;i++){
     const far=end-i*span,near=far-span;
     if(far<v.z-114)break;
     const A=face(far),B=face(near);
     const band=(l,h,k)=>panel(A,B,l,h,k);
     band(0,roof,skin.dark);band(3,14,steel);band(15,18,skin.trim);
     band(19,46,skin.main);band(46,195,night?'#354372':'#97d3d9');
     band(71,165,night?'#6c6398':'#ffd9a1');
     band(83,135,night?'#ce859a':'#ffe6b7');
     // Stepped hills, a rolling causeway and its reflection in the lake.
     for(let j=0;j<12;j++){
      const k=i*12+j,lo=face(far-j*span/12),hi=face(far-(j+1)*span/12);
      const hill=112+round(5*Math.cos((k+side)*.39)+3*Math.sin(k*.71))*4;
      const arch=round(13*Math.sin(j*Math.PI/11));
      panel(lo,hi,70,hill,night?'#404871':'#81b5be');
      panel(lo,hi,50,82+arch,night?'#243c60':'#378695');
      panel(lo,hi,75+arch,80+arch,paper);
      panel(lo,hi,73+arch,75+arch,skin.dark);
      if(k%3===0)panel(lo,hi,54+arch*.3,57+arch*.3,skin.light)
     }
     band(45,50,ice);band(195,202,skin.trim);band(207,227,skin.main);
     band(212,217,paper);band(230,roof-25,skin.glass);
     band(roof-22,roof-15,ice);band(roof-15,roof-10,paper);
     const p=face(near,3);
     post(p,16,roof,ink);post(p,11,roof,steel);post(p,6,roof,ice);
     post(p,15,32,skin.dark);post(p,15,37,honey,32);
     if(i%2===0&&p.s>.32&&typeof springTravel!=='undefined'){
      const lamp=face(near,23);
      r(lamp.x-2*lamp.s,lamp.y-218*lamp.s,4*lamp.s,46*lamp.s,ink);
      springTravel.lantern(c,lamp.x,lamp.y-175*lamp.s,1.35*lamp.s)
     }
    }
   }
   for(let j=order[0].length-1;j>=0;j--){
    const near=start+bay*j,far=near+bay;
    if(far<v.z-114)break;
    const id=order[side===1?1:0][j];
    const [standard,paint,accent,edge]=shops[id];
    const name=skin?.shops[id]||standard,base=skin&&id===1?skin.dark:paint,rim=skin?.trim||edge;
    const A=face(far),B=face(near);
    if(Math.min((A.x-180)*side,(B.x-180)*side)>180+70*A.s)continue;
    for(let n=3;n>=0;n--){
     const z=near+64*n;
     const a=face(z+64),d=face(z);
     const band=(l,h,k)=>panel(a,d,l,h,k);
     band(0,roof,ink);band(3,16,slate);band(16,54,oak);
     band(20,50,'#c68652');band(41,49,'#edb372');
     band(53,61,brown);band(57,61,paper);
     band(62,157,'#f3a05b');band(72,152,'#ffd887');band(97,152,'#ffecaf');
     band(136,152,'#f4af62');band(144,154,clay);band(152,160,paper);
     band(162,213,base);band(167,173,rim);band(204,210,accent);
     band(216,440,slate);band(218,231,steel);band(220,224,paper);
     band(235,roof,'#acbcc0');band(264,267,'#e2d9bf');
     band(289,302,slate);band(295,302,'#ffe7a7');
     band(305,roof-24,'#8e9fa8');band(312,roof-30,'#647888');
     band(322,roof-31,'#748b99');band(330,333,'#8ca5b0');
     if(skin){
      band(236,roof-25,skin.dark);band(241,298,skin.main);
      band(255,259,skin.light);band(284,288,skin.light);
      band(302,306,skin.trim);band(311,roof-30,skin.glass)
     }
     band(roof-26,roof-19,slate);band(roof-19,roof-12,paper);
     if(n===0||n===3)band(roof-37,roof-32,'#ffc075');
     post(a,5,151,oak,60);post(a,2,151,cream,61);
     post(a,4,roof,steel,233);
     // Bottles, boxed lunches and bread on illuminated shelves.
     if(n===0||n===3){
      for(const row of [65,90]){
       band(row,row+5,brown);band(row+4,row+6,paper);
       for(let i=0;i<3;i++){
        const p=face(z+10+22*i);
        const s=p.s,x=p.x,y=p.y-(row+6)*s;
        const col=[accent,jade,honey,'#df633e',mintBlue][(i+j+n)%5];
        const h=id===0||id===3?10:17;
        r(x-5*s,y-h*s,10*s,h*s,brown);
        r(x-3*s,y-(h-1)*s,6*s,(h-3)*s,col);
        r(x-2*s,y-(h-4)*s,5*s,3*s,paper)
       }
      }
     }
    }
    const shop=face(near+126,-1);
    if(shop.s>.4){
     c.save();c.translate(round(shop.x),round(shop.y-60*shop.s));
     c.scale(-side*shop.s,shop.s);clerk(base,id===0||id===3);c.restore()
    }
    // Striped, projecting awning over the service counter.
    for(let n=7;n>=0;n--){
     const z=near+32*n,p=face(z+32,9),q=face(z,9);
     panel(p,q,133,164,n%2?paper:accent);
     panel(p,q,130,137,n%2?'#e7c791':base)
    }
    const p=face(near,3);
    post(p,20,roof+2,ink);post(p,15,roof,steel);post(p,10,roof,ice);
    post(p,5,roof,paper);post(p,18,27,slate);post(p,18,25,steel,20);
    if(skin){
     const px=round(p.x),py=round(p.y-195*p.s);
     r(px-14*p.s,py-20*p.s,28*p.s,40*p.s,skin.dark);
     r(px-14*p.s,py+18*p.s,28*p.s,3*p.s,skin.trim);
     cityArt.emblem(c,skin,px,py,.85*p.s)
    }
    // Closer signs pass in front of the adjacent storefronts.
    const tag=face(near+(side===1?82:140),[18,21,30][j]);
    if(tag.x< -44||tag.x>404)continue;
    const s=tag.s;
    c.save();c.translate(round(tag.x),round(tag.y-s*(j===1?232:186)));c.scale(s,s);
    for(const y of [-26,23]){
     r(side===1?12:-34,y,22,8,ink);r(side===1?12:-34,y+1,22,3,ice)
    }
    b(-24+side*4,-47,48,100,ink,6);b(-22+side*4,-45,44,96,slate,6);
    b(-24,-49,48,98,ink,6);b(-21,-46,42,92,rim,5);
    b(-19,-44,38,88,base,4);r(-15,-6,30,2,accent);
    c.save();c.translate(0,-25);icon(id);c.restore();
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=paper;
    c.font='21px Arrival,sans-serif';
    for(let i=0;i<2;i++)c.fillText(name[i],0,8+23*i);
    c.restore()
   }
  }
  c.restore()
 }
})();
