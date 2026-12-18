// Maps physical keys (KeyboardEvent.code, so every keyboard layout splits the same way) to a part of the view,
// as Splash does: the keyboard's left and right halves pick the side of the screen, its rows pick the height
// (number row = sky), and the key's column picks which thing (Input/KeyMap.swift, toddler keys only).
(function (M) {
  'use strict';

  function Slot(row, side, column) {
    this.row = row;
    this.side = side;
    this.column = column;
  }

  var layout = [
    [['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
     ['Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal']],
    [['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT'],
     ['KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash']],
    [['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG'],
     ['KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote']],
    [['IntlBackslash', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB'],
     ['KeyN', 'KeyM', 'Comma', 'Period', 'Slash']]
  ];

  var slots = {};
  layout.forEach(function (halves, row) {
    halves.forEach(function (codes, side) {
      codes.forEach(function (code, column) { slots[code] = new Slot(row, side, column); });
    });
  });

  var KeyMap = {
    Slot: Slot,
    layout: layout,
    rows: 4,
    spaceKey: 'Space',
    escapeKey: 'Escape',
    arrowLeft: 'ArrowLeft',
    arrowRight: 'ArrowRight',
    arrowDown: 'ArrowDown',
    arrowUp: 'ArrowUp',

    /** slot(forKeyCode:): the slot of a KeyboardEvent.code, or null. */
    slot: function (code) {
      return Object.prototype.hasOwnProperty.call(slots, code) ? slots[code] : null;
    },

    /** The part of `viewport` a slot points at. */
    zone: function (slot, viewport) {
      var width = viewport.width / 2;
      var height = viewport.height / KeyMap.rows;
      return M.rect(viewport.minX + slot.side * width, viewport.maxY - (slot.row + 1) * height, width, height);
    },

    /**
     * Index of the candidate a key starts: its column picks among the things in its zone, sorted left to right;
     * an empty zone falls back to everything in view, and an empty view to nothing (null).
     */
    pick: function (slot, positions, viewport) {
      var zone = KeyMap.zone(slot, viewport);
      var indices = positions.map(function (_, i) { return i; });
      var pool = indices.filter(function (i) { return zone.contains(positions[i]); });
      if (pool.length === 0) pool = indices.filter(function (i) { return viewport.contains(positions[i]); });
      if (pool.length === 0) return null;
      pool.sort(function (a, b) {
        var pa = positions[a], pb = positions[b];
        return pa.x !== pb.x ? pa.x - pb.x : pa.y - pb.y;
      });
      return pool[slot.column % pool.length];
    }
  };

  M.KeyMap = KeyMap;
})(globalThis.M);
