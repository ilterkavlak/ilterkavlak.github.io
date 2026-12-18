// Drawings for the park. Sprites stand on their bottom-centre point unless noted.
(function (M) {
  'use strict';

  var pt = M.pt;

  /** A texture key for a colour (Swift keys use `CGColor.hashValue`). */
  function reeds(p, baseX, baseY) {
    var P = M.Palette;
    for (var i = 0; i < 5; i++) {
      var x = baseX + (i - 2) * 6;
      var top = baseY + 34 + (i * 7) % 12;
      p.line([pt(x, baseY), pt(x + (i % 2) * 3, top)], P.darkGreen, { width: 2 });
      if (i % 2 === 0) {
        p.rect(M.rect(x - 2.5 + (i % 2) * 3, top - 12, 5, 12), P.darkBrown, { radius: 2.5, width: 1 });
      }
    }
  }

  var ParkArt = {
    pondSize: M.size(360, 150),

    pond: function () {
      return M.TextureCache.sprite('park-pond', ParkArt.pondSize, function (p) {
        var P = M.Palette;
        var water = M.rect(20, 6, 320, 112);
        p.ellipse(water.insetBy(-8, -6), P.rgb(0xB9AE9C), { width: 2 });
        p.ellipse(water, P.rgb(0x5BB8E6), { width: 2 });
        p.ellipse(M.rect(60, 30, 220, 60), P.rgb(0x7FCBEE), { outline: null });
        [[90.0, 40.0], [250.0, 34.0], [280.0, 80.0]].forEach(function (c) {
          ParkArt.lilyPad(p, pt(c[0], c[1]), 11);
        });
        [[70.0, 70.0], [180.0, 26.0], [230.0, 92.0]].forEach(function (c) {
          var x = c[0], y = c[1];
          var path = new M.Path();
          path.move(pt(x, y));
          path.addQuadCurve(pt(x + 22, y), pt(x + 11, y + 5));
          p.path(path, null, { outline: P.rgb(0xFFFFFF, 0.7), width: 1.6 });
        });
        reeds(p, 24, 40);
        reeds(p, 318, 52);
      });
    },

    lilyPad: function (p, c, radius) {
      var P = M.Palette;
      p.ellipse(M.rect(c.x - radius, c.y - radius * 0.5, radius * 2, radius), P.green, { width: 1.4 });
      p.line([c, pt(c.x + radius * 0.9, c.y + radius * 0.15)], P.darkGreen, { width: 1 });
      p.circle(pt(c.x + radius * 0.5, c.y + radius * 0.1), 2.4, P.pink, { width: 1 });
    },

    duck: function (baby) {
      var size = baby ? M.size(16, 14) : M.size(30, 26);
      return M.TextureCache.sprite('park-duck-' + baby, size, function (p) {
        var P = M.Palette;
        var s = size.width / 30;
        var body = baby ? P.yellow : P.white;
        p.ellipse(M.rect(2 * s, 2 * s, 22 * s, 12 * s), body, { width: 1.4 });
        p.circle(pt(22 * s, 17 * s), 5.5 * s, baby ? P.yellow : P.rgb(0x2E8B57), { width: 1.4 });
        p.polygon([pt(26 * s, 18 * s), pt(29.5 * s, 16 * s), pt(26 * s, 15 * s)], P.orange, { width: 1 });
        p.circle(pt(23.5 * s, 18.5 * s), 1.1 * s + 0.3, P.outline, { outline: null });
        p.ellipse(M.rect(7 * s, 6 * s, 10 * s, 5 * s), baby ? P.paleYellow : P.lightGrey, { width: 1 });
      });
    },

    swan: function () {
      return M.TextureCache.sprite('park-swan', M.size(44, 40), function (p) {
        var P = M.Palette;
        p.ellipse(M.rect(2, 2, 32, 16), P.white, { width: 1.6 });
        p.polygon([pt(4, 12), pt(0, 20), pt(12, 14)], P.white, { width: 1.4 });
        var neck = new M.Path();
        neck.move(pt(28, 12));
        neck.addCurve(pt(32, 34), pt(38, 18), pt(24, 28));
        p.path(neck, null, { outline: P.outline, width: 7 });
        p.path(neck, null, { outline: P.white, width: 4 });
        p.circle(pt(34, 34), 4.5, P.white, { width: 1.4 });
        p.polygon([pt(37, 35), pt(43, 32), pt(37, 31)], P.orange, { width: 1 });
        p.circle(pt(35, 35.5), 0.9, P.outline, { outline: null });
      });
    },

    frog: function () {
      return M.TextureCache.sprite('park-frog', M.size(22, 16), function (p) {
        var P = M.Palette;
        p.ellipse(M.rect(2, 1, 18, 10), P.rgb(0x5DBB4A), { width: 1.4 });
        [6.0, 16.0].forEach(function (x) {
          p.circle(pt(x, 11), 3.4, P.rgb(0x5DBB4A), { width: 1.2 });
          p.circle(pt(x, 11.5), 1.5, P.outline, { outline: null });
        });
        p.arc(pt(11, 7), 3.5, Math.PI * 1.15, Math.PI * 1.85, null, { width: 1 });
      });
    },

    toyBoat: function () {
      return M.TextureCache.sprite('park-toy-boat', M.size(26, 28), function (p) {
        var P = M.Palette;
        p.polygon([pt(2, 8), pt(24, 8), pt(20, 2), pt(6, 2)], P.red, { width: 1.4 });
        p.line([pt(13, 8), pt(13, 27)], P.darkBrown, { width: 1.6 });
        p.polygon([pt(14, 26), pt(14, 10), pt(23, 10)], P.white, { width: 1.2 });
      });
    },

    slide: function () {
      return M.TextureCache.sprite('park-slide', M.size(112, 88), function (p) {
        var P = M.Palette;
        p.line([pt(10, 2), pt(18, 66)], P.blue, { width: 4 });
        p.line([pt(30, 2), pt(36, 66)], P.blue, { width: 4 });
        for (var i = 0; i < 6; i++) {
          var y = 10 + i * 10;
          p.line([pt(11 + y * 0.12, y), pt(31 + y * 0.1, y)], P.blue, { width: 2.5 });
        }
        p.rect(M.rect(14, 62, 28, 6), P.yellow, { radius: 2 });
        p.rect(M.rect(14, 68, 4, 16), P.yellow, { radius: 2, width: 1.2 });
        p.rect(M.rect(38, 68, 4, 16), P.yellow, { radius: 2, width: 1.2 });
        var chute = new M.Path();
        chute.move(pt(40, 68));
        chute.addCurve(pt(108, 8), pt(70, 64), pt(80, 10));
        chute.addLine(pt(108, 0));
        chute.addCurve(pt(40, 60), pt(76, 2), pt(66, 56));
        chute.closeSubpath();
        p.path(chute, P.red, { width: 2 });
      });
    },

    swingFrame: function () {
      return M.TextureCache.sprite('park-swing-frame', M.size(130, 96), function (p) {
        var P = M.Palette;
        [12.0, 118.0].forEach(function (x) {
          p.line([pt(x - 10, 2), pt(x, 90)], P.purple, { width: 5 });
          p.line([pt(x + 10, 2), pt(x, 90)], P.purple, { width: 5 });
        });
        p.rect(M.rect(6, 86, 118, 8), P.purple, { radius: 4 });
      });
    },

    /** A swing seat hanging from its top (anchor at the top), so rotating it swings. */
    swingSeat: function (color) {
      return M.TextureCache.sprite('park-swing-seat-' + M.Palette.key(color), M.size(26, 66), function (p) {
        var P = M.Palette;
        p.line([pt(4, 66), pt(4, 8)], P.darkGrey, { width: 1.6 });
        p.line([pt(22, 66), pt(22, 8)], P.darkGrey, { width: 1.6 });
        p.rect(M.rect(1, 2, 24, 7), color, { radius: 3, width: 1.4 });
      }, { anchor: pt(0.5, 1) });
    },

    seesawBase: function () {
      return M.TextureCache.sprite('park-seesaw-base', M.size(30, 26), function (p) {
        p.polygon([pt(3, 1), pt(27, 1), pt(15, 24)], M.Palette.teal, { width: 1.8 });
      });
    },

    /** The seesaw plank, anchored at its middle. */
    seesawPlank: function () {
      return M.TextureCache.sprite('park-seesaw-plank', M.size(140, 22), function (p) {
        var P = M.Palette;
        p.rect(M.rect(2, 3, 136, 8), P.orange, { radius: 4 });
        [16.0, 124.0].forEach(function (x) {
          p.line([pt(x, 10), pt(x, 18)], P.darkGrey, { width: 2 });
          p.line([pt(x - 5, 18), pt(x + 5, 18)], P.darkGrey, { width: 3 });
        });
      }, { anchor: pt(0.5, 0.3) });
    },

    sandbox: function () {
      return M.TextureCache.sprite('park-sandbox', M.size(130, 56), function (p) {
        var P = M.Palette;
        p.polygon([pt(2, 2), pt(128, 2), pt(112, 40), pt(18, 40)], P.brown, { width: 2 });
        p.polygon([pt(10, 7), pt(120, 7), pt(107, 35), pt(23, 35)], P.sand, { width: 1.4 });
        p.rect(M.rect(30, 12, 12, 13), P.teal, { radius: 2, width: 1.4 });
        p.arc(pt(36, 25), 6, 0, Math.PI, P.outline, { width: 1.2 });
        p.line([pt(92, 14), pt(100, 34)], P.darkBrown, { width: 2 });
        p.polygon([pt(87, 8), pt(97, 8), pt(94, 16), pt(89, 16)], P.red, { width: 1.2 });
      });
    },

    sandCastle: function () {
      return M.TextureCache.sprite('park-sand-castle', M.size(34, 34), function (p) {
        var P = M.Palette;
        p.rect(M.rect(4, 1, 26, 14), P.wetSand, { radius: 2, width: 1.2 });
        p.rect(M.rect(11, 14, 12, 10), P.wetSand, { radius: 2, width: 1.2 });
        p.line([pt(17, 24), pt(17, 33)], P.darkBrown, { width: 1.2 });
        p.polygon([pt(17, 33), pt(26, 30), pt(17, 27)], P.red, { width: 1 });
      });
    },

    merryGoRoundCanopy: function () {
      return M.TextureCache.sprite('park-carousel-canopy', M.size(130, 110), function (p) {
        var P = M.Palette;
        p.rect(M.rect(61, 8, 8, 80), P.lightGrey, { radius: 3, width: 1.4 });
        var colors = [P.red, P.white, P.yellow, P.white, P.teal, P.white, P.pink, P.white];
        colors.forEach(function (color, i) {
          var x0 = 6 + i * 14.75;
          p.polygon([pt(65, 108), pt(x0, 80), pt(x0 + 14.75, 80)], color, { width: 1.2 });
        });
        for (var i = 0; i < 9; i++) {
          p.circle(pt(6 + i * 14.75, 79), 4, P.yellow, { width: 1 });
        }
      });
    },

    /** A round platform seen from above; squash and spin it to look like a turning merry-go-round. */
    merryGoRoundDisc: function () {
      return M.TextureCache.sprite('park-carousel-disc', M.size(120, 120), function (p) {
        var P = M.Palette;
        var c = pt(60, 60);
        var colors = [P.red, P.yellow, P.teal, P.purple, P.orange, P.blue];
        colors.forEach(function (color, i) {
          var wedge = new M.Path();
          wedge.move(c);
          wedge.addArc(c, 57, i * Math.PI / 3, (i + 1) * Math.PI / 3, false);
          wedge.closeSubpath();
          p.path(wedge, color, { width: 2 });
        });
        p.circle(c, 10, P.lightGrey, { width: 2 });
      }, { anchor: pt(0.5, 0.5) });
    },

    picnic: function () {
      return M.TextureCache.sprite('park-picnic', M.size(150, 52), function (p) {
        var P = M.Palette;
        var blanket = [pt(2, 2), pt(148, 2), pt(130, 36), pt(20, 36)];
        p.polygon(blanket, P.white, { width: 2 });
        var clip = new M.Path();
        clip.addLines(blanket);
        clip.closeSubpath();
        p.clipped(clip, function () {
          for (var row = 0; row < 4; row++) {
            for (var col = 0; col < 12; col++) {
              if ((row + col) % 2 !== 0) continue;
              p.rect(M.rect(col * 13 - row * 4, 2 + row * 8.5, 13, 8.5), P.red, { outline: null });
            }
          }
        });
        p.path(clip, null, { width: 2 });
        p.rect(M.rect(60, 14, 28, 18), P.rgb(0xC98A4B), { radius: 3, width: 1.6 });
        p.arc(pt(74, 32), 10, 0, Math.PI, P.darkBrown, { width: 2 });
        p.ellipse(M.rect(96, 14, 18, 7), P.white, { width: 1.2 });
        p.circle(pt(105, 19), 3.5, P.orange, { width: 1 });
        var melon = new M.Path();
        melon.addArc(pt(40, 16), 10, 0, Math.PI, false);
        melon.closeSubpath();
        p.path(melon, P.red, { outline: P.green, width: 2 });
      });
    },

    balloonColors: [
      M.Palette.red, M.Palette.yellow, M.Palette.teal, M.Palette.pink, M.Palette.blue, M.Palette.orange,
      M.Palette.purple, M.Palette.green
    ],

    balloonBunch: function () {
      return M.TextureCache.sprite('park-balloon-bunch', M.size(96, 160), function (p) {
        var P = M.Palette;
        var hand = pt(48, 44);
        p.rect(M.rect(38, 1, 20, 5), P.darkGrey, { radius: 2, width: 1.2 });
        p.rect(M.rect(46, 4, 4, 42), P.brown, { radius: 2, width: 1.2 });
        var spots = [
          pt(20, 126), pt(40, 138), pt(62, 136), pt(80, 124),
          pt(30, 110), pt(52, 118), pt(72, 106), pt(46, 146)
        ];
        spots.forEach(function (spot) {
          p.line([hand, pt(spot.x, spot.y - 12)], P.darkGrey, { width: 1 });
        });
        var count = Math.min(spots.length, ParkArt.balloonColors.length);
        for (var i = 0; i < count; i++) {
          ParkArt.balloon(p, spots[i], ParkArt.balloonColors[i]);
        }
      });
    },

    balloon: function (p, center, color) {
      p.ellipse(M.rect(center.x - 10, center.y - 12, 20, 25), color, { width: 1.6 });
      p.polygon([pt(center.x, center.y - 12), pt(center.x - 3, center.y - 16), pt(center.x + 3, center.y - 16)], color,
        { width: 1 });
      p.ellipse(M.rect(center.x - 6, center.y + 2, 5, 7), M.Palette.rgb(0xFFFFFF, 0.55), { outline: null });
    },

    singleBalloon: function (color) {
      return M.TextureCache.sprite('park-balloon-' + M.Palette.key(color), M.size(24, 60), function (p) {
        var path = new M.Path();
        path.move(pt(12, 0));
        path.addCurve(pt(12, 32), pt(4, 12), pt(20, 22));
        p.path(path, null, { outline: M.Palette.darkGrey, width: 1 });
        ParkArt.balloon(p, pt(12, 46), color);
      });
    },

    football: function () {
      return M.TextureCache.sprite('park-football', M.size(18, 18), function (p) {
        var P = M.Palette;
        var c = pt(9, 9);
        p.circle(c, 8, P.white, { width: 1.4 });
        var pentagon = [];
        var i, a;
        for (i = 0; i < 5; i++) {
          a = i / 5 * 2 * Math.PI + Math.PI / 2;
          pentagon.push(pt(c.x + Math.cos(a) * 3.4, c.y + Math.sin(a) * 3.4));
        }
        p.polygon(pentagon, P.outline, { outline: null });
        for (i = 0; i < 5; i++) {
          a = i / 5 * 2 * Math.PI + Math.PI / 2;
          p.line([pt(c.x + Math.cos(a) * 3.4, c.y + Math.sin(a) * 3.4), pt(c.x + Math.cos(a) * 7.6, c.y + Math.sin(a) * 7.6)],
            null, { width: 1 });
        }
      });
    },

    goal: function () {
      return M.TextureCache.sprite('park-goal', M.size(70, 46), function (p) {
        var P = M.Palette;
        for (var x = 8.0; x <= 62; x += 6) {
          p.line([pt(x, 2), pt(x, 40)], P.rgb(0xFFFFFF, 0.7), { width: 0.8 });
        }
        for (var y = 6.0; y <= 38; y += 6) {
          p.line([pt(6, y), pt(64, y)], P.rgb(0xFFFFFF, 0.7), { width: 0.8 });
        }
        p.line([pt(4, 1), pt(4, 42), pt(66, 42), pt(66, 1)], P.white, { width: 4 });
        p.line([pt(4, 1), pt(4, 42), pt(66, 42), pt(66, 1)], P.outline, { width: 1 });
      });
    },

    dog: function () {
      return M.TextureCache.sprite('park-dog', M.size(46, 34), function (p) {
        var P = M.Palette;
        [10.0, 16.0, 28.0, 34.0].forEach(function (x) {
          p.rect(M.rect(x, 1, 5, 12), P.rgb(0xC98A4B), { radius: 2, width: 1.2 });
        });
        p.rect(M.rect(6, 9, 32, 14), P.rgb(0xC98A4B), { radius: 7, width: 1.6 });
        p.line([pt(7, 18), pt(1, 27)], P.outline, { width: 4 });
        p.line([pt(7, 18), pt(1, 27)], P.rgb(0xC98A4B), { width: 2 });
        p.circle(pt(38, 24), 8, P.rgb(0xC98A4B), { width: 1.6 });
        p.ellipse(M.rect(30, 18, 7, 13), P.darkBrown, { width: 1.2 });
        p.circle(pt(46, 22), 2.4, P.outline, { outline: null });
        p.circle(pt(40, 26), 1.3, P.outline, { outline: null });
        p.rect(M.rect(32, 15, 8, 3), P.red, { radius: 1.5, width: 0.8 });
      });
    },

    bench: function () {
      return M.TextureCache.sprite('park-bench', M.size(78, 38), function (p) {
        var P = M.Palette;
        [10.0, 64.0].forEach(function (x) {
          p.rect(M.rect(x, 1, 5, 18), P.darkGreen, { radius: 1.5, width: 1.2 });
        });
        p.rect(M.rect(2, 16, 74, 6), P.brown, { radius: 2, width: 1.4 });
        p.rect(M.rect(4, 25, 70, 5), P.brown, { radius: 2, width: 1.4 });
        p.rect(M.rect(4, 31, 70, 5), P.brown, { radius: 2, width: 1.4 });
      });
    },

    tree: function (variant) {
      return M.TextureCache.sprite('park-tree-' + variant, M.size(130, 170), function (p) {
        var P = M.Palette;
        p.trunk(65, 1, 80, 18);
        var leaf = variant % 2 === 0 ? P.green : P.rgb(0x3E9A55);
        p.foliage(M.rect(6, 54, 118, 112), leaf, 40 + variant);
        if (variant === 1) {
          [[46.0, 110.0], [86.0, 120.0], [72.0, 90.0], [96.0, 96.0]].forEach(function (c) {
            p.circle(pt(c[0], c[1]), 4.5, P.red, { width: 1.2 });
          });
        }
      });
    },

    flowerBed: function (variant) {
      return M.TextureCache.sprite('park-flowers-' + variant, M.size(104, 44), function (p) {
        var P = M.Palette;
        p.ellipse(M.rect(2, 1, 100, 22), P.rgb(0x8C5A3C), { width: 1.6 });
        var colors = [P.red, P.yellow, P.pink, P.purple, P.white, P.orange];
        for (var i = 0; i < 9; i++) {
          var x = 12 + i * 10;
          var y = 12 + (i * 5 + variant * 3) % 9;
          p.line([pt(x, 8), pt(x, y)], P.darkGreen, { width: 1.6 });
          var color = colors[(i + variant) % colors.length];
          for (var k = 0; k < 5; k++) {
            var a = k / 5 * 2 * Math.PI;
            p.circle(pt(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2), 2.6, color, { width: 0.8 });
          }
          p.circle(pt(x, y), 1.8, P.yellow, { width: 0.6 });
        }
      });
    },

    butterfly: function (color) {
      return M.TextureCache.sprite('park-butterfly-' + M.Palette.key(color), M.size(22, 18), function (p) {
        p.ellipse(M.rect(1, 7, 10, 10), color, { width: 1.2 });
        p.ellipse(M.rect(11, 7, 10, 10), color, { width: 1.2 });
        p.ellipse(M.rect(3, 1, 8, 7), color, { width: 1.2 });
        p.ellipse(M.rect(11, 1, 8, 7), color, { width: 1.2 });
        p.rect(M.rect(9.8, 2, 2.4, 14), M.Palette.outline, { radius: 1.2, outline: null });
      }, { anchor: pt(0.5, 0.5) });
    },

    bee: function () {
      return M.TextureCache.sprite('park-bee', M.size(16, 14), function (p) {
        var P = M.Palette;
        p.ellipse(M.rect(4, 8, 6, 5), P.rgb(0xFFFFFF, 0.85), { width: 0.8 });
        p.ellipse(M.rect(1, 2, 13, 8), P.yellow, { width: 1.2 });
        p.line([pt(6, 2.5), pt(6, 9.5)], P.outline, { width: 1.6 });
        p.line([pt(10, 2.5), pt(10, 9.5)], P.outline, { width: 1.6 });
      }, { anchor: pt(0.5, 0.5) });
    },

    cyclist: function (look) {
      return M.TextureCache.sprite('park-cyclist-' + look.shirt + '-' + look.skin, M.size(56, 62), function (p) {
        var P = M.Palette;
        var skin = P.skin[look.skin];
        var shirt = P.clothes[look.shirt];
        p.line([pt(13, 12), pt(26, 12), pt(38, 24), pt(22, 24), pt(13, 12)], P.teal, { width: 3 });
        p.line([pt(26, 12), pt(22, 28)], P.teal, { width: 3 });
        p.line([pt(38, 24), pt(43, 12)], P.teal, { width: 3 });
        p.line([pt(36, 30), pt(40, 30)], P.outline, { width: 2.5 });
        p.rect(M.rect(18, 27, 9, 3), P.outline, { radius: 1.5, outline: null });
        p.line([pt(23, 30), pt(28, 18), pt(26, 12)], P.rgb(0x3D5A80), { width: 4.5 });
        p.rect(M.rect(18, 28, 14, 18), shirt, { radius: 5, width: 1.4 });
        p.line([pt(29, 42), pt(38, 32)], skin, { width: 3.5 });
        p.circle(pt(28, 52), 7, skin, { width: 1.4 });
        p.face(pt(29, 52), 7, { bigSmile: true });
        var helmet = new M.Path();
        helmet.addArc(pt(28, 53), 8, 0.1, Math.PI - 0.1, false);
        helmet.closeSubpath();
        p.path(helmet, P.yellow, { width: 1.4 });
      });
    },

    trashBin: function () {
      return M.TextureCache.sprite('park-bin', M.size(22, 32), function (p) {
        var P = M.Palette;
        p.polygon([pt(3, 26), pt(19, 26), pt(17, 1), pt(5, 1)], P.green, { width: 1.6 });
        p.line([pt(8, 6), pt(8, 22)], P.darkGreen, { width: 1.2 });
        p.line([pt(14, 6), pt(14, 22)], P.darkGreen, { width: 1.2 });
      });
    },

    binLid: function () {
      return M.TextureCache.sprite('park-bin-lid', M.size(24, 8), function (p) {
        p.rect(M.rect(1, 1, 22, 5), M.Palette.darkGreen, { radius: 2.5, width: 1.4 });
      });
    },

    lampPost: function () {
      return M.TextureCache.sprite('park-lamp', M.size(30, 104), function (p) {
        var P = M.Palette;
        p.rect(M.rect(11, 1, 8, 6), P.outline, { radius: 2, outline: null });
        p.rect(M.rect(13, 4, 4, 80), P.darkGrey, { width: 1.2 });
        p.polygon([pt(4, 84), pt(26, 84), pt(21, 100), pt(9, 100)], P.outline, { width: 1 });
        p.rect(M.rect(8, 86, 14, 10), P.paleYellow, { radius: 2, width: 1 });
        p.rect(M.rect(7, 99, 16, 4), P.outline, { radius: 2, outline: null });
      });
    },

    fountain: function () {
      return M.TextureCache.sprite('park-fountain', M.size(34, 48), function (p) {
        var P = M.Palette;
        p.rect(M.rect(8, 1, 18, 6), P.rgb(0xB9AE9C), { radius: 2, width: 1.4 });
        p.rect(M.rect(12, 6, 10, 30), P.lightGrey, { radius: 2, width: 1.4 });
        p.ellipse(M.rect(4, 34, 26, 9), P.lightGrey, { width: 1.4 });
        p.ellipse(M.rect(8, 36, 18, 5), P.rgb(0x7FCBEE), { outline: null });
        p.line([pt(22, 40), pt(26, 46)], P.darkGrey, { width: 2 });
      });
    },

    wateringCan: function () {
      return M.TextureCache.sprite('park-watering-can', M.size(26, 18), function (p) {
        var P = M.Palette;
        p.rect(M.rect(6, 1, 12, 12), P.teal, { radius: 2, width: 1.2 });
        p.line([pt(18, 4), pt(25, 13)], P.teal, { width: 2.5 });
        p.arc(pt(12, 13), 5, 0, Math.PI, P.outline, { width: 1.4 });
      });
    }
  };

  M.ParkArt = ParkArt;
})(globalThis.M);
