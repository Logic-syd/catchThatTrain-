// Hongqiao concourse. Each zone has a seamless, fixed-scale floor painting.
// All of the geometry stays on the pixel grid, including the rail reflections.
function drawFloor(ctx, w, h, scroll, zone, t) {
  const H = 960;
  const paintings = drawFloor.paintings || (drawFloor.paintings = new Map());
  if (!paintings.has(zone)) {
    const paper = document.createElement('canvas');
    paper.width = 360;
    paper.height = H;
    const g = paper.getContext('2d', {alpha:false});
    const hall = zone === 'hall', check = zone === 'check', up = zone === 'up';
    const ink = '#1b3042', steel = '#44677b', pearl = '#fbfae9', honey = '#ffcb53';
    // Stone, grout, reflected light, lane inlay, enamel, enamel in light, rim, glass
    const [stone,joint,shine,inlay,enamel,light,rim,glass] = ({
      metro:['#c9e6db','#a8cec4','#f2fff1','#76b9ac','#1a807c','#46c4ae','#6796a1','#8ed7cf'],
      up:   ['#f3d9b6','#d9b091','#fff8d9','#c68662','#a5523b','#f2a549','#9c7561','#82c8bc'],
      check:['#b8d5d3','#96bfbe','#e3f8f2','#599e9e','#155864','#209494','#5a8791','#73b4be'],
      hall: ['#f1e4c8','#d7c6ae','#fffbe1','#d1a776','#a5543c','#e58b4f','#8b8b8c','#9dc6cb']
    })[zone] || ['#c9e6db','#a8cec4','#f2fff1','#76b9ac','#1a807c','#46c4ae','#6796a1','#8ed7cf'];
    function r(x,y,a,b,color) {
      g.fillStyle = color;
      g.fillRect(x,y,a,b);
      if (y < 0) g.fillRect(x,y+H,a,b);
      if (y+b > H) g.fillRect(x,y-H,a,b);
    }
    function box(x,y,a,b,c) {
      r(x+2,y,a-4,b,c);r(x,y+2,a,b-4,c);r(x+1,y+1,a-2,b-2,c);
    }
    function bits(x,y,rows,palette) {
      for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
        const color=palette[rows[j][i]];
        if(color)r(x+i,y+j,1,1,color);
      }
    }
    function flecks(x,y,c,patches) {
      for(const [a,b,d,e=1] of patches)r(x+a,y+b,d,e,c);
    }
    // Long polished stone slabs, with occasional tiny quartz inclusions.
    r(0,0,360,H,stone);
    const tw=hall?72:up?48:check?48:72;
    for(let i=0;i<30;i++) {
      const y=i*32;
      for(let j=-1;j<7;j++){
        const x=36+tw*j+((i%2&&!check)?tw/2:0);
        const n=((i+73)*113+(j+3)*47+(i+3)*(j+1)*89)%109;
        r(x,y,tw,32,n<28?'#fffef318':n>83?'#52638109':'#ffffff05');
        r(x,y,1,32,joint);r(x+1,y+1,1,30,shine+'72');
        r(x+2,y+1,tw-2,1,shine+'82');
        if(n%3===0) {
          const u=x+6+n%(tw-22),v=y+6+(n*7)%17;
          flecks(u,v,'#56738124',[[0,0,3],[4,0,1],[9,3,2]]);
          flecks(u,v,shine+'9a',[[1,1,2],[4,4,4]]);
        }
        if(n%11===2)flecks(x+13,y+8,shine+'ac',[[0,2,7],[9,2,2],[3,4,3]]);
      }
      r(0,y,360,1,joint);
    }
    // Recessed edge inlays, a guide painted onto the floor, no raised obstacles.
    for(let s=0;s<2;s++){
      g.save(); if(s){g.translate(360,0);g.scale(-1,1);}
      r(34,0,5,H,inlay+'61');r(39,0,1,H,shine+'cc');r(42,0,2,H,inlay+'bf');
      if(check||hall)r(46,0,1,H,inlay+'cb');
      for(let y=0;y<H;y+=64) {
        r(34,y,10,1,joint);
        if(check){r(44,y,4,5,stone);r(42,y+5,5,2,inlay);}
        if(up){
          for(let k=0;k<4;k++)r(42,y+12+k*2,4+k*2,2,inlay);
          r(42,y+20,10,2,inlay);
        }
      }
      g.restore();
    }
    if(zone==='practice')for(let y=56;y<H;y+=240) {
      // Direction is a low contrast stencil to stay behind moving luggage.
      const paint = enamel + (check?'59':hall?'50':'54');
      for(let i=0;i<8;i++)r(178-i*2,y+2*i,4+4*i,2,paint);
      r(174,y+16,12,14,paint);
      r(174,y+33,12,3,paint);
      if(up)r(174,y+39,12,2,paint);
    }
    // Broad broken reflections from the glazing, interrupted by skylight mullions.
    function stripe(y,x1,x2,depth,c) {
      for(let x=x1;x<x2;x+=4)r(x,y-Math.floor(x/4)*2,Math.min(4,x2-x),depth,c);
    }
    for(let y=0;y<H;y+=480) {
      const sun=hall?'#fffced59':up?'#faffff46':check?'#eafff52b':'#fcfff03a';
      const shade=hall?'#65587512':'#29537c0e';
      for(const [a,b] of [[30,112],[118,232],[238,332]]) {
        stripe(y+164,a,b,56,sun);stripe(y+224,a,b,8,sun);
        stripe(y+246,a,b,21,sun);stripe(y+268,a,b,4,shade);
      }
      stripe(y+334,30,330,16,shade);
      stripe(y+396,30,330,5,shade);
      for(const x of [68,260]) {
        const shift=x===68?0:54;
        for(let i=0;i<4;i++) {
          const u=x+i*3,v=y+shift+310-i*3;
          r(u,v,34,2,shine+'85');r(u+3,v+16,21,2,shine+'70');
        }
        flecks(x,y+shift+310,shine+'99',[[4,-3,3],[36,0,4],[-3,7,22],[22,7,3],[29,7,4],[12,21,10],[44,-3,3]]);
      }
    }

    // Everything solid, including equipment and vegetation, is in the side bays.
    function railing() {
      r(0,0,23,H,rim);r(0,0,8,H,steel);r(0,0,2,H,ink);
      r(10,0,3,H,glass);r(14,0,1,H,shine);r(18,0,3,H,ink);
      r(21,0,5,H,glass);r(26,0,1,H,ink);r(22,0,1,H,shine);
      for(let y=0;y<H;y+=80){
        r(1,y+2,15,2,ink);
        r(1,y+4,15,1,pearl);r(2,y+6,3,51,rim);
        r(9,y+8,8,2,steel);r(9,y+27,8,2,steel);r(9,y+47,8,2,steel);
        r(9,y+67,8,2,steel);
        r(18,y+16,9,3,steel);r(21,y+15,5,1,pearl);
        for(let i=0;i<5;i++){
          r(21+i,y+40-2*i,1,8,shine+'a0');
          r(21+i,y+51-2*i,1,2,shine+'80');
        }
        box(13,y+58,16,13,ink);
        r(15,y+60,12,7,steel);r(15,y+60,9,4,glass);r(16,y+60,8,1,pearl);
        r(19,y+66,5,3,rim);r(23,y+62,3,2,pearl);
        r(26,y+72,7,5,'#29496c30');
      }
    }
    function wall() {
      r(0,0,19,H,ink);r(0,0,16,H,rim);r(0,0,14,H,glass);
      r(1,0,4,H,'#d7ebdf');r(11,0,2,H,shine);r(17,0,1,H,steel);
      r(21,0,2,H,inlay);r(23,0,1,H,shine);
      for(let y=0;y<H;y+=48){
        r(0,y,17,2,steel);r(0,y+2,14,2,pearl);
        for(let k=0;k<5;k++)r(k*2,y+24-k*2,2,6,'#edffff67');
        r(7,y+37,3,2,steel);r(7,y+39,3,1,pearl);
      }
    }
    function column(y) {
      box(-5,y+5,39,69,'#31496339');
      box(-5,y,37,69,ink);box(-5,y+2,35,62,steel);
      r(0,y+2,27,57,pearl);r(0,y+5,25,48,'#d8e6e3');
      r(0,y+6,17,47,'#ebefe3');r(2,y+6,6,47,'#fffcec');
      r(26,y+6,3,47,'#88a4ae');r(17,y+5,2,47,'#c4d6d3');
      r(0,y+10,29,2,enamel);r(0,y+14,29,14,enamel);r(0,y+14,22,10,light);
      r(0,y+26,26,2,ink);r(2,y+14,6,10,'#ffffff3c');
      for(let i=0;i<3;i++){r(7+i*2,y+18+i,2,3,pearl);r(7-i*2,y+18+i,2,3,pearl);}
      r(0,y+50,29,2,rim);r(0,y+53,29,5,steel);r(0,y+54,22,3,rim);
      r(0,y+59,27,2,ink);r(0,y+62,25,2,rim);
      r(0,y+65,26,1,steel);
    }
    function plant(y) {
      // Ceramic pot and an asymmetric canopy of glossy leaves.
      box(2,y+20,31,24,'#20425645');box(4,y+19,27,22,ink);
      box(6,y+21,23,17,'#bc6d4a');r(8,y+24,14,12,'#efaa62');
      r(10,y+25,4,9,'#ffdb85');r(7,y+27,21,2,'#954947');
      box(2,y+16,30,10,ink);r(4,y+18,26,5,'#ffbf6a');r(5,y+18,19,2,pearl);
      const leaf={k:'#1b4145',b:'#216456',g:'#239567',l:'#74bf5b',s:'#c8e66c',d:'#168676'};
      bits(0,y-1,[
        '.............kkk................',
        '...........kkllgk......kkk......',
        '...........ksllggk...kkllkk.....',
        '..kkkk.....kglsggk..kllsgbk.....',
        '..klslk....kglsgbk.klssgbbk.....',
        '..kllsgkk..kglsgbbklslgbbk.....',
        '..kgllslgk.kbgggbklslggbk..kkkk.',
        '...kggllgbkkbbggbklgggbkkkklglk.',
        '...kkggglgbkkbbgkkglgbkgglllgkk.',
        '.....kbbglgbkkbbkbggbkggllggbk..',
        'kkkkkkkkbbggbkbbkbgbkgglgggbkk..',
        'kglllllgkkbgbbkbbbkkggggbbkk....',
        '.kggssslggkkbbkbkkbgbbbkkk......',
        '.kbbggggllggkbbbbkkkklgggkkkk...',
        '..kkkbbbbbgkkkbkggllsssllggbgkk.',
        '....kkkkkkggllkkglgggggggkbbbkk.',
        '...kkbgglllggbkkgbkkbbbkkk......',
        '..kgglsllgggbkkkgggkkkkk........',
        '..kglslgggbbkbbkglggbbbk........',
        '.kllsggbbkkkbgbkgllgggbkk.......',
        '.klggbkkk.kggbbkbglsgggbk.......',
        '.kgbkk...kgggbbkkbgllsgbbk......',
        '.kkk....kgglgbk.kbbggllgbbk.....',
        '........kglgbbk..kkbbgggbbk.....',
        '.......kglggbk.....kkkkkkkk.....',
        '.......klggbk...................',
        '.......kgbkk....................',
        '.......kkk......................'
      ],leaf);
    }
    function bench(y) {
      box(0,y+4,33,112,'#3147593d');
      r(0,y+3,14,104,ink);r(2,y+5,10,100,steel);
      for(let j=0;j<3;j++){
        const a=y+j*34+3;
        box(-3,a,34,34,ink);box(0,a+2,29,29,'#44748b');
        box(3,a+3,23,24,'#6da9b6');r(3,a+5,5,22,'#95d4cc');
        r(9,a+5,3,23,'#315269');r(10,a+6,1,21,ink);
        r(13,a+5,12,22,'#80c7c7');r(13,a+6,6,21,'#61a1b3');
        r(24,a+5,2,22,'#bbe0d4');r(3,a+3,22,2,pearl);
        for(let i=0;i<3;i++)r(15,a+11+i*5,5,2,'#387189');
      }
      for(let j=0;j<4;j++) {
        const a=y+j*34;box(1,a,26,6,ink);r(3,a+1,21,2,'#f3d09a');r(3,a+3,21,1,'#ab825c');
      }
    }
    function lightbox(y,blue) {
      box(-4,y+4,37,75,'#3149633b');box(-4,y,35,76,ink);box(-4,y+2,33,70,steel);
      r(0,y+3,27,2,pearl);r(0,y+7,27,60,ink);
      r(0,y+8,25,57,blue?'#8ad6ec':'#ffaf58');
      r(1,y+9,23,55,blue?'#73bcd9':'#e87051');
      r(0,y+62,25,3,blue?enamel:'#b44b4e');
      r(2,y+55,8,2,pearl);r(12,y+55,4,2,pearl);r(2,y+59,15,1,pearl);
      if(blue){
        // Train against a miniature skyline.
        box(10,y+15,12,12,'#ffdd76');
        for(const [x,a,b] of [[0,20,4],[5,26,3],[8,23,5],[14,29,6],[20,25,5]]){
          r(x,y+a,b,40-a,'#4381a8');r(x+1,y+a+3,1,6,'#98cee0');
        }
        r(0,y+41,25,10,'#e1ba76');r(0,y+45,25,4,steel);
        r(0,y+33,15,10,pearl);r(0,y+35,15,4,ink);
        for(let j=0;j<5;j++){r(15+j*2,y+34+j,2,9-j,pearl);if(j<3)r(15+j*2,y+35+j,2,4-j,ink);}
        r(0,y+40,19,1,'#f56c4e');r(4,y+35,1,4,pearl);r(9,y+35,1,4,pearl);
        r(0,y+42,21,1,'#aac8cf');r(6,y+16,5,1,pearl);r(4,y+17,10,1,pearl);
      }else{
        // A tiny iced tea poster, with no text or interactive affordance.
        box(2,y+21,21,23,honey);r(14,y+16,2,9,ink);r(16,y+14,2,4,ink);
        r(5,y+26,14,11,ink);r(6,y+36,12,9,ink);r(7,y+44,10,2,ink);
        r(7,y+27,10,9,pearl);r(8,y+36,8,7,'#ffd78a');r(7,y+31,10,4,'#e48c49');
        box(3,y+22,18,6,ink);r(5,y+24,14,2,pearl);
        flecks(0,y,ink,[[9,38,2,2],[13,40,2,2],[13,36,2,2]]);
        flecks(0,y,pearl,[[3,16,5],[5,14,1,5],[19,41,5],[21,39,1,5],[3,48,3]]);
      }
      r(26,y+9,1,54,glass);r(0,y+68,25,2,rim);r(3,y+71,8,1,pearl);
    }
    // A mix of glazed partitions, vertical supports and small concourse furniture.
    for(let side=0;side<2;side++) {
      g.save();if(side){g.translate(360,0);g.scale(-1,1);}
      r(0,0,34,H,joint);r(27,0,7,H,'#344e6a14');
      if(hall||(!up&&side===0))wall();else railing();
      const start=side?180:0;
      for(let i=0;i<2;i++){
        const y=start+i*480;
        column(y+6);
        if(hall){bench(y+108);plant(y+218);lightbox(y+300,i===side);plant(y+413);}
        else if(check){
          if(side)plant(y+140);else lightbox(y+112,true);
          column(y+246);if(!side)plant(y+388);
        }else if(up){
          if(!side)lightbox(y+132,true);else plant(y+127);
          column(y+246);if(side)lightbox(y+354,i===0);
        }else{
          if(!side)lightbox(y+107,i===0);else plant(y+135);
          column(y+246);
          if(!side)plant(y+336);else lightbox(y+367,i===1);
        }
      }
      g.restore();
    }
    paintings.set(zone,paper);
  }
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  if(w!==360)ctx.scale(w/360,1);
  const phase=Math.round(scroll)%H;
  for(let y=phase>0?phase-H:phase;y<h;y+=H)
    ctx.drawImage(paintings.get(zone),0,y);
  // A travelling glint on polished handrails and light box trim.
  const beat=Math.floor(t*9);
  ctx.fillStyle='#fffee6';
  for(let i=0;i<6;i++) {
    const k=(beat+i*17)%47;
    const y=(phase+i*160+(i%2?34:87)+H)%H;
    if(k<6&&y<h){
      const x=i%2?335:22;
      ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3);
      if(k===2||k===3){ctx.fillRect(x-3,y,7,1);ctx.fillRect(x,y-3,1,7);}
    }
  }
  ctx.restore();
}
