// Playground equipment people sit on and move with: driven by its own little physics model, with seats for
// the children playing there. A ride has `spots` (the `.play` spots whose children ride it, in seat order),
// `seatCount`, `seat(index)` → RideSeat, `shove()` (a tap: a good push), `step(dt, riders)` with the occupied
// seats as a Set, `isOver(seat)` and `ground(seat, base)`.
(function (M) {
  'use strict';

  /** Where and how a rider sits on a ride right now. `new M.RideSeat(point, pose, z, {facing})`. */
  function RideSeat(point, pose, z, o) {
    this.point = point;
    this.pose = pose;
    this.z = z;
    this.facing = o && o.facing != null ? o.facing : 1;
  }

  /** The defaults every ride shares: a ride that ends by itself (the slide) overrides `isOver`. */
  var RideDefaults = {
    isOver: function () { return false; },
    /** Where a rider on `seat` is on the ground plane, for someone whose spot is at `base`: under the seat. */
    ground: function (seat, base) { return M.pt(this.seat(seat).point.x, base.y); }
  };

  /** Two swing seats, each a damped pendulum. `new M.SwingSet(seats, pivots, spots, z)`. */
  function SwingSet(seats, pivots, spots, z) {
    this.seats = seats;
    this.pivots = pivots;
    this.spots = spots;
    this.z = z;
    this.seatCount = 2;
    this.pendulums = pivots.map(function () { return new M.Pendulum(60, { damping: 0.15 }); });
  }
  /** As high as a child can pump a swing: a bit over a right angle's half, never over the top. */
  SwingSet.highest = 1.1;
  SwingSet.prototype = Object.assign(Object.create(RideDefaults), {
    seat: function (index) {
      var pendulum = this.pendulums[index], offset = pendulum.offset;
      var point = M.pt(this.pivots[index].x + offset.x, this.pivots[index].y + offset.y - 14);
      return new RideSeat(point, 'sit', this.z + 0.2, { facing: pendulum.angularSpeed >= 0 ? 1 : -1 });
    },

    shove: function () {
      this.pendulums.forEach(function (p, i) { if (p.amplitude < 0.8) p.push(i === 0 ? 110 : -110); });
    },

    step: function (dt, riders) {
      var self = this;
      this.pendulums.forEach(function (p, i) {
        // A child on the swing keeps it going gently, pumping a little each way.
        if (riders.has(i) && Math.abs(p.angle) < 0.35 && p.amplitude < 0.6) {
          p.push((p.angularSpeed >= 0 ? 1 : -1) * 30 * dt);
        }
        p.advance(dt);
        self.seats[i].zRotation = p.angle;
      });
    }
  });

  /** A seesaw plank on its pivot: whoever is heavier goes down, and kicks off the ground to go up again. */
  function SeesawRide(plank, pivot, spots, z) {
    this.plank = plank;
    this.pivot = pivot;
    this.spots = spots;
    this.z = z;
    this.seatCount = 2;
    this.lever = new M.Lever(60, 0.26);
  }
  SeesawRide.prototype = Object.assign(Object.create(RideDefaults), {
    seat: function (index) {
      var side = index === 0 ? -1 : 1;
      var t = this.lever.tilt;
      // A positive tilt (more weight on the left) lowers the left end.
      var end = M.pt(this.pivot.x + side * 56 * Math.cos(t), this.pivot.y + side * 56 * Math.sin(t));
      return new RideSeat(M.pt(end.x, end.y - 12), 'sit', this.z + 0.2, { facing: -side });
    },

    shove: function () {
      this.lever.push(this.lever.tilt > 0 ? -90 : 90);
    },

    step: function (dt, riders) {
      var lever = this.lever;
      lever.leftLoad = riders.has(0) ? 22 : 0;
      lever.rightLoad = riders.has(1) ? 22 : 0;
      // A rider whose end is on the ground kicks off.
      if (riders.size === 2 && Math.abs(lever.tilt) >= lever.maxTilt - 0.01 && Math.abs(lever.tiltSpeed) < 0.05) {
        lever.push(lever.tilt > 0 ? -60 : 60);
      }
      lever.advance(dt);
      this.plank.zRotation = lever.tilt;
    }
  });

  /** A merry-go-round: a disc on an axle that friction slows; riders sit round its edge. */
  function Roundabout(disc, center, spots) {
    this.disc = disc;
    this.center = center;
    this.spots = spots;
    this.seatCount = 4;
    this.rotor = new M.Rotor(0.25);
    this.kick = 0;
  }
  Roundabout.prototype = Object.assign(Object.create(RideDefaults), {
    ground: function (seat) {
      return this.seat(seat).point;
    },

    seat: function (index) {
      var a = this.rotor.angle + index * Math.PI / 2;
      var point = M.pt(this.center.x + Math.cos(a) * 44, this.center.y + Math.sin(a) * 14 - 8);
      return new RideSeat(point, 'sit', M.WorldLayout.zPosition(point.y), { facing: Math.sin(a) > 0 ? -1 : 1 });
    },

    shove: function () {
      this.rotor.push(2.5);
    },

    step: function (dt, riders) {
      // The children riding give it a push now and then.
      this.kick -= dt;
      if (riders.size > 0 && this.kick <= 0) {
        this.kick = 3;
        if (Math.abs(this.rotor.speed) < 0.8) this.rotor.push(0.9);
      }
      this.rotor.advance(dt);
      this.disc.zRotation = this.rotor.angle;
    }
  });

  /**
   * A slide: up the ladder, then down the chute, faster and faster under gravity, off at the bottom and back
   * round to the ladder. One child at a time on the ladder and the chute; the other waits their turn.
   * A turn is `{type: 'waiting'}`, `{type: 'climbing', time}`, `{type: 'sliding', run}` (an Incline),
   * `{type: 'landed'}` (reached the bottom on the last step) or `{type: 'walkingBack', time}`.
   */
  function SlideRide(base, spots, z) {
    this.base = base;
    this.spots = spots;
    this.z = z;
    this.seatCount = 2;
    this.turns = [{ type: 'waiting' }, { type: 'waiting' }];
  }
  SlideRide.climbTime = 1.4;
  SlideRide.walkBackTime = 2.4;
  SlideRide.prototype = Object.defineProperties(Object.create(RideDefaults), Object.getOwnPropertyDescriptors({
    /** The chute, from the top of the ladder to the bottom, as a curve. */
    chute: function (t) {
      var base = this.base;
      var p0 = M.pt(base.x - 28, base.y + 70);
      var p1 = M.pt(base.x + 6, base.y + 66);
      var p2 = M.pt(base.x + 18, base.y + 10);
      var p3 = M.pt(base.x + 54, base.y + 4);
      var u = 1 - t;
      return M.pt(
        u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
        u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y);
    },

    get ladderFoot() { return M.pt(this.base.x - 40, this.base.y + 2); },

    /** Where a child waits their turn, a step behind the ladder. */
    queue: function (index) {
      return M.pt(this.ladderFoot.x - 12 - index * 12, this.ladderFoot.y);
    },

    seat: function (index) {
      var turn = this.turns[index], z = this.z + 0.3, point;
      switch (turn.type) {
        case 'waiting':
          return new RideSeat(this.queue(index), 'stand', z);
        case 'climbing':
          var up = Math.min(1, turn.time / SlideRide.climbTime);
          var start = this.queue(index).x;
          return new RideSeat(M.pt(start + (this.ladderFoot.x + 10 - start) * up, this.ladderFoot.y + up * 62), 'walk', z);
        case 'sliding':
          point = this.chute(turn.run.travelled / turn.run.length);
          return new RideSeat(M.pt(point.x, point.y - 12), 'sit', z);
        case 'landed':
          point = this.chute(1);
          return new RideSeat(M.pt(point.x, point.y - 12), 'sit', z);
        default:
          var bottom = this.chute(1);
          var t = Math.min(1, turn.time / SlideRide.walkBackTime);
          point = M.pt(bottom.x + (this.queue(index).x - bottom.x) * t, this.ladderFoot.y);
          return new RideSeat(point, 'walk', z, { facing: -1 });
      }
    },

    /** A push for whoever is sliding down. */
    shove: function () {
      this.turns.forEach(function (turn) { if (turn.type === 'sliding') turn.run.push(40); });
    },

    isOver: function (seat) {
      return this.turns[seat].type === 'landed';
    },

    get chuteIsBusy() {
      return this.turns.some(function (turn) { return turn.type === 'climbing' || turn.type === 'sliding'; });
    },

    step: function (dt, riders) {
      for (var i = 0; i < this.seatCount; i++) {
        if (!riders.has(i)) {
          this.turns[i] = { type: 'waiting' };
          continue;
        }
        var turn = this.turns[i];
        switch (turn.type) {
          case 'waiting':
            if (!this.chuteIsBusy) this.turns[i] = { type: 'climbing', time: 0 };
            break;
          case 'climbing':
            this.turns[i] = turn.time + dt >= SlideRide.climbTime
              ? { type: 'sliding', run: new M.Incline(110, 0.55, { friction: 0.2 }) } : { type: 'climbing', time: turn.time + dt };
            break;
          case 'sliding':
            turn.run.advance(dt);
            if (turn.run.isAtBottom) this.turns[i] = { type: 'landed' };
            break;
          case 'landed':
            // The child gets off here; someone playing goes back round to the ladder.
            this.turns[i] = { type: 'walkingBack', time: 0 };
            break;
          default:
            this.turns[i] = turn.time + dt >= SlideRide.walkBackTime ? { type: 'waiting' } : { type: 'walkingBack', time: turn.time + dt };
        }
      }
    }
  }));

  M.RideSeat = RideSeat;
  M.SwingSet = SwingSet;
  M.SeesawRide = SeesawRide;
  M.Roundabout = Roundabout;
  M.SlideRide = SlideRide;

  Object.assign(M.TownScene.prototype, {
    /** Adds a ride and steps it every tick, seating the children who play at its spots. */
    addRide: function (ride) {
      var self = this;
      this.rides.push(ride);
      this.onTick(function (dt) {
        self.seatRiders(ride);
        var occupied = new Set();
        self.rideSeats.forEach(function (taken) { if (taken.ride === ride) occupied.add(taken.seat); });
        ride.step(dt, occupied);
      });
    },

    /**
     * Children at the ride's spots take its seats; whoever is riding keeps their seat until they leave. A
     * rider's place in the town moves with their seat. `rideSeats` maps a person's id to `{ride, seat}`.
     */
    seatRiders: function (ride) {
      var self = this;
      var previous = new Map();
      this.rideSeats.forEach(function (taken, id) {
        if (taken.ride === ride) {
          previous.set(id, taken);
          self.rideSeats.delete(id);
        }
      });
      function spotIndex(person) {
        var spot = person.currentSpot;
        if (!spot) return 0;
        var i = ride.spots.indexOf(spot.id);
        return i >= 0 ? i : 0;
      }
      var riders = this.town.people.filter(function (person) {
        var spot = person.currentSpot;
        if (!person.isVisible || person.guardian || person.companion || person.follower.nextWaypoint != null || !spot) return false;
        return ride.spots.indexOf(spot.id) >= 0;
      }).sort(function (a, b) { return spotIndex(a) - spotIndex(b) || a.id - b.id; });
      var free = [];
      for (var s = 0; s < ride.seatCount; s++) free.push(s);
      function take(person, seat) {
        free.splice(free.indexOf(seat), 1);
        self.rideSeats.set(person.id, { ride: ride, seat: seat });
      }
      riders.forEach(function (person) {
        var before = previous.get(person.id);
        if (before && free.indexOf(before.seat) >= 0) take(person, before.seat);
      });
      riders.forEach(function (person) {
        if (self.rideSeats.has(person.id) || !free.length) return;
        // On a ride with a seat per spot, a child takes their own spot's seat.
        var own = ride.spots.length === ride.seatCount && person.currentSpot ? ride.spots.indexOf(person.currentSpot.id) : -1;
        take(person, own >= 0 && free.indexOf(own) >= 0 ? own : free[0]);
      });
      riders.forEach(function (person) {
        var taken = self.rideSeats.get(person.id), spot = person.currentSpot;
        if (!taken || !spot) return;
        person.ride(ride.ground(taken.seat, spot.position));
      });
    }
  });
})(globalThis.M);
