// The soft drawings particles are made of. Most are white so a sprite's colour tints them; each is drawn once.
(function (M) {
  'use strict';

  var P = function () { return M.Palette; };
  function white(alpha) { return M.Palette.rgb(0xFFFFFF, alpha); }
  function tex(key, w, h, draw, scale) {
    return M.TextureCache.texture(key, M.size(w, h), draw, scale ? { scale: scale } : undefined);
  }

  var EffectTextures = {

    /** A billow of smoke: a few soft lobes, lit from above and shadowed below, so tinted it still looks round. */
    billow: function (variant) {
      var side = 48;
      return tex('fx-billow-' + variant, side, side, function (p) {
        var random = new M.SeededRandom(variant * 7919 + 17);
        var c = side / 2;
        var lobes = [{ center: M.pt(c, c), radius: side * 0.25 }];
        var count = 3 + variant % 3;
        for (var i = 0; i < count; i++) {
          var angle = i / count * 2 * Math.PI + random.double(-0.4, 0.4);
          var reach = side * random.double(0.1, 0.17);
          lobes.push({ center: M.pt(c + Math.cos(angle) * reach, c + Math.sin(angle) * reach), radius: side * random.double(0.13, 0.19) });
        }
        lobes.forEach(function (l) {
          p.glowStops(M.pt(l.center.x + l.radius * 0.12, l.center.y - l.radius * 0.18), l.radius * 1.1, [
            [P().rgb(0xB9BDC5, 0.95), 0], [P().rgb(0xB9BDC5, 0.85), 0.55], [P().rgb(0xB9BDC5, 0), 1]
          ]);
        });
        lobes.forEach(function (l) {
          p.glowStops(M.pt(l.center.x - l.radius * 0.1, l.center.y + l.radius * 0.14), l.radius * 0.95,
            [[white(1), 0], [white(0.9), 0.5], [white(0), 1]]);
        });
      }, 1.5);
    },

    billowVariants: 4,

    /** A soft round puff fading out to its edge: steam, mist, dust. */
    get puff() {
      return tex('fx-puff', 32, 32, function (p) {
        p.glowStops(M.pt(16, 16), 16, [[white(0.9), 0], [white(0.55), 0.4], [white(0.15), 0.75], [white(0), 1]]);
      }, 1.5);
    },

    /** The tap ring: a clear white band with a faint dark rim, so it shows on light ground too. */
    get tapRing() {
      return tex('fx-tap-ring', 64, 64, function (p) {
        p.glowStops(M.pt(32, 32), 32, [
          [white(0), 0], [white(0), 0.72], [white(0.95), 0.8], [white(0.95), 0.85],
          [P().rgb(0x203040, 0.22), 0.9], [P().rgb(0x203040, 0), 1]
        ]);
      }, 2);
    },

    /** A ripple on water, seen from the side (squash it): a dark trough inside a bright crest. */
    get waterRing() {
      return tex('fx-water-ring', 64, 64, function (p) {
        p.glowStops(M.pt(32, 32), 32, [
          [white(0), 0], [white(0), 0.58], [P().rgb(0x1C4E6E, 0.22), 0.7],
          [P().rgb(0x1C4E6E, 0), 0.77], [white(0.85), 0.86], [white(0), 1]
        ]);
      }, 2);
    },

    /** A drop of water caught moving: a bright head at the right with a fading tail, for a sprite that turns to face its flight. */
    get droplet() {
      return tex('fx-droplet', 14, 5, function (p) {
        var body = M.Path.roundedRect(M.rect(0.5, 0.6, 13, 3.8), 1.9, 1.9);
        p.clipped(body, function () {
          p.gradient(M.rect(0, 0, 14, 5), [P().rgb(0xCDEBFA, 0), P().rgb(0xB5E0F7, 0.75), P().rgb(0xE9F7FF)], { vertical: false });
        });
        p.circle(M.pt(11.6, 2.5), 1.9, P().rgb(0xDDF3FF), { outline: P().rgb(0x5FA9D6), width: 0.5 });
        p.circle(M.pt(11.9, 3.2), 0.7, white(0.95), { outline: null });
      });
    },

    /** A tiny round spark of light, white in the middle. */
    get glint() {
      return tex('fx-glint', 16, 16, function (p) {
        p.glowStops(M.pt(8, 8), 8, [[white(1), 0], [white(0.9), 0.18], [white(0.35), 0.45], [white(0), 1]]);
      }, 2);
    },

    /** A soap bubble: nearly clear, a thin rainbow skin round the edge and a window of light on top. */
    get bubble() {
      return tex('fx-soap-bubble', 32, 32, function (p) {
        var c = M.pt(16, 16), r = 15;
        p.glowStops(c, r, [[white(0.04), 0], [white(0.08), 0.7], [P().rgb(0xDDF0FF, 0.3), 0.95], [white(0), 1]]);
        var sheen = [0xFF9AD5, 0xFFE58A, 0x9AF0D0, 0x9AD0FF, 0xC9A0FF, 0xFF9AD5];
        var segments = 60;
        for (var i = 0; i < segments; i++) {
          var u = i / segments;
          var k = u * (sheen.length - 1);
          var color = P().mix(P().rgb(sheen[Math.floor(k)], 0.6), P().rgb(sheen[Math.min(sheen.length - 1, Math.floor(k) + 1)], 0.6), k - Math.floor(k));
          var start = u * 2 * Math.PI + 0.6;
          p.arc(c, r - 1.4, start, start + 2 * Math.PI / segments + 0.02, color, { width: 1.8 });
        }
        p.circle(c, r - 0.3, white(0), { outline: white(0.55), width: 0.6 });
        p.context.saveGState();
        p.context.translateBy(c.x - 5.5, c.y + 6);
        p.context.rotate(0.7);
        p.ellipse(M.rect(-4.2, -1.8, 8.4, 3.6), white(0.85), { outline: null });
        p.context.restoreGState();
        p.circle(M.pt(c.x + 7, c.y - 7.5), 1.3, white(0.6), { outline: null });
      });
    },

    /** A heart with a shine on its left lobe. */
    get heart() {
      return tex('fx-heart', 16, 15, function (p) {
        var path = new M.Path();
        path.move(M.pt(8, 1.2));
        path.addCurve(M.pt(8, 11.2), M.pt(-4.4, 8), M.pt(3.4, 17));
        path.addCurve(M.pt(8, 1.2), M.pt(12.6, 17), M.pt(20.4, 8));
        p.path(path, M.Palette.red, { width: 1.2 });
        p.context.saveGState();
        p.context.translateBy(4.6, 10.4);
        p.context.rotate(0.6);
        p.ellipse(M.rect(-1.8, -1, 3.6, 2), white(0.7), { outline: null });
        p.context.restoreGState();
      });
    },

    /** A small solid dot of `color` (crumbs, grain, sand). */
    dot: function (radius, color) {
      return tex('fx-dot-' + radius + '-' + M.Palette.key(color), radius * 2, radius * 2, function (p) {
        p.circle(M.pt(radius, radius), radius - 0.5, color, { outline: null });
      });
    }
  };

  M.EffectTextures = EffectTextures;
})(globalThis.M);
