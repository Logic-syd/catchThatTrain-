// Run in a folder containing the 320px and jam/ playthrough keyframes.
// The six captures come from real runs. Render the other two scenes with
// the same production art and fonts, then typeset captions around them.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas,Path2D,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const dist=path.resolve(__dirname,'../dist');
GlobalFonts.registerFromPath(path.join(dist,'arrival.woff2'),'Arrival');
const ctx=vm.createContext({document:{createElement:()=>createCanvas(1,1)},Math,Path2D});
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
for(const [,file] of html.matchAll(/script src="([^"?]+)/g)){
 if(file!=='input.js')vm.runInContext(fs.readFileSync(path.join(dist,file),'utf8'),ctx)
}
const {officeView,CITIES,Packing,Workday,Rush,art}=vm.runInContext('({officeView,CITIES,Packing,Workday,Rush,art})',ctx);
const office=createCanvas(360,306),start=new Packing(CITIES.shanghai);
officeView.paint(office,start,1.25);
const train=createCanvas(360,236),last=new Rush(500);last.crowdedRoute('full','zhengzhou');
const packed=new Packing(last.city);[true,false,true].forEach((value,i)=>packed.choose(i,value));
new Workday(last,packed);
art.scene(train,.23,'win',last.gates[3].labels[last.gates[3].correct],last.city,last.work);
const ink='#152038',white='#fff7dd',mint='#99e7d5',gold='#ffd052',header='#263c58';
// Capture the office decisions after the laptop has finished closing.
const strip=createCanvas(1088,380),stripCtx=strip.getContext('2d');
const scene=createCanvas(360,306),run=new Packing(CITIES.shanghai);
stripCtx.fillStyle=ink;stripCtx.fillRect(0,0,1088,380);
stripCtx.textBaseline='middle';
for(let i=0;i<3;i++){
 const x=364*i;
 officeView.paint(scene,run,i+1.25);
 officeView.paint(scene,run,i+1.7);
 stripCtx.drawImage(scene,x,0);
 stripCtx.fillStyle=gold;stripCtx.font='16px Arrival';stripCtx.fillText(run.page.speaker,x+16,329);
 stripCtx.fillStyle=white;stripCtx.font='18px Arrival';stripCtx.fillText(run.page.text,x+8,355);
 run.choose(i,true)
}
fs.writeFileSync(path.join(dist,'office.png'),strip.toBuffer('image/png'));
const sheet=createCanvas(768,2048),c=sheet.getContext('2d');
const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
function line(s,x,y,t,n,align='left'){
 c.font=n+'px Arrival,sans-serif';c.fillStyle=t;c.textAlign=align;c.textBaseline='middle';
 c.fillText(s,x,y)
}
rect(0,0,768,2048,ink);rect(0,0,768,6,gold);
line('我一定会赶上这趟车',18,47,white,37);
line('打工人篇   /   春运回家',750,48,mint,24,'right');
rect(18,84,732,2,'#49647a');
const picks=[
 ['office','公司','带份年货回家'],
 ['shanghai','上海虹桥','拖箱挤下车','start'],
 ['wuhan','武汉','老板又来催','work'],
 ['beijing','北京南','安检先放杯','coffee-drag'],
 ['hangzhou','杭州东','袋子松了','act-bag'],
 ['guangzhou','广州南','提箱过缝','act-wheel'],
 ['zhengzhou','郑州东','稳住再刷证','coffee-ready'],
 ['end','上车啦','给妈妈报平安']
];
(async()=>{
 for(const [i,[id,station,action,tag]] of picks.entries()){
  const x=18+372*(i%2),y=100+474*Math.floor(i/2);
  rect(x,y,360,460,header);rect(x,y,6,56,gold);
  line(station,x+18,y+28,white,26);line(action,x+344,y+28,gold,22,'right');
  if(id==='office'){
   c.drawImage(office,x,y+56);
   line(start.page.speaker,x+16,y+390,gold,18);
   line(start.page.text,x+8,y+425,white,18)
  }else if(id==='end'){
   c.drawImage(train,x,y+56);
   line('我',x+20,y+327,mint,18);
   line('“妈，我和枣馍都上车啦！”',x+8,y+358,white,21);
   line('妈妈',x+20,y+395,gold,18);
   line('“好，年夜饭等你呢。”',x+8,y+426,white,21)
  }else{
   const folder=id==='guangzhou'?'jam/':'';
   const pic=await loadImage(folder+'playthrough-'+id+'-normal-320-500-'+tag+'.png');
   if(pic.width!==360||pic.height!==404)throw new Error('unexpected game canvas size');
   c.drawImage(pic,x,y+56)
  }
 }
 line('六条独立路线   /   触控模拟画面   /   车票与路线均为游戏设定',384,2015,mint,20,'center');
 fs.writeFileSync(path.join(dist,'worker.png'),sheet.toBuffer('image/png'));
})()
