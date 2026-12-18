'use strict';
// LivingTownTests' scene parts, and the scene's moving things: rides, loose things and free vehicles.
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load();
const { WorldLayout } = M;

function town(o = {}) {
  const speaker = { say() {}, stop() {}, mode: 'off' };
  const scene = new M.TownScene(M.size(1280, 800), { synth: M.Synth.silent(), speaker },
    { seed: o.seed != null ? o.seed : 7, time: o.time != null ? o.time : 0.38 });
  if (o.hour != null) {
    scene.town.clock.dayLength = Number.MAX_VALUE;
    scene.town.clock.set(o.hour / 24);
  }
  return scene;
}

const onRoadOffCrosswalk = (p) => p.y > WorldLayout.roadBottom + 4 && p.y < WorldLayout.roadTop - 4
  && p.x > WorldLayout.roadStart && !WorldLayout.crosswalks.some((x) => Math.abs(x - p.x) < 30);

test('only a few people walk at once', () => {
  const scene = town({ hour: 11 });
  let most = 0;
  for (let s = 0; s < 300; s++) {
    scene.simulate(1);
    // People stepping onto or off the bus (to the curb, spot −1) are not choosing a walk.
    const boarding = scene.town.people
      .filter((p) => p.isWalking && (p.destination.activity === 'ride' || p.destination.id === -1))
      .reduce((n, p) => n + (p.companion ? 2 : 1), 0);
    most = Math.max(most, scene.town.walkerCount - boarding);
  }
  assert.ok(most <= scene.town.maxWalkers);
  assert.ok(most > 0);
});

test('swimmers stay at the beach', () => {
  const scene = town();
  const swimmers = scene.town.people.filter((p) => p.role === 'swimmer');
  assert.ok(swimmers.length > 0);
  for (let s = 0; s < 600; s++) {
    scene.simulate(1);
    for (const swimmer of swimmers) {
      if (swimmer.isVisible) assert.ok(swimmer.position.x < WorldLayout.promenade.lowerBound + 30, `${swimmer.position.x}`);
    }
  }
});

test('only swimmers and children swim', () => {
  const scene = town();
  for (let s = 0; s < 300; s++) {
    scene.simulate(1);
    for (const person of scene.town.people) {
      if (person.pose === 'swim') assert.ok(['swimmer', 'child'].includes(person.role), person.role);
    }
  }
});

test('children hold their grown-up\'s hand', () => {
  const scene = town();
  const children = scene.town.people.filter((p) => p.guardian);
  assert.strictEqual(children.length, M.Population.families.length);
  for (let s = 0; s < 300; s++) {
    scene.simulate(1);
    for (const child of children) {
      assert.ok(M.distance(child.position, child.guardian.position) <= M.PersonAgent.handInHand + 1);
      assert.strictEqual(child.isVisible, child.guardian.isVisible);
    }
  }
});

test('everyone leaves for home at bedtime as the clock runs', () => {
  const scene = town();
  scene.town.clock.set(20.5 / 24);
  // 200 s of a 12-minute day is about seven hours: well into the night.
  scene.simulate(200);
  const outside = scene.town.people.filter((p) => p.isVisible);
  assert.ok(outside.length < scene.town.people.length / 6, outside.map((p) => p.role).join(' '));
});

test('people turned round at bedtime stay off the road', () => {
  const scene = town({ seed: 2026 });
  scene.town.clock.dayLength = Number.MAX_VALUE;
  scene.town.clock.set(0.9);
  scene.town.reconsiderOutdoorPeople();
  const offenders = [];
  for (let s = 0; s < 60; s++) {
    scene.simulate(1);
    for (const person of scene.town.people) if (person.isVisible && onRoadOffCrosswalk(person.position)) offenders.push(person.position);
  }
  assert.deepStrictEqual(offenders.slice(0, 5), []);
});

test('walkways cross the rails only at level crossings', () => {
  const scene = town();
  const rails = WorldLayout.trackY;
  const stray = scene.town.walkways.segments.filter(([a, b]) =>
    Math.min(a.y, b.y) < rails && Math.max(a.y, b.y) > rails && Math.max(a.x, b.x) > WorldLayout.tunnelX
    && !M.TrainLine.crossings.some((x) => Math.abs(x - a.x) < 20 && Math.abs(x - b.x) < 20));
  assert.deepStrictEqual(stray, []);
});

test('bus riders board and get off', () => {
  const scene = town({ hour: 11 });
  const stop = scene.town.spots.find((s) => s.activity === 'waitBus');
  const rider = scene.town.people.find((p) => p.role === 'youngMan' && !p.companion);
  rider.place(stop, 1000);
  let boarded = false;
  for (let s = 0; s < 200 && !boarded; s++) {
    scene.simulate(1);
    boarded = !!rider.currentSpot && rider.currentSpot.activity === 'ride';
  }
  assert.ok(boarded);
  assert.ok(!rider.isVisible);
  let off = false;
  for (let s = 0; s < 200 && !off; s++) {
    scene.simulate(1);
    off = !rider.currentSpot || rider.currentSpot.activity !== 'ride';
  }
  assert.ok(off);
});

