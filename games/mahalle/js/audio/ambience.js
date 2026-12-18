// Quiet background life: waves near the sea, birds by day, crickets at night, rain on the roofs.
(function (M) {
  'use strict';
  var Patch = M.Synth.Patch;
  var cue = M.Synth.Cue.cue;

  function Ambience() {
    this.waveTimer = 0.0;
    this.critterTimer = 3.0;
    this.rainTimer = 0.0;
  }

  Ambience.prototype.update = function (dt, clock, weather, view, synth) {
    this.waveTimer -= dt;
    this.critterTimer -= dt;
    this.rainTimer -= dt;
    if (this.waveTimer <= 0) {
      this.waveTimer = synth.random(3.8, 5.2);
      if (view.minX < M.WorldLayout.seaRight) Ambience.wave(synth);
    }
    if (weather.isRaining && this.rainTimer <= 0) {
      this.rainTimer = 2.4;
      synth.rain(M.Synth.Rain.ambient);
    }
    if (this.critterTimer <= 0) {
      this.critterTimer = synth.random(4, 9);
      if (clock.phase === 'night') {
        Ambience.crickets(synth);
      } else if (!weather.isRaining) {
        Ambience.bird(synth);
      }
    }
  };

  /** A wave swelling in and washing out: low-passed pink noise opening and closing, then foam. */
  Ambience.wave = function (s) {
    var pan = s.random(-0.5, 0.5);
    var length = s.random(3.6, 4.6);
    s.play(
      Patch.pink().lowpass(260, { q: 0.8 }).arc(0, { filter: 2 }).env(1.4, length, 1, 1.6).vol(0.12)
        .pan(pan, { to: pan * 0.5 }).verb(0.2), length);
    s.play(Patch.white().bandpass(2400, { q: 0.6 }).env(0.6, 1.5, 1, 1.4).vol(0.012).pan(pan).verb(0.2), 1.4, { at: length * 0.4 });
  };

  /** A cricket or two: bursts of a pure high tone, pulsed. */
  Ambience.crickets = function (s) {
    var crickets = Math.trunc(s.random(1, 2.99));
    for (var cricket = 0; cricket < crickets; cricket++) {
      var pitch = s.random(4300, 4800);
      var pan = s.random(-0.7, 0.7);
      var start = cricket * s.random(0.2, 0.6);
      var chirps = Math.trunc(s.random(3, 6.99));
      for (var chirp = 0; chirp < chirps; chirp++) {
        s.play(
          Patch.sine(pitch).tremolo(1, 32).env(0.01, 0.12, 1, 0.02).vol(0.03).pan(pan).verb(0.3),
          0.12, { at: start + chirp * 0.32 });
      }
    }
  };

  /** One of a few bird songs: a rising-falling phrase, a trill, or two clear whistles. */
  Ambience.bird = function (s) {
    var pan = s.random(-0.8, 0.8);
    var base = s.random(2300, 3300);
    switch (Math.trunc(s.random(0, 2.99))) {
      case 0:
        var at = 0.0;
        var calls = Math.trunc(s.random(3, 5.99));
        for (var i = 0; i < calls; i++) {
          var from = base * s.vary(0.15);
          var end = from * s.random(0.8, 1.3);
          s.birdCall(from, end, cue(0.035, { at: at, pan: pan }), s.random(0.05, 0.1));
          at += s.random(0.09, 0.15);
        }
        break;
      case 1:
        s.play(
          Patch.sine(base).glide(base * 0.85).vibrato(1.5, { rate: 24 }).env(0.02, 0.5, 1, 0.08)
            .vol(0.03).pan(pan).verb(0.3), s.random(0.4, 0.7));
        break;
      default:
        s.birdCall(base * 0.8, base * 0.95, cue(0.035, { pan: pan }), 0.18);
        s.birdCall(base * 0.7, base * 0.68, cue(0.03, { at: 0.28, pan: pan }), 0.25);
    }
  };

  M.Ambience = Ambience;
})(globalThis.M);
