// HillTownNature.swift
(function (M) {
  'use strict';
  var P = M.Palette;
  var grain = P.rgb(0xE8C979);

  /**
   * Trees on the hillside and the farm on the hilltop: windmill, sheep, a cow, chickens, a tractor
   * and cats sunning themselves on walls.
   */
  var HillTownNature = {
    build: function (scene) {
      trees(scene);
      windmill(scene, 2960);
      [2742, 2790, 2832, 2876, 2810].forEach(function (x, i) {
        sheep(scene, M.pt(x, HillTownNature.hillY(x, i === 4 ? 46 : 26)));
      });
      cow(scene, M.pt(3062, HillTownNature.hillY(3062, 40)));
      [3112, 3134, 3150, 3122].forEach(function (x, i) {
        chicken(scene, i, M.pt(x, HillTownNature.hillY(x, i === 3 ? 52 : 36)));
      });
      tractor(scene, 3190, 3330);
      var farm = M.pt(3180, HillTownNature.hillY(3180, 44));
      scene.town.addBranch([M.pt(farm.x, M.HillTownDistrict.laneA), M.pt(farm.x, farm.y - 10)]);
      scene.addSpot(farm, 'work', new M.Spot.Options({ opens: 6, closes: 19, roles: ['farmer'] }));
      HillTownNature.catOnWall(scene, M.pt(1905, M.HillTownDistrict.laneA + 16));
    },

    /** A point on the grass `below` points under the hill's top edge. */
    hillY: function (x, below) {
      return M.Terrain.hillTop(x) - below;
    },

    /** Birds burst out of a tree's crown and fly off. */
    birdsFly: function (thing, scene) {
      var crown = M.add(thing.worldPosition, M.pt(0, thing.node.calculateAccumulatedFrame().height * 0.7));
      return M.A.sequence([
        M.A.run(function () {
          for (var i = 0; i < 4; i++) {
            var bird = M.HillTownArt.bird();
            bird.position = crown;
            bird.zPosition = M.WorldLayout.Layer.effects;
            scene.addChild(bird);
            var dx = (i - 2) * 60 + 30;
            bird.run(M.A.sequence([
              M.A.group([
                M.A.moveBy(dx, 140 + i * 20, 1.6),
                M.A.repeat(M.A.sequence([M.A.scaleYTo(0.4, 0.12), M.A.scaleYTo(1, 0.12)]), 7),
                M.A.sequence([M.A.wait(1), M.A.fadeOut(0.6)])
              ]),
              M.A.removeFromParent()
            ]));
          }
        }),
        scene.sound('tweet'), M.A.rotateBy(0.06, 0.1), M.A.rotateBy(-0.12, 0.2),
        M.A.rotateBy(0.06, 0.1), M.A.wait(0.6)
      ]);
    },

    /** A cat on a wall: a meow, then it purrs and hearts rise. */
    catOnWall: function (scene, point) {
      scene.addThing('cat', M.HillTownArt.catOnWall(), point, function (thing) {
        scene.after(0.7, function () {
          scene.effects.hearts(M.add(thing.worldPosition, M.pt(8, 50)));
        });
        return M.A.sequence([scene.sound('meow'), M.A.wait(0.7), scene.sound('purr'), M.A.wait(1)]);
      });
    }
  };

  function trees(scene) {
    var spots = [
      [1500, 576, true], [1560, 590, false], [1628, 604, true], [1700, 622, false], [1772, 640, true],
      [1842, 650, false],
      [1984, 700, false], [2762, 730, false], [2716, 744, true], [2890, 736, true],
      [3392, 700, false]
    ];
    spots.forEach(function (spot, index) {
      var node = spot[2] ? M.HillTownArt.cypress() : M.HillTownArt.roundTree(index);
      scene.addThing('tree', node, M.pt(spot[0], spot[1]), function (thing) {
        return HillTownNature.birdsFly(thing, scene);
      });
    });
  }

  function windmill(scene, x) {
    var body = M.HillTownArt.windmillBody();
    var sails = M.HillTownArt.windmillSails();
    sails.position = M.pt(0, 84);
    sails.zPosition = 0.1;
    sails.run(M.A.repeatForever(M.A.rotateBy(-Math.PI * 2, 9)));
    body.addChild(sails);
    scene.addThing('windmill', body, M.pt(x, HillTownNature.hillY(x, 26)), function () {
      return M.A.sequence([
        M.A.run(function () { sails.speed = 5; }), scene.sound('whoosh'), M.A.wait(2.6),
        M.A.run(function () { sails.speed = 1; })
      ]);
    });
  }

  function sheep(scene, point) {
    var node = M.HillTownArt.sheep();
    var wander = M.rand(14, 26);
    node.run(M.A.repeatForever(M.A.sequence([
      M.A.wait(M.rand(1, 3)), M.A.moveBy(wander, 0, 2.4),
      M.A.scaleXTo(-1, 0.1),
      M.A.wait(M.rand(1, 3)), M.A.moveBy(-wander, 0, 2.4),
      M.A.scaleXTo(1, 0.1)
    ])));
    scene.addThing('sheep', node, point, function () {
      return M.A.sequence([
        scene.sound('baa'), M.A.moveBy(0, 12, 0.15), M.A.moveBy(0, -12, 0.15),
        M.A.wait(0.6)
      ]);
    }, { hitPadding: 12 });
  }

  /** Moo and hearts, then three squirts of milk under the udder. */
  function cow(scene, point) {
    scene.addThing('cow', M.HillTownArt.cow(), point, function (thing) {
      scene.effects.hearts(M.add(thing.worldPosition, M.pt(10, 44)));
      [0.5, 1.1, 1.7].forEach(function (delay) {
        scene.after(delay, function () {
          var ground = thing.worldPosition;
          scene.effects.crumbs(
            M.add(ground, M.pt(-2, 11)), P.white, ground.y, M.Effects.Bits({ count: 3, spread: 4 }));
          scene.play('bloop');
        });
      });
      return M.A.sequence([
        scene.sound('moo'),
        M.A.scaleYTo(1.08, 0.3), M.A.scaleYTo(1, 0.3), M.A.wait(1.4)
      ]);
    });
  }

  /** Grain scattered at its feet, a hop and a cluck. */
  function chicken(scene, index, point) {
    var node = M.HillTownArt.chicken(index);
    if (index % 2 === 0) node.xScale = -1;
    node.run(M.A.repeatForever(M.A.sequence([
      M.A.wait(M.rand(1.5, 4)), M.A.rotateTo(-0.4, 0.18),
      M.A.rotateTo(0, 0.18)
    ])));
    scene.addThing('chicken', node, point, function (thing) {
      var feet = thing.worldPosition;
      scene.effects.scatter(M.add(feet, M.pt(0, 40)), feet, grain, { count: 7 });
      return M.A.sequence([
        scene.sound('cluck'),
        M.A.moveBy(0, 14, 0.15), M.A.moveBy(0, -14, 0.15), M.A.wait(0.5)
      ]);
    }, { hitPadding: 12 });
  }

  function tractor(scene, start, end) {
    var node = new M.Node();
    var wheels = [];
    var body = M.HillTownArt.tractorBody();
    body.position = M.pt(0, 6);
    node.addChild(body);
    [[-18, 13], [22, 8]].forEach(function (w) {
      var wheel = M.VehicleArt.wheel(w[1]);
      wheel.position = M.pt(w[0], w[1]);
      wheel.zPosition = 0.1;
      node.addChild(wheel);
      wheels.push(wheel);
    });
    var y = HillTownNature.hillY(start, 30);
    var thing = scene.addThing('tractor', node, M.pt(start, y), function (thing) {
      scene.effects.smoke(M.add(thing.worldPosition, M.pt(22 * thing.node.xScale, 52)), 1.5);
      return M.A.sequence([scene.sound('engine'), M.A.wait(1.4)]);
    });
    // It works the field up and down by itself.
    scene.addFreeVehicle(
      'tractor', thing,
      new M.FreeVehicle.Spec(M.size(60, 12), 900, ['grass'], {
        bounds: M.WorldLayout.farm,
        autopilot: M.FreeVehicle.Autopilot.patrol([M.pt(end, y), M.pt(start, y)], (end - start) / 9, 2)
      }),
      { wheels: wheels });
  }

  M.HillTownNature = HillTownNature;
})(globalThis.M);
