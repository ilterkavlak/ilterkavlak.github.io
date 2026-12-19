// A window whose animation frames are fired by hand, as a display refreshing `hz` times a second would, from
// 1 s on. Timestamps are rounded to 0.1 ms, as browsers report them.
'use strict';

function frameClock(hz) {
  const win = { pending: null, frames: 0 };
  win.requestAnimationFrame = (fn) => { win.pending = fn; return 1; };
  win.cancelAnimationFrame = () => { win.pending = null; };
  win.advance = (seconds) => {
    for (let i = 0, n = Math.round(seconds * hz); i < n; i++) {
      win.frames += 1;
      const fn = win.pending;
      win.pending = null;
      if (fn) fn(Math.round((1000 + win.frames * 1000 / hz) * 10) / 10);
    }
  };
  return win;
}

module.exports = { frameClock };
