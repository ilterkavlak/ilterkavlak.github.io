// Synth.Patch: one voice's sound, built with chainable helpers that each return a changed copy.
(function (M) {
  'use strict';

  /**
   * Fields that share a name with a chain helper are renamed, since a JS field would hide the method:
   * glide → glideTime, sweep → sweepRatio, unison → unisonCount, vibrato → vibratoSemitones,
   * arc → arcSemitones, tremolo → tremoloDepth, wah → wahOctaves, highpass → highpassFrequency, pan → panStart.
   *
   * One voice's sound: an oscillator and noise mix, pitch and amplitude envelopes, a filter and its place
   * in the stereo field. Built with the chainable helpers below, for example
   * `Patch.saw(220).unison(3, 12).lowpass(1800, {to: 400, over: 0.3}).env(0.01, 0.2, 0.6, 0.3)`.
   */
  function Patch() {
    this.sine = 0;
    this.triangle = 0;
    this.saw = 0;
    this.square = 0;
    this.pulse = 0;
    this.pulseWidth = 0.25;
    this.white = 0;
    this.pink = 0;

    this.pitch = 440;
    this.pitchEnd = null;
    /** Seconds the glide to `pitchEnd` takes; null glides over the whole note. */
    this.glideTime = null;
    /** The note starts `sweep` times higher and falls back with time constant `sweepTime` (drums, plucks). */
    this.sweepRatio = 1;
    this.sweepTime = 0.03;
    this.unisonCount = 1;
    this.detune = 0;
    this.vibratoSemitones = 0;
    this.vibratoRate = 5.5;
    this.vibratoDelay = 0;
    /** Where in its cycle the vibrato starts, 0...1 (0.75 starts at the bottom: a siren rising first). */
    this.vibratoPhase = 0;
    /** The pitch rises this many semitones and comes back, in one smooth arch over `arcTime` (null: the note). */
    this.arcSemitones = 0;
    /** The cutoff arches by this many octaves the same way. */
    this.filterArc = 0;
    this.arcTime = null;
    this.tremoloDepth = 0;
    this.tremoloRate = 6;

    /**
     * Two-operator FM on the sine: a modulator at `fmRatio` × pitch, its index falling from `fmIndex` to
     * `fmIndexEnd` with time constant `fmDecay`.
     */
    this.fmRatio = 0;
    this.fmIndex = 0;
    this.fmIndexEnd = 0;
    this.fmDecay = 0.2;

    this.attack = 0.005;
    /** Seconds to fall to `sustain` (with sustain 0, the note is over after `decay`). */
    this.decay = 0.2;
    this.sustain = 1;
    this.release = 0.08;

    /** 'none', 'lowpass', 'bandpass' or 'highpass'. */
    this.filter = 'none';
    this.cutoff = 20000;
    this.cutoffEnd = null;
    this.cutoffTime = null;
    this.resonance = 0.7;
    /** Cutoff wobble in octaves at `wahRate` Hz. */
    this.wahOctaves = 0;
    this.wahRate = 4;
    /** A gentle one-pole high-pass that takes out rumble (0 = off). */
    this.highpassFrequency = 0;

    this.volume = 0.1;
    this.panStart = 0;
    this.panEnd = null;
    this.reverb = 0.12;
    /** Starts each oscillator at a random phase (unison pads); off keeps layered formants in step. */
    this.randomPhase = false;
  }

  function osc(pitch, set) {
    var patch = new Patch();
    patch.pitch = pitch;
    set(patch);
    return patch;
  }

  Patch.sine = function (pitch) { return osc(pitch, function (p) { p.sine = 1; }); };
  Patch.triangle = function (pitch) { return osc(pitch, function (p) { p.triangle = 1; }); };
  Patch.saw = function (pitch) { return osc(pitch, function (p) { p.saw = 1; }); };
  Patch.square = function (pitch) { return osc(pitch, function (p) { p.square = 1; }); };
  Patch.pulse = function (pitch, width) {
    return osc(pitch, function (p) {
      p.pulse = 1;
      p.pulseWidth = width;
    });
  };
  Patch.white = function () { return osc(440, function (p) { p.white = 1; }); };
  /** Pink noise, with the sub-bass a speaker cannot play taken out. */
  Patch.pink = function () {
    return osc(440, function (p) {
      p.pink = 1;
      p.highpassFrequency = 60;
    });
  };

  /** The sources `plus` adds: 'sine', 'triangle', 'saw', 'square', 'pulse', 'white', 'pink'. */
  Patch.Source = ['sine', 'triangle', 'saw', 'square', 'pulse', 'white', 'pink'];

  Patch.prototype = {
    constructor: Patch,

    with: function (change) {
      var copy = Object.assign(new Patch(), this);
      change(copy);
      return copy;
    },

    /** Adds `amount` more of `source` to the mix. */
    plus: function (source, amount) {
      return this.with(function (p) { p[source] += amount; });
    },

    /** `glide(to:over:)`: {over} seconds; none glides over the whole note. */
    glide: function (end, options) {
      var over = options && options.over != null ? options.over : null;
      return this.with(function (p) {
        p.pitchEnd = end;
        p.glideTime = over;
      });
    },

    sweep: function (ratio, time) {
      return this.with(function (p) {
        p.sweepRatio = ratio;
        p.sweepTime = time;
      });
    },

    /** `unison(_:cents:)`. */
    unison: function (count, cents) {
      return this.with(function (p) {
        p.unisonCount = Math.min(3, Math.max(1, count));
        p.detune = cents;
        p.randomPhase = true;
      });
    },

    /** {rate = 5.5, delay = 0, phase = 0}. */
    vibrato: function (semitones, options) {
      var o = options || {};
      return this.with(function (p) {
        p.vibratoSemitones = semitones;
        p.vibratoRate = o.rate != null ? o.rate : 5.5;
        p.vibratoDelay = o.delay != null ? o.delay : 0;
        p.vibratoPhase = o.phase != null ? o.phase : 0;
      });
    },

    /** {filter: octaves = 0, over: time = null}. */
    arc: function (semitones, options) {
      var o = options || {};
      return this.with(function (p) {
        p.arcSemitones = semitones;
        p.filterArc = o.filter != null ? o.filter : 0;
        p.arcTime = o.over != null ? o.over : null;
      });
    },

    /** `tremolo(_:rate:)`. */
    tremolo: function (depth, rate) {
      return this.with(function (p) {
        p.tremoloDepth = depth;
        p.tremoloRate = rate;
      });
    },

    /** `fm(ratio:index:to:decay:)`: {to = 0, decay = 0.2}. */
    fm: function (ratio, index, options) {
      var o = options || {};
      return this.with(function (p) {
        p.fmRatio = ratio;
        p.fmIndex = index;
        p.fmIndexEnd = o.to != null ? o.to : 0;
        p.fmDecay = o.decay != null ? o.decay : 0.2;
      });
    },

    env: function (attack, decay, sustain, release) {
      return this.with(function (p) {
        p.attack = attack;
        p.decay = decay;
        p.sustain = sustain;
        p.release = release;
      });
    },

    /** {to, over, q = 0.7}. */
    lowpass: function (cutoff, options) { return this._filtered('lowpass', cutoff, options, 0.7); },
    /** {to, over, q = 2}. */
    bandpass: function (cutoff, options) { return this._filtered('bandpass', cutoff, options, 2); },
    /** {to, over, q = 0.7}. */
    highpass: function (cutoff, options) { return this._filtered('highpass', cutoff, options, 0.7); },

    _filtered: function (mode, cutoff, options, q) {
      var o = options || {};
      return this.with(function (p) {
        p.filter = mode;
        p.cutoff = cutoff;
        p.cutoffEnd = o.to != null ? o.to : null;
        p.cutoffTime = o.over != null ? o.over : null;
        p.resonance = o.q != null ? o.q : q;
      });
    },

    /** `wah(_:rate:)`. */
    wah: function (octaves, rate) {
      return this.with(function (p) {
        p.wahOctaves = octaves;
        p.wahRate = rate;
      });
    },

    cutLows: function (frequency) { return this.with(function (p) { p.highpassFrequency = frequency; }); },

    vol: function (volume) { return this.with(function (p) { p.volume = volume; }); },

    /** {to: end pan}. */
    pan: function (pan, options) {
      var end = options && options.to != null ? options.to : null;
      return this.with(function (p) {
        p.panStart = pan;
        p.panEnd = end;
      });
    },

    verb: function (send) { return this.with(function (p) { p.reverb = send; }); }
  };

  M.Synth.Patch = Patch;
})(globalThis.M);
