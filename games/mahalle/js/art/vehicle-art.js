// Port of Art/VehicleArt.swift. Road vehicles drawn facing right, origin at the middle of the ground line.
// Wheels are separate sprites so they can spin.
(function (M) {
  'use strict';

  var P = M.Palette;

  /** Drawing(node, wheels, length). */
  function Drawing(node, wheels, length) {
    this.node = node;
    this.wheels = wheels;
    this.length = length;
  }

  /** Where an emergency vehicle's roof beacons sit (on its light bar), and their colours: [{point, color}]. */
  function beacons(kind) {
    var blue = P.rgb(0x3D7BFF);
    var red = P.rgb(0xFF4040);
    switch (kind) {
      case 'policeCar': return [{ point: M.pt(-5, 42), color: red }, { point: M.pt(3, 42), color: blue }];
      case 'ambulance': return [{ point: M.pt(32, 56), color: blue }, { point: M.pt(40, 56), color: red }];
      case 'fireTruck': return [{ point: M.pt(38, 57), color: blue }, { point: M.pt(46, 57), color: blue }];
      default: return [];
    }
  }

  function wheel(radius) {
    return M.TextureCache.sprite('wheel-' + radius, M.size(radius * 2, radius * 2), function (p) {
      var c = M.pt(radius, radius);
      p.circle(c, radius - 0.6, P.rgb(0x26262C), { width: 0.8 });
      p.circle(c, radius * 0.55, P.rgb(0xC4C9D2), { width: 0.6 });
      for (var i = 0; i < 5; i++) {
        var a = i / 5 * 2 * Math.PI;
        p.line([c, M.pt(c.x + Math.cos(a) * radius * 0.5, c.y + Math.sin(a) * radius * 0.5)], P.rgb(0x8A909C), { width: Math.max(0.6, radius * 0.1) });
      }
      p.circle(c, radius * 0.16, P.rgb(0x6E7480), { outline: null });
    }, { anchor: M.pt(0.5, 0.5) });
  }

  /** Body texture plus wheels at the given x offsets. make(key, size, wheelsAt, draw, {wheelRadius}). */
  function make(key, size, wheelsAt, draw, o) {
    var wheelRadius = o && o.wheelRadius !== undefined ? o.wheelRadius : 8;
    var node = new M.Node();
    var body = M.TextureCache.sprite(key, size, draw);
    body.position = M.pt(0, wheelRadius * 0.6);
    var shadow = M.Effects.groundShadow(size.width * 0.95);
    shadow.position = M.pt(0, 1);
    shadow.zPosition = -0.1;
    node.addChild(shadow);
    node.addChild(body);
    var wheels = [];
    wheelsAt.forEach(function (x) {
      var w = wheel(wheelRadius);
      w.position = M.pt(x, wheelRadius);
      w.zPosition = 0.1;
      node.addChild(w);
      wheels.push(w);
    });
    return new Drawing(node, wheels, size.width);
  }

  /** car(color, {taxi}). */
  function car(color, o) {
    var taxi = !!(o && o.taxi);
    return make('car-' + M.Palette.key(color) + '-' + taxi, M.size(74, 40), [-22, 22], function (p) {
      // A small saloon in profile: low bonnet, sloping windscreen, rounded roof, short boot.
      var shell = new M.Path();
      shell.move(M.pt(3, 6));
      shell.addLine(M.pt(71, 6));
      shell.addQuadCurve(M.pt(72, 18), M.pt(74, 12));
      shell.addLine(M.pt(56, 22));
      shell.addQuadCurve(M.pt(44, 34), M.pt(50, 33));
      shell.addLine(M.pt(24, 34));
      shell.addQuadCurve(M.pt(13, 22), M.pt(16, 32));
      shell.addLine(M.pt(4, 20));
      shell.addQuadCurve(M.pt(3, 6), M.pt(1, 13));
      shell.closeSubpath();
      p.path(shell, color);
      var glass = P.rgb(0xB9D9EA);
      p.polygon([M.pt(18, 22.5), M.pt(25, 31.5), M.pt(33, 31.5), M.pt(33, 22.5)], glass, { width: 0.9 });
      p.polygon([M.pt(36, 22.5), M.pt(36, 31.5), M.pt(43, 31.5), M.pt(52, 22.5)], glass, { width: 0.9 });
      [22.0, 39.0].forEach(function (x) {
        p.line([M.pt(x, 24), M.pt(x + 4, 30)], P.rgb(0xFFFFFF, 0.7), { width: 1 });
      });
      p.line([M.pt(34.5, 7), M.pt(34.5, 22)], P.darker(color, 0.3), { width: 0.6 });
      p.line([M.pt(28, 18), M.pt(31, 18)], P.darker(color, 0.4), { width: 0.9 });
      p.line([M.pt(41, 18), M.pt(44, 18)], P.darker(color, 0.4), { width: 0.9 });
      p.rect(M.rect(52, 21, 3, 2.4), P.darker(color, 0.25), { radius: 0.8, width: 0.5 });
      p.rect(M.rect(1.5, 5, 71, 3), P.rgb(0x3A3D45), { radius: 1.5, outline: null });
      p.rect(M.rect(66, 13, 6, 3.4), P.rgb(0xFFF3C4), { radius: 1.2, width: 0.6 });
      p.rect(M.rect(2.5, 12, 3.4, 4.5), P.rgb(0xD94436), { radius: 1, width: 0.6 });
      if (taxi) {
        p.rect(M.rect(29, 34, 14, 5), P.rgb(0xFFF6D0), { radius: 1.5, width: 0.8 });
        p.text('TAKSİ', M.pt(36, 36.6), 3.6, { color: P.rgb(0x2A2A30) });
        p.rect(M.rect(10, 11, 54, 2.6), P.rgb(0x2A2A30), { outline: null });
      }
    });
  }

  function bus() {
    return make('bus', M.size(170, 66), [-54, 52], function (p) {
      p.rect(M.rect(2, 4, 166, 58), P.red, { radius: 10 });
      p.rect(M.rect(2, 4, 166, 10), P.darkGrey, { radius: 4 });
      for (var i = 0; i < 5; i++) {
        p.rect(M.rect(12 + i * 28, 30, 22, 22), P.windowBlue, { radius: 4, width: 1.5 });
        p.circle(M.pt(23 + i * 28, 38), 5, P.skin[i % 4], { width: 1 });
      }
      p.rect(M.rect(85 + M.WorldLayout.busDoorOffset - 7, 16, 14, 36), P.windowBlue, { radius: 3, width: 1.5 });
      p.sign('OTOBÜS', M.pt(70, 21), 64, 11, P.yellow);
      p.circle(M.pt(164, 12), 3, P.paleYellow, { width: 1 });
    }, { wheelRadius: 10 });
  }

  function motorcycle(color) {
    return make('moto-' + M.Palette.key(color), M.size(56, 50), [-18, 18], function (p) {
      p.polygon([M.pt(12, 12), M.pt(44, 12), M.pt(40, 22), M.pt(18, 22)], color);
      p.line([M.pt(42, 20), M.pt(46, 30)], P.darkGrey, { width: 2.5 });
      p.rect(M.rect(20, 20, 14, 14), P.outline, { radius: 4, width: 0 });
      p.circle(M.pt(30, 40), 7, P.red, { width: 1.5 });
      p.rect(M.rect(30, 36, 8, 4), P.windowBlue, { radius: 1, width: 0.8 });
    }, { wheelRadius: 9 });
  }

  function scooter() {
    return make('scooter', M.size(44, 46), [-14, 14], function (p) {
      p.rect(M.rect(8, 6, 26, 5), P.teal, { radius: 2 });
      p.line([M.pt(34, 8), M.pt(36, 34)], P.darkGrey, { width: 3 });
      p.line([M.pt(31, 34), M.pt(41, 34)], P.darkGrey, { width: 3 });
      p.circle(M.pt(24, 36), 6, P.skin[1], { width: 1.2 });
      p.rect(M.rect(18, 12, 12, 18), P.purple, { radius: 4 });
    }, { wheelRadius: 6 });
  }

  /** truck(key, cab, size, cargo(p, cargoRect)). */
  function truck(key, cab, size, cargo) {
    return make(key, size, [-size.width * 0.32, size.width * 0.16, size.width * 0.34], function (p) {
      var cargoRect = M.rect(2, 8, size.width * 0.66, size.height - 12);
      cargo(p, cargoRect);
      p.rect(M.rect(size.width * 0.68, 8, size.width * 0.3, size.height * 0.62), cab, { radius: 7 });
      p.rect(M.rect(size.width * 0.75, size.height * 0.36, size.width * 0.18, size.height * 0.22), P.windowBlue, { radius: 3, width: 1.4 });
      p.circle(M.pt(size.width - 5, 16), 3, P.paleYellow, { width: 1 });
    }, { wheelRadius: 10 });
  }

  function fireTruck() {
    return truck('fire-truck', P.red, M.size(150, 64), function (p, r) {
      p.rect(r.insetBy(0, 6).offsetBy(0, -6), P.red, { radius: 6 });
      p.rect(M.rect(r.minX + 4, r.maxY - 12, r.width - 4, 6), P.lightGrey, { radius: 2, width: 1.2 });
      for (var i = 0; i < 8; i++) {
        p.line([M.pt(r.minX + 8 + i * 11, r.maxY - 12), M.pt(r.minX + 8 + i * 11, r.maxY - 6)], null, { width: 1.2 });
      }
      p.circle(M.pt(r.midX, r.midY - 8), 9, P.yellow, { width: 1.4 });
      p.rect(M.rect(108, 47, 18, 7), P.blue, { radius: 3, width: 1.2 });
    });
  }

  function ambulance() {
    return truck('ambulance', P.white, M.size(120, 60), function (p, r) {
      p.rect(r, P.white, { radius: 6 });
      p.rect(M.rect(r.minX, r.minY + 12, r.width, 6), P.red, { outline: null });
      p.rect(M.rect(r.midX - 4, r.midY + 2, 8, 20), P.red, { outline: null });
      p.rect(M.rect(r.midX - 10, r.midY + 8, 20, 8), P.red, { outline: null });
      p.rect(M.rect(88, 46, 16, 7), P.red, { radius: 3, width: 1.2 });
    });
  }

  function policeCar() {
    return make('police-car', M.size(78, 44), [-23, 23], function (p) {
      p.rect(M.rect(2, 4, 74, 18), P.white, { radius: 7 });
      p.rect(M.rect(2, 9, 74, 6), P.rgb(0x2B4C8C), { outline: null });
      p.polygon([M.pt(16, 21), M.pt(24, 34), M.pt(52, 34), M.pt(62, 21)], P.white);
      p.polygon([M.pt(22, 22), M.pt(28, 31), M.pt(38, 31), M.pt(38, 22)], P.windowBlue, { width: 1.4 });
      p.polygon([M.pt(42, 22), M.pt(42, 31), M.pt(50, 31), M.pt(57, 22)], P.windowBlue, { width: 1.4 });
      p.rect(M.rect(30, 34, 8, 6), P.red, { radius: 2, width: 1 });
      p.rect(M.rect(38, 34, 8, 6), P.blue, { radius: 2, width: 1 });
      p.text('POLİS', M.pt(40, 12), 6);
    });
  }

  function garbageTruck() {
    return truck('garbage-truck', P.green, M.size(140, 64), function (p, r) {
      p.rect(r, P.green, { radius: 8 });
      for (var i = 0; i < 4; i++) {
        p.line([M.pt(r.minX + 14 + i * 20, r.minY + 6), M.pt(r.minX + 14 + i * 20, r.maxY - 6)], P.darkGreen, { width: 2 });
      }
    });
  }

  function iceCreamVan() {
    return truck('ice-cream-van', P.pink, M.size(126, 70), function (p, r) {
      p.rect(r, P.pink, { radius: 8 });
      p.rect(M.rect(r.minX + 10, r.midY - 4, r.width - 20, 20), P.windowBlue, { radius: 3, width: 1.4 });
      p.sign('DONDURMA', M.pt(r.midX, r.maxY + 0), r.width - 8, 11, P.purple);
      p.circle(M.pt(r.midX, r.minY + 12), 6, P.paleYellow, { width: 1.2 });
      p.circle(M.pt(r.midX, r.minY + 20), 5, P.pink, { width: 1.2 });
    });
  }

  M.VehicleArt = {
    Drawing: Drawing,
    beacons: beacons,
    wheel: wheel,
    make: make,
    car: car,
    bus: bus,
    motorcycle: motorcycle,
    scooter: scooter,
    truck: truck,
    fireTruck: fireTruck,
    ambulance: ambulance,
    policeCar: policeCar,
    garbageTruck: garbageTruck,
    iceCreamVan: iceCreamVan
  };
})(globalThis.M);
