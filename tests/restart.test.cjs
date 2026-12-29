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
  const classes = new Set();
  const classList = {
    toggle(name, on = !classes.has(name)) { if (on) classes.add(name); else classes.delete(name); },
    contains: name => classes.has(name), remove: name => classes.delete(name), add: name => classes.add(name)
  };
  return {
    classList, parentElement: { classList }, style: {}, blur: noop,
    setPointerCapture: noop, getBoundingClientRect: () => ({ left: 0, width: 260 }),
    children: [], attrs: {}, textContent: '',
    setAttribute(name, value) { this.attrs[name] = value; },
    replaceChildren(...children) { this.children = children; },
    appendChild(child) { this.children.push(child); },
    addEventListener(name, fn) { events[name] = fn; },
    send(type, code, data) { events[type]({ type, code, repeat: false, preventDefault: noop, ...data }); }
  };
}

function boot(seed, localStorage, getHour = () => 12, search = '', raw = false, touchscreen = true) {
  let now = 0, frame;
  const elements = Object.fromEntries(Array.from(html.matchAll(/<[^>]*?\bid="([^"]+)"[^>]*>/g),
    ([tag, id]) => [id, Object.assign(node(), {hidden: / hidden[ >]/.test(tag)})]));
  const win = node();
  win.location = { search };
  win.motion = Object.assign(node(), {matches: false});
  win.matchMedia = () => win.motion;
  win.frontFrames = [];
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
    Date: class { getHours() { return getHour(); } },
    window: win, URLSearchParams, Math: math, localStorage, innerWidth: 390, innerHeight: 844, navigator: { maxTouchPoints: touchscreen ? 2 : 0 },
    document: Object.assign(node(), { body: {}, createElement: node, getElementById: id => elements[id] }),
    performance: { now: () => now }, requestAnimationFrame: fn => { frame = fn; },
    getComputedStyle: () => ({ paddingTop: '0', paddingBottom: '0', paddingLeft: '0', paddingRight: '0' }),
    frontScene: {paint: (canvas, city, ...state) => win.frontFrames.push([city.id, ...state]),reset: noop},
    cupView: {distance: 72},
    art: { draw: noop, scene: noop, hotspot: g => g.needs && g.needs !== 'excuse' ?
      { kind: g.needs, name: g.needs, x: 120, y: 120, left: 80, top: 90, w: 80, h: 60 } : null }
  });
  vm.runInContext(read('game.js'), context);
  vm.runInContext(read('work.js'), context);
  vm.runInContext(read('tourist.js'), context);
  context.cityNight = { paint: noop, poster: noop, reset: noop };
  vm.runInContext(read('tourist-ui.js'), context);
  vm.runInContext(read('wechat.js'), context);
  // Observe the closure without replacing game logic, the event handlers or the timer.
  vm.runInContext(input.replace(/(['"])use strict\1;/, '$& window.inspect = () => ({game, mode, trip, tourist});'), context);
  const tick = ms => frame(now += ms);
  const down = code => win.send('keydown', code), up = code => win.send('keyup', code);
  const key = code => { down(code); up(code); };
  const click = id => elements[id].onclick();
  // Most existing cases exercise the full route selector or a direct run.
  // Leave raw boots untouched so they can check every first-visit action.
  if (!raw && win.inspect().mode === 'welcome') click('understood');
  if (!raw && win.inspect().mode === 'home') click('chooseTrip');
  const text = id => elements[id].textContent;
  const copy = el => [el.textContent, el.attrs['aria-label'], ...el.children.map(copy)].join(' ');
  const labels = (...ids) => (ids.length ? ids : Object.keys(elements)).map(id => copy(elements[id])).join(' ');
  function finish() {
    win.send('keydown', 'KeyW');
    tick(100);
    win.send('keyup', 'KeyW');
    for (let n = 0; n < 60 && win.inspect().mode === 'run'; n++) tick(1000);
    assert.equal(win.inspect().mode, 'result');
    assert.equal(win.inspect().game.outcome, 'lose');
  }
  const hidden = id => elements[id].hidden;
  const tap = id => elements[id].send('pointerdown');
  const touch = (id, event, pointerId) => elements[id].send('pointer' + event, '', { pointerId, clientX: 130 });
  return { click, key, down, up, tick, finish, text, labels, hidden, tap, touch, elements, win, doc: context.document, inspect: win.inspect, drawNext: n => { candidate = n; } };
}

test('a real departure accepts either touch order for sprint after shouting', () => {
  const ui = boot(501);
  ui.click('go');
  const g = ui.inspect().game, button = ui.elements.act;
  assert.equal(button.classList.contains('quiet'), false);
  assert.equal(button.attrs['aria-disabled'], 'false');
  assert.equal(ui.text('actLabel'), '借过！');
  ui.tap('act');
  assert.equal(g.holding, false);
  assert.equal(ui.text('actLabel'), '按住冲刺');
  ui.touch('act', 'down', 1);
  ui.tick(80);
  assert.equal(g.z, 0);
  assert.equal(g.energy, 100);
  assert.equal(ui.text('actLabel'), '已按住');
  assert.equal(ui.text('actSub'), '同时按前进');
  ui.touch('forward', 'down', 2);
  ui.tick(160);
  assert.equal(g.speed, 100);
  assert.equal(ui.text('actLabel'), '冲刺中');
  const energy = g.energy;
  assert.ok(energy < 100);
  ui.touch('act', 'up', 1);
  ui.tick(100);
  assert.equal(g.speed, 74);
  assert.ok(g.energy > energy);
  ui.touch('act', 'down', 3);
  ui.tick(250);
  assert.equal(g.running, false);
  assert.equal(g.z, g.opening.rows[0].z - 14);
  assert.equal(g.opening.beat, 0);
  assert(!g.caught && !g.bump && !g.near);
  ui.elements.forward.send('pointermove', '', {pointerId:2,clientX:130 + 24*g.doorDir});
  ui.tick(300);
  assert(g.braced && !g.running && !g.caught);
  assert.equal(g.z,24,'sprint cannot pass a suitcase still in the way');
  ui.tick(500);
  assert(g.running && g.z > 24);
  ui.touch('forward', 'up', 2);
  ui.tick(50);
  assert.equal(g.speed, 0);
  ui.touch('act', 'cancel', 3);
  assert.equal(g.holding, false);
});

test('mobile metro entry preserves the crowd and requires a fresh turn between each pair', () => {
  const ui = boot(505, undefined, () => 12, '?start=metro');
  const g = ui.inspect().game;
  assert.equal(g.needs, 'excuse');
  assert.match(ui.text('hint'), /借过/);
  assert.ok(ui.hidden('reader') && ui.hidden('opening'));
  assert.equal(ui.text('actLabel'), '借过！');
  ui.tick(800);
  assert.equal(g.t, 0);
  ui.tap('act');
  ui.tick(400);
  assert.ok(ui.hidden('reader') && ui.hidden('opening'));
  assert.equal(g.z, 0);
  const snapshot = JSON.stringify([g.t, g.opening, g.waves]);
  ui.win.send('pagehide');
  ui.tick(4000);
  assert.equal(ui.inspect().mode, 'paused');
  ui.click('resume');
  assert.equal(JSON.stringify([g.t, g.opening, g.waves]), snapshot);
  ui.touch('forward', 'down', 1);
  const nudge=offset=>ui.elements.forward.send('pointermove','',{pointerId:1, clientX:130+g.opening.side*offset});
  nudge(22);ui.tick(260);
  assert.ok(g.inDoor && ui.hidden('opening') && !g.bump && g.opening.committed);
  assert.ok(ui.elements.play.classList.contains('pushing'));
  assert.equal(ui.text('moveLabel'),'侧身挤过');
  assert.equal(parseFloat(ui.elements.thumb.style.left),50+22*g.opening.side*100/260);
  ui.tick(1000);
  assert.equal(g.opening.beat,1);
  assert(!g.opening.committed);
  const z=g.z;
  nudge(18);ui.tick(600);
  assert.equal(g.z,z);
  nudge(0);ui.tick(480);
  assert(g.braced);
  assert.match(ui.text('hint'),/肩膀挤住了/);
  ui.tick(900);
  assert.equal(g.opening.beat,2);
  nudge(22);
  for(let i=0;i<80&&g.z<254;i++)ui.tick(50);
  assert.deepEqual(Array.from(g.events.filter(e=>e.name==='squeeze'),e=>e.side),[g.opening.side,-g.opening.side,g.opening.side]);
  assert.equal(g.events.filter(e=>e.name==='door').length,1);
  assert.ok(!g.inDoor && !g.bump && g.forward && !g.holding);
  assert(!ui.elements.play.classList.contains('pushing'));
  assert.equal(g.tx,180);assert.equal(g.x,180);
});

test('turning at the suitcase saves time and the next nudge, without losing the held thumb',()=>{
  function push(early) {
    const ui=boot(500,undefined,()=>12,'?start=door');
    const g=ui.inspect().game,side=g.opening.side;
    const move=delta=>ui.elements.forward.send('pointermove','',{pointerId:1,clientX:130+delta*side});
    ui.tap('act');ui.tick(320);ui.touch('forward','down',1);move(23);
    for(let i=0;i<30&&!g.braced;i++)ui.tick(20);
    assert(g.braced);
    assert.match(ui.text('hint'),/箱子顶住了/);
    assert.equal(ui.text('moveLabel'),side===1?'往左拨':'往右拨');
    assert(ui.elements.play.classList.contains('twist'));
    assert.equal(ui.elements.play.classList.contains('gapLeft'),side===1);
    ui.tick(160);move(20);ui.tick(40);
    assert(g.braced,'touch jitter cannot trigger the twist');
    if(early)move(0);
    for(let i=0;i<55&&g.opening.beat<1;i++)ui.tick(20);
    assert.equal(g.opening.beat,1);
    assert.equal(g.opening.rows[0].twist,early);
    const passed=g.t;
    ui.tick(980);
    assert.equal(g.opening.beat,early?2:1);
    assert(!g.holding && g.forward && !g.bump && !g.caught);
    return passed
  }
  assert(push(true)+.16<push(false))
});

test('one thumb can start on either side, rest, resume, and guide the first step off the train',()=>{
 for(const seed of [500,505])for(const offset of [-110,0,110]){
  const ui=boot(seed,undefined,()=>12,'?start=metro'),g=ui.inspect().game;
  const side=g.opening.side,down=130+side*offset;
  const pad=(event,x)=>ui.elements.forward.send('pointer'+event,'',{pointerId:1,clientX:x});
  ui.tap('act');ui.tick(500);
  pad('down',down);ui.tick(600);
  if(offset<=0){
   assert(!g.opening.committed&&!g.bump&&g.inDoor);
   pad('move',down+side*20);ui.tick(150);
  }
  assert(g.opening.committed);
  for(let i=0;i<30&&g.opening.beat<1;i++)ui.tick(50);
  assert.equal(g.opening.beat,1);
  pad('move',down+(offset<=0?0:-20)*side);ui.tick(100);
  assert(g.opening.committed);
  pad('cancel',down);ui.tick(100);
  const stopped=[g.z,g.x,g.doorProgress];
  for(let i=0;i<4;i++)ui.tick(850);
  assert.deepEqual([g.z,g.x,g.doorProgress],stopped);
  assert.match(ui.text('moveLabel'),/接着挤/);
  assert(!g.forward&&!g.holding&&!g.needs);
  pad('down',down);
  for(let i=0;i<30&&g.opening.beat<2;i++)ui.tick(50);
  ui.tick(500);assert.equal(g.opening.beat,2);
  assert(!g.opening.committed,'resuming the same push must not preselect a third turn');
  pad('move',down+20*side);
  for(let i=0;i<90&&g.z<252;i++)ui.tick(50);
  assert.equal(g.x,180);assert(!g.inDoor&&!g.bump&&g.forward);
  pad('move',down+16*side);ui.tick(25);
  assert.equal(g.tx,180,'thumb wobble at the door should not send the runner into a wall');
  const direction=offset>0?-side:side;
  pad('move',130+direction*70);ui.tick(25);
  assert.equal(g.tx,180+direction*70,'ordinary steering resumes on the very next deliberate slide');
  pad('up',130+direction*70);assert(!g.forward)
 }
});

test('fork signs wait for a fresh tap after using the phone or returning from pause', () => {
  const ui = boot(507, undefined, () => 12, '?start=metro');
  const g = ui.inspect().game;
  g.z = g.gate.z;
  g.passage(g.gate);
  ui.touch('forward', 'down', 1);
  ui.tick(600);
  const route = g.fork.direct === 1 ? 'forkRight' : 'forkLeft';
  assert.match(ui.elements[route].attrs['aria-label'], /铁路出发/);
  assert.match(ui.text('moveLabel'), /点上方路牌/);
  assert.ok(ui.elements.forward.classList.contains('choosing'));
  assert.ok(g.fork.remind);
  ui.tap('lookup');
  assert.ok(ui.hidden('forkLeft') && ui.hidden('forkRight'));
  ui.tap(route);
  assert.ok(g.fork);
  ui.tap('lookup');
  ui.click('pause');
  ui.tap(route);
  assert.ok(g.fork);
  ui.click('resume');
  assert.ok(!ui.hidden(route));
  ui.tap(route);
  ui.tick(600);
  assert.ok(ui.hidden('forkLeft') && ui.hidden('forkRight'));
  assert.equal(g.turn.progress, 0);
  assert.match(ui.text('hint'), /按住蓝轨/);
  assert.ok(!ui.elements.forward.classList.contains('choosing'));
  assert.ok(ui.elements.forward.classList.contains('guide'));
  ui.touch('forward', 'down', 2);
  ui.tick(1000);
  assert.ok(!ui.elements.forward.classList.contains('guide'));
  assert.ok(!g.turn && !g.detouring && g.z > g.gates[0].z);
});

test('a sprint attempt at the fork requests guidance and keeps the held rail for the turn', () => {
  const ui = boot(520, undefined, () => 12, '?start=metro');
  const g = ui.inspect().game;
  ui.touch('forward','down',1);
  g.z = g.gate.z;
  g.passage(g.gate);
  ui.tick(60);
  assert.ok(!g.fork.remind);
  ui.touch('act','down',2);
  ui.tick(60);
  assert.ok(g.fork.remind && !g.turn && g.forward && !g.holding);
  ui.tap('forkRight');
  ui.tick(120);
  assert.ok(!g.fork && g.turn.progress > 0);
  assert.ok(!ui.elements.forward.classList.contains('guide'));
  assert.ok(!ui.elements.forward.classList.contains('choosing'));
});

test('Hongqiao: sliding toward a busy reader keeps the 380 m mark and the current scanner', () => {
  const ui = boot(519, undefined, () => 19, '?start=metro&station=shanghai');
  const g = ui.inspect().game, gate = g.gate;
  g.z = gate.z - 328;
  g.waves = [];
  g.x = g.tx = gate.xs[0];
  const slide = (event, i) => ui.elements.forward.send('pointer' + event, '',
    {pointerId: 7, clientX: gate.xs[i] - 50});
  slide('down', 0);
  for (let i = 0; i < 100 && !g.needs; i++) ui.tick(40);
  assert.equal(g.needs, 'metro');
  assert.deepEqual(Array.from(gate.qs, q => q.remaining.length), [0, 1, 1]);
  const { z, wait } = g;
  for (const target of [1, 0, 2, 0, 1]) {
    slide('move', target);
    for (let i = 0; i < 12; i++) {
      ui.tick(16);
      assert.equal(g.z, z, 'no backward step, even for one frame');
      assert.equal(g.left, 380);
      assert.equal(g.lane, 0);
      assert.equal(g.needs, 'metro');
      assert(!ui.hidden('reader'));
    }
  }
  assert.equal(g.wait, wait);
  // Keep the thumb still. As soon as passenger 2 finishes, the same
  // gesture should carry the player over without a second touch.
  for (let i = 0; i < 150 && g.x !== gate.xs[1]; i++) {
    ui.tick(16);
    assert.equal(g.z, z);
    if (gate.qs[1].remaining.length) assert.equal(g.lane, 0);
    if (g.x !== gate.xs[0] && g.x !== gate.xs[1]) assert(ui.hidden('reader'));
  }
  assert.equal(g.x, gate.xs[1]);
  assert.equal(g.needs, 'metro');
  assert(!ui.hidden('reader'));
});

test('sprint stays available during metro lane selection and returns after scanning and crossing', () => {
  const ui = boot(501);
  ui.click('go');
  const g = ui.inspect().game, button = ui.elements.act;
  g.z = g.gate.z - 328;
  g.waves = [];
  ui.down('KeyW');
  ui.tick(50);
  g.place(g.gate.xs[g.gate.direct]);
  assert.ok(g.focus && g.canSprint);
  ui.down('Space');
  ui.tick(100);
  assert.equal(g.running, true);
  for (let i = 0; i < 200 && !g.needs; i++) ui.tick(50);
  assert.equal(g.needs, 'metro');
  ui.up('Space');
  ui.tick(50);
  assert.equal(g.speed, 0);
  assert.equal(button.classList.contains('quiet'), true);
  assert.equal(button.attrs['aria-disabled'], 'true');
  assert.equal(ui.text('actSub'), '过闸后可用');
  ui.down('Space');
  assert.equal(g.holding, false);
  ui.up('Space');
  ui.key('KeyE');
  assert.equal(ui.hidden('callScreen'),false);
  ui.key('Digit2');
  ui.key('KeyE');
  ui.tick(800);
  assert.equal(g.stage, 1);
  assert.ok(g.fork);
  ui.tap(g.fork.direct===1?'forkRight':'forkLeft');
  assert.equal(button.classList.contains('quiet'), false);
  ui.down('Space');
  ui.tick(100);
  assert.equal(g.running, true);
});

const types = game => Array.from(game.waves.filter(p => p.incident), p => p.type);
test('menu reads the device hour, a run holds it, and retry samples again', () => {
  let hour = 9;
  const ui = boot(102, undefined, () => hour);
  assert.match(ui.text('street'), /一个出口/);
  ui.click('go');
  assert.ok(ui.inspect().game.gate.single);
  hour = 10;
  ui.tick(500);
  ui.click('pause');
  ui.click('resume');
  assert.equal(ui.inspect().game.period, 'morning');
  ui.click('pause');
  ui.click('retry');
  assert.equal(ui.inspect().game.period, 'delivery');
  checkTime(ui,'18:46:00');
  ui.click('pause');
  ui.click('menu');
  hour = 18;
  ui.tick(1100);
  assert.match(ui.text('street'), /晚高峰/);
  ui.click('go');
  assert.equal(ui.inspect().game.period, 'peak');
});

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

test('a returning player skips the welcome and preserves the last formal draw', () => {
  const data = new Map();
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v) };
  const original = boot(0, storage);
  original.click('go');
  const before = original.inspect().game;
  const reloaded = boot(0, storage);
  reloaded.click('go');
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

test('the hall and full route start in chase view, with a top-down option', () => {
  const top = boot(501, undefined, undefined, '?start=hall&view=top');
  const g = top.inspect().game;
  assert.ok(g.hallOnly && !g.perspective);
  top.click('pause');
  top.click('retry');
  assert.equal(top.inspect().game.perspective, false);
  const ui = boot(501, undefined, undefined, '?start=hall');
  assert.equal(ui.inspect().game.perspective, true);
  ui.click('pause');
  ui.click('retry');
  assert.equal(ui.inspect().game.perspective, true);
  ui.click('pause');
  ui.click('menu');
  ui.click('go');
  assert.ok(ui.inspect().game.perspective);
  for(const entry of ['?start=rush','?start=rush&view=top']){
    const trip = boot(501, undefined, undefined, entry).inspect().game;
    assert.ok(trip.crowded && trip.rushStart);
    assert.equal(trip.perspective,!entry.includes('view=top'));
  }
});

test('rush link keeps its starting point and changes its crowd on retry, menu restores the metro', () => {
  const ui = boot(501, undefined, undefined, '?start=rush');
  const g = ui.inspect().game;
  assert.ok(g.crowded && g.rushStart && g.stage===1 && g.gate.kind==='up');
  assert.equal(g.time,g.limit);
  assert.match(ui.text('hint'), /蓝轨/);
  ui.tick(500);
  assert.equal(g.t,0);
  ui.touch('forward','down',1);
  ui.tick(650);
  assert.ok(g.pressure);
  const snapshot = JSON.stringify([g.waves,g.gates,g.z,g.t]);
  ui.click('pause');
  ui.tick(1200);
  ui.click('resume');
  assert.equal(JSON.stringify([g.waves,g.gates,g.z,g.t]),snapshot);
  ui.click('pause');
  ui.click('retry');
  const fresh = ui.inspect().game;
  assert.ok(fresh.rushStart && fresh.stage===1 && fresh.seed!==g.seed);
  assert.equal(fresh.ticketGate,'');
  ui.click('pause');
  ui.click('menu');
  ui.click('go');
  assert.equal(ui.inspect().game.stage,0);
  assert.ok(!ui.inspect().game.rushStart);
});

test('the escalator link keeps the left pair in place while the player swipes, checks the ticket and pauses', () => {
  const ui=boot(501,undefined,()=>12,'?start=escalator',true);
  const g=ui.inspect().game;
  assert.equal(ui.inspect().mode,'run');
  assert.ok(g.escalatorStart&&g.rushStart);
  assert.match(ui.text('hint'),/往左/);
  const voices=[];
  ui.win.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
  ui.win.speechSynthesis={getVoices:()=>[{lang:'zh-CN',localService:true}],speak:u=>voices.push(u.text),cancel(){}};
  const slide=clientX=>ui.elements.forward.send('pointermove','',{pointerId:1,clientX});
  ui.touch('forward','down',1);slide(26);
  ui.touch('act','down',2);
  for(let i=0;i<150&&!g.ride;i++)ui.tick(50);
  assert.ok(g.ride?.pinned);
  assert.equal(ui.text('moveLabel'),'随梯上行');
  assert.equal(ui.text('actSub'),'前面堵住了');
  assert.equal(ui.elements.act.attrs['aria-disabled'],'true');
  const x=g.x,z=g.z,at=g.t;
  slide(240);ui.tick(350);
  assert.ok(g.ride.lean>.8);
  slide(27);ui.tick(500);
  assert.ok(g.ride.lean<-.8);
  assert.equal(x,g.x);
  assert.ok(Math.abs(g.z-z-(g.t-at)*35)<.01&&!g.running);
  ui.touch('forward','up',1);ui.touch('act','up',2);
  ui.tap('lookup');ui.tick(650);
  assert.ok(g.ticketGate&&!ui.hidden('phone'));
  assert.ok(Math.abs(g.z-z-(g.t-at)*35)<.01&&g.t-at>1.47);
  ui.tap('lookup');ui.click('pause');
  const snapshot=JSON.stringify([g.ride,g.gate,g.x,g.z,g.t]);
  ui.tick(5000);ui.click('resume');
  assert.equal(JSON.stringify([g.ride,g.gate,g.x,g.z,g.t]),snapshot);
  for(let i=0;i<25;i++)ui.tick(150);
  assert.equal(voices.filter(text=>text.includes(g.city.train)).length,1);
  assert.match(ui.text('hint'),/抓紧检票/);
  assert.ok(g.gate.hurrying);
  for(let i=0;i<21;i++)ui.tick(100);
  assert.equal(g.stage,2);assert.equal(g.speed,0);
  ui.click('pause');ui.click('retry');
  const replay=ui.inspect().game;
  assert.ok(replay.escalatorStart&&!replay.ride);
  assert.notEqual(replay.seed,g.seed);
  ui.click('pause');ui.click('menu');ui.click('go');
  assert.ok(ui.inspect().game.inDoor);
});

test('hall link supports two-finger running, touch cancellation, pause, replay and full game', () => {
  const ui = boot(501, undefined, undefined, '?start=hall');
  const g = ui.inspect().game;
  assert.ok(g.hallOnly && g.stage===3 && !g.ticketGate);
  ui.tick(1000);
  assert.equal(g.t,0);
  assert.match(ui.text('hint'), /松黄键/);
  ui.touch('forward','down',1);
  ui.touch('act','down',2);
  ui.tick(150);
  assert.equal(ui.text('actLabel'),'加速中');
  ui.tick(480);
  assert.equal(ui.text('actLabel'),'全速跑');
  ui.touch('act','up',2);
  ui.tick(140);
  assert.ok(g.coasting && g.forward);
  assert.equal(ui.text('energyState'),'减速中');
  ui.touch('forward','cancel',1);
  const z = g.z;
  ui.tick(200);
  assert.equal(g.z,z);
  ui.touch('act','down',3);
  ui.touch('forward','down',4);
  ui.tick(120); // Turn before reaching the first pair of travellers.
  ui.elements.forward.send('pointermove','',{pointerId:4,clientX:245});
  ui.tick(100);
  assert.ok(g.stride.vx>0);
  ui.click('pause');
  ui.tick(1200);
  ui.click('resume');
  assert.deepEqual([g.stride.vx,g.stride.brake,g.speed],[0,0,0]);
  ui.click('pause');
  ui.click('retry');
  assert.notEqual(ui.inspect().game.seed,g.seed);
  assert.ok(ui.inspect().game.hallOnly);
  ui.finish();
  ui.click('again');
  assert.equal(ui.inspect().game.stage,3);
  ui.click('pause');
  ui.click('menu');
  ui.click('go');
  assert.equal(ui.inspect().game.stage,0);
  assert.equal(ui.inspect().game.z,0);
});

test('checkpoint prompts reflect the current action and defer to immediate hazards', () => {
  const { Rush, Practice } = require('../dist/game.js');
  assert.equal(new Practice().journeyCue(),null);
  const g = new Rush(501);
  const cue = () => g.journeyCue();
  const near = (index,gap,active=false) => {
    g.stage = g.next = index;
    g.z = g.gate.z-gap;
    g.gate.active=active;
    g.lane=index===0?g.gate.direct:0;
    g.tx=g.x=g.gate.xs[g.lane];
  };
  assert.equal(cue().id,'train');
  near(0,320,true);
  assert.equal(cue().id,'exit');
  g.z=g.gate.z-74;
  g.gate.qs[g.lane].remaining=[];
  assert.equal(cue().id,'scan');
  assert.ok(g.interact('metro'));
  assert.equal(cue(),null);
  near(1,800);
  assert.equal(cue().id,'shops');
  g.block={type:'elders'};
  assert.equal(cue(),null);
  g.block=null;
  near(1,300,true);
  assert.equal(cue().id,'up');
  near(2,310,true);
  assert.equal(cue().id,'queue');
  g.z=g.gate.z-74;
  g.gate.qs[g.lane].remaining=[];
  assert.equal(cue().id,'id');
  assert.ok(g.interact('check'));
  g.belt=true;
  assert.equal(cue().id,'bag');
  assert.ok(g.interact('bag'));
  assert.equal(cue().id,'lookup');
  assert.ok(g.checkGate());
  assert.equal(cue().id,'hall');
  g.fall={age:0};
  assert.equal(cue(),null);
});

test('both final directions and the last call require a ticket, and clear after scanning', () => {
  const directions = new Set();
  for(let seed=0; seed<16; seed++){
    const ui=boot(seed,undefined,undefined,'?start=hall');
    const g=ui.inspect().game;
    ui.down('KeyW');
    ui.tick(100);
    g.z=4800;g.waves=[];g.t=g.limit-5;
    ui.tick(30);
    const hint=ui.elements.hint;
    assert.equal(hint.attrs['data-stop'],'最后催检');
    assert.match(ui.text('hint'),/查票/);
    assert.doesNotMatch(ui.text('hint'),/1[2-5]A|左边|右边|\d+:\d+/);
    ui.tap('lookup');
    assert.equal(hint.attrs['data-stop'],'');
    ui.tap('pocket');
    const side=g.gate.correct===0?'左边':'右边';
    directions.add(side);
    assert.ok(ui.text('hint').includes(side) && ui.text('hint').includes(g.ticketGate));
    g.x=g.tx=g.gate.xs[1-g.gate.correct];
    g.z=g.gate.z-74;
    ui.tick(25);
    assert.match(ui.text('hint'),/走错/);
    assert.ok(ui.text('hint').includes(side));
    g.place(g.gate.xs[g.gate.correct]);
    ui.tick(700);
    assert.equal(g.needs,'end');
    assert.match(ui.text('hint'),/刷证/);
    assert.ok(ui.text('hint').includes(g.ticketGate));
    ui.tap('reader');
    assert.equal(hint.attrs['data-stop'],'');
    assert.equal(ui.text('clockLabel'),'检票成功');
  }
  assert.equal(directions.size,2);
});

test('local station voice never queues repeats, silences on pause or mute, and resets per run', () => {
  const ui=boot(501);
  const calls=[];
  let stops=0;
  ui.win.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
  ui.win.speechSynthesis={
    getVoices:()=>[{lang:'zh-CN',localService:false},{lang:'zh-CN',localService:true}],
    speak(line){calls.push(line)}, cancel(){stops++}
  };
  ui.click('go');ui.down('KeyW');
  for(let n=0;n<10;n++)ui.tick(20);
  assert.equal(calls.length,1);
  assert.ok(calls[0].voice.localService);
  ui.click('pause');
  assert.equal(stops,1);
  ui.click('resume');ui.tick(50);
  assert.equal(calls.length,1);
  ui.key('KeyR');ui.down('KeyW');ui.tick(100);
  assert.equal(calls.length,2);
  ui.click('sound');
  assert.equal(stops,2);
  ui.key('KeyR');ui.down('KeyW');ui.tick(100);
  assert.equal(calls.length,2);
  assert.match(ui.text('hint'),/右下角喊借过/);
  ui.click('sound');
  ui.win.speechSynthesis.getVoices=()=>[{lang:'zh-CN',localService:false}];
  ui.key('KeyR');ui.down('KeyW');ui.tick(100);
  assert.equal(calls.length,2);
});

test('a late approach combines the last call and direction instead of interrupting one voice with another', () => {
  const ui=boot(501,undefined,undefined,'?start=hall');
  const g=ui.inspect().game;
  const calls=[];
  ui.win.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
  ui.win.speechSynthesis={
    getVoices:()=>[{lang:'zh-CN',localService:true}],
    speak(line){calls.push(line.text)},cancel(){}
  };
  ui.tap('lookup');
  g.z=4460;g.waves=[];g.t=g.limit-11;
  ui.tap('pocket');
  assert.equal(ui.elements.hint.attrs['data-stop'],'即将停检');
  assert.ok(calls[0].includes(g.ticketGate));
  g.z=4680;
  ui.tick(500);
  assert.equal(calls.length,1);
});

test('reader call waits for a missed tap, yields to the phone and stops after the scan', () => {
  const ui=boot(501,undefined,undefined,'?start=hall');
  const g=ui.inspect().game;
  const calls=[];
  let stops=0;
  ui.win.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
  ui.win.speechSynthesis={
    getVoices:()=>[{lang:'zh-CN',localService:true}],
    speak(line){calls.push(line.text)},cancel(){stops++}
  };
  ui.tap('lookup');
  g.z=g.gate.z-74;
  g.x=g.tx=g.gate.xs[g.gate.correct];
  g.waves=[];
  ui.tick(100);
  assert.equal(g.needs,'end');
  ui.tick(900);
  assert.equal(calls.length,0);
  ui.tap('pocket');
  ui.tick(950);
  assert.equal(calls.length,0);
  ui.tick(600);
  assert.equal(calls.length,1);
  assert.match(calls[0],/刷证/);
  ui.tick(1000);
  assert.equal(calls.length,1);
  ui.tap('reader');
  assert.equal(stops,1);
  assert.ok(g.checkedInAt!=null);
});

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

for (const [index, kind] of ['metro', 'up', 'check'].entries()) {
  test(kind + ' preserves travellers, order and progress through pause, background and canvas recovery', () => {
    const ui = boot(0);
    ui.click('go');
    const g = ui.inspect().game;
    g.next = g.stage = index;
    g.z = g.gate.z - 328;
    ui.down('KeyW');
    ui.tick(350);
    assert.equal(g.gate.kind, kind);
    assert.ok(g.gate.age > 0);
    if (kind === 'up') assert.ok(g.gate.riders.length);
    else assert.ok(g.gate.qs.every(q => q.remaining.length && q.behind));
    const snapshot = () => JSON.stringify([g.z, g.t, g.energy, g.gates, g.waves]);
    const before = snapshot(), age = g.gate.age;
    ui.click('pause');
    ui.win.send('blur');
    ui.doc.hidden = true;
    ui.doc.send('visibilitychange');
    ui.win.send('pagehide');
    ui.elements.world.send('contextlost');
    ui.tick(60000);
    ui.win.send('resize');
    ui.elements.world.send('contextrestored');
    ui.click('resume');
    assert.equal(ui.inspect().mode, 'paused');
    ui.doc.hidden = false;
    ui.doc.send('visibilitychange');
    assert.equal(ui.inspect().mode, 'paused');
    ui.click('resume');
    assert.equal(ui.inspect().mode, 'run');
    assert.equal(ui.inspect().game, g);
    assert.equal(snapshot(), before);
    assert.equal(g.forward, false);
    // A queued animation frame whose timestamp precedes resume must be ignored.
    ui.tick(-900);
    ui.tick(920);
    assert.ok(g.gate.age > age && g.gate.age <= age + .021);
  });
}

for (const signal of ['visibilitychange', 'freeze', 'contextlost', 'hidden frame']) {
  test(signal + ' alone pauses before the crowd can advance', () => {
    const ui = boot(14);
    ui.click('go');
    ui.down('KeyW');
    ui.tick(100);
    const g = ui.inspect().game, before = JSON.stringify([g.t, g.waves]);
    if (signal === 'contextlost') ui.elements.world.send(signal);
    else if (signal === 'freeze') ui.doc.send(signal);
    else {
      ui.doc.hidden = true;
      if (signal === 'visibilitychange') ui.doc.send(signal);
    }
    ui.tick(1000);
    assert.equal(ui.inspect().mode, 'paused');
    assert.equal(JSON.stringify([g.t, g.waves]), before);
  });
}

test('pause freezes a fall and retry starts on the feet without buffered input', () => {
  const ui = boot(1001);
  ui.click('go');
  const { game } = ui.inspect();
  ui.key('KeyE');
  ui.down('KeyW');
  ui.down('Space');
  for (let i = 0; i < 110 && !game.fall; i++) {
    if (game.inDoor) game.place(game.doorAim);
    if (game.z > 210) game.place(190);
    ui.tick(50);
  }
  assert.ok(game.fall);
  assert.equal(ui.text('actSub'), '摔倒了');
  const { age } = game.fall, { z } = game;
  ui.click('pause');
  ui.tick(1000);
  assert.equal(game.fall.age, age);
  ui.click('resume');
  ui.tick(850);
  assert.equal(game.z, z);
  assert.equal(ui.text('actSub'), '起身中');
  ui.click('pause');
  ui.click('retry');
  const next = ui.inspect().game;
  assert.equal(next.fall, null);
  assert.ok(!next.forward && !next.holding && !next.locked);
  assert.equal(next.z, 0);
});

function front(storage,search='',touch=true){
 const ui=boot(31,storage,()=>12,search,true,touch);
 assert.equal(ui.inspect().mode,'home');
 assert(!ui.hidden('home')&&ui.hidden('boarding')&&ui.hidden('cover')&&ui.hidden('welcome')&&ui.hidden('play'));
 assert.equal(ui.inspect().game,null);
 return ui
}
test('First visit opens the title scene, one tap starts the metro and the first hint is only shown once',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const ui=front(storage);
 assert.equal(ui.text('homeFrom'),'上海虹桥');assert.equal(ui.text('homeTo'),'杭州东');
 assert.equal(ui.text('homeCode'),'G7395');assert.equal(ui.text('homeRoleText'),'大学生');
 assert.doesNotMatch(html,/先练一遍|再练一次|不计时练习|跳过练习|id="practice"/);
 ui.key('KeyW');ui.key('KeyQ');ui.tick(7000);
 assert.equal(ui.inspect().game,null);assert(!data.has('hq-last-challenge'));
 ui.click('homeGo');ui.tick(900);
 const game=ui.inspect().game;
 assert.equal(ui.inspect().mode,'run');
 assert(ui.hidden('home')&&ui.hidden('cover')&&!ui.hidden('play'));
 assert.equal(game.city.id,'shanghai');assert(!game.work&&!game.tour);assert.equal(game.limit,54);
 assert.equal(game.t,0);assert.equal(game.needs,'excuse');
 assert(ui.hidden('firstTip'));assert.match(ui.text('hint'),/右下角喊借过/);
 ui.tap('act');ui.tick(100);
 assert(game.t>0);assert(!ui.hidden('firstTip'));assert(ui.hidden('opening'));
 assert.match(ui.text('hint'),/按住蓝键往[左右]拨/);
 ui.touch('forward','down',1);ui.tick(80);assert(ui.hidden('firstTip'));ui.touch('forward','up',1);
 ui.click('pause');ui.click('retry');assert(ui.hidden('firstTip'));
 const reopened=front(storage);
 reopened.click('homeGo');reopened.tap('act');reopened.tick(100);assert(reopened.hidden('firstTip'));
 ui.click('pause');ui.click('menu');assert.equal(ui.inspect().mode,'menu');
 ui.click('touristRole');ui.click('go');assert.equal(ui.inspect().mode,'outing');
 ui.click('nightBack');ui.click('workerRole');ui.click('go');assert.equal(ui.inspect().mode,'packing');
 ui.click('packBack');ui.click('studentRole');ui.click('station-wuhan');ui.key('Enter');
 assert.equal(ui.inspect().game.city.id,'wuhan');assert(ui.hidden('firstTip'));
 for(const retry of [()=>{ui.click('pause');ui.click('retry')},()=>ui.key('KeyR')]){
  const before=ui.inspect().game;retry();
  assert.equal(ui.inspect().mode,'run');assert.notEqual(before,ui.inspect().game);
  assert(ui.hidden('welcome')&&ui.hidden('firstTip'));assert(Number.isFinite(ui.inspect().game.limit))
 }
});
test('Hangzhou, Wuhan and Zhengzhou start on the platform and only move with the blue rail',()=>{
 for(const city of ['hangzhou','wuhan','zhengzhou']){
  const ui=boot(31,undefined,()=>12,'?start=metro&station='+city,true);
  for(let tries=0;tries<2;tries++){
   assert.equal(ui.inspect().mode,'run');
   const g=ui.inspect().game,z=g.z;
   assert.equal(g.city.id,city);
   assert(!g.inDoor && !g.needs && !g.locked);
   assert(ui.hidden('welcome') && ui.hidden('firstTip') && ui.hidden('reader'));
   assert.match(ui.text('hint'),/按住蓝轨.*站台/);
   assert.doesNotMatch(ui.labels('hint','moveLabel','actLabel','actSub','introText'),/借过|挤下车|喊话/);
   assert(ui.elements.forward.classList.contains('guide'));
   assert(!ui.elements.act.classList.contains('guide'));
   ui.touch('act','down',1);ui.tick(900);ui.touch('act','up',1);
   assert.equal(g.t,0);assert.equal(g.z,z);
   ui.touch('forward','down',2);ui.tick(100);ui.touch('forward','cancel',2);
   assert(g.t>0 && g.z>z && !g.forward);
   const paused=g.z;ui.tick(100);assert.equal(g.z,paused);
   assert(!g.events.some(e=>['excuse','squeeze','door'].includes(e.name)));
   if(!tries){
    ui.click('pause');ui.click('retry');assert.notEqual(ui.inspect().game.seed,g.seed)
   }
  }
 }
});
test('a platform start leaves the first crowded-car swipe hint available across station changes and reloads',()=>{
 for(const reload of [false,true]){
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  let ui=front(storage,'?station=hangzhou');
  ui.click('homeHelp');assert(ui.hidden('tipDoor'));ui.click('understood');
  ui.click('homeGo');assert(!ui.inspect().game.inDoor);
  if(reload){ui=front(storage);ui.click('chooseTrip')}
  else{ui.click('pause');ui.click('menu')}
  ui.click('station-guangzhou');ui.click('go');
  assert.equal(ui.inspect().game.needs,'excuse');
  ui.tap('act');ui.tick(100);assert(!ui.hidden('firstTip'));
  ui.click('pause');ui.click('retry');ui.tap('act');ui.tick(100);assert(ui.hidden('firstTip'));
  ui.click('pause');ui.click('menu');ui.click('toHome');
  ui.click('homeHelp');assert(!ui.hidden('tipDoor'))
 }
});
test('the dedicated door preview still showcases a carriage when linked from a platform station',()=>{
 const ui=boot(31,undefined,()=>12,'?start=door&station=hangzhou',true);
 assert.equal(ui.inspect().game.city.id,'shanghai');
 assert.equal(ui.inspect().game.workerPreview,'door');
 assert.equal(ui.inspect().game.needs,'excuse')
});
test('The door asks for a tap, then a swipe, even when the device reports zero touch points',()=>{
 for(const seed of [500,505])for(const touch of [false,true]){
  const ui=boot(seed,undefined,()=>12,'',true,touch);
  ui.click('homeGo');const g=ui.inspect().game;
  ui.tick(3600);
  assert.equal(g.t,0);assert(ui.hidden('opening')&&ui.hidden('firstTip'));
  assert(ui.elements.play.classList.contains('asking'));
  assert.match(ui.text('hint'),/点.*右下角.*借过/);
  assert.doesNotMatch(ui.labels('hint','actSub','moveLabel'),/蓝轨|按 [WE]|W 键/);
  ui.tap('lookup');ui.tick(60);assert(ui.hidden('reader'));ui.tap('reader');ui.tap('act');assert.equal(g.needs,'excuse');
  ui.tap('lookup');ui.tick(60);assert(ui.hidden('reader'));
  assert.equal(ui.text('actLabel'),'借过！');assert(ui.elements.act.classList.contains('guide'));
  ui.touch('act','down',7);ui.tick(60);assert(!g.holding);
  ui.touch('act','up',7);
  assert(!ui.elements.act.classList.contains('guide'));
  assert.equal(g.events.filter(e=>e.name==='excuse').length,1);
  assert(!ui.elements.play.classList.contains('asking'));
  assert(!ui.hidden('firstTip')&&ui.hidden('opening')&&ui.hidden('reader'));
  assert.equal(ui.text('moveLabel'),'按住往'+(g.opening.side===1?'右':'左')+'挤');
  ui.click('pause');ui.tick(3600);assert(ui.hidden('firstTip'));
  ui.click('resume');assert(!ui.hidden('firstTip'));
  for(let i=0;i<4;i++)ui.tick(780);
  assert.equal(g.needs,'');assert(ui.hidden('reader')&&ui.hidden('opening')&&!ui.hidden('firstTip'));
  assert.match(ui.text('hint'),/按住蓝键往[左右]拨/);
  assert.equal(g.z,0);
  assert.equal(g.events.filter(e=>e.name==='excuse').length,1)
 }
});
test('Help is optional and returns to the title without starting or consuming a challenge',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const ui=front(storage,'',false);
 for(const close of [()=>ui.click('understood'),()=>ui.key('Escape')]){
  ui.click('homeHelp');assert.equal(ui.inspect().mode,'welcome');
  assert(!ui.hidden('welcome'));assert.match(html,/id="tipMove">按住蓝轨前进/);assert.doesNotMatch(ui.text('tipMove'),/W/);
  ui.tick(2000);ui.key('KeyW');close();
  assert.equal(ui.inspect().mode,'home');assert(ui.hidden('welcome')&&!ui.hidden('home'));
  assert(!data.has('hq-last-challenge'))
 }
 ui.click('homeGo');assert.equal(ui.inspect().mode,'run');assert.equal(ui.inspect().game.t,0)
});
test('Reduced motion freezes the passengers but redraws the ticket, speaker and difficulty after each tap',()=>{
 const ui=front(undefined,'?station=beijing');
 const {motion,frontFrames}=ui.win;
 motion.matches=true;motion.send('change');ui.tick(100);
 assert.deepEqual(frontFrames.at(-1),['beijing','student',0,false,true]);
 const before=frontFrames.length;
 ui.tick(2600);assert.equal(frontFrames.length,before);
 for(const [id,label,role,tight,sound] of [
   ['homeSound','赶车去','student',false,false],
   ['homeLevel','赶车去','student',true,false],
   ['homeRole','赶车回家','worker',true,false],
   ['homeRole','赶末班车','tourist',true,false]
 ]){
   ui.click(id);ui.tick(80);
   assert.deepEqual(frontFrames.at(-1),['beijing',role,0,tight,sound]);
   assert.equal(ui.text('homeGo'),label)
 }
 ui.doc.hidden=true;ui.doc.send('visibilitychange');ui.tick(5000);
 ui.doc.hidden=false;ui.doc.send('visibilitychange');ui.tick(90);
 assert.equal(frontFrames.length,before+5);
 assert.deepEqual(frontFrames.at(-1),['beijing','tourist',0,true,false]);
 motion.matches=false;motion.send('change');ui.tick(80);
 assert(frontFrames.at(-1)[2]>0);assert.equal(ui.inspect().game,null)
});
test('Home sound is shared with play and quick difficulty matches the selected ticket after restoring the page',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const ui=front(storage,'?station=zhengzhou',false);
 ui.click('homeLevel');ui.click('homeSound');ui.tick(100);
 ui.doc.hidden=true;ui.doc.send('visibilitychange');ui.tick(4500);
 ui.doc.hidden=false;ui.doc.send('visibilitychange');ui.elements.frontArt.send('contextrestored');ui.tick(80);
 assert.equal(ui.inspect().mode,'home');assert(!data.has('hq-last-challenge'));
 assert.equal(ui.text('homeFrom'),'郑州东');assert.equal(ui.text('homeLevelText'),'压线模式');
 assert.equal(front(storage).text('homeLevelText'),'压线模式');
 assert.equal(ui.elements.homeSound.attrs['aria-label'],'开启声音');
 ui.key('Enter');assert.equal(ui.inspect().game.limit,45);
 assert.match(ui.text('hint'),/按住蓝轨/);ui.touch('forward','down',2);ui.tick(80);ui.touch('forward','up',2);
 assert(ui.hidden('firstTip'));assert.equal(ui.elements.sound.attrs['aria-label'],'开启声音');
 ui.click('sound');ui.click('pause');ui.click('menu');ui.click('toHome');
 assert.equal(ui.elements.homeSound.attrs['aria-label'],'关闭声音')
});
test('Quick role changes immediately carry over to a new visit without drawing a run',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const ui=front(storage,'?station=beijing');
 for(const [role,mode] of [['worker','packing'],['tourist','outing'],['student','run']]){
  ui.click('homeRole');ui.tick(200);
  assert.equal(ui.inspect().mode,'home');assert(!data.has('hq-last-challenge'));
  const saved=JSON.parse(data.get('hq-home-trip-v1'));
  assert.equal(saved.role,role);assert.equal(saved.station,'beijing');
  const restored=front(storage);
  restored.click('homeGo');assert.equal(restored.inspect().mode,mode);
  assert(restored.hidden('home')&&restored.hidden('cover'));
  if(mode==='outing')assert.equal(restored.inspect().trip.city.id,'beijing');
  if(mode==='run')assert.equal(restored.inspect().game.city.id,'beijing')
 }
});
test('Trip settings return to the title, survive reload and never override a direct run',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const ui=front(storage);
 ui.click('chooseTrip');assert.equal(ui.inspect().mode,'menu');
 assert(ui.hidden('home')&&!ui.hidden('cover'));
 ui.click('station-wuhan');ui.click('level');ui.click('toHome');
 assert.equal(ui.inspect().mode,'home');
 assert(!data.has('hq-last-challenge'));
 const restored=front(storage);
 restored.click('homeGo');
 assert.equal(restored.inspect().game.city.id,'wuhan');assert.equal(restored.inspect().game.limit,45);
 restored.click('pause');restored.click('menu');restored.click('workerRole');restored.key('Escape');
 assert.equal(restored.inspect().mode,'home');assert(!restored.hidden('home'));
 const worker=front(storage);
 worker.key('Enter');assert.equal(worker.inspect().mode,'packing');
 const direct=boot(31,storage,()=>12,'?start=metro',true);
 assert.equal(direct.inspect().mode,'welcome');assert(!direct.hidden('tipDoor'));
 direct.click('understood');
 assert.equal(direct.inspect().mode,'run');assert.equal(direct.inspect().game.city.id,'shanghai');
 assert.equal(direct.inspect().game.limit,54);
 const tour=front(storage,'?role=tourist&station=hangzhou');
 tour.click('homeGo');assert.equal(tour.inspect().trip.city.id,'hangzhou')
});
test('A malformed saved route cannot block the default departure',()=>{
 for(const bad of ['{','null','[false]',JSON.stringify({role:'bogus',station:'__proto__',tight:'no'})]){
  const ui=front({getItem:k=>k==='hq-home-trip-v1'?bad:null});
  ui.click('homeGo');
  assert.equal(ui.inspect().mode,'run');assert.equal(ui.inspect().game.city.id,'shanghai');
  assert.equal(ui.inspect().game.limit,54)
 }
});
test('Previous lessons and existing players need no new guide',()=>{
 for(const data of [{'hq-welcome-v1':'done'},{'hq-lesson-v3':'done'},{'hq-last-challenge':'0'}]){
  const ui=front({getItem:k=>data[k]});
  ui.click('homeGo');assert.equal(ui.inspect().mode,'run');
  assert(ui.hidden('welcome')&&ui.hidden('firstTip'))
 }
});
test('Blocked persistent storage still allows the first visit and never reopens during a session',()=>{
 const fail=()=>{throw new Error('No storage')};
 const ui=front({getItem:fail,setItem:fail});
 ui.click('chooseTrip');ui.click('go');assert(ui.hidden('firstTip'));
 ui.tap('act');ui.tick(100);assert(!ui.hidden('firstTip'));
 ui.tap('lookup');ui.tick(100);assert(ui.hidden('firstTip'));
 ui.click('pause');ui.click('menu');ui.click('toHome');ui.click('homeGo');ui.tap('act');ui.tick(100);
 assert.equal(ui.inspect().mode,'run');assert(ui.hidden('welcome')&&ui.hidden('firstTip'))
});

