// Everyday things: wood and metal knocks, clicks, doors, food and tools.
(function (M) {
  'use strict';
  var Patch = M.Synth.Patch;
  var cue = M.Synth.Cue.cue;

  /** A wooden door hinge: a resonant stick-slip buzz that glides as it opens. {at = 0}. */
  function creak(s, from, to, duration, options) {
    var at = options && options.at != null ? options.at : 0;
    var v = s.vary(0.06);
    s.play(
      Patch.saw(from * v).glide(to * v).bandpass(750 * v, { to: 1150 * v, q: 7 }).tremolo(0.55, 19)
        .vibrato(0.4, { rate: 6 }).env(0.05, duration, 1, 0.08).vol(0.6).verb(0.12), duration, { at: at });
  }

  M.ThingSounds = {
    clunk: function (s) {
      var v = s.vary(0.06);
      s.play(
        Patch.sine(140 * v).sweep(1.8, 0.02).fm(1.6, 1.8, { to: 0, decay: 0.03 })
          .env(0.003, 0.28, 0, 0.06).vol(0.25).verb(0.12), 0.28);
      s.play(Patch.pink().lowpass(900).env(0.003, 0.08, 0, 0.03).vol(0.4), 0.08);
      s.metal(430 * v, cue(0.1, { at: 0.004 }), { decay: 0.2 });
    },

    pop: function (s) {
      var v = s.vary(0.1);
      s.play(
        Patch.sine(380 * v).glide(720 * v, { over: 0.03 }).fm(1, 0.8, { to: 0, decay: 0.015 })
          .env(0.003, 0.07, 0, 0.02).vol(0.35).verb(0.15), 0.07);
      s.play(Patch.white().bandpass(1400 * v, { q: 4 }).env(0.002, 0.035, 0, 0.01).vol(0.35).verb(0.15), 0.035);
    },

    hammer: function (s) {
      for (var i = 0; i < 4; i++) {
        var v = s.vary(0.05);
        var at = i * 0.3;
        s.metal(1750 * v, cue(0.11, { at: at }), { decay: 0.14 });
        s.wood(190 * v, cue(0.2, { at: at }), { decay: 0.1 });
      }
    },

    beep: function (s) {
      for (var i = 0; i < 3; i++) {
        s.play(
          Patch.sine(1046).plus('triangle', 0.25).lowpass(3000).env(0.006, 0.18, 0.9, 0.03).vol(0.2).verb(0.08),
          0.18, { at: i * 0.4 });
      }
    },

    tick: function (s) {
      var v = s.vary(0.05);
      s.play(Patch.white().bandpass(3400 * v, { q: 2 }).env(0.002, 0.012, 0, 0.006).vol(0.55).verb(0.08), 0.012);
      s.wood(1500 * v, cue(0.08, { at: 0.001 }), { decay: 0.03 });
    },

    crunch: function (s) {
      var at = 0.0;
      for (var i = 0; i < 13; i++) {
        var band = s.random(1800, 4500);
        var decay = s.random(0.01, 0.03);
        var volume = s.random(0.35, 0.7);
        s.play(Patch.white().bandpass(band, { q: 1.4 }).env(0.002, decay, 0, 0.01).vol(volume).verb(0.06), 0.03, { at: at });
        at += s.random(0.015, 0.04);
      }
      s.play(Patch.pink().lowpass(600).env(0.004, 0.12, 0, 0.05).vol(0.4), 0.12);
    },

    door: function (s) {
      creak(s, 170, 210, 0.3);
      s.wood(1100 * s.vary(0.04), cue(0.1, { at: 0.32 }), { decay: 0.05 });
      s.wood(150, cue(0.14, { at: 0.33 }), { decay: 0.12 });
    },


    clap: function (s) {
      M.Synth.Clap.hands.bursts({ tune: s.vary(0.06) }).forEach(function (burst) {
        s.play(burst.patch, burst.length, { at: burst.offset });
      });
    }
  };
})(globalThis.M);
