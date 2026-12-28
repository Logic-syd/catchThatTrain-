'use strict';
// Run with node --test tests/crowd.test.cjs. All journeys start at the train door.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Rush, Practice } = require('../dist/game.js');
const hz = 120;
function runUntil(g, check, label, seconds = 20) {
  for (let i = 0; i < seconds * hz && !check() && !g.outcome; i++) g.tick(1 / hz);
  assert.ok(check(), label + ' at t=' + g.t + ', z=' + g.z);
}
function wait(g, seconds) {
  const { z } = g;
  g.setForward(false);
  for (let i = 0; i < seconds * hz; i++) g.tick(1 / hz);
  assert.equal(g.z, z);
  assert.equal(g.outcome, null);
}
function approach(seed, sprint, events = []) {
  const g = new Rush(seed, tag => events.push(tag), 100);
  const p = g.waves.find(w => w.type === 'cross');
  assert.equal(p.state, 'hidden');
  g.setForward(true);
  g.setHold(sprint);
  g.place(80); // pass the first commuter
  runUntil(g, () => p.state === 'peek', 'emergence from the side');
  g.place(180 + 24 * p.dir);
  return { g, p };
}
function atMetro() {
  const { g } = approach(0, false);
  runUntil(g, () => g.focus, 'exit queue');
  g.place(180);
  runUntil(g, () => g.needs === 'metro', 'exit reader');
  return g;
}

test('a traveller emerges from either side and brakes only once on contact', () => {
  const directions = new Set();
  for (const seed of [0, 1001]) {
    const sounds = [];
    const { g, p } = approach(seed, true, sounds);
    directions.add(p.dir);
    assert.ok((p.x - 180) * p.dir < -100);
    runUntil(g, () => p.state === 'dash', 'cross the aisle');
    runUntil(g, () => g.block === p, 'contact on the direct path');
    runUntil(g, () => p.state === 'stop', 'traveller brakes');
    runUntil(g, () => p.met, 'clear the path');
    assert.ok((p.x - 180) * p.dir > 0);
    assert.equal(sounds.filter(s => s === 'wheels').length, 1);
    assert.equal(sounds.filter(s => s === 'bump').length, 1);
  }
  assert.deepEqual(directions, new Set([1, -1]));
});

test('letting the case roll past avoids the collision without changing lanes', () => {
  for (const sprint of [true, false]) {
    const { g, p } = approach(0, sprint);
    runUntil(g, () => (p.x - g.x) * p.dir >= -80, 'case approaching');
    const { x, z, bump } = g;
    g.setForward(false);
    runUntil(g, () => (p.x - x) * p.dir > 60, 'case clears runner');
    assert.equal(g.z, z);
    g.setForward(true);
    runUntil(g, () => g.z > p.z, 'pass behind the case');
    assert.equal(g.x, x);
    assert.equal(g.bump, bump);
    assert.ok(!p.hit);
  }
});

test('waiting at the metro preserves the encounter with the couple beyond the exit', () => {
  const g = atMetro();
  const p = g.waves.find(w => w.type === 'elders');
  wait(g, 10);
  assert.equal(p.age, 0);
  assert.equal(p.state, 'walk');
  assert.ok(g.interact('metro'));
  g.setForward(true);
  runUntil(g, () => p.state === 'look', 'consult the ticket');
  runUntil(g, () => g.block === p, 'couple blocks the centre');
  assert.ok(p.stopped);
  runUntil(g, () => p.state === 'leave', 'couple heads away');
  runUntil(g, () => g.z > p.z, 'centre opens');
  assert.ok(!p.stopped);
});

test('the departing couple also clears the outside lane', () => {
  const g = atMetro();
  const p = g.waves.find(w => w.type === 'elders');
  assert.ok(g.interact('metro'));
  runUntil(g, () => p.state === 'look', 'consult the ticket');
  wait(g, 5);
  g.setForward(true);
  g.place(p.dir === 1 ? 281 : 79);
  runUntil(g, () => g.z > p.z, 'pass the couple in the outside lane', 10);
  assert.notEqual(g.block, p);
});

test('the family takes hands progressively and blocks a wider path only upstairs', () => {
  const g = atMetro();
  const p = g.waves.find(w => w.type === 'family');
  assert.ok(g.interact('metro'));
  runUntil(g, () => g.focus && g.gate.kind === 'up', 'stairs');
  wait(g, 5);
  assert.equal(p.age, 0);
  g.setForward(true);
  runUntil(g, () => p.hands === 0, 'family walking separately');
  const initial = p.half;
  runUntil(g, () => p.hands > .25, 'family reaching out');
  assert.ok(p.hands < .75 && p.half > initial);
  const middle = p.half;
  runUntil(g, () => p.hands === 1, 'family holding hands');
  assert.ok(p.half > middle);
  runUntil(g, () => g.block === p, 'centre blocked');
  g.place(70);
  runUntil(g, () => g.needs === 'apology', 'dad grabs the backpack');
  assert.equal(g.interact('apology'), true);
  runUntil(g, () => p.met, 'family lets the runner pass');
});

test('the untimed tutorial still has only the phone encounter', () => {
  const sounds = [];
  const g = new Practice(tag => sounds.push(tag));
  assert.deepEqual(g.waves.map(w => w.type), ['phone']);
  g.setForward(true);
  runUntil(g, () => g.block?.type === 'phone', 'phone lesson');
  g.place(80);
  runUntil(g, () => g.lesson === 2, 'sprint lesson');
  wait(g, 30);
  g.setForward(true);
  g.setHold(true);
  runUntil(g, () => g.needs === 'metro', 'practice reader');
  assert.ok(g.interact('metro'));
  runUntil(g, () => g.outcome === 'lesson', 'lesson complete');
  assert.ok(!sounds.includes('wheels'));
});

