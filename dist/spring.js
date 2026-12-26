// The same ribbed paper lanterns hang from the title hall and the trusses
// on the final run. Cache at native pixel scale before perspective projection.
const springTravel=(()=>{
 const R=Math.round;
 let lamp;
 const children=new Map();
 function tile(w,h,paint){
  const a=document.createElement('canvas');a.width=w;a.height=h;
  const c=a.getContext('2d');
  function block(x,y,w,b,f){c.fillStyle=f;c.fillRect(x,y,w,b)}
  paint(block);return a
 }
 function paper(r){
  const edge='#6b2931',shadow='#a9282c',red='#d7392c',sun='#ef5331',gold='#ffd379';
  r(15,0,2,6,'#653640');
  // Reach around the frame in strips, with darker folds at the sides.
  const widths=[8,11,13,14,15,15,16,16,16,16,16,16,16,16,16,15,15,14,13,11,8];
  for(let i=0;i<widths.length;i++){
   const w=widths[i],y=7+i;
   r(16-w,y,w*2,1,edge);r(17-w,y,w*2-2,1,shadow);
   r(19-w,y,w*2-6,1,red);
   if(i<15)r(20-w,y,w-2,1,sun);
   if(i>0&&i<20){
    const rib=R(w*.66);
    r(15-rib,y,1,1,'#c62f29');r(16+rib,y,2,1,shadow);
    r(15-R(w*.27),y,1,1,red);r(16+R(w*.27),y,1,1,'#b82e29')
   }
  }
  r(7,11,2,2,'#ffb25d');r(5,13,2,4,'#ff9354');
  for(const y of [5,26]){
   r(9,y,14,4,edge);r(10,y+1,12,2,'#da9135');r(12,y+1,7,2,gold)
  }
  r(15,30,2,5,edge);r(14,32,4,2,gold);r(13,34,6,2,shadow);
  r(14,35,4,5,red);r(13,38,2,4,shadow);r(16,35,1,6,'#ff723a');r(18,38,1,4,shadow)
 }
 function lantern(c,x,y,k){
  if(!lamp)lamp=tile(32,42,paper);
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(lamp,R(x-16*k),R(y),R(32*k),R(42*k));c.restore()
 }
 function welcome(c,y,v){
  // A cloth banner behind the departure board, with cord loops and stitched hems.
  const r=(x,z,w,h,f)=>{c.fillStyle=f;c.fillRect(x,z,w,h)};
  const b=y+92,top=b+9,depth=v-b;
  for(const side of [-1,1]){
   const x=180+side*84;
   r(x-1,b,2,11,'#664446');
   for(const [d,scale,dist] of [[45,.35,.65],[71,.56,.47],[120,1,.035]]){
    const mx=180+side*d,sy=R(b+dist*depth);
    r(mx-1,scale===1?b:sy-R(scale*7),2,R(scale*10),'#704342');
    lantern(c,mx,sy,scale)
   }
  }
  r(91,top+2,179,25,'#4e33364d');r(90,top,180,25,'#892e31');
  r(91,top+1,178,22,'#bb3733');r(91,top+1,178,1,'#ec6a49');
  for(const x of [92,265]){
   r(x,top+1,3,22,'#ad2e2f');r(x,top+2,2,2,'#ecc181');r(x,top+20,2,2,'#ecc181')
  }
  c.font='16px Arrival, sans-serif';c.fillStyle='#ffedb6';c.textAlign='center';c.textBaseline='middle';
  c.fillText('春运路上',143,top+12);c.fillText('平安到家',218,top+12)
 }
 // A bundled-up child waits on the big case, swinging one boot at a time.
 function waiting(r,step,blink){
  const ink='#21283f',red='#c53736',ruby='#933344',orange='#f06339',gold='#e6a845',
   navy='#374863',blue='#52778a',denim='#6c98a2',ivory='#fff0cd',skin='#ffce94',
   warm='#dd875b',dark='#343147',wool='#f1c47b',tan='#bc7947';
  // Retractable handle and the four-wheel family suitcase.
  r(26,11,6,12,ink);r(27,13,4,9,denim);r(28,13,2,8,navy);
  r(13,21,21,23,ink);r(12,23,23,19,ink);r(13,23,20,19,blue);
  r(14,22,17,2,denim);r(29,23,5,19,navy);
  for(const x of [15,19,23,27]){
   r(x,26,2,14,navy);r(x+1,26,1,14,denim)
  }
  r(30,26,3,4,'#e1caa3');r(31,27,2,1,red);
  for(const x of [14,29]){r(x,43,4,3,ink);r(x+1,44,1,1,blue)}
  function foot(x,y){
   r(x,y,5,9,ink);r(x+1,y+1,3,6,navy);
   r(x-3,y+6,7,4,ink);r(x-2,y+7,5,2,tan);r(x-2,y+9,6,1,ivory)
  }
  foot(12,22+step);foot(17,22-step);
  // Padded jacket with mittens and a striped scarf.
  r(15,14,12,11,ink);r(13,17,15,6,ink);r(16,16,10,7,tan);
  r(15,17,8,4,wool);r(13,20,11,2,gold);
  r(21,17,6,5,tan);r(21,18,4,3,wool);
  r(17,20,7,4,ink);r(18,20,5,3,ruby);r(18,20,3,2,red);
  r(10,18,5,4,ink);r(11,18,3,3,red);
  r(13,14,13,3,ink);r(14,15,11,2,red);r(16,15,1,2,ivory);
  // Cheeks under the cap, face turned toward the aisle.
  r(12,6,13,9,ink);r(11,8,13,5,ink);r(13,8,10,6,warm);
  r(12,9,9,4,skin);r(14,13,6,1,skin);r(20,8,4,3,dark);
  r(21,11,2,2,skin);r(17,12,3,1,'#eb805c');
  for(const x of [13,17])r(x,blink?11:10,blink?2:1,blink?1:2,ink);
  r(15,13,1,1,'#913c3f');
  // Red wool hat with a small pom-pom.
  r(15,3,9,6,ink);r(13,5,13,4,ink);r(12,7,15,3,ink);
  r(14,5,10,3,red);r(16,4,6,2,red);r(14,6,4,2,orange);
  r(13,8,13,1,ruby);r(13,7,10,2,orange);r(16,7,1,2,wool);
  r(19,1,5,3,ink);r(20,0,3,5,ink);r(20,1,3,3,ivory);r(21,3,2,1,wool);
  // Cord handles and the box of oranges propped against the case.
  r(4,30,6,4,ink);r(5,31,4,3,tan);r(6,31,2,3,ivory);
  r(0,33,15,13,ink);r(1,34,13,11,ruby);r(1,34,11,10,red);
  r(1,34,11,1,'#ffad50');r(1,43,11,1,gold);
  r(4,37,5,5,gold);r(3,38,7,3,'#ffb23e');r(5,37,2,1,'#86a15e');
  r(4,38,2,1,ivory);r(6,41,3,1,orange)
 }
 function child(c,x,y,k,t){
  const step=R(Math.sin(t*3.1)),blink=t%4.8>4.63;
  const key=2*step+Number(blink);
  if(!children.has(key))children.set(key,tile(36,46,r=>waiting(r,step,blink)));
  const pic=children.get(key);
  c.save();c.imageSmoothingEnabled=false;
  c.translate(R(x-18*k),R(y));const w=R(36*k),h=R(46*k);
  c.save();c.scale(1,-.69);c.globalAlpha=.16;c.drawImage(pic,0,-h,w,h);c.restore();
  c.fillStyle='#1f2b4857';c.fillRect(0,-2,w,4);c.drawImage(pic,0,-h,w,h);c.restore()
 }
 function reset(){lamp=null;children.clear()}
 return {welcome,lantern,child,reset}
})();
