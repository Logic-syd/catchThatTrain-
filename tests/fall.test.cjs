'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Rush } = require('../dist/game.js');
const dt = 1 / 120;

function until(g, done, label) {
  for (let i = 0; i < 6 / dt && !done() && !g.outcome; i++) g.tick(dt);
  assert.ok(done(), label + ' at z=' + g.z);
}

// Metro trials start at the train door with the actual crowd. Isolate the
// second crossing before its cue, so the approach speed is controlled.
function approach(seed, part, sprint = true, limit = 54) {
  const sounds = [];
  const g = new Rush(seed, tag => sounds.push(tag), limit, 12);
  const p = g.waves.find(a => a.type === 'cross' && a.part === part);
  if (part === 3) {
    g.stage = g.next = 3;
    g.z = p.z - 265;
    g.waves = [p];
  }
  g.setForward(true);
  g.setHold(sprint);
  g.place(180 + p.dir * 80);
  until(g, () => p.state === 'peek', 'crossing cue');
  return { g, p, sounds };
}

for (const part of [0, 3]) {
  const where = part === 0 ? 'metro' : 'hall';
  test(where + ': a late side impact locks motion until the runner stands', () => {
    const directions = new Set();
    for (const seed of [0, 1001]) {
      const { g, p, sounds } = approach(seed, part);
      directions.add(p.dir);
      // The traveller is still outside this lane at the old 73px stop line.
      until(g, () => p.z - g.z < 65, 'pass the front edge');
      assert.ok(!p.hit && !g.fall);
      until(g, () => !!g.fall, 'hit as the traveller crosses into the lane');
      assert.equal(g.fall.dir, p.dir);
      assert.equal(g.block, p);
      assert.equal(g.speed, 0);
      assert.equal(g.running, false);
      const { x, z, t, time } = g;
      const atImpact = p.x;
      assert.deepEqual(sounds, ['wheels', 'bump']);
      for (let i = 0; g.fall && i < 3 / dt; i++) {
        assert.ok(g.locked && !g.canSprint);
        g.place(180);
        g.step(-p.dir);
        g.tick(dt);
        assert.equal(g.x, x);
        assert.equal(g.z, z);
        assert.equal(g.running, false);
        assert.equal(g.speed, 0);
      }
      assert.equal(g.fall, null);
      assert.ok(!g.locked && g.canSprint);
      assert.ok(Math.abs(g.t - t - 1.55) < dt, 'getting up takes time');
      assert.ok(Math.abs(time - g.time - (g.t - t)) < 1e-8, 'deadline keeps counting');
      assert.ok((p.x - atImpact) * p.dir > 50, 'traveller continues past the runner');
      g.tick(dt);
      assert.ok(g.running && g.z > z, 'held controls resume');
      assert.equal(g.x, x, 'no buffered swerve');
      until(g, () => g.z > p.z, 'pass the crossing');
      assert.equal(g.bump, 1);
      assert.deepEqual(sounds, ['wheels', 'bump', 'land']);
    }
    assert.deepEqual(directions, new Set([-1, 1]));
  });

  test(where + ': a short stop or steering behind the suitcase avoids a fall', () => {
    for (const seed of [0, 1001]) for (const sprint of [true, false]) for (const stop of [true, false]) {
      const { g, p, sounds } = approach(seed, part, sprint);
      g.place(180);
      until(g, () => p.age > .35, 'traveller running');
      if (stop) {
        const { z } = g;
        g.setForward(false);
        until(g, () => (p.x - g.x) * p.dir > 60, 'suitcase passes');
        assert.equal(g.z, z);
        g.setForward(true);
      } else g.place(180 - p.dir * 96);
      until(g, () => g.z > p.z + 10, 'clear the crossing');
      assert.ok(!g.fall && !p.hit);
      assert.equal(g.bump, 0);
      assert.ok(!sounds.includes('land') && !sounds.includes('bump'));
    }
  });
}

test('releasing forward after a walking collision keeps the runner still after recovery', () => {
  const { g, sounds } = approach(0, 0, false);
  until(g, () => !!g.fall, 'walking collision');
  const { x, z } = g;
  g.setForward(false);
  g.setHold(true);
  until(g, () => !g.fall, 'stand up without input');
  for (let i = 0; i < 60; i++) g.tick(dt);
  assert.deepEqual([g.x, g.z, g.speed, g.running], [x, z, 0, false]);
  assert.deepEqual(sounds, ['wheels', 'bump', 'land']);
  g.setForward(true);
  g.tick(dt);
  assert.ok(g.z > z && g.running);
});

test('the cutoff still ends the run during recovery and fires only once', () => {
  const { g, sounds } = approach(0, 0, true, 3);
  until(g, () => !!g.fall, 'collision before cutoff');
  const { z } = g;
  until(g, () => g.outcome, 'deadline');
  assert.equal(g.outcome, 'lose');
  assert.equal(g.time, 0);
  assert.ok(g.fall, 'deadline fell during the get-up sequence');
  for (let i = 0; i < 240; i++) g.tick(dt);
  assert.equal(g.z, z);
  assert.equal(g.t, 3);
  assert.deepEqual(sounds, ['wheels', 'bump', 'land', 'lose']);
});
