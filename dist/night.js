// A postcard for each departure city. Draw the station-side view once, then
// move the layers past the train window at different speeds.
const cityNight=(()=>{
 const ink='#151e38',deep='#25304e',violet='#504770',blue='#355182',
  lavender='#9591b3',pink='#f5a1a1',red='#bc5151',coral='#f47b5c',
  yellow='#ffbd48',gold='#ffdf86',cream='#fff0c1',paper='#fffbe5',ice='#c9f8ef',
  mint='#75e0bd',teal='#158a78',pine='#196464',navy='#163451';
 const draw=touristView.draw,R=Math.round;
 const themes={
  shanghai:['#141f4d','#404a8b','#e47791','#2e4372',pink],
  beijing:['#182247','#526e94','#fec489','#364164',yellow],
  guangzhou:['#191748','#604586','#ff888e','#383262','#fa7ccb'],
  hangzhou:['#102747','#356c82','#e3c698','#1c4860',mint],
  wuhan:['#19224e','#535083','#ff886b','#363860',yellow],
  zhengzhou:['#1b2451','#465c8d','#da97a4','#273e6a',gold]
 };
 function canvas(w,h,paint){
  const pic=document.createElement('canvas');pic.width=w;pic.height=h;
  const c=pic.getContext('2d');c.imageSmoothingEnabled=false;paint(c);return pic
 }
 function disk(c,x,y,rad,color){
  const {r}=draw(c);
  for(let j=-rad;j<=rad;j++){
   const u=R(Math.sqrt(rad*rad-j*j));r(x-u,y+j,u*2+1,1,color)
  }
 }
 function building(c,id){
  const {r,line,box}=draw(c);
  const lantern=(x,y,n,col)=>{
   disk(c,x,y,n+2,ink);disk(c,x,y,n,col);
   for(let j=-n+2;j<=n-2;j+=4){
    const u=R(Math.sqrt(n*n-j*j));
    r(x-u,y+j,2*u,1,cream);r(x-u+1,y+j+1,2*u-2,1,red)
   }
   for(let i=0;i<3;i++)r(x-n+3+i*6,y-4,2,7,yellow);
   r(x-n+4,y-n+5,6,2,paper)
  };
  function tileRoof(y,w,rise,col){
   for(let j=0;j<=rise;j++){
    const u=R(w*(.16+.84*Math.pow(j/rise,1.52)));
    r(-u,y+j,2*u+1,1,j===rise?ink:col);
    for(let i=-3;i<=3;i++)r(i*u/4,y+j,1,1,j%2?gold:coral)
   }
   r(-w,y+rise-2,w*2+1,3,gold);r(-w+1,y+rise+1,w*2-2,2,red);
   for(const d of [-1,1])line(d*(w-8),y+rise-1,d*(w+2),y+rise-6,2,gold)
  }
  if(id==='shanghai'){
   for(const d of [-1,0,1]){
    line(0,-95,34*d,0,6,ink);line(0,-95,33*d,0,3,pink)
   }
   r(-5,-114,11,101,red);r(-4,-108,3,102,cream);r(0,-108,2,95,coral);
   r(-1,-130,3,30,pink);r(0,-136,1,10,ice);r(-2,-125,5,4,cream);
   lantern(0,-86,10,'#da4080');lantern(0,-33,17,'#fe6d93');
   for(let y=-72;y<=-53;y+=8)r(-5,y,11,3,gold);
   for(let i=0;i<4;i++){r(32+i*3,-62-i*7,4,64+i*7,blue);r(33+i*3,-63-i*7,1,56+i*7,ice)}
   r(53,-62,21,65,navy);r(53,-63,21,3,mint);r(56,-57,16,6,lavender);r(71,-62,3,62,mint)
  }else if(id==='guangzhou'){
   for(let j=0;j<110;j++){
    const u=R(5+11*((j-42)/69)**2);
    r(-u,-110+j,2*u+1,1,deep);
    for(let k=0;k<6;k++){
     const x=Math.sin(j*.051+k*1.05)*u;
     r(x,j-110,2,1,j<26?'#70fff2':j<48?'#b59eff':j<80?'#ff8fd6':'#ffb28e');
     if(j%6===0)r(-u,-110+j,2*u+1,1,ice)
    }
   }
   r(-10,-112,21,5,pink);r(-5,-118,11,7,deep);r(-1,-137,3,20,ice);
   for(let j=0;j<4;j++)r(-2,j*5-134,5,3,red);
   disk(c,0,-138,1,gold)
  }else if(id==='zhengzhou'){
   for(let j=0;j<114;j++){
    const u=R(6+22*Math.sin(Math.PI*(j+10)/130)**.65);
    r(-u,j-114,u*2,1,j%5===0?cream:j%5===1?'#b55339':yellow);
    for(let i=-3;i<=3;i++)r(u*i*.24,j-114,2,1,i<0?'#ab583d':i>0?gold:red)
   }
   r(-11,-115,22,3,cream);r(-10,-117,21,2,yellow);r(0,-126,1,9,pink);
   for(let i=0;i<5;i++){
    box(25+8*i,-25+i*2,12,24-i*2,ice,blue);r(26+i*8,-23+2*i,9,6,deep)
   }
  }else{
   const temple=id==='beijing',lake=id==='hangzhou';
   const count=temple?3:5;
   r(-50,-6,101,6,'#a64945');r(-49,-9,99,4,cream);r(-44,-11,88,3,pink);
   const story=temple?27:lake?18:21;
   for(let i=0;i<count;i++){
    const y=-11-story*i,w=(temple?45:lake?23:35)-i*(temple?6:2);
    box(-w,y-18,2*w,19,red,ink,2);
    for(let u=-w+4;u<w-1;u+=6){
     r(u,y-13,3,10,gold);r(u,y-12,3,6,cream);r(u-2,y-14,1,12,coral)
    }
    if(!lake){r(-7,y-14,15,9,ink);r(-4,y-11,9,2,ice)}
    const rise=temple?18:lake?10:12;
    tileRoof(y-story-4,w+7,rise,temple?'#184885':lake?red:'#af533c')
   }
   const y=-story*count-16;
   r(-2,y-10,4,12,gold);r(-6,y-1,12,3,yellow);disk(c,0,y-10,3,cream);
   if(lake)for(let i=0;i<4;i++){
    const x=42+i*16;disk(c,x,-4,10,pine);disk(c,x+6,-10,7,navy);r(x,-11,2,11,ink)
   }
  }
 }
 let cache;
 function layers(id){
  if(cache?.id===id)return cache;
  const [mid,dusk,haze,far,glint]=themes[id];
  const base=canvas(560,212,c=>{
   const {r}=draw(c),g=c.createLinearGradient(0,0,0,162);
   g.addColorStop(0,mid);g.addColorStop(.63,dusk);g.addColorStop(1,haze);
   r(0,0,560,162,g);
   for(let j=0;j<140;j++){
    const x=(j*107+51)%556,y=(j*53+29)%113;
    r(x,y,j%4?1:2,j%4?1:2,j%3?ice:'#ffdeb6');
    if(j%28===0){r(x-2,y,5,1,cream);r(x,y-2,1,5,cream)}
   }
   disk(c,161,42,30,'#ffe49417');disk(c,161,42,23,'#ffe8ac27');disk(c,161,42,16,cream);
   r(136,47,37,2,'#ffb997');r(146,49,47,1,pink);
   for(let j=0;j<18;j++){
    const x=(j*151+71)%550,y=55+(j*47+12)%57;
    r(x,y,17+j%4*11,2,'#ffc39773');r(x+9,y-3,26,3,'#ffb3bc4f')
   }
   if(id==='hangzhou'||id==='wuhan'){
    for(let x=0;x<560;x+=3){
     const y=R(112+Math.sin(x*.024)*15+Math.sin(x*.066)*6);
     r(x,y,3,160-y,far);r(x,y+15,3,162-y,navy)
    }
   }else for(let i=0;i<53;i++){
    const x=i*11,y=87+(i*i*13+29)%54;
    r(x,y,13,162-y,far);r(x+2,y-5,6,6,far);
    r(x+1,y+1,2,161-y,dusk);r(x+4,y-12,1,11,far);
    for(let j=y+4;j<152;j+=6)r(x+5,j,6,2,(j+i)%3?'#88bad2':pink)
   }
   for(let i=0;i<38;i++){
    const x=i*15-9,y=126+(i*29+23)%24;
    r(x,y,20,162-y,deep);r(x+2,y+2,14,2,i%3?gold:mint);
    for(let k=0;k<3;k++)r(x+3+5*k,y+8,2,5,k?coral:cream)
   }
   r(0,159,560,55,navy);
   for(let j=0;j<18;j++)r(0,161+j*3,560,1,blue);
   for(let j=0;j<330;j++){
    const x=(j*37+41)%560,y=161+(j*19+5)%50;
    r(x,y,(j*7)%11+2,1,j%3?lavender:j%4?glint:gold)
   }
  });
  const tower=canvas(206,160,c=>{c.translate(103,159);building(c,id)});
  return cache={id,base,tower,glint}
 }
 function river(c,id,x,t){
  const {r,box}=draw(c),{base,tower,glint}=layers(id);
  const drift=R(Math.max(-85,Math.min(85,(x-180)*.31)));
  c.drawImage(base,-100+drift,0);c.drawImage(tower,R(x)-103,0);
  for(let j=0;j<15;j++){
   const ripple=R(Math.sin(t*3+j*2)*8);
   r(x-17+j*.8+ripple,160+j*3,35-j*1.8,2,j%3?glint:cream)
  }
  const boat=R((t*12+82)%570-64);
  r(boat,178,51,5,ink);r(boat+5,181,41,5,ink);r(boat+12,168,25,11,cream);
  box(boat+5,172,40,9,deep);r(boat+9,174,31,3,gold);r(boat+20,165,10,4,coral);
  for(let i=0;i<4;i++)r(boat+12+8*i,173,2,6,ink);
  for(let j=0;j<10;j++)r(boat-9*j,184+(j*7)%6,6,1,ice)
 }
 function waterfront(c,id,t){
  const {r,box,line}=draw(c);river(c,id,243,t);
  // Four boards, brass bolts and an old-fashioned street lamp.
  r(0,211,360,95,deep);
  for(let i=0;i<7;i++){
   const y=212+9*i+i*i;
   r(0,y,360,3,ink);r(0,y+3,360,1,blue);
   for(let j=0;j<7;j++){
    const x=(j*71+(i%2)*41-35);
    r(x,y,2,10+i,ink);r(x+8,y+6,21+i*3,2,i%2?blue:violet)
   }
  }
  for(let x=3;x<360;x+=36){
   box(x,172,8,56,blue,ink,2);r(x,174,3,44,lavender)
  }
  r(0,175,360,7,ink);r(0,175,360,2,pink);r(0,195,360,4,ink);
  for(let i=0;i<12;i++){
   r(40-i*7,226+i*6,7+14*i,5,'#ffb44622')
  }
  box(32,47,10,183,navy,ink,2);r(33,50,2,163,yellow);
  box(27,205,20,28,ink);r(27,210,20,3,'#cb7650');
  for(const [rad,k] of [[45,'#ffba3f18'],[34,'#ffe0682b'],[23,'#ffda6254']])disk(c,37,44,rad,k);
  box(23,30,28,36,gold,ink,3);r(28,36,17,26,cream);r(31,35,6,25,paper);
  for(let i=0;i<15;i++)r(37-i,15+i,2*i+1,2,ink);
  r(19,28,36,5,ink);r(21,29,30,2,yellow);r(35,12,4,11,ink);
  r(26,41,23,2,deep);r(37,34,2,29,ink);
  r(65,272,236,10,'#12162fbf');r(90,278,167,6,'#13182d91');
  for(const x of [91,200])box(x,182,12,88,blue,ink,3);
  for(let i=0;i<3;i++){
   box(72,187+16*i,160,17,'#a65549',ink,2);
   r(75,189+16*i,154,3,'#ec9958');r(80,196+16*i,95,2,'#cd6846');
   for(const x of [95,206])r(x,193+16*i,3,3,gold)
  }
  box(67,232,172,14,'#de7349',ink,3);r(70,234,167,3,gold);
  for(const x of [73,224]){box(x,213,10,32,blue);box(x-7,211,23,8,deep);r(x-6,212,20,2,mint)}
  touristView.pack(c,102,230,1.97);
  touristView.portrait(c,161,274,2.77,t,'sit');
  box(261,182,21,66,lavender,ink,3);box(266,194,11,42,blue,ink,2);
  touristView.carry(c,272,273,2.96);
  for(let j=0;j<8;j++){
   const p=(j*21+t*26)%168,x=p*1.6-26,y=110+p+10*Math.sin(p*.14);
   r(x,y,6,3,'#ee9353');r(x+4,y-2,5,3,yellow);r(x+1,y+3,3,2,red)
  }
  for(const x of [2,346]){
   for(let i=0;i<22;i++){
    const u=x+R(Math.sin(i*3)*25),v=299-i*2;
    box(u,v,13,12,pine,navy,2);r(u,v,11,3,i%4?teal:mint)
   }
  }
 }
 function carriage(c,trip,t){
  const {r,box,label,line}=draw(c);
  const city=trip.city,info=trip.info,phase=trip.phase;
  const shot=phase==='photo'||trip.shot!=null,asleep=phase==='ring'||phase==='nap';
  const x=shot?trip.shot??trip.subject:250+R(72*Math.cos(t*2.7));
  r(0,0,360,306,deep);
  box(4,4,352,229,'#517184',ink,4);
  c.save();c.beginPath();c.rect(13,11,334,208);c.clip();c.translate(0,7);
  river(c,city.id,x,trip.capturedAt??t);
  for(const u of [25,172,295]){
   line(u,0,u-57,209,8,'#ceffff12');line(u+11,0,u-46,209,3,'#ceffff18')
  }
  if(!shot){
   const pole=R((t*450)%620-150);
   r(pole,0,13,212,deep);r(pole+4,0,4,212,blue)
  }
  c.restore();
  r(14,218,332,4,lavender);
  box(0,232,360,78,blue,ink,3);
  for(let i=0;i<6;i++){
   const xx=i*66-16;box(xx,234,64,61,'#5097a3',navy,2);
   r(xx+4,236,56,4,'#87d9d4');r(xx+3,276,58,4,navy);
   r(xx+3,280,58,3,ice);r(xx+3,288,58,4,pine)
  }
  r(0,294,360,13,'#483e5f');r(0,300,360,2,ink);
  if(shot){
   const hit=phase==='photo'?trip.inFrame:trip.photo;
   const stroke=hit?mint:paper;
   for(const d of [-1,1])for(const e of [-1,1]){
    const xx=180+d*54,yy=111+e*85;
    line(xx,yy,xx-d*20,yy,5,ink);line(xx,yy,xx,yy-e*19,5,ink);
    line(xx,yy,xx-d*20,yy,3,stroke);line(xx,yy,xx,yy-e*19,3,stroke)
   }
   if(phase==='photo'){
    box(86,222,188,43,hit?mint:ink,ink,3);
    label(hit?'就是现在！':'等地标进框',180,243,hit?ink:paper,21);
    r(31,278,298,9,ink);r(33,280,R(294*(1-trip.age/4.4)),5,hit?mint:gold)
   }else{
    box(61,225,238,54,ink,hit?gold:lavender,3);
    label(hit?info.view+' · 已拍到':'错过了最佳角度',180,252,hit?gold:paper,20);
    if(trip.age<.15)r(0,0,360,306,'#fff7dd9c')
   }
   return
  }
  for(const xx of [40,317]){
   box(xx,0,8,255,lavender,ink,2);r(xx+2,0,2,250,ice)
  }
  for(const xx of [85,251]){
   box(xx,0,7,32,pine);box(xx-11,28,29,25,mint,ink,3);
   box(xx-5,33,16,14,deep,ink,2)
  }
  box(68,111,225,46,ink,blue,3);
  const text=phase==='missed'?'已驶离 · '+info.station:asleep?phase==='ring'?'闹钟响了！':'开往 '+info.station:'到站 · '+info.station;
  label(text,180,134,phase==='missed'?pink:mint,20);
  box(255,195,19,74,lavender,ink,3);box(260,207,9,48,deep);
  touristView.carry(c,265,292,2.34);
  touristView.pack(c,105,275,2);
  touristView.portrait(c,176,292,2.67,t,asleep?'sleep':'sit');
  if(asleep){
   for(let j=0;j<3;j++){
    const u=(t*12+j*13)%39;
    label('z',218+u*.44,203-u,cream,12+u*.3)
   }
  }
  if(phase==='ring'){
   const q=trip.age/trip.ringing;
   box(87,33,186,61,ink,gold,3);label('提前 '+trip.alarm+' 站 · 叫醒',180,55,paper,18);
   r(101,73,158,9,blue);r(101,73,158*(1-q),9,q>.67?coral:gold);
   for(const d of [-1,1]){
    const dx=d*(105+R(3*Math.sin(t*35)));
    for(let i=-1;i<=1;i++)line(180+dx,58+11*i,180+dx+d*10,58+17*i,3,gold)
   }
  }
 }
 function paint(pic,trip,t){
  const c=pic.getContext('2d',{alpha:false});
  c.imageSmoothingEnabled=false;
  if(trip.phase==='bench'||trip.phase==='alarm')waterfront(c,trip.city.id,t);
  else carriage(c,trip,t)
 }
 function poster(pic,city,t){
  const c=pic.getContext('2d',{alpha:false}),{r,box}=draw(c);
  c.imageSmoothingEnabled=false;
  river(c,city.id,278,t);
  for(let x=0;x<360;x+=28)box(x,159,7,51,blue);
  r(0,162,360,6,ink);r(0,162,360,2,gold);r(0,189,360,3,ink);
  r(0,211,360,25,deep);r(0,212,360,2,lavender);r(0,225,360,2,ink);
  r(123,221,103,7,ink);touristView.portrait(c,161,223,1.78,t,'stand');
  box(193,170,15,37,lavender,ink,2);box(197,175,7,27,deep);
  touristView.carry(c,201,222,1.73)
 }
 // Roof glazing looks onto the same city as the train's window, with
 // distant lit blocks on the lower panes and a dark blue sky above.
 function panes(c,id,top,bottom,delta){
  const {base}=layers(id);
  const x=R(Math.min(178,Math.max(3,110-delta*.24)));
  // Keep the moon circular even on the very shallow panes seen from
  // the far end of the hall. A lower crop still catches the city lights.
  const span=R(bottom)-R(top)+1;
  if(span<=0)return;
  const band=Math.min(154,span);
  c.drawImage(base,x,154-band,360,band,0,R(top),360,span);
  if(span<95){
   const mx=R(161-x),my=R(top+span*.22);
   disk(c,mx,my,8,'#ffe49438');disk(c,mx,my,5,cream)
  }
 }
 return {paint,poster,river,panes,reset(){cache=null}}
})();
