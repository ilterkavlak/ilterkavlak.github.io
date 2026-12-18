// Machines and structures of the construction site, drawn facing right with the origin at the
// middle of the ground line unless a part says otherwise.
(function (M) {
  'use strict';

  var pt = M.pt;

  /** A texture key for a colour (Swift keys use `CGColor.hashValue`). */
  var ConstructionArt = {
    floorSize: M.size(180, 34),
    floorColors: [M.Palette.pink, M.Palette.teal, M.Palette.yellow, M.Palette.blue, M.Palette.orange, M.Palette.purple],

    // MARK: Crane

    mast: function (height) {
      return M.TextureCache.sprite('site-mast-' + Math.trunc(height), M.size(40, height), function (p) {
        var P = M.Palette;
        p.rect(M.rect(2, 0, 36, 16), P.lightGrey, { radius: 2 });
        var left = 9;
        var right = 31;
        var y = 16;
        while (y < height - 4) {
          var next = Math.min(y + 24, height - 2);
          p.line([pt(left, y), pt(right, next)], P.orange, { width: 2 });
          p.line([pt(left, next), pt(right, next)], P.orange, { width: 2 });
          y = next;
        }
        p.line([pt(left, 16), pt(left, height - 2)], null, { width: 3 });
        p.line([pt(right, 16), pt(right, height - 2)], null, { width: 3 });
        p.line([pt(left, 16), pt(left, height - 2)], P.yellow, { width: 1.6 });
        p.line([pt(right, 16), pt(right, height - 2)], P.yellow, { width: 1.6 });
      });
    },

    /** The horizontal arm; anchored at the mast top, reaching `reach` to the left and `tail` right. */
    jib: function (reach, tail) {
      var size = M.size(reach + tail, 70);
      var sprite = M.TextureCache.sprite('site-jib-' + Math.trunc(reach) + '-' + Math.trunc(tail), size, function (p) {
        var P = M.Palette;
        var top = 50;
        var bottom = 34;
        p.rect(M.rect(2, bottom, size.width - 4, top - bottom), P.yellow, { radius: 2 });
        var x = 4;
        var up = true;
        while (x < size.width - 16) {
          p.line([pt(x, up ? bottom : top), pt(x + 14, up ? top : bottom)], P.orange, { width: 1.6 });
          x += 14;
          up = !up;
        }
        var colors = [P.red, P.teal, P.yellow, P.blue, P.pink];
        var flag = 12;
        var index = 0;
        while (flag < reach - 30) {
          p.polygon([pt(flag, bottom), pt(flag + 14, bottom), pt(flag + 7, bottom - 16)], colors[index % colors.length],
            { width: 1 });
          flag += 22;
          index += 1;
        }
        p.rect(M.rect(size.width - 34, 8, 28, 28), P.lightGrey, { radius: 3 });
        p.line([pt(size.width - 34, 22), pt(size.width - 6, 22)], P.darkGrey, { width: 1.2 });
        p.rect(M.rect(reach - 12, 12, 30, 24), P.yellow, { radius: 4 });
        p.rect(M.rect(reach - 6, 18, 16, 12), P.windowBlue, { radius: 2, width: 1.2 });
      }, { anchor: pt(reach / size.width, 0.5) });
      return sprite;
    },

    trolley: function () {
      return M.TextureCache.sprite('site-trolley', M.size(22, 12), function (p) {
        p.rect(M.rect(1, 1, 20, 10), M.Palette.darkGrey, { radius: 2, width: 1.4 });
      }, { anchor: pt(0.5, 1) });
    },

    hook: function () {
      return M.TextureCache.sprite('site-hook', M.size(22, 26), function (p) {
        p.rect(M.rect(3, 12, 16, 13), M.Palette.red, { radius: 3 });
        p.arc(pt(11, 8), 5, Math.PI, Math.PI * 2.6, null, { width: 2.4 });
      }, { anchor: pt(0.5, 1) });
    },

    floor: function (color) {
      var floorSize = ConstructionArt.floorSize;
      return M.TextureCache.sprite('site-floor-' + M.Palette.key(color), floorSize, function (p) {
        p.rect(M.rect(1, 1, floorSize.width - 2, floorSize.height - 2), color, { radius: 3 });
        for (var i = 0; i < 5; i++) {
          p.rect(M.rect(12 + i * 33, 8, 22, 18), M.Palette.windowBlue, { radius: 2, width: 1.4 });
        }
      });
    },

    foundation: function () {
      return M.TextureCache.sprite('site-foundation', M.size(200, 14), function (p) {
        p.rect(M.rect(1, 1, 198, 12), M.Palette.lightGrey, { radius: 2 });
        for (var x = 12; x < 196; x += 22) {
          p.line([pt(x, 2), pt(x, 12)], M.Palette.darkGrey, { width: 1 });
        }
      });
    },

    flag: function () {
      return M.TextureCache.sprite('site-flag', M.size(44, 52), function (p) {
        p.line([pt(4, 0), pt(4, 50)], M.Palette.darkGrey, { width: 3 });
        p.polygon([pt(5, 50), pt(42, 42), pt(5, 32)], M.Palette.teal, { width: 1.6 });
        ConstructionArt.star(p, pt(17, 41), 5, M.Palette.yellow);
      });
    },

    scaffold: function (floors) {
      var floorSize = ConstructionArt.floorSize;
      var height = floors * floorSize.height + 20;
      var size = M.size(230, height);
      return M.TextureCache.sprite('site-scaffold-' + floors, size, function (p) {
        var P = M.Palette;
        [6, 112, 222].forEach(function (x) {
          p.line([pt(x, 0), pt(x, height - 2)], P.darkGrey, { width: 3 });
        });
        for (var level = 1; level <= floors; level++) {
          var y = level * floorSize.height;
          p.rect(M.rect(2, y - 4, size.width - 4, 6), P.brown, { radius: 1, width: 1.2 });
          p.line([pt(6, y - floorSize.height + 4), pt(112, y - 4)], P.lightGrey, { width: 1.2 });
        }
        ConstructionArt.builder(p, pt(20, floorSize.height + 2), true);
        ConstructionArt.builder(p, pt(210, floorSize.height * 3 + 2), false);
      });
    },

    /** A small builder in a hard hat and orange vest, standing on `base`. Options: skin. */
    builder: function (p, base, waving, o) {
      var P = M.Palette;
      var skin = o && o.skin ? o.skin : P.skin[1];
      p.rect(M.rect(base.x - 5, base.y, 4, 11), P.rgb(0x3D5A80), { radius: 1.5, width: 1 });
      p.rect(M.rect(base.x + 1, base.y, 4, 11), P.rgb(0x3D5A80), { radius: 1.5, width: 1 });
      p.rect(M.rect(base.x - 6, base.y + 10, 12, 12), P.orange, { radius: 3, width: 1.2 });
      p.line([pt(base.x - 6, base.y + 15), pt(base.x + 6, base.y + 15)], P.paleYellow, { width: 1.4 });
      if (waving) {
        p.line([pt(base.x + 5, base.y + 20), pt(base.x + 11, base.y + 30)], skin, { width: 3 });
      }
      p.circle(pt(base.x, base.y + 27), 5.5, skin, { width: 1.2 });
      var hat = new M.Path();
      hat.addArc(pt(base.x, base.y + 28), 6.2, 0, Math.PI, false);
      hat.closeSubpath();
      p.path(hat, P.yellow, { width: 1.2 });
      p.circle(pt(base.x - 2, base.y + 26), 0.9, P.outline, { outline: null });
      p.circle(pt(base.x + 2, base.y + 26), 0.9, P.outline, { outline: null });
      p.arc(pt(base.x, base.y + 25), 2.2, Math.PI * 1.15, Math.PI * 1.85, null, { width: 1 });
    },

    star: function (p, center, radius, color) {
      p.polygon(M.Painter.starPoints(center, radius, radius * 0.45), color, { width: 1 });
    },

    // MARK: Small things

    cone: function () {
      return M.TextureCache.sprite('site-cone', M.size(22, 28), function (p) {
        var P = M.Palette;
        p.rect(M.rect(1, 1, 20, 4), P.orange, { radius: 1.5, width: 1.2 });
        p.polygon([pt(4, 4), pt(18, 4), pt(12, 27), pt(10, 27)], P.orange, { width: 1.4 });
        p.polygon([pt(7, 11), pt(15, 11), pt(14, 16), pt(8, 16)], P.white, { width: 0 });
      });
    },

    sandPile: function () {
      return M.TextureCache.sprite('site-sand', M.size(120, 48), function (p) {
        var P = M.Palette;
        var path = new M.Path();
        path.move(pt(2, 2));
        path.addCurve(pt(118, 2), pt(30, 60), pt(80, 60));
        path.closeSubpath();
        p.path(path, P.rgb(0xD9A65E), { width: 1.6 });
        var random = new M.SeededRandom(21);
        for (var i = 0; i < 18; i++) {
          var x = random.double(20, 100);
          p.circle(pt(x, random.double(6, 30)), 1.5, P.rgb(0xB9874A), { outline: null });
        }
      });
    },

    cabin: function () {
      return M.TextureCache.sprite('site-cabin', M.size(130, 92), function (p) {
        var P = M.Palette;
        p.rect(M.rect(4, 2, 122, 60), P.blue, { radius: 4 });
        for (var x = 14; x < 124; x += 12) {
          p.line([pt(x, 6), pt(x, 58)], P.rgb(0x2878AD), { width: 1 });
        }
        p.rect(M.rect(2, 60, 126, 6), P.lightGrey, { radius: 2, width: 1.4 });
        p.rect(M.rect(16, 4, 24, 44), P.paper, { radius: 2, width: 1.4 });
        p.circle(pt(35, 26), 2, P.outline, { outline: null });
        p.rect(M.rect(56, 22, 56, 26), P.windowBlue, { radius: 3, width: 1.4 });
        p.line([pt(84, 22), pt(84, 48)], null, { width: 1.2 });
        p.sign('ŞANTİYE', pt(65, 80), 104, 20, P.orange);
      });
    },

    floodlight: function () {
      return M.TextureCache.sprite('site-floodlight', M.size(40, 150), function (p) {
        var P = M.Palette;
        p.rect(M.rect(18, 0, 5, 128), P.darkGrey, { width: 1.2 });
        p.rect(M.rect(4, 124, 32, 20), P.darkGrey, { radius: 3 });
        p.rect(M.rect(8, 127, 24, 13), P.paleYellow, { radius: 2, width: 1 });
      });
    },

    /** A soft cone of light falling from a lamp head down to the ground. */
    lightCone: function (height) {
      var size = M.size(190, height);
      return M.TextureCache.sprite('site-cone-light-' + Math.trunc(height), size, function (p) {
        var path = new M.Path();
        path.addLines([pt(83, height), pt(107, height), pt(190, 0), pt(0, 0)]);
        path.closeSubpath();
        p.clipped(path, function () {
          p.gradient(p.bounds, [M.Palette.rgb(0xFFF2B8, 0.75), M.Palette.rgb(0xFFF2B8, 0.12)]);
        });
      }, { anchor: pt(0.5, 1) });
    },

    warningLight: function () {
      return M.Effects.glow(6, M.Palette.red);
    }
  };

  M.ConstructionArt = ConstructionArt;
})(globalThis.M);
