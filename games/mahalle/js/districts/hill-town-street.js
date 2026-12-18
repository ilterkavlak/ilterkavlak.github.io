// HillTownStreet.swift
(function (M) {
  'use strict';

  /**
   * Street furniture in front of the shops: lamps, the fountain, the clock tower and a little
   * square with a bench and a cat.
   */
  var HillTownStreet = {
    lamps: [1648, 1962, 2244, 2432, 2786, 3258],

    build: function (scene) {
      HillTownStreet.lamps.forEach(function (x) { lamp(scene, x); });
      fountain(scene);
      clockTower(scene);
      square(scene);
    }
  };

  function lamp(scene, x) {
    scene.addLamp(
      M.BuildingArt.streetLamp(), M.Effects.halo(30), M.pt(0, 86),
      M.pt(x, M.WorldLayout.sidewalkTopY + 4));
  }

  function fountain(scene) {
    var node = M.BuildingArt.fountain();
    var jets = [0, 1, 2].map(function (i) {
      var jet = M.HillTownArt.waterJet();
      jet.position = M.pt((i - 1) * 9, 40);
      jet.zRotation = (1 - i) * 0.4;
      jet.zPosition = 0.1;
      jet.run(M.A.repeatForever(M.A.sequence([M.A.scaleYTo(0.8, 0.8 + i * 0.2), M.A.scaleYTo(1.05, 0.8)])));
      node.addChild(jet);
      return jet;
    });
    scene.addThing('fountain', node, M.pt(2392, M.HillTownDistrict.shopBase + 2), function (thing) {
      scene.effects.splash(M.add(thing.worldPosition, M.pt(0, 60)), { size: 1.2 });
      scene.effects.bubbles(M.add(thing.worldPosition, M.pt(0, 40)), { count: 6 });
      return M.A.sequence([
        scene.sound('splash'), M.A.run(function () { jets.forEach(function (jet) { jet.setScale(1.8); }); }),
        M.A.wait(1.2),
        M.A.run(function () { jets.forEach(function (jet) { jet.setScale(1); }); })
      ]);
    });
    scene.addSpot(
      M.pt(2392, M.WorldLayout.sidewalkTopY + 6), 'chat', new M.Spot.Options({ capacity: 3, opens: 8, closes: 21 }));
  }

  function clockTower(scene) {
    var tower = M.BuildingArt.clockTower();
    var hourHand = M.BuildingArt.clockHand(9, 2.6);
    var minuteHand = M.BuildingArt.clockHand(13, 1.8);
    [hourHand, minuteHand].forEach(function (hand) {
      hand.position = M.pt(0, 120);
      hand.zPosition = 0.1;
      tower.addChild(hand);
    });
    scene.addThing('clockTower', tower, M.pt(2962, M.HillTownDistrict.shopBase), function () {
      return M.A.sequence([
        scene.sound('chime'), M.A.wait(0.9), scene.sound('bell'),
        M.A.wait(1.2)
      ]);
    }, { z: M.HillTownShops.z });
    scene.onTick(function () {
      var hour = scene.town.clock.hour;
      hourHand.zRotation = -((hour % 12) / 12) * 2 * Math.PI;
      minuteHand.zRotation = -(hour - Math.floor(hour)) * 2 * Math.PI;
    });
  }

  function square(scene) {
    var base = M.HillTownDistrict.shopBase;
    scene.addThing('tree', M.HillTownArt.roundTree(1), M.pt(3268, base + 6), function (thing) {
      return M.HillTownNature.birdsFly(thing, scene);
    });
    scene.addThing('bench', M.HillTownArt.bench(), M.pt(3300, base - 6), function () {
      return M.A.sequence([
        scene.sound('tick'), M.A.moveBy(0, 3, 0.1), M.A.moveBy(0, -3, 0.1),
        M.A.wait(0.4)
      ]);
    });
    scene.addSpot(M.pt(3300, base - 8), 'sit', new M.Spot.Options({ capacity: 2, opens: 7, closes: 21 }));
    M.HillTownNature.catOnWall(scene, M.pt(3366, base + 2));
  }

  M.HillTownStreet = HillTownStreet;
})(globalThis.M);
