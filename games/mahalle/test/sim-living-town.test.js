'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load({ upTo: 'sim' });
const { Neighbourhood, WorldClock, Spot, WorldLayout } = M;

/** TrainLine.crossings[0] and TrainLine.platformY (the train line belongs to the districts). */
const crossingX = 3590;
const platformY = 538;

test('people wait for the train at a crossing', () => {
  const town = new Neighbourhood(1);
  const beside = M.pt(crossingX, WorldLayout.sidewalkTopY);
  const across = M.pt(crossingX, platformY);
  assert.ok(town.mayCross(beside, across));
  town.trainSpan = M.closedRange(crossingX - 100, crossingX + 100);
  assert.ok(!town.mayCross(beside, across));
  assert.ok(town.mayCross(M.pt(crossingX, WorldLayout.trackY), across));
});

test('people cross the road only while the light is red for cars', () => {
  const town = new Neighbourhood(1);
  const light = new M.TrafficLight(2420);
  town.traffic.lights = [light];
  const below = M.pt(2420, WorldLayout.sidewalkBottomY);
  const above = M.pt(2420, WorldLayout.sidewalkTopY);
  assert.ok(!town.mayCross(below, above));
  light.skip();
  light.skip();
  assert.ok(town.mayCross(below, above));
});

test('buyers leave carrying what they bought', () => {
  const town = new Neighbourhood(2, { clock: new WorldClock({ time: 12 / 24 }) });
  town.addWalkway([M.pt(0, 0), M.pt(200, 0)]);
  const home = town.addSpot(M.pt(200, 0), 'home', new Spot.Options({ capacity: 2, opens: 0, closes: 24 }));
  const stall = town.addSpot(M.pt(0, 0), 'buy', new Spot.Options({ item: 'iceCream' }));
  town.connect(home);
  town.connect(stall);
  const buyer = town.addPerson('youngWoman', home);
  buyer.place(stall, 0);
  town.advance(0.1);
  assert.strictEqual(buyer.carrying, 'iceCream');
});

/** A stall with a waiting place behind it, a home, and `count` people placed at home. */
function stallTown(count) {
  const town = new Neighbourhood(4, { clock: new WorldClock({ time: 12 / 24 }) });
  town.addWalkway([M.pt(0, 0), M.pt(200, 0)]);
  const home = town.addSpot(M.pt(200, 0), 'home', new Spot.Options({ capacity: 4, opens: 0, closes: 24 }));
  const people = Array.from({ length: count }, () => town.addPerson('youngMan', home));
  const front = town.addSpot(M.pt(26, 0), 'buy', new Spot.Options({ item: 'simit' }));
  const queue = town.addSpot(M.pt(0, 0), 'buy');
  for (const spot of [home, front, queue]) town.connect(spot);
  return { town, front, queue, people };
}

test('the next customer steps up to the stall', () => {
  const { town, front, queue, people } = stallTown(1);
  people[0].place(queue, 0);
  town.advance(0.1);
  assert.strictEqual(people[0].destination.id, front.id);
  assert.strictEqual(people[0].carrying, null);
});

test('the next customer waits while the stall is busy', () => {
  const { town, front, queue, people } = stallTown(2);
  const [buying, waiting] = people;
  buying.place(queue, 0);
  town.advance(0.1);
  assert.strictEqual(buying.destination.id, front.id);
  waiting.place(queue, 0);
  town.advance(0.1);
  assert.strictEqual(waiting.destination.id, queue.id);
});

test('the queue empties when it rains', () => {
  const { town, front, queue, people } = stallTown(1);
  people[0].place(queue, 0);
  town.weather.startRain();
  town.advance(0.1);
  assert.notStrictEqual(people[0].destination.id, front.id);
  assert.notStrictEqual(people[0].destination.id, queue.id);
});

