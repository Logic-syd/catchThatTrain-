// Three-quarter view of the inspector at the security belt. The bottom
// of the canvas is the floor of this portrait, with one tile per 3 px.
function drawSipOfficer(c,phase,t){
 const ink='#192239',navy='#273552',slate='#495277',blue='#426d9e',
   coat='#629ac4',sky='#94c9e2',ice='#d6edf0',white='#fff8e0',gold='#ffc545',
   sun='#ffec8c',skin='#ffcb95',light='#ffe1b3',shade='#d98260',lip='#993f48';
 const ask=phase==='ask',spill=phase==='spill',pass=phase==='pass';
 const beat=Math.sin(t*5),talk=ask||pass||spill,nod=pass?2:spill?1:0;
 const blink=(t+.8)%3.1<.10||pass;
 c.save();c.translate(287,-201);c.scale(3,3);
 function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function box(x,y,w,h,k,d=1){
  r(x,y+d,w,h-2*d,ink);r(x+1,y+d,w-2,h-2*d,k);
  for(let i=0;i<d;i++){
   const u=x+d-i,v=w-2*(d-i);
   r(u,y+i,v,1,ink);r(u,y+h-1-i,v,1,ink);
   if(i){r(u+1,y+i,v-2,1,k);r(u+1,y+h-1-i,v-2,1,k)}
  }
 }
 // Dark utility belt, collared blue shirt, shoulder tabs and tie.
 box(-12,46,26,21,navy);
 r(-10,54,4,13,slate);r(-3,57,1,10,ink);r(9,53,4,14,ink);
 box(-15,33,31,20,blue,3);r(-12,32,25,5,ink);
 r(-13,35,23,16,coat);r(-11,33,20,5,coat);r(-10,34,4,16,sky);
 r(-9,33,15,4,ice);r(-7,29,12,6,ink);r(-6,30,10,4,shade);
 r(-12,33,5,6,coat);r(-3,34,8,7,sky);
 for(let i=0;i<4;i++){
  r(-10+i,34+i,4,2,navy);r(-10+i,33+i,3,2,ice);
  r(2-i,34+i,5,2,navy);r(3-i,33+i,4,2,ice)
 }
 r(-6,36,5,2,ink);r(-5,38,3,8,ink);r(-4,39,1,5,slate);
 r(-6,46,5,5,ink);r(-5,46,3,5,navy);r(-5,36,3,1,slate);
 r(-13,48,7,1,blue);r(-1,49,7,1,blue);
 box(-13,51,28,5,ink);r(-12,52,25,1,slate);box(-7,51,7,5,sky);
 r(-5,53,3,1,navy);box(6,50,6,7,navy);r(7,51,4,1,slate);
 box(-16,33,6,12,blue);r(-15,35,2,7,sky);
 box(-14,32,7,3,navy);r(-12,33,2,1,gold);
 // Near sleeve with an embroidered shield, cuff and resting hand.
 box(10,34,10,18,blue,2);r(11,35,5,12,coat);r(13,36,3,7,sky);
 r(12,48,7,1,navy);box(10,49,10,4,coat);
 box(12,38,7,7,navy);r(13,39,5,1,sun);r(14,41,3,2,sky);
 r(14,44,3,1,navy);r(15,42,1,2,white);
 box(11,52,8,10,shade,2);r(12,53,5,7,skin);r(13,53,4,1,light);
 r(12,56,1,2,shade);r(14,58,1,3,shade);
 box(6,32,10,4,navy);r(7,33,2,2,gold);r(11,33,1,2,white);r(13,33,1,2,white);
 // ID holder on the far pocket and a clipped radio on the near one.
 box(-13,40,7,7,white);r(-12,41,5,1,blue);r(-12,43,2,2,slate);r(-9,43,2,1,sky);
 r(-10,39,2,2,navy);
 r(8,33,2,7,ink);r(8,33,1,5,slate);
 box(3,38,8,11,slate);r(4,39,6,3,navy);r(5,40,2,1,'#86e7c2');r(8,40,1,1,gold);
 for(let i=0;i<3;i++)r(5,43+2*i,4,1,ink);
 // A palm-up invitation. The elbow stays by the body as the hand drops.
 const handY=pass?37:spill?38:ask?40+Math.round(beat):phase==='lift'?43:46;
 const handX=pass?-20:ask||spill?-19:-17;
 for(const edge of [1,0]){
  for(let i=0;i<=7;i++){
   const x=-14+Math.round((handX+14)*i/7),y=48+Math.round((handY-46)*i/7);
   r(x-3-edge,y-3-edge,6+2*edge,6+2*edge,edge?ink:blue);
   if(!edge){r(x-2,y-3,5,4,coat);r(x-2,y-3,3,1,sky)}
  }
 }
 c.save();c.translate(handX,handY);
 r(-2,1,5,3,ink);r(-1,1,4,2,sky);r(2,0,2,3,ink);r(2,0,1,2,white);
 r(-7,-3,4,4,ink);r(-5,-2,7,4,ink);r(-4,0,5,3,ink);
 r(-1,-5,3,6,ink);r(1,-3,2,5,ink);
 r(-6,-2,2,2,skin);r(-5,-1,6,2,skin);r(-3,1,4,1,shade);
 r(0,-4,1,5,skin);r(1,-2,1,3,skin);
 r(-6,-2,2,1,light);r(-4,-1,3,1,light);r(0,-4,1,1,light);
 c.restore();
 // The inspector looks towards the cup, then dips the cap to wave them on.
 c.save();c.translate(-nod,nod);
 box(-13,9,28,19,ink,3);box(-9,17,21,13,navy,2);
 r(8,12,6,11,navy);r(10,17,3,4,slate);
 box(-14,11,23,19,shade,3);
 r(-12,13,18,15,skin);r(-13,15,14,10,skin);r(-10,26,16,3,skin);
 r(-9,29,12,2,ink);r(-8,29,11,1,shade);
 r(-13,13,18,3,shade);r(4,13,5,5,navy);r(6,17,3,5,ink);
 box(7,18,6,7,shade,2);r(8,19,3,4,skin);r(10,20,2,2,skin);
 r(6,23,2,3,shade);r(-15,22,3,3,ink);r(-14,22,3,2,skin);
 for(const x of [-12,-4]){
  r(x,16,4,1,ink);
  if(spill)r(x+(x<-8?3:0),15,2,1,ink);
  if(blink)r(x,21,4,1,ink);
  else{
   const y=ask||spill?19:18;
   r(x,y,3,4,ink);r(x+1,y,1,1,white)
  }
 }
 r(-5,23,5,1,'#f38c69');
 if(talk&&Math.sin(t*16)>0&&!pass){r(-10,25,4,2,ink);r(-9,26,2,1,lip)}
 else {r(-10,25,4,1,lip);if(!spill)r(-6,24,1,1,lip)}
 // Peaked cap, piping and small winged badge.
 box(-14,1,29,12,navy,3);r(-9,0,18,3,ink);
 r(-10,2,20,4,slate);r(-8,1,16,3,slate);r(-9,2,9,1,blue);
 r(-13,5,12,4,slate);r(-12,3,5,4,slate);r(11,4,2,5,blue);
 r(-14,9,28,4,ink);r(-13,10,26,1,gold);r(7,11,3,2,sun);
 for(let i=0;i<3;i++){
  r(-14+i,5+i,4,1,sky);r(-4-i,5+i,4,1,sky)
 }
 box(-11,3,6,6,gold);r(-9,4,2,3,sun);r(-10,5,4,1,white);
 r(-20,12,27,3,ink);r(-18,11,22,2,ink);r(-19,13,17,1,blue);r(-17,12,16,1,slate);
 r(-17,14,10,2,ink);r(-16,14,6,1,navy);
 c.restore();c.restore()
}
