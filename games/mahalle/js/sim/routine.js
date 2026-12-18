// Routine.swift.
(function (M) {
  'use strict';

  /** How people choose what to do next, by role, time of day and weather. */
  var Routine = {
    wakeHour: 7.0,
    bedHour: 21.0,

    isBedtime: function (hour) {
      return hour >= Routine.bedHour || hour < Routine.wakeHour;
    },

    /** How much a role likes an activity; 0 means never. */
    preference: function (role, activity) {
      if (activity === 'home' || activity === 'work' || activity === 'ride') return 0;
      if (role === 'child' && activity === 'play') return 6;
      if (role === 'child' && activity === 'swim') return 3;
      if (role === 'child' && activity === 'sunbathe') return 0;
      if (role === 'swimmer' && activity === 'swim') return 8;
      if (role === 'swimmer' && activity === 'sunbathe') return 3;
      if ((role === 'grandma' || role === 'grandpa') && activity === 'sit') return 6;
      if (role === 'fisherman' && activity === 'fish') return 8;
      if (role === 'cyclist' && activity === 'stroll') return 4;
      switch (activity) {
        case 'swim': return 0;
        case 'sunbathe': return 1.5;
        case 'buy': return 1.5;
        case 'play': return 0.3;
        case 'waitBus': return 1;
        case 'fish': return 0.3;
        default: return 2;
      }
    },

    /** Whether a role may use a spot at all: swimmers keep to the beach and the sea. */
    mayUse: function (role, spot) {
      if (!spot.allows(role)) return false;
      return role !== 'swimmer' || M.WorldLayout.isBeach(spot.position) || M.WorldLayout.isInSea(spot.position);
    },

    /** Walking pace of a role relative to an adult's. */
    paceFactor: function (role) {
      switch (role) {
        case 'child': return 0.9;
        case 'grandma': case 'grandpa': return 0.75;
        default: return 1;
      }
    },

    /** The spot to go to next, or the home spot when it is bedtime or raining hard. Nearby spots are
     *  much likelier than far ones, so trips stay short and each district keeps its own people.
     *  `occupancy` maps spot ids to how many use them (a Map or a plain object). */
    nextSpot: function (person, hour, raining, spots, occupancy, random) {
      if (Routine.isBedtime(hour)) return person.home;
      var work = person.workplace;
      if (work && work.isOpen(hour) && !(raining && work.isOutdoors)) return work;
      if (raining && random.chance(0.6)) return person.home;
      var choices = [];
      var total = 0;
      for (var i = 0; i < spots.length; i++) {
        var spot = spots[i];
        if (spot.id === person.lastSpotID || !spot.isOpen(hour) || !Routine.mayUse(person.role, spot) ||
          occupied(occupancy, spot.id) >= spot.capacity || (raining && spot.isOutdoors)) continue;
        var weight = Routine.preference(person.role, spot.activity);
        var far = M.distance(person.position, spot.position) / 700;
        if (weight > 0) {
          var w = weight / (1 + far * far);
          choices.push({ spot: spot, weight: w });
          total += w;
        }
      }
      if (choices.length === 0) return person.home;
      var roll = random.double(0, total);
      for (var j = 0; j < choices.length; j++) {
        roll -= choices[j].weight;
        if (roll < 0) return choices[j].spot;
      }
      return choices[choices.length - 1].spot;
    },

    /** Seconds to spend at a spot. */
    duration: function (activity, random) {
      switch (activity) {
        case 'home': return random.double(60, 150);
        case 'work': return random.double(90, 180);
        case 'swim': case 'sunbathe': case 'play': case 'fish': return random.double(45, 100);
        case 'shop': return random.double(15, 30);
        case 'buy': return random.double(8, 14);
        default: return random.double(30, 70);
      }
    }
  };

  function occupied(occupancy, id) {
    var n = occupancy instanceof Map ? occupancy.get(id) : occupancy[id];
    return n != null ? n : 0;
  }

  M.Routine = Routine;
})(globalThis.M);
