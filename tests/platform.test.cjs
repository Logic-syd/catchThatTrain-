'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Rush } = require('../dist/game.js');

function run(seed, hour = 12) {
  const game = new Rush(seed, () => {}, 54, hour);
  game.crowdedRoute('full');
  return game;
}
function advance(game, frames) {
  for (let i = 0; i < frames; i++) game.tick(1 / 120);
}

for (const seed of [500, 505]) {
  test('the shout opens the door first, then steering shifts the closer suitcase, seed ' + seed, () => {
    const g = run(seed), m = g.opening;
    const luggage = m.riders.find(p => p.kind === 'case' && p.clearance);
    const near = m.riders.find(p => p.kind === 'bag' && p.clearance);
    const door = g.waves.find(p => p.role === 'yield');
    assert.ok(g.interact('excuse'));
    advance(g, 65);
    assert.ok((door.x - door.x0) * m.side > 50);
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
    g.place(180 + m.side * 64);
    for (let i = 0; i < 380 && g.inDoor; i++) {
      g.tick(1 / 120);
      for (const p of m.riders) {
        if (p.clearance && g.z <= p.z + 60)
          assert.ok((p.x - g.x) * p.dir >= p.clearance - 1e-6);
      }
    }
    assert.equal(g.bump, 0);
    assert.equal(g.landmark, '地铁站台');
    assert.ok((luggage.x - luggage.x0) * m.side > 50);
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
    g.place(180 + m.side * 64);
    advance(g, 75);
    assert.ok(g.z > z && g.inDoor);
    g.setForward(false);
    advance(g, 420);
    assert.equal(m.space, 1);
    g.setForward(true);
    advance(g, 184);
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
    g.place(180 + g.opening.side * 64);
    advance(g, 218);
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
    g.place(180 + g.opening.side * aim);
    advance(g, 287);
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
