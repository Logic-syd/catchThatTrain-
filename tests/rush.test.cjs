'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Rush } = require('../dist/game.js');
const dt = 1/120;

function start(seed,section='rush') {
  const g = new Rush(seed);
  if(section==='hall'){
    g.stage=g.next=3;
    g.hallOnly=true;
    g.limit=21;
    g.z=2820;
    g.waves=g.waves.filter(p=>p.part===3);
  }
  g.crowdedRoute(section);
  g.setForward(true);
  g.setHold(true);
  return g;
}

test('the two elders close the middle, but the runner can still skirt either side from a dead stop', () => {
  const sides=new Set();
  for(let i=1;i<=16;i++){
    const g=start(Math.imul(i,2654435761)>>>0);
    const [man,woman]=['grandpa','grandma'].map(type=>g.waves.find(p=>p.type===type));
    assert.ok(man.x<180 && woman.x>180);
    for(let n=0;n<240&&!g.block;n++)g.tick(dt);
    assert.ok(g.block?.crowd && man.x>man.x0 && woman.x<woman.x0);
    const person=g.caught,gap=g.block.crowd;
    assert.ok(person?.encounter.jostle);
    sides.add(gap.side);
    const stopped=g.z,x=g.x;
    assert.equal(g.interact('apology'),false);
    g.place(gap.exitX);
    for(let n=0;n<60;n++)g.tick(dt);
    assert.equal(g.x,x);
    assert.equal(g.z,stopped);
    assert.equal(g.needs,'apology');
    assert.equal(g.interact('apology'),true);
    assert.equal(g.interact('apology'),false);
    for(let n=0;n<90;n++)g.tick(dt);
    assert.equal(g.caught,null);
    assert.notEqual(person.state,'gone');
    assert.ok(g.block && g.z<=stopped+1.5);
    for(let n=0;n<210&&g.z<1220;n++){
      g.place(gap.exitX);
      g.tick(dt);
      for(const p of g.waves.filter(p=>p.crowd===gap)){
        if(p.alongside)assert.ok(Math.abs(g.x-p.x)>=p.clearance-1e-6);
      }
    }
    assert.ok(g.z>=1220 && gap.age<gap.delay);
    assert.equal(g.bump,1);
    assert.equal(g.near,0);
  }
  assert.equal(sides.size,2);
});

test('the screenshot line clips the grandmother’s shoulder even at a walk', () => {
  for(const sprint of [false,true]){
    const g=start(501);
    g.setHold(sprint);
    g.place(264);
    for(let i=0;i<320&&!g.caught;i++)g.tick(dt);
    const p=g.caught;
    assert.equal(p?.type,'grandma');
    assert.equal(g.x-p.x,37);
    assert.ok(p.z-g.z>=32-1e-6 && p.z-g.z<34);
    const z=g.z;
    g.setForward(false);
    for(let i=0;i<60;i++)g.tick(dt);
    g.setForward(true);
    for(let i=0;i<180;i++)g.tick(dt);
    assert.equal(g.z,z);
    assert.equal(g.needs,'apology');
    assert.equal(g.bump,1);
    assert.equal(g.near,0);
  }
});

test('turning into an elder ahead is blocked, steering back after passing is free', () => {
  for(const seed of [500,501])for(const offset of [-36,4,42]){
    const g=start(seed);
    const p=g.waves.find(p=>p.part===1&&p.lead);
    const side=p.crowd.side;
    g.place(p.crowd.exitX);
    for(let i=0;i<260&&g.z-p.z<offset;i++)g.tick(dt);
    assert.ok(!g.caught && g.z-p.z>=offset);
    assert.equal(p.met,offset>0);
    const z=g.z;
    g.place(p.x-side*40);
    // Measure the turn before the escalator's lane selection takes over.
    for(let i=0;i<24&&!g.caught;i++){
      g.tick(dt);
      if(offset<0)assert.ok((g.x-p.x)*side>=p.clearance-1e-6);
    }
    assert.equal(g.caught,offset<0?p:null);
    if(offset>0)assert.ok(g.z>z && (g.x-p.x)*side<p.clearance);
    assert.equal(g.bump,Number(offset<0));
    assert.equal(g.near,0);
  }
});

test('skirting either side of the crowd stays silent even right at the shoulder', () => {
  for(const seed of [500,501])for(const extra of [0,1,16,21,30,40]){
    const g=start(seed),sounds=[];
    g.notify=effect=>sounds.push(effect);
    const p=g.waves.find(p=>p.part===1&&p.lead);
    const side=p.crowd.side;
    g.place(p.end+side*(p.clearance+extra));
    for(let i=0;i<250&&g.z<p.z+10;i++)g.tick(dt);
    assert.ok(g.z>p.z);
    assert.ok(!g.events.some(e=>e.name==='graze'||e.name==='contact'));
    assert.equal(g.near,0);
    assert.equal(g.bestChain,0);
    assert.equal(g.stuck,0);
    assert.equal(g.bump,0);
    assert.ok(g.running);
    assert.ok(!sounds.some(s=>['scold','bump','dodge'].includes(s)));
    for(let i=0;i<20;i++)g.tick(dt);
    g.place(p.x);
    for(let i=0;i<22;i++)g.tick(dt);
    assert.ok((g.x-p.x)*side<p.clearance); // Once clear the player can turn back.
    g.setForward(false);
    for(let i=0;i<140;i++)g.tick(dt);
    assert.ok(!g.caught);
    assert.equal(g.bump,0);
  }
});

