// CityStreet.swift
(function (M) {
  'use strict';
  var P = M.Palette;

  /**
   * Street life of the city block below the road: footpaths, lamps, parked cars, bicycles, bins,
   * trees, flower planters and a bench.
   */
  var CityStreet = {
    pathY: 135,
    /** In front of the apartment blocks, which stand at y 20. */
    frontY: 10,

    build: function (scene) {
      walkways(scene.town);
      parking(scene);
      [3450, 3750, 4070, 4590, 4848, 5110, 5334].forEach(function (x) { lamp(scene, M.pt(x, CityStreet.pathY + 8)); });
      [4675, 4717, 4759].forEach(function (x, index) {
        bicycle(scene, x, [P.red, P.teal, P.yellow][index]);
      });
      scene.add(M.CityArt.bikeRack(), M.pt(4718, 48));
      [M.pt(4830, 60), M.pt(5090, 60), M.pt(3440, 152), M.pt(4390, 332)].forEach(function (point) { bin(scene, point); });
      [4600, 4880, 5150, 5300].forEach(function (x, index) {
        tree(scene, M.pt(x, 22), index);
      });
      [M.pt(4950, 40), M.pt(5225, 40), M.pt(4300, 250), M.pt(3760, 100)].forEach(function (point) {
        planter(scene, point);
      });
      tree(scene, M.pt(4355, 200), 2);
      bench(scene, M.pt(5030, 56));
    }
  };

  /**
   * The footpath runs behind the street furniture and dips in front of each apartment block, where
   * the doors open onto it; walking behind a block would hide people inside it.
   */
  function walkways(town) {
    var pathY = CityStreet.pathY, frontY = CityStreet.frontY;
    var bottom = M.WorldLayout.sidewalkBottomY;
    var path = [];
    var x = 3430;
    var blocks = M.CityBuildings.apartmentSpans.slice().sort(function (a, b) { return a.lowerBound - b.lowerBound; });
    blocks.forEach(function (block) {
      while (x < block.lowerBound) {
        path.push(M.pt(x, pathY));
        x += 40;
      }
      path.push(
        M.pt(block.lowerBound, pathY), M.pt(block.lowerBound, frontY),
        M.pt(block.upperBound, frontY), M.pt(block.upperBound, pathY));
      while (x <= block.upperBound) x += 40;
    });
    while (x <= 5570) {
      path.push(M.pt(x, pathY));
      x += 40;
    }
    town.addBranch(path);
    [[3390, 3430], [4350, 4350], [4610, 4610], [5310, 5310]].forEach(function (w) {
      town.addWalkway([M.pt(w[0], bottom), M.pt(w[1], pathY)]);
    });
  }

  function parking(scene) {
    scene.add(M.CityArt.parkingLot(560), M.pt(3460, 28), { z: M.WorldLayout.Layer.groundDetail });
    [[3514, P.red], [3606, P.teal], [3790, P.yellow], [3974, P.white]].forEach(function (c) {
      M.CityBuildings.parkedCar(scene, c[1], M.pt(c[0], 40), { hearts: true });
    });
  }

  function lamp(scene, point) {
    scene.addLamp(M.CityArt.lampPost(), M.Effects.halo(48), M.pt(0, 96), point);
  }

  function bicycle(scene, x, color) {
    var bike = null;
    var thing = scene.addThing('bicycle', M.CityArt.bicycle(color), M.pt(x, 46), function () {
      // A nudge rolls it a little way on its wheels.
      if (bike) bike.body.push({ dx: 600, dy: 0 });
      return M.A.sequence([scene.sound('bicycleBell'), M.A.wait(0.8)]);
    }, { hitPadding: 4 });
    bike = scene.addFreeVehicle(
      'bicycle', thing,
      new M.FreeVehicle.Spec(M.size(40, 8), 15, ['grass', 'paving', 'road', 'sand', 'dirt']));
  }

  function bin(scene, point) {
    var node = M.CityArt.trashBin();
    var lid = M.CityArt.binLid();
    lid.position = M.pt(-13, 23);
    lid.zPosition = 0.2;
    node.addChild(lid);
    var cat = M.CityArt.cat();
    cat.position = M.pt(0, 6);
    cat.zPosition = -0.1;
    cat.alpha = 0;
    node.addChild(cat);
    scene.addThing('trashBin', node, point, function () {
      lid.run(M.A.sequence([
        M.A.rotateTo(1.2, 0.15), M.A.wait(1.6), M.A.rotateTo(0, 0.15)
      ]));
      cat.run(M.A.sequence([
        M.A.wait(0.15), M.A.fadeIn(0.05), M.A.moveBy(0, 16, 0.25),
        M.A.wait(1),
        M.A.moveBy(0, -16, 0.2), M.A.fadeOut(0.05)
      ]));
      return M.A.sequence([
        scene.sound('pop'), M.A.wait(0.4),
        scene.sound('meow'), M.A.wait(1.4)
      ]);
    }, { hitPadding: 8 });
  }

  /** A tap shakes it and leaves flutter down. */
  function tree(scene, point, variant) {
    var node = M.CityArt.tree(variant);
    node.run(M.A.repeatForever(M.A.sequence([M.A.rotateTo(0.025, 1.8), M.A.rotateTo(-0.025, 1.8)])));
    scene.addThing('tree', node, point, function (thing) {
      var ground = thing.worldPosition;
      scene.effects.crumbs(
        M.add(ground, M.pt(0, 60)), P.green, ground.y, M.Effects.Bits({ count: 8, spread: 30, drag: 3 }));
      return M.A.sequence([
        scene.sound('tweet'),
        M.A.sequence([
          M.A.rotateTo(0.12, 0.1), M.A.rotateTo(-0.12, 0.15),
          M.A.rotateTo(0, 0.1)
        ]),
        M.A.wait(0.8)
      ]);
    }, { hitPadding: 4 });
  }

  function planter(scene, point) {
    scene.addThing('flowers', M.CityArt.planter(), point, function (thing) {
      scene.effects.hearts(M.add(thing.worldPosition, M.pt(0, 26)));
      return M.A.sequence([
        scene.sound('magic'), M.A.scaleTo(1.15, 0.15),
        M.A.scaleTo(1, 0.2), M.A.wait(0.5)
      ]);
    }, { hitPadding: 6 });
  }

  function bench(scene, point) {
    scene.addThing('bench', M.CityArt.bench(), point, function () {
      return M.A.sequence([
        scene.sound('clunk'), M.A.moveBy(0, 4, 0.1),
        M.A.moveBy(0, -4, 0.1), M.A.wait(0.4)
      ]);
    }, { hitPadding: 6 });
    scene.addSpot(M.add(point, M.pt(-10, -4)), 'sit', new M.Spot.Options({ opens: 7, closes: 21 }));
    scene.addSpot(M.add(point, M.pt(12, -4)), 'sit', new M.Spot.Options({ opens: 7, closes: 21, facing: -1 }));
  }

  M.CityStreet = CityStreet;
})(globalThis.M);
