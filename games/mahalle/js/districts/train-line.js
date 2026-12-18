// TrainLine.swift
(function (M) {
  'use strict';

  var pt = M.pt;

  /**
   * The railway above the road: a tunnel in the hill, the station with its platform, and a train
   * that comes out of the tunnel every minute or so, stops at the station and leaves to the east.
   */
  var TrainLine = {
    platform: M.closedRange(3760, 4060),
    platformY: 538,
    /** Where walkways cross the rails: west of the standing train, and at the building site. */
    crossings: [3590, 4600],
    /** The path above the rails from the east crossing to the hill apartment and the building site. */
    upperPathY: 548,

    build: function (scene) {
      var train = new Train(scene);
      tunnel(scene, train);
      station(scene, train);
      scene.onTick(function (dt) {
        train.update(dt);
        scene.town.trainSpan = train.span;
      });
      TrainLine.crossings.forEach(function (x) { levelCrossing(scene, x, train); });
      var thing = new M.Thing('train', train.root, function () {
        train.celebrate();
        return M.A.sequence([
          scene.sound('trainWhistle'),
          scene.sound('chugga'),
          M.A.wait(2.4)
        ]);
      }, { hitPadding: 8 });
      scene.register(thing);
    }
  };

  /** Planks across the rails and a striped barrier that lowers while the train is near. */
  function levelCrossing(scene, x, train) {
    var W = M.WorldLayout;
    scene.add(M.CityArt.levelCrossing(), pt(x, W.trackY - 12), { z: train.zPosition - 0.5 });
    var arm = M.CityArt.barrierArm();
    arm.anchorPoint = pt(0.04, 0.5);
    scene.add(arm, pt(x - 22, W.sidewalkTopY + 30));
    scene.add(M.CityArt.barrierPost(), pt(x - 22, W.sidewalkTopY + 4));
    scene.onTick(function () {
      var closed = scene.town.trainSpan != null && scene.town.trainSpan.contains(x);
      var angle = closed ? 0 : Math.PI * 0.45;
      arm.zRotation += (angle - arm.zRotation) * 0.08;
    });
  }

  function tunnel(scene, train) {
    var W = M.WorldLayout;
    var ground = pt(W.tunnelX, W.trackY - 12);
    scene.add(M.CityArt.tunnelInside(), ground, { z: train.zPosition - 1 });
    scene.addThing('tunnel', M.CityArt.tunnelPortal(), ground, function () {
      train.comeNow();
      return M.A.sequence([scene.sound('whoosh'), M.A.wait(1.2)]);
    }, { z: train.zPosition + 1, hitPadding: 4 });
  }

  function station(scene, train) {
    var W = M.WorldLayout, platform = TrainLine.platform, crossings = TrainLine.crossings;
    var platformY = TrainLine.platformY, upperPathY = TrainLine.upperPathY;
    scene.add(
      M.CityArt.platform(platform.upperBound - platform.lowerBound),
      pt(platform.lowerBound, 528), { z: W.Layer.groundDetail });
    var building = M.CityArt.station();
    var origin = M.CityBuildings.place(scene, 'trainStation', building, W.stationX, 548, function () {
      train.comeNow();
      return M.A.sequence([scene.sound('bell'), M.A.wait(1.4)]);
    });
    M.CityArt.stationWindows.forEach(function (window) {
      scene.addWindow(window.offsetBy(origin.x, origin.y), W.zPosition(548));
    });
    var branch = [pt(crossings[0], W.sidewalkTopY)];
    for (var x = crossings[0]; x <= platform.upperBound - 10; x += 40) branch.push(pt(x, platformY));
    scene.town.addBranch(branch);
    var east = crossings[1];
    scene.town.addBranch([
      pt(east, W.sidewalkTopY), pt(east, upperPathY),
      pt(4450, upperPathY), pt(4353, upperPathY)
    ]);
    scene.town.addBranch([
      pt(east, upperPathY), pt(4800, 556), pt(5000, 586),
      pt(5420, 588)
    ]);
    [3790.0, 3830, 3960].forEach(function (x) {
      scene.addSpot(pt(x, platformY), 'chat', new M.Spot.Options({ opens: 6, closes: 22, facing: -1 }));
    });
    scene.addSpot(pt(W.stationX, 548), 'shop', new M.Spot.Options({ capacity: 3, opens: 6, closes: 22 }));
  }

  /**
   * Drives the train along the track: waiting in the tunnel, arriving, standing at the platform,
   * leaving off the east edge. `phase` is `{type: 'waiting', remaining}`, `{type: 'arriving'}`,
   * `{type: 'stopped', remaining}` or `{type: 'leaving'}`.
   */
  function Train(scene) {
    var W = M.WorldLayout, CityArt = M.CityArt;
    this.root = new M.Node();
    this.zPosition = W.zPosition(W.trackY - 6);
    this.scene = scene;
    this.phase = { type: 'waiting', remaining: 22 };
    this.front = Train.hiddenFront;
    this.speed = 0;
    this.wheels = [];
    this.heads = [];
    this.puffTimer = 0.0;
    var crop = new M.CropNode();
    crop.maskRect = M.rect(W.tunnelX - 38, W.trackY - 40, W.size.width, 260);
    crop.zPosition = this.zPosition;
    crop.addChild(this.root);
    scene.addChild(crop);
    this.length = CityArt.engineSize.width + 3 * (CityArt.carriageSize.width + 4);
    /** Solid, so nobody walks into it. */
    this.body = scene.town.physics.add(
      M.Body.Shape.box(this.length / 2, 8), 'kinematic',
      pt(Train.hiddenFront - this.length / 2, W.trackY), 70, { owner: M.Body.Owner.prop(-1) });
    this.body.isSolid = false;
    this.buildCars();
    this.root.position = pt(this.front, W.trackY - 6);
    this.root.isHidden = true;
  }

  Train.stopFront = TrainLine.platform.upperBound + 30;
  Train.hiddenFront = M.WorldLayout.tunnelX - 30;
  Train.cruise = 150;
  Train.braking = 150;

  Train.prototype = {
    constructor: Train,

    buildCars: function () {
      var CityArt = M.CityArt;
      var engine = CityArt.engine();
      this.root.addChild(engine);
      this.addWheels([-104, -70, -30]);
      this.addHead(pt(-98, 46), 0);
      var right = -CityArt.engineSize.width - 4;
      for (var index = 0; index < 3; index++) {
        var carriage = CityArt.carriage(index);
        carriage.position = pt(right, 0);
        this.root.addChild(carriage);
        this.addWheels([right - 90, right - 22]);
        for (var i = 0; i < CityArt.carriageWindows.length; i++) {
          var window = CityArt.carriageWindows[i];
          this.addHead(
            pt(right - CityArt.carriageSize.width + window.midX, window.minY - 2),
            index * 3 + i + 1);
        }
        right -= CityArt.carriageSize.width + 4;
      }
    },

    addWheels: function (xs) {
      var self = this;
      xs.forEach(function (x) {
        var wheel = M.VehicleArt.wheel(9);
        wheel.position = pt(x, 9);
        wheel.zPosition = 0.2;
        self.root.addChild(wheel);
        self.wheels.push(wheel);
      });
    },

    addHead: function (point, seed) {
      var random = new M.SeededRandom(seed + 300);
      var look = M.Look.random(random);
      var role = seed === 0 ? 'driver' : 'youngWoman';
      var head = new M.Sprite(
        M.PeopleArt.head(look, role, M.PeopleArt.outfit(role, look), true), M.PeopleArt.headSize);
      head.anchorPoint = pt(0.5, 0);
      head.setScale(1.5);
      head.position = point;
      head.zPosition = 0.1;
      this.root.addChild(head);
      this.heads.push(head);
    },

    /** Where the train is, with room ahead for its speed, while it is out of the tunnel. */
    get span() {
      return this.root.isHidden ? null : M.closedRange(this.front - this.length - 40, this.front + 260);
    },

    /**
     * How far ahead, in the direction it is going, the nearest person or vehicle on the rails is (a car
     * the town takes back from the rails included); null when the way is clear.
     */
    clearance: function () {
      if (this.speed === 0) return null;
      var W = M.WorldLayout, best = null;
      var bodies = this.scene.town.physics.bodies;
      for (var i = 0; i < bodies.length; i++) {
        var body = bodies[i];
        // Not anyone still behind the tunnel mouth.
        if (!body.isSolid || !(body.position.x + body.extent.width > W.tunnelX)) continue;
        var type = body.owner.type;
        // People, and road vehicles (a car the town takes back from the rails too); a cone or a pram is not
        // worth stopping for.
        if (!(type === 'person' || (type === 'vehicle' && body.owner.id >= 0))) continue;
        var across = M.closedRange(body.position.y - body.extent.height, body.position.y + body.extent.height);
        if (!W.trackBand.overlaps(across)) continue;
        var gap = this.speed > 0
          ? body.position.x - body.extent.width - this.front
          : this.front - this.length - (body.position.x + body.extent.width);
        // Anyone alongside it counts as in the way; whoever is behind it does not.
        if (!(gap > -this.length)) continue;
        var ahead = Math.max(0, gap);
        if (best === null || ahead < best) best = ahead;
      }
      return best;
    },

    comeNow: function () {
      if (this.phase.type === 'waiting') this.phase = { type: 'waiting', remaining: 0 };
    },

    /** Passengers wave and the engine puffs a big cloud of steam. */
    celebrate: function () {
      this.heads.forEach(function (head, i) {
        head.run(M.A.sequence([
          M.A.wait(i * 0.05),
          M.A.repeat(M.A.sequence([M.A.rotateTo(0.25, 0.15), M.A.rotateTo(-0.25, 0.15)]), 4),
          M.A.rotateTo(0, 0.1)
        ]));
      });
      this.scene.effects.smoke(this.chimney, 1.5, { color: M.Palette.white });
    },

    get chimney() {
      return pt(this.front - 24, this.root.position.y + 80);
    },

    update: function (dt) {
      var W = M.WorldLayout;
      switch (this.phase.type) {
        case 'waiting':
          if (!(this.phase.remaining <= 0)) {
            this.phase = { type: 'waiting', remaining: this.phase.remaining - dt };
            return;
          }
          this.front = Train.hiddenFront;
          this.speed = Train.cruise;
          this.root.isHidden = false;
          this.phase = { type: 'arriving' };
          break;
        case 'arriving':
          this.speed = Math.max(20, Math.min(Train.cruise, (Train.stopFront - this.front) * 0.9));
          if (this.front + this.speed * dt >= Train.stopFront) {
            this.front = Train.stopFront;
            this.speed = 0;
            this.phase = { type: 'stopped', remaining: 8 };
            this.arrive();
          }
          break;
        case 'stopped':
          this.phase = this.phase.remaining > dt ? { type: 'stopped', remaining: this.phase.remaining - dt } : { type: 'leaving' };
          break;
        case 'leaving':
          this.speed = Math.min(Train.cruise * 1.2, this.speed + 40 * dt);
          if (this.front - this.length > W.size.width + 40) {
            this.root.isHidden = true;
            this.front = Train.hiddenFront;
            this.speed = 0;
            this.phase = { type: 'waiting', remaining: this.scene.town.random.double(120, 180) };
          }
          break;
      }
      var gap = this.clearance();
      if (gap !== null) {
        // Brakes in time to stop short of whoever is on the rails, and waits for them.
        var allowed = Math.sqrt(2 * Train.braking * Math.max(0, gap - 8));
        if (Math.abs(this.speed) > allowed) this.speed = this.speed < 0 ? -allowed : allowed;
      }
      this.front += this.speed * dt;
      // Solid only where it is out of the tunnel and in sight.
      var rear = Math.max(this.front - this.length, W.tunnelX);
      this.body.isSolid = !this.root.isHidden && this.front > rear;
      this.body.shape = M.Body.Shape.box(Math.max(1, (this.front - rear) / 2), 8);
      this.body.position = pt((this.front + rear) / 2, W.trackY);
      this.body.velocity = { dx: this.speed, dy: 0 };
      this.root.position = pt(this.front, this.root.position.y);
      for (var i = 0; i < this.wheels.length; i++) this.wheels[i].zRotation -= this.speed * dt / 9;
      this.puff(dt);
    },

    arrive: function () {
      this.celebrate();
      if (this.scene.rig.visibleRect.contains(pt(M.WorldLayout.stationX, TrainLine.platformY))) {
        this.scene.play('trainWhistle');
      }
    },

    puff: function (dt) {
      if (!(this.speed > 5) || this.root.isHidden) return;
      this.puffTimer -= dt;
      if (!(this.puffTimer <= 0)) return;
      this.puffTimer = 0.5;
      this.scene.effects.smoke(this.chimney, 0.3, { color: M.Palette.rgb(0xE8EAEE) });
    }
  };

  TrainLine.Train = Train;
  M.TrainLine = TrainLine;
  M.Train = Train;
})(globalThis.M);
