// ParkLife.swift
(function (M) {
  'use strict';
  var P = M.Palette;

  /**
   * The park's moving life: a picnic, the balloon seller, a dog playing fetch, cyclists on the path,
   * butterflies and bees.
   */
  var ParkLife = {
    build: function (scene) {
      buildPicnic(scene, M.pt(1700, 40));
      buildBalloons(scene, M.pt(2720, 238));
      buildDog(scene);
      buildCyclists(scene);
      buildBugs(scene);
    },

    /** A butterfly flies off from a flower bed and away over the park. */
    releaseButterfly: function (scene, point) {
      var butterfly = M.ParkArt.butterfly(M.randomElement([P.pink, P.yellow, P.teal, P.orange]));
      butterfly.position = point;
      butterfly.zPosition = M.WorldLayout.Layer.effects - 1;
      scene.addChild(butterfly);
      flap(butterfly);
      var path = new M.Path();
      path.move(point);
      var end = M.add(point, M.pt(M.rand(-260, 260), 320));
      path.addCurve(end, M.add(point, M.pt(120, 60)), M.add(point, M.pt(-120, 200)));
      butterfly.run(M.A.sequence([
        M.A.group([
          M.A.follow(path, false, false, 4),
          M.A.sequence([M.A.wait(3), M.A.fadeOut(1)])
        ]),
        M.A.removeFromParent()
      ]));
    },

    /** Leaves drift down from a shaken tree and a pair of birds flutters out. */
    flutterLeaves: function (scene, point) {
      for (var i = 0; i < 8; i++) {
        var leaf = M.TextureCache.sprite('park-leaf', M.size(10, 6), function (p) {
          p.ellipse(M.rect(0.5, 0.5, 9, 5), P.lightGreen, { width: 0.8 });
        }, { anchor: M.pt(0.5, 0.5) });
        leaf.position = M.add(point, M.pt(M.rand(-45, 45), M.rand(-20, 30)));
        leaf.zPosition = M.WorldLayout.Layer.effects - 1;
        scene.addChild(leaf);
        leaf.run(M.A.sequence([
          M.A.group([
            M.A.moveBy(M.rand(-30, 30), -M.rand(70, 110), 1.6),
            M.A.rotateBy(M.rand(-4, 4), 1.6),
            M.A.sequence([M.A.wait(1.1), M.A.fadeOut(0.5)])
          ]),
          M.A.removeFromParent()
        ]));
      }
      [-1, 1].forEach(function (side) {
        var bird = M.TextureCache.sprite('park-bird', M.size(18, 8), function (p) {
          p.line([M.pt(1, 7), M.pt(9, 2), M.pt(17, 7)], P.outline, { width: 2 });
        }, { anchor: M.pt(0.5, 0.5) });
        bird.position = point;
        bird.zPosition = M.WorldLayout.Layer.effects - 1;
        scene.addChild(bird);
        bird.run(M.A.sequence([
          M.A.group([
            M.A.moveBy(side * 260, 220, 2.2),
            M.A.repeat(M.A.sequence([M.A.scaleYTo(-1, 0.12), M.A.scaleYTo(1, 0.12)]), 9),
            M.A.sequence([M.A.wait(1.6), M.A.fadeOut(0.6)])
          ]),
          M.A.removeFromParent()
        ]));
      });
    }
  };

  function buildPicnic(scene, base) {
    scene.addThing('picnic', M.ParkArt.picnic(), base, function (thing) {
      scene.effects.hearts(M.add(thing.worldPosition, M.pt(0, 40)));
      return M.A.sequence([
        scene.sound('pop'), M.A.scaleYTo(1.1, 0.12),
        M.A.scaleYTo(1, 0.12),
        M.A.wait(0.6)
      ]);
    }, { z: M.WorldLayout.zPosition(base.y + 40) });
    [-48, 0, 46].forEach(function (dx) {
      scene.addSpot(
        M.add(base, M.pt(dx, 14)), 'sit',
        new M.Spot.Options({ capacity: 1, opens: 10, closes: 18, facing: dx > 0 ? -1 : 1 }));
    });
  }

  function buildBalloons(scene, seller) {
    var bunchBase = M.add(seller, M.pt(24, 0));
    scene.addThing('balloons', M.ParkArt.balloonBunch(), bunchBase, function () {
      var balloon = M.ParkArt.singleBalloon(M.randomElement(M.ParkArt.balloonColors));
      balloon.zPosition = M.WorldLayout.Layer.effects - 1;
      balloon.run(M.A.repeatForever(M.A.sequence([M.A.rotateTo(0.15, 0.8), M.A.rotateTo(-0.15, 0.8)])));
      scene.effects.release(balloon, M.add(bunchBase, M.pt(M.rand(-20, 20), 96)), M.rand(-14, 14));
      scene.callChildren(M.add(seller, M.pt(-30, -10)), { radius: 700 });
      return M.A.sequence([scene.sound('magic'), M.A.wait(1.5)]);
    }, { z: M.WorldLayout.zPosition(seller.y + 4), hitPadding: 6 });
    scene.addSpot(seller, 'work', new M.Spot.Options({ opens: 9, closes: 19, roles: ['balloonSeller'], facing: -1 }));
    M.SeaBeach.buyers(scene, M.add(seller, M.pt(-36, -4)), 9, 19, 'balloon');
  }

  var Fetch = { resting: 'resting', chasing: 'chasing', carrying: 'carrying' };

  /**
   * The park dog plays fetch: when the football ends up far from the pitch and lies still, it runs to
   * it, picks it up and carries it back. A tap pets it: it stands still a moment, wags and barks.
   */
  function buildDog(scene) {
    var dog = M.ParkArt.dog();
    var holder = new M.Node();
    holder.addChild(dog);
    var home = M.pt(3210, 226);
    // Being petted until then: it stands still and enjoys it.
    var pettedUntil = -Infinity;
    scene.addThing('dog', holder, home, function (thing) {
      pettedUntil = scene.elapsed + 2;
      scene.effects.hearts(M.add(thing.worldPosition, M.pt(0, 36)));
      dog.run(M.A.sequence([M.A.moveBy(0, 16, 0.15), M.A.moveBy(0, -16, 0.15)]));
      return M.A.sequence([scene.sound('bark'), M.A.wait(2)]);
    }, { hitPadding: 10 });
    var body = scene.town.physics.add(M.Body.Shape.circle(12), 'kinematic', home, 30, { owner: M.Body.Owner.prop(0) });
    var fetch = Fetch.resting;
    var pitch = null;
    var trot = 0;
    // Only over open ground: never through the pond or a building.
    function canFetch(ball, place, physics) {
      return physics.isPathClear(body, body.position, ball) && physics.isPathClear(body, ball, place);
    }
    function hold(ball) {
      ball.position = M.pt(body.position.x + dog.xScale * 16, body.position.y - 1);
      ball.height = 10;
      ball.velocity = { dx: 0, dy: 0 };
      ball.verticalSpeed = 0;
    }
    scene.onTick(function (dt) {
      var ball = scene.football;
      if (!ball) return;
      if (scene.elapsed < pettedUntil) {
        body.velocity = { dx: 0, dy: 0 };
        // Petted on its way back, it keeps the ball in its mouth.
        if (fetch === Fetch.carrying) hold(ball);
        return;
      }
      var spot = pitch != null ? pitch : ball.position;
      pitch = spot;
      var bringTo = spot;
      if (fetch === Fetch.resting && ball.isOnGround && ball.speed < 20 &&
        M.distance(ball.position, bringTo) > 140 &&
        canFetch(ball.position, bringTo, scene.town.physics)) {
        fetch = Fetch.chasing;
      } else if (fetch === Fetch.chasing && !canFetch(ball.position, bringTo, scene.town.physics)) {
        fetch = Fetch.resting;
      } else if (fetch === Fetch.chasing && M.distance(body.position, ball.position) < 26) {
        fetch = Fetch.carrying;
        ball.isSolid = false;
      }
      var target = fetch === Fetch.resting ? home : fetch === Fetch.chasing ? ball.position : bringTo;
      var dx = target.x - body.position.x;
      var dy = target.y - body.position.y;
      var gap = Math.sqrt(dx * dx + dy * dy);
      var speed = fetch === Fetch.carrying ? 90 : 120;
      var moving = gap > 4;
      if (moving) {
        var step = Math.min(gap, speed * dt);
        body.velocity = { dx: dx / gap * speed, dy: dy / gap * speed };
        body.position = M.pt(body.position.x + dx / gap * step, body.position.y + dy / gap * step);
        if (Math.abs(dx) > 1) dog.xScale = dx > 0 ? 1 : -1;
        trot += dt;
      } else {
        body.velocity = { dx: 0, dy: 0 };
      }
      if (fetch === Fetch.carrying) {
        hold(ball);
        if (!moving) {
          // Dropped back on the pitch: it falls and bounces.
          ball.isSolid = true;
          fetch = Fetch.resting;
        }
      }
      holder.position = body.position;
      holder.zPosition = M.WorldLayout.zPosition(body.position.y);
      dog.position = M.pt(dog.position.x, moving ? Math.abs(Math.sin(trot * 9)) * 2 : 0);
    });
  }

  function buildCyclists(scene) {
    var forward = new M.Path();
    var points = M.ParkDistrict.pathPoints(40);
    forward.addLines(points);
    var backward = new M.Path();
    backward.addLines(points.slice().reverse());
    var random = new M.SeededRandom(61);
    for (var index = 0; index < 2; index++) addCyclist(index);

    function addCyclist(index) {
      var holder = new M.Node();
      var art = M.ParkArt.cyclist(M.Look.random(random));
      [-15, 15].forEach(function (x) {
        var wheel = M.VehicleArt.wheel(10);
        wheel.position = M.pt(x, 11);
        wheel.zPosition = -0.1;
        wheel.run(M.A.repeatForever(M.A.rotateBy(-Math.PI * 2, 0.6)));
        art.addChild(wheel);
      });
      holder.addChild(art);
      var start = index === 0 ? points[0] : points[points.length - 1];
      scene.addThing('bicycle', holder, start, function () {
        art.run(M.A.sequence([
          M.A.rotateTo(0.35, 0.25), M.A.wait(0.5),
          M.A.rotateTo(0, 0.25)
        ]));
        return M.A.sequence([scene.sound('bicycleBell'), M.A.wait(1.2)]);
      }, { hitPadding: 10 });
      var duration = index === 0 ? 34.0 : 41.0;
      var east = M.A.group([
        M.A.run(function () { art.xScale = 1; }),
        M.A.follow(forward, false, false, duration)
      ]);
      var west = M.A.group([
        M.A.run(function () { art.xScale = -1; }),
        M.A.follow(backward, false, false, duration)
      ]);
      holder.run(M.A.repeatForever(index === 0 ? M.A.sequence([east, west]) : M.A.sequence([west, east])));
      scene.onTick(function () { holder.zPosition = M.WorldLayout.zPosition(holder.position.y); });
    }
  }

  function buildBugs(scene) {
    var butterflies = [
      [M.pt(2066, 340), P.pink], [M.pt(2880, 336), P.yellow],
      [M.pt(1700, 170), P.purple]
    ];
    butterflies.forEach(function (b) { addButterfly(scene, b[0], b[1]); });
    [M.pt(3330, 336), M.pt(2096, 330)].forEach(function (center) {
      var bee = M.ParkArt.bee();
      var holder = new M.Node();
      holder.addChild(bee);
      scene.addThing('bee', holder, center, function () {
        bee.run(M.A.repeat(M.A.rotateBy(Math.PI * 2, 0.4), 2));
        return M.A.sequence([scene.sound('clicks'), M.A.wait(1)]);
      }, { z: M.WorldLayout.zPosition(center.y - 80), hitPadding: 16 });
      bee.run(M.A.repeatForever(M.A.sequence([
        M.A.moveBy(18, 8, 0.7), M.A.moveBy(-10, -12, 0.6),
        M.A.moveBy(-8, 4, 0.5)
      ])));
      bee.run(M.A.repeatForever(M.A.sequence([M.A.scaleYTo(0.85, 0.1), M.A.scaleYTo(1, 0.1)])));
      sleepAtNight(holder, scene);
    });
  }

  function addButterfly(scene, center, color) {
    var butterfly = M.ParkArt.butterfly(color);
    var holder = new M.Node();
    holder.addChild(butterfly);
    scene.addThing('butterfly', holder, center, function () {
      butterfly.run(M.A.sequence([
        M.A.moveBy(0, 30, 0.4), M.A.rotateBy(Math.PI * 2, 0.5),
        M.A.moveBy(0, -30, 0.5)
      ]));
      return M.A.sequence([scene.sound('twinkle'), M.A.wait(1.4)]);
    }, { z: M.WorldLayout.zPosition(center.y - 80), hitPadding: 16 });
    var loop = new M.Path();
    loop.addEllipse(M.rect(-36, -14, 72, 28));
    butterfly.run(M.A.repeatForever(M.A.follow(loop, false, false, M.rand(5, 7))));
    flap(butterfly);
    sleepAtNight(holder, scene);
  }

  /** Butterflies and bees rest in the dark. */
  function sleepAtNight(node, scene) {
    scene.onTick(function () {
      node.isHidden = scene.town.clock.daylight < 0.3;
    });
  }

  function flap(node) {
    node.run(M.A.repeatForever(M.A.sequence([M.A.scaleXTo(0.3, 0.2), M.A.scaleXTo(1, 0.2)])));
  }

  M.ParkLife = ParkLife;
})(globalThis.M);
