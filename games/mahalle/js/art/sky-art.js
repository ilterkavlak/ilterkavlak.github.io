// Port of Art/SkyArt.swift. Things that fly: clouds, planes, a helicopter, balloons, birds and rockets. All face
// right; flip with xScale to fly left.
(function (M) {
  'use strict';

  var P = M.Palette;

  function cloud(variant) {
    var puffs = [
      [[40, 30, 24], [72, 44, 32], [108, 34, 26], [134, 26, 18]],
      [[34, 28, 20], [62, 40, 28], [96, 46, 30], [130, 32, 22]],
      [[36, 26, 18], [66, 36, 26], [96, 30, 20]]
    ];
    var shape = puffs[variant % puffs.length];
    var width = (shape.length ? Math.max.apply(null, shape.map(function (s) { return s[0] + s[2]; })) : 120) + 12;
    var size = M.size(width, 86);
    return M.TextureCache.sprite('skyx-cloud-' + (variant % puffs.length), size, function (p) {
      // Soft puffs with no outline: a bluish-grey belly, white tops catching the sun.
      var base = M.rect(14, 6, width - 28, 26);
      p.rect(base, P.rgb(0xDCE6F0, 0.95), { radius: 13, outline: null });
      shape.forEach(function (s) {
        var x = s[0], y = s[1], r = s[2];
        p.glow(M.pt(x, y), r * 1.25, P.rgb(0xFFFFFF, 0.35));
        p.circle(M.pt(x, y - 2), r, P.rgb(0xE3EBF3, 0.98), { outline: null });
        p.circle(M.pt(x - r * 0.12, y + r * 0.1), r * 0.86, P.rgb(0xFFFFFF, 0.97), { outline: null });
      });
    }, { anchor: M.pt(0.5, 0.3) });
  }

  /** A propeller plane towing a banner, flying left; only the plane is mirrored so the text reads. */
  function bannerPlane(text) {
    var node = new M.Node();
    var plane = M.TextureCache.sprite('skyx-prop-plane', M.size(82, 44), function (p) {
      p.rect(M.rect(6, 12, 70, 18), P.white, { radius: 9 });
      p.polygon([M.pt(8, 18), M.pt(2, 38), M.pt(14, 38), M.pt(24, 24)], P.red, { width: 1.6 });
      p.polygon([M.pt(34, 16), M.pt(48, 2), M.pt(56, 2), M.pt(50, 16)], P.red, { width: 1.4 });
      for (var i = 0; i < 4; i++) p.circle(M.pt(32 + i * 9, 24), 2.4, P.windowBlue, { width: 1 });
      p.rect(M.rect(76, 8, 4, 28), P.darkGrey, { radius: 2, width: 1 });
    }, { anchor: M.pt(0.5, 0.4) });
    plane.xScale = -1;
    node.addChild(plane);
    var banner = M.TextureCache.sprite('skyx-banner-' + text, M.size(190, 34), function (p) {
      p.line([M.pt(0, 17), M.pt(38, 17)], P.darkGrey, { width: 1.2 });
      p.rect(M.rect(38, 5, 146, 24), P.white, { radius: 3 });
      p.text(text, M.pt(111, 17), 16, { color: P.red });
      p.polygon([M.pt(188, 5), M.pt(184, 17), M.pt(188, 29)], P.white, { width: 1.2 });
    }, { anchor: M.pt(0, 0.5) });
    banner.position = M.pt(40, 0);
    node.addChild(banner);
    return node;
  }

  function jet() {
    return M.TextureCache.sprite('skyx-jet', M.size(110, 40), function (p) {
      p.rect(M.rect(8, 12, 96, 16), P.white, { radius: 8 });
      p.polygon([M.pt(12, 18), M.pt(4, 36), M.pt(16, 36), M.pt(28, 22)], P.blue, { width: 1.4 });
      p.polygon([M.pt(46, 16), M.pt(64, 2), M.pt(74, 2), M.pt(66, 16)], P.blue, { width: 1.4 });
      for (var i = 0; i < 6; i++) p.circle(M.pt(38 + i * 9, 22), 2, P.windowBlue, { width: 0.8 });
      p.rect(M.rect(92, 18, 8, 6), P.windowBlue, { radius: 2, width: 1 });
    }, { anchor: M.pt(0.5, 0.4) });
  }

  function helicopterBody() {
    return M.TextureCache.sprite('skyx-heli', M.size(120, 56), function (p) {
      p.line([M.pt(46, 4), M.pt(92, 4)], null, { width: 3 });
      p.line([M.pt(56, 4), M.pt(60, 14)], null, { width: 2.4 });
      p.line([M.pt(84, 4), M.pt(80, 14)], null, { width: 2.4 });
      p.rect(M.rect(4, 26, 54, 8), P.teal, { radius: 4 });
      p.rect(M.rect(0, 24, 12, 20), P.teal, { radius: 4 });
      p.ellipse(M.rect(44, 12, 72, 38), P.teal, { width: 2 });
      p.ellipse(M.rect(82, 22, 28, 22), P.windowBlue, { width: 1.6 });
      p.rect(M.rect(76, 48, 8, 6), P.darkGrey, { radius: 2, width: 1 });
    }, { anchor: M.pt(0.55, 0.2) });
  }

  function rotor() {
    return M.TextureCache.sprite('skyx-rotor', M.size(120, 6), function (p) {
      p.rect(M.rect(1, 1, 118, 4), P.darkGrey, { radius: 2, width: 1 });
    }, { anchor: M.pt(0.5, 0.5) });
  }

  /** balloon(colors): envelope, stripes and band colours. */
  function balloon(colors) {
    var key = colors.map(function (c) { return M.Palette.key(c); }).join('-');
    return M.TextureCache.sprite('skyx-balloon-' + key, M.size(90, 130), function (p) {
      p.rect(M.rect(32, 2, 26, 20), P.brown, { radius: 3 });
      p.line([M.pt(34, 20), M.pt(22, 50)], null, { width: 1.2 });
      p.line([M.pt(56, 20), M.pt(68, 50)], null, { width: 1.2 });
      var envelope = new M.Path();
      envelope.move(M.pt(34, 40));
      envelope.addCurve(M.pt(45, 128), M.pt(-10, 70), M.pt(0, 128));
      envelope.addCurve(M.pt(56, 40), M.pt(90, 128), M.pt(100, 70));
      envelope.closeSubpath();
      p.path(envelope, colors[0], { width: 0 });
      p.clipped(envelope, function () {
        var i = 0;
        for (var x = 6; x < 90; x += 16, i++) {
          if (i % 2 === 0) p.rect(M.rect(x, 0, 16, 130), colors[1], { outline: null });
        }
        p.rect(M.rect(0, 70, 90, 10), colors[2], { outline: null });
      });
      p.path(envelope, null, { width: 2 });
    });
  }

  function flame() {
    return M.TextureCache.sprite('skyx-flame', M.size(16, 26), function (p) {
      var path = new M.Path();
      path.move(M.pt(8, 1));
      path.addQuadCurve(M.pt(8, 25), M.pt(-6, 8));
      path.addQuadCurve(M.pt(8, 1), M.pt(22, 8));
      p.path(path, P.orange, { outline: P.red, width: 1.2 });
      p.ellipse(M.rect(5, 3, 6, 11), P.paleYellow, { outline: null });
    });
  }

  function birdSize(gull) {
    return gull ? M.size(44, 27) : M.size(30, 20);
  }

  /** bird(wingsUp, gull): a texture; the caller sizes its sprite with birdSize(gull). */
  function bird(wingsUp, gull) {
    var size = birdSize(gull);
    return M.TextureCache.texture('skyx-bird-' + wingsUp + '-' + gull, size, function (p) {
      var w = size.width;
      var h = size.height;
      var mid = M.pt(w / 2, h * 0.4);
      var tip = wingsUp ? h - 4 : 4;
      var path = new M.Path();
      path.move(M.pt(4, tip));
      path.addQuadCurve(mid, M.pt(w * 0.3, wingsUp ? h - 2 : h * 0.5));
      path.addQuadCurve(M.pt(w - 4, tip), M.pt(w * 0.7, wingsUp ? h - 2 : h * 0.5));
      p.path(path, null, { outline: P.outline, width: gull ? 4.4 : 2.6 });
      if (gull) {
        p.path(path, null, { outline: P.white, width: 2 });
        p.circle(M.pt(mid.x + 2, mid.y), 2, P.yellow, { width: 0.8 });
      }
    });
  }

  function rocket() {
    return M.TextureCache.sprite('skyx-rocket', M.size(44, 96), function (p) {
      p.polygon([M.pt(8, 4), M.pt(14, 30), M.pt(14, 8)], P.red, { width: 1.6 });
      p.polygon([M.pt(36, 4), M.pt(30, 30), M.pt(30, 8)], P.red, { width: 1.6 });
      var body = new M.Path();
      body.move(M.pt(13, 8));
      body.addLine(M.pt(31, 8));
      body.addLine(M.pt(31, 62));
      body.addQuadCurve(M.pt(22, 94), M.pt(31, 84));
      body.addQuadCurve(M.pt(13, 62), M.pt(13, 84));
      body.closeSubpath();
      p.path(body, P.white, { width: 2 });
      p.clipped(body, function () { p.rect(M.rect(0, 70, 44, 30), P.red, { outline: null }); });
      p.path(body, null, { width: 2 });
      p.circle(M.pt(22, 48), 7, P.windowBlue, { width: 1.8 });
      p.rect(M.rect(18, 2, 8, 8), P.darkGrey, { radius: 2, width: 1.2 });
    });
  }

  M.SkyArt = {
    cloud: cloud,
    bannerPlane: bannerPlane,
    jet: jet,
    helicopterBody: helicopterBody,
    rotor: rotor,
    balloon: balloon,
    flame: flame,
    birdSize: birdSize,
    bird: bird,
    rocket: rocket
  };
})(globalThis.M);
