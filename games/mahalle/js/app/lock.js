// Toddler lock (KioskLock.swift): in full screen with the lock setting on, keys are held by the Keyboard Lock API
// where the browser has it (Chromium) and swallowed where the page sees them; a parent holds Esc, or the top-left
// corner, for two seconds to get out. A browser cannot block every way out (Cmd+Tab, the iPad home gesture), which
// the start card tells the parent. The same hold ends the goodnight sleep (`options.isAsleep`).
(function (M) {
  'use strict';

  /**
   * `env` is `{doc, win}`. Options: `onProgress(progress or null)`, `onExit()` after a full hold, `onChange()` when
   * the lock comes on or off, `isAsleep()`.
   */
  function Lock(settings, env, options) {
    this.settings = settings;
    this.doc = env.doc;
    this.win = env.win;
    this.options = options || {};
    this.holdStarted = null;
    this.holdSource = null;
    this.holdTimer = null;
    /** Pointers that pressed the corner: their release must not tap the town. */
    this.claimed = {};
    this.keyboardLocked = false;
    var self = this;

    var onFullScreenChange = function () { self.apply(); };
    this.doc.addEventListener('fullscreenchange', onFullScreenChange);
    this.doc.addEventListener('webkitfullscreenchange', onFullScreenChange);
    // Capture, so the hold sees keys and presses before the game does.
    this.win.addEventListener('keydown', function (e) { self.keyDown(e); }, true);
    this.win.addEventListener('keyup', function (e) { self.keyUp(e); }, true);
    this.win.addEventListener('pointerdown', function (e) { self.pointerDown(e); }, true);
    this.win.addEventListener('pointermove', function (e) { self.pointerMoved(e); }, true);
    this.win.addEventListener('pointerup', function (e) { self.pointerUp(e); }, true);
    this.win.addEventListener('pointercancel', function (e) { self.pointerUp(e); }, true);
    this.win.addEventListener('blur', function () { self.releaseAll(); });
    this.win.addEventListener('beforeunload', function (e) {
      if (!self.isLocked) return;
      e.preventDefault();
      e.returnValue = '';
    });
  }

  Lock.holdDuration = 2;
  /** The top-left square, in CSS pixels, a parent holds to get out. */
  Lock.cornerSize = 80;

  Lock.prototype = {
    get isFullScreen() {
      return !!(this.doc.fullscreenElement || this.doc.webkitFullscreenElement);
    },

    get isLocked() {
      return this.settings.kioskLock && this.isFullScreen;
    },

    /** Whether a hold does anything now: leave the lock, or end the night. */
    get isArmed() {
      return this.isLocked || !!(this.options.isAsleep && this.options.isAsleep());
    },

    /** An iPhone's browser has no full screen for pages, and a frame may not be allowed it: then no lock either. */
    get canFullScreen() {
      return !!this.fullScreenRequest;
    },

    get fullScreenRequest() {
      var doc = this.doc, el = doc.documentElement;
      var enabled = doc.fullscreenEnabled != null ? doc.fullscreenEnabled : doc.webkitFullscreenEnabled;
      return enabled === false ? null : el.requestFullscreen || el.webkitRequestFullscreen;
    },

    enterFullScreen: function () {
      var el = this.doc.documentElement;
      var request = this.fullScreenRequest;
      if (!request) return;
      try {
        var p = request.call(el);
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    },

    exitFullScreen: function () {
      if (!this.isFullScreen) return;
      var exit = this.doc.exitFullscreen || this.doc.webkitExitFullscreen;
      try {
        var p = exit && exit.call(this.doc);
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    },

    toggleFullScreen: function () {
      if (this.isFullScreen) this.exitFullScreen(); else this.enterFullScreen();
    },

    /** Holds or releases the keyboard as the lock comes on or off (also when the setting changes in full screen). */
    apply: function () {
      var keyboard = this.win.navigator && this.win.navigator.keyboard;
      var locked = this.isLocked;
      if (keyboard && locked && !this.keyboardLocked && keyboard.lock) {
        this.keyboardLocked = true;
        // Every key: Esc then only leaves full screen when held, and Cmd+W, Cmd+T, Cmd+N reach the page.
        keyboard.lock().catch(function () {});
      } else if (keyboard && !locked && this.keyboardLocked && keyboard.unlock) {
        this.keyboardLocked = false;
        keyboard.unlock();
      }
      if (this.doc.body) this.doc.body.classList.toggle('is-locked', locked);
      if (this.doc.body) this.doc.body.classList.toggle('is-fs', this.isFullScreen);
      if (this.options.onChange) this.options.onChange();
    },

    keyDown: function (e) {
      if (e.code === M.KeyMap.escapeKey) {
        if (!this.isArmed) return;
        e.preventDefault();
        // Auto-repeat keeps arriving while the page leaves full screen; it must not start a new hold, or the lock
        // would come back on after the parent let go.
        if (!e.repeat) this.startHold('key');
        return;
      }
      if (this.isLocked && (e.metaKey || e.ctrlKey || e.altKey || /^F\d+$/.test(e.code))) e.preventDefault();
    },

    keyUp: function (e) {
      if (e.code === M.KeyMap.escapeKey && this.holdSource === 'key') this.cancelHold();
    },

    inCorner: function (e, slack) {
      var size = Lock.cornerSize * (slack || 1);
      return e.clientX <= size && e.clientY <= size;
    },

    pointerDown: function (e) {
      if (!this.isArmed || !this.inCorner(e) || this.holdStarted != null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      this.claimed[e.pointerId] = true;
      this.startHold(e.pointerId);
    },

    pointerMoved: function (e) {
      if (this.holdSource === e.pointerId && !this.inCorner(e, 1.5)) this.cancelHold();
    },

    pointerUp: function (e) {
      if (this.holdSource === e.pointerId) this.cancelHold();
      var self = this, id = e.pointerId;
      // Kept until the game has seen this release, so it is not taken for a tap.
      if (this.claimed[id]) this.win.setTimeout(function () { delete self.claimed[id]; }, 0);
    },

    /** The pointer pressed the corner to get out: the town ignores it. */
    claims: function (pointerId) {
      return !!this.claimed[pointerId];
    },

    startHold: function (source) {
      if (this.holdStarted != null) return;
      var self = this;
      this.holdStarted = this.now();
      this.holdSource = source;
      this.holdTimer = this.win.setInterval(function () { self.tick(); }, 1000 / 30);
      this.report(0);
    },

    tick: function () {
      if (!this.isArmed) return this.cancelHold();
      if (this.holdStarted == null) return;
      var progress = (this.now() - this.holdStarted) / Lock.holdDuration;
      this.report(Math.min(1, progress));
      if (progress >= 1) {
        var wasLocked = this.isLocked;
        this.cancelHold();
        if (wasLocked) this.exitFullScreen();
        if (this.options.onExit) this.options.onExit();
      }
    },

    cancelHold: function () {
      if (this.holdTimer != null) this.win.clearInterval(this.holdTimer);
      this.holdTimer = null;
      var wasHolding = this.holdStarted != null;
      this.holdStarted = null;
      this.holdSource = null;
      if (wasHolding) this.report(null);
    },

    /** Forgets the corner's finger as well: its release may never come after a rotation. */
    releaseAll: function () {
      this.cancelHold();
      this.claimed = {};
    },

    report: function (progress) {
      if (this.options.onProgress) this.options.onProgress(progress);
    },

    now: function () {
      return this.win.performance.now() / 1000;
    }
  };

  M.Lock = Lock;
})(globalThis.M);
