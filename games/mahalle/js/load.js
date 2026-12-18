// Loads every script in order as classic scripts (ES modules do not load over file://). Each group's
// files.js lists its files in load order: M.files.<group> = ['a.js', …].
(function () {
  'use strict';
  var groups = ['core', 'world', 'catalog', 'sim', 'art', 'scene', 'districts', 'audio', 'app'];
  var base = document.currentScript.src.replace(/load\.js(\?.*)?$/, '');
  var M = window.M || (window.M = {});
  M.files = M.files || {};
  M.groups = groups;

  function add(src, done) {
    var s = document.createElement('script');
    s.src = src;
    s.async = false;
    if (done) s.onload = done;
    s.onerror = function () {
      console.error('Mahalle: could not load ' + src);
      if (done) done();
    };
    document.head.appendChild(s);
  }

  var pending = groups.length;
  groups.forEach(function (group) {
    add(base + group + '/files.js', function () {
      pending -= 1;
      if (pending > 0) return;
      groups.forEach(function (g) {
        (M.files[g] || []).forEach(function (file) { add(base + g + '/' + file); });
      });
    });
  });
})();
