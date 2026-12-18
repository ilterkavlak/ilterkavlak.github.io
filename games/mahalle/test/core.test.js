'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load({ upTo: 'core' });

test('seeded random repeats its sequence for the same seed', () => {
  const a = new M.SeededRandom(2026), b = new M.SeededRandom(2026);
  const xs = Array.from({ length: 5 }, () => a.double(0, 1));
  const ys = Array.from({ length: 5 }, () => b.double(0, 1));
  assert.deepStrictEqual(xs, ys);
  xs.forEach((x) => assert.ok(x >= 0 && x < 1));
});

test('seeded random matches SplitMix64 for seed 0', () => {
  const r = new M.SeededRandom(0);
  assert.strictEqual(r.next(), 0xE220A8397B1DCDAFn);
});

test('ints stay in range', () => {
  const r = new M.SeededRandom(7);
  for (let i = 0; i < 1000; i++) {
    const v = r.int(3, 9);
    assert.ok(v >= 3 && v < 9);
  }
});

test('actions: a sequence moves, waits and runs in order', () => {
  const node = new M.Node();
  let ran = false;
  node.run(M.A.sequence([M.A.moveBy(10, 0, 0.5), M.A.wait(0.5), M.A.run(() => { ran = true; })]));
  node.updateActions(0.25);
  assert.ok(Math.abs(node.position.x - 5) < 1e-9);
  node.updateActions(0.5);
  assert.strictEqual(node.position.x, 10);
  assert.strictEqual(ran, false);
  node.updateActions(0.3);
  assert.strictEqual(ran, true);
  assert.strictEqual(node.hasActions, false);
});

test('actions: a group lasts as long as its longest part', () => {
  const a = M.A.group([M.A.wait(1), M.A.sequence([M.A.wait(0.5), M.A.wait(1)])]);
  assert.strictEqual(a.duration, 1.5);
});

test('accumulated frame includes children and the node position', () => {
  const parent = new M.Node();
  parent.position = M.pt(100, 50);
  const sprite = M.Sprite.color(M.Palette.red, M.size(20, 10));
  sprite.anchorPoint = M.pt(0.5, 0);
  parent.addChild(sprite);
  const f = parent.calculateAccumulatedFrame();
  assert.deepStrictEqual([f.minX, f.minY, f.width, f.height], [90, 50, 20, 10]);
});

test('texture cache returns the same texture for a key and runs the drawing headless', () => {
  let calls = 0;
  const t1 = M.TextureCache.texture('test-a', M.size(10, 10), () => { calls++; });
  const t2 = M.TextureCache.texture('test-a', M.size(10, 10), () => { calls++; });
  assert.strictEqual(t1, t2);
  assert.strictEqual(calls, 1);
});

test('actions: an eased sequence eases as a whole', () => {
  const node = new M.Node();
  node.run(M.A.sequence([M.A.moveBy(10, 0, 1)]).timed('easeInEaseOut'));
  node.updateActions(0.25);
  assert.ok(Math.abs(node.position.x - 10 * (1 - Math.cos(Math.PI * 0.25)) / 2) < 1e-6);
  node.updateActions(0.75);
  assert.ok(Math.abs(node.position.x - 10) < 1e-6);
  assert.strictEqual(node.hasActions, false);
});
