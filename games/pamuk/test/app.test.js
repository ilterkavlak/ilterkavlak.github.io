'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');
const { P } = load();

function storage(data = {}) {
  return { data, getItem: (key) => (key in data ? data[key] : null), setItem: (key, value) => { data[key] = String(value); } };
}
const memory = (data) => P.Memory({ localStorage: storage(data) });

/** P.Sound on an audio element that writes down what it plays; `end` finishes the clip that plays now. */
function sound(t, { hidden = false, data, refused } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const played = [], doc = { hidden };
  let element;
  globalThis.Audio = class {
    constructor() { element = this; this.paused = true; this.src = ''; }
    addEventListener(type, listener) { this[type] = listener; }
    play() { this.paused = false; played.push(this.src); return this.src === refused ? Promise.reject(new Error('refused')) : Promise.resolve(); }
    pause() { this.paused = true; }
  };
  t.after(() => { delete globalThis.Audio; P.language = 'en'; });
  const stop = (type) => (ms = 500) => { element.paused = true; element[type](); t.mock.timers.tick(ms); };
  return { sound: P.Sound(doc, memory(data)), played, doc, end: stop('ended'), fail: stop('error') };
}

test('settings are kept under pamuk keys, and in memory where storage is denied', () => {
  const data = {};
  assert.strictEqual(memory(data).get('page', null), null);
  memory(data).set('page', [1, 2]);
  assert.strictEqual(data['pamuk.page'], '[1,2]');
  assert.deepStrictEqual(memory(data).get('page', null), [1, 2]);

  const denied = P.Memory({ get localStorage() { throw new Error('denied'); } });
  denied.set('level', 'off');
  assert.strictEqual(denied.get('level', 'words'), 'off');
});

test('the language is the chosen one, else what the first version had, else what the browser speaks', () => {
  assert.strictEqual(P.firstLanguage(memory({ 'pamuk.reading': '"en"', 'pamuk.language': '"turkish"' }), 'tr-TR'), 'en');
  assert.strictEqual(P.firstLanguage(memory({ 'pamuk.language': '"turkish"' }), 'en-US'), 'tr');
  assert.strictEqual(P.firstLanguage(memory({ 'pamuk.language': '"turkishThenEnglish"' }), 'tr-TR'), 'tr');
  assert.strictEqual(P.firstLanguage(memory(), 'de-DE'), 'en');
});

test('silence chosen in the first version stays', (t) => {
  assert.strictEqual(sound(t, { data: { 'pamuk.sound': '"off"' } }).sound.level, 'off');
  assert.strictEqual(P.Sound({}, memory({ 'pamuk.language': '"off"' })).level, 'sounds');
  assert.strictEqual(P.Sound({}, memory()).level, 'words');
});

test('the real sound comes first, then the name, in one language; a new tap drops the rest', (t) => {
  const { sound: s, played, end } = sound(t);
  s.say('cow', 'cow');
  end();
  s.say(null, 'carrot');
  P.language = 'tr';
  s.say('dog', 'dog');
  s.say(null, 'hen');
  end();
  assert.deepStrictEqual(played, ['sounds/real/cow.m4a?v=3', 'sounds/en/cow.m4a?v=3', 'sounds/en/carrot.m4a?v=3', 'sounds/real/dog.m4a?v=3', 'sounds/tr/hen.m4a?v=3']);
});

test('a recording that cannot be played does not keep the name back', async (t) => {
  const { sound: s, played } = sound(t, { refused: 'sounds/real/cow.m4a?v=3' });
  s.say('cow', 'cow');
  await new Promise((done) => setImmediate(done));
  t.mock.timers.tick(500);
  assert.deepStrictEqual(played, ['sounds/real/cow.m4a?v=3', 'sounds/en/cow.m4a?v=3']);
});

test('the name leaves a pause after the sound', (t) => {
  const { sound: s, played, end } = sound(t);
  s.say('cow', 'cow');
  end(449);
  assert.strictEqual(played.length, 1);
  t.mock.timers.tick(1);
  assert.strictEqual(played.length, 2);
});

test('labels are in the chosen language', (t) => {
  const before = P.language;
  t.after(() => { P.language = before; });
  P.language = 'tr';
  assert.strictEqual(P.label('cow'), 'İnek');
  P.language = 'en';
  assert.strictEqual(P.label('cow'), 'Cow');
});

test('nor does one that breaks off', (t) => {
  const { sound: s, played, fail } = sound(t);
  s.say('cow', 'cow');
  fail();
  assert.deepStrictEqual(played, ['sounds/real/cow.m4a?v=3', 'sounds/en/cow.m4a?v=3']);
});

test('the sound button leaves out the names, then everything', (t) => {
  const { sound: s, played, end } = sound(t);
  s.next();
  s.say('cow', 'cow');
  end();
  s.say(null, 'carrot');
  s.next();
  s.say('dog', 'dog');
  s.wake();
  assert.deepStrictEqual(played, ['sounds/real/cow.m4a?v=3']);
  s.next();
  assert.strictEqual(s.level, 'words');
});

test('nothing plays on a hidden page, and a turned page is quiet', (t) => {
  const { sound: s, played, doc, end } = sound(t, { hidden: true });
  s.say('cow', 'cow');
  s.wake();
  assert.deepStrictEqual(played, []);
  doc.hidden = false;
  s.say('cow', 'cow');
  s.hush();
  end();
  assert.deepStrictEqual(played, ['sounds/real/cow.m4a?v=3']);
});
