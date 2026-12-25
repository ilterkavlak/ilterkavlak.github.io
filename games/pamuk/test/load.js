'use strict';
// Loads the book's scripts in index.html's order, without the app's page (no document here).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((match) => path.join(root, match[1].split('?')[0]));

function load() {
  for (const file of scripts) vm.runInThisContext(fs.readFileSync(file, 'utf8'), { filename: file });
  return { M: globalThis.M, P: globalThis.P };
}

module.exports = { load, root, scripts };
