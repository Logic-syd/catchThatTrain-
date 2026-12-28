'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Rush } = require('../dist/game.js');
const dt = 1 / 120, epsilon = 1e-7;
const close = (x, y) => assert.ok(Math.abs(x - y) < epsilon, x + ' != ' + y);

// Isolate the approach, ride and landing from the random commercial street.
function approach(seed, t, z = 1230) {
  const game = new Rush(seed, () => {}, 54, 12);
  game.stage = game.next = 1;
  game.gates[0].passed = game.gates[0].entered = true;
  game.waves = [];
  game.t = t;
  game.z = z;
  game.setForward(true);
  return game;
}

function step(game) {
  const up = game.gates[1], prev = game.z;
  game.tick(dt);
  assert.ok(game.z >= prev, 'no backward snap while choosing a lane');
  for (const p of up.riders) {
    if (p.state === 'riding') {
      close(p.z - up.z, up.travel - p.start);
      assert.equal(Math.abs(p.start % 10), 0, 'rider is anchored to a tread');
    }
    const gap = p.z - game.z;
    assert.ok(Math.abs(p.x - game.x) >= 37 - epsilon || gap >= 74 - epsilon ||
              gap <= -46 + epsilon, 'passenger overlaps the runner at ' + game.z);
  }
}

function board(game, lane, switchFrom) {
  const up = game.gates[1];
  for (let i = 0; i < 720 && !game.ride; i++) {
    const target = switchFrom != null && game.z < 1576 ? switchFrom : lane;
    if (game.focus) game.place(up.xs[target]);
    step(game);
  }
  assert.equal(game.ride?.lane, lane);
}

test('a double row carries the runner at tread speed until the pair steps off', () => {
  const game = approach(501, 12.76);
  board(game, 0);
  const up = game.gates[1];
  const pair = up.riders.filter(p => p.lane === 0 && p.z < game.z + 75);
  assert.equal(pair.length, 2);
  game.setHold(true);
  step(game); // Take up the fraction of a step remaining at the entrance.
  for (let i = 0; i < 240; i++) {
    const z = game.z;
    step(game);
    close(game.z - z, 35 * dt);
    assert.equal(game.ride.walking, false);
    for (const p of pair) close(p.z - game.z, 74);
  }
  for (let i = 0; i < 60; i++) step(game);
  assert.ok(pair.every(p => p.state === 'leaving'));
  assert.ok(game.ride.walking);
  assert.equal(game.running, false);
});

test('overtaking goes alongside the passenger on the free half of the escalator', () => {
  const game = approach(501, 12.3);
  board(game, 2);
  const rider = game.gates[1].riders.find(p => p.lane === 2 && p.z < game.z + 60);
  assert.ok(rider.z > game.z);
  for (let i = 0; i < 300 && game.ride; i++) {
    step(game);
    close(rider.x - game.x, 40);
    if (game.ride) close(game.speed, 78);
  }
  assert.equal(game.stage, 2);
  assert.ok(rider.z < game.z);
});

for (const lane of [0, 2]) {
  test('release on escalator ' + lane + ' rides to the top and stops there', () => {
    const game = approach(501, 12.76);
    board(game, lane);
    game.setForward(false);
    game.setHold(true);
    for (let i = 0; i < 600; i++) {
      step(game);
      close(game.z, Math.min(1734, 1580 + (i + 1) * 35 * dt));
      assert.ok(!game.running);
    }
    assert.equal(game.stage, 2);
    assert.equal(game.speed, 0);
    game.setForward(true);
    step(game);
    assert.ok(game.z > 1734);
  });
}

test('a last-second switch does not rewind the approach', () => {
  const game = approach(0, 5 / 6, 1253);
  board(game, 0, 2);
});

test('turning then stopping just above the landing leaves space for the next rider', () => {
  const game = approach(0, 5 / 6, 1253);
  board(game, 0);
  for (let i = 0; i < 300 && game.ride; i++) step(game);
  assert.equal(game.stage, 2);
  game.setHold(true);
  game.place(310);
  for (let i = 0; i < 15; i++) step(game);
  game.setForward(false);
  const { x, z } = game;
  for (let i = 0; i < 300; i++) {
    step(game);
    close(game.x, x);
    close(game.z, z);
  }
  game.setForward(true);
  game.place(310);
  for (let i = 0; i < 120; i++) step(game);
  assert.ok(game.z > 1850 && game.x > 260);
});