/** A street with a few homes and benches, people living there, and a clock that stands still at noon. */
function streetTown(people) {
  const town = new Neighbourhood(7, { clock: new WorldClock({ time: 0.5, dayLength: Number.MAX_VALUE }) });
  town.addWalkway([M.pt(1500, 300), M.pt(2500, 300), M.pt(3300, 300)]);
  const homes = [1600, 2400, 3200].map((x) =>
    town.addSpot(M.pt(x, 340), 'home', new Spot.Options({ capacity: 8, opens: 0, closes: 24 })));
  const benches = [1700, 2000, 2300, 2600, 2900, 3100].map((x) =>
    town.addSpot(M.pt(x, 280), 'sit', new Spot.Options({ capacity: 2, opens: 0, closes: 24 })));
  for (const spot of homes.concat(benches)) town.connect(spot);
  const random = new M.SeededRandom(99);
  for (let i = 0; i < people; i++) town.addPerson(i % 2 ? 'grandma' : 'youngMan', random.pick(homes));
  return town;
}

test('only a few people walk at once', () => {
  const town = streetTown(36);
  let most = 0;
  for (let s = 0; s < 300; s++) {
    for (let i = 0; i < 60; i++) town.advance(1 / 60);
    most = Math.max(most, town.walkerCount);
  }
  assert.ok(most <= town.maxWalkers);
  assert.ok(most > 0);
});

test('a child walks hand in hand with its grown-up', () => {
  const town = streetTown(12);
  const home = town.spots[0];
  const adult = town.addPerson('youngWoman', home);
  const child = town.addPerson('child', home);
  town.pair(child, adult);
  for (let s = 0; s < 300; s++) {
    for (let i = 0; i < 60; i++) town.advance(1 / 60);
    assert.ok(M.distance(child.position, adult.position) <= M.PersonAgent.handInHand + 1);
    assert.strictEqual(child.isVisible, adult.isVisible);
  }
});

test('everyone goes home at bedtime as the clock runs', () => {
  const town = streetTown(24);
  town.clock.dayLength = 12 * 60;
  town.clock.set(20.5 / 24);
  // 200 s of a 12-minute day is about seven hours: well into the night.
  for (let i = 0; i < 200 * 60; i++) town.advance(1 / 60);
  const outside = town.people.filter((p) => p.isVisible);
  assert.ok(outside.length < town.people.length / 6);
});

test('the bus lets people at its stop board, then they get off at the next stop', () => {
  const town = new Neighbourhood(3, { clock: new WorldClock({ time: 0.5, dayLength: Number.MAX_VALUE }) });
  town.addWalkway([M.pt(3800, WorldLayout.sidewalkBottomY), M.pt(4800, WorldLayout.sidewalkBottomY)]);
  const home = town.addSpot(M.pt(4700, 340), 'home', new Spot.Options({ capacity: 2, opens: 0, closes: 24 }));
  const stop = town.addSpot(M.pt(WorldLayout.busHaltX, WorldLayout.sidewalkBottomY - 6), 'waitBus',
    new Spot.Options({ capacity: 2, opens: 0, closes: 24 }));
  town.connect(home);
  town.connect(stop);
  const bus = new M.VehicleAgent(1, 'bus', 4000, 1, 160, 64, { regularStops: [WorldLayout.busHaltX] });
  town.traffic.vehicles.push(bus);
  const rider = town.addPerson('youngMan', home);
  rider.place(stop, 1000);
  let boarded = false;
  for (let i = 0; i < 60 * 60 && !boarded; i++) {
    town.advance(1 / 60);
    boarded = rider.currentSpot != null && rider.currentSpot.activity === 'ride';
  }
  assert.ok(boarded);
  assert.ok(!rider.isVisible);
  let off = false;
  for (let i = 0; i < 200 * 60 && !off; i++) {
    town.advance(1 / 60);
    off = !(rider.currentSpot != null && rider.currentSpot.activity === 'ride');
  }
  assert.ok(off);
});

test('summoned people walk over to the point', () => {
  const town = streetTown(12);
  const point = M.pt(2500, 300);
  const children = [0, 1, 2].map(() => town.addPerson('child', town.spots[1]));
  children.forEach((c) => c.place(town.spots[4], 100));
  town.summon(['child'], point, 2000, 8);
  for (const child of children) {
    assert.strictEqual(child.destination.activity, 'chat');
    assert.ok(Math.abs(child.destination.position.x - point.x) <= 50);
  }
});
