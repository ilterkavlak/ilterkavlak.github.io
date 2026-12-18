// SeededRandom: SplitMix64, with Swift's ways of turning it into numbers, so the town is reproducible.
(function (M) {
  'use strict';
  var MASK = (1n << 64n) - 1n;

  function SeededRandom(seed) {
    this.state = BigInt.asUintN(64, BigInt(seed));
  }
  SeededRandom.prototype = {
    next: function () {
      this.state = (this.state + 0x9E3779B97F4A7C15n) & MASK;
      var z = this.state;
      z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
      z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
      return z ^ (z >> 31n);
    },
    /** Double.random(in: lo..<hi) (also used for closed ranges). */
    double: function (lo, hi) {
      if (lo === undefined) { lo = 0; hi = 1; }
      var unit = Number(this.next() >> 11n) * Math.pow(2, -53);
      return lo + (hi - lo) * unit;
    },
    /** Int.random(in: 0..<bound): Lemire's multiply-high with rejection, as Swift does. */
    below: function (bound) {
      if (bound <= 0) throw new Error('random bound must be positive');
      var b = BigInt(bound);
      var m = this.next() * b;
      var low = m & MASK;
      if (low < b) {
        var t = ((MASK + 1n) - b) % b;
        while (low < t) {
          m = this.next() * b;
          low = m & MASK;
        }
      }
      return Number(m >> 64n);
    },
    /** Int.random(in: lo..<hi). */
    int: function (lo, hi) { return lo + this.below(hi - lo); },
    /** Int.random(in: lo...hi). */
    intIn: function (lo, hi) { return lo + this.below(hi - lo + 1); },
    chance: function (probability) { return this.double(0, 1) < probability; },
    pick: function (items) { return items[this.below(items.length)]; },
    /** Array.randomElement(using:): undefined when empty. */
    randomElement: function (items) { return items.length ? items[this.below(items.length)] : undefined; },
    /** Bool.random(using:). */
    bool: function () { return ((this.next() >> 17n) & 1n) === 0n; },
    /** Array.shuffled(using:), Swift's order of swaps. */
    shuffled: function (items) {
      var a = items.slice();
      var amount = a.length, i = 0;
      while (amount > 1) {
        var r = this.below(amount);
        amount -= 1;
        var t = a[i]; a[i] = a[i + r]; a[i + r] = t;
        i += 1;
      }
      return a;
    }
  };
  M.SeededRandom = SeededRandom;
})(globalThis.M);
