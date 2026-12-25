'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { load, root } = require('./load');
const { M, P } = load();

const pages = P.chapters.flatMap((chapter, c) => chapter.pages.map((page, p) => ({ page, at: `${c + 1}.${p + 1}` })));
const idOf = (spec) => spec.id || spec.pic;
const source = fs.readdirSync(path.join(root, 'js/pages')).map((file) => fs.readFileSync(path.join(root, 'js/pages', file), 'utf8')).join('\n');

function hasClips(id) {
  const name = P.nameOf(id);
  for (const language of ['tr', 'en']) {
    const file = path.join(root, name.base, language, name.key + '.m4a');
    assert.ok(fs.existsSync(file) && fs.statSync(file).size > 1000, `${id}: no ${language} clip at ${file}`);
  }
}

test('five chapters of five pages', () => {
  assert.deepStrictEqual(P.chapters.map((chapter) => chapter.pages.length), [5, 5, 5, 5, 5]);
});

test('every page has a goal, at least eight things to tap and a full note in both languages', () => {
  for (const { page, at } of pages) {
    const tappable = page.actors.filter((spec) => !spec.still);
    assert.ok(tappable.length >= 8, `${at} has ${tappable.length} things to tap`);
    assert.ok(page.goal >= 3 && page.goal <= tappable.length, `${at} goal`);
    assert.ok(P.scenery[page.place], `${at} place ${page.place}`);
    for (const language of ['en', 'tr']) {
      assert.strictEqual(page.note[language].length, 7, `${at} ${language} note`);
      assert.ok(page.note[language].every((text) => text.trim()), `${at} ${language} note has an empty part`);
    }
  }
});

test('every actor can be drawn, named, heard and placed', () => {
  for (const { page, at } of pages) {
    const ids = page.actors.map(idOf);
    assert.strictEqual(new Set(ids).size, ids.length, `${at} has two actors with one id`);
    for (const spec of page.actors) {
      const what = `${at} ${idOf(spec)}`;
      assert.ok(P.pictures[spec.pic], `${what}: no picture`);
      assert.doesNotMatch(P.svg(spec.pic, spec.with), /NaN|undefined|null/, what);
      for (const other of [spec.on, spec.give]) if (other) assert.ok(ids.includes(other), `${what}: no ${other} on the page`);
      for (const [x, y, width] of [spec.at, spec.p || spec.at]) {
        assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 110 && width > 0, `${what} at ${x},${y}`);
      }
      if (spec.still) continue;
      hasClips(spec.name || idOf(spec));
      if (spec.says) hasClips(spec.says);
      assert.ok(!spec.move || P.moves[spec.move], `${what}: no move ${spec.move}`);
      assert.ok(!spec.sound || M.SoundEffect.allCases.includes(spec.sound), `${what}: no sound ${spec.sound}`);
      assert.ok(!spec.bits || P.pictures[spec.bits], `${what}: no picture ${spec.bits}`);
    }
  }
});

test('sounds, moves, pictures and names written in the pages exist', () => {
  const all = (pattern) => [...source.matchAll(pattern)].map((match) => match[1]);
  for (const effect of all(/\.play\('(\w+)'\)/g)) assert.ok(M.SoundEffect.allCases.includes(effect), effect);
  for (const move of all(/\.(?:act|show)\('(\w+)'/g)) assert.ok(P.moves[move], move);
  for (const pic of all(/\.(?:burst|become)\('(\w+)'/g)) assert.ok(P.pictures[pic], pic);
  for (const id of all(/\.(?:say|then|rename)\('(\w+)'\)/g)) hasClips(id);
  for (let n = 1; n <= 6; n++) hasClips('n' + n);
});

test('every recorded word has both clips, and there is no clip without a word', () => {
  Object.keys(P.words).forEach(hasClips);
  for (const language of ['tr', 'en']) {
    const files = fs.readdirSync(path.join(root, 'sounds', language)).map((file) => file.replace('.m4a', '')).sort();
    assert.deepStrictEqual(files, Object.keys(P.words).sort());
  }
});
