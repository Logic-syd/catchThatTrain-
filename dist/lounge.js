// A view along the waiting hall. Project the ceiling, paving, rows of seats
// and their reflections from the same vanishing point. All dimensions in px.
const lounge=(()=>{
 const R=Math.round;
 const gates={shanghai:12,beijing:8,guangzhou:16,hangzhou:6,wuhan:9,zhengzhou:21};
 function build(canvas,city,role,v){
  const c=canvas.getContext('2d'),h=canvas.height,night=role==='tourist';
  const X=180,r=(x,y,w,b,f)=>{c.fillStyle=f;c.fillRect(R(x),R(y),R(w),R(b))};
  // Scan lines keep oblique light and steel edges on the sprite pixel grid.
  function band(y,z,x1,x2,u1,u2,f){
   const a=R(y),b=R(z);
   c.fillStyle=f;
   for(let j=a;j<b;j++){
    const m=(j-a)/(b-a);
    const x=R(x1+(u1-x1)*m);
    c.fillRect(x,j,Math.max(1,R(x2+(u2-x2)*m)-x),1)
   }
  }
  function line(x,y,x2,y2,b,f){
   if(y>y2){line(x2,y2,x,y,b,f);return}
   band(y,y2,x-b/2,x+b/2,x2-b/2,x2+b/2,f)
  }
  let seed=341;
  function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const iron=night?'#263447':'#688193',silver=night?'#5c6878':'#ced7d5';
  const lit=night?'#f7d998':'#fff7dd',sky=night?'#223148':'#ddf1ed';
  const col=night?'#777477':'#dfe3d9',dark=night?'#394453':'#91a7af';
  const glass=night?'#435871':'#a9c7d0';
  const beams=city.id==='beijing'||city.id==='wuhan';
  const amber=role==='worker';
  const near=night?'#28364e':amber?'#6c7f8e':'#788e9d';
  r(0,0,360,v,iron);
  // Slotted skylights and translucent roof lights.
  function rib(a,b,f){
   band(0,v,180+v*a,180+v*b,180,180,f)
  }
  for(let i=-14;i<=14;i++){
   const k=i*.24;
   rib(k,k+.228,night?'#3a485a':'#93a8b2');
   for(let j=0;j<4;j++)rib(k+.055*j,k+.055*j+.009,night?'#344152':'#879da9');
   if(i%3===1||i%3===-2){
    rib(k+.017,k+.211,silver);rib(k+.033,k+.196,sky);
    rib(k+.047,k+.17,night?'#213045':'#f8f6df')
   }
  }
  for(let i=0;i<10;i++){
   const dep=v/(1+i*.7),y=v-dep,w=R(dep*.03);
   r(0,y,360,w+1,iron);r(0,y,360,Math.max(1,w/2),silver);
   for(const d of [-1,1]){
    const x=X+d*.53*dep;
    r(x-dep*.18,y+w,dep*.36,Math.max(1,w*.38),lit)
   }
  }
  for(const d of [-1,1])for(const k of [.61,1.58,2.52]){
   const x=d*k;rib(x-.037,x+.031,iron);rib(x-.016,x+.026,silver);rib(x-.016,x-.008,lit)
  }
  // Glass curtain wall, mezzanine and a distant opening behind the crowd.
  r(0,v-27,360,30,sky);
  for(let i=0;i<360;i+=8){
   r(i,v-27,1,29,glass);
   r(i,v-10-noise()*7,7,18,night?'#354159':'#c6d9db');
   if(night)r(i,v-10-noise()*3,2,1,lit)
  }
  r(0,v-23,360,1,glass);r(0,v-9,360,3,dark);
  for(const d of [-1,1]){
   const x=d<0?0:234;
   r(x,v-44,126,50,glass);
   for(let j=0;j<13;j++){
    r(x+j*10,v-42,8,36,sky);
    r(x+j*10,v-40,7,26,night?'#26394e':'#cfe4e5')
   }
   for(const l of [44,32,20,16,6])r(x,v-l,126,2,iron);
   r(x,v-18,126,1,lit);r(x,v-12,126,7,dark)
  }
  // Stone floor. Keep the centre clear, including the wet reflection of the roof.
  r(0,v,360,h-v,near);
  const F=h-178-v;
  const grade=c.createLinearGradient(0,v,0,h);
  grade.addColorStop(0,night?'#747789':amber?'#f1e0c3':'#f3edda');
  grade.addColorStop(.38,night?'#515766':amber?'#c5b7a3':'#b8c5c6');
  grade.addColorStop(.63,near);grade.addColorStop(1,'#243143');r(0,v,360,h-v,grade);
  function ray(a,b,f){band(v,h,X,X,180+(h-v)*a,180+(h-v)*b,f)}
  for(const d of [-1,1]){
   for(const [a,b,f] of [[.28,.34,'#fff9cd44'],[.46,.52,'#fffdfa29'],[.75,.86,'#fcf1d031'],[1.46,1.57,'#fff3c352']]){
    ray(d>0?a:-b,d>0?b:-a,f)
   }
   for(let i=0;i<95;i++){
    const z=noise()*F*.88, x=X+d*z*(.6+noise()*1.7);
    r(x,v+z,2+noise()*8,1,noise()>.45?'#fff9df45':'#43546735')
   }
  }
  // Two oblique pools of light, broken by the vertical mullions.
  if(!night){
   for(const [depth,size] of [[.47,.16],[.67,.04],[.97,.28],[1.3,.04]]){
    const y=v+F*depth;
    band(y-F*.32,y+F*size,360,360+size*1125,-size*1125,0,'#fff3bc73')
   }
  }
  for(let j=-9;j<=9;j++){
   const x=j*.53+.265;
   ray(x-.005,x+.005,'#34486162');ray(x+.005,x+.009,'#fff6df70')
  }
  for(let i=1;i<30;i++){
   const z=F*1.72/(1+i*.63);
   r(0,v+z,360,1,'#45587055');
   if(i<11)r(0,v+z+1,360,1,'#f9f4e857')
  }
  for(const d of [-1,1]){
   const x=X+d*(h-v)*.56;
   line(X,v,x,h,1,'#26334f55');
   ray(d===1?.54:-.61,d===1?.61:-.54,'#31436132')
  }
  function pillar(x,k){
   const base=R(v+79*k),fork=R(v-79*k),w=R(k*12);
   for(const d of [-1,1]){
    const ex=x+d*(beams?69:43)*k;
    line(ex,v-160*k,x,fork+15*k,w+2,iron);
    line(ex+2*k,v-160*k,x+2*k,fork+15*k,w-1,col);
    line(ex+3*k,v-160*k,x+3*k,fork+15*k,3*k,lit)
   }
   r(x-w,fork,w*2,base-fork,dark);r(x-w*.5,fork,w*1.5,base-fork,col);
   r(x+w*.48,fork,w*.5,base-fork,night?'#b59d85':'#fff8df');
   for(let j=0;j<6;j++)r(x-w,fork+R(k*(6+j*26)),w*2,1,'#293b501f');
   r(x-w-2,base-15*k,w*2+4,15*k,iron);r(x-w,base-14*k,w*2,12*k,dark);
   r(x-w,base,w*2,55*k,'#fbedd52e');
   r(x-w,base,w*.37,55*k,'#253f593c')
  }
  // Signs and waiting benches shrink toward the far end of each concourse.
  function board(x,k,d,n){
   const y=R(v-k*52),w=R(48*k),b=R(32*k),left=x-R(w/2);
   for(const i of [-1,1])r(x+i*w*.33,y-21*k,k*2+1,24*k,iron);
   r(left-1,y-1,w+2,b+2,iron);r(left,y,w,b,'#233753');
   r(left,y+b-4*k,w,k*2,city.accent);
   if(k>.6){
    c.fillStyle='#ffedb9';c.font=R(k*16)+'px Arrival, monospace';c.textAlign='center';c.textBaseline='middle';
    c.fillText(n+(d===-1?'A':'B'),x,y+R(13*k))
   }else r(x-8*k,y+b*.31,16*k,2,'#feebbb');
   r(left,y+b+R(k*3),w,14*k,'#22364b');
   for(let i=0;i<4;i++){
    for(let j=0;j<3;j++)r(left+(4+j*14)*k,y+b+(5+i*3)*k,k*(j===2?9:11-i),1,j===2?'#6ac0ad':'#dab78d')
   }
  }
  function bench(x,y,k,d,group){
   const box=(a,b,w,h,f)=>r(x+a*k,y+b*k,w*k,Math.max(1,h*k),f);
   box(-18,-1,36,3,'#2b405b55');
   box(-17,-9,34,8,'#24345026');
   box(-15,-6,2,7,iron);box(12,-6,3,7,iron);
   box(-16,-19,32,14,'#536c83');box(-15,-18,30,11,'#819ca6');
   box(-15,-17,30,10,'#487187');box(-17,-6,34,2,iron);
   if(group%3!==0||k>1){
    commuters.waiting(c,x+d*4*k,y,k,-d,(group+(d>0?1:0))%4);
   }
   if(group%3===2){
    const a=12*d-5;
    box(a+2,-25,6,11,'#435064');box(a+3,-23,4,8,silver);
    box(a,-16,11,16,'#27354c');box(a+1,-15,9,13,'#785e55');
    box(a+1,-15,9,2,'#b08161');box(a+3,-12,1,9,'#9b795a');
    box(a+1,-1,2,2,'#243146');box(a+7,-1,2,2,'#243146')
   }
   box(-18,-14,2,10,silver);box(-18,-15,4,2,lit);
   if(d<0)box(14,-15,4,2,lit)
  }
  for(let j=6;j>=0;j--){
   const k=1/(1+j*.68);
   for(const d of [-1,1]){
    const x=R(X+d*161*k);
    pillar(x,k);
    if(j<4)board(R(x-d*13*k),k,d,gates[city.id]+j)
   }
   if(j===3)r(0,v-56,360,94,night?'#7988a227':'#fff7db5e')
  }
  for(let j=5;j>=0;j--){
   const k=1.36/(1+j*.65);
   for(const d of [-1,1]){
    for(let i=0;i<4;i++)bench(X+d*(104+i*35)*k,v+R(79*k),k,d,7+j*3+i+d)
   }
  }
  for(let i=0;i<32;i++){
   const x=R(122+noise()*116),y=v+R(noise()*13),k=1+R(noise()*1.7);
   r(x-1,y-4*k,k*2+2,3*k,noise()<.6?'#5b7182':'#998378');
   r(x,y-k*6,k*2,k*2,'#46586e');r(x,y-k,1,k+1,iron);r(x+k,y-k,1,k+1,iron)
  }
  // Warm haze in the distance; the platform canopy puts the foreground in shade.
  const fog=c.createRadialGradient(180,v,8,180,v,153);
  fog.addColorStop(0,night?'#ffcf853b':'#fffbd973');fog.addColorStop(1,'#fff3ce00');
  r(0,v-153,360,306,fog);
  const shade=c.createLinearGradient(0,h-228,0,h);
  shade.addColorStop(0,'#15283d00');shade.addColorStop(.41,'#15283d88');shade.addColorStop(.81,'#14283cfa');shade.addColorStop(1,'#13253a');
  r(0,h-228,360,228,shade)
 }
 return {build}
})();
