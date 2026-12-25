// Run from the capture directory described in ACCEPTANCE.md. Use frames
// from the actual game, including each shutter position saved on the train.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const dist=path.resolve(__dirname,'../dist');
GlobalFonts.registerFromPath(path.join(dist,'arrival.woff2'),'Arrival');
const page=createCanvas(792,2080),c=page.getContext('2d');
c.imageSmoothingEnabled=false;
const navy='#121f36',back='#243855',paper='#fff6d8',gold='#ffd36d',mint='#85ebc5',line='#47647f',sky='#a9c8df';
function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
function word(x,y,s,k,n,align='left'){
 c.textAlign=align;c.textBaseline='middle';c.font=n+'px Arrival,sans-serif';
 if(c.measureText(s).width>744)throw new Error('Caption too long '+s);
 c.fillStyle=k;c.fillText(s,x,y)
}
function dotted(y){
 for(let x=28;x<764;x+=18)rect(x,y,10,3,line)
}
async function shot(city,tag,nap=false){
 const file=(nap?'nap/':'')+'playthrough-'+city+'-normal-320-500-'+tag+'.png';
 const frame=await loadImage(file);
 if(frame.width!==360)throw new Error('Unexpected game capture '+file);
 return frame
}
async function cell(x,y,city,tag,station,action,nap=false){
 const frame=await shot(city,tag,nap);
 rect(x-3,y-3,366,frame.height+58,line);
 rect(x,y,360,52,back);rect(x,y,6,52,mint);
 word(x+17,y+27,station,paper,24);
 word(x+344,y+27,action,gold,20,'right');
 c.drawImage(frame,x,y+52)
}
async function main(){
 rect(0,0,792,2080,navy);
 rect(0,0,792,9,gold);rect(0,9,792,4,'#c96942');
 word(28,57,'我一定会赶上这趟车',paper,37);
 rect(589,34,175,46,mint);word(677,57,'游客篇 · 六站',navy,23,'center');
 dotted(98);
 const art=await shot('shanghai','waterfront');
 c.drawImage(art,26,123);
 word(410,152,'上海虹桥   →   杭州东',mint,25);
 word(410,209,'今天走了 23,487 步',gold,34);
 word(410,265,'酒店已经退了。',paper,23);
 word(410,302,'还剩 22:47 这趟末班车。',paper,23);
 rect(410,342,350,2,line);
 word(410,377,'上了地铁，你会拍张夜景，',sky,22);
 word(410,410,'还是设好闹钟，闭一会儿眼？',sky,22);
 await cell(26,454,'hangzhou','frame','杭州东','等框变绿，按快门');
 await cell(406,454,'beijing','alarm','北京南','闹钟响了，点醒自己',true);
 await cell(26,838,'shanghai','start','上海虹桥','先喊借过，再往外挤');
 await cell(406,838,'guangzhou','found-1','广州南','问站务，认准出发层',true);
 await cell(26,1320,'hangzhou','blocked-cart','杭州东','滑到边上绕开推车',true);
 await cell(406,1320,'wuhan','hall','武汉','留点体力冲长廊');
 dotted(1802);
 const end=await shot('zhengzhou','act-end');
 c.drawImage(end,0,40,360,236,26,1829,360,236);
 word(410,1850,'郑州东   ·   检票上车',gold,25);
 word(410,1898,'赶上了！这张夜景也带回家。',paper,22);
 const ids=['shanghai','beijing','guangzhou','hangzhou','wuhan','zhengzhou'];
 for(const [i,id] of ids.entries()){
  const x=410+(i%3)*120,y=1930+Math.floor(i/3)*70;
  rect(x,y,114,66,paper);
  c.drawImage(await shot(id,'souvenir'),x+3,y+3,108,60)
 }
 fs.writeFileSync(path.join(dist,'tourist.png'),page.toBuffer('image/png'));
 if(process.env.PROOF){
  const small=createCanvas(396,1040);
  small.getContext('2d').drawImage(page,0,0,396,1040);
  fs.writeFileSync('proof.png',small.toBuffer('image/png'))
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
