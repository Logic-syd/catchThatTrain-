const test = require('node:test');
const assert = require('node:assert/strict');
const { Rush, CITIES, nextChallenge } = require('../dist/game.js');

function run(city, seed = 500) {
  const a = new Rush(seed);
  a.crowdedRoute('full', city);
  return a;
}
function advance(a, seconds) {
  for (let i = 0; i < Math.round(120 * seconds); ++i) a.tick(1 / 120);
}
function atBag(a) {
  a.next = a.stage = 2;
  a.z = a.gate.z + 136;
  a.belt = true;
  assert.ok(a.interact('bag'));
}
function atLift(a) {
  a.next = a.stage = 1;
  const up = a.gate;
  a.z = up.z;
  a.lane = up.liftLane;
  a.x = a.tx = up.xs[a.lane];
  a.energy = 21;
  a.passage(up);
  assert.ok(a.ride.lift);
  assert.equal(a.onEscalator, false);
  assert.ok(!up.riders.some(p => p.lane === a.lane));
}

test('the legacy entrance defaults to Shanghai and the six routes have independent tickets and lengths', () => {
  assert.equal(run().city.name, '上海虹桥');
  assert.equal(run('constructor').city.name, '上海虹桥');
  const games = Object.keys(CITIES).map(name => run(name));
  assert.equal(new Set(games.map(a => a.city.train)).size, 6);
  assert.equal(new Set(games.map(a => a.gates[3].z)).size, 6);
  for (const a of games) {
    const end = a.gates[3];
    assert.equal(a.left, Math.ceil((end.z-a.z) / 12));
    assert.equal(a.ticketGate, '');
    assert.ok(a.checkGate());
    assert.equal(a.ticketGate, end.labels[end.correct]);
    assert.equal(end.labels.length, new Set(end.labels).size);
    assert.equal(end.labels.length, end.xs.length);
    assert.equal(a.waves.filter(p => p.crowd?.kind === 'boarding').length, 4);
    assert.ok(a.waves.every(p => p.z < end.z));
    assert.equal(a.progress, 0);
    advance(a, a.limit + 1);
    assert.equal(a.outcome, 'lose');
  }
});

test('restart changes the target gate and incident types in every chapter', () => {
  for (const city of Object.values(CITIES)) {
    let a = run(city.id);
    a.checkGate();
    for (let n = 0; n < 15; n++) {
      const b = nextChallenge(a.seed, undefined, 54, 12, city);
      b.crowdedRoute('full', city.id);
      b.checkGate();
      assert.notEqual(b.seed, a.seed);
      assert.notEqual(b.ticketGate, a.ticketGate);
      const old = a.waves.filter(p => p.incident).map(p => p.type);
      assert.ok(!b.waves.some(p => p.incident && old.includes(p.type)));
      a = b;
    }
  }
});

test('Beijing service rates, queue lengths and large bags jointly determine the best choice', () => {
  const winners = new Set();
  for (let seed = 1; seed <= 45; seed++) {
    const a = run('beijing', seed);
    const queues = a.gates[2].qs;
    assert.equal(queues.length, 3);
    const [first, , last] = queues.slice().sort((x, y) => x.end - y.end);
    assert.ok(last.end - first.end > 1);
    winners.add(first.service);
    for (const q of queues) assert.equal(q.end, q.people.at(-1).end);
  }
  assert.equal(winners.size, 3);
});

test('Beijing requires a continuous hold after ID and still requires picking the bag up', () => {
  const a = run('beijing');
  a.stage = a.next = 2;
  const g = a.gate;
  a.x = a.tx = g.xs[1];
  a.z = g.z - 74;
  g.active = true;
  g.qs[1].remaining = [];
  a.setForward(true);
  assert.ok(a.interact('check'));
  assert.equal(a.interact('tray'), false);
  a.holdTray(true); advance(a, .4);
  a.holdTray(false); advance(a, .1);
  a.holdTray(true); advance(a, .35);
  assert.equal(a.needs, 'tray');
  assert.equal(a.z, g.z - 74);
  advance(a, .3);
  assert.ok(g.ready);
  advance(a, 2.4);
  assert.equal(a.needs, 'bag');
  assert.equal(a.stage, 2);
  assert.ok(a.interact('bag'));
  assert.equal(a.stage, 3);
});

test('the Guangzhou bridge trades distance for less foot traffic and bypasses the escalators', () => {
  for (const viaBridge of [true, false]) {
    const a = run('guangzhou');
    a.z = a.gate.z;
    a.passage(a.gate);
    const before = a.left;
    assert.ok(a.chooseDirection(a.fork.direct * (viaBridge ? -1 : 1)));
    assert.equal(a.gate.kind, viaBridge ? 'check' : 'up');
    assert.equal(a.left > before, viaBridge);
    if (viaBridge) {
      assert.equal(a.gates[1].riders.length, 0);
      assert.equal(a.waves.filter(p => p.part === 1).length, 2);
      assert.equal(a.detouring, false);
    }
  }
});

test('lifts move without thrust, recover stamina and require a floor check in Wuhan', () => {
  for (const city of ['guangzhou', 'wuhan']) {
    const a = run(city);
    atLift(a);
    const start = a.z;
    advance(a, 1.4);
    assert.ok(a.z > start && a.energy > 21);
    assert.ok(a.ride);
    advance(a, 1.5);
    assert.equal(a.stage, 2);
    assert.equal(a.ride, null);
    if (city === 'wuhan') {
      const landing = a.z;
      a.setForward(true); advance(a, .75);
      assert.equal(a.z, landing);
      assert.equal(a.needs, 'floor');
      assert.ok(a.interact('floor'));
      advance(a, .5);
      assert.ok(a.z > landing);
    } else assert.equal(a.needs, '');
  }
});

for (const city of ['hangzhou', 'zhengzhou']) {
  test(city + ' requires reading the ticket and uses both sides of the second junction', () => {
    const zones = new Set(), sides = new Set();
    for (let seed = 0; seed < 45; ++seed) {
      const a = run(city, seed);
      atBag(a);
      const direction = a.fork.direct;
      sides.add(direction);
      assert.equal(a.chooseDirection(direction), false);
      assert.ok(a.checkGate());
      const target = city === 'hangzhou' ? a.ticketGate.at(-1) + '区' :
        parseInt(a.ticketGate, 10) > 15 ? '16–30' : '01–15';
      assert.ok(a.forkSpot(direction, 400).name.startsWith(target));
      assert.ok(a.chooseDirection(direction));
      assert.equal(a.zone, target);
      zones.add(a.zone);
    }
    assert.equal(zones.size, 2);
    assert.equal(sides.size, 2);
  });
}

test('a wrong wing has a physical barrier, requires another lookup and does not skip the decision', () => {
  const a = run('zhengzhou');
  atBag(a); a.checkGate();
  const gate = a.ticketGate, z = a.z;
  assert.ok(a.chooseDirection(-a.fork.direct));
  a.setForward(true);
  advance(a, 3);
  assert.ok(a.detouring && a.block === a.link);
  a.place(180 + 100 * a.link.side);
  advance(a, 5);
  assert.equal(a.z, z);
  assert.ok(a.fork && a.recheck && !a.ticketGate);
  assert.equal(a.chooseDirection(a.fork.direct), false);
  assert.ok(a.checkGate());
  assert.equal(a.ticketGate, gate);
  assert.ok(a.chooseDirection(a.fork.direct));
  assert.equal(a.detourDistance, 360);
});
