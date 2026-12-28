// The subway doors form a foreground aperture. Keep the platform and the
// people outside visible between the two sliding leaves, even at rest.
function drawMetroCar(c,v,a){
 const z=v.z,sill=v.cabin?PLATFORM.sill:80;
 if(z>=sill+80)return;
 const skin=typeof cityArt!=='undefined'&&cityArt.theme(a);
 const ink='#19263d',slate='#355068',steel='#66869b',chrome='#9bbaca',
   ice='#d4e9e9',pearl='#edeee2',white='#fffee9',aqua=skin?.light||'#50c2c0',teal=skin?.main||'#147985',
   mint='#9deacb',lime=skin?.light||'#84c438',leaf=skin?.trim||'#ccf37f',green=skin?.main||'#167655',
   red='#e94a41',gold='#ffc440',light='#fff69a';
 const base=(v.cabin||v.project)(180,sill),s=base.s;
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const open=ease(a.t/.45),gap=54+38*open;
 // After the threshold passes the runner, the jambs sweep past the lens.
 const near=Math.max(0,z-sill+10),edge=92+near*3.1;
 const head=v.cabin?Math.max(136,(base.y-v.h*.21+z*.74)/s):v.drop+43;
 const top=-Math.round(head+near*2.7),high=-top;
 const rnd=Math.round,X=x=>rnd(base.x+x*s),Y=y=>rnd(base.y+y*s);
 let side=1,shift=0;
 function r(x,y,w,h,k){
  const u=X(shift+side*x),l=X(shift+side*(x+w));
  c.fillStyle=k;c.fillRect(u,Y(y),l-u,Y(y+h)-Y(y))
 }
 function box(x,y,w,h,k,d=2){
  r(x,y+d,w,h-2*d,k);
  for(let i=0;i<d;i++){
   r(x+d-i,y+i,w-2*(d-i),1,k);r(x+d-i,y+h-1-i,w-2*(d-i),1,k)
  }
 }
 function pane(k,...points){
  c.fillStyle=k;c.beginPath();c.moveTo(X(shift+side*points[0]),Y(points[1]));
  for(let i=2;i<points.length;i+=2)c.lineTo(X(shift+side*points[i]),Y(points[i+1]));
  c.closePath();c.fill()
 }
 function glass(x,y,w,h){
  box(x,y,w,h,ink,7);box(x+2,y+2,w-4,h-4,steel,6);
  box(x+5,y+5,w-10,h-10,slate,4);box(x+7,y+8,w-14,h-16,'#54859d',3);
  r(x+7,y+h-38,w-14,26,'#46718c');r(x+7,y+h-25,w-14,4,'#86bcc8');
  r(x+7,y+h-21,w-14,7,slate);r(x+8,y+9,w-16,3,'#9ccdd3');
  for(const [a,b] of [[10,16],[31,5]]){
   const tilt=Math.min(w-b-a-10,(h-20)*.4);
   pane('#d6fcfc54',x+a+tilt,y+9,x+a+b+tilt,y+9,x+a+b,y+h-9,x+a,y+h-9)
  }
  r(x+9,y+h-4,w-18,2,white)
 }
 function strap(x,y){
  box(x-7,y,14,15,ink);r(x-5,y+1,10,12,chrome);r(x-5,y+2,4,10,white);
  r(x-4,y+12,8,17,ink);r(x-2,y+13,4,16,steel);box(x-7,y+25,14,9,ink);
  r(x-5,y+27,10,5,ice);
  for(let j=0;j<20;j++){
   const k=Math.round(j*.68);
   for(const d of [-1,1]){
    r(x+d*k-5,y+34+j,10,1,ink);r(x+d*k-3,y+34+j,6,1,gold);
    r(x+d*k-3,y+34+j,2,1,light)
   }
  }
  box(x-18,y+51,36,11,ink,4);box(x-15,y+52,30,7,gold,2);
  r(x-13,y+53,26,2,light)
 }
 c.save();c.imageSmoothingEnabled=false;
 // Textured carriage floor, warm platform light and a grooved steel sill.
 r(-400,0,800,Math.max(285,(v.h-base.y)/s+2),'#90acbc');
 for(let i=-5;i<=5;i++){
  const px=i*72;
  pane('#69859c',px,0,px+2,0,px*1.6+2,170,px*1.6,170);
  pane('#b5cfd7',px+2,0,px+4,0,px*1.6+4,170,px*1.6+2,170)
 }
 for(const level of [45,110,190]){
  r(-400,level,800,1,'#7899ae');r(-400,level+1,800,2,'#b4ced6')
 }
 for(let i=0;i<63;i++)r((i*73%480)-240,(i*31%184)+7,3,2,i%3?'#adc6ce':'#7597a9');
 pane('#fffbe748',-gap,0,gap,0,173,252,-173,252);
 pane('#fffbe73b',-gap+6,0,-gap+30,0,-110,252,-160,252);
 pane('#effffa44',-121,115,117,43,117,54,-121,126);
 r(-edge,-6,2*edge,19,ink);r(-edge,-5,2*edge,3,gold);
 r(-edge,0,2*edge,7,steel);r(-edge,0,2*edge,2,white);
 r(-edge,4,2*edge,1,ice);
 for(let i=-edge+3;i<edge-8;i+=15)pane(gold,i,7,i+7,7,i+2,12,i-5,12);
 // Overhead line map recess and the metal housing of the door motors.
 r(-400,top-259,800,259,chrome);
 for(let x=-320;x<320;x+=92){
  r(x,top-253,89,177,pearl);r(x+2,top-253,4,177,white);
  r(x+7,top-116,71,26,steel);
  r(x+9,top-114,67,22,white);r(x+11,top-111,63,15,'#edffff')
 }
 r(-400,top-127,800,4,chrome);r(-400,top-123,800,2,white);
 for(let i=0;i<5;i++)r(-400,top-145+i*3,800,2,steel);
 r(-400,top-78,800,79,ink);r(-400,top-75,800,72,pearl);
 r(-400,top-74,800,5,white);r(-400,top-68,800,2,chrome);
 r(-400,top-14,800,11,green);r(-400,top-14,800,7,lime);
 for(side of [-1,1]){
  // Movable door leaf with outward-pointing glass decals.
  if(open<1){
   r(gap,top,91,high,ink);r(gap+4,top+2,85,high-6,pearl);
   r(gap+6,top+3,4,high-8,chrome);r(gap+10,top+3,3,high-8,white);
   glass(gap+13,top+23,66,high-111);
   for(const x of [gap+16,gap+24]){
    for(let i=0;i<8;i++){
     r(x+i,-120-i,4,2,white);r(x+i,-120+i,4,2,white)
    }
   }
   r(gap+4,-82,68,16,green);r(gap+4,-82,68,11,lime);
   r(gap+4,-60,68,2,white);r(gap+4,-16,75,7,chrome)
  }
  shift=side*edge;
  // Side wall, fixed window and intercom.
  r(0,top,243,high+4,ink);r(5,top,237,high-4,pearl);
  r(8,top,236,4,white);r(5,top,8,high-5,chrome);
  r(9,top,3,high-6,white);r(34,top,2,high-6,chrome);
  r(14,top+2,3,high-10,steel);
  r(17,-82,215,16,green);r(17,-82,215,10,lime);
  glass(45,top+19,174,high-110);
  // Reflected platform fascia, bright landmarks and the line band.
  const stripe=Math.round(top*.52);
  r(52,stripe,160,20,'#25385899');r(52,stripe+20,160,5,skin?skin.light+'99':'#91d55d88');
  for(let j=0;j<4;j++){
   r(61+40*j,stripe-13,5,50,'#ceebf23b');
   r(59+40*j,stripe+7,12,4,'#ffecaaab');r(72+40*j,stripe+7,4,4,'#ffecaaab')
  }
  box(19,-137,14,39,slate);r(21,-135,10,35,ice);r(21,-135,10,7,red);
  for(let i=0;i<3;i++)r(22,-125+i*4,8,2,steel);
  box(22,-111,8,8,red);
  for(let j=0;j<3;j++)r(22,-58+j*8,9,3,green);
  if(skin){
   // The line map carries the same local pictogram as the concourse.
   box(45,top-64,130,44,ink,4);box(48,top-61,124,38,skin.dark,3);
   cityArt.emblem(c,skin,X(shift+side*68),Y(top-42),1.08*s);
   r(88,top-44,82,5,lime);r(86,top-36,84,2,teal);
   for(let j=0;j<4;j++){
    box(87+j*22,top-48,12,13,ink);
    box(89+j*22,top-46,8,9,j?white:gold)
   }
  }else for(let i=0;i<18;i++)r(47+i*7,top-55,4,23,steel);
  box(6,top-48,26,20,ink,4);box(9,top-45,20,14,slate,3);
  box(11,top-43,16,10,open<1?gold:lime);r(13,top-42,12,3,open<1?light:leaf);
  // Projecting steel handrail, divider and teal bench seats.
  pane('#273c584f',22,4,219,4,234,86,26,53);
  r(43,-14,186,46,ink);r(46,-9,180,35,steel);
  r(46,-8,174,26,chrome);
  for(let i=0;i<24;i++)r(50+i*6,10,3,6,slate);
  for(let i=2;i>=0;i--){
   const x=44+i*54,priority=side===1&&i===0;
   const dark=priority?'#355c90':teal,mid=priority?'#689bd9':aqua,shine=priority?'#a1caee':mint;
   box(x,-73,56,65,ink,6);box(x+3,-70,50,59,dark,5);
   box(x+4,-70,46,50,mid,4);box(x+5,-68,43,10,shine,4);
   r(x+10,-67,32,3,white);r(x+6,-59,3,26,shine);
   box(x-5,-30,62,33,ink,6);box(x-3,-27,58,27,dark,5);
   box(x-2,-26,56,21,mid,4);r(x+2,-17,48,4,shine);r(x+4,-17,30,2,white)
  }
  box(35,-67,14,75,ink,4);r(38,-64,8,70,chrome);r(39,-62,3,63,white);
  box(26,35,24,12,ink,4);box(28,36,20,9,steel,3);r(31,37,11,3,white);
  r(32,top-30,12,70-top,ink);r(34,top-29,8,68-top,steel);
  r(35,top-26,4,64-top,white);
  for(const y of [top+24,-82,22]){
   box(30,y,16,9,ink);r(32,y+2,12,5,chrome);r(32,y+2,7,2,white)
  }
  shift=0;
 }
 side=1;
 // Hand straps are nearer to the lens than the overhead destination display.
 r(-400,top-28,800,12,ink);r(-400,top-26,800,8,steel);
 r(-400,top-26,800,4,white);
 for(const d of [-1,1])for(const x of [128,188])strap((x+near*3.1)*d,top-30);
 box(-103,top-66,206,58,ink,6);box(-101,top-64,202,54,steel,5);
 box(-98,top-61,196,48,ice,4);box(-95,top-58,190,42,ink,3);
 box(-88,top-53,33,31,lime,4);
 r(-49,top-22,135,3,green);r(-49,top-22,78,3,lime);
 c.textAlign='center';c.textBaseline='middle';
 const number=skin?String(a.city.line):'2';
 c.font=rnd((number.length>1?21:26)*s)+'px Arrival,sans-serif';c.fillStyle=ink;c.fillText(number,X(-72),Y(top-37));
 c.font=rnd(24*s)+'px Arrival,sans-serif';
 c.fillStyle=white;c.fillText(skin?a.city.name+'站':'虹桥火车站',X(16),Y(top-40));
 box(78,top-44,10,10,green);r(80,top-42,6,6,mint);
 c.restore()
}
