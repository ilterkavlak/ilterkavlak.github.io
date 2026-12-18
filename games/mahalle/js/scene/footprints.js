// The solid part of a thing on the ground, for collisions: a box at its base, set back from the front line
// so a doorstep or walkway along the front stays clear.
(function (M) {
  'use strict';

  /** `new M.Footprint({width, depth, tall, setback, legs})`. */
  function Footprint(o) {
    /** Share of the drawing's width that is solid (a lamp's post, not its whole lamp head). */
    this.width = o.width;
    this.depth = o.depth;
    this.tall = o.tall;
    /** How far behind the drawing's base line the solid part starts. */
    this.setback = o.setback;
    /**
     * Stands on this many thin legs spread across its width (a lifeguard tower, a shelter's posts) instead of
     * one solid block; 0 is a block.
     */
    this.legs = o.legs || 0;
  }

  function f(width, depth, tall, setback, legs) {
    return new Footprint({ width: width, depth: depth, tall: tall, setback: setback, legs: legs });
  }

  Object.assign(M.ThingKind, {
    /** Buildings: solid, and entered through a door when one opens onto their front. */
    buildings: [
      'house', 'bakery', 'cafe', 'greengrocer', 'florist', 'pharmacy', 'school', 'library', 'postOffice', 'fireStation',
      'policeStation', 'hospital', 'garage', 'carWash', 'apartment', 'trainStation', 'siteCabin', 'beachHut', 'clockTower',
      'building'
    ],

    /** Its solid footprint, or null for things that are walked over, move, float, fly or are in the sky. */
    footprint: function (kind) {
      if (M.ThingKind.buildings.indexOf(kind) >= 0) return f(0.9, 30, 200, 14);
      switch (kind) {
        // An open canopy over the charging bay: only its middle is in the way.
        case 'chargingStation': return f(0.6, 30, 140, 14);
        case 'windmill': return f(0.4, 24, 110, 6);
        case 'lifeguardTower': return f(0.75, 4, 140, 4, 2);
        case 'busStop': return f(0.66, 4, 90, 6, 2);
        case 'mailbox': return f(0.25, 4, 42, 3);
        case 'tunnel': return f(0.9, 20, 100, 4);
        case 'lighthouse': return f(0.6, 30, 240, 4);
        case 'tree': return f(0.12, 8, 160, 2);
        case 'streetLamp': case 'trafficLight': return f(0.15, 5, 110, 3);
        case 'parasol': return f(0.06, 5, 110, 2);
        case 'bench': return f(0.9, 10, 18, 2);
        case 'trashBin': return f(0.5, 8, 32, 2);
        case 'fountain': return f(0.8, 14, 40, 4);
        case 'sandcastle': return f(0.8, 14, 30, 2);
        case 'iceCreamCart': case 'simitCart': return f(0.5, 12, 60, 4);
        case 'slide': return f(0.8, 10, 60, 2);
        case 'balloons': return f(0.15, 6, 100, 2);
        default: return null;
      }
    }
  });

  M.Footprint = Footprint;
})(globalThis.M);