test('boats sail behind the headland, not over it', () => {
  const scene = town();
  const boats = ['containerShip', 'ferry', 'tugboat', 'sailboat', 'motorboat'];
  const fleet = scene.things.filter((t) => boats.includes(t.kind) && t.worldPosition.x < WorldLayout.seaRight);
  assert.strictEqual(fleet.length, 8);
  for (const boat of fleet) assert.ok(boat.depth < WorldLayout.Layer.farBackground + 2);
});

test('vehicles are out of sight when they wrap', () => {
  const scene = town();
  const road = scene.town.traffic.road;
  for (const vehicle of scene.town.traffic.vehicles) {
    assert.ok(road.lowerBound + vehicle.length / 2 <= WorldLayout.roadStart, vehicle.kind);
    assert.ok(road.upperBound - vehicle.length / 2 >= WorldLayout.size.width, vehicle.kind);
  }
});

test('a vehicle is drawn only out of the tunnel mouth', () => {
  const scene = town();
  for (const node of scene.vehicleNodes) {
    const mask = node.clip.maskRect.offsetBy(node.position.x, node.position.y);
    assert.strictEqual(mask.minX, WorldLayout.roadStart);
  }
});

test('umbrellas open in the rain, on land only', () => {
  const scene = town({ hour: 12 });
  assert.deepStrictEqual(scene.personNodes.filter((n) => n.holdsUmbrella), []);
  scene.town.weather.startRain();
  scene.simulate(1);
  const up = scene.personNodes.filter((n) => n.holdsUmbrella);
  assert.ok(up.length > 0);
  for (const node of up) {
    assert.notStrictEqual(node.agent.pose, 'swim');
    assert.ok(node.agent.isVisible);
  }
});

test('vehicles start clear of each other', () => {
  const scene = town();
  const moving = scene.town.traffic.vehicles.filter((v) => !v.isParked);
  moving.forEach((a, i) => moving.slice(i + 1).forEach((b) => {
    if (a.direction === b.direction) assert.ok(Math.abs(a.x - b.x) > (a.length + b.length) / 2, `${a.kind} and ${b.kind}`);
  }));
});

test('people\'s drawings follow them, swimmers among the boats', () => {
  const scene = town({ hour: 12 });
  scene.simulate(120);
  for (const node of scene.personNodes) {
    if (scene.rideSeats.has(node.agent.id)) continue;
    assert.deepStrictEqual(node.position, node.agent.position);
    if (node.agent.pose === 'swim') assert.strictEqual(node.zPosition, M.SeaDistrict.seaZ(node.agent.position.y));
  }
});

// Rides, loose things, free vehicles

test('the playground seats the children playing there', () => {
  const scene = town({ hour: 11 });
  let seated = 0;
  for (let s = 0; s < 600 && !seated; s++) {
    scene.simulate(1);
    seated = scene.rideSeats.size;
  }
  assert.ok(seated > 0);
});

test('a tap gives a still swing a push', () => {
  const scene = town({ hour: 11 });
  const swing = scene.rides.find((r) => r instanceof M.SwingSet);
  swing.pendulums.forEach((p) => { p.angle = 0; p.angularSpeed = 0; });
  const before = swing.pendulums.map((p) => p.amplitude);
  swing.shove();
  assert.ok(swing.pendulums.some((p, i) => p.amplitude > before[i]));
});

test('a tapped football rolls away and its drawing follows the ball', () => {
  const scene = town({ hour: 11 });
  const ball = scene.things.find((t) => t.kind === 'ball');
  const body = scene.football;
  const start = M.pt(body.position.x, body.position.y);
  scene.activate(ball);
  scene.simulate(1);
  assert.ok(M.distance(start, body.position) > 20);
  assert.strictEqual(ball.node.position.x, body.position.x);
});

test('goods thrown out of a shop are cleared away once out of view', () => {
  const scene = town({ hour: 11 });
  scene.look(M.pt(5000, 600));
  const thrown = scene.throwOut('bread', M.HillTownArt.bread(), M.pt(2000, 640), 14);
  const binding = scene.looseBindings.find((b) => b.body === thrown);
  assert.ok(binding);
  const count = scene.things.length;
  scene.simulate(61);
  assert.ok(!scene.looseBindings.includes(binding));
  assert.strictEqual(scene.things.length, count - 1);
  assert.ok(!scene.town.physics.bodies.includes(thrown));
});

test('a free vehicle\'s drawing stays on its body', () => {
  const scene = town({ hour: 11 });
  scene.simulate(30);
  assert.ok(scene.freeBindings.length > 5);
  for (const binding of scene.freeBindings) {
    const body = binding.vehicle.body;
    assert.deepStrictEqual(binding.node.position, M.pt(body.position.x, body.position.y + body.height));
    assert.strictEqual(scene.freeVehicle(scene.things.find((t) => t.node === binding.node)), binding.vehicle);
  }
});
