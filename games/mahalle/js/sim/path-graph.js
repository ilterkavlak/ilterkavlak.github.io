// PathGraph.swift (its free `distance` is M.distance).
(function (M) {
  'use strict';

  /** Walkable network: nodes are points, edges are straight walkable segments. Node ids are ints. */
  function PathGraph() {
    this.points = [];
    this.neighbours = [];
  }

  PathGraph.prototype = {
    add: function (point) {
      this.points.push(M.pt(point.x, point.y));
      this.neighbours.push([]);
      return this.points.length - 1;
    },

    connect: function (a, b) {
      this.neighbours[a].push(b);
      this.neighbours[b].push(a);
    },

    /** Adds the points as a chain of connected nodes and returns their ids. */
    addChain: function (chain) {
      var self = this;
      var ids = chain.map(function (p) { return self.add(p); });
      for (var i = 1; i < ids.length; i++) this.connect(ids[i - 1], ids[i]);
      return ids;
    },

    /** Every walkable segment once, as `[a, b]` point pairs. */
    get segments() {
      var result = [];
      for (var a = 0; a < this.neighbours.length; a++) {
        for (var i = 0; i < this.neighbours[a].length; i++) {
          var b = this.neighbours[a][i];
          if (b > a) result.push([this.points[a], this.points[b]]);
        }
      }
      return result;
    },

    /** The nearest node id, or null when there are none. */
    nearest: function (point) {
      return this.nearestAmong(point, 0, this.points.length);
    },

    /** `nearest(to:among:)`: the nearest of the nodes `lo..<hi`. */
    nearestAmong: function (point, lo, hi) {
      var best = null, bestDistance = Infinity;
      for (var id = lo; id < hi; id++) {
        var d = M.distance(this.points[id], point);
        if (d < bestDistance) {
          best = id;
          bestDistance = d;
        }
      }
      return best;
    },

    /** Dijkstra over edge lengths; returns the node ids from `start` to `goal`, both included, or null. */
    route: function (start, goal) {
      var count = this.points.length;
      var cost = new Array(count).fill(Infinity);
      var previous = new Array(count).fill(null);
      var open = new Set([start]);
      cost[start] = 0;
      while (open.size > 0) {
        var current = null;
        open.forEach(function (id) {
          if (current === null || cost[id] < cost[current] || (cost[id] === cost[current] && id < current)) current = id;
        });
        if (current === goal) break;
        open.delete(current);
        var next = this.neighbours[current];
        for (var i = 0; i < next.length; i++) {
          var n = next[i];
          var candidate = cost[current] + M.distance(this.points[current], this.points[n]);
          if (candidate < cost[n]) {
            cost[n] = candidate;
            previous[n] = current;
            open.add(n);
          }
        }
      }
      if (!isFinite(cost[goal])) return null;
      var path = [goal];
      while (previous[path[0]] !== null) path.unshift(previous[path[0]]);
      return path;
    },

    routePoints: function (start, goal) {
      var a = this.nearest(start), b = this.nearest(goal);
      var ids = a !== null && b !== null ? this.route(a, b) : null;
      if (!ids) return [goal];
      var self = this;
      return ids.map(function (id) { return self.points[id]; }).concat([goal]);
    },

    isConnected: function () {
      if (this.points.length === 0) return true;
      var seen = new Set([0]);
      var stack = [0];
      while (stack.length > 0) {
        var node = stack.pop();
        var next = this.neighbours[node];
        for (var i = 0; i < next.length; i++) {
          if (!seen.has(next[i])) {
            seen.add(next[i]);
            stack.push(next[i]);
          }
        }
      }
      return seen.size === this.points.length;
    }
  };

  M.PathGraph = PathGraph;
})(globalThis.M);
