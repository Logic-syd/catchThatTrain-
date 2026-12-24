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
    const gap=g.pressure;
    sides.add(gap.side);
    const stopped=g.z;
    for(let n=0;n<60;n++)g.tick(dt);
    assert.equal(g.z,stopped);
    for(let n=0;n<210&&g.z<1220;n++){
      g.place(gap.exitX);
      g.tick(dt);
      for(const p of g.waves.filter(p=>p.crowd===gap)){
        if(p.alongside&&p.z>g.z-45)assert.ok(Math.abs(g.x-p.x)>=35.999);
      }
    }
    assert.ok(g.z>=1220 && gap.age<gap.delay);
  }
  assert.equal(sides.size,2);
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
      for(let j=0;j<1050&&g.ride;j++)g.tick(dt);
      assert.equal(g.stage,2);
      assert.equal(g.needs,'');
      times.push(g.t);
    }
    assert.ok(times[0]-times[1]>2);
  }
  assert.equal(lanes.size,2);
});

test('a double row pins the runner to the tread, while stairs and a single file allow passing', () => {
  for(const [seed,kind] of [[501,'wall'],[507,'single'],[502,'stairs'],[501,'cases']]){
    const g=start(seed);
    const lane=g.gate.traffic.indexOf(kind);
    board(g,lane);
    for(let i=0;i<80;i++)g.tick(dt);
    if(kind==='wall'){
      assert.ok(!g.ride.walking);
      assert.ok(Math.abs(g.speed-35)<.01);
    }
    if(kind==='single')assert.ok(g.ride.walking && g.speed>70);
    if(lane===1)assert.ok(g.ride.stairs);
    for(let i=0;i<700&&g.ride;i++)g.tick(dt);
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
