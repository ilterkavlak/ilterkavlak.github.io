'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { load } = require('./load');

// The audio group needs only core, world and catalog; loading just those keeps these tests independent of the scene.
function loadAudio() {
  const G = load({ upTo: 'catalog' });
  const dir = path.join(__dirname, '..', 'js', 'audio');
  vm.runInThisContext(fs.readFileSync(path.join(dir, 'files.js'), 'utf8'));
  for (const file of G.files.audio) {
    vm.runInThisContext(fs.readFileSync(path.join(dir, file), 'utf8'), { filename: path.join(dir, file) });
  }
  return G;
}

const A = loadAudio();
const { Synth, SoundEffect, Music } = A;

/** Renders until every voice has finished and the reverb tail has died away (or `limit` seconds). */
function renderUntilQuiet(synth, limit = 12) {
  const out = [];
  let quietFor = 0;
  while (out.length < limit * synth.sampleRate) {
    const { left, right } = synth.render(0.25);
    let loudest = 0;
    for (let i = 0; i < left.length; i++) {
      const m = Math.max(Math.abs(left[i]), Math.abs(right[i]));
      out.push(m);
      loudest = Math.max(loudest, m);
    }
    quietFor = synth.voiceCount === 0 && loudest < 0.0005 ? quietFor + 0.25 : 0;
    if (quietFor >= 0.5) break;
  }
  return out;
}

function rms(samples) {
  if (!samples.length) return 0;
  let sum = 0;
  for (const x of samples) sum += x * x;
  return Math.sqrt(sum / samples.length);
}

function max(samples) {
  let m = 0;
  for (const x of samples) m = Math.max(m, Math.abs(x));
  return m;
}

for (const effect of SoundEffect.allCases) {
  test(`${effect} renders gently and cleanly`, () => {
    const synth = Synth.offline();
    SoundEffect.play(effect, synth);
    const out = renderUntilQuiet(synth);
    const peak = max(out);
    const quarterMillisecond = Math.trunc(synth.sampleRate * 0.00025);
    const twoMilliseconds = Math.trunc(synth.sampleRate * 0.002);
    assert.ok(out.every(Number.isFinite), 'not finite');
    assert.ok(peak > 0.02, 'silent');
    assert.ok(peak < 0.5, `too loud for a toddler: ${peak}`);
    assert.ok(max(out.slice(0, quarterMillisecond)) < peak * 0.3, 'starts with a click');
    assert.ok(max(out.slice(-twoMilliseconds)) < 0.001, 'ends abruptly');
  });
}

test('every effect has a case in play', () => {
  const warn = console.warn;
  const warned = [];
  console.warn = (message) => warned.push(message);
  try {
    for (const effect of SoundEffect.allCases) SoundEffect.play(effect, Synth.offline());
  } finally {
    console.warn = warn;
  }
  assert.deepStrictEqual(warned, []);
});

test('an effect renders the same for the same seed', () => {
  const render = () => {
    const synth = Synth.offline({ seed: 7 });
    SoundEffect.play('bark', synth);
    SoundEffect.play('splash', synth);
    return synth.render(1).left;
  };
  assert.deepStrictEqual(render(), render());
});

test('the reverb tail decays to silence', () => {
  const synth = Synth.offline();
  synth.play(Synth.Patch.sine(660).env(0.005, 0.05, 1, 0.02).vol(0.3).verb(1), 0.05);
  const { left, right } = synth.render(6);
  const mono = left.map((l, i) => (l + right[i]) / 2);
  const rate = Math.trunc(synth.sampleRate);
  assert.ok(rms(mono.slice(rate / 5, rate / 2)) > 0.0005, 'no reverb tail');
  assert.ok(rms(mono.slice(rate * 11 / 2)) < 0.00005);
});

test('a muted synth renders silence', () => {
  const synth = Synth.offline();
  synth.isMuted = true;
  SoundEffect.play('horn', synth);
  SoundEffect.play('splash', synth);
  const { left, right } = synth.render(2);
  assert.ok(left.every((x) => x === 0) && right.every((x) => x === 0));
});

