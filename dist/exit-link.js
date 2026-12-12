// The return passage is built with its gap on the left. Reflect the entire
// bay for the right exit, including its paving, so the marks follow the gap.
const drawExitLink=(()=>{
  const k='#192239',n='#344260',steel='#536d8c',rim='#92adbf',ice='#d3eeee',
    white='#fff8df',amber='#ffba36',gold='#ffdc63',clay='#ae6739';
  let sheet,key;
  function passage(g,h,post,air){
    const y=h-post,deep=air?'#334d8d':'#126856',light=air?'#74d6fd':'#90e9bb';
    const stone=air?'#d6dcec':'#dde2cc',joint=air?'#acbad3':'#b0c1a8';
    function r(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
    function b(x,y,w,h,col,d=1){
      r(x,y+d,w,h-2*d,col);
      for(let i=0;i<d;i++){
        r(x+d-i,y+i,w-2*(d-i),1,col);r(x+d-i,y+h-1-i,w-2*(d-i),1,col)
      }
    }
    r(0,0,360,h,stone);
    for(let v=0;v<h;v+=48){
      r(0,v,360,1,joint);r(0,v+1,360,1,'#ffffffaa');
      for(let u=v%96?55:15;u<360;u+=80){
        r(u,v,1,48,joint);r(u+1,v+2,1,46,'#ffffff99');
        r(u+6,v+10,5,1,'#ffffff88');r(u+57,v+34,8,1,'#657ca126')
      }
    }
    for(let u of [43,308]){
      r(u,0,9,h,joint);r(u+2,0,5,h,deep+'97');r(u+3,0,2,h,ice)
    }
    // Narrow views through each glass bay: buses at the kerb, or aircraft
    // above the apron and the control tower. A lit pictogram marks the pier.
    function glazing(v,span,index){
      g.save();g.translate(0,v);
      for(let i=0;i<5;i++)r(0,i*18,29,18,['#6295c7','#81bcd9','#aadae6','#ffe9b6','#efb27b'][i]);
      r(0,21,16,2,white);r(5,19,7,2,white);r(14,32,14,2,'#ffecce');
      for(let i=0;i<6;i++){
        const h=7+(11*index+i*13)%20;
        r(i*5,90-h,6,h,'#8e8193');r(i*5,90-h,1,h,'#e0976d');
        for(let j=6;j<h;j+=5)r(i*5+2,90-j,2,2,amber)
      }
      r(0,88,28,span-88,steel);r(0,91,28,2,white);
      if(air){
        r(8,63,7,29,'#536289');r(9,65,3,22,'#eccab0');
        r(11,46,1,13,n);r(10,45,3,2,'#db4359');
        b(3,56,17,10,n,3);r(5,58,13,4,'#5295bb');r(6,58,7,2,white);
        r(2,55,19,2,n);r(4,63,15,2,'#ebac6c');
        b(2,32,21,4,n);r(1,29,4,5,n);
        for(let i=0;i<5;i++){r(7+i,28+i,4,2,n);r(6+i,38-i,4,2,n)}
      }else{
        b(-5,69,29,29,k,3);b(-5,70,27,24,white,2);
        r(-1,74,22,12,deep);r(14,75,7,9,'#4797af');r(17,75,4,4,ice);
        for(let i=0;i<2;i++){r(i*7,75,6,9,steel);r(i*7,76,6,2,ice)}
        r(0,88,22,5,'#189474');r(17,88,5,2,gold);
        b(6,90,8,9,k,2);b(8,92,4,5,rim)
      }
      for(let j=0;j<24;j++){
        r(j,49-j*2,1,13,'#fffad641');r(j,86-j*2,1,4,'#fffad65a');
        r(j,112-j,1,10,'#fffad643')
      }
      r(25,0,9,span,k);r(26,0,6,span,steel);r(28,0,2,span,ice);
      r(31,0,1,span,rim);r(34,0,5,span,'#29385742');
      for(let p of [5,99]){
        r(0,p,29,6,n);r(0,p+1,27,2,rim);r(0,p+1,26,1,white)
      }
      // The box sign projects out from the post, just shy of the aisle.
      const base=span-39;
      b(-4,base+2,45,39,'#25365443',3);b(-4,base,40,39,k,3);
      r(0,base+2,33,33,steel);r(3,base+2,5,34,rim);r(24,base+2,1,34,white);
      b(2,base-3,36,35,k,2);b(4,base-1,32,31,deep,2);r(5,base+27,30,2,light);
      g.translate(20,base+13);
      if(air){
        b(-2,-11,5,23,white,2);
        for(let i=0;i<10;i++){
          const v=-4+Math.floor(i*.68);
          r(2+i,v,1,5,white);r(-2-i,v,1,5,white)
        }
        r(-5,8,11,3,white);r(-1,6,3,2,white)
      }else{
        b(-9,-10,19,21,white,3);r(-5,-8,11,2,deep);
        b(-7,-5,15,8,deep);r(-6,-4,9,1,light);
        for(const x of [-7,5]){r(x,5,3,3,deep);r(x,10,3,3,white)}
      }
      g.restore()
    }
    const bays=h>400?3:2,span=h/bays;
    for(let i=0;i<bays;i++){
      for(let u=0;u<250;u+=2){
        const v=span*(i+1)-36-Math.floor(u*.48);
        if(u%77<66){
          r(34+u,v,2,32,'#fffde946');r(34+u,v+38,2,6,'#fffde966')
        }
      }
      glazing(i*span,span,i);
      g.save();g.translate(360,0);g.scale(-1,1);glazing(i*span,span,i+1);g.restore()
    }
    // Inlaid guidance: turn towards the opening, then rejoin the arcade.
    function arrow(x,y,turn,col){
      if(Math.abs(turn)===1){
        const u=x+(turn>0?-11:-8);
        r(u,y-10,19,6,col);
        r(turn>0?x+2:x-8,y-4,6,13,col)
      }else{
        for(let i=0;i<7;i++)for(const d of [-1,1]){
          if(turn===0)r(x-2+d*i*2,y-9+i*2,4,7,col);
          else r(x-9+i*2,y-2+d*i*2,7,4,col)
        }
      }
    }
    for(let x=112;x<306;x+=22)r(x,y+81,13,5,deep+'69');
    for(const x of [138,190,242,294])arrow(x,y+84,-2,deep+'c9');
    arrow(94,y+64,-1,deep);
    for(const v of [40,14,-12,-38])arrow(89,y+v,0,deep);
    arrow(114,y-64,1,deep+'c9');arrow(147,y-85,1,deep+'c9');
    if(y>126)arrow(175,y-109,0,deep+'c9');
    // Two bands of reflective tape on a portable metal barricade.
    g.save();g.translate(146,y);
    b(1,-8,179,12,'#29314a33',5);
    for(const x of [8,90,172]){
      b(x-8,-7,16,7,k,2);r(x-6,-6,12,2,rim);
      b(x-4,-32,8,29,k);r(x-2,-30,4,25,rim);r(x-1,-29,2,22,ice);
      r(x-2,-30,4,4,amber)
    }
    for(const v of [-27,-15]){
      b(0,v,180,11,k,2);r(2,v+2,176,7,amber);r(2,v+2,176,2,gold);
      for(let i=0;i<7;i++)for(let j=0;j<9;j++)r(8+j*19-i,v+2+i,9,1,k);
      for(const x of [8,90,172]){r(x-1,v+4,3,3,clay);r(x-1,v+4,2,2,ice)}
    }
    g.restore();
    for(const v of [0,h-4]){r(0,v,360,4,steel);r(0,v+1,360,1,ice)}
  }
  return function drawExitLink(c,link,bottom,t){
    const h=link.length,top=Math.round(bottom)-h,air=link.name==='虹桥机场';
    const index=h+'-'+link.post+'-'+air;
    if(index!==key){
      sheet=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(360,h):
        typeof document!=='undefined'?document.createElement('canvas'):null;
      if(sheet){
        sheet.width=360;sheet.height=h;
        passage(sheet.getContext('2d'),h,link.post,air)
      }
      key=index
    }
    c.save();c.translate(0,top);c.beginPath();c.rect(0,0,360,h);c.clip();
    if(link.side>0){c.translate(360,0);c.scale(-1,1)}
    if(sheet)c.drawImage(sheet,0,0);else passage(c,h,link.post,air);
    // Pairs of amber marker lamps pulse on the rail ends.
    if(Math.floor(t*4)%2===0){
      c.fillStyle=white;
      for(const x of [152,316])c.fillRect(x,h-link.post-30,4,3)
    }
    c.restore()
  }
})();
