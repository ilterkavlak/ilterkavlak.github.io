'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { load } = require('./load');
const { frameClock } = require('./frame-clock');

// The core, the catalog and the app files only: the app's logic does not need the town.
const M = load({ upTo: 'catalog' });
for (const file of M.files.app) {
  const full = path.join(__dirname, '..', 'js', 'app', file);
  vm.runInThisContext(fs.readFileSync(full, 'utf8'), { filename: full });
}

function memoryStorage(values) {
  const data = Object.assign({}, values);
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); }
  };
}

test('settings default to TR+EN, sound, music, the lock, 12-minute days and 10-minute sessions', () => {
  const settings = new M.Settings(memoryStorage());
  assert.strictEqual(settings.language, 'turkishThenEnglish');
  assert.strictEqual(settings.soundOn, true);
  assert.strictEqual(settings.musicOn, true);
  assert.strictEqual(settings.kioskLock, true);
  assert.strictEqual(settings.dayMinutes, 12);
  assert.strictEqual(settings.sessionMinutes, 10);
});

test('settings are kept under mahalle-prefixed keys and read back', () => {
  const storage = memoryStorage();
  const settings = new M.Settings(storage);
  settings.soundOn = false;
  settings.language = 'english';
  settings.sessionMinutes = 15;
  assert.deepStrictEqual(storage.data, {
    'mahalle.soundOn': 'false', 'mahalle.language': 'english', 'mahalle.sessionMinutes': '15'
  });
  const again = new M.Settings(storage);
  assert.strictEqual(again.soundOn, false);
  assert.strictEqual(again.language, 'english');
  assert.strictEqual(again.sessionMinutes, 15);
});

test('settings ignore stored values out of range', () => {
  const settings = new M.Settings(memoryStorage({
    'mahalle.dayMinutes': '200', 'mahalle.sessionMinutes': '7', 'mahalle.language': 'klingon', 'mahalle.musicOn': 'x'
  }));
  assert.strictEqual(settings.dayMinutes, 60);
  assert.strictEqual(settings.sessionMinutes, 10);
});

test('settings work when storage throws', () => {
  const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  const settings = new M.Settings(throwing);
  settings.musicOn = false;
  assert.strictEqual(settings.musicOn, false);
});

test('settings tell listeners only about real changes', () => {
  const settings = new M.Settings(memoryStorage());
  let calls = 0;
  settings.onChange(() => { calls += 1; });
  settings.musicOn = false;
  settings.musicOn = false;
  assert.strictEqual(calls, 1);
});

test('the language button cycles TR+EN, TR, EN, off', () => {
  const labels = [];
  let mode = 'turkishThenEnglish';
  for (let i = 0; i < 5; i++) {
    labels.push(M.LanguageMode.label(mode));
    mode = M.LanguageMode.next(mode);
  }
  assert.deepStrictEqual(labels, ['TR+EN', 'TR', 'EN', '—', 'TR+EN']);
});

test('keys split the keyboard into halves and rows', () => {
  assert.deepStrictEqual({ ...M.KeyMap.slot('Digit1') }, { row: 0, side: 0, column: 1 });
  assert.deepStrictEqual({ ...M.KeyMap.slot('KeyY') }, { row: 1, side: 1, column: 0 });
  assert.deepStrictEqual({ ...M.KeyMap.slot('Slash') }, { row: 3, side: 1, column: 4 });
  assert.strictEqual(M.KeyMap.slot('Space'), null);
  assert.strictEqual(M.KeyMap.slot('constructor'), null);
});

test('a key picks among the things in its zone, left to right, by column', () => {
  const viewport = M.rect(0, 0, 800, 400);
  // Top-left zone: x < 400, y >= 300.
  const positions = [M.pt(300, 350), M.pt(100, 350), M.pt(600, 350), M.pt(100, 50)];
  assert.strictEqual(M.KeyMap.pick(M.KeyMap.slot('Backquote'), positions, viewport), 1);
  assert.strictEqual(M.KeyMap.pick(M.KeyMap.slot('Digit1'), positions, viewport), 0);
  assert.strictEqual(M.KeyMap.pick(M.KeyMap.slot('Digit2'), positions, viewport), 1);
});

test('a key with an empty zone falls back to the view, and an empty view to nothing', () => {
  const viewport = M.rect(0, 0, 800, 400);
  assert.strictEqual(M.KeyMap.pick(M.KeyMap.slot('KeyN'), [M.pt(100, 50), M.pt(50, 50)], viewport), 1);
  assert.strictEqual(M.KeyMap.pick(M.KeyMap.slot('KeyN'), [M.pt(900, 50)], viewport), null);
});

function fakeScene(phase, daylight) {
  const scene = {
    slept: 0, woke: 0,
    town: { clock: { phase, daylight } },
    sleep() { this.slept += 1; },
    wake() { this.woke += 1; }
  };
  return scene;
}

