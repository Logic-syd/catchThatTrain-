// Plan of the interchange. z counts distance along the route, x is the
// runner's lane within it. Each bend has straight approaches at the readers.
const stationRoute=(()=>{
 const turns=[
  [165,500,0,52],        // train to metro exit
  [790,1060,52,-58],    // left into the arcade
  [1060,1332,-58,54],   // right to the escalators, both visible when choosing
  [1760,2140,54,-22],   // upstairs to security
  [2750,3060,-22,58],   // out of the baggage area
  [3130,3610,58,-34]    // line up for the long concourse sprint
 ];
 const centre=z=>{
  for(const [from,to,start,end] of turns){
   if(z<=from)return start;
   if(z<to)return start+(end-start)*smooth((z-from)/(to-from))
  }
  return -34
 };
 const camera=z=>Math.round(.8*centre(z)+.2*centre(z-96));
 const heading=z=>(centre(z+22)-centre(z-22))/44;
 const width=512,margin=76;
 const bands=[
  {from:-128,to:784,zone:'metro',paint:'#207f71',arrowInk:'#207f71a6'},
  {from:784,to:1584,zone:'up',arrowInk:'#ffebafb5'},
  {from:1584,to:2736,zone:'check',paint:'#277783',arrowInk:'#277783a6'},
  {from:2736,to:5676,zone:'hall',arrowInk:'#3864818c'}
 ];
 function layer(w,h){
  const sheet=document.createElement('canvas');
  sheet.width=w;sheet.height=h;
  const g=sheet.getContext('2d',{alpha:false});
  g.imageSmoothingEnabled=false;
  return g
 }
 // Each shop or bank of seats is a rigid piece of architecture. Set it
 // back far enough for the entire length of the bay to clear the path.
 function bayOffset(side,from,to){
  let x=side*centre(from);
  for(let z=from;z<=to;z+=6)x=Math.max(x,side*centre(z));
  return Math.round(side*x)
 }
 function fixtures(g,band,stone){
  const {zone,to,from}=band;
  const shops=zone==='up',hall=zone==='hall';
  const period=shops?800:hall?980:960;
  for(const side of [-1,1]){
   const left=side<0;
   const cuts=shops?shopBreaks(side):hall?concourseBreaks(side):Array.from({length:13},(_,i)=>i*80);
   const w=shops?178:hall?176:34;
   const sheet=layer(w,period);
   if(shops||hall){
    sheet.translate(left?128:w-488,0);
    if(shops)paintShops(sheet,side,0);else paintConcourse(sheet,side,0)
   }else sheet.drawImage(stone,left?0:326,0,w,period,0,0,w,period);
   for(let block=0;block<to-from;block+=period){
    for(let i=1;i<cuts.length;i++){
     const y=block+cuts[i-1],h=cuts[i]-cuts[i-1];
     const offset=bayOffset(side,to-y-h,to-y);
     const edge=margin+offset+(left?0:360)+side*(shops||hall?128:0);
     const x=left?edge:edge-w;
     // Continue the outer wall beyond the maximum camera excursion.
     g.fillStyle=shops?'#523d3e':hall?'#50667e':'#547686';
     if(left)g.fillRect(0,y,x+w,h);else g.fillRect(x,y,width-x,h);
     g.fillStyle='#1926442e';g.fillRect(left?x+w:x-5,y,5,h);
     g.drawImage(sheet.canvas,0,cuts[i-1],w,h,x,y,w,h)
    }
   }
  }
 }
 // Polished floors are drawn in world coordinates once per band.
 function polishedFloor(g,band){
  const hall=band.zone==='hall',height=band.to-band.from;
  const r=(x,y,w,h,tint)=>{g.fillStyle=tint;g.fillRect(Math.round(x),Math.round(y),w,h)};
  // Keep texture stable across font loads without consuming the gameplay RNG.
  let seed=3203;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const stone=hall?['#c9cecd','#cbd1d1','#c6cdcd','#cdd3d2','#cbd0cf']:['#a2978b','#a89b8c','#ab9f92','#a69b90','#a59889'];
  const w=hall?86:46,h=hall?70:38;
  for(let y=-7;y<height;y+=h)for(let x=-15;x<width;x+=w){
   r(x,y,w,h,stone[rand(stone.length)]);
   r(x,y,w,1,hall?'#aab4b8':'#8c8176');r(x,y,1,h,hall?'#afbabc':'#918577');
   r(x+1,y+1,w-1,1,'#fffff751');r(x+1,y+2,1,h-2,'#fffff72c');
   for(let n=0;n<10;n++){
    const ix=x+4+rand(w-8),iy=y+3+rand(h-6);
    r(ix,iy,1+rand(3),1,rand(2)?'#37414c1b':'#fffee832')
   }
  }
  const mid=y=>margin+180+Math.round(centre(band.to-y));
  if(hall)skylights(r,rand,mid,height);
  else shopLights(r,rand,mid,height)
 }
 function skylights(r,rand,mid,height){
  // Reflection of a bay of the station roof in the large polished slabs.
  for(let y=-33;y<height;y+=230){
   const mx=mid(y+43);
   r(0,y-18,width,13,'#738a9c1d');r(0,y-5,width,3,'#f5f7ea9a');
   r(0,y+83,width,11,'#677f9319');
   for(let j=-3;j<3;j++){
    const x=mx+35*j;
    r(x,y,33,78,'#e1f4ff85');r(x,y,33,4,'#faffff8f');
    r(x+1,y+27,31,44,'#e1ecfd58');r(x+1,y+6,3,69,'#d0e4ffb2');
    r(x+2,y+71,29,2,'#ffffff82');r(x+3,y+75,23,1,'#ffffff9c');
    r(x+33,y+2,2,71,'#7691a32a');
    for(let b=0;b<10;b++)r(x+rand(24),y+rand(74),1+rand(8),1,'#fffffe72')
   }
   for(let j=-2;j<=2;j++)for(const yy of [y-12,y+91,y+184]){
    const x=mid(yy)+j*48+13;
    for(const dx of [-5,3]){
     r(x+dx-2,yy-3,7,10,'#fff6b644');r(x+dx,yy,3,5,'#fffceada');
     r(x+dx,yy,3,2,'#fffffd')
    }
   }
  }
  for(let y=0;y<height;y+=2)for(const d of [-1,1]){
   const x=mid(y)+d*121;
   r(x-6,y,13,2,'#6a859338');r(x-1,y,2,2,'#617e8c88');r(x-3*d,y,1,2,'#ffffeddb')
  }
 }
 function shopLights(r,rand,mid,height){
  // Edge trim curves around each bay. The coloured reflections sit by the shops.
  for(const d of [-1,1]){
   for(let y=0;y<height;y+=2){
    const x=mid(y)+d*125;
    r(x-6,y,13,2,'#645a53');r(x-4,y,9,2,'#73675d');r(x-d*4,y,2,2,'#e9b573');
    r(x+d*5,y,1,2,'#f9d292');if(y%38===0)r(x-6,y,13,1,'#463c3b');
   }
   for(let y=d===1?-31:69;y<height;y+=186){
    const x=mid(y+40)+d*88,cold=(d===1&&y<400)||(d===-1&&y>380);
    const color=cold?'#81eced':'#ffb341';
    for(let i=0;i<32;i++){
     const x1=x+d*(i-17)*2;
     r(x1,y,2,125,color+'0b');r(x1,y+18,2,84,color+'20');
     if(i%3)r(x1,y+17+rand(16),2,37+rand(45),color+'28')
    }
    for(let j=0;j<20;j++)r(x-23+rand(39),y+20+rand(80),3+rand(10),1,cold?'#d6ffff5c':'#fff3b953')
   }
  }
  for(let y=-46;y<height;y+=190){
   const x=mid(y+72);
   for(const d of [-1,1]){
    const u=x+d*65;
    r(u-10,y,21,145,'#ffecbe10');r(u-5,y+5,11,132,'#ffe9b530');
    r(u-2,y+8,5,129,'#fff3cd46');r(u,y+15,2,114,'#fffbe687');
    for(let i=0;i<9;i++)r(u-4+rand(8),y+rand(134),2+rand(4),1,'#fff6ca80')
   }
   for(const d of [-1,1])for(let n=0;n<2;n++){
    const u=mid(y+153)+d*(65+n*9);
    r(u-3,y+150,7,8,'#ffdf9260');r(u-1,y+151,3,4,'#ffeebb')
   }
  }
 }
 function tiledFloor(g,band,mark){
  const {from,to,zone,paint}=band,h=to-from;
  const base=layer(360,960);
  drawFloor(base,360,960,0,zone,0);
  // Fixed stone slabs across the whole floor; only the inlays turn.
  for(let y=0;y<h;y+=960)for(let x=0;x<width;x+=240)
   g.drawImage(base.canvas,48,0,240,960,x,y,240,960);
  for(let y=0;y<h;y+=2){
   const z=to-y,x=margin+Math.round(centre(z));
   for(const side of [-1,1]){
    const edge=x+180+side*130;
    mark(edge-3,y,6,2,paint+'66');mark(edge-1,y,2,2,'#ffffe990');
    mark(edge+side*6,y,2,2,paint+'88');
   }
  }
  return base.canvas
 }
 function paving(band){
  const {from,to,zone,arrowInk}=band,h=to-from;
  const g=layer(width,h);
  const mark=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  let stone;
  if(zone==='up'||zone==='hall')polishedFloor(g,band);
  else stone=tiledFloor(g,band,mark);
  // Individually painted directional chevrons, tangent to the turn.
  const arrows=zone==='metro'?[254,292,330,491]:zone==='up'?[859,903,947,1175,1219,1263]:
   zone==='check'?[1850,1890,1930,2145]:[2830,2872,2914,3280,3322,3364];
  for(const z of arrows){
   const slope=heading(z),x=margin+180+centre(z),y=to-z;
   for(let i=-16;i<=16;i+=2){
    const j=Math.abs(i)*.69;
    mark(Math.round(x+i-j*slope),Math.round(y+j+i*slope),3,6,arrowInk)
   }
  }
  fixtures(g,band,stone);
  mark(0,h-4,width,3,'#334961aa');mark(0,h-1,width,1,'#ffffdd');
  return g.canvas
 }
 // Cache world-sized tiles, not a series of warped screen frames. A
 // phone needs at most two cropped blits for the scrolling background.
 function paint(c,scroll,cam,h){
  const high=Math.round(scroll),low=high-h;
  for(const band of bands){
   const hi=Math.min(band.to,high),lo=Math.max(band.from,low);
   if(hi<=lo)continue;
   if(!band.canvas)band.canvas=paving(band);
   c.drawImage(band.canvas,margin+cam,band.to-hi,360,hi-lo,0,high-hi,360,hi-lo)
  }
 }
 if(typeof document!=='undefined'&&document.fonts)document.fonts.ready.then(()=>{bands[1].canvas=null});
 return {centre,camera,heading,paint}
})();
