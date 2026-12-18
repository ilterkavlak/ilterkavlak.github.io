'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load({ upTo: 'sim' });
const { WorldClock, Weather } = M;

for (const [time, phase] of [[0.1, 'night'], [0.25, 'dawn'], [0.5, 'day'], [0.78, 'dusk'], [0.9, 'night']]) {
  test(`clock at ${time} is in the ${phase}`, () => {
    assert.strictEqual(new WorldClock({ time }).phase, phase);
  });
}

test('daylight ramps through dusk', () => {
  assert.strictEqual(new WorldClock({ time: 0.5 }).daylight, 1);
  assert.strictEqual(new WorldClock({ time: 0.95 }).daylight, 0);
  const middle = new WorldClock({ time: (WorldClock.duskStart + WorldClock.nightStart) / 2 }).daylight;
  assert.ok(Math.abs(middle - 0.5) < 0.001);
});

test('the clock advances and wraps at midnight', () => {
  const clock = new WorldClock({ time: 0.99, dayLength: 100 });
  clock.advance(2);
  assert.ok(Math.abs(clock.time - 0.01) < 1e-9);
  assert.strictEqual(clock.day, 1);
});

test('hurry reaches its target across midnight and stops', () => {
  const clock = new WorldClock({ time: 0.9, dayLength: 480 });
  clock.hurry(0.32);
  let seconds = 0;
  while (clock.isHurrying && seconds < 60) {
    clock.advance(1 / 30);
    seconds += 1 / 30;
  }
  assert.ok(!clock.isHurrying);
  assert.strictEqual(clock.time, 0.32);
  assert.ok(seconds < 6);
});

/** Settles `clock` to `target` over `over` seconds in 1/60 s steps; returns the daylight after every step. */
function settle(clock, target, over) {
  clock.settle(target, over);
  const daylight = [clock.daylight];
  for (let i = 0; i < over * 60 + 10; i++) {
    clock.advance(1 / 60);
    daylight.push(clock.daylight);
  }
  return daylight;
}

function neverRises(values) {
  return values.every((v, i) => i === 0 || v <= values[i - 1] + 1e-12);
}

test('settling back from dawn keeps the daylight from rising', () => {
  const clock = new WorldClock({ time: 0.253 });
  const daylight = settle(clock, 0.2, 20);
  assert.ok(neverRises(daylight));
  assert.strictEqual(clock.time, 0.2);
  assert.strictEqual(clock.phase, 'night');
  assert.strictEqual(clock.day, 0);
});

test('settling forward from noon into the night only lets the daylight fall', () => {
  const clock = new WorldClock({ time: 0.5 });
  const daylight = settle(clock, 0.95, 20);
  assert.ok(neverRises(daylight));
  assert.strictEqual(daylight[daylight.length - 1], 0);
  assert.strictEqual(clock.time, 0.95);
});

test('settling eases in and out', () => {
  const clock = new WorldClock({ time: 0.5 });
  clock.settle(0.9, 10);
  clock.advance(1);
  const early = clock.time - 0.5;
  clock.advance(4);
  const before = clock.time;
  assert.ok(Math.abs(before - 0.7) < 1e-9);
  clock.advance(1);
  const middle = clock.time - before;
  assert.ok(early < middle);
});

test('a settled clock stops at its target and stays stopped', () => {
  const clock = new WorldClock({ time: 0.5, dayLength: 100 });
  settle(clock, 0.95, 5);
  assert.ok(clock.isStopped);
  assert.ok(!clock.isSettling);
  for (let i = 0; i < 600; i++) clock.advance(1 / 60);
  assert.strictEqual(clock.time, 0.95);
  clock.isStopped = false;
  clock.advance(1);
  assert.ok(clock.time > 0.95);
});

test('weather: rain turns into a rainbow, then clears', () => {
  const weather = new Weather();
  weather.startRain();
  assert.ok(weather.isRaining);
  weather.advance(Weather.rainDuration + 0.1);
  assert.ok(weather.hasRainbow);
  weather.advance(Weather.rainbowDuration + 0.1);
  assert.strictEqual(weather.state.type, 'clear');
});
