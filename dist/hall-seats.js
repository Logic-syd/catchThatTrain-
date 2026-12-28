// Fixed rows in the departure hall. The near armrest is the local origin,
// so the row can be reflected for either aisle without moving its footpoint.
const drawHallSeats=(()=>{
 const cache=[];
 const ink='#212c45',navy='#334864',steel='#5b7890',blue='#89a8ba',
  pale='#c6dcdf',cream='#fff4d2',hair='#342f46',skin='#ffce9d',coral='#e18a65';
 const coats=[
  ['#453f73','#8075c2','#c0afe3'],['#9e444d','#e57458','#ffa776'],
  ['#174964','#327faa','#81c9e2'],['#775144','#d68c3c','#ffd370'],
  ['#365f63','#5fa89a','#a7d8bd'],['#685465','#d2939c','#ffccae']
 ];
 // A negative seat index is an empty chair or someone's daypack.
 const rows=[[0,-2,2],[-1,3,5],[2,1,-1],[-2,4,0],[5,-1,-2],[3,0,4]];
 function paint(g,id){
  function r(x,y,w,h,t){g.fillStyle=t;g.fillRect(x,y,w,h)}
  function b(x,y,w,h,t,d=2){
   r(x,y+d,w,h-2*d,t);
   for(let j=0;j<d;j++){
    r(x+d-j,y+j,w-2*(d-j),1,t);r(x+d-j,y+h-j-1,w-2*(d-j),1,t)
   }
  }
  // Twin silver supports, padded backs and the steel bar below the seats.
  b(1,-6,139,9,'#26335438',4);b(5,-5,130,6,'#28334d4d');
  for(const x of [13,111]){
   r(x,-17,9,14,ink);r(x+2,-15,5,11,steel);r(x+2,-12,2,8,pale);
   b(x-6,-6,21,6,ink);r(x-4,-5,17,2,blue);r(x-2,-5,7,1,cream)
  }
  r(4,-22,127,7,ink);r(5,-20,125,2,steel);
  for(const x of [4,47,90]){
   b(x,-48,41,31,ink,4);b(x+2,-46,37,27,blue,3);
   r(x+5,-46,31,2,cream);r(x+2,-43,2,15,pale);
   b(x+5,-44,31,23,navy,3);b(x+6,-43,29,21,'#456990');
   r(x+8,-42,25,2,'#648bad');r(x+8,-31,25,1,'#36516f');
   b(x,-26,41,10,ink);b(x+2,-25,37,7,steel);
   r(x+3,-25,34,2,blue);r(x+2,-20,36,2,pale);r(x+3,-20,13,1,cream);
   r(x+5,-18,32,1,navy)
  }
  for(const x of [0,43,86,129]){
   r(x+1,-30,6,10,ink);r(x+3,-30,2,8,blue);
   b(x,-33,8,6,ink);r(x+1,-32,6,2,pale);r(x+1,-32,3,2,cream)
  }
  function passenger(x,v){
   const [shade,cloth,light]=coats[v],long=v===0||v===5;
   // Feet touch the same floor as the passing travellers.
   b(x-16,-4,33,6,'#24334858');
   for(const j of [-1,1]){
    const a=x+7*j;
    b(a-6,-24,12,22,ink);b(a-4,-21,8,14,navy);
    r(a-3,-20,5,4,steel);r(a-4,-9,8,3,blue);
    b(a-6,-8,13,8,ink);r(a-4,-6,9,4,cream);r(a-3,-6,5,2,cloth)
   }
   b(x-16,-41,32,21,ink,4);b(x-14,-39,28,17,shade,3);
   b(x-10,-37,20,13,cloth);r(x-13,-37,4,9,light);
   r(x-1,-33,2,9,shade);
   // Cropped hair, tied hair or a two-tone wool hat.
   if(long)b(x-16,-58,32,25,hair,5);
   const dark=v===1?'#704247':v===4?'#5c5967':hair;
   b(x-15,-62,30,27,ink,6);b(x-13,-61,26,24,dark,5);
   b(x-11,-52,22,16,coral,3);b(x-10,-52,20,14,skin,3);
   r(x-11,-54,8,6,dark);r(x-4,-54,8,3,dark);
   r(x+7,-54,5,7,dark);r(x-11,-58,14,2,'#766375');
   for(const j of [-6,4]){
    r(x+j,-45,3,v===1?2:4,ink);r(x+j-2,-41,3,2,'#f3997b')
   }
   if(v===2||v===3){
    b(x-15,-65,30,12,ink,5);b(x-13,-63,26,9,cloth,4);
    b(x-16,-57,32,6,ink);r(x-14,-56,28,3,light);r(x-11,-61,9,2,light)
   }
   if(v===4){
    for(const j of [-10,1]){
     b(x+j,-48,10,8,ink);r(x+j+2,-46,6,4,blue);r(x+j+3,-46,3,2,cream)
    }
    r(x,-46,2,2,ink)
   }
   if(v===1||v===4){
    // Paper folded over a knee.
    b(x-11,-33,22,13,navy);r(x-9,-32,18,10,cream);
    r(x-8,-30,6,3,cloth);r(x+2,-30,6,1,steel);r(x+2,-27,6,1,steel)
   }else{
    b(x-6,-37,12,17,ink);r(x-4,-35,8,12,'#567e9b');
    r(x-3,-34,3,3,ink);r(x-3,-34,1,1,cream);r(x+2,-34,2,9,blue)
   }
   for(const j of [-1,1]){
    const a=x+j*(v===1||v===4?11:7);
    b(a-5,-31,10,9,ink);b(a-3,-30,6,6,skin)
   }
  }
  function pack(x){
   b(x-7,-50,14,10,ink);r(x-4,-47,8,4,blue);
   b(x-14,-45,28,26,ink,5);b(x-12,-43,24,22,'#cd5746',4);
   r(x-9,-42,17,3,'#ffb25f');b(x-10,-34,20,12,'#843b48');
   b(x-9,-32,18,9,'#f88a4e');r(x-5,-30,10,3,cream)
  }
  rows[id].forEach((v,i)=>{
   const x=24+i*43;
   if(v===-2)pack(x);
   else if(v>=0)passenger(x,v)
  });
  // Telescoping luggage handle and coloured hard shell.
  if(id!==2&&id!==4){
   const x=137,[shade,body,light]=coats[(id+3)%6];
   b(x,-4,28,6,'#24334840');b(x+4,-55,17,5,ink);
   for(const d of [4,17]){
    r(x+d,-51,4,19,ink);r(x+d+1,-51,2,18,pale);b(x+d,-7,5,7,ink)
   }
   b(x,-37,25,33,ink,4);b(x+2,-35,21,29,body,3);
   r(x+4,-34,16,2,light);r(x+2,-32,2,23,light);
   for(const d of [7,12,17]){r(x+d,-30,2,21,shade);r(x+d+2,-30,1,20,light)}
   r(x+14,-26,7,6,cream);r(x+15,-24,5,2,'#db6851')
  }
  // Late light through the mullions, clipped to the silhouettes.
  g.globalCompositeOperation='source-atop';
  for(let i=0;i<152;i++){
   const y=-13-Math.floor((i+id*8)*.26);
   r(i,y,1,8,'#ffe29423');r(i,y+10,1,2,'#ffe59425')
  }
 }
 return function drawHallSeats(c,side,variant){
  const id=((variant%6)+6)%6;
  if(!cache[id]){
   const sheet=document.createElement('canvas');
   sheet.width=165;sheet.height=79;
   const g=sheet.getContext('2d');g.translate(0,76);paint(g,id);
   cache[id]=sheet
  }
  c.save();c.imageSmoothingEnabled=false;c.scale(side,1);c.drawImage(cache[id],0,-76);c.restore()
 }
})();