test('the session says goodnight after the chosen minutes of play', () => {
  const scene = fakeScene('day', 1);
  const settings = new M.Settings(null);
  settings.sessionMinutes = 5;
  const session = new M.Session(scene, settings, {});
  for (let i = 0; i < 299 * 4; i++) session.tick(0.25);
  assert.strictEqual(session.isAsleep, false);
  for (let i = 0; i < 8; i++) session.tick(0.25);
  assert.strictEqual(session.isAsleep, true);
  assert.strictEqual(scene.slept, 1);
});

test('the narrator says goodnight once, after dusk has set in', () => {
  const scene = fakeScene('day', 1);
  const said = [];
  const settings = new M.Settings(null);
  const session = new M.Session(scene, settings, { speaker: { say: (name) => said.push(name.key) } });
  session.sleep();
  for (let i = 0; i < 40; i++) session.tick(0.25);
  assert.deepStrictEqual(said, []);
  scene.town.clock = { phase: 'dusk', daylight: 0.3 };
  for (let i = 0; i < 40; i++) session.tick(0.25);
  assert.deepStrictEqual(said, ['line-goodnight']);
});

test('the goodbye comes with the goodnight line, and the game is over a few seconds later', () => {
  const scene = fakeScene('night', 0);
  const events = [];
  const session = new M.Session(scene, new M.Settings(null), {
    onGoodnight: () => events.push(['goodnight', session.sleptFor]),
    onOver: () => events.push(['over', session.sleptFor])
  });
  session.sleep();
  for (let i = 0; i < 80; i++) session.tick(0.25);
  assert.deepStrictEqual(events.map((e) => e[0]), ['goodnight', 'over']);
  assert.strictEqual(events[1][1] - events[0][1], M.Session.byeDuration);
  assert.strictEqual(session.isOver, true);
});

test('the game cannot end while the town is awake', () => {
  let over = 0;
  const session = new M.Session(fakeScene('day', 1), new M.Settings(null), { onOver: () => { over += 1; } });
  session.finish();
  assert.strictEqual(over, 0);
  assert.strictEqual(session.isOver, false);
});

test('a parent\'s hold ends the game at once, and the goodbye does not end it again', () => {
  let over = 0;
  const session = new M.Session(fakeScene('night', 0), new M.Settings(null), { onOver: () => { over += 1; } });
  session.sleep();
  session.finish();
  assert.strictEqual(over, 1);
  for (let i = 0; i < 80; i++) session.tick(0.25);
  assert.strictEqual(over, 1);
});

test('play again starts a game that is not over', () => {
  const session = new M.Session(fakeScene('night', 0), new M.Settings(null), {});
  session.sleep();
  session.finish();
  session.wake();
  assert.strictEqual(session.isOver, false);
});

test('play again wakes the town and starts the timer over', () => {
  const scene = fakeScene('night', 0);
  let woken = 0;
  const settings = new M.Settings(null);
  const session = new M.Session(scene, settings, { onWake: () => { woken += 1; } });
  for (let i = 0; i < 601; i++) session.tick(1);
  assert.strictEqual(session.isAsleep, true);
  session.wake();
  assert.strictEqual(session.isAsleep, false);
  assert.strictEqual(session.remaining, 600);
  assert.strictEqual(scene.woke, 1);
  assert.strictEqual(woken, 1);
});

test('snapshot options read the query like the Mac app reads its flags', () => {
  const o = new M.Snapshot.Options('?snapshot&time=0.8&x=1200&zoom=2&full');
  assert.strictEqual(o.time, 0.8);
  assert.strictEqual(o.centerX, 1200);
  assert.strictEqual(o.centerY, null);
  assert.strictEqual(o.zoom, 2);
  assert.strictEqual(o.full, true);
  assert.deepStrictEqual(o.size, { width: 1920, height: 1200 });
  assert.strictEqual(o.warmup, 40);
  assert.ok(M.Snapshot.isRequested('?snapshot&time=1'));
  assert.ok(!M.Snapshot.isRequested('?time=1'));
});

test('the frame loop draws at most once per interval, whatever the refresh rate', () => {
  for (const hz of [30, 60, 75, 120, 144]) {
    for (const interval of [M.Main.frameInterval, M.Main.idleFrameInterval]) {
      const win = frameClock(hz);
      const elapsed = [];
      M.Main.frameLoop(win, () => interval, (now, dt) => elapsed.push(dt)).run();
      win.advance(10);
      const fps = elapsed.length / 10, expected = Math.min(hz, 1 / interval);
      assert.ok(Math.abs(fps - expected) <= 0.2, `${hz} Hz at interval ${interval}: ${fps} fps`);
      const average = elapsed.slice(1).reduce((sum, dt) => sum + dt, 0) / (elapsed.length - 1);
      assert.ok(Math.abs(average - 1 / expected) < 0.001, `${hz} Hz: average elapsed ${average}`);
    }
  }
});

