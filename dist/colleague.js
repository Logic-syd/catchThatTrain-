// Office farewell. Keep the same floor anchor as the worker portrait.
function drawColleague(c,t,step,gift){
  const ink='#242841',deep='#47364d',wood='#99554d',cedar='#c67653',
    cream='#fff0c1',paper='#ffffdc',skin='#ffcf91',pink='#ed8464',
    ruby='#933e50',slate='#455075',blue='#718ba2';
  const {r,box,line}=workerView.draw(c);
  const jade='#278881',mint='#65b8a2',teal='#215462',chestnut='#85464a';
  c.save();c.translate(88,247);c.scale(2.68,2.68);
  for(const d of [-1,1]){
   box(5*d-3,-15,7,15,slate);r(5*d-2,-10,2,6,blue);
   const x=5*d-4;
   box(x,-4,10,5,slate);r(x+1,-3,5,2,blue);r(x+6,-2,3,1,mint);
   r(x+1,-1,8,1,paper);r(x+3,-2,2,1,cream);r(x+4,-3,2,1,cream)
  }
  const bob=Math.round(Math.sin(t*3)*.65);
  c.translate(0,bob);
  // Loose sweatshirt with a folded hood and a pouch pocket.
  box(-10,-30,21,19,teal);r(-8,-28,17,14,jade);r(-8,-14,17,1,mint);
  box(-13,-31,12,10,teal);r(-12,-30,9,5,jade);r(-11,-30,5,2,mint);
  line(-7,-28,1,-24,3,teal);line(-7,-28,1,-24,1,mint);

  r(-3,-18,10,1,mint);line(-5,-15,-3,-18,1,teal);line(7,-18,9,-15,1,teal);
  box(-14,-26,8,14,teal);r(-13,-25,5,10,jade);r(-13,-24,2,7,mint);
  box(-13,-14,6,5,skin);r(-12,-13,4,1,pink);
  // Rust-coloured company lanyard and a photo pass.
  line(-4,-26,2,-19,2,ruby);line(7,-26,3,-19,2,ruby);
  line(-4,-26,2,-19,1,'#ff8159');line(7,-26,3,-19,1,'#ff8159');
  box(-2,-19,9,7,paper);r(-1,-18,7,1,blue);r(1,-20,3,2,ink);
  r(0,-17,2,2,cedar);r(-1,-15,4,1,teal);r(3,-16,2,1,blue);
  // Tousled chestnut fringe and thin tortoiseshell frames.
  box(-11,-45,23,17,deep);box(-9,-48,19,10,deep);r(-10,-42,7,10,chestnut);
  r(-7,-49,5,2,deep);r(-9,-50,4,2,deep);r(-2,-49,8,3,deep);
  r(-9,-45,19,5,chestnut);r(-5,-47,12,3,chestnut);r(-7,-45,8,2,cedar);
  r(-9,-43,3,2,cedar);r(6,-44,4,1,wood);
  box(-6,-41,19,15,skin,deep);r(-6,-41,17,2,chestnut);
  for(const [x,w,h] of [[-6,3,7],[-3,3,4],[0,2,2],[5,2,2],[9,3,3]]){
   r(x,-40,w,h,deep);r(x,-41,w,h-1,chestnut)
  }
  box(-8,-35,5,6,skin,deep);r(-7,-33,2,2,pink);
  r(-5,-35,18,1,deep);
  for(const x of [-3,6]){
   box(x,-36,7,6,'#ffe0a6',deep);r(x+1,-35,2,1,paper);
   const blink=t%4>3.76;
   r(x+3,blink?-32:-34,2,blink?1:3,ink);r(x+1,-30,3,1,pink)
  }
  r(3,-29,4,1,ruby);r(6,-30,1,1,ruby);
  const waving=step===2, elbow=waving?-22:-18;
  const handX=waving?20+Math.round(Math.sin(t*7)*2):19;
  const handY=waving?-30+Math.round(Math.cos(t*7)):-22;
  line(10,-24,15,elbow,7,ink);line(10,-24,15,elbow,5,jade);
  line(14,elbow,handX,handY,6,ink);line(14,elbow,handX,handY,4,jade);
  line(13,elbow-1,handX-2,handY,1,mint);
  if(waving){
   box(handX-3,handY-5,7,7,skin,deep);
   r(handX-2,handY-6,5,2,deep);r(handX-1,handY-5,3,1,skin);
   r(handX,handY-7,2,2,deep);r(handX,handY-6,1,2,skin);
   r(handX+1,handY-5,1,2,pink);
   r(handX-4,handY-2,2,3,deep);r(handX-3,handY-2,2,2,skin);
   r(handX-1,handY,3,1,pink)
  }else{
   box(17,-25,6,6,skin,deep)
  }
  if(step===0)workerView.bundle(c,23,-12+Math.round(1.2*Math.sin(t*3)),1.12,gift);
  if(step===1){
   // Takeout tray with rice, greens, braised pork and chopsticks.
   box(14,-27,18,6,'#89bad0',ink);box(13,-30,20,6,cream,ink);
   r(15,-29,16,4,paper);r(15,-24,16,1,'#c9e6da');
   r(17,-22,5,2,skin);r(16,-27,5,1,'#ffd991');
   r(16,-30,5,1,wood);r(17,-31,3,1,wood);r(16,-29,5,2,paper);r(17,-30,3,1,paper);
   r(22,-29,1,4,blue);r(23,-29,4,4,'#458455');r(24,-30,2,4,'#95bb4d');
   r(27,-29,4,4,'#a9472a');r(28,-30,2,3,'#e36e32');r(27,-27,2,1,'#ffc177');
   for(const x of [28,30]){
    line(x,-29,x+3,-35,1,wood);r(x+3,-36,1,2,'#ffb149')
   }
   for(let j=0;j<3;j++){
    const p=(j*4+t*8)%12;
    for(let i=0;i<4;i++)r(17+j*4+Math.sin((p+i)*.65),-32-p-i,1,1,'#ffffe4cf')
   }
  }
  c.restore()
}
