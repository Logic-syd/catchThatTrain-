'use strict';
// Run with node --test tests/lesson.test.cjs
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Practice, Rush } = require('../dist/game.js');

const dt = 1 / 120;
function advance(g, seconds) {
  for (let i = 0; i < Math.round(seconds / dt); i++) g.tick(dt);
}

// Bounds guard against infinite loops. Progress depends on game state, not a
// particular travel duration, obstacle position, or action threshold.
function until(g, condition, label, input = () => {}) {
  for (let i = 0; i < 60 / dt && !condition() && !g.outcome; i++) {
    input();
    g.tick(dt);
  }
  assert.ok(condition(), label + ': lesson=' + g.lesson + ', z=' + g.z + ', outcome=' + g.outcome);
}
function stopped(g, seconds) {
  g.setForward(false);
  const { z, t, lesson } = g;
  advance(g, seconds);
  assert.equal(g.z, z);
  assert.equal(g.running, false);
  assert.equal(g.lesson, lesson);
  assert.equal(g.outcome, null);
  assert.ok(Math.abs(g.t - t - seconds) < 1e-6, 'lesson clock must keep advancing');
}
function approachPhone(g) {
  g.setForward(true);
  until(g, () => g.lesson === 1, 'approach phone user');
  assert.ok(g.z > 0);
}
function reachSprint(g) {
  approachPhone(g);
  g.place(80);
  until(g, () => g.lesson === 2, 'pass phone user on the left');
}
function reachGate(g) {
  reachSprint(g);
  g.setHold(true);
  until(g, () => g.lesson === 3, 'sprint to the metro gate');
}
function presentCode(g) {
  until(g, () => g.needs === 'metro', 'reach the reader');
  const { z } = g;
  assert.equal(g.interact('metro'), true);
  assert.equal(g.gate.ready, true);
  assert.equal(g.needs, '');
  assert.equal(g.interact('metro'), false, 'a duplicate tap must be ignored');
  assert.equal(g.z, z, 'presenting the code must not move the player');
  assert.equal(g.lesson, 3);
}

test('practice starts stationary, survives an extended idle, and remains playable', () => {
  const g = new Practice();
  assert.ok(g instanceof Rush);
  assert.equal(g.lesson, 0);
  assert.equal(g.needs, '');
  assert.equal(g.interact('metro'), false);
  stopped(g, 600);
  g.setHold(true);
  stopped(g, 2);
  g.setHold(false);
  approachPhone(g);
  stopped(g, 2);
  g.setForward(true);
  g.place(80);
  until(g, () => g.lesson === 2, 'resume after long pause');
});

test('walking down the middle stops at the phone user until the player steers around', () => {
  const g = new Practice();
  approachPhone(g);
  until(g, () => !!g.block, 'phone collision');
  assert.equal(g.block.type, 'phone');
  const z = g.z;
  advance(g, 5);
  assert.equal(g.z, z);
  assert.equal(g.lesson, 1);
  g.place(80);
  until(g, () => g.lesson === 2, 'recover from a collision');
  assert.ok(g.z > z);
});

test('walking or holding sprint alone cannot skip the running exercise', () => {
  const g = new Practice();
  reachSprint(g);
  advance(g, 90);
  assert.equal(g.lesson, 2);
  assert.equal(g.outcome, null);
  g.setForward(false);
  g.setHold(true);
  stopped(g, 2);
  g.setForward(true);
  g.tick(dt);
  assert.equal(g.lesson, 2, 'a one-frame tap must not finish the sprint');
  assert.equal(g.running, true);
  stopped(g, 1);
  g.setForward(true);
  until(g, () => g.lesson === 3, 'sustained sprint');
  g.setHold(false);
  presentCode(g);
  until(g, () => g.outcome === 'lesson', 'complete even after a long walk');
});

