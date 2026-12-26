// Regenerate the instantaneous loading frame and a strip of actual
// animated keyframes. As in playthrough.cjs the DOM buttons are not baked in.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const dist=path.resolve(__dirname,'../dist');
const ctx=vm.createContext({document:{createElement:()=>createCanvas(1,1)},Path2D});
for(const f of ['game','worker-view','tourist-view','runner','skyline','dusk','front']){
 const filename=path.join(dist,f+'.js');
 vm.runInContext(fs.readFileSync(filename,'utf8'),ctx,{filename})
}
const {CITIES,frontScene}=vm.runInContext('({CITIES,frontScene})',ctx);
const sheet=createCanvas(1088,453);
const c=sheet.getContext('2d');
c.fillStyle='#18233d';c.fillRect(0,0,sheet.width,sheet.height);
for(const [i,city,role] of [[0,'shanghai','student'],[1,'beijing','worker'],[2,'hangzhou','tourist']]){
 const screen=createCanvas(360,670);
 frontScene.paint(screen,CITIES[city],role,i/3);
 if(i===0)fs.writeFileSync(path.join(dist,'boarding.png'),screen.toBuffer('image/png'));
 c.drawImage(screen,i*364,0)
}
fs.writeFileSync(path.join(dist,'opening.png'),sheet.toBuffer('image/png'));
