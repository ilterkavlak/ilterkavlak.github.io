// PathFollower.swift.
(function (M) {
  'use strict';

  /** Moves along a polyline at a constant speed. */
  function PathFollower(position) {
    this.position = M.pt(position.x, position.y);
    this.heading = 1;
    this.waypoints = [];
  }

  PathFollower.prototype = {
    get isMoving() { return this.waypoints.length > 0; },

    /** The next waypoint, or null. */
    get nextWaypoint() { return this.waypoints.length ? this.waypoints[0] : null; },

    follow: function (points) {
      this.waypoints = points.slice();
    },

    stop: function () {
      this.waypoints = [];
    },

    teleport: function (point) {
      this.position = M.pt(point.x, point.y);
      this.waypoints = [];
    },

    advance: function (seconds, speed) {
      var budget = speed * seconds;
      while (budget > 0 && this.waypoints.length > 0) {
        var target = this.waypoints[0];
        var dx = target.x - this.position.x;
        var dy = target.y - this.position.y;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(dx) > 0.5) this.heading = dx > 0 ? 1 : -1;
        if (distance <= budget) {
          this.position = M.pt(target.x, target.y);
          this.waypoints.shift();
          budget -= distance;
        } else {
          this.position = M.pt(this.position.x + dx / distance * budget, this.position.y + dy / distance * budget);
          budget = 0;
        }
      }
    }
  };

  M.PathFollower = PathFollower;
})(globalThis.M);
