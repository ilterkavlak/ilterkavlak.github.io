// TextureCache: draws each texture once, at a resolution that stays sharp when zoomed, and reuses it by key.
(function (M) {
  'use strict';

  var cache = {};
  var headless = typeof document === 'undefined' && typeof OffscreenCanvas === 'undefined';

  function makeCanvas(width, height) {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
    var c = document.createElement('canvas');
    c.width = width; c.height = height;
    return c;
  }

  var TextureCache = {
    /** Pixels per point (3 in the Mac app; 2 keeps GPU memory reasonable on an iPad; `Main` lowers it on a phone). */
    scale: 2,
    /** Largest texture side in pixels; bigger drawings are drawn at a lower scale. */
    maxSide: 4096,

    /** texture(key, size, draw, {scale}). */
    texture: function (key, size, draw, o) {
      var cached = cache[key];
      if (cached) return cached;
      var texture = TextureCache.image(key, size, (o && o.scale) || TextureCache.scale, draw);
      cache[key] = texture;
      return texture;
    },

    /** A sprite of a cached texture, sized in points, anchored at the bottom centre unless `anchor` says otherwise. */
    sprite: function (key, size, draw, o) {
      var node = new M.Sprite(TextureCache.texture(key, size, draw), size);
      node.anchorPoint = (o && o.anchor) || { x: 0.5, y: 0 };
      return node;
    },

    /** A texture drawn now and not cached (also what `texture` uses). */
    image: function (key, size, scale, draw) {
      if (headless) {
        draw(new M.Painter(null, size));
        return new M.Texture(key, size, null, scale);
      }
      var side = Math.max(size.width, size.height) * scale;
      if (side > TextureCache.maxSide) scale = TextureCache.maxSide / Math.max(size.width, size.height);
      var width = Math.max(1, Math.ceil(size.width * scale));
      var height = Math.max(1, Math.ceil(size.height * scale));
      var canvas = makeCanvas(width, height);
      var ctx = canvas.getContext('2d');
      // The drawing starts at the canvas's top row, where the renderer samples it; rounding leaves its spare at the bottom.
      ctx.setTransform(scale, 0, 0, -scale, 0, size.height * scale);
      draw(new M.Painter(ctx, size));
      return new M.Texture(key, size, canvas, scale);
    },

    get count() { return Object.keys(cache).length; },
    get isHeadless() { return headless; }
  };

  M.TextureCache = TextureCache;
})(globalThis.M);
