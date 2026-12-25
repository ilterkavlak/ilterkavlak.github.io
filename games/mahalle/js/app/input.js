// Touch, mouse, trackpad and keys (TownView.swift): a press released without dragging taps the town, dragging and
// scrolling pan, pinching (two fingers, a trackpad pinch or Ctrl + wheel) zooms round the fingers, and a fresh key
// press goes to the scene.
(function (M) {
  'use strict';

  /** How far a finger may wander before the press counts as a drag, in CSS pixels (a mouse: any move). */
  var touchSlop = 10, mouseSlop = 3;

  /**
   * Options: `isEnabled()` (false while the start card is up), `claims(pointerId)` (the lock's corner hold),
   * `win` and `doc` for the key and gesture listeners.
   */
  function Input(canvas, scene, options) {
    this.canvas = canvas;
    this.scene = scene;
    this.options = options || {};
    this.releaseAll();
    var self = this, win = this.options.win, doc = this.options.doc;

    canvas.addEventListener('pointerdown', function (e) { self.pointerDown(e); });
    canvas.addEventListener('pointermove', function (e) { self.pointerMoved(e); });
    canvas.addEventListener('pointerup', function (e) { self.pointerUp(e, true); });
    canvas.addEventListener('pointercancel', function (e) { self.pointerUp(e, false); });
    canvas.addEventListener('lostpointercapture', function (e) { self.pointerUp(e, false); });
    canvas.addEventListener('wheel', function (e) { self.wheel(e); }, { passive: false });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // Safari's trackpad pinch arrives only as gesture events.
    canvas.addEventListener('gesturestart', function (e) { self.gesture(e, 'start'); });
    canvas.addEventListener('gesturechange', function (e) { self.gesture(e, 'change'); });
    canvas.addEventListener('gestureend', function (e) { self.gesture(e, 'end'); });
    if (doc) doc.addEventListener('keydown', function (e) { self.keyDown(e); });
    if (win) win.addEventListener('blur', function () { self.releaseAll(); });
  }

  Input.prototype.isEnabled = function () {
    return !this.options.isEnabled || this.options.isEnabled();
  };

  /** A point on the canvas in CSS pixels from its top-left corner. */
  Input.prototype.viewPoint = function (e) {
    var box = this.canvas.getBoundingClientRect();
    return M.pt(e.clientX - box.left, e.clientY - box.top);
  };

  Input.prototype.pointerDown = function (e) {
    if (!this.isEnabled()) return;
    if (this.options.claims && this.options.claims(e.pointerId)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    if (this.canvas.setPointerCapture) {
      try { this.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
    var p = this.viewPoint(e);
    this.pointers[e.pointerId] = { x: p.x, y: p.y, startX: p.x, startY: p.y, dragged: false, type: e.pointerType };
    this.count += 1;
    if (this.count >= 2) this.startPinch();
  };

  Input.prototype.pointerMoved = function (e) {
    var pointer = this.pointers[e.pointerId];
    if (!pointer) return;
    var p = this.viewPoint(e);
    if (this.count >= 2) {
      pointer.x = p.x;
      pointer.y = p.y;
      return this.movePinch();
    }
    var slop = pointer.type === 'mouse' ? mouseSlop : touchSlop;
    if (!pointer.dragged && Math.hypot(p.x - pointer.startX, p.y - pointer.startY) < slop) return;
    pointer.dragged = true;
    this.scene.pan({ dx: -(p.x - pointer.x), dy: p.y - pointer.y });
    pointer.x = p.x;
    pointer.y = p.y;
  };

  Input.prototype.pointerUp = function (e, released) {
    var pointer = this.pointers[e.pointerId];
    if (!pointer) return;
    delete this.pointers[e.pointerId];
    this.count -= 1;
    // A finger joining or leaving changes which two pinch: start again from where they are.
    if (this.count < 2) this.pinch = null; else this.startPinch();
    if (!released || pointer.dragged) return;
    this.scene.tap(this.scene.worldPoint(this.viewPoint(e)));
  };

  /** Forgets every finger: after a rotation their releases may never come, and the next tap would count as a pinch. */
  Input.prototype.releaseAll = function () {
    this.pointers = {};
    this.count = 0;
    this.pinch = null;
    this.gestureScale = null;
  };

  /** The first two fingers: where they are between them, and how far apart. */
  Input.prototype.twoFingers = function () {
    var ids = Object.keys(this.pointers).slice(0, 2), a = this.pointers[ids[0]], b = this.pointers[ids[1]];
    return { mid: M.pt((a.x + b.x) / 2, (a.y + b.y) / 2), distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
  };

  Input.prototype.startPinch = function () {
    // Fingers in a pinch never tap, not even the one left on the glass after the others lift.
    for (var id in this.pointers) this.pointers[id].dragged = true;
    this.pinch = this.twoFingers();
  };

  Input.prototype.movePinch = function () {
    if (!this.pinch) return this.startPinch();
    var now = this.twoFingers(), last = this.pinch;
    this.scene.pan({ dx: -(now.mid.x - last.mid.x), dy: now.mid.y - last.mid.y });
    this.scene.zoom(now.distance / last.distance, this.scene.worldPoint(now.mid));
    this.pinch = now;
  };

  Input.prototype.wheel = function (e) {
    if (!this.isEnabled()) return;
    e.preventDefault();
    if (e.ctrlKey) {
      // A trackpad pinch (Chrome, Firefox) or Ctrl + wheel; a mouse notch is capped to a gentle step.
      var delta = Math.max(-25, Math.min(25, e.deltaY));
      this.scene.zoom(Math.exp(-delta * 0.01), this.scene.worldPoint(this.viewPoint(e)));
      return;
    }
    var scale = e.deltaMode === 1 ? 12 : e.deltaMode === 2 ? this.canvas.clientHeight : 1;
    this.scene.pan({ dx: e.deltaX * scale, dy: -e.deltaY * scale });
  };

  Input.prototype.gesture = function (e, phase) {
    e.preventDefault();
    if (!this.isEnabled() || this.count >= 2) return;
    if (phase === 'start') this.gestureScale = 1;
    if (phase === 'change' && this.gestureScale) {
      this.scene.zoom(e.scale / this.gestureScale, this.scene.worldPoint(this.viewPoint(e)));
      this.gestureScale = e.scale;
    }
    if (phase === 'end') this.gestureScale = null;
  };

  /** Whether the page should keep a key from the browser (scrolling, quick find). */
  Input.handles = function (code) {
    var K = M.KeyMap;
    return code === K.spaceKey || code === K.arrowLeft || code === K.arrowRight || code === K.arrowUp ||
      code === K.arrowDown || K.slot(code) != null;
  };

  Input.prototype.keyDown = function (e) {
    if (!this.isEnabled() || e.defaultPrevented) return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.code === M.KeyMap.escapeKey) return;
    // Space and Enter press a focused control; every other key still plays.
    var target = e.target;
    if (target && target.closest && target.closest('button, a, select, input, label')) {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Tab' || target.closest('select')) return;
    }
    if (Input.handles(e.code)) e.preventDefault();
    this.scene.keyCodeDown(e.code);
  };

  M.Input = Input;
})(globalThis.M);