test('only a tap at the reader counts, not early taps or holding sprint at the gate', () => {
  const g = new Practice();
  reachGate(g);
  assert.equal(g.needs, '', 'the gate is visible but out of reach');
  assert.equal(g.interact('metro'), false);
  assert.equal(g.gate.ready, false);
  advance(g, 120);
  assert.equal(g.lesson, 3);
  assert.equal(g.outcome, null);
  assert.equal(g.needs, 'metro');
  assert.equal(g.gate.ready, false);
  g.setHold(false);
  g.setHold(true);
  advance(g, 1);
  assert.equal(g.gate.ready, false);
  assert.equal(g.interact('check'), false);
  assert.equal(g.needs, 'metro');
  presentCode(g);
  until(g, () => g.lesson === 4, 'present code and pass the gate');
  assert.equal(g.outcome, 'lesson');
  assert.equal(g.interact('metro'), false);
  const z = g.z;
  advance(g, 3);
  assert.equal(g.outcome, 'lesson');
  assert.equal(g.lesson, 4);
  assert.equal(g.z, z);
});

test('a stationary tap works only within reach, and passage still requires forward', () => {
  const g = new Practice();
  reachGate(g);
  g.setHold(false);
  stopped(g, 3);
  assert.equal(g.interact('metro'), false);
  g.setForward(true);
  until(g, () => g.needs === 'metro', 'approach from a stop');
  stopped(g, 1);
  assert.equal(g.needs, 'metro');
  presentCode(g);
  stopped(g, 2);
  g.setForward(true);
  until(g, () => !!g.outcome, 'cross gate after preparing code');
  assert.equal(g.lesson, 4);
  assert.equal(g.outcome, 'lesson');
});

// Measure the actual energy consumed by a short uninterrupted sprint instead
// of duplicating the game's drain constants or display rounding in the test.
function checkForecast(g) {
  const { energy, sprintSeconds, t } = g;
  assert.ok(Number.isFinite(sprintSeconds) && sprintSeconds > 0);
  g.setForward(true);
  g.setHold(true);
  advance(g, .1);
  assert.ok(g.running && g.energy < energy);
  const drain = (energy - g.energy) / (g.t - t);
  assert.ok(Math.abs(sprintSeconds - energy / drain) <= dt, 'sprint estimate must match observed drain');
  assert.ok(Math.abs(g.sprintSeconds - g.energy / drain) <= dt, 'sprint estimate must update with energy');
}

test('Rush sprint estimate matches observed drain on flat ground and stairs', () => {
  const g = new Rush(501);
  assert.equal(g.recoverSeconds, 0);
  checkForecast(g);
  until(g, () => g.ride?.stairs, 'enter stairs', () => {
    if (g.focus) g.place(180);
    if (g.block) g.place(g.block.x < 180 ? 300 : 60);
    g.setHold(false);
    if (g.needs) assert.equal(g.interact(g.needs), true);
  });
  checkForecast(g);
});

test('Rush recovery estimate counts down to the actual return of sprint', () => {
  const g = new Rush(501);
  g.setForward(true);
  until(g, () => g.exhaust, 'exhaustion in hall', () => {
    if (g.focus) g.place(180);
    if (g.block) g.place(g.block.x < 180 ? 300 : 60);
    g.setHold(g.stage === 3);
    if (g.needs) assert.equal(g.interact(g.needs), true);
  });
  g.setForward(false);
  const { t, recoverSeconds } = g;
  assert.ok(Number.isFinite(recoverSeconds) && recoverSeconds > 0);
  assert.equal(g.sprintSeconds, 0);
  advance(g, recoverSeconds / 2);
  assert.ok(g.exhaust);
  assert.equal(g.sprintSeconds, 0, 'partial recovery is not available for sprint yet');
  assert.ok(g.recoverSeconds > 0 && g.recoverSeconds < recoverSeconds);
  assert.ok(Math.abs(g.recoverSeconds + (g.t - t) - recoverSeconds) < dt);
  until(g, () => !g.exhaust, 'sprint available again');
  assert.ok(Math.abs(g.t - t - recoverSeconds) <= dt + 1e-7);
  assert.equal(g.recoverSeconds, 0);
  assert.ok(g.sprintSeconds > 0);
});
