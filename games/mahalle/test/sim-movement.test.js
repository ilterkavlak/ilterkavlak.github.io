'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load({ upTo: 'sim' });
const { PathFollower, PathGraph } = M;

test('a follower walks along its waypoints at its speed', () => {
  const follower = new PathFollower(M.pt(0, 0));
  follower.follow([M.pt(10, 0), M.pt(10, 10)]);
  follower.advance(1, 15);
  assert.deepStrictEqual(follower.position, M.pt(10, 5));
  assert.ok(follower.isMoving);
  follower.advance(1, 15);
  assert.deepStrictEqual(follower.position, M.pt(10, 10));
  assert.ok(!follower.isMoving);
});

test('a follower heads the way it walks', () => {
  const follower = new PathFollower(M.pt(10, 0));
  follower.follow([M.pt(0, 0)]);
  follower.advance(0.1, 10);
  assert.strictEqual(follower.heading, -1);
});

test('the walkways find the shortest route', () => {
  const graph = new PathGraph();
  const a = graph.add(M.pt(0, 0));
  const b = graph.add(M.pt(10, 0));
  const c = graph.add(M.pt(20, 0));
  const detour = graph.add(M.pt(10, 50));
  graph.connect(a, b);
  graph.connect(b, c);
  graph.connect(a, detour);
  graph.connect(detour, c);
  assert.deepStrictEqual(graph.route(a, c), [a, b, c]);
});

test('the walkways report an unreachable goal', () => {
  const graph = new PathGraph();
  const a = graph.add(M.pt(0, 0));
  const b = graph.add(M.pt(5, 5));
  assert.strictEqual(graph.route(a, b), null);
  assert.ok(!graph.isConnected());
});
