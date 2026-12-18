// HillTownShops.swift
(function (M) {
  'use strict';
  var P = M.Palette;

  /**
   * The main-street shop row along the top sidewalk: each shop has a sign, a lit window in the
   * evening, a door people go in through, a shopkeeper and its own little show when tapped.
   */
  var HillTownShops = {
    base: M.HillTownDistrict.shopBase,
    z: M.WorldLayout.zPosition(520),

    build: function (scene) {
      bakery(scene);
      cafe(scene);
      greengrocer(scene);
      florist(scene);
      pharmacy(scene);
      HillTownShops.school(scene);
      library(scene);
      postOffice(scene);
      HillTownShops.fireStation(scene);
      M.HillTownStreet.build(scene);
    },

    /**
     * Places a shop front and its spots and lights; `action` is its show when tapped. Returns
     * [sprite, placed]. Options: hours ([opens, closes], 8…19 by default).
     */
    place: function (scene, kind, left, shop, worker, display, action, o) {
      var hours = (o && o.hours) || [8, 19];
      var z = HillTownShops.z;
      var sprite = M.BuildingArt.shop(shop, kind, display);
      var placed = new Placed(M.pt(left, HillTownShops.base), shop);
      scene.addThing(kind, sprite, placed.origin, function () { return action(placed); }, { z: z });
      [shop.shopWindow, shop.door].forEach(function (rect) {
        scene.addLight(M.HillTownArt.warmGlow(rect.size), M.add(placed.origin, rect.origin), z, function () {
          var clock = scene.town.clock;
          return clock.daylight < 0.6 && clock.time > 0.5 && clock.hour < 22;
        });
      });
      shop.upperWindows.forEach(function (window) {
        if (window.minY > 62) scene.addWindow(window.insetBy(1, 1).offsetBy(left, HillTownShops.base), z);
      });
      scene.addSpot(placed.doorstep, 'shop', new M.Spot.Options({ capacity: 3, opens: hours[0], closes: hours[1] }));
      if (worker) {
        scene.addSpot(
          M.pt(left + 18, M.WorldLayout.sidewalkTopY + 8), 'work',
          new M.Spot.Options({ opens: hours[0] - 0.5, closes: hours[1], roles: [worker] }));
      }
      return [sprite, placed];
    }
  };

  function Placed(origin, shop) {
    this.origin = origin;
    this.shop = shop;
  }
  Placed.prototype = {
    get doorstep() { return M.pt(this.origin.x + this.shop.door.midX, this.origin.y + 6); },
    get roof() { return M.pt(this.origin.x + this.shop.width / 2, this.origin.y + this.shop.height); }
  };
  HillTownShops.Placed = Placed;

  function bakery(scene) {
    var shop = new M.BuildingArt.Shop(150, 128, P.cream, 'FIRIN', P.orange, [P.orange, P.white]);
    HillTownShops.place(scene, 'bakery', 1490, shop, 'baker', function (p, r) {
      p.rect(M.rect(r.minX, r.minY, r.width, 12), P.brown, { outline: null });
      for (var i = 0; i < 4; i++) {
        var x = r.minX + 12 + i * 22;
        p.ellipse(M.rect(x - 9, r.minY + 10, 18, 9), P.rgb(0xE0A050), { width: 1.2 });
        p.circle(M.pt(x, r.minY + 28), 6, P.rgb(0xD08A3A), { width: 1.2 });
        p.circle(M.pt(x, r.minY + 28), 2.5, P.windowBlue, { outline: null });
      }
    }, function (placed) {
      scene.effects.smoke(placed.roof, 2, { color: P.white });
      scene.throwOut('bread', M.HillTownArt.bread(), placed.doorstep, 14);
      return M.A.sequence([
        scene.sound('pop'),
        M.A.wait(0.5), scene.sound('ding'), M.A.wait(1.5)
      ]);
    }, { hours: [6, 20] });
  }

  function cafe(scene) {
    var base = HillTownShops.base;
    var shop = new M.BuildingArt.Shop(140, 122, P.rgb(0xD8ECFF), 'KAFE', P.teal, [P.teal, P.white]);
    HillTownShops.place(scene, 'cafe', 1655, shop, 'waiter', function (p, r) {
      p.rect(M.rect(r.minX, r.minY, r.width, 14), P.brown, { outline: null });
      for (var i = 0; i < 3; i++) {
        var x = r.minX + 16 + i * 26;
        p.rect(M.rect(x - 6, r.minY + 14, 12, 10), P.white, { radius: 2, width: 1.2 });
        p.circle(M.pt(x, r.minY + 30), 6, P.pink, { width: 1.2 });
      }
    }, function (placed) {
      scene.effects.smoke(M.add(placed.doorstep, M.pt(-40, 50)), 1.5, { color: P.white });
      return M.A.sequence([scene.sound('clicks'), M.A.wait(1.5)]);
    });
    [1838, 1902].forEach(function (x, index) {
      scene.addThing('cafe', M.HillTownArt.cafeTable(), M.pt(x, base - 4), function (thing) {
        scene.effects.smoke(M.add(thing.worldPosition, M.pt(0, 26)), 1.2, { color: P.white });
        return M.A.sequence([scene.sound('clicks'), M.A.wait(1)]);
      }, { z: M.WorldLayout.zPosition(base - 4) });
      scene.addSpot(M.pt(x - 18, base - 8), 'sit', new M.Spot.Options({ opens: 8, closes: 21, facing: 1 }));
      scene.addSpot(M.pt(x + 18, base - 8), 'sit', new M.Spot.Options({ opens: 8, closes: 21, facing: -1 }));
      if (index === 0) {
        scene.addSpot(M.pt(x + 30, base - 10), 'chat', new M.Spot.Options({ capacity: 2, opens: 8, closes: 21 }));
      }
    });
  }

  function greengrocer(scene) {
    var shop = new M.BuildingArt.Shop(140, 118, P.rgb(0xE6F5D7), 'MANAV', P.green, [P.green, P.white]);
    var stall = M.HillTownArt.fruitStall();
    stall.position = M.pt(31, -6);
    stall.zPosition = 0.2;
    var placedShop = HillTownShops.place(scene, 'greengrocer', 1970, shop, 'greengrocer', function (p, r) {
      [P.red, P.orange, P.yellow, P.green, P.purple].forEach(function (color, i) {
        var x = r.minX + 10 + i * 16;
        p.rect(M.rect(x - 7, r.minY, 14, 10), P.brown, { width: 1 });
        [-3, 3].forEach(function (dx) { p.circle(M.pt(x + dx, r.minY + 13), 4, color, { width: 1 }); });
      });
    }, function (placed) {
      scene.throwOut('fruit', fruit(), M.pt(placed.origin.x + 31, placed.origin.y), 22);
      return M.A.sequence([
        scene.sound('boing'),
        M.A.run(function () {
          stall.run(M.A.sequence([M.A.moveBy(0, 8, 0.15), M.A.moveBy(0, -8, 0.15)]));
        }),
        M.A.wait(1.2)
      ]);
    });
    placedShop[0].addChild(stall);
  }

  function fruit() {
    return M.TextureCache.sprite('town-apple', M.size(14, 15), function (p) {
      p.circle(M.pt(7, 6.5), 6, P.red, { width: 1.2 });
      p.line([M.pt(7, 12), M.pt(8, 14.5)], P.darkBrown, { width: 1.4 });
      p.ellipse(M.rect(8, 11, 5, 3), P.green, { width: 0.8 });
    }, { anchor: M.pt(0.5, 0.5) });
  }

  function florist(scene) {
    var shop = new M.BuildingArt.Shop(120, 112, P.rgb(0xFCE1E4), 'ÇİÇEKÇİ', P.pink, [P.pink, P.white]);
    var pots = M.HillTownArt.flowerPots();
    pots.position = M.pt(30, -4);
    pots.zPosition = 0.2;
    var placedShop = HillTownShops.place(scene, 'florist', 2120, shop, 'florist', function (p, r) {
      for (var i = 0; i < 6; i++) {
        var x = r.minX + 8 + i * 11;
        p.line([M.pt(x, r.minY), M.pt(x, r.minY + 22)], P.green, { width: 1.4 });
        p.circle(M.pt(x, r.minY + 24), 4, P.clothes[i], { width: 1 });
      }
    }, function () {
      return M.A.sequence([
        scene.sound('magic'),
        M.A.run(function () { pots.run(M.A.sequence([M.A.scaleTo(1.3, 0.2), M.A.scaleTo(1, 0.3)])); }),
        M.A.wait(1.2)
      ]);
    });
    placedShop[0].addChild(pots);
  }

  function pharmacy(scene) {
    var z = HillTownShops.z;
    var shop = new M.BuildingArt.Shop(110, 120, P.white, 'ECZANE', P.red, null);
    var cross = M.TextureCache.sprite('town-pharmacy-cross', M.size(26, 26), function (p) {
      p.rect(M.rect(9, 1, 8, 24), P.teal, { radius: 2, width: 1.5 });
      p.rect(M.rect(1, 9, 24, 8), P.teal, { radius: 2, width: 1.5 });
      p.rect(M.rect(10, 10, 6, 6), P.teal, { outline: null });
    }, { anchor: M.pt(0.5, 0.5) });
    cross.position = M.pt(96, 132);
    cross.zPosition = 0.2;
    var bracket = M.TextureCache.sprite('town-pharmacy-bracket', M.size(4, 22), function (p) {
      p.rect(M.rect(0.5, 0, 3, 22), P.darkGrey, { outline: null });
    });
    bracket.position = M.pt(96, 112);
    var placedShop = HillTownShops.place(scene, 'pharmacy', 2250, shop, 'pharmacist', function (p, r) {
      for (var row = 0; row < 2; row++) {
        var y = r.minY + 6 + row * 16;
        p.line([M.pt(r.minX, y), M.pt(r.maxX, y)], P.lightGrey, { width: 2 });
        for (var i = 0; i < 5; i++) {
          p.rect(
            M.rect(r.minX + 5 + i * 10, y + 1, 6, 10),
            [P.teal, P.white, P.pink][(i + row) % 3], { radius: 1.5, width: 0.9 });
        }
      }
    }, function () {
      return M.A.sequence([
        scene.sound('chime'), M.A.run(function () { cross.run(M.A.rotateBy(Math.PI * 2, 0.8)); }),
        M.A.wait(1)
      ]);
    }, { hours: [8, 21] });
    var sprite = placedShop[0], placed = placedShop[1];
    sprite.addChild(bracket);
    M.NightShade.markLight(cross);
    sprite.addChild(cross);
    var glow = M.Effects.halo(30);
    glow.color = P.teal;
    glow.colorBlendFactor = 0.7;
    scene.addLight(glow, M.add(placed.origin, M.pt(96, 132)), z, function () {
      return scene.town.clock.daylight < 0.5;
    });
  }

  function library(scene) {
    var shop = new M.BuildingArt.Shop(130, 128, P.rgb(0xE6DDF5), 'KÜTÜPHANE', P.purple, [P.purple, P.white]);
    HillTownShops.place(scene, 'library', 2650, shop, 'librarian', function (p, r) {
      for (var row = 0; row < 2; row++) {
        var y = r.minY + 2 + row * 19;
        p.line([M.pt(r.minX, y), M.pt(r.maxX, y)], P.brown, { width: 2 });
        for (var i = 0; i < 12; i++) {
          p.rect(
            M.rect(r.minX + 3 + i * 6.5, y + 1, 5, 14 - (i % 3) * 2),
            P.clothes[(i + row * 3) % 9], { radius: 0.5, width: 0.7 });
        }
      }
    }, function (placed) {
      [P.red, P.blue, P.yellow].forEach(function (color) {
        scene.throwOut('book', M.HillTownArt.book(color), placed.doorstep, 20);
      });
      return M.A.sequence([scene.sound('twinkle'), M.A.wait(1.4)]);
    }, { hours: [9, 19] });
  }

  function postOffice(scene) {
    var shop = new M.BuildingArt.Shop(110, 124, P.rgb(0xFFF3D6), 'POSTANE', P.blue, [P.yellow, P.blue]);
    var mailboxPoint = M.pt(2884, M.WorldLayout.sidewalkTopY + 6);
    HillTownShops.place(scene, 'postOffice', 2790, shop, 'postman', function (p, r) {
      for (var i = 0; i < 3; i++) {
        p.rect(
          M.rect(r.minX + 6 + i * 18, r.minY, 15, 13 + (i % 2) * 6),
          P.rgb(0xC99A63), { radius: 1, width: 1 });
      }
    }, function (placed) {
      var letter = M.HillTownArt.letter();
      return M.A.sequence([
        scene.sound('up'),
        M.A.run(function () {
          // Thrown into the letterbox's slot, where it drops out of sight.
          letter.zPosition = M.WorldLayout.zPosition(mailboxPoint.y) - 0.01;
          scene.effects.toss(letter, M.add(placed.doorstep, M.pt(0, 20)), M.add(mailboxPoint, M.pt(0, 34)));
        }),
        M.A.wait(1.2)
      ]);
    });
    scene.addThing('mailbox', M.HillTownArt.mailbox(), mailboxPoint, function (thing) {
      scene.throwOut('letter', M.HillTownArt.letter(), thing.worldPosition, 34);
      return M.A.sequence([
        scene.sound('pop'), M.A.moveBy(0, 6, 0.1), M.A.moveBy(0, -6, 0.1),
        M.A.wait(0.8)
      ]);
    }, { hitPadding: 16 });
  }

  M.HillTownShops = HillTownShops;
})(globalThis.M);
