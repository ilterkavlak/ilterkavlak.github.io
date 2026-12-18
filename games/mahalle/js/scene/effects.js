// Short visual flourishes: smoke, water, hearts, bubbles. Everything that moves is a particle stepped on town
// time (`step`), so effects run the same in tests and snapshots and are gone after their life.
// An instance draws into the scene, or into `parent` (in that node's own coordinates) when one is given.
(function (M) {
  'use strict';

  var ET = function () { return M.EffectTextures; };
  var zEffects = function () { return M.WorldLayout.Layer.effects; };

  /**
   * How a bit of water, smoke or crumb flies under its own physics: gravity (negative for what rises), air
   * drag, and either a floor it ends on or a lifetime it burns out or dissipates over.
   */
  function Flight(o) {
    this.gravity = o.gravity != null ? o.gravity : M.PhysicsWorld.gravity;
    this.drag = o.drag != null ? o.drag : 0.3;
    this.floor = o.floor != null ? o.floor : null;
    this.life = o.life;
    /** From this age on it thins out (smoke dissipating). */
    this.fadeAfter = o.fadeAfter != null ? o.fadeAfter : null;
    this.grow = o.grow || 0;
    /** Seconds before it shows and starts to move (a second ring, a staggered heart). */
    this.delay = o.delay || 0;
    /** How quickly the breeze carries it along (per second): smoke, mist. */
    this.wind = o.wind || 0;
    /** Turns per second, in radians. */
    this.spin = o.spin || 0;
    /** Turns to face where it flies and stretches with speed (drops): extra length per 400 pt/s. */
    this.streak = o.streak || 0;
    /** Seconds it lies where it landed, fading out; 0 is gone on landing. */
    this.settle = o.settle || 0;
    /** Whether it may be dropped when there are too many (not a thrown letter or a balloon). */
    this.capped = o.capped != null ? o.capped : true;
  }

  function Particle(node, velocity, flight, look, done) {
    this.node = node;
    this.velocity = { dx: velocity.dx, dy: velocity.dy };
    this.flight = flight;
    this.alpha = node.alpha;
    this.age = 0;
    this.landed = null;
    this.look = look || null;
    this.done = done || null;
  }
  Object.defineProperties(Particle.prototype, {
    /** Seconds since it showed. */
    flown: { get: function () { return Math.max(0, this.age - this.flight.delay); } },
    /** 0 when it shows, 1 at the end of its life. */
    progress: { get: function () { return Math.min(1, this.flown / this.flight.life); } }
  });

  /** Something that keeps giving off puffs or drops from where `source` is, until `until`. */
  function Emitter(source, every, until, linger, puff) {
    this.source = source;
    this.every = every;
    this.until = until;
    this.linger = linger;
    this.puff = puff;
    this.time = 0;
    this.next = 0;
  }

  /** A colour's parts, to blend between two shades every step without making new colours from scratch. */
  function Tint(color) {
    this.r = color[0];
    this.g = color[1];
    this.b = color[2];
  }
  Tint.prototype.toward = function (other, t) {
    return [this.r + (other.r - this.r) * t, this.g + (other.g - this.g) * t, this.b + (other.b - this.b) * t, 1];
  };

  function easeOutBack(x) {
    var c = 1.70158;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
  }

  /** `new M.Effects(scene, {parent})`. */
  function Effects(scene, o) {
    this.scene = scene;
    this.parent = (o && o.parent) || null;
    this.particles = [];
    /** Particles born while the others are being stepped. */
    this.born = [];
    this.stepping = false;
    this.emitters = [];
    this.time = 0;
    this.random = new M.SeededRandom(0xEFFEC75);
  }

  /** The most particles alive at once; above it the oldest decorative ones go first. */
  Effects.maxParticles = 600;
  Effects.Flight = Flight;

  Effects.prototype = {
    /** The node particles live in, whose coordinates every effect's points are in. */
    get space() { return this.parent || this.scene; },

    get liveParticles() { return this.particles.length + this.born.length; },

    add: function (node) {
      this.space.addChild(node);
    },

    emit: function (node, point, velocity, flight, look, done) {
      node.position = point;
      if (flight.delay > 0) node.isHidden = true;
      this.add(node);
      var particle = new Particle(node, velocity, flight, look, done);
      if (this.stepping) this.born.push(particle); else this.particles.push(particle);
      return particle;
    },

    addEmitter: function (source, every, duration, linger, puff) {
      this.emitters.push(new Emitter(source, every, duration, linger, puff));
    },

    /** Ends a smoke or spray early: no more puffs, and the source goes once its last ones have faded. */
    stop: function (source) {
      this.emitters.forEach(function (e) { if (e.source === source) e.until = Math.min(e.until, e.time); });
    },

    /** A gentle breeze that rises and falls, in points per second to the right. */
    get wind() {
      return 20 + 7 * Math.sin(this.time * 0.23) + 4 * Math.sin(this.time * 0.71 + 1);
    },

    /** Moves every particle on by one step (called each tick by the scene). */
    step: function (seconds) {
      this.time += seconds;
      this.stepEmitters(seconds);
      var dt = seconds, wind = this.wind, ended = [], self = this;
      this.stepping = true;
      this.particles = this.particles.filter(function (p) {
        p.age += seconds;
        var f = p.flight;
        if (p.age < f.delay) return true;
        p.node.isHidden = false;
        if (p.landed) {
          var t = (p.age - p.landed.age) / f.settle;
          p.node.alpha = p.landed.alpha * Math.max(0, 1 - t);
          if (t < 1) return true;
          p.node.removeFromParent();
          return false;
        }
        self.move(p, dt, wind);
        if (p.look) p.look(p, dt);
        var landed = f.floor != null ? (p.node.position.y <= f.floor && p.velocity.dy < 0) : false;
        if (landed && f.settle > 0) {
          p.node.position = M.pt(p.node.position.x, f.floor);
          p.velocity = { dx: 0, dy: 0 };
          p.landed = { age: p.age, alpha: p.node.alpha };
          ended.push([p, p.node.position]);
          return true;
        }
        if (!(landed || p.flown >= f.life)) return true;
        var end = M.pt(p.node.position.x, landed ? Math.max(p.node.position.y, f.floor != null ? f.floor : 0) : p.node.position.y);
        ended.push([p, end]);
        p.node.removeFromParent();
        return false;
      });
      this.stepping = false;
      this.particles = this.particles.concat(this.born);
      this.born = [];
      ended.forEach(function (e) { if (e[0].done) e[0].done(e[1]); });
      this.trim();
    },

    move: function (p, dt, wind) {
      var f = p.flight, v = p.velocity;
      v.dy -= f.gravity * dt;
      if (f.wind !== 0) v.dx += (wind - v.dx) * Math.min(1, f.wind * dt);
      var keep = Math.max(0, 1 - f.drag * dt);
      v.dx *= keep;
      v.dy *= keep;
      p.node.position = M.pt(p.node.position.x + v.dx * dt, p.node.position.y + v.dy * dt);
      if (f.grow !== 0) p.node.setScale(p.node.xScale + f.grow * dt);
      if (f.spin !== 0) p.node.zRotation += f.spin * dt;
      if (f.streak > 0) {
        var speed = Math.hypot(v.dx, v.dy);
        if (speed > 1) p.node.zRotation = Math.atan2(v.dy, v.dx);
        p.node.xScale = 1 + Math.min(2.2, speed * f.streak / 400);
      }
      if (f.fadeAfter != null && p.flown > f.fadeAfter) {
        p.node.alpha = p.alpha * Math.max(0, 1 - (p.flown - f.fadeAfter) / (f.life - f.fadeAfter));
      }
    },

    stepEmitters: function (seconds) {
      this.emitters = this.emitters.filter(function (e) {
        e.time += seconds;
        if (!e.source.parent) return false;
        while (e.next <= e.time && e.next < e.until) {
          e.puff(e.source.position);
          e.next += e.every;
        }
        if (e.time < e.until + e.linger) return true;
        e.source.removeFromParent();
        return false;
      });
    },

    trim: function () {
      var excess = this.particles.length - Effects.maxParticles;
      if (excess <= 0) return;
      this.particles = this.particles.filter(function (p) {
        if (excess <= 0 || !p.flight.capped) return true;
        excess -= 1;
        p.node.removeFromParent();
        return false;
      });
    },

    // Helpers

    r: function (lo, hi) { return this.random.double(lo, hi); },

    chance: function (p) { return this.r(0, 1) < p; },

    /** sprite(texture, size, {tint, light, z}). */
    sprite: function (texture, size, o) {
      o = o || {};
      var node = new M.Sprite(texture, size);
      if (o.tint) {
        node.color = o.tint;
        node.colorBlendFactor = 1;
      }
      node.zPosition = o.z != null ? o.z : zEffects();
      if (o.light) M.NightShade.markLight(node);
      return node;
    },

    // Taps

    /** Two soft rings spreading from a tap, the second a little behind. */
    ripple: function (point) {
      var self = this;
      [[0.0, 2.3, 0.95], [0.13, 1.7, 0.6]].forEach(function (ring0) {
        var delay = ring0[0], reach = ring0[1], strength = ring0[2];
        var ring = self.sprite(ET().tapRing, M.size(52, 52), { light: true, z: zEffects() + 2 });
        ring.setScale(0.45);
        self.emit(ring, point, { dx: 0, dy: 0 }, new Flight({ gravity: 0, drag: 0, life: 0.55, delay: delay }), function (p) {
          var t = p.progress;
          p.node.setScale(0.45 + (reach - 0.45) * (1 - Math.pow(1 - t, 3)));
          p.node.alpha = strength * (1 - t * t);
        });
      });
    },

    /** Hearts float up with a gentle beat: for animals and people who love being tapped. */
    hearts: function (point) {
      for (var i = 0; i < 3; i++) {
        (function (self, i) {
          var heart = self.sprite(ET().heart, M.size(15, 14), { light: true });
          heart.alpha = 0;
          var phase = i * 2.1;
          var size = 1 - Math.abs(i - 1) * 0.15;
          self.emit(heart, M.pt(point.x + (i - 1) * 12, point.y), { dx: 0, dy: 36},
            new Flight({ gravity: 0, drag: 0, life: 1.15, delay: i * 0.15 }), function (p, dt) {
              var t = p.progress;
              p.node.alpha = Math.min(1, p.flown / 0.1) * (t < 0.55 ? 1 : (1 - t) / 0.45);
              p.node.setScale(size * (0.7 + 0.3 * Math.min(1, t * 5)) * (1 + 0.12 * Math.sin(p.flown * 10) * (1 - t)));
              p.node.position = M.pt(p.node.position.x + Math.sin(p.flown * 4 + phase) * 9 * dt, p.node.position.y);
            });
        })(this, i);
      }
    },

    // Water

    /** A ripple spreading on water round `point`, `radius` wide when it fades. waterRing(point, radius, life, {delay, strength}). */
    waterRing: function (point, radius, life, o) {
      var delay = (o && o.delay) || 0, strength = o && o.strength != null ? o.strength : 0.85;
      var side = radius * 2 / 0.86;
      var ring = this.sprite(ET().waterRing, M.size(side, side), { z: zEffects() - 1 });
      ring.alpha = 0;
      this.emit(ring, point, { dx: 0, dy: 0 }, new Flight({ gravity: 0, drag: 0, life: life, delay: delay }), function (p) {
        var t = p.progress;
        var s = 0.2 + 0.8 * (1 - Math.pow(1 - t, 2.4));
        p.node.xScale = s;
        p.node.yScale = s * 0.36;
        p.node.alpha = strength * Math.min(1, t * 8) * Math.pow(1 - t, 1.4);
      });
    },

    /** A drop flung off at `velocity` that lands on `floor` (and calls `done` there). look: {size, drag, streak, foam}. */
    flingDrop: function (point, velocity, floor, look, done) {
      look = Object.assign({ size: 1, drag: 0.1, streak: 1, foam: 0 }, look || {});
      var drop = this.sprite(ET().droplet, M.size(10 * look.size, 3.6 * look.size));
      drop.alpha = this.r(0.8, 1);
      if (look.foam > 0) {
        drop.color = M.Palette.rgb(0xFFFFFF);
        drop.colorBlendFactor = look.foam;
      }
      this.emit(drop, point, velocity, new Flight({ drag: look.drag, floor: floor, life: 3, streak: look.streak }), null, done);
    },

    /** A crown of drops thrown up out of the water and falling back, a ripple spreading and a few bubbles. splash(point, {size}). */
    splash: function (point, o) {
      var size = o && o.size != null ? o.size : 1, r = this.r.bind(this);
      var scale = Math.max(0.4, Math.sqrt(size));
      this.waterRing(point, 26 * size, 1.3);
      this.waterRing(point, 16 * size, 1.0, { delay: 0.22, strength: 0.6 });
      var count = Math.max(8, Math.round(22 * size));
      for (var i = 0; i < count; i++) {
        var angle = Math.PI * (0.1 + 0.8 * (i + r(-0.35, 0.35)) / (count - 1));
        var speed = r(50, 95) * size;
        var fine = i % 3 === 0;
        this.flingDrop(M.pt(point.x + Math.cos(angle) * 4 * size, point.y),
          { dx: Math.cos(angle) * speed * (fine ? 1.4 : 1), dy: Math.sin(angle) * speed * 0.6 + r(70, 110) * size },
          point.y - r(0, 4), { size: scale * (fine ? r(0.4, 0.6) : r(0.7, 1.15)), foam: 0.45 });
      }
      for (var j = 0; j < 4; j++) {
        this.flingDrop(point, { dx: r(-12, 12) * size, dy: r(130, 190) * size }, point.y - 2, { size: scale * r(0.8, 1.2), foam: 0.45 });
      }
      for (var k = 0; k < 4; k++) {
        var foam = this.sprite(ET().puff, M.size((k === 0 ? 26 : 16) * size, (k === 0 ? 10 : 9) * size), { tint: M.Palette.white });
        foam.alpha = 0.9;
        this.emit(foam, M.pt(point.x + r(-6, 6) * size, point.y + 1), { dx: (k === 0 ? 0 : r(-24, 24)) * size, dy: r(0, 6) },
          new Flight({ gravity: 0, drag: 3, life: 1.0, fadeAfter: 0.15, grow: 0.7 }));
      }
      for (var b = 0; b < 3; b++) {
        this.floatBubble(M.pt(point.x + r(-10, 10) * size, point.y + 2), r(1.8, 3) * scale, { dx: r(-8, 8), dy: r(8, 20) },
          r(0.6, 1.1), r(0.1, 0.4));
      }
    },

    /**
     * A water jet: drops fired from `from` so that gravity brings them down on `to` in an arc, falling as they
     * arrive (a jet aimed up at a roof flies long enough to come down on it), splashing and misting there.
     */
    spray: function (from, to, duration) {
      var self = this;
      var flight = Math.max(0.8, Math.sqrt(2 * Math.max(0, to.y - from.y) / M.PhysicsWorld.gravity) * 1.4);
      var aim = this.launch(from, to, flight);
      var speed = Math.hypot(aim.dx, aim.dy);
      var source = new M.Node();
      source.position = from;
      this.add(source);
      // Most of the water stays in a tight, glassy core; the rest breaks up into looser drops round it.
      this.addEmitter(source, 0.009, duration, flight + 1.5, function (at) {
        var core = self.chance(0.6);
        var spread = speed * (core ? 0.012 : 0.05);
        self.flingDrop(at, { dx: aim.dx + self.r(-spread, spread), dy: aim.dy + self.r(-spread, spread) }, to.y - self.r(2, 9),
          { size: core ? self.r(0.9, 1.2) : self.r(0.5, 0.85), drag: 0, streak: core ? 1.8 : 1 },
          function (landed) { self.jetLanding(landed); });
      });
    },

    jetLanding: function (point) {
      var r = this.r.bind(this);
      if (this.chance(0.2)) {
        for (var i = 0; i < 2; i++) {
          this.flingDrop(point, { dx: r(-45, 45), dy: r(45, 85) }, point.y - r(1, 4), { size: r(0.5, 0.7) });
        }
      }
      if (this.chance(0.12)) {
        var mist = this.sprite(ET().puff, M.size(16, 16), { tint: M.Palette.rgb(0xEAF6FF) });
        mist.alpha = 0.4;
        this.emit(mist, M.pt(point.x + r(-6, 6), point.y + r(0, 6)), { dx: r(-12, 12), dy: r(6, 18) },
          new Flight({ gravity: -8, drag: 1.5, life: r(0.7, 1.1), fadeAfter: 0.1, grow: 1.3, wind: 0.4 }));
      }
    },

    // Air

    /**
     * Soft billows rising from `point` for `duration` seconds: dense near the source, growing, rising with their
     * warmth, leaning with the breeze, turning lighter and thinning out. `stop(source)` ends it early.
     * smoke(point, duration, {color}).
     */
    smoke: function (point, duration, o) {
      var self = this;
      var color = (o && o.color) || M.Palette.rgb(0xB8BCC6);
      var source = new M.Node();
      source.position = point;
      source.zPosition = M.WorldLayout.zPosition(point.y) + 1;
      this.add(source);
      var dark = new Tint(M.Palette.darker(color, 0.12));
      var light = new Tint(M.Palette.mix(color, M.Palette.white, 0.55));
      this.addEmitter(source, 0.1, duration, 4.2, function (at) {
        self.billow(at, source.zPosition, dark, light);
      });
      return source;
    },

    billow: function (point, z, dark, light) {
      var r = this.r.bind(this);
      var variant = Math.floor(r(0, ET().billowVariants - 0.01));
      var puff = this.sprite(ET().billow(variant), M.size(38, 38), { z: z + r(0, 0.02) });
      puff.color = dark.toward(light, 0);
      puff.colorBlendFactor = 1;
      puff.zRotation = r(0, 2 * Math.PI);
      puff.alpha = 0;
      var start = r(0.35, 0.5);
      var end = r(3.2, 4.2);
      this.emit(puff, M.pt(point.x + r(-3, 3), point.y + r(0, 3)), { dx: r(-6, 6), dy: r(50, 64) },
        new Flight({ gravity: -22, drag: 0.55, life: r(3.2, 4), wind: 0.6, spin: r(-0.4, 0.4) }), function (p) {
          var t = p.progress;
          p.node.setScale(start + (end - start) * (1 - Math.pow(1 - t, 1.8)));
          p.node.color = dark.toward(light, Math.min(1, t * 1.6));
          p.node.alpha = 0.92 * Math.min(1, p.flown / 0.15) * (1 - Math.pow(t, 0.8));
        });
    },

    // Soap

    floatBubble: function (point, radius, velocity, life, delay) {
      var self = this;
      var bubble = this.sprite(ET().bubble, M.size(radius * 2, radius * 2));
      bubble.setScale(0.3);
      var phase = this.r(0, 6);
      this.emit(bubble, point, velocity, new Flight({ gravity: -20, drag: 1, life: life, delay: delay || 0, wind: 0.2 }),
        function (p, dt) {
          var flown = p.flown;
          var s = Math.min(1, 0.3 + flown / 0.15 * 0.7);
          var wobble = 0.07 * Math.sin(flown * 11 + phase);
          p.node.xScale = s * (1 + wobble);
          p.node.yScale = s * (1 - wobble);
          p.node.position = M.pt(p.node.position.x + Math.cos(flown * 3 + phase) * 10 * dt, p.node.position.y);
        },
        function (at) { self.pop(at, radius); });
    },

    /** A bubble bursting: a quick ring and a few specks of soapy water. */
    pop: function (point, radius) {
      var ring = this.sprite(ET().tapRing, M.size(radius * 2.4, radius * 2.4));
      ring.alpha = 0.7;
      this.emit(ring, point, { dx: 0, dy: 0 }, new Flight({ gravity: 0, drag: 0, life: 0.16 }), function (p) {
        p.node.setScale(1 + p.progress * 0.7);
        p.node.alpha = 0.7 * (1 - p.progress);
      });
      for (var i = 0; i < 4; i++) {
        var angle = i / 4 * 2 * Math.PI + this.r(0, 1);
        var speck = this.sprite(ET().glint, M.size(3, 3), { tint: M.Palette.rgb(0xDDF3FF) });
        this.emit(speck, point, { dx: Math.cos(angle) * 45, dy: Math.sin(angle) * 45 },
          new Flight({ gravity: 120, drag: 2, life: 0.25, fadeAfter: 0.05 }));
      }
    },

    /** Floating soap bubbles with a rainbow skin, wobbling as they rise and popping. bubbles(point, {count}). */
    bubbles: function (point, o) {
      var count = o && o.count != null ? o.count : 10, r = this.r.bind(this);
      for (var i = 0; i < count; i++) {
        this.floatBubble(M.pt(point.x + r(-30, 30), point.y + r(-4, 4)), r(4, 9), { dx: r(-20, 20), dy: r(30, 60) },
          r(1.2, 2.2), r(0, 0.2));
      }
    },

    // Bits

    /**
     * Little bits (crumbs, drips, sand, leaves) that fly off `point` and fall to the ground at `floor`, where
     * they lie a moment. crumbs(point, color, floor, bits) with bits `{count: 5, spread: 40, drag: 0.3}`
     * (`M.Effects.Bits(…)`), any field left out keeping its default.
     */
    crumbs: function (point, color, floor, bits) {
      bits = Effects.Bits(bits);
      for (var i = 0; i < bits.count; i++) {
        var bit = new M.Sprite(ET().dot(1.4, color), M.size(2.8, 2.8));
        bit.zPosition = zEffects();
        bit.setScale(this.r(0.7, 1.15));
        this.emit(bit, point, { dx: this.r(-bits.spread, bits.spread), dy: this.r(10, 70) },
          new Flight({ drag: bits.drag, floor: floor, life: 4, settle: 0.6 }));
      }
    },

    /** A handful thrown from `from` to land around `to` (grain for the hens, crumbs for the ducks). scatter(from, to, color, {count}). */
    scatter: function (from, to, color, o) {
      var count = o && o.count != null ? o.count : 9;
      for (var i = 0; i < count; i++) {
        var bit = new M.Sprite(ET().dot(1.5, color), M.size(3, 3));
        bit.zPosition = zEffects();
        var spot = M.pt(to.x + this.r(-18, 18), to.y + this.r(-8, 8));
        var flight = this.r(0.5, 0.7);
        this.emit(bit, from, this.launch(from, spot, flight), new Flight({ drag: 0, floor: spot.y, life: flight + 0.1, settle: 1.2 }));
      }
    },

    /** Throws `node` from `from` so gravity brings it down at `to` after `flight` seconds, where it is gone. toss(node, from, to, {flight}). */
    toss: function (node, from, to, o) {
      var flight = o && o.flight != null ? o.flight : 0.7;
      this.emit(node, from, this.launch(from, to, flight), new Flight({ drag: 0, floor: to.y, life: flight + 0.1, capped: false }));
    },

    /** The velocity that, with no drag, makes gravity bring something thrown from `from` down at `to` after `flight` seconds. */
    launch: function (from, to, flight) {
      var g = M.PhysicsWorld.gravity;
      return { dx: (to.x - from.x) / flight, dy: (to.y - from.y + g * flight * flight / 2) / flight };
    },

    /**
     * A balloon let go: lighter than air, it rises faster and faster until the air holds it to a steady climb,
     * drifting with the wind, until it is gone from the sky. release(balloon, point, wind).
     */
    release: function (balloon, point, wind) {
      this.emit(balloon, point, { dx: wind, dy: 10 }, new Flight({ gravity: -60, drag: 0.5, life: 30, capped: false }));
    },

    /** Someone looks out of a lit window and waves; `depth` is the building's z. */
    peek: function (rect, depth) {
      var random = this.random;
      var look = new M.Look(random.int(0, 4), random.int(0, 6), 0, 0, random.int(0, 4));
      var outfit = new M.PeopleArt.Outfit(M.Palette.red, M.Palette.red);
      var face = new M.Sprite(M.PeopleArt.head(look, 'youngWoman', outfit, true), M.PeopleArt.headSize);
      face.anchorPoint = M.pt(0.5, 0);
      face.zPosition = depth + M.WorldLayout.lightLift * 1.5;
      M.NightShade.markLight(face);
      face.setScale(Math.min(1.6, rect.height / 15));
      face.alpha = 0;
      var base = M.pt(rect.midX, rect.minY - 4);
      this.emit(face, base, { dx: 0, dy: 0 }, new Flight({ gravity: 0, drag: 0, life: 1.5 }), function (p) {
        var t = p.flown;
        p.node.alpha = Math.min(1, t / 0.2, Math.max(0, (1.5 - t) / 0.3));
        p.node.position = M.pt(p.node.position.x, base.y + 6 * Math.min(1, t / 0.3));
        p.node.zRotation = t > 0.3 && t < 1.2 ? 0.15 * Math.sin((t - 0.3) * 2 * Math.PI / 0.3) : 0;
      });
    }
  };

  /** How many bits fly, how far sideways, and how much the air holds them (leaves flutter). */
  Effects.Bits = function (o) {
    o = o || {};
    return { count: o.count != null ? o.count : 5, spread: o.spread != null ? o.spread : 40, drag: o.drag != null ? o.drag : 0.3 };
  };

  // Lights and shadows

  /** A round glow sprite of the given radius, for lamps, signals, beacons and headlights. */
  Effects.glow = function (radius, color) {
    var glow = new M.Sprite(Effects.glowTexture(radius, color), M.size(radius * 2, radius * 2));
    M.NightShade.markLight(glow);
    return glow;
  };

  /** A soft shadow on the ground under something standing there, centred on its feet. */
  Effects.groundShadow = function (width) {
    var size = M.size(width, width * 0.3);
    var texture = M.TextureCache.texture('ground-shadow-' + Math.floor(width), size, function (p) {
      p.context.scaleBy(1, 0.3);
      p.glow(M.pt(width / 2, width / 2), width / 2, M.Palette.rgb(0x1A1A22, 0.32));
    }, { scale: 2 });
    return new M.Sprite(texture, size);
  };

  /** The warm halo around a lit lamp: bright in the middle, fading out to the edge. */
  Effects.halo = function (radius) {
    var size = M.size(radius * 2, radius * 2);
    var texture = M.TextureCache.texture('halo-' + Math.floor(radius), size, function (p) {
      p.glowStops(M.pt(radius, radius), radius, [
        [M.Palette.rgb(0xFFF4C2, 0.95), 0], [M.Palette.rgb(0xFFE08A, 0.35), 0.35], [M.Palette.rgb(0xFFE08A, 0), 1]
      ]);
    }, { scale: 1 });
    var halo = new M.Sprite(texture, size);
    M.NightShade.markLight(halo);
    return halo;
  };

  /** A soft round glow, for lamps, signals and headlights. */
  Effects.glowTexture = function (radius, color) {
    return M.TextureCache.texture('glow-' + radius + '-' + M.Palette.key(color), M.size(radius * 2, radius * 2), function (p) {
      p.circle(M.pt(radius, radius), radius - 0.5, color, { width: 1 });
      p.circle(M.pt(radius * 0.7, radius * 1.3), radius * 0.3, M.Palette.rgb(0xFFFFFF, 0.6), { outline: null });
    });
  };

  M.Effects = Effects;
})(globalThis.M);
