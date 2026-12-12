'use strict';
// node --test tests/incidents.test.cjs
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Rush, Practice } = require('../dist/game.js');

const dt = 1 / 120;
const incidents = g => g.waves.filter(p => p.incident);
const first = g => incidents(g).find(p => p.part === 0);
const types = ['child', 'suitcase', 'coffee'];

function until(g, done, reason) {
  for (let i = 0; i < 10 / dt && !done() && !g.outcome; i++) g.tick(dt);
  assert.ok(done(), reason + ' (seed ' + g.seed + ', z=' + g.z + ')');
}

// Find both orientations using live generation. Never inject an incident or
// move the runner, station, or event directly to a convenient test position.
function start(type, dir) {
  const sounds = [];
  for (let seed = 0; seed < 1000; seed++) {
    const g = new Rush(seed, tag => sounds.push(tag));
    const p = first(g);
    if (p?.type === type && p.dir === dir) return { g, p, sounds };
  }
  assert.fail('No metro encounter for ' + type + ' in direction ' + dir);
}

function approach(type, dir) {
  const run = start(type, dir);
  const { g, p } = run;
  const phone = g.waves.find(w => w.type === 'phone');
  g.setForward(true);
  g.setHold(true);
  g.place(180 + 110 * dir);
  until(g, () => phone.met && p.started, 'pass phone user and see the warning');
  assert.ok(!p.met && !g.bump && g.running);
  return run;
}

test('seeds replay zero to two distinct incidents with different types, locations and directions', () => {
  const counts = new Set(), combinations = new Set();
  for (let seed = 0; seed < 512; seed++) {
    const list = incidents(new Rush(seed));
    assert.deepEqual(list, incidents(new Rush(seed)));
    assert.ok(list.length <= 2);
    assert.equal(new Set(list.map(p => p.type)).size, list.length);
    assert.equal(new Set(list.map(p => p.part)).size, list.length);
    counts.add(list.length);
    for (const p of list) combinations.add([p.type, p.part, p.dir].join('/'));
  }
  assert.deepEqual(counts, new Set([0, 1, 2]));
  for (const type of types) for (const part of [0, 2, 3]) for (const dir of [-1, 1]) {
    assert.ok(combinations.has([type, part, dir].join('/')));
  }
});

test('practice is incident-free and waiting behind the first commuter preserves all three warnings', () => {
  assert.deepEqual(incidents(new Practice()), []);
  for (const type of types) {
    const { g, p } = start(type, 1);
    g.setForward(true);
    until(g, () => g.block?.type === 'phone', 'stop behind commuter');
    const { z } = g;
    g.setForward(false);
    for (let i = 0; i < 8 / dt; i++) g.tick(dt);
    assert.equal(g.z, z);
    assert.ok(!p.started && !p.met);
    g.setForward(true);
    g.place(290);
    until(g, () => p.started, 'approach incident after waiting');
    assert.ok(!p.met && g.z < p.z);
  }
});

test('the ball leads the child across the aisle, even when the runner stops', () => {
  for (const dir of [-1, 1]) {
    const { g, p, sounds } = approach('child', dir);
    assert.ok((p.ballX - p.x) * dir > 0);
    g.place(180);
    until(g, () => g.x === 180 && p.state === 'dash', 'child follows ball');
    const { z } = g;
    g.setForward(false);
    until(g, () => (p.x - 180) * dir > 65, 'child crosses centre');
    assert.equal(g.z, z);
    assert.equal(g.bump, 0);
    g.setForward(true);
    until(g, () => g.z > p.z, 'pass behind child');
    assert.ok(!p.hit && g.bump === 0);
    assert.equal(sounds.filter(tag => tag === 'ball').length, 1);
  }
});

test('a guardian runs out once on collision and blocks both movement and sprint until an apology', () => {
  for(const dir of [-1,1]){
    const {g,p,sounds}=approach('child',dir);
    g.place(180);
    until(g,()=>g.caught===p,'collide with child');
    const {x,z,t}=g;
    assert.ok(g.locked&&!g.running&&!g.canSprint);
    assert.equal(g.speed,0);
    assert.equal(p.state,'stop');
    assert.ok(!g.interact('apology'),'no advance dismissal');
    until(g,()=>g.needs==='apology','wait for guardian');
    assert.equal(sounds.filter(s=>s==='scold').length,1);
    g.place(70);
    g.setHold(true);
    for(let i=0;i<240;i++)g.tick(dt);
    assert.ok(g.t>t+2);
    assert.deepEqual([g.x,g.z,g.bump],[x,z,1]);
    assert.ok(!g.interact('metro')&&!g.interact('bag'));
    assert.ok(g.interact('apology'));
    assert.ok(!g.interact('apology'));
    until(g,()=>!g.caught,'guardian takes the child aside');
    assert.ok(p.met&&!g.gate.ready);
    until(g,()=>g.z>p.z+55,'continue after apologizing');
    assert.equal(g.bump,1);
    assert.deepEqual(sounds.filter(s=>['bump','scold','apology'].includes(s)),['bump','scold','apology']);
  }
});