// Exclude the former challenge lengths without rejecting :45 or :54 on a clock.
const oldDuration = /(?:^|[^\d.:])(?:54|45)(?:\.0+)?\s*(?:秒|s\b)/;
const resultCopy = ui => ui.labels('finishTitle', 'best', 'score', 'quip', 'stats');

test('the initial markup, including accessible labels, omits the old second limits', () => {
  assert.equal(html.match(oldDuration)?.[0], undefined);
});

function checkDashboard(ui){
  assert.ok(ui.hidden('phone'));
  assert.doesNotMatch(ui.labels('time','clockLabel','stage','meter','hint','sender','preview','phoneLabel','gateNumber'),/\d{1,2}:\d{2}/);
}
function clearOffer(ui){
  if(ui.hidden('offer'))return;
  assert.equal(ui.text('phoneTime'),'');
  ui.tap('dismiss');
  assert.ok(ui.hidden('offer') && !ui.hidden('phone'));
}
function checkTime(ui,expected){
  checkDashboard(ui);
  ui.key('KeyQ');
  assert.equal(ui.hidden('phone'),false);
  clearOffer(ui);
  assert.equal(ui.text('phoneTime'),expected);
  ui.key('KeyQ');
  checkDashboard(ui);
}

for (const [level, start, moving, stopped, resumed] of [
  ['ordinary', '18:46:00', '18:46:10', '18:46:40', '18:46:50'],
  ['tight', '18:47:30', '18:47:40', '18:48:10', '18:48:20']
]) {
  test(level + ' clock runs at 10x behind the phone and freezes only on pause', () => {
    const ui = boot(14);
    if (level === 'tight') ui.click('level');
    ui.click('go');
    checkDashboard(ui);
    assert.equal(ui.text('clockLabel'),'正在检票');
    ui.down('Space');
    ui.tick(1000);
    ui.up('Space');
    assert.equal(ui.inspect().game.t,0);
    ui.down('KeyW');
    ui.tick(1000);
    ui.up('KeyW');
    checkTime(ui,moving);
    const { z } = ui.inspect().game;
    for (let i = 0; i < 3; i++) ui.tick(1000);
    assert.equal(ui.inspect().game.z, z);
    checkTime(ui,stopped);
    ui.click('pause');
    ui.tick(5000);
    checkDashboard(ui);
    ui.click('resume');
    checkTime(ui,stopped);
    ui.tick(1000);
    checkTime(ui,resumed);
    ui.click('pause');
    ui.click('retry');
    ui.tick(1000);
    checkTime(ui,start);
  });

  test(level + ' hides time before and during the run, reports the cutoff after a miss', () => {
    const ui = boot(10);
    if (level === 'tight') ui.click('level');
    assert.doesNotMatch(html,/\d{2}:\d{2}/);
    assert.doesNotMatch(ui.labels('introText','go'),/\d{2}:\d{2}|分钟|分半/);
    assert.doesNotMatch(ui.labels(), oldDuration);
    ui.click('go');
    ui.click('pause');
    checkDashboard(ui);
    ui.click('resume');
    ui.finish();
    assert.equal(ui.inspect().game.time,0);
    assert.match(resultCopy(ui), /18:55/);
    assert.doesNotMatch(ui.labels(), oldDuration);
    ui.click('again');
    checkTime(ui,start);
  });
}

