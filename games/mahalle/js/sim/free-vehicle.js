// FreeVehicle.swift (no driving: the town's autopilots and pushes only).
(function (M) {
  'use strict';

  /** What a free vehicle is like: its size and weight, where it may go, how it moves by itself.
   *  `new M.FreeVehicle.Spec(size, mass, surfaces, { bounds, autopilot, heading })` (Swift's top speed,
   *  acceleration and seat only served driving). */
  function Spec(size, mass, surfaces, options) {
    var o = options || {};
    this.size = M.size(size.width, size.height);
    this.mass = mass;
    this.surfaces = surfaces;
    this.bounds = o.bounds != null ? o.bounds : null;
    this.autopilot = o.autopilot != null ? o.autopilot : Autopilot.none;
    this.heading = o.heading != null ? o.heading : 1;
  }

  /** `none` stays where it is; `patrol(points, speed, pause)` drives to each point in turn, pausing at each;
   *  `lap(speed, west, laneY)` sails along its lane (`laneY`, clear of the pier) across the bay; at the far end,
   *  out of sight behind the headland or past the world's west edge, it starts again from the other side. */
  var Autopilot = {
    none: { type: 'none' },
    patrol: function (points, speed, pause) { return { type: 'patrol', points: points, speed: speed, pause: pause }; },
    lap: function (speed, west, laneY) { return { type: 'lap', speed: speed, west: west, laneY: laneY }; }
  };

  /** A vehicle that is not part of the road's traffic: a parked car, a bicycle, a digger, the tractor, a
   *  boat. It is a physics body; an autopilot may drive it (the tractor up and down its field, a boat
   *  round its lap of the bay). Made by `Neighbourhood.addFreeVehicle`; `body` already has the spec's size,
   *  weight, surfaces and bounds. */
  function FreeVehicle(kind, body, spec) {
    this.kind = kind;
    this.body = body;
    this.autopilot = spec.autopilot;
    this.heading = spec.heading;
    this.leg = 0;
    this.pause = 0;
    if (this.autopilot.type === 'lap') body.surfaces = M.Surface.allCases;
  }

  FreeVehicle.Spec = Spec;
  FreeVehicle.Autopilot = Autopilot;

  FreeVehicle.prototype = {
    /** Before physics: the autopilot sets the velocity it wants. */
    steer: function (seconds) {
      var body = this.body;
      if (Math.abs(body.velocity.dx) > 3) this.heading = body.velocity.dx > 0 ? 1 : -1;
      var pilot = this.autopilot;
      switch (pilot.type) {
        case 'patrol': {
          var points = pilot.points;
          if (points.length === 0) return;
          if (this.pause > 0) {
            this.pause -= seconds;
            body.velocity = M.Body.zero;
            return;
          }
          var target = points[this.leg % points.length];
          var dx = target.x - body.position.x;
          var dy = target.y - body.position.y;
          var distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 3) {
            this.leg += 1;
            this.pause = pilot.pause;
            body.velocity = M.Body.zero;
          } else {
            body.velocity = { dx: dx / distance * pilot.speed, dy: dy / distance * pilot.speed };
          }
          break;
        }
        case 'lap': {
          var east = M.WorldLayout.coastX(body.position.y);
          body.velocity = { dx: this.heading * pilot.speed, dy: 0 };
          var half = body.extent.width;
          if (this.heading > 0 && body.position.x - half > east) body.position = M.pt(pilot.west - half, body.position.y);
          if (this.heading < 0 && body.position.x + half < pilot.west) body.position = M.pt(east + half, body.position.y);
          break;
        }
      }
    }
  };

  M.FreeVehicle = FreeVehicle;
})(globalThis.M);
