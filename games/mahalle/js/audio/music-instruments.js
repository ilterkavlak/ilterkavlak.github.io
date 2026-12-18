// The band: drum machine, synth bass, pads, arpeggio and lead by day; pads, bass and soft keys at night.
// Bass styles 'held', 'octaves', 'driving'; grooves 'verse', 'chorus' (more kicks, sixteenth hats, claps on
// the snare); endings 'onward', 'fill' (a tom fill into the next section); pulses 'eighths', 'sixteenths'.
(function (M) {
  'use strict';
  var Synth = M.Synth;
  var Patch = M.Synth.Patch;

  Object.defineProperty(M.Music.prototype, 'sixteenth', {
    get: function () { return this.beat / 4; }
  });

  Object.assign(M.Music.prototype, {
    play: function (patch, time, duration) {
      this.synth.playAtTime(patch, time, duration, { bus: 'music' });
    },

    // MARK: Drums

    drums: function (time, groove, ending) {
      var sixteenth = this.sixteenth, beat = this.beat;
      var kicks = groove === 'chorus' ? [0, 6, 8, 12] : (this.random.chance(0.5) ? [0, 8, 10] : [0, 8]);
      for (var i = 0; i < kicks.length; i++) {
        if (!(ending === 'fill' && kicks[i] >= 12)) this.kick(time + kicks[i] * sixteenth);
      }
      this.snare(time + beat, groove);
      if (ending === 'onward') {
        this.snare(time + beat * 3, groove);
        this.hats(time, groove === 'chorus' ? 'sixteenths' : 'eighths', 1);
        this.openHat(time + 14 * sixteenth);
      } else {
        this.fill(time);
      }
    },

    kick: function (time) {
      this.play(Patch.sine(50).sweep(3.4, 0.022).env(0.002, 0.34, 0, 0.05).vol(0.62).verb(0.02), time, 0.34);
      this.play(Patch.white().bandpass(2800, { q: 1 }).env(0.001, 0.006, 0, 0.004).vol(0.12).verb(0.02), time, 0.006);
    },

    /** The big 80s snare: a short body and noise that is held, then cut off like a gated reverb. */
    snare: function (time, groove) {
      this.play(Patch.triangle(190).sweep(1.6, 0.02).env(0.002, 0.12, 0, 0.04).vol(0.28).verb(0.2), time, 0.12);
      this.play(Patch.white().bandpass(1900, { q: 0.6 }).env(0.002, 0.07, 0.4, 0.035).vol(0.55).verb(0.4), time, 0.21);
      if (groove === 'chorus') this.clap(time);
    },

    clap: function (time) {
      var self = this;
      Synth.Clap.drumMachine.bursts().forEach(function (burst) {
        self.play(burst.patch, time + burst.offset, burst.length);
      });
    },

    hats: function (time, pulse, volume) {
      var sixteenth = this.sixteenth;
      for (var step = 0; step < 16; step += pulse === 'sixteenths' ? 1 : 2) {
        if (step === 14 && pulse !== 'eighths') continue;
        var accent = step % 4 === 2 ? 1 : (step % 2 === 0 ? 0.7 : 0.45);
        var swing = step % 2 === 1 ? sixteenth * 0.08 : 0;
        this.play(
          Patch.white().highpass(7800).env(0.001, 0.035, 0, 0.02).vol(0.16 * accent * volume).pan(0.25).verb(0.05),
          time + step * sixteenth + swing, 0.035);
      }
    },

    openHat: function (time) {
      this.play(Patch.white().highpass(7000).env(0.002, 0.22, 0, 0.05).vol(0.09).pan(0.25).verb(0.1), time, 0.22);
    },

    /** Toms tumbling down through the last beat, into the next section. */
    fill: function (time) {
      var sixteenth = this.sixteenth, beat = this.beat;
      var pitches = this.random.pick([[196.0, 165, 131, 110], [165.0, 165, 131, 98], [220.0, 175, 147, 110]]);
      for (var i = 0; i < pitches.length; i++) {
        var pitch = pitches[i];
        var at = time + beat * 3 + i * sixteenth;
        this.play(
          Patch.sine(pitch).sweep(1.5, 0.04).env(0.002, 0.3, 0, 0.06).vol(0.4).pan(0.4 - i * 0.25).verb(0.35), at, 0.3);
        this.play(Patch.pink().bandpass(pitch * 3, { q: 1 }).env(0.002, 0.05, 0, 0.02).vol(0.4).verb(0.3), at, 0.05);
      }
      this.snare(time + beat * 3 + sixteenth * 3.5, 'verse');
    },

    // MARK: Harmony

    pad: function (chord, time, bright) {
      var self = this;
      this.chordNotes(chord, 53).forEach(function (note, i) {
        self.play(
          Patch.saw(Synth.hz(note)).unison(3, 14).lowpass(700 + 900 * bright, { q: 0.8 })
            .arc(0, { filter: 0.5 }).env(0.35, 1, 1, 1.3).vol(0.035).pan(i * 0.4 - 0.6).verb(0.45),
          time, self.beat * 4 - 0.1);
      });
    },

    arpeggio: function (chord, time, pulse, volume) {
      var tones = this.chordNotes(chord, 65);
      var order = this.random.pick([[0, 1, 2, 3], [0, 2, 1, 3], [0, 1, 2, 3, 2, 1], [0, 2, 3, 2]]);
      var count = pulse === 'sixteenths' ? 16 : 8;
      var step = pulse === 'sixteenths' ? this.sixteenth : this.sixteenth * 2;
      for (var i = 0; i < count; i++) {
        var leap = pulse === 'sixteenths' && i >= count / 2 && i % 4 === 3;
        var note = tones[order[i % order.length] % tones.length] + (leap ? 12 : 0);
        this.play(
          Patch.pulse(Synth.hz(note), 0.3).lowpass(3600, { to: 700, over: 0.12, q: 1.6 })
            .env(0.003, 0.15, 0, 0.05).vol(0.065 * volume).pan(i % 2 === 0 ? -0.35 : 0.35).verb(0.3),
          time + i * step, 0.15);
      }
    },

    /** `bass(_:at:style:next:)` → `bass(chord, time, style, {next})`. */
    bass: function (chord, time, style, options) {
      var next = options && options.next != null ? options.next : null;
      var sixteenth = this.sixteenth;
      var root = this.bassRoot(chord, 36);
      var i;
      switch (style) {
        case 'held':
          this.bassNote(root, time, this.beat * 3.8, { volume: 0.6 });
          break;
        case 'octaves':
          for (i = 0; i < 8; i++) {
            this.bassNote(root + (i % 2 === 1 ? 12 : 0), time + i * sixteenth * 2, sixteenth * 1.4);
          }
          break;
        case 'driving':
          for (i = 0; i < 8; i++) {
            var note = root + (i % 4 === 3 ? 12 : 0);
            if (i === 7 && next !== null) {
              var target = this.bassRoot(next, 36);
              note = target + (target > root ? -1 : 1);
            }
            this.bassNote(note, time + i * sixteenth * 2, sixteenth * 1.6);
          }
          break;
      }
    },

    /** The chord's root in the octave from `low`. */
    bassRoot: function (chord, low) {
      return this.place(this.midi(chord, 0), low);
    },

    /** {volume = 1}. */
    bassNote: function (note, time, length, options) {
      var volume = options && options.volume != null ? options.volume : 1;
      var f = Synth.hz(note);
      this.play(
        Patch.saw(f).plus('square', 0.5).lowpass(f * 9, { to: f * 2.5, over: 0.12, q: 2.2 })
          .env(0.004, 0.2, 0.6, 0.05).vol(0.2 * volume).verb(0.04), time, length);
      this.play(Patch.sine(f).env(0.004, 0.2, 0.8, 0.05).vol(0.2 * volume), time, length);
    },

    // MARK: Melody

    lead: function (notes, time) {
      var sixteenth = this.sixteenth;
      for (var i = 0; i < notes.length; i++) {
        var note = notes[i];
        var f = Synth.hz(this.midi(note.degree, this.key <= 5 ? 60 : 48));
        var start = time + note.position * sixteenth;
        var length = note.length * sixteenth * 0.92;
        var voice = Patch.saw(f).plus('square', 0.5).unison(2, 9).lowpass(2600, { q: 1 })
          .vibrato(0.18, { rate: 5.5, delay: 0.18 }).env(0.015, 0.3, 0.75, 0.12).verb(0.35);
        this.play(voice.vol(0.06).pan(-0.1), start, length);
        this.play(voice.lowpass(1600).vol(0.022).pan(0.5), start + sixteenth * 3, length);
      }
    },

    sparkle: function (chord, time) {
      var note = this.random.pick(this.chordNotes(chord, 84, 'triad'));
      this.play(
        Patch.sine(Synth.hz(note)).fm(3.5, 1.5, { to: 0, decay: 0.1 }).env(0.003, 1.2, 0, 0.2).vol(0.04).pan(0.4).verb(0.5),
        time, 1.2);
    },

    // MARK: Night

    nightPad: function (chord, time) {
      var self = this;
      this.chordNotes(chord, 53).forEach(function (note, i) {
        self.play(
          Patch.triangle(Synth.hz(note)).plus('sine', 0.5).plus('saw', 0.12).unison(3, 8)
            .lowpass(900).env(1, 1, 1, 2.4).vol(0.045).pan(i * 0.4 - 0.6).verb(0.5),
          time, self.beat * 4 - 0.3);
      });
    },

    nightBass: function (chord, time) {
      var note = this.nightBassNote(chord);
      var f = Synth.hz(note);
      this.play(Patch.sine(f).plus('triangle', 0.3).lowpass(400).env(0.08, 2, 0.7, 0.8).vol(0.17).verb(0.1), time, this.beat * 2.6);
      if (this.random.chance(0.5)) {
        var fifth = Synth.hz(note + 7);
        this.play(
          Patch.sine(fifth).plus('triangle', 0.3).lowpass(400).env(0.08, 1, 0.7, 0.6).vol(0.12).verb(0.1),
          time + this.beat * 3, this.beat * 0.9);
      }
    },

    nightBassNote: function (chord) { return this.bassRoot(chord, 41); },

    /** Soft electric-piano notes: a few chord tones scattered across the bar. */
    keys: function (chord, time) {
      var tones = this.chordNotes(chord, 62);
      var positions = [];
      var count = this.random.intIn(2, 4);
      for (var i = 0; i < count; i++) {
        var position = this.random.pick([0, 2, 3, 4, 6, 7]);
        if (positions.indexOf(position) < 0) positions.push(position);
      }
      positions.sort(function (a, b) { return a - b; });
      for (var p = 0; p < positions.length; p++) {
        this.electricPiano(this.random.pick(tones), time + positions[p] * this.beat / 2, 0.07);
      }
    },

    /** A little pentatonic electric-piano tune over the keys, for the night's B part. */
    nightTune: function (time) {
      var pentatonic = [0, 1, 2, 4, 5];
      var positions = [1, 5];
      for (var i = 0; i < positions.length; i++) {
        if (!this.random.chance(0.7)) continue;
        var degree = 7 + this.random.pick(pentatonic);
        this.electricPiano(this.midi(degree, this.key <= 5 ? 60 : 48), time + positions[i] * this.beat / 2, 0.06);
      }
    },

    electricPiano: function (note, time, volume) {
      var f = Synth.hz(note);
      this.play(
        Patch.sine(f).fm(1, 1.3, { to: 0.15, decay: 0.3 }).env(0.004, 2.4, 0, 0.6).vol(volume)
          .pan((note - 70) / 20).verb(0.45), time, 2.4);
      this.play(
        Patch.sine(f).fm(14, 0.6, { to: 0, decay: 0.015 }).env(0.002, 0.08, 0, 0.03).vol(volume * 0.25).verb(0.45),
        time, 0.08);
    }
  });
})(globalThis.M);
