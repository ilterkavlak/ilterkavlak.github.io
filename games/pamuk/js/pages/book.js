// The book: five stories of six pages. A page is
//   { place, rain?, title, tale: [line], ask, actors, open(stage)? }
// A line of the tale is { en, tr } to be read aloud. With `tap` (an actor's id, or several) it gets a number, and a
// tap on that actor makes it happen: `does(stage, actor, n)`, n being the how-manieth tap of this line. More:
//   times: how many taps of the same thing it takes (several actors take one tap each)
//   any: a tap on one of several actors is enough
//   needs: it cannot happen before the lines above it have; others may happen in any order
//   free: nothing waits for this one, and the story can go on without it
//   takes: milliseconds until it can be seen, for what comes next to wait for
//   words: what the taps say instead of the name; sound: a recording heard before it; move
// `ask` is two questions and something to do together.
(function (P) {
  'use strict';

  P.chapters = [];

  P.chapter = function (chapter) {
    P.chapters.push(chapter);
  };

  P.numbers = ['n1', 'n2', 'n3', 'n4'];

  /** An actor: its picture, its place in landscape and in portrait, and whatever else it needs. */
  P.actor = function (pic, at, portrait, more) {
    return Object.assign({ id: pic, pic: pic, at: at, p: portrait }, more);
  };

  /** Small things that only make the page prettier. */
  P.still = function (pic, at, portrait, options) {
    return P.actor(pic, at, portrait, { id: 'still-' + pic + '-' + at.join('-'), with: options, still: true });
  };

  /** A tap that opens and closes a thing. */
  P.toggleOpen = function (stage, actor) {
    actor.set({ open: !actor.options.open });
  };

  /** Everybody makes the same movement, one just after the other. */
  P.together = function (stage, ids, move) {
    ids.forEach(function (id, i) { stage.after(i * 70, function () { stage.get(id).act(move); }); });
  };
})(globalThis.P);
