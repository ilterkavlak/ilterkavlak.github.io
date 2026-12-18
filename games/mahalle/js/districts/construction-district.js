// ConstructionDistrict.swift
(function (M) {
  'use strict';
  var P = M.Palette;

  /**
   * The ŞANTİYE: a tower crane stacking coloured floors onto a new building, machines at work,
   * builders, and a floodlight that keeps the site lit at night.
   */
  var ConstructionDistrict = {
    buildingOrigin: M.pt(5040, 612),
    craneBase: M.pt(5440, 600),
    craneHeight: 470,
    maxFloors: 5,

    build: function (scene) {
      var building = addBuilding(scene);
      addCrane(scene, building);
      addCabin(scene, M.pt(5330, 640));
      addFloodlight(scene, M.pt(4560, 566));
      addCones(scene);
      M.ConstructionMachines.build(scene);
      scene.addSpot(
        M.pt(5000, 596), 'work', new M.Spot.Options({ capacity: 3, opens: 7, closes: 18, roles: ['builder'] }));
      scene.addSpot(
        M.pt(4800, 566), 'work',
        new M.Spot.Options({ capacity: 2, opens: 7, closes: 18, roles: ['builder'], facing: -1 }));
      scene.addSpot(
        M.pt(5420, 598), 'work',
        new M.Spot.Options({ capacity: 2, opens: 8, closes: 17, roles: ['builder'], facing: -1 }));
    }
  };

  // MARK: Building

  /** The building under construction: the crane adds floors; after the flag it starts again. */
  function Building() {
    this.node = new M.Node();
    this.flag = M.ConstructionArt.flag();
    this.floors = [];
  }
  Building.prototype = {
    get top() { return this.floors.length * M.ConstructionArt.floorSize.height + 12; },
    get isFinished() { return this.floors.length >= ConstructionDistrict.maxFloors; },

    addFloor: function () {
      var colors = M.ConstructionArt.floorColors;
      var floor = M.ConstructionArt.floor(colors[this.floors.length % colors.length]);
      floor.position = M.pt(90, this.top);
      this.node.addChild(floor);
      this.floors.push(floor);
      return floor;
    }
  };
  ConstructionDistrict.Building = Building;

  function addBuilding(scene) {
    var building = new Building();
    var foundation = M.ConstructionArt.foundation();
    foundation.position = M.pt(90, 0);
    building.node.addChild(foundation);
    var scaffold = M.ConstructionArt.scaffold(ConstructionDistrict.maxFloors);
    scaffold.position = M.pt(90, 0);
    scaffold.zPosition = 1;
    building.node.addChild(scaffold);
    building.flag.alpha = 0;
    building.node.addChild(building.flag);
    for (var i = 0; i < 2; i++) building.addFloor();
    scene.addThing('building', building.node, ConstructionDistrict.buildingOrigin, function () {
      scaffold.run(M.A.sequence([M.A.moveBy(0, 3, 0.1), M.A.moveBy(0, -3, 0.1)]));
      return M.A.sequence([scene.sound('hammer'), M.A.wait(1.3)]);
    });
    return building;
  }

  // MARK: Crane

  /** Moving parts of the crane's hoist. */
  function Hoist(trolley, cable, hook) {
    this.trolley = trolley;
    this.cable = cable;
    this.hook = hook;
    /** Where along the jib the trolley is driving to. */
    this.target = Hoist.restX;
    this.speed = 0;
  }
  Hoist.restX = -90;
  Hoist.restDrop = 140;
  Hoist.topSpeed = 200;
  Hoist.acceleration = 200;
  Hoist.prototype = {
    /** Drives the trolley toward `target`: speeding up, then braking to stop on it. */
    step: function (seconds) {
      var dt = seconds;
      var trolley = this.trolley;
      var gap = this.target - trolley.position.x;
      if (Math.abs(gap) < 0.5 && Math.abs(this.speed) < 4) {
        trolley.position = M.pt(this.target, trolley.position.y);
        this.speed = 0;
        return;
      }
      var wanted = (gap < 0 ? -1 : 1) * Math.min(Hoist.topSpeed, Math.sqrt(2 * Hoist.acceleration * Math.abs(gap)));
      this.speed += Math.max(-Hoist.acceleration * dt, Math.min(Hoist.acceleration * dt, wanted - this.speed));
      trolley.position = M.pt(trolley.position.x + this.speed * dt, trolley.position.y);
    },

    setDrop: function (drop) {
      this.cable.size = M.size(this.cable.size.width, drop);
      this.hook.position = M.pt(0, -drop);
    },

    lower: function (start, end, duration) {
      var self = this;
      return M.A.custom(duration, function (node, elapsed) {
        self.setDrop(start + (end - start) * elapsed / duration);
      });
    }
  };

  function addCrane(scene, building) {
    var craneBase = ConstructionDistrict.craneBase, craneHeight = ConstructionDistrict.craneHeight;
    var crane = new M.Node();
    crane.addChild(M.ConstructionArt.mast(craneHeight));
    var jib = M.ConstructionArt.jib(560, 140);
    jib.position = M.pt(0, craneHeight);
    crane.addChild(jib);

    var warning = M.ConstructionArt.warningLight();
    warning.run(M.A.repeatForever(M.A.sequence([M.A.fadeAlphaTo(0.2, 0.6), M.A.fadeAlphaTo(1, 0.6)])));
    var beacon = new M.Node();
    beacon.addChild(warning);
    scene.addLight(
      beacon, M.pt(craneBase.x, craneBase.y + craneHeight + 26),
      M.WorldLayout.zPosition(560), function () {
        return scene.town.clock.daylight < 0.6;
      });

    var hoist = new Hoist(
      M.ConstructionArt.trolley(),
      M.Sprite.color(P.outline, M.size(2, 1)),
      M.ConstructionArt.hook());
    hoist.trolley.position = M.pt(Hoist.restX, craneHeight - 1);
    hoist.cable.anchorPoint = M.pt(0.5, 1);
    // The cable and hook hang from the trolley as a pendulum: they lag and sway when it sets off or stops.
    var hanging = new M.Node();
    hanging.addChild(hoist.cable);
    hanging.addChild(hoist.hook);
    hoist.trolley.addChild(hanging);
    crane.addChild(hoist.trolley);
    hoist.setDrop(Hoist.restDrop);
    var sway = new M.Pendulum(Hoist.restDrop, { damping: 0.35 });
    scene.onTick(function (dt) {
      var before = hoist.speed;
      hoist.step(dt);
      var acceleration = (hoist.speed - before) / dt;
      sway.length = Math.max(20, hoist.cable.size.height);
      sway.advance(dt, { pivotAcceleration: acceleration });
      hanging.zRotation = sway.angle;
    });

    scene.addThing('crane', crane, craneBase, function () {
      return building.isFinished ? clear(building, scene) : deliverFloor(scene, building, hoist);
    }, { z: M.WorldLayout.zPosition(560) });
  }

  function clear(building, scene) {
    return M.A.sequence([
      M.A.run(function () {
        building.flag.run(M.A.fadeOut(0.4));
        building.floors.slice(2).forEach(function (floor) {
          floor.run(M.A.sequence([M.A.fadeOut(0.6), M.A.removeFromParent()]));
        });
        building.floors.splice(2);
      }),
      scene.sound('down'), M.A.wait(1)
    ]);
  }

  /** One trip: a floor appears on the hook, rides over the building, and is set on top. */
  function deliverFloor(scene, building, hoist) {
    var D = ConstructionDistrict;
    var colors = M.ConstructionArt.floorColors;
    var block = M.ConstructionArt.floor(colors[building.floors.length % colors.length]);
    block.anchorPoint = M.pt(0.5, 1);
    block.position = M.pt(0, -24);
    block.alpha = 0;
    hoist.hook.addChild(block);
    var hookToBlockBottom = 24 + M.ConstructionArt.floorSize.height;
    var landing = D.craneBase.y + D.craneHeight - 1 - hookToBlockBottom - D.buildingOrigin.y - building.top;
    var trolley = hoist.trolley;
    return M.A.sequence([
      scene.sound('up'),
      M.A.run(function () { block.run(M.A.fadeIn(0.3)); }),
      M.A.run(function () { hoist.target = D.buildingOrigin.x + 90 - D.craneBase.x; }), M.A.wait(2.3),
      M.A.run(function () { trolley.run(hoist.lower(Hoist.restDrop, landing, 1.2)); }),
      M.A.wait(1.25),
      M.A.run(function () {
        block.removeFromParent();
        building.addFloor().run(M.A.sequence([M.A.scaleTo(1.06, 0.08), M.A.scaleTo(1, 0.18)]));
        scene.play('clunk');
        if (building.isFinished) celebrate(building, scene);
      }),
      M.A.run(function () { trolley.run(hoist.lower(landing, Hoist.restDrop, 1)); }), M.A.wait(1),
      M.A.run(function () { hoist.target = Hoist.restX; }), M.A.wait(2.3)
    ]);
  }

  /** The flag goes up and hearts rise over the finished building. */
  function celebrate(building, scene) {
    building.flag.position = M.pt(90, building.top);
    building.flag.run(M.A.fadeIn(0.4));
    scene.effects.hearts(scene.convert(M.pt(90, building.top + 30), building.node));
    scene.play('sunrise');
  }

  // MARK: Site furniture

  function addCabin(scene, position) {
    var window = M.rect(position.x - 9, position.y + 22, 56, 26);
    var glow = M.Sprite.color(P.lamplight, window.insetBy(1, 1).size);
    glow.anchorPoint = M.pt(0, 0);
    var depth = M.WorldLayout.zPosition(position.y);
    scene.addLight(glow, window.insetBy(1, 1).origin, depth, function () {
      return scene.town.clock.daylight < 0.4;
    });
    scene.addThing('siteCabin', M.ConstructionArt.cabin(), position, function () {
      scene.effects.peek(window, depth);
      return M.A.sequence([scene.sound('door'), M.A.wait(1.8)]);
    });
  }

  function addFloodlight(scene, position) {
    var beam = M.ConstructionArt.lightCone(150);
    beam.zRotation = 0.35;
    var glow = new M.Node();
    glow.addChild(beam);
    scene.addLamp(M.ConstructionArt.floodlight(), glow, M.pt(0, 132), position);
  }

  function addCones(scene) {
    [4690, 4770, 5395, 5580].forEach(function (x) {
      // Light cones that get bumped along; a tap makes one hop.
      var cone = null;
      var thing = scene.addThing('trafficCone', M.ConstructionArt.cone(), M.pt(x, 545), function () {
        if (cone) cone.body.verticalSpeed = 120;
        return M.A.sequence([scene.sound('boing'), M.A.wait(0.8)]);
      });
      cone = scene.addFreeVehicle(
        'trafficCone', thing,
        new M.FreeVehicle.Spec(M.size(16, 6), 2, ['dirt', 'paving']));
      if (cone) cone.body.friction = 4;
    });
  }

  M.ConstructionDistrict = ConstructionDistrict;
})(globalThis.M);
