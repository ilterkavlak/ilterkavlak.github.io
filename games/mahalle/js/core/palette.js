// The town's colours: clear, natural tones with soft dark outlines. A colour is [r, g, b, a] in 0…1.
(function (M) {
  'use strict';

  function rgb(hex, alpha) {
    return [((hex >> 16) & 0xFF) / 255, ((hex >> 8) & 0xFF) / 255, (hex & 0xFF) / 255, alpha === undefined ? 1 : alpha];
  }
  function mix(a, b, t) {
    var aa = a[3] === undefined ? 1 : a[3], ba = b[3] === undefined ? 1 : b[3];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, aa + (ba - aa) * t];
  }

  var P = {
    rgb: rgb,
    mix: mix,
    /** Keeps the colour's own transparency. */
    darker: function (c, amount) { return mix(c, rgb(0x000000, c[3]), amount === undefined ? 0.2 : amount); },
    /** Keeps the colour's own transparency. */
    lighter: function (c, amount) { return mix(c, rgb(0xFFFFFF, c[3]), amount === undefined ? 0.3 : amount); },
    /** CGColor.copy(alpha:). */
    withAlpha: function (c, alpha) { return [c[0], c[1], c[2], alpha]; },
    alpha: function (c) { return c[3] === undefined ? 1 : c[3]; },
    /** A stable texture-key string for a colour (Swift used `hashValue`). */
    key: function (c) { return c.map(function (v) { return Math.round((v === undefined ? 1 : v) * 255).toString(16); }).join('.'); },
    outlineWidth: 1.3
  };

  P.outline = rgb(0x34323A);
  P.red = rgb(0xE8483B);
  P.orange = rgb(0xFF7B29);
  P.yellow = rgb(0xFFC12E);
  P.paleYellow = rgb(0xFFE27A);
  P.teal = rgb(0x1BB58C);
  P.blue = rgb(0x2F8FC9);
  P.purple = rgb(0x9B6BD3);
  P.pink = rgb(0xF48FB1);
  P.green = rgb(0x4FA35A);
  P.lightGreen = rgb(0x7CC46A);
  P.darkGreen = rgb(0x2F7A45);
  P.windowBlue = rgb(0xCDEEFF);
  P.lightGrey = rgb(0xC9CED8);
  P.darkGrey = rgb(0x3E4556);
  P.asphalt = rgb(0x4A5163);
  P.paper = rgb(0xF4F1EA);
  P.white = rgb(0xFFFFFF);
  P.sand = rgb(0xF5D9A0);
  P.wetSand = rgb(0xE9C483);
  P.sea = rgb(0x3BA3D9);
  P.deepSea = rgb(0x2479B5);
  P.paving = rgb(0xE6DCCB);
  P.brown = rgb(0x9B6A43);
  P.darkBrown = rgb(0x6B4428);
  P.roofRed = rgb(0xD9503F);
  P.roofBrown = rgb(0x9C5B3A);
  P.roofBlue = rgb(0x3D7DC2);
  P.cream = rgb(0xFFF3D6);
  P.lamplight = rgb(0xFFE9A8);
  P.skin = [rgb(0xF2C6A0), rgb(0xE0A877), rgb(0xC68B5E), rgb(0x8D5A3B)];
  P.hair = [rgb(0x2B1D14), rgb(0x6B4428), rgb(0xD9A441), rgb(0xB5522B), rgb(0xDADADA), rgb(0x1D2B53)];
  P.clothes = [P.red, P.orange, P.yellow, P.teal, P.blue, P.purple, P.pink, P.green, rgb(0x5B6B8C), P.white];
  P.houseWalls = [P.cream, rgb(0xFCE1E4), rgb(0xD8ECFF), rgb(0xE6F5D7), rgb(0xFFE7C2), P.paper];
  P.roofs = [P.roofRed, P.roofBrown, P.roofBlue, rgb(0x7A5BA8)];
  P.cars = [P.red, P.blue, P.teal, P.yellow, rgb(0x5B6B8C), P.pink, P.orange, P.white];

  M.Palette = P;
})(globalThis.M);
