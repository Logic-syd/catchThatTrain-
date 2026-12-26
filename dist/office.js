// The last shift before the holiday. The static office is shared by the
// three choices. The computer, luggage and both people change in front.
const officeView=(()=>{
 const ink='#1c2b42',navy='#31445d',slate='#53677e',blue='#758fa6',sky='#a2c2cd',
  paper='#fff8e0',cream='#ffedbf',honey='#efb477',wood='#a86651',rust='#ad403c',
  coral='#ec5842',shadow='#665765',mint='#8bd7c3',teal='#35797d',gold='#ffd25d';
 let room,key,closingAt;
 function backdrop(canvas,city){
  const c=canvas.getContext('2d'),{r,box,line,label}=workerView.draw(c);
  // Long LED ceiling panels and the last of the winter light.
  r(0,0,360,306,sky);
  r(0,0,360,31,'#798b9d');
  for(let x=-114;x<500;x+=78)line(x,0,180+(x-180)*.8,31,2,slate);
  r(0,15,360,2,slate);
  for(const x of [18,217]){
   r(x-1,4,126,11,navy);r(x,3,124,10,'#b7d1d1');
   r(x+4,5,116,6,paper);r(x+6,10,112,1,cream)
  }
  r(0,24,360,9,slate);r(0,24,360,2,sky);r(0,32,360,2,navy);
  const sunset=['#808baf','#aaa6c1','#e1b4ad','#ffbf8f','#ffd18c','#ffe4aa'];
  for(let j=0;j<6;j++)r(0,34+j*14,266,14,sunset[j]);
  const sunX=175+city.id.length*3;
  for(let j=-13;j<=13;j++){
   const hw=Math.floor(Math.sqrt(190-j*j));
   r(sunX-hw,80+j,hw*2+1,1,paper)
  }
  for(const [x,y,w] of [[48,63,29],[69,60,37],[98,64,23],[152,81,39],[199,74,45]]){
   r(x,y,w,2,'#ffdea5');r(x+7,y-2,w/2,2,'#ffe9bd')
  }
  for(let i=0;i<19;i++){
   const x=14*i,y=88+(i*29+city.id.length*7)%21;
   r(x,y,16,128-y,'#b77f7b');r(x,y,4,128-y,'#e79b75');r(x+4,y-4,9,4,'#b77f7b')
  }
  for(let i=0;i<9;i++){
   const x=i*31-6,y=86+(i*7+city.train.length)%27;
   r(x,y,22,141-y,'#73677d');r(x,y,6,141-y,'#b57974');
   r(x+10,y-4,9,5,'#73677d');r(x+14,y-11,1,9,'#73677d');
   for(let j=0;j<4;j++)for(let m=0;m<3;m++)r(x+8+m*4,y+3+j*6,2,3,(i*3+j+m)%4?shadow:cream)
  }
  for(const x of [1,82,163,244]){
   r(x,34,8,98,navy);r(x+1,34,3,98,sky);r(x+4,34,2,98,blue);
   r(x+8,34,3,84,'#fff5d838')
  }
  // Venetian blinds, partly lifted. One small red paper cut on the glass.
  for(let j=0;j<3;j++){
   r(0,34+j*5,250,3,'#9b9ba6');r(0,34+j*5,250,1,'#e5e2ce')
  }
  for(let i=-16;i<=16;i++)r(126+Math.abs(i),73+i,33-2*Math.abs(i),1,'#c94238');
  label('福',143,73,cream,16);
  // A duty roster pinned beside the last few full binders.
  r(252,34,108,101,'#b6beba');r(258,36,102,92,'#e9d8b7');
  box(262,38,95,71,'#b47b57',navy,3);r(267,43,86,60,'#da9a68');
  r(272,49,78,53,wood);r(270,47,78,53,paper);
  r(270,47,78,18,rust);label('春节值班表',309,56,paper,14);
  for(const x of [274,341]){r(x,45,4,5,ink);r(x,45,3,3,coral)}
  for(let n=0;n<5;n++)r(275,69+6*n,68,1,'#abc3c4');
  for(let n=0;n<6;n++)r(275+13*n,69,1,25,'#abc3c4');
  for(let i=0;i<4;i++)r(277+13*([0,2,4,1][i]),71+i*6,9,3,i===2?rust:teal);
  r(0,115,360,43,'#526780');r(0,116,360,5,'#90aeb8');
  // Carpet aisle and pale bars of light from the windows.
  r(0,182,360,124,'#77899b');
  for(let i=0;i<4;i++){
   const y=188+24*i+3*i*i;
   r(0,y,360,1,'#62778b');r(0,y+1,360,1,'#90a1ac')
  }
  for(let j=-4;j<=4;j++)line(180+j*45,186,180+j*88,306,1,'#61778a');
  for(let j=0;j<102;j++)for(const x of [-80,24,128]){
   r(x+j*1.35,204+j,87,1,'#ffda952b');r(x+j*1.35,204+j,6,1,'#ffdd9e20')
  }
  // Desks, cable covers, pedestal drawers, monitor stands and keyboards.
  r(0,135,360,17,'#698594');r(0,135,360,2,'#bfd6d8');
  for(const x of [-17,99,215,331]){
   box(x+3,156,111,47,navy);
   box(x+8,159,29,44,blue,ink,2);
   for(let j=0;j<3;j++){
    r(x+11,162+j*13,23,11,sky);r(x+18,164+j*13,9,2,slate)
   }
   r(x+106,159,4,44,sky);r(x+87,158,3,26,ink);
   box(x,150,117,11,'#cc855f',navy,2);r(x+1,150,115,4,'#ffdaa0');
   r(x+43,155,44,3,navy);r(x+45,155,40,1,blue);
   r(x+91,155,8,3,slate)
  }
  function monitor(x,y,theme){
   r(x+27,y+37,8,13,ink);r(x+29,y+39,4,11,blue);
   r(x+17,y+47,28,4,ink);r(x+19,y+47,24,2,sky);
   box(x,y,62,41,navy,ink,2);r(x+4,y+4,54,30,theme?'#294960':'#c3d6d4');
   r(x+4,y+4,54,5,theme?'#41838b':'#518c91');
   for(let j=0;j<3;j++)r(x+6+j*4,y+5,2,2,[coral,gold,mint][j]);
   r(x+52,y+36,3,1,mint);
   if(theme){
    r(x+4,y+9,13,25,'#24364d');
    for(let i=0;i<5;i++){
     r(x+6,y+11+i*4,7,1,blue);r(x+19+4*(i%2),y+11+i*4,14+(i*11)%18,2,i===1?honey:mint)
    }
   }else{
    for(let j=0;j<4;j++)r(x+7,y+11+j*5,49,1,'#97afb2');
    for(let j=0;j<6;j++)r(x+7+j*9,y+10,1,22,'#97afb2');
    r(x+8,y+12,16,4,teal);r(x+34,y+22,9,4,'#e7a65b')
   }
   r(x+3,y+32,11,11,theme?'#eda591':'#ffdd75');r(x+5,y+35,7,1,shadow);r(x+5,y+38,4,1,shadow)
  }
  monitor(-6,101,0);monitor(111,101,1);monitor(258,101,0);
  for(let i=0;i<4;i++){
   const x=324+i*8,y=119-(i%3)*3;
   box(x,y,9,151-y,[slate,rust,teal,blue][i]);r(x+2,y+5,5,11,cream);r(x+3,144,3,3,ink)
  }
  for(const x of [71,181,231]){
   box(x,137,15,14,sky,navy,2);r(x+2,138,10,2,shadow);r(x+8,141,3,7,paper);
   r(x+5,129,2,10,wood);r(x+9,127,2,11,navy)
  }
  function chair(x,y){
   r(x-24,y-2,49,5,'#17324842');
   for(const d of [-1,1]){
    line(x,y-9,x+19*d,y-4,4,ink);box(x+d*20-3,y-5,6,6,blue);
    box(x+d*20-3,y-39,6,19,navy);r(x+d*21-5,y-39,10,3,ink)
   }
   box(x-4,y-24,9,19,slate,ink,2);box(x-22,y-29,45,10,blue,ink,2);
   box(x-17,y-66,35,39,navy,ink,3);r(x-12,y-62,25,32,slate);
   for(let i=0;i<6;i++)r(x-11,y-59+i*4,23,2,navy);
   box(x-4,y-42,9,20,blue,ink,2);r(x-2,y-39,5,3,sky)
  }
  chair(22,218);chair(148,205);chair(334,218);
  // The near desk remains visible when the laptop has gone in the bag.
  for(let i=0;i<43;i++)r(-3,263+i,133+Math.floor(i*.76),1,i<3?navy:i<6?cream:'#eeb67e');
  r(2,284,86,2,'#c38259');r(11,296,112,2,'#ebb078');
  r(96,285,40,12,wood);r(94,283,40,12,paper);r(94,283,11,12,teal);
  r(109,286,17,2,blue);r(109,290,11,1,blue);r(96,286,6,6,cream);
  box(100,256,22,23,paper,navy,2);box(118,260,11,14,navy,ink,2);
  r(118,263,7,8,honey);r(102,258,16,4,wood);r(104,266,12,4,teal);
  // A waist-high plant at the end of the aisle.
  for(const [x,y] of [[322,242],[354,220],[331,227],[365,236],[333,251],[349,239]]){
   line(350,275,x,y,3,'#24565c');box(x-8,y-7,17,14,'#438a69','#24565c',2);
   r(x-5,y-4,10,3,'#96b964')
  }
  box(329,266,44,41,wood,navy,3);box(326,264,47,11,honey,navy,2);
  r(334,276,6,26,'#d58a57')
 }
 function laptop(c,closed){
  const {box,r}=workerView.draw(c);
  r(5,279,80,10,'#9758457d');box(4,272,81,14,sky,ink,2);
  r(8,283,72,2,slate);r(34,282,20,1,ink);
  for(let j=0;j<3;j++)for(let i=0;i<12;i++)r(i*6+9,273+j*3,5,2,slate);
  const height=Math.round(41-50*closed);
  if(height<1){
   box(8,271,73,11,blue,ink,2);r(41,275,9,3,paper);return
  }
  const y=273-height;
  box(8,y,73,height+2,navy,ink,2);
  if(height<10)return;
  r(12,y+4,65,height-6,'#162c46');r(13,y+4,63,3,teal);
  if(height>=30){
   r(17,y+11,7,16,slate);
   for(let i=0;i<4;i++)r(28,y+11+5*i,i%2?25:38,2,i%2?mint:honey);
   r(21,y+32,48,1,slate)
  }
 }
 function paint(canvas,p,t){
  if(!room||key!==p.city.id){
   room=document.createElement('canvas');room.width=360;room.height=306;
   key=p.city.id;backdrop(room,p.city)
  }
  const c=canvas.getContext('2d'),{r,box,label}=workerView.draw(c),step=p.steps.length;
  c.imageSmoothingEnabled=false;c.drawImage(room,0,0);
  r(44,245,99,6,'#29335059');r(184,250,91,7,'#29335059');r(258,270,53,6,'#29335059');
  if(!step)closingAt=null;
  else if(closingAt===null)closingAt=t;
  const closing=closingAt==null?1:Math.min(1,Math.max(0,(t-closingAt)*3.2));
  drawColleague(c,t,step,p.gift);
  workerView.portrait(c,213,251,2.8,t,-1,step===2,step>0&&closing>=1);
  box(278,159,18,60,blue,ink,3);box(282,170,10,32,teal,ink,1);
  workerView.luggage(c,286,267,2.63,false);
  if(p.gifts)workerView.bundle(c,282,215,2.4,p.gift);
  if(!step||closing<1)laptop(c,step?Math.min(1,closing*1.5):0);
  if(step===2){
   const y=57+Math.round(2*Math.sin(t*5));
   box(92,y,178,42,paper,ink,3);box(100,y+7,30,28,teal,ink,1);
   r(105,y+14,18,11,paper);r(108,y+12,12,2,paper);r(109,y+25,3,3,paper);
   label('老板发来消息',196,y+21,ink,18);
   for(let i=0;i<9;i++)r(211+i,y+41+i,16-i*1.7,1,ink)
  }
 }
 return {paint,reset(){room=null;closingAt=undefined}}
})();
