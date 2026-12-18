// The goodnight ending: after the parent's chosen minutes of real play the town goes to sleep (the scene eases into
// the night and people go home), the music turns to its night style, the corner buttons go, and once dusk has set
// in the narrator says goodnight. The town then stays asleep until a parent holds the exit and presses Play again.
(function (M) {
  'use strict';

  var goodnight = { key: 'line-goodnight', tr: 'İyi geceler!', en: 'Goodnight!' };

  /** Options: `speaker`, `onSleep()`, `onWake()`. */
  function Session(scene, settings, options) {
    this.scene = scene;
    this.settings = settings;
    this.options = options || {};
    this.played = 0;
    this.isAsleep = false;
    this.sleptFor = 0;
    this.saidGoodnight = false;
  }

  Session.goodnight = goodnight;
  /** Seconds asleep before the narrator may speak, so the line does not land on the child's last tap. */
  Session.quietBeforeGoodnight = 2;

  /** AppDelegate's night test for the music, also used to wait for dusk. */
  Session.isNight = function (clock) {
    return clock.phase === 'night' || clock.daylight < 0.35;
  };

  Session.prototype = {
    get limit() {
      return this.settings.sessionMinutes * 60;
    },

    get remaining() {
      return Math.max(0, this.limit - this.played);
    },

    /** Real seconds that passed with the game on screen and playing. */
    tick: function (dt) {
      if (!this.isAsleep) {
        this.played += dt;
        if (this.played >= this.limit) this.sleep();
        return;
      }
      this.sleptFor += dt;
      if (this.saidGoodnight || this.sleptFor < Session.quietBeforeGoodnight) return;
      if (!Session.isNight(this.scene.town.clock)) return;
      this.saidGoodnight = true;
      if (this.options.speaker) this.options.speaker.say(goodnight);
    },

    sleep: function () {
      if (this.isAsleep) return;
      this.isAsleep = true;
      this.sleptFor = 0;
      this.saidGoodnight = false;
      this.scene.sleep();
      if (this.options.onSleep) this.options.onSleep();
    },

    /** Play again: a new morning and a fresh timer. */
    wake: function () {
      if (!this.isAsleep) return;
      this.isAsleep = false;
      this.played = 0;
      this.scene.wake();
      if (this.options.onWake) this.options.onWake();
    }
  };

  M.Session = Session;
})(globalThis.M);