test('A direct station link in a WebView reporting no touch points still shows mobile instructions',()=>{
 const ui=boot(35,null,()=>12,'?start=metro&station=shanghai',true,false);
 assert.equal(ui.inspect().mode,'welcome');assert.match(html,/id="tipMove">按住蓝轨前进/);assert.doesNotMatch(ui.text('tipMove'),/W/);
 ui.tick(5000);ui.click('understood');assert.equal(ui.inspect().mode,'run');
 assert.equal(ui.inspect().game.t,0);checkTime(ui,'18:46:00')
});

test('checking the phone starts only the clock, handles a reply once and remembers the ticket', () => {
  const ui = boot(3);
  ui.click('go');
  const g = ui.inspect().game;
  assert.ok(!ui.hidden('unread'));
  ui.touch('lookup', 'down', 1);
  ui.elements.lookup.onclick({detail:1});
  assert.ok(!ui.hidden('phone') && ui.hidden('unread'));
  assert.equal(ui.text('phoneGate'),g.gates[3].labels[g.gates[3].correct]);
  assert.equal(ui.text('trainNumber'),'G7395');
  assert.equal(ui.text('cutoff'),'18:55');
  assert.equal(ui.text('departure'),'19:00');
  clearOffer(ui);
  ui.tick(1000);
  assert.equal(ui.text('phoneTime'),'18:46:10');
  assert.equal(g.z,0);
  assert.match(ui.text('reply'),/刚到虹桥/);
  ui.tap('reply');
  assert.match(ui.labels('messages'),/刚到虹桥！/);
  ui.tap('pocket');
  assert.equal(ui.text('gateNumber'),g.ticketGate);
  assert.ok(ui.hidden('phone') && ui.hidden('unread'));
  ui.tick(1000);
  ui.tick(1000);
  assert.ok(!ui.hidden('unread'));
  ui.key('KeyQ');
  assert.ok(ui.elements.reply.disabled && ui.hidden('unread'));
  assert.match(ui.labels('messages'),/注意看路/);
  ui.click('pause');
  assert.ok(ui.hidden('phone'));
  ui.click('retry');
  assert.doesNotMatch(ui.labels('messages'),/刚到虹桥|注意看路/);
  assert.equal(ui.text('phoneGate'),'');
  assert.equal(ui.text('gateNumber'),'');
  checkTime(ui,'18:46:00');
});

