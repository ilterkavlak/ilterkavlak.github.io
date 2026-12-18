// PersonAgent.swift: Look and PersonAgent (townspeople only: no player controls, props, bites or lift).
(function (M) {
  'use strict';

  /** How a person looks; indices into the palette lists so looks stay deterministic.
   *  `new M.Look(skin, hair, shirt, trousers, hairStyle, { build, height, beard })`. */
  function Look(skin, hair, shirt, trousers, hairStyle, options) {
    var o = options || {};
    this.skin = skin;
    this.hair = hair;
    this.shirt = shirt;
    this.trousers = trousers;
    this.hairStyle = hairStyle;
    /** 0 trousers, 1 a skirt, 2 a dress (for those who wear them). */
    this.build = o.build != null ? o.build : 0;
    /** 0…4, from a little shorter to a little taller than average. */
    this.height = o.height != null ? o.height : 2;
    this.beard = o.beard != null ? o.beard : false;
  }

  Look.random = function (random) {
    return new Look(random.int(0, 4), random.int(0, 6), random.int(0, 10), random.int(0, 10), random.int(0, 4), {
      build: random.int(0, 3), height: random.int(0, 5), beard: random.chance(0.35)
    });
  };

  M.Look = Look;

  /** One person's state: where they are, what they are doing and where they go next.
   *  `new M.PersonAgent(id, role, look, home, start, { workplace, speed })`. `state` is
   *  `{ type: 'walking', spot, stay }` or `{ type: 'doing', spot, remaining }`. */
  function PersonAgent(id, role, look, home, start, options) {
    var o = options || {};
    this.id = id;
    this.role = role;
    this.look = look;
    this.home = home;
    this.workplace = o.workplace != null ? o.workplace : null;
    /** Points per second; each person has their own pace. */
    this.speed = o.speed != null ? o.speed : PersonAgent.walkSpeed;
    this.follower = new M.PathFollower(start.position);
    this.state = { type: 'doing', spot: start, remaining: 0 };
    /** A gesture held for a moment (a wave, a hug back), facing someone if `gestureFacing` is set. */
    this.gestureRemaining = 0;
    this.gesturePose = 'wave';
    this.gestureFacing = null;
    this.waitingToCross = false;
    /** What they carry (a `CarriedItem`), or null. */
    this.carrying = null;
    /** The child walking hand in hand with this adult. */
    this.companion = null;
    /** The adult this child walks with; a paired child follows them instead of its own routine. */
    this.guardian = null;
    /** While chatting with someone nearby: the direction to face them. */
    this.partnerFacing = null;
    this.carryRemaining = 0;
    /** Extra time at a spot once the stay is over, while too many people are already walking. */
    this.holdRemaining = 0;
    this.lastSpotID = null;
  }

  PersonAgent.walkSpeed = 34;
  /** How far a child walking hand in hand keeps from the grown-up. */
  PersonAgent.handInHand = 14;

  PersonAgent.prototype = {
    get position() { return this.follower.position; },

    get facing() {
      if (this.gestureRemaining > 0 && this.gestureFacing != null) return this.gestureFacing;
      if (this.guardian) return this.guardian.facing;
      if (this.state.type === 'doing' && !this.follower.isMoving) {
        return this.partnerFacing != null ? this.partnerFacing : this.state.spot.facing;
      }
      return this.follower.heading;
    },

    /** The spot being walked to or used. */
    get destination() { return this.state.spot; },

    /** The spot in use, or null while walking. */
    get currentSpot() { return this.state.type === 'doing' ? this.state.spot : null; },

    get isWalking() { return this.state.type === 'walking' && this.guardian == null; },

    get pose() {
      var guardian = this.guardian;
      if (guardian && guardian.pose === 'hidden') return 'hidden';
      if (this.gestureRemaining > 0) {
        var current = this.currentSpot;
        if (current && M.Activity.isIndoors(current.activity)) return 'hidden';
        return M.WorldLayout.isInSea(this.position) ? 'swim' : this.gesturePose;
      }
      if (guardian) {
        var led = guardian.pose;
        return led === 'walk' || led === 'sit' ? led : 'stand';
      }
      if (this.state.type === 'walking') {
        return this.waitingToCross ? 'stand' : (M.WorldLayout.isInSea(this.position) ? 'swim' : 'walk');
      }
      var spot = this.state.spot;
      if (spot.activity === 'chat' && this.partnerFacing != null) return 'talk';
      return M.Activity.pose(spot.activity);
    },

    get isVisible() { return this.pose !== 'hidden'; },

    /** Stops to smile and wave for a moment, then carries on. */
    wave: function (seconds) {
      this.gesture('wave', seconds != null ? seconds : 2.4);
    },

    /** Stops for a moment to answer someone with `pose` (a hug, a high five, holding out a hand), turned
     *  toward them when `{ facing }` is given, then carries on. */
    gesture: function (pose, seconds, options) {
      var facing = options && options.facing != null ? options.facing : null;
      this.gesturePose = pose;
      this.gestureFacing = facing;
      this.gestureRemaining = seconds;
    },

    /** Walks to `spot` along `route`, then stays `stay` seconds. */
    go: function (spot, route, stay) {
      this.lastSpotID = spot.id;
      this.holdRemaining = 0;
      this.partnerFacing = null;
      this.state = { type: 'walking', spot: spot, stay: stay };
      this.follower.follow(route);
    },

    /** Moves along with a ride while staying at its spot: the seat's place on the ground. */
    ride: function (point) {
      this.follower.teleport(point);
    },

    place: function (spot, seconds) {
      this.lastSpotID = spot.id;
      this.follower.teleport(spot.position);
      this.state = { type: 'doing', spot: spot, remaining: seconds };
    },

    carry: function (item, seconds) {
      this.carrying = item;
      this.carryRemaining = seconds;
    },

    /** Stays on after the stay is over, without counting as a new stay. */
    hold: function (seconds) {
      this.holdRemaining = seconds;
    },

    /** Ends the current stay now (the spot closed, bedtime); a hold already running is kept. */
    expireStay: function () {
      if (this.state.type === 'doing' && this.state.remaining > 0) {
        this.state = { type: 'doing', spot: this.state.spot, remaining: 0 };
      }
    },

    /** Leaves as soon as possible, skipping any hold (rain). */
    leaveNow: function () {
      this.expireStay();
      this.holdRemaining = 0;
    },

    /** Advances by `seconds`. Returns true when the person needs a new destination.
     *  `mayCross(a, b)` says whether the road or the railway may be crossed between two points right now. */
    advance: function (seconds, mayCross) {
      if (this.carryRemaining > 0) {
        this.carryRemaining -= seconds;
        if (this.carryRemaining <= 0) this.carrying = null;
      }
      var guardian = this.guardian;
      if (guardian) {
        this.gestureRemaining = Math.max(0, this.gestureRemaining - seconds);
        // A step behind, along the way the grown-up came, so the child stays on the walkway.
        var position = this.position, led = guardian.position;
        var gap = M.distance(position, led);
        if (gap > PersonAgent.handInHand) {
          var t = (gap - PersonAgent.handInHand) / gap;
          this.follower.teleport(M.pt(position.x + (led.x - position.x) * t, position.y + (led.y - position.y) * t));
        }
        return false;
      }
      if (this.gestureRemaining > 0) {
        this.gestureRemaining -= seconds;
        return false;
      }
      var state = this.state;
      if (state.type === 'walking') {
        var next = this.follower.nextWaypoint;
        if (next && !mayCross(this.follower.position, next)) {
          this.waitingToCross = true;
          return false;
        }
        this.waitingToCross = false;
        this.follower.advance(seconds, this.speed);
        if (!this.follower.isMoving) this.state = { type: 'doing', spot: state.spot, remaining: state.stay };
        return false;
      }
      if (state.remaining > 0) {
        this.state = { type: 'doing', spot: state.spot, remaining: state.remaining - seconds };
        return false;
      }
      if (this.holdRemaining > 0) {
        this.holdRemaining -= seconds;
        return false;
      }
      return true;
    },

    setRemaining: function (seconds) {
      if (this.state.type === 'doing') this.state = { type: 'doing', spot: this.state.spot, remaining: seconds };
    }
  };

  M.PersonAgent = PersonAgent;
})(globalThis.M);
