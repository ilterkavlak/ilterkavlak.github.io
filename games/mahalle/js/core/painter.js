// Painter: the natural illustrated style on a Canvas 2D context set up with CoreGraphics' bottom-left origin.
(function (M) {
  'use strict';

  var FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", system-ui, -apple-system, "Segoe UI", sans-serif';

  /** CSS colour for a palette colour ([r, g, b, a] in 0…1). */
  function css(c) {
    return 'rgba(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ',' + (c[3] === undefined ? 1 : c[3]) + ')';
  }
  M.css = css;

  var weights = { ultraLight: 200, thin: 100, light: 300, regular: 400, medium: 500, semibold: 600, bold: 700, heavy: 800, black: 900 };
  function font(size, weight) { return (weights[weight || 'heavy'] || 800) + ' ' + size + 'px ' + FONT; }

  /** A stand-in for CGContext: what the art reaches for through `p.context`. */
  function Context(ctx) { this.ctx = ctx; this._path = null; this.textPosition = { x: 0, y: 0 }; }
  Context.prototype = {
    saveGState: function () { if (this.ctx) this.ctx.save(); },
    restoreGState: function () { if (this.ctx) this.ctx.restore(); },
    translateBy: function (x, y) { if (this.ctx) this.ctx.translate(x, y); },
    rotate: function (angle) { if (this.ctx) this.ctx.rotate(angle); },
    scaleBy: function (x, y) { if (this.ctx) this.ctx.scale(x, y); },
    addPath: function (path) { this._path = this._path ? this._path.copy().addPath(path) : path; },
    /** clip(using: .evenOdd) → clip('evenodd'). */
    clip: function (rule) { if (this.ctx && this._path) { this._path.trace(this.ctx); this.ctx.clip(rule || 'nonzero'); } this._path = null; },
    /** clip(to: rect). */
    clipTo: function (rect) { if (this.ctx) { this.ctx.beginPath(); this.ctx.rect(rect.x, rect.y, rect.width, rect.height); this.ctx.clip(); } },
    setFillColor: function (c) { if (this.ctx) this.ctx.fillStyle = css(c); },
    setStrokeColor: function (c) { if (this.ctx) this.ctx.strokeStyle = css(c); },
    setLineWidth: function (w) { if (this.ctx) this.ctx.lineWidth = w; },
    setLineJoin: function (j) { if (this.ctx) this.ctx.lineJoin = j; },
    setLineCap: function (c) { if (this.ctx) this.ctx.lineCap = c; },
    setAlpha: function (a) { if (this.ctx) this.ctx.globalAlpha = a; },
    /** 'normal', 'clear', 'multiply', 'screen'… as CGBlendMode. */
    setBlendMode: function (mode) {
      if (!this.ctx) return;
      var map = { normal: 'source-over', clear: 'destination-out', multiply: 'multiply', screen: 'screen', plusLighter: 'lighter', sourceAtop: 'source-atop', destinationOut: 'destination-out' };
      this.ctx.globalCompositeOperation = map[mode] || 'source-over';
    },
    fillPath: function () { if (this.ctx && this._path) { this._path.trace(this.ctx); this.ctx.fill(); } this._path = null; },
    strokePath: function () { if (this.ctx && this._path) { this._path.trace(this.ctx); this.ctx.stroke(); } this._path = null; },
    /** fill(rect). */
    fill: function (rect) { if (this.ctx) this.ctx.fillRect(rect.x, rect.y, rect.width, rect.height); },
    fillEllipse: function (rect) {
      if (!this.ctx) return;
      this.ctx.beginPath();
      this.ctx.ellipse(rect.midX, rect.midY, rect.width / 2, rect.height / 2, 0, 0, Math.PI * 2);
      this.ctx.fill();
    },
    /** drawLinearGradient: `stops` is [[color, location]…]. */
    drawLinearGradient: function (stops, start, end) {
      if (!this.ctx) return;
      var g = this.ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      stops.forEach(function (s) { g.addColorStop(M.clamp(s[1], 0, 1), css(s[0])); });
      this.ctx.save();
      this.ctx.fillStyle = g;
      this.ctx.fillRect(-1e5, -1e5, 2e5, 2e5);
      this.ctx.restore();
    },
    drawRadialGradient: function (stops, center, startRadius, endRadius) {
      if (!this.ctx) return;
      var g = this.ctx.createRadialGradient(center.x, center.y, startRadius, center.x, center.y, endRadius);
      stops.forEach(function (s) { g.addColorStop(M.clamp(s[1], 0, 1), css(s[0])); });
      this.ctx.save();
      this.ctx.fillStyle = g;
      this.ctx.beginPath();
      this.ctx.arc(center.x, center.y, endRadius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }
  };

  /** Evenly spaced locations for a gradient given only colours (CGGradient with nil locations). */
  function spread(colors) {
    return colors.map(function (c, i) { return [c, colors.length > 1 ? i / (colors.length - 1) : 0]; });
  }

  /**
   * Painter(context, size). `ctx` is a CanvasRenderingContext2D already flipped so y points up and scaled
   * to points, or null in headless runs (nothing is drawn; sizes are still known).
   */
  function Painter(ctx, size) {
    this.ctx = ctx;
    this.context = new Context(ctx);
    this.size = size;
  }

  Painter.prototype = {
    get bounds() { return M.rect(0, 0, this.size.width, this.size.height); },

    /**
     * Fills and outlines `path`. With the default outline an opaque fill is outlined in a darker tone of
     * itself and shaded; transparent and stroke-only shapes keep the plain outline, unshaded.
     * Options: outline (a colour, or null for none), width.
     */
    path: function (path, fill, o) {
      o = o || {};
      var outline = o.outline === undefined ? M.Palette.outline : o.outline;
      var width = o.width === undefined ? M.Palette.outlineWidth : o.width;
      var ctx = this.ctx;
      if (!ctx) return;
      ctx.save();
      var opaque = fill ? (fill[3] === undefined || fill[3] >= 1) : false;
      if (fill) {
        path.trace(ctx);
        ctx.fillStyle = css(fill);
        ctx.fill();
        if (opaque) {
          this._shade(path);
          if (outline === M.Palette.outline) outline = M.Palette.darker(fill, 0.4);
        }
      }
      if (outline && width > 0) {
        path.trace(ctx);
        ctx.strokeStyle = css(outline);
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    },

    /** Options: radius, outline, width. */
    rect: function (rect, fill, o) {
      o = o || {};
      var r = Math.min(o.radius || 0, rect.width / 2, rect.height / 2);
      this.path(r > 0 ? M.Path.roundedRect(rect, r, r) : M.Path.rect(rect), fill, o);
    },
    circle: function (center, radius, fill, o) {
      this.ellipse(M.rect(center.x - radius, center.y - radius, radius * 2, radius * 2), fill, o);
    },
    ellipse: function (rect, fill, o) { this.path(M.Path.ellipse(rect), fill, o); },
    polygon: function (points, fill, o) {
      var p = new M.Path();
      p.addLines(points);
      p.closeSubpath();
      this.path(p, fill, o);
    },
    /** line(points, color = outline, {width}). */
    line: function (points, color, o) {
      var p = new M.Path();
      p.addLines(points);
      this.path(p, null, { outline: color || M.Palette.outline, width: o && o.width !== undefined ? o.width : M.Palette.outlineWidth });
    },
    /** arc(center, radius, from, to, color = outline, {width}). */
    arc: function (center, radius, from, to, color, o) {
      var p = new M.Path();
      p.addArc(center, radius, from, to, false);
      this.path(p, null, { outline: color || M.Palette.outline, width: o && o.width !== undefined ? o.width : M.Palette.outlineWidth });
    },
    /** Clears a round bite out of what is already drawn. */
    bite: function (center, radius) {
      if (!this.ctx) return;
      var ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    /** A soft round glow fading out to its edge. */
    glow: function (center, radius, color) {
      this.glowStops(center, radius, [[color, 0], [M.Palette.withAlpha(color, 0), 1]]);
    },
    /** A round glow through the given colours ([[color, location]…]) from the centre (0) to the edge (1). */
    glowStops: function (center, radius, stops) {
      this.context.drawRadialGradient(stops, center, 0, radius);
    },
    _shade: function (path) {
      var box = path.boundingBox;
      if (!(box.width > 0 && box.height > 0)) return;
      var ctx = this.ctx;
      ctx.save();
      path.trace(ctx);
      ctx.clip();
      var g = ctx.createLinearGradient(box.midX, box.maxY, box.midX, box.minY);
      g.addColorStop(0, 'rgba(255,255,255,0.16)');
      g.addColorStop(0.35, 'rgba(255,255,255,0)');
      g.addColorStop(0.6, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.14)');
      ctx.fillStyle = g;
      ctx.fillRect(box.minX - 1, box.minY - 1, box.width + 2, box.height + 2);
      ctx.restore();
    },

    /** A person's face seen three-quarters, looking right. Options: skin, bigSmile. */
    face: function (center, r, o) {
      o = o || {};
      var P = M.Palette, skin = o.skin || P.skin[0], bigSmile = !!o.bigSmile;
      var ink = P.rgb(0x2A2224);
      var eyeY = center.y + r * 0.1, self = this;
      [center.x - r * 0.12, center.x + r * 0.42].forEach(function (x) {
        self.ellipse(M.rect(x - r * 0.15, eyeY - r * 0.09, r * 0.3, r * 0.18), P.white, { outline: null });
        self.circle(M.pt(x + r * 0.04, eyeY), r * 0.09, ink, { outline: null });
        self.line([M.pt(x - r * 0.16, eyeY + r * 0.24), M.pt(x + r * 0.16, eyeY + r * 0.28)], P.darker(skin, 0.55), { width: Math.max(0.35, r * 0.07) });
      });
      this.line([M.pt(center.x + r * 0.2, eyeY - r * 0.05), M.pt(center.x + r * 0.3, center.y - r * 0.25)], P.darker(skin, 0.25), { width: Math.max(0.35, r * 0.08) });
      var mouthY = center.y - r * 0.45;
      var mouth = new M.Path();
      mouth.move(M.pt(center.x - r * (bigSmile ? 0.12 : 0.02), mouthY + r * 0.05));
      mouth.addQuadCurve(M.pt(center.x + r * (bigSmile ? 0.42 : 0.32), mouthY + r * 0.05), M.pt(center.x + r * 0.15, mouthY - r * (bigSmile ? 0.22 : 0.08)));
      this.path(mouth, bigSmile ? P.rgb(0xFFFFFF) : null, { outline: P.rgb(0x8E4A45), width: Math.max(0.4, r * 0.08) });
      this.circle(M.pt(center.x + r * 0.5, center.y - r * 0.22), r * 0.16, P.rgb(0xE88A86, 0.25), { outline: null });
    },

    /** Linear gradient over `rect` through evenly spaced colours; top to bottom, or left to right. Options: vertical. */
    gradient: function (rect, colors, o) {
      if (!this.ctx) return;
      var vertical = !o || o.vertical === undefined ? true : o.vertical;
      this.context.saveGState();
      this.context.clipTo(rect);
      var start = vertical ? M.pt(rect.midX, rect.maxY) : M.pt(rect.minX, rect.midY);
      var end = vertical ? M.pt(rect.midX, rect.minY) : M.pt(rect.maxX, rect.midY);
      this.context.drawLinearGradient(spread(colors), start, end);
      this.context.restoreGState();
    },

    /** Sign text in a rounded font, centred on `center`. Options: color (white), weight ('heavy'). */
    text: function (string, center, size, o) {
      if (!this.ctx) return;
      o = o || {};
      var ctx = this.ctx;
      ctx.save();
      ctx.font = font(size, o.weight);
      ctx.fillStyle = css(o.color || M.Palette.white);
      var m = ctx.measureText(string);
      var ascent = m.actualBoundingBoxAscent || size * 0.72, descent = m.actualBoundingBoxDescent || 0;
      var left = m.actualBoundingBoxLeft || 0, right = m.actualBoundingBoxRight || m.width;
      ctx.translate(center.x, center.y);
      ctx.scale(1, -1);
      ctx.fillText(string, -(right - left) / 2 + left, (ascent - descent) / 2);
      ctx.restore();
    },

    /** A shop sign: a rounded board with white letters. */
    sign: function (string, center, width, height, color) {
      this.rect(M.rect(center.x - width / 2, center.y - height / 2, width, height), color, { radius: height * 0.25 });
      this.text(string, center, height * 0.62);
    },

    /** A leafy crown filling the ellipse in `rect`; the same `seed` draws the same crown. */
    foliage: function (rect, color, seed) {
      var P = M.Palette, random = new M.SeededRandom(seed);
      this.ellipse(rect.insetBy(rect.width * 0.04, rect.height * 0.04), P.darker(color, 0.28), { width: 1 });
      var count = Math.floor(Math.max(8, rect.width * rect.height / 260));
      for (var i = 0; i < count; i++) {
        var angle = random.double(0, 2 * Math.PI);
        var reach = Math.sqrt(random.double(0, 0.78));
        var point = M.pt(rect.midX + Math.cos(angle) * reach * rect.width / 2 * 0.86, rect.midY + Math.sin(angle) * reach * rect.height / 2 * 0.86);
        var height = (point.y - rect.minY) / rect.height;
        var tone = height > 0.62 ? P.lighter(color, 0.08 + (height - 0.62) * 0.5) : P.darker(color, (0.62 - height) * 0.35);
        var r = Math.min(rect.width, rect.height) * random.double(0.12, 0.2);
        this.circle(point, r, tone, { outline: P.darker(tone, 0.22), width: 0.6 });
      }
    },

    /** A tree trunk narrowing from its base at `x` up to `top`. */
    trunk: function (x, base, top, width) {
      var P = M.Palette;
      this.polygon([M.pt(x - width / 2, base), M.pt(x + width / 2, base), M.pt(x + width * 0.3, top), M.pt(x - width * 0.3, top)], P.rgb(0x7A5536), { width: 1 });
      this.line([M.pt(x - width * 0.1, base + 2), M.pt(x - width * 0.05, top - 2)], P.rgb(0x5E3F27), { width: 0.7 });
    },

    /** Clips further drawing to `path` while `body` runs. */
    clipped: function (path, body) {
      if (!this.ctx) { body(); return; }
      this.ctx.save();
      path.trace(this.ctx);
      this.ctx.clip();
      body();
      this.ctx.restore();
    }
  };

  var measurer = null;
  /** How big `text` draws `string`. Options: weight. */
  Painter.textSize = function (string, size, o) {
    if (measurer === null) {
      try {
        measurer = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1).getContext('2d')
          : (typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : false);
      } catch (e) { measurer = false; }
    }
    if (!measurer) return M.size(string.length * size * 0.58, size * 0.75);
    measurer.font = font(size, o && o.weight);
    var m = measurer.measureText(string);
    return M.size(m.width, (m.actualBoundingBoxAscent || size * 0.72) + (m.actualBoundingBoxDescent || 0));
  };

  /** The corners of a star round `center`, the first tip pointing up. */
  Painter.starPoints = function (center, outer, inner, points) {
    points = points || 5;
    var out = [];
    for (var i = 0; i < points * 2; i++) {
      var angle = Math.PI / 2 + i * Math.PI / points, radius = i % 2 === 0 ? outer : inner;
      out.push(M.pt(center.x + Math.cos(angle) * radius, center.y + Math.sin(angle) * radius));
    }
    return out;
  };

  M.Painter = Painter;
  M.PainterContext = Context;
})(globalThis.M);
