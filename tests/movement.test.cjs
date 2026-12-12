'use strict';
// Run with node --test tests/movement.test.cjs. Only the public controls drive the simulation.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Rush } = require('../dist/game.js');
const hz = 120, dt = 1 / hz;
const game = (seed = 501, limit = 130) => new Rush(seed, () => {}, limit);

function tick(g, seconds) {
  for (let i = 0; i < Math.round(seconds * hz); i++) g.tick(dt);
}
function freeze(g, seconds, where) {
  g.setForward(false);
  const { z, t } = g;
  for (let i = 0; i < Math.round(seconds * hz); i++) {
    g.tick(dt);
    assert.equal(g.z, z, where + ' advanced on frame ' + i);
    assert.equal(g.running, false, where + ' still sprinting');
    assert.equal(g.speed, 0, where + ' retained speed');
  }
  assert.ok(Math.abs(g.t - t - seconds) < 1e-8, where + ' clock stopped');
}

function guide(g, upstairs) {
  if (g.focus) {
    const gate = g.gate;
    const lane = gate.kind === 'up' && upstairs === 'stairs' ? 1 :
      gate.kind === 'up' && upstairs === 'slow' ? 2 - gate.fast :
      gate.correct ?? gate.fast ?? gate.qs.reduce((best, q, i) => q.end < gate.qs[best].end ? i : best, 0);
    g.place(gate.xs[lane]);
  } else if (!g.locked) {
    const near = g.waves.filter(a => !a.met && a.z - g.z < 141);
    if (g.block || near.some(a => Math.abs(a.x - g.x) < a.half + 20)) {
      const cost = x => near.reduce((sum, p) => sum + Math.max(0, p.half + 37 - Math.abs(x - p.x)), 0) * 10 + Math.abs(x - g.x);
      g.place([65, 102, 141, 180, 216, 260, 295].sort((a,b) => cost(a) - cost(b))[0]);
    }
  }
  const action = g.needs ? !g.actionNeed : !g.focus && !g.block && g.energy > 5;
  g.setHold(action);
}

// Stop on the first frame of the requested state. Simulated inputs update
// about ten times per second while the engine ticks at the display loop rate.
function drive(g, until = () => false, upstairs = 'fast') {
  g.setForward(true);
  for (let i = 0; !g.outcome && !until(g); i++) {
    assert.ok(i < (g.limit + 1) * hz, 'simulation failed to terminate');
    if (i % 12 === 0) guide(g, upstairs);
    g.tick(dt);
  }
  return g;
}
function seek(g, predicate, where, path) {
  drive(g, predicate, path);
  assert.ok(!g.outcome && predicate(g), where + ' not reached, z=' + g.z);
}
function passed(g) {
  assert.equal(g.outcome, 'win', 'seed ' + g.seed + ' at z=' + g.z);
  assert.deepEqual(g.events.map(e => e.name), ['metro', 'up', 'check', 'bag', 'end']);
  assert.equal(g.events.at(-1).lane, g.gates.at(-1).correct);
  assert.ok(g.time >= 0);
}

test('new run stands still; sprint alone does nothing; release stops even with sprint held', () => {
  const g = game();
  tick(g, .5);
  assert.equal(g.z, 0);
  assert.ok(g.t > 0);
  g.setHold(true);
  tick(g, .5);
  assert.equal(g.z, 0);
  assert.equal(g.energy, 100);
  assert.equal(g.running, false);
  g.setHold(false);
  g.setForward(true);
  tick(g, .2);
  assert.ok(g.z > 0 && !g.running);
  const walk = g.z;
  g.setHold(true);
  tick(g, .2);
  assert.ok(g.z - walk > walk && g.running);
  const energy = g.energy;
  assert.ok(energy < 100);
  freeze(g, .25, 'release while sprinting');
  assert.ok(g.energy > energy, 'rest recovers energy');
  g.setHold(false);
  const z = g.z;
  g.setForward(true);
  tick(g, .1);
  assert.ok(g.z > z && !g.running);
});

test('idle timeout and terminal state are independent of button state', () => {
  const g = game(7, 45);
  g.setHold(true);
  tick(g, 45.1);
  assert.equal(g.outcome, 'lose');
  assert.equal(g.time, 0);
  assert.equal(g.z, 0);
  g.setForward(true);
  tick(g, 1);
  assert.equal(g.z, 0);
  assert.equal(g.t, 45);
});

test('release cancels leftover steering; stationary obstacles do not penalize the player', () => {
  const g = game();
  g.setForward(true);
  g.place(300);
  tick(g, .1);
  const x = g.x;
  assert.ok(x > 180 && x < 300);
  freeze(g, .5, 'mid-turn release');
  assert.equal(g.x, x);
  const h = game();
  h.setForward(true);
  tick(h, 2);
  assert.ok(h.block);
  const { passes, bump, stuck } = h;
  freeze(h, .5, 'blocked by phone passenger');
  assert.deepEqual([h.passes, h.bump, h.stuck], [passes, bump, stuck]);
});

