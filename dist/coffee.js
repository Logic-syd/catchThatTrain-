// The origin is the centre of the eventual puddle, not the traveller's feet.
function drawCoffee(c,x,y,age,dir){
  const k='#192239',n='#303955',v='#535879',g='#7887a1',s='#a8c0ce',
    ice='#d4e4e6',w='#fff9e6',skin='#ffd29d',shade='#e68c64',cheek='#ee8c78',br='#914b48',
    plum='#553879',grape='#8850a1',lilac='#c489cf',blue='#469bc0',cyan='#7fe7df',
    bean='#462335',dark='#602f2f',coffee='#853e28',med='#ad5932',caramel='#dd8950',
    milk='#ffd399',orange='#f4863d',shadow='#26395249';
  const round=Math.round,bound=t=>Math.min(1,Math.max(0,t));
  const r=(x,y,a,b,color)=>{if(a>0&&b>0){c.fillStyle=color;c.fillRect(round(x),round(y),round(a),round(b))}};
  function box(x,y,a,b,z,t=1){
    r(x,y+t,a,b-2*t,z);
    for(let i=0;i<t;i++){r(x+t-i,y+i,a-2*(t-i),1,z);r(x+t-i,y+b-i-1,a-2*(t-i),1,z)}
  }
  function line(a,b,width,col){
    const steps=Math.max(1,Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])),rad=width>>1;
    for(let i=0;i<=steps;i++)r(a[0]+(b[0]-a[0])*i/steps-rad,a[1]+(b[1]-a[1])*i/steps-rad,width,width,col)
  }
  function limb(a,b,d,width,fill,light){
    for(const [t,col] of [[width,k],[width-3,fill]]){
      line(a,b,t,col);line(b,d,t,col)
    }
    line([a[0]-1,a[1]], [b[0]-1,b[1]],2,light)
  }
  function hand(hx,hy){
    box(hx-4,hy-4,8,8,k,2);box(hx-3,hy-3,6,6,shade,2);box(hx-2,hy-3,5,4,skin)
  }
  const clock=Math.floor(age*12)&7,walk=age<0,toss=age>=.24;
  const flinch=walk?0:age<.24?[0,2,-1,2,-2,1][Math.floor(age*25)]:0;
  const rise=walk?[0,-1,-1,0][clock&3]:age<.37?-2:age<.57?-1:(Math.floor(age*1.6)&1);
  const reaction=bound((age-.39)/.22);
  const cx=-41+flinch,cy=-48+rise-flinch;
  function traveller(){
    c.save();c.translate(-64,-18);
    box(-16,-3,32,5,shadow,2);
    const stride=[8,6,1,-5,-8,-6,-2,4];
    for(const side of [-1,1]){
      const f=side===1?clock:(clock+4)&7;
      const foot=walk?stride[f]:side*8,dy=walk&&f>=4?-3:0;
      limb([side*3,-16+rise],[side*2+round(foot*.58)+2,-11+dy],[foot,-4+dy],8,side>0?v:n,side>0?g:v);
      box(foot-4,dy-6,11,6,k);r(foot-2,dy-5,6,2,s);r(foot-2,dy-3,8,2,w);r(foot-2,dy-4,3,1,orange)
    }
    c.translate(0,rise);
    const tilt=walk?0:age<.37?-2:round(3*reaction);
    const arm=walk?-12-round(stride[clock]/2):toss?-15:-18;
    limb([-7,-28],[arm+1,-22],[arm,toss?-27:-17],8,plum,grape);
    hand(arm,toss?-29:-15);
    box(-10,-34,22,21,k,4);box(-9,-32,19,17,plum,3);
    box(-8,-31,17,14,grape,2);r(-7,-28,3,10,lilac);r(-8,-20,17,2,plum);
    r(0,-32,7,17,ice);r(1,-31,4,13,w);r(-2,-30,2,2,lilac);r(-1,-28,2,2,lilac);
    line([-3,-32],[3,-24],2,blue);line([9,-31],[3,-24],2,blue);
    box(-1,-25,9,10,k);r(0,-24,7,8,w);r(0,-24,7,3,cyan);r(1,-19,4,1,g);
    // Sleeves and fingers separate from the cup at the moment it slips.
    const hx=toss?round(21-8*reaction):17+flinch,hy=toss?round(-35+12*reaction):-28-flinch;
    limb([8,-29],[13,-22],[hx,hy],9,grape,lilac);line([hx-2,hy+2],[hx+1,hy+3],3,w);
    hand(hx,hy);
    if(toss){
      r(hx+2,hy-5,4,3,k);r(hx+3,hy-4,2,1,skin);
      r(hx+3,hy-2,4,3,k);r(hx+3,hy-1,3,1,skin)
    }
    // Chestnut curls, collar, eyes following the falling coffee.
    c.translate(tilt,0);
    box(-13,-55,27,25,k,7);box(-11,-53,23,20,bean,6);
    box(-7,-49,20,17,shade,5);box(-5,-48,17,14,skin,4);r(-1,-35,9,3,skin);
    box(-13,-53,20,14,br,5);box(-8,-54,19,9,bean,4);box(-11,-52,19,8,coffee,3);
    box(4,-51,12,6,k,2);box(2,-51,12,5,br,2);r(2,-49,6,4,coffee);
    r(-7,-51,8,2,caramel);r(-9,-49,4,1,caramel);r(4,-49,4,1,caramel);
    r(-13,-46,7,9,bean);r(-10,-45,6,6,coffee);r(-7,-44,3,5,bean);
    box(-13,-41,7,8,k,2);box(-11,-40,5,5,shade);r(-11,-40,3,3,skin);
    r(-4,-45,4,2,bean);r(7,-45,4,1,bean);r(-4,-46,3,1,bean);
    const blink=walk&&clock===3;
    for(const dx of [-2,8]){
      if(blink)r(dx-1,-40,4,1,bean);
      else if(!walk){
        box(dx-2,-44,6,6,w,2);r(dx,-43+round(reaction),2,3,k)
      }else r(dx,-42,2,3,k)
    }
    r(-5,-38,4,2,cheek);r(10,-38,2,1,cheek);
    if(walk)r(2,-36,5,1,br);
    else{
      box(2,-37,5,5,k);r(3,-34,3,1,cheek);
      if(toss){
        box(-13,-44,5,7,k,2);r(-12,-42,3,4,cyan);r(-11,-43,1,3,w)
      }
    }
    c.restore()
  }
  // Rasterising a rotating paper cup on the pixel grid keeps the dark outline crisp.
  function cup(px,py,angle){
    const a=Math.cos(angle),b=Math.sin(angle);
    const colors={k,w,i:ice,s,c:coffee,o:orange,m:milk,b:bean};
    const art=[
      '...kkkkkkkkkkk...','..kccccccccccck..','.kcbboobbbbbbbck.','kwwcccccccccccwwk',
      'kwwwwwwwwwwwwwiik','.kkwwwwwwwwwiikk.','.kkwwwwwwwwwiikk.','..kooooooooocck..',
      '..koooobbboocck..','..kooobbcbbocck..','..kooobcobboock..','..kooobbcbboock..',
      '...koobbbboock...','...kooooooocck...','...kcmmmmmccck...','...kwwwwwwwisk...',
      '...kwwwwwwwisk...','....kiiiiiisk....','....kkkkkkkkk....'
    ];
    for(let j=-13;j<=13;j++){
      let color='',from=-13;
      for(let i=-13;i<=14;i++){
        const key=art[round(j*a-i*b)+9]?.[round(i*a+j*b)+8]||'.';
        if(key===color)continue;
        if(colors[color])r(px+from,py+j,i-from,1,colors[color]);
        color=key;from=i
      }
    }
  }
  function grounds(t){
    // Several overlapping lobes, all growing from the same point of impact.
    const q=1-Math.pow(1-t,2);
    function oval(x,y,rx,ry,col){
      const h=round(ry*q),w=round(rx*q),X=round(x*q),Y=round(y*q);
      if(!h||!w)return;
      for(let j=-h;j<=h;j++){
        const a=round(w*Math.sqrt(1-j*j/((h+.4)*(h+.4))));
        r(X-a,Y+j,2*a+1,1,col)
      }
    }
    for(const [inset,col] of [[0,bean],[1,med],[3,coffee]]){
      for(const [X,Y,W,H] of [[-5,-1,35,13],[-29,3,17,7],[20,-4,23,9],[30,4,16,6],[9,9,19,8],[-14,-10,13,7]]){
        oval(X,Y,W-inset,H-inset,col)
      }
    }
    oval(4,-2,24,8,dark);oval(-6,1,22,8,dark);oval(-29,4,8,3,dark);
    if(t>.42){
      // A broken crescent of lighter milk at the lip of the cup.
      for(const [a,b,size] of [[-8,-5,2],[-7,-1,3],[-5,2,2],[-3,3,1],[0,2,1],[-1,-5,1],[4,-3,1],[20,5,1],[26,1,2]]){
        box(round(a*q)-size,round(b*q)-size,size*2+1,size*2+1,caramel);
        box(round(a*q)-size+1,round(b*q)-size+1,size*2,size*2,milk);
        dot(round(a*q),round(b*q),size===3?med:w)
      }
      const glint=(a,b,len,col)=>r(a*q,b*q,len*q,1,col);
      for(const [a,b,len] of [[-35,-5,9],[-22,-13,10],[11,-10,13],[25,-9,8],[29,7,9],[9,11,12],[-39,5,5],[2,5,7]]){
        glint(a,b,len,caramel);glint(a+1,b-1,len*.61,milk)
      }
      for(const [a,b] of [[11,-5],[27,-3],[31,-4],[6,9],[-33,3],[-25,-9],[-5,6]]){
        box(a*q,b*q,3,3,caramel);dot(a*q,b*q,milk)
      }
    }
  }
  function dot(x,y,color){r(x,y,1,1,color)}
  function drop(x,y,size){
    box(x-size,y-size,size*2+1,size*2+1,bean);
    r(x-size+1,y-size+1,size*2-1,size*2-1,med);dot(x-size+1,y-size+1,milk)
  }
  c.save();c.translate(round(x),round(y));c.scale(dir<0?-1:1,1);
  const flight=bound((age-.24)/.31),spread=bound((age-.55)/.28);
  if(spread>0)grounds(spread);
  traveller();
  if(!toss){
    cup(cx,cy,flinch*.075);
    box(cx-10,cy,7,6,k,2);r(cx-9,cy+1,5,3,skin);r(cx-8,cy+4,3,1,shade);
    if(!walk){
      for(const a of [-1,1]){
        line([cx+a*11,cy-5],[cx+a*14,cy-10],2,orange);
        r(cx+a*14-1,cy,4,2,w)
      }
    }
  }else{
    const p=flight,bounce=Math.sin(Math.PI*bound((age-.55)/.18));
    const X=round(-41+27*p-5*spread),Y=round(-50-23*p+70*p*p-5*bounce);
    const angle=p*1.85+spread*(-.28)+.22*bounce;
    // The stream breaks into independent beads as the cup turns over.
    if(age<.64){
      const tt=bound((age-.26)/.29),tail=bound((age-.36)/.27);
      for(let i=0;i<15;i++){
        const t=tt+(tail-tt)*i/14;
        const ax=round(X+7+(3-X)*i/14),ay=round(Y-2+(2-Y)*i/14-24*Math.sin(i/14*Math.PI)*(1-t));
        if(tt>.03&&i/14<tt&&age<.59){
          box(ax-3,ay-3,7,7,dark,2);r(ax-2,ay-2,5,4,med);r(ax,ay-2,2,1,milk)
        }
      }
      for(let i=0;i<6;i++){
        const u=(age-.24-i*.012)/.31;
        if(u>0&&u<1)drop(-37+(36+i*4)*u,-55+56*u*u-(20+i*4)*u*(1-u),i%2+1)
      }
    }
    if(spread>0){
      const splash=Math.sin(spread*Math.PI);
      for(const [dx,dy,height] of [[-43,-6,19],[-31,-14,31],[-20,14,17],[-12,-17,13],[9,-19,26],[28,-15,36],[42,-8,19],[38,11,21],[25,16,12],[-4,18,14]]){
        const px=round(dx*spread),py=round(dy*spread-height*splash);
        if(spread<.75){
          line([px*.52,py*.32],[px*.8,py*.77],4,coffee);
          line([px*.52,py*.32],[px*.8,py*.77],2,caramel)
        }
        drop(px,py,spread<1?2:1)
      }
    }
    if(spread<.15)box(X-8,-2,16,5,shadow,2);
    cup(X,Y,angle)
  }
  c.restore()
}