test('a silent synth drops everything', () => {
  const synth = Synth.silent();
  SoundEffect.play('bell', synth);
  const { left } = synth.render(0.5);
  assert.strictEqual(synth.voiceCount, 0);
  assert.ok(left.every((x) => x === 0));
});

test('a live synth drops sounds until it is started', () => {
  const synth = Synth.live();
  SoundEffect.play('bell', synth);
  assert.strictEqual(synth.voiceCount, 0);
  assert.strictEqual(synth.time, 0);
});

test('notes start at their scheduled time', () => {
  const synth = Synth.offline();
  synth.playAtTime(Synth.Patch.sine(440).vol(0.3).verb(0), 0.5, 0.1, { bus: 'effects' });
  const { left } = synth.render(1);
  const first = left.findIndex((x) => Math.abs(x) > 0.0001);
  assert.ok(Math.abs(first - Math.trunc(synth.sampleRate * 0.5)) < 16);
});

test('notes scheduled after a render start on time', () => {
  const synth = Synth.offline();
  synth.render(2);
  assert.ok(Math.abs(synth.time - 2) < 0.001);
  synth.playAtTime(Synth.Patch.sine(440).vol(0.3).verb(0), synth.time + 0.5, 0.1, { bus: 'effects' });
  const { left } = synth.render(1);
  const first = left.findIndex((x) => Math.abs(x) > 0.0001);
  assert.ok(Math.abs(first - Math.trunc(synth.sampleRate * 0.5)) < 16);
});

test('cancelling music cuts notes already releasing', () => {
  const synth = Synth.offline();
  synth.playAtTime(Synth.Patch.sine(220).env(0.01, 0.1, 1, 4).vol(0.3).verb(0), 0, 0.2);
  synth.render(0.5);
  assert.strictEqual(synth.voiceCount, 1, 'the note should still be in its long release');
  synth.cancel('music');
  const { left, right } = synth.render(0.25);
  const tail = Math.trunc(synth.sampleRate * 0.1);
  assert.strictEqual(synth.voiceCount, 0);
  assert.ok(Math.max(max(left.slice(-tail)), max(right.slice(-tail))) < 0.0001);
});

test('the worklet module runs the same renderer', () => {
  let Processor = null;
  const context = {
    sampleRate: 44100,
    AudioWorkletProcessor: class { constructor() { this.port = { postMessage: () => {} }; } },
    registerProcessor: (name, type) => { Processor = type; }
  };
  vm.runInNewContext(Synth.workletSource(), context);
  assert.ok(Processor, 'the processor was not registered');
  const processor = new Processor();
  const offline = Synth.offline({ seed: 3 });
  const voice = new A.SynthVoice(Synth.Patch.sine(440).vol(0.3), 0.1, 44100, 0, new A.SeededRandom(3));
  processor.port.onmessage({ data: { type: 'voices', voices: [JSON.parse(JSON.stringify(voice))] } });
  offline.play(Synth.Patch.sine(440).vol(0.3), 0.1);
  const left = new Float32Array(128), right = new Float32Array(128);
  processor.process([], [[left, right]]);
  const expected = offline.render(128 / 44100);
  assert.ok(max(left) > 0.01);
  assert.deepStrictEqual(Array.from(left), Array.from(expected.left));
});

// MARK: Music

/** Plays the music as the app does: a tick, then a quarter second of audio. */
function playMusic(music, synth, seconds) {
  const mono = [];
  while (mono.length < seconds * synth.sampleRate) {
    music.tick();
    const { left, right } = synth.render(0.25);
    for (let i = 0; i < left.length; i++) mono.push((left[i] + right[i]) / 2);
  }
  return mono;
}

