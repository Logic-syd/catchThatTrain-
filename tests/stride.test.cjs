'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { Rush } = require('../dist/game.js');

function hall(seed=501) {
  const g = new Rush(seed);
  g.stage = g.next = 3;
  g.z = 2820;
  g.waves = [];
  g.setForward(true);
  g.setHold(true);
  return g;
}
function advance(g, frames) {
  for (let i=0; i<frames; ++i) g.tick(1/120);
}

test('sprint builds over several steps, coasts on release, then recharges', () => {
  const g=hall();
  advance(g, 1);
  const launch=g.speed;
  advance(g, 27);
  const mid=g.speed;
  advance(g, 48);
  const top=g.speed;
  assert.ok(launch>0 && launch<mid && mid<top);
  assert.equal(g.strideLoad, 1);
  g.setHold(false);
  const energy=g.energy;
  advance(g, 15);
  const easing=g.speed;
  assert.ok(g.coasting && !g.running && easing<top && g.forward);
  assert.equal(g.energy, energy);
  advance(g, 36);
  assert.ok(!g.coasting && g.speed<easing && g.speed>0);
  assert.ok(g.energy>energy);
  const jog=g.speed;
  g.setHold(true);
  advance(g, 9);
  assert.ok(g.speed<top && g.speed>jog);
});

test('a fast reversal needs a planted foot, without overshooting a fixed target', () => {
  for (const dir of [-1,1]) {
    const g=hall();
    advance(g, 90);
    g.place(180+130*dir);
    advance(g, 25);
    const x=g.x;
    g.place(180-96*dir);
    advance(g, 1);
    assert.ok((g.x-x)*dir>0);
    for (let i=0;i<165;i++){
      g.tick(1/120);
      assert.ok((g.x-g.tx)*dir>=0);
    }
    assert.equal(g.x,g.tx);
    assert.equal(g.stride.vx,0);
  }
});

test('releasing the rail mid-turn stops both axes and clears the old target', () => {
  const g=hall();
  advance(g, 92);
  g.place(310);
  advance(g, 18);
  const {x,z}=g;
  g.setForward(false);
  assert.ok(g.stride.brake>0);
  advance(g, 40);
  assert.deepEqual([g.x,g.z,g.speed,g.stride.vx,g.stride.brake],[x,z,0,0,0]);
  g.setForward(true);
  advance(g, 6);
  assert.ok(g.z>z && g.x===x && g.running && g.strideLoad<.1);
});

test('easing before the same late turn clears the same family that catches a full sprint', () => {
  for (const ease of [false,true]) {
    const g=hall();
    const family=new Rush(g.seed).waves.find(p=>p.part===3 && p.type==='family');
    g.waves=[family];
    g.z=family.z-440;
    for (let i=0; i<300 && family.z-g.z>145; i++) g.tick(1/120);
    assert.ok(g.strideLoad>.99 && family.spoken && !g.caught);
    if (ease) g.setHold(false);
    g.place(180-125*family.dir);
    advance(g, 205);
    if (ease) assert.ok(!g.caught && g.bump===0 && g.z>family.z);
    else assert.equal(g.caught,family);
  }
});

test('holding a fixed edge is no longer a reliable clear path', () => {
  for (const x of [50,310]) {
    let clean=0;
    for(let i=1;i<=40;i++) {
      const g=new Rush(Math.imul(i,2654435761)>>>0);
      g.stage=g.next=3;g.z=2646;g.x=g.tx=i%2?105:255;
      g.waves=g.waves.filter(p=>p.part===3);
      g.setForward(true);g.setHold(true);
      while (g.z<5070 && !g.bump && !g.slip && g.t<35) {
        g.place(x);g.tick(1/120);
      }
      if(g.z>=5070)clean++;
    }
    assert.ok(clean<20,'edge '+x+' clear in '+clean+'/40');
  }
});