test('a stopped runner is neither pushed aside nor blamed when the crowd starts moving', () => {
  for(const seed of [500,501]){
    const g=start(seed);
    const p=g.waves.find(p=>p.part===1&&p.lead);
    g.place(p.crowd.exitX);
    for(let i=0;i<260&&g.z<p.z+12;i++)g.tick(dt);
    assert.ok(p.met && p.alongside);
    g.setForward(false);
    const {x,z}=g;
    for(let i=0;i<480;i++){
      g.tick(dt);
      assert.equal(g.x,x);
      assert.equal(g.z,z);
      assert.ok(Math.abs(g.x-p.x)>=p.clearance-1e-6);
    }
    assert.equal(p.state,'leave');
    assert.equal(g.near,0);
    assert.equal(g.bump,0);
  }
});

function arcade(x) {
  const sounds=[];
  const g=new Rush(505,s=>sounds.push(s),54,20);
  g.crowdedRoute('full');
  g.next=g.stage=1;
  g.x=g.tx=166;
  g.z=1190;
  const p=g.waves.find(p=>p.commuter && p.type==='office');
  g.waves=[p];
  Object.assign(p,{x,x0:x,z:1243,z0:1243,phase:0,turnAt:1360,pace:25});
  g.setForward(true);
  return {g,p,sounds};
}

test('Hongqiao at 337 m: a slight right turn with daylight to the commuter stays clear', () => {
  for(const sprint of [false,true]){
    const {g,p,sounds}=arcade(211);
    assert.equal(g.left,337);
    g.setHold(sprint);
    g.place(170);
    for(let i=0;i<180&&!p.met;i++){
      g.tick(dt);
      assert.ok(!g.block && !g.caught);
    }
    assert.ok(p.met && g.z>=p.z);
    assert.equal(g.bump,0);
    assert.equal(g.stuck,0);
    assert.ok(!sounds.some(s=>['scold','bump','dodge'].includes(s)));
  }
});

test('an actual commuter collision blocks once and allows immediate steering without a grab', () => {
  const {g,p,sounds}=arcade(166);
  for(let i=0;i<80&&!g.block;i++)g.tick(dt);
  assert.equal(g.block,p);
  assert.ok(p.z-g.z<=32.001);
  assert.ok(!g.caught && !g.locked);
  const x=g.x;
  g.place(93);
  g.tick(dt);
  assert.ok(g.x<x);
  for(let i=0;i<170&&!p.met;i++)g.tick(dt);
  assert.ok(p.met && !g.caught);
  assert.equal(g.bump,1);
  assert.deepEqual(sounds.filter(s=>s==='scold'||s==='bump'),['bump']);
});

test('a family, a child and a crossing traveller only react on contact in the chase view', () => {
  for(const [type,seed,miss,hit] of [['family',1,115,180],['child',1,180,245],['cross',0,180,130]]){
    for(const x of [miss,hit]){
      const sounds=[],g=new Rush(seed,s=>sounds.push(s),54,20);
      g.crowdedRoute('full');
      const p=g.waves.find(w=>w.part===3&&w.type===type);
      g.waves=[p];g.stage=g.next=3;g.z=p.z-295;g.x=g.tx=x;
      g.setForward(true);g.setHold(true);
      for(let i=0;i<600&&!g.bump&&!p.met;i++)g.tick(dt);
      if(x===miss){
        assert.ok(p.met && !g.caught && !g.fall && !g.bump,type);
        assert.ok(!sounds.some(s=>s==='scold'||s==='bump'),type);
      }else{
        assert.ok(p.z-g.z>0 && p.z-g.z<34,type);
        assert.equal(g.bump,1,type);
        if(type==='cross')assert.ok(g.fall);
        else assert.equal(g.caught,p);
      }
    }
  }
});

function board(g,lane) {
  const up=g.gate;
  g.z=1230;
  g.waves=[];
  for(let i=0;i<1200&&!g.ride;i++){
    g.place(up.xs[lane]);
    g.tick(dt);
  }
  assert.equal(g.ride?.lane,lane);
}