test('holding sprint into metro needs a fresh action; codes, ID and bag work without advancing', () => {
  const g = game();
  seek(g, r => r.needs === 'metro', 'metro gate');
  assert.equal(g.actionNeed, true, 'carried sprint should not prepare a code');
  freeze(g, .6, 'unreleased sprint at metro');
  assert.equal(g.gate.ready, false);
  assert.equal(g.actionFill, 0);
  for (const kind of ['metro', 'check', 'bag', 'end']) {
    seek(g, r => r.needs === kind, kind);
    g.setHold(false);
    freeze(g, .1, kind + ' before action');
    g.setHold(true);
    freeze(g, .2, kind + ' partial action');
    assert.ok(g.actionFill > 0 && g.needs === kind, kind + ' should require sustained input');
    freeze(g, .5, kind + ' complete action');
    assert.ok(!g.needs);
    if (kind === 'bag') {
      assert.equal(g.belt, false);
      assert.equal(g.stage, 3);
    } else {
      assert.equal(g.gate.ready, true);
      assert.equal(g.gate.entered, false);
    }
    g.setHold(false);
    freeze(g, .2, kind + ' ready');
    if (kind === 'metro' || kind === 'check') {
      const age = g.gate.age;
      freeze(g, .5, kind + ' queue');
      assert.ok(g.gate.age > age, 'queue should keep moving');
    }
    if (kind === 'check') {
      seek(g, r => !!r.ride?.belt, 'security conveyor');
      tick(g, .15);
      freeze(g, .5, 'security conveyor');
      g.setHold(true);
      freeze(g, .5, 'security conveyor + sprint');
    }
  }
  passed(drive(g));
});

for (const path of ['stairs', 'fast', 'slow']) {
  test('release and resume on ' + path + ', then finish', () => {
    const g = game();
    seek(g, r => r.ride && !r.ride.belt, path, path);
    assert.equal(g.ride.stairs, path === 'stairs');
    assert.equal(g.ride.fast, path === 'fast');
    g.setHold(false);
    const start = g.z;
    tick(g, .2);
    const walk = g.z - start;
    assert.ok(walk > 0);
    freeze(g, .5, path);
    g.setHold(true);
    freeze(g, .5, path + ' with only sprint');
    const before = g.z, energy = g.energy;
    g.setForward(true);
    tick(g, .2);
    if (path === 'stairs') {
      assert.ok(g.running && g.energy < energy);
      assert.ok(g.z - before > walk);
    } else {
      assert.ok(!g.running && g.energy >= energy);
      assert.ok(Math.abs(g.z - before - walk) < 1e-8);
    }
    passed(drive(g));
  });
}

test('no passage without action; wrong final gate cannot win by waiting', () => {
  const g = game();
  seek(g, r => r.needs === 'metro', 'metro');
  g.setHold(false);
  tick(g, 8);
  assert.ok(g.gate.kind === 'metro' && !g.gate.entered);
  assert.equal(g.needs, 'metro');
  seek(g, r => r.needs === 'end', '12A');
  const end = g.gate;
  g.place(end.xs[1 - end.correct]);
  g.setHold(false);
  g.setHold(true);
  tick(g, 5);
  assert.ok(end.ready && !end.entered && !g.outcome);
  g.setForward(false);
  g.place(end.xs[end.correct]);
  freeze(g, 1, 'aligned final gate');
  assert.equal(g.outcome, null);
  passed(drive(g));
  const { z, t } = g;
  tick(g, 2);
  assert.equal(g.z, z);
  assert.equal(g.t, t);
});

test('exhaustion during a hall sprint and recovery while standing still', () => {
  const g = game();
  seek(g, r => r.stage === 3, 'hall');
  for (let i = 0; i < hz * 12 && !g.exhaust && !g.focus; i++) {
    if (i % 12 === 0) guide(g);
    g.setHold(true);
    g.tick(dt);
  }
  assert.ok(g.exhaust && g.energy < .001);
  freeze(g, 1, 'exhausted');
  assert.ok(g.exhaust && g.energy > 0);
  freeze(g, 2, 'recovered with sprint held');
  assert.ok(!g.exhaust && g.energy >= 32);
  passed(drive(g));
});

test('seven idle seconds change the result of the same route at 45s vs 54s', () => {
  const standard = new Rush(501), tight = game(501, 45);
  for (const g of [standard, tight]) {
    freeze(g, 7, 'delayed start');
    drive(g);
  }
  passed(standard);
  assert.ok(standard.t > tight.limit);
  assert.equal(tight.outcome, 'lose');
  assert.equal(tight.time, 0);
});

test('seeded complete runs in normal and tight modes', t => {
  const normal = new Rush(501).limit;
  assert.ok(normal > 45);
  for (const limit of [normal, 45]) {
    const times = [];
    for (let seed = 501; seed <= 532; seed++) {
      const g = drive(game(seed, limit));
      if (g.outcome === 'win') {
        passed(g);
        times.push(g.t);
      } else {
        assert.equal(g.outcome, 'lose');
        assert.equal(g.time, 0);
      }
    }
    assert.equal(times.length, 32, 'reference route regression in ' + limit + 's mode');
    t.diagnostic(limit + 's: ' + times.length + '/32 wins, successful runs ' +
      Math.min(...times).toFixed(2) + '–' + Math.max(...times).toFixed(2) + 's');
  }
});
