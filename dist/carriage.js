// North is the platform. This whole layer scrolls with the starting floor.
function drawCarriage(c,footY,open){
  const gap=Math.min(1,Math.max(0,open)),slide=Math.round(gap*92);
  const ink='#192239',navy='#31465e',deep='#3e637b',steel='#7799ac',
    chrome='#a8c7ce',ice='#d8edf0',white='#fffae8',pearl='#edeedf',
    green='#19835f',lime='#7ac643',leaf='#b3ec6b',mint='#89e9c3',
    teal='#157787',aqua='#38b4bb',pale='#76d4cb',honey='#fac242',
    sun='#ffea85',red='#f25d46',shadow='#24345139';
  c.save();c.translate(0,Math.round(footY));c.imageSmoothingEnabled=false;
  function r(x,y,w,h,k){
    if(w>0&&h>0){c.fillStyle=k;c.fillRect(x,y,w,h)}
  }
  function box(x,y,w,h,k,d=2){
    r(x,y+d,w,h-2*d,k);
    for(let i=0;i<d;i++){r(x+d-i,y+i,w-2*(d-i),1,k);r(x+d-i,y+h-1-i,w-2*(d-i),1,k)}
  }
  function slash(x,y,len,depth,k){
    for(let i=0;i<len;i++)r(x+i*3,y-i,3,depth,k)
  }
  function pair(fn){
    fn(false);c.save();c.translate(360,0);c.scale(-1,1);fn(true);c.restore();
  }
  function glass(x,y,w,h){
    box(x,y,w,h,ink,5);box(x+2,y+2,w-4,h-4,steel,4);
    box(x+3,y+3,w-6,h-6,navy,3);r(x+4,y+h-5,w-8,2,chrome);
    const length=h-10;
    for(let i=0;i<length;i++){
      const left=x+5,yy=y+5+i;
      r(left,yy,w-10,1,i<3?'#325572':i<length-9?'#54859f':i<length-4?'#41677d':'#2e506a');
      for(const [a,b] of [[4,10],[17,3],[35,14]]){
        let px=left+a+Math.floor((length-i)*.54);
        r(px,yy,Math.min(x+w-5-px,b),1,'#bde6eb54')
      }
    }
    r(x+7,y+5,w-15,1,'#ddffff81')
  }
  // Slate vinyl floor with shallow grooves and light projected by the open doors.
  r(0,-71,360,162,'#9bb2c2');
  r(0,-63,360,153,'#acc4cd');
  for(const yy of [-43,15,73]){
    r(0,yy,360,1,'#92acb9');r(0,yy+1,360,1,'#bdd4d8')
  }
  for(const xx of [72,140,219,287]){
    r(xx,-66,1,145,'#91aeb9');r(xx+1,-66,1,145,'#bcd3d5')
  }
  for(let i=0;i<68;i++){
    const xx=(133*i+49)%359,yy=(i*41+57)%102-61;
    r(xx,yy,2,1,i%3?'#bcd6de':'#8ba8b5')
  }
  slash(0,29,81,12,'#fcfff221');slash(159,39,67,6,'#fcfff231');
  if(slide){
    for(let j=0;j<39;j++){
      const reach=slide+Math.floor(j*.33);
      r(180-reach,-70+j*2,reach*2,2,j<32?'#fffbdc28':'#fffbdc1b')
    }
    slash(180-slide,-6,Math.floor(slide*.62),7,'#ffffef37')
  }
  // Two stainless runners at the threshold, separated from the platform by a black gap.
  r(83,-86,194,17,ink);r(84,-85,192,3,honey);r(84,-85,192,1,sun);
  r(87,-81,186,1,navy);r(87,-78,186,9,chrome);
  r(88,-78,184,1,white);r(88,-77,184,2,steel);r(88,-75,184,1,navy);
  r(88,-73,184,1,white);r(88,-70,184,1,deep);
  for(let xx=93;xx<269;xx+=16){r(xx,-72,2,1,steel);r(xx,-71,2,1,ice)}
  r(88,-69,184,6,navy);
  for(let xx=89;xx<269;xx+=14)for(let i=0;i<6;i++)r(xx+5-i,-69+i,7,1,i===0?sun:honey);
  // Door leaves slide into wall pockets. The strip visible after opening
  // is part of the platform rather than a moving texture on the doors.
  pair(()=>{
    c.save();c.beginPath();c.rect(88,-124,92,55);c.clip();c.translate(-slide,0);
    r(88,-123,92,49,ink);r(90,-121,86,45,chrome);r(91,-120,82,42,pearl);
    r(91,-120,82,2,white);r(91,-118,82,1,steel);
    glass(97,-116,66,28);
    r(90,-88,85,2,white);r(90,-86,85,7,green);r(90,-86,85,4,lime);
    r(90,-79,85,2,ice);r(173,-120,2,42,steel);r(175,-121,2,45,white);
    r(177,-120,1,44,deep);
    box(165,-114,7,23,steel);r(166,-112,5,19,white);
    for(let j=0;j<4;j++)r(167,-110+j*5,3,2,red);
    // White double chevrons face in the actual direction of opening.
    for(const a of [119,130])for(let j=0;j<=5;j++){
      r(a+j,-103-j,4,2,white);r(a+j,-103+j,4,2,white)
    }
    c.restore()
  });
  // Longitudinal bench, side glazing and stainless steel handrail at each door.
  pair(right=>{
    r(0,-123,88,102,ink);
    r(0,-121,84,95,pearl);r(0,-120,83,3,white);
    r(0,-116,82,2,deep);r(0,-114,82,6,green);r(0,-114,82,4,lime);
    r(0,-107,76,2,ice);
    // Small vents, light panel and a reflection of the platform canopy.
    r(0,-121,47,3,steel);for(let xx=1;xx<45;xx+=4)r(xx,-121,2,3,navy);
    glass(-7,-104,75,46);
    r(0,-85,63,1,'#d7f0e48c');r(0,-72,63,3,'#1c5f6e');r(0,-72,63,1,mint);
    r(0,-58,70,2,white);r(0,-56,70,2,steel);
    if(right){
      // A tiny priority seat pictogram is printed on the side window.
      box(5,-98,20,20,ink);box(6,-97,18,18,'#2d6fab');
      box(10,-95,5,5,white,1);r(11,-89,4,5,white);r(11,-85,8,2,white);
      r(18,-85,2,4,white);r(9,-87,1,5,white);r(10,-82,6,1,white);
    }
    // A red emergency intercom, yellow door light and rubber seals.
    r(70,-114,2,61,chrome);
    r(73,-121,13,91,steel);r(74,-121,9,88,ice);
    r(75,-120,2,74,white);r(82,-121,2,78,chrome);
    box(73,-106,10,19,navy);r(74,-105,8,17,white);r(74,-105,8,4,red);
    for(let j=0;j<2;j++)r(76,-99+j*2,4,1,deep);
    box(76,-94,4,4,red,1);
    r(84,-120,6,50,ink);r(85,-119,2,48,deep);r(87,-119,1,47,steel);
    box(72,-123,18,11,ink);box(74,-121,14,7,deep);
    box(75,-120,12,5,gap===1?lime:honey,1);r(76,-120,10,2,gap===1?leaf:sun);
    for(let j=0;j<3;j++){
      r(74,-80+j*5,8,4,green);r(76,-80+j*5,5,1,lime)
    }
    // Warm grey bases, cool teal moulded seats, and the wide gap below them.
    box(-9,-32,90,35,shadow,4);box(-7,-34,86,32,shadow,4);
    r(0,-31,75,23,ink);r(0,-28,73,18,steel);r(0,-25,70,11,chrome);
    r(0,-12,72,2,navy);for(let xx=2;xx<69;xx+=6)r(xx,-16,3,2,deep);
    for(let i=0;i<2;i++){
      const xx=-4+i*37;
      const base=right&&i===0?'#315889':teal,mid=right&&i===0?'#589bd1':aqua;
      const light=right&&i===0?'#99d6ed':pale;
      box(xx,-51,38,33,ink,5);box(xx+2,-49,34,29,base,4);
      box(xx+3,-49,32,18,mid,4);box(xx+4,-48,30,6,light,2);
      r(xx+6,-48,26,2,ice);r(xx+5,-43,2,10,light);
      r(xx+30,-42,2,10,base);r(xx+6,-33,23,2,base);
      box(xx-1,-31,40,13,ink,3);box(xx,-30,37,10,base);
      box(xx+1,-30,35,7,mid);r(xx+3,-27,30,2,light);
      r(xx+4,-26,20,1,ice);r(xx+2,-21,32,1,deep)
    }
    // Curved bench divider and a vertical pole. Its shadow stays on the floor.
    box(69,-49,11,41,ink,3);r(71,-46,7,35,chrome);
    r(72,-46,2,29,white);r(76,-43,2,30,steel);
    box(70,-33,12,16,navy,3);box(72,-32,8,13,chrome,2);
    r(73,-31,5,2,white);r(73,-26,4,6,steel);
    for(let j=0;j<13;j++)r(79+j*2,4+j,10,1,shadow);
    box(72,0,20,9,navy,4);box(74,1,16,6,steel,3);r(77,2,10,2,white);
    r(78,-74,9,79,ink);r(79,-74,7,77,steel);
    r(80,-73,4,76,ice);r(80,-73,2,74,white);
    for(const yy of [-75,-52,-28,-5]){
      box(77,yy,11,6,navy,1);r(78,yy+1,9,3,chrome);r(79,yy+1,4,2,white)
    }
  });
  // Near overhead rail, viewed from the aisle. Four triangular hanging grips
  // frame the illuminated stop indicator without crossing the runner's silhouette.
  r(0,34,360,10,shadow);r(0,31,360,9,ink);r(0,32,360,6,steel);
  r(0,33,360,3,ice);r(0,33,360,1,white);
  pair(()=>{
    for(const x of [20,75]){
      box(x-6,29,12,13,ink);r(x-4,30,8,11,chrome);r(x-4,31,3,8,white);
      r(x-4,40,8,13,ink);r(x-2,41,4,12,deep);
      r(x-1,43,2,7,steel);
      box(x-6,49,12,7,ink);r(x-4,51,8,3,ice);
      for(let i=0;i<17;i++){
        const spread=Math.min(11,Math.floor(i*.78));
        for(const a of [-1,1]){
          const xx=x+spread*a;
          r(xx-4,55+i,9,1,ink);r(xx-2,55+i,5,1,honey);r(xx-2,55+i,1,1,sun)
        }
      }
      box(x-15,69,31,9,ink,3);box(x-13,70,27,6,honey,2);
      r(x-10,70,21,2,sun);r(x-2,54,5,3,sun);
      r(x-10,75,21,1,'#da8331');
    }
  });
  // Line 2 strip and current stop, mounted on the near handrail.
  box(98,25,164,50,shadow,6);box(99,23,162,48,ink,5);
  box(101,25,158,43,steel,4);box(102,26,156,40,ice,3);
  box(104,28,152,36,ink,3);r(106,29,148,1,navy);
  r(106,60,148,3,lime);r(106,60,148,1,leaf);
  box(110,33,24,24,green,5);box(111,33,22,22,lime,4);
  for(const [j,bits] of [14,17,1,2,4,8,31].entries()){
    for(let i=0;i<5;i++)if(bits&(16>>i))r(117+i*2,37+j*2,2,2,ink)
  }
  c.font='18px Arrival,sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=white;c.fillText('虹桥火车站',190,45);
  r(241,40,8,8,green);r(242,41,6,6,mint);r(243,42,3,2,white);
  c.restore()
}
