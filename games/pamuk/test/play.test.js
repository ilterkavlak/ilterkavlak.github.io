'use strict';
// Plays the real pages on a stand-in document: enough of the DOM for P.Stage, without layout.
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');
const { P } = load();

const realTimeout = globalThis.setTimeout;
const box = { left: 0, top: 0, width: 100, height: 100 };

class Node {
  constructor(doc) {
    this.ownerDocument = doc;
    this.dataset = {};
    this.children = {};
    this.listeners = {};
    this.style = { setProperty() {} };
    this.classList = { add() {}, remove() {}, toggle() {} };
    this.clientWidth = this.clientHeight = 1000;
  }
  querySelector(selector) { return (this.children[selector] = this.children[selector] || Object.assign(new Node(this.ownerDocument), { parentNode: this })); }
  querySelectorAll() { return []; }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  setAttribute(name, value) { this[name] = value; }
  removeAttribute(name) { delete this[name]; }
  getBoundingClientRect() { return this.box || box; }
  appendChild() {}
  remove() {}
  animate() { return { cancel() {} }; }
  setPointerCapture() {}
}

function open(t, page) {
  if (globalThis.setTimeout === realTimeout) t.mock.timers.enable({ apis: ['setTimeout'] });
  const doc = { defaultView: globalThis, createElement: () => new Node(doc) };
  const said = [], steps = [];
  let finished = 0;
  const watched = Object.assign({}, page, { finish(stage) { finished += 1; page.finish(stage); } });
  const stage = new P.Stage(new Node(doc), watched, {
    play() {}, say: (name) => said.push('!' + name), then: (name) => said.push(name), onStep: (done) => steps.push(done)
  });
  return { stage, said, steps, 
    // In small steps, so a timer set by another one is due at its own time.
    wait(ms) { for (let i = 0; i < ms; i += 20) t.mock.timers.tick(20); },
    get finished() { return finished; } };
}

/** Taps everything, again and again, with time for what follows. */
function playThrough(book) {
  for (let round = 0; round < 6; round++) {
    for (const actor of book.stage.actors) {
      if (!actor.isGone && !actor.spec.still) book.stage.tap(actor);
      book.wait(100);
    }
    book.wait(6000);
  }
}

P.chapters.forEach((chapter, c) => chapter.pages.forEach((page, p) => {
  test(`page ${c + 1}.${p + 1} is finished once by tapping everything on it`, (t) => {
    const book = open(t, page);
    playThrough(book);
    assert.strictEqual(book.stage.done.length, page.goal);
    assert.deepStrictEqual(book.steps, Array.from({ length: page.goal }, (_, i) => i + 1));
    assert.strictEqual(book.finished, 1);
    const taps = book.stage.actors.reduce((sum, actor) => sum + actor.taps, 0);
    assert.strictEqual(book.said.filter((name) => name[0] === '!').length, taps, 'a tap starts one name; what follows waits for it');
  });
}));

test('every recorded word is asked for by a tap or what follows it', (t) => {
  const words = new Set();
  for (const page of P.chapters.flatMap((chapter) => chapter.pages)) {
    // One thing at a time: a name that comes late is dropped when something else is tapped.
    const book = open(t, page);
    for (let round = 0; round < 6; round++) {
      for (const actor of book.stage.actors) {
        if (actor.isGone || actor.spec.still) continue;
        book.stage.tap(actor);
        book.wait(4000);
      }
    }
    book.said.forEach((name) => words.add(name.replace('!', '')));
    book.stage.close();
  }
  words.forEach((id) => P.nameOf(id));
  assert.deepStrictEqual(Object.keys(P.words).filter((id) => !words.has(id)), []);
});

test('apples tapped quickly are counted one, two, each after its own name', (t) => {
  const book = open(t, P.chapters[2].pages[4]);
  book.stage.tap(book.stage.get('apple1'));
  book.wait(380);
  book.stage.tap(book.stage.get('apple2'));
  book.wait(2000);
  assert.deepStrictEqual(book.said, ['!bigApple', 'n1', '!smallApple', 'n2']);
  assert.strictEqual(book.stage.get('basket').options.apples, 2);
});

