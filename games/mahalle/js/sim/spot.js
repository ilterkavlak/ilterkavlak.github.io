// Spot.swift: Activity, Pose, CarriedItem and Spot (toddler mode: the townspeople's poses and items only).
(function (M) {
  'use strict';

  /** What a person does at a spot. `'ride'`: on the bus, between boarding and getting off. */
  M.Activity = {
    allCases: ['stroll', 'sit', 'swim', 'sunbathe', 'play', 'shop', 'chat', 'fish', 'work', 'waitBus', 'home', 'buy',
      'ride'],

    /** Where the person is while doing it: indoors means hidden from view. */
    isIndoors: function (activity) { return activity === 'shop' || activity === 'home' || activity === 'ride'; },

    pose: function (activity) {
      switch (activity) {
        case 'sit': return 'sit';
        case 'swim': return 'swim';
        case 'sunbathe': return 'lie';
        case 'play': return 'play';
        case 'shop': case 'home': case 'ride': return 'hidden';
        default: return 'stand';
      }
    }
  };

  /** How a person is drawn. `'hug'`, `'highFive'`, `'salute'` answer someone; `'reach'` holds an arm out. */
  M.Pose = {
    allCases: ['walk', 'stand', 'sit', 'swim', 'lie', 'play', 'wave', 'talk', 'hidden', 'reach', 'hug', 'highFive',
      'salute'],

    /** Drawn in the water among the boats. */
    isInWater: function (pose) { return pose === 'swim'; }
  };

  /** Something a person carries away from a stall. */
  M.CarriedItem = {
    allCases: ['iceCream', 'simit', 'balloon']
  };

  /** Who may use a spot, when, and how many at once. `new M.Spot.Options({ capacity, opens, closes, roles, facing,
   *  item, indoorDepth })`; `roles` may be an array or a Set. */
  function Options(options) {
    var o = options || {};
    this.capacity = o.capacity != null ? o.capacity : 1;
    /** Hours of the day (0–24) when the spot is used; wraps past midnight when `opens` > `closes`. */
    this.opens = o.opens != null ? o.opens : 7;
    this.closes = o.closes != null ? o.closes : 20;
    /** Roles that may use it; empty means everyone. */
    this.roles = new Set(o.roles || []);
    /** Facing direction while there: 1 right, -1 left. */
    this.facing = o.facing != null ? o.facing : 1;
    /** What a buyer carries away from a stall. */
    this.item = o.item != null ? o.item : null;
    /** For a home or shop: how far behind its door the building hides someone who has gone in. */
    this.indoorDepth = o.indoorDepth != null ? o.indoorDepth : 40;
  }

  /** A place people go to: a bench, a swing, a shop door, a home. `new M.Spot(id, position, activity, options?)`. */
  function Spot(id, position, activity, options) {
    this.id = id;
    this.position = M.pt(position.x, position.y);
    this.activity = activity;
    this.options = options || new Options();
  }

  Spot.prototype = {
    get capacity() { return this.options.capacity; },
    get facing() { return this.options.facing; },

    isOpen: function (hour) {
      var opens = this.options.opens, closes = this.options.closes;
      return opens <= closes ? hour >= opens && hour < closes : hour >= opens || hour < closes;
    },

    allows: function (role) {
      return this.options.roles.size === 0 || this.options.roles.has(role);
    },

    get isOutdoors() { return !M.Activity.isIndoors(this.activity); }
  };

  Spot.Options = Options;
  M.Spot = Spot;
})(globalThis.M);
