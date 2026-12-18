// HillTownCivic.swift: the school and the fire station, the two buildings whose taps reach the rest of the town.
(function (M) {
  'use strict';
  var P = M.Palette;

  Object.assign(M.HillTownShops, {
    school: function (scene) {
      var shop = new M.BuildingArt.Shop(200, 142, P.rgb(0xFFE7C2), 'OKUL', P.blue, null);
      var pole = M.TextureCache.sprite('town-flag-pole', M.size(4, 50), function (p) {
        p.rect(M.rect(0.5, 0, 3, 50), P.darkGrey, { outline: null });
      });
      pole.position = M.pt(176, shop.height - 8);
      var flag = M.HillTownArt.pennant();
      flag.position = M.pt(2, 40);
      flag.run(
        M.A.repeatForever(M.A.sequence([M.A.scaleXTo(0.85, 0.6), M.A.scaleXTo(1, 0.6)])),
        'wave');
      pole.addChild(flag);
      var placedShop = M.HillTownShops.place(scene, 'school', 2440, shop, 'teacher', function (p, r) {
        for (var i = 0; i < 5; i++) {
          var x = r.minX + 8 + i * 28;
          p.rect(M.rect(x, r.minY + 8, 22, 24), P.white, { radius: 1, width: 1 });
          p.circle(M.pt(x + 11, r.minY + 24), 4, P.yellow, { outline: null });
          p.line([M.pt(x + 4, r.minY + 12), M.pt(x + 18, r.minY + 14)], P.clothes[i], { width: 2 });
        }
      }, function (placed) {
        scene.callChildren(M.pt(placed.doorstep.x - 60, M.WorldLayout.sidewalkTopY), { radius: 1200 });
        flag.speed = 4;
        return M.A.sequence([
          scene.sound('bell'), M.A.wait(1.3), scene.sound('giggle'),
          M.A.wait(1.5),
          M.A.run(function () { flag.speed = 1; })
        ]);
      }, { hours: [8, 16] });
      placedShop[0].addChild(pole);
      scene.addSpot(
        M.pt(2470, M.WorldLayout.sidewalkTopY + 6), 'play',
        new M.Spot.Options({ capacity: 3, opens: 8, closes: 17, roles: ['child'] }));
    },

    fireStation: function (scene) {
      var width = 240;
      var base = M.HillTownShops.base;
      var left = M.WorldLayout.fireStationX - width / 2;
      var station = M.BuildingArt.fireStation(width, 140);
      var beacon = M.Effects.glow(8, P.red);
      beacon.position = M.pt(width - 20, 110);
      beacon.zPosition = 0.2;
      beacon.alpha = 0;
      station.addChild(beacon);
      scene.addThing('fireStation', station, M.pt(left, base), function () {
        scene.callFireTruck();
        return M.A.sequence([
          scene.sound('bell'),
          M.A.run(function () {
            beacon.run(M.A.repeat(M.A.sequence([M.A.fadeIn(0.15), M.A.fadeOut(0.15)]), 8));
          }),
          M.A.wait(2.5)
        ]);
      }, { z: M.HillTownShops.z });
      for (var i = 0; i < 4; i++) {
        var window = M.rect(20 + i * (width - 56) / 3, 74, 16, 18);
        scene.addWindow(window.insetBy(1, 1).offsetBy(left, base), M.HillTownShops.z);
      }
      scene.addSpot(
        M.pt(left + width - 18, M.WorldLayout.sidewalkTopY + 8), 'work',
        new M.Spot.Options({ capacity: 2, opens: 0, closes: 24, roles: ['firefighter'] }));
      scene.addSpot(M.pt(left + 20, base + 4), 'shop', new M.Spot.Options({ capacity: 2, opens: 8, closes: 18 }));
    }
  });
})(globalThis.M);
