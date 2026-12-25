// Speaker: says a thing's bilingual name from recorded clips (sounds/tr/<key>.m4a, sounds/en/<key>.m4a, made
// by tools/record-names.sh), so every device sounds the same and Turkish works where the browser has no
// Turkish voice. HTMLAudioElement, because fetch and XHR do not work over file://.
(function (M) {
  'use strict';

  /** A short silent WAV, played on the first gesture so iOS lets the element play from script afterwards. */
  function silentWav() {
    var samples = 800;
    var bytes = new Uint8Array(44 + samples * 2);
    var view = new DataView(bytes.buffer);
    function text(offset, s) { for (var i = 0; i < s.length; i++) bytes[offset + i] = s.charCodeAt(i); }
    text(0, 'RIFF');
    view.setUint32(4, 36 + samples * 2, true);
    text(8, 'WAVE');
    text(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, 8000, true);
    view.setUint32(28, 16000, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    text(36, 'data');
    view.setUint32(40, samples * 2, true);
    var binary = '';
    for (var b = 0; b < bytes.length; b++) binary += String.fromCharCode(bytes[b]);
    return 'data:audio/wav;base64,' + btoa(binary);
  }

  /**
   * Says names from recorded clips. A new name interrupts the previous one, so mashing never builds a queue.
   * `new M.Speaker({base: 'sounds/', mode})`; `mode` defaults to 'turkishThenEnglish'.
   */
  function Speaker(options) {
    var o = options || {};
    this.base = o.base != null ? o.base : 'sounds/';
    this._mode = o.mode || 'turkishThenEnglish';
    /** The gap between the Turkish and the English clip, as AVSpeechUtterance's postUtteranceDelay. */
    this.gap = 0.15;
    this.element = null;
    this.queue = [];
    this.timer = null;
    /** The clip now playing, so a late event from an earlier clip is ignored. */
    this.playing = null;
    this.token = 0;
    this.unlocked = false;
  }


  Speaker.prototype = {
    /** Switching language (or to silence) stops what is still queued in the old one. */
    get mode() { return this._mode; },
    set mode(value) {
      if (value === this._mode) return;
      this._mode = value;
      this.stop();
    },

    _audio: function () {
      if (this.element) return this.element;
      if (typeof Audio === 'undefined') return null;
      var element = new Audio();
      element.preload = 'auto';
      var self = this;
      var finished = function () {
        if (element.src === self.playing) self._advance();
      };
      element.addEventListener('ended', finished);
      element.addEventListener('error', finished);
      this.element = element;
      return element;
    },

    /**
     * Lets the clips play from script on iOS, which only allows a media element that has played during a
     * gesture. Call it from the first tap.
     */
    unlock: function () {
      var element = this._audio();
      if (!element || this.unlocked) return;
      this.unlocked = true;
      element.muted = true;
      element.src = silentWav();
      var played = element.play();
      var self = this;
      var unmute = function () {
        if (!self.queue.length && element.src.indexOf('data:') === 0) element.pause();
        element.muted = false;
      };
      if (played && played.then) {
        played.then(unmute, unmute);
      } else {
        unmute();
      }
    },

    /** Says `name` ({tr, en, key}) now, cutting off whatever was being said. */
    say: function (name) {
      this.stop();
      this.add(name);
    },

    /** Says `name` after what is being said now; a later `say` drops it. */
    add: function (name) {
      var key = name && name.key, base = this.base;
      if (!key) return;
      var isBusy = this.playing !== null || this.timer !== null;
      this.queue = this.queue.concat(M.LanguageMode.languages(this._mode).map(function (language) { return base + language + '/' + key + '.m4a'; }));
      if (!isBusy) this._playNext(this.token);
    },

    stop: function () {
      this.token += 1;
      this.queue = [];
      this.playing = null;
      if (this.timer !== null) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      if (this.element && !this.element.paused) this.element.pause();
    },

    _playNext: function (token) {
      if (token !== this.token || !this.queue.length) return;
      var element = this._audio();
      if (!element) return;
      element.muted = false;
      element.src = this.queue.shift();
      this.playing = element.src;
      var self = this;
      var played = element.play();
      if (played && played.catch) {
        played.catch(function () {
          if (token === self.token) self._advance();
        });
      }
    },

    /** After a clip ends (or is missing), the next one follows after the gap. */
    _advance: function () {
      this.playing = null;
      if (!this.queue.length) return;
      var token = this.token;
      var self = this;
      if (this.timer !== null) clearTimeout(this.timer);
      this.timer = setTimeout(function () {
        self.timer = null;
        self._playNext(token);
      }, this.gap * 1000);
    }
  };

  M.Speaker = Speaker;
})(globalThis.M);
