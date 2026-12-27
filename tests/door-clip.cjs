// The canvas and input events are the real ones. Only the two controls
// and the hint below the playfield are redrawn for this silent demo.
// SLOW_DOOR=1 waits for the shoulder to clear before the next gesture.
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
  const asking=g.opening.called==null,door=g.inDoor&&!asking;
  const side=el.play.classList.contains('gapLeft')?-1:1;
  fill(8,y+36,196,75,'#448da5');fill(8,y+36,196,68,asking?'#84aab5':g.forward?'#69c8e3':'#8dddeb');
  fill(8,y+36,196,4,asking?'#adbcc7':'#c7f7ff');
  caption(el.moveLabel.textContent,106,y+58,20,ink);
  const pos=28+1.56*parseFloat(el.thumb.style.left);
  fill(28,y+83,156,10,'#38758e');
  for(const x of [67,106,145])fill(x,y+85,2,6,'#a4c4c6');
  if(door&&(!g.opening.committed||el.play.classList.contains('twist'))&&g.opening.beat<3){
   for(const distance of [51,68])for(let n=-4;n<=4;n++){
    const x=106+side*(distance-2*Math.abs(n));
    fill(x-5,y+86+n*2,11,5,ink);
   }
   for(const distance of [51,68])for(let n=-4;n<=4;n++){
    const x=106+side*(distance-2*Math.abs(n));
    fill(x-3,y+87+n*2,7,2,'#fff296')
   }
  }
  const active=door?g.opening.committed:g.forward;
  fill(pos-16,y+78,32,21,ink);fill(pos-14,y+80,28,16,active?'#ffe27d':paper);
  for(const dx of [-5,-1,3])fill(pos+dx,y+83,2,8,'#38758e');
  fill(215,y+36,137,75,'#cf6727');fill(215,y+36,137,68,gold);fill(215,y+36,137,4,paper);
  caption(el.actLabel.textContent,284,y+59,20,ink);
  caption(el.actSub.textContent,284,y+87,14,ink);
  // The white ring follows the physical touch, including over the sill.
  if(i>=12&&i<=15||g.forward){
   c.beginPath();c.arc(g.forward?106+offset:284,y+(g.forward?88:69),17,0,Math.PI*2);
   c.fillStyle='#fffbde44';c.fill();c.strokeStyle='#192239aa';c.lineWidth=5;c.stroke();
   c.strokeStyle=paper;c.lineWidth=3;c.stroke()
  }
  fs.writeFileSync(path.join(output,String(i).padStart(3,'0')+'.png'),canvas.toBuffer('image/png'))
 }
 const middle=rail.left+rail.width/2,beats=new Set(),gestures=[];
 const slow=process.env.SLOW_DOOR==='1',slide=[6,6,5,5];
 let offset=0,row=-1,readyAt=-5,bracedAt=null;
 for(let i=0;i<240;i++){
  if(i===12)excuse();
  if(i===29)touch('forward','down',4,middle);
  // Reverse 0.25 s into the squeeze. That short turn is also the nudge
  // for the next row, so crossing its threshold must not add another.
  if(i>=29&&g.opening.beat<3){
   if(g.braced){
    bracedAt??=i;
    assert(el.play.classList.contains('twist'));
    assert.equal(el.play.classList.contains('gapLeft'),g.doorDir===1)
   }
   const next=g.opening.beat+(g.braced&&!slow?1:0);
   if(next>row&&i>=readyAt+slide.length){
    row=next;
    readyAt=(g.braced?bracedAt:i)+5
   }
   const step=i-readyAt;
   if(step>=0&&step<slide.length){
    if(!step){
     if(row>g.opening.beat)assert(g.braced&&i===bracedAt+5);
     gestures.push(g.opening.rows[row].side)
    }
    offset+=slide[step]*gestures[row];
    touch('forward','move',4,middle+offset*rail.width/156)
   }
  }
  tick(50);beats.add(g.opening.beat);frame(i);
  if(g.z>=265)break
 }
 assert.deepEqual([...beats],[0,1,2,3]);
 assert(bracedAt!==null);assert.equal(g.opening.rows.some(r=>r.twist),!slow);
 assert.deepEqual(gestures,[g.opening.side,-g.opening.side,g.opening.side]);
 assert(!g.inDoor&&g.bump===0&&g.forward&&!g.holding);
 assert(g.z>=265&&Math.abs(g.x-180)<8,'held thumb should continue straight on the platform');
 touch('forward','up',4,middle+offset*rail.width/156);
 const z=g.z;tick(100);assert.equal(g.z,z);
 return {city:g.city.id,seed:g.seed,door:true}
};
