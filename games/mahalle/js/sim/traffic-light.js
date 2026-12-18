// TrafficLight.swift.
(function (M) {
  'use strict';

  /** A light for cars at a crossing. Pedestrians may cross while it is red for cars. `signal` is 'green',
   *  'yellow' or 'red'. `new M.TrafficLight(x, { offset })`. */
  function TrafficLight(x, options) {
    this.x = x;
    this.signal = 'green';
    this.elapsed = options && options.offset != null ? options.offset : 0;
  }

  TrafficLight.greenTime = 14.0;
  TrafficLight.yellowTime = 2.5;
  TrafficLight.redTime = 9.0;

  function duration(signal) {
    switch (signal) {
      case 'green': return TrafficLight.greenTime;
      case 'yellow': return TrafficLight.yellowTime;
      default: return TrafficLight.redTime;
    }
  }

  function following(signal) {
    switch (signal) {
      case 'green': return 'yellow';
      case 'yellow': return 'red';
      default: return 'green';
    }
  }

  TrafficLight.prototype = {
    get pedestriansMayCross() { return this.signal === 'red'; },

    advance: function (seconds) {
      this.elapsed += seconds;
      while (this.elapsed >= duration(this.signal)) {
        this.elapsed -= duration(this.signal);
        this.signal = following(this.signal);
      }
    },

    /** A tap moves the light on to its next colour. */
    skip: function () {
      this.elapsed = 0;
      this.signal = following(this.signal);
    }
  };

  M.TrafficLight = TrafficLight;
})(globalThis.M);