test('the phone allows movement, drains sprint, keeps the queue moving and blocks scanner taps', () => {
  const ui = boot(501);
  ui.click('go');
  const g = ui.inspect().game;
  g.waves = [];
  g.z = 185; // Clear of the crowd, on the platform.
  ui.touch('forward','down',1);
  ui.touch('lookup','down',2);
  ui.touch('act','down',3);
  ui.tick(300);
  assert.ok(g.running && g.energy < 100 && g.z > 225);
  ui.touch('forward','up',1);
  ui.touch('act','up',3);
  const z = g.z;
  ui.tick(100);
  assert.equal(g.z,z);
  assert.ok(!ui.hidden('phone'));
  ui.key('KeyQ');
  g.z = g.gate.z - 328;
  ui.down('KeyW');
  ui.tick(50);
  g.place(g.gate.xs[g.gate.direct]);
  ui.key('KeyQ');
  assert.match(ui.text('reply'),/出站口/);
  ui.tap('reply');
  for (let i=0;i<80 && !g.needs;i++) ui.tick(100);
  assert.equal(g.needs,'metro');
  assert.ok(ui.hidden('reader') && !ui.hidden('phone'));
  assert.match(ui.text('hint'),/收起手机/);
  ui.key('KeyE');
  ui.tap('reader');
  assert.equal(g.needs,'metro');
  ui.tap('lookup');
  assert.ok(!ui.hidden('reader') && !g.gate.ready);
  ui.tap('reader');
  assert.ok(g.gate.ready);
});

