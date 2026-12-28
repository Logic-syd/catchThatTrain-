// The brim, camera strap, rucksack and small carry-on are separate sprites.
// Animation follows the distance travelled and time spent catching a breath.
const touristView=(()=>{
 const ink='#192239',night='#292f50',slate='#495274',blue='#5079a1',sky='#91bed2',
  white='#fff8e0',shirt='#e06558',skin='#ffcd9c',shade='#d58869',coral='#ff9975',
  red='#a03849',tan='#be7f45',gold='#ffc545',lemon='#ffec8c',mint='#99e7ca',
  sea='#2dbca6',green='#126857',ice='#ddf9ee';
 const R=Math.round,draw=c=>workerView.draw(c);
 function hat(c,front,dozing,blink){
  const {r,box}=draw(c);
  box(-10,-13,20,19,ink);box(-8,-15,16,19,night);
  r(-10,-7,19,10,night);r(-7,1,13,4,ink);r(-5,3,4,3,night);
  for(const d of [-1,1])box(d*9-1,-3,4,6,shade);
  if(front){
   box(-8,-10,17,17,shade);
   r(-7,-8,15,12,skin);r(-5,3,11,2,skin);
   for(const x of [-4,3]){
    r(x-1,-3,4,1,'#945047');
    if(blink||dozing)r(x-1,0,4,1,ink);else r(x,-2,2,3,ink);
    r(x-1,1,4,1,'#ec977c');r(x-1,2,3,1,'#ffb791')
   }
   if(dozing)box(-1,2,3,3,red,red);
   else{r(-1,3,4,1,'#a24e50');r(2,2,1,1,'#a24e50')}
  }else{
   r(-9,-5,18,4,slate);r(-7,2,4,1,slate);
   r(5,1,4,3,ink);r(-6,4,3,2,ink)
  }
  // Sun-faded canvas hat with a green ribbon, pin and stitched brim.
  box(-11,-15,23,11,tan);box(-9,-17,19,11,gold);r(-8,-16,16,5,'#ffdc7f');
  r(-7,-16,11,1,white);r(-10,-13,2,4,gold);r(-5,-14,2,1,tan);
  r(4,-14,2,1,tan);r(7,-14,2,4,gold);
  box(-12,-10,25,6,green);r(-10,-9,21,2,sea);r(-3,-8,7,2,green);
  box(-14,-7,29,5,tan);r(-12,-6,25,2,'#ffdb75');r(-10,-6,12,1,white);
  r(8,-10,3,3,red);r(9,-10,2,2,white);
  r(-11,-3,6,1,tan);r(5,-3,4,1,tan)
 }
 function pack(c,x,y,k=1){
  const {r,box}=draw(c);
  c.save();c.translate(R(x),R(y));c.scale(k,k);
  box(-5,-19,10,6,night);box(-9,-16,19,17,night);
  r(-8,-14,15,12,blue);r(-6,-15,12,3,sky);
  box(-11,-8,4,8,slate);r(-10,-10,2,6,ice);r(-10,-10,2,2,sea);
  r(7,-13,2,11,slate);r(-6,-12,2,10,night);
  box(-6,-9,14,9,slate);r(-5,-8,12,1,sky);r(0,-7,3,5,night);
  r(-1,-6,5,2,gold);r(-1,-4,4,1,tan);
  c.restore()
 }
 function carry(c,x,y,k=1,roll=0){
  const {r,box}=draw(c);c.save();c.translate(R(x),R(y));c.scale(k,k);
  for(const d of [-1,1]){box(d*5-2,-3,4,5,slate);r(d*5-1,-1+(R(roll)&1),2,1,sky)}
  box(-8,-17,16,16,green);box(-7,-16,14,14,sea,green);
  r(-6,-15,12,2,mint);r(-7,-13,2,10,'#53dfbe');
  for(const i of [-4,0,4])r(i,-13,1,10,green);
  box(-5,-12,7,6,lemon,tan);r(-4,-11,5,2,white);r(2,-8,4,4,red);r(3,-7,2,2,white);
  r(-4,-17,8,2,ink);r(-2,-17,5,1,sky);c.restore()
 }
 function camera(c,x,y){
  const {r,box}=draw(c);box(x-5,y-3,11,7,ink);
  r(x-4,y-2,9,2,sky);r(x-4,y-4,4,2,ink);
  box(x-2,y-2,5,5,blue);r(x,y-1,2,2,white);r(x-3,y+1,1,1,red)
 }
 function portrait(c,x,y,k,t,pose='sit'){
  c.save();c.translate(R(x),R(y));c.scale(k,k);
  const {r,box,line}=draw(c);
  const asleep=pose==='sleep',sit=pose!=='stand',tea=pose==='coffee';
  const bob=R(Math.sin(t*(asleep?2:3))*(asleep?.65:.5));
  box(-8,-17,17,10,slate);
  for(const d of [-1,1]){
   const u=d*(sit?6:5);
   box(u-4,sit?-12:-13,8,13,slate);r(u-2,-10,4,7,blue);
   box(u-4,-3,10,5,white);r(u-2,0,7,1,red);
   if(sit){box(u-4,-14,8,6,blue);r(u-3,-13,6,1,sky)}
  }
  c.translate(0,bob+(sit?2:0));
  box(-9,-30,19,17,red);r(-8,-29,16,13,shirt);r(-5,-25,10,11,coral);
  for(const d of [-1,1]){
   box(d*9-3,-28,6,11,shirt);r(d*9-2,-27,4,4,coral);
   r(d*6-1,-29,3,10,night);r(d*6,-27,1,6,sky);
   const ex=tea&&d>0?7:sit?d*5:d*11,ey=tea&&d>0?-23:sit?-14:-15;
   line(d*9,-19,ex,ey,6,ink);line(d*9,-19,ex,ey,4,skin)
  }
  line(-4,-27,0,-18,1,ink);line(4,-27,0,-18,1,ink);camera(c,0,-17);
  c.save();c.translate(asleep?-2:0,-33+(asleep?4:0));c.rotate(asleep?-.24:Math.sin(t*1.8)*.026);
  hat(c,true,asleep,t%4>3.64);c.restore();
  if(tea){box(6,-26,8,10,white);r(7,-23,6,4,tan);r(5,-27,10,2,ink)}
  c.restore()
 }
 function actor(c,a,x,y,k,t,dir,bow){
  const w=a.tour,{r,box,line}=draw(c);
  if(w.break?.kind==='seat'||w.break?.kind==='coffee'){
   if(w.break.kind==='seat'){
    box(x-46,y-59,92,42,blue,ink,3);r(x-43,y-55,86,3,sky);
    for(const d of [-1,1])box(x+d*34-3,y-25,7,26,slate);
    box(x-48,y-27,96,13,sky,ink,3)
   }
   portrait(c,x,y,k,t,w.break.kind==='seat'?'sit':'coffee');
   carry(c,x+39,y,k);return
  }
  const pressing=a.pressing;
  const moving=pressing||a.speed>6&&(!a.onEscalator||a.ride.walking)&&!a.ride?.belt;
  const brace=a.shoulderLoad||0;
  const phase=pressing?t*13:w.roll/14,step=moving?Math.sin(phase)*(1-.9*brace):0,dash=a.running;
  const hurt=a.fall?Math.max(0,Math.min(1,a.fall.age/.26,(1.55-a.fall.age)/.85)):0;
  const bag=!a.belt&&!a.ride?.belt&&!a.tray;
  const side=a.luggageSide??1;
  const idle=!moving&&w.band>=2;
  const lower=R((moving?-Math.abs(step)*(dash?2:1):Math.sin(t*3)*.65)+hurt*15+
    (idle||pressing?2:0)+(a.onEscalator?2:0)+bow+brace*2+(w.break?.kind==='wheel'?9:0));
  const lean=R(dir*(pressing?4:2)+(a.onEscalator?2:0)+(idle?Math.sin(t*2)*.7:0)-w.sway*.17);
  c.save();c.translate(R(x),R(y));c.scale(k,k);
  r(-14,0,27,2,'#17243c4d');
  for(const d of [-1,1]){
   const bend=R(Math.max(0,d*step)*(dash?7:4)),foot=d*5+R(d*step*2);
   line(d*4,-12,foot,-3-bend,7,ink);line(d*4,-12,foot,-3-bend,5,slate);
   box(foot-4,-4-bend,8,5,white);r(foot-3,-2-bend,5,1,red)
  }
  box(-8,-15,17,6,slate);
  const grip=side*(a.inDoor?10:12),hand=dash?-17:-11;
  for(const d of [-1,1]){
   const dragging=bag&&side===d;
   const ex=dragging?grip:lean+d*11,ey=dragging?hand:lower-14+R(step*d*4);
   line(lean+d*7,lower-24,ex,ey,6,ink);line(lean+d*7,lower-24,ex,ey,4,skin);
   box(lean+d*9-3,lower-27,7,10,shirt);r(lean+d*9-2,lower-26,5,4,coral);
   box(ex-2,ey-2,5,5,skin)
  }
  c.save();c.translate(lean,-27+lower);
  if(hurt)c.rotate(hurt*a.fall.dir*.8);
  box(-9,0,18,16,red);r(-8,1,16,12,shirt);r(-3,1,6,2,coral);
  hat(c,false,false,false);if(bag)pack(c,-1,16,.91);c.restore();
  if(bag){
   const tight=a.inDoor||a.onEscalator||a.climbing||a.focus;
   const bx=side*(tight?10-R(4*brace):14)+R(w.sway*.3)+R(hurt*8);
   const by=(tight?8:10)-(dash?8+R(Math.abs(step)*2):0);
   r(bx-6,9,13,2,'#17243c44');
   for(const d of [-1,1])line(grip+d*2,hand,bx+d*2,by-14,1.3,ink);
   box(grip-2,hand-2,5,5,skin);
   c.save();c.translate(bx,by);c.rotate((dash?.22:0)+w.sway*.01+(w.carrying?.23*Math.sin(phase*3):0)+hurt*.88);
   carry(c,0,0,.91,w.roll*.14);c.restore()
  }
  if((w.breath>.26||a.exhaust)&&!a.fall&&!a.caught&&!a.inDoor){
   const d=(t*12)%8;r(-16,-32+d,2,4,white);r(-16,-30+d,2,2,'#49cded');
   if(w.band>=2)r(-20,-30+(d+4)%8,2,3,ice)
  }
  c.restore()
 }
 return {draw,hat,pack,carry,portrait,actor}
})();
