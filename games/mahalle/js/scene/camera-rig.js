// Keeps the camera inside the world: at normal zoom the whole height is visible and only sideways panning
// moves the view; zoomed in, every direction pans.
(function (M) {
  'use strict';

  function CameraRig(viewportSize, center) {
    this.viewportSize = M.size(viewportSize.width, viewportSize.height);
    this.center = M.pt(center.x, center.y);
    this.zoom = 1;
    this.clamp();
  }

  CameraRig.maxZoom = 2.5;

  CameraRig.prototype = {
    /** World points shown per screen point at zoom 1 (the world's height fills the screen). */
    get baseScale() { return M.WorldLayout.size.height / Math.max(1, this.viewportSize.height); },

    /** The camera node's scale: smaller is closer. */
    get cameraScale() { return this.baseScale / this.zoom; },

    get visibleRect() {
      var width = this.viewportSize.width * this.cameraScale;
      var height = this.viewportSize.height * this.cameraScale;
      return M.rect(this.center.x - width / 2, this.center.y - height / 2, width, height);
    },

    pan: function (delta) {
      this.center = M.pt(this.center.x + delta.dx, this.center.y + delta.dy);
      this.clamp();
    },

    /** setZoom(value, {keeping}): `keeping` is a world point that stays where it is on screen. */
    setZoom: function (value, o) {
      var anchor = o && o.keeping;
      var old = this.zoom;
      this.zoom = Math.min(CameraRig.maxZoom, Math.max(1, value));
      if (anchor) {
        var ratio = old / this.zoom;
        this.center = M.pt(anchor.x + (this.center.x - anchor.x) * ratio, anchor.y + (this.center.y - anchor.y) * ratio);
      }
      this.clamp();
    },

    look: function (point) {
      this.center = M.pt(point.x, point.y);
      this.clamp();
    },

    resize: function (size) {
      this.viewportSize = M.size(size.width, size.height);
      this.clamp();
    },

    clamp: function () {
      var visible = this.visibleRect;
      var world = M.WorldLayout.size;
      var halfWidth = Math.min(visible.width, world.width) / 2;
      var halfHeight = Math.min(visible.height, world.height) / 2;
      this.center = M.pt(
        Math.min(Math.max(this.center.x, halfWidth), world.width - halfWidth),
        Math.min(Math.max(this.center.y, halfHeight), world.height - halfHeight));
    },

    /** A copy, as Swift's value type would be. */
    copy: function () {
      var rig = Object.create(CameraRig.prototype);
      rig.viewportSize = M.size(this.viewportSize.width, this.viewportSize.height);
      rig.center = M.pt(this.center.x, this.center.y);
      rig.zoom = this.zoom;
      return rig;
    }
  };

  M.CameraRig = CameraRig;
})(globalThis.M);
