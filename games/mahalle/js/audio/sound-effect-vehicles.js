// Horns, engines, sirens and whistles: band-limited buzz through resonant filters, slowly modulated.
(function (M) {
  'use strict';
  var Patch = M.Synth.Patch;

  /**
   * How an engine runs: firing pulses per second gliding from `rpm` to `end`, revving up and back by `rev`
   * semitones ({rev = 0}), panning from `pan` ({pan = 0}) to `panEnd` ({panEnd}).
   */
  function EngineRun(rpm, end, options) {
    var o = options || {};
    this.rpm = rpm;
    this.end = end;
    this.rev = o.rev != null ? o.rev : 0;
    this.pan = o.pan != null ? o.pan : 0;
    this.panEnd = o.panEnd != null ? o.panEnd : null;
  }

  M.VehicleSounds = {
    EngineRun: EngineRun,

    /** A car horn: two detuned, band-passed square tones a third apart, honked at each time in `honks`. {pitch = 1}. */
    horn: function (s, honks, options) {
      var pitch = options && options.pitch != null ? options.pitch : 1;
      var v = s.vary(0.03) * pitch;
      honks.forEach(function (start, i) {
        var length = i === honks.length - 1 ? 0.26 : 0.16;
        [[400.0, 1], [505.0, 0.8]].forEach(function (c) {
          var f = c[0], gain = c[1];
          var tone = Patch.square(f * v).plus('saw', 0.3).unison(2, 6).sweep(0.97, 0.03).env(0.015, 0.1, 0.9, 0.06).verb(0.12);
          s.play(tone.bandpass(1500, { q: 1.1 }).vol(0.25 * gain), length, { at: start });
          s.play(tone.lowpass(900).vol(0.08 * gain), length, { at: start });
        });
      });
    },

    /** An engine as narrow pulses through a low-pass, plus rumble. */
    engineVoice: function (s, run, duration, volume) {
      var attack = Math.min(0.15, duration / 4);
      var rpm = run.rpm;
      s.play(
        Patch.pulse(rpm, 0.12).plus('saw', 0.4).glide(run.end).arc(run.rev, { filter: run.rev / 18 })
          .lowpass(rpm * 14, { q: 1.4 }).wah(0.15, 3).env(attack, duration, 1, 0.25).vol(volume)
          .pan(run.pan, { to: run.panEnd }).verb(0.08), duration);
      s.play(
        Patch.pink().bandpass(480, { q: 0.9 }).tremolo(0.7, rpm).arc(run.rev, { filter: run.rev / 18 })
          .env(attack, duration, 1, 0.25).vol(volume).pan(run.pan, { to: run.panEnd }).verb(0.08), duration);
    },

    engine: function (s) {
      var v = s.vary(0.05);
      M.VehicleSounds.engineVoice(s, new EngineRun(38 * v, 58 * v), 1.2, 0.24);
    },

    vroom: function (s) {
      var v = s.vary(0.05);
      M.VehicleSounds.engineVoice(s, new EngineRun(42 * v, 46 * v, { rev: 15, pan: -0.3, panEnd: 0.3 }), 1.7, 0.22);
    },

    rotor: function (s) {
      var v = s.vary(0.04);
      s.play(
        Patch.pink().bandpass(520, { q: 0.7 }).tremolo(0.92, 11 * v).env(0.4, 3, 1, 0.6).vol(0.6)
          .pan(-0.4, { to: 0.4 }).verb(0.15), 3);
      s.play(Patch.sine(46 * v).tremolo(0.9, 11 * v).env(0.4, 3, 1, 0.6).vol(0.15).verb(0.05), 3);
      s.play(
        Patch.saw(980 * v).lowpass(1600).vibrato(0.1, { rate: 3 }).env(0.6, 3, 1, 0.6).vol(0.015)
          .pan(-0.4, { to: 0.4 }).verb(0.15), 3);
    },

    whoosh: function (s) {
      var v = s.vary(0.1);
      s.play(
        Patch.pink().bandpass(380 * v, { q: 1.4 }).arc(0, { filter: 2.6 }).env(0.7, 2.5, 1, 0.8).vol(0.6)
          .pan(-0.7, { to: 0.7 }).verb(0.2), 2.2);
      s.play(
        Patch.white().bandpass(1500 * v, { q: 2 }).arc(0, { filter: 1.6 }).env(0.8, 2.5, 1, 0.7).vol(0.09)
          .pan(-0.7, { to: 0.7 }).verb(0.2), 2.2);
    },

    /** The police and fire siren: one smooth rise and fall per 0.7 s cycle. `wail(_:cycles:)`. */
    wail: function (s, cycles) {
      var duration = 0.7 * cycles;
      var tone = Patch.saw(735).plus('square', 0.4).unison(2, 5).vibrato(3.5, { rate: 1 / 0.7, phase: 0.75 })
        .env(0.04, duration, 1, 0.08).verb(0.2);
      s.play(tone.lowpass(2200, { q: 0.9 }).vol(0.12), duration - 0.04);
      s.play(
        Patch.sine(735).vibrato(3.5, { rate: 1 / 0.7, phase: 0.75 }).env(0.04, duration, 1, 0.08).vol(0.13).verb(0.2),
        duration - 0.04);
    },

    /** The ambulance's high-low pair, 0.9 s a cycle. `twoTone(_:cycles:)`. */
    twoTone: function (s, cycles) {
      for (var cycle = 0; cycle < cycles; cycle++) {
        [960.0, 770.0].forEach(function (pitch, i) {
          var start = cycle * 0.9 + i * 0.45;
          var tone = Patch.square(pitch).plus('saw', 0.3).unison(2, 5).sweep(0.985, 0.02).env(0.025, 0.1, 1, 0.04).verb(0.2);
          s.play(tone.lowpass(2400, { q: 0.8 }).vol(0.1), 0.4, { at: start });
          s.play(Patch.sine(pitch).env(0.025, 0.1, 1, 0.04).vol(0.1).verb(0.2), 0.4, { at: start });
        });
      }
    },

    trainWhistle: function (s) {
      var v = s.vary(0.02);
      [[0.0, 0.55], [0.72, 0.95]].forEach(function (c) {
        var start = c[0], length = c[1];
        [[440.0, 1], [554.0, 0.8], [659.0, 0.65]].forEach(function (t) {
          var f = t[0] * v, gain = t[1];
          s.play(
            Patch.sine(f * 0.96).glide(f, { over: 0.12 }).plus('triangle', 0.3).vibrato(0.08, { rate: 5 })
              .env(0.08, 0.2, 0.9, 0.25).vol(0.09 * gain).verb(0.35), length, { at: start });
          s.play(Patch.white().bandpass(f, { q: 12 }).env(0.06, 0.2, 0.9, 0.25).vol(0.3 * gain).verb(0.35), length, { at: start });
        });
        s.play(Patch.white().bandpass(2500, { q: 0.7 }).env(0.05, length, 1, 0.2).vol(0.12), length, { at: start });
      });
    },

    chugga: function (s) {
      var v = s.vary(0.05);
      for (var i = 0; i < 8; i++) {
        var accent = i % 2 === 0 ? 1 : 0.7;
        var start = i * 0.28;
        s.play(
          Patch.white().bandpass(1000 * v, { to: 700 * v, q: 0.8 }).env(0.01, 0.12, 1, 0.08).vol(0.5 * accent).verb(0.1),
          0.12, { at: start });
        s.play(Patch.pink().lowpass(260).env(0.01, 0.12, 0, 0.04).vol(0.35 * accent).verb(0.05), 0.12, { at: start });
      }
    },

    rocket: function (s) {
      var v = s.vary(0.05);
      s.play(
        Patch.pink().lowpass(500 * v, { to: 1800 * v, over: 1.5, q: 0.9 }).wah(0.25, 5)
          .env(0.6, 3, 1, 0.9).vol(0.35).verb(0.2), 3);
      s.play(Patch.white().bandpass(2600, { q: 0.8 }).env(1, 3, 1, 0.9).vol(0.12).verb(0.2), 3);
      s.play(Patch.sine(48).env(0.6, 3, 1, 0.9).tremolo(0.4, 7).vol(0.1), 3);
    },

    bicycleBell: function (s) {
      var v = s.vary(0.02);
      [0.0, 0.2].forEach(function (ring) {
        for (var strike = 0; strike < 3; strike++) {
          var at = ring + strike * 0.028;
          s.play(
            Patch.sine(2450 * v).fm(1.49, 1.4, { to: 0.2, decay: 0.08 })
              .env(0.002, 0.6, 0, 0.1).vol(0.14 - strike * 0.03).verb(0.2), 0.6, { at: at });
          s.play(Patch.sine(2450 * v * 2.03).env(0.002, 0.25, 0, 0.05).vol(0.05).verb(0.2), 0.25, { at: at });
        }
      });
    },

    burner: function (s) {
      s.play(Patch.pink().lowpass(1800, { q: 0.8 }).wah(0.35, 7).env(0.08, 1.4, 1, 0.25).vol(0.4).verb(0.1), 1.3);
      s.play(Patch.white().bandpass(2400, { q: 0.7 }).env(0.1, 1.4, 1, 0.25).vol(0.22).verb(0.1), 1.3);
      s.play(Patch.sine(62).tremolo(0.5, 9).env(0.1, 1.4, 1, 0.25).vol(0.08), 1.3);
    },

    whistle: function (s) {
      var v = s.vary(0.03);
      s.play(
        Patch.sine(2350 * v).glide(2550 * v).vibrato(0.5, { rate: 28 }).env(0.02, 0.45, 1, 0.06)
          .vol(0.11).verb(0.25), 0.45);
      s.play(Patch.white().bandpass(2500 * v, { q: 6 }).env(0.02, 0.45, 1, 0.06).vol(0.2), 0.45);
    }
  };
})(globalThis.M);
