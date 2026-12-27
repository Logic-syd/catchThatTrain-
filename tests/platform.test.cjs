'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Rush } = require('../dist/game.js');
const { Workday, Packing } = require('../dist/work.js');
const { Tourist, NightTrip } = require('../dist/tourist.js');

function run(seed, hour = 12) {
  const game = new Rush(seed, () => {}, 54, hour);
  game.crowdedRoute('full');
  return game;
}
// Check separation at every simulation step, including the automatic shoulder turn.
// A rider alongside the player is still solid after we pass their feet.
function cabinFrame(g) {
  g.tick(1 / 120);
  if (g.z > 240) return;
  for (const p of g.opening.riders) {
    if (p.clearance && g.z <= p.z + 60)
      assert.ok((p.x - g.x) * p.dir >= p.clearance - 1e-6,
        p.kind + ' clearance at ' + g.z);
  }
  for (const p of g.waves) {
    if (!p.cabin) continue;
    const gap = p.z - g.z;
    // The person making space is on the outside of the gap. The phone
    // user, central rider and far doorpost must stay on the inside.
    const side = p.role === 'yield' ? -g.opening.side : g.opening.side;
    if (gap - p.rowOffset < 73 - 1e-6 && gap > -60)
      assert.ok((g.x - p.x) * side >= p.clearance - 1e-6,
        'crossed ' + p.role + ' at ' + g.z);
  }
}
function advance(game, frames) {
  for (let i = 0; i < frames; i++) cabinFrame(game);
}
// Pass the last rider's back, but stop before independent platform traffic.
function clearDoor(g) {
  for (let i = 0; i < 540 && g.z <= 240; i++) cabinFrame(g);
  assert.ok(g.z > 240 && !g.inDoor);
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
    clearDoor(g);
    assert.equal(g.bump, 0);
    assert.equal(g.landmark, '地铁站台');
    assert.ok((luggage.x - luggage.x0) * m.side > 50);
    assert.ok((door.x - door.x0) * m.side >= 58);
  });

  test('one directional push holds through all three shoulder movements, seed ' + seed, () => {
    const g = run(seed), m = g.opening, side = 180 + m.side * 66;
    assert.ok(g.interact('excuse'));
    assert.equal(m.beat, 0);
    g.setForward(true);
    g.place(side);
    const marks = [m.beat];
    // No repeated pointermove, sprint, return swipe or second press.
    for (let i = 0; i < 480 && g.inDoor; i++) {
      assert.equal(g.doorAim, side);
      assert.equal(g.doorDir, m.side);
      const progress = g.doorProgress;
      cabinFrame(g);
      assert.ok(g.doorProgress >= progress && g.doorProgress <= 1);
      if (marks.at(-1) !== m.beat) marks.push(m.beat);
    }
    assert.deepEqual(marks, [0, 1, 2, 3]);
    assert.equal(g.doorProgress, 1);
    assert.ok(!g.inDoor && g.z >= 178);
    assert.equal(g.bump, 0);
    assert.equal(g.events.filter(e => e.name === 'door').length, 1);
  });

  test('the case still pushes back and the shoulder turns without reversing input, seed ' + seed, () => {
    const g = run(seed), m = g.opening;
    const bag = m.riders.find(p => p.kind === 'case' && p.clearance);
    g.interact('excuse');
    g.setForward(true);
    g.place(g.doorAim);
    for (let i = 0; i < 150 && !m.beat; i++) cabinFrame(g);
    assert.equal(m.beat, 1);
    const before = {bag: bag.x, x: g.x, z: g.z};
    for (let i = 0; i < 120 && m.beat === 1 && m.tuck < .65; i++) cabinFrame(g);
    assert.ok(m.tuck > 0 && m.tuck < 1);
    assert.ok((before.bag - bag.x) * m.side > 15 && (before.x - g.x) * m.side > 15);
    assert.ok(g.z < before.z + 10);
    assert.equal(g.doorDir, m.side);
    assert.equal(g.shoulderDir, -m.side);
    g.setForward(false);
    // Let the case settle against the player's now-stationary shoulder.
    cabinFrame(g);
    const paused = [g.z, g.x, m.tuck, bag.x];
    advance(g, 100);
    assert.deepEqual([g.z, g.x, m.tuck, bag.x], paused);
    g.setForward(true);
    clearDoor(g);
    assert.equal(g.bump, 0);
  });

  test('recentring on the platform keeps the pack clear without a rear grab, seed ' + seed, () => {
    const g=run(seed), middle=g.waves.find(p=>p.role==='centre');
    g.interact('excuse');g.setForward(true);
    g.place(g.doorAim);
    for(let i=0;i<400&&g.inDoor;i++)cabinFrame(g);
    assert.ok(!g.inDoor);
    assert.equal(g.tx, 180);
    for(let i=0;i<96;i++){
      g.tick(1/120);
      if(g.z<middle.z+60)assert.ok(Math.abs(g.x-middle.x)>=middle.clearance-1e-6);
      assert.equal(g.bump,0);
    }
    assert.equal(g.x,180);
  });

  test('releasing, waiting and resuming never need a second directional push, seed ' + seed, () => {
    for (const phase of ['push', 'tuck', 'drive']) {
      const g = run(seed), m = g.opening;
      assert.ok(g.interact('excuse'));
      g.setForward(true);
      g.place(180 + m.side * 130);
      for (let i = 0; i < 480 && m[phase] < .25; i++) cabinFrame(g);
      assert.ok(m.committed && m[phase] >= .25 && m[phase] < 1);
      const progress = () => [g.z, m.beat, m.push, m.tuck, m.drive, g.doorProgress];
      g.setForward(false);
      const stopped = progress();
      advance(g, 420);
      assert.deepEqual(progress(), stopped);
      assert.ok(m.committed && !g.events.some(e => e.name === 'door'));
      g.setForward(true);
      clearDoor(g);
      assert.equal(g.bump, 0);
      assert.equal(g.events.filter(e => e.name === 'door').length, 1);
    }
  });

  test('a resting thumb can wait for the cue without hitting anyone, seed ' + seed, () => {
    const g = run(seed);
    g.interact('excuse');
    g.setForward(true);
    g.place(180);
    advance(g, 420);
    assert.ok(g.inDoor && !g.bump && !g.opening.committed && !g.speed);
    g.place(g.doorAim);
    clearDoor(g);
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

  test('one shout keeps the gap open even if the player takes time to start, seed ' + seed, () => {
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
    assert.equal(m.space, 1);
    assert.ok(!m.committed);
    assert.notEqual(g.needs, 'excuse');
    assert.equal(g.interact('excuse'), false);
    g.setForward(true);
    g.place(g.doorAim);
    advance(g, 75);
    assert.ok(g.z > z && g.inDoor);
    g.setForward(false);
    advance(g, 420);
    assert.equal(m.space, 1);
    g.setForward(true);
    clearDoor(g);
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
    assert.ok(!g.opening.committed);
    g.place(g.doorAim);
    clearDoor(g);
    assert.equal(g.bump, 1);
  });
}

test('short and full swipes clear the last shoulder without precise aiming', () => {
  for (const seed of [500,501,502,504,505,506]) for (const aim of [25,51,66,81,130]) {
    const g = run(seed);
    g.interact('excuse');
    g.setForward(true);
    g.setHold(true);
    g.place(180 + g.opening.side * aim);
    clearDoor(g);
    assert.equal(g.bump, 0, 'seed ' + seed + ', aim ' + aim);
  }
});

test('luggage carriers can hold the initial push all the way through without sprinting', () => {
  for (const seed of [500, 505]) for (const role of ['worker', 'tourist']) {
    const g = run(seed);
    if (role === 'worker') {
      const pack = new Packing(g.city);
      [true, false, true].forEach((value, i) => pack.choose(i, value));
      new Workday(g, pack);
    } else {
      const trip = new NightTrip(g.city);
      trip.act('watch');
      trip.tick(2.2);
      trip.act('shutter');
      assert.ok(trip.ready);
      new Tourist(g, trip);
    }
    g.interact('excuse');
    g.setForward(true);
    g.place(g.doorAim);
    clearDoor(g);
    assert.equal(g.bump, 0, role + ' failed to leave carriage, seed ' + seed);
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
