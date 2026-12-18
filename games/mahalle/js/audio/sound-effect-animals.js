// Animal calls, built from formant voices, glides and shaped noise.
(function (M) {
  'use strict';
  var Patch = M.Synth.Patch;
  var Vowel = M.Synth.Vowel;
  var Mouth = M.Synth.Mouth;
  var cue = M.Synth.Cue.cue;

  M.AnimalSounds = {
    bark: function (s) {
      var v = s.vary(0.06);
      [0.0, 0.27].forEach(function (start, i) {
        var pitch = (i === 0 ? 440 : 400) * v;
        s.voice(
          Patch.saw(pitch).glide(pitch * 0.62).arc(2).env(0.008, 0.11, 1, 0.05).plus('white', 0.35),
          new Mouth(Vowel.a.scaled(0.95), { to: Vowel.o, breath: 0.3 }), cue(0.4, { at: start, reverb: 0.1 }), 0.11);
        s.play(Patch.pink().bandpass(1200, { q: 1.5 }).env(0.004, 0.05, 1, 0.04).vol(0.4), 0.05, { at: start });
      });
    },

    meow: function (s) {
      var v = s.vary(0.07);
      s.voice(
        Patch.saw(520 * v).glide(430 * v).arc(5).vibrato(0.2, { rate: 6 }).env(0.05, 0.6, 1, 0.14),
        new Mouth(Vowel.i, { to: Vowel.o, breath: 0.12 }), cue(0.38), 0.6);
      s.play(Patch.sine(1040 * v).glide(860 * v).arc(5).env(0.06, 0.6, 1, 0.12).vol(0.05).verb(0.12), 0.6);
    },

    baa: function (s) {
      var v = s.vary(0.06);
      s.voice(
        Patch.saw(330 * v).glide(300 * v).vibrato(0.9, { rate: 7.5 }).env(0.04, 0.65, 1, 0.15).plus('white', 0.15),
        new Mouth(Vowel.e, { to: Vowel.ae, breath: 0.25 }), cue(0.45), 0.65);
    },

    quack: function (s) {
      var v = s.vary(0.05);
      [0.0, 0.24].forEach(function (start, i) {
        var pitch = (i === 0 ? 290 : 270) * v;
        var nasal = Patch.pulse(pitch, 0.12).sweep(1.15, 0.03).glide(pitch * 0.8).env(0.008, 0.12, 0.6, 0.04).verb(0.1);
        s.play(nasal.bandpass(1100, { to: 900, q: 3 }).vol(0.7), 0.11, { at: start });
        s.play(nasal.bandpass(2300, { q: 5 }).vol(0.35), 0.11, { at: start });
        s.play(nasal.lowpass(500).vol(0.18), 0.11, { at: start });
      });
    },

    ribbit: function (s) {
      var v = s.vary(0.05);
      [[0.0, 150.0, 0.11], [0.16, 175.0, 0.15]].forEach(function (c) {
        var start = c[0], pitch = c[1], length = c[2];
        var croak = Patch.pulse(pitch * v, 0.25).glide(pitch * v * 0.85).tremolo(0.85, 38)
          .env(0.01, length, 0.8, 0.04).verb(0.18);
        s.play(croak.bandpass(650, { q: 2.5 }).vol(0.7), length, { at: start });
        s.play(croak.lowpass(350).vol(0.25), length, { at: start });
      });
    },

    tweet: function (s) {
      var v = s.vary(0.05);
      var pan = s.random(-0.3, 0.3);
      s.birdCall(2600 * v, 3300 * v, cue(0.13, { pan: pan }), 0.07);
      s.birdCall(3400 * v, 2700 * v, cue(0.12, { at: 0.1, pan: pan }), 0.08);
      s.birdCall(2500 * v, 3500 * v, cue(0.12, { at: 0.2, pan: pan }), 0.1);
    },

    chirp: function (s) {
      var pan = s.random(-0.4, 0.4);
      for (var i = 0; i < 4; i++) {
        var v = s.vary(0.06);
        var start = i * 0.34 + s.random(0, 0.04);
        s.birdCall(2100 * v, 3000 * v, cue(0.14, { at: start, pan: pan }), 0.09);
        s.birdCall(3200 * v, 2300 * v, cue(0.12, { at: start + 0.12, pan: pan }), 0.07);
      }
    },

    gull: function (s) {
      for (var i = 0; i < 3; i++) {
        var v = s.vary(0.05);
        var start = i * 0.3;
        var call = Patch.saw(1250 * v).glide(820 * v).arc(2).vibrato(0.3, { rate: 9 })
          .env(0.02, 0.22, 0.8, 0.06).verb(0.35).plus('white', 0.12);
        s.play(call.bandpass(1800, { q: 3 }).vol(0.34), 0.2, { at: start });
        s.play(call.bandpass(3200, { q: 4 }).vol(0.17), 0.2, { at: start });
      }
    },

    whale: function (s) {
      var v = s.vary(0.05);
      var song = Patch.sine(110 * v).glide(95 * v).arc(8, { filter: 1 }).vibrato(0.15, { rate: 3 })
        .env(0.25, 2, 1, 0.5).verb(0.5);
      s.play(song.vol(0.2), 2);
      s.play(
        Patch.saw(110 * v).glide(95 * v).arc(8, { filter: 1 }).lowpass(450, { q: 2 })
          .env(0.3, 2, 1, 0.5).vol(0.05).verb(0.5), 2);
      s.play(Patch.pink().bandpass(1600, { to: 900, q: 0.8 }).env(0.08, 0.9, 1, 0.5).vol(0.25).verb(0.3), 0.9, { at: 0.7 });
    },

    clicks: function (s) {
      var v = s.vary(0.05);
      s.play(
        Patch.sine(5200 * v).glide(7600 * v).arc(4).vibrato(0.3, { rate: 7 }).env(0.03, 0.5, 1, 0.1)
          .vol(0.07).verb(0.4), 0.5);
      for (var burst = 0; burst < 3; burst++) {
        for (var click = 0; click < 7; click++) {
          var at = 0.4 + burst * 0.32 + click * 0.022;
          s.play(Patch.white().bandpass(3800, { q: 1.2 }).env(0.002, 0.008, 0, 0.004).vol(0.4).verb(0.3), 0.008, { at: at });
        }
      }
    },

    moo: function (s) {
      var v = s.vary(0.05);
      s.voice(
        Patch.saw(140 * v).glide(108 * v).arc(3).vibrato(0.15, { rate: 4 }).env(0.12, 1.05, 1, 0.3).plus('white', 0.05),
        new Mouth(Vowel.u.scaled(0.7), { to: Vowel.o.scaled(0.75), breath: 0.1 }), cue(0.75, { reverb: 0.2 }), 1.05);
    },

    cluck: function (s) {
      for (var i = 0; i < 3; i++) {
        var v = s.vary(0.07);
        s.voice(
          Patch.saw(620 * v).glide(470 * v).env(0.006, 0.06, 1, 0.03).plus('white', 0.2),
          new Mouth(Vowel.o.scaled(1.1), { breath: 0.25 }),
          cue(0.33, { at: i * 0.14 + s.random(0, 0.02) }), 0.06);
      }
    },

    purr: function (s) {
      var v = s.vary(0.08);
      [[0.0, 700.0], [0.85, 560.0]].forEach(function (c) {
        var start = c[0], band = c[1];
        s.play(
          Patch.pink().lowpass(band, { q: 1.2 }).tremolo(0.9, 25 * v).env(0.15, 0.75, 1, 0.2).vol(0.5).verb(0.05),
          0.75, { at: start });
        s.play(Patch.saw(26 * v).lowpass(400).env(0.15, 0.75, 1, 0.2).vol(0.15).verb(0.05), 0.75, { at: start });
      });
    }
  };
})(globalThis.M);
