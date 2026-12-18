// Runs the game's classic scripts in this Node process, in the page's order, with no DOM: textures are
// size-only and nothing is drawn, so the town can be built and simulated in tests.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..', 'js');
const skip = new Set(['renderer.js']);

function load(options) {
  const upTo = (options && options.upTo) || null;
  globalThis.M = { files: {} };
  const groups = ['core', 'world', 'catalog', 'sim', 'art', 'scene', 'districts', 'audio', 'app'];
  for (const group of groups) {
    const manifest = path.join(root, group, 'files.js');
    if (!fs.existsSync(manifest)) continue;
    vm.runInThisContext(fs.readFileSync(manifest, 'utf8'), { filename: manifest });
  }
  for (const group of groups) {
    for (const file of globalThis.M.files[group] || []) {
      if (skip.has(file)) continue;
      const full = path.join(root, group, file);
      vm.runInThisContext(fs.readFileSync(full, 'utf8'), { filename: full });
    }
    if (group === upTo) break;
  }
  return globalThis.M;
}

module.exports = { load };
