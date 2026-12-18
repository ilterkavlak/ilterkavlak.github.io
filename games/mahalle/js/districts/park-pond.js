// ParkPond.swift
(function (M) {
  'use strict';
  var grain = M.Palette.rgb(0xE8C979);

  /** The pond: ducklings paddling after their mother, a swan, a frog on a lily pad and a toy boat. */
  var ParkPond = {
    origin: M.pt(1800, 228),
    center: M.WorldLayout.pond.center,

    build: function (scene) {
      var center = ParkPond.center;
      var pondZ = M.WorldLayout.zPosition(ParkPond.origin.y + 60);
      scene.addThing('pond', M.ParkArt.pond(), ParkPond.origin, function () {
        var spot = M.add(center, M.pt(M.rand(-90, 90), M.rand(-25, 25)));
        scene.effects.splash(spot, { size: 0.8 });
        ParkPond.feed(scene, spot);
        return M.A.sequence([scene.sound('bloop'), M.A.wait(0.4), scene.sound('quack'), M.A.wait(0.6)]);
      }, { z: pondZ, hitPadding: 0 });
      buildDucks(scene, pondZ + 1);
      buildSwan(scene, pondZ + 1);
      buildFrog(scene, pondZ + 2);
      buildBoat(scene, pondZ + 1);
      [[M.pt(1640, 228), 1.0], [M.pt(1966, 244), -1.0]].forEach(function (s) {
        scene.addSpot(s[0], 'chat', new M.Spot.Options({ capacity: 2, opens: 8, closes: 20, facing: s[1] }));
      });
    },

    /** Grain thrown onto the water at `point`: every duck paddles over to it for a while. */
    feed: function (scene, point) {
      scene.effects.scatter(M.add(point, M.pt(0, 60)), point, grain);
      scene.pondFood = { point: point, until: scene.elapsed + 8 };
    }
  };

  function buildDucks(scene, z) {
    var center = ParkPond.center;
    var ducks = [];
    for (var index = 0; index < 4; index++) ducks.push(addDuck(index));

    function addDuck(index) {
      var duck = M.ParkArt.duck(index > 0);
      var holder = new M.Node();
      holder.addChild(duck);
      scene.addThing('duck', holder, center, function (thing) {
        scene.effects.hearts(M.add(thing.worldPosition, M.pt(0, 24)));
        ParkPond.feed(scene, M.add(thing.worldPosition, M.pt(0, -4)));
        duck.run(M.A.sequence([M.A.moveBy(0, 10, 0.15), M.A.moveBy(0, -10, 0.15)]));
        return M.A.sequence([scene.sound('quack'), M.A.wait(0.6)]);
      }, { z: z, hitPadding: index > 0 ? 10 : 6 });
      return holder;
    }

    var angle = 0.0;
    // How far they have paddled over to crumbs thrown on the water (0 on their round, 1 at the crumbs).
    var toFood = 0;
    var lastFood = null;
    scene.onTick(function (dt) {
      angle += dt * 0.32;
      var food = null;
      var crumbs = scene.pondFood;
      if (crumbs && crumbs.until > scene.elapsed) food = crumbs.point;
      toFood = Math.max(0, Math.min(1, toFood + dt * (food != null ? 0.5 : -0.35)));
      // Back to their round from where the crumbs were, not all at once.
      if (food != null) lastFood = food;
      if (toFood === 0) lastFood = null;
      ducks.forEach(function (holder, index) {
        var a = angle - index * (index === 0 ? 0 : 0.17) - (index > 0 ? 0.12 : 0);
        var round = M.add(center, M.pt(Math.cos(a) * 118, Math.sin(a) * 30 - 6));
        var ease = toFood * toFood * (3 - 2 * toFood);
        var at = lastFood != null ? M.add(lastFood, M.pt((index - 1) * 16, (index % 2) * 8 - 4)) : round;
        var before = holder.position;
        // The gentle bob is on the holder, so a tap's hop on the duck itself is not overwritten.
        var bob = Math.sin(angle * 6 + index) * 0.8;
        holder.position = M.pt(round.x + (at.x - round.x) * ease, round.y + (at.y - round.y) * ease + bob);
        var dx = holder.position.x - before.x;
        var duck = holder.children[0];
        if (duck && Math.abs(dx) > 0.05) duck.xScale = dx > 0 ? -1 : 1;
      });
    });
  }

  function buildSwan(scene, z) {
    var center = ParkPond.center;
    var swan = M.ParkArt.swan();
    var holder = new M.Node();
    holder.addChild(swan);
    scene.addThing('swan', holder, center, function (thing) {
      scene.effects.hearts(M.add(thing.worldPosition, M.pt(0, 40)));
      ParkPond.feed(scene, M.add(thing.worldPosition, M.pt(0, -4)));
      swan.run(M.A.sequence([M.A.scaleYTo(1.15, 0.2), M.A.scaleYTo(1, 0.2)]));
      return M.A.sequence([scene.sound('honkHonk'), M.A.wait(0.8)]);
    }, { z: z, hitPadding: 6 });
    var angle = Math.PI;
    scene.onTick(function (dt) {
      angle -= dt * 0.12;
      holder.position = M.add(center, M.pt(Math.cos(angle) * 70, Math.sin(angle) * 16 + 4));
      swan.xScale = Math.sin(angle) > 0 ? 1 : -1;
    });
  }

  function buildFrog(scene, z) {
    var pad = M.add(ParkPond.origin, M.pt(70, 32));
    var otherPad = M.add(ParkPond.origin, M.pt(100, 78));
    var frog = M.ParkArt.frog();
    scene.addThing('frog', frog, pad, function () {
      var there = jump(M.pt(otherPad.x - pad.x, otherPad.y - pad.y));
      var back = jump(M.pt(pad.x - otherPad.x, pad.y - otherPad.y));
      return M.A.sequence([scene.sound('ribbit'), there, M.A.wait(0.6), back]);
    }, { z: z, hitPadding: 12 });
    frog.run(M.A.repeatForever(M.A.sequence([
      M.A.wait(3), M.A.scaleYTo(1.12, 0.15), M.A.scaleYTo(1, 0.15)
    ])));
  }

  function jump(offset) {
    var path = new M.Path();
    path.move(M.pt(0, 0));
    path.addQuadCurve(offset, M.pt(offset.x / 2, Math.max(offset.y, 0) + 30));
    return M.A.follow(path, true, false, 0.45);
  }

  function buildBoat(scene, z) {
    var boat = M.ParkArt.toyBoat();
    var start = M.add(ParkPond.center, M.pt(-40, 12));
    scene.addThing('sailboat', boat, start, function () {
      return M.A.sequence([
        scene.sound('splash'), M.A.moveBy(60, 0, 0.6),
        M.A.rotateBy(Math.PI * 2, 0.5), M.A.moveBy(-60, 0, 0.8)
      ]);
    }, { z: z, hitPadding: 12 });
    boat.run(M.A.repeatForever(M.A.sequence([
      M.A.moveBy(30, -4, 5), M.A.moveBy(-30, 4, 5)
    ])));
    boat.run(M.A.repeatForever(M.A.sequence([M.A.rotateTo(0.08, 1.2), M.A.rotateTo(-0.08, 1.2)])));
  }

  M.ParkPond = ParkPond;
})(globalThis.M);
