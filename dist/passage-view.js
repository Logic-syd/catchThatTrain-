// The signs, shopfronts and the pocket map read the same explored graph.
const touristScene=(()=>{
 const ink='#192239',navy='#253655',steel='#44617f',sky='#a2d4eb',paper='#fff7da',
  gold='#ffcb53',mint='#99edd4',sea='#2caa98',teal='#116959',red='#bc5044',cream='#ffe8b1';
 const R=Math.round,draw=c=>touristView.draw(c);
 function wayfinder(c,a,h){
  const m=a.tour.route,{r,box,line,label}=draw(c);
  const feet=h-94,base=R(h*.665),wait=a.t-a.fork.arrivedAt;
  // Follow the commuters at your own risk. They have other destinations.
  for(let i=0;i<3;i++){
   const k=(i*.333+a.t*.22)%1;
   const x=180+m.crowdSide*(103-k*14+Math.sin(k*7+i)*16);
   person(c,x,base+55-66*k,['office','case','bag'][i],a.t+i,1,0,1.3-k*.46)
  }
  const customerX=180;
  touristView.actor(c,a,customerX,feet,1.58,a.t,0,0);
  const asks=m.reading?.method==='ask'||m.last==='ask';
  if(asks){
   const x=180-m.direct*103,y=h-73; // Staff in a navy peaked cap, pointing.
   c.save();c.translate(x,y);
   for(const side of [-1,1]){
    box(side*9-6,-30,13,28,steel,ink,2);box(side*10-8,-7,16,8,navy,ink,2)
   }
   box(-18,-60,36,35,navy,ink,2);r(-15,-56,31,5,steel);
   box(-7,-57,14,10,paper);box(-3,-54,6,16,red);
   box(-14,-45,10,7,cream);r(-12,-44,6,2,gold);
   r(-16,-32,33,5,ink);r(-3,-31,6,4,gold);
   box(-15,-84,30,29,'#ffc397',ink,2);
   for(const d of [-1,1])r(d*7-1,-71,3,7,ink);
   r(-2,-61,6,2,red);box(-19,-91,38,12,steel,ink,2);
   r(-16,-80,33,7,ink);r(-16,-80,33,2,gold);r(-3,-88,7,7,gold);
   c.scale(m.direct,1);
   box(-23,-53,11,28,steel,ink,2);box(-23,-31,11,10,'#ffc397',ink,2);
   line(16,-49,39,-60,13,ink);line(16,-49,39,-60,9,steel);
   box(33,-68,12,12,paper,ink,2);box(40,-69,11,7,paper);
   c.restore()
  }
  if(m.reading){
   const q=m.reading;
   box(62,h-61,236,52,ink,cream,2);
   label(asks?'「请问怎么去出发层？」':'正在找铁路出发的箭头',180,h-40,paper,17);
   r(77,h-25,206,6,steel);r(77,h-25,206*q.elapsed/q.total,6,mint)
  }else if(m.revealed){
   const tip=a.city.id==='guangzhou'&&a.period==='peak'?'晚高峰拉箱走连桥':m.layout.tip;
   const txt=asks?'「往'+m.marker+'，'+tip+'！」':m.last==='sign'?'铁路出发在'+m.marker+'边':m.node===0&&m.path.length===1?'刚才看过地图，往'+m.marker+'走':'这里来过，往'+m.marker+'走';
   box(37,h-60,286,49,teal,ink,3);r(41,h-57,278,2,mint);
   label(txt,180,h-35,paper,asks?18:20);
   if(asks)for(let k=0;k<8;k++)r(180-m.direct*103+k,h-67+k,16-2*k,2,ink)
  }else if(!m.reading&&wait>1.3){
   // Direction tabs remain the only input that selects a passage.
   const y=R(h*.29)-78;
   if(y>26)for(const d of [-1,1]){
    for(let i=0;i<6;i++)r(180+d*151+i-6,y+i,13-i*2,2,gold)
   }
  }
 }
 function trolley(c,x,y,k){
  const {box,r,line}=draw(c);
  c.save();c.translate(R(x),R(y));c.scale(k,k);
  r(-43,-3,86,6,'#25355870');
  for(const d of [-1,1]){
   box(d*28-5,-12,10,14,ink);r(d*28-2,-6,4,4,sky)
  }
  box(-38,-17,76,10,sea,ink,2);
  box(-32,-42,40,26,'#df9f60',ink,2);r(-29,-40,34,4,'#ffde9a');
  r(-16,-40,7,22,cream);box(3,-47,30,31,'#af6442',ink,2);
  r(6,-45,24,5,'#ffb075');box(10,-36,16,12,cream);r(12,-34,11,3,navy);
  box(-24,-62,32,22,'#eca869',ink,2);r(-10,-60,6,18,cream);
  box(-38,-63,7,51,'#8bcfcc');box(31,-63,7,51,'#8bcfcc');
  box(-39,-65,78,8,teal,ink,2);
  box(-39,-24,78,12,ink);
  for(let x=-37;x<32;x+=13)line(x,-16,x+5,-22,4,gold);
  c.restore()
 }
 function corridor(c,a,h){
  const m=a.tour.route,s=m.segment,p=s.elapsed/s.total;
  const {box,r,label,line}=draw(c),theme=cityArt.theme(a);
  const warm=[1,4].includes(s.from),light=warm?cream:mint;
  const wall=warm?'#ab664c':theme?.main||teal,edge=warm?'#ffd69b':sky;
  const floor=warm?'#ecc99e':'#c3d6d3',joint=warm?'#bc8b67':'#839fa8';
  const feet=h-78,hy=R(124+h*.09),vanish=180+(1-p)*s.side*26-(a.x-180)*.13;
  function face(color,...v){
   c.fillStyle=color;c.beginPath();c.moveTo(R(v[0]),R(v[1]));
   for(let i=2;i<v.length;i+=2)c.lineTo(R(v[i]),R(v[i+1]));
   c.closePath();c.fill()
  }
  // Coordinates on the floor are projected from the same plane as the
  // wheels and the traveller. The cart reaches the shoes at 48% progress.
  const scale=z=>1/(1+Math.max(-.55,z)*1.3);
  function point(x,k,y=0){return [vanish+(180+x-vanish)*k,hy+(feet-hy-y)*k]}
  const far=.25+.06*p;
  r(0,0,360,h,navy);
  const wallLeft=point(-192,far),wallRight=point(192,far);
  r(wallLeft[0],13,wallRight[0]-wallLeft[0],wallLeft[1],wall);
  const ceiling=feet-hy+218;
  const quad=(d,k,l,top,bottom,color)=>face(color,...point(d,k,top),...point(d,l,top),...point(d,l,bottom),...point(d,k,bottom));
  const across=(x,w,k,l,y,color)=>face(color,...point(x,k,y),...point(x+w,k,y),...point(x+w,l,y),...point(x,l,y));
  across(-190,380,far,1.82,0,floor);across(-190,380,far,1.62,ceiling,steel);
  for(const d of [-1,1]){
   const x=d*190;
   quad(x,far,1.66,ceiling,0,wall);
   quad(x,far,1.66,ceiling-18,ceiling-29,light);
   quad(x,far,1.66,19,0,navy);
   across(87*d,21,far,1.67,ceiling,light);
   across(117*d,13,far,1.76,0,'#fffff875');
   for(let i=0;i<3;i++)across(d*(24+i*56),1.7,far,1.76,0,joint)
  }
  // Rotating panels cast light onto moving tiles as the viewer runs.
  for(let j=12;j>=-1;j--){
   const z=(j-(p*9)%1)*.187;
   const k=Math.max(far,scale(z)),l=Math.max(far,scale(z+.187));
   if(k<=far||l>=1.37)continue;
   across(-190,380,k,k-.007,0,joint);across(-190,380,k-.007,k-.015,0,paper);
   across(-190,380,k,k-.01,ceiling,ink);
   for(const d of [-1,1]){
    const x=d*190;
    quad(x,k,l,ceiling-38,35,ink);
    quad(x,k-.006,l+.006,ceiling-43,42,steel);
    quad(x,k-.011,l+.008,ceiling-54,59,warm?'#783e43':navy);
    quad(x,k-.011,l+.008,ceiling-80,ceiling-103,edge);
    quad(x,k-.011,l+.008,105,73,light);
    quad(x,k-.011,l+.008,65,57,edge);
    quad(x,k,k-.012,ceiling,0,edge);
    const u=d*94;
    const mark=(j+Math.floor(p*9))%3;
    if(!mark){
     face('#fff3c49d',...point(u-18,k,0),...point(u,l,0),...point(u+18,k,0),
      ...point(u+9,k,0),...point(u,(2*l+k)/3,0),...point(u-9,k,0))
    }
   }
  }
  const mid=R((wallLeft[0]+wallRight[0])*.5),sy=R(wallLeft[1]);
  box(mid-45,sy-81,90,81,steel,ink,3);
  for(let i=0;i<4;i++){r(mid-41+21*i,sy-76,19,74,sky);r(mid-41+21*i,sy-53,19,38,light)}
  box(mid-53,sy-95,106,29,wall,ink,2);label(a.city.name,mid,sy-81,paper,15);
  person(c,mid+s.side*16,sy+8,'office',a.t,1,0,.92);
  person(c,mid-s.side*25,sy+26,'bag',a.t+.5,1,0,1.12);
  for(const d of [-1,1])box(180+d*66-3,-6,6,35,sky);
  box(78,20,204,62,navy,ink,3);r(81,75,198,4,gold);
  label((s.side===-1?'A':'B')+' 通道 · '+m.branch(s.side).shop+'旁',180,42,paper,19);
  r(94,59,172,7,steel);r(94,59,172*p,7,mint);
  const x=R(180+(a.x-180)*.83);
  const cartBehind=p>.66;
  function cargo(){
   if(!s.cart||p>.86)return;
   // Leave the grip, both rear wheels and the warning stripes visible
   // just ahead of a stopped passenger, on tall and short displays.
   const k=scale((.48-p)*1.78)*.97;
   const cx=R(vanish+(180-vanish)*k),cy=R(feet-74+(p<.48?(k-.97)*(feet-hy)*.56:(p-.48)*Math.max(591,(feet-hy)*2.1)));
   trolley(c,cx,cy,k);
   if(p<=.48){
    for(const d of [-1,1]){
     const left=cx+d*(60*k+Math.sin(a.t*8)*3);
     box(left-13,cy-33*k-11,26,23,gold,ink,2);
     for(let i=0;i<7;i++)r(left+d*i-2,cy-33*k-7+i,4,15-i*2,ink)
    }
   }
  }
  if(!cartBehind)cargo();
  box(x-22,feet+8,44,7,gold,ink,2);
  touristView.actor(c,a,x,feet,1.68,a.t,a.face,0);
  if(cartBehind)cargo();
  if(s.blocked||!a.forward){
   box(41,h-49,278,39,ink,navy,2);
   label(s.blocked?'推车挡路，按住蓝轨滑到边上':'按住前进，走完这段连廊',180,h-29,s.blocked?gold:paper,19)
  }
 }
 function route(c,a,h,t,view){
  c.save();
  if(a.tour.route.segment)corridor(c,a,h);
  else{drawExitFork(c,view||{h},a);wayfinder(c,a,h)}
  c.restore()
 }
 function map(canvas,a){
  const {route:m}=a.tour,c=canvas.getContext('2d'),{box,r,line,label}=draw(c);
  const coords=[[32,28],[108,28],[186,28],[32,78],[108,78],[260,28]];
  const names=['出口','商店','大厅','到达','寄存','出发'];
  r(0,0,292,124,'#e1f3eb');
  for(let i=1;i<m.path.length;i++){
   const [x,y]=coords[m.path[i-1]],[u,v]=coords[m.path[i]];
   line(x,y,u,v,5,teal)
  }
  coords.forEach(([x,y],i)=>{
   const here=m.node===i,seen=m.seen.has(i)||i===5;
   box(x-29,y-19,58,37,here?gold:seen?teal:'#cedbd7',seen?ink:'#a7c7c0',2);
   label(seen?names[i]:'?',x,y,here?ink:seen?paper:steel,18)
  });
  const caption=m.node===5?'已到达铁路出发':m.segment?'正在走'+(m.segment.side<0?' A':' B')+' 通道':!m.active?'出地铁后开始记录':m.revealed?'这个路口往'+m.marker+'走':'到路口看牌或问路';
  label('走错 '+m.wrong+' 次',218,75,steel,16);
  label(caption,146,111,ink,17);
  canvas.setAttribute('aria-label',m.path.map(i=>m.labels[i]).join('，')+'。'+caption)
 }
 return {route,map}
})();
