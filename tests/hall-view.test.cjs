'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = ['game', 'hall-view', 'render'].map(file =>
  fs.readFileSync(require.resolve('../dist/' + file + '.js'), 'utf8')).join('\n');
const { hallView, art, Rush } = vm.runInNewContext(source + '\n;({ hallView, art, Rush })');

for (const h of [383, 470, 591]) {
  test('hall projection keeps feet aligned and converges towards the gate at height ' + h, () => {
    for (const x of [50, 180, 310]) {
      const v = hallView.camera({ x }, h);
      assert.equal(v.scale(0), 1);
      assert.equal(v.X(x, 1), v.hero);
      assert.equal(v.Y(1), h - 85);
      assert.ok(v.hero >= 100 && v.hero <= 260);
      assert.ok(v.feet - v.Y(v.scale(74)) >= 40);
      let prev = 1;
      for (let d = 10; d <= 2410; d += 10) {
        const s = v.scale(d);
        assert.ok(s < prev && v.Y(s) > v.horizon);
        assert.ok(v.Y(s) < v.Y(prev));
        assert.ok(v.X(105, s) < v.X(255, s));
        prev = s;
      }
    }
  });

  test('only the checked, matching gate has a visible tap target at height ' + h, () => {
    for (const lane of [0, 1]) {
      const g = new Rush(501);
      g.stage = 4;
      g.next = 3;
      g.perspective = true;
      g.gate.active = true;
      g.gate.correct = g.lane = lane;
      g.x = g.tx = g.gate.xs[lane];
      g.z = g.gate.z - 74;
      assert.equal(art.hotspot(g, h), null);
      g.checkGate();
      const r = art.hotspot(g, h);
      assert.equal(r.kind, 'end');
      assert.ok(r.left >= 0 && r.left + r.w <= 360);
      assert.ok(r.top >= 0 && r.top + r.h <= h);
      const v = hallView.camera(g, h), s = v.scale(g.gate.z - g.z);
      assert.ok(Math.abs(r.x - v.X(g.x + 36, s)) < 7);
      assert.ok(Math.abs(r.y + 37 - v.Y(s, 54)) <= 1);
      g.lane = 1 - lane;
      g.x = g.tx = g.gate.xs[g.lane];
      assert.equal(art.hotspot(g, h), null);
    }
  });
}
