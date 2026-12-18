'use strict';
// TownSceneTests, SimulationTimeTests and the toddler taps, events and goodnight of the scene.
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load();
const { WorldLayout } = M;

function fakeSpeaker() {
  return { said: [], mode: 'turkishThenEnglish', say(name) { this.said.push(name); }, stop() {} };
}

/** A silent town; `hour` stops its clock there. */
function town(o = {}) {
  const speaker = o.speaker || fakeSpeaker();
  const scene = new M.TownScene(M.size(1280, 800), { synth: M.Synth.silent(), speaker },
    { seed: o.seed != null ? o.seed : 2026, time: o.time != null ? o.time : 0.38 });
  if (o.hour != null) {
    scene.town.clock.dayLength = Number.MAX_VALUE;
    scene.town.clock.set(o.hour / 24);
  }
  return scene;
}

const thingOf = (scene, agent) => scene.things.find((t) => t.node.agent === agent);

test('builds and runs a minute of town life', () => {
  const scene = town();
  assert.ok(scene.things.length > 100);
  assert.ok(scene.town.people.length > 50);
  scene.simulate(60);
  assert.ok(scene.town.people.some((p) => p.follower.isMoving || p.currentSpot));
});

test('everyone can reach every spot', () => {
  assert.ok(town().town.walkways.isConnected());
});

test('walkways cross the road only at crosswalks', () => {
  const scene = town();
  const stray = scene.town.walkways.segments.filter(([a, b]) =>
    Math.min(a.y, b.y) < WorldLayout.roadBottom && Math.max(a.y, b.y) > WorldLayout.roadTop
    && Math.max(a.x, b.x) > WorldLayout.roadStart
    && !WorldLayout.crosswalks.some((x) => Math.abs(x - a.x) < 30 && Math.abs(x - b.x) < 30));
  assert.deepStrictEqual(stray, []);
});

test('people stay off the road except at crosswalks', () => {
  const scene = town({ seed: 7 });
  const offenders = [];
  for (let s = 0; s < 600; s++) {
    scene.simulate(1);
    // Passengers step between the kerb and the bus door, which is on the road (getting off, they walk to
    // spot −1 on the kerb).
    for (const person of scene.town.people) {
      if (!person.isVisible || person.destination.activity === 'ride' || person.destination.id === -1) continue;
      const p = person.position;
      const onRoad = p.y > WorldLayout.roadBottom + 4 && p.y < WorldLayout.roadTop - 4 && p.x > WorldLayout.roadStart;
      if (onRoad && !WorldLayout.crosswalks.some((x) => Math.abs(x - p.x) < 30)) offenders.push(`${person.role} at ${p.x},${p.y}`);
    }
  }
  assert.deepStrictEqual(offenders.slice(0, 5), []);
});

test('the same seed builds the same town', () => {
  const first = town({ seed: 3 }), second = town({ seed: 3 });
  first.simulate(20);
  second.simulate(20);
  assert.deepStrictEqual(first.town.people.map((p) => p.position), second.town.people.map((p) => p.position));
});

test('night sends people home', () => {
  const scene = town({ seed: 7 });
  scene.town.clock.dayLength = Number.MAX_VALUE;
  scene.town.clock.set(M.Routine.bedHour / 24 + 0.01);
  scene.town.reconsiderOutdoorPeople();
  scene.simulate(240);
  const outside = scene.town.people.filter((p) => p.isVisible && !p.workplace);
  assert.ok(outside.length < scene.town.people.length / 4, `${outside.length} outside`);
});

test('traffic keeps flowing for ten minutes', () => {
  const scene = town({ seed: 7 });
  scene.simulate(600);
  const moving = scene.town.traffic.vehicles.filter((v) => !v.isParked);
  const before = moving.map((v) => v.x);
  scene.simulate(30);
  const moved = moving.filter((v, i) => Math.abs(v.x - before[i]) > 50);
  assert.strictEqual(moved.length, moving.length);
});

test('time adds up however it is split', () => {
  const whole = town(), pieces = town();
  whole.simulate(2);
  for (let i = 0; i < 240; i++) pieces.simulate(1 / 120);
  assert.ok(Math.abs(whole.town.clock.time - pieces.town.clock.time) < 1e-9);
  assert.deepStrictEqual(whole.town.people.map((p) => p.position), pieces.town.people.map((p) => p.position));
});

test('one second is as many steps as ten tenths', () => {
  const whole = town(), pieces = town();
  whole.simulate(1);
  for (let i = 0; i < 10; i++) pieces.simulate(0.1);
  assert.ok(Math.abs(whole.town.clock.time - pieces.town.clock.time) < 1e-9);
});

