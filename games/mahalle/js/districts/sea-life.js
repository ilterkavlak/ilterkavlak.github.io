// SeaLife.swift
(function (M) {
  'use strict';

  var pt = M.pt;
  var jumpKey = 'sea-jump';

  /** Starts a jumper's loop again from its resting place, so a tap never stacks two jumps. */
  function restart(leaper, loop, underwater) {
    leaper.removeAction(jumpKey);
    leaper.position = pt(0, 0);
    leaper.zRotation = 0;
    leaper.isHidden = underwater;
    leaper.run(loop, jumpKey);
  }

  /** The sea's animals and markers: the whale, dolphins, jumping fish, buoys and gulls. */
  Object.assign(M.SeaDistrict, {
    addWhale: function (scene) {
      var S = M.SeaDistrict;
      var position = pt(560, 600);
      var whale = new M.Node();
      var body = M.SeaArt.whale();
      whale.addChild(body);
      var spout = M.SeaArt.spout();
      spout.position = pt(30, 62);
      spout.alpha = 0;
      whale.addChild(spout);
      S.bob(body, { height: 3, tilt: 0.02, period: 3.4 });
      var blow = M.A.run(function () {
        spout.removeAllActions();
        spout.yScale = 0.2;
        spout.alpha = 1;
        spout.run(M.A.sequence([M.A.scaleYTo(1.1, 0.35), M.A.wait(0.9), M.A.fadeOut(0.5)]));
      });
      whale.run(M.A.repeatForever(M.A.sequence([M.A.wait(9), blow])));
      S.thing(scene, 'whale', whale, position, function (scene, thing) {
        return M.A.sequence([
          blow, scene.sound('whale'),
          M.A.run(function () { scene.effects.splash(M.add(thing.worldPosition, pt(-70, 30))); }),
          M.A.rotateBy(0.08, 0.5), M.A.rotateBy(-0.08, 0.6), M.A.wait(1)
        ]);
      }, { z: S.seaZ(position.y) });
    },

    addDolphins: function (scene) {
      var S = M.SeaDistrict;
      [pt(940, 600), pt(1020, 618)].forEach(function (position, index) {
        var dolphin = M.SeaArt.dolphin();
        S.bob(dolphin, { height: 2, tilt: 0.05, period: 2 });
        var leaper = new M.Node();
        leaper.addChild(dolphin);
        var carrier = new M.Node();
        carrier.addChild(leaper);
        var leap = S.leapAction(70, 120, function () {
          scene.effects.splash(scene.convert(pt(0, 0), leaper), { size: 0.6 });
        });
        var swimming = M.A.repeatForever(M.A.sequence([leap, M.A.wait(14)]));
        leaper.run(M.A.sequence([M.A.wait(2.5 + index * 1.4), swimming]), jumpKey);
        S.thing(scene, 'dolphin', carrier, position, function (scene) {
          restart(leaper, swimming, false);
          return M.A.sequence([scene.sound('clicks'), M.A.wait(1.6)]);
        }, { z: S.seaZ(position.y) });
      });
    },

    /**
     * A leap out of the water and back: a real throw under gravity, launched fast enough to reach `height`,
     * pointing along its flight; it splashes back in, swims back under water and surfaces again.
     * The jump starts from the node's resting place (its parent's origin) and ends back at it.
     */
    leapAction: function (height, width, splash) {
      var g = M.PhysicsWorld.gravity;
      var up = Math.sqrt(2 * g * height);
      var flight = 2 * up / g;
      var across = width / flight;
      var arc = M.A.custom(flight, function (node, t) {
        node.position = pt(across * t, up * t - g * t * t / 2);
        node.zRotation = Math.atan2(up - g * t, across);
      });
      return M.A.sequence([
        arc, M.A.run(splash), M.A.hide(), M.A.rotateTo(0, 0), M.A.moveTo(pt(0, 0), 0),
        M.A.wait(0.6), M.A.unhide()
      ]);
    },

    addFishAndBuoys: function (scene) {
      var S = M.SeaDistrict, P = M.Palette;
      var fishColors = [P.orange, P.yellow, P.pink];
      [pt(420, 470), pt(780, 500), pt(1180, 640)].forEach(function (position, index) {
        var fish = M.SeaArt.fish(fishColors[index]);
        // Under the water between jumps.
        fish.isHidden = true;
        var carrier = new M.Node();
        carrier.addChild(fish);
        var jump = M.A.sequence([M.A.unhide(), S.leapAction(34, 50, function () {}), M.A.hide()]);
        fish.run(M.A.sequence([
          M.A.wait(index * 4.3), M.A.repeatForever(M.A.sequence([M.A.wait(15), jump]))
        ]), jumpKey);
        S.thing(scene, 'fish', carrier, position, function (scene) {
          restart(
            fish, M.A.sequence([jump, M.A.repeatForever(M.A.sequence([M.A.wait(15), jump]))]),
            true);
          return M.A.sequence([scene.sound('bloop'), M.A.wait(1)]);
        }, { z: S.seaZ(position.y) });
      });
      var buoys = [
        [pt(330, 520), P.red], [pt(660, 470), P.yellow],
        [pt(1010, 455), P.red], [pt(1320, 520), P.yellow]
      ];
      buoys.forEach(function (each, index) {
        var position = each[0], color = each[1];
        var buoy = new M.Node();
        var art = M.SeaArt.buoy(color);
        buoy.addChild(art);
        S.bob(art, { height: 3, tilt: 0.12, period: 1.8 + index * 0.2 });
        S.thing(scene, 'buoy', buoy, position, function (scene) {
          return M.A.sequence([
            scene.sound('bell'),
            M.A.repeat(M.A.sequence([M.A.rotateTo(0.3, 0.15), M.A.rotateTo(-0.3, 0.15)]), 3),
            M.A.rotateTo(0, 0.1), M.A.wait(0.6)
          ]);
        }, { z: S.seaZ(position.y) });
      });
    },

    addGulls: function (scene) {
      var S = M.SeaDistrict, W = M.WorldLayout;
      var flights = [
        [pt(420, 880), M.size(260, 50), 14],
        [pt(820, 940), M.size(320, 60), 18],
        [pt(1150, 850), M.size(200, 40), 11],
        [pt(640, 1010), M.size(380, 70), 22]
      ];
      flights.forEach(function (each, index) {
        var center = each[0], radius = each[1], period = each[2];
        var gull = new M.Node();
        var art = M.SeaArt.gull();
        gull.addChild(art);
        art.run(M.A.repeatForever(M.A.sequence([M.A.scaleYTo(0.45, 0.25), M.A.scaleYTo(1, 0.25)])));
        var angle = index * 1.7;
        var place = function (dt) {
          angle += dt * 2 * Math.PI / period;
          gull.position = pt(center.x + radius.width * Math.cos(angle), center.y + radius.height * Math.sin(angle));
          gull.xScale = Math.sin(angle) > 0 ? -1 : 1;
        };
        place(0);
        S.thing(scene, 'seagull', gull, gull.position, function (scene, thing) {
          // Fed: a few crumbs tossed up to it from below, then it calls and flaps.
          var at = thing.worldPosition;
          scene.effects.scatter(M.add(at, pt(0, -160)), at, M.Palette.rgb(0xE8C979), { count: 5 });
          return M.A.sequence([
            M.A.wait(0.6),
            scene.sound('gull'),
            M.A.run(function () {
              art.run(M.A.repeat(M.A.sequence([M.A.scaleYTo(0.3, 0.08), M.A.scaleYTo(1, 0.08)]), 6));
            }),
            M.A.wait(1)
          ]);
        }, { z: W.Layer.farBackground + 30 });
        scene.onTick(place);
      });
    }
  });
})(globalThis.M);
