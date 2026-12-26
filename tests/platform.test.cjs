'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Rush } = require('../dist/game.js');

function run(seed, hour = 12) {
  const game = new Rush(seed, () => {}, 54, hour);
  game.crowdedRoute('full');
  return game;
}
// Check separation at every simulation step, including the return swipe.
// A rider alongside the player is still solid after we pass their feet.
function cabinFrame(g) {
  g.tick(1 / 120);
  if (!g.inDoor) return;
  for (const p of g.opening.riders) {
    if (p.clearance && g.z <= p.z + 60)
      assert.ok((p.x - g.x) * p.dir >= p.clearance - 1e-6,
        p.kind + ' clearance at ' + g.z);
  }
  const phone = g.waves.find(p => p.role === 'aisle');
  const gap = phone.z - g.z;
  if (gap - phone.rowOffset < 73 - 1e-6 && gap > -60)
    assert.ok((g.x - phone.x) * g.opening.side >= phone.clearance - 1e-6,
      'crossed the phone user at ' + g.z);
}
function advance(game, frames) {
  for (let i = 0; i < frames; i++) cabinFrame(game);
}
function followMarker(g, frames) {
  for (let i = 0; i < frames; i++) {
    if (g.inDoor) g.place(g.doorAim);
    cabinFrame(g);
  }
}

