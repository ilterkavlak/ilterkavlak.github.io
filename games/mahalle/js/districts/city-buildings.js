// CityBuildings.swift
(function (M) {
  'use strict';
  var P = M.Palette;

  var apartments = [
    [4160, new M.CityArt.Apartment(6, 3, P.cream, P.orange), 'a'],
    [4490, new M.CityArt.Apartment(5, 3, P.rgb(0xD8ECFF), P.blue), 'b'],
    [5450, new M.CityArt.Apartment(6, 4, P.rgb(0xE6F5D7), P.teal), 'c']
  ];

  /**
   * The city block's buildings below the main road: police, hospital, garage, car wash, charging
   * station, bus stop and the apartment blocks people live in.
   */
  var CityBuildings = {
    parkedCar: parkedCar,
    backRowY: 150,

    build: function (scene) {
      policeStation(scene);
      hospital(scene);
      busStop(scene);
      garage(scene);
      carWash(scene);
      chargingStation(scene);
      apartments.forEach(function (a) { apartment(scene, a[0], 20, a[1], a[2]); });
      apartment(scene, 4330, 556, new M.CityArt.Apartment(4, 4, P.rgb(0xFCE1E4), P.purple), 'hill');
    },

    /** The x ranges the front apartment blocks cover, with a little room either side ({lowerBound, upperBound}). */
    get apartmentSpans() {
      return apartments.map(function (a) {
        var x = a[0], style = a[1];
        return { lowerBound: x - style.size.width / 2 - 15, upperBound: x + style.size.width / 2 + 15 };
      });
    },

    /** Places a building sprite on its ground line and returns its bottom-left corner. */
    place: function (scene, kind, sprite, x, y, action) {
      scene.addThing(kind, sprite, M.pt(x, y), action, { hitPadding: 4 });
      return M.pt(x - sprite.size.width / 2, y);
    }
  };

  function wobble() {
    return M.A.sequence([
      M.A.scaleYTo(1.04, 0.12), M.A.scaleYTo(0.98, 0.12), M.A.scaleYTo(1, 0.12)
    ]);
  }

  function policeStation(scene) {
    var backRowY = CityBuildings.backRowY;
    var x = M.WorldLayout.policeStationX + 20;
    var beacon = M.Effects.glow(7, P.blue);
    var origin = CityBuildings.place(scene, 'policeStation', M.CityArt.policeStation(), x, backRowY, function () {
      scene.callPolice();
      var flash = M.A.sequence([M.A.fadeAlphaTo(1, 0.15), M.A.fadeAlphaTo(0.2, 0.15)]);
      beacon.run(M.A.sequence([M.A.repeat(flash, 8), M.A.fadeOut(0.1)]));
      return M.A.sequence([scene.sound('siren'), wobble(), M.A.wait(2.4)]);
    });
    beacon.alpha = 0;
    beacon.position = M.pt(x, backRowY + 163);
    beacon.zPosition = M.WorldLayout.zPosition(backRowY) + M.WorldLayout.lightLift;
    scene.addChild(beacon);
    M.CityArt.policeWindows.forEach(function (window) {
      scene.addWindow(window.offsetBy(origin.x, origin.y), M.WorldLayout.zPosition(backRowY));
    });
    parkingBay(scene, M.WorldLayout.policeStationX);
    scene.addSpot(
      M.pt(x - 34, backRowY - 6), 'work',
      new M.Spot.Options({ capacity: 2, opens: 6, closes: 22, roles: ['policeOfficer'] }));
  }

  function hospital(scene) {
    var backRowY = CityBuildings.backRowY;
    var x = M.WorldLayout.hospitalX;
    var origin = CityBuildings.place(scene, 'hospital', M.CityArt.hospital(), x, backRowY, function (thing) {
      scene.callAmbulance();
      scene.effects.hearts(M.add(thing.worldPosition, M.pt(0, 150)));
      return M.A.sequence([scene.sound('ambulance'), wobble(), M.A.wait(2.4)]);
    });
    M.CityArt.hospitalWindows.forEach(function (window) {
      scene.addWindow(window.offsetBy(origin.x, origin.y), M.WorldLayout.zPosition(backRowY));
    });
    parkingBay(scene, x);
    scene.addSpot(M.pt(x - 40, backRowY - 6), 'work', new M.Spot.Options({ opens: 6, closes: 22, roles: ['doctor'] }));
    scene.addSpot(M.pt(x + 40, backRowY - 6), 'work', new M.Spot.Options({ opens: 6, closes: 22, roles: ['nurse'] }));
    scene.addSpot(M.pt(x, backRowY + 2), 'shop', new M.Spot.Options({ capacity: 3, opens: 8, closes: 18 }));
  }

  function parkingBay(scene, x) {
    var bay = M.CityArt.parkingBay(140);
    scene.add(bay, M.pt(x - 70, M.WorldLayout.parkedBelowY - 6), { z: M.WorldLayout.Layer.groundDetail });
  }

  function busStop(scene) {
    var x = M.WorldLayout.busStopX;
    var shelter = M.CityArt.busShelter();
    CityBuildings.place(scene, 'busStop', shelter, x + 15, 330, function () {
      return M.A.sequence([
        scene.sound('ding'),
        M.A.sequence([
          M.A.rotateTo(0.04, 0.1), M.A.rotateTo(-0.04, 0.1),
          M.A.rotateTo(0, 0.1)
        ]),
        M.A.wait(0.8)
      ]);
    });
    // At the curb past the shelter (which stands nearer the viewer and would hide them), by the bus
    // door, so boarding is a few steps without stepping onto the road.
    [14, 38, 62].forEach(function (dx) {
      scene.addSpot(
        M.pt(M.WorldLayout.busHaltX + dx, M.WorldLayout.sidewalkBottomY - 6), 'waitBus',
        new M.Spot.Options({ opens: 6, closes: 21, facing: -1 }));
    });
  }

  function garage(scene) {
    var backRowY = CityBuildings.backRowY;
    var x = 4720;
    // A car with a wobbly wheel, waiting for the spanner.
    parkedCar(scene, P.orange, M.pt(x - 90, backRowY - 75));
    var car = M.VehicleArt.car(P.purple);
    var lift = new M.Node();
    var platform = M.CityArt.liftPlatform();
    lift.addChild(platform);
    car.node.position = M.pt(0, 7);
    lift.addChild(car.node);
    lift.position = M.pt(x - 13, backRowY + 4);
    lift.zPosition = M.WorldLayout.zPosition(backRowY) + 0.5;
    CityBuildings.place(scene, 'garage', M.CityArt.garage(), x, backRowY, function () {
      lift.run(M.A.sequence([
        M.A.moveBy(0, 44, 1.2), M.A.wait(1.6), M.A.moveBy(0, -44, 1.2)
      ]));
      return M.A.sequence([
        scene.sound('up'), M.A.wait(1.2),
        scene.sound('hammer'), M.A.wait(1.6),
        scene.sound('down'), M.A.wait(1.2)
      ]);
    });
    scene.addChild(lift);
    scene.addSpot(
      M.pt(x + 70, backRowY - 6), 'work',
      new M.Spot.Options({ opens: 8, closes: 19, roles: ['mechanic'], facing: -1 }));
  }

  function carWash(scene) {
    var backRowY = CityBuildings.backRowY;
    var x = 4980;
    // A car waiting in front to be washed.
    parkedCar(scene, P.red, M.pt(x, backRowY - 75));
    var brushes = [[x - 62, P.blue], [x + 62, P.pink]].map(function (b) {
      var brush = M.CityArt.brush(b[1]);
      brush.position = M.pt(b[0], backRowY + 34);
      brush.zPosition = M.WorldLayout.zPosition(backRowY) + 0.6;
      scene.addChild(brush);
      return brush;
    });
    CityBuildings.place(scene, 'carWash', M.CityArt.carWash(), x, backRowY, function (thing) {
      brushes.forEach(function (brush) { brush.run(M.A.repeat(M.A.rotateBy(-Math.PI, 0.15), 14)); });
      scene.effects.bubbles(M.add(thing.worldPosition, M.pt(0, 40)), { count: 18 });
      return M.A.sequence([scene.sound('bubbles'), M.A.wait(2.2)]);
    });
    scene.addSpot(
      M.pt(x + 90, backRowY - 6), 'work',
      new M.Spot.Options({ opens: 8, closes: 19, roles: ['mechanic'], facing: -1 }));
  }

  /** A parked car; a tap bounces it on its springs (with hearts, for the cars in the car park). */
  function parkedCar(scene, color, point, o) {
    var car = M.VehicleArt.car(color);
    var parked = null;
    var thing = scene.addThing('car', car.node, point, function (thing) {
      if (o && o.hearts) scene.effects.hearts(M.add(thing.worldPosition, M.pt(0, 44)));
      if (parked) parked.body.verticalSpeed = 70;
      return M.A.sequence([scene.sound('honkHonk'), M.A.wait(0.8)]);
    }, { hitPadding: 6 });
    parked = scene.addFreeVehicle(
      'car', thing,
      new M.FreeVehicle.Spec(M.size(74, 18), 600, ['road', 'paving'], { bounds: M.WorldLayout.drivableRoad }),
      { wheels: car.wheels });
  }

  /** The station's bars stay dim: nobody plugs a car in. */
  function chargingStation(scene) {
    var backRowY = CityBuildings.backRowY;
    var x = 5225;
    parkedCar(scene, P.blue, M.pt(x - 40, backRowY - 75));
    for (var i = 0; i < 4; i++) {
      var bar = M.CityArt.batteryBar();
      bar.position = M.pt(x + 51, backRowY + 33 + i * 4.5);
      bar.zPosition = M.WorldLayout.zPosition(backRowY) + 0.6;
      bar.alpha = 0.15;
      scene.addChild(bar);
    }
    CityBuildings.place(scene, 'chargingStation', M.CityArt.chargingStation(), x, backRowY, function () {
      return M.A.sequence([scene.sound('ding'), M.A.wait(0.4)]);
    });
    scene.addSpot(M.pt(x - 90, backRowY - 6), 'chat', new M.Spot.Options({ opens: 7, closes: 21 }));
  }

  function apartment(scene, x, y, style, key) {
    var sprite = M.CityArt.apartment(style, key);
    var laundry = M.CityArt.laundry();
    var origin = CityBuildings.place(scene, 'apartment', sprite, x, y, function () {
      laundry.run(M.A.sequence([
        M.A.rotateTo(0.5, 0.2), M.A.rotateTo(-0.4, 0.3),
        M.A.rotateTo(0, 0.3)
      ]));
      var window = M.randomElement(style.windows);
      if (window) {
        scene.effects.peek(window.offsetBy(x - sprite.size.width / 2, y), M.WorldLayout.zPosition(y));
      }
      return M.A.sequence([
        scene.sound('door'), scene.sound('hello'),
        M.A.wait(1.4)
      ]);
    });
    style.windows.forEach(function (window) {
      scene.addWindow(window.offsetBy(origin.x, origin.y), M.WorldLayout.zPosition(y));
    });
    laundry.position = M.pt(
      origin.x + sprite.size.width - 14, origin.y + M.CityArt.Apartment.floorHeight * 2 + 46);
    laundry.zPosition = M.WorldLayout.zPosition(y) + 0.5;
    laundry.run(M.A.repeatForever(M.A.sequence([M.A.rotateTo(0.12, 1.4), M.A.rotateTo(-0.12, 1.4)])));
    scene.addChild(laundry);
    scene.addHome(M.pt(origin.x + style.doorCenterX, y), { capacity: style.columns * 2 });
  }

  M.CityBuildings = CityBuildings;
})(globalThis.M);
