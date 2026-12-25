// A tappable part of the town: it says its name and does its action, one action at a time.
(function (M) {
  'use strict';

  /**
   * `new M.Thing(kind, node, action, {hitPadding})` for one of the town's things (Swift's `Thing(_:node:…)`),
   * or `new M.Thing(name, node, action, {kind, hitPadding})` with a name object `{tr, en, key}` for anything
   * else (a person). `action(thing)` returns the action to run.
   */
  function Thing(kindOrName, node, action, o) {
    o = o || {};
    var isKind = typeof kindOrName === 'string';
    this.name = isKind ? M.ThingKind.name(kindOrName) : kindOrName;
    /** What it is, when it is one of the town's things rather than a person. */
    this.kind = isKind ? kindOrName : (o.kind != null ? o.kind : null);
    this.node = node;
    /** Extra points around the drawn shape that still count as a tap, so small things are easy to hit. */
    this.hitPadding = o.hitPadding != null ? o.hitPadding : 14;
    /** Narrows the tap area to the world points it accepts, for shapes a rectangle fits badly (the sea). */
    this.accepts = null;
    /** Tells whether something in front hides it (the sun behind the hills); null when nothing can. */
    this.isCovered = null;
    this.action = action;
    /**
     * Where the action runs when the simulation sets `node`'s position every frame (a vehicle, a boat): an
     * inner node, so a hop adds to where the thing is instead of being overwritten.
     */
    this.actionNode = null;
    this.isBusy = false;
  }

  /** `rect` (in `from`'s coordinates) as a bounding box in `space`'s. */
  function boundsIn(space, from, rect) {
    if (rect.isNull) return rect;
    var corners = [
      M.pt(rect.minX, rect.minY), M.pt(rect.maxX, rect.minY), M.pt(rect.minX, rect.maxY), M.pt(rect.maxX, rect.maxY)
    ].map(function (p) { return space.convert(p, from); });
    var xs = corners.map(function (p) { return p.x; }), ys = corners.map(function (p) { return p.y; });
    var minX = Math.min.apply(null, xs), minY = Math.min.apply(null, ys);
    return M.rect(minX, minY, Math.max.apply(null, xs) - minX, Math.max.apply(null, ys) - minY);
  }

  Thing.prototype = {
    /** The tap area in the coordinates of `space`; scaled parents (such as the camera) are taken into account. */
    hitFrame: function (space) {
      var frame = this.visibleFrame(space);
      return frame.isNull ? frame : frame.insetBy(-this.hitPadding, -this.hitPadding);
    },

    /** What shows of the drawing, in `space`: cut to the masks of the crop nodes it is inside (the tunnels). */
    visibleFrame: function (space) {
      var parent = this.node.parent;
      if (!parent) return M.Rect.null;
      var frame = boundsIn(space, parent, this.node.calculateAccumulatedFrame());
      for (var each = parent; each && !frame.isNull; each = each.parent) {
        if (each instanceof M.CropNode && each.maskRect) frame = frame.intersection(boundsIn(space, each, each.maskRect));
      }
      return frame;
    },

    /** On screen: in a scene, neither it nor any parent hidden or nearly transparent, and not all cropped away. */
    get isShown() {
      var scene = this.node.scene;
      if (!scene) return false;
      var alpha = 1;
      for (var each = this.node; each; each = each.parent) {
        if (each.isHidden) return false;
        alpha *= each.alpha;
      }
      return alpha > 0.2 && !this.visibleFrame(scene).isNull;
    },

    /** Whether a key or a tap beside it may choose it. */
    get isPickable() {
      return this.isShown && !(this.isCovered && this.isCovered());
    },

    /** Drawing depth, including the parents' z positions. */
    get depth() {
      var total = 0;
      for (var each = this.node; each; each = each.parent) total += each.zPosition;
      return total;
    },

    get worldPosition() {
      var parent = this.node.parent, scene = this.node.scene;
      if (!parent || !scene) return M.pt(this.node.position.x, this.node.position.y);
      return scene.convert(this.node.position, parent);
    },

    /**
     * Starts the action unless one is already running and returns it, or null when busy. The caller calls
     * `finish()` after the action's duration, on town time (`TownScene.activate`), so the busy guard also
     * clears in tests and snapshots, which run no actions.
     */
    perform: function () {
      if (this.isBusy) return null;
      this.isBusy = true;
      var action = this.action(this);
      (this.actionNode || this.node).run(action, 'thing-action');
      return action;
    },

    finish: function () {
      this.isBusy = false;
    }
  };

  M.Thing = Thing;
})(globalThis.M);