test('leaving the ticket open cannot delay the last call or the cutoff', () => {
  const ui = boot(202);
  ui.click('go');
  ui.key('KeyQ');
  clearOffer(ui);
  for(let i=0;i<43;i++) ui.tick(1000);
  assert.match(ui.text('railNotice'),/即将停检/);
  assert.equal(ui.text('phoneTime'),'18:53:10');
  for(let i=0;i<11;i++) ui.tick(1000);
  assert.ok(ui.hidden('phone'));
  assert.equal(ui.inspect().game.outcome,'lose');
  assert.equal(ui.inspect().game.time,0);
});

for (const late of [false,true]) test(late ? 'a last-second scan holds at 18:54:59' : 'results show the time and chosen gate after a mobile lookup', () => {
  const ui = boot(501);
  ui.click('go');
  const g = ui.inspect().game;
  let scannedAt;
  assert.ok(!ui.hidden('lookup') && ui.hidden('phone'));
  assert.equal(g.ticketGate, '');
  ui.down('KeyW');
  ui.down('Space');
  for (let n = 0; n < 600 && !g.outcome; n++) {
    if (g.canCheckGate && (!late || g.stage>=3)) {
      assert.equal(ui.hidden('lookup'), false);
      assert.equal(ui.hidden('gateNumber'), true);
      assert.doesNotMatch(ui.labels(), /1[2-5]A/);
      ui.key('KeyE');
      assert.equal(g.ticketGate, '');
      if (late) ui.key('KeyQ');
      else ui.tap('lookup');
      assert.match(g.ticketGate, /^1[2-5]A$/);
      assert.ok(g.forward && g.holding);
      assert.equal(ui.text('gateNumber'), g.ticketGate);
      assert.equal(ui.hidden('phone'), false);
      assert.equal(ui.text('phoneGate'),g.ticketGate);
      if(!late)ui.tap('reply');
      if (late) ui.key('KeyQ');
      else ui.tap('lookup');
      assert.equal(ui.hidden('gateNumber'), false);
      assert.equal(ui.hidden('phone'), true);
    }
    if (g.inDoor) g.place(g.doorAim);
    if (g.fork) ui.key(g.fork.direct===1?'KeyD':'KeyA');
    if (g.needs) {
      if (g.needs === 'end') {
        ui.up('KeyW');
        if (late) {
          // Leave 50 ms for the scan even when time is a whole second plus rounding error.
          while (g.time * 1000 - 50 > 1000) ui.tick(1000);
          ui.tick(g.time * 1000 - 50);

        }
        ui.key('KeyQ');
        scannedAt = ui.text('phoneTime');
        if(late) assert.equal(scannedAt,'18:54:59');
        ui.key('KeyQ');
      }
      ui.key('KeyE');
      if(!ui.hidden('callScreen')){
        assert.ok(late && g.needs==='metro');
        ui.tap('answerMom');
        ui.tap('finishCall');
        ui.key('KeyE');
      }
      if (scannedAt) {
        ui.tick(1000);
        checkDashboard(ui);
        assert.equal(g.elapsed,g.checkedInAt);
        assert.equal(ui.text('clockLabel'), '检票成功');
        ui.down('KeyW');
      }
    } else if (g.focus) {
      const { labels, fast, qs, xs } = g.gate;
      const lane = labels ? labels.indexOf(ui.text('gateNumber')) : g.gate.direct ?? fast ?? qs.reduce((best, q, i) => q.end < qs[best].end ? i : best, 0);
      g.place(xs[lane]);
    } else if (g.block) g.place(g.block.x < 180 ? 290 : 70);
    ui.tick(100);
  }
  assert.equal(g.outcome, 'win');
  assert.equal(ui.inspect().mode, 'result');
  assert.match(scannedAt, /^18:(?:4[6-9]|5[0-4]):[0-5]\d$/);
  assert.ok(ui.text('score').includes(scannedAt));
  assert.ok(ui.text('score').includes(g.ticketGate));
  assert.ok(ui.text('best').includes(scannedAt));
  assert.doesNotMatch(ui.labels(), oldDuration);
  ui.click('again');
  assert.ok(!ui.hidden('lookup') && ui.hidden('phone') && ui.hidden('gateNumber'));
  assert.equal(ui.text('gateNumber'), '');
});

