'use strict';
// node --test tests/restart.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(require.resolve('../dist/' + file), 'utf8');
const html = read('index.html'), input = read('input.js');
const noop = () => {};

function node() {
  const events = {};
  const classList = { toggle: noop, remove: noop, add: noop };
  return {
    classList, parentElement: { classList }, style: {}, blur: noop, setAttribute: noop,
    replaceChildren: noop, appendChild: noop,
    addEventListener(name, fn) { events[name] = fn; },
    send(type, code) { events[type]({ type, code, repeat: false, preventDefault: noop }); }
  };
}

function boot(seed, localStorage) {
  let now = 0, frame;
  const elements = Object.fromEntries(Array.from(html.matchAll(/\bid="([^"]+)"/g), m => [m[1], node()]));
  const win = node();
  // The next draw can be forced to repeat the previous seed. Keep subsequent
  // draws varied so rejection sampling works and failures are reproducible.
  let candidate = seed;
  const math = Object.create(Math);
  math.random = () => {
    const n = candidate;
    candidate = (Math.imul(candidate, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
  const context = vm.createContext({
    window: win, Math: math, localStorage, innerWidth: 390, innerHeight: 844, navigator: { maxTouchPoints: 2 },
    document: Object.assign(node(), { body: {}, createElement: node, getElementById: id => elements[id] }),
    performance: { now: () => now }, requestAnimationFrame: fn => { frame = fn; },
    getComputedStyle: () => ({ paddingTop: '0', paddingBottom: '0', paddingLeft: '0', paddingRight: '0' }),
    art: { draw: noop, scene: noop, hotspot: () => null }
  });
  vm.runInContext(read('game.js'), context);
  // Observe the closure without replacing game logic, the event handlers or the timer.
  vm.runInContext(input.replace(/(['"])use strict\1;/, '$& window.inspect = () => ({game, mode});'), context);
  const tick = ms => frame(now += ms);
  const key = code => { win.send('keydown', code); win.send('keyup', code); };
  const click = id => elements[id].onclick();
  function finish() {
    win.send('keydown', 'KeyW');
    tick(100);
    win.send('keyup', 'KeyW');
    for (let n = 0; n < 60 && win.inspect().mode === 'run'; n++) tick(1000);
    assert.equal(win.inspect().mode, 'result');
    assert.equal(win.inspect().game.outcome, 'lose');
  }
  return { click, key, tick, finish, inspect: win.inspect, drawNext: n => { candidate = n; } };
}

const types = game => Array.from(game.waves.filter(p => p.incident), p => p.type);
function checkNewRun(before, after) {
  assert.equal(after.mode, 'run');
  const next = after.game;
  assert.equal(next.lesson, undefined);
  assert.notEqual(next.seed, before.seed);
  assert.equal(next.t, 0);
  assert.equal(next.z, 0);
  assert.ok(!next.forward && !next.holding);
  assert.equal(next.limit, before.limit);
  assert.notEqual(next.waves[0].x0, before.waves[0].x0);
  const queues = g => Array.from(g.gates[0].qs, q => Array.from(q.people, p => p.type));
  assert.notDeepEqual(queues(next), queues(before));
  const prior = types(before), current = types(next);
  assert.ok(prior.length || current.length, 'two empty runs in a row');
  assert.ok(!current.some(type => prior.includes(type)), 'repeated incident: ' + prior + ' / ' + current);
}

test('one replay action replaces the old same-run and separate crowd choices', () => {
  const obsolete = (html + input).match(/id="fresh"|el\(['"]fresh['"]\)|换一批人|再跑同一局|重跑这一局/);
  assert.equal(obsolete?.[0], undefined);
  assert.match(html, /id="again"[^>]*>重来<\/button>/);
  assert.match(html, /id="retry"[^>]*>重来<\/button>/);
});

test('a page reload and a practice lesson preserve the last formal draw', () => {
  const data = new Map();
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v) };
  const original = boot(0, storage);
  original.click('go');
  const before = original.inspect().game;
  const reloaded = boot(0, storage);
  reloaded.click('practice');
  reloaded.click('skip');
  checkNewRun(before, reloaded.inspect());
});

test('1,000 consecutive retries vary the opening, metro queues and incidents', () => {
  const { Rush, nextChallenge } = require('../dist/game.js');
  let game = new Rush(0xffffffff);
  const seen = new Set([game.seed]);
  for (let i=0; i<1000; i++) {
    const next = nextChallenge(game.seed);
    checkNewRun(game, { mode: 'run', game: next });
    assert.ok(!seen.has(next.seed));
    seen.add(next.seed);
    game = next;
  }
});

for (const [entry, restart] of Object.entries({
  go(ui) { ui.click('pause'); ui.click('menu'); ui.click('go'); },
  retry(ui) { ui.click('pause'); ui.click('retry'); },
  again(ui) { ui.finish(); ui.click('again'); },
  R(ui) { ui.key('KeyR'); },
  Enter(ui) { ui.finish(); ui.key('Enter'); }
})) {
  test(entry + ' starts a different run even when the first draw repeats', () => {
    // Include empty, one-incident and two-incident starts, plus both clock settings.
    for (const seed of [35, 10, 18]) {
      const ui = boot(seed);
      if (seed === 10) ui.click('level');
      ui.click('go');
      for (let i = 0; i < 3; i++) {
        const before = ui.inspect().game;
        ui.drawNext(before.seed);
        restart(ui);
        checkNewRun(before, ui.inspect());
      }
    }
  });
}

test('resume preserves the same run and remaining time', () => {
  const ui = boot(14);
  ui.click('go');
  ui.key('KeyW');
  ui.tick(200);
  const { game } = ui.inspect(), time = game.time;
  assert.ok(game.t > 0);
  ui.click('pause');
  assert.equal(ui.inspect().mode, 'paused');
  ui.tick(1000);
  ui.click('resume');
  assert.equal(ui.inspect().mode, 'run');
  assert.equal(ui.inspect().game, game);
  assert.equal(game.time, time);
});

test('retry and R keep the untimed practice lesson separate from formal runs', () => {
  const ui = boot(10);
  ui.click('practice');
  for (const retry of [() => { ui.click('pause'); ui.click('retry'); }, () => ui.key('KeyR')]) {
    const before = ui.inspect().game;
    retry();
    const { game, mode } = ui.inspect();
    assert.equal(mode, 'run');
    assert.notEqual(game, before);
    assert.equal(game.lesson, 0);
    assert.equal(game.time, Infinity);
    assert.deepEqual(types(game), []);
  }
});
