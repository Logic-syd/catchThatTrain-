// The canvas and input events are the real ones. Only the two controls
// and the hint below the playfield are redrawn for this silent demo.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
module.exports=function clip({el,g,draw,excuse,rail,touch,tick,output}){
 fs.mkdirSync(output,{recursive:true});
 const y=el.world.height,canvas=createCanvas(360,y+120),c=canvas.getContext('2d');
 c.imageSmoothingEnabled=false;
 const paper='#fff8df',ink='#192239',gold='#ffbf3d';
 const fill=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(Math.round(x),y,w,h)};
 function caption(text,x,y,size,color){
  c.textAlign='center';c.textBaseline='middle';c.font=size+'px Arrival,sans-serif';
  c.fillStyle=color;c.fillText(text,x,y)
 }
 function frame(i){
  draw(el.world,g);
  c.drawImage(el.world,0,0);
  fill(0,y,360,120,ink);
  caption(el.hint.textContent,180,y+17,16,paper);
  fill(8,y+36,196,75,'#448da5');fill(8,y+36,196,68,g.forward?'#67c8df':'#8dddeb');
  fill(8,y+36,196,4,'#c7f7ff');
  caption(el.moveLabel.textContent,106,y+58,20,ink);
  fill(28,y+83,156,10,'#38758e');
  for(const x of [67,106,145])fill(x,y+85,2,6,'#a4c4c6');
  const on=!el.opening.hidden;
  if(on){
   const mx=28+1.56*parseFloat(el.opening.style.left);
   fill(mx-14,y+74,28,28,paper);fill(mx-12,y+76,24,24,'#0b5b4b');fill(mx-10,y+78,20,20,'#4bffad')
  }
  const pos=28+1.56*parseFloat(el.thumb.style.left);
  fill(pos-7,y+76,14,24,ink);fill(pos-5,y+78,10,18,g.forward?gold:paper);
  fill(pos-1,y+82,2,10,ink);
  fill(215,y+36,137,75,'#cf6727');fill(215,y+36,137,68,gold);fill(215,y+36,137,4,paper);
  caption(el.actLabel.textContent,284,y+59,20,ink);
  caption(el.actSub.textContent,284,y+87,14,ink);
  // A light outline follows the active fingertip.
  if(i>=11&&i<17||g.forward){
   c.beginPath();c.arc(g.forward?pos:284,y+(g.forward?88:69),18,0,Math.PI*2);
   c.fillStyle='#fffbde44';c.fill();
   c.strokeStyle=paper;c.lineWidth=3;c.stroke()
  }
  fs.writeFileSync(path.join(output,String(i).padStart(3,'0')+'.png'),canvas.toBuffer('image/png'))
 }
 let prior=0,aim=180,last=0;
 for(let i=0;i<136;i++){
  if(i===14)excuse();
  const beat=g.opening.beat;
  if(beat!==prior){prior=beat;last=i}
  if(i>=26){
   if(i-last>=10)aim+=Math.max(-10,Math.min(10,(g.inDoor?g.doorAim:180)-aim));
   touch('forward',i===26?'down':'move',4,rail.left+(aim-50)/260*rail.width)
  }
  tick(50);
  frame(i);
  if(g.z>=225)break
 }
 assert(!g.inDoor&&g.bump===0&&!g.holding&&prior===3);
 return {city:g.city.id,seed:g.seed,door:true}
};
