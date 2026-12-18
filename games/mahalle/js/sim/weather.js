// Weather.swift.
(function (M) {
  'use strict';

  /** Clear skies most of the time; a tapped or passing cloud brings a short rain, then a rainbow.
   *  `state` is `{ type: 'clear' }`, `{ type: 'raining', remaining }` or `{ type: 'rainbow', remaining }`. */
  function Weather() {
    this.state = { type: 'clear' };
  }

  Weather.rainDuration = 14;
  Weather.rainbowDuration = 10;

  Weather.prototype = {
    get isRaining() { return this.state.type === 'raining'; },

    get hasRainbow() { return this.state.type === 'rainbow'; },

    startRain: function () {
      this.state = { type: 'raining', remaining: Weather.rainDuration };
    },

    advance: function (seconds) {
      var state = this.state;
      switch (state.type) {
        case 'clear':
          break;
        case 'raining':
          this.state = state.remaining > seconds
            ? { type: 'raining', remaining: state.remaining - seconds }
            : { type: 'rainbow', remaining: Weather.rainbowDuration };
          break;
        case 'rainbow':
          this.state = state.remaining > seconds ? { type: 'rainbow', remaining: state.remaining - seconds } : { type: 'clear' };
          break;
      }
    }
  };

  M.Weather = Weather;
})(globalThis.M);
