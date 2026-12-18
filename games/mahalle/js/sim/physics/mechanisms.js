// Physics/Mechanisms.swift: Pendulum, Lever, Rotor, Incline.
(function (M) {
  'use strict';

  /** A weight on a rope or chain: a swing seat, a crane hook, washing on a line.
   *  θ″ = −(g / length)·sin θ − damping·θ′, plus whatever pushes it. `new M.Pendulum(length, { damping })`. */
  function Pendulum(length, options) {
    this.length = length;
    this.damping = options && options.damping != null ? options.damping : 0.25;
    this.angle = 0;
    this.angularSpeed = 0;
  }

  Pendulum.prototype = {
    /** A push along the swing's arc, in points per second at the end of the rope. */
    push: function (speed) {
      this.angularSpeed += speed / this.length;
    },

    /** Advances by `seconds`; `options.pivotAcceleration` is how fast the hanging point speeds up sideways (a
     *  crane trolley setting off makes its hook lag behind and swing). */
    advance: function (seconds, options) {
      var pivotAcceleration = options && options.pivotAcceleration != null ? options.pivotAcceleration : 0;
      var g = M.PhysicsWorld.gravity;
      var pull = -(g / this.length) * Math.sin(this.angle) - (pivotAcceleration / this.length) * Math.cos(this.angle) -
        this.damping * this.angularSpeed;
      this.angularSpeed += pull * seconds;
      this.angle += this.angularSpeed * seconds;
    },

    /** Where the weight hangs, relative to the pivot (y up). */
    get offset() { return M.pt(Math.sin(this.angle) * this.length, -Math.cos(this.angle) * this.length); },

    /** How far out it would swing with the energy it has now (π once it would go over the top). */
    get amplitude() {
      var speed = this.angularSpeed * this.length;
      var rise = speed * speed / (2 * M.PhysicsWorld.gravity) + this.length * (1 - Math.cos(this.angle));
      var c = 1 - rise / this.length;
      return c <= -1 ? Math.PI : Math.acos(c);
    }
  };

  /** A seesaw plank on its pivot: the heavier side goes down until it rests on the ground.
   *  `new M.Lever(halfLength, maxTilt)`. */
  function Lever(halfLength, maxTilt) {
    this.maxTilt = maxTilt;
    this.halfLength = halfLength;
    /** Weight sitting on the left and right ends. */
    this.leftLoad = 0;
    this.rightLoad = 0;
    this.tilt = 0;
    this.tiltSpeed = 0;
  }

  Lever.prototype = {
    /** A kick off the ground at one end (positive pushes the right end up). */
    push: function (speed) {
      this.tiltSpeed += speed / this.halfLength;
    },

    advance: function (seconds) {
      var dt = seconds;
      // Torque from the loads; with nobody on it the plank settles level, slowly.
      var torque = (this.leftLoad - this.rightLoad) * M.PhysicsWorld.gravity * Math.cos(this.tilt) * 0.004 -
        (this.leftLoad + this.rightLoad === 0 ? this.tilt * 3 : 0);
      this.tiltSpeed += torque * dt;
      this.tiltSpeed *= Math.max(0, 1 - 0.8 * dt);
      this.tilt += this.tiltSpeed * dt;
      if (Math.abs(this.tilt) > this.maxTilt) {
        // The end hits the ground and bounces a little.
        this.tilt = this.maxTilt * (this.tilt < 0 ? -1 : 1);
        this.tiltSpeed = -this.tiltSpeed * 0.3;
      }
    }
  };

  /** Something that spins on an axle and slows down by friction: a merry-go-round, windmill sails.
   *  `new M.Rotor(friction, { drive })`; `drive` is the speed it keeps turning at by itself (the wind on the
   *  windmill), in radians per second. */
  function Rotor(friction, options) {
    this.friction = friction;
    this.drive = options && options.drive != null ? options.drive : 0;
    this.angle = 0;
    this.speed = 0;
  }

  Rotor.prototype = {
    push: function (angularSpeed) {
      this.speed += angularSpeed;
    },

    advance: function (seconds) {
      this.speed += (this.drive - this.speed) * Math.min(1, this.friction * seconds);
      this.angle += this.speed * seconds;
    }
  };

  /** Sliding down a slope: gravity along it, held back by friction (a slide, a tipping truck bed).
   *  `new M.Incline(length, slope, { friction })`. */
  function Incline(length, slope, options) {
    this.length = length;
    this.slope = slope;
    this.friction = options && options.friction != null ? options.friction : 0.25;
    this.travelled = 0;
    this.speed = 0;
  }

  Incline.prototype = {
    get isAtBottom() { return this.travelled >= this.length; },

    push: function (speed) {
      this.speed += speed;
    },

    restart: function () {
      this.travelled = 0;
      this.speed = 0;
    },

    advance: function (seconds) {
      if (this.isAtBottom) return;
      var accel = M.PhysicsWorld.gravity * (Math.sin(this.slope) - this.friction * Math.cos(this.slope));
      this.speed = Math.max(0, this.speed + accel * seconds);
      this.travelled = Math.min(this.length, this.travelled + this.speed * seconds);
    }
  };

  M.Pendulum = Pendulum;
  M.Lever = Lever;
  M.Rotor = Rotor;
  M.Incline = Incline;
})(globalThis.M);
