'use strict';
// Run with node --test tests/*.test.cjs. Use the same geometry the renderer
// supplies to the HTML button, without depending on a specific browser.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Rush } = require('../dist/game.js');
const { hotspot } = vm.runInNewContext(fs.readFileSync(require.resolve('../dist/render.js'), 'utf8') + '\nart');

test('the apology button sits below the runner, even at either edge on a small phone', () => {
  for (const height of [383, 468, 591]) {
    for (const x of [50, 180, 310]) {
      const spot = hotspot({ x, needs: 'apology' }, height);
      assert.equal(spot.kind, 'apology');
      assert.equal(spot.name, '对不起！');
      assert.ok(spot.left >= 0 && spot.left + spot.w <= 360);
      assert.ok(spot.top > height - 85 && spot.top + spot.h <= height);
      assert.ok(x > spot.left && x < spot.left + spot.w);
      assert.ok(spot.h >= 54);
    }
  }
});

function approach(kind, lane, full = false) {
  const g = new Rush(501);
  if (full) g.crowdedRoute('full');
  g.next = kind === 'metro' ? 0 : kind === 'end' ? 3 : 2;
  const gate = g.gate;
  g.stage = g.next;
  g.z = gate.z - 140;
  g.waves = [];
  if (gate.qs) gate.qs.forEach(q => { q.remaining = [] });
  if (kind === 'end') gate.correct = lane;
  g.x = g.tx = gate.xs[lane];
  g.setForward(true);
  return g;
}

function reach(kind, lane) {
  const g = approach(kind, lane);
  if (kind === 'end') assert.equal(g.checkGate(), true);
  for (let i = 0; i < 540 && g.needs !== kind; ++i) {
    if (g.needs === 'check' && kind === 'bag') g.interact('check');
    g.tick(1 / 120);
  }
  assert.equal(g.needs, kind);
  return g;
}

for (const kind of ['metro', 'check']) {
  test(kind + ': turning just before a longer queue lands behind its last passenger', () => {
    const g = approach(kind, 0), gate = g.gate;
    const line = gate.qs[1];
    line.remaining = line.people.slice(0, 2);
    const tail = gate.z - 74 - 2 * 32;
    g.z = tail - 2;
    g.tick(1 / 120);
    g.place(gate.xs[1]);
    for (let frame = 0; frame < 70; frame++) {
      const before = g.z;
      g.tick(1 / 120);
      assert.ok(g.z >= before && g.z <= gate.z - 74 - line.tail);
      assert.equal(g.needs, '');
    }
    assert.equal(g.x, gate.xs[1]);
    assert.equal(g.interact(kind), false);
    g.place(gate.xs[0]);
    for (let i = 0; i < 160 && !g.needs; i++) g.tick(1 / 120);
    assert.equal(g.needs, kind);
    assert.equal(g.lane, 0);
  });
}

test('a swipe across a busy middle gate keeps the original lane scannable', () => {
  for (const lane of [0, 2]) {
    const g = approach('metro', lane, true), gate = g.gate;
    gate.qs[1].remaining = gate.qs[1].people.slice();
    for (let i = 0; i < 80; i++) g.tick(1 / 120);
    assert.equal(g.needs, 'metro');
    const { z, wait } = g;
    g.place(gate.xs[2 - lane]);
    for (let i = 0; i < 55; i++) g.tick(1 / 120);
    assert.ok(gate.qs[1].remaining.length);
    assert.deepEqual([g.x, g.z, g.wait], [gate.xs[lane], z, wait]);
    assert.equal(g.interact('metro'), true);
    assert.equal(g.interact('metro'), false);
    for (let i = 0; i < 90; i++) g.tick(1 / 120);
    assert.equal(gate.chosen, lane);
  }
});

test('guessing the correct lane cannot bypass the lookup, which still works at the reader', () => {
  for (const lane of [0, 1]) {
    const g = approach('end', lane);
    const gate = g.gate;
    for (let i = 0; i < 240; i++) g.tick(1 / 120);
    assert.equal(g.stage, 4);
    assert.equal(g.ticketGate, '');
    assert.equal(g.lane, gate.correct);
    const { z, x, time } = g;
    for (let i = 0; i < 120; i++) g.tick(1 / 120);
    assert.equal(g.z, z, 'held forward cannot walk through');
    assert.ok(g.time < time, 'the deadline still approaches');
    assert.equal(g.needs, '');
    assert.equal(hotspot(g, 383), null);
    assert.equal(g.interact('end'), false);
    assert.ok(!gate.ready && !gate.entered && !g.outcome);
    g.setForward(false);
    assert.equal(g.checkGate(), true);
    assert.equal(g.ticketGate, gate.labels[lane]);
    assert.equal(g.checkGate(), false);
    assert.deepEqual([g.x, g.z, g.events.length], [x, z, 0]);
    assert.equal(g.needs, 'end');
    assert.equal(hotspot(g, 383).kind, 'end');
    assert.ok(!gate.ready && !gate.entered, 'looking up the gate is not a scan');
    assert.equal(g.interact('end'), true);
    g.tick(1 / 120);
    assert.equal(g.outcome, null, 'the runner still has to walk through');
    g.setForward(true);
    for (let i = 0; i < 120; i++) g.tick(1 / 120);
    assert.equal(g.outcome, 'win');
    assert.deepEqual(g.events.map(e => e.name), ['end']);
  }
});

for (const kind of ['metro', 'check', 'bag', 'end']) {
  test(kind + ' touch area stays on the visible object in every lane, including on short screens', () => {
    for (const lane of kind === 'metro' ? [0, 1, 2] : [0, 1]) {
      const g = reach(kind, lane);
      for (const height of [383, 404, 470, 551, 591]) {
        const s = hotspot(g, height);
        assert.equal(s.kind, kind);
        const inside = (x, y) => x >= s.left && x < s.left + s.w && y >= s.top && y < s.top + s.h;
        assert.ok(s.left >= 0 && s.left + s.w <= 360);
        assert.ok(s.top >= 0 && s.top + s.h <= height);
        assert.ok(s.w * 320 / 360 >= 48 && s.h * 320 / 360 >= 48);
        // Pixel bounds of the floating caption and the real-world pad.
        assert.ok(inside(s.x - 45, s.y - 25) && inside(s.x + 45, s.y + 27));
        const gateY = height - 85 + g.z - g.gate.z;
        g.gate.xs.forEach((x, i) => {
          const object = kind === 'bag' ? [x + 23, gateY - 144] : [x + 32, gateY - 4];
          assert.equal(inside(...object), i === lane);
        });
      }
      const before = hotspot(g, 383);
      g.setForward(false);
      for (let i = 0; i < 120; i++) g.tick(1 / 120);
      assert.deepEqual(hotspot(g, 383), before);
      assert.ok(g.interact(kind));
      assert.equal(hotspot(g, 383), null);
    }
  });
}
