// Capture pointer gestures in two complete office-to-station playthroughs.
// Only the strip above the canvas, the touch marker and hint styling are added.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
module.exports=function recorder(el,draw,tick,output){
 fs.mkdirSync(output,{recursive:true});
 const h=el.world.height,canvas=createCanvas(360,h+88),c=canvas.getContext('2d');
 c.imageSmoothingEnabled=false;
 const ink='#192239',gold='#ffd159',paper='#fff8e0',mint='#99e7d5';
 function write(line,x,y,color,size,align='center'){
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
  c.font=size+'px Arrival,sans-serif';c.fillText(line,x,y)
 }
 let index=0;
 function frame(source,title,line,point){
  c.fillStyle=ink;c.fillRect(0,0,360,h+88);
  write('打工人篇',13,21,gold,19,'left');
  write(title,347,21,paper,18,'right');
  c.fillStyle=gold;c.fillRect(0,40,360,3);
  const y=43+Math.round((h-source.height)/2);
  c.drawImage(source,0,y);
  if(point){
   c.beginPath();c.arc(point[0],y+point[1],15,0,Math.PI*2);
   c.fillStyle='#19223966';c.fill();c.strokeStyle=ink;c.lineWidth=5;c.stroke();
   c.strokeStyle=paper;c.lineWidth=3;c.stroke()
  }
  write(line,180,h+66,mint,17);
  fs.writeFileSync(path.join(output,String(index++).padStart(3,'0')+'.png'),canvas.toBuffer('image/png'))
 }
 let motive;
 return {
  office(i){
   if(!i)motive=el.packLoad.textContent;
   for(let j=0;j<[12,9,20][i];j++){tick(50);frame(el.officeScene,el.packTitle.textContent,motive)}
  },
  gesture({g,first,spill,press,x,y}){
   const b=g.work.coffee;
   const title=(first?'安检':'检票')+'  ·  '+(spill?'松手太急':first?'先腾只手':'端稳再刷证');
   const show=(n,point)=>{
    for(let i=0;i<n;i++){
     tick(50);draw(el.world,g);
     frame(el.world,title,el.hint.textContent,point)
    }
   };
   const touch=p=>[x+184*p,y];
   show(spill?13:24);
   press('down');show(first?4:spill?3:12,touch(0));
   if(first){
    const steps=spill?4:13;
    for(let j=1;j<=steps;j++){press('move',j/steps);show(1,touch(j/steps))}
    if(!spill)show(12,touch(1))
   }
   assert.equal(b.ready,!spill);
   press('up',Number(first));
   assert.equal(b.wipe>0,spill);
   show(spill?42:19);
   assert(first?b.parked:b.scanned)
  }
 }
}
