// Final shot on the departure platform. All signage and reflections live on the same pixel grid.
function drawDeparture(c, seconds, win, ticketGate, city, work, tour) {
  c.save();
  c.imageSmoothingEnabled=false;
  c.beginPath();c.rect(0,0,360,236);c.clip();
  const t=Math.max(seconds,0), ink='#192239',n='#303955',v='#525979',deep='#155565',green='#19877e',
    tea='#3cbea0',mint='#99dfb5',gold='#ffbb37',sun='#ffe378',orange='#d68140',coral='#ef6351',
    white='#fff8df',sky='#82b5c6',mist='#c6e2d6',sand='#ffcf95',clay='#e78b68';
  const r=(x,y,w,h,k)=>{if(w<=0||h<=0)return;c.fillStyle=k;c.fillRect(x,y,w,h)};
  const box=(x,y,w,h,k,d=2)=>{r(x+d,y,w-2*d,h,k);r(x,y+d,w,h-2*d,k);r(x+1,y+1,w-2,h-2,k)};
  function p(k,...a){
    const Y=a.filter((_,i)=>i&1);
    for(let y=Math.min(...Y);y<Math.max(...Y);y++){
      const cuts=[];
      for(let i=0;i<a.length;i+=2){
        let j=(i+2)%a.length;
        if((a[i+1]>y)!==(a[j+1]>y))cuts.push(Math.round(a[i]+(y+.5-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1])));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)r(cuts[i],y,cuts[i+1]-cuts[i],1,k);
    }
  }
  function disk(x,y,a,k){
    for(let i=-a;i<=a;i++){let b=Math.round(Math.sqrt(a*a-i*i));r(x-b,y+i,b*2+1,1,k)}
  }
  function glyph(x,y,key,color,scale=2) {
    const mask={
      '杭':[0x108,0x104,0x13f,0x7c0,0x11c,0x194,0x354,0x314,0x514,0x125,0x147],
      '州':[0x101,0x111,0x111,0x111,0x555,0x533,0x533,0x111,0x111,0x211,0x411],
      '东':[0x040,0x080,0x7ff,0x120,0x220,0x3fe,0x020,0x128,0x224,0x422,0x0e0],
      '1':[4,12,4,4,4,4,14],'2':[14,17,1,6,8,16,31],'A':[14,17,17,31,17,17,17],
      '3':[30,1,1,14,1,1,30],'4':[2,6,10,18,31,2,2],'5':[31,16,16,30,1,1,30],
      '0':[14,17,17,17,17,17,14],'6':[14,16,16,30,17,17,14],'7':[31,1,2,4,8,8,8],
      '8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,1,14],
      'B':[30,17,17,30,17,17,30],'G':[14,17,16,23,17,17,14],'-':[0,0,0,14,0,0,0]
    }[key];
    if(!mask)return;
    const width=mask.length===7?5:11;
    mask.forEach((bits,j)=>{for(let i=0;i<width;i++) if(bits&(1<<(width-1-i)))r(x+i*scale,y+j*scale,scale,scale,color)});
  }
  const destination=city?.dest||'杭州东', train=city?.train||'G7395';
  function route(x,y,k){
    if(destination==='杭州东'){
      Array.from(destination).forEach((q,i)=>glyph(x+i*25,y,q,k));
      return
    }
    // Fit the four-character Shanghai arrival board in the same inset.
    c.save();c.fillStyle=k;c.font=(destination.length>3?19:23)+'px Arrival,sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(destination,x+36,y+11,76);c.restore();
  }
  function code(text,x,y,k,s=2){
    const left=x-(text.length*6-1)*s/2;
    Array.from(text).forEach((q,i)=>glyph(Math.round(left)+i*6*s,y,q,k,s));
  }
  const star=(x,y)=>{r(x-3,y,7,1,white);r(x,y-3,1,7,white);r(x-1,y-1,3,3,white)};
  if(win){
    // Reflected sunset runs along the roof; warm lighting and seat backs behind the glass.
    r(0,0,360,236,'#fffada');
    for(let i=0;i<9;i++)r(0,i*5,360,5,['#698caa','#89a6b8','#a7c7cb','#d0e0d9','#e5eddc','#fff0bc','#fffbde','#fff8df','#f7f7dc'][i]);
    if(tour){
     for(let i=0;i<8;i++)r(0,i*6,360,6,['#111f37','#273855','#314864','#425471','#61779c','#7d9bb8','#a7bfca','#cce0d4'][i]);
     for(let j=0;j<7;j++){
      const x=(j*110+Math.floor(t*22))%760-42;
      r(x,14,39,7,'#92d0ef45');r(x+3,16,31,2,'#c7edff')
     }
    }
    r(0,26,360,2,white);r(0,33,360,2,'#d8c8a9');
    r(0,46,360,149,n);r(0,46,360,4,'#748ca5');r(0,50,360,3,v);
    r(0,189,360,6,ink);r(0,195,360,12,'#d4e4e0');r(0,203,360,4,'#aec7ce');
    r(0,207,360,29,'#2875bd');r(0,207,360,4,'#50cbe6');r(0,227,360,9,'#285797');
    r(0,232,360,4,'#9cc0cb');
    // A broad recessed window.
    box(11,54,224,135,ink,6);box(15,57,216,128,'#45627d',5);box(17,58,212,125,ink,5);
    box(21,62,204,117,'#b76758',5);r(23,66,200,23,'#f3a965');
    r(24,66,198,4,sand);r(25,70,196,3,n);r(25,73,196,3,'#9c5750');
    r(26,79,195,2,sun);r(26,87,195,7,'#855355');
    for(let x=28;x<215;x+=66){
      box(x,66,53,6,white,1);r(x+1,71,51,2,sun);
      box(x,95,54,45,'#774851',3);box(x+3,98,48,38,'#ffb96a');
      r(x+4,101,46,7,'#ffdc8a');r(x+4,112,46,3,'#f28a5d');
    }
    const seat=(x,y)=>{
      box(x,y,56,95,ink,5);box(x+2,y+2,52,90,'#405980',5);
      box(x+6,y+5,45,79,'#5787ad',4);r(x+10,y+6,3,80,'#8fbac9');
      box(x+5,y+2,46,18,'#ebb997',3);box(x+7,y+3,43,14,white);
      r(x+7,y+15,43,2,mist);r(x+20,y+10,16,2,coral);
    };
    c.save();c.beginPath();c.rect(22,67,202,110);c.clip();
    seat(29,91);seat(159,100);
    if(tour){
      touristView.portrait(c,109,212,2.52,t,'sit');
      touristView.pack(c,185,173,2.3)
    }else if(work){
      workerView.portrait(c,109,219,2.7,t,1,true);
      if(work.gift)workerView.bundle(c,184,167,2.25,work.gift)
    }else{
    c.save();c.translate(49,87);c.scale(2,2);
    // Keep the sitting pose stationary while preserving the original sprite's blink.
    const blink=t%4>3.74;
    paintStudent(c,0,0,'go',blink?12:2);
    // Smile, relaxed forearm and the corner of the punched ticket.
    r(41,30,9,3,sand);r(43,31,5,1,ink);r(42,30,2,1,ink);r(48,30,1,1,ink);
    box(55,35,13,9,ink,1);r(56,36,11,7,white);r(56,36,11,2,coral);
    r(58,40,4,1,v);r(64,39,2,3,ink);box(54,39,5,5,ink,1);r(55,40,3,3,sand);
    c.restore();
    }
    // Cool diagonal bands on glass and a passing reflection of the platform beams.
    p('rgba(180,245,245,.22)',20,63,76,63,30,176,20,176);
    p('rgba(255,255,231,.18)',81,63,89,63,43,176,35,176);
    p('rgba(255,255,231,.16)',205,63,231,63,188,176,159,176);
    const streak=Math.floor((t*55)%320);
    p('rgba(255,255,231,.10)',286-streak,63,300-streak,63,260-streak,176,246-streak,176);
    r(22,171,202,6,'#68899d');r(22,171,202,2,'#e5e0bb');
    c.restore();
    r(28,179,187,1,sky);r(26,60,192,1,mist);
    // Car door and amber LED destination panel.
    r(244,43,116,157,'#d2e3dd');r(246,44,114,151,white);
    box(249,36,108,214,'#60728b',5);box(251,38,104,214,ink,5);box(254,40,98,211,mist,4);
    r(259,43,90,194,white);
    box(259,55,89,47,n,3);box(261,57,85,43,ink,3);route(268,68,gold);
    r(264,61,79,1,v);r(264,96,79,1,v);
    box(267,111,72,86,'#7494a1',4);box(269,113,68,82,ink,4);box(273,117,60,74,'#456480',4);
    p('#5985a4',274,124,278,117,320,117,284,190,274,190);
    p(sky,310,117,318,117,282,190,274,190);
    r(277,162,52,25,n);code(ticketGate||'---',303,167,white);
    r(254,207,98,25,'#2875bd');r(254,207,98,4,'#50cbe6');r(254,227,98,5,'#285797');
    code(train,303,212,white);
    r(262,201,4,3,coral);r(268,201,15,3,sky);
    if(t%3<.45)star(193,60);
  } else {
    // The rear cab clears the scene once. After it passes, the signal stays red.
    const bands=['#4f729f','#7785ae','#a18cac','#c18da1','#e9998a','#ffac75','#ffc17c','#ffd58a','#ffdf9a'];
    r(0,0,360,236,n);
    bands.forEach((k,i)=>r(0,i*14,360,14,k));
    disk(268,101,43,'rgba(255,193,96,.28)');disk(268,101,32,'#ffdb85');disk(268,101,26,'#fff4ba');
    for(let i=0;i<7;i++){
      const x=(i*89+Math.floor(t*2))%474-100,y=53+i*9;
      r(x,y,69,2,'#ffcf94');r(x+18,y-2,33,2,'#ffcf94');r(x+79,y,9,1,white);
    }
    for(let i=0;i<25;i++){
      const x=i*15,y=117-(i*149%24);
      r(x,y,16,137-y,'#965e74');r(x,y,4,137-y,'#ce7561');
      r(x+5,y-4,9,4,'#965e74');
      for(let j=y+2;j<133;j+=5){r(x+7,j,2,2,clay);r(x+11,j,2,2,i%4?clay:sun)}
    }
    if(tour)cityNight.panes(c,city.id,19,136,0);
    for(let i=0;i<36;i++)disk(i*11,132-i%4,8+i%6,'#464563');
    for(let y=119;y<151;y+=10)r(0,y,360,1,v);
    for(let x=4;x<360;x+=36)r(x,116,2,28,n);
    r(0,139,360,4,'#ab7071');r(0,143,360,14,'#5f4b65');
    for(let x=-30;x<391;x+=17)p(ink,x,144,x+7,144,x+22,158,x+13,158);
    for(const y of [145,153]){r(0,y,360,4,ink);r(0,y,360,1,'#e59977')}
    // Canopy and the catenary.
    r(0,0,360,23,ink);r(0,17,360,8,n);
    for(let x=-18;x<360;x+=78)p(n,x,22,x+9,22,x+43,47,x+34,47);
    r(0,41,360,5,ink);r(0,42,360,1,'#966073');r(0,86,360,1,v);
    r(322,40,4,100,n);r(326,40,1,100,clay);
    p(n,322,67,322,70,287,88,281,88);r(282,84,66,3,n);
    r(210,103,4,37,n);box(203,91,18,29,ink,4);disk(212,99,5,'#a43548');disk(212,99,3,coral);disk(212,111,4,n);
    if(t%3<1.6)disk(212,99,2,'#ffcf7e');
    // Taillights on the last car.
    const tx=157+Math.floor(60*t+19*t*t);
    if(tx<360){
      c.save();c.translate(tx,0);
      p(ink,0,133,9,127,61,112,91,96,115,91,260,91,260,151,52,151,6,144,0,140);
      p(mist,2,134,11,128,64,113,93,97,116,93,260,93,260,144,47,144,8,141,2,139);
      p(white,5,134,12,128,64,113,93,97,116,93,260,93,260,132,67,127,27,135);
      p(ink,60,116,94,97,105,95,119,108,113,114);
      p(v,72,112,98,98,104,98,114,108,107,111);
      p('#5688bc',34,132,78,121,147,128,260,128,260,134,134,134,78,125);
      r(141,104,117,16,n);
      for(let x=144;x<260;x+=27){box(x,105,22,14,ink);box(x+2,107,18,10,'#7c7482');r(x+3,107,16,3,sand)}
      p(n,19,136,35,132,53,132,43,137);
      r(27,134,15,2,coral);r(31,134,7,1,sun);
      c.restore();
    }
    // Warm station concrete, warning band, tactile edge and cast shadow.
    r(0,157,360,79,'#b98e88');r(0,158,360,3,'#ffd397');r(0,165,360,4,coral);
    r(0,169,360,1,'#89495b');r(0,173,360,22,'#daa087');
    for(let x=0;x<360;x+=60){
      r(x,159,2,37,'#916679');r(x+1,159,1,37,sand);
      p('#926377',x,196,x+2,196,x-30,236,x-33,236);
      r(x+9,212,11,1,'#d9aa8b');r(x+6,213,5,1,'#d9aa8b');
    }
    r(0,178,360,11,orange);
    for(let x=0;x<360;x+=18)for(let y=179;y<188;y+=4){r(x+2,y,14,3,gold);r(x+2,y,14,1,sun)}
    p('rgba(255,202,128,.34)',219,157,294,157,263,236,63,236);
    for(let i=0;i<8;i++)r(217-(i*29%79),186+i*6,7+i%4*4,2,'#ffc386');
    // Hanging platform board.
    for(const x of [36,144])r(x,13,4,49,ink);
    box(14,55,154,40,ink,3);box(16,57,150,35,'#c7bfad');box(18,59,146,31,n);
    r(20,61,45,27,deep);code(ticketGate||'---',43,67,white);route(85,63,gold);
    r(68,74,11,2,white);p(white,75,70,81,75,75,80);
    box(168,55,72,30,ink);box(170,57,68,26,n);code(train,204,63,white);
    // Reverse three-quarter view. Cap, white patch and pack match the running student.
    p('#826379',0,225,78,208,126,210,133,217,46,236,0,236);
    box(65,210,74,10,'#73536c',4);
    if(tour){
      touristView.actor(c,{tour,speed:0},99,208,2.34,t,0,3);
      c.restore();return
    }
    if(work){
      workerView.actor(c,{work,speed:0},99,211,2.42,t,0,2);
      c.restore();return
    }
    c.save();c.translate(64,95);c.scale(2,2);
    for(const x of [8,23]){
      box(x,48,8,14,ink);r(x+2,51,4,7,clay);r(x+2,55,4,4,white);
      box(x-1,57,13,6,ink,1);r(x+1,58,6,3,mist);r(x+7,59,3,2,white);r(x+2,58,2,2,coral)
    }
    box(6,42,27,12,ink);r(8,44,23,8,n);r(19,48,2,5,ink);r(27,48,3,3,v);
    if(t%4>2.8)c.translate(0,1);
    box(12,25,20,21,ink,3);r(15,27,15,17,green);r(28,30,2,13,tea);
    box(29,33,7,14,ink);r(31,35,3,10,clay);r(33,38,2,5,sand);
    box(26,29,10,9,ink);box(27,30,8,6,tea);r(32,31,2,4,mint);
    box(3,25,25,23,ink,4);box(5,27,21,19,orange,3);box(7,27,18,15,gold);
    r(8,28,13,1,sun);r(22,28,1,5,orange);box(6,35,18,11,ink);
    box(7,36,16,9,orange);r(8,37,14,6,gold);r(8,37,14,1,sun);r(13,39,6,3,white);r(14,40,4,1,coral);
    box(7,8,29,20,ink,4);box(23,12,13,13,clay,3);r(31,15,4,7,sand);
    p(ink,7,12,30,12,31,19,28,17,24,24,25,27,21,26,19,29,15,26,12,28,8,24);
    p(n,9,14,24,14,18,21,16,19,12,23,10,20);
    box(23,18,6,6,ink);box(24,19,4,4,clay,1);r(25,19,2,1,sand);r(33,18,2,1,ink);
    p(ink,5,17,6,9,10,4,16,1,25,1,32,5,35,10,44,13,44,15,38,16,32,14,21,15,12,19,7,19);
    p(deep,7,17,8,10,11,5,17,3,25,3,32,8,33,12,23,13,12,17);
    p(green,8,14,10,8,15,4,24,3,29,8,24,11,17,12,13,11,10,14);
    p(tea,12,8,15,5,21,3,24,4,17,6);
    p(white,23,3,28,5,32,9,33,12,28,11,26,7);
    r(18,0,5,2,ink);r(28,8,3,2,coral);r(12,9,2,1,deep);r(20,8,2,1,deep);
    p(green,24,13,32,11,41,14,35,14,31,13);
    c.restore();
  }
  c.restore();
}
