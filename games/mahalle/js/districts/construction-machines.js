// ConstructionMachines.swift
(function (M) {
  'use strict';
  var P = M.Palette;

  /** The site's machines: each is drawn from moving parts and does its job when tapped. */
  var ConstructionMachines = {
    build: function (scene) {
      addExcavator(scene, M.pt(4700, 600));
      addDumpTruck(scene, M.pt(4880, 556));
      addBulldozer(scene, M.pt(4610, 552));
      addMixer(scene, M.pt(5250, 556));
      addScissorLift(scene, M.pt(4950, 612));
      addForklift(scene, M.pt(5500, 552));
      addWheelbarrow(scene, 4975, 5140, 550);
    }
  };

  function part(key, size, anchor, draw) {
    return M.TextureCache.sprite('site-' + key, size, draw, { anchor: anchor });
  }

  function tracks(key, width) {
    return part('tracks-' + key, M.size(width, 20), M.pt(0.5, 0), function (p) {
      p.rect(M.rect(1, 1, width - 2, 18), P.darkGrey, { radius: 9 });
      for (var i = 0; i < Math.trunc(width / 16); i++) {
        p.circle(M.pt(10 + i * 16, 10), 5, P.lightGrey, { width: 1.2 });
      }
    });
  }

  function wheels(xs, radius, node) {
    return xs.map(function (x) {
      var wheel = M.VehicleArt.wheel(radius);
      wheel.position = M.pt(x, radius);
      wheel.zPosition = 0.2;
      node.addChild(wheel);
      return wheel;
    });
  }

  // MARK: Excavator

  function addExcavator(scene, position) {
    var root = new M.Node();
    root.addChild(tracks('excavator', 100));
    var body = part('excavator-body', M.size(84, 44), M.pt(0.5, 0), function (p) {
      p.rect(M.rect(2, 2, 80, 22), P.yellow, { radius: 5 });
      p.rect(M.rect(40, 2, 36, 40), P.yellow, { radius: 6 });
      p.rect(M.rect(46, 18, 24, 18), P.windowBlue, { radius: 3, width: 1.4 });
      p.rect(M.rect(4, 6, 22, 14), P.darkGrey, { radius: 3, width: 1.2 });
    });
    body.position = M.pt(0, 18);
    root.addChild(body);
    var boom = part('excavator-boom', M.size(78, 14), M.pt(0.06, 0.5), function (p) {
      p.rect(M.rect(1, 1, 76, 12), P.yellow, { radius: 6 });
    });
    boom.position = M.pt(34, 46);
    boom.zRotation = 0.75;
    var stick = part('excavator-stick', M.size(58, 10), M.pt(0.08, 0.5), function (p) {
      p.rect(M.rect(1, 1, 56, 8), P.orange, { radius: 4 });
    });
    stick.position = M.pt(70, 0);
    stick.zRotation = -2.0;
    var bucket = part('excavator-bucket', M.size(26, 22), M.pt(0.2, 0.85), function (p) {
      p.polygon([M.pt(2, 20), M.pt(24, 20), M.pt(20, 2), M.pt(6, 6)], P.darkGrey, { width: 1.4 });
      [8, 13, 18].forEach(function (x) {
        p.line([M.pt(x, 4), M.pt(x - 1, 0)], null, { width: 1.6 });
      });
    });
    bucket.position = M.pt(54, 0);
    bucket.zRotation = 0.4;
    var scoop = dirtLump(18);
    scoop.position = M.pt(13, 12);
    scoop.alpha = 0;
    bucket.addChild(scoop);
    stick.addChild(bucket);
    boom.addChild(stick);
    root.addChild(boom);

    var thing = scene.addThing('excavator', root, position, function () {
      var reach = M.A.group([
        M.A.rotateTo(0.15, 0.7), M.A.run(function () { stick.run(M.A.rotateTo(-1.2, 0.7)); })
      ]);
      var curl = M.A.run(function () {
        bucket.run(M.A.rotateTo(-0.6, 0.4));
        scoop.run(M.A.fadeIn(0.3));
      });
      var lift = M.A.group([
        M.A.rotateTo(0.9, 0.8), M.A.run(function () { stick.run(M.A.rotateTo(-1.6, 0.8)); })
      ]);
      var dump = M.A.run(function () {
        bucket.run(M.A.rotateTo(0.9, 0.4));
        scoop.run(M.A.sequence([M.A.wait(0.25), M.A.fadeOut(0.2)]));
        scene.effects.smoke(scene.convert(M.pt(4, -10), bucket), 0.6, { color: P.rgb(0xD9A65E) });
      });
      var rest = M.A.group([
        M.A.rotateTo(0.75, 0.6),
        M.A.run(function () {
          stick.run(M.A.rotateTo(-2.0, 0.6));
          bucket.run(M.A.rotateTo(0.4, 0.6));
        })
      ]);
      boom.run(M.A.sequence([reach, curl, M.A.wait(0.4), lift, dump, M.A.wait(0.6), rest]));
      return M.A.sequence([
        scene.sound('engine'), M.A.wait(1.3),
        scene.sound('crunch'), M.A.wait(2.6)
      ]);
    });
    drivable(scene, 'excavator', thing, 100);
    // The pile it digs from stays put when the excavator moves.
    scene.add(M.ConstructionArt.sandPile(), M.add(position, M.pt(112, -18)));
  }

  function dirtLump(width, height) {
    if (height == null) height = width * 0.55;
    return part(
      'dirt-' + Math.trunc(width) + '-' + Math.trunc(height), M.size(width, height), M.pt(0.5, 0), function (p) {
        var path = new M.Path();
        path.move(M.pt(1, 1));
        path.addQuadCurve(M.pt(width - 1, 1), M.pt(width / 2, height * 1.9));
        path.closeSubpath();
        p.path(path, P.rgb(0xB9804A), { width: 1.2 });
      });
  }

  // MARK: Dump truck

  function addDumpTruck(scene, position) {
    var root = new M.Node();
    var chassis = part('dump-chassis', M.size(140, 56), M.pt(0.5, 0), function (p) {
      p.rect(M.rect(4, 10, 132, 10), P.darkGrey, { radius: 3 });
      p.rect(M.rect(96, 14, 42, 40), P.orange, { radius: 7 });
      p.rect(M.rect(104, 32, 24, 16), P.windowBlue, { radius: 3, width: 1.4 });
      p.circle(M.pt(134, 22), 3, P.paleYellow, { width: 1 });
    });
    chassis.position = M.pt(0, 6);
    root.addChild(chassis);
    var bed = part('dump-bed', M.size(94, 38), M.pt(0, 0), function (p) {
      p.polygon([M.pt(2, 2), M.pt(92, 2), M.pt(92, 36), M.pt(6, 36)], P.orange, { width: 2 });
      for (var x = 18; x < 90; x += 18) {
        p.line([M.pt(x, 4), M.pt(x, 34)], P.rgb(0xD9641C), { width: 1.4 });
      }
    });
    bed.position = M.pt(-66, 24);
    var load = dirtLump(82, 24);
    load.position = M.pt(48, 34);
    load.zPosition = -0.1;
    bed.addChild(load);
    root.addChild(bed);
    var spin = wheels([-46, -20, 48], 10, root);

    var thing = scene.addThing('dumpTruck', root, position, function () {
      spin.forEach(function (wheel) { wheel.run(M.A.rotateBy(-2, 0.6)); });
      bed.run(M.A.sequence([
        M.A.rotateTo(0.55, 0.9),
        M.A.run(function () {
          load.run(M.A.sequence([
            M.A.group([M.A.moveBy(-60, -40, 0.7), M.A.fadeOut(0.8)]),
            M.A.wait(1.2), M.A.moveBy(60, 40, 0), M.A.fadeIn(0.6)
          ]));
        }),
        M.A.wait(1.1), M.A.rotateTo(0, 0.9)
      ]));
      return M.A.sequence([
        scene.sound('engine'), M.A.wait(1),
        scene.sound('crunch'), M.A.wait(2.2)
      ]);
    });
    drivable(scene, 'dumpTruck', thing, 140);
  }

  // MARK: Bulldozer

  function addBulldozer(scene, position) {
    var root = new M.Node();
    root.addChild(tracks('bulldozer', 86));
    var body = part('bulldozer-body', M.size(80, 50), M.pt(0.5, 0), function (p) {
      p.rect(M.rect(2, 2, 66, 22), P.yellow, { radius: 5 });
      p.rect(M.rect(10, 22, 34, 26), P.yellow, { radius: 5 });
      p.rect(M.rect(16, 28, 22, 14), P.windowBlue, { radius: 3, width: 1.4 });
      p.rect(M.rect(52, 22, 6, 14), P.darkGrey, { radius: 2, width: 1 });
    });
    body.position = M.pt(-4, 16);
    root.addChild(body);
    var blade = part('bulldozer-blade', M.size(18, 40), M.pt(0, 0), function (p) {
      p.line([M.pt(0, 22), M.pt(8, 20)], P.darkGrey, { width: 3 });
      var path = new M.Path();
      path.move(M.pt(6, 2));
      path.addLine(M.pt(16, 2));
      path.addQuadCurve(M.pt(14, 38), M.pt(10, 20));
      path.addLine(M.pt(7, 38));
      path.addQuadCurve(M.pt(6, 2), M.pt(3, 20));
      p.path(path, P.yellow, { width: 1.6 });
      p.line([M.pt(7, 3), M.pt(16, 3)], P.darkGrey, { width: 2.4 });
    });
    blade.position = M.pt(46, 6);
    root.addChild(blade);
    var mound = dirtLump(30);
    mound.position = M.pt(66, 0);
    root.addChild(mound);

    var thing = scene.addThing('bulldozer', root, position, function (thing) {
      blade.run(M.A.sequence([
        M.A.moveBy(0, -5, 0.3), M.A.wait(2.2), M.A.moveBy(0, 5, 0.3)
      ]));
      mound.run(M.A.sequence([
        M.A.wait(0.3),
        M.A.group([M.A.moveBy(60, 0, 1.4), M.A.scaleTo(1.4, 1.4)]),
        M.A.wait(0.6),
        M.A.group([M.A.moveBy(-60, 0, 1.2), M.A.scaleTo(1, 1.2)])
      ]));
      // It shoves forward and backs off again: pushes on its body, so it stops at anything in the way.
      var dozer = scene.freeVehicle(thing);
      if (dozer) {
        dozer.body.push({ dx: dozer.heading * 55 * dozer.body.mass, dy: 0 });
        scene.after(2.0, function () { dozer.body.push({ dx: -dozer.heading * 55 * dozer.body.mass, dy: 0 }); });
      }
      return M.A.sequence([scene.sound('vroom'), M.A.wait(3.5)]);
    });
    drivable(scene, 'bulldozer', thing, 100);
  }

  // MARK: Cement mixer

  function addMixer(scene, position) {
    var root = new M.Node();
    var chassis = part('mixer-chassis', M.size(150, 58), M.pt(0.5, 0), function (p) {
      p.rect(M.rect(4, 10, 142, 10), P.darkGrey, { radius: 3 });
      p.rect(M.rect(106, 14, 42, 42), P.white, { radius: 7 });
      p.rect(M.rect(114, 32, 24, 16), P.windowBlue, { radius: 3, width: 1.4 });
      p.polygon([M.pt(10, 20), M.pt(24, 20), M.pt(20, 34), M.pt(6, 34)], P.lightGrey, { width: 1.4 });
    });
    chassis.position = M.pt(0, 6);
    root.addChild(chassis);
    var frames = [0, 1, 2, 3].map(drumFrame);
    var drum = new M.Sprite(frames[0], M.size(100, 52));
    drum.position = M.pt(-14, 50);
    drum.zRotation = 0.12;
    drum.run(M.A.repeatForever(M.A.animate(frames, 0.35)), 'turn');
    root.addChild(drum);
    var spin = wheels([-50, -24, 50], 10, root);

    var thing = scene.addThing('cementMixer', root, position, function (thing) {
      drum.removeAction('turn');
      drum.run(M.A.sequence([
        M.A.repeat(M.A.animate(frames, 0.06), 8),
        M.A.run(function () { drum.run(M.A.repeatForever(M.A.animate(frames, 0.35)), 'turn'); })
      ]));
      spin.forEach(function (wheel) { wheel.run(M.A.rotateBy(-1, 0.4)); });
      scene.effects.bubbles(M.add(thing.worldPosition, M.pt(-70, 40)), { count: 6 });
      return M.A.sequence([scene.sound('engine'), M.A.wait(2.2)]);
    });
    drivable(scene, 'cementMixer', thing, 150);
  }

  function drumFrame(phase) {
    return M.TextureCache.texture('site-drum-' + phase, M.size(100, 52), function (p) {
      var shape = M.Path.ellipse(M.rect(2, 2, 96, 48));
      p.path(shape, P.white, { width: 0 });
      p.clipped(shape, function () {
        var x = phase * 7 - 40;
        while (x < 120) {
          p.polygon([M.pt(x, 0), M.pt(x + 14, 0), M.pt(x + 34, 52), M.pt(x + 20, 52)], P.orange, { outline: null });
          x += 28;
        }
      });
      p.path(shape, null, { width: 2 });
    });
  }

  // MARK: Scissor lift

  function addScissorLift(scene, position) {
    var root = new M.Node();
    var base = part('lift-base', M.size(74, 18), M.pt(0.5, 0), function (p) {
      p.rect(M.rect(2, 6, 70, 11), P.orange, { radius: 3 });
    });
    root.addChild(base);
    wheels([-24, 24], 6, root);
    var scissor = part('lift-scissor', M.size(60, 60), M.pt(0.5, 0), function (p) {
      for (var i = 0; i < 3; i++) {
        var y0 = i * 20;
        p.line([M.pt(4, y0), M.pt(56, y0 + 20)], P.darkGrey, { width: 3 });
        p.line([M.pt(56, y0), M.pt(4, y0 + 20)], P.darkGrey, { width: 3 });
      }
    });
    scissor.position = M.pt(0, 16);
    scissor.yScale = 0.35;
    root.addChild(scissor);
    var platform = part('lift-platform', M.size(76, 56), M.pt(0.5, 0), function (p) {
      p.rect(M.rect(2, 2, 72, 8), P.orange, { radius: 2 });
      p.line([M.pt(4, 10), M.pt(4, 26), M.pt(72, 26), M.pt(72, 10)], P.yellow, { width: 2.5 });
      M.ConstructionArt.builder(p, M.pt(38, 10), true, { skin: P.skin[2] });
    });
    platform.position = M.pt(0, 16 + 60 * 0.35);
    root.addChild(platform);

    var thing = scene.addThing('scissorLift', root, position, function () {
      var up = M.A.group([
        M.A.run(function () { scissor.run(M.A.scaleYTo(1.8, 1.4)); }),
        M.A.run(function () { platform.run(M.A.moveToY(16 + 60 * 1.8, 1.4)); })
      ]);
      var down = M.A.group([
        M.A.run(function () { scissor.run(M.A.scaleYTo(0.35, 1.4)); }),
        M.A.run(function () { platform.run(M.A.moveToY(16 + 60 * 0.35, 1.4)); })
      ]);
      return M.A.sequence([
        scene.sound('up'), up, M.A.wait(2.2),
        scene.sound('down'), down, M.A.wait(1.4)
      ]);
    });
    drivable(scene, 'scissorLift', thing, 76);
  }

  // MARK: Forklift

  function addForklift(scene, position) {
    var root = new M.Node();
    var body = part('forklift-body', M.size(70, 62), M.pt(0.5, 0), function (p) {
      p.rect(M.rect(2, 8, 52, 20), P.orange, { radius: 5 });
      p.line([M.pt(14, 28), M.pt(14, 58), M.pt(48, 58), M.pt(48, 28)], P.darkGrey, { width: 3 });
      p.rect(M.rect(2, 22, 12, 14), P.darkGrey, { radius: 3, width: 1.2 });
      p.rect(M.rect(58, 4, 6, 58), P.darkGrey, { width: 1.2 });
    });
    root.addChild(body);
    wheels([-20, 14], 8, root);
    var carriage = part('forklift-load', M.size(44, 40), M.pt(0, 0), function (p) {
      p.rect(M.rect(1, 1, 40, 4), P.darkGrey, { radius: 1, width: 1 });
      p.rect(M.rect(3, 5, 36, 6), P.brown, { radius: 1, width: 1.2 });
      for (var row = 0; row < 3; row++) {
        for (var col = 0; col < 3; col++) {
          p.rect(M.rect(4 + col * 12, 11 + row * 9, 11, 8), P.roofRed, { radius: 1, width: 1 });
        }
      }
    });
    carriage.position = M.pt(30, 4);
    root.addChild(carriage);

    var thing = scene.addThing('forklift', root, position, function () {
      carriage.run(M.A.sequence([M.A.moveToY(52, 1.2), M.A.wait(1.4), M.A.moveToY(4, 1.2)]));
      return M.A.sequence([
        scene.sound('up'), M.A.wait(2.4),
        scene.sound('down'), M.A.wait(1.4)
      ]);
    });
    drivable(scene, 'forklift', thing, 70);
  }

  // MARK: Wheelbarrow

  function addWheelbarrow(scene, start, end, y) {
    var root = new M.Node();
    var art = part('wheelbarrow', M.size(70, 46), M.pt(0.5, 0), function (p) {
      p.circle(M.pt(58, 7), 6, P.outline, { width: 1 });
      p.polygon([M.pt(30, 12), M.pt(64, 12), M.pt(68, 26), M.pt(28, 26)], P.green, { width: 1.6 });
      var sand = new M.Path();
      sand.move(M.pt(32, 26));
      sand.addQuadCurve(M.pt(66, 26), M.pt(50, 38));
      sand.closeSubpath();
      p.path(sand, P.rgb(0xD9A65E), { width: 1.2 });
      p.line([M.pt(30, 16), M.pt(18, 20)], P.darkGrey, { width: 2.4 });
      M.ConstructionArt.builder(p, M.pt(12, 2), false, { skin: P.skin[3] });
    });
    root.addChild(art);
    var thing = scene.addThing('wheelbarrow', root, M.pt(start, y), function () {
      art.run(M.A.sequence([M.A.rotateBy(0.25, 0.25), M.A.rotateBy(-0.25, 0.3)]));
      return M.A.sequence([scene.sound('crunch'), M.A.wait(0.8)]);
    });
    // A builder pushes it to and fro.
    scene.addFreeVehicle(
      'wheelbarrow', thing,
      new M.FreeVehicle.Spec(M.size(60, 8), 60, ['dirt'], {
        bounds: M.WorldLayout.site,
        autopilot: M.FreeVehicle.Autopilot.patrol([M.pt(end, y), M.pt(start, y)], (end - start) / 9, 1.5)
      }));
  }

  /** A machine's heavy body, kept within the site. */
  function drivable(scene, kind, thing, width) {
    scene.addFreeVehicle(
      kind, thing,
      new M.FreeVehicle.Spec(M.size(width, 16), 2000, ['dirt'], { bounds: M.WorldLayout.site }));
  }

  M.ConstructionMachines = ConstructionMachines;
})(globalThis.M);
