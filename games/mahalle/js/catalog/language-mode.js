// Which languages names are spoken in (Speaker.swift's LanguageMode), as the language button cycles them.
(function (M) {
  'use strict';

  var LanguageMode = {
    allCases: ['turkishThenEnglish', 'turkish', 'english', 'off'],

    /** The clip folders a mode speaks, in order. */
    languages: function (mode) {
      switch (mode) {
        case 'turkishThenEnglish': return ['tr', 'en'];
        case 'turkish': return ['tr'];
        case 'english': return ['en'];
        default: return [];
      }
    },

    /** TR+EN → TR → EN → off → TR+EN. */
    next: function (mode) {
      var all = LanguageMode.allCases;
      return all[(all.indexOf(mode) + 1) % all.length];
    },

    /** The language button's label. */
    label: function (mode) {
      switch (mode) {
        case 'turkishThenEnglish': return 'TR+EN';
        case 'turkish': return 'TR';
        case 'english': return 'EN';
        default: return '—';
      }
    }
  };

  M.LanguageMode = LanguageMode;
})(globalThis.M);
