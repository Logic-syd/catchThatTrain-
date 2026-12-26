// Side view for the title. Each leg goes through reach, contact, push-off,
// and recovery, half a stride apart. The head and bags follow the hips.
const frontRunner=(()=>{
 const ink='#161f39',navy='#253354',denim='#3e507b',blue='#6487ad',white='#fffae5',ice='#c9ece8',
  peach='#ffce98',shade='#e58359',blush='#fe8a6c',yellow='#ffbd30',lemon='#ffe978',amber='#e77322',
  red='#d33d39',coral='#f9613a',green='#138c7c',teal='#185569',mint='#27c396',foam='#8af0bf';
 const R=Math.round;
 // knee, ankle, shoe angle (degrees clockwise from contact)
 const stride=[
  [60,65,68,77,-28],[60,68,67,81,-16],[56,72,61,83,-4],[52,74,53,83,0],
  [47,76,45,83,0],[40,75,37,83,0],[34,71,29,81,18],[31,69,21,76,40],
  [30,67,17,69,58],[32,69,18,64,76],[36,70,23,63,90],[42,72,28,66,79],
  [48,70,33,73,55],[54,67,42,76,27],[59,64,54,76,4],[61,63,63,75,-19]
 ];
 function athlete(c,role,i,blink){
  const {r,line,box}=workerView.draw(c),tour=role==='tourist',work=role==='worker',student=!work&&!tour;
  const [trim,shirt,lit,edge]=work?[blue,ice,white,white]:tour?[red,coral,'#ff9870','#ffdd93']:[teal,green,mint,foam];
  const bounce=[-3,-2,0,2,3,2,0,-2][i%8],dip=[-1,-1,0,1,1,1,0,0][i%8];
  function p(k,...v){
   c.fillStyle=k;
   const ys=v.filter((_,j)=>j%2);
   for(let y=Math.min(...ys);y<Math.max(...ys);y++){
    const xs=[];
    for(let j=0;j<v.length;j+=2){
     const n=(j+2)%v.length;
     if((v[j+1]>y)!==(v[n+1]>y))xs.push(R(v[j]+(v[n]-v[j])*(y+.5-v[j+1])/(v[n+1]-v[j+1])))
    }
    xs.sort((a,b)=>a-b);
    for(let j=0;j<xs.length;j+=2)c.fillRect(xs[j],y,xs[j+1]-xs[j],1)
   }
  }
  function leg(front){
   const [x,y,u,v,angle]=stride[(i+(front?0:8))%16];
   const hipX=front?41:46,hipY=58+bounce;
   function joint(a,b,d,e,w,k){line(a,b,d,e,w,k)}
   joint(x,y,u,v,10,ink);joint(hipX,hipY,x,y,14,ink);
   joint(x,y,u,v,6,work?denim:shade);joint(x+1,y,u+1,v,4,work?blue:peach);
   if(!work)joint(x*.29+u*.71,y*.29+v*.71,u,v,7,front?white:ice);
   joint(hipX,hipY,x,y,10,front?denim:navy);
   joint(hipX,hipY+3,x,y+3,4,front?navy:ink);
   if(front)joint(hipX+1,hipY-3,x+1,y-3,2,blue);
   c.save();c.translate(u,v);c.rotate(Math.PI*angle/180);
   p(ink,-6,-3,3,-4,6,-1,11,0,13,3,12,7,-5,7,-6,5);
   p(ice,-4,-1,2,-2,6,2,10,2,11,5,-4,5);
   r(-4,3,15,2,front?white:'#a4b7ce');r(-3,0,5,3,front?coral:red);r(2,1,3,1,navy);
   c.restore()
  }
  function schoolbag(){
   c.save();c.translate(0,-dip);
   p(ink,14,38,19,32,28,29,36,32,39,39,33,54,28,60,15,59,8,55,8,49);
   p(amber,16,39,21,33,28,31,34,34,37,39,31,53,27,58,14,56,10,53);
   p(yellow,16,39,21,34,29,32,34,34,31,44,26,54,14,54,10,51);
   p(lemon,14,42,20,34,27,32,31,34,24,36,21,40);
   p(ink,10,40,23,42,26,45,22,55,20,57,9,55,6,52,7,46);
   p(amber,11,42,22,44,24,46,21,54,10,53,8,51);
   p(yellow,11,42,22,44,21,50,18,52,8,50);
   r(12,44,8,2,lemon);r(12,47,6,3,white);r(14,47,3,2,red);
   r(24,38,5,1,amber);r(27,39,2,4,navy);r(27,40,1,2,white);
   c.restore()
  }
  function face(){
   c.save();c.translate(dip,dip);
   // Three-quarter profile with a little light from the setting sun.
   p(ink,34,13,43,6,63,7,72,14,76,23,76,34,71,41,64,44,49,44,39,37,33,29);
   p(shade,44,15,65,12,72,19,74,24,74,34,69,40,63,42,50,41,42,35);
   p(peach,50,22,73,21,74,25,74,34,70,39,64,41,53,40,47,34);
   r(73,24,1,9,'#ffedb9');r(71,35,2,2,'#ffedb9');
   p(ink,32,15,42,5,63,7,73,14,74,22,70,20,68,24,64,21,60,24,54,20,52,25,48,30,45,28,43,33,45,35,42,41,38,37,33,39,35,35,29,32,33,31,28,26,31,26);
   p(navy,32,21,41,13,52,13,48,24,42,27,39,34,33,29,36,29);
   box(39,26,10,10,shade,ink,2);r(41,28,6,3,peach);r(43,30,3,2,'#b6554e');
   r(48,27,2,8,peach);
   if(work){
    p(ink,30,22,26,17,31,16,30,11,37,12,40,6,49,5,45,1,55,3,59,0,63,5,70,6,77,13,79,20,74,22,69,19,67,23,58,17,59,20,52,19,43,25);
    p(navy,34,20,32,14,39,15,43,8,55,8,55,5,66,8,72,12,75,18,61,13,65,17,52,14,48,19);
    p(denim,38,17,44,9,50,8,47,12,58,9,66,12,56,12,42,18);
    r(64,7,6,2,'#cc8c67');r(70,9,3,3,'#ffba74');r(39,12,5,2,blue)
   }else if(tour){
    p(ink,29,19,35,5,42,2,64,2,71,5,74,16,83,21,83,25,78,27,63,23,44,22,26,26,23,24,23,21);
    p(yellow,31,20,37,6,43,4,65,4,69,7,72,18,81,22,81,24,63,21,46,19,25,24);
    p(lemon,38,9,42,4,65,4,69,8,47,7,40,13);
    p(green,32,14,52,11,72,13,73,18,53,16,30,19);
    r(60,12,5,5,red);r(61,13,2,2,white);r(35,19,25,1,'#ed8037')
   }else{
    // Five panels, two vents, a stitched ticket tab and a long green bill.
    p(ink,29,24,29,17,32,10,39,4,49,1,60,2,68,5,74,11,77,19,83,22,85,25,82,28,73,26,62,23,49,22,38,25,32,27);
    p(teal,31,24,31,17,34,10,41,5,50,3,59,4,66,6,72,12,74,19,51,19,40,22);
    p(green,31,20,35,11,42,6,52,3,60,5,51,8,49,18);
    p(mint,33,15,37,9,45,5,53,4,48,7,43,8);
    p(mint,50,18,53,10,58,5,66,7,73,14,74,19,62,17);
    p(foam,57,6,63,5,69,9,73,14,70,14,66,10);
    p(ice,53,16,55,10,60,6,65,7,69,10,71,16);
    r(59,10,8,5,white);r(60,11,6,2,red);r(59,13,5,1,coral);
    r(42,12,2,2,teal);r(38,16,2,2,teal);r(52,0,6,2,ink);r(53,1,4,1,mint);
    p(ink,44,21,56,16,71,16,82,21,85,25,81,28,66,23,55,22);
    p(green,48,20,58,18,70,18,80,22,82,25,70,22,61,20);
    p(foam,56,18,71,18,80,22,74,21,68,19)
   }
   for(const [x,w] of [[55,7],[70,4]]){
    if(work){box(x-3,24,w+5,10,'#fff0cc',ink,2);r(65,26,4,2,ink);r(48,26,5,2,ink)}
    if(!blink){
     r(x,27,w,5,white);r(x+w-4,26,4,6,ink);r(x+w-3,27,1,2,white)
    }
    r(x,blink?30:26,w,2,ink);r(x-1,33,w,2,blush)
   }
   if(!work){r(54,22,4,2,ink);r(57,23,5,2,ink);r(70,23,4,1,ink)}
   box(61,35,9,5,'#a93839');r(63,38,5,1,'#ff7d67');
   r(49,23,2,5,ice);r(48,26,3,3,white);
   c.restore()
  }
  leg(false);leg(true);
  c.save();c.translate(0,bounce);
  const reach=R(2*Math.cos(i*Math.PI/8));
  // The phone stays in view while the free arm pumps.
  line(57,45,66,54,10,ink);line(66,54,77+reach,47,10,ink);
  line(57,45,66,54,6,trim);line(66,54,77+reach,47,6,shade);
  c.save();c.translate(78+reach,47+dip);c.rotate(.32);
  box(-4,-11,11,18,blue,ink,2);r(-2,-8,6,9,ice);r(-2,-8,5,3,mint);r(0,3,3,1,ink);
  box(-6,-2,9,8,peach,ink,2);r(0,0,3,3,peach);c.restore();
  p(ink,26,60,34,40,41,35,55,35,65,45,61,60,49,64,32,64);
  p(trim,29,60,37,40,46,38,56,38,62,46,59,58,49,62,33,62);
  p(shirt,37,43,50,38,59,42,62,47,57,56,46,56,43,60,31,59);
  p(lit,49,43,59,41,63,48,57,56,52,53,44,53);
  p(edge,57,43,60,44,62,49,59,52);
  if(student)schoolbag();
  if(tour)touristView.pack(c,32,57,1.56);
  line(33,38,43,37,7,ink);line(43,37,53,51,7,ink);
  line(33,38,43,37,3,student?yellow:denim);line(43,37,53,51,3,student?yellow:denim);
  if(work){line(55,40,34,54,5,ink);workerView.computer(c,29,60,1.3)}
  if(tour){box(49,49,13,9,denim);r(50,50,11,2,ice);box(53,50,7,7,blue);r(54,51,2,2,white)}
  face();
  const elbow=student?34-5*reach:32,hand=student?42-8*reach:19,hy=student?54+reach:53;
  line(40,43,elbow,51,13,ink);line(elbow,51,hand,hy,10,ink);
  line(elbow,51,hand,hy,6,shade);line(elbow,50,hand,hy-1,4,peach);
  line(40,43,elbow,51,9,shirt);line(40,42,elbow,48,5,lit);
  r(38,41,5,2,edge);
  box(hand-5,hy-5,11,10,shade,ink,2);r(hand-3,hy-3,7,4,peach);r(hand-2,hy-4,4,1,peach);
  c.restore()
 }
 // Keep the frame cache bounded to the selected outfit.
 let roleCache='',frames=new Map();
 function draw(c,role,t,x,y,k){
  if(roleCache!==role){roleCache=role;frames.clear()}
  const i=Math.floor(t*24)%16,blink=t%3.7>3.59,key=i+(blink?16:0);
  let frame=frames.get(key);
  if(!frame){
   // Supersample rotated trainers and phone, then pick the centre
   // of each source pixel, to keep those edges just as crisp as the hat.
   const pose=document.createElement('canvas');pose.width=282;pose.height=294;
   const pixels=pose.getContext('2d');pixels.scale(3,3);pixels.translate(0,5);
   athlete(pixels,role,i,blink);
   frame=document.createElement('canvas');frame.width=94;frame.height=98;
   const sprite=frame.getContext('2d');sprite.imageSmoothingEnabled=false;
   sprite.drawImage(pose,0,0,94,98);frames.set(key,frame)
  }
  const size=R(94*k);
  c.drawImage(frame,R(x-47*k),R(y-95*k),size,R(98*k))
 }
 return {draw,reset:()=>frames.clear()}
})();
