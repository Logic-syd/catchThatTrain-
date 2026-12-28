// The underground arcade, drawn back-to-front from the outside wall to the
// passage. The left and right tiles meet the paving at x=50 and x=310.
function paintShops(c,side,top){
  const right=side===1,ink='#192239',navy='#303955',steel='#53718a',ice='#9dcdd7',
    white='#fff8df',ivory='#ffe9ae',gold='#ffbc45',orange='#d77b3f',clay='#a45742',
    berry='#c54c48',red='#f37755',wine='#793d44',wood='#92563a',brown='#533643',
    sand='#eeb975',tan='#c48854',mint='#99e3c3',jade='#2b997e',pine='#19595b',
    shadow='#1622384f',light='#fffadc55';
  c.save();
  c.translate(right?488:-128,top);
  if(right)c.scale(-1,1);
  c.imageSmoothingEnabled=false;
  c.beginPath();c.rect(0,0,178,800);c.clip();
  const r=(x,y,w,h,k)=>{if(w>0&&h>0){c.fillStyle=k;c.fillRect(x,y,w,h)}};
  function b(x,y,w,h,k,d=1){
    r(x,y+d,w,h-2*d,k);
    for(let i=0;i<d;i++){r(x+d-i,y+i,w-2*(d-i),1,k);r(x+d-i,y+h-1-i,w-2*(d-i),1,k)}
  }
  function frame(x,y,w,h,k,d=2){
    b(x,y,w,h,ink,d);b(x+2,y+2,w-4,h-4,k,Math.max(1,d-1))
  }
  function caption(txt,x,y,color,size=16){
    c.save();c.translate(x,y);
    if(right)c.scale(-1,1);
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font=size+'px Arrival,sans-serif';c.fillText(txt,0,0);c.restore();
  }
  function shine(x,y,w,h){
    for(let i=0;i<w-1;i+=2){
      const offset=Math.floor(i/2);
      for(const [a,n] of [[h-9,6],[h,2]]){
        const y0=Math.max(0,a-offset),y1=Math.min(h,a+n-offset);
        r(x+i,y+y0,2,y1-y0,'#efffff42')
      }
    }
  }
  function lamp(x,y,len){
    r(x-1,y,2,len,ink);const h=y+len;
    b(x-4,h+4,9,7,'#ffc55477',2);b(x-2,h+4,5,5,white);
    for(let i=0;i<4;i++){r(x-3-i,h+i*2,7+i*2,2,ink);r(x-2-i,h+i*2,4+i*2,1,orange)}
    r(x-5,h+6,11,1,gold)
  }
  function steam(x,y){
    for(const i of [0,6,12]){
      r(x+i,y-(i===6?3:0),2,3,ivory);r(x+i+1,y+3-(i===6?3:0),2,3,white)
    }
  }
  function loaf(x,y,w=21){
    b(x,y,w,12,brown,4);b(x+1,y+1,w-2,9,orange,3);b(x+2,y+1,w-4,7,gold,2);
    for(let i=4;i<w-3;i+=5){r(x+i,y+2,3,2,ivory);r(x+i-1,y+4,3,2,white);r(x+i-2,y+6,2,1,sand)}
    r(x+4,y+9,w-8,1,clay)
  }
  function mug(x,y,size=1){
    const q=(i,j,w,h,k)=>r(x+i*size,y+j*size,w*size,h*size,k);
    q(9,1,4,6,brown);q(10,2,2,3,white);q(10,3,1,1,wood);
    q(0,0,10,7,brown);q(1,7,8,1,brown);q(1,1,8,5,white);
    q(1,1,8,1,clay);q(2,1,4,1,sand);q(2,6,6,1,ice);q(7,4,2,2,ice);
    q(-1,8,13,1,white);q(0,9,11,1,ink)
  }
  function drink(x,y,color,straw=false){
    r(x+5,y-4,2,6,straw?berry:navy);
    if(!straw)r(x+3,y-3,6,4,ice);
    b(x,y,12,16,ink,2);r(x+2,y+1,8,13,white);r(x+2,y+4,8,8,color);
    if(straw){r(x-1,y,14,3,navy);r(x,y,12,1,ivory);for(const i of [2,5,8])r(x+i,y+11-(i%2)*2,2,2,brown)}
    else{r(x+3,y-4,6,2,color);r(x+5,y+6,4,3,white)}
    r(x+3,y+3,1,8,light)
  }
  function fruit(x,y,i){
    b(x,y,10,10,wine,3);b(x+1,y+1,8,7,[red,gold,'#a8c94d'][i%3],2);
    r(x+2,y+2,3,2,ivory);r(x+5,y-2,4,3,pine);r(x+7,y-2,3,1,jade)
  }
  function caseBag(x,y,color){
    frame(x+4,y-6,9,9,ice);r(x+6,y-3,5,3,navy);
    frame(x,y,18,19,color,3);
    for(const i of [4,8,12]){r(x+i,y+4,2,11,shadow);r(x+i-1,y+4,1,10,light)}
    r(x+2,y+18,4,3,ink);r(x+12,y+18,4,3,ink);r(x+9,y+7,7,5,white);r(x+11,y+9,4,1,berry)
  }
  function book(x,y,color){
    frame(x,y,18,21,ivory);r(x+2,y+2,14,15,color);r(x+4,y+2,1,15,shadow);
    r(x+6,y+5,8,2,white);r(x+6,y+9,5,1,white);r(x+7,y+14,5,2,light)
  }
  function lunch(x,y){
    frame(x,y,25,17,berry);r(x+2,y+2,21,12,wine);
    b(x+3,y+3,11,10,white,2);b(x+6,y+6,4,4,red);
    r(x+15,y+3,7,5,gold);r(x+15,y+9,7,4,jade);r(x+16,y+11,4,1,mint)
  }
  function plant(x,y){
    b(x-12,y+6,28,8,shadow,3);frame(x-10,y-4,21,17,clay,3);r(x-7,y,12,10,sand);r(x-6,y+1,3,8,ivory);
    frame(x-12,y-6,25,7,orange);r(x-10,y-4,20,1,white);
    for(const [dx,dy,s] of [[-12,-19,-1],[6,-22,1],[0,-25,0],[-13,-11,-1],[9,-14,1],[-5,-16,0]]){
      const u=x+dx,v=y+dy;
      for(let i=0;i<5;i++){
        const w=i===0?3:i===4?4:7;
        r(u-i*s,v+i*2,w+2,4,pine);r(u+1-i*s,v+1+i*2,w,2,i>2?jade:'#78bd60')
      }
      r(u+2,v+2,2,3,'#daeb84')
    }
  }
  function staff(x,y,k,chef){
    // Visible above the service counter, turned slightly towards the aisle.
    frame(x-12,y-1,24,21,white,4);r(x-6,y,3,12,k);r(x+5,y,3,12,k);r(x-7,y+7,16,11,k);
    r(x-4,y+9,6,3,ivory);
    b(x-11,y-19,22,22,ink,5);b(x-10,y-18,20,19,brown,4);
    b(x-6,y-14,16,15,'#eb976b',3);b(x-5,y-14,15,13,'#ffce98',3);
    r(x-7,y-14,14,4,brown);r(x-4,y-11,4,3,brown);
    for(const i of [-2,6]){r(x+i,y-8,2,4,ink);r(x+i-2,y-4,2,2,red)}
    r(x+2,y-3,3,1,clay);
    if(chef){
      for(const i of [-12,-5,2]){b(x+i,y-25-(i===-5?2:0),11,11,ink,3);b(x+i+1,y-24-(i===-5?2:0),9,9,white,3)}
      r(x-10,y-20,21,6,white);r(x-9,y-16,19,2,ice);r(x-10,y-14,21,1,ink)
    }else{
      b(x-11,y-23,22,10,ink,4);b(x-9,y-22,18,8,k,3);r(x-3,y-20,7,3,ivory);
      b(x-7,y-16,22,4,ink);r(x-5,y-15,18,1,k)
    }
  }
  function shelf(x,y,w){
    r(x,y,w,6,brown);r(x,y,w,2,ivory);r(x,y+2,w,2,tan);r(x,y+6,w,2,shadow)
  }
  function fridge(x,y,w,h){
    frame(x,y,w,h,steel);r(x+3,y+3,w-6,h-6,navy);r(x+4,y+4,w-8,2,white);
    for(let j=0;j+26<h;j+=25){
      for(let i=0;i+17<w;i+=14)drink(x+5+i,y+10+j,[red,jade,gold,ice][(j+i/14)%4]);
      shelf(x+3,y+25+j,w-6)
    }
    shine(x+4,y+3,w-8,h-7);r(x+1,y+4,1,h-8,ice)
  }
  function espresso(x,y){
    frame(x,y,50,33,steel,4);r(x+2,y+3,44,10,ice);r(x+3,y+4,40,2,white);
    r(x+4,y+14,41,15,navy);
    for(const d of [6,21]){r(x+d,y+8,12,4,steel);r(x+d+2,y+9,2,2,mint);r(x+d+4,y+5,4,2,white);
      r(x+d+3,y+13,5,4,ink);mug(x+d,y+19)}
    b(x+36,y+6,7,6,ink);r(x+38,y+7,3,3,gold);r(x+38,y+14,2,10,ice);r(x+39,y+23,4,2,white);
    r(x+2,y+29,45,2,ice);
    for(const i of [4,17,30])mug(x+i,y-10)
  }
  function menu(x,y,w,h){
    frame(x,y,w,h,tan);r(x+4,y+4,w-8,h-8,'#26404b');
    for(let j=8;j<h-5;j+=5){
      r(x+8,y+j,(w-20)-(j%3)*3,1,j===8?gold:mist);r(x+w-10,y+j,3,1,ivory)
    }
  }
  const mist='#b8d7ce';
  function cafeMark(x,y){
    for(let i=0;i<2;i++){
      const u=x-6+8*i,v=y-13+i;
      r(u,v,2,4,ivory);r(u+1,v+4,2,2,white)
    }
    b(x+6,y-2,10,10,ivory,3);b(x+8,y,6,6,pine);
    b(x-12,y-5,23,17,brown,5);b(x-11,y-4,21,15,ice,4);
    b(x-11,y-4,19,14,white,4);b(x-12,y-5,23,7,ivory,2);
    b(x-10,y-4,19,5,brown,2);r(x-7,y-3,13,2,wood);
    r(x-3,y-3,6,2,sand);r(x-1,y-2,2,2,white);
    r(x-14,y+11,27,2,ivory);r(x-10,y+13,19,1,tan)
  }
  function leafGlyph(x,y){
    for(let i=0;i<3;i++){
      r(x-5+i*4,y+2-i*3,5,3,gold);r(x-5+i*4,y+2-i*3,4,1,white);
      r(x-4+i*4,y-4-i*2,3,4,ivory);
      r(x+1+i*3,y+4-i*2,4,2,sand)
    }
  }
  function bean(x,y){
    b(x-5,y-6,11,13,sand,4);b(x-4,y-5,9,11,brown,3);
    for(let i=0;i<4;i++)r(x-2+i,y+3-i*2,2,3,tan)
  }

  function icon(type,x,y){
    switch(type){
      case 'bread':
        steam(x-6,y-10);b(x-15,y-2,30,15,wine,5);
        b(x-14,y-1,28,12,orange,5);b(x-13,y-1,26,10,gold,5);
        for(let i=-8;i<11;i+=7){r(x+i,y,4,2,ivory);r(x+i-1,y+2,4,3,white);r(x+i-2,y+5,3,1,sand)}
        r(x-9,y+10,19,1,tan);break;
      case 'coffee':cafeMark(x,y);break;
      case 'mart':drink(x-12,y-4,mint);drink(x+1,y-7,red);break;
      case 'fruit':fruit(x-5,y-8,2);fruit(x-11,y,0);fruit(x,y,1);break;
      case 'books':book(x-13,y-8,ice);book(x-4,y-10,red);break;
      case 'luggage':caseBag(x-9,y-7,gold);break;
      case 'tea':drink(x-11,y-5,red,true);drink(x,y-8,gold,true);break;
      case 'lunch':steam(x-6,y-10);lunch(x-12,y-3);break;
    }
  }
  function entranceFloor(h,warm){
    const base=warm?'#e7bb85':'#abbfc4',seam=warm?'#be8c6c':'#8298a7';
    r(0,0,178,h,base);
    for(let i=0;i<h;i+=18)for(let j=0;j<175;j+=22){
      r(j,i,22,1,seam);r(j,i,1,18,seam);
      r(j+1,i+1,21,1,light);
      if((j/22+i/18)%2===0)r(j+1,i+1,21,17,'#ffffe71f')
    }
    for(let i=0;i<36;i++)r(38+i*3,h-14-i*2,3,12,'#fffae639');
    for(let i=0;i<20;i++)r(92+i*3,h-14-i*2,3,3,'#fffae652');
    for(const i of [25,86,138])r(i,h-22,15,2,light);
    // Glazing track and the narrow strip of light along the passage.
    r(170,0,8,h,steel);r(171,0,3,h,ice);r(171,0,1,h,white);r(175,0,1,h,ink);
    r(176,0,2,h,'#23375370');r(170,h-48,6,36,base);
    r(172,h-48,1,36,white);r(173,h-48,2,36,seam);
    r(0,h-8,176,8,ink);r(0,h-7,175,3,steel);r(0,h-7,168,1,ice)
  }
  function marquee(type,title,tag,main,accent,awning){
    r(0,0,173,33,ink);r(0,2,169,28,main);r(0,3,163,2,light);
    r(0,26,168,3,shadow);r(0,25,168,1,accent);
    for(const i of [16,113]){
      if(type==='bread')leafGlyph(i-1,15);
      else if(type==='coffee')bean(i,14);
      else{r(i-6,13,12,1,accent);r(i-2,12,4,3,accent)}
    }
    caption(title,65,15,white);
    if(awning){
      for(let j=0;j<11;j++){
        const x=j*12,col=j%2===0?main:ivory;
        b(x,30,13,18,ink,2);b(x+1,30,11,16,col,2);r(x+1,30,11,8,col);
        r(x+1,30,11,2,shadow);r(x+1,35,11,3,light);r(x+1,40,11,4,shadow)
      }
    }else{
      r(0,31,133,7,ink);r(0,33,132,3,accent);
      for(const x of [9,59,109])r(x,36,16,2,white)
    }
    // Projecting illuminated box: both pictogram and type are fully visible
    // even when the camera exposes only the last fifty pixels of the bay.
    b(129,9,46,57,shadow,4);frame(129,3,46,58,main,4);
    b(132,6,40,52,accent,3);b(133,7,38,50,main,2);
    r(135,8,34,2,light);
    icon(type,152,24);caption(tag,152,47,white);
    r(141,60,21,3,ink);r(144,61,15,1,accent)
  }
  function counter(y,x,w,base,trim){
    b(x+3,y+4,w,32,shadow,2);frame(x,y,w,31,base);
    r(x+3,y+5,w-6,5,shadow);r(x+3,y+27,w-6,2,shadow);
    for(let i=8;i<w-6;i+=9){r(x+i,y+9,1,17,shadow);r(x+i+1,y+9,1,17,'#fffada22')}
    r(x,y,w,8,ink);r(x+1,y+1,w-2,5,trim);r(x+2,y+2,w-5,1,white)
  }
  function register(x,y){
    r(x+8,y+12,7,5,ink);frame(x,y,24,14,steel);r(x+3,y+3,18,7,ice);r(x+4,y+3,8,2,white);
    b(x-2,y+16,27,5,ink);r(x,y+17,21,2,steel);r(x+15,y+17,5,2,mint)
  }
  function glass(x,y,w,h){
    r(x,y,w,h,'#9dddff16');r(x+1,y+1,2,h-2,'#d9f9ff9c');r(x+w-4,y+2,1,h-4,ice);
    r(x+1,y,w-2,2,white);shine(x+2,y+2,w-4,h-4)
  }
  function bakeryStand(x,y,w,n){
    const h=n*23+10;
    b(x+3,y+5,w,h,shadow,3);frame(x,y,w,h,wood,3);
    r(x+4,y+4,w-8,h-8,brown);r(x+4,y+4,w-8,3,ivory);
    for(let row=0;row<n;row++){
      const v=y+9+row*23;
      for(let u=x+6;u+16<x+w-3;u+=19){
        if(row===1){
          b(u,v+6,17,9,clay,3);b(u+2,v+2,14,11,orange,3);b(u+3,v,11,11,ivory,3);
          b(u+5,v+2,8,7,gold,2);r(u+6,v+3,4,2,white)
        }else if(row===2){
          b(u,v+6,16,9,clay,2);r(u+2,v+5,12,5,ivory);r(u+3,v+3,10,3,white);
          b(u+6,v,5,5,berry)
        }else loaf(u-1,v+2,18)
      }
      shelf(x+3,v+14,w-6);r(x+(w>>1)-5,v+15,12,5,white);r(x+(w>>1)-3,v+17,6,1,clay)
    }
    glass(x+2,y+2,w-4,h-5)
  }
  function chair(x,y,color){
    b(x-6,y-3,22,19,shadow,4);
    frame(x-10,y-7,21,19,wood,3);b(x-7,y-5,15,14,color,3);
    r(x-6,y-4,12,2,light);r(x-7,y+6,13,1,shadow);r(x-6,y+11,3,3,ink);r(x+5,y+11,3,3,ink)
  }
  function table(x,y){
    b(x-20,y-8,54,33,shadow,7);
    b(x-26,y-15,52,33,ink,9);b(x-24,y-14,48,30,wood,8);
    b(x-24,y-15,48,27,sand,8);b(x-22,y-14,44,22,ivory,6);
    r(x-10,y+11,20,1,orange);r(x-11,y-13,22,2,white);
    r(x-17,y+1,10,6,tan);r(x-17,y-1,10,6,white);mug(x-16,y-7);
    b(x,y-7,21,13,ice,4);b(x+1,y-8,19,13,white,4);loaf(x+3,y-9,15)
  }
  function bucket(x,y){
    for(let i=-1;i<=1;i++){
      const u=x+i*9,v=y+(i===0?0:6);
      b(u-5,v,12,34,clay,5);b(u-4,v+1,10,30,gold,4);
      for(let j=0;j<4;j++)r(u-2,v+4+5*j,6,2,ivory)
    }
    frame(x-14,y+23,30,20,wood,3);r(x-11,y+25,20,13,orange);
    r(x-10,y+26,6,11,tan);r(x-12,y+27,24,2,ivory);r(x-12,y+36,24,2,brown)
  }
  function bakery(){
    r(0,22,170,87,wood);
    for(let x=0;x<170;x+=11){r(x,30,2,82,brown);r(x+2,30,2,82,tan)}
    frame(5,45,59,62,brown);
    for(let y=51;y<=77;y+=26){
      frame(9,y,50,23,steel);r(13,y+4,36,16,ink);r(14,y+5,34,13,clay);loaf(18,y+6,26);
      r(52,y+4,3,3,gold);r(52,y+10,3,3,red)
    }
    menu(70,46,42,38);lamp(119,40,18);staff(146,92,berry,true);
    counter(101,0,170,wood,sand);register(88,80);loaf(114,91,16);
    bakeryStand(3,105,82,2);bakeryStand(118,102,51,3);
    counter(163,0,79,berry,tan);bucket(18,134);bucket(47,136);
    // A chalkboard propped against the bread baskets.
    b(58,190,43,6,shadow);r(61,166,4,28,brown);r(91,166,4,28,brown);
    frame(56,158,43,32,tan);r(60,162,35,24,pine);
    caption('早餐',78,174,white,14);r(65,182,24,1,sand);
    b(126,214,44,28,shadow,6);bucket(146,194);
    plant(93,220);plant(17,217)
  }
  function coffee(main){
    r(0,32,170,77,brown);r(0,40,170,52,wood);
    for(let i=0;i<5;i++)r(0,40+i*10,170,2,'#59303980');
    for(let j=0;j<2;j++){
      const y=43+19*j;
      for(let i=0;i<5;i++)mug(5+i*14,y);
      shelf(0,y+11,75)
    }
    menu(81,39,41,38);lamp(128,36,14);lamp(31,35,21);
    staff(144,90,main,false);
    counter(104,0,170,main,tan);espresso(21,72);register(83,83);
    mug(118,95);mug(153,93);r(155,87,2,4,ivory);
    frame(46,111,58,22,pine);caption('外带',75,123,white,14);
    bakeryStand(117,113,51,2);
    chair(18,168,pine);chair(79,170,pine);table(49,171);
    chair(90,214,berry);chair(154,214,berry);table(122,215);
    plant(23,232);plant(146,247)
  }
  function mart(){
    r(0,35,170,71,steel);fridge(5,36,76,61);menu(87,39,34,33);
    r(123,36,42,39,ice);r(128,44,2,20,white);
    staff(140,83,jade,false);counter(96,0,170,jade,white);register(103,75);
    // Twin diagonals of station lighting on the chilled cabinet.
    shine(8,41,59,48);
    fridge(5,106,65,87);fridge(118,106,51,85);
    for(let i=0;i<3;i++){r(72,139+i*8,45,4,'#defffd55')}
    plant(89,190)
  }
  function fruitBar(){
    r(0,39,170,55,wood);r(0,45,165,32,tan);
    for(let x=6;x<125;x+=25)b(x,49,22,26,clay,2);
    for(let j=0;j<2;j++)for(let i=0;i<10;i++)fruit(8+i*12,52+j*11,(i>>1)+j);
    shelf(0,74,127);counter(81,0,169,wood,sand);
    for(let x=5;x<163;x+=41){
      frame(x,84,38,34,orange);
      for(let j=0;j<2;j++)for(let i=0;i<3;i++)fruit(x+3+i*10,90+j*11,(x-5)/41)
    }
    // A brass dial scale with a shallow metal pan.
    frame(132,70,26,12,steel);b(139,63,12,12,ink,4);b(140,64,10,10,white,4);
    r(144,66,2,5,berry);r(132,76,7,2,ice);
    plant(89,128)
  }
  function bookshop(){
    r(0,36,169,68,wood);
    for(const y of [46,71]){
      for(let i=0;i<6;i++)book(i*21+2,y,[sky,berry,jade,orange][(i+(y===46?0:1))%4]);
      shelf(0,y+19,128)
    }
    staff(145,88,steel,false);counter(98,0,170,wood,sand);register(108,77);
    for(let i=0;i<4;i++){const x=i*41+4;
      frame(x,107,39,41,clay);book(x+3,111,berry);book(x+17,111,sky);book(x+9,122,i%2?jade:orange)
    }
  }
  function luggage(){
    r(0,38,170,65,steel);
    for(let j=0;j<2;j++){
      for(let i=0;i<(j?7:5);i++)caseBag(5+i*23,47+j*30,[ice,red,gold,jade][(i+j)%4]);
      shelf(0,68+j*30,168)
    }
    counter(106,0,99,navy,ice);register(60,88);
    frame(13,113,43,21,navy);caption('旅行',34,124,white,14);
    caseBag(107,116,red);caseBag(131,121,blue);caseBag(152,115,ice)
  }
  function tea(){
    r(0,38,171,68,pine);r(0,45,170,46,jade);
    menu(5,42,67,41);lamp(80,34,18);lamp(114,34,10);
    for(let j=0;j<4;j++)drink(77+j*13,66,[gold,mint,ice,red][j],true);
    shelf(75,82,54);staff(147,88,pine,false);counter(96,0,170,pine,ivory);
    register(54,75);drink(120,81,red,true);drink(36,81,gold,true);
    for(let i=0;i<3;i++)chair(29+i*35,131,red);
    plant(151,146)
  }
  function bento(){
    r(0,40,170,68,tan);menu(69,43,51,35);lamp(51,41,13);
    frame(4,48,56,48,steel);r(9,53,35,35,ink);r(11,55,31,31,wine);lunch(13,66);
    r(48,53,5,5,gold);r(48,63,5,5,red);staff(144,89,berry,true);counter(101,0,170,berry,ivory);
    register(90,80);lunch(113,86);
    for(let x=5;x<170;x+=55){
      frame(x,106,52,48,brown);lunch(x+4,110);lunch(x+22,110);lunch(x+4,130);lunch(x+22,130);
      glass(x+2,108,48,43)
    }
  }
  const sky='#419dc6',blue='#5177c0';
  const spans=right?[
    [160,'luggage','旅行用品','箱包','#345990',ice,luggage],
    [180,'tea','手作果茶','茶饮',pine,mint,tea],
    [278,'coffee','现磨咖啡','咖啡','#135458','#edba72',coffee],
    [182,'lunch','热食便当','便当','#a53d43',ivory,bento]
  ]:[
    [258,'bread','新鲜出炉','面包','#b94a36',ivory,bakery],
    [220,'mart','便利商店','便利','#157564',gold,mart],
    [146,'fruit','时令水果','鲜果','#50703d',mint,fruitBar],
    [176,'books','报刊杂志','书刊','#3e5878',ice,bookshop]
  ];
  let offset=0;
  for(const [h,type,title,tag,main,accent,draw] of spans){
    c.save();c.translate(0,offset);
    c.beginPath();c.rect(0,0,178,h);c.clip();
    entranceFloor(h,!['mart','books','luggage'].includes(type));
    draw(main);
    marquee(type,title,tag,main,accent,['tea','fruit','bread','lunch'].includes(type));
    c.restore();offset+=h
  }
  c.restore()
}

// Camera turns translate complete shop fronts along these seams.
function shopBreaks(side){
  return side===1?[0,160,340,618,800]:[0,258,478,624,800]
}
