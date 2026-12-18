// The parent's choices, kept between visits (Settings.swift). The site shares one localStorage with its other
// pages, so every key is prefixed with "mahalle.".
(function (M) {
  'use strict';

  var Keys = {
    language: 'mahalle.language',
    sound: 'mahalle.soundOn',
    music: 'mahalle.musicOn',
    kiosk: 'mahalle.kioskLock',
    dayMinutes: 'mahalle.dayMinutes',
    sessionMinutes: 'mahalle.sessionMinutes'
  };

  var sessionChoices = [5, 10, 15, 20];

  /** `storage` is a Web Storage (localStorage) or null; reads and writes that throw are ignored. */
  function Settings(storage) {
    this.storage = storage || null;
    this.listeners = [];
    var language = this.read(Keys.language);
    this._language = M.LanguageMode.allCases.indexOf(language) >= 0 ? language : 'turkishThenEnglish';
    this._soundOn = this.readBool(Keys.sound, true);
    this._musicOn = this.readBool(Keys.music, true);
    this._kioskLock = this.readBool(Keys.kiosk, true);
    var day = parseFloat(this.read(Keys.dayMinutes));
    this._dayMinutes = Math.min(60, Math.max(4, isFinite(day) ? day : 12));
    var session = parseInt(this.read(Keys.sessionMinutes), 10);
    this._sessionMinutes = sessionChoices.indexOf(session) >= 0 ? session : 10;
  }

  Settings.sessionChoices = sessionChoices;
  Settings.Keys = Keys;

  function property(name, key, encode) {
    Object.defineProperty(Settings.prototype, name, {
      get: function () { return this['_' + name]; },
      set: function (value) {
        if (this['_' + name] === value) return;
        this['_' + name] = value;
        this.write(key, encode(value));
        this.changed();
      }
    });
  }

  property('language', Keys.language, String);
  property('soundOn', Keys.sound, String);
  /** Background music (only heard while sound is on). */
  property('musicOn', Keys.music, String);
  property('kioskLock', Keys.kiosk, String);
  /** Real minutes for one day in the town (no control on the page; clamped 4…60 when read). */
  property('dayMinutes', Keys.dayMinutes, String);
  /** Real minutes of play before the town says goodnight. */
  property('sessionMinutes', Keys.sessionMinutes, String);

  Settings.prototype.read = function (key) {
    try {
      return this.storage ? this.storage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  };

  Settings.prototype.readBool = function (key, fallback) {
    var value = this.read(key);
    return value === 'true' ? true : value === 'false' ? false : fallback;
  };

  Settings.prototype.write = function (key, value) {
    try {
      if (this.storage) this.storage.setItem(key, value);
    } catch (e) {}
  };

  /** Calls `fn` after every change (withObservationTracking's role in AppDelegate). */
  Settings.prototype.onChange = function (fn) {
    this.listeners.push(fn);
  };

  Settings.prototype.changed = function () {
    var self = this;
    this.listeners.forEach(function (fn) { fn(self); });
  };

  M.Settings = Settings;
})(globalThis.M);