test('the run expires exactly at 18:55:00 in both modes', () => {
  const { Rush } = require('../dist/game.js');
  for (const limit of [54,45]) {
    const g = new Rush(501, undefined, limit);
    for (let frame=1; frame<limit*120; frame++) g.tick(1/120);
    assert.equal(g.outcome, null);
    g.tick(1/120);
    assert.equal(g.outcome, 'lose');
    assert.equal(g.time, 0);
  }
});

test('notifications open their sender without moving the runner or reading other conversations', () => {
  const ui = boot(81);
  ui.click('go');
  ui.key('KeyQ');
  clearOffer(ui);
  ui.tap('pocket');
  for(let i=0;i<5;i++)ui.tick(1000);
  checkDashboard(ui);
  assert.equal(ui.text('unread'),'1');
  assert.equal(ui.hidden('banner'),false);
  const first=ui.text('sender').endsWith('朋友')?'friend':'advisor';
  const other=first==='friend'?'advisor':'friend';
  const preview=ui.text('preview');
  assert.match(ui.text('sender'),/^微信 · (朋友|辅导员)$/);
  ui.tap('banner');
  assert.equal(ui.hidden('phone'),false);
  assert.ok(ui.hidden('offer'));
  assert.equal(ui.text('phoneTime'),'18:46:50');
  assert.ok(ui.labels('messages').includes(preview));
  assert.equal(ui.elements[first].attrs['aria-pressed'],'true');
  assert.equal(ui.inspect().game.z,0);
  ui.tap('reply');
  assert.ok(ui.elements.reply.disabled);
  for(let i=0;i<5;i++)ui.tick(1000);
  assert.equal(ui.elements[first].attrs['aria-pressed'],'true');
  assert.equal(ui.text(other+'Count'),'1');
  assert.equal(ui.hidden(other+'Count'),false);
  ui.tap(other);
  assert.equal(ui.hidden(other+'Count'),true);
  assert.ok(!ui.labels('messages').includes(preview));
  ui.tap('reply');
  assert.ok(ui.elements.reply.disabled);
  ui.tap(first);
  assert.ok(ui.labels('messages').includes(preview));
  ui.tap('pocket');
  const before=ui.text('unread');
  ui.click('pause');
  ui.tick(9000);
  ui.click('resume');
  ui.tick(20);
  assert.equal(ui.text('unread'),before);
  ui.click('pause');
  ui.click('retry');
  assert.equal(ui.text('unread'),'1');
  assert.ok(ui.hidden('banner'));
  ui.tap('lookup');
  assert.match(ui.labels('messages'),/到哪儿啦/);
  ui.tap('friend');
  assert.ok(ui.elements.reply.disabled);
  assert.doesNotMatch(ui.labels('messages'),/充电器|早八|虹桥|周末/);
});

test('both difficulties get recurring messages for every sender, even with no replies', () => {
  const {RunChats}=require('../dist/wechat.js');
  for(const limit of [45,54])for(const speed of [0,.5,.999]){
    const chats=new RunChats(()=>speed,limit);
    let at=0;
    for(let i=1;i<limit*10;i++){
      if(!chats.tick(i/10))continue;
      assert.ok(i/10-at<5.2);
      at=i/10;
    }
    assert.ok(limit-at<5.2);
    const all=Object.values(chats.threads).flatMap(thread=>{
      assert.ok(thread.unread>=3);
      assert.equal(thread.unread,thread.history.length);
      return thread.history.map(m=>m.text);
    });
    assert.equal(all.length,chats.unread);
    assert.equal(new Set(all).size,all.length);
    assert.doesNotMatch(all.join(' '),/\d{2}:\d{2}/);
    chats.select('advisor');
    assert.ok(chats.unread>0);
    assert.equal(chats.current.unread,0);
  }
});

test('ads cover only the clock and closing one neither pauses nor fires a station action', () => {
  for(const key of [true,false]){
    const ui=boot(3);
    ui.click('go');
    const g=ui.inspect().game;
    ui.touch('forward','down',1);
    ui.touch('lookup','down',2);
    assert.ok(!ui.hidden('offer') && !ui.hidden('phone'));
    assert.equal(ui.text('phoneTime'),'');
    assert.equal(ui.elements.journey.attrs['aria-hidden'],'true');
    assert.match(ui.text('offerShop'),/广告/);
    assert.match(ui.labels('messages'),/到哪儿啦/);
    assert.equal(ui.text('phoneGate'),g.ticketGate);
    ui.tick(550);
    assert.ok(g.forward && g.z>0 && g.time<g.limit);
    assert.equal(ui.text('phoneTime'),'');
    if(key)ui.key('Escape');
    else ui.touch('dismiss','down',3);
    assert.equal(ui.inspect().mode,'run');
    assert.ok(ui.hidden('offer') && !ui.hidden('phone'));
    assert.equal(ui.elements.journey.attrs['aria-hidden'],'false');
    assert.equal(ui.text('phoneTime'),'18:46:05');
    assert.equal(g.events.length,0);
    ui.tap('pocket');
    ui.tap('lookup');
    assert.ok(ui.hidden('offer'));
  }
});

test('low priority banners can be ignored or dismissed without touching important messages', () => {
  const ui=boot(501);
  ui.click('go');
  ui.key('KeyW');
  let dismissed=false,expired=false,chatAfter=false;
  for(let n=0;n<360;n++){
    const count=ui.text('unread');
    ui.tick(100);
    if(ui.hidden('banner'))continue;
    if(!ui.elements.banner.classList.contains('minorNotice')){
      if(dismissed)chatAfter=true;
      assert.match(ui.text('sender'),/^微信/);
      continue;
    }
    assert.equal(ui.text('unread'),count);
    assert.ok(ui.hidden('phone'));
    if(!dismissed){
      ui.tap('banner');
      assert.ok(ui.hidden('banner') && ui.hidden('phone'));
      assert.equal(ui.text('unread'),count);
      assert.equal(ui.inspect().game.ticketGate,'');
      dismissed=true;
    }else{
      const text=ui.text('preview');
      ui.tick(900);ui.tick(900);
      assert.ok(ui.hidden('banner')||ui.text('preview')!==text);
      expired=true;
      break;
    }
  }
  assert.ok(dismissed && expired && chatAfter);
  ui.click('pause');ui.click('retry');
  assert.ok(ui.hidden('banner') && ui.hidden('offer'));
  assert.equal(ui.text('unread'),'1');
});

