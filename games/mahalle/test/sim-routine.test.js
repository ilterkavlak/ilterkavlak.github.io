'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load({ upTo: 'sim' });
const { Spot, PersonAgent, Look, Routine, SeededRandom } = M;

function spot(id, activity, roles) {
  return new Spot(id, M.pt(id * 10, 0), activity, new Spot.Options({ roles: roles || [] }));
}

function person(role, workplace) {
  const home = new Spot(99, M.pt(0, 0), 'home', new Spot.Options({ capacity: 4, opens: 0, closes: 24 }));
  return new PersonAgent(0, role, new Look(0, 0, 0, 0, 0), home, home, { workplace });
}

for (const hour of [22, 3]) {
  test(`everyone goes home at bedtime (${hour}:00)`, () => {
    const next = Routine.nextSpot(person('child'), hour, false, [spot(1, 'play')], new Map(), new SeededRandom(1));
    assert.strictEqual(next.activity, 'home');
  });
}

test('workers go to work during opening hours', () => {
  const bakery = spot(5, 'work', ['baker']);
  const next = Routine.nextSpot(person('baker', bakery), 10, false, [spot(1, 'sit')], new Map(), new SeededRandom(1));
  assert.strictEqual(next.id, bakery.id);
});

test('rain keeps people out of outdoor spots', () => {
  const random = new SeededRandom(3);
  for (let i = 0; i < 50; i++) {
    const next = Routine.nextSpot(person('youngWoman'), 12, true, [spot(1, 'swim'), spot(2, 'shop')], new Map(), random);
    assert.ok(next.activity === 'home' || next.activity === 'shop');
  }
});

test('full spots are skipped', () => {
  const next = Routine.nextSpot(person('child'), 12, false, [spot(1, 'play')], new Map([[1, 1]]), new SeededRandom(4));
  assert.strictEqual(next.activity, 'home');
});

test('the same seed makes the same choices', () => {
  const spots = Array.from({ length: 10 }, (_, i) => spot(i + 1, 'sit'));
  const choose = (random) => Array.from({ length: 5 }, () =>
    Routine.nextSpot(person('grandma'), 12, false, spots, new Map(), random).id);
  assert.deepStrictEqual(choose(new SeededRandom(9)), choose(new SeededRandom(9)));
});

test('nearby spots are chosen more often', () => {
  const random = new SeededRandom(5);
  const near = new Spot(1, M.pt(100, 0), 'sit');
  const far = new Spot(2, M.pt(2500, 0), 'sit');
  const picks = Array.from({ length: 200 }, () =>
    Routine.nextSpot(person('youngMan'), 12, false, [near, far], new Map(), random).id);
  assert.ok(picks.filter((id) => id === near.id).length > 170);
});

test('swimmers only use the beach and the sea', () => {
  const park = new Spot(1, M.pt(2000, 200), 'sit');
  const sand = new Spot(2, M.pt(400, 100), 'sunbathe');
  const water = new Spot(3, M.pt(400, 440), 'swim');
  assert.ok(!Routine.mayUse('swimmer', park));
  assert.ok(Routine.mayUse('swimmer', sand));
  assert.ok(Routine.mayUse('swimmer', water));
  assert.ok(Routine.mayUse('youngWoman', park));
});

for (const role of ['youngWoman', 'grandpa', 'baker']) {
  test(`${role} never chooses to swim`, () => {
    assert.strictEqual(Routine.preference(role, 'swim'), 0);
  });
}

test('a gesture holds the pose and facing, then the person carries on', () => {
  const p = person('grandma');
  p.place(new Spot(5, M.pt(2600, 300), 'stroll'), 10);
  p.gesture('hug', 1.8, { facing: -1 });
  assert.strictEqual(p.pose, 'hug');
  assert.strictEqual(p.facing, -1);
  p.advance(2, () => true);
  assert.strictEqual(p.pose, 'stand');
  assert.strictEqual(p.facing, 1);
});
