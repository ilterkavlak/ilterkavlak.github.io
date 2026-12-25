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
    this.classes = new Set();
    this.classList = {
      add: (name) => this.classes.add(name), remove: (name) => this.classes.delete(name), has: (name) => this.classes.has(name),
      toggle: (name, on) => (on ? this.classes.add(name) : this.classes.delete(name))
    };
    this.clientWidth = this.clientHeight = 1000;
  }
  querySelector(selector) { return (this.children[selector] = this.children[selector] || Object.assign(new Node(this.ownerDocument), { parentNode: this })); }
  get firstChild() { return this.querySelector('first'); }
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
  const doc = { defaultView: globalThis, createElement: () => new Node(doc) }, said = [];
  const stage = new P.Stage(new Node(doc), page, { say: (sound, word) => said.push((sound ? sound + ' ' : '') + word), onTale() {} });
  return { stage, said, tap: (id) => stage.tap(stage.get(id)), number: () => stage.lines.indexOf(stage.current),
    // In small steps, so a timer set by another one is due at its own time.
    wait(ms) { for (let i = 0; i < ms; i += 20) t.mock.timers.tick(20); } };
}
const page = (c, p) => P.chapters[c - 1].pages[p - 1];
const targets = (line) => [].concat(line.tap || []);

P.chapters.forEach((chapter, c) => chapter.pages.forEach((data, p) => {
  test(`page ${c + 1}.${p + 1}: tapping what the text points at tells the whole story`, (t) => {
    const book = open(t, data), numbered = data.tale.filter((line) => line.tap);
    for (const line of data.tale) {
      const ids = targets(line);
      for (let n = 0; n < (line.times || (line.any ? Math.min(1, ids.length) : ids.length)); n++) {
        const id = line.times ? ids[0] : ids[n], actor = book.stage.get(id);
        assert.strictEqual(book.stage.current.line, line);
        assert.ok(!actor.isGone, `${id} cannot be seen`);
        assert.ok(!actor.mark.classList.has('is-gone'), `${id} has no mark`);
        const now = P.taleHtml(book.stage).match(/<p class="is-now"><b class="badge">(\d)<\/b> (.*?)<\/p>/);
        assert.strictEqual(now[2], line[P.language]);
        assert.strictEqual(Number(now[1]), numbered.indexOf(line) + 1);
        assert.strictEqual(actor.mark.firstChild.textContent, line.words === P.numbers ? '' : Number(now[1]));
        book.tap(id);
        book.wait(3000);
      }
    }
    assert.strictEqual(book.stage.current, null);
    assert.ok(book.stage.actors.every((actor) => actor.mark.classList.has('is-gone')), 'a mark is left');
  });

  test(`page ${c + 1}.${p + 1}: quick taps on everything, in any order, never get stuck`, (t) => {
    const book = open(t, data);
    for (let round = 0; round < 12; round++) {
      for (const actor of book.stage.actors.slice().reverse()) if (!actor.isGone && !actor.spec.still) { book.stage.tap(actor); book.wait(60); }
      book.wait(3000);
    }
    assert.strictEqual(book.stage.current, null);
  });
}));

test('what needs the lines before it waits; the rest may happen in any order', (t) => {
  const kitchen = open(t, page(1, 2));
  kitchen.tap('boots');
  kitchen.wait(600);
  assert.strictEqual(kitchen.stage.get('pamuk').options.boots, true);
  assert.strictEqual(kitchen.number(), 1);

  const garden = open(t, page(1, 3));
  garden.tap('seed');
  garden.wait(600);
  assert.ok(!garden.stage.get('seed').isGone);
  assert.deepStrictEqual(garden.said, ['seed']);
});

test('the cat waits for the dog', (t) => {
  const book = open(t, page(4, 3));
  book.tap('cat');
  assert.strictEqual(book.stage.lines[1].taps, 0);
});

test('the story waits until the duckling is really gone', (t) => {
  const book = open(t, page(2, 1));
  ['duckling1', 'duckling2', 'duckling3', 'little', 'butterfly', 'duck'].forEach((id) => { book.tap(id); book.wait(200); });
  assert.strictEqual(book.stage.lines[3].isDone, false);
  book.wait(2600);
  book.tap('duck');
  assert.strictEqual(book.stage.current, null);
});

test('a free line can be left out', (t) => {
  const book = open(t, page(2, 5));
  book.tap('reeds2');
  book.wait(1100);
  assert.strictEqual(book.stage.current.line.tap, 'duckling');
  book.tap('duckling');
  book.tap('pamuk');
  assert.strictEqual(book.stage.get('duckling').options.mood, 'happy');
});

test('the text follows the first tap of a group', (t) => {
  const book = open(t, page(3, 1));
  let current;
  book.stage.services.onTale = () => { current = book.stage.current; };
  book.tap('cloud1');
  assert.strictEqual(current, book.stage.lines[2]);
});

test('every puddle splashes, however quick the taps', (t) => {
  const book = open(t, page(3, 2)), splashes = [];
  ['puddle1', 'puddle2', 'puddle3'].forEach((id) => { book.stage.get(id).burst = () => splashes.push(id); });
  ['puddle1', 'puddle2', 'puddle3'].forEach(book.tap);
  assert.deepStrictEqual(splashes, ['puddle1', 'puddle2', 'puddle3']);
});