test('a thing can be used again once its action is over', () => {
  const scene = town();
  const bench = scene.things.find((t) => t.kind === 'bench');
  scene.activate(bench);
  assert.ok(bench.isBusy);
  scene.simulate(3);
  assert.ok(!bench.isBusy);
});

test('every thing\'s tap action runs and its busy guard clears', () => {
  const scene = town({ hour: 11 });
  const things = scene.things.slice();
  for (const thing of things) {
    scene.activate(thing);
    scene.simulate(0.1);
  }
  scene.simulate(60);
  const busy = things.filter((t) => t.isBusy && scene.things.includes(t)).map((t) => t.name.en);
  assert.deepStrictEqual(busy, []);
});

test('a tap on a thing runs it and says its name; another tap while busy does nothing', () => {
  const speaker = fakeSpeaker();
  const scene = town({ speaker, hour: 11 });
  const bench = scene.things.find((t) => t.kind === 'bench' && t.isShown);
  const point = bench.hitFrame(scene).center;
  const hit = scene.thingAt(point);
  scene.tap(point);
  assert.ok(hit.isBusy);
  assert.strictEqual(speaker.said.length, 1);
  scene.tap(point);
  assert.strictEqual(speaker.said.length, 1);
});

test('a tap on empty ground starts something nearby in view', () => {
  const speaker = fakeSpeaker();
  const scene = town({ speaker, hour: 11 });
  const view = scene.rig.visibleRect;
  const point = M.pt(view.midX, view.maxY - 2);
  assert.strictEqual(scene.thingAt(point), null);
  scene.tap(point);
  assert.strictEqual(speaker.said.length, 1);
});

test('the fire truck goes to the fire and comes home', () => {
  const scene = town({ seed: 7 });
  scene.callFireTruck();
  assert.ok(scene.activeFire);
  scene.simulate(300);
  assert.strictEqual(scene.activeFire, null);
  assert.strictEqual(scene.vehicle('fireTruck').isParked, true);
});

test('the ambulance drives to a patient and back to the hospital', () => {
  const scene = town();
  const ambulance = scene.vehicle('ambulance');
  scene.callAmbulance();
  assert.ok(!ambulance.isFree);
  scene.simulate(300);
  assert.ok(ambulance.isFree);
  assert.ok(ambulance.isParked);
});

test('the police car patrols back to the station', () => {
  const scene = town();
  const police = scene.vehicle('policeCar');
  scene.callPolice();
  assert.ok(!police.isFree);
  scene.simulate(300);
  assert.ok(police.isFree);
  assert.ok(police.isParked);
});

test('children nearby run over when called', () => {
  const scene = town({ hour: 11 });
  const child = scene.town.people.find((p) => p.role === 'child' && p.isVisible && !p.guardian);
  const point = M.pt(child.position.x + 100, child.position.y);
  scene.callChildren(point);
  assert.ok(M.distance(child.destination.position, point) < 120, `${child.destination.position.x}`);
});

/** A visible person of one of `roles`, not riding and not hand in hand, standing still in view. */
function someone(scene, roles) {
  return scene.town.people.find((p) => roles.includes(p.role) && p.isVisible && !p.guardian && !p.companion
    && !scene.rideSeats.has(p.id) && !M.WorldLayout.isInSea(p.position));
}

test('a grandparent hugs, with hearts and a kiss', () => {
  const scene = town({ hour: 11 });
  scene.simulate(5);
  const grandparent = someone(scene, ['grandma', 'grandpa']);
  scene.activate(thingOf(scene, grandparent));
  assert.strictEqual(grandparent.pose, 'hug');
  const before = scene.effects.liveParticles;
  scene.simulate(0.7);
  assert.ok(scene.effects.liveParticles >= before + 3);
});

test('a child or a young person gives a high five with a clap and a few bits', () => {
  const scene = town({ hour: 11 });
  scene.simulate(5);
  const young = someone(scene, ['child', 'youngWoman', 'youngMan']);
  scene.activate(thingOf(scene, young));
  assert.strictEqual(young.pose, 'highFive');
  const before = scene.effects.liveParticles;
  scene.simulate(0.5);
  assert.ok(scene.effects.liveParticles >= before + 5);
});

test('police officers, firefighters and sailors salute', () => {
  const scene = town({ hour: 11 });
  scene.simulate(5);
  const officer = someone(scene, ['policeOfficer', 'firefighter', 'sailor']);
  scene.activate(thingOf(scene, officer));
  assert.strictEqual(officer.pose, 'salute');
});

