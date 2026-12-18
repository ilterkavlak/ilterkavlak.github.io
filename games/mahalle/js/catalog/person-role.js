// PersonRole.swift.
(function (M) {
  'use strict';

  var names = {
    child: ["Çocuk", "Child"],
    youngWoman: ["Abla", "Big sister"],
    youngMan: ["Abi", "Big brother"],
    grandma: ["Nine", "Grandma"],
    grandpa: ["Dede", "Grandpa"],
    baker: ["Fırıncı", "Baker"],
    fisherman: ["Balıkçı", "Fisherman"],
    firefighter: ["İtfaiyeci", "Firefighter"],
    policeOfficer: ["Polis", "Police officer"],
    doctor: ["Doktor", "Doctor"],
    nurse: ["Hemşire", "Nurse"],
    builder: ["İnşaat işçisi", "Builder"],
    postman: ["Postacı", "Postman"],
    teacher: ["Öğretmen", "Teacher"],
    lifeguard: ["Cankurtaran", "Lifeguard"],
    swimmer: ["Yüzücü", "Swimmer"],
    cyclist: ["Bisikletçi", "Cyclist"],
    iceCreamSeller: ["Dondurmacı", "Ice cream seller"],
    simitSeller: ["Simitçi", "Simit seller"],
    balloonSeller: ["Baloncu", "Balloon seller"],
    mechanic: ["Tamirci", "Mechanic"],
    gardener: ["Bahçıvan", "Gardener"],
    driver: ["Şoför", "Driver"],
    farmer: ["Çiftçi", "Farmer"],
    waiter: ["Garson", "Waiter"],
    florist: ["Çiçekçi", "Florist"],
    greengrocer: ["Manav", "Greengrocer"],
    librarian: ["Kütüphaneci", "Librarian"],
    pharmacist: ["Eczacı", "Pharmacist"],
    sailor: ["Denizci", "Sailor"]
  };
  var cache = {};

  /** Who a person is. Tapping a person says their role, so a child learns the words for the people
   *  of the neighbourhood. */
  M.PersonRole = {
    allCases: [
      'child', 'youngWoman', 'youngMan', 'grandma', 'grandpa', 'baker', 'fisherman', 'firefighter', 'policeOfficer',
      'doctor', 'nurse', 'builder', 'postman', 'teacher', 'lifeguard', 'swimmer', 'cyclist', 'iceCreamSeller',
      'simitSeller', 'balloonSeller', 'mechanic', 'gardener', 'driver', 'farmer', 'waiter', 'florist', 'greengrocer',
      'librarian', 'pharmacist', 'sailor'
    ],

    /** `role.name`: the same object every time for a role; its clips are keyed `role-<role>`. */
    name: function (role) {
      var cached = cache[role];
      if (cached) return cached;
      var pair = names[role];
      if (!pair) throw new Error('Mahalle: no PersonRole ' + role);
      return (cache[role] = new M.Name(pair[0], pair[1], 'role-' + role));
    },

    /** Children are drawn smaller and play instead of working. */
    isChild: function (role) { return role === 'child'; }
  };
})(globalThis.M);