for (const seed of [500, 505]) {
  test('the shout opens the door first, then steering shifts the closer suitcase, seed ' + seed, () => {
    const g = run(seed), m = g.opening;
    const luggage = m.riders.find(p => p.kind === 'case' && p.clearance);
    const near = m.riders.find(p => p.kind === 'bag' && p.clearance);
    const door = g.waves.find(p => p.role === 'yield');
    assert.ok(g.interact('excuse'));
    advance(g, 65);
    assert.equal((door.x - door.x0) * m.side, 20);
    assert.equal(near.x, near.x0);
    assert.equal(luggage.x, luggage.x0);
    g.setForward(true);
    g.place(180 + m.side * 130);
    advance(g, 15);
    assert.ok(near.step > luggage.step && luggage.step > 0);
    assert.ok(Math.abs(g.x - 180) < 30);
    const partial = m.push;
    g.setForward(false);
    advance(g, 24);
    assert.equal(m.push, partial);
    g.setForward(true);
    followMarker(g, 380);
    assert.equal(g.bump, 0);
    assert.equal(g.landmark, '地铁站台');
    assert.ok((luggage.x - luggage.x0) * m.side > 50);
    assert.ok((door.x - door.x0) * m.side >= 58);
  });

  test('one held finger steers out, in and out again, seed ' + seed, () => {
    const g = run(seed), m = g.opening, side = 180 + m.side * 66;
    assert.ok(g.interact('excuse'));
    assert.equal(m.beat, 0);
    assert.equal(g.doorAim, side);
    g.setForward(true);
    const marks = [m.beat];
    // Single finger, 60 move events/s. It takes half a second to slide
    // between centre and the green mark. Never lift or press sprint.
    let thumb = 180;
    for (let i = 0; i < 600 && g.inDoor; i++) {
      const expected = m.beat === 1 ? 180 : side;
      assert.equal(g.doorAim, expected);
      if (i % 2 === 0) {
        thumb += Math.max(-2, Math.min(2, expected - thumb));
        g.place(thumb);
      }
      cabinFrame(g);
      if (marks.at(-1) !== m.beat) marks.push(m.beat);
    }
    assert.deepEqual(marks, [0, 1, 2, 3]);
    assert.ok(!g.inDoor && g.z >= 178);
    assert.equal(g.bump, 0);
    assert.equal(g.events.filter(e => e.name === 'door').length, 1);
  });

  test('the case pushes back, but the shoulder only turns on input, seed ' + seed, () => {
    const g=run(seed),m=g.opening,bag=m.riders.find(p=>p.kind==='case'&&p.clearance);
    g.interact('excuse');g.setForward(true);g.place(g.doorAim);
    for(let i=0;i<120&&!m.beat;i++)cabinFrame(g);
    assert.equal(m.beat,1);
    const before={bag:bag.x,x:g.x,z:g.z};
    for(let i=0;i<32;i++)cabinFrame(g);
    assert.ok((before.bag-bag.x)*m.side>15&&(before.x-g.x)*m.side>15);
    assert.equal(g.z,before.z);
    assert.equal(g.doorDir,-m.side);
    assert.equal(g.shoulderDir,m.side);
    g.place(g.doorAim);cabinFrame(g);
    assert.equal(g.shoulderDir,-m.side);
    g.setForward(false);
    const paused=[g.z,g.x,m.tuck,bag.x];
    advance(g,100);
    assert.deepEqual([g.z,g.x,m.tuck,bag.x],paused);
    g.setForward(true);followMarker(g,360);
    assert(!g.inDoor&&!g.bump);
  });

  test('recentring on the platform keeps the pack clear without a rear grab, seed ' + seed, () => {
    const g=run(seed), middle=g.waves.find(p=>p.role==='centre');
    g.interact('excuse');g.setForward(true);
    for(let i=0;i<400&&g.inDoor;i++)followMarker(g,1);
    assert.ok(!g.inDoor);
    g.place(180);
    for(let i=0;i<96;i++){
      g.tick(1/120);
      if(g.z<middle.z+60)assert.ok(Math.abs(g.x-middle.x)>=middle.clearance-1e-6);
      assert.equal(g.bump,0);
    }
    assert.equal(g.x,180);
  });

  test('holding one edge stalls, a full return swipe also needs a second push, seed ' + seed, () => {
    const g = run(seed), m = g.opening;
    assert.ok(g.interact('excuse'));
    g.setForward(true);
    g.place(180 + m.side * 130);
    advance(g, 300);
    assert.equal(m.beat, 1);
    assert.equal(g.doorAim, 180);
    assert.ok(g.inDoor && Math.abs(g.z - 36) < 1 && g.speed === 0);
    assert.equal(g.bump, 0);
    g.place(180 - m.side * 130);
    advance(g, 240);
    assert.equal(m.beat, 2);
    assert.equal(g.doorAim, 180 + m.side * 66);
    assert.ok(g.inDoor && Math.abs(g.z - 70) < 1 && g.speed === 0);
    assert.equal(g.bump, 0);
    assert.ok(!g.events.some(e => e.name === 'door'));
    const stopped = g.z;
    g.setForward(false);
    followMarker(g, 120);
    assert.equal(g.z, stopped);
    assert.equal(m.beat, 2);
    g.setForward(true);
    followMarker(g, 240);
    assert.ok(!g.inDoor);
    assert.equal(g.bump, 0);
  });

  test('a held sprint straight ahead cannot displace the riders, seed ' + seed, () => {
    const g = run(seed);
    g.interact('excuse');
    g.setForward(true);
    g.setHold(true);
    advance(g, 280);
    assert.equal(g.opening.push, 0);
    assert.equal(g.block.role, 'aisle');
    assert.equal(g.bump, 1);
    assert.ok(g.inDoor && g.speed === 0);
    assert.equal(g.events.filter(e => e.name === 'door').length, 0);
  });

  test('the crowd stays put until asked and closes only an unused gap, seed ' + seed, () => {
    const g = run(seed), m = g.opening;
    g.place(180 + m.side * 64);
    g.setForward(true);
    g.setHold(true);
    advance(g, 240);
    assert.ok(g.inDoor && g.speed === 0);
    assert.equal(g.needs, 'excuse');
    assert.equal(g.interact('metro'), false);
    g.setForward(false);
    const z = g.z;
    assert.ok(g.interact('excuse'));
    assert.equal(g.interact('excuse'), false);
    advance(g, 60);
    assert.equal(m.space, 1);
    advance(g, 360);
    assert.equal(g.z, z);
    assert.equal(m.space, 0);
    assert.equal(g.needs, 'excuse');
    assert.ok(g.interact('excuse'));
    g.setForward(true);
    followMarker(g, 75);
    assert.ok(g.z > z && g.inDoor);
    g.setForward(false);
    advance(g, 420);
    assert.equal(m.space, 1);
    g.setForward(true);
    followMarker(g, 240);
    assert.ok(!g.inDoor && g.z > 178);
    assert.equal(g.events.filter(e => e.name === 'door').length, 1);
  });

  test('the wrong edge blocks a sprint but steering across the doorway frees the runner, seed ' + seed, () => {
    const g = run(seed);
    g.interact('excuse');
    g.setForward(true);
    g.setHold(true);
    g.place(180 - g.opening.side * 64);
    advance(g, 240);
    assert.ok(g.inDoor && g.block && g.opening.tugged);
    assert.equal(g.bump, 1);
    followMarker(g, 300);
    assert.ok(!g.inDoor && g.z > 180);
    assert.equal(g.bump, 1);
  });
}

