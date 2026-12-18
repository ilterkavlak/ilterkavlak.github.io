'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load({ upTo: 'sim' });
const { TrafficLight, Traffic, VehicleAgent, WindowLight, SeededRandom, WorldLayout } = M;
const Stop = VehicleAgent.Stop;

function road() { return new Traffic(M.closedRange(0, 2000)); }

test('a traffic light cycles green, yellow, red', () => {
  const light = new TrafficLight(100);
  assert.strictEqual(light.signal, 'green');
  light.advance(TrafficLight.greenTime + 0.1);
  assert.strictEqual(light.signal, 'yellow');
  light.advance(TrafficLight.yellowTime);
  assert.strictEqual(light.signal, 'red');
  assert.ok(light.pedestriansMayCross);
});

test('a tap skips a traffic light to its next signal', () => {
  const light = new TrafficLight(100);
  light.skip();
  assert.strictEqual(light.signal, 'yellow');
});

test('a car stops before a red light', () => {
  const traffic = road();
  const light = new TrafficLight(500);
  light.skip();
  light.skip();
  traffic.lights = [light];
  const car = new VehicleAgent(1, 'car', 300, 1, 60, 120);
  traffic.vehicles = [car];
  for (let i = 0; i < 150; i++) traffic.advance(1 / 30);
  assert.ok(car.x < 500 - Traffic.lightStopDistance);
  assert.ok(car.speed < 5);
});

test('a car keeps its distance from a stopped car', () => {
  const traffic = road();
  const front = new VehicleAgent(1, 'car', 600, 1, 60, 0);
  const back = new VehicleAgent(2, 'car', 300, 1, 60, 120);
  traffic.vehicles = [front, back];
  for (let i = 0; i < 300; i++) traffic.advance(1 / 30);
  assert.ok(front.x - back.x >= 60);
});

test('vehicles side by side do not wait for each other', () => {
  const traffic = road();
  const first = new VehicleAgent(1, 'car', 600, -1, 60, 100);
  const second = new VehicleAgent(2, 'motorcycle', 600, -1, 50, 100);
  traffic.vehicles = [first, second];
  for (let i = 0; i < 120; i++) traffic.advance(1 / 30);
  assert.ok(second.x < 600);
});

test('an errand reaches its target and parks back home', () => {
  const traffic = road();
  const truck = new VehicleAgent(1, 'fireTruck', 400, 1, 100, 150, { parked: true });
  traffic.vehicles = [truck];
  truck.send([new Stop(900, 1, { tag: 'fire' }), new Stop(400, 0, { park: true, tag: 'home' })], 1);
  const tags = [];
  for (let i = 0; i < 1800; i++) tags.push(...traffic.advance(1 / 30).map((a) => a.tag));
  assert.deepStrictEqual(tags, ['fire', 'home']);
  assert.ok(truck.isParked);
  assert.strictEqual(truck.x, 400);
});

test('the bus waits at its stop', () => {
  const traffic = road();
  const bus = new VehicleAgent(1, 'bus', 100, 1, 160, 90, { regularStops: [400] });
  traffic.vehicles = [bus];
  let waited = false;
  for (let i = 0; i < 300; i++) {
    traffic.advance(1 / 30);
    if (bus.isWaiting && Math.abs(bus.x - 400) < 1) waited = true;
  }
  assert.ok(waited);
});

test('traffic waits for someone in the road and honks once', () => {
  const traffic = new Traffic(M.closedRange(0, 3000));
  const car = new VehicleAgent(1, 'car', 500, 1, 74, 100);
  traffic.vehicles = [car];
  const person = new Traffic.Obstacle(700, WorldLayout.laneEastY, 8);
  let honks = 0;
  for (let i = 0; i < 60 * 6; i++) {
    honks += traffic.advance(1 / 60, { obstacles: [person] }).filter((a) => a.tag === 'honk').length;
  }
  assert.ok(car.x < 700 - 37 - 8);
  assert.strictEqual(car.speed, 0);
  assert.strictEqual(honks, 1);
});

test('a parked vehicle sent off pulls into its lane first', () => {
  const traffic = new Traffic(M.closedRange(0, 3000));
  const truck = new VehicleAgent(1, 'fireTruck', 1000, 1, 150, 120, { parked: true, parkedY: WorldLayout.parkedAboveY });
  traffic.vehicles = [truck];
  truck.send([new Stop(2000, 0, { park: true, tag: 'there' })], 1);
  traffic.advance(1 / 60);
  assert.ok(truck.y < WorldLayout.parkedAboveY);
  assert.ok(truck.x - 1000 < 2);
  for (let i = 0; i < 60 * 4; i++) traffic.advance(1 / 60);
  assert.strictEqual(truck.y, truck.laneY);
});

test('a car rejoining its lane never runs into a car facing it', () => {
  const traffic = new Traffic(M.closedRange(0, 3000));
  const returning = new VehicleAgent(1, 'car', 1000, 1, 74, 90);
  const facing = new VehicleAgent(2, 'car', 1078, -1, 74, 90);
  returning.y = WorldLayout.laneWestY;
  traffic.vehicles = [returning, facing];
  for (let i = 0; i < 60 * 10; i++) {
    traffic.advance(1 / 60);
    if (Math.abs(returning.y - facing.y) < 2 * Traffic.halfDepth) {
      assert.ok(Math.abs(returning.x - facing.x) >= 74 - 0.5);
    }
  }
  assert.strictEqual(returning.y, returning.laneY);
});

test('traffic waits for a vehicle parked half on the road', () => {
  const traffic = new Traffic(M.closedRange(0, 3000));
  const parked = new VehicleAgent(1, 'fireTruck', 1200, -1, 110, 100, { parked: true, parkedY: WorldLayout.parkedAboveY });
  parked.y = 465;
  const car = new VehicleAgent(2, 'car', 1500, -1, 74, 90);
  traffic.vehicles = [parked, car];
  // Someone stands where it would back into its parking place.
  const bystander = new Traffic.Obstacle(1200, 490, 8);
  for (let i = 0; i < 60 * 10; i++) {
    traffic.advance(1 / 60, { bystanders: [bystander] });
    assert.ok(car.x - parked.x >= (110 + 74) / 2 - 0.5);
  }
});

test('most windows are dark by day and lit in the evening', () => {
  const random = new SeededRandom(12);
  const windows = Array.from({ length: 100 }, () => new WindowLight(random));
  const lit = (time) => windows.filter((w) => w.isLit(time)).length;
  assert.strictEqual(lit(0.5), 0);
  assert.ok(lit(0.86) > 80);
  assert.ok(lit(0.12) < 30);
  assert.ok(lit(0.12) > 0);
});

test('a tap overrides a window until its schedule changes', () => {
  const window = new WindowLight(new SeededRandom(1));
  assert.ok(!window.isLit(0.5));
  window.toggle(0.5);
  assert.ok(window.isLit(0.55));
  window.expireOverride(0.6);
  assert.ok(window.isLit(0.6));
  window.expireOverride(0.85);
  assert.strictEqual(window.isLit(0.9), window.scheduled(0.9));
});
