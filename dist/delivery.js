// Battery-powered delivery cart. The anchor sits on the floor between the tyres.
function drawDelivery(c,x,y,dir,t,moving){
  const ink='#192239',navy='#303955',steel='#53718a',rim='#92afc0',ice='#d3eeed',
    white='#fff8df',pine='#105562',teal='#148787',aqua='#4cd7ba',
    blue='#3478bc',sky='#76cfe7',red='#df4940',orange='#fc8937',
    yellow='#ffc443',glint='#ffed94',peach='#ffd19c',tan='#ec916d';
  const phase=Math.floor(t*16),bounce=moving&&phase%6===1?-1:0;
  function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function b(x,y,w,h,k,d=1){
    r(x,y+d,w,h-2*d,k);
    for(let i=0;i<d;i++){
      r(x+d-i,y+i,w-2*(d-i),1,k);r(x+d-i,y+h-1-i,w-2*(d-i),1,k)
    }
  }
  function tyre(cx){
    b(cx-11,50,22,22,ink,6);b(cx-9,52,18,18,navy,5);
    b(cx-7,54,14,14,ink,4);b(cx-6,55,12,12,rim,3);
    b(cx-5,56,10,9,ice,3);b(cx-3,58,6,6,steel,2);
    r(cx-1,60,2,2,white);
    const spin=moving?phase%8:0;
    for(const n of [0,1,2,3]){
      const a=spin*Math.PI/16+n*Math.PI/2;
      r(cx-1+Math.round(4*Math.cos(a)),60+Math.round(4*Math.sin(a)),2,2,steel);
      r(cx-1+Math.round(8*Math.cos(a+.4)),60+Math.round(8*Math.sin(a+.4)),2,2,'#8590ad')
    }
  }
  function carton(x,y,w,h,dark,arrows){
    const side=dark?'#b56844':'#d88847',face=dark?'#dc914e':'#f3bb6a';
    const top=dark?'#f4b161':'#ffda88',tape=dark?'#ffd788':'#ffe8ab';
    b(x,y,w,h,ink,2);r(x+1,y+1,w-2,h-2,side);
    r(x+2,y+2,w-7,h-5,face);r(x+2,y+1,w-5,3,top);
    r(x+1,y+4,w-2,1,'#b67040');r(x+w-6,y+5,1,h-6,'#a96240');
    r(x+1,y+1,1,h-4,top);
    const mid=x+Math.floor(w*.4);
    r(mid,y+1,6,h-2,tape);r(mid,y+1,6,2,white);
    r(mid,y+4,6,1,top);r(mid+5,y+5,1,h-6,top);
    if(arrows){
      for(const u of [x+4,x+10]){
        r(u+1,y+9,2,5,'#793d39');r(u,y+9,4,1,'#793d39');r(u+1,y+8,2,1,'#793d39')
      }
      r(x+4,y+15,10,1,'#793d39')
    }else{
      r(x+4,y+7,11,7,white);r(x+5,y+8,7,1,steel);
      for(const dx of [5,7,8,11,13])r(x+dx,y+10,1,3,navy)
    }
    r(x+w-10,y+8,3,2,'#965438')
  }
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir<0?-1:1,1);c.translate(-68,-72);
  b(1,63,134,11,'#29324922',5);b(5,64,126,9,'#29324933',4);
  b(14,65,108,6,'#29324944',3);
  c.save();c.translate(0,bounce);
  // Rear bed, freight and the narrow tie-down over the higher stack.
  b(2,44,130,19,ink,4);r(9,53,113,7,steel);r(18,58,101,5,navy);
  b(2,29,75,19,ink);r(4,31,71,16,pine);
  carton(4,26,34,22,true,false);carton(37,23,36,25,false,true);
  carton(11,8,27,19,false,true);carton(39,3,31,21,true,false);
  r(62,3,5,40,'#753c3d');r(63,4,3,39,red);r(63,5,3,2,'#ffa35c');
  b(61,26,7,6,ink);r(62,27,5,4,ice);r(63,28,3,2,steel);
  b(1,39,78,15,ink);r(3,41,73,11,teal);r(3,41,73,2,aqua);
  r(3,50,73,2,pine);r(4,42,61,1,ice);
  for(let i=6;i<72;i+=11){
    r(i,44,8,6,pine);r(i+1,45,7,4,teal);r(i+1,49,7,1,aqua)
  }
  for(const u of [4,68]){r(u,40,5,13,ink);r(u+1,41,3,11,rim);r(u+1,42,1,7,ice)}
  // Cab glazing, seat and controls behind the driver's silhouette.
  b(73,13,40,40,ink,3);r(76,15,36,32,'#94d4db');
  for(let i=0;i<12;i++){
    const v=110+i;
    r(v,14+2*i,4,30-2*i,ink);r(v,19+2*i,2,25-2*i,'#84bccd');
    r(v+1,15+2*i,1,2,ice)
  }
  r(76,17,35,3,steel);r(76,20,3,26,ice);
  b(78,30,9,19,ink,3);r(80,32,5,12,steel);
  b(81,42,24,10,ink,3);r(84,43,17,2,rim);
  b(109,36,10,14,navy,2);
  for(let i=0;i<6;i++)r(110-i,31+2*i,3,3,ink);
  // Peaked cap, safety vest and one hand on the steering wheel.
  const lean=moving?1:0;
  c.save();c.translate(lean,0);
  b(81,30,18,20,ink,4);b(83,31,14,16,orange,3);
  r(85,33,3,11,glint);r(83,42,13,2,glint);r(84,44,12,2,red);
  b(80,16,22,19,ink,5);b(82,18,18,14,navy,4);
  b(88,19,15,16,ink,4);b(89,21,12,12,tan,3);b(91,21,10,10,peach,2);
  r(100,27,3,3,ink);r(100,27,2,2,peach);r(97,31,3,1,ink);
  r(96,24,3,1,navy);r(96,26,3,3,white);
  r(97,26,2,(Math.floor(t*9)%30===1)?1:3,ink);r(92,29,3,2,tan);
  b(85,26,5,6,ink);r(86,27,4,4,peach);r(87,28,2,1,tan);
  b(80,15,21,9,ink,3);b(82,16,17,6,blue,2);r(85,17,8,1,sky);
  b(91,20,15,4,ink);r(92,21,12,2,teal);r(96,21,7,1,aqua);
  b(89,35,13,10,ink,3);b(90,36,10,7,blue,2);r(92,36,4,2,sky);
  b(96,37,11,7,ink,2);r(97,38,9,4,blue);r(98,38,5,1,sky);
  b(102,34,8,8,ink,2);b(103,35,6,5,peach);r(104,39,4,1,tan);
  c.restore();
  // Bodywork, headlight, tail lamp and bumpers.
  b(73,43,49,17,ink,2);r(75,45,44,12,teal);r(75,45,42,2,aqua);
  r(78,48,3,7,pine);r(79,48,1,6,aqua);r(84,49,10,2,pine);
  b(112,38,20,21,ink,4);r(114,41,15,15,teal);r(115,40,12,3,aqua);
  b(121,43,12,9,ink,2);r(123,45,8,5,yellow);r(125,45,6,3,white);
  b(119,52,17,9,ink,2);r(122,54,12,4,steel);r(126,54,8,1,rim);
  b(0,51,13,9,ink);r(2,53,8,5,red);r(2,53,6,2,moving?'#ffa36e':glint);
  r(36,55,55,6,ink);r(37,56,53,4,yellow);
  for(let j=0;j<4;j++)for(let i=0;i<6;i++)r(38+i*9-j,56+j,4,1,navy);
  for(const u of [24,109]){
    b(u-14,48,28,17,ink,6);b(u-12,50,24,13,rim,5);r(u-8,50,16,1,white)
  }
  b(69,9,49,8,ink,3);r(72,11,43,4,teal);r(73,11,39,2,aqua);r(76,11,18,1,white);
  // A highlight travels around the beacon even while the cart is parked.
  const sweep=Math.floor(t*13)%10,lit=sweep<6;
  if(lit){
    b(79,0,23,11,'#ffb32a50',4);b(82,0,17,11,'#ffe85f91',4);
    r(78+sweep,4,3,2,yellow);r(96+sweep,4,3,2,yellow)
  }
  b(84,0,13,11,ink,3);b(86,1,9,8,lit?yellow:orange,2);
  r(86,7,9,2,orange);r(87,2,7,1,glint);r(83,9,15,2,ink);
  if(lit)r(86+sweep,2,3,5,white);
  c.restore();
  tyre(24);tyre(109);
  c.restore()
}
