// All labels share the game's native typeface. Native buttons in #home
// handle touch, focus, accessible names and switching, even in reduced motion.
const frontScene=(()=>{
 const R=Math.round,ink='#182b40',white='#fff9e6',yellow='#ffd271',mint='#84e1bf';
 let backdrop,key;
 function text(c,s,x,y,n,f,align='center'){
  c.font=n+'px Arrival, sans-serif';c.textAlign=align;c.textBaseline='middle';
  c.fillStyle=f;c.fillText(s,x,y)
 }
 function board(c,city,y){
  const r=(x,z,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y+z,w,h)};
  for(const x of [102,251]){
   r(x,-y,7,y,'#2c4154');r(x+1,-y,3,y,'#738998');r(x+1,-y,1,y,'#b3c4c6');
   r(x-2,-6,11,8,'#2a4153');r(x-2,-6,11,2,'#859a9e')
  }
  r(15,3,330,92,'#14283d47');r(14,0,332,92,'#102438');r(16,2,328,86,'#5d7380');
  r(17,4,326,82,ink);r(18,6,324,49,'#1d334a');
  r(18,53,324,1,'#476073');r(18,54,324,1,'#0e2032');
  r(17,86,326,2,'#30495e');
  for(const x of [20,338])for(const z of [8,80])r(x,z,2,2,'#748893');
  text(c,'我一定会赶上这趟车',181,y+28,32,white);
  text(c,city.train,31,y+69,16,yellow,'left');
  text(c,city.name,151,y+69,16,white,'right');
  r(158,69,18,2,white);
  for(let j=0;j<3;j++)for(const d of [-1,1])r(173-j*2,69+(j+1)*d*2,2,2,white);
  text(c,city.dest,183,y+69,16,white,'left');
  r(256,67,5,5,mint);text(c,'正在检票',332,y+69,16,mint,'right')
 }
 function controls(c,h,role,tight,sound){
  const r=(x,y,w,b,f)=>{c.fillStyle=f;c.fillRect(x,y,w,b)};
  for(const x of [8,53]){
   r(x,7,38,38,'#192e44');r(x,44,38,1,'#96acb9');
  }
  const icon=(x,y,rows,f,k=2)=>rows.forEach((s,j)=>{
   for(let i=0;i<s.length;i++)if(s[i]==='#')r(x+i*k,y+j*k,k,k,f)
  });
  icon(16,18,['....#','...##','..###','#####','#####','#####','..###','...##','....#'],white);
  icon(28,18,sound?['...#.','....#','#...#','.#..#','.#..#','.#..#','#...#','....#','...#.']:
    ['.....','.....','#...#','.#.#.','..#..','.#.#.','#...#','.....','.....'],white);
  icon(65,17,['.#####.','##...##','.....##','....##.','...##..','...#...','.......','...#...','...#...'],white);
  // One paper ticket, with a stub, a printed train and an edge barcode.
  const y=h-145,x=53;
  function ticket(z,color){
   r(x+3,z,248,62,color);r(x,z+3,254,56,color);
   for(const a of [z,z+59]){r(x+49,a,8,3,ink);r(x+51,a+(a===z?3:-2),4,2,ink)}
  }
  ticket(y+5,'#101e31');ticket(y+3,'#bf853e');ticket(y,'#ffd174');
  for(let j=8;j<56;j+=6)r(x+52,y+j,2,3,'#916438');
  icon(x+13,y+15,['..##########..','.############.','###........###','##..........##',
    '##..........##','##..........##','##..........##','##############','##############',
    '##..######..##','##############','.############.','...##....##...','..##......##..',
    '.############.','##..........##'],ink);
  const bars='10110011100101010011001101';
  for(let i=0;i<bars.length;i++)if(bars[i]==='1')r(269+i,y+14,1,34,ink);
  text(c,role==='tourist'?'赶末班车':role==='worker'?'返工去':'赶车去',186,y+30,32,ink);
  const z=h-37;
  for(const i of [118,232])r(i,z-9,1,19,'#516979');
  for(const [i,label] of [[64,role==='tourist'?'游客':role==='worker'?'打工人':'大学生'],[175,'换站'],[292,tight?'压线模式':'普通模式']]){
   const mid=i-10;
   text(c,label,mid,z,16,white);
   const swap=['.....#..','......#.','########','........','########','.#......','..#.....'];
   if(i===175)icon(mid+label.length*8+6,z-3,['##....##','.##..##.','..####..','...##...'],'#9cbebf');
   else icon(mid+label.length*8+6,z-6,swap,'#9cbebf')
  }
 }
 function paint(canvas,city,role,t,tight=false,sound=true,loading=false){
  const h=canvas.height,c=canvas.getContext('2d'),v=232+R((h-618)*.4),y=56+R((h-618)*.05);
  const id=[city.id,role,h].join(':');
  if(id!==key){
   backdrop=document.createElement('canvas');backdrop.width=360;backdrop.height=h;
   lounge.build(backdrop,city,role,v);
   springTravel.welcome(backdrop.getContext('2d'),y,v);
   board(backdrop.getContext('2d'),city,y);
   key=id
  }
  c.imageSmoothingEnabled=false;c.drawImage(backdrop,0,0);
  travellers.draw(c,v,h,t,role);
  if(!loading)controls(c,h,role,tight,sound)
 }
 function reset(){key=backdrop=null;commuters.reset();springTravel.reset()}
 return {paint,reset}
})();
