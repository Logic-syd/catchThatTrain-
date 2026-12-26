// Fixed 360 × 306 stage, with a warm entryway and a slice of the selected
// city's skyline. Only the hands, food, steam and the two people animate.
const doorway=(()=>{
 const ink='#242841',deep='#47364d',plum='#75495b',wood='#99554d',cedar='#c67653',
  toast='#e49a5e',tan='#ffc779',sun='#ffe396',cream='#fff0c1',paper='#ffffdc',
  ivy='#24514c',leaf='#438559',lime='#9baa50',skin='#ffcf91',pink='#ed8464',
  red='#bd3d3d',ruby='#933e50',slate='#455075',blue='#718ba2',mid='#25636b';
 let room,key;
 function staticRoom(canvas,city){
  const c=canvas.getContext('2d'),{r,box,line,label}=workerView.draw(c);
  function polygon(fill,...p){
   c.fillStyle=fill;c.beginPath();c.moveTo(p[0],p[1]);
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
   c.closePath();c.fill()
  }
  r(0,0,360,306,tan);r(0,0,360,9,wood);r(0,9,360,4,toast);r(0,13,360,2,cream);
  r(0,0,18,200,cedar);r(152,15,68,185,'#f4af70');
  r(18,23,130,154,cream);r(0,171,360,34,toast);r(0,197,360,6,deep);
  // Sunlit window, distant apartment blocks, cables and a wall calendar.
  box(15,21,138,149,wood,deep,3);box(22,28,124,134,cream,toast,3);
  const sunset=['#7480ae','#919ac4','#bbacc4','#eead9a','#ffbd88','#ffd886','#ffe7a2'];
  for(let i=0;i<7;i++)r(26,32+18*i,116,18,sunset[i]);
  r(74,76,29,39,'#fff2a5');r(69,81,39,29,'#fff2a5');r(65,88,47,15,'#fff2a5');
  for(const [x,y,w] of [[47,65,41],[70,72,22],[96,53,42],[90,89,36],[32,99,29]]){
   r(x,y,w,2,'#ffe9b0');r(x+6,y-2,w*.5,2,'#ffe9b0')
  }
  for(let i=0;i<10;i++){
   const x=26+12*i,y=100+(i*29+city.id.length*13)%31;
   r(x,y,12,154-y,'#926379');r(x,y,3,155-y,'#cf8174');r(x+4,y-5,5,5,'#926379');
   for(let j=0;j<4;j++)r(x+6,y+4+j*6,4,3,j%3?tan:plum)
  }
  for(const x of [22,85,138]){r(x,29,5,129,wood);r(x,29,2,129,cream)}
  r(19,111,125,4,wood);r(20,111,123,1,cream);r(10,156,146,11,deep);
  r(9,154,146,7,tan);r(9,154,146,2,paper);
  for(const x of [17,125]){
   const d=x===17?1:-1;
   for(let i=0;i<32;i++){
    const width=23-Math.floor(10*Math.sin(i*.077));
    r(x+(d<0?22-width:0),24+i*4,width,5,'#c75848');
    r(x+(d<0?21-width:width-4),24+i*4,4,5,'#fa9163');
    r(x+(d<0?17-width*.43:width*.38),24+i*4,3,5,'#8e4050')
   }
   box(x-1,96,23,9,sun,wood,2)
  }
  r(8,19,147,6,deep);r(8,19,147,2,tan);
  line(169,40,186,23,2,deep);line(203,40,186,23,2,deep);
  box(161,39,50,59,cream,wood,2);r(163,41,46,16,red);
  label('今天',186,49,paper,12);label('回家',186,69,red,18);label('过年',186,87,wood,14);
  for(const x of [170,196])r(x,36,5,9,deep);
  r(158,107,55,3,cream);box(186,134,23,27,cream,cedar,2);box(190,138,15,17,tan,wood,1);
  // Recessed green door and brass lock.
  box(218,12,129,196,wood,deep,4);box(225,17,115,187,ink,toast,2);
  box(231,23,104,181,ivy,ink,3);r(236,28,94,164,mid);r(238,30,3,162,'#52958c');
  for(const [y,h] of [[34,86],[127,58]]){
   box(244,y,76,h,'#4e8d86',ivy,3);box(249,y+4,66,h-10,mid,'#28525c',3)
  }
  box(307,104,13,35,slate);box(294,110,24,7,tan,deep);r(296,111,17,2,cream);r(312,126,3,6,ink);
  for(let i=-23;i<=23;i++){
   r(281-(23-Math.abs(i)),77+i,2*(23-Math.abs(i))+1,1,ruby);
   if(Math.abs(i)<20)r(281-(20-Math.abs(i)),75+i,2*(20-Math.abs(i))+1,1,red)
  }
  label('福',282,76,sun,22);
  box(335,74,32,104,wood,deep,2);r(341,83,19,4,tan);
  for(let i=0;i<3;i++){r(339,90+i*25,22,18,cedar);r(347,96+i*25,8,4,deep)}
  // Boards use a single perspective and alternating grain.
  r(0,204,360,102,'#c47755');
  for(let j=0;j<6;j++){
   const y=204+j*15+j*j/2;
   r(0,y,360,2,wood);r(0,y+2,360,2,toast);
   for(let i=0;i<6;i++){
    const x=i*82+(j%2?7:-28)-j*3;
    r(x,y,2,15+j,wood);r(x+17,y+7,36,2,'#d7895c');r(x+8,y+12,32,1,wood)
   }
  }
  polygon('#ffdc8170',20,164,138,164,314,306,119,306);
  polygon('#ffefac69',26,165,52,165,182,306,126,306);
  polygon('#ffc77975',102,165,123,165,312,306,277,306);
  // Woven doormat, shoes and a sideboard with a thermos.
  for(let j=0;j<59;j++){
   const x=Math.floor(98-j*.8),width=315-x;
   r(x,218+j,width,1,j<3||j>55?deep:j<6||j>51?sun:j<10||j>47?red:j%3===0?cedar:wood)
  }
  for(let i=0;i<10;i++)r(73+i*25,277,14,4,cream);
  for(const x of [320,337]){
   box(x,217,14,24,'#8b9faf',deep,2);r(x+3,221,8,6,cream);r(x+3,231,8,5,slate)
  }
  r(0,158,56,66,deep);r(0,163,53,55,cedar);r(0,174,48,35,wood);
  r(0,162,58,4,toast);r(0,152,59,10,deep);r(0,151,59,6,tan);
  box(16,123,18,30,red,deep,2);r(19,127,4,21,pink);box(15,120,21,9,cream,deep,2);
  box(38,138,15,15,paper,wood,2);r(38,141,15,2,mid);
  plant(12,237,1.3);plant(116,155,.53);
  function plant(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k);
   for(const [u,v] of [[-21,-34],[6,-53],[21,-43],[18,-29],[-8,-47],[1,-28]]){
    line(0,-10,u,v,3,ivy);box(u-7,v-9,15,16,ivy,ivy);box(u-6,v-8,11,12,leaf,leaf);
    r(u-5,v-8,6,4,lime)
   }
   box(-14,-18,28,19,wood,deep,2);box(-16,-23,32,9,cedar,deep,2);
   r(-11,-14,8,11,toast);r(-12,-21,23,2,sun);
   c.restore()
  }
  // Paper sacks and fruit just inside the front door.
  r(0,290,96,10,'#69435488');box(-8,264,75,27,wood,deep,2);
  for(const x of [2,17,31,44]){box(x,254+(x%5),18,18,'#ed6a3e',wood);r(x+2,257,8,4,'#ffd052');r(x+5,250,6,5,ivy)}
  box(-4,265,76,11,toast,deep,2);
  for(let i=0;i<6;i++)r(i*11,277,6,12,cedar);
  box(318,259,53,54,'#eda965',deep,2);r(326,269,29,19,cream);r(336,259,9,47,cedar);
  for(let i=0;i<4;i++){r(319+i*10,247-i*4,6,13+i*4,leaf);r(320+i*10,242-i*4,10,10,lime)}
 }
 function roommate(c,t,step,gift){
  const {r,box,line}=workerView.draw(c);
  const jade='#278881',mint='#65b8a2',teal='#215462',chestnut='#85464a';
  c.save();c.translate(88,247);c.scale(2.68,2.68);
  for(const d of [-1,1]){
   box(5*d-3,-15,7,15,slate);r(5*d-2,-10,2,6,blue);
   r(5*d-2,-5,5,2,cream);box(5*d-4,-3,11,4,toast);r(5*d,-2,5,1,sun)
  }
  const bob=Math.round(Math.sin(t*3)*.65);
  c.translate(0,bob);
  // Loose sweatshirt with a folded hood, drawstrings and a pouch pocket.
  box(-10,-30,21,19,teal);r(-8,-28,17,14,jade);r(-8,-14,17,1,mint);
  box(-13,-31,12,10,teal);r(-12,-30,9,5,jade);r(-11,-30,5,2,mint);
  line(-7,-28,1,-24,3,teal);line(-7,-28,1,-24,1,mint);
  for(const x of [0,5]){r(x,-25,1,5,cream);r(x,-20,1,1,teal)}
  r(-3,-18,10,1,mint);line(-5,-15,-3,-18,1,teal);line(7,-18,9,-15,1,teal);
  box(-14,-26,8,14,teal);r(-13,-25,5,10,jade);r(-13,-24,2,7,mint);
  box(-13,-14,6,5,skin);r(-12,-13,4,1,pink);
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
  const lift=step===2?Math.round(Math.sin(t*5)*3):0;
  line(10,-24,15,-18,7,ink);line(10,-24,15,-18,5,jade);
  line(14,-18,19,-22+lift,6,ink);line(14,-18,19,-22+lift,4,jade);
  line(13,-19,17,-22+lift,1,mint);
  box(17,-25+lift,6,6,skin,deep);
  if(step===0)workerView.bundle(c,23,-12+Math.round(1.2*Math.sin(t*3)),1.12,gift);
  if(step===1){
   box(13,-26,18,5,paper,deep);box(15,-24,14,5,'#89bad0',deep);
   r(16,-26,12,3,cream);box(18,-30,8,5,paper,wood);r(17,-28,10,3,paper);
   r(20,-29,1,2,tan);r(23,-29,1,2,tan);
   for(let j=0;j<3;j++){
    const p=(j*4+t*8)%12;
    r(17+j*4+Math.sin(p*.6),-34-p,1,4,'#ffffe4cf')
   }
  }
  c.restore()
 }
 function paint(canvas,p,t){
  if(!room||key!==p.city.id){
   room=document.createElement('canvas');room.width=360;room.height=306;
   key=p.city.id;staticRoom(room,p.city)
  }
  const c=canvas.getContext('2d'),{r,box,label}=workerView.draw(c),step=p.steps.length;
  c.imageSmoothingEnabled=false;c.drawImage(room,0,0);
  for(let i=0;i<13;i++)r(50+(i*47+t*5)%126,50+(i*31+t*3)%156,2,2,'#fffaaf');
  r(44,245,99,6,'#6f3b4ba8');r(184,250,91,7,'#653c4abf');r(258,270,53,6,'#693a4ba8');
  roommate(c,t,step,p.gift);
  workerView.portrait(c,213,251,2.8,t,-1,step===2);
  box(278,159,18,60,blue,ink,3);box(282,170,10,32,mid,ink,1);
  workerView.luggage(c,286,267,2.63,false);
  if(p.gifts)workerView.bundle(c,282,215,2.4,p.gift);
  if(step===2){
   const y=62+Math.round(2*Math.sin(t*5));
   box(92,y,178,42,cream,deep,3);box(100,y+7,30,28,mid,ink,1);
   r(105,y+14,18,11,paper);r(108,y+12,12,2,paper);r(109,y+25,3,3,paper);
   label('老板发来消息',196,y+21,deep,18);
   for(let i=0;i<9;i++)r(211+i,y+41+i,16-i*1.7,1,deep)
  }
 }
 return {paint,reset(){room=null}}
})();
