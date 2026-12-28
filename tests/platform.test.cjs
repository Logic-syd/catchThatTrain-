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
// Each gap is bounded by the current positions of two people. Sample both
// edges on every physics tick, including while a thumb changes direction.
function cabinFrame(g) {
  const before = g.z;
  g.tick(1 / 120);
  assert.ok(g.z >= before - 1e-6, 'shoulder pressure pushed the player backwards');
  if (g.braced) {
    const m = g.opening, row = m.rows[m.beat];
    assert.ok(m.beat < 2 && row.reluctant && m.committed);
    assert.ok(g.z <= row.z - 14 + 1e-6, 'caught after crossing the shoulder');
  }
  for (const {z, left, right} of g.opening.rows) {
    assert.ok(left.clearance>=42 && right.clearance>=42,'doorway clearances survive platform setup');
    if (g.z <= z - 14 || g.z >= z + 10) continue;
    assert.ok(g.x >= left.x + left.clearance - 1e-6, 'passed through left rider at ' + z);
    assert.ok(g.x <= right.x - right.clearance + 1e-6, 'passed through right rider at ' + z);
  }
}
function advance(g, frames) {
  for (let i = 0; i < frames; i++) cabinFrame(g);
}
function start(g) {
  assert.ok(g.interact('excuse'));
  g.setForward(true);
}
function crossRow(g, distance) {
  const m = g.opening, n = m.beat, row = m.rows[n];
  assert.ok(row);
  assert.equal(g.doorDir, row.side);
  assert.equal(g.doorAim, row.aim);
  // One short directional input, without repeated steering corrections.
  if (!m.committed) g.place(distance == null ? g.doorAim : 180 + distance * row.side);
  for (let i = 0; i < 300 && m.beat === n; i++) cabinFrame(g);
  assert.equal(m.beat, n + 1, 'stuck at row ' + n);
  assert.ok(g.z >= row.z + 10, 'next push requested before clearing the previous row');
  if (m.beat < 3) assert.ok(!m.committed, 'the push leaked into the next row');
}
function clearDoor(g, distance) {
  while (g.opening.beat < 3) crossRow(g, distance);
  for (let i = 0; i < 240 && g.inDoor; i++) cabinFrame(g);
  assert.ok(!g.inDoor && g.z >= 178);
  assert.equal(g.events.filter(e => e.name === 'door').length, 1);
}
function assertBlocked(g, index) {
  const m = g.opening;
  advance(g, 240);
  assert.equal(m.beat, index);
  assert.ok(g.inDoor && !m.committed && g.z <= m.rows[index].z - 14 + 1e-6);
  const stopped = g.z;
  advance(g, 60);
  assert.equal(g.z, stopped);
  assert.ok(!g.events.some(e => e.name === 'door'));
}

test('one seeded rider hesitates in either early row, never in the last gap', () => {
  const seen = new Set();
  for (let seed = 500; seed < 532; seed++) {
    const {rows} = run(seed).opening;
    const delayed = rows.filter(row => row.reluctant);
    assert.equal(delayed.length, 1);
    const row = delayed[0], n = rows.indexOf(row), p = row.reluctant;
    assert.ok(n === 0 || n === 1);
    assert.ok(p === row.left || p === row.right);
    assert.ok(n === 0 ? p.type === 'case' : ['reader', 'office'].includes(p.type));
    seen.add(n);
  }
  assert.deepEqual(seen, new Set([0, 1]));
});

