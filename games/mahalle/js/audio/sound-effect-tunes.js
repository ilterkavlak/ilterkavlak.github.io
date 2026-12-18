// Little tunes and bells, on FM bells, glockenspiel, marimba and plucks. All melodies are original.
(function (M) {
  'use strict';
  var Patch = M.Synth.Patch;
  var cue = M.Synth.Cue.cue;

  M.TuneSounds = {
    scale: function (s, notes) {
      notes.forEach(function (note, i) {
        s.marimba(note * 2, cue(0.3, { at: i * 0.2, pan: i * 0.1 - 0.15 }));
      });
    },

    sunrise: function (s) {
      [523.0, 659, 784, 1047].forEach(function (note, i) {
        s.pluck(note, cue(0.16, { at: i * 0.12, pan: i * 0.15 - 0.2 }), { decay: 1.4 });
      });
      [262.0, 330, 392].forEach(function (note) {
        s.play(Patch.saw(note).unison(3, 10).lowpass(900).env(0.4, 1, 1, 0.9).vol(0.025).verb(0.4), 1);
      });
    },

    lullaby: function (s) {
      [784.0, 659, 523, 392].forEach(function (note, i) {
        s.glock(note * 2, cue(0.16, { at: i * 0.4 }), { decay: 1.5 });
        s.play(Patch.sine(note / 2).env(0.06, 0.6, 0, 0.3).vol(0.08).verb(0.3), 0.6, { at: i * 0.4 });
      });
    },

    twinkle: function (s) {
      [1568.0, 2093, 1760, 2349].forEach(function (note, i) {
        s.glock(note, cue(0.1, { at: i * 0.14, pan: i % 2 === 0 ? -0.3 : 0.3, reverb: 0.4 }), { decay: 1 });
      });
    },

    bell: function (s) {
      s.bell(880 * s.vary(0.01), cue(0.26), { decay: 2.2 });
    },

    ding: function (s) {
      s.bell(1047 * s.vary(0.01), cue(0.22), { decay: 1.2, bright: 0.7 });
    },


    jingle: function (s) {
      [659.0, 784, 880, 784, 659, 784, 1047].forEach(function (note, i) {
        s.glock(note * 2, cue(0.08, { at: i * 0.18 }), { decay: 0.7 });
        s.marimba(note, cue(0.13, { at: i * 0.18 }), { decay: 0.5 });
      });
      s.pluck(131, cue(0.2), { decay: 0.7 });
      s.pluck(196, cue(0.2, { at: 0.72 }), { decay: 0.7 });
    },

    chime: function (s) {
      [1047.0, 1319, 1568, 2093].forEach(function (note, i) {
        s.bell(note, cue(0.13, { at: i * 0.25, pan: i * 0.2 - 0.3, reverb: 0.4 }), { decay: 2, bright: 0.5 });
      });
    },

    magic: function (s) {
      var notes = [784.0, 880, 1047, 1175, 1319, 1568, 1760, 2093];
      notes.forEach(function (note, i) {
        s.glock(note, cue(0.1, { at: i * 0.055, pan: i * 0.1 - 0.35, reverb: 0.45 }), { decay: 0.8 });
      });
      s.play(Patch.white().highpass(6000).tremolo(0.6, 18).env(0.15, 0.7, 0, 0.3).vol(0.12).verb(0.4), 0.7);
      s.play(Patch.saw(523).unison(3, 12).lowpass(1500).env(0.2, 0.5, 1, 0.6).vol(0.02).verb(0.4), 0.5);
    },

    boing: function (s) {
      var v = s.vary(0.06);
      s.play(
        Patch.triangle(190 * v).glide(420 * v, { over: 0.12 }).vibrato(1.4, { rate: 14 }).fm(2, 0.5)
          .env(0.006, 0.55, 0, 0.1).vol(0.35).verb(0.15), 0.55);
      s.play(
        Patch.saw(190 * v).glide(420 * v, { over: 0.12 }).bandpass(400, { to: 1400, over: 0.3, q: 8 })
          .vibrato(1.4, { rate: 14 }).env(0.006, 0.4, 0, 0.1).vol(0.12).verb(0.15), 0.4);
    }
  };
})(globalThis.M);
