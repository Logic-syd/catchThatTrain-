// Generate the static loading fallback and three full frames of the live menu.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const dist=path.resolve(__dirname,'../dist');
GlobalFonts.registerFromPath(path.join(dist,'arrival.woff2'),'Arrival');
const ctx=vm.createContext({document:{createElement:()=>createCanvas(1,1)},Path2D});
for(const f of ['game','people','worker-view','tourist-view','commuters','spring','lounge','travellers','front']){
 const filename=path.join(dist,f+'.js');
 vm.runInContext(fs.readFileSync(filename,'utf8'),ctx,{filename})
}
const {CITIES,frontScene}=vm.runInContext('({CITIES,frontScene})',ctx);
const sheet=createCanvas(1088,670);
const c=sheet.getContext('2d');
c.fillStyle='#18233d';c.fillRect(0,0,sheet.width,sheet.height);
for(const [i,city,role] of [[0,'shanghai','student'],[1,'beijing','worker'],[2,'hangzhou','tourist']]){
 const screen=createCanvas(360,670);
 if(!i){
  frontScene.paint(screen,CITIES[city],role,0,false,true,true);
  fs.writeFileSync(path.join(dist,'boarding.png'),screen.toBuffer('image/png'))
 }
 frontScene.paint(screen,CITIES[city],role,i/3);
 c.drawImage(screen,i*364,0)
}
fs.writeFileSync(path.join(dist,'opening.png'),sheet.toBuffer('image/png'));