test('the other two passengers keep walking to opposite exits while the phone user stops', () => {
  const g = new Rush(501);
  const [phone] = g.waves;
  const walkers = g.waves.filter(p => p.part===0 && (p.type==='friend'||p.type==='office'));
  assert.equal(walkers.length, 2);
  g.setForward(true);
  runUntil(g, () => phone.stopped, 'phone stop');
  const prior = walkers.map(p => p.z), stoppedAt = phone.z;
  wait(g, .95);
  assert.equal(phone.z, stoppedAt);
  assert.ok(walkers.every((p,i) => p.z - prior[i] > 50));
  assert.ok(walkers.some(p => p.x<100) && walkers.some(p => p.x>260));
  wait(g, 3);
  assert.ok(walkers.every(p => p.state==='gone'));
});

test('the first commuter pauses to check a phone and then leaves, even if the player waits', () => {
  const g = new Rush(501);
  const phone = g.waves[0];
  g.setForward(true);
  runUntil(g, () => g.block === phone, 'commuter in the way');
  const { z } = phone;
  assert.ok(phone.stopped);
  wait(g, .45);
  assert.equal(phone.z, z, 'phone check should be a real stop');
  runUntil(g, () => !phone.stopped && phone.z > z, 'commuter resumes walking');
  const runnerZ = g.z;
  runUntil(g, () => phone.state === 'gone', 'commuter takes the side exit');
  assert.equal(g.z, runnerZ);
  assert.ok(phone.x < 0 || phone.x > 360);
  assert.ok(phone.z < g.gate.z);
  g.setForward(true);
  runUntil(g, () => g.z > z, 'path opens without a mandatory dodge');
});

test('luggage keeps rolling past the old travel cap while the runner stays at the exit', () => {
  const g = atMetro();
  const person = g.waves.find(w => w.part === 1 && w.type === 'case');
  assert.ok(g.interact('metro'));
  runUntil(g, () => g.stage === 1, 'leave metro');
  assert.ok(person.z - g.z > 350);
  const { z } = person;
  wait(g, .5);
  assert.ok(person.z > z, 'visible on tall screens before reaching the old 350px trigger');
  runUntil(g, () => person.z > z + 72, 'walk farther than 71px');
  const later = person.z;
  wait(g, .4);
  assert.ok(person.z > later);
  runUntil(g, () => person.state === 'gone', 'turn aside before the escalator');
  assert.ok(person.z < g.gate.z);
});

test('a sprint can overtake a moving traveller before they peel off', () => {
  const g = atMetro();
  const person = g.waves.find(w => w.part === 1 && w.type === 'case');
  assert.ok(g.interact('metro'));
  runUntil(g, () => g.stage === 1, 'leave metro');
  g.place(person.x < 180 ? 290 : 70);
  g.setHold(true);
  const start = person.z;
  runUntil(g, () => g.z >= person.z, 'catch up and overtake');
  assert.ok(person.z > start && person.met && !person.hit);
  assert.notEqual(person.state, 'gone');
  const passed = person.z;
  wait(g, .2);
  assert.ok(person.z > passed, 'passing the traveller should not freeze them');
});

test('different walking speeds naturally separate the family and office commuter before security', () => {
  const g = atMetro();
  assert.ok(g.interact('metro'));
  runUntil(g, () => g.stage === 2, 'upstairs');
  const family = g.waves.find(w => w.part === 2 && w.type === 'family');
  const office = g.waves.find(w => w.part === 2 && w.type === 'office');
  const initial = office.z - family.z;
  wait(g, 1);
  assert.ok(family.z > family.z0 && office.z - family.z > initial);
  const longestLine = Math.max(...g.gate.qs.map(q => q.people.length));
  const tail = g.gate.z - longestLine * 32;
  for (const p of [office, family]) {
    runUntil(g, () => p.state === 'gone', 'clear the security approach');
    assert.ok(p.x < 0 || p.x > 360);
    assert.ok(p.z < tail, 'do not walk into the security line');
  }
});

test('a traveller who walks out of view during a long stop never freezes or overlaps the next group', () => {
  const g = new Rush(35, () => {}, 100);
  const luggage = g.waves.find(w => w.part === 3 && w.type === 'case');
  const phone = g.waves.find(w => w.part === 3 && w.type === 'phone');
  g.setForward(true);
  g.setHold(true);
  for (let i = 0; i < 60 * hz && !luggage.age; i++) {
    if (g.needs) g.interact(g.needs);
    if (g.canCheckGate) g.checkGate();
    if (g.focus) g.place(180);
    else if (g.block) g.place(g.block.x < 180 ? 290 : 70);
    g.tick(1 / hz);
  }
  assert.ok(luggage.age > 0 && !phone.age);
  wait(g, 6);
  assert.ok(luggage.z - g.z > 512);
  const far = luggage.z;
  wait(g, .5);
  assert.ok(luggage.z > far);
  g.setForward(true);
  for (let i = 0; i < 10 * hz && !luggage.met; i++) {
    if (Math.abs(luggage.z - phone.z) < 55) {
      assert.ok(Math.abs(luggage.x - phone.x) > luggage.half + phone.half);
    }
    g.place(180);
    g.tick(1 / hz);
  }
  assert.ok(luggage.met && phone.age > 0);
});
