// SkyTraffic.swift
(function (M) {
  'use strict';

  var pt = M.pt;

  /**
   * Everything that flies over the town: clouds that rain when tapped, planes, a helicopter,
   * hot-air balloons, birds, seagulls over the sea, and rockets that wait for the night.
   */
  var SkyTraffic = {
    cloudZ: M.WorldLayout.Layer.skyObjects + 20,
    flyerZ: M.WorldLayout.Layer.skyObjects + 30,

    build: function (scene) {
      addClouds(scene);
      addPlanes(scene);
      addHelicopter(scene);
      addBalloons(scene);
      addFlocks(scene);
      addSeagulls(scene);
      addRockets(scene);
    }
  };

  /** Moves `node` sideways at `speed` (negative = left), wrapping around the world. */
  function drift(node, speed, scene) {
    var width = M.WorldLayout.size.width;
    scene.onTick(function (dt) {
      var x = node.position.x + speed * dt;
      if (x > width + 250) x = -250;
      if (x < -250) x = width + 250;
      node.position = pt(x, node.position.y);
    });
  }

  /** The carrier is moved by the tick; actions animate this child so they never fight the drift. */
  function carrier(art) {
    var node = new M.Node();
    node.addChild(art);
    return node;
  }

  // Clouds

  function addClouds(scene) {
    var spots = [
      [350, 1080, 9], [1250, 990, 12], [2150, 1110, 7], [3000, 1010, 10], [3850, 1090, 8], [4700, 1000, 11],
      [5350, 1120, 6]
    ];
    var clouds = [];
    spots.forEach(function (spot, index) {
      var cloud = M.SkyArt.cloud(index);
      cloud.setScale(1 + (index % 3) * 0.2);
      clouds.push(cloud);
      cloud.color = M.Palette.rgb(0x3A4570);
      var node = carrier(cloud);
      scene.addThing('cloud', node, pt(spot[0], spot[1]), function () {
        scene.town.weather.startRain();
        cloud.run(M.A.sequence([M.A.scaleTo(1.15, 0.2), M.A.scaleTo(1, 0.3)]));
        return M.A.sequence([scene.sound('rain'), M.A.wait(2)]);
      }, { z: SkyTraffic.cloudZ });
      drift(node, spot[2], scene);
    });
    scene.onTick(function () {
      var raining = scene.town.weather.isRaining ? 0.55 : 0;
      var shade = Math.max(raining, (1 - scene.town.clock.daylight) * 0.6);
      clouds.forEach(function (cloud) { cloud.colorBlendFactor = shade; });
    });
  }

  // Planes and helicopter

  function addPlanes(scene) {
    var banner = M.SkyArt.bannerPlane('MAHALLE');
    var bannerNode = carrier(banner);
    scene.addThing('plane', bannerNode, pt(2600, 1060), function () {
      banner.run(loop(60, 2.2));
      return M.A.sequence([scene.sound('whoosh'), M.A.wait(2.4)]);
    }, { z: SkyTraffic.flyerZ, hitPadding: 6 });
    drift(bannerNode, -60, scene);

    var jet = M.SkyArt.jet();
    var jetNode = carrier(jet);
    scene.addThing('plane', jetNode, pt(700, 1140), function () {
      jet.run(loop(50, 1.8));
      return M.A.sequence([scene.sound('whoosh'), M.A.wait(2)]);
    }, { z: SkyTraffic.flyerZ, hitPadding: 10 });
    drift(jetNode, 80, scene);
  }

  function loop(radius, duration) {
    var path = new M.Path();
    path.addArc(pt(0, radius), radius, -Math.PI / 2, Math.PI * 1.5, false);
    return M.A.group([
      M.A.follow(path, true, false, duration),
      M.A.rotateBy(Math.PI * 2, duration)
    ]);
  }

  function addHelicopter(scene) {
    var body = M.SkyArt.helicopterBody();
    var rotor = M.SkyArt.rotor();
    rotor.position = pt(9, 45);
    rotor.run(M.A.repeatForever(M.A.sequence([M.A.scaleXTo(0.1, 0.12), M.A.scaleXTo(1, 0.12)])));
    body.addChild(rotor);
    body.run(M.A.repeatForever(M.A.sequence([M.A.moveBy(0, 6, 2.4), M.A.moveBy(0, -6, 2.4)])));
    var node = carrier(body);
    node.run(M.A.repeatForever(M.A.sequence([
      M.A.run(function () { body.xScale = 1; }), M.A.moveToX(4400, 20), M.A.wait(3),
      M.A.run(function () { body.xScale = -1; }), M.A.moveToX(3100, 20), M.A.wait(3)
    ])));
    scene.addThing('helicopter', node, pt(3100, 960), function () {
      body.run(M.A.sequence([M.A.moveBy(0, 50, 0.6), M.A.moveBy(0, -50, 0.9)]));
      return M.A.sequence([scene.sound('rotor'), M.A.wait(2)]);
    }, { z: SkyTraffic.flyerZ });
  }

  // Balloons

  function addBalloons(scene) {
    var P = M.Palette;
    var looks = [
      [[P.red, P.yellow, P.blue], pt(1700, 900), 6],
      [[P.teal, P.paleYellow, P.pink], pt(4100, 910), -5]
    ];
    looks.forEach(function (look) {
      var colors = look[0], start = look[1], speed = look[2];
      var balloon = M.SkyArt.balloon(colors);
      var flame = M.SkyArt.flame();
      flame.position = pt(0, 24);
      flame.setScale(0.5);
      flame.zPosition = -0.1;
      balloon.addChild(flame);
      balloon.run(M.A.repeatForever(M.A.sequence([M.A.moveBy(0, 14, 3), M.A.moveBy(0, -14, 3)])));
      var node = carrier(balloon);
      scene.addThing('hotAirBalloon', node, start, function () {
        flame.run(M.A.sequence([M.A.scaleTo(1.4, 0.2), M.A.wait(1.2), M.A.scaleTo(0.5, 0.4)]));
        balloon.run(M.A.sequence([M.A.moveBy(0, 60, 1.4), M.A.moveBy(0, -60, 2.4)]));
        return M.A.sequence([scene.sound('burner'), M.A.wait(3.8)]);
      }, { z: SkyTraffic.flyerZ - 5 });
      drift(node, speed, scene);
    });
  }

  // Birds

  function flapping(gull) {
    var frames = [M.SkyArt.bird(true, gull), M.SkyArt.bird(false, gull)];
    return M.A.repeatForever(M.A.animate(frames, gull ? 0.32 : 0.3));
  }

  function addFlocks(scene) {
    var flocks = [
      [pt(1900, 1000), 28], [pt(3500, 1130), -24], [pt(5000, 940), 20]
    ];
    flocks.forEach(function (each) {
      var start = each[0], speed = each[1];
      var flock = new M.Node();
      var offsets = [
        pt(0, 0), pt(-34, -20), pt(-34, 20), pt(-68, -40),
        pt(-68, 40)
      ];
      var birds = offsets.map(function (offset) {
        var bird = new M.Sprite(M.SkyArt.bird(true, false), M.SkyArt.birdSize(false));
        bird.position = offset;
        bird.run(M.A.sequence([M.A.wait(M.rand(0, 0.3)), flapping(false)]));
        flock.addChild(bird);
        return bird;
      });
      flock.xScale = speed < 0 ? -1 : 1;
      var node = carrier(flock);
      scene.addThing('birds', node, start, function () {
        birds.forEach(function (bird) {
          var dx = M.rand(-50, 50);
          var dy = M.rand(10, 60);
          bird.run(M.A.sequence([
            M.A.moveBy(dx, dy, 0.5), M.A.wait(0.6),
            M.A.moveBy(-dx, -dy, 1)
          ]));
        });
        return M.A.sequence([scene.sound('chirp'), M.A.wait(2.1)]);
      }, { z: SkyTraffic.flyerZ + 5, hitPadding: 18 });
      drift(node, speed, scene);
    });
  }

  function addSeagulls(scene) {
    var centres = [pt(400, 860), pt(1050, 820), pt(700, 950)];
    centres.forEach(function (centre, index) {
      var gull = new M.Sprite(M.SkyArt.bird(true, true), M.SkyArt.birdSize(true));
      gull.position = pt(90, 0);
      gull.run(flapping(true));
      var node = carrier(gull);
      var circle = M.Path.ellipse(M.rect(-90, -30, 180, 60));
      gull.run(M.A.sequence([
        M.A.wait(index * 1.3),
        M.A.repeatForever(M.A.follow(circle, false, false, 9 + index * 2))
      ]));
      scene.addThing('seagull', node, centre, function (thing) {
        // Fed: a few crumbs tossed up to it from below, then it rises and calls.
        var at = scene.convert(gull.position, node);
        scene.effects.scatter(M.add(at, pt(0, -160)), at, M.Palette.rgb(0xE8C979), { count: 5 });
        return M.A.sequence([
          M.A.wait(0.6),
          M.A.run(function () {
            thing.node.run(M.A.sequence([M.A.moveBy(0, 40, 0.4), M.A.moveBy(0, -40, 0.8)]));
          }),
          scene.sound('gull'), M.A.wait(1.3)
        ]);
      }, { z: SkyTraffic.flyerZ + 5, hitPadding: 18 });
    });
  }

  // Rockets

  function addRockets(scene) {
    [pt(1300, 1010), pt(3250, 1060), pt(5150, 1000)].forEach(function (start) {
      var rocket = M.SkyArt.rocket();
      rocket.zRotation = 0.2;
      var flame = M.SkyArt.flame();
      flame.zRotation = Math.PI;
      flame.position = pt(0, 6);
      flame.setScale(0.6);
      flame.alpha = 0;
      M.NightShade.markLight(flame);
      rocket.addChild(flame);
      rocket.run(M.A.repeatForever(M.A.sequence([M.A.moveBy(0, 10, 1.6), M.A.moveBy(0, -10, 1.6)])));
      var node = carrier(rocket);
      scene.addThing('rocket', node, start, function () {
        return M.A.sequence([scene.sound('rocket'), M.A.run(function () { launch(rocket, flame); }), M.A.wait(6)]);
      }, { z: SkyTraffic.flyerZ + 2 });
      scene.onTick(function () {
        node.alpha = Math.max(0, 1 - scene.town.clock.daylight * 1.6);
      });
    });
  }

  function launch(rocket, flame) {
    var up = M.A.moveBy(0, 700, 1.8);
    up.timingMode = 'easeIn';
    var home = M.A.moveBy(0, -700, 3);
    home.timingMode = 'easeOut';
    flame.run(M.A.sequence([
      M.A.fadeIn(0.1), M.A.scaleTo(1.6, 0.3), M.A.wait(1.6),
      M.A.fadeOut(0.2), M.A.scaleTo(0.6, 0)
    ]));
    rocket.run(M.A.sequence([M.A.rotateTo(0, 0.2), up, home, M.A.rotateTo(0.2, 0.4)]));
  }

  M.SkyTraffic = SkyTraffic;
})(globalThis.M);
