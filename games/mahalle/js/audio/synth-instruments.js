// Building blocks the sound effects, ambience and music share: struck bells and wood, water drops, formant
// voices, plucked strings, claps and rain. Each plays a few layered patches.
(function (M) {
  'use strict';
  var Synth = M.Synth;
  var Patch = M.Synth.Patch;

  /** When, how loud and where in the stereo field an instrument's note plays; a null reverb keeps the instrument's own. */
  function Cue(volume, options) {
    var o = options || {};
    this.at = o.at != null ? o.at : 0;
    this.volume = volume;
    this.pan = o.pan != null ? o.pan : 0;
    this.reverb = o.reverb != null ? o.reverb : null;
  }
  /** `.cue(at:volume:pan:reverb:)` → `Cue.cue(volume, {at, pan, reverb})`. */
  Cue.cue = function (volume, options) { return new Cue(volume, options); };

  /** A vowel as its first three formants (Hz). */
  function Vowel(f1, f2, f3) {
    this.f1 = f1;
    this.f2 = f2;
    this.f3 = f3;
  }
  Vowel.prototype.scaled = function (factor) { return new Vowel(this.f1 * factor, this.f2 * factor, this.f3 * factor); };
  Vowel.a = new Vowel(800, 1250, 2600);
  Vowel.e = new Vowel(500, 1850, 2600);
  Vowel.i = new Vowel(330, 2300, 3000);
  Vowel.o = new Vowel(520, 900, 2500);
  Vowel.u = new Vowel(340, 800, 2300);
  Vowel.ae = new Vowel(700, 1700, 2600);

  /** The mouth of a voice: its formants glide from one vowel to another ({to}), with some breath heard ({breath = 0.15}). */
  function Mouth(from, options) {
    var o = options || {};
    this.from = from;
    this.to = o.to != null ? o.to : null;
    this.breath = o.breath != null ? o.breath : 0.15;
  }

  /** A hand clap: three quick bursts of band-passed noise, the last one ringing out. */
  function Clap(offsets, band, attack, tail, volume, pan, reverb) {
    this.offsets = offsets;
    this.band = band;
    this.attack = attack;
    this.tail = tail;
    this.volume = volume;
    this.pan = pan;
    this.reverb = reverb;
  }
  /** Each burst's start after the clap, its patch and its length; {tune} scales the band. */
  Clap.prototype.bursts = function (options) {
    var tune = options && options.tune != null ? options.tune : 1;
    var self = this;
    return this.offsets.map(function (offset, i) {
      var length = i === self.offsets.length - 1 ? self.tail : 0.008;
      var patch = Patch.white().bandpass(self.band * tune, { q: 1.3 }).env(self.attack, length, 0, 0.01).vol(self.volume)
        .verb(self.reverb).pan(self.pan);
      return { offset: offset, patch: patch, length: length };
    });
  };
  /** The drum machine's clap, on the music bus. */
  Clap.drumMachine = new Clap([0, 0.01, 0.021], 1250, 0.001, 0.12, 0.45, 0.15, 0.35);
  /** Real hands clapping, a sound effect. */
  Clap.hands = new Clap([0, 0.009, 0.019], 1150, 0.002, 0.09, 1, 0, 0.22);

  /** Rain on roofs: a bright hiss over a pink-noise body, and scattered drops. Ranges are [lo, hi]. */
  function Rain(o) {
    this.hiss = o.hiss;
    this.hissVolume = o.hissVolume;
    this.body = o.body;
    this.bodyVolume = o.bodyVolume;
    this.attack = o.attack;
    this.length = o.length;
    this.drops = o.drops;
    this.dropPitch = o.dropPitch;
    this.dropTimes = o.dropTimes;
    this.dropVolume = o.dropVolume;
  }
  /** Quiet background rain, retriggered while it rains. */
  Rain.ambient = new Rain({
    hiss: [1500, 6500], hissVolume: 0.05, body: 1000, bodyVolume: 0.12, attack: 0.5, length: 2.5, drops: 6,
    dropPitch: [1600, 3600], dropTimes: [0, 2.4], dropVolume: 0.02
  });
  /** A shower of rain as a sound effect. */
  Rain.shower = new Rain({
    hiss: [1600, 7000], hissVolume: 0.12, body: 900, bodyVolume: 0.3, attack: 0.4, length: 2.4, drops: 14,
    dropPitch: [1500, 3600], dropTimes: [0.2, 2.6], dropVolume: 0.035
  });

  function reverbOr(cue, fallback) { return cue.reverb != null ? cue.reverb : fallback; }

  Object.assign(Synth.prototype, {
    /**
     * A voiced sound: a glottal saw through three band-pass formants that glide from one vowel to another,
     * with breath noise. Barks, meows, moos and giggles are all made of these. `glottis` gives the pitch
     * contour, envelope and roughness (`Patch.saw(pitch).glide(end).env(…)`).
     */
    voice: function (glottis, mouth, cue, duration) {
      var start = mouth.from;
      var target = mouth.to != null ? mouth.to : start;
      var reverb = reverbOr(cue, 0.12);
      var source = glottis.plus('pulse', 0.3).with(function (p) { p.pulseWidth = 0.18; }).pan(cue.pan).verb(reverb);
      var formants = [
        [start.f1, target.f1, 1, 5], [start.f2, target.f2, 0.55, 8], [start.f3, target.f3, 0.25, 10]
      ];
      for (var i = 0; i < formants.length; i++) {
        var f = formants[i];
        this.play(source.bandpass(f[0], { to: f[1], q: f[3] }).vol(cue.volume * f[2]), duration, { at: cue.at });
      }
      this.play(source.lowpass(glottis.pitch * 2.2, { q: 0.6 }).vol(cue.volume * 0.35), duration, { at: cue.at });
      if (mouth.breath > 0) {
        var air = Patch.white().bandpass(start.f2, { to: target.f2, q: 2 })
          .env(glottis.attack, duration, 1, glottis.release).pan(cue.pan).verb(reverb)
          .vol(cue.volume * mouth.breath * 1.6);
        this.play(air, duration, { at: cue.at });
      }
    },

    /** A struck bell: inharmonic FM partials that fade at different rates, and a soft strike. {decay = 1.6, bright = 1}. */
    bell: function (pitch, cue, options) {
      var o = options || {};
      var decay = o.decay != null ? o.decay : 1.6;
      var bright = o.bright != null ? o.bright : 1;
      var pan = cue.pan, reverb = reverbOr(cue, 0.3);
      this.play(
        Patch.sine(pitch).fm(3.5, 2.2 * bright, { to: 0.15, decay: decay * 0.15 })
          .env(0.003, decay, 0, 0.2).vol(cue.volume).pan(pan).verb(reverb), decay, { at: cue.at });
      this.play(
        Patch.sine(pitch * 2.76).env(0.003, decay * 0.4, 0, 0.1).vol(cue.volume * 0.3).pan(pan).verb(reverb),
        decay * 0.4, { at: cue.at });
      this.play(
        Patch.sine(pitch * 5.4).env(0.003, decay * 0.15, 0, 0.05).vol(cue.volume * 0.12 * bright)
          .pan(pan).verb(reverb), decay * 0.15, { at: cue.at });
    },

    /** A glockenspiel or music-box note: bright, short, sweet. {decay = 0.9}. */
    glock: function (pitch, cue, options) {
      var decay = options && options.decay != null ? options.decay : 0.9;
      var pan = cue.pan, reverb = reverbOr(cue, 0.3);
      this.play(
        Patch.sine(pitch).fm(4, 1.2, { to: 0, decay: 0.05 }).env(0.003, decay, 0, 0.15).vol(cue.volume)
          .pan(pan).verb(reverb), decay, { at: cue.at });
      this.play(
        Patch.sine(pitch * 2.76).env(0.003, decay * 0.25, 0, 0.05).vol(cue.volume * 0.25).pan(pan).verb(reverb),
        decay * 0.25, { at: cue.at });
    },

    /** A marimba bar: warm wood with a quick bright attack. {decay = 0.6}. */
    marimba: function (pitch, cue, options) {
      var decay = options && options.decay != null ? options.decay : 0.6;
      var pan = cue.pan, reverb = reverbOr(cue, 0.2);
      this.play(
        Patch.sine(pitch).fm(4, 1.6, { to: 0, decay: 0.03 }).env(0.003, decay, 0, 0.1).vol(cue.volume)
          .pan(pan).verb(reverb), decay, { at: cue.at });
      this.play(
        Patch.sine(pitch * 3.93).env(0.002, 0.08, 0, 0.03).vol(cue.volume * 0.18).pan(pan).verb(reverb),
        0.08, { at: cue.at });
    },

    /** A knock on wood: a short FM thump and the contact noise. {decay = 0.09}. */
    wood: function (pitch, cue, options) {
      var decay = options && options.decay != null ? options.decay : 0.09;
      var pan = cue.pan, reverb = reverbOr(cue, 0.12);
      this.play(
        Patch.sine(pitch).sweep(1.4, 0.006).fm(2.3, 2.5, { to: 0, decay: 0.012 })
          .env(0.002, decay, 0, 0.02).vol(cue.volume).pan(pan).verb(reverb), decay, { at: cue.at });
      this.play(
        Patch.pink().bandpass(pitch * 4, { q: 1.5 }).env(0.002, 0.025, 0, 0.01).vol(cue.volume * 0.9).pan(pan)
          .verb(reverb), 0.025, { at: cue.at });
    },

    /** A small metal tick or clink: inharmonic and very short. {decay = 0.05}. */
    metal: function (pitch, cue, options) {
      var decay = options && options.decay != null ? options.decay : 0.05;
      this.play(
        Patch.sine(pitch).fm(1.37, 2.4, { to: 0.3, decay: 0.01 }).env(0.002, decay, 0, 0.02)
          .vol(cue.volume).pan(cue.pan).verb(reverbOr(cue, 0.15)), decay, { at: cue.at });
      this.play(
        Patch.white().bandpass(pitch * 1.8, { q: 2 }).env(0.002, 0.012, 0, 0.005).vol(cue.volume * 0.7)
          .pan(cue.pan), 0.012, { at: cue.at });
    },

    /** One water drop: the bubble's quick rising "plink". */
    droplet: function (pitch, cue) {
      this.play(
        Patch.sine(pitch).glide(pitch * 1.9, { over: 0.045 }).env(0.002, 0.07, 0, 0.03).vol(cue.volume)
          .pan(cue.pan).verb(reverbOr(cue, 0.25)), 0.07, { at: cue.at });
    },

    /** An underwater bubble: rounder and lower than a drop. */
    bubble: function (pitch, cue) {
      this.play(
        Patch.sine(pitch).glide(pitch * 2.1, { over: 0.08 }).fm(1, 0.4, { to: 0, decay: 0.03 })
          .env(0.004, 0.1, 0, 0.03).vol(cue.volume).pan(cue.pan).verb(reverbOr(cue, 0.2)), 0.1, { at: cue.at });
    },

    /** A harp or guitar pluck. {decay = 1.2}. */
    pluck: function (pitch, cue, options) {
      var decay = options && options.decay != null ? options.decay : 1.2;
      this.play(
        Patch.triangle(pitch).plus('sine', 0.6).lowpass(pitch * 8, { to: pitch * 2, over: 0.4 }).env(0.003, decay, 0, 0.2)
          .vol(cue.volume).pan(cue.pan).verb(reverbOr(cue, 0.3)), decay, { at: cue.at });
    },

    /** A short bird call: a pure whistle gliding and arching, with a faint trill. `birdCall(_:to:_:duration:)`. */
    birdCall: function (pitch, end, cue, duration) {
      this.play(
        Patch.sine(pitch).glide(end).arc(3).vibrato(0.4, { rate: 32 }).fm(2, 0.15)
          .env(0.006, duration, 1, 0.02).vol(cue.volume).pan(cue.pan).verb(reverbOr(cue, 0.3)), duration,
        { at: cue.at });
    },

    rain: function (rain) {
      this.play(
        Patch.white().cutLows(rain.hiss[0]).lowpass(rain.hiss[1]).env(rain.attack, 2.6, 1, 0.6)
          .vol(rain.hissVolume).verb(0.1), rain.length);
      this.play(
        Patch.pink().bandpass(rain.body, { q: 0.7 }).env(rain.attack, 2.6, 1, 0.6).vol(rain.bodyVolume).verb(0.1),
        rain.length);
      for (var i = 0; i < rain.drops; i++) {
        this.droplet(
          this.random(rain.dropPitch[0], rain.dropPitch[1]),
          Cue.cue(rain.dropVolume, { at: this.random(rain.dropTimes[0], rain.dropTimes[1]), pan: this.random(-0.8, 0.8) }));
      }
    }
  });

  Synth.Cue = Cue;
  Synth.Vowel = Vowel;
  Synth.Mouth = Mouth;
  Synth.Clap = Clap;
  Synth.Rain = Rain;
})(globalThis.M);
