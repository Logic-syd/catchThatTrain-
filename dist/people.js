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
    dad:['jBCs','dnvs'],guardian:['dbrR','knvs'],kid:['boyl','nBCs'],friend:['brRa','knvz']
  };
  // Key poses in the student's native pixel grid. The hands reach out before
  // impact, then stay planted as the knees tuck in and the weight shifts back.
  // time, tilt, cap, pack, hips, back shoe, front shoe, far hand, near hand
  const recovery=[
    [0,    0, 0,-34, 0,-15, 0,-10, -5,-3,  4,-2, -10,-14, 11,-12],
    [.05,  8, 3,-35, 1,-16, 0,-11, -6,-2,  5,-4, -15,-22, 16,-19],
    [.10, 19, 7,-33, 2,-15,-1,-10, -7,-1,  5,-4, -14,-27, 21,-16],
    [.15, 34,11,-29, 2,-13,-2, -9,-10,-2,  3,-3,  -8,-29, 24,-10],
    [.19, 52,15,-23, 1,-11,-4, -8,-14,-4, -2,-1,   7,-28, 25, -5],
    [.22, 69,17,-16, 0, -9,-6, -7,-17,-6, -8, 0,  17,-24, 23, -2],
    [.25, 86,18, -8,-1, -8,-8, -6,-20,-9,-16, 0,  22,-18, 19,  1],
    [.30, 79,17,-11,-2,-10,-9, -8,-21,-9,-17,-1,  22,-18, 19,  1],
    [.37, 85,18, -9,-1, -9,-8, -6,-21,-8,-17, 0,  22,-18, 19,  1],
    [.45, 86,18, -8,-1, -8,-8, -6,-20,-8,-17, 0,  22,-18, 19,  1],
    [.62, 79,17,-10,-1, -9,-8, -6,-20,-8,-16, 0,  19,-17, 14,  1],
    [.70, 72,17,-12, 0, -9,-7, -6,-18,-8,-15, 0,  15,-16, 12,  1],
    [.78, 62,15,-15, 0,-10,-6, -6,-15,-7,-13, 0,  12,-15, 12,  1],
    [.87, 50,13,-19, 0,-10,-5, -6,-13,-6,-10, 0,   9,-14, 12,  1],
    [.97, 40,10,-22, 0,-10,-4, -6,-11,-5, -7, 0,   5,-13, 12,  1],
    [1.06,32, 8,-24, 0,-10,-3, -6, -9,-4,  0,-1,   0,-12, 12,  0],
    [1.16,25, 6,-25, 0,-11,-2, -7, -8,-3,  5,-2,  -7,-10, 12, -1],
    [1.24,21, 5,-27, 0,-12,-1, -8, -7,-2,  5,-2, -10,-10, 12, -5],
    [1.32,14, 4,-30, 0,-13, 0, -9, -6,-2,  5,-2, -12,-11, 12, -9],
    [1.40, 6, 2,-33, 0,-15, 0,-10, -5,-2,  4,-2, -12,-12, 11,-12],
    [1.47, 0, 0,-34, 0,-15, 0,-10, -4,-2,  4,-2, -10,-12, 10,-12]
  ];
  function fallPose(c,frame,r,box,link,head,pack){
    const [at,tilt,hx,hy,bx,by,x,y,lx,ly,rx,ry,fx,fy,px,py]=recovery[frame];
    const rad=tilt*Math.PI/180, sin=Math.sin(rad),cos=Math.cos(rad);
    const reach=Math.round(12*sin);
    box(-13-reach,-2,26+2*reach,5,'sh',2);
    function arm(side,handX,handY){
      const sx=bx+Math.round(5*sin+side*7*cos),sy=by+Math.round(-5*cos+side*7*sin);
      const bend=at>=.25&&at<=1.24;
      const ex=Math.round((sx+handX)/2)+(bend?-3:side*2);
      const ey=Math.round((sy+handY)/2)+(bend?side*3:0);
      for(const [w,col] of [[6,'k'],[4,'g']]){
        link(sx,sy,ex,ey,w,col);link(ex,ey,handX,handY,w,col)
      }
      link(sx-1,sy-1,ex-1,ey-1,2,'m');
      box(handX-3,handY-2,6,5,'k');r(handX-2,handY-1,4,3,'i');r(handX-2,handY-1,3,2,'a')
    }
    function leg(side,footX,footY){
      const hipX=x+Math.round(side*3*cos),hipY=y+Math.round(side*3*sin);
      const kneeX=Math.round((hipX+footX)/2)+(at>=.78&&at<1.32?4:0);
      const kneeY=Math.round((hipY+footY)/2)+Math.round(2*sin*side);
      link(hipX,hipY,kneeX,kneeY,7,'k');link(kneeX,kneeY,footX,footY,6,'k');
      link(kneeX,kneeY,footX,footY,4,'a');link(hipX,hipY,kneeX,kneeY,5,'n');
      link(hipX,hipY-1,kneeX,kneeY-1,2,'v');
      box(footX-3,footY-2,7,5,'k');r(footX-2,footY-1,5,3,'s');
      r(footX-2,footY-1,4,2,'w');r(footX-1,footY,2,1,'r')
    }
    arm(-1,fx,fy);leg(-1,lx,ly);leg(1,rx,ry);
    box(x-6,y-4,13,7,'k',2);box(x-5,y-3,11,5,'n',2);
    link(x,y-2,bx,by,13,'k');link(x,y-2,bx,by,11,'g');
    c.imageSmoothingEnabled=false;
    c.save();c.translate(hx,hy);c.rotate(rad);
    c.drawImage(head,-12,-12);c.restore();
    arm(1,px,py);
    c.save();c.translate(bx,by);c.rotate(rad);
    c.drawImage(pack,-12,-12);c.restore()
  }
  // The supporting foot stays under the player's ground position. Hips,
  // shoulders and cap lead into the turn by progressively larger amounts.
  function stridePose(c,mode,frame,lean,brake,launch,r,box,link,head,pack){
    const round=Math.round, swing=mode?[0,1,2,1,0,-1,-2,-1][frame]:0;
    const lift=mode?[0,-1,-1,0][frame%4]*mode:0;
    const hip=Math.sign(lean)*round(Math.abs(lean)*.5), shoulder=round(lean*1.6);
    const hipsY=-11+lift+round(brake*.5), shoulderY=-21+lift+brake-launch;
    box(-13-brake,-3,26+brake*2,5,'sh',2);
    for(const side of [-1,1]){
      const step=side*swing, push=Math.max(0,-side*lean);
      const footX=side*(4+brake*2+push+(step<0?1:0));
      const footY=brake?(side<0?-brake:1):step>0?-step*mode-1:0;
      const kneeX=hip+side*(4+brake+round(push*.5)), kneeY=hipsY+4-(side<0?brake:round(brake*.5));
      link(hip+side*3,hipsY,kneeX,kneeY,7,'k');
      link(kneeX,kneeY,footX,footY-2,6,'k');
      link(kneeX,kneeY,footX,footY-2,4,'a');
      link(hip+side*3,hipsY,kneeX,kneeY-1,5,'n');
      r(kneeX-2,kneeY-2,3,2,'v');
      box(footX-4,footY-4,8,5,'k');
      const sole=mode===2&&step<0;
      r(footX-3,footY-3,6,3,sole?'o':'s');
      r(footX-3,footY-3,5,1,sole?'y':'w');
      r(footX-2,footY-2,3,1,sole?'l':'r')
    }
    box(hip-7,hipsY-4,14,7,'k',2);box(hip-6,hipsY-3,12,5,'n',2);
    link(hip,hipsY-9,shoulder,shoulderY,18,'k');
    link(hip,hipsY-9,shoulder,shoulderY,16,'g');
    for(const side of [-1,1]){
      // The outside arm swings out for balance. Both elbows flare
      // as the runner plants the leading heel to brake.
      const sx=shoulder+side*7, sy=shoulderY+round(side*lean*.6);
      const reach=brake+Math.max(0,-side*lean);
      const ex=shoulder+side*(11+reach+launch), ey=sy+5-brake;
      const handX=hip+side*(10+reach+brake+launch)+round(lean*brake/3);
      const handY=lift-12+round(side*swing*(mode===2?2:1))-brake*(side>0?1:2);
      for(const [w,col] of [[6,'k'],[4,'g']]){
        link(sx,sy,ex,ey,w,col);link(ex,ey,handX,handY,w,col)
      }
      link(sx-1,sy-1,ex-1,ey-1,2,'m');
      box(handX-3,handY-2,6,5,'k');r(handX-2,handY-1,4,3,'i');r(handX-2,handY-1,3,2,'a')
    }
    c.imageSmoothingEnabled=false;
    c.save();c.translate(lean*3,-34+lift+brake*2+launch);
    c.rotate(lean*.075);c.drawImage(head,-12,-12);c.restore();
    c.save();c.translate(lean+Math.sign(swing),-15+lift+brake-launch);
    c.rotate(lean*.065);c.drawImage(pack,-12,-12);c.restore()
  }
  // The leading shoe finds a gap, knees load, the shoulder pushes through,
  // then the trailing toe comes up. Positions are on the same grid as stride.
  // lean, dip, trailing x/lift, leading x/lift, palm reach/rise, pack lag
  const squeezeCycle=[
    [0,0,-4,0,4,0, 0,0,0],
    [0,1,-5,0,5,2, 0,1,1],
    [1,2,-6,0,7,1, 1,2,1],
    [2,2,-7,0,8,0, 2,3,2],
    [3,1,-7,0,8,0, 3,3,2],
    [3,0,-6,1,7,0, 3,2,1],
    [2,-1,-4,3,6,0,2,1,0],
    [1,0,-3,1,5,0, 1,0,0]
  ];
  function squeezePose(c,frame,force,r,box,link,pixels){
    const [lean,dip,trail,heel,lead,toe,push,rise,lag]=squeezeCycle[frame];
    const bend=dip+Math.round(force*.6), hip=Math.round(lean*.6);
    const shoulder=1+lean+Math.round(force*.4), top=-22+bend;
    const hipY=-12+Math.max(0,dip), headX=shoulder+1, headY=-34+bend;
    function leg(side,foot,lift){
      const joint=hip+side*3, knee=joint+side*(1+Math.max(0,dip))+1;
      const y=-8+Math.max(0,dip)-lift;
      link(joint,hipY,knee,y,7,'k');link(knee,y,foot,-3-lift,6,'k');
      link(knee,y,foot,-3-lift,4,'a');link(joint,hipY,knee,y-1,5,'n');
      r(knee-2,y-2,3,1,'v');
      const sole=side<0&&lift;
      box(foot-4,-5-lift,8,5,'k');r(foot-3,-4-lift,6,3,sole?'o':'s');
      r(foot-3,-4-lift,5,1,sole?'y':'w');r(foot-2,-3-lift,3,1,sole?'l':'r')
    }
    leg(-1,trail-force,heel);leg(1,lead+Math.round(force*.5),toe);
    box(hip-6,hipY-3,13,6,'k',2);box(hip-5,hipY-2,11,4,'n');
    link(hip,hipY-5,shoulder,top,14,'k');link(hip,hipY-5,shoulder,top,12,'g');
    link(shoulder-3,top,hip,hipY-2,4,'j');
    // At three quarters the opening in the cap turns away and the brim shows.
    pixels(headX-11,headY-8,[
      '.........kkkk',
      '......kkkggggkkk',
      '....kkwwwwuuwuuukk',
      '...kwwwggmuujwwuuuk',
      '..kwwugmmgmggjuwwuuk',
      '.kwuugmmtmgggmjwwuuk',
      '.kuugmmmgmgmggjuuuusk',
      'kuugmmtmgggggggjusssk',
      'kggmmtmggggggggjjjsskk',
      'kgmmmggggggggggjjjjgggkk',
      'kgmgkkkkgggggggjjjjjjjjjk',
      'kggknnnnkgmgggjjkkkkkkkkk',
      'kjknvnnnnkjggjjkinnnak',
      '.kkkkkkkkkjjjjkkiiaaak',
      '..kttmgwgkkkkkniiakak',
      '...kkkkkknnnnnkiiaaak',
      '...knnnnnnnnnnkiiiaak',
      '...knnknnnnnnnkkiikk',
      '....kkknknnnkkk.kk',
      '........kkkk'
    ]);
    // Turn the pack off the leading shoulder. The pocket and zip stay visible.
    const bx=hip-2-force-lag,by=top-2-lag;
    link(bx,by+3,shoulder+3,top,4,'k');link(bx,by+3,shoulder+3,top,2,'o');
    pixels(bx-7,by,[
      '.....kkkkkk','....kkllookk','..kkkkyyyookk',
      '.klllyyyyyokdk','klllyyyyyookdk','klyyyyyyyookdk',
      'klydddddyookdk','kyyyyykwyookdk','kyyyyyykyookdk',
      'kkkkkkkkkkokdk','koyyyyyyykokdk','kyllllllykoook',
      'kywwwwwyykoook','kywrrrwyykoook','kywwwwwyykook',
      'kooooooookkkk','.kkkkkkkkkk'
    ]);
    // The rear arm clamps the bag while the raised palm guards the face.
    const elbow=bx-9;
    link(bx-4,by+3,elbow,by+10,6,'k');link(bx-4,by+3,elbow,by+10,4,'g');
    link(elbow,by+10,bx-5,by+6,6,'k');link(elbow,by+10,bx-5,by+6,4,'m');
    box(bx-8,by+3,6,6,'k');r(bx-7,by+4,4,4,'i');r(bx-6,by+4,3,3,'a');
    const ex=shoulder+8,ey=top+6-rise,px=17+force+push,py=top-3-rise-force;
    for(const [w,col] of [[7,'k'],[5,'g']]){
      link(shoulder+2,top+1,ex,ey,w,col);link(ex,ey,px,py+2,w,col)
    }
    link(shoulder+2,top,ex,ey-1,2,'m');link(ex,ey-1,px-1,py+2,2,'m');
    r(shoulder+1,top-1,3,1,'t');
    pixels(px-3,py-5,[
      '...kkk','..kaakk','..kaaak','kkkaaak','kakaaik','kaaaaik','.kaaiik','..kkkk'
    ])
  }
  function sprite(type,mode,frame,turn,motion) {
    const can=document.createElement('canvas');
    const down=mode===3;
    const facing=mode===4, bow=mode===5?frame:0;
    if(facing||bow)mode=0;
    can.width=down?64:52;can.height=down?56:50;
    let c=can.getContext('2d');
    c.translate(down?32:25,46);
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
    function cap(){
      pixels(-11,-8,[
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
    function pack(){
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
    }
    function link(x1,y1,x2,y2,w,col){
      const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1),o=w>>1;
      for(let i=0;i<=n;i++)r(Math.round(x1+(x2-x1)*i/n)-o,Math.round(y1+(y2-y1)*i/n)-o,w,w,col)
    }
    const peek=motion?.peek;
    if(down||motion&&!peek){
      if(motion&&motion.squeeze!==undefined){
        squeezePose(c,frame,motion.squeeze,r,box,link,pixels);
        return can
      }
      // Rotate finished pixels rather than antialiasing each tiny rectangle.
      if(!cache.has('fall:head')){
        const target=c;
        const head=document.createElement('canvas'),bag=document.createElement('canvas');
        head.width=bag.width=bag.height=24;head.height=28;
        c=head.getContext('2d');c.translate(12,12);
        box(-9,-5,18,19,'k',4);box(-8,-4,16,16,'n',3);
        r(-9,8,2,3,'i');r(8,8,2,3,'i');cap();
        c=bag.getContext('2d');c.translate(12,3);pack();
        cache.set('fall:head',head);cache.set('fall:pack',bag);
        c=target
      }
      const head=cache.get('fall:head'),bag=cache.get('fall:pack');
      if(down)fallPose(c,frame,r,box,link,head,bag);
      else stridePose(c,mode,frame,motion.lean,motion.brake,motion.launch,r,box,link,head,bag);
      return can
    }
    const [coat,pants]=sets[type];
    const swing=mode?[0,1,2,1,0,-1,-2,-1][frame]:0;
    const bob=mode?([0,-1,-1,0][frame%4]*(mode===2?2:1)):facing?0:bow?Math.floor(bow/2):frame;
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
    if(peek){
      // The soles stay on the original tread. Turn only above the hips:
      // one hand catches the pack as the head cranes past the next rider.
      const round=Math.round,shoulder=round(peek*.86),head=round(peek*1.83);
      const dip=round(peek/4),lag=round(peek*.38);
      if(turn<0)c.scale(-1,1);
      link(0,-17,shoulder,-21,16,'k');link(0,-17,shoulder,-21,14,'g');
      const elbow=shoulder+10,reach=round(peek*.73);
      for(const [w,col] of [[6,'k'],[4,'g']]){
        link(shoulder+7,-21+dip,elbow,-16+dip,w,col);
        link(elbow,-16+dip,elbow-reach,-12+dip,w,col);
        link(shoulder-7,-21-dip,-10,-15-dip,w,col)
      }
      link(shoulder+7,-22+dip,elbow,-17+dip,2,'m');
      link(shoulder-7,-22-dip,-11,-16-dip,2,'m');
      box(elbow-reach-3,-14+dip,5,5,'k');r(elbow-reach-2,-13+dip,3,3,'i');
      r(elbow-reach-2,-13+dip,2,2,'a');
      c.save();c.translate(head,-34+dip);
      box(-9,-5,18,19,'k',4);box(-8,-4,16,16,'n',3);
      r(-7,10,3,2,'k');r(1,11,3,3,'k');
      box(6,5,5,7,'k',2);r(7,6,3,5,'i');r(8,6,2,3,'a');
      cap();
      // The bill comes into view on the side the runner looks toward.
      if(peek>1){
        const brim=peek-1;
        box(8,2,3+brim,4,'k');r(9,3,1+brim,1,'g');r(9,4,brim,1,'j')
      }
      c.restore();
      c.save();c.translate(lag,-24-dip);pack();c.restore();
      const palm=lag-9+round(peek*.64),y=-12-peek;
      link(-10,-15-dip,palm,y,6,'k');link(-10,-15-dip,palm,y,4,'g');
      link(-11,-15-dip,palm-1,y-1,2,'m');
      box(palm-2,y-2,6,5,'k');r(palm-1,y-1,4,3,'i');r(palm-1,y-1,3,2,'a');
      c.restore();
      return can
    }
    box(-w-2,top+2,2*w+4,6,'k',2);
    // Arms move opposite their corresponding legs.
    for(const side of [-1,1]){
      if((travel&&side===1)||(phone&&side===-1)||(facing&&side===-1&&!frame))continue;
      const arm=-12+Math.round(side*swing*(mode===2?1.8:1))+Math.min(3,bow);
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
    if(type==='guardian'){
      r(-2,-22,4,10,'k');r(-1,-21,2,9,'s');
      r(-6,-18,4,2,'w');r(3,-18,4,2,'y')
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
    c.translate(tilt,phone?3:bow);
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
    if(facing&&type==='guardian'){
      // Furrowed brows, flushed cheeks and an open mouth.
      box(-8,-31,16,13,'k',3);box(-7,-30,14,11,'i',3);
      box(-7,-30,13,10,'a',3);
      r(-7,-31,14,2,'n');r(-3,-30,6,2,'n');r(-7,-29,1,3,'k');
      for(const x of [-6,2]){
        r(x,-26,4,3,'w');r(x+1,-26,2,3,'k');r(x,-23,4,1,'r')
      }
      r(-7,-28,3,2,'k');r(-4,-27,3,2,'k');r(4,-28,3,2,'k');r(1,-27,3,2,'k');
      box(-3,-23,6,4,'d');r(-2,-22,4,1,'w');r(-1,-20,3,1,'r')
    }else if(facing){
      // Same parted hair, sling bag and glasses as the northbound sprite.
      box(-8,-31,16,13,'k',3);box(-7,-30,14,11,'i',3);
      box(-7,-30,13,10,'a',3);r(-7,-31,6,2,'n');r(2,-30,5,2,'n');
      r(-2,-30,5,1,'k');r(-7,-29,2,2,'k');r(6,-29,1,3,'k');
      for(const x of [-7,1]){
        box(x,-27,6,5,'k');r(x+1,-26,4,3,'w');r(x+1,-26,3,1,'s');
        r(x+2,frame?-25:-26,2,frame?1:3,'k');
        r(x+1,-22,3,1,'i')
      }
      r(-1,-26,2,1,'k');
      if(frame){r(-2,-21,1,1,'d');r(1,-21,1,1,'d');r(-1,-20,2,1,'d')}
      else{
        r(-6,-29,3,1,'k');r(-4,-28,2,1,'k');r(3,-29,3,1,'k');r(2,-28,2,1,'k');
        r(-2,-22,4,2,'d');r(-1,-21,2,1,'r')
      }
    }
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
      c.save();c.translate(0,-34+Math.floor(bow/2));cap();
      if(bow>1){
        // The cap tips forward, hiding the opening at the nape.
        box(-6,2,12,4,'j');r(-5,2,10,2,'g');r(-1,2,2,3,'j')
      }
      c.restore();
    }
    c.restore();
    // Packs sit above the swinging shoulders but below the back of the cap.
    if(type==='hero'||type==='bag'){
      const x=tilt+(swing>1?1:swing<-1?-1:0), y=bob+(hero?-24:-21)-Math.floor(bow/2);
      c.save();c.translate(x,y);
      pack();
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
  function person(ctx,x,y,type,t,move=1,dir=0,scale=1,pose=0){
    if(!Object.prototype.hasOwnProperty.call(sets,type))type='bag';
    const mode=pose?(type==='dad'||type==='guardian'?4:5):move<=0?0:move>=1.5?2:1;
    const frame=pose?mode===4?pose-1:pose:mode?Math.floor(t*(mode===2?22:14))&7:Math.floor(t*1.6)&1;
    const turn=dir>.3?1:dir<-.3?-1:0;
    const key=type+':'+mode+':'+frame+':'+turn;
    let art=cache.get(key);
    if(!art){art=sprite(type,mode,frame,turn);cache.set(key,art)}
    const z=type==='kid'?scale*.74:scale;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(art,Math.round(x-25*z),Math.round(y-46*z),Math.round(52*z),Math.round(50*z));
    ctx.restore();
  }
  person.stride=function(ctx,x,y,t,move,dir,scale,lean=0,brake=0,launch=0){
    // Discrete weights keep analogue input out of the sprite cache keys.
    lean=Math.sign(lean)*Math.round(Math.min(1,Math.abs(lean))*3);
    brake=Math.round(Math.max(0,Math.min(1,brake))*3);
    launch=brake?0:Math.round(Math.max(0,Math.min(1,launch))*2);
    if(!lean&&!brake&&!launch)return person(ctx,x,y,'hero',t,move,dir,scale);
    const mode=brake||move<=0?0:move>=1.5?2:1;
    const frame=mode?Math.floor(t*(mode===2?22:14))&7:0;
    const key='stride:'+mode+':'+frame+':'+lean+':'+brake+':'+launch;
    let art=cache.get(key);
    if(!art){art=sprite('hero',mode,frame,0,{lean,brake,launch});cache.set(key,art)}
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(art,Math.round(x-25*scale),Math.round(y-46*scale),Math.round(52*scale),Math.round(50*scale));
    ctx.restore()
  };
  person.peek=function(ctx,x,y,t,side,lean=0,scale=1){
    const peek=Math.round(Math.max(0,Math.min(1,lean))*6);
    if(!peek)return person(ctx,x,y,'hero',t,0,0,scale);
    const turn=side<0?-1:1,frame=Math.floor(t*1.6)&1;
    const key='peek:'+turn+':'+peek+':'+frame;
    let art=cache.get(key);
    if(!art){art=sprite('hero',0,frame,turn,{peek});cache.set(key,art)}
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(art,Math.round(x-25*scale),Math.round(y-46*scale),Math.round(52*scale),Math.round(50*scale));
    ctx.restore()
  };
  person.squeeze=function(ctx,x,y,t,side,pressure=0,scale=1){
    // Four loads, eight poses, mirrored at draw time for a fixed 32-tile cache.
    const force=Math.round(Math.max(0,Math.min(1,pressure))*3);
    const frame=Math.floor(t*12)&7,key='squeeze:'+force+':'+frame;
    let art=cache.get(key);
    if(!art){art=sprite('hero',0,frame,0,{squeeze:force});cache.set(key,art)}
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(side<0?-1:1,1);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(art,-Math.round(25*scale),-Math.round(46*scale),Math.round(52*scale),Math.round(50*scale));
    ctx.restore()
  };
  person.fall=function(ctx,x,y,age,dir,scale){
    let frame=0;
    while(frame+1<recovery.length&&recovery[frame+1][0]<=age)frame++;
    const key='fall:'+frame;
    let art=cache.get(key);
    if(!art){art=sprite('hero',3,frame,0);cache.set(key,art)}
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir,1);
    ctx.imageSmoothingEnabled=false;
    const w=Math.round(art.width*scale);
    ctx.drawImage(art,-(w>>1),-Math.round(46*scale),w,Math.round(art.height*scale));
    ctx.restore()
  };
  person.resetCache=()=>cache.clear();
  return person
})();
