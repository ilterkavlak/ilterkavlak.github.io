// Terrain.swift
(function (M) {
  'use strict';

  var pt = M.pt;

  /** The ground everything stands on: sea, beach, promenade, hills, road, park, paving, track. */
  var Terrain = {
    tileWidth: 1024,

    build: function (scene) {
      var W = M.WorldLayout, world = W.size;
      Terrain.paint(scene, 'far-hills', M.rect(1280, 380, world.width - 1280, 500), W.Layer.farBackground + 2, function (p) {
        farHills(p);
      });
      Terrain.paint(scene, 'sea', M.rect(0, 250, 1450, W.horizon - 250), W.Layer.farBackground + 1, function (p) {
        sea(p);
      });
      Terrain.paint(scene, 'hill', M.rect(1440, 470, world.width - 1440, 420), W.Layer.ground, function (p) {
        hill(p);
      });
      Terrain.paint(scene, 'ground', M.rect(0, 0, world.width, 560), W.Layer.ground + 1, function (p) {
        beach(p);
        promenade(p);
        road(p);
        park(p);
        cityPaving(p);
        track(p);
      });
    },

    /** Draws a large area as tiles, so no texture exceeds GPU limits. `draw` uses world coordinates. */
    paint: function (scene, key, rect, z, draw) {
      var x = rect.minX;
      while (x < rect.maxX) {
        var width = Math.min(Terrain.tileWidth, rect.maxX - x);
        var tile = M.rect(x, rect.minY, width, rect.height);
        var texture = M.TextureCache.texture(key + '-' + Math.trunc(x), tile.size, (function (tile) {
          return function (p) {
            p.context.translateBy(-tile.minX, -tile.minY);
            draw(new M.Painter(p.ctx, M.size(tile.maxX, tile.maxY)));
          };
        })(tile), { scale: 1.5 });
        var sprite = new M.Sprite(texture, tile.size);
        sprite.anchorPoint = pt(0, 0);
        sprite.position = tile.origin;
        sprite.zPosition = z;
        scene.addChild(sprite);
        x += width;
      }
    },

    hillTop: function (x) {
      return M.WorldLayout.hillTop(x);
    }
  };

  /** Distant hills behind the town; their left end slopes down to the quay as the bay's coast. */
  function farHills(p) {
    var W = M.WorldLayout, P = M.Palette;
    var coastX = W.coastX(388);
    var far = new M.Path();
    far.move(pt(coastX, 388));
    var x = coastX;
    while (x <= 5700) {
      var headland = 70 * Math.exp(-Math.pow((x - 1480) / 170, 2));
      var ridge = 760 + 50 * Math.sin(x / 260) + 30 * Math.sin(x / 97) + headland;
      far.addLine(pt(x, Math.min(ridge, 388 + (x - coastX) * 2.5)));
      x += 20;
    }
    far.addLine(pt(5700, 470));
    far.addLine(pt(W.roadStart, 470));
    far.addLine(pt(W.roadStart, 388));
    far.closeSubpath();
    p.path(far, P.rgb(0xA8D99B), { outline: P.rgb(0x7FB878), width: 2 });
    for (var i = 0; i < 26; i++) {
      var tx = 1500 + i * 165 + ((i * 53) % 60);
      var ty = 750 + 40 * Math.sin(tx / 260);
      p.circle(pt(tx, ty), 12, P.rgb(0x86C47D), { outline: P.rgb(0x6FAF6A), width: 1.5 });
    }
  }

  function sea(p) {
    var W = M.WorldLayout, P = M.Palette;
    var rect = M.rect(0, 250, 1450, W.horizon - 250);
    p.gradient(rect, [P.rgb(0x2F8ED0), P.rgb(0x46B0E2), P.rgb(0x7FD0EE)]);
    p.line([pt(0, W.horizon - 1), pt(rect.maxX, W.horizon - 1)], P.rgb(0xFFFFFF, 0.6), { width: 2 });
    var random = new M.SeededRandom(11);
    for (var i = 0; i < 90; i++) {
      var x = random.double(20, rect.maxX - 40);
      var y = random.double(300, W.horizon - 20);
      var w = random.double(12, 26);
      var path = new M.Path();
      path.move(pt(x, y));
      path.addQuadCurve(pt(x + w, y), pt(x + w / 2, y + 5));
      p.path(path, null, { outline: P.rgb(0xFFFFFF, 0.55), width: 1.6 });
    }
  }

  function beach(p) {
    var W = M.WorldLayout, P = M.Palette;
    var sand = new M.Path();
    sand.move(pt(0, 0));
    var x = 0;
    while (x <= W.promenade.lowerBound + 20) {
      sand.addLine(pt(x, W.shoreline(x)));
      x += 20;
    }
    sand.addLine(pt(W.promenade.lowerBound + 20, 0));
    sand.closeSubpath();
    p.path(sand, P.sand, { outline: null });
    var wet = new M.Path();
    x = 0;
    wet.move(pt(0, W.shoreline(0)));
    while (x <= W.promenade.lowerBound) {
      wet.addLine(pt(x, W.shoreline(x)));
      x += 20;
    }
    p.path(wet, null, { outline: P.wetSand, width: 14 });
    p.path(wet, null, { outline: P.white, width: 3 });
    var random = new M.SeededRandom(5);
    for (var i = 0; i < 60; i++) {
      var dx = random.double(10, 860);
      var dy = random.double(10, W.shoreline(dx) - 20);
      p.circle(pt(dx, dy), 1.4, P.wetSand, { outline: null });
    }
  }

  function promenade(p) {
    var W = M.WorldLayout, P = M.Palette;
    var rect = M.rect(W.promenade.lowerBound, 0, W.roadStart - W.promenade.lowerBound + 10, 386);
    p.rect(rect, P.paving, { outline: null });
    var y = 20;
    while (y < rect.maxY) {
      p.line([pt(rect.minX, y), pt(rect.maxX, y)], P.rgb(0xD5C9B3), { width: 1 });
      y += 28;
    }
    p.rect(M.rect(rect.minX, 372, W.seaRight - rect.minX + 30, 16), P.rgb(0xB9AE9C), { width: 1.5 });
    p.rect(M.rect(rect.minX - 10, 0, 14, 380), P.rgb(0xB9AE9C), { width: 1.5 });
  }

  function hill(p) {
    var W = M.WorldLayout, P = M.Palette;
    var path = new M.Path();
    path.move(pt(1440, 470));
    var x = 1440;
    while (x <= W.construction.lowerBound + 40) {
      path.addLine(pt(x, Math.min(Terrain.hillTop(x), 470 + (x - 1440) * 1.2)));
      x += 16;
    }
    path.addLine(pt(W.construction.lowerBound + 40, 470));
    path.closeSubpath();
    p.path(path, P.lightGreen, { outline: P.green, width: 3 });
    var site = M.rect(W.construction.lowerBound, 470, W.size.width - W.construction.lowerBound, 260);
    var dirt = new M.Path();
    dirt.move(pt(site.minX, 470));
    dirt.addLine(pt(site.minX, W.siteTop.start));
    dirt.addQuadCurve(pt(site.maxX, W.siteTop.end), pt(site.midX, W.siteTop.control));
    dirt.addLine(pt(site.maxX, 470));
    dirt.closeSubpath();
    p.path(dirt, P.rgb(0xE3B877), { outline: P.rgb(0xC9995A), width: 2 });
    var random = new M.SeededRandom(9);
    for (var i = 0; i < 140; i++) {
      var gx = random.double(1460, W.construction.lowerBound);
      var gy = random.double(500, Terrain.hillTop(gx) - 6);
      p.line([pt(gx, gy), pt(gx + 2, gy + 5)], P.green, { width: 1.3 });
    }
  }

  function road(p) {
    var W = M.WorldLayout, P = M.Palette;
    var start = W.roadStart;
    var end = W.size.width;
    p.rect(M.rect(start, 375, end - start, 25), P.rgb(0xD9D4CC), { outline: null });
    p.rect(M.rect(start, 470, end - start, 26), P.rgb(0xD9D4CC), { outline: null });
    p.rect(M.rect(start, W.roadBottom, end - start, W.roadTop - W.roadBottom), P.asphalt, { outline: null });
    [W.roadBottom, W.roadTop].forEach(function (y) {
      p.line([pt(start, y), pt(end, y)], P.rgb(0xB0AAA0), { width: 3 });
    });
    var x = start + 10;
    while (x < end) {
      p.rect(M.rect(x, 433, 26, 4), P.white, { outline: null });
      x += 54;
    }
    W.crosswalks.forEach(function (cx) {
      var y = W.roadBottom + 4;
      while (y < W.roadTop - 4) {
        p.rect(M.rect(cx - 26, y, 52, 6), P.white, { outline: null });
        y += 11;
      }
    });
  }

  function park(p) {
    var W = M.WorldLayout, P = M.Palette;
    var rect = M.rect(W.park.lowerBound, 0, W.park.upperBound - W.park.lowerBound, 375);
    p.rect(rect, P.rgb(0x8FD07A), { outline: null });
    var random = new M.SeededRandom(3);
    for (var i = 0; i < 260; i++) {
      var gx = random.double(rect.minX, rect.maxX);
      var gy = random.double(6, 370);
      p.line([pt(gx, gy), pt(gx + 2, gy + 5)], P.green, { width: 1.3 });
    }
    var curve = W.parkPath;
    var path = new M.Path();
    path.move(curve[0]);
    path.addCurve(curve[3], curve[1], curve[2]);
    p.path(path, null, { outline: P.rgb(0xE8D3A8), width: 30 });
    W.crosswalks.forEach(function (cx) {
      if (!W.park.contains(cx)) return;
      p.rect(M.rect(cx - 15, 190, 30, 190), P.rgb(0xE8D3A8), { outline: null });
    });
  }

  function cityPaving(p) {
    var W = M.WorldLayout, P = M.Palette;
    var rect = M.rect(W.cityBlock.lowerBound, 0, W.size.width - W.cityBlock.lowerBound, 375);
    p.rect(rect, P.rgb(0xCFCBC4), { outline: null });
    var x = rect.minX;
    while (x < rect.maxX) {
      p.line([pt(x, 0), pt(x, rect.maxY)], P.rgb(0xBDB8B0), { width: 1 });
      x += 40;
    }
    var y = 0;
    while (y < rect.maxY) {
      p.line([pt(rect.minX, y), pt(rect.maxX, y)], P.rgb(0xBDB8B0), { width: 1 });
      y += 40;
    }
    var station = M.rect(W.cityBlock.lowerBound, 496, W.construction.lowerBound - W.cityBlock.lowerBound, 60);
    p.rect(station, P.rgb(0xCFCBC4), { outline: null });
  }

  function track(p) {
    var W = M.WorldLayout, P = M.Palette;
    var y = W.trackY;
    var start = W.tunnelX;
    var end = W.size.width;
    p.rect(M.rect(start, y - 10, end - start, 20), P.rgb(0xA59A8A), { outline: null });
    var x = start;
    while (x < end) {
      p.rect(M.rect(x, y - 9, 6, 18), P.darkBrown, { outline: null });
      x += 16;
    }
    [y - 5, y + 4].forEach(function (rail) {
      p.line([pt(start, rail), pt(end, rail)], P.rgb(0x6E7480), { width: 2.5 });
    });
  }

  M.Terrain = Terrain;
})(globalThis.M);