test('a tipped pram stops only its own belt and helping beats waiting for the adult', () => {
  const lanes=new Set();
  for(let i=1;i<=8;i++){
    const times=[];
    for(const help of [false,true]){
      const g=start(Math.imul(i,2654435761)>>>0);
      const up=g.gate,lane=up.traffic.indexOf('pram');
      lanes.add(lane);
      board(g,lane);
      assert.equal(g.interact('steady'),false);
      for(let j=0;j<180&&!g.needs;j++)g.tick(dt);
      assert.equal(g.needs,'steady');
      const {z}=g, motion=up.motion.slice();
      for(let j=0;j<54;j++)g.tick(dt);
      assert.equal(g.z,z);
      assert.equal(up.motion[lane],motion[lane]);
      assert.ok(up.motion[2-lane]>motion[2-lane]);
      assert.ok(g.ride.pram.tilt>.9);
      assert.equal(g.interact('end'),false);
      if(help){
        assert.ok(g.interact('steady'));
        assert.equal(g.interact('steady'),false);
      }
      // Include the adult's response window and the belt restart.
      const maxFrames=Math.ceil((up.length/35+3.2+.46)/dt);
      for(let j=0;j<maxFrames&&g.ride;j++)g.tick(dt);
      assert.equal(g.stage,2);
      assert.equal(g.needs,'');
      times.push(g.t);
    }
    assert.ok(times[0]-times[1]>2);
  }
  assert.equal(lanes.size,2);
});

for(const [seed,lane] of [[501,0],[3041712678,2]]){
  test('a full escalator carries a blocked runner on the same step all the way up, lane '+lane,()=>{
    const times=[];
    for(const input of ['sprint','release','swipe']){
      const g=start(seed),up=g.gate;
      assert.equal(up.traffic[lane],'wall');
      assert.equal(up.length,250);
      board(g,lane);
      const pair=up.riders.filter(p=>p.lane===lane&&p.z-g.z<90);
      assert.equal(pair.length,2);
      const x=g.x,at=g.t,motion=up.motion[lane],duration=up.length/35;
      if(input==='release'){g.setForward(false);g.setHold(false)}
      const frames=Math.ceil(duration/dt);
      for(let i=1;i<=frames;i++){
        if(input==='swipe')g.place(i%60<30?50:310);
        if(i===Math.floor(frames/2)&&input==='sprint'){
          const before=[g.z,g.t,up.motion[lane]];
          assert.ok(g.checkGate()&&g.ticketGate);
          assert.deepEqual([g.z,g.t,up.motion[lane]],before);
        }
        g.tick(dt);
        assert.equal(g.x,x);
        assert.ok(!g.running);
        assert.ok(Math.abs(g.z-up.z-Math.min(up.length,i*35*dt))<1e-6);
        if(i===frames)break;
        assert.equal(g.ride?.lane,lane);
        assert.equal(g.ride.walking,false);
        assert.ok(Math.abs(g.speed-35)<1e-6);
        assert.ok(Math.abs(g.z-up.z-(up.motion[lane]-motion))<1e-6);
        // Check the eight-step separation until the pair steps off.
        for(const p of pair)if(p.z<=up.z+up.length)
          assert.ok(Math.abs(p.z-g.z-80)<.5);
      }
      assert.equal(g.stage,2);
      assert.equal(g.ride,null);
      assert.ok(Math.abs(g.t-at-duration)<dt);
      times.push(g.t-at);
    }
    assert.equal(times[0],times[1]);
    assert.equal(times[0],times[2]);
  });
}

test('a double row pins the runner to the tread, while stairs and a single file allow passing', () => {
  for(const [seed,kind] of [[501,'wall'],[507,'single'],[502,'stairs'],[501,'cases']]){
    const g=start(seed);
    const up=g.gate,lane=up.traffic.indexOf(kind);
    board(g,lane);
    for(let i=0;i<80;i++)g.tick(dt);
    if(kind==='wall'){
      assert.ok(!g.ride.walking);
      assert.ok(Math.abs(g.speed-35)<.01);
    }
    if(kind==='single')assert.ok(g.ride.walking && g.speed>70);
    if(lane===1)assert.ok(g.ride.stairs);
    for(let i=0;i<Math.ceil(up.length/35/dt)&&g.ride;i++)g.tick(dt);
    assert.equal(g.stage,2);
  }
});

test('the same train can be caught by steering into openings, staying in the middle costs the train', () => {
  let centre=0,steer=0;
  for(let i=1;i<=12;i++)for(const turn of [false,true]){
    const g=start(Math.imul(i,2654435761)>>>0,'hall');
    g.checkGate();
    while(!g.outcome){
      if(g.needs)g.interact(g.needs);
      if(g.focus)g.place(g.gate.xs[g.gate.correct]);
      else if(turn&&g.pressure&&g.pressure.age>.32)g.place(g.pressure.exitX);
      else if(turn&&g.block)g.place(g.block.x<180?302:58);
      else if(!turn)g.place(180);
      g.tick(dt);
    }
    if(g.outcome==='win'){if(turn)steer++;else centre++}
  }
  assert.ok(centre<=2 && steer>=10,'centre '+centre+', steering '+steer);
});
