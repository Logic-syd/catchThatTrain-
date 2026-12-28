// Real input events and a production canvas. Recompose only the route and
// live hint outside the playfield, without covering the moving steps.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
module.exports=function clip({g,el,draw,rail,touch,tick,output}){
 assert(g.escalatorStart);
 fs.mkdirSync(output,{recursive:true});
 const h=el.world.height,scene=createCanvas(360,h+82),c=scene.getContext('2d');
 c.imageSmoothingEnabled=false;
 const ink='#192239',white='#fff8df',mint='#99e7d5',gold='#ffc345';
 const fill=(x,y,w,b,k)=>{c.fillStyle=k;c.fillRect(x,y,w,b)};
 function caption(line,x,y,color,size,align='center'){
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
  c.font=size+'px Arrival,sans-serif';c.fillText(line,x,y)
 }
 const finger=(event,ratio)=>touch('forward',event,1,rail.left+rail.width*ratio);
 let pinned=0,passed=false,called=false;
 for(let i=0;i<280;i++){
  if(i===12){finger('down',.09);touch('act','down',2)}
  if(g.ride?.pinned){
   pinned++;
   if(pinned===88)finger('move',.87);
   if(pinned===108)finger('move',.09);
   assert(!g.running&&!g.ride.walking);
   passed ||= g.gate.riders.some(p=>p.hurryAt!=null&&p.z>g.z)
  }
  tick(50);draw(el.world,g);
  fill(0,0,360,h+82,ink);
  caption(el.time.textContent,12,20,gold,20,'left');
  caption(el.stage.textContent,179,20,white,16);
  caption(el.meter.textContent,347,20,mint,14,'right');
  fill(0,38,360,4,'#537089');fill(0,38,Math.round(360*g.progress),4,gold);
  c.drawImage(el.world,0,42);
  const call=el.hint.getAttribute('data-stop')==='广播';
  if(call)called=true;
  caption(el.hint.textContent,180,h+62,call?gold:white,17);
  fs.writeFileSync(path.join(output,String(i).padStart(3,'0')+'.png'),scene.toBuffer('image/png'));
  if(g.stage===2&&g.z>g.gates[1].z+g.gates[1].length+76)break
 }
 assert(pinned>=142&&pinned<=144&&called&&passed&&g.stage===2);
 return {city:g.city.id,seed:g.seed,pinned}
};