test('phone offers vary, respect chat and reader priority, and stop after two different ads', () => {
  const {RunNotices}=require('../dist/wechat.js');
  const first=new Set();
  for(const sample of [0,.99]){
    const app=new RunNotices(()=>sample);
    const a={t:0,time:54,needs:''};
    app.open(a,true);
    assert.equal(app.offer,null);
    a.needs='metro';app.open(a,false);
    assert.equal(app.offer,null);
    a.needs='';
    const ads=[];
    for(let i=0;i<54;i++){
      a.t=i;a.time=54-i;
      app.open(a,false);
      if(app.offer){
        ads.push([i,app.offer[1]]);
        app.offer=null;
      }
    }
    assert.equal(ads.length,2);
    assert.ok(ads[1][0]-ads[0][0]>=12);
    assert.notEqual(ads[0][1],ads[1][1]);
    first.add(ads[0][0]);
  }
  assert.deepEqual([...first],[0,1]);
});

function atMetro(ui) {
  const g=ui.inspect().game;
  g.waves=[];
  g.z=g.gate.z-328;
  ui.down('KeyW');
  ui.tick(50);
  g.place(g.gate.xs[g.gate.direct]);
  for(let i=0;i<200&&!g.needs;i++)ui.tick(50);
  assert.equal(g.needs,'metro');
  assert.ok(!ui.hidden('reader') && ui.hidden('callScreen'));
  return g;
}

test('the first WeChat from Mom can be answered from the banner before scanning',()=>{
  const ui=boot(501);
  ui.click('go');
  ui.down('KeyW');
  ui.tick(600);
  ui.up('KeyW');
  assert.equal(ui.text('sender'),'微信 · 妈妈');
  assert.match(ui.text('preview'),/年夜饭等你呢/);
  ui.tap('banner');
  assert.ok(!ui.hidden('phone')&&ui.hidden('offer'));
  ui.tap('reply');
  ui.tap('pocket');
  const g=atMetro(ui);
  ui.tap('reader');
  assert.ok(g.gate.ready && ui.hidden('callScreen'));
});

for(const reply of ['read only','friend','advisor'])test(reply+' still interrupts the first scan, without checking the ticket again',()=>{
  const ui=boot(501);
  ui.click('go');
  ui.key('KeyQ');
  clearOffer(ui);
  const ticket=ui.text('phoneGate');
  if(reply!=='read only'){
    for(let i=0;i<10;i++)ui.tick(1000);
    ui.tap(reply);
    assert.ok(!ui.elements.reply.disabled);
    ui.tap('reply');
    assert.ok(ui.elements.reply.disabled);
  }
  ui.tap('pocket');
  const g=atMetro(ui);
  const lane=g.lane,z=g.z,t=g.t;
  ui.tap('reader');
  assert.ok(!ui.hidden('callScreen') && ui.hidden('reader') && ui.hidden('phoneHome'));
  assert.ok(ui.hidden('offer') && ui.hidden('banner'));
  assert.equal(ui.text('callStatus'),'微信语音来电');
  ui.tap('reader');
  ui.click('reader');
  ui.tap('lookup');
  ui.key('KeyE');
  ui.key('KeyQ');
  ui.key('KeyA');
  ui.tick(1000);
  assert.equal(g.lane,lane);
  assert.equal(g.z,z);
  assert.ok(g.t>t+.9 && !g.gate.ready);
  ui.tap('answerMom');
  assert.match(ui.text('callText'),/怎么一直不回消息/);
  ui.tap('textMom');
  ui.key('KeyE');
  assert.ok(!ui.hidden('finishCall')&&!g.gate.ready);
  ui.tap('finishCall');
  assert.ok(ui.hidden('phone')&&!ui.hidden('reader')&&!g.gate.ready);
  assert.equal(g.ticketGate,ticket);
  ui.tap('reader');
  assert.ok(g.gate.ready && ui.hidden('callScreen'));
  ui.tick(800);
  assert.equal(g.stage,1);
});

test('pausing preserves the incoming call and the quick text does not read other chats or scan',()=>{
  const ui=boot(405);
  ui.click('go');
  const g=atMetro(ui);
  ui.key('KeyE');
  ui.click('pause');
  const t=g.t;
  ui.key('Digit2');
  ui.tick(5000);
  ui.click('resume');
  assert.equal(g.t,t);
  assert.ok(!ui.hidden('callScreen'));
  for(let i=0;i<6;i++)ui.tick(1000);
  assert.ok(ui.hidden('banner') && ui.hidden('offer'));
  const unread=Number(ui.text('unread'));
  assert.ok(unread>1);
  ui.tap('textMom');
  assert.ok(!ui.hidden('reader')&&!g.gate.ready);
  assert.equal(g.ticketGate,'');
  assert.ok(Number(ui.text('unread'))>0);
  ui.tap('lookup');
  ui.tap('mom');
  assert.match(ui.labels('messages'),/妈，我在过闸，等会儿回你！/);
  ui.tap('pocket');
  ui.tap('reader');
  assert.ok(g.gate.ready);
});

test('retry clears a live call and ignoring it cannot stop the train clock',()=>{
  const ui=boot(45);
  ui.click('go');
  atMetro(ui);
  ui.tap('reader');
  ui.tap('answerMom');
  ui.click('pause');
  ui.click('retry');
  assert.ok(ui.hidden('callScreen')&&ui.hidden('phone'));
  const g=atMetro(ui);
  ui.tap('reader');
  assert.equal(ui.text('callStatus'),'微信语音来电');
  for(let i=0;i<55&&!g.outcome;i++)ui.tick(1000);
  assert.equal(g.outcome,'lose');
  assert.ok(!g.gate.ready&&ui.hidden('callScreen'));
});

// Exercise the same entry points and clock as the student tests. The browser
// closure is observed only to verify costs, controls and chapter isolation.
function workerUI(choices='101',search='?role=worker&start=metro',storage){
 const ui=boot(501,storage,()=>12,search);
 if(ui.inspect().mode==='menu')ui.click('go');
 assert.equal(ui.inspect().mode,'packing');
 for(let i=0;i<choices.length;i++){
  assert.equal(ui.text('packStep'),(i+1)+' / 3');
  ui.click(choices[i]==='1'?'packYes':'packNo')
 }
 return ui
}
test('choosing a role does not spend a seed; backing out preserves the selected city and difficulty',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const ui=workerUI('1','?role=worker&station=beijing',storage);
 ui.doc.hidden=true;ui.doc.send('visibilitychange');ui.tick(1800);
 ui.doc.hidden=false;ui.doc.send('visibilitychange');ui.elements.officeScene.send('contextrestored');
 assert.equal(ui.text('packStep'),'2 / 3');assert.equal(ui.inspect().game,null);
 ui.elements.packYes.onclick({detail:2});assert.equal(ui.text('packStep'),'2 / 3');
 assert.match(ui.text('packLoad'),/枣糕/);
 ui.key('Escape');assert.equal(ui.inspect().mode,'menu');
 assert(!data.has('hq-last-challenge'));
 assert.equal(JSON.parse(data.get('hq-home-trip-v1')).role,'worker');
 ui.click('level');ui.click('go');ui.click('packNo');ui.click('packNo');ui.click('packYes');
 const g=ui.inspect().game;
 assert.equal(g.city.id,'beijing');assert.equal(g.work.level,'tight');
 assert.equal(g.work.gift,'');assert.equal(g.elapsed,2);
 ui.click('pause');ui.click('retry');ui.click('packBack');
 assert.equal(ui.inspect().mode,'menu');
 ui.click('studentRole');ui.click('go');
 const s=ui.inspect().game;assert.equal(s.city.id,'beijing');assert.equal(s.limit,45);
 assert(!s.work);assert.equal(s.energy,100);assert.equal(ui.text('advisorName'),'辅导员');
 assert.equal(ui.text('friendName'),'朋友');assert(ui.hidden('packing'));
});
test('office choice time is counted once, and pre-run idle does not advance the train clock',()=>{
 const ui=workerUI('111'),g=ui.inspect().game;
 ui.tick(1000);assert.equal(g.t,0);assert.equal(g.time,62);assert.equal(ui.text('charge'),'100%');
 assert.equal(ui.text('energyState'),'储备+10');
 assert.doesNotMatch(ui.labels('time','clockLabel','meter','hint'),/\d\d:\d\d/);
 ui.key('KeyQ');clearOffer(ui);assert.equal(ui.text('phoneTime'),'18:44:40');
 ui.tick(1000);assert.equal(ui.text('phoneTime'),'18:44:50');
 ui.click('pause');ui.tick(1000);ui.click('resume');ui.key('KeyQ');clearOffer(ui);
 assert.equal(ui.text('phoneTime'),'18:44:50');assert.equal(g.z,0);
});
test('a banner reply to the boss makes the first scan possible without any phone call',()=>{
 const ui=workerUI('100');
 ui.key('KeyE');ui.tick(750);assert.equal(ui.text('sender'),'微信 · 工作群');
 ui.tap('banner');assert(!ui.hidden('workActions')&&ui.hidden('reply')&&ui.hidden('workLater'));
 ui.tap('workReply');ui.tap('workReply');assert(ui.hidden('phone'));
 const g=ui.inspect().game;assert(g.work.job);
 ui.tick(800);ui.click('pause');const progress=g.work.job.elapsed;
 ui.tick(2000);assert.equal(progress,g.work.job.elapsed);
 ui.click('resume');ui.tick(900);ui.tick(400);
 assert(!g.work.job&&g.work.replies===1);
 atMetro(ui);ui.key('KeyE');assert(g.gate.ready&&ui.hidden('callScreen'));
 assert.equal(g.work.calls,0);assert.equal(g.work.instinct,true)
});
for(const code of ['Digit1','Digit2'])test('boss call via '+code+' never scans the exit, even with inputs held',()=>{
 const ui=workerUI('000');const g=atMetro(ui),z=g.z;
 ui.key('KeyE');assert.equal(ui.text('callerName'),'老板');assert(!ui.hidden('callScreen'));
 ui.key('KeyQ');ui.key('KeyE');ui.tick(300);assert.equal(g.z,z);assert(!g.gate.ready);
 ui.click('pause');const t=g.t;ui.tick(2000);ui.click('resume');assert.equal(t,g.t);
 ui.key(code);
 if(code==='Digit1'){
  ui.tick(950);assert(!g.gate.ready);ui.tick(950);ui.tick(150);
  assert(g.work.instinct)
 }else assert(!g.work.instinct);
 assert.equal(g.z,z);assert.equal(g.needs,'metro');assert(!g.gate.ready);
 ui.key('KeyE');assert(g.gate.ready);
});
test('Worker and tourist direct links still start with each role’s own trip before reaching an open platform',()=>{
 for(const role of ['worker','tourist']){
  const ui=boot(31,undefined,()=>12,'?start=metro&station=hangzhou&role='+role,true);
  assert.equal(ui.inspect().game,null);
  if(role==='worker'){
   assert.equal(ui.inspect().mode,'packing');
   for(const id of ['packYes','packNo','packYes'])ui.click(id);
  }else{
   assert.equal(ui.inspect().mode,'outing');
   ui.click('stayAwake');ui.tick(270);ui.click('shutter');
   assert.equal(ui.text('alight'),'到站了，下车！');ui.click('alight');
  }
  const g=ui.inspect().game;
  assert.equal(g.city.id,'hangzhou');assert(role==='worker'?g.work:g.tour);
  assert(!g.inDoor && !g.needs && ui.hidden('firstTip'));
  ui.tick(500);assert.equal(g.t,0);
  const z=g.z;
  ui.touch('forward','down',1);ui.tick(150);ui.touch('forward','up',1);
  assert(g.z>z && !g.forward);
 }
});
test('Worker direct link waits for one confirmation before packing',()=>{
 const ui=boot(501,undefined,()=>12,'?role=worker&start=metro',true);
 assert.equal(ui.inspect().mode,'welcome');ui.key('Space');assert.equal(ui.inspect().mode,'packing');
 assert.equal(ui.text('packStep'),'1 / 3')
});
test('while carrying a parcel the same E key distinguishes tap, cancel and long hold',()=>{
 for(const mode of ['tie','carry']){
  const ui=workerUI('101'),g=ui.inspect().game;
  ui.key('KeyQ');ui.key('KeyQ');
  g.waves=[];g.stage=g.next=2;g.z=2646;g.belt=true;g.bump=1;
  g.gate.entered=true;g.gate.chosen=1;g.gate.active=true;
  ui.tick(20);ui.key('KeyE');assert(g.work.parcel.loose);assert.equal(g.needs,'bag');
  ui.down('KeyE');ui.tick(400);ui.up('KeyE');assert.equal(g.needs,'bag');assert(!g.work.parcel.held);
  ui.down('KeyE');ui.tick(mode==='tie'?900:90);ui.up('KeyE');assert.equal(g.stage,3);
  assert.equal(g.work.parcel.bound,mode==='tie');
  assert.equal(g.work.parcel.carried,mode==='carry');
 }
});

