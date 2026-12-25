// The backgrounds: one stretched picture per place, 1000 × 1000, behind everything on the page.
(function (P) {
  'use strict';
  var p = P.pen;

  function sky(top, bottom) { return p.rect(0, 0, 1000, 1000, 0, p.down(top, bottom)); }
  function hills(y, a, b, c) {
    return p.path('M0 ' + (y + 40) + ' Q180 ' + (y - 90) + ' 400 ' + (y + 20) + ' T1000 ' + (y - 30) + ' V1000 H0z', p.down(a[0], a[1])) +
      p.path('M0 ' + (y + 70) + ' Q260 ' + (y + 10) + ' 520 ' + (y + 80) + ' T1000 ' + (y + 50) + ' V1000 H0z', p.down(b[0], b[1])) +
      (c ? p.path('M0 ' + (y + 190) + ' Q300 ' + (y + 130) + ' 620 ' + (y + 190) + ' T1000 ' + (y + 170) + ' V1000 H0z', p.down(c[0], c[1])) : '');
  }
  /** Far, round trees along a ridge, for depth. */
  function copse(y, xs, light, dark) {
    return xs.map(function (x, i) {
      var r = 26 + i % 3 * 9;
      return p.rect(x - 4, y, 8, 44, 3, dark) + p.ellipse(x, y - r * 0.5, r * 0.8, r * 1.25, p.down(light, dark));
    }).join('');
  }
  /** Little flowers and tufts in the grass. */
  function sprinkle(spots) {
    return spots.map(function (s, i) {
      var c = ['#ffffff', '#ffd860', '#ff9fc0', '#c9b2ff'][i % 4];
      return i % 3 === 2 ? p.line('M' + (s[0] - 9) + ' ' + s[1] + ' q2 -18 -2 -26 M' + s[0] + ' ' + s[1] + ' v-32 M' + (s[0] + 9) + ' ' + s[1] + ' q-2 -18 4 -26', '#4a9d3c', 4, 'opacity="0.55"') :
        p.ring(5, s[0], s[1], p.ellipse(s[0], s[1] - 9, 4.5, 8, c)) + p.circle(s[0], s[1], 4.5, '#f3a81f');
    }).join('');
  }
  var meadowSpots = [[60, 820], [170, 930], [260, 780], [420, 900], [560, 800], [690, 950], [760, 790], [880, 900], [950, 810]];
  function room(wall, stripe, floor, line) {
    var s = p.rect(0, 0, 1000, 1000, 0, p.down(wall[0], wall[1]));
    for (var x = 20; x < 1000; x += 100) s += p.rect(x, 0, 42, 640, 0, stripe, 'opacity="0.4"');
    s += p.rect(0, 640, 1000, 360, 0, p.down(floor[0], floor[1])) + p.rect(0, 622, 1000, 20, 0, '#fffaf2') + p.rect(0, 640, 1000, 7, 0, '#33263b', 'opacity="0.1"');
    [700, 775, 870].forEach(function (y) { s += p.rect(0, y, 1000, 3, 0, line, 'opacity="0.35"'); });
    return s;
  }

  P.scenerySvg = function (place) {
    return '<svg class="scenery" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">' + P.scenery[place]() + '</svg>';
  };

  P.scenery = {
    bedroom: function () { return room(['#ffe9d2', '#ffd9c4'], '#fff4e6', ['#e3b27f', '#c98f5c'], '#8a5630'); },
    bathroom: function () {
      var s = p.rect(0, 0, 1000, 1000, 0, p.down('#d4f2f4', '#b9e3ea'));
      for (var y = 60; y < 640; y += 116) s += p.rect(0, y, 1000, 3, 0, '#fff', 'opacity="0.7"');
      for (var x = 60; x < 1000; x += 110) s += p.rect(x, 0, 2, 640, 0, '#fff', 'opacity="0.7"');
      return s + p.rect(0, 640, 1000, 360, 0, p.down('#8fc9d6', '#6fb0c2')) + p.rect(0, 624, 1000, 18, 0, '#ffffff') + p.path('M0 640 L-200 1000 M200 640 L80 1000 M400 640 L360 1000 M600 640 L640 1000 M800 640 L920 1000', 'none', 'stroke="#fff" stroke-width="3" opacity="0.4"') + p.rect(0, 760, 1000, 3, 0, '#fff', 'opacity="0.4"');
    },
    dressing: function () { return room(['#dfe7ff', '#cdd8fb'], '#eef2ff', ['#dcae80', '#c08a59'], '#8a5630'); },
    kitchen: function () { return room(['#fff2c4', '#ffe4a0'], '#fff9df', ['#d8a878', '#b98154'], '#8a5630'); },
    meadow: function () { return sky('#7ccff5', '#e4f7ff') + hills(470, ['#b9e59a', '#9dd67c'], ['#9ddb75', '#74c056'], ['#84cc5e', '#57a845']) + copse(452, [70, 140, 560, 650, 900], '#a5dc7e', '#63b152') + sprinkle(meadowSpots); },
    garden: function () { return sky('#8bd6f7', '#fdf6dc') + hills(430, ['#c3e8a4', '#a4d884'], ['#a5de7c', '#7cc45c'], ['#8fd267', '#5fae48']) + copse(412, [330, 400, 610, 690], '#a9dc84', '#6cb558') + p.path('M0 730 Q300 670 640 720 T1000 710 V1000 H0z', p.down('#a87048', '#7b4f30')) + p.path('M0 800 Q300 750 640 796 T1000 786 M0 860 Q300 810 660 856 T1000 850 M0 930 Q320 880 660 916 T1000 910', 'none', 'stroke="#5f3a22" stroke-width="7" opacity="0.3"'); },
    underground: function () {
      var s = sky('#8bd6f7', '#e9f8ff') + p.path('M0 250 Q240 220 500 250 T1000 240 V1000 H0z', p.down('#8a5836', '#4e301e')) + p.path('M0 250 Q240 220 500 250 T1000 240 V286 Q740 316 500 290 T0 296z', p.down('#8fd267', '#5fae48')) +
        p.path('M0 520 Q300 480 560 540 T1000 510 V1000 H0z', '#3c2417', 'opacity="0.35"') + p.path('M0 760 Q300 720 600 780 T1000 750 V1000 H0z', '#2c190f', 'opacity="0.4"');
      [[90, 420], [210, 700], [340, 600], [700, 460], [860, 640], [620, 880], [130, 900], [930, 380], [470, 940]].forEach(function (d, i) { s += p.ellipse(d[0], d[1], 16 + i % 3 * 7, 11 + i % 2 * 6, '#c79a72', 'opacity="0.35"'); });
      return s;
    },
    farm: function () { return sky('#8bd6f7', '#fff6dc') + hills(400, ['#cdeaa6', '#b3dc88'], ['#f0dd8c', '#dcc264'], ['#a5da6e', '#66b14c']) + copse(382, [60, 120, 640, 720, 940], '#a9d47c', '#6fae58') + sprinkle(meadowSpots); },
    nightWindow: function () {
      var s = sky('#2f3873', '#7d7fc0');
      [[120, 120], [260, 330], [330, 90], [480, 180], [620, 110], [900, 150], [880, 380], [180, 440], [560, 360], [700, 460]].forEach(function (d, i) { s += p.circle(d[0], d[1], 3 + i % 3 * 1.5, '#fff7d0', 'opacity="0.8"'); });
      s += hills(560, ['#5a6aa0', '#4b5a90'], ['#46608a', '#3a5478']) + copse(596, [150, 235, 690, 870, 930], '#4f6a94', '#38507a');
      // The window's frame and the sill, seen from the dark room.
      return s + p.path('M0 0 H1000 V1000 H0z M50 46 V800 H950 V46z', p.down('#5d64a6', '#474d8c'), 'fill-rule="evenodd"') + p.path('M50 46 H950 V800 H50z', 'none', 'stroke="#f4e6d2" stroke-width="22"') +
        p.path('M50 30 H190 Q180 330 62 560 H50z M950 30 H810 Q820 330 938 560 H950z', p.down('#ff9fb0', '#c95f86')) + p.rect(10, 792, 980, 44, 14, p.down('#fff4e2', '#d8c2a4')) + p.rect(0, 836, 1000, 164, 0, p.down('#41477f', '#353a6c'));
    },
    pond: function () { return sky('#8bd6f7', '#e9f8ff') + hills(330, ['#b9e59a', '#9dd67c'], ['#9ddb75', '#74c056']) + p.path('M0 560 Q240 500 520 530 T1000 520 V900 Q700 960 460 930 T0 910z', p.down('#8fd6f5', '#3f98d8')) + p.path('M0 560 Q240 500 520 530 T1000 520', 'none', 'stroke="#f0dfae" stroke-width="16"') +
        p.path('M100 640 q60 -14 120 0 M420 610 q70 -14 140 0 M720 680 q60 -14 120 0 M240 790 q70 -14 140 0 M600 830 q60 -14 120 0', 'none', 'stroke="#fff" stroke-width="6" opacity="0.5" stroke-linecap="round"') + p.path('M0 910 Q240 860 460 930 T1000 890 V1000 H0z', p.down('#8fd267', '#5fae48')); },
    windy: function () { return sky('#9fc3dc', '#dfe9ea') + hills(470, ['#b6d69a', '#9cc680'], ['#a0cc7c', '#7db25c'], ['#8abf66', '#5b9e48']); },
    rainy: function () { return sky('#7f98b8', '#c4d4de') + hills(430, ['#9dc094', '#84ac7c'], ['#8ebd7e', '#6da260'], ['#7bb068', '#4f8c48']); },
    forest: function () { return sky('#a3c9c4', '#e2efd6') + p.path('M0 420 L60 250 L120 400 L190 210 L260 410 L340 240 L410 420 L500 220 L590 410 L670 250 L740 400 L820 200 L900 410 L960 270 L1000 380 V700 H0z', '#7fb79a', 'opacity="0.55"') + hills(480, ['#93c886', '#74b069'], ['#86c06f', '#63a354'], ['#74b45c', '#478f42']); },
    afterRain: function () { return sky('#7ccff5', '#fff3d6') + hills(500, ['#c3e8a4', '#a4d884'], ['#a5de7c', '#7cc45c'], ['#84cc5e', '#57a845']) + copse(482, [90, 170, 300, 700, 880], '#b4e38e', '#72bd5c') + sprinkle(meadowSpots); },
    sunset: function () { return sky('#6f6bb8', '#ffb489') + hills(470, ['#8f86b4', '#7d7ba5'], ['#7d9a7c', '#5f8268'], ['#5f8f62', '#3f6d50']) + p.path('M420 1000 Q500 800 440 700 Q400 620 470 560 L500 560 Q470 630 540 700 Q640 820 640 1000z', '#e7c9a0', 'opacity="0.75"'); },
    nightRoom: function () { return room(['#5d64a6', '#474d8c'], '#6b72b4', ['#6a5580', '#4d3d66'], '#332a52'); },
    cover: function () { return sky('#7ccff5', '#fff3d6') + hills(560, ['#c3e8a4', '#a4d884'], ['#a5de7c', '#7cc45c'], ['#84cc5e', '#57a845']); }
  };
})(globalThis.P);
