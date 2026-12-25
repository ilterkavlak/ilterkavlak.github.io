// The book: five chapters of five pages. A page is
//   { place, goal, actors, note: { en, tr }, open(stage)?, finish(stage)? }
// `goal` is how many different steps finish the page. A note is [title, what happens, question × 4, to do together].
(function (P) {
  'use strict';

  P.chapters = [];

  P.chapter = function (chapter) {
    P.chapters.push(chapter);
  };

  /** Says how many of something there are so far: one, two, three… */
  P.count = function (stage, id) {
    stage.step(id);
    stage.then('n' + Math.min(6, stage.done.length));
  };

  /** What most pages end with: Pamuk jumps for joy. */
  P.cheer = function (stage) {
    stage.get('pamuk').act('jump');
    stage.play('giggle');
  };

  /** A tap that opens and closes a thing. */
  P.toggleOpen = function (stage, actor) {
    actor.set({ open: !actor.options.open });
  };

  /** Small things that only make the page prettier. */
  P.still = function (pic, at, portrait, options) {
    return { id: 'still-' + pic + '-' + at.join('-'), pic: pic, at: at, p: portrait, with: options, still: true };
  };
})(globalThis.P);
