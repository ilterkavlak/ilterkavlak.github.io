// Buildings and street furniture of the city block, drawn with the origin at the middle of the
// ground line (sprite anchor 0.5, 0).
(function (M) {
  'use strict';

  var pt = M.pt;

  /** A texture key for a colour (Swift keys use `CGColor.hashValue`). */
  // MARK: Apartments

  /** Apartment(floors, columns, wall, trim). */
  function Apartment(floors, columns, wall, trim) {
    this.floors = floors;
    this.columns = columns;
    this.wall = wall;
    this.trim = trim;
  }
  Apartment.windowSize = M.size(18, 22);
  Apartment.floorHeight = 50;
  Apartment.columnWidth = 46;
  Apartment.roof = 26;
  Apartment.prototype = {
    get size() {
      return M.size(this.columns * Apartment.columnWidth + 20, this.floors * Apartment.floorHeight + Apartment.roof);
    },

    /**
     * Window panes in the building's own coordinates (origin bottom-left); the ground floor
     * keeps its middle column for the door.
     */
    get windows() {
      var rects = [];
      var middle = Math.floor(this.columns / 2);
      for (var floor = 0; floor < this.floors; floor++) {
        for (var column = 0; column < this.columns; column++) {
          if (floor === 0 && column === middle) continue;
          rects.push(M.rect(
            10 + column * Apartment.columnWidth + (Apartment.columnWidth - Apartment.windowSize.width) / 2,
            floor * Apartment.floorHeight + 18, Apartment.windowSize.width, Apartment.windowSize.height));
        }
      }
      return rects;
    },

    get doorCenterX() {
      return 10 + (Math.floor(this.columns / 2) + 0.5) * Apartment.columnWidth;
    }
  };

  function balcony(p, pane, plants) {
    var P = M.Palette;
    var rail = M.rect(pane.minX - 8, pane.minY - 13, pane.width + 16, 11);
    if (plants) {
      for (var i = 0; i < 3; i++) {
        p.circle(pt(rail.minX + 6 + i * 11, rail.maxY - 1), 4.5, [P.green, P.pink, P.red][i], { width: 1 });
      }
    }
    p.rect(rail, P.rgb(0xFFFFFF, 0.85), { radius: 1.5, width: 1.4 });
    for (var k = 1; k < 5; k++) {
      var x = rail.minX + k * rail.width / 5;
      p.line([pt(x, rail.minY), pt(x, rail.maxY)], P.outline, { width: 1 });
    }
  }

  var CityArt = {
    Apartment: Apartment,

    apartment: function (style, key) {
      var size = style.size;
      return M.TextureCache.sprite('city-apartment-' + key, size, function (p) {
        var P = M.Palette;
        var body = M.rect(4, 1, size.width - 8, size.height - Apartment.roof);
        p.rect(body, style.wall, { radius: 4 });
        p.rect(M.rect(0, body.maxY - 2, size.width, 14), style.trim, { radius: 3 });
        p.rect(M.rect(size.width * 0.62, body.maxY + 10, 14, 14), P.lightGrey, { width: 1.5 });
        p.line([pt(size.width * 0.3, body.maxY + 12), pt(size.width * 0.3, size.height - 1)], P.darkGrey, { width: 1.5 });
        p.line([pt(size.width * 0.3 - 6, size.height - 4), pt(size.width * 0.3 + 6, size.height - 4)], P.darkGrey,
          { width: 1.5 });
        for (var floor = 1; floor < style.floors; floor++) {
          p.line([pt(6, floor * Apartment.floorHeight + 6), pt(size.width - 6, floor * Apartment.floorHeight + 6)],
            P.darker(style.wall, 0.12), { width: 1.2 });
        }
        style.windows.forEach(function (pane) {
          p.rect(pane, P.windowBlue, { radius: 2, width: 1.5 });
          p.line([pt(pane.midX, pane.minY), pt(pane.midX, pane.maxY)], P.outline, { width: 1 });
          var row = Math.trunc(pane.minY / Apartment.floorHeight);
          var minX = Math.trunc(pane.minX);
          if (row > 0 && (minX % 2 === 0) === (row % 2 === 0)) {
            balcony(p, pane, (row + minX) % 3 !== 0);
          }
        });
        var door = M.rect(style.doorCenterX - 12, 1, 24, 34);
        p.rect(door, P.brown, { radius: 3 });
        p.rect(door.insetBy(5, 6).offsetBy(0, 3), P.windowBlue, { radius: 2, width: 1 });
        p.rect(M.rect(door.minX - 6, door.maxY + 2, door.width + 12, 6), style.trim, { radius: 2, width: 1.2 });
      });
    },

    /** A washing line with clothes; it sways on its own sprite. */
    laundry: function () {
      return M.TextureCache.sprite('city-laundry', M.size(40, 18), function (p) {
        var P = M.Palette;
        p.line([pt(1, 17), pt(39, 17)], P.darkGrey, { width: 1 });
        p.rect(M.rect(4, 5, 9, 11), P.pink, { radius: 1.5, width: 1 });
        p.polygon([pt(16, 16), pt(26, 16), pt(25, 3), pt(17, 3)], P.teal, { width: 1 });
        p.rect(M.rect(29, 8, 8, 8), P.yellow, { radius: 1.5, width: 1 });
      }, { anchor: pt(0.5, 1) });
    },

    // MARK: Public buildings

    policeStation: function () {
      var size = M.size(230, 170);
      return M.TextureCache.sprite('city-police', size, function (p) {
        var P = M.Palette;
        var blue = P.rgb(0x2B4C8C);
        p.rect(M.rect(4, 1, 222, 140), P.rgb(0xDCE6F5), { radius: 4 });
        p.rect(M.rect(0, 138, 230, 18), blue, { radius: 3 });
        p.sign('POLİS', pt(115, 116), 96, 24, blue);
        p.rect(M.rect(92, 1, 46, 62), P.windowBlue, { radius: 3 });
        p.line([pt(115, 2), pt(115, 62)], P.outline, { width: 1.5 });
        p.rect(M.rect(84, 62, 62, 8), blue, { radius: 2, width: 1.2 });
        [22.0, 160.0].forEach(function (x) {
          [26.0, 76.0].forEach(function (y) {
            p.rect(M.rect(x, y, 48, 30), P.windowBlue, { radius: 3, width: 1.5 });
          });
        });
        p.rect(M.rect(108, 156, 14, 10), P.darkGrey, { radius: 2, width: 1.2 });
      });
    },

    get policeWindows() {
      var rects = [];
      [22.0, 160.0].forEach(function (x) {
        [26.0, 76.0].forEach(function (y) { rects.push(M.rect(x, y, 48, 30)); });
      });
      return rects;
    },

    hospital: function () {
      var size = M.size(270, 178);
      return M.TextureCache.sprite('city-hospital', size, function (p) {
        var P = M.Palette;
        p.rect(M.rect(4, 1, 262, 140), P.white, { radius: 4 });
        p.rect(M.rect(0, 138, 270, 14), P.rgb(0x7FC8E8), { radius: 3 });
        p.sign('HASTANE', pt(92, 118), 112, 22, P.red);
        p.rect(M.rect(172, 102, 34, 34), P.white, { radius: 6 });
        p.rect(M.rect(184, 106, 10, 26), P.red, { outline: null });
        p.rect(M.rect(176, 114, 26, 10), P.red, { outline: null });
        p.rect(M.rect(110, 1, 50, 58), P.windowBlue, { radius: 3 });
        p.line([pt(135, 2), pt(135, 58)], P.outline, { width: 1.5 });
        p.rect(M.rect(102, 58, 66, 9), P.red, { radius: 2, width: 1.2 });
        CityArt.hospitalWindows.forEach(function (rect) { p.rect(rect, P.windowBlue, { radius: 3, width: 1.5 }); });
        p.rect(M.rect(210, 152, 40, 20), P.lightGrey, { radius: 3, width: 1.4 });
        p.text('H', pt(230, 162), 14, { color: P.red });
      });
    },

    get hospitalWindows() {
      var rects = [];
      [18.0, 60.0, 186.0, 226.0].forEach(function (x) {
        [22.0, 68.0].forEach(function (y) { rects.push(M.rect(x, y, 30, 30)); });
      });
      return rects;
    },

    garage: function () {
      var size = M.size(220, 166);
      return M.TextureCache.sprite('city-garage', size, function (p) {
        var P = M.Palette;
        p.rect(M.rect(4, 1, 212, 140), P.rgb(0xE4E1DA), { radius: 4 });
        p.rect(M.rect(0, 136, 220, 14), P.darkGrey, { radius: 3 });
        p.sign('OTO SERVİS', pt(110, 154), 120, 22, P.orange);
        p.rect(M.rect(22, 1, 150, 118), P.rgb(0x5A6275), { radius: 4 });
        p.rect(M.rect(22, 112, 150, 8), P.orange, { radius: 2, width: 1.2 });
        for (var i = 0; i < 4; i++) {
          p.rect(M.rect(30 + i * 34, 96, 22, 6), P.lightGrey, { radius: 1, width: 0.8 });
        }
        p.rect(M.rect(92, 1, 10, 60), P.lightGrey, { width: 1.2 });
        for (var k = 0; k < 4; k++) {
          p.ellipse(M.rect(180, 2 + k * 11, 30, 12), P.outline, { outline: P.darkGrey, width: 1.5 });
        }
      });
    },

    liftPlatform: function () {
      return M.TextureCache.sprite('city-lift', M.size(110, 8), function (p) {
        p.rect(M.rect(1, 1, 108, 6), M.Palette.yellow, { radius: 2, width: 1.2 });
      });
    },

    carWash: function () {
      var size = M.size(230, 160);
      return M.TextureCache.sprite('city-carwash', size, function (p) {
        var P = M.Palette;
        p.rect(M.rect(4, 1, 222, 134), P.rgb(0x3D9AD6), { radius: 4 });
        p.rect(M.rect(0, 130, 230, 14), P.rgb(0x2B6FA8), { radius: 3 });
        p.sign('OTO YIKAMA', pt(115, 146), 128, 22, P.teal);
        var arch = new M.Path();
        arch.move(pt(24, 1));
        arch.addLine(pt(24, 90));
        arch.addQuadCurve(pt(206, 90), pt(115, 132));
        arch.addLine(pt(206, 1));
        arch.closeSubpath();
        p.path(arch, P.rgb(0xCFEFFF));
        for (var i = 0; i < 9; i++) {
          p.circle(pt(40 + i * 19, 100 + (i % 2) * 6), 3, P.white, { width: 0.8 });
        }
      });
    },

    brush: function (color) {
      return M.TextureCache.sprite('city-brush-' + M.Palette.key(color), M.size(46, 46), function (p) {
        var P = M.Palette;
        var c = pt(23, 23);
        for (var i = 0; i < 16; i++) {
          var a = i / 16 * 2 * Math.PI;
          p.line([pt(c.x + Math.cos(a) * 8, c.y + Math.sin(a) * 8), pt(c.x + Math.cos(a) * 21, c.y + Math.sin(a) * 21)],
            color, { width: 4 });
        }
        p.circle(c, 8, P.darkGrey, { width: 1.4 });
        p.circle(c, 3, P.lightGrey, { width: 1 });
      }, { anchor: pt(0.5, 0.5) });
    },

    chargingStation: function () {
      var size = M.size(190, 140);
      return M.TextureCache.sprite('city-charger', size, function (p) {
        var P = M.Palette;
        p.rect(M.rect(18, 1, 8, 108), P.lightGrey, { width: 1.4 });
        p.rect(M.rect(164, 1, 8, 108), P.lightGrey, { width: 1.4 });
        p.rect(M.rect(4, 106, 182, 14), P.teal, { radius: 3 });
        for (var i = 0; i < 5; i++) {
          p.rect(M.rect(10 + i * 35, 121, 32, 14), P.rgb(0x2B4C8C), { radius: 1, width: 1.2 });
          p.line([pt(26 + i * 35, 121), pt(26 + i * 35, 135)], P.rgb(0x7FA8E8), { width: 0.8 });
        }
        p.sign('ŞARJ', pt(95, 98), 64, 18, P.green);
        p.rect(M.rect(142, 1, 18, 56), P.white, { radius: 4 });
        p.rect(M.rect(145, 30, 12, 20), P.outline, { radius: 2, width: 0 });
        p.line([pt(148, 18), pt(132, 10), pt(112, 24)], P.darkGrey, { width: 2 });
      });
    },

    batteryBar: function () {
      return M.TextureCache.sprite('city-battery-bar', M.size(8, 3.5), function (p) {
        p.rect(p.bounds, M.Palette.rgb(0x6BE38A), { outline: null });
      });
    },

    busShelter: function () {
      var size = M.size(150, 100);
      return M.TextureCache.sprite('city-bus-shelter', size, function (p) {
        var P = M.Palette;
        p.rect(M.rect(8, 1, 92, 62), P.rgb(0xCFEFFF, 0.7), { radius: 2, width: 1.5 });
        p.rect(M.rect(2, 62, 104, 9), P.blue, { radius: 3 });
        p.rect(M.rect(16, 14, 76, 6), P.brown, { radius: 2, width: 1.2 });
        p.rect(M.rect(76, 24, 18, 26), P.white, { radius: 2, width: 1.2 });
        for (var i = 0; i < 4; i++) {
          p.line([pt(79, 30 + i * 5), pt(91, 30 + i * 5)], P.lightGrey, { width: 1 });
        }
        p.rect(M.rect(120, 1, 4, 78), P.darkGrey, { width: 1 });
        p.sign('DURAK', pt(122, 88), 52, 18, P.blue);
      });
    },

    // MARK: Street furniture

    lampPost: function () {
      return M.TextureCache.sprite('city-lamp', M.size(28, 112), function (p) {
        var P = M.Palette;
        p.rect(M.rect(12, 1, 4, 96), P.darkGrey, { width: 1.2 });
        p.rect(M.rect(8, 1, 12, 6), P.darkGrey, { radius: 2, width: 1 });
        p.polygon([pt(5, 96), pt(23, 96), pt(18, 110), pt(10, 110)], P.outline, { width: 1 });
        p.ellipse(M.rect(7, 90, 14, 9), P.paleYellow, { width: 1 });
      });
    },

    bench: function () {
      return M.TextureCache.sprite('city-bench', M.size(56, 30), function (p) {
        var P = M.Palette;
        p.rect(M.rect(6, 1, 4, 12), P.darkGrey, { width: 1 });
        p.rect(M.rect(46, 1, 4, 12), P.darkGrey, { width: 1 });
        p.rect(M.rect(2, 11, 52, 6), P.brown, { radius: 2, width: 1.3 });
        p.rect(M.rect(2, 20, 52, 6), P.brown, { radius: 2, width: 1.3 });
      });
    },

    trashBin: function () {
      return M.TextureCache.sprite('city-bin', M.size(24, 30), function (p) {
        var P = M.Palette;
        p.polygon([pt(3, 24), pt(21, 24), pt(19, 1), pt(5, 1)], P.green, { width: 1.4 });
        [9.0, 15.0].forEach(function (x) { p.line([pt(x, 4), pt(x, 21)], P.darkGreen, { width: 1.2 }); });
      });
    },

    binLid: function () {
      return M.TextureCache.sprite('city-bin-lid', M.size(26, 7), function (p) {
        p.rect(M.rect(1, 1, 24, 5), M.Palette.darkGreen, { radius: 2, width: 1.2 });
      }, { anchor: pt(0, 0) });
    },

    bicycle: function (color) {
      return M.TextureCache.sprite('city-bicycle-' + M.Palette.key(color), M.size(46, 30), function (p) {
        var P = M.Palette;
        p.circle(pt(10, 10), 9, P.rgb(0xFFFFFF, 0), { width: 2 });
        p.circle(pt(36, 10), 9, P.rgb(0xFFFFFF, 0), { width: 2 });
        p.line([pt(10, 10), pt(20, 22), pt(32, 22), pt(23, 10), pt(10, 10)], color, { width: 2.5 });
        p.line([pt(32, 22), pt(36, 10)], color, { width: 2.5 });
        p.line([pt(18, 25), pt(24, 25)], P.outline, { width: 2.5 });
        p.line([pt(30, 27), pt(36, 27)], P.outline, { width: 2 });
      });
    },

    bikeRack: function () {
      return M.TextureCache.sprite('city-bike-rack', M.size(150, 22), function (p) {
        var P = M.Palette;
        for (var i = 0; i < 4; i++) {
          var x = 10 + i * 42;
          p.arc(pt(x + 8, 2), 8, 0, Math.PI, P.darkGrey, { width: 2.5 });
        }
        p.line([pt(2, 2), pt(148, 2)], P.darkGrey, { width: 2 });
      });
    },

    tree: function (variant) {
      var P = M.Palette;
      var greens = [P.green, P.rgb(0x3E9A57), P.lightGreen];
      return M.TextureCache.sprite('city-tree-' + variant, M.size(60, 86), function (p) {
        p.rect(M.rect(18, 1, 24, 10), P.rgb(0xB9AE9C), { radius: 2, width: 1.2 });
        p.trunk(30, 9, 40, 7);
        p.foliage(M.rect(5, 30, 50, 54), greens[variant % greens.length], 70 + variant);
      });
    },

    parkingLot: function (width) {
      return M.TextureCache.sprite('city-parking-' + Math.trunc(width), M.size(width, 70), function (p) {
        var P = M.Palette;
        p.rect(M.rect(0, 0, width, 70), P.rgb(0x8E94A3), { radius: 6, outline: null });
        var x = 8;
        while (x < width) {
          p.line([pt(x, 8), pt(x, 62)], P.white, { width: 2 });
          x += 92;
        }
        p.text('P', pt(width - 16, 50), 16, { color: P.white });
      }, { anchor: pt(0, 0) });
    },

    parkingBay: function (width) {
      return M.TextureCache.sprite('city-bay-' + Math.trunc(width), M.size(width, 44), function (p) {
        var P = M.Palette;
        p.rect(M.rect(0, 0, width, 44), P.rgb(0x9AA0AE), { radius: 4, outline: null });
        p.rect(M.rect(0, 0, width, 44), P.rgb(0xFFFFFF, 0), { radius: 4, outline: P.white, width: 2 });
      }, { anchor: pt(0, 0) });
    },

    planter: function () {
      return M.TextureCache.sprite('city-planter', M.size(50, 30), function (p) {
        var P = M.Palette;
        for (var i = 0; i < 5; i++) {
          p.circle(pt(8 + i * 8.5, 18 + (i % 2) * 3), 5, [P.pink, P.yellow, P.red, P.purple, P.orange][i], { width: 1 });
        }
        p.rect(M.rect(2, 1, 46, 14), P.rgb(0xB9AE9C), { radius: 3, width: 1.4 });
      });
    },

    cat: function () {
      return M.TextureCache.sprite('city-cat', M.size(22, 20), function (p) {
        var P = M.Palette;
        p.circle(pt(11, 9), 8, P.orange, { width: 1.3 });
        p.polygon([pt(4, 13), pt(5, 19), pt(9, 16)], P.orange, { width: 1.1 });
        p.polygon([pt(18, 13), pt(17, 19), pt(13, 16)], P.orange, { width: 1.1 });
        [8.0, 14.0].forEach(function (x) {
          p.ellipse(M.rect(x - 1.6, 9, 3.2, 2.4), P.rgb(0xB8D86B), { outline: null });
          p.ellipse(M.rect(x - 0.5, 9.1, 1, 2.2), P.rgb(0x2A2224), { outline: null });
        });
        p.polygon([pt(10, 7), pt(12, 7), pt(11, 5.8)], P.rgb(0xD98A8A), { outline: null });
      });
    }
  };

  // MARK: Railway

  function tunnelArch(inset) {
    var path = new M.Path();
    var rise = inset === 0 ? 64 : 56;
    path.move(pt(4 + inset, 1));
    path.addLine(pt(4 + inset, rise));
    path.addQuadCurve(pt(116 - inset, rise), pt(60, inset === 0 ? 128 : 98));
    path.addLine(pt(116 - inset, 1));
    path.closeSubpath();
    return path;
  }

  Object.assign(CityArt, {
    carriageColors: [M.Palette.teal, M.Palette.yellow, M.Palette.blue],
    carriageSize: M.size(112, 64),
    engineSize: M.size(124, 84),

    tunnelSize: M.size(120, 104),

    /** The dark inside of the tunnel, drawn behind the train. */
    tunnelInside: function () {
      return M.TextureCache.sprite('city-tunnel-inside', CityArt.tunnelSize, function (p) {
        p.path(tunnelArch(22), M.Palette.rgb(0x1B2238), { width: 0 });
      });
    },

    /**
     * The road's tunnel into the headland at the west end: a stone face with a dark arch the traffic
     * drives into. Anchored at its bottom-right corner, where the road begins.
     */
    roadTunnel: function () {
      var size = M.size(96, 150);
      return M.TextureCache.sprite('street-road-tunnel', size, function (p) {
        var P = M.Palette;
        var face = new M.Path();
        face.addRoundedRect(M.rect(1, 0, 94, 148), 18, 18);
        var arch = new M.Path();
        arch.move(pt(20, 0));
        arch.addLine(pt(20, 104));
        arch.addQuadCurve(pt(96, 104), pt(58, 146));
        arch.addLine(pt(96, 0));
        arch.closeSubpath();
        p.path(face, P.rgb(0xA8A297));
        var random = new M.SeededRandom(33);
        for (var i = 0; i < 16; i++) {
          var x = random.double(2, 80);
          var y = random.double(4, 136);
          p.rect(M.rect(x, y, 14, 9), P.rgb(0xBDB6AA), { radius: 2, width: 0.8 });
        }
        p.path(arch, P.rgb(0x26262C), { outline: P.rgb(0x6E685E), width: 3 });
      }, { anchor: pt(1, 0) });
    },

    /** The stone portal, drawn in front of the train, with a hole where the train comes out. */
    tunnelPortal: function () {
      return M.TextureCache.sprite('city-tunnel-portal', CityArt.tunnelSize, function (p) {
        var P = M.Palette;
        var ring = new M.Path();
        ring.addPath(tunnelArch(0));
        ring.addPath(tunnelArch(22));
        p.context.saveGState();
        p.context.addPath(ring);
        p.context.clip('evenodd');
        p.rect(p.bounds, P.rgb(0xA8A297), { outline: null });
        var random = new M.SeededRandom(21);
        for (var i = 0; i < 18; i++) {
          var x = random.double(0, 106);
          var y = random.double(4, 96);
          p.rect(M.rect(x, y, 14, 9), P.rgb(0xBDB6AA), { radius: 2, width: 1 });
        }
        p.context.restoreGState();
        p.path(tunnelArch(0), null, { width: 2.5 });
        p.path(tunnelArch(22), null, { width: 2.5 });
      });
    },

    station: function () {
      var size = M.size(280, 150);
      return M.TextureCache.sprite('city-station', size, function (p) {
        var P = M.Palette;
        p.rect(M.rect(14, 1, 252, 104), P.rgb(0xF2D9B0), { radius: 4 });
        var roof = new M.Path();
        roof.addLines([pt(0, 100), pt(140, 140), pt(280, 100)]);
        roof.closeSubpath();
        p.path(roof, P.roofRed, { width: 2.5 });
        p.circle(pt(140, 116), 13, P.white, { width: 2 });
        p.line([pt(140, 116), pt(140, 125)], null, { width: 1.8 });
        p.line([pt(140, 116), pt(146, 116)], null, { width: 1.8 });
        p.sign('İSTASYON', pt(140, 88), 120, 20, P.rgb(0x2B4C8C));
        p.rect(M.rect(118, 1, 44, 62), P.brown, { radius: 3 });
        p.rect(M.rect(124, 8, 32, 48), P.windowBlue, { radius: 2, width: 1 });
        CityArt.stationWindows.forEach(function (rect) { p.rect(rect, P.windowBlue, { radius: 3, width: 1.5 }); });
      });
    },

    /** Wooden planks laid between the rails where people cross. */
    levelCrossing: function () {
      return M.TextureCache.sprite('city-level-crossing', M.size(44, 30), function (p) {
        for (var i = 0; i < 5; i++) {
          p.rect(M.rect(1, 2 + i * 5.6, 42, 4.6), M.Palette.rgb(0xA27A55), { radius: 1, width: 0.8 });
        }
      });
    },

    barrierPost: function () {
      return M.TextureCache.sprite('city-barrier-post', M.size(10, 30), function (p) {
        p.rect(M.rect(3, 0, 4, 28), M.Palette.darkGrey, { radius: 1, width: 0.8 });
        p.circle(pt(5, 26), 3.5, M.Palette.red, { width: 0.8 });
      });
    },

    /** The red and white arm; it is drawn level and rotated up to open. */
    barrierArm: function () {
      var size = M.size(56, 6);
      var node = new M.Sprite(M.TextureCache.texture('city-barrier-arm', size, function (p) {
        p.rect(M.rect(0.5, 0.5, 55, 5), M.Palette.white, { radius: 2, width: 0.8 });
        for (var i = 4.0; i < 54; i += 12) {
          p.rect(M.rect(i, 1, 6, 4), M.Palette.red, { outline: null });
        }
      }), size);
      return node;
    },

    platform: function (width) {
      return M.TextureCache.sprite('city-platform-' + Math.trunc(width), M.size(width, 20), function (p) {
        p.rect(M.rect(0, 0, width, 20), M.Palette.rgb(0xD8D2C6), { radius: 2 });
        p.rect(M.rect(0, 1, width, 4), M.Palette.yellow, { outline: null });
      }, { anchor: pt(0, 0) });
    },

    engine: function () {
      return M.TextureCache.sprite('city-engine', CityArt.engineSize, function (p) {
        var P = M.Palette;
        p.rect(M.rect(4, 12, 118, 10), P.outline, { radius: 3, width: 0 });
        p.rect(M.rect(40, 20, 78, 34), P.red, { radius: 14 });
        p.rect(M.rect(76, 24, 6, 26), P.yellow, { outline: null });
        p.rect(M.rect(92, 52, 16, 22), P.outline, { radius: 2 });
        p.rect(M.rect(88, 70, 24, 6), P.outline, { radius: 2, width: 0 });
        p.circle(pt(118, 38), 6, P.paleYellow, { width: 1.5 });
        p.rect(M.rect(4, 20, 44, 56), P.red, { radius: 4 });
        p.rect(M.rect(0, 74, 52, 8), P.outline, { radius: 2, width: 0 });
        p.rect(M.rect(12, 44, 28, 24), P.windowBlue, { radius: 3, width: 1.5 });
        p.polygon([pt(118, 14), pt(124, 6), pt(124, 14)], P.darkGrey, { width: 1 });
      }, { anchor: pt(1, 0) });
    },

    carriage: function (index) {
      var colors = CityArt.carriageColors;
      var color = colors[index % colors.length];
      return M.TextureCache.sprite('city-carriage-' + (index % colors.length), CityArt.carriageSize, function (p) {
        var P = M.Palette;
        p.rect(M.rect(4, 12, 104, 46), color, { radius: 8 });
        p.rect(M.rect(0, 56, 112, 7), P.darker(color, 0.25), { radius: 3 });
        CityArt.carriageWindows.forEach(function (rect) { p.rect(rect, P.windowBlue, { radius: 3, width: 1.5 }); });
        p.rect(M.rect(4, 12, 104, 6), P.darker(color, 0.2), { outline: null });
        p.line([pt(108, 18), pt(112, 18)], P.darkGrey, { width: 3 });
      }, { anchor: pt(1, 0) });
    }
  });

  Object.defineProperty(CityArt, 'stationWindows', {
    enumerable: true,
    get: function () {
      return [32.0, 72.0, 180.0, 220.0].map(function (x) { return M.rect(x, 26, 28, 38); });
    }
  });

  /** Window panes in a carriage, relative to the carriage's bottom-left. */
  Object.defineProperty(CityArt, 'carriageWindows', {
    enumerable: true,
    get: function () {
      return [12.0, 44.0, 76.0].map(function (x) { return M.rect(x, 28, 24, 22); });
    }
  });

  M.CityArt = CityArt;
})(globalThis.M);
