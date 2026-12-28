// Passengers cross behind the playable character. A loop wraps only once the
// traveller and the trailing suitcase have both left the edge of the frame.
const travellers=(()=>{
 const R=Math.round,work={speed:0,work:{roll:0,sway:0,joint:{jam:false},parcel:{carried:false},caseOffset:()=>17}},
  tour={speed:0,tour:{roll:0,band:0,sway:0}};
 function draw(c,v,h,t,role){
  const base=h-190,span=base-v;
  function ground(x,y,k){
   c.fillStyle='#21334b3f';c.fillRect(R(x-15*k),y,R(29*k),R(2*k));
   c.fillRect(R(x-10*k),y-1,R(20*k),R(4*k));
  }
  function walker(kind,x,y,k,d,at){
   const side=kind==='aunt'||kind==='case'||kind==='phone';
   function pose(){
    if(side)commuters.draw(c,kind,x,y,k,at,d);
    else person(c,x,y,kind,at,0,0,k)
   }
   c.save();c.globalAlpha=.13;c.translate(0,1.77*y);c.scale(1,-.77);pose();c.restore();
   ground(x,y,k);pose()
  }
  for(const [kind,x,z,size] of [['friend',211,16,.33],['office',144,21,.39],['case',166,24,.42],
    ['bag',227,28,.46],['mom',119,34,.55],['kid',131,35,.52],['office',201,43,.61],['bag',96,55,.7]]){
   walker(kind,x,v+z,size,1,t+x)
  }
  const moving=(x,k,dir,rate)=>R(((x+120+t*dir*k*rate)%600+600)%600)-120;
  walker('aunt',moving(147,.64,1,24),v+58,.64,1,t);
  walker('case',moving(245,.78,-1,32),v+68,.78,-1,t);
  const a=span*.0049,b=span*.0064,p=span*.008;
  walker('aunt',moving(75,a,1,24),v+R(span*.48),a,1,t+1);
  walker('case',moving(244,b,-1,32),v+R(span*.64),b,-1,t+2);
  walker('phone',30,v+R(span*.79),p,1,t);
  springTravel.child(c,311,v+R(span*.87),Math.min(2.35,span*.0093),t);
  // Same cap, bag, case and idle frames you see after tapping the ticket.
  const k=span>=257?3:2.6,x=role==='student'?180:164,y=base-(role==='student'?0:13);
  function player(){
   if(role==='student')person(c,x,y,'hero',t,0,0,k);
   else if(role==='worker')workerView.actor(c,work,x,y,k,t,0,0);
   else touristView.actor(c,tour,x,y,k,t,0,0)
  }
  c.save();c.globalAlpha=.22;c.translate(0,1.8*y+6);c.scale(1,-.8);player();c.restore();
  ground(x,y+3,k);player()
 }
 return {draw}
})();