/** The share of energy below about 60 Hz, where the kick drum sits. */
function lowShare(samples, sampleRate) {
  const alpha = 1 - Math.exp(-2 * Math.PI * 60 / sampleRate);
  const stages = [0, 0, 0, 0];
  let low = 0, total = 0;
  for (const x of samples) {
    let y = x;
    for (let s = 0; s < stages.length; s++) {
      stages[s] += alpha * (y - stages[s]);
      y = stages[s];
    }
    low += y * y;
    total += x * x;
  }
  return low / Math.max(total, 1e-12);
}

test('eight bars of music play without clipping', () => {
  const synth = Synth.offline();
  const music = new Music(synth, { seed: 3 });
  music.start();
  const out = playMusic(music, synth, 8 * 2.4);
  assert.ok(max(out) < 0.9);
  assert.ok(rms(out) > 0.005, 'no music');
  assert.ok(out.every(Number.isFinite));
});

test('night music has no kick drum', () => {
  const day = Synth.offline();
  const dayMusic = new Music(day, { seed: 5 });
  dayMusic.start();
  const dayOut = playMusic(dayMusic, day, 8 * 2.4);
  const night = Synth.offline();
  const nightMusic = new Music(night, { seed: 5 });
  nightMusic.isNight = true;
  nightMusic.start();
  const nightOut = playMusic(nightMusic, night, 8 * 3.4);
  // The day's first four bars are the drumless intro; compare its verse with the night.
  const dayLow = lowShare(dayOut.slice(dayOut.length / 2), day.sampleRate);
  const nightLow = lowShare(nightOut, night.sampleRate);
  assert.ok(nightLow * 5 < dayLow);
  assert.ok(rms(nightOut) > 0.003, 'no night music');
  assert.ok(nightOut.every(Number.isFinite));
});

test('music renders the same for the same seed', () => {
  const render = () => {
    const synth = Synth.offline({ seed: 2 });
    const music = new Music(synth, { seed: 9 });
    music.start();
    return playMusic(music, synth, 3);
  };
  assert.deepStrictEqual(render(), render());
});

test('the night bass plays the chord root', () => {
  const music = new Music(Synth.silent(), { seed: 1 });
  for (let key = 0; key < 12; key++) {
    music.key = key;
    for (let chord = 0; chord < 7; chord++) {
      const note = music.nightBassNote(chord);
      assert.strictEqual(note % 12, music.midi(chord, 0) % 12, `key ${key}, chord ${chord}`);
      assert.ok(note >= 41 && note < 53);
    }
  }
});

test('stop ends the music', () => {
  const synth = Synth.offline();
  const music = new Music(synth, { seed: 1 });
  music.start();
  playMusic(music, synth, 3);
  music.stop();
  const after = playMusic(music, synth, 4);
  assert.ok(!music.isPlaying);
  assert.strictEqual(synth.voiceCount, 0);
  assert.ok(max(after.slice(-Math.trunc(synth.sampleRate))) < 0.001);
});

test('music starts again right after stopping', () => {
  const synth = Synth.offline();
  const music = new Music(synth, { seed: 4 });
  music.start();
  playMusic(music, synth, 1);
  music.stop();
  music.start();
  const out = playMusic(music, synth, 3);
  assert.ok(rms(out.slice(out.length / 2)) > 0.003);
});

test('music follows nightfall at the next bar', () => {
  const synth = Synth.offline();
  const music = new Music(synth, { seed: 2 });
  music.start();
  playMusic(music, synth, 1);
  music.isNight = true;
  playMusic(music, synth, 6);
  assert.strictEqual(music.beat, 60 / Music.nightTempo);
});

// MARK: Ambience

test('ambience plays waves near the sea, birds by day and crickets at night', () => {
  const synth = Synth.offline();
  const ambience = new A.Ambience();
  const view = A.rect(0, 0, 1200, 800);
  for (let i = 0; i < 40; i++) ambience.update(0.25, { phase: 'day' }, { isRaining: false }, view, synth);
  for (let i = 0; i < 40; i++) ambience.update(0.25, { phase: 'night' }, { isRaining: true }, view, synth);
  const out = renderUntilQuiet(synth, 30);
  assert.ok(out.every(Number.isFinite));
  assert.ok(max(out) > 0.005 && max(out) < 0.5);
});

