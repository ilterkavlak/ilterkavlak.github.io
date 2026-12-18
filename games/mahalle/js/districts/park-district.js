// ParkDistrict.swift
(function (M) {
  'use strict';

  /**
   * The park below the main road: a pond, a playground, picnics, a balloon seller, cyclists on the
   * curved path, flower beds with butterflies and bees, and lamps for the evening.
   */
  var ParkDistrict = {
    build: function (scene) {
      buildWalkways(scene);
      M.ParkPond.build(scene);
      M.ParkPlayground.build(scene);
      M.ParkLife.build(scene);
      buildFurniture(scene);
      buildTrees(scene);
      buildFlowers(scene);
    },

    pathPoints: function (count) {
      var points = [];
      for (var i = 0; i <= count; i++) points.push(M.WorldLayout.parkPathPoint(i / count));
      return points;
    },

    /** The path parameter whose point is nearest to `x` (the path runs left to right). */
    t: function (x) {
      var low = 0;
      var high = 1;
      for (var i = 0; i < 24; i++) {
        var mid = (low + high) / 2;
        if (M.WorldLayout.parkPathPoint(mid).x < x) low = mid; else high = mid;
      }
      return (low + high) / 2;
    },

    wobble: function () {
      return M.A.sequence([
        M.A.rotateTo(0.05, 0.08), M.A.rotateTo(-0.05, 0.12),
        M.A.rotateTo(0, 0.08)
      ]);
    },

    shake: function () {
      return M.A.sequence([
        M.A.repeat(M.A.sequence([M.A.rotateTo(0.04, 0.07), M.A.rotateTo(-0.04, 0.07)]), 4),
        M.A.rotateTo(0, 0.05)
      ]);
    }
  };

  function buildWalkways(scene) {
    var path = ParkDistrict.pathPoints(20);
    scene.town.addWalkway(path);
    var spurEnd = path.reduce(function (best, p) {
      return best === null || Math.abs(p.x - 2420) < Math.abs(best.x - 2420) ? p : best;
    }, null) || M.pt(2420, 184);
    scene.town.addWalkway([M.pt(2420, M.WorldLayout.sidewalkBottomY), M.pt(2420, 280), spurEnd]);
  }

  function buildFurniture(scene) {
    var benches = [
      [M.pt(2160, 238), 1], [M.pt(2990, 222), -1], [M.pt(1880, 112), 1],
      [M.pt(3200, 104), -1]
    ];
    benches.forEach(function (bench) {
      var position = bench[0], facing = bench[1];
      scene.addThing('bench', M.ParkArt.bench(), position, function () {
        return M.A.sequence([scene.sound('door'), ParkDistrict.wobble(), M.A.wait(0.4)]);
      }, { z: M.WorldLayout.zPosition(position.y + 8) });
      scene.addSpot(
        M.pt(position.x, position.y - 2), 'sit',
        new M.Spot.Options({ capacity: 2, opens: 7, closes: 21, facing: facing }));
    });
    [M.pt(1960, 134), M.pt(2560, 136), M.pt(3135, 130)].forEach(function (position) {
      var bin = M.ParkArt.trashBin();
      var lid = M.ParkArt.binLid();
      lid.position = M.pt(0, 25);
      bin.addChild(lid);
      scene.addThing('trashBin', bin, position, function () {
        lid.run(M.A.sequence([
          M.A.moveBy(0, 14, 0.15), M.A.rotateBy(Math.PI * 2, 0.3),
          M.A.moveBy(0, -14, 0.15)
        ]));
        return M.A.sequence([scene.sound('clunk'), M.A.wait(0.6)]);
      });
    });
    [1610, 2235, 2770, 3060].forEach(function (x) {
      addLamp(scene, M.pt(x, M.WorldLayout.parkPathPoint(ParkDistrict.t(x)).y - 26));
    });
    var fountain = M.ParkArt.fountain();
    var fountainBase = M.pt(2490, 226);
    scene.addThing('fountain', fountain, fountainBase, function () {
      scene.effects.spray(M.add(fountainBase, M.pt(9, 46)), M.add(fountainBase, M.pt(40, 12)), 1.2);
      scene.effects.bubbles(M.add(fountainBase, M.pt(0, 42)), { count: 6 });
      return M.A.sequence([scene.sound('splash'), M.A.wait(1.4)]);
    });
    scene.addSpot(M.add(fountainBase, M.pt(-22, 2)), 'chat', new M.Spot.Options({ capacity: 1, facing: 1 }));
    [0.32, 0.86].forEach(function (t) {
      scene.addSpot(M.WorldLayout.parkPathPoint(t), 'stroll', new M.Spot.Options({ capacity: 2, opens: 8, closes: 20 }));
    });
  }

  function addLamp(scene, position) {
    scene.addLamp(M.ParkArt.lampPost(), M.Effects.halo(32), M.pt(0, 91), position);
  }

  function buildTrees(scene) {
    var trees = [
      [M.pt(1530, 24), 0], [M.pt(2300, 252), 1], [M.pt(2600, 268), 0],
      [M.pt(3120, 250), 1], [M.pt(3330, 20), 0], [M.pt(1515, 250), 1]
    ];
    trees.forEach(function (tree) {
      scene.addThing('tree', M.ParkArt.tree(tree[1]), tree[0], function (thing) {
        M.ParkLife.flutterLeaves(scene, M.add(thing.worldPosition, M.pt(0, 110)));
        return M.A.sequence([scene.sound('tweet'), ParkDistrict.shake(), M.A.wait(0.6)]);
      }, { hitPadding: 4 });
    });
  }

  function buildFlowers(scene) {
    var beds = [M.pt(2066, 300), M.pt(2880, 296), M.pt(3330, 300), M.pt(1700, 128)];
    beds.forEach(function (position, index) {
      scene.addThing('flowers', M.ParkArt.flowerBed(index), position, function (thing) {
        M.ParkLife.releaseButterfly(scene, M.add(thing.worldPosition, M.pt(0, 24)));
        return M.A.sequence([
          scene.sound('magic'), M.A.scaleYTo(1.15, 0.15),
          M.A.scaleYTo(1, 0.2),
          M.A.wait(0.6)
        ]);
      });
    });
    var can = M.ParkArt.wateringCan();
    scene.add(can, M.pt(2126, 292));
    scene.addSpot(
      M.pt(2100, 290), 'work', new M.Spot.Options({ opens: 8, closes: 18, roles: ['gardener'], facing: -1 }));
  }

  M.ParkDistrict = ParkDistrict;
})(globalThis.M);
