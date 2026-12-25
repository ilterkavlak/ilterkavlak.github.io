'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { load, root } = require('./load');
const { P } = load();

const pages = P.chapters.flatMap((chapter, c) => chapter.pages.map((page, p) => ({ page, at: `${c + 1}.${p + 1}` })));
const idOf = (spec) => spec.id || spec.pic;
const source = fs.readdirSync(path.join(root, 'js/pages')).map((file) => fs.readFileSync(path.join(root, 'js/pages', file), 'utf8')).join('\n');
const clip = (...parts) => {
  const file = path.join(root, ...parts);
  return fs.existsSync(file) && fs.statSync(file).size > 1000;
};
const recordings = fs.readdirSync(path.join(root, 'sounds/real')).map((file) => file.replace('.m4a', ''));

function hasClips(id) {
  const name = P.nameOf(id);
  for (const language of ['tr', 'en']) assert.ok(clip(name.base, language, name.key + '.m4a'), `${id}: no ${language} clip`);
}

test('five stories of six pages', () => {
  assert.deepStrictEqual(P.chapters.map((chapter) => chapter.pages.length), [6, 6, 6, 6, 6]);
});

test('every page has a short text, two questions and something to do, in both languages', () => {
  for (const { page, at } of pages) {
    assert.ok(P.scenery[page.place], `${at} place ${page.place}`);
    for (const language of ['en', 'tr']) {
      const words = page.tale.map((line) => line[language]).join(' ').split(/\s+/).length;
      assert.ok(words >= 10 && words <= 48, `${at} ${language}: ${words} words`);
      assert.ok(page.title[language], `${at} title`);
      assert.strictEqual(page.ask[language].length, 3, `${at} ${language} questions`);
      assert.ok(page.tale.every((line) => line[language].trim()), `${at} ${language} has an empty line`);
    }
  }
});

test('a line of the text points at things that are on the page', () => {
  for (const { page, at } of pages) {
    const tappable = page.actors.filter((spec) => !spec.still).map(idOf);
    assert.ok(page.tale.some((line) => line.tap), `${at} has nothing to do`);
    for (const line of page.tale) for (const id of [].concat(line.tap || [])) assert.ok(tappable.includes(id), `${at}: no ${id}`);
  }
});

test('every actor can be drawn, named and placed', () => {
  for (const { page, at } of pages) {
    const ids = page.actors.map(idOf);
    assert.strictEqual(new Set(ids).size, ids.length, `${at} has two actors with one id`);
    for (const spec of page.actors) {
      const what = `${at} ${idOf(spec)}`;
      assert.ok(P.pictures[spec.pic], `${what}: no picture`);
      assert.doesNotMatch(P.svg(spec.pic, spec.with), /NaN|undefined|null/, what);
      for (const other of [spec.on, spec.give]) if (other) assert.ok(ids.includes(other), `${what}: no ${other} on the page`);
      for (const [x, y, width] of [spec.at, spec.p || spec.at]) assert.ok(x >= 0 && x <= 100 && y >= 0 && width > 0, `${what} at ${x},${y}`);
      if (spec.still) continue;
      hasClips(spec.name || idOf(spec));
      assert.ok(!spec.move || P.moves[spec.move], `${what}: no move ${spec.move}`);
    }
  }
});

test('sounds, moves, pictures and names written in the pages exist', () => {
  const all = (pattern) => [...source.matchAll(pattern)].map((match) => match[1]);
  for (const move of [...all(/\.(?:act|show)\('(\w+)'/g), ...all(/together\([^;]*'(\w+)'\)/g), ...all(/move: '(\w+)'/g)]) assert.ok(P.moves[move], move);
  for (const pic of all(/\.(?:burst|become)\('(\w+)'/g)) assert.ok(P.pictures[pic], pic);
  for (const id of all(/\.rename\('(\w+)'\)/g)) hasClips(id);
  for (const { page } of pages) for (const line of page.tale) (line.words || []).forEach(hasClips);
});

test('every word has both clips, and there is no clip without a word', () => {
  Object.keys(P.words).forEach(hasClips);
  for (const language of ['tr', 'en']) {
    const files = fs.readdirSync(path.join(root, 'sounds', language)).map((file) => file.replace('.m4a', '')).sort();
    assert.deepStrictEqual(files, Object.keys(P.words).sort());
  }
});

test('every real sound the book asks for was recorded, is credited, and none is left over', () => {
  const asked = new Set(Object.values(P.sounds));
  for (const { page } of pages) for (const line of page.tale) if (line.sound) asked.add(line.sound);
  assert.deepStrictEqual([...asked].sort(), recordings.slice().sort());
  const credits = fs.readFileSync(path.join(root, 'sounds/credits.html'), 'utf8');
  const makeSounds = fs.readFileSync(path.join(root, 'tools/make-sounds.py'), 'utf8');
  for (const key of recordings) {
    assert.ok(clip('sounds/real', key + '.m4a'), `${key} is empty`);
    const [, what, title] = makeSounds.match(new RegExp(`\\('${key}', '([^']+)', '([^']+)'`));
    const credit = credits.split('\n').find((line) => line.includes(`<li>${what}: `)) || '';
    assert.ok(credit.includes(`File:${encodeURIComponent(title.replace(/ /g, '_')).replace(/[()]/g, (c) => (c === '(' ? '%28' : '%29'))}">${title}</a>`), `${key} is not credited`);
  }
});
