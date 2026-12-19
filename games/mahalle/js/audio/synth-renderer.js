// The audio-thread side of Synth: voices, the two buses, reverb and the master compressor. `rendererCore`
// holds no reference to M: synth.js copies its source into the audio worklet, and offline synths (tests)
// run the same code in this thread.
(function (M) {
  'use strict';

  function rendererCore(A) {
    /**
     * What the main thread hands the renderer: new voices and the bus levels, as messages. `now` and
     * `voiceCount` are published back after each render.
     */
    function SynthInbox() {
      this.pending = [];
      this.effectsGain = 1;
      this.musicGain = 0.35;
      this.masterGain = 1;
      this.cancelMusic = false;
      this.reset = false;
      this.now = 0;
      this.voiceCount = 0;
    }

    function SynthRenderer(sampleRate) {
      this.sampleRate = sampleRate;
      this.inbox = new SynthInbox();
      this.voices = [];
      this.scheduled = [];
      this.now = 0;
      this.gains = { effects: 1, music: 0.35, master: 1 };
      this.targets = { effects: 1, music: 0.35, master: 1 };
      /** Headroom: effects peak around a quarter of full scale, so many at once stay calm. */
      this.outputLevel = 0.7;
      this.gainSmoothing = 1 - Math.exp(-1 / (0.02 * sampleRate));
      this.primed = false;
      this.reverb = new Reverb(sampleRate);
      this.compressor = new Compressor(sampleRate);
      var chunk = SynthRenderer.chunk;
      this.effectsL = new Float32Array(chunk);
      this.effectsR = new Float32Array(chunk);
      this.musicL = new Float32Array(chunk);
      this.musicR = new Float32Array(chunk);
      this.effectsSend = new Float32Array(chunk);
      this.musicSend = new Float32Array(chunk);
    }
    SynthRenderer.maxVoices = 128;
    SynthRenderer.maxScheduled = 2048;
    SynthRenderer.maxPending = 1024;
    SynthRenderer.chunk = 512;

    SynthRenderer.prototype = {
      /**
       * Takes a message from the main thread: `{type: 'voices', voices}`, `{type: 'gains', effects, music,
       * master}`, `{type: 'cancelMusic'}` or `{type: 'reset'}` (silence everything at once). Voices arrive as
       * plain data and get their prototype back here.
       */
      receive: function (message) {
        var box = this.inbox;
        switch (message.type) {
          case 'voices':
            for (var i = 0; i < message.voices.length; i++) {
              if (box.pending.length >= SynthRenderer.maxPending) break;
              var voice = message.voices[i];
              if (Object.getPrototypeOf(voice) !== A.SynthVoice.prototype) Object.setPrototypeOf(voice, A.SynthVoice.prototype);
              box.pending.push(voice);
            }
            break;
          case 'gains':
            box.effectsGain = message.effects;
            box.musicGain = message.music;
            box.masterGain = message.master;
            break;
          case 'cancelMusic':
            box.pending = box.pending.filter(function (v) { return v.bus !== 1; });
            box.cancelMusic = true;
            break;
          case 'reset':
            box.pending.length = 0;
            box.reset = true;
            break;
        }
      },

      /** Renders `frames` stereo samples into `left` and `right` from `start`. */
      render: function (left, right, frames, start) {
        var base = start || 0;
        this.collect();
        var done = 0;
        while (done < frames) {
          var count = Math.min(SynthRenderer.chunk, frames - done);
          this.renderChunk(left, right, base + done, count);
          done += count;
        }
        this.publish();
      },

      publish: function () {
        this.inbox.now = this.now;
        this.inbox.voiceCount = this.voices.length + this.scheduled.length;
      },

      collect: function () {
        var box = this.inbox;
        if (box.reset) {
          box.reset = false;
          this.voices = [];
          this.scheduled = [];
          this.reverb = new Reverb(this.sampleRate);
        }
        // Cancel first: music still pending was dropped when it was cancelled, so what is pending now came
        // after (the music started again).
        if (box.cancelMusic) {
          box.cancelMusic = false;
          this.scheduled = this.scheduled.filter(function (v) { return v.bus !== 1; });
          for (var v = 0; v < this.voices.length; v++) {
            if (this.voices[v].bus === 1) this.voices[v].fastRelease();
          }
        }
        for (var i = 0; i < box.pending.length; i++) {
          var voice = box.pending[i];
          if (voice.relative) voice.start = this.now + voice.delay;
          if (this.scheduled.length < SynthRenderer.maxScheduled) this.scheduled.push(voice);
        }
        box.pending.length = 0;
        this.targets.effects = box.effectsGain;
        this.targets.music = box.musicGain;
        this.targets.master = box.masterGain;
        if (!this.primed) {
          this.primed = true;
          this.gains.effects = this.targets.effects;
          this.gains.music = this.targets.music;
          this.gains.master = this.targets.master;
        }
      },

      renderChunk: function (left, right, at, count) {
        var effectsL = this.effectsL, effectsR = this.effectsR, musicL = this.musicL, musicR = this.musicR;
        var effectsSend = this.effectsSend, musicSend = this.musicSend;
        effectsL.fill(0);
        effectsR.fill(0);
        musicL.fill(0);
        musicR.fill(0);
        effectsSend.fill(0);
        musicSend.fill(0);
        this.startDueVoices(this.now + count);

        var voices = this.voices;
        var v = 0;
        while (v < voices.length) {
          var voice = voices[v];
          var offset = Math.max(0, voice.start - this.now);
          if (voice.bus === 1) {
            voice.render(count, offset, musicL, musicR, musicSend);
          } else {
            voice.render(count, offset, effectsL, effectsR, effectsSend);
          }
          if (voice.done) {
            voices[v] = voices[voices.length - 1];
            voices.pop();
          } else {
            v += 1;
          }
        }

        var gains = this.gains, targets = this.targets, smoothing = this.gainSmoothing;
        var reverb = this.reverb, compressor = this.compressor, outputLevel = this.outputLevel;
        for (var i = 0; i < count; i++) {
          gains.effects += (targets.effects - gains.effects) * smoothing;
          gains.music += (targets.music - gains.music) * smoothing;
          gains.master += (targets.master - gains.master) * smoothing;
          var send = effectsSend[i] * gains.effects + musicSend[i] * gains.music;
          reverb.process(send);
          var l = (effectsL[i] * gains.effects + musicL[i] * gains.music + reverb.left) * gains.master * outputLevel;
          var r = (effectsR[i] * gains.effects + musicR[i] * gains.music + reverb.right) * gains.master * outputLevel;
          compressor.process(l, r);
          left[at + i] = compressor.left;
          right[at + i] = compressor.right;
        }
        this.now += count;
      },

      startDueVoices: function (end) {
        var scheduled = this.scheduled, voices = this.voices;
        var s = 0;
        while (s < scheduled.length) {
          if (!(scheduled[s].start < end)) {
            s += 1;
            continue;
          }
          var voice = scheduled[s];
          scheduled[s] = scheduled[scheduled.length - 1];
          scheduled.pop();
          if (voices.length < SynthRenderer.maxVoices) {
            voices.push(voice);
          } else {
            var quietest = 0;
            for (var v = 1; v < voices.length; v++) {
              if (voices[v].loudness < voices[quietest].loudness) quietest = v;
            }
            voices[quietest] = voice;
          }
        }
      }
    };

    /**
     * A Freeverb-style stereo reverb: eight damped combs and four allpasses per side, after a short
     * pre-delay and a high-pass so the low end stays clear. `process` leaves its pair in `left` and `right`.
     */
    function Reverb(sampleRate) {
      var scale = sampleRate / 44100;
      var all = [];
      var side, i;
      for (side = 0; side < 2; side++) {
        for (i = 0; i < Reverb.combTunings.length; i++) all.push(Math.trunc((Reverb.combTunings[i] + side * Reverb.stereoSpread) * scale));
      }
      for (side = 0; side < 2; side++) {
        for (i = 0; i < Reverb.allpassTunings.length; i++) all.push(Math.trunc((Reverb.allpassTunings[i] + side * Reverb.stereoSpread) * scale));
      }
      this.lengths = new Int32Array(all.length);
      this.offsets = new Int32Array(all.length);
      this.positions = new Int32Array(all.length);
      this.stores = new Float32Array(all.length);
      var total = 0;
      for (i = 0; i < all.length; i++) {
        this.lengths[i] = all[i];
        this.offsets[i] = total;
        total += all[i];
      }
      this.memory = new Float32Array(total);
      this.predelayLength = Math.max(1, Math.trunc(0.018 * sampleRate));
      this.predelay = new Float32Array(this.predelayLength);
      this.predelayPosition = 0;
      this.hpX = 0;
      this.hpY = 0;
      this.hpA = Math.exp(-2 * Math.PI * 180 / sampleRate);
      this.feedback = 0.86;
      this.damp = 0.3;
      this.wet = 2.4;
      this.left = 0;
      this.right = 0;
    }
    Reverb.combTunings = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
    Reverb.allpassTunings = [556, 441, 341, 225];
    Reverb.stereoSpread = 23;

    Reverb.prototype = {
      process: function (x) {
        this.hpY = this.hpA * (this.hpY + x - this.hpX);
        this.hpX = x;
        var delayed = this.predelay[this.predelayPosition];
        this.predelay[this.predelayPosition] = this.hpY;
        this.predelayPosition = this.predelayPosition + 1 === this.predelayLength ? 0 : this.predelayPosition + 1;
        var input = delayed * 0.015;
        var left = 0;
        var right = 0;
        for (var c = 0; c < 8; c++) {
          left += this.comb(c, input);
          right += this.comb(c + 8, input);
        }
        for (var a = 0; a < 4; a++) {
          left = this.allpass(16 + a, left);
          right = this.allpass(20 + a, right);
        }
        this.left = left * this.wet;
        this.right = right * this.wet;
      },

      comb: function (line, input) {
        var index = this.offsets[line] + this.positions[line];
        var output = this.memory[index];
        this.stores[line] = output * (1 - this.damp) + this.stores[line] * this.damp;
        this.memory[index] = input + this.stores[line] * this.feedback;
        this.positions[line] = this.positions[line] + 1 === this.lengths[line] ? 0 : this.positions[line] + 1;
        return output;
      },

      allpass: function (line, input) {
        var index = this.offsets[line] + this.positions[line];
        var buffered = this.memory[index];
        this.memory[index] = input + buffered * 0.5;
        this.positions[line] = this.positions[line] + 1 === this.lengths[line] ? 0 : this.positions[line] + 1;
        return buffered - input;
      }
    };

    /**
     * A gentle stereo-linked compressor followed by a soft clipper, so many sounds at once stay calm and
     * the output never reaches full scale. `process` leaves its pair in `left` and `right`.
     */
    function Compressor(sampleRate) {
      this.envelope = 0;
      this.gain = 1;
      this.target = 1;
      this.counter = 0;
      this.attack = 1 - Math.exp(-1 / (0.004 * sampleRate));
      this.release = 1 - Math.exp(-1 / (0.2 * sampleRate));
      this.smoothing = 1 - Math.exp(-1 / (0.003 * sampleRate));
      this.threshold = 0.35;
      this.exponent = 1 - 1 / 3.0;
      this.left = 0;
      this.right = 0;
    }

    function clip(x) {
      var knee = 0.6;
      var magnitude = Math.abs(x);
      if (!(magnitude > knee)) return x;
      var soft = knee + (0.99 - knee) * Math.tanh((magnitude - knee) / (0.99 - knee));
      return x < 0 ? -soft : soft;
    }

    Compressor.prototype = {
      process: function (l, r) {
        var peak = Math.max(Math.abs(l), Math.abs(r));
        this.envelope += (peak - this.envelope) * (peak > this.envelope ? this.attack : this.release);
        this.counter += 1;
        if (this.counter >= 16) {
          this.counter = 0;
          this.target = this.envelope > this.threshold ? Math.pow(this.threshold / this.envelope, this.exponent) : 1;
        }
        this.gain += (this.target - this.gain) * this.smoothing;
        this.left = clip(l * this.gain);
        this.right = clip(r * this.gain);
      }
    };

    A.SynthInbox = SynthInbox;
    A.SynthRenderer = SynthRenderer;
    A.Reverb = Reverb;
    A.Compressor = Compressor;
  }

  rendererCore(M);
  M.SynthRenderer.core = rendererCore;
})(globalThis.M);