// MARK: Speaker

/** A stand-in for HTMLAudioElement: records what it is asked to play; `finish()` ends the current clip. */
class FakeAudio {
  static reset() { FakeAudio.last = undefined; FakeAudio.played = []; }
  constructor() {
    this.src = '';
    this.paused = true;
    this.muted = false;
    this.listeners = {};
    FakeAudio.last = this;
    FakeAudio.played = [];
  }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  play() {
    this.paused = false;
    FakeAudio.played.push(this.src);
    return Promise.resolve();
  }
  pause() { this.paused = true; }
  finish() {
    this.paused = true;
    this.listeners.ended();
  }
}

test('the speaker says Turkish, then English after a short gap', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  globalThis.Audio = FakeAudio;
  try {
    const speaker = new A.Speaker({ base: 'sounds/' });
    speaker.say({ tr: 'Ördek', en: 'Duck', key: 'duck' });
    assert.deepStrictEqual(FakeAudio.played, ['sounds/tr/duck.m4a']);
    FakeAudio.last.finish();
    t.mock.timers.tick(100);
    assert.strictEqual(FakeAudio.played.length, 1);
    t.mock.timers.tick(60);
    assert.deepStrictEqual(FakeAudio.played, ['sounds/tr/duck.m4a', 'sounds/en/duck.m4a']);
  } finally {
    delete globalThis.Audio;
  }
});

const duck = { tr: 'Ördek', en: 'Duck', key: 'duck' };
const cat = { tr: 'Kedi', en: 'Cat', key: 'cat' };

/** Runs `body(speaker)` with a fake Audio and fake timers. */
function withSpeaker(t, body) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  FakeAudio.reset();
  globalThis.Audio = FakeAudio;
  try {
    body(new A.Speaker({ base: 'sounds/' }));
  } finally {
    delete globalThis.Audio;
  }
}

test('an added name waits for the one being said, and a new name drops it', (t) => withSpeaker(t, (speaker) => {
  speaker.mode = 'turkish';
  speaker.add(duck);
  speaker.add(cat);
  assert.deepStrictEqual(FakeAudio.played, ['sounds/tr/duck.m4a']);
  FakeAudio.last.finish();
  t.mock.timers.tick(200);
  assert.deepStrictEqual(FakeAudio.played, ['sounds/tr/duck.m4a', 'sounds/tr/cat.m4a']);
  speaker.add(duck);
  speaker.say(cat);
  FakeAudio.last.finish();
  t.mock.timers.tick(200);
  assert.deepStrictEqual(FakeAudio.played, ['sounds/tr/duck.m4a', 'sounds/tr/cat.m4a', 'sounds/tr/cat.m4a']);
}));

test('a new name cuts off the one still being said', (t) => {
  withSpeaker(t, (speaker) => {
    speaker.say(duck);
    FakeAudio.last.finish();
    speaker.say(cat);
    t.mock.timers.tick(1000);
    assert.deepStrictEqual(FakeAudio.played, ['sounds/tr/duck.m4a', 'sounds/tr/cat.m4a']);
  });
});

test('changing the language mode stops speech', (t) => {
  withSpeaker(t, (speaker) => {
    speaker.say(duck);
    speaker.mode = 'english';
    assert.ok(FakeAudio.last.paused);
  });
});

test('english mode says only the English clip', (t) => {
  withSpeaker(t, (speaker) => {
    speaker.mode = 'english';
    speaker.say(cat);
    assert.deepStrictEqual(FakeAudio.played, ['sounds/en/cat.m4a']);
  });
});

test('off mode says nothing', (t) => {
  withSpeaker(t, (speaker) => {
    speaker.mode = 'off';
    speaker.say(cat);
    assert.strictEqual(FakeAudio.last, undefined);
  });
});

