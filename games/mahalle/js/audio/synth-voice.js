// SynthVoice: one playing note. Built on the main thread from a patch, rendered by the renderer (in the
// audio worklet, or offline in the same thread). `voiceCore` holds no reference to M: synth.js copies its
// source into the worklet, so the worklet runs the very same code.
(function (M) {
  'use strict';

  function voiceCore(A) {
    var controlRate = 16;

    /** sin(2πp) for p in [0, 1), to about 0.1 %. */
    function sin01(p) {
      var x = p < 0.5 ? p : p - 1;
      var y = 8 * x - 16 * x * Math.abs(x);
      return 0.225 * (y * Math.abs(y) - y) + y;
    }

    function blep(t, dt) {
      var x;
      if (t < dt) {
        x = t / dt;
        return x + x - x * x - 1;
      }
      if (t > 1 - dt) {
        x = (t - 1) / dt;
        return x * x + x + x + 1;
      }
      return 0;
    }

    /**
     * One playing note: a `Synth.Patch` turned into per-sample coefficients and running state. Plain data
     * (no references), so it is posted to the worklet as is and given this prototype back there.
     * Built on the main thread: `random` gives the oscillators' start phases and the noise seed.
     */
    function SynthVoice(patch, duration, rate, bus, random) {
      this.bus = bus;
      /** Absolute sample the voice starts at; for a relative voice, set from `delay` when the renderer takes it. */
      this.start = 0;
      this.delay = 0;
      this.relative = true;
      this.sampleRate = rate;
      this.invRate = 1 / rate;
      this.gate = Math.max(1, Math.trunc(duration * rate));
      this.t = 0;
      this.done = false;

      this.sine = patch.sine;
      this.triangle = patch.triangle;
      this.saw = patch.saw;
      this.square = patch.square;
      this.pulse = patch.pulse;
      this.white = patch.white;
      this.pink = patch.pink;
      this.width = Math.min(0.95, Math.max(0.05, patch.pulseWidth));
      this.unison = Math.min(3, Math.max(1, patch.unisonCount));
      this.oscGain = this.unison === 1 ? 1 : 1 / Math.sqrt(this.unison);
      this.spread = Math.pow(2, patch.detune / 1200);
      this.frequency = Math.max(1, patch.pitch);
      this.glideMul = 1;
      this.glideLeft = 0;
      var end = patch.pitchEnd;
      if (end != null && end !== patch.pitch && end > 0) {
        this.glideLeft = Math.max(1, Math.trunc((patch.glideTime != null ? patch.glideTime : duration) * rate));
        this.glideMul = Math.pow(end / this.frequency, 1 / this.glideLeft);
      }
      this.sweepAmount = patch.sweepRatio - 1;
      this.sweepMul = Math.exp(-1 / (Math.max(0.001, patch.sweepTime) * rate));
      var phases = [random.double(0, 1), random.double(0, 1), random.double(0, 1)];
      this.p = patch.randomPhase ? phases : [0, 0, 0];
      this.m = [0, 0, 0];
      this.vibratoDepth = patch.vibratoSemitones / 12;
      this.vibratoInc = patch.vibratoRate * controlRate / rate;
      this.vibratoDelay = Math.trunc(patch.vibratoDelay * rate);
      this.vibratoRamp = patch.vibratoDelay > 0 ? 1 / (0.25 * rate) : 1;
      this.vibratoPhase = patch.vibratoPhase - Math.floor(patch.vibratoPhase);
      this.vibratoFactor = 1;
      this.arcDepth = patch.arcSemitones / 12;
      this.filterArcDepth = patch.filterArc;
      this.arcStep = controlRate / (Math.max(0.01, patch.arcTime != null ? patch.arcTime : duration) * rate);
      this.arcFactor = 1;
      this.filterArcFactor = 1;
      this.tremoloDepth = Math.min(1, Math.max(0, patch.tremoloDepth));
      this.tremoloPhase = 0;
      this.tremoloInc = patch.tremoloRate / rate;
      this.fmRatio = patch.fmRatio;
      this.fmIndex = patch.fmRatio > 0 ? patch.fmIndex : 0;
      this.fmTarget = patch.fmIndexEnd;
      this.fmMul = Math.exp(-1 / (Math.max(0.001, patch.fmDecay) * rate));

      this.level = 0;
      this.stage = 0;
      this.attackStep = 1 / (Math.max(0.001, patch.attack) * rate);
      this.sustain = Math.min(1, Math.max(0, patch.sustain));
      this.decayTarget = this.sustain > 0 ? this.sustain : -0.01;
      this.decayMul = Math.exp(-4.6 / (Math.max(0.002, patch.decay) * rate));
      this.releaseMul = Math.exp(-4.6 / (Math.max(0.004, patch.release) * rate));

      this.mode = patch.filter;
      this.cutoff = patch.cutoff;
      this.cutoffMul = 1;
      this.cutoffLeft = 0;
      this.k = 1 / Math.max(0.5, patch.resonance);
      var cutoffEnd = patch.cutoffEnd;
      if (cutoffEnd != null && cutoffEnd !== patch.cutoff && cutoffEnd > 0 && patch.cutoff > 0) {
        var time = patch.cutoffTime != null ? patch.cutoffTime : duration;
        this.cutoffLeft = Math.max(1, Math.trunc(Math.trunc(time * rate) / controlRate));
        this.cutoffMul = Math.pow(cutoffEnd / patch.cutoff, 1 / this.cutoffLeft);
      }
      this.ic1 = 0;
      this.ic2 = 0;
      this.a1 = 1;
      this.a2 = 0;
      this.a3 = 0;
      this.wahDepth = patch.wahOctaves;
      this.wahPhase = 0;
      this.wahInc = patch.wahRate * controlRate / rate;
      this.hpA = patch.highpassFrequency > 0 ? Math.exp(-2 * Math.PI * patch.highpassFrequency / rate) : 0;
      this.hpX = 0;
      this.hpY = 0;

      this.seed = (Number(BigInt.asUintN(32, random.next())) | 1) >>> 0;
      this.b0 = 0;
      this.b1 = 0;
      this.b2 = 0;
      this.volume = patch.volume;
      this.pan = Math.min(1, Math.max(-1, patch.panStart));
      var blocks = Math.max(1, this.gate / controlRate + patch.release * rate / controlRate);
      var panEnd = patch.panEnd != null ? patch.panEnd : patch.panStart;
      this.panStep = (Math.min(1, Math.max(-1, panEnd)) - this.pan) / blocks;
      this.gainL = 0.7;
      this.gainR = 0.7;
      this.send = patch.reverb;
    }

    SynthVoice.controlRate = controlRate;
    SynthVoice.sin01 = sin01;

    SynthVoice.prototype = {
      constructor: SynthVoice,

      /** The level the voice would be stolen by: the quietest goes first. */
      get loudness() { return this.level * this.volume; },

      /** Releases the voice within about 30 ms, whatever stage it is in (a voice already in a long release too). */
      fastRelease: function () {
        this.stage = 2;
        this.releaseMul = Math.min(this.releaseMul, Math.exp(-4.6 / (0.03 * this.sampleRate)));
      },

      /** Adds `count` samples, from `offset`, to the dry pair and the reverb send (arrays of the chunk). */
      render: function (count, offset, left, right, reverb) {
        var i = offset;
        while (i < count) {
          if ((this.t & (controlRate - 1)) === 0) this.control();
          if (this.stage < 2 && this.t >= this.gate) this.stage = 2;
          if (this.stage === 0) {
            this.level += this.attackStep;
            if (this.level >= 1) {
              this.level = 1;
              this.stage = 1;
            }
          } else if (this.stage === 1) {
            this.level = this.decayTarget + (this.level - this.decayTarget) * this.decayMul;
            if (this.level <= this.sustain && this.sustain > 0) this.level = this.sustain;
          } else {
            this.level = -0.01 + (this.level + 0.01) * this.releaseMul;
          }
          if (this.level <= 0 && this.stage > 0) {
            this.done = true;
            return;
          }

          var x = this.oscillators() + this.noise();
          x = this.filtered(x);
          if (this.hpA > 0) {
            this.hpY = this.hpA * (this.hpY + x - this.hpX);
            this.hpX = x;
            x = this.hpY;
          }
          if (this.tremoloDepth > 0) {
            this.tremoloPhase += this.tremoloInc;
            if (this.tremoloPhase >= 1) this.tremoloPhase -= 1;
            x *= 1 - this.tremoloDepth * (0.5 + 0.5 * sin01(this.tremoloPhase));
          }
          var y = x * this.level * this.volume;
          left[i] += y * this.gainL;
          right[i] += y * this.gainR;
          reverb[i] += y * this.send;
          this.t += 1;
          i += 1;
        }
      },

      control: function () {
        if (this.arcDepth !== 0 || this.filterArcDepth !== 0) {
          var progress = Math.min(1, Math.floor(this.t / controlRate) * this.arcStep);
          var arch = sin01(progress * 0.5);
          this.arcFactor = Math.pow(2, this.arcDepth * arch);
          this.filterArcFactor = Math.pow(2, this.filterArcDepth * arch);
        }
        if (this.vibratoDepth !== 0 && this.t >= this.vibratoDelay) {
          var ramp = Math.min(1, (this.t - this.vibratoDelay) * this.vibratoRamp);
          this.vibratoFactor = Math.pow(2, this.vibratoDepth * ramp * sin01(this.vibratoPhase));
          this.vibratoPhase += this.vibratoInc;
          if (this.vibratoPhase >= 1) this.vibratoPhase -= 1;
        }
        if (this.mode !== 'none') {
          if (this.cutoffLeft > 0) {
            this.cutoff *= this.cutoffMul;
            this.cutoffLeft -= 1;
          }
          var fc = this.cutoff * this.filterArcFactor;
          if (this.wahDepth !== 0) {
            fc *= Math.pow(2, this.wahDepth * sin01(this.wahPhase));
            this.wahPhase += this.wahInc;
            if (this.wahPhase >= 1) this.wahPhase -= 1;
          }
          fc = Math.min(this.sampleRate * 0.45, Math.max(20, fc));
          var g = Math.tan(Math.PI * fc * this.invRate);
          this.a1 = 1 / (1 + g * (g + this.k));
          this.a2 = g * this.a1;
          this.a3 = g * this.a2;
        }
        if (this.panStep !== 0 || this.t === 0) {
          this.pan = Math.min(1, Math.max(-1, this.pan + this.panStep));
          var angle = (this.pan + 1) * Math.PI / 4;
          this.gainL = Math.cos(angle);
          this.gainR = Math.sin(angle);
        }
      },

      oscillators: function () {
        if (this.glideLeft > 0) {
          this.frequency *= this.glideMul;
          this.glideLeft -= 1;
        }
        var f = this.frequency * this.vibratoFactor * this.arcFactor;
        if (this.sweepAmount !== 0) {
          f *= 1 + this.sweepAmount;
          this.sweepAmount *= this.sweepMul;
        }
        if (this.fmIndex !== this.fmTarget) this.fmIndex = this.fmTarget + (this.fmIndex - this.fmTarget) * this.fmMul;
        var dt = Math.min(0.45, f * this.invRate);
        if (this.sine === 0 && this.triangle === 0 && this.saw === 0 && this.square === 0 && this.pulse === 0) return 0;
        var out = this.wave(0, dt);
        if (this.unison > 1) {
          out += this.wave(1, Math.min(0.45, dt * this.spread));
          if (this.unison > 2) out += this.wave(2, dt / this.spread);
          out *= this.oscGain;
        }
        return out;
      },

      /** One oscillator of the unison: `n` picks its phase and its FM modulator's phase. */
      wave: function (n, dt) {
        var p = this.p[n] + dt;
        if (p >= 1) p -= 1;
        this.p[n] = p;
        var out = 0;
        var q;
        if (this.sine !== 0) {
          if (this.fmIndex > 0.0001) {
            var m = this.m[n] + dt * this.fmRatio;
            m -= Math.floor(m);
            this.m[n] = m;
            q = p + this.fmIndex * sin01(m) / (2 * Math.PI);
            q -= Math.floor(q);
            out += this.sine * sin01(q);
          } else {
            out += this.sine * sin01(p);
          }
        }
        if (this.triangle !== 0) out += this.triangle * (1 - 4 * Math.abs(p - 0.5));
        if (this.saw !== 0) out += this.saw * (2 * p - 1 - blep(p, dt));
        if (this.square !== 0) {
          q = p + 0.5;
          if (q >= 1) q -= 1;
          out += this.square * ((p < 0.5 ? 1 : -1) + blep(p, dt) - blep(q, dt)) * 0.8;
        }
        if (this.pulse !== 0) {
          var width = this.width;
          q = p + 1 - width;
          if (q >= 1) q -= 1;
          var naive = p < width ? 1 : -1;
          out += this.pulse * (naive + blep(p, dt) - blep(q, dt) - (2 * width - 1)) * 0.8;
        }
        return out;
      },

      noise: function () {
        if (this.white === 0 && this.pink === 0) return 0;
        var seed = this.seed;
        seed = (seed ^ (seed << 13)) >>> 0;
        seed = (seed ^ (seed >>> 17)) >>> 0;
        seed = (seed ^ (seed << 5)) >>> 0;
        this.seed = seed;
        var w = seed * (2 / 4294967295) - 1;
        var out = this.white * w;
        if (this.pink !== 0) {
          this.b0 = 0.99765 * this.b0 + w * 0.099046;
          this.b1 = 0.963 * this.b1 + w * 0.2965164;
          this.b2 = 0.57 * this.b2 + w * 1.0526913;
          out += this.pink * (this.b0 + this.b1 + this.b2 + w * 0.1848) * 0.3;
        }
        return out;
      },

      filtered: function (x) {
        if (this.mode === 'none') return x;
        var v3 = x - this.ic2;
        var v1 = this.a1 * this.ic1 + this.a2 * v3;
        var v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
        this.ic1 = 2 * v1 - this.ic1;
        this.ic2 = 2 * v2 - this.ic2;
        switch (this.mode) {
          case 'lowpass': return v2;
          case 'bandpass': return this.k * v1;
          case 'highpass': return x - this.k * v1 - v2;
          default: return x;
        }
      }
    };

    A.SynthVoice = SynthVoice;
  }

  voiceCore(M);
  M.SynthVoice.core = voiceCore;
})(globalThis.M);
