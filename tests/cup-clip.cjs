// Capture the two worker gestures. SIP_CLIP=1 records only security.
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
 function show(g,title,n,point){
  for(let i=0;i<n;i++){
   tick(50);draw(el.world,g);
   frame(el.world,title,el.hint.textContent,point)
  }
 }
 return {
  office(i){
   if(!i)motive=el.packLoad.textContent;
   for(let j=0;j<[12,9,20][i];j++){tick(50);frame(el.officeScene,el.packTitle.textContent,motive)}
  },
  security(g){
   const title='安检  ·  先刷身份证';
   show(g,title,14);
   const [x,y,w,h]=['left','top','width','height'].map(k=>parseFloat(el.reader.style[k]));
   show(g,title,3,[x+w/2,y+h/2]);
   assert.equal(g.needs,'check')
  },
  gesture({g,first,spill,press,x,y}){
   const b=g.work.coffee,hold=process.env.SIP_HOLD==='1';
   const title=first?'安检  ·  '+(spill?'抬杯太急':hold?'按住喝一口':'上滑喝一口'):
    '检票  ·  '+(spill?'松手太急':'端稳再刷证');
   const record=(n,lift)=>show(g,title,n,lift===undefined?null:[x,y-lift]);
   record(spill?13:22);
   press('down');
   let lift=0;
   if(first){
    if(hold&&!spill)record(15,0);
    else{
     record(spill?1:3,0);
     const steps=spill?2:8;
     for(let j=1;j<=steps;j++){
      lift=(spill?136:60)*j/steps;
      press('move',lift);record(1,lift)
     }
    }
   }else{record(spill?3:12,0);assert.equal(b.ready,!spill)}
   press('up',lift);
   assert.equal(b.wipe>0,spill);
   record((spill?27:0)+(first?24:19));
   assert(first?b.sipped:b.scanned)
  }
 }
}
