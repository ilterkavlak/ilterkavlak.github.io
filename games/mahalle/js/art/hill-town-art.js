// Port of Art/HillTownArt.swift. Nature, animals and street furniture of the hill town. Sprites stand on their
// bottom-centre unless noted.
(function (M) {
  'use strict';

  var P = M.Palette;

  function roundTree(variant) {
    var greens = [P.green, P.rgb(0x5DB866), P.darkGreen];
    var green = greens[variant % greens.length];
    return M.TextureCache.sprite('town-round-tree-' + (variant % greens.length), M.size(64, 84), function (p) {
      p.trunk(32, 0, 40, 9);
      p.foliage(M.rect(3, 24, 58, 58), green, 20 + variant % greens.length);
      p.circle(M.pt(42, 46), 3, P.red, { outline: null });
      p.circle(M.pt(26, 42), 3, P.red, { outline: null });
    });
  }

  function cypress() {
    return M.TextureCache.sprite('town-cypress', M.size(26, 96), function (p) {
      p.trunk(13, 0, 16, 4);
      p.foliage(M.rect(2, 8, 22, 86), P.darkGreen, 9);
    });
  }

  function bird() {
    return M.TextureCache.sprite('town-bird', M.size(16, 8), function (p) {
      p.line([M.pt(1, 6), M.pt(8, 2), M.pt(15, 6)], P.outline, { width: 2 });
    }, { anchor: M.pt(0.5, 0.5) });
  }

  function windmillBody() {
    return M.TextureCache.sprite('town-windmill', M.size(64, 112), function (p) {
      p.polygon([M.pt(10, 0), M.pt(54, 0), M.pt(46, 86), M.pt(18, 86)], P.paper, { width: 2 });
      p.polygon([M.pt(12, 84), M.pt(32, 110), M.pt(52, 84)], P.roofRed, { width: 2 });
      p.rect(M.rect(25, 0, 14, 24), P.brown, { radius: 6, width: 1.5 });
      p.rect(M.rect(26, 46, 12, 14), P.windowBlue, { radius: 6, width: 1.4 });
    });
  }

  function windmillSails() {
    return M.TextureCache.sprite('town-windmill-sails', M.size(130, 130), function (p) {
      var c = M.pt(65, 65);
      for (var i = 0; i < 4; i++) {
        p.context.saveGState();
        p.context.translateBy(c.x, c.y);
        p.context.rotate(i * Math.PI / 2);
        p.rect(M.rect(-2, 4, 4, 58), P.brown, { width: 1 });
        p.rect(M.rect(2, 14, 13, 46), P.paper, { width: 1.4 });
        for (var y = 22; y < 58; y += 9) {
          p.line([M.pt(2, y), M.pt(15, y)], P.lightGrey, { width: 1 });
        }
        p.context.restoreGState();
      }
      p.circle(c, 6, P.darkBrown, { width: 1.5 });
    }, { anchor: M.pt(0.5, 0.5) });
  }

  function sheep() {
    return M.TextureCache.sprite('town-sheep', M.size(40, 30), function (p) {
      [10, 16, 24, 30].forEach(function (x) {
        p.rect(M.rect(x - 1.5, 0, 3.5, 10), P.outline, { radius: 1, outline: null });
      });
      [[12, 16], [20, 20], [28, 16], [20, 13]].forEach(function (xy) {
        p.circle(M.pt(xy[0], xy[1]), 8, P.white, { width: 1.5 });
      });
      p.ellipse(M.rect(28, 14, 12, 10), P.darkGrey, { width: 1.2 });
      p.circle(M.pt(36, 20), 1.2, P.white, { outline: null });
    });
  }

  function cow() {
    return M.TextureCache.sprite('town-cow', M.size(58, 40), function (p) {
      [10, 18, 36, 44].forEach(function (x) {
        p.rect(M.rect(x - 2, 0, 4, 14), P.white, { radius: 1, width: 1.2 });
      });
      p.rect(M.rect(4, 12, 44, 20), P.white, { radius: 9, width: 1.8 });
      p.ellipse(M.rect(12, 18, 12, 9), P.outline, { outline: null });
      p.ellipse(M.rect(30, 14, 9, 8), P.outline, { outline: null });
      p.rect(M.rect(42, 18, 15, 18), P.white, { radius: 6, width: 1.6 });
      p.rect(M.rect(44, 18, 13, 7), P.pink, { radius: 3, width: 1.2 });
      p.circle(M.pt(48, 30), 1.3, P.outline, { outline: null });
      p.line([M.pt(44, 36), M.pt(42, 40)], P.paleYellow, { width: 2 });
      p.line([M.pt(4, 26), M.pt(0, 16)], P.outline, { width: 1.6 });
    });
  }

  function chicken(variant) {
    var body = variant % 2 === 0 ? P.white : P.rgb(0xC98A4B);
    return M.TextureCache.sprite('town-chicken-' + (variant % 2), M.size(22, 22), function (p) {
      p.line([M.pt(9, 0), M.pt(9, 6)], P.orange, { width: 1.5 });
      p.line([M.pt(13, 0), M.pt(13, 6)], P.orange, { width: 1.5 });
      p.ellipse(M.rect(2, 5, 16, 11), body, { width: 1.4 });
      p.circle(M.pt(16, 15), 4.5, body, { width: 1.3 });
      p.polygon([M.pt(20, 16), M.pt(22, 14), M.pt(19.5, 13)], P.orange, { width: 0.8 });
      p.circle(M.pt(16, 20), 2, P.red, { outline: null });
      p.circle(M.pt(17, 16), 0.9, P.outline, { outline: null });
    });
  }

  function tractorBody() {
    return M.TextureCache.sprite('town-tractor', M.size(74, 54), function (p) {
      p.rect(M.rect(30, 14, 40, 18), P.red, { radius: 5, width: 1.8 });
      p.rect(M.rect(6, 14, 30, 30), P.red, { radius: 4, width: 1.8 });
      p.rect(M.rect(10, 28, 20, 13), P.windowBlue, { radius: 2, width: 1.4 });
      p.rect(M.rect(2, 42, 38, 5), P.darkGrey, { radius: 2, width: 1.2 });
      p.rect(M.rect(58, 30, 4, 14), P.darkGrey, { width: 1 });
    });
  }

  function catOnWall() {
    var node = new M.Node();
    var wall = M.TextureCache.sprite('town-wall', M.size(80, 22), function (p) {
      p.rect(M.rect(1, 1, 78, 20), P.rgb(0xD8C8AE), { radius: 2, width: 1.6 });
      for (var x = 14; x < 78; x += 16) {
        p.line([M.pt(x, 2), M.pt(x, 20)], P.rgb(0xBFAE92), { width: 1 });
      }
      p.line([M.pt(2, 11), M.pt(78, 11)], P.rgb(0xBFAE92), { width: 1 });
    });
    node.addChild(wall);
    node.addChild(cat());
    return node;
  }

  function cat() {
    var sprite = M.TextureCache.sprite('town-cat', M.size(26, 26), function (p) {
      p.ellipse(M.rect(4, 0, 16, 14), P.orange, { width: 1.4 });
      p.circle(M.pt(12, 16), 6.5, P.orange, { width: 1.4 });
      p.polygon([M.pt(6.5, 19), M.pt(7.5, 25), M.pt(10.5, 21)], P.orange, { width: 1.1 });
      p.polygon([M.pt(17.5, 19), M.pt(16.5, 25), M.pt(13.5, 21)], P.orange, { width: 1.1 });
      p.circle(M.pt(10, 17), 0.9, P.outline, { outline: null });
      p.circle(M.pt(14, 17), 0.9, P.outline, { outline: null });
      p.arc(M.pt(12, 15), 1.6, Math.PI * 1.1, Math.PI * 1.9, null, { width: 0.8 });
    });
    sprite.position = M.pt(8, 21);
    var tail = M.TextureCache.sprite('town-cat-tail', M.size(4, 14), function (p) {
      p.rect(M.rect(0.5, 0, 3, 13.5), P.orange, { radius: 1.5, width: 1 });
    }, { anchor: M.pt(0.5, 0) });
    tail.position = M.pt(8, 2);
    tail.zPosition = -0.1;
    tail.zRotation = -0.9;
    tail.run(M.A.repeatForever(M.A.sequence([M.A.rotateTo(-1.3, 0.9), M.A.rotateTo(-0.6, 0.9)])));
    sprite.addChild(tail);
    return sprite;
  }

  function bench() {
    return M.TextureCache.sprite('town-bench', M.size(56, 26), function (p) {
      [8, 46].forEach(function (x) {
        p.rect(M.rect(x - 1.5, 0, 3, 12), P.darkGrey, { outline: null });
      });
      p.rect(M.rect(2, 10, 52, 4), P.brown, { radius: 1, width: 1.2 });
      p.rect(M.rect(2, 17, 52, 4), P.brown, { radius: 1, width: 1.2 });
    });
  }

  function cafeTable() {
    return M.TextureCache.sprite('town-cafe-table', M.size(46, 62), function (p) {
      p.rect(M.rect(22, 0, 2, 52), P.darkGrey, { outline: null });
      p.polygon([M.pt(2, 44), M.pt(23, 60), M.pt(44, 44)], P.teal, { width: 1.5 });
      p.rect(M.rect(21.5, 0, 3, 18), P.darkGrey, { outline: null });
      p.ellipse(M.rect(9, 16, 28, 6), P.white, { width: 1.4 });
      p.rect(M.rect(15, 21, 5, 5), P.white, { radius: 1, width: 1 });
      p.rect(M.rect(26, 21, 5, 5), P.white, { radius: 1, width: 1 });
    });
  }

  function fruitStall() {
    return M.TextureCache.sprite('town-fruit-stall', M.size(62, 34), function (p) {
      p.polygon([M.pt(2, 0), M.pt(60, 0), M.pt(56, 22), M.pt(6, 22)], P.brown, { width: 1.6 });
      [P.red, P.orange, P.yellow, P.green].forEach(function (color, i) {
        var x = 12 + i * 13;
        p.circle(M.pt(x, 25), 5, color, { width: 1.2 });
        p.circle(M.pt(x - 3, 21), 4.5, color, { width: 1.2 });
        p.circle(M.pt(x + 3, 21), 4.5, color, { width: 1.2 });
      });
    });
  }

  function flowerPots() {
    return M.TextureCache.sprite('town-flower-pots', M.size(54, 28), function (p) {
      [P.pink, P.yellow, P.purple, P.red].forEach(function (color, i) {
        var x = 7 + i * 13;
        p.line([M.pt(x, 10), M.pt(x, 20)], P.green, { width: 1.6 });
        p.circle(M.pt(x, 22), 4.5, color, { width: 1.2 });
        p.circle(M.pt(x, 22), 1.6, P.paleYellow, { outline: null });
        p.polygon([M.pt(x - 5, 12), M.pt(x + 5, 12), M.pt(x + 4, 1), M.pt(x - 4, 1)], P.roofBrown, { width: 1.2 });
      });
    });
  }

  function mailbox() {
    return M.TextureCache.sprite('town-mailbox', M.size(22, 42), function (p) {
      p.rect(M.rect(9, 0, 4, 18), P.darkGrey, { outline: null });
      p.rect(M.rect(2, 16, 18, 24), P.yellow, { radius: 6, width: 1.6 });
      p.rect(M.rect(6, 30, 10, 2.5), P.outline, { outline: null });
    });
  }

  function letter() {
    return M.TextureCache.sprite('town-letter', M.size(16, 11), function (p) {
      p.rect(M.rect(0.5, 0.5, 15, 10), P.white, { radius: 1, width: 1.2 });
      p.line([M.pt(1, 10), M.pt(8, 4), M.pt(15, 10)], P.outline, { width: 1 });
    }, { anchor: M.pt(0.5, 0.5) });
  }

  function bread() {
    return M.TextureCache.sprite('town-bread', M.size(26, 14), function (p) {
      p.ellipse(M.rect(1, 1, 24, 12), P.rgb(0xE0A050), { width: 1.4 });
      [8, 13, 18].forEach(function (x) {
        p.line([M.pt(x - 2, 4), M.pt(x + 2, 10)], P.rgb(0xB57530), { width: 1.2 });
      });
    }, { anchor: M.pt(0.5, 0.5) });
  }

  function book(color) {
    return M.TextureCache.sprite('town-book-' + M.Palette.key(color), M.size(18, 14), function (p) {
      p.rect(M.rect(0.5, 0.5, 8.5, 13), color, { radius: 1, width: 1.1 });
      p.rect(M.rect(9, 0.5, 8.5, 13), color, { radius: 1, width: 1.1 });
      p.line([M.pt(3, 9), M.pt(7, 9)], P.white, { width: 1 });
      p.line([M.pt(11, 9), M.pt(15, 9)], P.white, { width: 1 });
    }, { anchor: M.pt(0.5, 0.5) });
  }

  function pennant() {
    return M.TextureCache.sprite('town-school-pennant', M.size(32, 20), function (p) {
      p.polygon([M.pt(0.5, 0.5), M.pt(31, 10), M.pt(0.5, 19.5)], P.yellow, { width: 1.4 });
      p.polygon([M.pt(0.5, 6), M.pt(18, 10), M.pt(0.5, 14)], P.orange, { outline: null });
    }, { anchor: M.pt(0, 0.5) });
  }

  /** Warm light added over a lit shop window; additive, so anyone in front of it looks lit too. */
  function warmGlow(size) {
    var glow = M.TextureCache.sprite('town-warm-glow-' + Math.trunc(size.width) + 'x' + Math.trunc(size.height), size, function (p) {
      p.rect(p.bounds, P.rgb(0xFFD27A, 0.6), { radius: 2, outline: null });
    }, { anchor: M.pt(0, 0) });
    glow.blendMode = 'add';
    return glow;
  }

  function waterJet() {
    return M.TextureCache.sprite('town-water-jet', M.size(10, 26), function (p) {
      p.ellipse(M.rect(1, 0, 8, 26), P.rgb(0x9AD8F5, 0.9), { outline: P.white, width: 1 });
    });
  }

  M.HillTownArt = {
    roundTree: roundTree,
    cypress: cypress,
    bird: bird,
    windmillBody: windmillBody,
    windmillSails: windmillSails,
    sheep: sheep,
    cow: cow,
    chicken: chicken,
    tractorBody: tractorBody,
    catOnWall: catOnWall,
    cat: cat,
    bench: bench,
    cafeTable: cafeTable,
    fruitStall: fruitStall,
    flowerPots: flowerPots,
    mailbox: mailbox,
    letter: letter,
    bread: bread,
    book: book,
    pennant: pennant,
    warmGlow: warmGlow,
    waterJet: waterJet
  };
})(globalThis.M);
