// The one global namespace and the small geometry every other file shares.
(function (root) {
  'use strict';
  var M = root.M || (root.M = {});

  M.pt = function (x, y) { return { x: x, y: y }; };
  M.add = function (a, b) { return { x: a.x + b.x, y: a.y + b.y }; };
  M.sub = function (a, b) { return { x: a.x - b.x, y: a.y - b.y }; };
  M.mul = function (a, k) { return { x: a.x * k, y: a.y * k }; };
  M.distance = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); };
  M.size = function (width, height) { return { width: width, height: height }; };
  M.clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

  /** Uniform random in [lo, hi] for decoration only (never in the simulation). */
  M.rand = function (lo, hi) { return lo + Math.random() * (hi - lo); };
  M.randInt = function (lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); };
  M.randomElement = function (items) { return items.length ? items[Math.floor(Math.random() * items.length)] : undefined; };

  /** CGRect: origin bottom-left, y up. Immutable: the helpers return new rects. */
  function Rect(x, y, width, height) {
    if (width < 0) { x += width; width = -width; }
    if (height < 0) { y += height; height = -height; }
    this.x = x; this.y = y; this.width = width; this.height = height;
  }
  Rect.prototype = {
    get minX() { return this.x; }, get maxX() { return this.x + this.width; }, get midX() { return this.x + this.width / 2; },
    get minY() { return this.y; }, get maxY() { return this.y + this.height; }, get midY() { return this.y + this.height / 2; },
    get origin() { return { x: this.x, y: this.y }; },
    get size() { return { width: this.width, height: this.height }; },
    get center() { return { x: this.midX, y: this.midY }; },
    get isNull() { return !isFinite(this.x); },
    get isEmpty() { return this.isNull || this.width === 0 || this.height === 0; },
    insetBy: function (dx, dy) { return new Rect(this.x + dx, this.y + dy, this.width - 2 * dx, this.height - 2 * dy); },
    offsetBy: function (dx, dy) { return new Rect(this.x + dx, this.y + dy, this.width, this.height); },
    contains: function (p) {
      if (p instanceof Rect) return p.minX >= this.minX && p.maxX <= this.maxX && p.minY >= this.minY && p.maxY <= this.maxY;
      return p.x >= this.minX && p.x < this.maxX && p.y >= this.minY && p.y < this.maxY;
    },
    intersects: function (r) { return !this.isNull && !r.isNull && r.minX < this.maxX && r.maxX > this.minX && r.minY < this.maxY && r.maxY > this.minY; },
    intersection: function (r) {
      if (!this.intersects(r)) return Rect.null;
      var x = Math.max(this.minX, r.minX), y = Math.max(this.minY, r.minY);
      return new Rect(x, y, Math.min(this.maxX, r.maxX) - x, Math.min(this.maxY, r.maxY) - y);
    },
    union: function (r) {
      if (this.isNull) return r;
      if (r.isNull) return this;
      var x = Math.min(this.minX, r.minX), y = Math.min(this.minY, r.minY);
      return new Rect(x, y, Math.max(this.maxX, r.maxX) - x, Math.max(this.maxY, r.maxY) - y);
    }
  };
  Rect.null = new Rect(Infinity, Infinity, 0, 0);
  Rect.zero = new Rect(0, 0, 0, 0);
  M.Rect = Rect;
  M.rect = function (x, y, width, height) { return new Rect(x, y, width, height); };
  /** CGRect(origin:size:) and the like. */
  M.rectAt = function (origin, size) { return new Rect(origin.x, origin.y, size.width, size.height); };
})(typeof globalThis !== 'undefined' ? globalThis : this);
