// Synth: a small stereo synthesizer. Patch-driven voices on two buses, effects and music, with a shared
// reverb and a gentle master compressor. Sounds are scheduled on the main thread and rendered in an audio
// worklet (a ScriptProcessorNode where there is none); `offline` renders the same code into arrays, for tests.
(function (M) {
  'use strict';

  var processorName = 'mahalle-synth';

  /**
   * The worklet module: the renderer and voice code (the same functions this page runs offline), and a
   * processor that feeds them messages and publishes the time back. Loaded from a Blob URL, so it works
   * from file:// too.
   */
  function workletSource() {
    return [
      "'use strict';",
      'var A = {};',
      '(' + M.SynthVoice.core.toString() + ')(A);',
      '(' + M.SynthRenderer.core.toString() + ')(A);',
      'class SynthProcessor extends AudioWorkletProcessor {',
      '  constructor() {',
      '    super();',
      '    this.renderer = new A.SynthRenderer(sampleRate);',
      '    this.calls = 0;',
      '    var self = this;',
      '    this.port.onmessage = function (event) { self.renderer.receive(event.data); };',
      '  }',
      '  process(inputs, outputs) {',
      '    var out = outputs[0];',
      '    var left = out[0], right = out.length > 1 ? out[1] : new Float32Array(left.length);',
      '    this.renderer.render(left, right, left.length, 0);',
      '    this.calls += 1;',
      '    if (this.calls % 4 === 0) {',
      '      var box = this.renderer.inbox;',
      "      this.port.postMessage({ now: box.now, voiceCount: box.voiceCount });",
      '    }',
      '    return true;',
      '  }',
      '}',
      "registerProcessor('" + processorName + "', SynthProcessor);"
    ].join('\n');
  }

  /**
   * `mode` is 'silent' (drops everything), 'offline' (renders on demand with `render`) or 'live' (plays
   * through the page's audio once `start()` is called from a user gesture).
   */
  function Synth(mode, sampleRate, seed) {
    this.mode = mode;
    this.sampleRate = sampleRate;
    /** Sound variation only: never the simulation's random. Drawn on the main thread when a sound is scheduled. */
    this._random = new M.SeededRandom(seed);
    this._isMuted = false;
    this._effectsVolume = 1;
    this._musicVolume = 0.35;
    this.renderer = mode === 'offline' ? new M.SynthRenderer(sampleRate) : null;
    this.context = null;
    this.node = null;
    this._port = null;
    this._waiting = [];
    this._outbox = [];
    this._flushQueued = false;
    this._reported = { now: 0, voiceCount: 0 };
  }

  /** A synth with no audio output: every sound is dropped. For tests and snapshots. */
  Synth.silent = function () {
    return new Synth('silent', 44100, 1);
  };

  /**
   * A synth with no audio output that renders on demand with `render(seconds)`: the same code the worklet
   * runs, for tests and offline checks. Its variation is seeded, so renders repeat.
   */
  Synth.offline = function (options) {
    var o = options || {};
    return new Synth('offline', o.sampleRate != null ? o.sampleRate : 44100, o.seed != null ? o.seed : 1);
  };

  /** A synth that plays through the page's audio from `start()` on; sounds before that are dropped. */
  Synth.live = function () {
    return new Synth('live', 44100, Math.floor(Math.random() * 4294967295) + 1);
  };

  /** The frequency of a MIDI note number (69 = A4 = 440 Hz). */
  Synth.hz = function (note) { return 440 * Math.pow(2, (note - 69) / 12); };

  Synth.prototype = {
    // MARK: Levels

    get isMuted() { return this._isMuted; },
    set isMuted(value) {
      // What was playing at the mute waits in the suspended audio: drop it, rather than play it on unmute.
      if (this._isMuted && !value) this._send({ type: 'reset' });
      this._isMuted = value;
      this._sendGains();
    },

    /** The effects bus level, 0...1. */
    get effectsVolume() { return this._effectsVolume; },
    set effectsVolume(value) {
      this._effectsVolume = value;
      this._sendGains();
    },

    /** The music bus level, 0...1; music sits well below the effects. */
    get musicVolume() { return this._musicVolume; },
    set musicVolume(value) {
      this._musicVolume = value;
      this._sendGains();
    },

    /** Seconds of audio rendered so far: the clock `playAtTime` schedules against. */
    get time() {
      return (this.renderer ? this.renderer.inbox.now : this._reported.now) / this.sampleRate;
    },

    /** Voices playing or waiting to start (as of the last rendered buffer). */
    get voiceCount() {
      return this.renderer ? this.renderer.inbox.voiceCount : this._reported.voiceCount;
    },

    /**
     * Whether sounds are being played (a live synth after `start()`, or an offline one) and not muted: muted
     * sounds are dropped, not kept for when the suspended audio comes back.
     */
    get isRendering() {
      return !this._isMuted && (this.renderer !== null || this._port !== null || this.context !== null);
    },

    // MARK: Live output

    /**
     * Starts (or resumes) the live audio. Call it from a user gesture: browsers only let a page make sound
     * after one. Cheap when already running, so it can be called on every tap.
     */
    start: function () {
      if (this.mode !== 'live') return;
      if (this.context) {
        if (this.context.state !== 'running' && this.context.state !== 'closed') {
          var resumed = this.context.resume();
          if (resumed && resumed.catch) resumed.catch(function () {});
        }
        return;
      }
      var AudioContextType = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioContextType) return;
      var context;
      try {
        context = new AudioContextType({ latencyHint: 'interactive' });
      } catch (error) {
        context = new AudioContextType();
      }
      this.context = context;
      this.sampleRate = context.sampleRate;
      var started = context.resume && context.resume();
      if (started && started.catch) started.catch(function () {});
      var self = this;
      if (context.audioWorklet && typeof AudioWorkletNode !== 'undefined' && typeof Blob !== 'undefined') {
        var url = URL.createObjectURL(new Blob([workletSource()], { type: 'application/javascript' }));
        context.audioWorklet.addModule(url).then(function () {
          URL.revokeObjectURL(url);
          self._connectWorklet();
        }).catch(function () {
          URL.revokeObjectURL(url);
          self._connectScriptProcessor();
        });
      } else {
        this._connectScriptProcessor();
      }
    },

    /** Pauses the live audio, so a muted or hidden page does not keep the audio hardware awake. */
    suspend: function () {
      // Not only when 'running': a resume still in flight reads 'suspended' and must be overridden too.
      if (!this.context || this.context.state === 'closed') return;
      var suspended = this.context.suspend();
      if (suspended && suspended.catch) suspended.catch(function () {});
    },

    _connectWorklet: function () {
      var node = new AudioWorkletNode(this.context, processorName, {
        numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2]
      });
      var self = this;
      node.port.onmessage = function (event) { self._reported = event.data; };
      node.connect(this.context.destination);
      this.node = node;
      this._attach(node.port);
    },

    /** The fallback where there is no AudioWorklet: the same renderer, on the main thread. */
    _connectScriptProcessor: function () {
      var renderer = new M.SynthRenderer(this.context.sampleRate);
      var node = this.context.createScriptProcessor(1024, 0, 2);
      var self = this;
      node.onaudioprocess = function (event) {
        var out = event.outputBuffer;
        var left = out.getChannelData(0), right = out.getChannelData(1);
        renderer.render(left, right, out.length, 0);
        self._reported = { now: renderer.inbox.now, voiceCount: renderer.inbox.voiceCount };
      };
      node.connect(this.context.destination);
      this.node = node;
      this._attach({ postMessage: function (message) { renderer.receive(message); } });
    },

    _attach: function (port) {
      this._port = port;
      this._sendGains();
      var waiting = this._waiting;
      this._waiting = [];
      for (var i = 0; i < waiting.length; i++) port.postMessage(waiting[i]);
    },

    /** Hands a message to the renderer: at once offline, through the worklet's port live. */
    _send: function (message) {
      if (this.renderer) {
        this.renderer.receive(message);
      } else if (this._port) {
        this._port.postMessage(message);
      } else if (this.context) {
        this._waiting.push(message);
      }
    },

    _sendGains: function () {
      this._send({
        type: 'gains', effects: this._effectsVolume, music: this._musicVolume, master: this._isMuted ? 0 : 1
      });
    },

    // MARK: Playing

    /** Plays `patch` `at` seconds from now ({at, bus}); the note is held for `duration`, then released. */
    play: function (patch, duration, options) {
      if (!this.isRendering) return;
      var o = options || {};
      var voice = this._makeVoice(patch, duration, o.bus || 'effects');
      voice.delay = Math.max(0, Math.trunc((o.at || 0) * this.sampleRate));
      this._enqueue(voice);
    },

    /**
     * Plays `patch` at an absolute synth `time` ({bus}, music by default), so notes scheduled in different
     * calls line up exactly. (Swift's `play(_:atTime:duration:bus:)`.)
     */
    playAtTime: function (patch, atTime, duration, options) {
      if (!this.isRendering) return;
      var o = options || {};
      var voice = this._makeVoice(patch, duration, o.bus || 'music');
      voice.relative = false;
      voice.start = Math.trunc(atTime * this.sampleRate);
      this._enqueue(voice);
    },

    /** Releases every voice on `bus` and drops the ones waiting to start. */
    cancel: function (bus) {
      if (bus !== 'music') return;
      this._outbox = this._outbox.filter(function (v) { return v.bus !== 1; });
      this._send({ type: 'cancelMusic' });
    },

    /** A random factor in 1 ± `amount`, for natural variation between plays. Never the simulation's random. */
    vary: function (amount) {
      return 1 + this._random.double(-amount, amount);
    },

    /** `random(in: lo...hi)`. */
    random: function (lo, hi) {
      return this._random.double(lo, hi);
    },

    _makeVoice: function (patch, duration, bus) {
      return new M.SynthVoice(patch, duration, this.sampleRate, bus === 'music' ? 1 : 0, this._random);
    },

    /** Offline voices go straight to the renderer; live ones are batched into one message per task. */
    _enqueue: function (voice) {
      if (this.renderer) {
        this.renderer.receive({ type: 'voices', voices: [voice] });
        return;
      }
      if (this._outbox.length >= M.SynthRenderer.maxPending) return;
      this._outbox.push(voice);
      if (this._flushQueued) return;
      this._flushQueued = true;
      var self = this;
      Promise.resolve().then(function () {
        self._flushQueued = false;
        var voices = self._outbox;
        self._outbox = [];
        if (voices.length) self._send({ type: 'voices', voices: voices });
      });
    },

    // MARK: Rendering

    /** Renders `seconds` of audio offline as {left, right}. Only an `offline` synth renders; others return silence. */
    render: function (seconds) {
      var frames = Math.trunc(seconds * this.sampleRate);
      var left = new Float32Array(frames);
      var right = new Float32Array(frames);
      if (this.renderer) this.renderer.render(left, right, frames, 0);
      return { left: left, right: right };
    }
  };

  Synth.workletSource = workletSource;
  M.Synth = Synth;
})(globalThis.M);
