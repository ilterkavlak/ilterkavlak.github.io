// Water: shaped pink noise for the flow, rising FM "plinks" for drops and bubbles.
(function (M) {
  'use strict';
  var Patch = M.Synth.Patch;
  var cue = M.Synth.Cue.cue;

  M.WaterSounds = {
    splash: function (s) {
      var v = s.vary(0.08);
      s.play(
        Patch.pink().bandpass(900 * v, { to: 2600 * v, over: 0.08, q: 0.9 }).env(0.006, 0.35, 0, 0.1).vol(0.8).verb(0.2),
        0.35);
      s.play(Patch.white().highpass(3500).env(0.01, 0.25, 0, 0.08).vol(0.14).verb(0.2), 0.25);
      s.play(Patch.sine(220 * v).glide(120 * v, { over: 0.1 }).env(0.006, 0.12, 0, 0.04).vol(0.12), 0.12);
      for (var i = 0; i < 7; i++) {
        var pitch = s.random(900, 2400);
        s.droplet(pitch, cue(0.07, { at: s.random(0.08, 0.5), pan: s.random(-0.5, 0.5) }));
      }
    },

    bloop: function (s) {
      var v = s.vary(0.08);
      s.play(
        Patch.sine(640 * v).glide(240 * v, { over: 0.14 }).fm(1, 0.6, { to: 0, decay: 0.05 })
          .env(0.005, 0.22, 0, 0.06).vol(0.38).verb(0.2), 0.22);
      s.bubble(300 * v, cue(0.15, { at: 0.16 }));
    },

    bubbles: function (s) {
      var at = 0.0;
      for (var i = 0; i < 9; i++) {
        var pitch = s.random(380, 950);
        var volume = s.random(0.12, 0.22);
        s.bubble(pitch, cue(volume, { at: at, pan: s.random(-0.4, 0.4) }));
        at += s.random(0.05, 0.14);
      }
      s.play(Patch.pink().lowpass(400).env(0.1, 0.8, 1, 0.2).vol(0.08).verb(0.1), 0.8);
    },

    /** Water rushing from a nozzle: bright hiss over a body of pink noise, gently fluttering. {attack = 0.15, release = 0.4}. */
    spray: function (s, duration, options) {
      var o = options || {};
      var attack = o.attack != null ? o.attack : 0.15;
      var release = o.release != null ? o.release : 0.4;
      var v = s.vary(0.05);
      s.play(
        Patch.white().bandpass(4200 * v, { q: 0.7 }).wah(0.12, 9).env(attack, duration, 1, release).vol(0.18).verb(0.12),
        duration);
      s.play(
        Patch.pink().bandpass(1300 * v, { q: 0.8 }).wah(0.2, 6.5).env(attack, duration, 1, release).vol(0.45).verb(0.12),
        duration);
      var drops = Math.trunc(duration * 5);
      for (var i = 0; i < drops; i++) {
        var pitch = s.random(1200, 2800);
        s.droplet(pitch, cue(0.04, { at: s.random(0.1, Math.max(0.15, duration)), pan: s.random(-0.6, 0.6) }));
      }
    },

    rain: function (s) {
      s.rain(M.Synth.Rain.shower);
    }
  };
})(globalThis.M);