test('the text is told in the chosen language, and keeps what has happened', (t) => {
  const book = open(t, page(1, 1)), before = P.language;
  t.after(() => { P.language = before; });
  book.tap('window');
  P.language = 'en';
  assert.match(P.taleHtml(book.stage), /is-told"><b class="badge">1<\/b> Open the curtains/);
  P.language = 'tr';
  assert.match(P.taleHtml(book.stage), /is-told"><b class="badge">1<\/b> Perdeleri/);
});

test('the text waits with the ribbon until Dog has found it', (t) => {
  const book = open(t, page(2, 3));
  book.tap('bush');
  book.wait(1500);
  book.tap('dog');
  book.wait(600);
  assert.deepStrictEqual([book.number(), book.stage.get('ribbon').isGone], [1, true]);
  book.wait(200);
  assert.deepStrictEqual([book.number(), book.stage.get('ribbon').isGone], [2, false]);
});

test('a free line that was passed over does not come back', (t) => {
  const book = open(t, page(3, 2));
  ['cloud', 'mushroom', 'puddle1'].forEach((id) => { book.tap(id); book.wait(100); });
  assert.strictEqual(book.stage.lines[1].taps, 0);
  assert.strictEqual(book.stage.current, null);
});

test('the hole is covered only when the seed is in it', (t) => {
  const book = open(t, page(1, 3));
  ['hole', 'hole', 'hole', 'seed'].forEach(book.tap);
  book.wait(120);
  book.tap('hole');
  assert.strictEqual(book.stage.get('hole').spec.pic, 'hole');
  book.wait(600);
  book.tap('hole');
  assert.strictEqual(book.stage.get('hole').spec.pic, 'soil');
});

test('counting says only the numbers, each thing counts once, and the marks have no number', (t) => {
  const book = open(t, page(2, 1));
  assert.strictEqual(book.stage.get('little').mark.firstChild.textContent, '');
  ['duckling2', 'duckling2', 'little', 'duckling1', 'duckling3'].forEach(book.tap);
  assert.deepStrictEqual(book.said, ['n1', 'duckling', 'n2', 'n3', 'n4']);
});

test('the rainbow says its colours one by one, then its name', (t) => {
  const book = open(t, page(3, 6));
  for (let i = 0; i < 7; i++) book.tap('rainbow');
  assert.deepStrictEqual(book.said, ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'rainbow']);
});

test('things are called what they have become', (t) => {
  const book = open(t, page(1, 3));
  for (let i = 0; i < 3; i++) book.tap('hole');
  book.tap('seed');
  book.wait(600);
  book.tap('hole');
  book.tap('hole');
  assert.deepStrictEqual(book.said, ['hole', 'hole', 'hole', 'seed', 'soil', 'soil']);
});

test('a turned page does nothing more', (t) => {
  const book = open(t, page(2, 1));
  ['duckling1', 'duckling2', 'duckling3', 'little', 'butterfly'].forEach(book.tap);
  book.stage.close();
  book.wait(5000);
  assert.strictEqual(book.stage.lines[2].isDone, false);
});

/** The hat at (0, 0) and Pamuk at (500, 0), each 100 pixels wide; the hat follows the finger. */
function dressing(t) {
  const book = open(t, page(1, 2));
  book.tap('mama');
  const hat = book.stage.get('hat'), pamuk = book.stage.get('pamuk');
  hat.art.getBoundingClientRect = () => Object.assign({}, box, { left: hat.dragged ? hat.dragged.x : 0 });
  pamuk.art.box = Object.assign({}, box, { left: 500 });
  const send = (type, x, node = hat.node) => node.listeners[type]({ pointerId: 1, pointerType: 'touch', clientX: x, clientY: 50, target: {}, preventDefault() {} });
  return Object.assign(book, { send, hat, isWorn: () => book.stage.get('pamuk').options.hat === true });
}

test('a dragged thing is given where the finger lifts, not where it last moved', (t) => {
  const missed = dressing(t);
  missed.send('pointerdown', 50);
  missed.send('pointermove', 550);
  missed.send('pointerup', 900);
  missed.wait(600);
  assert.strictEqual(missed.isWorn(), false);
  missed.send('pointerdown', 50);
  missed.send('pointerup', 540);
  missed.wait(600);
  assert.strictEqual(missed.isWorn(), true);
});

test('a drag may start on the number', (t) => {
  const book = dressing(t);
  book.send('pointerdown', 50, book.hat.mark.firstChild);
  book.wait(600);
  assert.strictEqual(book.isWorn(), false);
  book.send('pointerup', 540);
  book.wait(600);
  assert.strictEqual(book.isWorn(), true);
});

test('a cancelled drag comes back, and a still finger is a tap', (t) => {
  const book = dressing(t);
  book.send('pointerdown', 50);
  book.send('pointermove', 550);
  book.send('pointercancel', 550);
  book.wait(600);
  assert.strictEqual(book.isWorn(), false);
  assert.strictEqual(book.hat.dragged, null);
  book.send('pointerdown', 50);
  book.send('pointerup', 55);
  book.wait(600);
  assert.strictEqual(book.isWorn(), true);
});

test('between two close touch pads the nearer thing is tapped', (t) => {
  const book = open(t, page(2, 1));
  book.stage.get('duckling1').node.querySelector('.touch').box = { left: 0, top: 0, width: 56, height: 56 };
  book.stage.get('duckling2').node.querySelector('.touch').box = { left: 25, top: 0, width: 56, height: 56 };
  for (const id of ['duckling1', 'duckling2']) book.stage.get(id).art.box = { left: 0, top: 0, width: 35, height: 35 };
  assert.strictEqual(book.stage.nearest(28, 28).id, 'duckling1');
  assert.strictEqual(book.stage.nearest(45, 28).id, 'duckling2');
});