// Use the first frame of actual shoulder contact as the time origin.
// The approach from the previous row and time with a lifted thumb do not
// count towards the one-second limit to get through a reluctant rider.
function shoulderRun(seed, twist, pause = false) {
  const g = run(seed), m = g.opening;
  const n = m.rows.findIndex(row => row.reluctant), row = m.rows[n];
  start(g);
  if (n === 1) crossRow(g);
  g.place(g.doorAim);
  for (let i = 0; i < 96 && !g.braced; i++) cabinFrame(g);
  assert.ok(g.braced && m.beat === n, 'shoulder never caught, seed ' + seed);
  const contact = g.z;
  if (pause) {
    g.setForward(false);
    const snapshot = () => [g.x, g.z, m.beat, row.open, row.left.x, row.right.x];
    const frozen = snapshot(), time = g.time;
    advance(g, 84);
    assert.deepEqual(snapshot(), frozen);
    assert.ok(g.time < time);
    g.setForward(true);
  }
  if (twist) g.place(180 - row.side * 48);
  let release = 0, frames = 0;
  while (m.beat === n && frames < 120) {
    cabinFrame(g);
    frames++;
    if (!release && !g.braced) release = frames;
    if (g.braced) assert.ok(g.z <= contact + 5 + 1e-6);
  }
  assert.ok(release > 0 && release <= 72, 'rider held for ' + release + ' frames');
  assert.equal(m.beat, n + 1, 'still blocked after a second, seed ' + seed);
  assert.ok(g.z >= row.z + 10);
  // No new input. A turn made under pressure must carry through exactly
  // one additional row. A held push must stop at the very next row.
  if (twist) {
    for (let i = 0; i < 120 && m.beat === n + 1; i++) cabinFrame(g);
    assert.equal(m.beat, n + 2, 'lost the buffered turn, seed ' + seed);
  }
  if (m.beat < 3) {
    advance(g, 96);
    assert.equal(m.beat, n + (twist ? 2 : 1));
    assert.ok(!m.committed && !g.speed && g.z <= m.rows[m.beat].z - 14 + 1e-6);
  }
  clearDoor(g);
  assert.equal(g.bump, 0);
  return {frames, release};
}

test('holding frees the shoulder promptly and an early twist carries into the next row', () => {
  for (let seed = 500; seed < 512; seed++) {
    const held = shoulderRun(seed, false), twist = shoulderRun(seed, true);
    assert.ok(held.release > twist.release && held.frames > twist.frames,
      'turning early did not save time, seed ' + seed);
    assert.deepEqual(shoulderRun(seed, false, true), held);
  }
});

test('a turn already queued before contact clears both rows without an extra push', () => {
  for (const seed of [500, 505]) {
    const g = run(seed), m = g.opening, n = m.rows.findIndex(row => row.reluctant);
    start(g);
    if (n === 1) crossRow(g);
    g.place(g.doorAim);
    advance(g, 12);
    assert.ok(m.committed && !g.braced);
    g.place(180 - m.rows[n].side * 48);
    for (let i = 0; i < 240 && m.beat < n + 2; i++) {
      cabinFrame(g);
      assert.ok(!g.braced);
    }
    assert.equal(m.beat, n + 2);
    assert.ok(m.rows[n].twist);
  }
});

