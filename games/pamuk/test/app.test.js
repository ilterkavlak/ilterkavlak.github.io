'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');
const { M, P } = load();

function storage() {
  const data = {};
  return { data, getItem: (key) => (key in data ? data[key] : null), setItem: (key, value) => { data[key] = String(value); } };
}

/** P.Sound with a synth and a speaker that write down what they are asked. */
function sound({ hidden = false, failing = false } = {}) {
  const log = [], doc = { hidden };
  const synth = { isMuted: false, start() { if (failing) throw new Error('no audio'); log.push('start'); }, suspend: () => log.push('suspend') };
  const silent = { isMuted: false, start: () => log.push('silent start'), suspend() {} };
  const real = { live: M.Synth.live, silent: M.Synth.silent, Speaker: M.Speaker };
  M.Synth.live = () => synth;
  M.Synth.silent = () => silent;
  let speaker;
  M.Speaker = function (options) {
    speaker = this;
    this.mode = options.mode;
    this.say = (name) => log.push('say ' + this.mode + ' ' + this.base + name.key);
    this.add = (name) => log.push('add ' + this.base + name.key);
    this.stop = () => log.push('stop');
    this.unlock = () => log.push('unlock');
  };
  const result = P.Sound(doc, P.Memory({ localStorage: storage() }));
  M.Synth.live = real.live;
  M.Synth.silent = real.silent;
  M.Speaker = real.Speaker;
  log.length = 0;
  return { sound: result, log, doc, synth, get speaker() { return speaker; }, restoreSilent: () => { M.Synth.silent = () => silent; return () => { M.Synth.silent = real.silent; }; } };
}

test('settings are kept under pamuk keys, and in memory where storage is denied', () => {
  const kept = storage(), memory = P.Memory({ localStorage: kept });
  assert.strictEqual(memory.get('place', null), null);
  memory.set('place', [1, 2]);
  assert.strictEqual(kept.data['pamuk.place'], '[1,2]');
  assert.deepStrictEqual(P.Memory({ localStorage: kept }).get('place', null), [1, 2]);

  const denied = P.Memory({ get localStorage() { throw new Error('denied'); } });
  assert.strictEqual(denied.get('sound', 'on'), 'on');
  denied.set('sound', 'off');
  assert.strictEqual(denied.get('sound', 'on'), 'off');
});

test('names come from the folder that has their clips, and only a new tap cuts one off', () => {
  const { sound: s, log } = sound();
  s.say('sun');
  s.then('carrot');
  s.say('hen');
  assert.deepStrictEqual(log, [
    'say turkishThenEnglish ../mahalle/sounds/sun', 'add sounds/carrot', 'say turkishThenEnglish ../mahalle/sounds/chicken'
  ]);
});

test('a turned page stops the voice and the effects, and the next one sounds again', () => {
  const { sound: s, log, synth } = sound();
  const muted = [];
  let value = synth.isMuted;
  Object.defineProperty(synth, 'isMuted', { get: () => value, set: (on) => { value = on; muted.push(on); } });
  s.hush();
  assert.deepStrictEqual(log, ['stop']);
  assert.deepStrictEqual(muted, [true, false]);
});

test('nothing sounds or starts while the sound is off or the page is hidden', () => {
  const off = sound();
  off.sound.isOn = false;
  assert.strictEqual(off.speaker.mode, 'off');
  assert.strictEqual(off.synth.isMuted, true);
  off.log.length = 0;
  off.sound.wake();
  assert.deepStrictEqual(off.log, []);

  const away = sound({ hidden: true });
  away.sound.wake();
  assert.deepStrictEqual(away.log, []);
  away.doc.hidden = false;
  away.sound.apply();
  away.sound.wake();
  assert.deepStrictEqual(away.log, ['unlock', 'start']);
});

test('a browser that refuses audio leaves a silent book', () => {
  const broken = sound({ failing: true });
  const restore = broken.restoreSilent();
  broken.sound.wake();
  broken.sound.wake();
  restore();
  assert.deepStrictEqual(broken.log, ['unlock', 'unlock', 'silent start']);
});

test('through the real speaker, a name, what follows it and the next tap play in order', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const played = [];
  let element;
  globalThis.Audio = class {
    constructor() { element = this; this.paused = true; this.src = ''; }
    addEventListener(type, listener) { this[type] = listener; }
    play() { this.paused = false; played.push(this.src); return Promise.resolve(); }
    pause() { this.paused = true; }
  };
  const end = () => { element.paused = true; element.ended(); t.mock.timers.tick(200); };
  try {
    const s = P.Sound({ hidden: false }, P.Memory({ localStorage: storage() }));
    s.say('carrot');
    s.then('n1');
    end(); end(); end();
    s.say('sun');
    end(); end();
    assert.deepStrictEqual(played, ['sounds/tr/carrot.m4a', 'sounds/en/carrot.m4a', 'sounds/tr/n1.m4a', 'sounds/en/n1.m4a',
      '../mahalle/sounds/tr/sun.m4a', '../mahalle/sounds/en/sun.m4a']);
  } finally {
    delete globalThis.Audio;
  }
});
