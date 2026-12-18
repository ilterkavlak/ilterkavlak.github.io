// Streets.swift
(function (M) {
  'use strict';

  var pt = M.pt;

  /**
   * The main road: sidewalks and crossings people walk on, traffic lights, everyday traffic and the
   * emergency services that answer calls from the town.
   */
  var Streets = {
    build: function (scene) {
      var W = M.WorldLayout;
      buildWalkways(scene.town);
      buildLights(scene);
      buildTraffic(scene);
      buildServices(scene);
      // Behind both lanes, so the traffic passes in front of the stone face into the dark arch, where
      // `VehicleNode` clips it.
      scene.add(M.CityArt.roadTunnel(), pt(W.roadStart, W.roadBottom - 4), { z: W.zPosition(W.roadTop + 8) });
    }
  };

  function buildWalkways(town) {
    var W = M.WorldLayout;
    var marks = [];
    for (var x = W.roadStart + 10; x <= W.size.width - 40; x += 160) marks.push(x);
    marks = marks.concat(W.crosswalks).sort(function (a, b) { return a - b; });
    town.addSeparateWalkway(
      [pt(900, W.sidewalkBottomY), pt(1200, W.sidewalkBottomY)]
        .concat(marks.map(function (m) { return pt(m, W.sidewalkBottomY); })));
    town.addSeparateWalkway(marks.map(function (m) { return pt(m, W.sidewalkTopY); }));
    W.crosswalks.forEach(function (cx) {
      town.addWalkway([pt(cx, W.sidewalkBottomY), pt(cx, W.sidewalkTopY)]);
    });
  }

  function buildLights(scene) {
    var W = M.WorldLayout, P = M.Palette;
    W.crosswalks.forEach(function (x, index) {
      scene.town.traffic.lights.push(new M.TrafficLight(x, { offset: index * 7 }));
      [[W.sidewalkTopY + 6, 1.0], [W.sidewalkBottomY - 12, -1.0]].forEach(function (pair) {
        var y = pair[0], side = pair[1];
        var pole = trafficLightArt();
        var lamps = [0, 1, 2].map(function (i) {
          var lamp = M.Effects.glow(5, [P.red, P.yellow, P.teal][i]);
          lamp.position = pt(0, 84 - i * 11);
          lamp.zPosition = 0.1;
          pole.addChild(lamp);
          return lamp;
        });
        var lightIndex = index;
        scene.addThing('trafficLight', pole, pt(x + 40 * side, y), function () {
          scene.town.traffic.lights[lightIndex].skip();
          return M.A.sequence([scene.sound('beep'), M.A.wait(0.5)]);
        }, { hitPadding: 10 });
        scene.onTick(function () {
          var signal = scene.town.traffic.lights[lightIndex].signal;
          lamps[0].alpha = signal === 'red' ? 1 : 0.15;
          lamps[1].alpha = signal === 'yellow' ? 1 : 0.15;
          lamps[2].alpha = signal === 'green' ? 1 : 0.15;
        });
      });
    });
  }

  function trafficLightArt() {
    var P = M.Palette;
    return M.TextureCache.sprite('traffic-light', M.size(20, 92), function (p) {
      p.rect(M.rect(8, 0, 4, 60), P.darkGrey, { width: 1.2 });
      p.rect(M.rect(2, 56, 16, 34), P.outline, { radius: 4, width: 0 });
    });
  }

  function buildTraffic(scene) {
    var W = M.WorldLayout, P = M.Palette, V = M.VehicleArt;
    var random = new M.SeededRandom(41);
    var id = 100;
    function next() {
      id += 1;
      return id;
    }
    var road = W.size.width - W.roadStart;
    for (var i = 0; i < 4; i++) {
      var color = P.cars[i % P.cars.length];
      var art = V.car(color);
      var direction = i % 2 === 0 ? 1 : -1;
      var car = new M.VehicleAgent(
        next(), 'car', W.roadStart + (i + 0.5) * road / 4, direction, art.length, random.double(68, 98));
      scene.addVehicle(car, art.node, function (thing) {
        scene.effects.hearts(M.add(thing.worldPosition, pt(0, 40)));
        return M.A.sequence([
          scene.sound('horn'), M.A.moveBy(0, 8, 0.15),
          M.A.moveBy(0, -8, 0.15), M.A.wait(0.6)
        ]);
      }, { wheels: art.wheels });
    }
    var taxiArt = V.car(P.yellow, { taxi: true });
    var taxi = new M.VehicleAgent(next(), 'taxi', 2900, 1, taxiArt.length, 90);
    scene.addVehicle(taxi, taxiArt.node, function () {
      return M.A.sequence([scene.sound('honkHonk'), M.A.wait(0.8)]);
    }, { wheels: taxiArt.wheels });
    var busArt = V.bus();
    var bus = new M.VehicleAgent(next(), 'bus', 1800, 1, busArt.length, 64, { regularStops: [W.busHaltX] });
    scene.addVehicle(bus, busArt.node, function () {
      return M.A.sequence([scene.sound('horn'), M.A.wait(1)]);
    }, { wheels: busArt.wheels });
    var scooterArt = V.scooter();
    var scooter = new M.VehicleAgent(next(), 'scooter', 4200, 1, scooterArt.length, 52);
    scene.addVehicle(scooter, scooterArt.node, function () {
      return M.A.sequence([scene.sound('bicycleBell'), M.A.wait(0.8)]);
    }, { wheels: scooterArt.wheels });
    var garbageArt = V.garbageTruck();
    var garbage = new M.VehicleAgent(
      next(), 'garbageTruck', 4400, -1, garbageArt.length, 45, { regularStops: [2000, 3300, 5000] });
    scene.addVehicle(garbage, garbageArt.node, function () {
      return M.A.sequence([scene.sound('crunch'), scene.sound('beep'), M.A.wait(1)]);
    }, { wheels: garbageArt.wheels });
    var vanArt = V.iceCreamVan();
    var van = new M.VehicleAgent(next(), 'iceCreamVan', 2200, 1, vanArt.length, 41, { regularStops: [2000, 3200] });
    scene.addVehicle(van, vanArt.node, function (thing) {
      scene.callChildren(pt(thing.worldPosition.x, W.sidewalkBottomY - 10));
      return M.A.sequence([scene.sound('jingle'), M.A.wait(2)]);
    }, { wheels: vanArt.wheels });
  }

  // Emergency services

  function buildServices(scene) {
    var W = M.WorldLayout, V = M.VehicleArt;
    var truckArt = V.fireTruck();
    var truck = new M.VehicleAgent(
      1, 'fireTruck', W.fireStationX, 1, truckArt.length, 120, { parked: true, parkedY: W.parkedAboveY });
    scene.addVehicle(truck, truckArt.node, function () {
      scene.callFireTruck();
      return M.A.sequence([scene.sound('siren'), M.A.wait(3)]);
    }, { wheels: truckArt.wheels });
    var ambulanceArt = V.ambulance();
    var ambulance = new M.VehicleAgent(
      2, 'ambulance', W.hospitalX, -1, ambulanceArt.length, 120, { parked: true, parkedY: W.parkedBelowY });
    scene.addVehicle(ambulance, ambulanceArt.node, function () {
      scene.callAmbulance();
      return M.A.sequence([scene.sound('ambulance'), M.A.wait(3)]);
    }, { wheels: ambulanceArt.wheels });
    var policeArt = V.policeCar();
    var police = new M.VehicleAgent(
      3, 'policeCar', W.policeStationX, 1, policeArt.length, 105, { parked: true, parkedY: W.parkedBelowY });
    scene.addVehicle(police, policeArt.node, function () {
      scene.callPolice();
      return M.A.sequence([scene.sound('siren'), M.A.wait(3)]);
    }, { wheels: policeArt.wheels });

    scene.onArrival('fire', function (vehicle) {
      scene.sprayFire(pt(vehicle.x, vehicle.y + 60), 5);
    });
    scene.onArrival('honk', function () { scene.play('honkHonk'); });
    scene.onArrival('patient', function (vehicle) {
      scene.effects.hearts(pt(vehicle.x, vehicle.y + 70));
    });
  }

  M.Streets = Streets;
})(globalThis.M);
