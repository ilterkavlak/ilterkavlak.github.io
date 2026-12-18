// WindowLight.swift.
(function (M) {
  'use strict';

  /** One window's evening: it lights up some time after dusk and goes dark some time in the night;
   *  a few stay lit all night and some light up briefly at dawn. A tap flips it until its schedule
   *  next changes on its own. `new M.WindowLight(random)`. */
  function WindowLight(random) {
    this.onAt = M.WorldClock.duskStart + random.double(0, 0.08);
    this.offAt = random.double(0.88, 1.05);
    this.nightOwl = random.chance(0.12);
    this.earlyBird = random.chance(0.35);
    this.override = null;
  }

  WindowLight.prototype = {
    scheduled: function (time) {
      if (this.earlyBird && time >= 0.235 && time < 0.3) return true;
      if (time >= this.onAt) return this.nightOwl || time < this.offAt;
      if (time < 0.2) return this.nightOwl || time + 1 < this.offAt;
      return false;
    },

    isLit: function (time) {
      var scheduled = this.scheduled(time);
      if (this.override && this.override.scheduled === scheduled) return this.override.value;
      return scheduled;
    },

    /** Forgets a tap's override once the schedule has changed by itself; call it as time passes. */
    expireOverride: function (time) {
      if (this.override && this.override.scheduled !== this.scheduled(time)) this.override = null;
    },

    toggle: function (time) {
      this.override = { value: !this.isLit(time), scheduled: this.scheduled(time) };
    }
  };

  M.WindowLight = WindowLight;
})(globalThis.M);