test('Tourist link opens a third role and launches the travel sequence directly',()=>{
 const ui=boot(531,null,()=>7,'?role=tourist&station=hangzhou');
 assert.equal(ui.inspect().mode,'menu');
 assert.equal(ui.elements.touristRole.attrs['aria-pressed'],'true');
 assert.equal(ui.elements.studentRole.attrs['aria-pressed'],'false');
 assert.equal(ui.elements.workerRole.attrs['aria-pressed'],'false');
 assert.equal(ui.text('street'),'只开一个出口 · 对准绿线');
 ui.click('go');assert.equal(ui.inspect().trip.phase,'bench');
 ui.click('nightBack');assert.equal(ui.inspect().mode,'menu');
 ui.click('workerRole');ui.click('go');assert.equal(ui.inspect().mode,'packing');
 ui.click('packBack');ui.click('studentRole');ui.click('go');
 assert(!ui.inspect().game.tour&&!ui.inspect().game.work);
 assert.equal(ui.inspect().game.energyMax,100);assert(ui.hidden('stopHere')&&ui.hidden('wayHelp'))
});

test('Missed or mistimed shutters never block alighting and a retry is a fresh trip',()=>{
 const store=new Map();
 const ui=boot(596,{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},()=>19,'?role=tourist&station=wuhan&start=metro');
 ui.click('nightSound');assert.equal(ui.elements.nightSound.attrs['aria-label'],'开启声音');
 ui.key('Digit1');ui.tick(270);ui.key('Space');
 const q=ui.inspect().trip;assert(q.ready&&!q.photo&&q.shot!==null);
 ui.key('Enter');assert.equal(ui.inspect().mode,'run');
 assert.equal(ui.inspect().game.city.id,'wuhan');assert.equal(ui.text('charge'),'15/35');
 ui.click('pause');ui.click('retry');assert.equal(ui.inspect().trip.phase,'bench');
 assert.notEqual(q,ui.inspect().trip);
 ui.click('stayAwake');for(let i=0;i<5;i++)ui.tick(1000);
 assert(ui.inspect().trip.ready);assert.equal(ui.inspect().trip.shot,null);
 assert.doesNotMatch(ui.text('alight'),/挤/);
 ui.click('alight');ui.touch('forward','down',1);ui.tick(450);ui.touch('forward','up',1);
 for(let i=0;i<80&&ui.inspect().mode==='run';i++)ui.tick(1000);
 assert.equal(ui.inspect().game.outcome,'lose');
 assert.equal(ui.text('finishTitle'),'22:42 已停检');
 assert(!store.has('tourist-photos')&&!store.has('tourist-cleared'))
});

test('Suspending during sleep, alarm, and a delayed animation frame keeps the same wake-up window',()=>{
 const ui=boot(17,null,()=>12,'?role=tourist&start=metro');
 ui.key('Digit2');ui.key('Escape');assert.equal(ui.inspect().trip.phase,'bench');
 ui.key('Digit2');ui.key('Digit1');ui.tick(400);ui.tick(9500);
 const trip=ui.inspect().trip;
 assert(trip.paused);assert.equal(trip.age,.4);
 ui.key('KeyP');ui.tick(1000);ui.tick(900);assert.equal(trip.phase,'ring');
 ui.tick(500);ui.win.send('pagehide');ui.tick(3200);
 assert(trip.paused&&trip.age===.5);ui.key('Enter');ui.key('Space');
 assert(trip.ready&&!trip.missed);ui.click('alight');
 const g=ui.inspect().game;
 assert.equal(g.elapsed,0);assert.equal(g.energy,35);
 ui.tap('lookup');assert.equal(ui.text('departure'),'22:47');assert.equal(ui.text('cutoff'),'22:42');
 ui.tap('pocket');assert.equal(ui.text('clockLabel'),'末班车检票')
});

test('A malformed album cannot create a fake station, replace the current ticket or prevent a new run',()=>{
 for(const bad of ['{','null','[false]',JSON.stringify({bogus:{x:180,t:1},shanghai:{x:400,t:3}})]){
  const ui=boot(617,{getItem:k=>k==='tourist-photos'?bad:null},()=>12,'?role=tourist');
  assert.equal(ui.text('albumOpen'),'夜景册 0/6');
  ui.click('go');assert.equal(ui.inspect().trip.city.id,'shanghai');
  ui.click('takeNap');ui.click('alarm2');ui.tick(900);ui.tick(950);ui.key('Space');ui.click('alight');
  assert.equal(ui.inspect().mode,'run')
 }
});

test('coffee links start on touch, handle two fingers and leave first-run guidance and achievements intact',()=>{
 for(const ticket of [true,false]){
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  const ui=boot(501,storage,()=>12,'?start=coffee'+(ticket?'&at=ticket':''),true);
  const g=ui.inspect().game,b=g.work.coffee;
  assert.equal(ui.inspect().mode,'run');assert.equal(g.needs,ticket?'balance':'check');
  assert.match(ui.text('hint'),/身份证/);
  const finger=(type,x=20,pointerId=7,clientY=200)=>ui.elements.reader.send(type,'',{pointerId,clientX:x,clientY});
  ui.tick(500);assert.equal(g.t,0);assert(!b.held);
  if(!ticket){
   finger('pointerdown');finger('pointerup');ui.tick(70);
   assert(g.t>0&&!b.held);assert.equal(g.needs,'cup');assert.match(ui.text('hint'),/上滑/);
   finger('pointerdown');finger('pointermove',153);finger('pointerup',153);
   assert(!b.drinking&&!b.spills&&!b.sipped);
  }
  finger('pointerdown');finger('pointermove',153);ui.tick(100);
  finger('pointerdown',28,8);finger('pointerup',28,8);assert(b.held);
  finger('lostpointercapture');assert(!b.held&&!b.spills);
  finger('pointerdown');ui.click('pause');ui.tick(300);ui.click('resume');finger('pointerup');
  assert(!b.held&&!b.spills);
  finger('pointerdown');ui.tap('lookup');finger('pointerup');ui.tap('pocket');assert(!b.held&&!b.spills);
  finger('pointerdown');finger('pointermove',20,7,159);ui.tick(ticket?550:120);
  assert(b.ready);finger('pointerup',153);finger('lostpointercapture');
  if(ticket){
   assert(b.scanned&&g.gate.ready);
   ui.touch('forward','down',3);ui.tick(900);
   assert.equal(g.outcome,'win');assert.match(ui.text('best'),/不计成绩/);
   ui.click('again')
  }else{
   assert(b.drinking&&!b.sipped&&!g.gate.ready);
   ui.tick(600);assert(b.sipped&&g.gate.ready);
   assert.equal(g.events.filter(e=>e.name==='coffee-sip').length,1);
   ui.click('pause');ui.click('retry')
  }
  assert.equal(ui.inspect().game.needs,ticket?'balance':'check');
  assert.notEqual(ui.inspect().game.seed,g.seed);
  for(const key of ['hq-welcome-v1','worker-cleared','worker-gifts','worker-run-shanghai-54','hq-home-trip-v1'])assert(!store.has(key),key);
  ui.click('pause');ui.click('menu');ui.click('go');assert.equal(ui.inspect().mode,'packing')
 }
});

test('the worker door preview skips packing, keeps the luggage on one side and never replaces full-run progress',()=>{
 for(const seed of [500,505]){
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  const ui=boot(seed,storage,()=>12,'?start=door',true);
  const g=ui.inspect().game;
  assert.equal(g.workerPreview,'door');
  assert(g.inDoor&&g.work&&g.work.coffee&&!g.work.coffee.sipped);
  assert.equal(g.needs,'excuse');
  const side=g.doorDir;
  ui.tap('act');ui.tick(100);
  const slide=(type,delta)=>ui.elements.forward.send('pointer'+type,'',{pointerId:6,clientX:130+delta*side});
  slide('down',0);slide('move',21);ui.tick(200);
  assert(g.opening.committed);
  slide('move',0); // prepare the second turn before the first squeeze ends
  let third=false;
  for(let i=0;i<100&&g.z<252;i++){
   if(!third&&g.opening.beat===2){third=true;slide('move',21)}
   ui.tick(50);
   assert.equal(g.luggageSide,-side);
   assert(g.work.caseOffset(g)*side<0,'suitcase jumped hands')
  }
  assert(!g.inDoor&&g.forward&&!g.holding);assert.equal(g.x,180);
  slide('up',0);ui.click('pause');ui.click('retry');
  const replay=ui.inspect().game;
  assert.notEqual(replay.seed,g.seed);assert.equal(replay.needs,'excuse');
  ui.tap('act');ui.tick(120);replay.outcome='win';replay.ticketGate='15A';ui.tick(80);
  assert.equal(ui.inspect().mode,'result');assert.match(ui.text('best'),/车门试玩/);
  for(const key of ['hq-welcome-v1','worker-cleared','worker-gifts','worker-run-shanghai-54','hq-home-trip-v1'])assert(!store.has(key),key);
  ui.click('backHome');ui.click('go');assert.equal(ui.inspect().mode,'packing')
 }
});
