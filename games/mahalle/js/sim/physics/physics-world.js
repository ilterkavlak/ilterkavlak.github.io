// Physics/PhysicsWorld.swift.
(function (M) {
  'use strict';

  /** A small, deterministic physics world: bodies slide and roll on the ground with friction, fly and
   *  bounce on a height axis under gravity, and push each other apart where their footprints overlap.
   *  It steps at a fixed rate, so the same input always gives the same motion. */
  function PhysicsWorld() {
    this.bodies = [];
    /** The bodies that move, kept apart from the hundreds of fixed ones so each step looks only at these. */
    this.dynamicBodies = [];
    this.movingBodies = [];
    /** Pairs `[a, b]` of bodies that touched during the last step. */
    this.contacts = [];
    this.nextID = 0;
    this.fixedGrid = new Map();
    this.fixedGridIsStale = true;
    this.backlog = 0;
  }

  PhysicsWorld.step = 1.0 / 60;
  /** Rounding slack when counting whole steps in an amount of time. */
  PhysicsWorld.stepTolerance = 1e-9;
  /** Points per second squared on the height axis; a person is about 60 points tall, so this is
   *  about the Earth's pull. */
  PhysicsWorld.gravity = 340;
  PhysicsWorld.cell = 64;
  PhysicsWorld.passes = 3;

  function isZero(v) { return v.dx === 0 && v.dy === 0; }
  function byID(a, b) { return a.id - b.id; }
  function cellKey(x, y) { return x + ',' + y; }

  /** Townspeople walk their paths without shoving the town's vehicles about (traffic steers round them
   *  already). They bump into loose things. */
  PhysicsWorld.collide = function (a, b) {
    var ta = a.owner.type, tb = b.owner.type;
    return !((ta === 'person' && tb === 'vehicle') || (ta === 'vehicle' && tb === 'person'));
  };

  PhysicsWorld.prototype = {
    /** `add(shape, motion, position, tall, { owner })`. */
    add: function (shape, motion, position, tall, options) {
      var body = new M.Body(this.nextID, shape, motion, position, tall);
      body.owner = options && options.owner ? options.owner : M.Body.Owner.none;
      this.nextID += 1;
      this.bodies.push(body);
      if (motion === 'fixed') this.fixedGridIsStale = true; else this.movingBodies.push(body);
      if (motion === 'dynamic') this.dynamicBodies.push(body);
      return body;
    },

    remove: function (body) {
      function other(b) { return b !== body; }
      this.bodies = this.bodies.filter(other);
      this.movingBodies = this.movingBodies.filter(other);
      this.dynamicBodies = this.dynamicBodies.filter(other);
      if (body.motion === 'fixed') this.fixedGridIsStale = true;
    },

    /** Runs as many fixed steps as `seconds` covers, carrying the remainder over to the next call. */
    advance: function (seconds) {
      this.backlog += seconds;
      while (this.backlog >= PhysicsWorld.step - PhysicsWorld.stepTolerance) {
        this.backlog -= PhysicsWorld.step;
        this.step(PhysicsWorld.step);
      }
    },

    step: function (dt) {
      var self = this;
      this.contacts = [];
      this.dynamicBodies.forEach(function (body) {
        self.integrate(body, dt);
        body.floor = 0;
      });
      var solid = this.dynamicBodies.filter(function (b) { return b.isSolid; });
      if (solid.length === 0) return;
      if (this.fixedGridIsStale) this.rebuildFixedGrid();
      // Few things move freely, so each scans the other moving bodies directly; walls come from the grid.
      // A body at rest can only be touched by something that moves, so it checks just those.
      var others = this.movingBodies.filter(function (b) { return b.isSolid; });
      var movers = others.filter(function (b) { return !isZero(b.velocity) || !b.isOnGround; });
      var pairs = [];
      solid.forEach(function (body) {
        // A body at rest that nothing moving touches has nothing to resolve; once touched, it checks its
        // walls too, so a push cannot shove it into one.
        var resting = isZero(body.velocity) && body.isOnGround && self.touching(body, movers).length === 0;
        if (resting) return;
        self.neighbours(body, others).forEach(function (other) {
          // Each pair of moving bodies once, by the one with the lower id.
          if (other !== body && !(other.motion === 'dynamic' && other.id < body.id) && PhysicsWorld.collide(body, other)) {
            pairs.push([body, other]);
          }
        });
      });
      // A few passes, so pushing one body out of another cannot leave it inside a wall; walls go last.
      for (var pass = 0; pass < PhysicsWorld.passes; pass++) {
        pairs.forEach(function (p) { if (p[1].motion !== 'fixed') self.resolve(p[0], p[1]); });
        pairs.forEach(function (p) { if (p[1].motion === 'fixed') self.resolve(p[0], p[1]); });
      }
    },

    // Motion

    integrate: function (body, dt) {
      if (body.height > body.floor || body.verticalSpeed !== 0 || body.gravityScale <= 0) {
        body.verticalSpeed -= PhysicsWorld.gravity * body.gravityScale * dt;
        body.height += body.verticalSpeed * dt;
        if (body.height <= body.floor && body.gravityScale > 0) this.land(body, body.floor);
      }
      var grip = M.Surface.grip(M.WorldLayout.surface(body.position));
      var slowing = (body.isOnGround ? body.friction * grip : 0) + body.drag;
      var keep = Math.max(0, 1 - slowing * dt);
      body.velocity = { dx: body.velocity.dx * keep, dy: body.velocity.dy * keep };
      // Something left to friction settles.
      if (body.isOnGround && body.friction > 0 && body.speed < 1) body.velocity = M.Body.zero;
      if (isZero(body.velocity)) return;
      this.move(body, { dx: body.velocity.dx * dt, dy: body.velocity.dy * dt });
    },

    /** Moves along each axis in turn and stops at ground the body may not enter, bouncing a little, so
     *  it slides along an edge instead of sticking to it. */
    move: function (body, step) {
      var along = M.pt(body.position.x + step.dx, body.position.y);
      if (this.mayStand(body, along)) {
        body.position = along;
      } else {
        body.velocity = { dx: -body.velocity.dx * body.restitution, dy: body.velocity.dy };
      }
      var across = M.pt(body.position.x, body.position.y + step.dy);
      if (this.mayStand(body, across)) {
        body.position = across;
      } else {
        body.velocity = { dx: body.velocity.dx, dy: -body.velocity.dy * body.restitution };
      }
    },

    /** Whether the body's whole footprint is on ground it may use and inside its fence. The ground is
     *  probed along the footprint's edges every 12 points, so a long boat cannot straddle the pier. */
    mayStand: function (body, point) {
      var e = body.extent;
      var footprint = M.rect(point.x - e.width, point.y - e.height, e.width * 2, e.height * 2);
      if (body.bounds && !body.bounds.contains(footprint)) return false;
      // Allowed everywhere (a boat on autopilot slipping behind the headland): nothing to probe.
      if (body.surfaces.size === M.Surface.allCases.length) return true;
      var columns = Math.max(1, Math.ceil(footprint.width / 12));
      var rows = Math.max(1, Math.ceil(footprint.height / 12));
      var half = Math.floor(columns / 2), middle = Math.floor(rows / 2);
      for (var i = 0; i <= columns; i++) {
        for (var j = 0; j <= rows; j++) {
          if (!(i === 0 || i === columns || j === 0 || j === rows || (i === half && j === middle))) continue;
          var probe = M.pt(footprint.minX + footprint.width * i / columns, footprint.minY + footprint.height * j / rows);
          if (!body.surfaces.has(M.WorldLayout.surface(probe))) return false;
        }
      }
      return true;
    },

    /** A fast landing bounces; a slow one settles. */
    land: function (body, level) {
      body.height = level;
      body.verticalSpeed = body.verticalSpeed < -40 ? -body.verticalSpeed * body.restitution : 0;
    },

    /** Whether `body` could walk straight from `a` to `b`: on ground it may use, and through no fixed thing. */
    isPathClear: function (body, a, b) {
      if (this.fixedGridIsStale) this.rebuildFixedGrid();
      var steps = Math.max(1, Math.ceil(M.distance(a, b) / 8));
      for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var point = M.pt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
        if (!this.mayStand(body, point)) return false;
        var cells = this.cells(body, point);
        for (var c = 0; c < cells.length; c++) {
          var walls = this.fixedGrid.get(cells[c]) || [];
          for (var w = 0; w < walls.length; w++) {
            if (PhysicsWorld.overlapShapes(body.shape, point, walls[w].shape, walls[w].position)) return false;
          }
        }
      }
      return true;
    },

    // Collisions

    /** The grid cells (as keys) the body's footprint covers at `point` (its position by default). */
    cells: function (body, point) {
      var e = body.extent;
      var p = point || body.position;
      var size = PhysicsWorld.cell;
      var x0 = Math.floor((p.x - e.width) / size), x1 = Math.floor((p.x + e.width) / size);
      var y0 = Math.floor((p.y - e.height) / size), y1 = Math.floor((p.y + e.height) / size);
      var keys = [];
      for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) keys.push(cellKey(x, y));
      return keys;
    },

    rebuildFixedGrid: function () {
      // Bodies may sit in several cells; each is listed once per cell.
      var grid = new Map();
      var self = this;
      this.bodies.forEach(function (body) {
        if (body.motion !== 'fixed' || !body.isSolid) return;
        self.cells(body).forEach(function (key) {
          var list = grid.get(key);
          if (list) list.push(body); else grid.set(key, [body]);
        });
      });
      this.fixedGrid = grid;
      this.fixedGridIsStale = false;
    },

    /** Moving bodies whose footprints come within reach of `body`'s, in id order. */
    touching: function (body, moving) {
      var e = body.extent;
      return moving.filter(function (other) {
        var o = other.extent;
        return other !== body && Math.abs(other.position.x - body.position.x) < e.width + o.width + 2 &&
          Math.abs(other.position.y - body.position.y) < e.height + o.height + 2;
      }).sort(byID);
    },

    /** Nearby bodies in id order, each once: fixed ones from the grid, moving ones from `moving` within reach. */
    neighbours: function (body, moving) {
      var seen = new Set();
      var found = [];
      var grid = this.fixedGrid;
      this.cells(body).forEach(function (key) {
        (grid.get(key) || []).forEach(function (other) {
          if (seen.has(other.id)) return;
          seen.add(other.id);
          found.push(other);
        });
      });
      return found.concat(this.touching(body, moving)).sort(byID);
    },

    /** Pushes two overlapping bodies apart and exchanges momentum along the contact. A body coming down
     *  onto the top of a fixed one lands on it instead. */
    resolve: function (a, b) {
      var hit = PhysicsWorld.overlap(a, b);
      if (!hit) return;
      var normal = hit.normal, depth = hit.depth;
      if (b.motion === 'fixed' && a.height >= b.top - 3 && a.motion === 'dynamic') {
        a.floor = Math.max(a.floor, b.top);
        if (a.height < b.top) this.land(a, b.top);
        return;
      }
      if (!(a.height < b.top && b.height < a.top)) return;
      if (!this.contacts.some(function (c) { return c[0] === a && c[1] === b; })) this.contacts.push([a, b]);
      var ia = a.inverseMass, ib = b.inverseMass;
      if (!(ia + ib > 0)) return;
      var share = depth / (ia + ib);
      var pushA = M.pt(a.position.x + normal.dx * share * ia, a.position.y + normal.dy * share * ia);
      if (this.mayStand(a, pushA)) a.position = pushA;
      var pushB = M.pt(b.position.x - normal.dx * share * ib, b.position.y - normal.dy * share * ib);
      if (ib > 0 && this.mayStand(b, pushB)) b.position = pushB;
      var closing = (a.velocity.dx - b.velocity.dx) * normal.dx + (a.velocity.dy - b.velocity.dy) * normal.dy;
      if (!(closing < 0)) return;
      var impulse = -(1 + Math.max(a.restitution, b.restitution)) * closing / (ia + ib);
      a.velocity = { dx: a.velocity.dx + impulse * ia * normal.dx, dy: a.velocity.dy + impulse * ia * normal.dy };
      b.velocity = { dx: b.velocity.dx - impulse * ib * normal.dx, dy: b.velocity.dy - impulse * ib * normal.dy };
    }
  };

  /** The direction to push `a` out of `b` and how far, as `{ normal: {dx, dy}, depth }`, or null if their
   *  footprints do not overlap. */
  PhysicsWorld.overlap = function (a, b) {
    return PhysicsWorld.overlapShapes(a.shape, a.position, b.shape, b.position);
  };

  /** `overlap(_:at:_:at:)`: where two shapes standing at those points overlap: the way to push the first out,
   *  and how far. */
  PhysicsWorld.overlapShapes = function (a, pa, b, pb) {
    var dx = pa.x - pb.x;
    var dy = pa.y - pb.y;
    if (a.type === 'circle' && b.type === 'circle') {
      var distance = Math.sqrt(dx * dx + dy * dy);
      var depth = a.radius + b.radius - distance;
      if (!(depth > 0)) return null;
      return distance > 0.0001
        ? { normal: { dx: dx / distance, dy: dy / distance }, depth: depth }
        : { normal: { dx: 1, dy: 0 }, depth: depth };
    }
    if (a.type === 'circle') return circleOutOfBox({ dx: dx, dy: dy }, a.radius, b.halfWidth, b.halfDepth);
    if (b.type === 'circle') {
      var out = circleOutOfBox({ dx: -dx, dy: -dy }, b.radius, a.halfWidth, a.halfDepth);
      return out ? { normal: { dx: -out.normal.dx, dy: -out.normal.dy }, depth: out.depth } : null;
    }
    var ox = a.halfWidth + b.halfWidth - Math.abs(dx);
    var oy = a.halfDepth + b.halfDepth - Math.abs(dy);
    if (!(ox > 0 && oy > 0)) return null;
    return ox < oy
      ? { normal: { dx: dx < 0 ? -1 : 1, dy: 0 }, depth: ox }
      : { normal: { dx: 0, dy: dy < 0 ? -1 : 1 }, depth: oy };
  };

  /** For a circle whose centre is `offset` from a box's centre: the way out and the overlap. */
  function circleOutOfBox(offset, radius, halfWidth, halfDepth) {
    var nx = Math.min(Math.max(offset.dx, -halfWidth), halfWidth);
    var ny = Math.min(Math.max(offset.dy, -halfDepth), halfDepth);
    var gx = offset.dx - nx, gy = offset.dy - ny;
    var distance = Math.sqrt(gx * gx + gy * gy);
    if (distance > 0.0001) {
      var depth = radius - distance;
      return depth > 0 ? { normal: { dx: gx / distance, dy: gy / distance }, depth: depth } : null;
    }
    // The centre is inside the box: leave by the nearest side.
    var toSide = halfWidth - Math.abs(offset.dx);
    var toEnd = halfDepth - Math.abs(offset.dy);
    return toSide < toEnd
      ? { normal: { dx: offset.dx < 0 ? -1 : 1, dy: 0 }, depth: toSide + radius }
      : { normal: { dx: 0, dy: offset.dy < 0 ? -1 : 1 }, depth: toEnd + radius };
  }

  M.PhysicsWorld = PhysicsWorld;
})(globalThis.M);
