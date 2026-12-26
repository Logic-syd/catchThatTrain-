// The title is hand-lettered on an 18-unit grid. Bake the bevel and
// outlines once so the logo does not depend on a font finishing its download.
const frontScene=(()=>{
 const R=Math.round,ink='#17203f',light='#fff9dc',gold='#ffd83b';
 let logo,engine;
 function sheet(w,h){
  const pic=document.createElement('canvas');pic.width=w;pic.height=h;
  return pic
 }
 function wordmark(){
  const art=sheet(360,144),c=art.getContext('2d');
  const letters={
   我:[[1,1,6,2],[5,0,3,2],[3,2,2,15],[0,5,18,2],[0,11,5,2],[5,10,3,2],[1,16,3,2],
     [9,0,2,8],[10,7,2,5],[11,11,2,3],[12,13,2,2],[13,14,2,2],[14,15,4,3],[16,13,2,3],
     [13,0,2,2],[15,1,2,2],[14,8,2,2],[13,10,2,2],[11,12,2,2],[9,13,2,3],[7,15,2,2]],
   一:[[0,7,18,3]],
   定:[[7,0,4,3],[0,2,18,2],[0,4,3,3],[15,4,3,3],[4,6,10,2],[8,8,3,8],[10,10,6,2],[3,10,2,5],
     [2,13,2,3],[0,15,3,3],[4,13,3,2],[6,14,3,2],[7,15,11,3]],
   会:[[7,0,4,2],[5,2,3,2],[10,2,3,2],[3,3,3,2],[12,3,3,2],[0,5,3,2],[15,5,3,2],[4,6,10,2],
     [0,10,18,2],[5,12,3,2],[4,13,3,3],[2,15,14,2],[12,13,3,2],[14,15,3,3]],
   赶:[[3,0,2.6,8],[0,2,8.5,2],[0,6,9,2.4],[4,8,2.5,7],[6,10,3,2],[1,10,2,5],[0,15,2.6,3],[3,13,3,2],[5,14,3,2],[6,15,12,3],
     [10,0,8,2.5],[12.5,2,2.5,12],[9.5,6,8.5,2.4]],
   上:[[6,0,3,17],[9,6,8,3],[0,14,18,3]],
   这:[[0,0,3,2],[1.5,2,3,2.5],[0,7,4.5,2.5],[2,9,2.5,6],[0,15,3,3],[4,13,3,2],[6,15,12,3],
     [9.5,0,3,3],[5.5,2,12.5,2.5],[13.5,4,2.5,3],[12,6,2.5,2],[10,8,3,2.5],[8,10,3,2],[6,11.5,3,2],
     [6.5,6,2.5,2],[8,7.5,3,2],[12.5,9.5,3,2],[15,11.5,3,2]],
   趟:[[3,0,2.2,8],[.5,2,7,2],[0,6,7.5,2],[4,8,2.2,8],[5,10,2.5,2],[1,10,1.8,5],[0,14,2.5,4],[3,13,3,2],[5,14,3,2],[6,15.5,12,2.5],
     [12,0,2.4,6],[8.5,1,2,2.5],[16,1,2,2.5],[8.5,5,9.5,2],[8.5,6,1.8,8],[16.4,6,1.6,8.5],[11.3,8,4.1,1.5],[11.3,12,4.1,1.5],[11.3,9,1.4,3],[14,9,1.4,3]],
   车:[[6,0,3,4],[0,2,18,2],[4.5,4,2.5,2],[3,5,2.5,2],[1.5,7,15,2],[8,5,2.6,13],[0,11,18,2.5]]
  };
  function row(text,left,y,s,step,top){
   const face=sheet(360,144),f=face.getContext('2d');
   f.fillStyle=light;
   for(let j=0;j<text.length;j++){
    const x=left+j*step;
    for(const [a,b,w,h] of letters[text[j]]){
     const x1=R(a*s),y1=R(b*s);
     f.fillRect(x+x1,y+y1,R((a+w)*s)-x1,R((b+h)*s)-y1)
    }
   }
   const edge=sheet(360,144),e=edge.getContext('2d');
   for(let yy=-5;yy<=5;yy++){
    const w=5-Math.max(0,Math.abs(yy)-3);
    for(let xx=-w;xx<=w;xx+=2)e.drawImage(face,xx,yy)
   }
   function color(pic,k,x=0,dy=0){
    const t=pic.getContext('2d');
    t.globalCompositeOperation='source-in';t.fillStyle=k;t.fillRect(0,0,360,144);c.drawImage(pic,x,dy)
   }
   color(edge,'#fff2b0',0,7);color(edge,ink,0,5);color(edge,ink);
   color(face,top?'#367ca1':'#9b3d22',0,2);
   color(face,top?'#91dce7':'#f98121',0,1);
   const grad=f.createLinearGradient(0,y,0,y+18*s);
   const colors=top?['#ffffff','#fffbe1','#e2f5ee']:['#fff276','#ffcf33','#ffab23'];
   grad.addColorStop(0,colors[0]);grad.addColorStop(.52,colors[1]);grad.addColorStop(1,colors[2]);
   color(face,grad);
   f.globalCompositeOperation='source-atop';f.fillStyle=top?'#ffffff':'#fff79d';
   for(const [j,g] of [...text].entries())for(const [a,b,w] of letters[g]){
    if(b<5)f.fillRect(left+j*step+R(a*s),y+R(b*s),R((a+w)*s)-R(a*s),2)
   }
   c.drawImage(face,0,0)
  }
  c.fillStyle=ink;c.fillRect(61,51,190,20);c.fillRect(246,55,53,18);
  row('我一定会',56,12,2.35,48,true);
  row('赶上这趟车',41,66,2.92,58,false);
  const {r,box}=workerView.draw(c);
  // A tiny cab breaking through its own speed lines.
  for(const [x,y,w] of [[25,30,31],[10,40,44],[31,50,21],[14,85,23],[6,96,23],[13,105,24],[325,73,21],[326,86,11]]){
   r(x-2,y-2,w+4,7,ink);r(x,y,w,3,y>70?'#ffcd31':'#fffbe0')
  }
  box(249,16,43,43,light,ink,4);box(254,14,30,7,ink);
  for(let j=0;j<10;j++)r(280+j*4,17+j*3,11,42-j*3,ink);
  box(306,39,23,20,ink,ink,4);
  for(let j=0;j<10;j++)r(276+j*4,20+j*3,10,34-j*3,light);
  r(303,43,15,10,light);r(318,45,5,8,light);
  r(252,22,32,28,light);r(253,27,19,10,ink);r(256,29,6,5,'#67c7de');r(265,29,4,5,'#67c7de');
  for(let j=0;j<6;j++)r(276+4*j,23+j*2,8,13-j*2,ink);
  r(279,25,5,6,'#73cde8');r(285,27,4,4,'#73cde8');
  r(278,32,14,2,ink);r(296,32,6,2,ink);r(305,37,5,4,light);r(299,33,5,4,light);r(294,29,5,3,light);
  r(253,43,37,5,'#f0532d');r(279,40,20,4,'#f0532d');r(306,44,10,3,ink);
  r(309,44,5,2,gold);r(253,51,70,3,'#87cfdb');r(249,56,74,5,ink);
  r(40,127,231,3,ink);r(50,130,212,3,ink);r(111,130,145,2,'#ffcb36');
  const out=sheet(360,154),o=out.getContext('2d');o.imageSmoothingEnabled=false;
  o.translate(14,11);o.transform(.965,-.035,-.10,.965,0,0);o.drawImage(art,0,0);
  return out
 }
 function icon(canvas,role){
  const c=canvas.getContext('2d'),{r,box}=workerView.draw(c);
  c.clearRect(0,0,32,26);
  if(role==='tourist'){touristView.carry(c,16,22,1.15);return}
  if(role==='worker'){workerView.computer(c,16,22,1.35);return}
  box(2,8,22,13,'#10776f');box(6,5,15,7,'#3ac09d');r(6,8,15,8,'#3ac09d');
  r(12,4,4,1,light);r(7,6,6,2,'#abf7be');r(5,8,3,4,'#abf7be');r(14,7,6,8,light);
  r(16,10,4,2,'#e95248');box(11,14,16,5,'#75e4c3');box(22,16,9,5,'#218d7a');
  r(20,16,5,2,'#75e4c3');r(4,17,7,2,'#106d6e')
 }
 function train(c,t,h,night){
  const {r}=workerView.draw(c);
  engine??=drawShanghai.engine();
  r(0,h,360,62,night?'#252d53':'#646386');
  for(let j=0;j<7;j++){
   r(0,h+3+j*8,360,1,night?'#464d6e':'#8382a2');
   r(0,h+4+j*8,360,1,'#393e62')
  }
  // One continuous train. The platform approaches slowly, the cab
  // accelerates by, the tail clears the frame before the next cab arrives.
  const cycle=t%13;
  let x=0;
  if(cycle<6)x=R(9*Math.sin(cycle*Math.PI/6));
  else if(cycle<8)x=R(95*(cycle-6)**2);
  else if(cycle<10.5)x=R(380+(cycle-8)*380);
  else x=-R(95*(12.5-cycle)**2);
  if(cycle>=12.5)x=0;
  for(let n=0;n<6;n++){
   const u=x-134*(n+1);
   if(u>-134&&u<360)c.drawImage(engine,15,128,134,62,u,h,134,62)
  }
  if(x<=360)c.drawImage(engine,0,128,350,62,x,h,350,62);
  if(x>=800){
   c.save();c.translate(x-804,h);c.scale(-1,1);
   c.drawImage(engine,0,128,350,62,0,0,350,62);c.restore()
  }
  if(night)r(0,h,360,62,'#24377652')
 }
 function platform(c,t,base,foot,h,night){
  const {r,line}=workerView.draw(c);
  const road=c.createLinearGradient(0,base,0,h);
  road.addColorStop(0,night?'#777aa0':'#ffe2a8');
  road.addColorStop(.19,night?'#3e4a77':'#a37877');
  road.addColorStop(.43,'#394769');road.addColorStop(1,'#172241');
  c.fillStyle=road;c.fillRect(0,base,360,h-base);
  r(0,base,360,4,ink);r(0,base+4,360,2,light);
  for(let i=0;i<6;i++){
   const y=R((foot-base)*.46)+i*16+i*i*7,step=72+i*32;
   r(0,base+y,360,2,'#1c2a5044');r(0,base+y+2,360,1,'#ffefcd61');
   for(let j=0;j<8;j++){
    const x=(j-1)*step-Math.floor(t*step*2.4)%step;
    if(x>=-18&&x<360)line(x,base+y,x+18,base+y+16+14*i,1,'#28305250')
   }
  }
  r(0,base+8,360,6,'#cd6932');r(0,base+8,360,4,'#ffb134');
  for(let i=0;i<15;i++)r(28*i-Math.floor(t*148)%28,base+8,24,2,'#ffea81');
  for(let i=0;i<32;i++){
   const u=R((i*1493+t*(114+i%4*58))%420);
   r(375-u,base+16+(i*53)%(h-base-16),8+i%19,i%2+1,i%3?'#fbdfa637':'#fdffe254')
  }
  r(0,foot+10,360,2,'#422a4b77');r(0,foot+12,360,2,'#ffc056');
  r(0,foot+15,360,h-foot,'#17214259')
 }
 function spark(c,x,y,k,w=2){
  const {r}=workerView.draw(c);
  r(x-2*w,y,w*5,w,k);r(x,y-2*w,w,w*5,k);r(x-w,y-w,w*3,w*3,k)
 }
 function motion(c,t,x,y,k){
  const {r,line}=workerView.draw(c);
  // Dust rises from the last push, instead of sticking to the shoes.
  for(let i=0;i<10;i++){
   const u=(t*2.9+i*.133)%1,px=x-30-u*150,py=y-i%4*4-u*u*32,s=R((1-u)*7);
   if(s<1)continue;
   r(px-s,py,s*3,s,'#fff9ce');r(px,py-s,s,s,light)
  }
  for(let i=0;i<9;i++){
   const u=(i*37+t*115)%115,yy=y-(24+i*7)*k;
   r(x-k*29-u,yy,6+R(21*Math.sin(u/37)),2,i%2?light:'#fff8caac')
  }
  for(const [a,b] of [[33,11],[37,16],[39,22]])line(x+a*k,y-(90-b)*k,x+(a+5)*k,y-(94-b)*k,3,light)
 }
 function paint(canvas,city,role,t){
  const c=canvas.getContext('2d',{alpha:false}),h=canvas.height,extra=h-618;
  const {r,line}=workerView.draw(c);
  const night=role==='tourist',s=role==='student',foot=R(h*.73-55),horizon=R(280+extra*.54);
  c.imageSmoothingEnabled=false;
  c.save();c.scale(1,horizon/280);duskView.paint(c,city.id,night,t);c.restore();
  train(c,t,horizon,night);
  platform(c,t,horizon+62,foot,h,night);
  const k=2.17+extra*.003,x=(s?178:204)+R(3*Math.sin(t*2.1));
  for(let j=0;j<5;j++)r(x-35-j*10,foot-5+j*3,65+j*20,3,'#34244290');
  motion(c,t,x,foot,k);
  if(!s){
   const u=R(x-56*k),v=R(foot-6-2*Math.sin(t*21)),handle=R(x-28*k);
   r(u-21,v+3,53,4,'#342442ab');
   line(u,v-36,handle,foot-36*k,7,ink);line(u,v-36,handle,foot-36*k,3,'#c7dee5');
   c.save();c.translate(u,v);c.rotate(.32);
   (night?touristView.carry:workerView.luggage)(c,0,0,k*1.17,false,t*18);
   c.restore()
  }
  frontRunner.draw(c,role,t,x,foot,k);
  logo??=wordmark();
  const top=R(39+extra*.17);
  c.drawImage(logo,0,top);
  for(const [a,b,i] of [[311,2,0],[36,18,1],[259,139,2],[55,147,3]]){
   const w=Math.sin(t*3+i*8);
   if(w>-.45)spark(c,a,top+b,i%2?light:gold,w>.42?2:1)
  }
 }
 function reset(){logo=engine=null;frontRunner.reset();duskView.reset()}
 return {paint,icon,reset}
})();
