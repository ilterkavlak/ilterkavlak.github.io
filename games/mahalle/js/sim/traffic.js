// Traffic.swift: VehicleAgent and Traffic (the town drives every road vehicle).
(function (M) {
  'use strict';

  /** A stop on a vehicle's errands. `new M.VehicleAgent.Stop(x, wait, { park, tag, direction })`. */
  function Stop(x, wait, options) {
    var o = options || {};
    this.x = x;
    this.wait = wait;
    /** Stays there (out of traffic) until sent off again. */
    this.park = o.park != null ? o.park : false;
    this.tag = o.tag != null ? o.tag : '';
    /** The way to drive from the previous stop to this one; null keeps going the same way. */
    this.direction = o.direction != null ? o.direction : null;
  }

  /** A vehicle on the main road. Lanes wrap around the world: a car that drives into the tunnel at the
   *  west end comes back from past the east edge, out of sight both times.
   *  `new M.VehicleAgent(id, kind, x, direction, length, cruiseSpeed, { parked, parkedY, regularStops })`. */
  function VehicleAgent(id, kind, x, direction, length, cruiseSpeed, options) {
    var o = options || {};
    var parked = o.parked != null ? o.parked : false;
    this.id = id;
    this.kind = kind;
    this.x = x;
    /** Where it stands while parked (pulled into the fire station), or null. */
    this.parkedY = o.parkedY != null ? o.parkedY : null;
    var lane = direction > 0 ? M.WorldLayout.laneEastY : M.WorldLayout.laneWestY;
    /** Its depth on the ground: its lane while driving, its parking place while parked. */
    this.y = parked && this.parkedY != null ? this.parkedY : lane;
    this.direction = direction;
    this.length = length;
    this.cruiseSpeed = cruiseSpeed;
    this.speed = 0;
    this.isParked = parked;
    /** Seconds it has been held up by someone in its way, for a gentle honk. */
    this.blockedFor = 0;
    /** Stops this vehicle makes on every lap, such as a bus at its stop. */
    this.regularStops = (o.regularStops || []).slice();
    this.errands = [];
    /** The regular stop the vehicle is standing at, while it stands there (or null). */
    this.stoppedAt = null;
    /** Keeps the vehicle at its regular stop after the usual wait (people still boarding). */
    this.holdAtStop = false;
    this.waitRemaining = 0;
    this.servedRegularStop = null;
  }

  /** How fast a vehicle moves sideways into its lane or a parking place. */
  VehicleAgent.sidewaysSpeed = 30;
  VehicleAgent.Stop = Stop;

  /** How a vehicle not yet in its lane (or parking place) may move this step: 'clear' (the strip it moves into
   *  is free: it eases sideways and creeps forward), 'wait' (someone is in the way of its turn: it stays put) or
   *  'creep' (only another vehicle that is itself waiting to turn is in the way: it creeps forward to make room
   *  (both, if they face opposite ways; the lower id, if they face the same way), so they never wait for each
   *  other). */
  VehicleAgent.Merge = { clear: 'clear', wait: 'wait', creep: 'creep' };

  VehicleAgent.prototype = {
    get laneY() { return this.direction > 0 ? M.WorldLayout.laneEastY : M.WorldLayout.laneWestY; },
    get isWaiting() { return this.waitRemaining > 0; },

    /** Busy with a job the town relies on (a fire, a patient, a patrol, passengers boarding). */
    get isOnDuty() { return this.errands.length > 0 || this.stoppedAt != null; },

    /** Free to be sent somewhere: it has no job. */
    get isFree() { return this.errands.length === 0; },

    /** Sends the vehicle on errands (`VehicleAgent.Stop`s), in order; it leaves its parking place if parked. */
    send: function (errands, direction) {
      this.errands = errands.slice();
      this.direction = direction;
      this.isParked = false;
      this.waitRemaining = 0;
    },

    /** Distance ahead, along the driving direction and around the wrap, from this vehicle to `otherX`. */
    gap: function (otherX, span) {
      var raw = (otherX - this.x) * this.direction;
      return raw < 0 ? raw + span : raw;
    },

    /** Whether `other` drives ahead of this vehicle; of two side by side, the higher id leads, so
     *  they never both wait for each other. */
    isBehind: function (other) {
      return other.x !== this.x || other.id > this.id;
    },

    /** Where it is heading sideways: its lane, or its parking place. */
    get sidewaysTarget() {
      return this.isParked ? (this.parkedY != null ? this.parkedY : this.laneY) : this.laneY;
    },

    /** Eases sideways toward its lane (or parking place) when the way is clear, and reports whether it is
     *  there yet. */
    steerSideways: function (seconds, merge) {
      var target = this.sidewaysTarget;
      var step = VehicleAgent.sidewaysSpeed * seconds;
      if (merge === 'clear') {
        this.y = Math.abs(target - this.y) <= step ? target : this.y + (target > this.y ? step : -step);
      }
      return Math.abs(this.y - target) < 4;
    },

    /** Moves forward; returns the tag of an errand stop reached during this step, if any (else null). `limit`
     *  is the most it may drive at (someone ahead, a red light); `blocked` says a person is in the way.
     *  `road` is a ClosedRange. */
    advance: function (seconds, limit, blocked, merge, road) {
      merge = merge || 'clear';
      var inLane = this.steerSideways(seconds, merge);
      if (this.isParked) return null;
      if (this.waitRemaining > 0 || (this.holdAtStop && this.stoppedAt != null)) {
        this.waitRemaining -= seconds;
        this.speed = 0;
        return null;
      }
      this.stoppedAt = null;
      this.blockedFor = blocked ? this.blockedFor + seconds : 0;
      // Pulling out of a parking place, it creeps until it is in its lane, and stays put while someone is in
      // the way of its turn.
      var creep = merge === 'wait' ? 0 : VehicleAgent.sidewaysSpeed;
      var target = Math.min(this.cruiseSpeed, Math.max(0, limit), inLane ? Number.MAX_VALUE : creep);
      this.speed += (target - this.speed) * Math.min(1, seconds * 3);
      if (limit <= 0 || (!inLane && merge === 'wait')) this.speed = 0;
      var previous = this.x;
      this.x += this.speed * seconds * this.direction;
      if (this.x > road.upperBound) this.x -= road.upperBound - road.lowerBound;
      if (this.x < road.lowerBound) this.x += road.upperBound - road.lowerBound;

      var errand = this.errands[0];
      if (errand && this.passed(errand.x, previous)) {
        this.x = errand.x;
        this.errands.shift();
        if (this.errands.length && this.errands[0].direction != null) this.direction = this.errands[0].direction;
        if (errand.park) {
          this.isParked = true;
          this.speed = 0;
        } else {
          this.waitRemaining = errand.wait;
        }
        return errand.tag;
      }
      var self = this;
      var stop = this.regularStops.find(function (s) { return self.passed(s, previous); });
      if (stop !== undefined && stop !== this.servedRegularStop) {
        this.servedRegularStop = stop;
        this.stoppedAt = stop;
        this.waitRemaining = 4;
      } else if (this.servedRegularStop != null && Math.abs(this.x - this.servedRegularStop) > 200) {
        this.servedRegularStop = null;
      }
      return null;
    },

    passed: function (mark, previous) {
      var wrapped = Math.abs(this.x - previous) > 1000;
      if (wrapped) return false;
      return this.direction > 0 ? previous < mark && this.x >= mark : previous > mark && this.x <= mark;
    }
  };

  /** Something in the road that traffic must not drive into: a person. `new M.Traffic.Obstacle(x, y, halfWidth)`
   *  (a plain `{ x, y, halfWidth }` works as well). */
  function Obstacle(x, y, halfWidth) {
    this.x = x;
    this.y = y;
    this.halfWidth = halfWidth;
  }

  /** All road vehicles and the traffic lights they obey. `new M.Traffic(road)`, `road` a ClosedRange: the lane
   *  length vehicles drive round, past both ends of the visible road, so a vehicle is out of sight (in the west
   *  tunnel or past the east edge) before it wraps. */
  function Traffic(road) {
    this.vehicles = [];
    this.lights = [];
    this.road = road;
  }

  Traffic.safeGap = 26;
  /** Half a vehicle's depth on the road. */
  Traffic.halfDepth = 9;
  Traffic.lightStopDistance = 46;
  /** Seconds a driver waits behind someone before a gentle honk. */
  Traffic.honkAfter = 4;
  Traffic.Obstacle = Obstacle;
  /** The lanes' wrap range for the main road. */
  Traffic.mainRoad = M.closedRange(M.WorldLayout.roadStart - 100, M.WorldLayout.size.width + 100);

  Traffic.prototype = {
    /** Whether the strip a vehicle sweeps moving sideways to its lane or parking place is free of people
     *  and other vehicles, so pulling in or out never drives through anyone. */
    merge: function (vehicle, obstacles) {
      var target = vehicle.sidewaysTarget;
      if (!(Math.abs(target - vehicle.y) > 0.5)) return 'clear';
      // The strip it moves into, from its own side edge to where that edge ends up: not the lane it is
      // leaving, so a car just ahead in that lane does not hold it there.
      var toward = target > vehicle.y ? 1 : -1;
      var edge = vehicle.y + toward * Traffic.halfDepth;
      var end = target + toward * Traffic.halfDepth;
      var low = Math.min(edge, end);
      var high = Math.max(edge, end);
      var half = vehicle.length / 2 + 6;
      var people = obstacles.every(function (o) {
        return o.y < low - 6 || o.y > high + 6 || Math.abs(o.x - vehicle.x) > half + o.halfWidth;
      });
      var blockers = this.vehicles.filter(function (other) {
        return other !== vehicle && other.y + Traffic.halfDepth > low && other.y - Traffic.halfDepth < high &&
          Math.abs(other.x - vehicle.x) <= half + other.length / 2;
      });
      if (!people) return 'wait';
      if (blockers.length === 0) return 'clear';
      // Turning away from each other, both creep and part (whichever has room ahead); turning the same way,
      // the lower id goes first.
      var mutual = blockers.every(function (b) {
        return Math.abs(b.y - b.sidewaysTarget) > 4 && (b.direction !== vehicle.direction || b.id > vehicle.id);
      });
      return mutual ? 'creep' : 'wait';
    },

    /** Advances lights and vehicles; returns the errand tags reached, as `{ vehicle, tag }`, and tag "honk" for a
     *  driver who has waited long enough behind someone. `options.bystanders` are people near the road (on the
     *  pavements, forecourts and parking places): a vehicle pulling in or out waits for them. */
    advance: function (seconds, options) {
      var obstacles = (options && options.obstacles) || [];
      var bystanders = (options && options.bystanders) || [];
      for (var l = 0; l < this.lights.length; l++) this.lights[l].advance(seconds);
      var road = this.road;
      var span = road.upperBound - road.lowerBound;
      var everyone = obstacles.concat(bystanders);
      var vehicles = this.vehicles;
      var arrivals = [];
      for (var v = 0; v < vehicles.length; v++) {
        var vehicle = vehicles[v];
        var merge = this.merge(vehicle, everyone);
        if (vehicle.isParked) {
          vehicle.advance(seconds, 0, false, merge, road);
          continue;
        }
        var limit = vehicle.cruiseSpeed;
        var blocked = false;
        // Any vehicle in the way that is not simply driving along in this lane: one parked half on the road,
        // one pulling out or rejoining its lane, one facing the other way in this lane.
        var inTheWay = vehicles.filter(function (o) {
          return o !== vehicle && (o.isParked || Math.abs(o.y - o.laneY) > 4 || o.direction !== vehicle.direction) &&
            Math.abs(o.y - vehicle.y) < 2 * Traffic.halfDepth;
        }).map(function (o) { return new Obstacle(o.x, o.y, o.length / 2); });
        // People are kept clear of with a margin; other vehicles where their footprints would actually meet.
        var near = obstacles.filter(function (o) { return Math.abs(o.y - vehicle.y) < 22; }).concat(inTheWay);
        for (var i = 0; i < near.length; i++) {
          var obstacle = near[i];
          var gap = vehicle.gap(obstacle.x, span) - vehicle.length / 2 - obstacle.halfWidth;
          if (gap < 120 && gap > -vehicle.length) {
            limit = Math.min(limit, Math.max(0, gap - Traffic.safeGap) * 1.5);
            blocked = blocked || gap < Traffic.safeGap + 2;
          }
        }
        for (var j = 0; j < vehicles.length; j++) {
          var other = vehicles[j];
          if (other === vehicle || other.isParked || other.direction !== vehicle.direction ||
            !(Math.abs(other.y - vehicle.y) < 2 * Traffic.halfDepth) || !vehicle.isBehind(other)) continue;
          var ahead = vehicle.gap(other.x, span) - (vehicle.length + other.length) / 2;
          if (ahead < 120) limit = Math.min(limit, Math.max(0, ahead - Traffic.safeGap) * 1.5);
        }
        for (var k = 0; k < this.lights.length; k++) {
          var light = this.lights[k];
          if (light.signal === 'green') continue;
          var stopLine = light.x - vehicle.direction * Traffic.lightStopDistance;
          var toLine = vehicle.gap(stopLine, span) - vehicle.length / 2;
          if (toLine >= -4 && toLine < 140) limit = Math.min(limit, Math.max(0, toLine) * 1.2);
        }
        var waited = vehicle.blockedFor;
        var tag = vehicle.advance(seconds, limit, blocked, merge, road);
        if (tag != null) arrivals.push({ vehicle: vehicle, tag: tag });
        if (waited < Traffic.honkAfter && vehicle.blockedFor >= Traffic.honkAfter) {
          arrivals.push({ vehicle: vehicle, tag: 'honk' });
        }
      }
      return arrivals;
    }
  };

  M.VehicleAgent = VehicleAgent;
  M.Traffic = Traffic;
})(globalThis.M);
