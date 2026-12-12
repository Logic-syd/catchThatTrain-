'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Rush } = require('../dist/game.js');
const dt = 1 / 120;
function tick(game, n) {
  for (let i = 0; i < n; i++) game.tick(dt);
}
function until(game, ready) {
  for (let i = 0; i < 8 * 120 && !ready() && !game.outcome; i++) game.tick(dt);
  assert.ok(ready(), 'condition not reached at ' + game.z);
}
function approach(part, side = false, seed = 0) {
  const sounds = [];
  const game = new Rush(seed, tag => sounds.push(tag), 54, 12);
  const family = game.waves.find(w => w.type === 'family' && w.part === part);
  game.waves = game.waves.filter(w => w.part === part && w.z >= family.z);
  game.stage = game.next = part;
  game.z = family.z - 216;
  game.x = game.tx = side ? 180 - family.dir * 100 : 180;
  game.setForward(true);
  game.setHold(true);
  return { game, family, sounds };
}

for (const part of [2, 3]) {
  test('direct contact on stage ' + part + ' requires an explicit apology', () => {
    const { game: g, family: p, sounds } = approach(part);
    assert.ok(!g.interact('apology'));
    until(g, () => !!g.caught);
    const { x, z, t } = g, { x: px, z: pz } = p;
    assert.equal(g.caught, p);
    assert.ok(!g.canCheckGate && !g.checkGate());
    assert.ok(g.locked && !g.running && !g.canSprint);
    assert.equal(g.speed, 0);
    g.place(310);
    g.step(-1);
    tick(g, 600);
    assert.deepEqual([g.x, g.z, p.x, p.z], [x, z, px, pz]);
    assert.ok(g.t > t + 4.99);
    assert.equal(g.needs, 'apology');
    for (const other of ['metro', 'check', 'bag', 'end']) assert.ok(!g.interact(other));
    assert.ok(g.interact('apology'));
    assert.ok(!g.interact('apology'));
    tick(g, 36);
    assert.ok(!g.needs && g.locked && g.z === z);
    until(g, () => !g.caught);
    assert.ok(!g.gate.ready && !g.locked && !g.block);
    until(g, () => g.z > p.z + 60);
    assert.equal(g.bump, 1);
    assert.equal(sounds.filter(s => s === 'apology').length, 1);
    assert.equal(sounds.filter(s => s === 'bump').length, 1);
    if (part === 3) assert.ok(g.checkGate());
  });

  test('cutting back into the linked row on stage ' + part + ' catches even after passing its front', () => {
    for (const seed of [0, 2]) {
      const { game: g, family: p } = approach(part, true, seed);
      until(g, () => p.z - g.z < 62);
      assert.ok(!g.caught && p.hands === 1);
      g.place(180);
      until(g, () => g.needs === 'apology');
      assert.ok(g.caught && g.z < p.z && !p.met);
      g.setForward(false);
      const { x, z } = g;
      assert.ok(g.interact('apology'));
      tick(g, 240);
      assert.ok(!g.caught && p.met);
      assert.deepEqual([g.x, g.z], [x, z]);
      g.setForward(true);
      tick(g, 10);
      assert.ok(g.z > z);
    }
  });

  test('a clean pass on stage ' + part + ' leaves room before steering back over the row', () => {
    const { game: g, family: p } = approach(part, true);
    until(g, () => g.z >= p.z);
    g.place(180);
    for (let i = 0; i < 90; i++) {
      g.tick(dt);
      if (g.z - p.z < 48) assert.ok(Math.abs(g.x - p.x) >= p.half + 17 - 1e-8);
      assert.ok(!g.caught && !p.hit);
    }
    assert.equal(g.x, 180);
  });
}

test('waiting for an apology can miss the train, and a late tap is ignored', () => {
  const { game: g } = approach(3);
  until(g, () => g.needs === 'apology');
  g.limit = g.t + .5;
  tick(g, 60);
  assert.equal(g.outcome, 'lose');
  assert.equal(g.missedAction, 'apology');
  assert.ok(!g.needs && !g.interact('apology'));
});
