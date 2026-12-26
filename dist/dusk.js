// Home stage. The sun, wisps and station skyline occupy separate pixel layers.
// Only keep layers for the city currently in view.
const duskView=(()=>{
 const R=Math.round, pale='#fff6cd', peach='#ffb084', gold='#ffdb89', ice='#bff7ff';
 function layer(height,build){
  const pic=document.createElement('canvas');pic.width=360;pic.height=height;
  const c=pic.getContext('2d');
  const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))};
  function disk(x,y,a,k){
   for(let j=-a;j<=a;j++){
    const u=R(Math.sqrt(a*a-j*j));r(x-u,y+j,u*2+1,1,k)
   }
  }
  function line(x,y,u,v,s,k){
   const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
   for(let i=0;i<=n;i++)r(x+i*(u-x)/n,y+i*(v-y)/n,s,s,k)
  }
  build(r,disk,line);
  return pic
 }
 function sky(night){
  return layer(340,(r,disk)=>{
   const colors=night?['#121d47','#213267','#355193','#6c76ac','#cb84aa','#fdbe92']:
    ['#3667b3','#499ce1','#6fcfe8','#ffedb3','#ffa272','#f38371'];
   const rgb=colors.map(k=>k.slice(1).match(/../g).map(a=>parseInt(a,16)));
   const y=[0,80,156,223,277,340];
   for(let i=0;i<5;i++){
    for(let j=y[i];j<y[i+1];j+=4){
     const u=(j-y[i])/(y[i+1]-y[i]);
     const col=rgb[i].map((k,l)=>R(k+(rgb[i+1][l]-k)*u));
     r(0,j,360,4,'rgb('+col.join(',')+')')
    }
   }
   if(night)for(let i=0;i<135;i++)r((i*73+17)%360,(i*i*11+23*i+5)%196,1,1,i%3?'#caf1ff85':pale);
   const x=294,y0=229;
   for(const a of [77,58,43,35])disk(x,y0,a,night?'#aceefe12':'#fff79d35');
   disk(x,y0,30,night?'#c5f6ff':'#ffeb99');disk(x,y0,28,night?'#effdff':'#fffedb');
   if(night){
    disk(x+14,y0-7,5,'#c7e9f4');disk(x+6,y0-13,2,'#c7e9f4');disk(x-2,y0+16,4,'#c7e9f4')
   }
   for(const [x,y,w] of [[251,237,33],[249,240,17],[279,248,53],[305,234,43],[308,245,30]])
    r(x,y,w,2,night?'#8f88b5':'#ffd78b')
  })
 }
 function clouds(night){
  // Separate warm crests, soft bodies and shadow shelves.
  const [rim,cream,body,shade]=night?['#c993af','#8c76a4','#575f9c','#44548b']:
   ['#fff8d5','#ffe6be','#ffc798','#ea9b92'];
  return layer(121,r=>{
   for(const [x,level,s] of [[0,60,1.42],[347,19,1.35],[145,79,.73],[207,24,.47],[15,96,1.7],[235,97,1.1],[138,13,.4]]){
    const y=level+16;
    function b(u,v,w,h,k){
     for(const dx of [-360,0,360]){
      const left=x+R((y%2?u:-u-w)*s)+dx;
      if(left<360&&left+R(w*s)>0)r(left,y+R(v*s),R(w*s),R((v+h)*s)-R(v*s),k)
     }
    }
    const lobes=[[-47,18,3],[-33,22,7],[-24,22,11],[-12,14,16],[-6,22,21],[0,11,24],[9,17,13],[22,14,6],[32,15,3]];
    for(const [u,w,h] of lobes){
     b(u,-h,w,h,rim);b(u-3,-h+2,w+6,h-2,rim)
    }
    for(const [u,w,h] of lobes){
     b(u-1,2-h,w+2,h-1,cream);b(u-3,4-h,w+3,Math.max(1,h-3),cream)
    }
    for(const [u,w,h] of lobes)b(u-1,6-h,w+4,Math.max(1,h-4),body);
    b(-20,-2,34,4,shade);b(-8,-5,13,3,shade);b(28,1,22,1,shade);
    b(-55,-1,108,1,rim);b(-35,-3,19,1,cream);b(-59,4,48,1,cream);
    b(15,4,10,1,rim);b(52,-1,6,1,rim);b(-15,-14,9,2,rim);
    b(6,-11,11,2,body);b(11,-9,11,2,body);b(-28,-7,7,2,rim);
    b(19,-3,24,1,cream);b(12,-5,9,1,cream);b(-1,-18,6,3,cream)
   }
  })
 }
 function city(id,night){
  const [far,middle,glass,wall,edge,roof]=night?
   ['#866f9e','#5c5b98','#4d6298','#34487a','#293464','#1f305d']:
   ['#e7a58d','#bf8d99','#9193b3','#6979a0','#605f8b','#424f7c'];
  const sunny=night?'#81cdea':gold;
  return layer(340,(r,disk,line)=>{
   const x=56,lake=id==='hangzhou';
   if(lake||id==='wuhan'){
    for(let i=0;i<2;i++)for(let u=0;u<360;u+=2){
     const h=248+i*21+Math.sin(u/27+i)*13+Math.cos(u/9)*4+Math.sin(u/6)*2;
     r(u,h,2,100,i?middle:far)
    }
   }else{
    for(let i=0;i<38;i++){
     const u=i*10-6,h=240+(i*i*43+i*7)%29+(u>253&&u<327?17:0);
     r(u,h,13,340-h,far);r(u+3,h-3,7,3,far);r(u+11,h,1,24,peach);
     if(i%4===0)r(u+6,h-12,1,10,far)
    }
   }
   function block(u,y,w,k,g){
    r(u,y,w,340-y,k);r(u+3,y-3,w-7,3,k);r(u+w-4,y,4,340-y,g);
    r(u+1,y,w-1,1,sunny);
    for(let j=y+4;j<309;j+=5){
     if(u%3===0){
      for(let i=2;i<w-5;i+=4)r(u+i,j,2,2,(i+j*u)%5===0?gold:night?glass:'#e8b6a9')
     }else{
      r(u+2,j,w-7,u%2?1:2,night?wall:'#ffe0ad66');
      if((j+u)%4===0)r(u+3,j,3,2,pale)
     }
     if((u+j)%3)r(u+w-4,j,4,2,sunny)
    }
   }
   if(!lake)for(const [u,y,w] of [[-2,237,18],[18,261,10],[79,251,19],[109,235,14],[136,251,24],[226,246,13],[248,263,18],[321,261,14],[337,249,25]])
    block(u,y,w,glass,night?middle:peach);
   if(id==='shanghai'){
    // The angled columns converge at the Pearl's lower observation deck.
    for(const d of [-1,0,1]){
     line(x-2,251,x-2+d*24,301,6,edge);line(x+1,251,x+1+d*24,301,2,sunny);
     r(x+d*5-2,215,5,54,edge);r(x+d*5+1,215,2,50,night?peach:pale)
    }
    for(let j=231;j<249;j+=6){r(x-7,j,16,3,wall);r(x+1,j,7,1,gold)}
    r(x-1,171,3,49,edge);r(x+1,177,1,34,pale);r(x,166,1,7,edge);
    for(let j=174;j<=213;j+=6)r(x-1,j,3,3,'#ea7078');
    for(const [y,a] of [[195,4],[218,11],[264,16]]){
     disk(x,y,a,roof);disk(x,y,a-1,night?'#c4528d':'#bb5275');disk(x+1,y-2,a-3,night?'#fa6f9c':'#f27770');
     if(a<5)continue;
     disk(x+R(a/3),y-R(a/3),R(a*.4),peach);
     r(x+1,y-a+3,5,2,pale);r(x+6,y-a+4,3,2,pale);
     r(x-a,y-1,a*2+1,4,edge);r(x-a+1,y-1,2*a-1,1,pale);
     for(let i=2-a;i<a;i+=4)r(x+i,y,2,2,night?ice:gold);
     r(x-4,y+a-3,9,1,peach)
    }
    for(let j=0;j<79;j++){
     const w=R(j*.06),u=94-R(j*.03);
     r(u-w,210+j,16+w*2,1,wall);r(u+12,210+j,w+4,1,sunny);
     r(u+3+Math.sin(j*.058)*4,210+j,6,1,j%7?glass:middle)
    }
    r(97,208,10,3,wall);r(101,208,7,1,pale)
   }else if(id==='guangzhou'){
    for(let j=0;j<108;j++){
     const w=R(5+11*((j-42)/65)**2),y=194+j;
     r(x-w,y,w*2+1,1,edge);
     for(let k=0;k<6;k++)r(x+Math.sin(j*.047+k*Math.PI/3)*w,y,2,1,
       night?[ice,'#fa8dd6',gold][Math.floor(j/36)]:k%2?peach:sunny);
     if(j%7===0)r(x-w,y,w*2+1,1,night?ice:glass)
    }
    r(x-12,192,25,5,roof);r(x-8,187,17,6,edge);r(x-1,167,3,21,edge);
    for(let j=171;j<187;j+=5)r(x-2,j,5,2,peach);
    r(x-10,193,21,2,sunny);r(x-6,188,12,1,pale)
   }else{
    const temple=id==='beijing',twin=id==='zhengzhou';
    const red=night?'#b45366':'#bc6264';
    function eaves(u,y,w,h,crown){
     for(let j=0;j<=h;j++){
      const span=crown ? .12 : .61;
      const d=R(w*(span+(1-span)*(j/h)**1.55));
      r(u-d,y+j,2*d+1,1,lake||temple?'#32608c':edge);
      r(u+d-3,y+j,4,1,peach);
      for(let i=-2;i<=2;i++)r(u+d*i/3,y+j,1,1,night?gold:glass)
     }
     r(u-w,y+h,w*2+1,4,roof);r(u-w,y+h,w*2+1,1,sunny);
     if(!temple)for(const d of [-1,1])line(u+(w-7)*d,y+h+1,u+(w+2)*d,y+h-4,2,sunny)
    }
    for(const u of twin?[x-16,x+16]:[x]){
     const levels=twin?6:temple?3:5;
     const step=twin?16:temple?27:18,y0=290-levels*step-10;
     for(let j=0;j<levels;j++){
      const y=y0+j*step+(j?10:0),w=twin?15:temple?27+7*j:lake?14+2*j:21+4*j;
      const h=(twin?4:temple?10:6)+(j?0:10),a=R(w*.72);
      const b=y+h+3,d=step-h+(j?0:10)-2;
      r(u-a,b,2*a+1,d,red);
      for(let i=2-a;i<a-1;i+=6)r(u+i,b+2,3,d-3,night?gold:peach);
      r(u-4,b,8,d-1,edge);r(u-2,b+1,4,1,pale);
      r(u-a,b,2*a+1,1,edge);r(u+a,b,1,d,sunny);
      eaves(u,y,w,h,j===0)
     }
     r(u-1,y0-16,3,18,edge);r(u,y0-16,1,15,sunny);
     disk(u,y0-5,4,edge);disk(u,y0-6,3,gold);r(u,y0-8,2,2,pale);
     if(twin){disk(u,207,10,roof);disk(u,207,8,pale);r(u,202,1,6,roof);r(u,207,5,1,roof)}
    }
    r(x-46,293,93,13,wall);r(x-42,289,85,5,glass);r(x-43,288,87,2,pale)
   }
   for(let i=0;i<23;i++){
    const u=i*17-6,h=266+(i*19+i*i*31)%35+(u>25&&u<86?30:0);
    if(!lake)block(u,h,17,wall,night?glass:middle);
    else disk(u,h+18,20,wall);
    if(!lake&&i%4===0)r(u+10,h-10,1,10,wall)
   }
   r(0,304,360,36,edge)
  })
 }
 let cache;
 function paint(c,id,night,t=0){
  if(!cache||cache.night!==night)cache={night,sky:sky(night),clouds:clouds(night)};
  if(cache.id!==id){cache.city=city(id,night);cache.id=id}
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(cache.sky,0,0);
  const x=Math.floor(t*2)%360;
  c.drawImage(cache.clouds,-x,138);c.drawImage(cache.clouds,360-x,138);
  for(const [u,v] of [[94,186],[105,180],[121,189],[251,168],[264,171]]){
   const x=(u+Math.floor(t*6))%390-15,y=v+R(Math.sin(t+u)*2);
   c.fillStyle=night?ice:'#516895';
   const wing=R(2*Math.sin(t*5+u));
   for(let i=-4;i<=4;i++)c.fillRect(x+i,y-R(wing*Math.abs(i)/4),1,1)
  }
  c.drawImage(cache.city,0,0);
  c.restore()
 }
 return {paint,reset:()=>{cache=null}}
})();
