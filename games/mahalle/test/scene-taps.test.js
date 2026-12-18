'use strict';
// Taps on things the simulation moves every frame, run with the render loop's actions as on screen.
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load();

function town() {
  const speaker = { say() {}, stop() {}, mode: 'off' };
  return new M.TownScene(M.size(1280, 800), { synth: M.Synth.silent(), speaker }, { seed: 2026, time: 0.45 });
}

/** Runs the scene and its actions together for `seconds`, as the frame loop does, and tracks `measure`. */
function play(scene, seconds, measure) {
  let highest = -Infinity;
  for (let t = 1 / 60; t <= seconds; t += 1 / 60) {
    scene.update(t);
    scene.updateActions(1 / 60);
    highest = Math.max(highest, measure());
  }
  return highest;
}

test('a tapped car hops while it drives on', () => {
  const scene = town();
  const car = scene.things.find((t) => t.kind === 'car' && t.node instanceof M.VehicleNode);
  scene.activate(car);
  const hop = play(scene, 0.4, () => car.actionNode.position.y);
  assert.ok(hop > 6, `hop ${hop}`);
});

test('a tapped boat hops while it sails its lap', () => {
  const scene = town();
  const ferry = scene.things.find((t) => t.kind === 'ferry');
  const base = ferry.actionNode.position.y;
  scene.activate(ferry);
  const hop = play(scene, 0.7, () => ferry.actionNode.position.y - base);
  assert.ok(hop > 4, `hop ${hop}`);
});

test('a car wholly inside the tunnel cannot be tapped', () => {
  const scene = town();
  const node = scene.vehicleNodes[0];
  node.agent.x = M.WorldLayout.roadStart - 200;
  node.sync(0, 1);
  const thing = scene.things.find((t) => t.node === node);
  assert.strictEqual(thing.isShown, false);
  assert.notStrictEqual(scene.thingAt(M.pt(node.position.x, node.position.y + 10)), thing);
});

test('the train cannot be tapped where it is still inside the hill', () => {
  const scene = town();
  const train = scene.things.find((t) => t.kind === 'train');
  let inside = null;
  for (let s = 0; s < 600 && !inside; s++) {
    scene.simulate(0.1);
    const whole = train.node.calculateAccumulatedFrame();
    const shown = train.visibleFrame(scene);
    if (train.isShown && !whole.isNull && !shown.isNull && whole.minX < shown.minX - 100) inside = M.pt(shown.minX - 50, shown.midY);
  }
  assert.ok(inside, 'the train came out of the tunnel');
  assert.notStrictEqual(scene.thingAt(inside), train);
});
