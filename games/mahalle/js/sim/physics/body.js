// Physics/Body.swift.
(function (M) {
  'use strict';

  /** A physical object on the ground plane (x along the street, y into the picture) with a height axis
   *  for jumping, flying and bouncing. `new M.Body(id, shape, motion, position, tall)`; bodies are usually made
   *  by `PhysicsWorld.add`. `position` ({x, y}) and `velocity` ({dx, dy}) are copied when set: assign new
   *  values, never change them in place. `surfaces` is a Set of `Surface`s (an array is turned into one). */
  function Body(id, shape, motion, position, tall) {
    this.id = id;
    this.shape = shape;
    /** 'fixed' never moves (buildings, trees, lamp posts); 'kinematic' is moved by something else (people on
     *  their walks, traffic): it pushes, but is never pushed; 'dynamic' is moved by forces and collisions
     *  (balls, loose things, free vehicles). */
    this.motion = motion;
    /** What it belongs to, so a contact can be traced back to it (`Body.Owner`). */
    this.owner = Body.Owner.none;
    this.mass = 1;
    this.position = position;
    this.velocity = Body.zero;
    /** Height above the ground and its speed (up is positive). */
    this.height = 0;
    this.verticalSpeed = 0;
    /** How tall it stands: bodies only touch where their heights overlap. */
    this.tall = tall;
    /** Bounciness, 0 (dead) to 1 (perfect). */
    this.restitution = 0.2;
    /** How fast it slows while touching the ground, per second. */
    this.friction = 4;
    /** How fast it slows in the air, per second. */
    this.drag = 0.05;
    /** 1 falls normally, 0 floats, below 0 rises (a balloon). */
    this.gravityScale = 1;
    /** Where it may be; a step onto any other ground is stopped like a wall. */
    this.surfaces = Body.anywhereOnLand;
    /** Whether it bumps into other bodies at all (a person indoors, a passenger, does not). */
    this.isSolid = true;
    /** A fence (an M.Rect) it stays inside (a digger on the building site), or null. */
    this.bounds = null;
    /** The top of whatever it rests on (0 on the ground, a bench's seat height on a bench). */
    this.floor = 0;
  }

  /** `.circle(radius:)` and `.box(halfWidth:halfDepth:)`: an upright box seen from the side, its footprint on
   *  the ground. */
  Body.Shape = {
    circle: function (radius) { return { type: 'circle', radius: radius }; },
    box: function (halfWidth, halfDepth) { return { type: 'box', halfWidth: halfWidth, halfDepth: halfDepth }; }
  };

  Body.Owner = {
    none: { type: 'none' },
    person: function (id) { return { type: 'person', id: id }; },
    vehicle: function (id) { return { type: 'vehicle', id: id }; },
    prop: function (id) { return { type: 'prop', id: id }; }
  };

  Body.anywhereOnLand = ['grass', 'sand', 'paving', 'road', 'rails', 'dirt'];
  Body.zero = { dx: 0, dy: 0 };

  Body.prototype = {
    get position() { return this._position; },
    set position(p) { this._position = { x: p.x, y: p.y }; },

    get velocity() { return this._velocity; },
    set velocity(v) { this._velocity = { dx: v.dx, dy: v.dy }; },

    get surfaces() { return this._surfaces; },
    set surfaces(s) { this._surfaces = new Set(s); },

    get inverseMass() { return this.motion === 'dynamic' && this.mass > 0 ? 1 / this.mass : 0; },

    /** Resting on the ground or on something, not flying. */
    get isOnGround() { return this.height <= this.floor && this.verticalSpeed === 0; },

    /** The top of the body, for things landing on it. */
    get top() { return this.height + this.tall; },

    get speed() { return Math.sqrt(this._velocity.dx * this._velocity.dx + this._velocity.dy * this._velocity.dy); },

    /** Half the footprint's size along each axis, as `{ width, height }`. */
    get extent() {
      var s = this.shape;
      return s.type === 'circle' ? M.size(s.radius, s.radius) : M.size(s.halfWidth, s.halfDepth);
    },

    /** Pushes the body: an instant change of momentum along the ground (`{dx, dy}`) and `options.up`. */
    push: function (impulse, options) {
      if (this.motion !== 'dynamic') return;
      var up = options && options.up != null ? options.up : 0;
      this.velocity = { dx: this._velocity.dx + impulse.dx / this.mass, dy: this._velocity.dy + impulse.dy / this.mass };
      this.verticalSpeed += up / this.mass;
    }
  };

  M.Body = Body;
})(globalThis.M);
