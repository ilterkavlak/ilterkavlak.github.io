// CGPath / CGMutablePath: drawn by Painter, followed by Action.follow.
(function (M) {
  'use strict';

  function Path() { this.commands = []; this.current = null; this.start = null; }

  Path.prototype = {
    move: function (to) { this.commands.push(['M', to.x, to.y]); this.current = to; this.start = to; return this; },
    addLine: function (to) {
      if (!this.current) return this.move(to);
      this.commands.push(['L', to.x, to.y]); this.current = to; return this;
    },
    addLines: function (points) {
      if (!points.length) return this;
      this.move(points[0]);
      for (var i = 1; i < points.length; i++) this.addLine(points[i]);
      return this;
    },
    addQuadCurve: function (to, control) {
      this.commands.push(['Q', control.x, control.y, to.x, to.y]); this.current = to; return this;
    },
    addCurve: function (to, control1, control2) {
      this.commands.push(['C', control1.x, control1.y, control2.x, control2.y, to.x, to.y]); this.current = to; return this;
    },
    /** addArc(center:radius:startAngle:endAngle:clockwise:), angles in a y-up space as in CoreGraphics. */
    addArc: function (center, radius, startAngle, endAngle, clockwise) {
      var sx = center.x + Math.cos(startAngle) * radius, sy = center.y + Math.sin(startAngle) * radius;
      if (this.current) this.commands.push(['L', sx, sy]); else this.commands.push(['M', sx, sy]);
      this.commands.push(['A', center.x, center.y, radius, startAngle, endAngle, !!clockwise]);
      this.current = { x: center.x + Math.cos(endAngle) * radius, y: center.y + Math.sin(endAngle) * radius };
      if (!this.start) this.start = { x: sx, y: sy };
      return this;
    },
    addEllipse: function (rect) {
      this.commands.push(['E', rect.midX, rect.midY, rect.width / 2, rect.height / 2]);
      this.current = null; return this;
    },
    addRect: function (rect) {
      this.move(M.pt(rect.minX, rect.minY)).addLine(M.pt(rect.maxX, rect.minY))
        .addLine(M.pt(rect.maxX, rect.maxY)).addLine(M.pt(rect.minX, rect.maxY)).closeSubpath();
      return this;
    },
    addRoundedRect: function (rect, cornerWidth, cornerHeight) {
      var r = Math.min(cornerWidth, cornerHeight === undefined ? cornerWidth : cornerHeight, rect.width / 2, rect.height / 2);
      if (r <= 0) return this.addRect(rect);
      this.commands.push(['R', rect.minX, rect.minY, rect.width, rect.height, r]);
      this.current = null; return this;
    },
    addPath: function (other) {
      for (var i = 0; i < other.commands.length; i++) this.commands.push(other.commands[i]);
      this.current = other.current; return this;
    },
    closeSubpath: function () { this.commands.push(['Z']); this.current = this.start; return this; },
    copy: function () { var p = new Path(); p.commands = this.commands.slice(); p.current = this.current; p.start = this.start; return p; },

    /** Replays the path into a canvas context (whose transform already flips y). */
    trace: function (ctx) {
      ctx.beginPath();
      for (var i = 0; i < this.commands.length; i++) {
        var c = this.commands[i];
        switch (c[0]) {
          case 'M': ctx.moveTo(c[1], c[2]); break;
          case 'L': ctx.lineTo(c[1], c[2]); break;
          case 'Q': ctx.quadraticCurveTo(c[1], c[2], c[3], c[4]); break;
          case 'C': ctx.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]); break;
          case 'A': ctx.arc(c[1], c[2], c[3], c[4], c[5], c[6]); break;
          case 'E': ctx.moveTo(c[1] + c[3], c[2]); ctx.ellipse(c[1], c[2], c[3], c[4], 0, 0, Math.PI * 2); ctx.closePath(); break;
          case 'R': roundedRect(ctx, c[1], c[2], c[3], c[4], c[5]); break;
          case 'Z': ctx.closePath(); break;
        }
      }
    },

    /** The path as polylines (one per subpath), for following and bounds. */
    flatten: function (segments) {
      var n = segments || 16, lines = [], line = null, cur = null, start = null;
      function begin(x, y) { line = [{ x: x, y: y }]; lines.push(line); cur = { x: x, y: y }; start = cur; }
      function to(x, y) { if (!line) begin(cur ? cur.x : x, cur ? cur.y : y); line.push({ x: x, y: y }); cur = { x: x, y: y }; }
      for (var i = 0; i < this.commands.length; i++) {
        var c = this.commands[i], k, t, u;
        switch (c[0]) {
          case 'M': begin(c[1], c[2]); break;
          case 'L': to(c[1], c[2]); break;
          case 'Q':
            var q0 = cur;
            for (k = 1; k <= n; k++) { t = k / n; u = 1 - t; to(u * u * q0.x + 2 * u * t * c[1] + t * t * c[3], u * u * q0.y + 2 * u * t * c[2] + t * t * c[4]); }
            break;
          case 'C':
            var c0 = cur;
            for (k = 1; k <= n; k++) {
              t = k / n; u = 1 - t;
              to(u * u * u * c0.x + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t * c[5],
                u * u * u * c0.y + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6]);
            }
            break;
          case 'A':
            var sweep = arcSweep(c[4], c[5], c[6]);
            for (k = 0; k <= n; k++) { var a = c[4] + sweep * k / n; to(c[1] + Math.cos(a) * c[3], c[2] + Math.sin(a) * c[3]); }
            break;
          case 'E':
            begin(c[1] + c[3], c[2]);
            for (k = 1; k <= n * 2; k++) { var e = Math.PI * 2 * k / (n * 2); to(c[1] + Math.cos(e) * c[3], c[2] + Math.sin(e) * c[4]); }
            break;
          case 'R':
            begin(c[1], c[2]); to(c[1] + c[3], c[2]); to(c[1] + c[3], c[2] + c[4]); to(c[1], c[2] + c[4]); to(c[1], c[2]);
            break;
          case 'Z': if (start) to(start.x, start.y); line = null; break;
        }
      }
      return lines;
    },

    get boundingBox() {
      var lines = this.flatten(8), minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      lines.forEach(function (l) { l.forEach(function (p) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }); });
      return minX === Infinity ? M.Rect.null : M.rect(minX, minY, maxX - minX, maxY - minY);
    }
  };
  Object.defineProperty(Path.prototype, 'boundingBoxOfPath', { get: function () { return this.boundingBox; } });

  function arcSweep(start, end, clockwise) {
    var sweep = end - start, full = Math.PI * 2;
    if (clockwise) { while (sweep > 0) sweep -= full; } else { while (sweep < 0) sweep += full; }
    return sweep;
  }

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  Path.ellipse = function (rect) { return new Path().addEllipse(rect); };
  Path.rect = function (rect) { return new Path().addRect(rect); };
  Path.roundedRect = function (rect, cornerWidth, cornerHeight) { return new Path().addRoundedRect(rect, cornerWidth, cornerHeight); };

  M.Path = Path;
})(globalThis.M);
