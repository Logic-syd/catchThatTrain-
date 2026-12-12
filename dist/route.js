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
  {from:-128,to:784,zone:'metro',paint:'#207f71'},
  {from:784,to:1584,zone:'up',paint:'#a15434'},
  {from:1584,to:2736,zone:'check',paint:'#277783'},
  {from:2736,to:5676,zone:'hall',paint:'#ab6837'}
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
 function paving(band){
  const {from,to,zone,paint}=band,h=to-from;
  const g=layer(width,h),base=layer(360,960);
  drawFloor(base,360,960,0,zone,0);
  // Fixed stone slabs across the whole floor; only the inlays turn.
  for(let y=0;y<h;y+=960)for(let x=0;x<width;x+=240)
   g.drawImage(base.canvas,48,0,240,960,x,y,240,960);
  const mark=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  for(let y=0;y<h;y+=2){
   const z=to-y,x=margin+Math.round(centre(z));
   for(const side of [-1,1]){
    const edge=x+180+side*130;
    mark(edge-3,y,6,2,paint+'66');mark(edge-1,y,2,2,'#ffffe990');
    mark(edge+side*6,y,2,2,paint+'88');
    if(zone==='up')mark(edge+side*9,y,3,2,'#ffb045aa')
   }
   if(zone==='up'&&y%16<11)mark(x+177,y,6,2,'#bc6d2d50');
  }
  // Individually painted directional chevrons, tangent to the turn.
  const arrows=zone==='metro'?[254,292,330,491]:zone==='up'?[859,903,947,1175,1219,1263]:
   zone==='check'?[1850,1890,1930,2145]:[2830,2872,2914,3280,3322,3364];
  for(const z of arrows){
   const slope=heading(z),x=margin+180+centre(z),y=to-z;
   for(let i=-16;i<=16;i+=2){
    const j=Math.abs(i)*.69;
    mark(Math.round(x+i-j*slope),Math.round(y+j+i*slope),3,6,paint+'a6')
   }
  }
  fixtures(g,band,base.canvas);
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
