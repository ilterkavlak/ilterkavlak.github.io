// People: giggles, kisses and hellos, sung by formant voices; a heartbeat by soft low thumps.
(function (M) {
  'use strict';
  var Patch = M.Synth.Patch;
  var Vowel = M.Synth.Vowel;
  var Mouth = M.Synth.Mouth;
  var cue = M.Synth.Cue.cue;

  /** Breathy "hi-hi-hi"s, each a little lower, a toddler's giggle. */
  function giggles(s, count, start) {
    var v = s.vary(0.06);
    var at = start;
    for (var i = 0; i < count; i++) {
      var pitch = (720 - i * 30) * v;
      s.voice(
        Patch.saw(pitch).glide(pitch * 0.85).env(0.008, 0.055, 1, 0.03),
        new Mouth(Vowel.i.scaled(1.2), { to: Vowel.e.scaled(1.2), breath: 0.6 }), cue(0.2, { at: at }), 0.055);
      at += 0.1 * s.vary(0.15);
    }
  }

  M.PeopleSounds = {
    kiss: function (s) {
      var v = s.vary(0.08);
      s.play(Patch.white().bandpass(2100 * v, { q: 2.5 }).env(0.003, 0.025, 0, 0.01).vol(0.8).verb(0.15), 0.025);
      s.play(
        Patch.sine(900 * v).glide(1600 * v, { over: 0.05 }).env(0.004, 0.06, 0, 0.02).vol(0.25).verb(0.15),
        0.06, { at: 0.01 });
      s.voice(
        Patch.saw(330 * v).glide(300 * v).env(0.02, 0.14, 1, 0.06), new Mouth(Vowel.u, { to: Vowel.a, breath: 0.2 }),
        cue(0.16, { at: 0.05 }), 0.14);
    },

    hello: function (s) {
      var v = s.vary(0.04);
      s.voice(
        Patch.saw(520 * v).glide(540 * v).env(0.03, 0.15, 1, 0.04), new Mouth(Vowel.e.scaled(1.15), { breath: 0.35 }),
        cue(0.25), 0.15);
      s.voice(
        Patch.saw(780 * v).glide(700 * v).vibrato(0.3, { rate: 6 }).env(0.02, 0.3, 1, 0.12),
        new Mouth(Vowel.o.scaled(1.15), { to: Vowel.u.scaled(1.15) }), cue(0.25, { at: 0.16 }), 0.3);
      s.marimba(523, cue(0.14));
      s.marimba(784, cue(0.14, { at: 0.16 }));
    },

    giggle: function (s) {
      giggles(s, 5, 0);
    },

    heartbeat: function (s) {
      [0.0, 0.7].forEach(function (beat) {
        [[0.0, 88.0, 1], [0.18, 108.0, 0.7]].forEach(function (c) {
          var offset = c[0], pitch = c[1], gain = c[2];
          s.play(
            Patch.sine(pitch).sweep(1.4, 0.015).fm(2, 0.7, { to: 0, decay: 0.04 }).env(0.006, 0.13, 0, 0.04).vol(0.28 * gain),
            0.13, { at: beat + offset });
          s.play(Patch.pink().lowpass(350).env(0.006, 0.08, 0, 0.03).vol(0.6 * gain), 0.08, { at: beat + offset });
        });
      });
    }
  };
})(globalThis.M);