test('both edges of the green marker and a full swipe clear the last shoulder', () => {
  for (const seed of [500,501,502,504,505,506]) for (const aim of [51,66,81,130]) {
    const g = run(seed);
    g.interact('excuse');
    g.setForward(true);
    g.setHold(true);
    for (let i = 0; i < 360; i++) {
      g.place(g.opening.beat === 1 ? 180 : 180 + g.opening.side * aim);
      cabinFrame(g);
    }
    assert.ok(g.z > 240 && g.bump === 0, 'seed ' + seed + ', aim ' + aim);
  }
});

test('the first stairs take effort, stop on release and lead to the queue choice', () => {
  const g = run(520), traveller = g.waves.find(p => p.role === 'climb');
  g.z = 396;
  g.x = g.tx = 180 - g.opening.stairSide * 88;
  g.setForward(true);
  advance(g, 24);
  assert.ok(g.climbing && g.speed < 84 && g.speed > 0);
  const z = g.z, front = traveller.z;
  g.setForward(false);
  advance(g, 60);
  assert.equal(g.z, z);
  assert.ok(traveller.z > front);
  g.setForward(true);
  g.setHold(true);
  advance(g, 144);
  assert.ok(g.focus && !g.climbing && g.energy < 100);
  assert.ok(g.events.some(e => e.name === 'landing'));
  assert.equal(g.gate.exits.filter(e => !e.closed).length, 3);
  const morning = run(520, 7);
  assert.equal(morning.gate.exits.filter(e => !e.closed).length, 1);
});

function throughGate(seed, lane) {
  const g = run(seed), gate = g.gate;
  g.z = gate.z - 74;
  gate.active = true;
  g.x = g.tx = gate.xs[lane];
  g.lane = lane;
  gate.qs[lane].remaining = [];
  assert.equal(g.chooseDirection(1), false);
  assert.ok(g.interact('metro'));
  assert.equal(g.link, null);
  g.setForward(true);
  advance(g, 150);
  assert.ok(g.fork && gate.passed);
  assert.equal(gate.chosen, lane);
  return g;
}

test('every gate reaches the same live fork and only a deliberate direction selects the exit', () => {
  for (const seed of [507, 520]) for (const lane of [0, 1, 2]) {
    const g = throughGate(seed, lane), { direct } = g.fork;
    const { z, x, time } = g;
    g.place(310);
    g.setHold(true);
    advance(g, 120);
    assert.ok(g.time < time && g.fork && !g.running);
    assert.equal(g.z, z);
    assert.equal(g.x, x);
    assert.equal(g.forkSpot(direct, 470).name, '铁路出发');
    assert.equal(g.chooseDirection(0), false);
    g.setForward(false);
    assert.ok(g.chooseDirection(direct));
    assert.equal(g.chooseDirection(-direct), false);
    advance(g, 120);
    assert.equal(g.turn.progress, 0);
    g.setForward(true);
    advance(g, 120);
    assert.ok(!g.turn && !g.detouring && g.z > z);
  }
});

test('airport and bus detours cost real distance and require steering around the barrier', () => {
  const destinations = new Set();
  for (const seed of [500, 505]) {
    const g = throughGate(seed, 1), { direct, other } = g.fork;
    const { z, left } = g;
    destinations.add(other);
    assert.ok(g.chooseDirection(-direct));
    assert.equal(g.link.name, other);
    assert.equal(g.left - left, other === '公交枢纽' ? 28 : 36);
    advance(g, 480);
    assert.equal(g.block, g.link);
    assert.equal(g.z, z);
    assert.ok(g.link.travelled < g.link.post);
    g.place(180 + 96 * g.link.side);
    advance(g, 510);
    assert.ok(!g.detouring && g.z > z);
  }
  assert.deepEqual(destinations, new Set(['虹桥机场', '公交枢纽']));
});
