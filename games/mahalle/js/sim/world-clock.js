// WorldClock.swift.
(function (M) {
  'use strict';

  /** Time of day as a fraction of a day: 0 = midnight, 0.25 = 6:00, 0.5 = noon, 0.75 = 18:00.
   *  `new M.WorldClock({ time, dayLength })`. Phases are 'night', 'dawn', 'day', 'dusk'. */
  function WorldClock(options) {
    var o = options || {};
    this.time = (o.time != null ? o.time : 0.35) % 1;
    /** Days gone by since the town started: one more every midnight. */
    this.day = 0;
    /** Real seconds for one full day at normal speed. */
    this.dayLength = o.dayLength != null ? o.dayLength : 12 * 60;
    /** Stands still: `advance` does not move the time (a settle still runs). Set when a settle arrives; only
     *  setting it back to false starts the clock again. */
    this.isStopped = false;
    this.hurryTarget = null;
    this.settling = null;
  }

  WorldClock.dawnStart = 0.22;
  WorldClock.dayStart = 0.30;
  WorldClock.duskStart = 0.74;
  WorldClock.nightStart = 0.82;

  WorldClock.prototype = {
    get hour() { return this.time * 24; },

    get phase() {
      var t = this.time;
      if (t >= WorldClock.dawnStart && t < WorldClock.dayStart) return 'dawn';
      if (t >= WorldClock.dayStart && t < WorldClock.duskStart) return 'day';
      if (t >= WorldClock.duskStart && t < WorldClock.nightStart) return 'dusk';
      return 'night';
    },

    /** 0 at night, 1 in full day, ramping through dawn and dusk. */
    get daylight() {
      switch (this.phase) {
        case 'night': return 0;
        case 'day': return 1;
        case 'dawn': return (this.time - WorldClock.dawnStart) / (WorldClock.dayStart - WorldClock.dawnStart);
        default: return 1 - (this.time - WorldClock.duskStart) / (WorldClock.nightStart - WorldClock.duskStart);
      }
    },

    set: function (time) {
      this.time = time % 1;
      this.hurryTarget = null;
      this.settling = null;
    },

    get isHurrying() { return this.hurryTarget != null; },

    /** Runs the day quickly forward until `target` (a time of day) is reached. */
    hurry: function (target) {
      this.hurryTarget = target % 1;
    },

    get isSettling() { return this.settling != null; },

    /** Eases the time from where it is to `target` over `seconds` of `advance`, backward if `target` is earlier
     *  in the day and forward if later, never across midnight; there the clock stops (`isStopped`). */
    settle: function (target, seconds) {
      this.hurryTarget = null;
      this.settling = { from: this.time, to: target % 1, duration: seconds, elapsed: 0 };
      if (!(seconds > 0)) this.arrive();
    },

    arrive: function () {
      this.time = this.settling.to;
      this.settling = null;
      this.isStopped = true;
    },

    advance: function (seconds) {
      var s = this.settling;
      if (s) {
        s.elapsed += seconds;
        if (s.elapsed >= s.duration) return this.arrive();
        var t = s.elapsed / s.duration;
        this.time = s.from + (s.to - s.from) * t * t * (3 - 2 * t);
        return;
      }
      if (this.isStopped) return;
      var before = this.time;
      var target = this.hurryTarget;
      if (target == null) {
        this.time = (this.time + seconds / this.dayLength) % 1;
      } else {
        var step = seconds / 6;
        var remaining = (target - this.time + 1) % 1;
        if (remaining <= step) {
          this.time = target;
          this.hurryTarget = null;
        } else {
          this.time = (this.time + step) % 1;
        }
      }
      if (this.time < before) this.day += 1;
    }
  };

  M.WorldClock = WorldClock;
})(globalThis.M);