for (const seed of [500, 505]) {
  test('the runner physically crosses three alternating gaps, seed ' + seed, () => {
    const g = run(seed), m = g.opening;
    assert.deepEqual(m.rows.map(row => row.side), [m.side, -m.side, m.side]);
    const samples = [], stages = [0];
    start(g);
    for (let i = 0; i < 900 && g.inDoor; i++) {
      const row = m.rows[m.beat];
      if (row && !m.committed) {
        assert.equal(g.doorDir, row.side);
        assert.equal(g.doorAim, row.aim);
        g.place(g.doorAim);
      }
      const progress = g.doorProgress;
      cabinFrame(g);
      assert.ok(g.doorProgress >= progress - 1e-6 && g.doorProgress <= 1);
      const next = m.rows[samples.length];
      if (next && g.z >= next.z) {
        assert.ok(g.z < next.z + 10 && (g.x - 180) * next.side > 0);
        samples.push(g.x);
      }
      if (stages.at(-1) !== m.beat) stages.push(m.beat);
    }
    assert.deepEqual(stages, [0, 1, 2, 3]);
    assert.deepEqual(g.events.filter(e => e.name === 'squeeze').map(e => [e.row, e.side]),
      [[1, m.side], [2, -m.side], [3, m.side]]);
    assert.equal(samples.length, 3);
    assert.ok((samples[0] - samples[1]) * m.side > 40);
    assert.ok((samples[2] - samples[1]) * m.side > 40);
    assert.equal(g.doorProgress, 1);
    assert.equal(g.bump, 0);
    assert.ok(!g.events.some(e=>e.name==='graze'||e.name==='contact'));
    assert.ok(!g.inDoor);
  });

  test('the shout opens a crack but the actual riders must shift for each push, seed ' + seed, () => {
    const g = run(seed), rows = g.opening.rows;
    const space = ({left, right}) => right.x - right.clearance - left.x - left.clearance;
    const initial = rows.map(space);
    assert.ok(initial.every(width => width < 0));
    g.interact('excuse');
    // At 75 ms one shoulder has begun to turn. The other is still square.
    function checkStagger(row) {
      advance(g, 9);
      const {left, right} = row;
      assert.notEqual(left.x === left.x0, right.x === right.x0);
      if (row.reluctant) assert.equal(row.reluctant.x, row.reluctant.x0);
    }
    checkStagger(rows[0]);
    advance(g, 51);
    assert.ok(space(rows[0]) > initial[0] && space(rows[0]) < 0);
    g.setForward(true);
    for (const [i, row] of rows.entries()) {
      if (i) checkStagger(row);
      advance(g, 90);
      assert.ok(space(row) < 0 && g.z <= row.z - 14);
      assert.deepEqual(rows.slice(i + 1).map(space), initial.slice(i + 1));
      const {left, right} = row, beforeLeft = left.x, beforeRight = right.x;
      crossRow(g);
      assert.ok(left.x < beforeLeft && right.x > beforeRight && space(row) > 0);
    }
    clearDoor(g);
  });

  test('the gap still needs a shout and stays available while waiting, seed ' + seed, () => {
    const g = run(seed);
    g.setForward(true);
    g.setHold(true);
    g.place(g.doorAim);
    assertBlocked(g, 0);
    assert.equal(g.needs, 'excuse');
    g.setForward(false);
    const stopped = g.z;
    assert.ok(g.interact('excuse'));
    advance(g, 420);
    assert.equal(g.z, stopped);
    assert.equal(g.interact('excuse'), false);
    assert.notEqual(g.needs, 'excuse');
    g.setForward(true);
    clearDoor(g);
  });

  test('holding one side cannot slip through the next row, seed ' + seed, () => {
    const g = run(seed);
    start(g);
    for (let n = 0; n < 2; n++) {
      const side = g.doorDir;
      crossRow(g);
      assert.equal(g.doorDir, -side);
      g.place(180 + 130 * side);
      assertBlocked(g, n + 1);
    }
    clearDoor(g);
  });

  test('neither a straight sprint nor a wrong push can bypass the first row, seed ' + seed, () => {
    for (const distance of [0, -64, -130]) {
      const g = run(seed);
      start(g);
      g.setHold(true);
      g.place(180 + distance * g.doorDir);
      assertBlocked(g, 0);
      clearDoor(g);
    }
  });

  test('lifting mid-row saves that push only and the station clock keeps running, seed ' + seed, () => {
    const g = run(seed), m = g.opening;
    start(g);
    for (let n = 0; n < 3; n++) {
      g.place(g.doorAim);
      for (let i = 0; i < 160 && !m.committed; i++) cabinFrame(g);
      assert.ok(m.committed && m.beat === n);
      advance(g, 12);
      g.setForward(false);
      const stopped = [g.x, g.z, m.rows[n].open], time = g.time;
      advance(g, 420);
      assert.ok(g.time < time);
      assert.deepEqual([g.x, g.z, m.rows[n].open], stopped);
      assert.ok(m.committed && m.beat === n);
      g.setForward(true);
      crossRow(g);
    }
    clearDoor(g);
    assert.equal(g.bump, 0);
  });

  test('clearing the sill returns steering to centre without grabbing the pack, seed ' + seed, () => {
    const g = run(seed);
    start(g);
    clearDoor(g);
    assert.equal(g.tx, 180);
    // Stop before unrelated crossing traffic on the platform.
    for (let i = 0; i < 120 && g.z < 245; i++) cabinFrame(g);
    assert.equal(g.x, 180);
    assert.equal(g.bump, 0);
    assert.equal(g.landmark, '地铁站台');
  });
}

test('short and long pushes both work without precise aiming', () => {
  for (const seed of [500, 501, 502, 504, 505, 506]) for (const aim of [25, 45, 80, 130]) {
    const g = run(seed);
    start(g);
    g.setHold(true);
    clearDoor(g, aim);
    assert.equal(g.bump, 0, 'seed ' + seed + ', aim ' + aim);
  }
});

test('both luggage carriers can weave through all rows without sprinting', () => {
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
    start(g);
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
