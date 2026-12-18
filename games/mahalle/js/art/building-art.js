// Port of Art/BuildingArt.swift. Houses and shop fronts. Each texture's origin is its bottom-left corner; the
// geometry objects say where windows and doors are, so lights and taps line up with the drawing.
(function (M) {
  'use strict';

  var P = M.Palette;
  var eaves = 8;

  /** House(width, floors, wall, roof, roofHeight, windowsPerFloor, chimneyOffset); wall and roof index the palette lists. */
  function House(width, floors, wall, roof, roofHeight, windowsPerFloor, chimneyOffset) {
    this.width = width;
    this.floors = floors;
    this.wall = wall;
    this.roof = roof;
    this.roofHeight = roofHeight;
    this.windowsPerFloor = windowsPerFloor;
    this.chimneyOffset = chimneyOffset;
  }

  /** House.random(using: &random): draws in the same order as Swift so a seed builds the same street. */
  House.random = function (random) {
    var width = random.double(84, 104);
    var floors = random.chance(0.45) ? 2 : 1;
    var wall = random.int(0, P.houseWalls.length);
    var roof = random.int(0, P.roofs.length);
    var roofHeight = random.double(26, 36);
    var windowsPerFloor = random.chance(0.5) ? 2 : 3;
    var chimneyOffset = random.double(0.15, 0.3) * (random.chance(0.5) ? 1 : -1);
    return new House(width, floors, wall, roof, roofHeight, windowsPerFloor, chimneyOffset);
  };

  House.prototype = {
    get wallHeight() { return this.floors * 34 + 6; },
    get size() { return M.size(this.width + eaves * 2, this.wallHeight + this.roofHeight + 4); },
    get key() {
      return 'town-house-' + Math.trunc(this.width) + '-' + this.floors + '-' + this.wall + '-' + this.roof + '-' +
        Math.trunc(this.roofHeight) + '-' + this.windowsPerFloor + '-' + this.chimneyOffset;
    },

    get door() { return M.rect(eaves + this.width / 2 - 8, 0, 16, 26); },

    get windows() {
      var result = [];
      for (var floor = 0; floor < this.floors; floor++) {
        var y = 12 + floor * 34;
        var count = floor === 0 ? 2 : this.windowsPerFloor;
        for (var i = 0; i < count; i++) {
          var x;
          if (floor === 0) {
            x = i === 0 ? eaves + this.width * 0.22 - 7 : eaves + this.width * 0.78 - 7;
          } else {
            x = eaves + this.width * (i + 1) / (count + 1) - 7;
          }
          result.push(M.rect(x, y, 14, 16));
        }
      }
      return result;
    },

    get chimney() {
      return M.rect(eaves + this.width * (0.5 + this.chimneyOffset) - 5, this.wallHeight + this.roofHeight * 0.35, 10, this.roofHeight * 0.6);
    }
  };

  function house(house) {
    return M.TextureCache.texture(house.key, house.size, function (p) {
      var e = eaves;
      var w = house.width;
      var wallTop = house.wallHeight;
      p.rect(house.chimney, P.roofBrown, { width: 1.5 });
      p.rect(M.rect(house.chimney.minX - 1.5, house.chimney.maxY - 3, 13, 4), P.darkGrey, { width: 1.2 });
      p.rect(M.rect(e, 1, w, wallTop), P.houseWalls[house.wall], { width: 2 });
      var roof = P.roofs[house.roof];
      p.polygon([M.pt(1, wallTop - 2), M.pt(e + w * 0.5, wallTop + house.roofHeight), M.pt(e * 2 + w - 1, wallTop - 2)], roof, { width: 2 });
      p.line([M.pt(6, wallTop + 1), M.pt(e * 2 + w - 6, wallTop + 1)], P.darker(roof), { width: 1.5 });
      if (house.floors === 2) {
        p.line([M.pt(e, 40), M.pt(e + w, 40)], P.darker(P.houseWalls[house.wall], 0.12), { width: 1.5 });
      }
      house.windows.forEach(function (rect) { window(p, rect); });
      var door = house.door;
      p.rect(door, P.brown, { radius: 3, width: 1.6 });
      p.circle(M.pt(door.maxX - 4, door.midY), 1.4, P.paleYellow, { outline: null });
      p.rect(M.rect(door.minX - 3, 0, door.width + 6, 3), P.lightGrey, { width: 1 });
      if (house.floors === 1) {
        p.rect(M.rect(e + w * 0.22 - 9, 9, 18, 4), P.green, { radius: 2, width: 1 });
        p.circle(M.pt(e + w * 0.22 - 4, 14), 2, P.pink, { outline: null });
        p.circle(M.pt(e + w * 0.22 + 4, 14), 2, P.red, { outline: null });
      }
    });
  }

  function window(p, rect) {
    p.rect(rect, P.windowBlue, { radius: 2, width: 1.5 });
    p.line([M.pt(rect.midX, rect.minY), M.pt(rect.midX, rect.maxY)], P.outline, { width: 1 });
    p.line([M.pt(rect.minX, rect.midY), M.pt(rect.maxX, rect.midY)], P.outline, { width: 1 });
  }

  /** An open door, drawn over the closed one while someone says hello. */
  function openDoor() {
    return M.TextureCache.sprite('town-open-door', M.size(16, 26), function (p) {
      p.rect(M.rect(0.5, 0.5, 15, 25), P.rgb(0x3A2A1E), { radius: 3, width: 1.4 });
      p.rect(M.rect(0.5, 0.5, 5, 25), P.brown, { radius: 2, width: 1.2 });
    }, { anchor: M.pt(0, 0) });
  }

  // Shops

  /** Shop(width, height, wall, sign, signColor, awning): `awning` is `[colorA, colorB]` (Swift's tuple) or null. */
  function Shop(width, height, wall, sign, signColor, awning) {
    this.width = width;
    this.height = height;
    this.wall = wall;
    this.sign = sign;
    this.signColor = signColor;
    this.awning = awning || null;
  }

  Shop.prototype = {
    get size() { return M.size(this.width, this.height); },
    get door() { return M.rect(this.width - 34, 0, 22, 40); },
    get shopWindow() { return M.rect(10, 10, this.width - 54, 40); },
    get upperWindows() {
      var count = Math.max(1, Math.trunc((this.width - 20) / 40));
      var result = [];
      for (var i = 0; i < count; i++) {
        result.push(M.rect(10 + (this.width - 20) * (i + 0.5) / count - 8, this.height - 58, 16, 18));
      }
      return result;
    }
  };

  /** A shop front with sign, awning, a display window (filled by `display(p, glass)`) and a door. */
  function shop(shop, key, display) {
    return M.TextureCache.sprite('town-shop-' + key, shop.size, function (p) {
      var w = shop.width;
      var h = shop.height;
      p.rect(M.rect(1, 1, w - 2, h - 8), shop.wall, { width: 2 });
      p.rect(M.rect(-1, h - 10, w + 2, 9), P.darker(shop.wall, 0.18), { radius: 2, width: 1.6 });
      p.sign(shop.sign, M.pt(w / 2, h - 28), Math.min(w - 16, Array.from(shop.sign).length * 11 + 20), 18, shop.signColor);
      if (h > 110) {
        shop.upperWindows.forEach(function (rect) { if (rect.minY > 62) window(p, rect); });
      }
      var glass = shop.shopWindow;
      p.rect(glass, P.windowBlue, { radius: 2, width: 1.8 });
      p.clipped(M.Path.rect(glass.insetBy(1.5, 1.5)), function () { display(p, glass); });
      p.rect(glass, P.rgb(0x000000, 0), { radius: 2, width: 1.8 });
      p.rect(shop.door, P.rgb(0x7BB7D9), { radius: 2, width: 1.8 });
      p.line([M.pt(shop.door.midX, 2), M.pt(shop.door.midX, shop.door.maxY - 2)], P.outline, { width: 1 });
      if (shop.awning != null) {
        stripes(p, M.rect(4, 52, w - 8, 16), shop.awning[0], shop.awning[1]);
      }
    }, { anchor: M.pt(0, 0) });
  }

  function stripes(p, rect, a, b) {
    var count = Math.max(3, Math.trunc(rect.width / 14));
    var stripe = rect.width / count;
    for (var i = 0; i < count; i++) {
      var x = rect.minX + i * stripe;
      p.polygon([
        M.pt(x, rect.maxY), M.pt(x + stripe, rect.maxY),
        M.pt(x + stripe, rect.minY + 4),
        M.pt(x + stripe / 2, rect.minY), M.pt(x, rect.minY + 4)
      ], i % 2 === 0 ? a : b, { width: 1.4 });
    }
  }

  function fireStation(width, height) {
    return M.TextureCache.sprite('town-fire-station', M.size(width, height), function (p) {
      p.rect(M.rect(1, 1, width - 2, height - 8), P.rgb(0xF2D0C4), { width: 2 });
      p.rect(M.rect(-1, height - 10, width + 2, 9), P.red, { radius: 2, width: 1.6 });
      p.sign('İTFAİYE', M.pt(width / 2, height - 30), 104, 20, P.red);
      var bay = M.rect(width / 2 - 82, 0, 164, 78);
      p.rect(bay, P.rgb(0x3A3F4E), { radius: 4, width: 2.2 });
      for (var i = 1; i < 6; i++) {
        p.line([M.pt(bay.minX, bay.maxY - i * 7), M.pt(bay.maxX, bay.maxY - i * 7)], P.rgb(0x565C6E), { width: 1.4 });
      }
      [14, width - 30].forEach(function (x) {
        p.rect(M.rect(x, 30, 16, 18), P.windowBlue, { radius: 2, width: 1.4 });
      });
      for (var j = 0; j < 4; j++) {
        window(p, M.rect(20 + j * (width - 56) / 3, height - 66, 16, 18));
      }
      p.circle(M.pt(width - 20, height - 30), 9, P.yellow, { width: 1.5 });
    }, { anchor: M.pt(0, 0) });
  }

  function clockTower() {
    return M.TextureCache.sprite('town-clock-tower', M.size(52, 190), function (p) {
      p.rect(M.rect(8, 0, 36, 150), P.rgb(0xE8D8BC), { width: 2 });
      for (var y = 14; y < 140; y += 18) {
        p.line([M.pt(8, y), M.pt(44, y)], P.rgb(0xD2BF9E), { width: 1 });
      }
      p.rect(M.rect(18, 0, 16, 26), P.brown, { radius: 6, width: 1.5 });
      p.rect(M.rect(4, 146, 44, 8), P.rgb(0xC9B48E), { radius: 2, width: 1.5 });
      p.polygon([M.pt(6, 152), M.pt(26, 188), M.pt(46, 152)], P.roofBlue, { width: 2 });
      p.circle(M.pt(26, 120), 15, P.paper, { width: 2 });
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * 2 * Math.PI;
        p.circle(M.pt(26 + Math.cos(a) * 12, 120 + Math.sin(a) * 12), 0.9, P.outline, { outline: null });
      }
    });
  }

  function clockHand(length, width) {
    return M.TextureCache.sprite('town-clock-hand-' + Math.trunc(length), M.size(width, length), function (p) {
      p.rect(M.rect(0, 0, width, length), P.outline, { radius: width / 2, outline: null });
    }, { anchor: M.pt(0.5, 0.1) });
  }

  function streetLamp() {
    return M.TextureCache.sprite('town-street-lamp', M.size(22, 96), function (p) {
      p.rect(M.rect(9, 0, 4, 80), P.darkGrey, { width: 1.2 });
      p.rect(M.rect(5, 0, 12, 5), P.darkGrey, { radius: 2, width: 1.2 });
      p.polygon([M.pt(3, 80), M.pt(19, 80), M.pt(16, 92), M.pt(6, 92)], P.paleYellow, { width: 1.5 });
      p.rect(M.rect(5, 91, 12, 4), P.darkGrey, { radius: 1.5, width: 1.2 });
    });
  }

  function fountain() {
    return M.TextureCache.sprite('town-fountain', M.size(64, 56), function (p) {
      p.ellipse(M.rect(2, 2, 60, 18), P.lightGrey, { width: 2 });
      p.ellipse(M.rect(8, 9, 48, 9), P.sea, { width: 1.2 });
      p.rect(M.rect(28, 12, 8, 26), P.lightGrey, { width: 1.5 });
      p.ellipse(M.rect(16, 34, 32, 9), P.lightGrey, { width: 1.5 });
      p.ellipse(M.rect(20, 37, 24, 4), P.sea, { outline: null });
    });
  }

  M.BuildingArt = {
    eaves: eaves,
    House: House,
    house: house,
    window: window,
    openDoor: openDoor,
    Shop: Shop,
    shop: shop,
    stripes: stripes,
    fireStation: fireStation,
    clockTower: clockTower,
    clockHand: clockHand,
    streetLamp: streetLamp,
    fountain: fountain
  };
})(globalThis.M);
