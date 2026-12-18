'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load({ upTo: 'sim' });
const { PhysicsWorld, Body, Pendulum, Lever, Rotor, Incline, WorldLayout, FreeVehicle, Neighbourhood } = M;
const { circle, box } = Body.Shape;

/** Somewhere in the park: open grass with nothing around. */
const lawn = M.pt(2600, 300);
const at = (dx, dy) => M.pt(lawn.x + dx, lawn.y + (dy || 0));

test('a dropped ball bounces lower each time and comes to rest', () => {
  const world = new PhysicsWorld();
  const ball = world.add(circle(8), 'dynamic', lawn, 16);
  ball.restitution = 0.6;
  ball.height = 100;
  const peaks = [];
  let rising = false;
  let last = ball.height;
  for (let i = 0; i < 60 * 8; i++) {
    world.advance(PhysicsWorld.step);
    if (rising && ball.height < last) peaks.push(last);
    rising = ball.height > last;
    last = ball.height;
  }
  assert.ok(peaks.length >= 3);
  assert.ok(peaks.every((p, i) => i === 0 || peaks[i - 1] > p));
  assert.ok(ball.isOnGround);
});

test('friction brings a sliding body to a stop', () => {
  const world = new PhysicsWorld();
  const crate = world.add(box(8, 6), 'dynamic', lawn, 16);
  crate.velocity = { dx: 120, dy: 0 };
  world.advance(4);
  assert.strictEqual(crate.speed, 0);
  assert.ok(crate.position.x > lawn.x + 10);
});

test('a body never ends up inside a wall', () => {
  const world = new PhysicsWorld();
  world.add(box(20, 10), 'fixed', at(60), 80);
  const ball = world.add(circle(8), 'dynamic', lawn, 16);
  ball.velocity = { dx: 200, dy: 0 };
  ball.friction = 0.5;
  for (let i = 0; i < 120; i++) {
    world.advance(PhysicsWorld.step);
    assert.ok(ball.position.x + 8 <= lawn.x + 40 + 0.5);
  }
  assert.ok(ball.velocity.dx <= 0);
});

test('a high ball flies over a low bench', () => {
  const world = new PhysicsWorld();
  world.add(box(30, 6), 'fixed', at(50), 20);
  const ball = world.add(circle(6), 'dynamic', lawn, 12);
  ball.velocity = { dx: 150, dy: 0 };
  ball.verticalSpeed = 300;
  ball.friction = 0;
  ball.drag = 0;
  world.advance(0.8);
  assert.ok(ball.position.x > lawn.x + 80);
});

test('a body stays on ground it may use', () => {
  const world = new PhysicsWorld();
  const start = M.pt(600, 200);
  assert.strictEqual(WorldLayout.surface(start), 'sand');
  const ball = world.add(circle(6), 'dynamic', start, 12);
  ball.surfaces = ['sand'];
  ball.velocity = { dx: 0, dy: 400 };
  ball.friction = 0.2;
  for (let i = 0; i < 240; i++) {
    world.advance(PhysicsWorld.step);
    assert.strictEqual(WorldLayout.surface(ball.position), 'sand');
  }
});

test('something walking pushes a loose ball along', () => {
  const world = new PhysicsWorld();
  const walker = world.add(circle(7), 'kinematic', lawn, 60);
  const ball = world.add(circle(6), 'dynamic', at(14), 12);
  for (let i = 0; i < 30; i++) {
    walker.position = M.pt(walker.position.x + 2, walker.position.y);
    walker.velocity = { dx: 120, dy: 0 };
    world.advance(PhysicsWorld.step);
  }
  assert.ok(ball.position.x > lawn.x + 70);
});

test('the same start gives the same motion', () => {
  function run() {
    const world = new PhysicsWorld();
    const balls = Array.from({ length: 6 }, (_, i) => world.add(circle(6), 'dynamic', at(i * 9), 12));
    balls.forEach((ball, i) => { ball.velocity = { dx: (i * 37 % 90) - 45, dy: 30 }; });
    world.advance(3);
    return balls.map((b) => b.position);
  }
  assert.deepStrictEqual(run(), run());
});

test('a townsperson never shoves a vehicle', () => {
  const world = new PhysicsWorld();
  world.add(circle(6), 'kinematic', lawn, 60, { owner: Body.Owner.person(0) });
  const car = world.add(box(20, 8), 'dynamic', at(10), 50, { owner: Body.Owner.vehicle(-1) });
  world.advance(0.5);
  assert.deepStrictEqual(car.position, at(10));
});

test('a small swing keeps the pendulum period', () => {
  const swing = new Pendulum(60, { damping: 0 });
  swing.push(20);
  const crossings = [];
  let time = 0;
  let previous = swing.angle;
  while (crossings.length < 3 && time < 10) {
    swing.advance(0.001);
    time += 0.001;
    if ((previous < 0) !== (swing.angle < 0)) crossings.push(time);
    previous = swing.angle;
  }
  const period = crossings[2] - crossings[0];
  const expected = 2 * Math.PI * Math.sqrt(60 / PhysicsWorld.gravity);
  assert.ok(Math.abs(period - expected) < expected * 0.03);
});

test('damping dies a swing down', () => {
  const swing = new Pendulum(60, { damping: 0.6 });
  swing.push(150);
  for (let i = 0; i < 60 * 20; i++) swing.advance(1 / 60);
  assert.ok(Math.abs(swing.angle) < 0.02);
});

