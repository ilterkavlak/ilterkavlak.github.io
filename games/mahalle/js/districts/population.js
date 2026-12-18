// Population.swift
(function (M) {
  'use strict';

  function repeating(role, count) {
    var roles = [];
    for (var i = 0; i < count; i++) roles.push(role);
    return roles;
  }

  /**
   * Everyone who lives in the town: a worker for every workplace the districts registered, then
   * families and neighbours, each with a home to go back to in the evening. Swimmers live in the beach
   * cabins, and some children walk hand in hand with a grown-up.
   */
  var Population = {
    residents: [].concat(
      repeating('child', 16), repeating('youngWoman', 7),
      repeating('youngMan', 7), repeating('grandma', 5),
      repeating('grandpa', 5), repeating('swimmer', 7),
      repeating('cyclist', 2), ['fisherman', 'fisherman', 'sailor']),
    /** The grown-ups who each walk with a child. */
    families: ['youngWoman', 'youngMan', 'grandma', 'youngWoman', 'grandpa', 'youngMan'],

    build: function (scene) {
      var town = scene.town;
      var allHomes = town.spots.filter(function (s) { return s.activity === 'home'; });
      var cabins = allHomes.filter(function (s) { return M.WorldLayout.isBeach(s.position); });
      var homes = allHomes.filter(function (s) { return !M.WorldLayout.isBeach(s.position); });
      if (homes.length === 0) return;
      var random = new M.SeededRandom(99);
      town.spots.forEach(function (workplace) {
        if (workplace.activity !== 'work') return;
        // Role names are PersonRole's raw values, so a plain sort matches Swift's `rawValue <`.
        var role = Array.from(workplace.options.roles).sort()[0];
        if (role === undefined) return;
        for (var i = 0; i < workplace.options.capacity; i++) {
          scene.addPerson(role, random.pick(homes), { workplace: workplace });
        }
      });
      Population.residents.forEach(function (role) {
        scene.addPerson(role, random.pick(role === 'swimmer' && cabins.length > 0 ? cabins : homes));
      });
      Population.families.forEach(function (role) {
        var home = random.pick(homes);
        var adult = scene.addPerson(role, home);
        town.pair(scene.addPerson('child', home), adult);
      });
    }
  };

  M.Population = Population;
})(globalThis.M);
