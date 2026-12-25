// Special chapter actions use the same coordinates for painting and touch.
const chapterView=(()=>{
 const ink='#19263d',steel='#456482',ice='#9abcc9',white='#fffbe8',yellow='#ffcb48',
       orange='#e27a2d',mint='#87e8c1',teal='#087568',red='#cb493a';
 function tools(c){
  function rect(x,y,w,h,k){
   c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function box(x,y,w,h,k,border=ink,d=3){
   rect(x,y,w,h,border);rect(x+d,y+d,w-d*2,h-d*2,k)
  }
  function label(msg,x,y,k,size){
   c.font=size+'px Arrival,sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=k;c.fillText(msg,Math.round(x),Math.round(y))
  }
  return {rect,box,label}
 }
 function spot(a,h){
  const kind=a.needs,tray=kind==='tray';
  const x=180,y=Math.round(h*.46);
  return {x,y,left:x-120,top:y-66,w:240,h:135,kind,name:tray?(a.profile?'按住放稳行李':'按住放稳黄包'):'确认 2F 出发'}
 }
 function action(c,a,h){
  const {rect,box,label}=tools(c),{x,y}=spot(a,h);
  c.save();c.translate(x,y);
  rect(-180,-y,360,h,'#101d373f');
  box(-120,-66,240,135,ink,ink);
  const color=a.tray?steel:a.city.accent;
  box(-117,-63,234,84,ink,color,3);
  if(a.tray){
   const f=a.tray.progress;
   // The yellow backpack slides onto the rollers while the reader is held.
   box(17,-37,84,41,ice,steel);
   for(let i=0;i<8;i++)rect(22+i*10,-33,5,33,'#d7e6ea');
   box(10,-10,98,20,steel,ice,2);
   for(let i=0;i<5;i++)rect(20+i*17,-4,9,7,'#243b5c');
   c.save();c.translate(Math.round(-61+120*smooth(f)),-5);
   if(a.tour){
    touristView.carry(c,12,0,2);touristView.pack(c,-15,0,1.83)
   }else if(a.work){
    workerView.luggage(c,6,0,1.9,a.work.gift);workerView.computer(c,-15,2,1.45)
   }else{
   box(-10,-49,20,15,ink,orange);
   box(-23,-43,46,46,orange);rect(-20,-39,40,30,yellow);
   box(-18,-28,36,5,ink);rect(10,-26,4,7,white);
   box(-17,-18,34,17,orange,ink,2);rect(-8,-14,16,5,white);
   }
   c.restore();
   if(f<.3)for(let i=0;i<9;i++)rect(-5+i,-27+i,4,18-2*i,yellow);
   box(-116,18,232,47,orange);
   rect(-113,21,226,32,yellow);
   label(a.tray.held?'放稳再松手':a.profile?'按住放行李':'按住放包',0,38,ink,21);
   rect(-108,54,216,7,ink);rect(-108,54,f*216,7,mint)
  }else{
   label('2F',-69,-19,yellow,38);rect(-29,-47,2,52,color);
   label('铁路出发',41,-33,white,22);label('进站安检',41,-8,mint,16);
   box(-116,18,232,47,orange);rect(-113,21,226,35,yellow);
   label('点击确认楼层',0,40,ink,20)
  }
  c.restore()
 }
 function lift(c,a,v){
  const {rect,box,label}=tools(c),{h,feet}=v;
  const f=a.ride.age/a.ride.duration;
  const split=Math.round(116*(1-smooth(f*6)+smooth((f-.84)/.16)));
  const top=Math.round(h*.24);
  rect(0,0,360,h,steel);rect(0,feet,360,h-feet,ice);
  for(let i=0;i<6;i++)rect(0,feet+8+i*12,360,3,steel);
  box(32,top-12,296,feet-top+23,ice);
  box(54,top,252,feet-top+5,f>.5?mint:'#afd0de');
  for(const d of [-1,1]){
   c.save();c.translate(180,0);c.scale(d,1);
   const w=125-split;
   box(split,top,w,feet-top+5,ice);
   if(w>55){
    rect(split+4,top+3,18,feet-top-1,'#c4e0ea');
    rect(split+w-24,top+3,20,feet-top-1,'#7c9fb5');
    rect(split+5,top+27,w-9,11,a.city.accent);
    rect(split+5,top+40,w-9,3,white)
   }
   c.restore()
  }
  box(71,top-62,218,49,ink,ice);
  label(f<.72?'1F':'2F',117,top-37,yellow,26);
  for(let i=0;i<8;i++)rect(155-i,top-49+i,2*i+1,2,mint);
  rect(152,top-43,7,14,mint);
  label('直梯上行',223,top-37,white,20);
  box(307,top+29,42,108,steel);
  for(let i=0;i<3;i++)box(316,top+39+31*i,24,24,i===0?yellow:ice);
  rect(15,top+2,7,feet-top,ink);rect(15,feet-(feet-top)*f,7,(feet-top)*f,mint)
 }
 function detour(c,a,v){
  // Track the opening in world space, including when the runner is stopped.
  const {rect,box}=tools(c),b=a.link,d=b.post-b.travelled;
  const s=v.scale(d),x=v.X(180,s),y=v.Y(s);
  for(let pos=0;pos<=b.length;pos+=54){
   const t=v.scale(pos-b.travelled);
   if(pos-b.travelled< -40)continue;
   c.save();c.translate(v.X(180+101*b.side,t),v.Y(t));c.scale(t,t);
   for(let k=0;k<8;k++)rect(-k*2,-6+k,4*k+2,2,yellow);
   c.restore()
  }
  if(d< -18)return;
  c.save();c.translate(x,y);c.scale(b.side*s,s);
  for(const xx of [-149,-63,31]){
   rect(xx-13,-6,26,9,ink);box(xx-6,-70,13,70,steel);rect(xx-4,-67,9,10,yellow)
  }
  box(-154,-58,190,35,white);
  for(let j=0;j<10;j++)for(let n=0;n<6;n++)rect(-151+j*18+n,-55+5*n,10,5,red);
  rect(-151,-18,185,6,steel);c.restore()
 }
 return {spot,action,lift,detour}
})();
