// SeaBeach.swift
(function (M) {
  'use strict';

  var pt = M.pt;

  /**
   * The beach and the promenade: paths into the water, sunbathing and swimming spots, the pier,
   * the carts, benches and lamps.
   */
  var SeaBeach = {
    pierX: 1150,
    quayY: 380,

    build: function (scene) {
      addWalkways(scene.town);
      addPier(scene);
      addParasols(scene);
      addSandPlay(scene);
      addBeachCritters(scene);
      addLifeguard(scene);
      addBeachHuts(scene);
      addCarts(scene);
      addBenchesAndLamps(scene);
      addSpots(scene);
    },

    /** The place at a stall where a customer buys `item`, and one behind it where the next waits their turn. */
    buyers: function (scene, front, opens, closes, item) {
      scene.addSpot(front, 'buy', new M.Spot.Options({ opens: opens, closes: closes, item: item }));
      scene.addSpot(pt(front.x - 26, front.y), 'buy', new M.Spot.Options({ opens: opens, closes: closes }));
    }
  };

  /** Paths start and end on existing walkway points, so every loop joins the network at both ends. */
  function addWalkways(town) {
    var W = M.WorldLayout, pierX = SeaBeach.pierX;
    town.addBranch([
      pt(900, 388), pt(860, 300), pt(720, 240), pt(520, 180),
      pt(300, 150), pt(90, 120)
    ]);
    town.addWalkway([
      pt(300, 150), pt(262, 300), pt(240, 400), pt(370, 425),
      pt(500, 410), pt(525, 300), pt(520, 180)
    ]);
    town.addWalkway([
      pt(720, 240), pt(680, 330), pt(660, 440), pt(790, 440),
      pt(860, 300)
    ]);
    town.addWalkway([
      // Wide of the ice-cream cart, which stands on the way to the pier.
      pt(900, 388), pt(920, 262), pt(1080, 140), pt(1260, 120),
      pt(1400, 240), pt(W.roadStart - 6, W.sidewalkBottomY)
    ]);
    town.addWalkway([
      pt(pierX, W.sidewalkBottomY), pt(pierX, 556),
      pt(pierX + 12, W.sidewalkBottomY)
    ]);
  }

  function addPier(scene) {
    var S = M.SeaDistrict, pierX = SeaBeach.pierX, quayY = SeaBeach.quayY;
    var pier = M.SeaArt.pier();
    S.thing(scene, 'pier', pier, pt(pierX, quayY - 4), function (scene) {
      return M.A.sequence([
        scene.sound('clunk'), M.A.scaleYTo(0.97, 0.12), M.A.scaleYTo(1, 0.2),
        M.A.wait(0.4)
      ]);
    }, { z: S.seaZ(quayY) + 0.5 });
    var rod = M.TextureCache.sprite('sea-fishing-rod', M.size(76, 94), function (p) {
      var line = new M.Path();
      line.move(pt(10, 54));
      line.addLine(pt(50, 94));
      line.addQuadCurve(pt(70, 4), pt(72, 64));
      p.path(line, null, { outline: M.Palette.darkBrown, width: 1.5 });
    }, { anchor: pt(0, 0.25) });
    scene.add(rod, pt(pierX + 6, 548), { z: S.seaZ(quayY) + 0.6 });
  }

  function addParasols(scene) {
    var P = M.Palette;
    var setups = [
      [pt(150, 90), [P.red, P.white], P.blue],
      [pt(430, 60), [P.yellow, P.blue], P.pink],
      [pt(680, 120), [P.teal, P.white], P.orange]
    ];
    setups.forEach(function (each, index) {
      var position = each[0], colors = each[1], towelColor = each[2];
      scene.add(M.SeaArt.towel(towelColor), M.add(position, pt(52, -26)));
      var parasol = M.SeaArt.parasol(colors, index);
      M.SeaDistrict.thing(scene, 'parasol', parasol, position, function (scene) {
        return M.A.sequence([
          scene.sound('boing'), M.A.scaleXTo(-1, 0.2), M.A.scaleXTo(1, 0.2),
          M.A.scaleXTo(-1, 0.2), M.A.scaleXTo(1, 0.2), M.A.wait(0.3)
        ]);
      });
    });
    scene.add(M.SeaArt.towel(P.purple), pt(300, 40));
  }

  function addSandPlay(scene) {
    var P = M.Palette;
    var castle = M.SeaArt.sandcastle();
    M.SeaDistrict.thing(scene, 'sandcastle', castle, pt(340, 230), function (scene, thing) {
      return M.A.sequence([
        scene.sound('magic'),
        M.A.run(function () {
          var at = thing.worldPosition;
          scene.effects.hearts(M.add(at, pt(0, 80)));
          scene.effects.crumbs(M.add(at, pt(0, 30)), P.wetSand, at.y, { count: 8, spread: 40, drag: 0.3 });
        }),
        M.A.scaleTo(1.08, 0.2), M.A.scaleTo(1, 0.2), M.A.wait(1)
      ]);
    });
    scene.add(M.SeaArt.bucket(), pt(420, 222));

    // A light, bouncy ball that rolls on the sand; a tap kicks it high.
    var beachBall = scene.addLoose('beachBall', M.SeaArt.beachBall(), pt(240, 262), 16, function (body) {
      var direction = { dx: scene.town.random.double(-1, 1), dy: scene.town.random.double(-1, 1) };
      M.TownScene.kick(body, direction, 180);
      return M.A.sequence([scene.sound('boing'), M.A.wait(0.6)]);
    }).body;
    beachBall.mass = 0.4;
    beachBall.restitution = 0.7;
    beachBall.surfaces = ['sand', 'paving'];

    var stake = pt(570, 140);
    scene.add(M.SeaArt.stake(), stake);
    var flyer = new M.Node();
    var kiteOffset = pt(90, 700);
    var string = M.TextureCache.sprite('sea-kite-string', M.size(kiteOffset.x + 4, kiteOffset.y), function (p) {
      var curve = new M.Path();
      curve.move(pt(1, 20));
      curve.addQuadCurve(M.add(kiteOffset, pt(1, -26)), pt(81, 260));
      p.path(curve, null, { outline: P.outline, width: 1.2 });
    }, { anchor: pt(0, 0) });
    string.position = pt(-1, 0);
    flyer.addChild(string);
    var kite = M.SeaArt.kite();
    kite.position = kiteOffset;
    flyer.addChild(kite);
    scene.add(flyer, stake);
    flyer.run(M.A.repeatForever(M.A.sequence([M.A.rotateTo(0.03, 3), M.A.rotateTo(-0.02, 3)])));
    kite.run(M.A.repeatForever(M.A.sequence([M.A.rotateTo(0.18, 1.1), M.A.rotateTo(-0.12, 1.3)])));
    scene.register(new M.Thing('kite', kite, function () {
      return M.A.sequence([
        scene.sound('whoosh'), M.A.rotateBy(Math.PI * 2, 1),
        M.A.wait(0.4)
      ]);
    }));
  }

  function addBeachCritters(scene) {
    var P = M.Palette;
    var crab = new M.Node();
    var art = M.SeaArt.crab();
    crab.addChild(art);
    art.run(M.A.repeatForever(M.A.sequence([
      M.A.moveBy(40, 0, 1.4), M.A.wait(1.5), M.A.moveBy(-40, 0, 1.4),
      M.A.wait(2)
    ])));
    M.SeaDistrict.thing(scene, 'crab', crab, pt(700, 318), function (scene) {
      return M.A.sequence([
        scene.sound('clicks'),
        M.A.repeat(M.A.sequence([M.A.scaleYTo(1.25, 0.1), M.A.scaleYTo(1, 0.1)]), 4),
        M.A.wait(0.4)
      ]);
    });
    var shells = [
      [pt(110, 250), P.pink], [pt(480, 290), P.paper],
      [pt(610, 40), P.rgb(0xF9C9A8)], [pt(820, 200), P.pink]
    ];
    shells.forEach(function (each, index) {
      M.SeaDistrict.thing(scene, 'shell', M.SeaArt.shell(each[1], index), each[0], function (scene, thing) {
        return M.A.sequence([
          scene.sound('chime'), M.A.run(function () { scene.effects.hearts(M.add(thing.worldPosition, pt(0, 20))); }),
          M.A.rotateBy(Math.PI * 2, 0.6), M.A.wait(0.5)
        ]);
      });
    });
  }

  function addLifeguard(scene) {
    M.SeaDistrict.thing(scene, 'lifeguardTower', M.SeaArt.lifeguardTower(), pt(800, 252), function (scene) {
      return M.A.sequence([
        scene.sound('whistle'),
        M.A.repeat(M.A.sequence([M.A.rotateTo(0.03, 0.08), M.A.rotateTo(-0.03, 0.08)]), 3),
        M.A.rotateTo(0, 0.05), M.A.wait(0.6)
      ]);
    });
  }

  /** The swimmers' homes: they change here and keep to the beach and the sea. */
  function addBeachHuts(scene) {
    var P = M.Palette;
    [40, 92, 144].forEach(function (x, index) {
      var door = pt(x, 172);
      var hut = M.SeaArt.beachHut([P.blue, P.red, P.teal][index]);
      M.SeaDistrict.thing(scene, 'beachHut', hut, door, function (scene) {
        return M.A.sequence([scene.sound('door'), M.A.wait(0.8)]);
      });
      // A narrow cabin: just inside the door, its walls and roof hide a grown-up.
      scene.addHome(door, { capacity: 3, indoorDepth: 4 });
    });
  }

  function addCarts(scene) {
    var iceCream = pt(1040, 196);
    M.SeaDistrict.thing(scene, 'iceCreamCart', M.SeaArt.iceCreamCart(), iceCream, function (scene) {
      scene.callChildren(M.add(iceCream, pt(0, -24)));
      return M.A.sequence([
        scene.sound('jingle'), M.A.scaleTo(1.06, 0.2), M.A.scaleTo(1, 0.2),
        M.A.wait(1.6)
      ]);
    });
    var simit = pt(1275, 170);
    M.SeaDistrict.thing(scene, 'simitCart', M.SeaArt.simitCart(), simit, function (scene) {
      scene.effects.smoke(M.add(simit, pt(0, 92)), 1.5, { color: M.Palette.rgb(0xF4F1EA) });
      return M.A.sequence([scene.sound('ding'), M.A.wait(1.4)]);
    });
    var pram = new M.Node();
    var art = M.SeaArt.pram();
    pram.addChild(art);
    var rolling = null;
    var thing = M.SeaDistrict.thing(scene, 'pram', pram, pt(1225, 268), function (scene) {
      // Rocked to and fro on its wheels.
      if (rolling) rolling.body.push({ dx: 40, dy: 0 });
      scene.after(0.4, function () { if (rolling) rolling.body.push({ dx: -80, dy: 0 }); });
      scene.after(0.8, function () { if (rolling) rolling.body.push({ dx: 40, dy: 0 }); });
      return M.A.sequence([scene.sound('giggle'), M.A.wait(1.3)]);
    });
    // It rolls when pushed; it is not something to ride.
    rolling = scene.addFreeVehicle(
      'pram', thing,
      new M.FreeVehicle.Spec(M.size(44, 8), 10, ['paving', 'sand']));
    rolling.body.friction = 3;
  }

  function addBenchesAndLamps(scene) {
    [pt(985, 292), pt(1170, 52), pt(1360, 300)].forEach(function (position) {
      M.SeaDistrict.thing(scene, 'bench', M.SeaArt.bench(), position, function (scene) {
        return M.A.sequence([
          scene.sound('clunk'), M.A.scaleYTo(0.9, 0.1), M.A.scaleYTo(1, 0.15),
          M.A.wait(0.4)
        ]);
      });
    });
    [pt(925, 330), pt(1240, 330), pt(1430, 320), pt(1010, 20)].forEach(function (position) {
      var lamp = M.SeaArt.streetLamp();
      var flash = M.Effects.halo(60);
      flash.position = pt(0, 108);
      flash.setScale(0.6);
      flash.alpha = 0;
      lamp.addChild(flash);
      M.SeaDistrict.thing(scene, 'streetLamp', lamp, position, function (scene) {
        return M.A.sequence([
          scene.sound('ding'),
          M.A.run(function () {
            flash.run(M.A.sequence([
              M.A.fadeIn(0.1), M.A.fadeOut(0.5), M.A.fadeIn(0.1),
              M.A.fadeOut(0.5)
            ]));
          }),
          M.A.wait(1.2)
        ]);
      });
      scene.addLight(
        M.Effects.halo(60), M.add(position, pt(0, 108)),
        M.WorldLayout.zPosition(position.y),
        function () { return scene.town.clock.daylight < 0.4; });
    });
  }

  function addSpots(scene) {
    var Options = M.Spot.Options, pierX = SeaBeach.pierX, quayY = SeaBeach.quayY;
    [[pt(235, 430), 3], [pt(370, 440), 3], [pt(500, 425), 2], [pt(660, 455), 3], [pt(790, 450), 2]].forEach(function (each) {
      scene.addSpot(each[0], 'swim', new Options({ capacity: each[1], opens: 9, closes: 19 }));
    });
    [pt(190, 64), pt(470, 34), pt(720, 94), pt(290, 52)].forEach(function (position) {
      scene.addSpot(position, 'sunbathe', new Options({ opens: 9, closes: 18 }));
    });
    [pt(300, 222), pt(385, 214), pt(560, 136), pt(220, 250)].forEach(function (position) {
      scene.addSpot(position, 'play', new Options({ opens: 8, closes: 19, roles: ['child'] }));
    });
    scene.addSpot(pt(845, 246), 'work', new Options({ opens: 8, closes: 19, roles: ['lifeguard'], facing: -1 }));
    scene.addSpot(pt(1078, 188), 'work', new Options({ opens: 9, closes: 20, roles: ['iceCreamSeller'], facing: -1 }));
    scene.addSpot(pt(1318, 162), 'work', new Options({ opens: 7, closes: 18, roles: ['simitSeller'], facing: -1 }));
    SeaBeach.buyers(scene, pt(1004, 184), 9, 20, 'iceCream');
    SeaBeach.buyers(scene, pt(1238, 160), 7, 18, 'simit');
    scene.addSpot(pt(pierX + 2, 552), 'work', new Options({ opens: 6, closes: 20, roles: ['fisherman'] }));
    scene.addSpot(pt(1400, quayY - 2), 'fish', new Options({ opens: 6, closes: 20 }));
    scene.addSpot(pt(1000, quayY - 2), 'fish', new Options({ opens: 6, closes: 20 }));
    [pt(975, 296), pt(1160, 56), pt(1350, 304)].forEach(function (position) {
      scene.addSpot(position, 'sit', new Options({ capacity: 2, opens: 7, closes: 21 }));
    });
    scene.addSpot(pt(1250, 240), 'chat', new Options({ capacity: 3 }));
    scene.addSpot(pt(950, 160), 'stroll', new Options({ capacity: 2 }));
  }

  M.SeaBeach = SeaBeach;
})(globalThis.M);
