// The concourse is two independent strips. Local x increases towards the aisle.
const [paintConcourse,drawTracks]=(()=>{
  const k='#19283f',n='#31435e',steel='#506d85',rim='#82a3b3',mist='#bfd6d8',glass='#8ecbda',
    cool='#daeae2',ivory='#fff9df',honey='#ffc04a',sun='#ffe691',melon='#f38458',brass='#a2694d',
    denim='#395889',ink='#213957',rose='#bf4e58',shade='#2a355441';
  function brushes(g){
    function r(x,y,w,h,z){if(w>0&&h>0){g.fillStyle=z;g.fillRect(x,y,w,h)}}
    function b(x,y,w,h,z,d=2){
      r(x,y+d,w,h-2*d,z);
      for(let j=0;j<d;j++){
        r(x+d-j,y+j,w-2*(d-j),1,z);r(x+d-j,y+h-j-1,w-2*(d-j),1,z)
      }
    }
    function wedge(x,y,dx,dy,w,h,z){
      const size=Math.max(Math.abs(dx),Math.abs(dy),1);
      for(let j=0;j<=size;j++)r(x+Math.round(j*dx/size),y+Math.round(j*dy/size),w,h,z)
    }
    return {r,b,wedge}
  }
  function cache(w,h,paint){
    const sheet=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):
      typeof document!=='undefined'?document.createElement('canvas'):null;
    if(sheet){
      sheet.width=w;sheet.height=h;
      const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;paint(g);
      return c=>c.drawImage(sheet,0,0)
    }
    return paint
  }
  function strip(g,right){
    const {r,b,wedge}=brushes(g);
    const metal='#76919e',alum='#adc8cf',tiles='#d6d2c3',floor='#ece4cd',blue='#317bad';
    // Polished limestone and the brushed strip along the edge of the seats.
    r(0,0,176,980,floor);
    for(let i=0;i<20;i++){
      const y=i*49;
      r(0,y,176,1,'#c7c3b4');r(0,y+1,176,1,'#faf0d5');
      for(const x of [70,119,168]){
        r(x,y+1,1,48,'#ccc6b8');r(x+1,y+1,1,48,'#f8f2da');
        const j=(i*17+x)%32;r(x+j-10,y+11,7,1,tiles);r(x+j,y+35,5,1,tiles)
      }
    }
    r(167,0,9,980,'#dbbd8c');r(169,0,6,980,'#efd5a1');r(171,0,3,980,'#fcf0ca');
    // Ribbed curtain wall. The city behind the mullions alternates between
    // bands of cool sky and warm light reflected from the platform levels.
    for(let i=0;i<5;i++){
      const y=i*196;
      for(let z=0;z<8;z++)r(0,y+z*24,75,25,
        ['#6a9ec6','#7fbcd5','#a4d5dc','#f9dcad','#ffbd7d','#e89271','#987289','#56627a'][z]);
      const sx=(i+Number(right))%2?54:15;
      for(let j=-13;j<=13;j++){
        const w=Math.round(Math.sqrt(169-j*j));
        r(sx-w,y+81+j,w*2+1,1,'#fff5b0')
      }
      r(5,y+67,39,2,'#ffecbe');r(32,y+61,24,2,ivory);r(41,y+59,8,2,ivory);
      for(let j=0;j<8;j++){
        const h=12+((i*3+j*13)%26),x=j*10;
        r(x,y+140-h,10,h,'#8e7080');r(x,y+140-h,2,h,'#ca827b');
        r(x+3,y+137-h,5,3,'#9b7278');
        for(let l=0;l<h-6;l+=6)r(x+4,y+143-h+l,4,2,l%12?'#ffc475':'#584f6d')
      }
      // A sliver of a second train through the station glazing.
      r(0,y+143,74,32,ivory);r(0,y+148,74,13,k);r(0,y+164,74,4,denim);
      for(let x=0;x<70;x+=20){
        b(x,y+150,17,9,steel);r(x+2,y+151,12,2,'#f6c287');r(x+3,y+156,6,3,n)
      }
      r(0,y+174,74,6,n);r(0,y+180,74,3,'#f2ad78');r(0,y+183,74,14,ink);
      for(let j=0;j<96;j++){
        r(4+(j>>1),y+50-(j>>1),8,1,'#fff8df55');
        r(2+(j>>2),y+151-j,3,1,'#fff8df59')
      }
      for(const x of [5,39]){
        r(x,y,6,196,ink);r(x+1,y,2,196,rim);r(x+3,y,1,196,ivory)
      }
      for(const j of [0,93,186]){
        r(0,y+j,73,6,n);r(0,y+j,73,1,ivory);r(0,y+j+2,73,2,rim)
      }
      wedge(7,y+6,53,85,5,1,n);wedge(9,y+6,53,85,1,1,alum);
      r(65,y,12,196,n);r(67,y,4,196,rim);r(68,y,1,196,ivory);
      r(72,y,2,196,ink);r(74,y,2,196,mist);
      for(let j=0;j<98;j++){
        const sy=y+81-Math.floor(j*.46);
        r(77+j,sy,1,33,'#fff7b967');r(77+j,sy+39,1,7,'#fff8c26a');
        r(77+j,sy+81,1,20,'#52758b22')
      }
    }
    // A cross section of a glass-sided descending stair and the platform
    // below, visible when passing the gaps between waiting areas.
    function well(y){
      b(74,y-2,91,157,ink);r(77,y+2,85,148,n);
      r(81,y+5,76,45,'#bc977e');r(81,y+7,76,6,honey);
      r(80,y+16,77,22,ivory);r(80,y+21,77,10,k);r(80,y+34,77,3,blue);
      for(let x=85;x<151;x+=18){b(x,y+22,15,8,steel);r(x+2,y+23,10,2,sun)}
      r(81,y+43,76,6,'#dec196');r(81,y+44,76,2,honey);
      for(let i=0;i<13;i++){
        const x=105-i*2,l=y+50+5*i+Math.round(i*i*.2),w=30+4*i;
        const h=5+Math.round(i*.4);
        r(x,l,w,h,'#263650');r(x,l,w,h-2,['#5a7188','#7d93a5','#9eb9bf'][i>>2]||mist);
        r(x,l,w,1,i<6?rim:cool)
      }
      for(const d of [-1,1]){
        const x=d<0?98:135;
        wedge(x,y+47,d*19,100,6,1,k);wedge(x+1,y+44,d*19,99,4,1,alum);
        wedge(x+2,y+44,d*19,99,2,1,ivory);
      }
      // Glass balustrade, crossbars and metal joints.
      r(146,y+3,17,147,'#6dc8dc6e');r(152,y+6,3,138,'#ebffff8e');
      r(158,y+2,6,146,k);r(159,y+4,3,143,mist);r(161,y+3,1,144,ivory);
      r(73,y+1,92,10,steel);r(73,y+2,92,2,ivory);r(73,y+6,92,2,k);
      for(const j of [6,55,102,146]){b(152,y+j,14,7,ink);r(154,y+j+1,10,3,rim);r(155,y+j+1,7,1,ivory)}
      r(81,y+149,75,4,honey);for(let i=0;i<9;i++)r(82+i*8,y+149,5,2,sun)
    }
    well(right?545:286);
    function column(x,y){
      b(x-6,y+9,48,84,shade,5);
      b(x-3,y+54,42,26,n,6);b(x-1,y+52,38,23,metal,4);
      b(x,y,36,70,ink,5);b(x+2,y+2,32,65,metal,3);r(x+8,y+3,22,63,alum);
      r(x+22,y+3,6,61,mist);r(x+25,y+4,2,58,ivory);r(x+3,y+3,4,62,steel);
      for(const j of [7,36,60]){r(x+2,y+j,31,2,steel);r(x+6,y+j+2,25,1,ivory)}
      b(x-2,y,40,9,ink);b(x,y+1,36,5,cool);r(x+3,y+2,27,2,ivory);
      r(x+4,y+45,28,8,n);r(x+5,y+46,27,3,honey);
      r(x+4,y+60,28,1,n);r(x+4,y+66,28,3,steel)
    }
    for(const y of right?[16,300,553,771]:[16,285,480,756])column(47,y);
    for(const y of right?[18,300,886]:[18,481,863])column(125,y);
    const outfits=[
      [denim,'#6badda',k],[rose,'#f38f87','#733f4b'],['#299385','#70c1a8',n],
      ['#b26839',honey,'#654350'],['#64528a','#ac95d5','#403959']
    ];
    function sitter(x,y,style){
      const [dark,shirt,hair]=outfits[style%5];
      const skin=style%3?'#ffc794':'#e79d77';
      // Feet, bent knees and the folded edge of a coat.
      b(x+2,y+22,22,4,shade);b(x-2,y+2,19,14,k);
      r(x+3,y+3,11,11,n);
      for(const a of [5,13]){
        b(x+a,y+8,7,16,k);r(x+a+1,y+9,4,9,steel);r(x+a+1,y+9,2,7,rim);
        b(x+a,y+19,10,6,k);r(x+a+1,y+20,7,2,ivory)
      }
      b(x-9,y-12,18,24,k,4);b(x-7,y-10,15,21,dark,3);r(x-4,y-8,10,16,shirt);
      r(x-1,y-7,3,9,dark);r(x-4,y-6,1,6,ivory);
      // One passenger reads, one checks a phone, one sleeps with arms folded.
      const phone=style%3===0,book=style%3===1;
      if(book){
        b(x+6,y-2,14,9,ink);r(x+7,y-1,12,6,ivory);r(x+12,y-1,1,6,brass);
        r(x+8,y,3,2,glass);r(x+14,y+1,4,1,metal)
      }else if(phone){
        b(x+13,y-6,7,11,k);r(x+14,y-5,5,7,glass);r(x+14,y-5,5,2,cool)
      }
      b(x-8,y-5,8,12,k);r(x-6,y-3,5,9,dark);
      b(x-5,y+2,phone?22:14,7,k);r(x-4,y+3,phone?16:9,4,shirt);
      r(x+(phone?12:5),y+3,4,4,skin);
      const q=book||phone?0:-3;
      b(x-9,y-24+q,20,17,k,5);b(x-7,y-22+q,17,15,hair,4);
      b(x-2,y-19+q,14,12,k,3);b(x,y-18+q,11,10,skin,3);
      r(x-5,y-21+q,14,5,hair);r(x-5,y-18+q,8,7,hair);r(x-4,y-13+q,3,3,skin);
      r(x+7,y-15+q,book||phone?2:3,book||phone?3:1,k);r(x+5,y-12+q,2,1,'#df775a');
      r(x-4,y-22+q,6,1,metal);
      if(style%5===1){b(x-12,y-26+q,8,9,k);b(x-11,y-25+q,6,7,hair)}
      if(style%5===3){b(x-10,y-24+q,22,7,k);r(x-8,y-23+q,17,5,melon);r(x,y-19+q,15,2,k)}
    }
    function bag(x,y,style){
      const [dark,light]=[[rose,melon],[denim,glass],[brass,honey],['#27756b','#5ecdb5']][style%4];
      b(x-1,y+17,21,5,shade);r(x+5,y-10,2,13,k);r(x+11,y-10,2,13,k);
      r(x+4,y-12,10,4,k);r(x+5,y-11,7,1,alum);
      r(x+3,y+15,4,6,k);r(x+11,y+15,4,6,k);
      b(x,y-1,18,20,k,3);b(x+1,y,16,17,dark);b(x+2,y+1,12,15,light);
      for(let i=0;i<3;i++){r(x+4+i*4,y+3,2,11,dark);r(x+3+i*4,y+3,1,9,ivory+'76')}
      r(x+8,y+6,7,5,ivory);r(x+10,y+7,4,2,blue)
    }
    function seats(x,y,group){
      const h=group.length*49;
      b(x-1,y+5,41,h,shade,4);b(x+1,y+1,11,h,ink);r(x+3,y+3,6,h-4,steel);
      for(let i=0;i<group.length;i++){
        const a=y+i*49+2;
        b(x,a,35,46,k,4);b(x+2,a+1,31,43,rim,3);
        b(x+3,a+2,29,39,'#497798',3);
        r(x+4,a+4,6,35,'#80a7bd');r(x+5,a+4,2,33,mist);
        r(x+11,a+5,3,34,ink);r(x+14,a+5,1,34,metal);
        b(x+16,a+5,14,34,'#6d9fc0');r(x+28,a+7,2,30,alum);
        for(let l=0;l<5;l++)r(x+19,a+10+l*5,6,2,'#446688');
        r(x+5,a+2,23,2,ivory);r(x+4,a+40,26,2,steel);
      }
      for(let i=0;i<=group.length;i++){
        b(x+1,y+i*49,34,6,k);r(x+4,y+i*49+1,28,3,metal);
        r(x+5,y+i*49+1,25,1,ivory)
      }
      group.forEach((v,i)=>{
        if(v>=0)sitter(x+14,y+i*49+26,v);
        else if(v===-2)bag(x+13,y+i*49+20,i+(right?1:0))
      })
    }
    if(right){
      seats(127,123,[0,-1,1]);bag(98,266,2);
      seats(127,396,[-1,3]);bag(141,515,1);seats(127,725,[4,-1,2]);
      bag(101,740,3);bag(82,250,1)
    }else{
      seats(127,112,[2,-1,0]);bag(143,454,0);
      seats(127,584,[3,-2,1,-1]);seats(127,802,[4]);
      bag(95,947,1);bag(90,710,2)
    }
    // Additional waiting area on the far side of the window aisle.
    g.save();g.translate(198,0);g.scale(-1,1);
    seats(82,78,right?[3,-2,0]:[-1,1,2]);seats(82,740,right?[-2,1]:[0,-1]);
    g.restore()
  }
  // End of the concourse viewed from above the ticket gates. The far side
  // of the platform is behind the train, stairs lead down from the near side.
  function platform(g,open){
    const {r,b,wedge}=brushes(g);
    const plum='#81586f',alum='#adc8cf',white=ivory,blue='#317bc5',azure='#54bcdc',pale='#fffdee',dawn='#ffaa6b';
    r(0,0,360,360,n);
    for(let i=0;i<9;i++)r(0,53+i*21,360,21,
      ['#6885aa','#8088a5','#af8da2','#d89291','#f1a381','#ffb76c','#ffcc7c','#ffdb95','#f88d6f'][i]);
    for(let j=-28;j<=28;j++){
      const len=Math.round(Math.sqrt(784-j*j));
      r(259-len,197+j,len*2+1,1,'#fff5b8')
    }
    for(let i=0;i<7;i++){
      const x=(i*41+77)%340,y=158+i*8;
      r(x,y,49,1,'#ffd991');r(x+6,y-2,25,2,'#ffd991')
    }
    for(let i=0;i<24;i++){
      const x=i*15,H=8+(i*29+17)%24,y=233-H;
      r(x,y,16,H,'#99576a');r(x,y,3,H,'#d58070');r(x+3,y-3,7,3,'#99576a');
      for(let j=0;j<H-5;j+=5){r(x+6,y+j+2,3,2,'#ffb075');r(x+11,y+j+2,2,2,plum)}
    }
    r(0,229,360,27,steel);r(0,229,360,3,n);r(0,233,360,2,'#faad73');
    for(let y=237;y<257;y+=9){r(0,y,360,4,ink);r(0,y,360,1,alum)}
    // Truss canopy and catenary.
    r(0,0,360,128,k);
    // Skylights between the long ribs of the departure shed.
    for(let i=0;i<6;i++){
      const x=-54+i*88;
      for(let j=0;j<90;j++){
        const a=x+Math.floor((180-x)*j/307),w=83-Math.floor(j*.28);
        r(a,j,w,1,j<32?'#314663':'#263952');
        r(a+3,j,2,1,steel);r(a+w-6,j,2,1,n);
        if(i%2&&j>17&&j<81){
          r(a+13,j,w-25,1,'#577789');r(a+15,j,w-30,1,j>55?'#ffcd90':'#94c6cb');
          r(a+16,j,2,1,'#9bafa9');r(a+Math.floor(w/2),j,3,1,n)
        }
      }
    }
    for(const y of [10,51,82]){
      r(0,y,360,7,k);r(0,y+1,360,2,steel);r(0,y+3,360,1,n)
    }
    for(let j=0;j<6;j++){
      const x=j*65-16;
      wedge(x,89,29,25,5,1,n);wedge(x+27,114,24,-25,4,1,n);
      r(x+15,89,2,21,steel);r(x+39,89,2,21,steel);
      r(x+12,109,32,8,n);r(x+14,111,28,2,brass)
    }
    r(0,123,360,9,steel);r(0,127,360,2,mist);
    for(let i=0;i<6;i++){
      const x=65*i;
      wedge(x-34,127,31,32,7,1,n);wedge(x+30,127,-30,32,7,1,n);
      r(x+12,115,31,5,ivory)
    }
    r(0,155,360,8,k);r(0,160,360,1,'#d79877');
    for(let x=12;x<360;x+=157){
      r(x,159,9,89,n);r(x+6,161,2,76,'#ac7777');
      wedge(x-11,160,12,16,5,1,n);wedge(x+21,160,-13,16,5,1,n);
      wedge(x+4,178,28,12,2,1,k);r(x,189,39,2,k)
    }
    r(0,193,360,1,'#875c73');
    // Far tracks, two wheel bogies, aerodynamic nose and white coach body.
    g.save();g.translate(0,245);
    for(const x of [70,234,332]){
      b(x-10,52,54,24,k,4);
      for(const a of [-4,24]){b(x+a,60,15,14,steel,4);b(x+a+4,64,7,6,ink)}
    }
    function hull(start,span,height,z){
      for(let off=0;off<height;off++){
        const f=off/height;
        let edge=off<5?11-off*2:0;
        if(f>.77)edge=Math.round(31*((f-.77)/.23)**1.5);
        else if(f<.69)edge+=Math.round(span*(1-Math.pow(f/.69,.78)));
        r(start+edge,off,360-start-edge,1,z)
      }
    }
    hull(4,108,67,k);g.translate(0,2);hull(6,108,62,ivory);
    r(116,0,244,3,'#ffeac4');r(111,4,249,2,pale);
    r(100,7,260,3,'#c9d6d1');r(92,10,268,2,steel);
    for(let i=0;i<14;i++){
      const a=i/14;
      const x=8+Math.round(29*a**1.5);
      r(x,48+i,350,1,i<3?mist:i<10?'#acc6d2':'#728fa2')
    }
    for(let i=0;i<23;i++){
      const x=87-i*2;
      r(x,9+i,111-x,1,k);
      if(i>1&&i<21)r(x+5,9+i,93-x,1,steel);
      if(i>2&&i<18)r(x+11,9+i,91-x,1,'#4782a4');
      if(i>2&&i<16)r(x+11,9+i,7,1,'#82c4d2')
    }
    r(105,11,255,24,k);
    // Inclined blue pinstripe continuing along the full train.
    for(let i=0;i<73;i++){
      const yy=43-Math.floor(Math.sin(i/73*Math.PI)*8);
      r(37+i,yy,1,4,blue);r(37+i,yy,1,1,azure)
    }
    r(108,43,252,4,blue);r(108,43,252,1,azure);
    for(let j=0;j<7;j++){
      r(20+j*2,43-j,15,1,k);r(22+j*2,43-j,10,1,j===4?ivory:sun)
    }
    b(18,46,9,2,ivory,1);r(40,52,14,2,'#e0e7dc');
    for(const x of [114,147,180,213,289,322,355]){
      b(x,13,29,20,steel);b(x+1,14,27,18,'#ac7060');
      r(x+2,15,25,6,dawn);r(x+4,15,21,2,sun);
      for(const i of [4,17]){
        b(x+i,22,9,10,n);r(x+i+1,22,7,3,mist);
        if((x+i)%3===1){b(x+i+1,19,7,8,k);r(x+i+1,23,4,3,'#da9674')}
      }
      wedge(x+8,15,-5,15,3,1,'#d1ffff42');r(x+3,31,23,1,rim)
    }
    // Sliding door, vestibule illumination and the status lamp.
    b(249,1,34,61,steel);b(251,2,30,58,k);b(253,4,26,54,white);
    if(open){
      r(254,6,24,52,brass);r(256,7,20,47,'#ffd597');r(256,7,20,4,ivory);
      r(257,16,18,36,'#aa6a52');r(258,18,16,27,dawn);r(265,18,2,26,'#904953');
      r(254,51,24,6,steel);r(255,52,22,2,honey);
      r(251,61,30,5,k);r(252,61,28,2,sun)
    }else{
      b(257,11,18,25,k);b(259,13,14,20,steel);wedge(267,14,-7,15,4,1,rim);
      r(253,43,26,4,blue);r(253,43,26,1,azure);r(256,39,5,2,k)
    }
    r(284,7,3,5,k);r(284,8,2,3,open?'#45eba0':honey);
    r(305,46,20,2,'#6d87a1');r(101,50,3,2,melon);r(106,50,9,2,rim);
    // Wheel skirt and headlamp catch the last band of sunlight.
    r(83,58,277,3,'#637d97');r(52,60,31,2,steel);
    r(37,62,323,3,ink);r(18,44,7,2,ivory);
    r(85,39,14,1,'#ebb174');r(91,37,11,1,'#ebb174');
    g.restore();
    // A broad safety stripe and tactile studs on the lower platform.
    r(0,311,360,49,'#bd9885');r(0,312,360,3,'#ffd080');r(0,316,360,1,rose);
    r(0,319,360,41,'#e7cda5');
    for(let x=0;x<360;x+=45){
      r(x,313,1,41,'#a68680');r(x+1,313,1,41,'#ffe0ab');
      r(x+12,334,14,1,'#ffebc5')
    }
    r(0,321,360,7,'#db873f');
    for(let x=0;x<360;x+=8){r(x+1,322,6,4,honey);r(x+1,322,6,1,sun)}
    r(0,338,360,22,n);r(0,338,360,2,steel);
    for(let x=0;x<360;x+=36){
      r(x+1,340,33,20,'#7294a0');r(x+1,340,2,20,glass);
      wedge(x+27,341,-8,18,4,1,'#b3d9d65b')
    }
    // Handrail and descending stairs. Their centre gap frames the lower level.
    r(0,336,360,5,k);r(0,337,360,2,cool);
    for(let i=0;i<6;i++){
      const x=147-3*i,y=337+4*i;
      r(x,y,360-x*2,4,ink);r(x,y,360-x*2,2,i<3?rim:alum)
    }
    for(const s of [-1,1]){
      const x=180+s*33;
      wedge(x-4,334,s*18,24,9,3,k);wedge(x-2,334,s*18,24,5,2,alum);
      wedge(x-1,334,s*18,24,2,2,ivory)
    }
    r(0,357,360,3,k)
  }
  const banks=[],train=[];
  function wall(c,side,top){
    const right=side>0,idx=right?1:0;
    if(!banks[idx])banks[idx]=cache(176,980,g=>strip(g,right));
    c.save();c.imageSmoothingEnabled=false;
    c.translate(right?488:-128,Math.round(top));
    if(right)c.scale(-1,1);
    c.beginPath();c.rect(0,0,176,980);c.clip();banks[idx](c);c.restore()
  }
  function tracks(c,gateY,t,entered){
    // On shorter phones the board overlaps the platform steps so the
    // train windows are already in view before the ID scan.
    const h=Math.round(gateY)-188+Math.max(0,464-c.canvas.height);
    if(h<=0)return;
    const i=entered?1:0;
    if(!train[i])train[i]=cache(360,360,g=>platform(g,!!entered));
    c.save();c.imageSmoothingEnabled=false;
    c.beginPath();c.rect(0,0,360,h);c.clip();
    if(h>360){c.fillStyle=k;c.fillRect(0,0,360,h-360)}
    c.translate(0,h-360);train[i](c);
    const {r}=brushes(c);
    // A travelling highlight catches one window at a time.
    const phase=Math.floor((t||0)*20)%84;
    if(phase<9){
      const x=[119,153,187,218,292,326][Math.floor((t||0)/4.2)%6],d=phase<5?2:1;
      r(x-d,262,2*d+1,1,ivory);r(x,262-d,1,2*d+1,ivory)
    }
    if(entered&&Math.floor(t*4)%2===0){r(283,253,5,4,'#67ffc9');r(284,254,3,2,ivory)}
    c.restore()
  }
  return [wall,tracks]
})();
function concourseBreaks(side){
  return side<0?[0,275,476,578,860,980]:[0,300,394,544,713,886,980]
}
