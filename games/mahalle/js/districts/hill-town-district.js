// HillTownDistrict.swift
(function (M) {
  'use strict';

  /**
   * The green hill above the main road: rows of houses whose windows light up in the evening, lanes
   * up the hill, the shop row along the top sidewalk and the farm on the hilltop.
   */
  var HillTownDistrict = {
    shopBase: 498,
    laneA: 640,
    laneB: 715,
    alleys: [1950, 2910],
    rowA: [2030, 2150, 2270, 2390, 2510, 2630, 2750, 2850, 3000, 3120, 3240, 3345],
    rowB: [2090, 2210, 2330, 2450, 2570, 2690],

    build: function (scene) {
      buildLanes(scene.town);
      var random = new M.SeededRandom(314);
      HillTownDistrict.rowB.forEach(function (x) { addHouse(scene, x, HillTownDistrict.laneB, random); });
      HillTownDistrict.rowA.forEach(function (x) { addHouse(scene, x, HillTownDistrict.laneA, random); });
      M.HillTownShops.build(scene);
      M.HillTownNature.build(scene);
    }
  };

  /**
   * Two alleys climb from the top sidewalk to a lane along the first row of houses; a second
   * lane above it reaches the upper row.
   */
  function buildLanes(town) {
    var D = HillTownDistrict;
    var seen = {};
    var rowAStops = D.rowA.concat(D.alleys, [D.rowB[0]])
      .filter(function (x) { if (seen[x]) return false; seen[x] = true; return true; })
      .sort(function (a, b) { return a - b; });
    var lane = rowAStops.map(function (x) { return M.pt(x, D.laneA); });
    town.addBranch([M.pt(D.alleys[0], M.WorldLayout.sidewalkTopY)].concat(lane));
    town.addWalkway([M.pt(D.alleys[1], M.WorldLayout.sidewalkTopY), M.pt(D.alleys[1], D.laneA)]);
    town.addBranch([M.pt(D.rowB[0], D.laneA)].concat(D.rowB.map(function (x) { return M.pt(x, D.laneB); })));
  }

  function addHouse(scene, x, base, random) {
    var house = M.BuildingArt.House.random(random);
    var sprite = new M.Sprite(M.BuildingArt.house(house), house.size);
    sprite.anchorPoint = M.pt(0.5, 0);
    var origin = M.pt(x - house.size.width / 2, base);
    var door = house.door.offsetBy(origin.x, origin.y);
    var depth = M.WorldLayout.zPosition(base + 4);
    scene.addThing('house', sprite, M.pt(x, base), function () {
      var open = M.BuildingArt.openDoor();
      open.position = M.pt(house.door.minX - house.size.width / 2, house.door.minY);
      open.zPosition = 0.1;
      return M.A.sequence([
        M.A.run(function () { sprite.addChild(open); }), scene.sound('door'),
        // In front of the open door (z 0.1 on the house).
        M.A.run(function () { scene.effects.peek(door, depth + 0.1); }),
        M.A.wait(0.4),
        scene.sound('hello'),
        M.A.wait(1.6), M.A.run(function () { open.removeFromParent(); })
      ]);
    }, { z: depth });
    house.windows.forEach(function (window) {
      scene.addWindow(window.insetBy(1, 1).offsetBy(origin.x, origin.y), depth);
    });
    scene.chimneys.push(M.pt(origin.x + house.chimney.midX, origin.y + house.chimney.maxY));
    scene.addHome(M.pt(x, base));
  }

  M.HillTownDistrict = HillTownDistrict;
})(globalThis.M);
