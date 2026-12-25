// The living town: builds every district, runs the simulation each frame and turns taps and keys into
// actions, sounds and spoken names.
(function (M) {
  'use strict';

  /**
   * `new M.TownScene(size, services, {seed, time})`; services are `{synth, speaker}`.
   */
  function TownScene(size, services, o) {
    o = o || {};
    M.Scene.call(this, size);
    var seed = o.seed != null ? o.seed : 2026, time = o.time != null ? o.time : 0.38;
    this.town = new M.Neighbourhood(seed, { clock: new M.WorldClock({ time: time }) });
    this.rig = new M.CameraRig(size, M.pt(1700, 600));
    this.things = [];
    this.services = services;
    this.effects = new M.Effects(this);
    this.cameraNode = new M.Node();
    this.nightShade = new M.NightShade(this);
    this.nightTint = [0.5, 0.5, 0.5];
    this.looseBindings = [];
    this.rides = [];
    /** Who sits where on the rides this step: person id → {ride, seat}. */
    this.rideSeats = new Map();
    this.freeBindings = [];
    /** The park's football, which the dog chases. */
    this.football = null;
    /** Crumbs on the pond, `{point, until}`: the ducks paddle over until then. */
    this.pondFood = null;
    this.personNodes = [];
    this.vehicleNodes = [];
    this.tickHandlers = [];
    this.arrivalHandlers = {};
    this.lights = [];
    this.lightTimer = 0;
    this.waveTimer = 6;
    this.lastUpdate = null;
    this.backlog = 0;
    this.nextEmptyTap = {};
    this.wasRaining = false;
    this.ambience = new M.Ambience();
    this.scheduled = [];
    this.elapsed = 0;
    /** Chimneys the fire truck can be called to; registered by the districts with houses. */
    this.chimneys = [];
    /** `{point, smoke}` while a chimney is on fire. */
    this.activeFire = null;
    /** Goodnight: the town has gone to sleep (`sleep()`); a tap only ripples and keys only pan. */
    this.isAsleep = false;
    this.backgroundColor = M.Palette.rgb(0x8ED6F5);
    this.addChild(this.cameraNode);
    this.camera = this.cameraNode;
    M.TownBuilder.build(this);
    var self = this;
    this.onTick(function (dt) { self.effects.step(dt); });
    this.applyCamera();
    this.refreshLighting();
  }

  TownScene.prototype = Object.create(M.Scene.prototype);
  TownScene.prototype.constructor = TownScene;

  Object.defineProperties(TownScene, {
    /** The town always moves in steps of this length, so collisions and swings behave the same at any frame rate and in tests. */
    fixedStep: { get: function () { return M.PhysicsWorld.step; } },
    /** Ten 0.1 s calls must make as many steps as one 1 s call, though the sums differ in the last bits. */
    stepTolerance: { get: function () { return M.PhysicsWorld.stepTolerance; } }
  });

  Object.assign(TownScene.prototype, {
    // Building API for districts

    /** add(node, position, {z}). */
    add: function (node, position, o) {
      node.position = position;
      node.zPosition = o && o.z != null ? o.z : M.WorldLayout.zPosition(position.y);
      this.addChild(node);
    },

    /** addThing(kind, node, position, action, {z, hitPadding = 14}) → Thing. */
    addThing: function (kind, node, position, action, options) {
      var o = options || {};
      this.add(node, position, { z: o.z });
      var thing = new M.Thing(kind, node, action, { hitPadding: o.hitPadding != null ? o.hitPadding : 14 });
      this.things.push(thing);
      var footprint = M.ThingKind.footprint(kind);
      if (footprint) this.addFootprint(footprint, node);
      return thing;
    },

    /** Adds a place people use (bench, swing, shop door, home, workplace) and joins it to the walkways. */
    addSpot: function (position, activity, options) {
      var spot = this.town.addSpot(position, activity, options);
      this.town.connect(spot);
      return spot;
    },

    /** A home's front door: people sleep there and go in when it rains. addHome(door, {capacity = 4, indoorDepth = 40}). */
    addHome: function (door, o) {
      o = o || {};
      return this.addSpot(door, 'home', new M.Spot.Options({
        capacity: o.capacity != null ? o.capacity : 4, opens: 0, closes: 24,
        indoorDepth: o.indoorDepth != null ? o.indoorDepth : 40
      }));
    },

    /** A fixed body at the base of `node`'s drawing, so loose things bump into it. */
    addFootprint: function (footprint, node) {
      if (node.parent !== this) return;
      var frame = node.calculateAccumulatedFrame();
      if (frame.isNull) return;
      var width = frame.width * footprint.width;
      var y = frame.minY + footprint.setback + footprint.depth / 2;
      if (footprint.legs <= 1) {
        this.town.physics.add({ type: 'box', halfWidth: width / 2, halfDepth: footprint.depth / 2 }, 'fixed', M.pt(frame.midX, y), footprint.tall);
        return;
      }
      for (var leg = 0; leg < footprint.legs; leg++) {
        var x = frame.midX - width / 2 + width * leg / (footprint.legs - 1);
        this.town.physics.add({ type: 'box', halfWidth: 2, halfDepth: footprint.depth / 2 }, 'fixed', M.pt(x, y), footprint.tall);
      }
    },

    unregister: function (thing) {
      this.things = this.things.filter(function (t) { return t !== thing; });
    },

    register: function (thing) {
      this.things.push(thing);
    },

    /**
     * Adds a person to the simulation and the scene; tapping them says who they are, and they answer in kind
     * (`reaction`). addPerson(role, home, {workplace}) → PersonAgent.
     */
    addPerson: function (role, home, o) {
      var agent = this.town.addPerson(role, home, { workplace: (o && o.workplace) || null });
      var node = new M.PersonNode(agent);
      this.addChild(node);
      node.sync(0);
      this.personNodes.push(node);
      var self = this;
      this.things.push(new M.Thing(M.PersonRole.name(role), node, function () { return self.reaction(agent, node); }, { hitPadding: 10 }));
      return agent;
    },

    /**
     * What a tapped townsperson does: grandparents hug, children and young people high-five, the police,
     * firefighters and sailors salute, doctors and nurses listen to a heartbeat, everyone else waves and
     * hops; a child on a ride only waves. Whoever walks hand in hand with them waits too.
     */
    reaction: function (agent, node) {
      var self = this, A = M.A;
      if (this.rideSeats.has(agent.id)) {
        agent.wave();
        return A.sequence([this.sound('hello'), A.wait(1.2)]);
      }
      var facing = agent.facing;
      function answer(pose, seconds) {
        agent.gesture(pose, seconds, { facing: facing });
        var partner = agent.guardian || agent.companion;
        if (partner) partner.gesture('stand', seconds);
      }
      switch (agent.role) {
        case 'grandma': case 'grandpa':
          answer('hug', 1.8);
          this.after(0.6, function () {
            self.effects.hearts(M.add(node.worldHead, M.pt(0, 6)));
            self.play('kiss');
          });
          return A.wait(1.8);
        case 'child': case 'youngWoman': case 'youngMan':
          answer('highFive', 1.2);
          this.after(0.4, function () {
            self.play('clap');
            self.effects.crumbs(node.worldHand, M.Palette.yellow, agent.position.y, M.Effects.Bits({ count: 5 }));
          });
          return A.wait(1.2);
        case 'policeOfficer': case 'firefighter': case 'sailor':
          answer('salute', 1.4);
          return A.sequence([this.sound('hello'), A.wait(1.4)]);
        case 'doctor': case 'nurse':
          answer('reach', 2.2);
          this.after(0.5, function () { self.play('heartbeat'); });
          this.after(1.9, function () {
            self.effects.hearts(M.add(node.worldHead, M.pt(0, 6)));
            self.play('giggle');
          });
          return A.wait(2.2);
        default:
          answer('wave', 2.4);
          node.hop();
          return A.sequence([this.sound('hello'), A.wait(1.2)]);
      }
    },

    /** addVehicle(agent, art, action, {wheels}). */
    addVehicle: function (agent, art, action, options) {
      this.town.traffic.vehicles.push(agent);
      var node = new M.VehicleNode(agent, art, (options && options.wheels) || []);
      this.addChild(node);
      this.vehicleNodes.push(node);
      node.sync(0, this.town.clock.daylight);
      var thing = new M.Thing(agent.kind, node, action, { hitPadding: 10 });
      thing.actionNode = art;
      this.things.push(thing);
    },

    onTick: function (handler) {
      this.tickHandlers.push(handler);
    },

    /** Runs `handler(vehicle)` when a vehicle reaches an errand stop with this tag. */
    onArrival: function (tag, handler) {
      this.arrivalHandlers[tag] = handler;
    },

    /**
     * A light that fades in and out as `isOn()` changes. It is never darkened, and it sorts just in front of its
     * owner (`depth` is the owner's z): over the house it shines from, under anyone in front.
     * addLight(node, position, depth, isOn, {lift = WorldLayout.lightLift}).
     */
    addLight: function (node, position, depth, isOn, options) {
      var lift = options && options.lift != null ? options.lift : M.WorldLayout.lightLift;
      M.NightShade.markLight(node);
      this.add(node, position, { z: depth + lift });
      node.alpha = 0;
      this.lights.push({ node: node, isOn: isOn, shown: false });
    },

    /**
     * A street lamp: `glow` (positioned relative to `position`) lights at dusk and goes out at dawn, and a tap
     * on `post` switches it by hand until it is tapped again.
     */
    addLamp: function (post, glow, glowOffset, position) {
      var self = this, switchedByHand = false;
      this.addLight(glow, M.pt(position.x + glowOffset.x, position.y + glowOffset.y), M.WorldLayout.zPosition(position.y), function () {
        return (self.town.clock.daylight < 0.45) !== switchedByHand;
      });
      this.addThing('streetLamp', post, position, function () {
        switchedByHand = !switchedByHand;
        self.refreshLighting();
        return M.A.sequence([self.sound('tick'), M.A.wait(0.4)]);
      }, { hitPadding: 12 });
    },

    /** A house window that lights up in the evening; tapping it flips the light and someone waves. `depth` is the building's z. */
    addWindow: function (rect, depth) {
      var self = this;
      var light = new M.WindowLight(this.town.random);
      var glow = M.Sprite.color(M.Palette.rgb(0xFFD36E, 0.88), rect.size);
      glow.anchorPoint = M.pt(0, 0);
      this.addLight(glow, rect.origin, depth, function () {
        light.expireOverride(self.town.clock.time);
        return light.isLit(self.town.clock.time);
      });
      var hit = new M.Node();
      hit.position = rect.origin;
      var frame = M.Sprite.color([0, 0, 0, 0], rect.size);
      frame.anchorPoint = M.pt(0, 0);
      hit.addChild(frame);
      hit.zPosition = depth + M.WorldLayout.lightLift;
      this.addChild(hit);
      this.things.push(new M.Thing('window', hit, function () {
        light.toggle(self.town.clock.time);
        self.refreshLighting();
        self.effects.peek(rect, depth);
        return M.A.sequence([self.sound('tick'), M.A.wait(1.6)]);
      }, { hitPadding: 4 }));
    },

    // Sound and speech

    play: function (effect) {
      M.SoundEffect.play(effect, this.services.synth);
    },

    sound: function (effect) {
      var self = this;
      return M.A.run(function () { self.play(effect); });
    },

    // Running

    /** Called by the render loop with the time in seconds. */
    update: function (currentTime) {
      var dt = Math.min(0.25, currentTime - (this.lastUpdate != null ? this.lastUpdate : currentTime));
      this.lastUpdate = currentTime;
      this.backlog += dt;
      var steps = 0;
      while (this.backlog >= TownScene.fixedStep - TownScene.stepTolerance && steps < 4) {
        this.backlog -= TownScene.fixedStep;
        this.step(TownScene.fixedStep);
        steps += 1;
      }
      // After a stall, skip ahead rather than racing to catch up; a remainder under one step is kept.
      if (this.backlog >= TownScene.fixedStep) this.backlog = 0;
      // Drawn by the time simulated, not the frame's, so gestures keep time in slow frames.
      this.syncNodes(steps * TownScene.fixedStep);
    },

    /**
     * Advances the town without rendering, e.g. to spread people out before a snapshot. Time left over that
     * does not fill a whole step is kept for the next call.
     */
    simulate: function (seconds) {
      this.backlog += seconds;
      var stepped = 0;
      while (this.backlog >= TownScene.fixedStep - TownScene.stepTolerance) {
        this.backlog -= TownScene.fixedStep;
        this.step(TownScene.fixedStep);
        stepped += TownScene.fixedStep;
      }
      this.syncNodes(stepped);
    },

    /** Moves the drawings of people and vehicles to where the simulation has them. */
    syncNodes: function (dt) {
      var self = this, raining = this.town.weather.isRaining, daylight = this.town.clock.daylight;
      this.personNodes.forEach(function (node) {
        var riding = self.rideSeats.get(node.agent.id);
        node.sync(dt, { raining: raining, seat: riding ? riding.ride.seat(riding.seat) : null });
      });
      this.vehicleNodes.forEach(function (node) { node.sync(dt, daylight); });
      this.looseBindings.forEach(function (loose) { loose.sync(); });
      this.freeBindings.forEach(function (vehicle) { vehicle.sync(); });
    },

    /**
     * Runs `work` after `delay` seconds of town time. Use this, not action waits, for anything the simulation
     * depends on: it also runs in tests and snapshots, which have no render loop.
     */
    after: function (delay, work) {
      this.scheduled.push({ due: this.elapsed + delay, work: work });
    },

    step: function (dt) {
      var self = this;
      this.elapsed += dt;
      var elapsed = this.elapsed;
      var due = this.scheduled.filter(function (item) { return item.due <= elapsed; });
      this.scheduled = this.scheduled.filter(function (item) { return item.due > elapsed; });
      due.forEach(function (item) { item.work(); });
      this.town.advance(dt).forEach(function (arrival) {
        var handler = self.arrivalHandlers[arrival.tag];
        if (handler) handler(arrival.vehicle);
      });
      this.tickHandlers.forEach(function (handler) { handler(dt); });
      var raining = this.town.weather.isRaining;
      if (raining && !this.wasRaining) this.town.reconsiderOutdoorPeople();
      this.wasRaining = raining;
      this.lightTimer -= dt;
      if (this.lightTimer <= 0) {
        this.lightTimer = 0.25;
        this.updateLighting();
      }
      this.ambience.update(dt, this.town.clock, this.town.weather, this.rig.visibleRect, this.services.synth);
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) {
        this.waveTimer = this.town.random.double(20, 40);
        this.waveAtViewer();
      }
    },

    waveAtViewer: function () {
      var visible = this.rig.visibleRect.insetBy(60, 60);
      var candidates = this.personNodes.filter(function (node) {
        return ['stand', 'sit', 'talk'].indexOf(node.agent.pose) >= 0 && visible.contains(node.agent.position);
      });
      var chosen = this.town.random.randomElement(candidates);
      if (chosen && !this.isAsleep) chosen.agent.wave(3);
    },

    updateLighting: function () {
      this.nightShade.set(this.town.clock.daylight);
      this.lights.forEach(function (light) {
        var on = light.isOn();
        if (on === light.shown) return;
        light.shown = on;
        light.node.removeAction('light');
        light.node.run(M.A.fadeAlphaTo(on ? 1 : 0, 0.6), 'light');
      });
    },

    /** Applies lights and the night shade at once, without fades (start-up, taps, snapshots). */
    refreshLighting: function () {
      this.nightShade.set(this.town.clock.daylight);
      this.lights.forEach(function (light) {
        light.shown = light.isOn();
        light.node.removeAction('light');
        light.node.alpha = light.shown ? 1 : 0;
      });
    },

    // Goodnight

    /**
     * The town goes to sleep by the darkest way to night, never through daylight: in the night or before dawn
     * the clock stops where it is, during dawn it eases back into the night, otherwise it runs on to late
     * evening and stops there. Everyone then goes home to bed by their own routine. While asleep a tap only
     * ripples and keys only look round.
     */
    sleep: function () {
      if (this.isAsleep) return;
      this.isAsleep = true;
      var clock = this.town.clock, time = clock.time;
      if (time >= 0.95 || time < M.WorldClock.dawnStart) clock.isStopped = true;
      else if (time < M.WorldClock.dayStart) clock.settle(0.20, 20);
      else clock.settle(0.95, 25);
    },

    /** Morning again: the clock runs from 0.36 and the town is tappable. */
    wake: function () {
      this.isAsleep = false;
      var clock = this.town.clock;
      clock.isStopped = false;
      clock.set(0.36);
      this.refreshLighting();
    },

    // Camera

    /** The view changed size (points). */
    didChangeSize: function (size) {
      this.size = M.size(size.width, size.height);
      this.rig.resize(this.size);
      this.applyCamera();
      this.fitSky();
    },

    /** pan(delta): `{dx, dy}` in view points, y up. */
    pan: function (delta) {
      this.rig.pan({ dx: delta.dx * this.rig.cameraScale, dy: delta.dy * this.rig.cameraScale });
      this.applyCamera();
    },

    /** zoom(factor, at): `at` (or `{at}`) is a world point that stays put on screen; see `worldPoint`. */
    zoom: function (factor, at) {
      var point = at && at.at !== undefined ? at.at : at;
      this.rig.setZoom(this.rig.zoom * factor, { keeping: point || null });
      this.applyCamera();
    },

    look: function (point) {
      this.rig.look(point);
      this.applyCamera();
    },

    applyCamera: function () {
      this.cameraNode.position = this.rig.center;
      this.cameraNode.setScale(this.rig.cameraScale);
    },

    /** A point in the view (points, origin top-left, y down, as the DOM has it) in world coordinates. */
    worldPoint: function (viewPoint) {
      var rig = this.rig, s = rig.cameraScale;
      return M.pt(rig.center.x + (viewPoint.x - rig.viewportSize.width / 2) * s,
        rig.center.y + (rig.viewportSize.height / 2 - viewPoint.y) * s);
    },

    // Input

    /** A tap at a world point. */
    tap: function (point) {
      this.effects.ripple(point);
      if (this.isAsleep) return;
      var thing = this.thingAt(point);
      if (thing) {
        this.activate(thing);
        return;
      }
      var zone = Math.floor(point.x / 400);
      var visible = this.rig.visibleRect;
      var nearby = this.things.filter(function (t) {
        return t.isPickable && Math.abs(t.worldPosition.x - point.x) < 400 && visible.contains(t.worldPosition);
      });
      if (!nearby.length) return;
      var index = this.nextEmptyTap[zone] || 0;
      this.nextEmptyTap[zone] = index + 1;
      nearby.sort(function (a, b) { return a.worldPosition.x - b.worldPosition.x; });
      this.activate(nearby[index % nearby.length]);
    },

    /** The frontmost shown thing whose tap area contains `point`; of equal depth, the smaller one. (Swift's `thing(at:)`.) */
    thingAt: function (point) {
      var best = null, self = this;
      this.things.forEach(function (thing) {
        if (!thing.isShown || (thing.accepts && !thing.accepts(point))) return;
        var frame = thing.hitFrame(self);
        if (!frame.contains(point)) return;
        var hit = { thing: thing, depth: thing.depth, area: frame.width * frame.height };
        if (!best || (best.depth !== hit.depth ? best.depth < hit.depth : best.area > hit.area)) best = hit;
      });
      return best ? best.thing : null;
    },

    activate: function (thing) {
      if (!this.animate(thing)) return;
      this.services.speaker.say(thing.name);
    },

    /** Runs a thing's own action without saying its name; false while it is still busy. */
    animate: function (thing) {
      var action = thing.perform();
      if (!action) return false;
      this.after(action.duration, function () { thing.finish(); });
      return true;
    },

    /** A fresh key press, by key code (`M.KeyMap`). */
    keyCodeDown: function (code) {
      var K = M.KeyMap, step = 220, scale = this.rig.cameraScale;
      switch (code) {
        case K.arrowLeft: return this.pan({ dx: -step / scale, dy: 0 });
        case K.arrowRight: return this.pan({ dx: step / scale, dy: 0 });
        case K.arrowUp: return this.pan({ dx: 0, dy: step / scale });
        case K.arrowDown: return this.pan({ dx: 0, dy: -step / scale });
      }
      if (this.isAsleep) return;
      if (code === K.spaceKey) {
        var bus = this.things.find(function (t) { return t.kind === 'bus'; });
        if (bus) this.activate(bus);
        return;
      }
      var slot = K.slot(code);
      if (!slot) return;
      var candidates = this.things.filter(function (t) { return t.isPickable; });
      var viewport = this.rig.visibleRect;
      var index = K.pick(slot, candidates.map(function (t) { return t.worldPosition; }), viewport);
      if (index == null) {
        this.effects.ripple(M.pt(viewport.midX, viewport.midY));
        return;
      }
      this.effects.ripple(candidates[index].worldPosition);
      this.activate(candidates[index]);
    }
  });

  M.TownScene = TownScene;
})(globalThis.M);
