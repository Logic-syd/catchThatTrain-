'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const files = ['game', 'route'].map(file =>
  fs.readFileSync(require.resolve('../dist/' + file + '.js'), 'utf8'));
const { Rush, stationRoute, READER_GAP } = vm.runInNewContext(
  files.join('\n') + '\n;({ Rush, stationRoute, READER_GAP })');
const { centre, camera, heading } = stationRoute;

test('the six bends are continuous, with a straight sprint to the gates', () => {
  const end = new Rush(501).gates[3].z;
  const turns = [];
  for (let z = 0; z < end; z++) {
    const dx = centre(z + 1) - centre(z);
    if (dx && turns.at(-1) !== Math.sign(dx)) turns.push(Math.sign(dx));
    assert.ok(Math.abs(dx) < .7);
    assert.ok(Math.abs(camera(z)) <= 76, 'background crop is inside the map');
    assert.ok(Math.abs(centre(z) - camera(z)) < 14, 'runner stays in view');
    if (z >= 3650) assert.equal(heading(z), 0);
  }
  assert.deepEqual(turns, [1, -1, 1, -1, 1, -1]);
});

test('both escalators fit on screen at selection and readers line up with touch targets', () => {
  const g = new Rush(501);
  for (const gate of g.gates) {
    const offset = z => centre(gate.z) - camera(z);
    if (gate.kind === 'up') {
      for (let z = gate.z - 328; z <= gate.z; z++) {
        assert.ok(gate.xs[0] + offset(z) >= 45);
        assert.ok(gate.xs.at(-1) + offset(z) <= 360 - 45);
      }
    } else {
      assert.equal(offset(gate.z - READER_GAP), 0, gate.kind);
      if (gate.kind === 'check') assert.equal(offset(gate.z + 136), 0, 'bag');
    }
  }
});

test('a held swipe clears the carriage doors and then reaches the requested lane', () => {
  for (const target of [50, 310]) {
    const g = new Rush(501);
    g.waves = [];
    g.setForward(true);
    g.place(target);
    for (let i = 0; i < 180; i++) {
      g.tick(1 / 120);
      if (g.z < 72) assert.ok(g.x >= 112 && g.x <= 248);
    }
    assert.equal(g.x, target);
  }
});

test('a full run crosses the arcade and security before the hall and gate lookup', () => {
  const g = new Rush(501);
  g.waves = [];
  const labels = new Set();
  g.setForward(true);
  for (let i = 0; i < 120 * 54 && !g.outcome; i++) {
    labels.add(g.landmark);
    if (!g.hallStart) assert.equal(g.canCheckGate, false);
    if (g.canCheckGate) g.checkGate();
    if (g.focus && g.gate.kind === 'metro') g.place(g.gate.xs[g.gate.direct]);
    if (g.focus && g.gate.kind === 'end') g.place(g.gate.xs[g.gate.correct]);
    if (g.needs) g.interact(g.needs);
    g.setHold(g.canSprint && g.energy > 5);
    g.tick(1 / 120);
  }
  assert.equal(g.outcome, 'win');
  assert.deepEqual([...labels], ['地铁车厢', '地铁出站', '商业街', '上出发层',
    '进站安检', '取行李', '候车大厅', '虹桥长廊', '检票口']);
});
