'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const M = load({ upTo: 'catalog' });

for (const kind of M.ThingKind.allCases) {
  test(`thing ${kind} has both names`, () => {
    const name = M.ThingKind.name(kind);
    assert.ok(name.tr.length > 0);
    assert.ok(name.en.length > 0);
    assert.strictEqual(name.key, kind);
  });
}

for (const role of M.PersonRole.allCases) {
  test(`role ${role} has both names`, () => {
    const name = M.PersonRole.name(role);
    assert.ok(name.tr.length > 0);
    assert.ok(name.en.length > 0);
    assert.strictEqual(name.key, `role-${role}`);
  });
}

test('English thing names are unique', () => {
  const names = M.ThingKind.allCases.map((kind) => M.ThingKind.name(kind).en);
  assert.strictEqual(new Set(names).size, names.length);
});

test('a name is the same object every time', () => {
  assert.strictEqual(M.ThingKind.name('duck'), M.ThingKind.name('duck'));
  assert.strictEqual(M.PersonRole.name('baker'), M.PersonRole.name('baker'));
});
