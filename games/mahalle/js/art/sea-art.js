// Drawings for the sea, the beach and the promenade, facing right, anchored at the bottom middle.
(function (M) {
  'use strict';

  var pt = M.pt;

  /** A texture key for a colour (Swift keys use `CGColor.hashValue`). */
  var SeaArt = {
    /** sprite(name, size, draw, {anchor}). */
    sprite: function (name, size, draw, o) {
      return M.TextureCache.sprite('sea-' + name, size, draw, { anchor: (o && o.anchor) || pt(0.5, 0) });
    },

    // MARK: Sea

    lighthouse: function () {
      return SeaArt.sprite('lighthouse', M.size(110, 240), function (p) {
        var P = M.Palette;
        p.polygon([pt(4, 2), pt(14, 30), pt(40, 42), pt(78, 40), pt(100, 22), pt(106, 2)], P.rgb(0x8A8F99));
        p.polygon([pt(20, 26), pt(42, 38), pt(60, 30)], P.rgb(0xA3A8B2), { width: 1.2 });
        var tower = new M.Path();
        tower.addLines([pt(33, 34), pt(77, 34), pt(69, 172), pt(41, 172)]);
        tower.closeSubpath();
        p.path(tower, P.white);
        p.clipped(tower, function () {
          for (var band = 60; band < 172; band += 48) {
            p.rect(M.rect(30, band, 50, 24), P.red, { outline: null });
          }
        });
        p.path(tower, null);
        p.rect(M.rect(48, 34, 14, 22), P.brown, { radius: 6, width: 1.6 });
        p.rect(M.rect(50, 110, 10, 12), P.windowBlue, { radius: 2, width: 1.4 });
        p.rect(M.rect(32, 170, 46, 9), P.darkGrey, { radius: 2 });
        p.rect(M.rect(41, 179, 28, 26), P.paleYellow, { radius: 3 });
        p.line([pt(55, 179), pt(55, 205)], null, { width: 1.4 });
        p.polygon([pt(37, 205), pt(73, 205), pt(55, 230)], P.red);
        p.circle(pt(55, 233), 4, P.yellow, { width: 1.4 });
      });
    },

    lighthouseBeam: function () {
      return SeaArt.sprite('beam', M.size(380, 80), function (p) {
        var wedge = new M.Path();
        wedge.addLines([pt(0, 40), pt(380, 0), pt(380, 80)]);
        wedge.closeSubpath();
        p.clipped(wedge, function () {
          p.gradient(p.bounds, [M.Palette.rgb(0xFFF3B0, 0.75), M.Palette.rgb(0xFFF3B0, 0)], { vertical: false });
        });
      }, { anchor: pt(0, 0.5) });
    },

    containerShip: function () {
      return SeaArt.sprite('container-ship', M.size(310, 130), function (p) {
        var P = M.Palette;
        var colors = [P.red, P.yellow, P.teal, P.blue, P.orange, P.purple];
        for (var row = 0; row < 3; row++) {
          for (var column = 0; column < (row === 2 ? 4 : 6); column++) {
            var x = 96 + column * 31 + (row === 2 ? 31 : 0);
            var rect = M.rect(x, 44 + row * 17, 30, 16);
            p.rect(rect, colors[(row * 5 + column * 2) % colors.length], { radius: 1.5, width: 1.4 });
            p.line([pt(rect.midX, rect.minY + 3), pt(rect.midX, rect.maxY - 3)], P.rgb(0x000000, 0.25), { width: 1 });
          }
        }
        p.rect(M.rect(26, 44, 50, 46), P.white, { radius: 3 });
        for (var i = 0; i < 3; i++) {
          p.rect(M.rect(32 + i * 14, 72, 10, 9), P.windowBlue, { radius: 1.5, width: 1.2 });
        }
        p.rect(M.rect(30, 90, 42, 8), P.white, { radius: 2 });
        p.rect(M.rect(44, 98, 14, 22), P.red, { radius: 2 });
        p.rect(M.rect(44, 112, 14, 5), P.outline, { outline: null });
        var hull = [pt(4, 46), pt(306, 46), pt(288, 4), pt(20, 4)];
        p.polygon(hull, P.rgb(0x2B4C8C));
        p.polygon([pt(13, 22), pt(297, 22), pt(288, 4), pt(20, 4)], P.red, { width: 1.6 });
        p.polygon(hull, P.rgb(0x000000, 0), { width: 2.2 });
        p.text('MAHALLE', pt(200, 34), 13);
        [70, 250].forEach(function (x) { p.circle(pt(x, 34), 3, P.windowBlue, { width: 1.2 }); });
      });
    },

    ferry: function () {
      return SeaArt.sprite('ferry', M.size(240, 112), function (p) {
        var P = M.Palette;
        p.rect(M.rect(56, 70, 130, 22), P.white, { radius: 4 });
        p.rect(M.rect(150, 90, 16, 20), P.yellow, { radius: 2 });
        p.rect(M.rect(150, 104, 16, 5), P.outline, { outline: null });
        p.rect(M.rect(30, 40, 190, 32), P.white, { radius: 5 });
        var i;
        for (i = 0; i < 9; i++) {
          var x = 38 + i * 20;
          p.rect(M.rect(x, 48, 14, 16), P.windowBlue, { radius: 3, width: 1.2 });
          if (i % 2 === 0) p.circle(pt(x + 7, 54), 4, P.skin[i % 4], { width: 1 });
        }
        for (i = 0; i < 5; i++) {
          p.rect(M.rect(64 + i * 22, 75, 14, 11), P.windowBlue, { radius: 2, width: 1.2 });
        }
        var hull = [pt(4, 42), pt(236, 42), pt(222, 4), pt(18, 4)];
        p.polygon(hull, P.white);
        p.rect(M.rect(10, 22, 222, 7), P.blue, { outline: null });
        p.polygon(hull, P.rgb(0x000000, 0), { width: 2 });
        for (var porthole = 40; porthole < 220; porthole += 30) {
          p.circle(pt(porthole, 13), 3, P.windowBlue, { width: 1 });
        }
        p.line([pt(20, 72), pt(20, 98)], null, { width: 1.6 });
        p.polygon([pt(20, 98), pt(34, 93), pt(20, 88)], P.red, { width: 1 });
      });
    },

    tugboat: function () {
      return SeaArt.sprite('tugboat', M.size(104, 74), function (p) {
        var P = M.Palette;
        p.rect(M.rect(30, 26, 40, 26), P.white, { radius: 3 });
        p.rect(M.rect(36, 36, 12, 10), P.windowBlue, { radius: 2, width: 1.2 });
        p.rect(M.rect(52, 36, 12, 10), P.windowBlue, { radius: 2, width: 1.2 });
        p.rect(M.rect(40, 52, 12, 18), P.outline, { radius: 2, width: 0 });
        p.rect(M.rect(40, 60, 12, 4), P.red, { outline: null });
        p.polygon([pt(2, 28), pt(102, 30), pt(90, 4), pt(12, 4)], P.red);
        [20, 50, 80].forEach(function (x) { p.circle(pt(x, 18), 5, P.outline, { width: 0 }); });
        [20, 50, 80].forEach(function (x) { p.circle(pt(x, 18), 2, P.darkGrey, { outline: null }); });
      });
    },

    sailboat: function (color, variant) {
      return SeaArt.sprite('sailboat-' + variant, M.size(76, 100), function (p) {
        var P = M.Palette;
        p.line([pt(36, 18), pt(36, 96)], P.brown, { width: 2.5 });
        p.polygon([pt(39, 92), pt(39, 24), pt(70, 24)], P.white);
        p.polygon([pt(33, 82), pt(33, 26), pt(10, 26)], P.mix(color, P.white, 0.55));
        p.line([pt(39, 50), pt(58, 50)], color, { width: 3 });
        p.polygon([pt(36, 96), pt(48, 92), pt(36, 88)], color, { width: 1 });
        p.polygon([pt(2, 22), pt(74, 22), pt(62, 4), pt(12, 4)], color);
        p.line([pt(10, 14), pt(66, 14)], P.white, { width: 2 });
      });
    },

    motorboat: function () {
      return SeaArt.sprite('motorboat', M.size(96, 44), function (p) {
        var P = M.Palette;
        p.polygon([pt(46, 22), pt(60, 38), pt(66, 22)], P.windowBlue, { width: 1.6 });
        p.circle(pt(40, 28), 6, P.skin[2], { width: 1.2 });
        p.rect(M.rect(34, 33, 12, 3), P.red, { radius: 1, width: 0.8 });
        p.polygon([pt(2, 24), pt(94, 24), pt(78, 4), pt(6, 6)], P.white);
        p.line([pt(6, 14), pt(86, 14)], P.red, { width: 3 });
        p.rect(M.rect(0, 6, 6, 16), P.darkGrey, { radius: 2, width: 1.2 });
      });
    },

    wake: function () {
      return SeaArt.sprite('wake', M.size(70, 16), function (p) {
        for (var i = 0; i < 4; i++) {
          var x = 66 - i * 17;
          p.ellipse(M.rect(x - 14, 3, 16, 7), M.Palette.rgb(0xFFFFFF, 0.9 - i * 0.2), { outline: null });
        }
      }, { anchor: pt(1, 0) });
    },

    whale: function () {
      return SeaArt.sprite('whale', M.size(170, 84), function (p) {
        var P = M.Palette;
        var tail = new M.Path();
        tail.addLines([pt(30, 26), pt(6, 58), pt(18, 52), pt(26, 70), pt(40, 34)]);
        tail.closeSubpath();
        p.path(tail, P.rgb(0x3D6FB5));
        var body = new M.Path();
        body.move(pt(30, 26));
        body.addCurve(pt(166, 30), pt(70, 86), pt(160, 86));
        body.addCurve(pt(30, 26), pt(150, 4), pt(70, 4));
        p.path(body, P.rgb(0x4C86CC));
        var belly = new M.Path();
        belly.move(pt(70, 18));
        belly.addCurve(pt(164, 28), pt(100, 24), pt(140, 30));
        belly.addCurve(pt(70, 18), pt(140, 8), pt(100, 8));
        p.path(belly, P.rgb(0xCDEBFF), { width: 1.4 });
        p.circle(pt(140, 42), 2.2, P.rgb(0x1F2330), { outline: null });
        p.circle(pt(140.6, 42.8), 0.6, P.white, { outline: null });
        p.line([pt(126, 33), pt(152, 31)], P.rgb(0x2C4E86), { width: 1.2 });
        p.ellipse(M.rect(96, 18, 22, 10), P.rgb(0x3D6FB5), { width: 1.4 });
      });
    },

    spout: function () {
      return SeaArt.sprite('spout', M.size(60, 70), function (p) {
        var P = M.Palette;
        p.line([pt(30, 0), pt(30, 46)], P.rgb(0xBFE7FA), { width: 6 });
        [[-22, 50], [-12, 62], [0, 66], [12, 62], [22, 50]].forEach(function (d) {
          p.circle(pt(30 + d[0], d[1]), 6, P.rgb(0xDDF3FD), { outline: P.rgb(0x8FCFEF), width: 1.2 });
        });
      });
    },

    dolphin: function () {
      return SeaArt.sprite('dolphin', M.size(72, 40), function (p) {
        var P = M.Palette;
        var body = new M.Path();
        body.move(pt(6, 20));
        body.addCurve(pt(70, 18), pt(24, 38), pt(56, 34));
        body.addCurve(pt(6, 20), pt(52, 6), pt(24, 6));
        p.path(body, P.rgb(0x7FA6C9));
        p.polygon([pt(36, 31), pt(32, 39), pt(46, 31)], P.rgb(0x6A91B6), { width: 1.4 });
        p.polygon([pt(8, 20), pt(0, 28), pt(2, 20), pt(0, 12)], P.rgb(0x6A91B6), { width: 1.4 });
        p.ellipse(M.rect(30, 12, 28, 8), P.rgb(0xDCEBF6), { outline: null });
        p.circle(pt(58, 22), 1.3, P.rgb(0x1F2330), { outline: null });
        p.line([pt(58, 17.5), pt(66, 17)], P.rgb(0x4A5E78), { width: 0.8 });
      }, { anchor: pt(0.5, 0.5) });
    },

    fish: function (color) {
      return SeaArt.sprite('fish-' + M.Palette.key(color), M.size(30, 20), function (p) {
        var P = M.Palette;
        p.polygon([pt(9, 10), pt(1, 17), pt(1, 3)], color, { width: 1.4 });
        p.ellipse(M.rect(7, 3, 21, 14), color, { width: 1.4 });
        p.circle(pt(22, 12), 1.6, P.outline, { outline: null });
        p.line([pt(14, 6), pt(14, 14)], P.rgb(0xFFFFFF, 0.6), { width: 1.4 });
      }, { anchor: pt(0.5, 0.5) });
    },

    buoy: function (color) {
      return SeaArt.sprite('buoy-' + M.Palette.key(color), M.size(26, 40), function (p) {
        var P = M.Palette;
        p.line([pt(13, 26), pt(13, 38)], P.darkGrey, { width: 2 });
        p.circle(pt(13, 36), 3, P.yellow, { width: 1.2 });
        p.polygon([pt(5, 8), pt(21, 8), pt(16, 28), pt(10, 28)], color);
        p.rect(M.rect(7, 15, 12, 5), P.white, { outline: null });
        p.ellipse(M.rect(1, 2, 24, 9), color);
      });
    },

    gull: function () {
      return SeaArt.sprite('gull', M.size(40, 18), function (p) {
        var P = M.Palette;
        var wings = new M.Path();
        wings.move(pt(2, 12));
        wings.addQuadCurve(pt(20, 7), pt(12, 18));
        wings.addQuadCurve(pt(38, 12), pt(28, 18));
        p.path(wings, null, { outline: P.outline, width: 4 });
        p.path(wings, null, { outline: P.white, width: 2 });
        p.circle(pt(20, 7), 2.6, P.white, { width: 1 });
        p.polygon([pt(22, 6), pt(26, 5), pt(22, 4)], P.orange, { width: 0 });
      }, { anchor: pt(0.5, 0.5) });
    },

    rock: function () {
      return SeaArt.sprite('rock', M.size(60, 26), function (p) {
        var P = M.Palette;
        p.polygon([pt(2, 2), pt(12, 18), pt(30, 24), pt(50, 16), pt(58, 2)], P.rgb(0x8A8F99));
        p.line([pt(18, 12), pt(28, 18)], P.rgb(0xA3A8B2), { width: 2 });
      });
    },

    pier: function () {
      return SeaArt.sprite('pier', M.size(74, 200), function (p) {
        var P = M.Palette;
        [10, 64].forEach(function (x) {
          for (var y = 10; y < 196; y += 46) {
            p.rect(M.rect(x - 4, y - 8, 8, 22), P.darkBrown, { radius: 2, width: 1.2 });
          }
        });
        p.polygon([pt(6, 2), pt(68, 2), pt(62, 196), pt(12, 196)], P.rgb(0xC48A55));
        var y = 12;
        while (y < 196) {
          var inset = y / 196 * 6;
          p.line([pt(7 + inset, y), pt(67 - inset, y)], P.rgb(0x9C6A3E), { width: 1.4 });
          y += 12;
        }
        [12, 62].forEach(function (x) {
          p.rect(M.rect(x - 3, 192, 6, 8), P.darkBrown, { radius: 1, width: 1 });
        });
      });
    },

    /** The white line of foam along the waterline; its texture spans the beach, anchored at the origin. */
    foam: function () {
      var W = M.WorldLayout;
      var width = W.promenade.lowerBound + 4;
      var top = W.shoreline(width) + 14;
      return M.TextureCache.sprite('sea-foam', M.size(width, top), function (p) {
        var path = new M.Path();
        var x = 0;
        path.move(pt(0, W.shoreline(0) + 6));
        while (x <= W.promenade.lowerBound) {
          path.addLine(pt(x, W.shoreline(x) + 6 + 3 * Math.sin(x / 22)));
          x += 10;
        }
        p.context.setLineCap('round');
        p.path(path, null, { outline: M.Palette.rgb(0xFFFFFF, 0.85), width: 4 });
      }, { anchor: pt(0, 0) });
    },

    wave: function (variant) {
      return SeaArt.sprite('wave-' + variant, M.size(34, 10), function (p) {
        var path = new M.Path();
        path.move(pt(2, 3));
        path.addQuadCurve(pt(17, 3), pt(9, 10));
        if (variant === 1) path.addQuadCurve(pt(32, 3), pt(24, 10));
        p.path(path, null, { outline: M.Palette.rgb(0xFFFFFF, 0.8), width: 2 });
      });
    }
  };

  // MARK: Beach and promenade

  Object.assign(SeaArt, {
    /** `colors` is the Swift tuple (CGColor, CGColor) as a two-element array. */
    parasol: function (colors, variant) {
      return SeaArt.sprite('parasol-' + variant, M.size(104, 120), function (p) {
        var P = M.Palette;
        p.line([pt(52, 2), pt(52, 100)], P.darkGrey, { width: 3 });
        var canopy = new M.Path();
        canopy.move(pt(4, 86));
        canopy.addQuadCurve(pt(100, 86), pt(52, 136));
        canopy.closeSubpath();
        p.path(canopy, colors[0]);
        p.clipped(canopy, function () {
          for (var i = 0; i < 6; i += 2) {
            var left = 4 + i * 16;
            p.polygon([pt(52, 112), pt(left, 86), pt(left + 16, 86)], colors[1], { outline: null });
          }
        });
        p.path(canopy, null);
        p.circle(pt(52, 111), 3, P.white, { width: 1.2 });
      });
    },

    towel: function (color) {
      return SeaArt.sprite('towel-' + M.Palette.key(color), M.size(70, 24), function (p) {
        p.polygon([pt(8, 2), pt(68, 2), pt(62, 22), pt(2, 22)], color, { width: 1.4 });
        [20, 34, 48].forEach(function (x) {
          p.line([pt(x, 3), pt(x - 5, 21)], M.Palette.rgb(0xFFFFFF, 0.7), { width: 2.4 });
        });
      });
    },

    sandcastle: function () {
      return SeaArt.sprite('sandcastle', M.size(120, 92), function (p) {
        var P = M.Palette;
        var sand = P.rgb(0xE9C07A);
        function tower(x, width, height) {
          p.rect(M.rect(x, 6, width, height), sand, { radius: 2 });
          for (var i = 0; i < 3; i++) {
            p.rect(M.rect(x + i * width / 3 + 1, 6 + height - 1, width / 3 - 4, 6), sand, { radius: 1, width: 1.4 });
          }
        }
        tower(14, 24, 36);
        tower(84, 24, 36);
        p.rect(M.rect(34, 6, 54, 26), sand, { radius: 2 });
        tower(46, 30, 52);
        p.rect(M.rect(54, 6, 14, 18), P.rgb(0xB98A4C), { radius: 7, width: 1.4 });
        p.line([pt(61, 63), pt(61, 88)], P.darkBrown, { width: 2 });
        p.polygon([pt(61, 88), pt(78, 82), pt(61, 76)], P.red, { width: 1.2 });
        p.ellipse(M.rect(2, 0, 116, 10), P.rgb(0xD9AE6A), { outline: null });
      });
    },

    bucket: function () {
      return SeaArt.sprite('bucket', M.size(40, 30), function (p) {
        var P = M.Palette;
        p.polygon([pt(4, 24), pt(26, 24), pt(22, 2), pt(8, 2)], P.blue);
        p.arc(pt(15, 22), 10, 0, Math.PI, null, { width: 1.6 });
        p.line([pt(30, 2), pt(36, 22)], P.brown, { width: 2 });
        p.polygon([pt(26, 2), pt(34, 2), pt(32, 9), pt(27, 9)], P.yellow, { width: 1.2 });
      });
    },

    beachBall: function () {
      return SeaArt.sprite('beach-ball', M.size(32, 32), function (p) {
        var P = M.Palette;
        var c = pt(16, 16);
        var colors = [P.red, P.white, P.blue, P.white, P.yellow, P.white];
        colors.forEach(function (color, i) {
          var wedge = new M.Path();
          wedge.move(c);
          wedge.addArc(c, 14, i / 6 * 2 * Math.PI, (i + 1) / 6 * 2 * Math.PI, false);
          wedge.closeSubpath();
          p.path(wedge, color, { outline: null });
        });
        p.circle(c, 14, P.rgb(0x000000, 0), { width: 2 });
        p.circle(c, 3, P.white, { width: 1 });
      }, { anchor: pt(0.5, 0.5) });
    },

    crab: function () {
      return SeaArt.sprite('crab', M.size(46, 32), function (p) {
        var P = M.Palette;
        for (var i = 0; i < 3; i++) {
          var x = 12 + i * 4;
          p.line([pt(x, 10), pt(x - 8, 2)], P.red, { width: 2 });
          p.line([pt(46 - x, 10), pt(54 - x, 2)], P.red, { width: 2 });
        }
        p.ellipse(M.rect(9, 6, 28, 16), P.red);
        [6, 40].forEach(function (x) {
          p.line([pt(x, 18), pt(x, 22)], P.red, { width: 2 });
          p.circle(pt(x, 24), 5, P.red, { width: 1.4 });
          p.line([pt(x, 24), pt(x, 29)], P.outline, { width: 1.4 });
        });
        [19, 27].forEach(function (x) {
          p.line([pt(x, 20), pt(x, 25)], P.darker(P.red, 0.3), { width: 1.2 });
          p.circle(pt(x, 25.5), 1.4, P.rgb(0x1F2330), { outline: null });
        });
      });
    },

    shell: function (color, variant) {
      return SeaArt.sprite('shell-' + variant, M.size(22, 20), function (p) {
        var fan = new M.Path();
        fan.move(pt(11, 3));
        fan.addLine(pt(2, 12));
        fan.addQuadCurve(pt(20, 12), pt(11, 24));
        fan.closeSubpath();
        p.path(fan, color, { width: 1.3 });
        [6, 11, 16].forEach(function (x) {
          p.line([pt(11, 4), pt(x, 15)], M.Palette.rgb(0xFFFFFF, 0.7), { width: 1 });
        });
        p.rect(M.rect(8, 1, 6, 4), color, { radius: 1, width: 1 });
      });
    },

    /** A small wooden rowing boat with its oars shipped, bow to the right. */
    rowingBoat: function () {
      return SeaArt.sprite('rowing-boat', M.size(64, 30), function (p) {
        var P = M.Palette;
        var hull = new M.Path();
        hull.move(pt(2, 16));
        hull.addLine(pt(62, 18));
        hull.addQuadCurve(pt(46, 2), pt(58, 4));
        hull.addLine(pt(12, 2));
        hull.addQuadCurve(pt(2, 16), pt(4, 6));
        hull.closeSubpath();
        p.path(hull, P.rgb(0xB0784A));
        p.line([pt(6, 13), pt(58, 15)], P.rgb(0xF4F1EA), { width: 2 });
        p.line([pt(14, 26), pt(46, 22)], P.rgb(0x8A5A34), { width: 1.6 });
        p.line([pt(20, 28), pt(40, 20)], P.rgb(0x8A5A34), { width: 1.6 });
      });
    },

    /** A tall wooden changing cabin with painted stripes, high enough to hide a grown-up inside. */
    beachHut: function (stripe) {
      return SeaArt.sprite('beach-hut-' + M.Palette.key(stripe), M.size(46, 98), function (p) {
        var P = M.Palette;
        p.rect(M.rect(3, 1, 40, 78), P.paper, { radius: 1 });
        for (var x = 7.0; x < 40; x += 10) {
          p.rect(M.rect(x, 2, 5, 76), stripe, { outline: null });
        }
        p.polygon([pt(0, 78), pt(23, 97), pt(46, 78)], P.roofBlue);
        p.rect(M.rect(14, 1, 18, 58), P.rgb(0xC48A55), { radius: 1 });
        p.circle(pt(28, 28), 1.2, P.darkGrey, { outline: null });
      });
    },

    lifeguardTower: function () {
      return SeaArt.sprite('lifeguard-tower', M.size(90, 140), function (p) {
        var P = M.Palette;
        [[14, 30], [76, 60], [30, 14], [60, 76]].forEach(function (leg) {
          p.line([pt(leg[0], 2), pt(leg[1], 70)], P.rgb(0xC48A55), { width: 4 });
        });
        for (var y = 14; y < 66; y += 12) {
          p.line([pt(66, y), pt(84, y)], P.brown, { width: 2 });
        }
        p.line([pt(70, 2), pt(70, 70)], P.brown, { width: 2 });
        p.line([pt(84, 2), pt(84, 70)], P.brown, { width: 2 });
        p.rect(M.rect(14, 68, 62, 8), P.rgb(0xC48A55), { radius: 2 });
        p.rect(M.rect(22, 76, 46, 36), P.white, { radius: 3 });
        p.rect(M.rect(30, 86, 30, 18), P.windowBlue, { radius: 3, width: 1.4 });
        p.polygon([pt(14, 110), pt(76, 110), pt(45, 128)], P.red);
        p.rect(M.rect(41, 78, 8, 6), P.red, { outline: null });
        p.line([pt(45, 128), pt(45, 138)], null, { width: 1.6 });
        p.polygon([pt(45, 138), pt(58, 134), pt(45, 130)], P.yellow, { width: 1 });
      });
    },

    iceCreamCart: function () {
      return SeaArt.sprite('ice-cream-cart', M.size(100, 120), function (p) {
        var P = M.Palette;
        p.line([pt(50, 50), pt(50, 98)], P.darkGrey, { width: 2.5 });
        var umbrella = new M.Path();
        umbrella.move(pt(8, 96));
        umbrella.addQuadCurve(pt(92, 96), pt(50, 136));
        umbrella.closeSubpath();
        p.path(umbrella, P.pink);
        p.clipped(umbrella, function () {
          for (var x = 22; x < 92; x += 28) {
            p.rect(M.rect(x, 90, 14, 30), P.white, { outline: null });
          }
        });
        p.path(umbrella, null);
        p.rect(M.rect(10, 18, 80, 34), P.white, { radius: 6 });
        p.rect(M.rect(10, 18, 80, 10), P.pink, { radius: 4 });
        p.text('DONDURMA', pt(50, 40), 10, { color: P.pink });
        [[28, P.paleYellow], [50, P.pink], [72, P.rgb(0x9C5B3A)]].forEach(function (scoop) {
          var x = scoop[0];
          p.polygon([pt(x - 5, 54), pt(x + 5, 54), pt(x, 52)], P.rgb(0xE0A877), { width: 1 });
          p.circle(pt(x, 58), 6, scoop[1], { width: 1.2 });
        });
        p.circle(pt(24, 12), 9, P.outline, { width: 0 });
        p.circle(pt(24, 12), 4, P.lightGrey, { width: 1 });
        p.circle(pt(76, 12), 9, P.outline, { width: 0 });
        p.circle(pt(76, 12), 4, P.lightGrey, { width: 1 });
      });
    },

    simitCart: function () {
      return SeaArt.sprite('simit-cart', M.size(96, 100), function (p) {
        var P = M.Palette;
        p.rect(M.rect(8, 22, 80, 22), P.red, { radius: 4 });
        p.rect(M.rect(12, 44, 72, 40), P.rgb(0xE9F7FF, 0.9), { radius: 4 });
        for (var row = 0; row < 2; row++) {
          for (var column = 0; column < 4; column++) {
            var c = pt(24 + column * 16, 54 + row * 16);
            p.circle(c, 7, P.rgb(0xC98A4B), { width: 1.2 });
            p.circle(c, 2.6, P.rgb(0xE9F7FF), { width: 1 });
            p.circle(pt(c.x - 3, c.y + 3), 0.8, P.paleYellow, { outline: null });
          }
        }
        p.rect(M.rect(8, 84, 80, 10), P.red, { radius: 3 });
        p.text('SİMİT', pt(48, 33), 12);
        p.circle(pt(26, 12), 10, P.outline, { width: 0 });
        p.circle(pt(26, 12), 4, P.lightGrey, { width: 1 });
        p.circle(pt(70, 12), 10, P.outline, { width: 0 });
        p.circle(pt(70, 12), 4, P.lightGrey, { width: 1 });
      });
    },

    bench: function () {
      return SeaArt.sprite('bench', M.size(84, 40), function (p) {
        var P = M.Palette;
        [12, 72].forEach(function (x) {
          p.rect(M.rect(x - 3, 1, 6, 20), P.darkGrey, { radius: 2, width: 1.2 });
        });
        p.rect(M.rect(2, 16, 80, 7), P.rgb(0xC48A55), { radius: 2 });
        p.rect(M.rect(4, 25, 76, 6), P.rgb(0xC48A55), { radius: 2 });
        p.rect(M.rect(4, 32, 76, 6), P.rgb(0xC48A55), { radius: 2 });
      });
    },

    streetLamp: function () {
      return SeaArt.sprite('street-lamp', M.size(34, 130), function (p) {
        var P = M.Palette;
        p.rect(M.rect(10, 1, 14, 8), P.darkGrey, { radius: 2, width: 1.2 });
        p.rect(M.rect(15, 8, 4, 100), P.darkGrey, { width: 1.2 });
        p.polygon([pt(6, 112), pt(28, 112), pt(23, 126), pt(11, 126)], P.darkGrey);
        p.ellipse(M.rect(8, 102, 18, 12), P.paleYellow, { width: 1.4 });
      });
    },

    pram: function () {
      return SeaArt.sprite('pram', M.size(62, 56), function (p) {
        var P = M.Palette;
        p.line([pt(50, 30), pt(60, 48)], P.darkGrey, { width: 2.5 });
        var basket = new M.Path();
        basket.move(pt(6, 34));
        basket.addLine(pt(52, 34));
        basket.addQuadCurve(pt(6, 34), pt(28, 0));
        p.path(basket, P.blue);
        var hood = new M.Path();
        hood.move(pt(6, 34));
        hood.addQuadCurve(pt(30, 34), pt(10, 60));
        hood.closeSubpath();
        p.path(hood, P.rgb(0x5FA8DD));
        p.circle(pt(38, 36), 7, P.skin[0], { width: 1.2 });
        p.face(pt(38, 36), 7, { bigSmile: true });
        [16, 44].forEach(function (x) {
          p.circle(pt(x, 7), 6, P.outline, { width: 0 });
          p.circle(pt(x, 7), 2.4, P.lightGrey, { width: 0.8 });
        });
      });
    },

    kite: function () {
      return SeaArt.sprite('kite', M.size(50, 62), function (p) {
        var P = M.Palette;
        var top = pt(25, 60);
        var left = pt(4, 36);
        var right = pt(46, 36);
        var bottom = pt(25, 12);
        var center = pt(25, 36);
        p.polygon([top, right, center], P.red, { width: 1.4 });
        p.polygon([right, bottom, center], P.yellow, { width: 1.4 });
        p.polygon([bottom, left, center], P.teal, { width: 1.4 });
        p.polygon([left, top, center], P.blue, { width: 1.4 });
        p.line([bottom, pt(18, 4), pt(28, 0)], null, { width: 1.2 });
        [[20, 6], [26, 2]].forEach(function (bow) {
          var x = bow[0], y = bow[1];
          p.polygon([pt(x - 4, y + 3), pt(x + 4, y - 3), pt(x + 4, y + 3), pt(x - 4, y - 3)], P.pink, { width: 1 });
        });
      }, { anchor: pt(0.5, 0.5) });
    },

    stake: function () {
      return SeaArt.sprite('stake', M.size(12, 24), function (p) {
        p.rect(M.rect(4, 1, 4, 20), M.Palette.brown, { radius: 1, width: 1 });
        p.circle(pt(6, 20), 4, M.Palette.paper, { width: 1.2 });
      });
    }
  });

  // MARK: Night lights on boats

  Object.assign(SeaArt, {
    ferryLights: function () {
      return SeaArt.sprite('ferry-lights', M.size(240, 112), function (p) {
        var P = M.Palette;
        var i;
        for (i = 0; i < 9; i++) {
          p.rect(M.rect(38 + i * 20, 48, 14, 16), P.lamplight, { radius: 3, outline: null });
        }
        for (i = 0; i < 5; i++) {
          p.rect(M.rect(64 + i * 22, 75, 14, 11), P.lamplight, { radius: 2, outline: null });
        }
        p.circle(pt(20, 98), 3, P.red, { outline: null });
      });
    },

    shipLights: function () {
      return SeaArt.sprite('ship-lights', M.size(310, 130), function (p) {
        var P = M.Palette;
        for (var i = 0; i < 3; i++) {
          p.rect(M.rect(32 + i * 14, 72, 10, 9), P.lamplight, { radius: 1.5, outline: null });
        }
        p.circle(pt(300, 50), 3, P.teal, { outline: null });
        p.circle(pt(51, 122), 3, P.red, { outline: null });
      });
    }
  });

  M.SeaArt = SeaArt;
})(globalThis.M);