test('the frame loop follows a changed interval', () => {
  const win = frameClock(60);
  let interval = 1 / 60, drawn = 0;
  M.Main.frameLoop(win, () => interval, () => { drawn += 1; }).run();
  win.advance(1);
  assert.ok(Math.abs(drawn - 60) <= 1);
  drawn = 0;
  interval = 1 / 20;
  win.advance(1);
  assert.ok(Math.abs(drawn - 20) <= 1, `drew ${drawn}`);
});

test('the frame rate is low on the start card and after the goodnight, and back to full after play again', () => {
  const settings = new M.Settings(null);
  const session = new M.Session(fakeScene('night', 0), settings, {});
  assert.strictEqual(M.Main.frameIntervalFor(false, session), M.Main.idleFrameInterval);
  assert.strictEqual(M.Main.frameIntervalFor(true, session), M.Main.frameInterval);
  for (let i = 0; i < 601; i++) session.tick(1);
  assert.ok(session.isAsleep && !session.saidGoodnight);
  assert.strictEqual(M.Main.frameIntervalFor(true, session), M.Main.frameInterval);
  for (let i = 0; i < 40; i++) session.tick(0.25);
  assert.ok(session.saidGoodnight);
  assert.strictEqual(M.Main.frameIntervalFor(true, session), M.Main.idleFrameInterval);
  session.wake();
  assert.strictEqual(M.Main.frameIntervalFor(true, session), M.Main.frameInterval);
});

test('a drawn frame follows the canvas\'s size and pixel ratio, without an event', () => {
  const box = { width: 390, height: 844 };
  const canvas = { getBoundingClientRect: () => box };
  const buffers = [], sizes = [];
  const scene = { size: M.size(390, 844), didChangeSize(size) { this.size = size; sizes.push(size); } };
  const renderer = { resize: (...args) => buffers.push(args) };
  M.Main.fitToCanvas({ devicePixelRatio: 3 }, canvas, renderer, scene);
  assert.deepStrictEqual(sizes, []);
  Object.assign(box, { width: 844, height: 390 });
  M.Main.fitToCanvas({ devicePixelRatio: 2 }, canvas, renderer, scene);
  assert.deepStrictEqual(sizes, [M.size(844, 390)]);
  assert.deepStrictEqual(buffers, [[390, 844, 3], [844, 390, 2]]);
});

test('a tap after a rotation taps, though the finger before it was never released', () => {
  const canvas = Object.assign(new EventTarget(), { getBoundingClientRect: () => ({ left: 0, top: 0 }) });
  const taps = [];
  const input = new M.Input(canvas, { pan() {}, zoom() {}, worldPoint: (p) => p, tap: (p) => taps.push(p) });
  const event = (id) => ({ pointerId: id, pointerType: 'touch', clientX: 50, clientY: 60, preventDefault() {} });
  input.pointerDown(event(1));
  input.releaseAll();
  input.pointerDown(event(2));
  input.pointerUp(event(2), true);
  assert.deepStrictEqual(taps, [M.pt(50, 60)]);
});

test('a rotation ends a hold in the corner and forgets its finger', () => {
  const win = Object.assign(new EventTarget(), {
    performance: { now: () => 0 }, setInterval: () => 1, clearInterval() {}, setTimeout() {}, navigator: {}
  });
  const progress = [];
  const lock = new M.Lock(new M.Settings(null), { doc: new EventTarget(), win },
    { isAsleep: () => true, onProgress: (p) => progress.push(p) });
  lock.doc.documentElement = {};
  lock.pointerDown({ pointerId: 4, pointerType: 'touch', clientX: 10, clientY: 10 });
  assert.ok(lock.claims(4));
  lock.releaseAll();
  assert.deepStrictEqual(progress, [0, null]);
  assert.ok(!lock.claims(4));
  assert.strictEqual(lock.canFullScreen, false);
});

/** Enough of WebGL for the renderer: every call works and returns a new object. */
function fakeCanvas() {
  const calls = {};
  const gl = new Proxy({}, {
    get: (target, name) => /^[A-Z_0-9]+$/.test(name) ? name : (...args) => {
      calls[name] = (calls[name] || 0) + 1;
      return name === 'getAttribLocation' ? 0 : { name, args };
    }
  });
  return { calls, width: 0, height: 0, getContext: () => gl };
}

test('after a lost context every drawing is uploaded again', () => {
  const file = path.join(__dirname, '..', 'js', 'core', 'renderer.js');
  vm.runInThisContext(fs.readFileSync(file, 'utf8'), { filename: file });
  const canvas = fakeCanvas();
  const renderer = new M.Renderer(canvas);
  const scene = new M.Scene(M.size(100, 100));
  scene.addChild(new M.Sprite(new M.Texture('a', M.size(50, 50), { width: 100, height: 100 }, 2), M.size(50, 50)));
  scene.children[0].position = M.pt(50, 50);
  const uploads = () => canvas.calls.texImage2D;
  renderer.render(scene);
  renderer.render(scene);
  assert.strictEqual(uploads(), 2, 'the white texture and the drawing');
  renderer.restore();
  renderer.render(scene);
  assert.strictEqual(uploads(), 4);
});