test('a child slides faster and faster down a slide', () => {
  const slide = new Incline(80, 0.6);
  const speeds = [];
  while (!slide.isAtBottom) {
    slide.advance(1 / 60);
    speeds.push(slide.speed);
  }
  assert.ok(speeds.every((s, i) => i === 0 || speeds[i - 1] <= s));
  assert.ok(speeds.length < 120);
});

test('the heavier end of a seesaw goes down', () => {
  const seesaw = new Lever(70, 0.26);
  seesaw.leftLoad = 30;
  for (let i = 0; i < 120; i++) seesaw.advance(1 / 60);
  assert.ok(seesaw.tilt > 0.2);
});

test('a pushed roundabout slows to a stop', () => {
  const roundabout = new Rotor(0.5);
  roundabout.push(3);
  for (let i = 0; i < 60 * 20; i++) roundabout.advance(1 / 60);
  assert.ok(Math.abs(roundabout.speed) < 0.01);
  assert.ok(roundabout.angle > 3);
});

for (const [x, y, surface] of [
  [400, 100, 'sand'], [400, 500, 'sea'], [1000, 200, 'paving'], [2000, 430, 'road'], [1800, 290, 'pond'],
  [2600, 200, 'grass'], [2600, 1000, 'none'], [5000, 600, 'dirt'], [4200, 100, 'paving']
]) {
  test(`the ground at (${x}, ${y}) is ${surface}`, () => {
    assert.strictEqual(WorldLayout.surface(M.pt(x, y)), surface);
  });
}

test('a ball dropped on a bench rests on its seat', () => {
  const world = new PhysicsWorld();
  world.add(box(30, 8), 'fixed', lawn, 18);
  const ball = world.add(circle(6), 'dynamic', lawn, 12);
  ball.height = 60;
  ball.restitution = 0.3;
  world.advance(3);
  assert.ok(Math.abs(ball.height - 18) < 0.5);
  assert.deepStrictEqual(ball.position, lawn);
});

test('a ball rolling off the seat falls to the ground', () => {
  const world = new PhysicsWorld();
  world.add(box(30, 8), 'fixed', lawn, 18);
  const ball = world.add(circle(6), 'dynamic', lawn, 12);
  ball.height = 18;
  ball.velocity = { dx: 90, dy: 0 };
  ball.friction = 0.3;
  world.advance(3);
  assert.ok(ball.position.x > lawn.x + 36);
  assert.strictEqual(ball.height, 0);
});

test('a fenced body stays inside', () => {
  const world = new PhysicsWorld();
  const digger = world.add(box(20, 8), 'dynamic', lawn, 40);
  digger.bounds = M.rect(lawn.x - 50, lawn.y - 50, 100, 100);
  digger.velocity = { dx: 200, dy: 0 };
  digger.friction = 0;
  world.advance(2);
  assert.ok(digger.position.x <= lawn.x + 50);
});

test('a ball pushed against a wall stays out of it', () => {
  const world = new PhysicsWorld();
  world.add(box(20, 20), 'fixed', at(40), 80);
  const ball = world.add(circle(6), 'dynamic', at(14), 12);
  const pusher = world.add(circle(7), 'dynamic', at(-2), 40);
  for (let i = 0; i < 60; i++) {
    pusher.velocity = { dx: 80, dy: 0 };
    world.advance(PhysicsWorld.step);
    assert.ok(ball.position.x + 6 <= lawn.x + 20 + 1);
  }
});

test('a long boat cannot straddle the pier', () => {
  const world = new PhysicsWorld();
  const boat = world.add(box(155, 20), 'dynamic', M.pt(900, 500), 60);
  boat.surfaces = ['sea'];
  assert.ok(!world.mayStand(boat, M.pt(1050, 500)));
  assert.ok(world.mayStand(boat, M.pt(600, 600)));
});

test('a patrolling free vehicle drives to each point in turn and pauses there', () => {
  const town = new Neighbourhood(1);
  const ends = [at(60), at(0)];
  const spec = new FreeVehicle.Spec(M.size(40, 8), 60, ['grass'], {
    autopilot: FreeVehicle.Autopilot.patrol(ends, 30, 1)
  });
  const vehicle = town.addFreeVehicle('wheelbarrow', spec, lawn);
  let reached = false;
  for (let i = 0; i < 60 * 3 && !reached; i++) {
    vehicle.steer(1 / 60);
    town.physics.advance(1 / 60);
    reached = vehicle.leg === 1;
  }
  assert.ok(reached);
  assert.ok(M.distance(vehicle.body.position, ends[0]) < 3);
  vehicle.steer(1 / 60);
  assert.deepStrictEqual(vehicle.body.velocity, { dx: 0, dy: 0 });
});

test('a boat on its lap sails out of sight behind the headland and comes back from the west', () => {
  const town = new Neighbourhood(1);
  const spec = new FreeVehicle.Spec(M.size(60, 10), 480, ['sea'], {
    autopilot: FreeVehicle.Autopilot.lap(80, 0, 600), heading: 1
  });
  const boat = town.addFreeVehicle('sailboat', spec, M.pt(1300, 600));
  boat.body.friction = 0.6;
  let wrapped = false;
  for (let i = 0; i < 60 * 10 && !wrapped; i++) {
    const before = boat.body.position.x;
    boat.steer(1 / 60);
    town.physics.advance(1 / 60);
    wrapped = boat.body.position.x < before - 500;
  }
  assert.ok(wrapped);
  assert.ok(boat.body.position.x < 0);
});
