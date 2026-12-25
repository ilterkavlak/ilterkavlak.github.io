// The part of SpriteKit the town uses: a node tree with sprites, drawn by the renderer by global z.
(function (M) {
  'use strict';

  var nextId = 1;

  function Node() {
    this.id = nextId++;
    this.name = null;
    this.parent = null;
    this.children = [];
    this._position = { x: 0, y: 0 };
    this.zPosition = 0;
    this.xScale = 1;
    this.yScale = 1;
    this.zRotation = 0;
    this.alpha = 1;
    this.isHidden = false;
    this.speed = 1;
    this.isPaused = false;
    this.userData = null;
    this._actions = [];
  }

  Node.prototype = {
    // Points are values, as in Swift: setting copies, so a shared constant is never changed through a node.
    get position() { return this._position; },
    set position(p) { this._position = { x: p.x, y: p.y }; },
    addChild: function (child) {
      if (child.parent) child.removeFromParent();
      child.parent = this;
      this.children.push(child);
    },
    insertChild: function (child, index) {
      if (child.parent) child.removeFromParent();
      child.parent = this;
      this.children.splice(index, 0, child);
    },
    removeFromParent: function () {
      if (!this.parent) return;
      var siblings = this.parent.children, i = siblings.indexOf(this);
      if (i >= 0) siblings.splice(i, 1);
      this.parent = null;
    },
    removeAllChildren: function () {
      this.children.forEach(function (c) { c.parent = null; });
      this.children = [];
    },
    childNode: function (name) {
      for (var i = 0; i < this.children.length; i++) if (this.children[i].name === name) return this.children[i];
      return null;
    },
    setScale: function (s) { this.xScale = s; this.yScale = s; },
    get scene() {
      var n = this;
      while (n.parent) n = n.parent;
      return n instanceof Scene ? n : null;
    },
    inParentHierarchy: function (other) {
      for (var n = this; n; n = n.parent) if (n === other) return true;
      return false;
    },

    // Transforms: a point in this node's space maps to its parent's by scale, then rotation, then position.
    toParent: function (p) {
      var x = p.x * this.xScale, y = p.y * this.yScale;
      if (this.zRotation) {
        var c = Math.cos(this.zRotation), s = Math.sin(this.zRotation);
        var rx = x * c - y * s; y = x * s + y * c; x = rx;
      }
      return { x: x + this.position.x, y: y + this.position.y };
    },
    fromParent: function (p) {
      var x = p.x - this.position.x, y = p.y - this.position.y;
      if (this.zRotation) {
        var c = Math.cos(-this.zRotation), s = Math.sin(-this.zRotation);
        var rx = x * c - y * s; y = x * s + y * c; x = rx;
      }
      return { x: this.xScale ? x / this.xScale : 0, y: this.yScale ? y / this.yScale : 0 };
    },
    /** A point in this node's space, in the scene's. */
    toScene: function (p) {
      for (var n = this; n && n.parent; n = n.parent) p = n.toParent(p);
      return p;
    },
    fromScene: function (p) {
      var chain = [];
      for (var n = this; n && n.parent; n = n.parent) chain.push(n);
      for (var i = chain.length - 1; i >= 0; i--) p = chain[i].fromParent(p);
      return p;
    },
    /** SKNode.convert(_:from:): a point in `node`'s space, in this node's. */
    convert: function (p, from) { return this.fromScene(from.toScene(p)); },
    /** SKNode.convert(_:to:). */
    convertTo: function (p, to) { return to.fromScene(this.toScene(p)); },

    /** The node's own drawn rect in its own space (sprites only). */
    localFrame: function () { return M.Rect.null; },
    /** SKNode.frame: the node's own rect in its parent's space. */
    get frame() { return transformRect(this, this.localFrame()); },
    /** SKNode.calculateAccumulatedFrame(): this node and all its descendants, in the parent's space. */
    calculateAccumulatedFrame: function () {
      var r = this.localFrame();
      for (var i = 0; i < this.children.length; i++) {
        var c = this.children[i];
        r = r.union(c.calculateAccumulatedFrame());
      }
      return transformRect(this, r);
    },

    // Actions
    run: function (action, key) {
      if (key) this.removeAction(key);
      this._actions.push({ runner: action._start(this), key: key || null });
    },
    removeAction: function (key) {
      this._actions = this._actions.filter(function (a) { return a.key !== key; });
    },
    removeAllActions: function () { this._actions = []; },
    action: function (key) {
      for (var i = 0; i < this._actions.length; i++) if (this._actions[i].key === key) return this._actions[i];
      return null;
    },
    get hasActions() { return this._actions.length > 0; },
    /** Steps this node's actions and its children's by `dt` real seconds (a node's speed applies to its children too). */
    updateActions: function (dt) {
      if (this.isPaused) return;
      var step = dt * this.speed;
      if (this._actions.length) {
        var running = this._actions.slice();
        for (var i = 0; i < running.length; i++) {
          var a = running[i];
          if (this._actions.indexOf(a) < 0) continue;
          if (a.runner.step(step) >= 0) {
            var at = this._actions.indexOf(a);
            if (at >= 0) this._actions.splice(at, 1);
          }
        }
      }
      var kids = this.children.slice();
      for (var k = 0; k < kids.length; k++) if (kids[k].parent === this) kids[k].updateActions(step);
    }
  };

  function transformRect(node, r) {
    if (r.isNull) return r;
    var pts = [M.pt(r.minX, r.minY), M.pt(r.maxX, r.minY), M.pt(r.minX, r.maxY), M.pt(r.maxX, r.maxY)].map(function (p) { return node.toParent(p); });
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var minX = Math.min.apply(null, xs), minY = Math.min.apply(null, ys);
    return M.rect(minX, minY, Math.max.apply(null, xs) - minX, Math.max.apply(null, ys) - minY);
  }

  /**
   * SKSpriteNode. `new M.Sprite(texture, size)`; `M.Sprite.color(color, size)` for a plain rectangle.
   * A sprite made from a texture always gets an explicit size (textures are drawn at several px per point).
   */
  function Sprite(texture, size) {
    Node.call(this);
    this.texture = texture || null;
    this.size = size || (texture ? texture.size : { width: 0, height: 0 });
    this.anchorPoint = { x: 0.5, y: 0.5 };
    this.color = [1, 1, 1, 1];
    this.colorBlendFactor = texture ? 0 : 1;
    /** 'alpha' or 'add' (SKBlendMode). */
    this.blendMode = 'alpha';
  }
  Sprite.prototype = Object.create(Node.prototype);
  Sprite.prototype.constructor = Sprite;
  Object.defineProperty(Sprite.prototype, 'size', {
    get: function () { return this._size; },
    set: function (s) { this._size = { width: s.width, height: s.height }; }
  });
  Object.defineProperty(Sprite.prototype, 'anchorPoint', {
    get: function () { return this._anchor; },
    set: function (p) { this._anchor = { x: p.x, y: p.y }; }
  });
  Sprite.prototype.localFrame = function () {
    return M.rect(-this.anchorPoint.x * this.size.width, -this.anchorPoint.y * this.size.height, this.size.width, this.size.height);
  };
  Sprite.color = function (color, size) {
    var s = new Sprite(null, size);
    s.color = color;
    s.colorBlendFactor = 1;
    return s;
  };

  /** SKCropNode with a rectangular mask: `maskRect` is in the crop node's own space. */
  function CropNode() {
    Node.call(this);
    this.maskRect = null;
  }
  CropNode.prototype = Object.create(Node.prototype);
  CropNode.prototype.constructor = CropNode;
  /** Only what shows through the mask counts, so a car gone into the tunnel has no frame to tap. */
  CropNode.prototype.calculateAccumulatedFrame = function () {
    var inner = Node.prototype.calculateAccumulatedFrame.call(this);
    if (!this.maskRect || inner.isNull) return inner;
    var mask = transformRect(this, this.maskRect);
    return inner.intersection(mask);
  };

  /** SKScene: the root. Its camera node's position and scale set the view. */
  function Scene(size) {
    Node.call(this);
    this.size = { width: size.width, height: size.height };
    this.camera = null;
    this.backgroundColor = [0, 0, 0, 1];
  }
  Scene.prototype = Object.create(Node.prototype);
  Scene.prototype.constructor = Scene;

  /** SKTexture: an offscreen drawing (null in headless runs) and its size in points. */
  function Texture(key, size, canvas, scale) {
    this.key = key;
    this.size = { width: size.width, height: size.height };
    this.canvas = canvas || null;
    this.scale = scale || 1;
    this.glTexture = null;
    this.generation = 0;
  }

  M.Node = Node;
  M.Sprite = Sprite;
  M.CropNode = CropNode;
  M.Scene = Scene;
  M.Texture = Texture;
})(globalThis.M);
