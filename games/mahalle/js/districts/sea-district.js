// SeaDistrict.swift
(function (M) {
  'use strict';

  var pt = M.pt;

  /**
   * The sea: the lighthouse, ships and boats sailing past, the whale, dolphins, fish, buoys and
   * gulls. The beach and promenade are in `SeaBeach`.
   */
  var SeaDistrict = {
    build: function (scene) {
      addSurface(scene);
      addLighthouse(scene);
      addShips(scene);
      addSmallBoats(scene);
      SeaDistrict.addWhale(scene);
      SeaDistrict.addDolphins(scene);
      SeaDistrict.addFishAndBuoys(scene);
      SeaDistrict.addGulls(scene);
      M.SeaBeach.build(scene);
    },

    /**
     * Sea objects sit between the sea texture (`farBackground + 1`) and the far hills (`+ 2`), nearer
     * ones (lower) in front, so the headland hides a boat sailing behind it.
     */
    seaZ: function (y) {
      var W = M.WorldLayout;
      return W.Layer.farBackground + 1.1 + (W.horizon - y) * 0.0015;
    },

    /** A thing whose action gets the scene: thing(scene, kind, node, position, action(scene, thing), {z, padding}). */
    thing: function (scene, kind, node, position, action, o) {
      o = o || {};
      var options = { hitPadding: o.padding != null ? o.padding : 14 };
      if (o.z != null) options.z = o.z;
      return scene.addThing(kind, node, position, function (thing) {
        return action(scene, thing);
      }, options);
    },

    /** bob(node, {height = 2, tilt = 0.03, period = 2.4}). */
    bob: function (node, o) {
      o = o || {};
      var height = o.height != null ? o.height : 2;
      var tilt = o.tilt != null ? o.tilt : 0.03;
      var period = o.period != null ? o.period : 2.4;
      var half = period / 2;
      var rock = M.A.sequence([M.A.rotateTo(tilt, half), M.A.rotateTo(-tilt, half)]);
      var lift = M.A.sequence([M.A.moveBy(0, height, half), M.A.moveBy(0, -height, half)]);
      [rock, lift].forEach(function (action) {
        action.timingMode = 'easeInEaseOut';
        node.run(M.A.repeatForever(action));
      });
    },

    /** A boat's loop across the bay: its lane, heading (1 east, -1 west), lap time and where in the lap it starts. */
    Voyage: function (y, heading, duration, phase) {
      this.y = y;
      this.heading = heading;
      this.duration = duration;
      this.phase = phase;
    },

    /**
     * Makes a boat a free vehicle whose autopilot sails it across the bay and round again: it slips behind
     * the headland on the right and comes back in from the left, out of sight both times.
     * sail(scene, kind, thing, voyage, width, {glow}).
     */
    sail: function (scene, kind, thing, voyage, width, o) {
      var W = M.WorldLayout;
      var glow = o && o.glow ? o.glow : null;
      var coast = W.coastX(voyage.y);
      var lap = coast + width;
      var speed = lap / voyage.duration;
      var progress = voyage.phase;
      var x = voyage.heading > 0 ? -width / 2 + lap * progress : coast + width / 2 - lap * progress;
      var boat = scene.addFreeVehicle(
        kind, thing,
        new M.FreeVehicle.Spec(M.size(width, 10), width * 8, ['sea'], {
          autopilot: { type: 'lap', speed: speed, west: 0, laneY: voyage.y },
          heading: voyage.heading
        }), { depth: function (p) { return SeaDistrict.seaZ(p.y); } });
      boat.body.position = pt(x, voyage.y);
      boat.body.friction = 0.6;
      if (!glow) return;
      M.NightShade.markLight(glow);
      scene.add(glow, pt(0, 0), { z: SeaDistrict.seaZ(voyage.y) + W.seaLightLift });
      scene.onTick(function () {
        glow.position = boat.body.position;
        glow.zPosition = SeaDistrict.seaZ(boat.body.position.y) + W.seaLightLift;
        glow.xScale = boat.heading;
        glow.alpha = 1 - scene.town.clock.daylight;
      });
    }
  };

  // Water

  function addSurface(scene) {
    var W = M.WorldLayout;
    var low = W.shoreline(0);
    var surface = M.Sprite.color([0, 0, 0, 0], M.size(W.seaRight, W.horizon - low));
    surface.anchorPoint = pt(0, 0);
    var sea = SeaDistrict.thing(scene, 'sea', surface, pt(0, low), function (scene) {
      var view = scene.rig.visibleRect.intersection(M.rect(40, 420, W.seaRight - 80, 300));
      if (view.isNull) return scene.sound('splash');
      var drops = [];
      for (var i = 0; i < 12; i++) drops.push(pt(M.rand(view.minX, view.maxX), M.rand(view.minY, view.maxY)));
      drops = drops.filter(function (p) { return W.isInSea(p); }).slice(0, 3);
      return M.A.sequence([
        scene.sound('splash'),
        M.A.run(function () { drops.forEach(function (drop) { scene.effects.splash(drop); }); }),
        M.A.wait(0.3), scene.sound('bloop'), M.A.wait(0.5)
      ]);
    }, { z: SeaDistrict.seaZ(W.horizon) - 0.05, padding: 0 });
    sea.accepts = function (p) { return W.isInSea(p); };
    var random = new M.SeededRandom(314);
    for (var i = 0; i < 34; i++) {
      var wave = M.SeaArt.wave(i % 2);
      var y = random.double(330, W.horizon - 20);
      var x = random.double(20, W.seaRight - 30);
      if (!(y > W.shoreline(x) + 20 && x < W.coastX(y) - 40)) continue;
      scene.add(wave, pt(x, y), { z: SeaDistrict.seaZ(y) - 0.02 });
      var drift = M.A.sequence([
        M.A.group([M.A.moveBy(10, 0, 3.5), M.A.fadeAlphaTo(0.6, 3.5)]),
        M.A.group([M.A.moveBy(-10, 0, 3.5), M.A.fadeAlphaTo(1, 3.5)])
      ]);
      wave.run(M.A.sequence([M.A.wait(random.double(0, 2)), M.A.repeatForever(drift)]));
    }
    var foam = M.SeaArt.foam();
    scene.add(foam, pt(0, 0), { z: W.Layer.ground + 2 });
    var wash = M.A.sequence([M.A.moveBy(0, 7, 1.8), M.A.moveBy(0, -7, 1.8)]);
    wash.timingMode = 'easeInEaseOut';
    foam.run(M.A.repeatForever(wash));
  }

  function addLighthouse(scene) {
    var W = M.WorldLayout;
    // Out on the horizon, clear of the boats' lanes, which would otherwise have to sail through it.
    var base = pt(230, 728);
    var lighthouse = M.SeaArt.lighthouse();
    var flash = M.Effects.halo(60);
    flash.position = pt(0, 192);
    flash.setScale(0.7);
    flash.alpha = 0;
    lighthouse.addChild(flash);
    SeaDistrict.thing(scene, 'lighthouse', lighthouse, base, function (scene) {
      return M.A.sequence([
        scene.sound('horn'),
        M.A.run(function () {
          flash.run(M.A.sequence([M.A.fadeIn(0.15), M.A.wait(0.8), M.A.fadeOut(0.5)]));
        }),
        M.A.wait(0.6), scene.sound('horn'), M.A.wait(1)
      ]);
    }, { z: SeaDistrict.seaZ(base.y) });
    var lamp = pt(base.x, base.y + 192);
    var beams = new M.Node();
    [0, Math.PI].forEach(function (angle) {
      var beam = M.SeaArt.lighthouseBeam();
      beam.zRotation = angle;
      beams.addChild(beam);
    });
    // The lamp turns round a vertical axis: seen from the side, the beams sweep across the sea and
    // back instead of rotating down over the beach.
    var sweep = M.A.sequence([M.A.scaleXTo(-1, 4), M.A.scaleXTo(1, 4)]);
    sweep.timingMode = 'easeInEaseOut';
    beams.run(M.A.repeatForever(sweep));
    var depth = SeaDistrict.seaZ(base.y);
    var lift = W.seaLightLift;
    scene.addLight(beams, lamp, depth, function () {
      return scene.town.clock.daylight < 0.4;
    }, { lift: lift });
    var glow = M.Effects.halo(60);
    glow.setScale(0.6);
    scene.addLight(glow, lamp, depth, function () {
      return scene.town.clock.daylight < 0.4;
    }, { lift: lift });
    scene.add(M.SeaArt.rock(), pt(330, 735), { z: SeaDistrict.seaZ(735) });
  }

  // Boats

  function addShips(scene) {
    var Voyage = SeaDistrict.Voyage, bob = SeaDistrict.bob, seaZ = SeaDistrict.seaZ;
    var ship = new M.Node();
    var hull = M.SeaArt.containerShip();
    ship.addChild(hull);
    bob(hull, { height: 1.5, tilt: 0.01, period: 4 });
    var shipThing = SeaDistrict.thing(scene, 'containerShip', ship, pt(400, 660), function (scene) {
      return M.A.sequence([scene.sound('horn'), M.A.wait(0.4), scene.sound('horn'), M.A.wait(1)]);
    }, { z: seaZ(660) });
    SeaDistrict.sail(scene, 'containerShip', shipThing, new Voyage(660, 1, 150, 0.35), 310, {
      glow: M.SeaArt.shipLights()
    });

    var ferry = new M.Node();
    var ferryArt = M.SeaArt.ferry();
    ferry.addChild(ferryArt);
    bob(ferryArt, { height: 2, tilt: 0.015, period: 3 });
    var ferryThing = SeaDistrict.thing(scene, 'ferry', ferry, pt(900, 630), function (scene) {
      return M.A.sequence([
        scene.sound('trainWhistle'), M.A.moveBy(0, 6, 0.3), M.A.moveBy(0, -6, 0.3),
        M.A.wait(1)
      ]);
    }, { z: seaZ(630) });
    SeaDistrict.sail(scene, 'ferry', ferryThing, new Voyage(630, -1, 110, 0.55), 240, {
      glow: M.SeaArt.ferryLights()
    });

    var tug = new M.Node();
    var tugArt = M.SeaArt.tugboat();
    tug.addChild(tugArt);
    bob(tugArt, { height: 2, tilt: 0.04, period: 2 });
    var tugThing = SeaDistrict.thing(scene, 'tugboat', tug, pt(700, 715), function (scene, thing) {
      scene.effects.smoke(M.add(thing.worldPosition, pt(0, 70)), 1.2, { color: M.Palette.rgb(0x9AA0AA) });
      return M.A.sequence([scene.sound('honkHonk'), M.A.wait(1.2)]);
    }, { z: seaZ(715) });
    SeaDistrict.sail(scene, 'tugboat', tugThing, new Voyage(715, 1, 100, 0.8), 104);
  }

  function addSmallBoats(scene) {
    var P = M.Palette, bob = SeaDistrict.bob, seaZ = SeaDistrict.seaZ;
    var sails = [
      [P.red, 615, true, 90, 0.15], [P.yellow, 675, false, 80, 0.45],
      [P.teal, 695, true, 110, 0.7], [P.purple, 592, false, 100, 0.05]
    ];
    sails.forEach(function (each, index) {
      var color = each[0], y = each[1], rightward = each[2], duration = each[3], phase = each[4];
      var boat = new M.Node();
      var art = M.SeaArt.sailboat(color, index);
      boat.addChild(art);
      bob(art, { height: 2.5, tilt: 0.06, period: 2.2 + index * 0.3 });
      var boatThing = SeaDistrict.thing(scene, 'sailboat', boat, pt(300, y), function (scene) {
        return M.A.sequence([
          scene.sound('whoosh'), M.A.rotateBy(0.25, 0.4), M.A.rotateBy(-0.25, 0.6),
          M.A.wait(0.4)
        ]);
      }, { z: seaZ(y) });
      SeaDistrict.sail(
        scene, 'sailboat', boatThing,
        new SeaDistrict.Voyage(y, rightward ? 1 : -1, duration, phase),
        76);
    });

    var speedboat = new M.Node();
    var art = M.SeaArt.motorboat();
    var wake = M.SeaArt.wake();
    wake.position = pt(-42, 2);
    speedboat.addChild(wake);
    speedboat.addChild(art);
    bob(art, { height: 2, tilt: 0.04, period: 2.2 });
    wake.run(M.A.repeatForever(M.A.sequence([M.A.fadeAlphaTo(0.6, 0.8), M.A.fadeAlphaTo(1, 0.8)])));
    var speedboatThing = SeaDistrict.thing(scene, 'motorboat', speedboat, pt(600, 605), function (scene) {
      return M.A.sequence([
        scene.sound('vroom'), M.A.rotateBy(0.15, 0.3), M.A.rotateBy(-0.15, 0.3),
        M.A.wait(1.2)
      ]);
    }, { z: seaZ(605) });
    SeaDistrict.sail(scene, 'motorboat', speedboatThing, new SeaDistrict.Voyage(605, 1, 60, 0.3), 96);
    addRowingBoat(scene);
  }

  /** A little rowing boat moored at the end of the pier. */
  function addRowingBoat(scene) {
    var seaZ = SeaDistrict.seaZ;
    var boat = new M.Node();
    var art = M.SeaArt.rowingBoat();
    boat.addChild(art);
    SeaDistrict.bob(art, { height: 1.5, tilt: 0.04, period: 2.6 });
    var point = pt(M.SeaBeach.pierX + 70, 545);
    var boatThing = SeaDistrict.thing(scene, 'rowingBoat', boat, point, function (scene) {
      return M.A.sequence([scene.sound('splash'), M.A.wait(0.6)]);
    }, { z: seaZ(point.y) });
    var rowing = scene.addFreeVehicle(
      'rowingBoat', boatThing,
      new M.FreeVehicle.Spec(M.size(56, 8), 120, ['sea'], { heading: -1 }),
      { depth: function (p) { return seaZ(p.y); } });
    rowing.body.friction = 1;
  }

  M.SeaDistrict = SeaDistrict;
})(globalThis.M);
