// ParkPlayground.swift
(function (M) {
  'use strict';
  var P = M.Palette;

  /**
   * The playground below the path: slide, swings, seesaw, sandbox, merry-go-round and a little
   * football pitch.
   */
  var ParkPlayground = {
    build: function (scene) {
      buildSlide(scene, M.pt(1990, 26));
      buildSwings(scene, M.pt(2160, 22));
      buildSeesaw(scene, M.pt(2320, 34));
      buildSandbox(scene, M.pt(2480, 30));
      buildMerryGoRound(scene, M.pt(2650, 34));
      buildFootball(scene);
    }
  };

  function buildSlide(scene, base) {
    var spot = scene.addSpot(M.add(base, M.pt(-40, 2)), 'play', new M.Spot.Options({ capacity: 2, opens: 8, closes: 19 }));
    var slide = new M.SlideRide(base, [spot.id], M.WorldLayout.zPosition(base.y));
    scene.addThing('slide', M.ParkArt.slide(), base, function () {
      // Whoever is waiting at the ladder goes up and down now.
      slide.shove();
      return M.A.sequence([scene.sound('giggle'), M.A.wait(2.4)]);
    });
    scene.addRide(slide);
  }

  function buildSwings(scene, base) {
    var frame = M.ParkArt.swingFrame();
    var seats = [P.red, P.yellow].map(function (color, index) {
      var seat = M.ParkArt.swingSeat(color);
      seat.position = M.pt(index === 0 ? -26 : 26, 88);
      seat.zPosition = -0.1;
      frame.addChild(seat);
      return seat;
    });
    var spots = [-26, 26].map(function (dx) {
      return scene.addSpot(M.add(base, M.pt(dx, 4)), 'play', new M.Spot.Options({ capacity: 1, opens: 8, closes: 19 })).id;
    });
    var swings = new M.SwingSet(
      seats, [M.add(base, M.pt(-26, 88)), M.add(base, M.pt(26, 88))], spots,
      M.WorldLayout.zPosition(base.y));
    scene.addThing('swing', frame, base, function () {
      swings.shove();
      return M.A.sequence([scene.sound('giggle'), M.A.wait(1.5)]);
    });
    scene.addRide(swings);
  }

  function buildSeesaw(scene, base) {
    var pivot = M.ParkArt.seesawBase();
    var plank = M.ParkArt.seesawPlank();
    plank.position = M.pt(0, 24);
    plank.zPosition = 0.1;
    pivot.addChild(plank);
    var spots = [-56, 56].map(function (dx) {
      return scene.addSpot(M.add(base, M.pt(dx, -6)), 'play', new M.Spot.Options({ capacity: 1, opens: 8, closes: 19 })).id;
    });
    var seesaw = new M.SeesawRide(plank, M.add(base, M.pt(0, 24)), spots, M.WorldLayout.zPosition(base.y));
    scene.addThing('seesaw', pivot, base, function () {
      seesaw.shove();
      return M.A.sequence([scene.sound('boing'), M.A.wait(1.2)]);
    }, { hitPadding: 20 });
    scene.addRide(seesaw);
  }

  /** A tap: the castle grows, sand flies and hearts rise. */
  function buildSandbox(scene, base) {
    var box = M.ParkArt.sandbox();
    var castle = M.ParkArt.sandCastle();
    castle.position = M.pt(0, 12);
    castle.zPosition = 0.1;
    box.addChild(castle);
    scene.addThing('sandbox', box, base, function (thing) {
      var ground = thing.worldPosition;
      scene.effects.hearts(M.add(ground, M.pt(0, 30)));
      scene.effects.crumbs(M.add(ground, M.pt(0, 20)), P.sand, ground.y + 10, M.Effects.Bits({ count: 8 }));
      castle.run(M.A.sequence([M.A.scaleTo(1.5, 0.2), M.A.scaleTo(1, 0.3)]));
      return M.A.sequence([scene.sound('pop'), M.A.wait(0.8)]);
    });
    scene.addSpot(M.add(base, M.pt(-26, 20)), 'play', new M.Spot.Options({ capacity: 2, opens: 8, closes: 19 }));
  }

  function buildMerryGoRound(scene, base) {
    var canopy = M.ParkArt.merryGoRoundCanopy();
    var tilt = new M.Node();
    tilt.yScale = 0.32;
    tilt.position = M.pt(0, 14);
    tilt.zPosition = -0.1;
    var disc = M.ParkArt.merryGoRoundDisc();
    tilt.addChild(disc);
    canopy.addChild(tilt);
    var spot = scene.addSpot(M.add(base, M.pt(30, -8)), 'play', new M.Spot.Options({ capacity: 3, opens: 8, closes: 19 }));
    var roundabout = new M.Roundabout(disc, M.add(base, M.pt(0, 14)), [spot.id]);
    scene.addThing('merryGoRound', canopy, base, function () {
      roundabout.shove();
      return M.A.sequence([scene.sound('chime'), M.A.wait(1.5)]);
    });
    scene.addRide(roundabout);
  }

  function buildFootball(scene) {
    var leftGoal = M.ParkArt.goal();
    scene.add(leftGoal, M.pt(2820, 70));
    var rightGoal = M.ParkArt.goal();
    rightGoal.xScale = -1;
    scene.add(rightGoal, M.pt(3110, 70));
    // A tap kicks the ball toward whichever goal is further away; it rolls on the grass, never into
    // the road.
    var loose = scene.addLoose('ball', M.ParkArt.football(), M.pt(2965, 44), 9, function (body) {
      var goal = body.position.x < 2965 ? M.pt(3110, 80) : M.pt(2820, 80);
      M.TownScene.kick(body, { dx: goal.x - body.position.x, dy: goal.y - body.position.y }, 160);
      return M.A.sequence([scene.sound('boing'), M.A.wait(0.6)]);
    });
    var football = loose[1];
    football.mass = 0.45;
    football.restitution = 0.6;
    football.surfaces = ['grass', 'paving', 'sand'];
    scene.football = football;
    [M.pt(2900, 50), M.pt(3030, 60), M.pt(2960, 92)].forEach(function (position) {
      scene.addSpot(position, 'play', new M.Spot.Options({ capacity: 1, opens: 8, closes: 19 }));
    });
  }

  M.ParkPlayground = ParkPlayground;
})(globalThis.M);