test('finding Mummy makes the lost duckling happy, whichever place is looked at first', (t) => {
  const book = open(t, P.chapters[3].pages[2]);
  book.stage.tap(book.stage.get('bush'));
  assert.strictEqual(book.stage.get('duckling').options.mood, 'happy');
  assert.strictEqual(book.stage.get('duckling').name, 'happy');
  book.wait(3000);
  assert.deepStrictEqual(book.said, ['!bush', 'duck', 'hug']);
  assert.strictEqual(book.finished, 0);
});

test('the rainbow says its colours one by one, then its name', (t) => {
  const book = open(t, P.chapters[3].pages[4]), rainbow = book.stage.get('rainbow');
  for (let i = 0; i < 7; i++) book.stage.tap(rainbow);
  assert.deepStrictEqual(book.said, ['!red', '!orange', '!yellow', '!green', '!blue', '!purple', '!rainbow']);
  assert.strictEqual(rainbow.node['aria-label'], 'Rainbow');
});

for (const pause of [280, 1000]) test(`what a tap leads to later is not said after another tap ${pause} ms on`, (t) => {
  const book = open(t, P.chapters[3].pages[2]);
  book.stage.tap(book.stage.get('bush'));
  book.wait(pause);
  book.stage.tap(book.stage.get('stone'));
  book.wait(5000);
  assert.deepStrictEqual(book.said, ['!bush', 'duck', '!stone', 'worm']);
});

test('a turned page does nothing more', (t) => {
  const book = open(t, P.chapters[3].pages[2]);
  book.stage.tap(book.stage.get('bush'));
  book.stage.close();
  book.wait(5000);
  assert.deepStrictEqual(book.said, ['!bush', 'duck']);
});

/** The bone at (0, 0) and the dog at (500, 0), each 100 pixels wide; the bone follows the finger. */
function kitchen(t) {
  const book = open(t, P.chapters[2].pages[1]), bone = book.stage.get('bone'), dog = book.stage.get('dog');
  bone.art.getBoundingClientRect = () => Object.assign({}, box, { left: bone.dragged ? bone.dragged.x : 0 });
  dog.art.box = Object.assign({}, box, { left: 500 });
  const send = (type, x) => bone.node.listeners[type]({ pointerId: 1, pointerType: 'touch', clientX: x, clientY: 50, target: {}, preventDefault() {} });
  return Object.assign(book, { send, bone });
}

test('dragged food is given where the finger lifts, not where it last moved', (t) => {
  const missed = kitchen(t);
  missed.send('pointerdown', 50);
  missed.send('pointermove', 550);
  missed.send('pointerup', 900);
  assert.deepStrictEqual(missed.stage.done, []);
  missed.send('pointerdown', 50);
  missed.send('pointerup', 540);
  assert.deepStrictEqual(missed.stage.done, ['bone']);
});

test('a cancelled drag comes back, and a still finger is a tap', (t) => {
  const book = kitchen(t);
  book.send('pointerdown', 50);
  book.send('pointermove', 550);
  book.send('pointercancel', 550);
  assert.deepStrictEqual(book.stage.done, []);
  assert.strictEqual(book.bone.dragged, null);
  book.send('pointerdown', 50);
  book.send('pointerup', 55);
  assert.deepStrictEqual(book.stage.done, ['bone']);
});

test('between two close touch pads the nearer thing is tapped', (t) => {
  const book = open(t, P.chapters[0].pages[1]);
  book.stage.get('mud2').node.querySelector('.touch').box = { left: 0, top: 0, width: 56, height: 56 };
  book.stage.get('mud3').node.querySelector('.touch').box = { left: 25, top: 0, width: 56, height: 56 };
  for (const id of ['mud2', 'mud3']) book.stage.get(id).art.box = { left: 0, top: 0, width: 35, height: 35 };
  assert.strictEqual(book.stage.nearest(28, 28).id, 'mud2');
  assert.strictEqual(book.stage.nearest(45, 28).id, 'mud3');
});