test('the language mode cycles TR+EN, TR, EN, off', () => {
  const order = ['turkishThenEnglish'];
  for (let i = 0; i < 4; i++) order.push(A.LanguageMode.next(order[order.length - 1]));
  assert.deepStrictEqual(order, ['turkishThenEnglish', 'turkish', 'english', 'off', 'turkishThenEnglish']);
});

// MARK: Suspending

/**
 * Runs `body(context)` with a fake AudioContext (no worklet, so the synth takes the script-processor path)
 * whose state changes a microtask after resume() or suspend(), as WebKit's does.
 */
async function withFakeAudio(body) {
  const contexts = [];
  class FakeContext {
    constructor() {
      this.state = 'suspended';
      this.sampleRate = 44100;
      this.destination = {};
      contexts.push(this);
    }
    resume() { return Promise.resolve().then(() => { this.state = 'running'; }); }
    suspend() { return Promise.resolve().then(() => { this.state = 'suspended'; }); }
    createScriptProcessor() { this.node = { connect() {} }; return this.node; }
  }
  const saved = globalThis.AudioContext;
  globalThis.AudioContext = FakeContext;
  try {
    await body(contexts);
  } finally {
    globalThis.AudioContext = saved;
  }
}

/** Renders one buffer through the fake script processor, so the synth reports its voices. */
function processBuffer(context) {
  const left = new Float32Array(1024), right = new Float32Array(1024);
  context.node.onaudioprocess({ outputBuffer: { length: 1024, getChannelData: (c) => (c ? right : left) } });
}

/** A live synth started on a fake context, once the context runs. */
async function startedSynth(contexts) {
  const synth = Synth.live();
  synth.start();
  await Promise.resolve();
  await Promise.resolve();
  assert.strictEqual(contexts[0].state, 'running');
  return synth;
}

test('suspending a live synth before it starts makes no audio context', async () => {
  await withFakeAudio(async (contexts) => {
    Synth.live().suspend();
    assert.strictEqual(contexts.length, 0);
  });
});

test('a live synth suspends its audio, and start resumes it', async () => {
  await withFakeAudio(async (contexts) => {
    const synth = await startedSynth(contexts);
    synth.suspend();
    await Promise.resolve();
    assert.strictEqual(contexts[0].state, 'suspended');
    synth.start();
    await Promise.resolve();
    assert.strictEqual(contexts[0].state, 'running');
  });
});

test('suspending overrides a resume still in flight', async () => {
  await withFakeAudio(async (contexts) => {
    const synth = await startedSynth(contexts);
    synth.suspend();
    await Promise.resolve();
    synth.start();
    synth.suspend();
    await Promise.resolve();
    await Promise.resolve();
    assert.strictEqual(contexts[0].state, 'suspended');
  });
});

test('a muted live synth drops sounds instead of keeping them for later', async () => {
  await withFakeAudio(async (contexts) => {
    const synth = await startedSynth(contexts);
    synth.isMuted = true;
    SoundEffect.play('bell', synth);
    await Promise.resolve();
    processBuffer(contexts[0]);
    assert.strictEqual(synth.voiceCount, 0);
    synth.isMuted = false;
    SoundEffect.play('bell', synth);
    await Promise.resolve();
    processBuffer(contexts[0]);
    assert.ok(synth.voiceCount > 0);
  });
});

test('unmuting drops what was playing at the mute, reverb tail included', () => {
  const synth = Synth.offline();
  SoundEffect.play('bell', synth);
  synth.play(Synth.Patch.sine(440).vol(0.3), 0.5, { at: 3 });
  synth.render(0.2);
  // Muted and unmuted with no audio in between, as when the audio was suspended.
  synth.isMuted = true;
  synth.isMuted = false;
  const { left, right } = synth.render(4);
  assert.strictEqual(synth.voiceCount, 0);
  assert.ok(left.every((x) => x === 0) && right.every((x) => x === 0));
});

test('sounds played after unmuting are heard', () => {
  const synth = Synth.offline();
  synth.isMuted = true;
  synth.isMuted = false;
  SoundEffect.play('bell', synth);
  assert.ok(max(synth.render(0.5).left) > 0.001);
});
