// The parent's corner buttons (sound, music, language, full screen, settings), the settings in the start card and
// the parent panel, and the "Keep holding" ring (ControlsView.swift). The buttons sit top right, out of the way of
// the town; while the toddler lock is on, full screen and the settings are hidden, as in the Mac app.
(function (M) {
  'use strict';

  var RING = 2 * Math.PI * 15;

  /**
   * `doc` is the page's document. `options.toggleFullScreen()` is the full screen button; `options.isLocked()` hides
   * the buttons only a parent should reach while the toddler lock is on; `options.canFullScreen()` false hides full
   * screen and the lock that needs it.
   */
  function Controls(doc, settings, options) {
    this.doc = doc;
    this.settings = settings;
    this.options = options || {};
    this.root = doc.querySelector('[data-controls]');
    this.panel = doc.querySelector('[data-panel]');
    this.hold = doc.querySelector('[data-hold]');
    var self = this;

    if (this.root) {
      this.root.addEventListener('click', function (e) {
        var button = e.target.closest('button');
        if (!button) return;
        self.perform(button.getAttribute('data-action'));
        // A mouse click leaves focus on the button, where Space would press it again instead of honking the bus.
        if (e.detail > 0) button.blur();
      });
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-setting]'), function (input) {
      input.addEventListener('change', function () {
        var name = input.getAttribute('data-setting');
        if (name === 'sessionMinutes') settings.sessionMinutes = parseInt(input.value, 10);
        if (name === 'kioskLock') settings.kioskLock = input.checked;
      });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-close-panel]'), function (button) {
      button.addEventListener('click', function () { self.closePanel(); });
    });
    settings.onChange(function () { self.refresh(); });
    this.refresh();
  }

  Controls.prototype.perform = function (action) {
    var settings = this.settings;
    switch (action) {
      case 'sound': settings.soundOn = !settings.soundOn; break;
      case 'music': settings.musicOn = !settings.musicOn; break;
      case 'language': settings.language = M.LanguageMode.next(settings.language); break;
      case 'fullscreen':
        if (!this.isLocked() && this.options.toggleFullScreen) this.options.toggleFullScreen();
        break;
      case 'panel':
        if (this.panel && this.panel.hidden && !this.isLocked()) this.openPanel(); else this.closePanel();
        break;
    }
  };

  Controls.prototype.isLocked = function () {
    return !!(this.options.isLocked && this.options.isLocked());
  };

  Controls.prototype.openPanel = function () {
    if (!this.panel) return;
    this.panel.hidden = false;
    this.setExpanded(true);
    var first = this.panel.querySelector('select, input, button, a');
    if (first) first.focus();
  };

  Controls.prototype.closePanel = function () {
    if (!this.panel || this.panel.hidden) return;
    this.panel.hidden = true;
    this.setExpanded(false);
  };

  Controls.prototype.setExpanded = function (open) {
    var button = this.button('panel');
    if (button) button.setAttribute('aria-expanded', String(open));
  };

  Controls.prototype.button = function (action) {
    return this.root ? this.root.querySelector('[data-action="' + action + '"]') : null;
  };

  /** Shows every setting as it is now; called after each change and when the lock comes on or off. */
  Controls.prototype.refresh = function () {
    var settings = this.settings, locked = this.isLocked();
    var sound = this.button('sound'), music = this.button('music'), language = this.button('language');
    if (sound) {
      sound.setAttribute('aria-pressed', String(settings.soundOn));
      sound.title = settings.soundOn ? 'Sound on' : 'Sound off';
    }
    if (music) {
      music.setAttribute('aria-pressed', String(settings.musicOn));
      music.title = settings.musicOn ? 'Music on' : 'Music off';
    }
    if (language) {
      var label = M.LanguageMode.label(settings.language);
      language.querySelector('[data-language]').textContent = label;
      language.title = 'Spoken names: ' + label;
      language.setAttribute('aria-label', 'Spoken names: ' + (label === '—' ? 'off' : label));
    }
    var fullScreen = this.button('fullscreen'), panel = this.button('panel');
    var canFullScreen = !this.options.canFullScreen || this.options.canFullScreen();
    if (fullScreen) fullScreen.hidden = locked || !canFullScreen;
    Array.prototype.forEach.call(this.doc.querySelectorAll('[data-needs-fullscreen]'), function (part) {
      part.hidden = !canFullScreen;
    });
    if (panel) panel.hidden = locked;
    if (locked) this.closePanel();
    Array.prototype.forEach.call(this.doc.querySelectorAll('[data-setting]'), function (input) {
      var name = input.getAttribute('data-setting');
      if (name === 'sessionMinutes') input.value = String(settings.sessionMinutes);
      if (name === 'kioskLock') input.checked = settings.kioskLock;
    });
    Array.prototype.forEach.call(this.doc.querySelectorAll('[data-session-minutes]'), function (span) {
      span.textContent = String(settings.sessionMinutes);
    });
  };

  /** The hold to leave: progress 0…1, or null when the hold ends. */
  Controls.prototype.showHold = function (progress) {
    if (!this.hold) return;
    this.hold.hidden = progress == null;
    if (progress == null) return;
    var ring = this.hold.querySelector('[data-ring]');
    if (ring) ring.style.strokeDashoffset = String(RING * (1 - Math.min(1, progress)));
  };

  Controls.RING = RING;
  M.Controls = Controls;
})(globalThis.M);
