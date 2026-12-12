'use strict';
// Run with node --test tests/*.test.cjs. Use the same geometry the renderer
// supplies to the HTML button, without depending on a specific browser.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Rush } = require('../dist/game.js');
const { hotspot } = vm.runInNewContext(fs.readFileSync(require.resolve('../dist/render.js'), 'utf8') + '\nart');

function reach(kind, lane) {
  const g = new Rush(501);
  g.next = kind === 'metro' ? 0 : kind === 'end' ? 3 : 2;
  const gate = g.gate;
  g.stage = g.next;
  g.z = gate.z - 140;
  g.waves = [];
  if (gate.qs) gate.qs.forEach(q => { q.remaining = [] });
  if (kind === 'end') gate.correct = lane;
  g.x = g.tx = gate.xs[lane];
  g.setForward(true);
  for (let i = 0; i < 540 && g.needs !== kind; ++i) {
    if (g.needs === 'check' && kind === 'bag') g.interact('check');
    g.tick(1 / 120);
  }
  assert.equal(g.needs, kind);
  return g;
}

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
