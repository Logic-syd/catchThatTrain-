// The same tiny landmarks appear on the buttons and above the tracks.
// All coordinates are integer pixels on a 44 × 48 grid.
const departureArt=(()=>{
 const ink='#213051',paper='#fff8d8',gold='#ffd25d',red='#da5148',blue='#397daa',mint='#84d9cc';
 const skies={
  shanghai:['#69bddd','#ffdc9b','#a0cdd3','#5387a2'],
  beijing:['#ee8071','#ffdfab','#dc8784','#905773'],
  guangzhou:['#228eb0','#a4efcf','#70bec0','#397da2'],
  hangzhou:['#66b2d8','#fff3b6','#87c9b8','#3a9294'],
  wuhan:['#6868bb','#ffb9ad','#b595be','#675f9c'],
  zhengzhou:['#ee9255','#ffe49d','#cf8c72','#96596a']
 };
 const round=Math.round;
 function helpers(c){
  function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function dot(x,y,r,k){
   for(let j=-r;j<=r;j++){
    const d=round(Math.sqrt(r*r-j*j));
    rect(x-d,y+j,2*d+1,1,k)
   }
  }
  function line(x,y,a,b,k,w=1){
   const n=Math.max(Math.abs(a-x),Math.abs(b-y));
   for(let i=0;i<=n;i++)rect(x+round(i*(a-x)/n),y+round(i*(b-y)/n),w,w,k)
  }
  return {rect,dot,line}
 }
 function landmark(c,id){
  const {rect:r,dot,line}=helpers(c);
  function roof(x,y,d,k){
   for(let i=0;i<5;i++){
    const width=d-Math.floor((d-2)*i/4);
    r(x-width,y-i,width*2+1,2,ink);r(x-width+1,y-i,width*2-1,1,k);
    if(i>0)r(x-width+1,y-i,2,1,mint)
   }
   r(x-d,y,d*2+1,1,gold)
  }
  if(id==='shanghai'){
   for(const s of [-1,1]){
    line(21,27,21+s*10,44,ink,3);line(22,27,22+s*10,44,paper);
   }
   r(21,2,2,41,ink);r(22,4,1,39,paper);
   for(const [y,d] of [[13,4],[28,7]]){
    dot(22,y,d+1,ink);dot(22,y,d,red);r(22-d,y,2*d+1,1,'#ffb376');r(20,y-2,2,1,paper)
   }
   r(21,1,2,3,red);r(19,7,6,2,gold)
  }else if(id==='beijing'){
   r(21,6,3,12,ink);dot(22,6,2,gold);
   for(let i=0;i<3;i++){
    const y=15+i*8,d=9+i*4;
    r(25-d,y,2*d-5,11,ink);r(26-d,y+1,2*d-7,10,red);
    for(let x=28-d;x<19+d;x+=4)r(x,y+3,2,8,gold);
    roof(22,y,d,blue)
   }
   r(19,35,7,8,ink);r(7,42,31,2,ink);r(4,44,37,2,paper)
  }else if(id==='guangzhou'){
   r(21,1,2,10,ink);r(22,2,1,9,paper);
   for(let i=0;i<=34;i++){
    const d=3+round((i-14)**2/55);
    r(22-d,10+i,2*d+1,1,ink);r(23-d,10+i,2*d-1,1,blue);
    r(24-d,10+i,2,1,paper);r(20+d,10+i,2,1,'#ffa69a');
    if(i%3===0)r(23-d,10+i,2*d-1,1,mint)
   }
   line(17,12,27,43,gold);line(27,12,17,43,paper);
   r(14,9,17,4,ink);r(15,10,15,2,gold);r(9,43,27,2,paper)
  }else if(id==='hangzhou'){
   r(21,2,2,10,ink);r(22,2,1,5,gold);
   for(let i=0;i<5;i++){
    const y=12+i*7,d=7+i;
    r(25-d,y,2*d-5,7,ink);r(26-d,y+1,2*d-7,5,'#bc5d39');
    for(let x=27-d;x<19+d;x+=3)r(x,y+2,1,4,gold);
    roof(22,y,d,'#197372')
   }
  }else if(id==='wuhan'){
   // The double deck bridge and two cranes.
   for(const [x,y,d] of [[16,13,9],[30,7,5]]){
    for(const s of [-1,1]){
     line(x,y,x+d*s,y-4,paper,2);line(x+d*s,y-4,x+(d+3)*s,y-2,paper)
    }
   }
   for(const x of [10,33]){
    r(x-2,18,5,26,ink);r(x-1,19,3,24,'#c7bbe4');r(x,18,1,9,paper);
    for(const s of [-1,1]){
     line(x,19,x+11*s,30,gold,2);line(x,23,x+7*s,30,paper)
    }
   }
   r(1,30,42,7,ink);r(2,31,40,1,paper);r(2,35,40,1,gold);
   for(let i=4;i<42;i+=5)r(i,32,1,3,mint);
   r(17,40,12,1,paper)
  }else{
   // Erqi twin clock towers.
   for(const x of [14,29]){
    r(x,2,1,10,ink);dot(x,5,2,red);
    r(x-7,13,15,32,ink);r(x-6,13,13,31,'#af5244');
    roof(x,13,9,'#74454a');dot(x,19,4,ink);dot(x,19,3,paper);
    r(x,17,1,3,ink);r(x,19,2,1,ink);
    for(let y=24;y<45;y+=5){
     r(x-7,y,15,1,gold);
     for(let j=-5;j<6;j+=4)r(x+j,y+1,2,3,ink)
    }
   }
  }
 }
 function icon(canvas,id){
  const c=canvas.getContext?.('2d');if(!c)return;
  const [sky,haze,far,near]=skies[id],{rect:r,dot}=helpers(c);
  r(1,4,42,41,ink);r(4,2,36,45,ink);
  r(3,5,38,38,sky);r(5,4,34,41,sky);r(3,20,38,22,haze);
  dot(32,16,6,paper);r(4,15,9,2,paper);r(7,13,4,2,paper);
  for(let i=0;i<7;i++){
   const h=7+(i*7)%11;
   r(3+5*i,43-h,8,h,far);r(3+5*i,48-h,6,h-5,near)
  }
  r(3,38,38,6,blue);r(5,40,9,1,mint);r(30,42,8,1,paper);
  landmark(c,id)
 }
 function skyline(id){
  const canvas=document.createElement('canvas');canvas.width=360;canvas.height=122;
  const c=canvas.getContext('2d'),[sky,haze,far,near]=skies[id],{rect:r,dot}=helpers(c);
  r(0,0,360,122,sky);
  for(let y=0;y<122;y+=7){c.globalAlpha=y/122;r(0,y,360,7,haze)}
  c.globalAlpha=1;
  dot(110,86,20,paper);r(92,92,42,2,haze);r(93,98,36,2,haze);
  for(const [x,y,w] of [[6,35,51],[114,66,73],[264,32,54],[323,77,32]]){
   r(x,y,w,3,paper);r(x+8,y-4,w-16,4,paper);r(x+12,y-8,11,4,paper);
   r(x+11,y+6,w-13,1,paper)
  }
  for(let i=0;i<2;i++){
   const color=i?near:far;
   if(id==='hangzhou'){
    for(let x=0;x<360;x+=3){
     const y=round(89+i*17+10*Math.sin(x/22+i)+5*Math.sin(x/11+i));
     r(x,y,3,122-y,color)
    }
   }else{
    for(let x=-3;x<360;x+=13+i*5){
     const y=69+i*18+(x*x+id.length*7+260)%28;
     r(x,y,16,122-y,color);r(x+2,y-3,6,4,color);r(x+13,y,2,122-y,haze);
     for(let j=y+3;j<112;j+=5)for(let k=2;k<13;k+=4)
      r(x+k,j,2,2,(x+j+k)%5?sky:paper)
    }
   }
  }
  r(0,114,360,8,blue);
  for(let i=0;i<31;i++)r((i*73)%360,114+i%7,3+i%9,1,i%3?mint:haze);
  c.save();c.translate(237,31);c.scale(2,2);landmark(c,id);c.restore();
  return canvas
 }
 let last,layer;
 function poster(canvas,city,seconds,worker){
  art.scene(canvas,seconds,null,null,city,worker);
  if(city.id==='shanghai')return;
  if(last!==city.id){layer=skyline(city.id);last=city.id}
  const c=canvas.getContext('2d');
  c.drawImage(layer,0,0)
 }
 return {icon,poster}
})();
function drawDeparturePoster(canvas,city,seconds,worker){departureArt.poster(canvas,city,seconds,worker)}
function paintDepartures(city,cleared=new Set(),gifts=null){
 const el=id=>document.getElementById(id);
 el('ticketOrigin').textContent=el('phoneOrigin').textContent=city.name;
 el('ticketDest').textContent=el('phoneDest').textContent=city.dest;
 el('ticketTrain').textContent=city.train;
 el('learnedStation').textContent=city.name+'站';
 if(city.hint)el('introText').textContent=city.hint;
 const cities=Object.values(CITIES);
 el('stationCount').textContent='已赶上 '+cleared.size+' / '+cities.length;
 for(const {id,name,title} of cities){
  const button=el('station-'+id),done=cleared.has(id);
  button.setAttribute('aria-pressed',String(city.id===id));
  const gifted=gifts?.has(id)||false;
  button.setAttribute('aria-label',name+'站，'+title+(done?'，已赶上':'')+(gifted?'，已带特产上车':''));
  button.classList.toggle('gifted',gifted);
  button.classList.toggle('cleared',done);
  el('trait-'+id).textContent=title;
  departureArt.icon(el('icon-'+id),id)
 }
}
