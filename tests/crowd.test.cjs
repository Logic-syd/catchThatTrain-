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
  runUntil(g, () => p.met, 'go around the family');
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
