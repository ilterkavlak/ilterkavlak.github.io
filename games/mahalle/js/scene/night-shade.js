// Darkens the world at night, sprite by sprite, so every object keeps its own depth: a light in a window
// glows over the house behind it but under a person walking past in front.
//
// The renderer multiplies each sprite's colour by the scene's `nightTint` × 2 (the way a multiply-×2 overlay
// did): grey is neutral by day, blue-dark at night and warm at dusk. Lights are marked and skip it.
(function (M) {
  'use strict';

  function NightShade(scene) {
    this.scene = scene;
  }

  /** The tint for this much daylight (0 night, 1 day), with a warm glow through twilight. */
  NightShade.tint = function (daylight) {
    var P = M.Palette;
    var neutral = P.rgb(0x808080);
    var twilight = 1 - Math.abs(daylight - 0.5) * 2;
    var shade = P.mix(P.rgb(0x3A4580), neutral, daylight);
    return P.mix(shade, P.mix(P.rgb(0xFFC9A0), neutral, 0.4), twilight * 0.6);
  };

  /** Marks `node` (and so everything under it) as a light: it is never darkened. */
  NightShade.markLight = function (node) {
    node.userData = Object.assign(node.userData || {}, { light: true });
  };

  NightShade.isLight = function (node) {
    return !!(node.userData && node.userData.light === true);
  };

  NightShade.prototype.set = function (daylight) {
    var c = NightShade.tint(daylight);
    this.scene.nightTint = [c[0], c[1], c[2]];
  };

  M.NightShade = NightShade;
})(globalThis.M);