test('child collisions upstairs and on the long concourse also require an apology', () => {
  const locations=new Set();
  for(const seed of [0,1,18,22,23,24]){
    const g=new Rush(seed),p=incidents(g).find(p=>p.type==='child');
    locations.add(p.part+'/'+p.dir);
    g.waves=[p];g.stage=g.next=p.part;g.z=p.z-295;
    g.setForward(true);g.setHold(true);
    until(g,()=>g.needs==='apology','guardian arrives');
    assert.equal(g.caught,p);
    assert.ok(!g.checkGate());
    const z=g.z;
    g.setForward(false);
    assert.ok(g.interact('apology'));
    until(g,()=>p.state==='gone','leave together');
    assert.equal(g.z,z);
    assert.ok(!g.caught&&!g.fall&&!g.needs);
  }
  assert.equal(locations.size,4);
});

test('waiting for the guardian does not pause the deadline', () => {
  const {g}=approach('child',1);
  g.place(180);
  until(g,()=>g.needs==='apology','guardian speaks');
  g.limit=g.t+.25;
  until(g,()=>g.outcome,'missed train');
  assert.equal(g.outcome,'lose');
  assert.equal(g.missedAction,'apology');
  assert.ok(!g.interact('apology'));
});

test('the falling case closes a previously clear path until the owner lifts it', () => {
  for (const dir of [-1, 1]) {
    const { g, p, sounds } = approach('suitcase', dir);
    const lane = p.anchor + dir * 20;
    const upright = p.half;
    assert.ok(Math.abs(lane - p.x) > upright + 14);
    g.place(lane);
    until(g, () => p.state === 'down', 'case falls');
    const fallen = p.half;
    assert.ok(fallen > upright && Math.abs(lane - p.x) < fallen);
    until(g, () => g.block === p, 'case blocks lane');
    const { z } = g;
    g.setForward(false);
    until(g, () => p.state === 'leave', 'owner lifts case');
    assert.ok(p.half < fallen);
    assert.equal(g.z, z);
    g.setForward(true);
    until(g, () => g.z > p.z, 'pass on original line');
    assert.equal(g.x, lane);
    assert.equal(sounds.filter(tag => tag === 'thud').length, 1);
  }
});

test('sprinting onto coffee causes one skid, which cannot move a released runner', () => {
  for (const dir of [-1, 1]) {
    const { g, p, sounds } = approach('coffee', dir);
    g.place(p.anchor);
    until(g, () => g.slip > 0, 'slip on coffee');
    assert.ok(p.slipped && !g.running && !g.canSprint);
    g.setForward(false);
    const { z } = g;
    until(g, () => g.slip === 0, 'recover while stationary');
    assert.equal(g.z, z);
    assert.equal(g.speed, 0);
    g.setForward(true);
    until(g, () => g.z > p.z + 24, 'pass the puddle');
    assert.equal(sounds.filter(tag => tag === 'skid').length, 1);
  }
});

test('walking through coffee and sprinting around it are both safe', () => {
  for (const dir of [-1, 1]) for (const walk of [true, false]) {
    const { g, p, sounds } = approach('coffee', dir);
    if (walk) g.place(p.anchor);
    until(g, () => p.state === 'wet', 'spill appears');
    assert.ok(g.running);
    if (walk) g.setHold(false);
    until(g, () => g.z > p.z + 24, 'clear spill');
    assert.equal(!!p.stepped, walk);
    assert.equal(g.running, !walk);
    assert.ok(!p.slipped && !g.slip && !g.bump);
    assert.ok(sounds.includes('splash') && !sounds.includes('skid'));
  }
});

test('switching from walking to sprinting while still on wet tiles causes a skid', () => {
  for (const dir of [-1, 1]) {
    const { g, p, sounds } = approach('coffee', dir);
    g.place(p.anchor);
    g.setHold(false);
    until(g, () => p.stepped, 'walk onto edge of spill');
    assert.ok(!g.slip && !p.slipped && g.z < p.z);
    g.setHold(true);
    until(g, () => g.slip > 0 || g.z > p.z + 24, 'sprint while on wet floor');
    assert.ok(g.slip > 0 && p.slipped);
    assert.equal(sounds.filter(tag => tag === 'skid').length, 1);
  }
});
