// Northbound commuters. Paint and cache the small number of distinct poses only once.
var person = (() => {
  const cache = new Map();
  const colors = {
    k:'#192239', n:'#303955', v:'#535879', z:'#7887a1', h:'#33304a',
    d:'#653c46', b:'#af5b49', a:'#ffd199', i:'#ee9369', r:'#ec624f',
    o:'#dc7936', y:'#ffb72f', l:'#ffe875', w:'#fff8df', s:'#9dc4cb',
    u:'#c8e3d6', j:'#155565', g:'#19877e', m:'#3cbea0', t:'#99dfb5',
    B:'#355799', C:'#3385c6', D:'#6dcce9', P:'#ab466a', Q:'#f07c87',
    R:'#ffb89b', V:'#71529e', W:'#ab7ac0', X:'#e8abcc', H:'#28253a',
    sh:'rgba(30,34,72,.25)'
  };
  const sets = {
    hero:['jgmt','knvz'],unpacked:['jgmt','knvz'],bag:['busw','knvz'],case:['brRa','nBCs'],
    phone:['nVWX','knvz'],office:['knvz','kknv'],mom:['dPQR','nBCs'],
    dad:['jBCs','dnvs'],kid:['boyl','nBCs'],friend:['brRa','knvz']
  };
  function sprite(type,mode,frame,turn) {
    const can=document.createElement('canvas');
    can.width=52;can.height=50;
    const c=can.getContext('2d');
    c.translate(25,46);
    function r(x,y,w,h,col){
      if(w<=0||h<=0)return;
      c.fillStyle=colors[col];c.fillRect(x,y,w,h);
    }
    function box(x,y,w,h,col,corner=1){
      r(x+corner,y,w-2*corner,h,col);
      r(x,y+corner,w,h-2*corner,col);
      for(let d=1;d<corner;d++){
        r(x+corner-d,y+d,w-2*(corner-d),1,col);
        r(x+corner-d,y+h-d-1,w-2*(corner-d),1,col);
      }
    }
    function pixels(x,y,rows){
      for(const row of rows){
        for(let i=0,j;i<row.length;i=j){
          for(j=i+1;j<row.length&&row[i]===row[j];j++);
          if(row[i]!=='.')r(x+i,y,j-i,1,row[i]);
        }
        y++;
      }
    }
    const hero=type==='hero'||type==='unpacked', kid=type==='kid', phone=type==='phone', travel=type==='case', suit=type==='office', family=type==='dad'||type==='mom';
    const [coat,pants]=sets[type];
    const swing=mode?[0,1,2,1,0,-1,-2,-1][frame]:0;
    const bob=mode?([0,-1,-1,0][frame%4]*(mode===2?2:1)):frame;
    const tilt=mode?turn:0, top=hero?-25:-22;
    const w=hero?9:8;
    // Grounding shadows are fixed even on the airborne running frames.
    const rad=hero?13:11;
    r(-rad+4,-3,2*rad-8,1,'sh');r(-rad+1,-2,2*rad-2,1,'sh');
    r(-rad,-1,2*rad,2,'sh');r(-rad+3,1,2*rad-6,1,'sh');
    if(travel)r(7,0,14,2,'sh');
    // Far foot passes forward, then the heel lifts toward the viewer.
    for(const side of [-1,1]){
      const stride=side*swing, high=mode===2;
      const foot=-Math.max(0,stride)*(high?3:2) - (mode&&frame%4===0&&high?2:0);
      const x=side*4-3+tilt+(stride<0?side:0);
      const short=hero||type==='friend'||kid;
      const legTop=-13+bob;
      r(x,legTop,6,foot-legTop-1,'k');
      r(x+1,legTop,4,foot-legTop-2,pants[1]);r(x+1,legTop+1,2,foot-legTop-4,pants[2]);
      if(short&&foot>-5){r(x+1,foot-8,4,5,'i');r(x+1,foot-6,3,2,'a');r(x+1,foot-4,4,2,'w')}
      box(x-1,foot-4,7,4,'k');
      r(x,foot-3,5,2,suit?'n':'s');
      r(x,foot-3,4,1,suit?'v':'w');
      if(!suit)r(x+1,foot-2,2,1,hero?'r':coat[1]);
      if(high&&stride<0){r(x-1,foot-4,7,3,'k');r(x,foot-4,5,3,'o');r(x+1,foot-3,3,1,'y')}
    }
    c.save();c.translate(tilt,bob);
    box(-7,-15,14,7,'k',2);box(-6,-14,12,5,pants[1]);r(-5,-12,4,2,pants[2]);
    box(-w-2,top+2,2*w+4,6,'k',2);
    // Arms move opposite their corresponding legs.
    for(const side of [-1,1]){
      if((travel&&side===1)||(phone&&side===-1))continue;
      const arm=-12+Math.round(side*swing*(mode===2?1.8:1));
      const x=side*(w+1)-3+(side*swing>1?side:0), y=top+3;
      box(x,arm-3,5,6,'k');r(x+1,arm-2,3,4,'i');r(x+1,arm-2,2,3,'a');
      box(x,y,6,Math.max(5,arm-y),'k',2);
      r(x+1,y+1,4,Math.max(2,arm-y-2),coat[1]);r(x+1,y+1,3,Math.max(2,arm-y-3),coat[2]);r(x+1,y+1,2,1,coat[3]);
      if(suit)r(x+1,arm-1,4,1,'w');
    }
    box(-w,top,w*2,-top-10,'k',3);
    box(1-w,top+1,w*2-2,-top-12,coat[0],2);
    box(1-w,top+1,w*2-4,-top-14,coat[1],2);
    box(1-w,top+2,w*2-5,-top-16,coat[2]);
    r(2-w,top+2,4,1,coat[3]);r(2-w,-13,4,1,coat[1]);
    r(w-4,top+3,2,5,coat[1]);
    if(suit){
      r(-5,-22,10,3,'w');r(-1,-18,1,6,'n');r(-5,-14,4,1,'v');
      box(6,-12,7,8,'k');r(7,-11,5,5,'d');r(7,-11,4,1,'b');r(8,-9,2,1,'y');
    }
    if(family||phone){
      for(let i=0;i<13;i++)r(-6+i,-11-Math.floor(i*.82),3,2,'k');
      box(-9,-17,10,7,'k');r(-8,-16,8,5,type==='mom'?'b':'n');r(-8,-15,7,2,type==='mom'?'a':'v');r(-5,-14,2,2,'y');
    }
    if(travel){
      box(5,-20,8,9,'k',2);r(7,-19,5,5,'r');r(7,-19,3,2,'R');
      r(9,-15,3,4,'a');r(11,-15,2,3,'i');
    }
    if(phone&&mode){
      box(-13,-19,7,9,'k');r(-12,-18,5,6,'W');
      box(-14,-13,6,6,'k');r(-13,-12,4,4,'a')
    }
    if(phone&&!mode){
      box(-13,-23,7,9,'k');r(-12,-22,5,6,'W');
      box(-16,-27,7,10,'k');r(-15,-26,5,7,'D');r(-15,-25,4,2,'w');r(-14,-21,4,1,'w');
      r(-16,-21,2,4,'a');r(-14,-18,3,2,'i');
    }
    if(type==='friend'){
      r(-7,-19,14,2,'w');r(-7,-16,14,1,'R');
      r(-6,-22,12,3,'j');r(-6,-21,11,2,'D');
      const drift=frame%4<2?1:0;
      for(let i=0;i<11;i++){const y=-21+Math.floor(i*.55)+drift;r(-5-i,y,2,4,'k');r(-4-i,y+1,2,2,'D')}
    }
    if(kid){r(-7,-17,14,2,'w');r(-7,-14,13,1,'r')}
    c.translate(tilt,phone?3:0);
    // Head, two ears and an asymmetric highlight cluster.
    const bun=type==='mom', auburn=bun||travel||kid;
    const dark=auburn?'d':'n', mid=auburn?'b':'v', shine=auburn?'o':'z';
    const hairTop=hero?-39:bun?-34:-36;
    if(bun){box(-4,-38,10,8,'k',3);box(-3,-37,8,6,'d',2);r(-1,-36,4,1,'b');r(-3,-34,8,2,'y')}
    for(const edge of [-10,7]){box(edge,-27,4,6,'k');r(edge+1,-26,2,4,'i');r(edge+1,-26,1,2,'a')}
    box(-9,hairTop,18,-20-hairTop,'k',4);
    box(-8,hairTop+1,16,-22-hairTop,dark,4);
    box(-7,hairTop+2,12,7,mid,3);
    box(-3,hairTop+4,10,6,dark,2);
    r(-4,hairTop+3,4,1,shine);r(-6,hairTop+5,2,1,shine);r(3,hairTop+4,2,1,mid);
    if(!suit&&!phone){
      r(-8,-25,2,4,'k');r(-6,-24,2,2,dark);
      r(-4,-21,3,2,'k');r(3,-22,3,3,'k');r(1,-23,2,2,dark);
    }
    if(type==='friend'||type==='bag'){
      for(const [x,y] of [[-8,-34],[1,-37],[6,-34],[8,-29]]){
        r(x,y,3,3,'k');r(x+1,y+1,2,2,'n');
      }
    }
    if(type==='dad'||suit){r(-9,-28,3,2,'k');r(6,-28,3,2,'k');r(-7,-27,1,2,'z');r(6,-27,1,2,'z')}
    if(phone&&!mode){
      // Head pivots towards the raised screen when the commuter stops.
      box(-11,-31,10,10,'k',2);box(-10,-30,8,8,'a',1);
      r(-10,-30,6,1,'b');r(-6,-31,4,3,'n');r(-4,-29,3,4,'n');
      r(-10,-27,3,2,'k');r(-8,-25,2,1,'i');r(-10,-24,2,1,'b');
      box(-19,-29,8,12,'k');r(-18,-28,6,9,'D');r(-18,-27,5,2,'w');r(-16,-23,4,2,'w');
      r(-17,-18,5,3,'a');r(-13,-18,4,2,'i')
    }
    if(kid){
      box(-10,-34,20,9,'k',3);box(-9,-33,18,7,'r',2);r(-7,-32,7,2,'R');
      box(-10,-29,20,4,'k');r(-9,-28,18,2,'P');r(-7,-28,9,1,'r');
      box(-3,-37,6,5,'k');r(-2,-36,4,3,'y');
    }
    if(hero){
      pixels(-11,-42,[
        '.........kkkk.........',
        '......kkkggggkkk......',
        '....kkwwwwuuwuuukk....',
        '...kwwwwguuujwwuuuk...',
        '..kwwwugggmgmjwwwuuk..',
        '.kwwuugmmtmgmgjwwwuuk.',
        '.kwuugmmmgmgmgjjuuuuk.',
        'kwuugmmtmgmgmggjjusssk',
        'kuggmmtmgggggggjjjjssk',
        'kggmmmgggggggggggjjjjk',
        'kgmgmgmgmkkkkmgggggjjk',
        'kgggggggknnnnkgggggjjk',
        'kjgggggknvnnnnkjggjjjk',
        '.kjjjjjkkkkkkkkjjjjjk.',
        '..kkkkktttmgwgjkkkkk..',
        '.......kkkkkkkk.......'
      ]);
    }
    c.restore();
    // Packs sit above the swinging shoulders but below the back of the cap.
    if(type==='hero'||type==='bag'){
      const x=tilt+(swing>1?1:swing<-1?-1:0), y=bob+(hero?-24:-21);
      c.save();c.translate(x,y);
      const base=hero?'y':'C',mid=hero?'o':'B',light=hero?'l':'D',shade=hero?'d':'n';
      box(-4,-1,8,5,'k');r(-2,0,4,1,light);
      box(-8,1,16,hero?16:14,'k',3);box(-7,2,14,hero?14:12,mid,2);
      box(-7,2,12,hero?12:10,base,2);
      r(-5,2,8,1,light);r(-6,3,3,2,light);r(-6,5,1,3,light);
      r(-4,5,8,1,shade);r(3,5,1,3,'k');r(3,6,1,1,'w');
      box(-6,8,12,hero?8:6,'k');box(-5,9,10,hero?6:4,mid);
      r(-5,9,9,hero?4:3,base);r(-4,9,8,1,light);
      r(-3,10,6,3,'w');r(-2,11,4,1,hero?'r':'B');
      if(!hero){r(7,6,2,5,'k');r(7,6,1,4,'w');r(7,5,1,1,'D')}
      c.restore();
    }
    if(travel){
      c.save();c.translate(0,mode&&frame%4===1?-1:0);
      pixels(7,-15,[
        '...kkkkkkk....',
        '...kskkksk....',
        '...ksk.ksk....',
        '..kkkkkkkkkk..',
        '.kllllllllyyk.',
        'klyyyyyyyyyoak',
        'klyoyyoyyoyook',
        'klyoyyoyyoyook',
        'klyoyyoyyoyook',
        'klyoyyoyyoyook',
        'klyoyyoyyoyook',
        'kyyoyyoyyoyook',
        'kooyyyyyyyoodk',
        '.kddddddddddk.',
        '..kkkkkkkkkk..',
        '..kkk....kkk..'
      ]);
      r(14,-10,4,3,'w');r(15,-9,2,1,'r');c.restore();
    }
    return can;
  }
  return function person(ctx,x,y,type,t,move=1,dir=0,scale=1){
    if(!Object.prototype.hasOwnProperty.call(sets,type))type='bag';
    const mode=move<=0?0:move>=1.5?2:1;
    const frame=mode?Math.floor(t*(mode===2?22:14))&7:Math.floor(t*1.6)&1;
    const turn=dir>.3?1:dir<-.3?-1:0;
    const key=type+':'+mode+':'+frame+':'+turn;
    let art=cache.get(key);
    if(!art){art=sprite(type,mode,frame,turn);cache.set(key,art)}
    const z=type==='kid'?scale*.74:scale;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(art,Math.round(x-25*z),Math.round(y-46*z),Math.round(52*z),Math.round(50*z));
    ctx.restore();
  };
})();