test('a doctor or nurse listens to a heartbeat, then hearts rise', () => {
  const scene = town({ hour: 11 });
  scene.simulate(5);
  const doctor = someone(scene, ['doctor', 'nurse']);
  assert.ok(doctor, 'a doctor or nurse in view');
  scene.activate(thingOf(scene, doctor));
  assert.strictEqual(doctor.pose, 'reach');
  scene.simulate(1.7);
  const before = scene.effects.liveParticles;
  scene.simulate(0.3);
  assert.ok(scene.effects.liveParticles >= before + 3);
  scene.simulate(1);
  assert.notStrictEqual(doctor.pose, 'reach');
});

test('anyone else waves', () => {
  const scene = town({ hour: 11 });
  scene.simulate(5);
  const baker = someone(scene, ['baker', 'postman', 'gardener', 'builder', 'teacher', 'waiter', 'florist']);
  scene.activate(thingOf(scene, baker));
  assert.strictEqual(baker.pose, 'wave');
});

test('a tapped person\'s hand-in-hand partner waits too', () => {
  const scene = town({ hour: 11 });
  scene.simulate(5);
  const child = scene.town.people.find((p) => p.guardian && p.isVisible);
  const adult = child.guardian;
  scene.activate(thingOf(scene, adult));
  assert.strictEqual(child.pose, 'stand');
  assert.ok(child.gestureRemaining > 0);
  scene.simulate(3);
  scene.activate(thingOf(scene, child));
  assert.strictEqual(child.pose, 'highFive');
  assert.strictEqual(adult.pose, 'stand');
  assert.ok(adult.gestureRemaining > 0);
});

test('a child on a ride only waves, from the seat', () => {
  const scene = town({ hour: 11 });
  let riderId = null;
  for (let s = 0; s < 600 && riderId == null; s++) {
    scene.simulate(1);
    riderId = scene.rideSeats.keys().next().value;
  }
  assert.ok(riderId != null, 'a child rides');
  const rider = scene.town.people.find((p) => p.id === riderId);
  const node = scene.personNodes.find((n) => n.agent === rider);
  scene.activate(thingOf(scene, rider));
  assert.strictEqual(rider.pose, 'wave');
  scene.simulate(0.2);
  const taken = scene.rideSeats.get(rider.id);
  assert.ok(taken);
  const seat = taken.ride.seat(taken.seat);
  assert.deepStrictEqual(node.position, seat.point);
  assert.ok(node.frontArm.zRotation > 2, 'the arm is up');
});

for (const start of [0.253, 0.5, 0.84, 0.02]) {
  test(`going to sleep from ${start} never brightens the town and ends stopped at night, with people going home`, () => {
    const scene = town({ time: start });
    scene.sleep();
    let daylight = scene.town.clock.daylight;
    for (let s = 0; s < 60; s++) {
      scene.simulate(0.5);
      const now = scene.town.clock.daylight;
      assert.ok(now <= daylight + 1e-9, `daylight rose from ${daylight} to ${now} at ${scene.town.clock.time}`);
      daylight = now;
    }
    const clock = scene.town.clock;
    assert.ok(clock.isStopped);
    assert.strictEqual(clock.phase, 'night');
    assert.ok(M.Routine.isBedtime(clock.hour));
    const time = clock.time;
    scene.simulate(120);
    assert.strictEqual(scene.town.clock.time, time);
    const out = scene.town.people.filter((p) => p.isVisible && p.destination !== p.home && !p.workplace);
    assert.ok(out.length < scene.town.people.length / 4, `${out.length} still out`);
  });
}

test('a tap while asleep only ripples', () => {
  const speaker = fakeSpeaker();
  const scene = town({ speaker, hour: 11 });
  scene.sleep();
  const bench = scene.things.find((t) => t.kind === 'bench' && t.isShown);
  const before = scene.effects.liveParticles;
  scene.tap(bench.hitFrame(scene).center);
  assert.ok(!bench.isBusy);
  assert.deepStrictEqual(speaker.said, []);
  assert.ok(scene.effects.liveParticles > before);
  const view = scene.rig.visibleRect;
  scene.tap(M.pt(view.midX, view.maxY - 2));
  assert.ok(scene.things.every((t) => !t.isBusy));
  assert.deepStrictEqual(speaker.said, []);
});

test('waking up starts a morning', () => {
  const scene = town({ time: 0.5 });
  scene.sleep();
  scene.simulate(30);
  scene.wake();
  assert.strictEqual(scene.isAsleep, false);
  assert.strictEqual(scene.town.clock.isStopped, false);
  assert.ok(Math.abs(scene.town.clock.time - 0.36) < 1e-9);
  scene.simulate(2);
  assert.ok(scene.town.clock.time > 0.36);
});
