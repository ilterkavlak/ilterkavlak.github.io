// Neighbourhood.swift (toddler mode: no player, no driving).
(function (M) {
  'use strict';

  var W = M.WorldLayout;

  /** The whole living town as plain data: time, weather, people and traffic. The scene draws it;
   *  tests drive it directly. `new M.Neighbourhood(seed, { clock })`. */
  function Neighbourhood(seed, options) {
    this.random = new M.SeededRandom(seed);
    this.clock = options && options.clock ? options.clock : new M.WorldClock();
    this.weather = new M.Weather();
    this.traffic = new M.Traffic(M.Traffic.mainRoad);
    this.people = [];
    this.spots = [];
    this.walkways = new M.PathGraph();
    /** Where the train is while it is out of the tunnel (a ClosedRange, or null); people do not step onto the
     *  track there. */
    this.trainSpan = null;
    /** Everything that collides: balls and loose things (dynamic), townspeople and traffic (kinematic: they
     *  push but are not pushed), buildings, trees and furniture (fixed). */
    this.physics = new M.PhysicsWorld();
    /** Vehicles off the road: parked cars, bicycles, machines, the tractor, boats. */
    this.freeVehicles = [];
    this.personBodies = new Map();
    this.vehicleBodies = new Map();
    /** Spot id → how many people use it or are on their way. */
    this.occupancy = new Map();
    /** People walking from a bus stop to the bus door, with the stop spot they keep until aboard. */
    this.boarders = [];
    this.busHoldRemaining = 0;
    this.servedBusStop = null;
  }

  Neighbourhood.prototype = {
    /** At most this many people walk at once, so the town stays calm enough to follow. */
    get maxWalkers() { return Math.max(4, Math.floor(this.people.length / 6)); },

    /** How many people are walking now; an adult walking with a child counts twice. */
    get walkerCount() {
      return this.people.reduce(function (n, p) { return n + (p.isWalking ? (p.companion == null ? 1 : 2) : 0); }, 0);
    },

    occupied: function (id) {
      var n = this.occupancy.get(id);
      return n != null ? n : 0;
    },

    // Building the town

    /** `addSpot(position, activity, options?)`; `options` a `Spot.Options`. */
    addSpot: function (position, activity, options) {
      var spot = new M.Spot(this.spots.length, position, activity, options || new M.Spot.Options());
      this.spots.push(spot);
      return spot;
    },

    /** Adds a walkway; its ends join the nearest existing walkway points. */
    addWalkway: function (points) {
      var existing = this.walkways.points.length;
      var ids = this.walkways.addChain(points);
      if (ids.length === 0) return;
      var first = ids[0], last = ids[ids.length - 1];
      var ends = first === last ? [first] : [first, last];
      for (var i = 0; i < ends.length; i++) this.attach(ends[i], existing);
    },

    /** Joins `node` to the nearest of the first `count` walkway points (those added before it). */
    attach: function (node, count) {
      var nearest = this.walkways.nearestAmong(this.walkways.points[node], 0, count);
      if (nearest !== null) this.walkways.connect(node, nearest);
    },

    /** Adds a dead-end walkway (up to a row of houses, along a platform) joined only at its first point,
     *  so its far end is not tied to whatever walkway happens to be nearest. */
    addBranch: function (points) {
      var existing = this.walkways.points.length;
      var ids = this.walkways.addChain(points);
      if (ids.length) this.attach(ids[0], existing);
    },

    /** Adds a walkway joined only where other walkways later attach to it (a sidewalk across the road
     *  from another must not join it except at crossings). */
    addSeparateWalkway: function (points) {
      this.walkways.addChain(points);
    },

    /** Joins a spot to the nearest walkway point, so people can reach it. */
    connect: function (spot) {
      var nearest = this.walkways.nearest(spot.position);
      if (nearest === null) return;
      var id = this.walkways.add(spot.position);
      this.walkways.connect(id, nearest);
    },

    /** `addPerson(role, home, { workplace })`. */
    addPerson: function (role, home, options) {
      var workplace = options && options.workplace ? options.workplace : null;
      var random = this.random;
      var look = M.Look.random(random);
      var hour = this.clock.hour;
      var self = this;
      var start = workplace;
      if (!start) {
        var open = this.spots.filter(function (s) {
          return s.isOutdoors && s.isOpen(hour) && M.Routine.mayUse(role, s) &&
            M.Routine.preference(role, s.activity) > 0 && self.occupied(s.id) < s.capacity;
        });
        start = random.randomElement(open) || home;
      }
      var pace = random.double(0.85, 1.1) * M.Routine.paceFactor(role);
      var person = new M.PersonAgent(this.people.length, role, look, home, start, {
        workplace: workplace, speed: M.PersonAgent.walkSpeed * pace
      });
      person.place(start, M.Routine.duration(start.activity, random));
      this.occupancy.set(start.id, this.occupied(start.id) + 1);
      this.people.push(person);
      return person;
    },

    /** A child walks hand in hand with an adult from now on, instead of following its own routine. */
    pair: function (child, adult) {
      this.release(child.destination);
      child.guardian = adult;
      adult.companion = child;
    },

    /** Adds a vehicle that is not road traffic, standing at `point`. */
    addFreeVehicle: function (kind, spec, point) {
      var body = this.physics.add(
        M.Body.Shape.box(spec.size.width / 2, spec.size.height / 2), 'dynamic', point, 50,
        { owner: M.Body.Owner.vehicle(-1 - this.freeVehicles.length) });
      body.mass = spec.mass;
      body.surfaces = spec.surfaces;
      body.friction = 2;
      body.restitution = 0.15;
      body.bounds = spec.bounds;
      var vehicle = new M.FreeVehicle(kind, body, spec);
      this.freeVehicles.push(vehicle);
      return vehicle;
    },

    // Running

    /** Advances the whole town; returns the vehicle errands reached during the step, as `{ vehicle, tag }`.
     *  Called once per fixed step by the scene, so traffic, people and physics move in lockstep. */
    advance: function (seconds) {
      this.clock.advance(seconds);
      this.weather.advance(seconds);
      var arrivals = this.traffic.advance(seconds, { obstacles: this.roadObstacles(), bystanders: this.bystanders() });
      var hour = this.clock.hour;
      this.runBus(seconds, hour);
      this.leaveClosedSpots(hour);
      var mayCross = this.mayCross.bind(this);
      for (var i = 0; i < this.people.length; i++) {
        var person = this.people[i];
        if (person.advance(seconds, mayCross)) this.chooseNext(person, hour);
      }
      this.faceChatPartners();
      this.syncBodies(seconds);
      for (var v = 0; v < this.freeVehicles.length; v++) this.freeVehicles[v].steer(seconds);
      this.physics.advance(seconds);
      return arrivals;
    },

    /** Everyone standing or walking on the road, whom traffic must wait for. */
    roadObstacles: function () {
      var obstacles = [];
      this.people.forEach(function (person) {
        if (!person.isVisible || !isOnRoad(person.position)) return;
        obstacles.push(new M.Traffic.Obstacle(person.position.x, person.position.y, 8));
      });
      return obstacles;
    },

    /** People beside the road, whom a vehicle pulling in or out of a parking place must not drive through. */
    bystanders: function () {
      var near = [];
      this.people.forEach(function (person) {
        var p = person.position;
        if (!person.isVisible || !(p.y > W.parkedBelowY - 30) || !(p.y < W.parkedAboveY + 30)) return;
        near.push(new M.Traffic.Obstacle(p.x, p.y, 8));
      });
      return near;
    },

    // Bodies

    /** Moves townspeople's and traffic's kinematic bodies to where they are now, with their velocity, so
     *  loose things bump into them. */
    syncBodies: function (seconds) {
      var physics = this.physics;
      for (var i = 0; i < this.people.length; i++) {
        var person = this.people[i];
        var body = this.personBodies.get(person);
        if (!body) {
          body = physics.add(M.Body.Shape.circle(6), 'kinematic', person.position,
            M.PersonRole.isChild(person.role) ? 40 : 60, { owner: M.Body.Owner.person(person.id) });
          this.personBodies.set(person, body);
        }
        place(body, person.position, seconds);
        body.isSolid = person.isVisible && person.pose !== 'swim';
      }
      var vehicles = this.traffic.vehicles;
      for (var v = 0; v < vehicles.length; v++) {
        var vehicle = vehicles[v];
        var at = M.pt(vehicle.x, vehicle.y);
        var vbody = this.vehicleBodies.get(vehicle);
        if (!vbody) {
          vbody = physics.add(M.Body.Shape.box(vehicle.length / 2, M.Traffic.halfDepth), 'kinematic', at, 60,
            { owner: M.Body.Owner.vehicle(vehicle.id) });
          this.vehicleBodies.set(vehicle, vbody);
        }
        place(vbody, at, seconds);
        vbody.isSolid = vehicle.x > W.roadStart && vehicle.x < W.size.width;
      }
    },

    /** Sends everyone outdoors home now (rain) or lets them choose again. */
    reconsiderOutdoorPeople: function () {
      this.people.forEach(function (person) {
        var spot = person.currentSpot;
        if (spot && spot.isOutdoors) person.leaveNow();
      });
    },

    /** Sends people of `roles` (an array or Set) within `radius` of `point` (and not indoors) there for `stay`
     *  seconds. A child walking with an adult brings the adult along. */
    summon: function (roles, point, radius, stay) {
      var wanted = new Set(roles);
      var called = [];
      var boarders = this.boarders;
      this.people.forEach(function (person) {
        if (!wanted.has(person.role) || !person.isVisible || !(M.distance(person.position, point) < radius)) return;
        var leader = person.guardian || person;
        if (called.indexOf(leader) >= 0 || boarders.some(function (b) { return b.person === leader; })) return;
        called.push(leader);
      });
      for (var i = 0; i < called.length; i++) {
        var person = called[i];
        var x = point.x + this.random.double(-50, 50);
        var spot = new M.Spot(-1, M.pt(Math.min(W.size.width - 20, Math.max(20, x)), point.y), 'chat');
        this.release(person.destination);
        person.go(spot, this.route(person, spot.position), stay);
      }
    },

    mayCross: function (a, b) {
      var crossesRoad = Math.min(a.y, b.y) < W.roadBottom && Math.max(a.y, b.y) > W.roadTop && a.x > W.roadStart;
      var train = this.trainSpan;
      if (train && (train.contains(a.x) || train.contains(b.x)) && entersTrack(a, b)) return false;
      if (!crossesRoad) return true;
      var light = null;
      this.traffic.lights.forEach(function (l) {
        if (light === null || Math.abs(l.x - a.x) < Math.abs(light.x - a.x)) light = l;
      });
      return light ? light.pedestriansMayCross : true;
    },

    release: function (spot) {
      if (spot.id >= 0) this.occupancy.set(spot.id, (this.occupancy.has(spot.id) ? this.occupancy.get(spot.id) : 1) - 1);
    },

    chooseNext: function (person, hour) {
      var random = this.random;
      var current = person.currentSpot;
      if (current && current.activity === 'ride') return;
      var mustLeave = M.Routine.isBedtime(hour) || this.weather.isRaining || !(current && current.isOpen(hour));
      var stall = mustLeave || !current ? null : this.stall(current);
      if (stall && this.occupied(stall.id) >= stall.capacity) {
        person.hold(random.double(2, 4));
        return;
      }
      var next = stall || M.Routine.nextSpot(person, hour, this.weather.isRaining, this.spots, this.occupancy, random);
      if (current && current.id === next.id) {
        person.setRemaining(M.Routine.duration(next.activity, random));
        return;
      }
      if (!mustLeave && !this.hasRoomToWalk(person)) {
        person.hold(random.double(5, 15));
        return;
      }
      if (current) {
        this.release(current);
        if (current.options.item != null) person.carry(current.options.item, random.double(40, 80));
      }
      this.occupancy.set(next.id, this.occupied(next.id) + 1);
      person.go(next, this.walk(person, current, next), M.Routine.duration(next.activity, random));
    },

    /** Whether `person` (with the child they walk with) can set off without going over `maxWalkers`. */
    hasRoomToWalk: function (person) {
      return this.walkerCount + (person.companion == null ? 1 : 2) <= this.maxWalkers;
    },

    /** For the waiting place behind a stall, the place at the stall itself: the customer waiting there
     *  steps up when it is free and waits their turn while it is not. */
    stall: function (spot) {
      if (spot.activity !== 'buy' || spot.options.item != null) return null;
      return this.spots.find(function (s) {
        return s.activity === 'buy' && s.options.item != null && M.distance(s.position, spot.position) < 40;
      }) || null;
    },

    /** The steps in through a building's door, past it until the building hides them; none outdoors. */
    doorway: function (spot) {
      return spot.activity === 'home' || spot.activity === 'shop'
        ? [M.pt(spot.position.x, spot.position.y + spot.options.indoorDepth)] : [];
    },

    /** The whole walk to `next`: out through the door of the building they were in, along the walkways
     *  from there, and in through the next door. */
    walk: function (person, current, next) {
      var path = current && this.doorway(current).length > 0
        ? [current.position].concat(this.walkways.routePoints(current.position, next.position))
        : this.route(person, next.position);
      return path.concat(this.doorway(next));
    },

    /** A walk from where `person` is. Someone already on the way first reaches the walkway point they
     *  are heading for: the nearest point from the middle of a path may be across the road. */
    route: function (person, goal) {
      var next = person.follower.nextWaypoint;
      if (!next) return this.walkways.routePoints(person.position, goal);
      return [next].concat(this.walkways.routePoints(next, goal));
    },

    /** Ends stays at spots that have closed, and everything but home at bedtime; people walking to
     *  such a spot turn round. Homeward walks carry on. */
    leaveClosedSpots: function (hour) {
      var bedtime = M.Routine.isBedtime(hour);
      for (var i = 0; i < this.people.length; i++) {
        var person = this.people[i];
        if (person.guardian) continue;
        var spot = person.destination;
        if (!(spot.id >= 0 && spot.activity !== 'home' && (bedtime || !spot.isOpen(hour)))) continue;
        if (person.isWalking) {
          this.release(spot);
          this.chooseNext(person, hour);
        } else {
          person.expireStay();
        }
      }
    },

    faceChatPartners: function () {
      var chatters = this.people.filter(function (p) {
        var spot = p.currentSpot;
        return p.guardian == null && spot && spot.activity === 'chat' && !p.follower.isMoving;
      });
      chatters.forEach(function (person) {
        var partner = null, nearest = Infinity;
        chatters.forEach(function (other) {
          var d = M.distance(other.position, person.position);
          if (other !== person && d < 80 && d < nearest) {
            partner = other;
            nearest = d;
          }
        });
        person.partnerFacing = partner ? (partner.position.x >= person.position.x ? 1 : -1) : null;
      });
    },

    /** At its regular stop the bus lets riders off and waits while the people at the stop board. */
    runBus: function (seconds, hour) {
      var bus = this.traffic.vehicles.find(function (v) { return v.kind === 'bus'; });
      if (!bus) return;
      var stop = bus.stoppedAt;
      if (stop == null) {
        this.servedBusStop = null;
        return;
      }
      var self = this;
      var door = M.pt(bus.x + bus.direction * W.busDoorOffset, W.sidewalkBottomY + 8);
      if (this.servedBusStop !== stop) {
        this.servedBusStop = stop;
        this.busHoldRemaining = 12;
        // Off the bus one after another: out through the door from behind the bus, and along the curb,
        // so nobody stands on top of anyone else; from there their day goes on.
        var inside = M.pt(door.x, bus.y + 10);
        this.people.filter(function (p) {
          var spot = p.currentSpot;
          return spot && spot.activity === 'ride';
        }).forEach(function (rider, index) {
          var step = M.pt(door.x - bus.direction * (index + 1) * 16, door.y);
          rider.place(new M.Spot(-1, inside, 'ride'), 0);
          rider.go(new M.Spot(-1, step, 'stroll'), [door, step], 0.5);
        });
        var ride = new M.Spot(-2, door, 'ride');
        this.people.forEach(function (person) {
          var spot = person.currentSpot;
          if (!spot || spot.activity !== 'waitBus' || !(Math.abs(spot.position.x - stop) < 120) || person.guardian) return;
          self.boarders.push({ person: person, spot: spot });
          // Up the step and in through the door, where the bus hides them.
          person.go(ride, [door, M.pt(door.x, bus.y + 10)], Infinity);
        });
      }
      this.busHoldRemaining -= seconds;
      this.boarders = this.boarders.filter(function (boarder) {
        var spot = boarder.person.currentSpot;
        if (!(spot && spot.activity === 'ride')) return true;
        self.release(boarder.spot);
        return false;
      });
      if (this.busHoldRemaining <= 0) {
        this.boarders.forEach(function (boarder) {
          boarder.person.go(boarder.spot, [boarder.spot.position], M.Routine.duration('waitBus', self.random));
        });
        this.boarders = [];
      }
      bus.holdAtStop = this.boarders.length > 0;
    }
  };

  function isOnRoad(p) {
    return p.y > W.roadBottom - 4 && p.y < W.roadTop + 4 && p.x > W.roadStart;
  }

  /** Whether a step from `a` to `b` puts a person's footprint onto the track from beside it, by the same
   *  measure the train uses; someone already on it walks on off it. */
  function entersTrack(a, b) {
    var band = W.trackBand;
    var reach = 6;
    var onTrack = a.y + reach > band.lowerBound && a.y - reach < band.upperBound;
    return !onTrack && Math.min(a.y, b.y) - reach < band.upperBound && Math.max(a.y, b.y) + reach > band.lowerBound;
  }

  function place(body, point, seconds) {
    var dt = Math.max(seconds, 0.0001);
    body.velocity = { dx: (point.x - body.position.x) / dt, dy: (point.y - body.position.y) / dt };
    body.position = point;
  }

  M.Neighbourhood = Neighbourhood;
})(globalThis.M);
