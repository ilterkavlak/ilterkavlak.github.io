// Sky, plants and what lies on the ground.
(function (P) {
  'use strict';
  var p = P.pen;

  P.picture('sun', 300, 300, function (o) {
    return p.circle(150, 150, 150, p.glow('#fff3b0/0.9', '#ffe68a/0')) + p.group('', p.ring(12, 150, 150, p.path('M136 62 Q150 16 164 62z', '#ffc93c')), 'rays') +
      p.circle(150, 150, 82, p.ball('#fff0a0', '#ffb92e')) + p.face(150, 144, 28, 10, o.mood || 'happy', { drop: 2.4 });
  });
  P.picture('moon', 260, 260, function (o) {
    return p.circle(130, 130, 130, p.glow('#fff8d8/0.55', '#fff8d8/0')) + p.circle(130, 130, 82, p.ball('#fffbe2', '#f0d98a')) + p.circle(96, 92, 13, '#e5ca78', 'opacity="0.6"') + p.circle(176, 164, 16, '#e5ca78', 'opacity="0.6"') + p.circle(168, 84, 8, '#e5ca78', 'opacity="0.6"') +
      p.face(130, 130, 28, 10, o.mood || 'asleep', { drop: 2.4 });
  });
  P.picture('star', 160, 160, function (o) {
    var lit = o.lit !== false;
    return (lit ? p.circle(80, 80, 80, p.glow('#fff3b0/0.8', '#fff3b0/0')) : '') + p.path('M80 26 L96 62 L135 66 L106 92 L114 131 L80 111 L46 131 L54 92 L25 66 L64 62z', lit ? p.down('#fff2a8', '#ffc83a') : '#8f9ccc', 'stroke="' + (lit ? '#ffd860' : '#8f9ccc') + '" stroke-width="10" stroke-linejoin="round"' + (lit ? '' : ' opacity="0.55"')) +
      (lit ? p.circle(68, 80, 5, '#33263b') + p.circle(92, 80, 5, '#33263b') + p.line('M73 91 q7 7 14 0', '#33263b', 4) : '');
  });
  P.picture('cloud', 340, 200, function (o) {
    var c = o.dark ? ['#aebbd4', '#7484a6'] : ['#ffffff', '#d5e6f7'], f = p.down(c[0], c[1]);
    return p.path('M70 176 a50 50 0 0 1 -4 -100 a72 72 0 0 1 134 -26 a56 56 0 0 1 72 46 a40 40 0 0 1 -4 80z', f) + p.shine(130, 52, 34, 13, -22) +
      p.face(166, 116, 26, 9, o.mood || 'happy', { drop: 2.3, ink: o.dark ? '#2b3350' : '#4a5a80' });
  });
  P.picture('raindrop', 60, 90, function () { return p.path('M30 4 Q58 46 52 64 a23 23 0 0 1 -44 0 Q2 46 30 4z', p.down('#b8e6ff', '#3f9fe4')) + p.shine(20, 60, 5, 11, 14); });
  P.picture('rainbow', 1000, 500, function (o) {
    var colours = ['#ff5b5b', '#ff9f3a', '#ffdc45', '#5cc95a', '#45a8f0', '#8a63dd'], shown = o.shown == null ? 6 : o.shown;
    return colours.map(function (c, i) {
      var r = 470 - i * 44, on = i < shown;
      return p.path('M' + (500 - r) + ' 500 a' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' 0', 'none', 'stroke="' + (on ? c : '#ffffff') + '" stroke-width="45" opacity="' + (on ? 0.92 : 0.28) + '"');
    }).join('');
  });

  function crown(cx, cy, r, light, dark) {
    var f = p.ball(light, dark);
    return p.ring(9, cx, cy, p.circle(cx, cy - r * 0.62, r * 0.46, f)) + p.circle(cx, cy, r * 0.78, f) + [[-0.4, -0.45], [0.2, -0.6], [0.45, 0.05], [-0.35, 0.3]].map(function (d) { return p.circle(cx + d[0] * r, cy + d[1] * r, r * 0.26, '#ffffff', 'opacity="0.13"'); }).join('');
  }
  P.picture('tree', 400, 520, function (o) {
    var c = o.colours || ['#93d468', '#3f9445'];
    return p.shadow(200, 508, 110) + p.path('M168 506 Q184 400 164 300 h72 Q216 400 236 506z', p.down('#a87550', '#754a2f')) + p.line('M196 380 q-6 40 2 80', '#5e3a24', 6, 'opacity="0.4"') + crown(200, 190, 180, c[0], c[1]);
  });
  P.picture('pine', 260, 460, function () {
    return p.shadow(130, 450, 74) + p.rect(112, 380, 36, 70, 8, '#80543a') + [[0, 250, 116], [0, 170, 94], [0, 90, 70]].map(function (l) { return p.path('M130 ' + (l[1] - 80) + ' L' + (130 + l[2]) + ' ' + (l[1] + 140) + ' Q130 ' + (l[1] + 172) + ' ' + (130 - l[2]) + ' ' + (l[1] + 140) + 'z', p.down('#63b878', '#2b7a56')); }).join('');
  });
  P.picture('bush', 340, 200, function (o) {
    var c = o.colours || ['#8fd267', '#3d8f43'], f = p.ball(c[0], c[1]);
    return p.shadow(170, 192, 140) + [[80, 130, 62], [170, 100, 82], [262, 130, 62], [124, 144, 54], [218, 146, 54]].map(function (b) { return p.circle(b[0], b[1], b[2], f); }).join('') +
      (o.berries ? [[96, 110], [150, 66], [206, 104], [256, 124], [132, 140]].map(function (b) { return p.circle(b[0], b[1], 11, p.ball('#ff8b8b', '#d9304a')); }).join('') : '');
  });
  P.picture('grass', 160, 90, function () { return p.path('M14 90 Q20 40 4 20 Q34 40 38 90z M40 90 Q52 26 44 0 Q76 34 70 90z M74 90 Q90 40 100 16 Q108 50 100 90z M104 90 Q122 50 150 32 Q134 60 134 90z', p.down('#8fd460', '#4c9c40')); });
  P.picture('stone', 200, 120, function () { return p.shadow(100, 112, 88) + p.path('M12 104 Q10 40 70 22 Q140 -2 178 50 Q200 84 186 108 Q100 122 12 104z', p.ball('#d5dae6', '#8d97ac')) + p.shine(76, 44, 28, 10, -14); });
  P.picture('puddle', 340, 130, function () {
    return p.path('M20 74 Q30 20 120 26 Q200 0 264 26 Q340 36 322 82 Q290 126 190 112 Q80 130 20 74z', p.down('#a9ddfa', '#5aaee6')) + p.path('M70 60 Q120 34 190 42 Q150 62 70 60z', '#ffffff', 'opacity="0.5"') + p.ellipse(236, 80, 44, 9, '#fff', 'opacity="0.35"');
  });
  P.picture('leaf', 120, 120, function (o) {
    var c = o.colours || ['#9fdc62', '#4a9d3c'];
    return p.path('M14 106 Q6 28 106 14 Q104 112 14 106z', p.down(c[0], c[1])) + p.line('M16 104 Q50 66 88 34 M44 78 l-4 -26 M44 78 l28 0', '#ffffff', 4, 'opacity="0.5"');
  });
  P.picture('mushroom', 300, 300, function (o) {
    var c = o.colours || ['#ff7f74', '#d42d45'];
    return p.shadow(150, 290, 80) + p.path('M108 286 Q124 200 112 142 h76 Q176 200 192 286 Q150 300 108 286z', p.down('#fff7e6', '#e7cfa8')) + p.ellipse(150, 152, 114, 26, '#e9cda6') + p.path('M14 152 Q20 14 150 12 Q280 14 286 152 Q150 186 14 152z', p.ball(c[0], c[1])) +
      [[88, 88, 21], [156, 56, 25], [220, 100, 20], [140, 124, 14], [46, 130, 12], [258, 140, 11]].map(function (d) { return p.ellipse(d[0], d[1], d[2], d[2] * 0.8, '#fff7ee'); }).join('') + p.shine(80, 50, 30, 10, -34) +
      (o.door ? p.path('M128 290 v-56 a22 22 0 0 1 44 0 v56z', '#9a6440') + p.circle(162, 254, 4, '#ffd860') : '');
  });
  P.picture('log', 420, 170, function () {
    return p.shadow(210, 160, 200) + p.rect(36, 30, 340, 124, 62, p.down('#b98258', '#74492d')) + p.line('M120 60 h120 M170 92 h130 M110 122 h90', '#5f3a22', 6, 'opacity="0.4"') + p.ellipse(362, 92, 44, 62, '#f0cda0') + p.ellipse(362, 92, 29, 42, 'none', 'stroke="#c4925e" stroke-width="6"') + p.ellipse(362, 92, 12, 18, '#c4925e') + p.path('M60 34 q40 -26 90 0 q-40 16 -90 0z', '#7cc25a');
  });
  P.picture('lilypad', 240, 110, function (o) {
    return p.path('M120 60 L226 34 Q240 98 120 104 Q0 98 8 54 Q30 8 132 14 Q190 14 216 26z', p.down('#86cf62', '#3c9447')) + (o.flower ? p.ring(8, 90, 48, p.ellipse(90, 26, 10, 24, p.down('#ffd0e4', '#ff8fbc'))) + p.circle(90, 48, 11, '#ffd860') : '');
  });
  P.picture('reeds', 180, 320, function () {
    return p.line('M40 318 Q46 180 34 90 M90 318 Q86 160 94 50 M140 318 Q132 200 146 110', '#5a9b45', 9) + p.rect(24, 40, 22, 72, 11, '#8b5a38') + p.rect(83, 0, 22, 76, 11, '#8b5a38') + p.rect(135, 64, 22, 66, 11, '#8b5a38') + p.path('M66 318 Q40 230 4 200 Q60 220 78 318z M114 318 Q130 220 176 180 Q132 230 124 318z', p.down('#8fd460', '#4c9c40'));
  });

  var petals = { red: ['#ff8a80', '#e0364c'], yellow: ['#ffeb8a', '#fbb81e'], blue: ['#9ad4ff', '#3f8fe6'], purple: ['#d3aaff', '#8a55dd'], orange: ['#ffc58a', '#f5822a'], pink: ['#ffc4dc', '#f56fa4'] };
  P.petals = petals;
  function stem(x, top, bottom) {
    return p.line('M' + x + ' ' + bottom + ' Q' + (x - 10) + ' ' + (top + bottom) / 2 + ' ' + x + ' ' + top, '#55a344', 13) + p.path('M' + (x - 4) + ' ' + (bottom - 40) + ' q-60 -4 -66 -52 q56 2 66 52z M' + (x - 2) + ' ' + (bottom - 60) + ' q56 -4 62 -52 q-54 4 -62 52z', p.down('#8ed15e', '#4a9d3c'));
  }
  P.picture('flower', 220, 360, function (o) {
    var c = petals[o.colour || 'red'], f = p.down(c[0], c[1]);
    if (!o.open) return p.shadow(110, 352, 40) + stem(110, 150, 350) + p.path('M110 78 Q152 116 136 158 Q110 178 84 158 Q68 116 110 78z', f) + p.path('M78 142 Q110 160 142 142 Q142 176 110 178 Q78 176 78 142z', '#5dae48');
    return p.shadow(110, 352, 40) + stem(110, 120, 350) + p.ring(8, 110, 104, p.ellipse(110, 52, 25, 44, f)) + p.circle(110, 104, 34, p.ball('#fff0a0', '#f3a81f')) + p.face(110, 100, 11, 5, 'happy', { drop: 2.2 });
  });

  /** The plant of the story: 0 seed, 1 sprout, 2 two leaves, 3 tall, 4 with a bud, 5 half open, 6 the sunflower. */
  P.picture('plant', 420, 760, function (o) {
    var stage = o.stage || 0, top = [740, 650, 540, 400, 250, 210, 190][stage], x = 210, s = p.ellipse(x, 744, 90, 16, '#6f4a30', 'opacity="0.55"');
    if (stage === 0) return s + p.path('M210 704 q24 18 10 40 q-20 8 -28 -8 q-2 -20 18 -32z', p.down('#6b5648', '#33261f')) + p.line('M208 712 q-8 12 -6 24', '#f6ead6', 4);
    s += p.line('M' + x + ' 744 Q' + (x - 16) + ' ' + (744 + top) / 2 + ' ' + x + ' ' + top, '#4f9d3f', stage < 3 ? 12 : 20) + p.line('M' + (x - 3) + ' 736 Q' + (x - 20) + ' ' + (744 + top) / 2 + ' ' + (x - 3) + ' ' + top, '#8fd065', 5, 'opacity="0.7"');
    function leaf(y, side, k) { return p.path('M' + x + ' ' + y + ' q' + side * 30 * k + ' ' + -70 * k + ' ' + side * 120 * k + ' ' + -56 * k + ' q' + side * -20 * k + ' ' + 70 * k + ' ' + side * -120 * k + ' ' + 56 * k + 'z', p.down('#9ade66', '#46983a')) + p.line('M' + x + ' ' + y + ' q' + side * 50 * k + ' ' + -26 * k + ' ' + side * 96 * k + ' ' + -44 * k, '#fff', 3, 'opacity="0.45"'); }
    if (stage === 1) return s + leaf(660, -1, 0.5) + leaf(656, 1, 0.5);
    s += leaf(690, -1, 0.8) + leaf(660, 1, 0.8);
    if (stage >= 2) s += leaf(top + 20, -1, 0.6) + leaf(top + 14, 1, 0.6);
    if (stage >= 3) s += leaf(600, -1, 1.05) + leaf(550, 1, 1.05);
    if (stage >= 4) s += leaf(470, -1, 1) + leaf(420, 1, 0.9);
    if (stage === 4) s += p.path('M210 140 Q276 190 256 262 Q210 290 164 262 Q144 190 210 140z', p.down('#ffe272', '#f2a81d')) + p.path('M150 220 Q172 262 176 300 Q210 312 244 300 Q248 262 270 220 Q244 240 232 206 Q222 236 210 206 Q198 236 188 206 Q176 240 150 220z', p.down('#8ed15e', '#46983a'));
    if (stage >= 5) {
      var r = stage === 5 ? 0.72 : 1, y = top;
      s += p.group('translate(210 ' + y + ') scale(' + r + ')', p.ring(16, 0, 0, p.path('M0 -182 Q38 -120 20 -76 H-20 Q-38 -120 0 -182z', p.down('#ffd23a', '#f39a16')), 11) + p.ring(16, 0, 0, p.path('M0 -176 Q34 -120 18 -76 H-18 Q-34 -120 0 -176z', p.down('#fff08a', '#ffc021'))) +
        p.circle(0, 0, 92, p.ball('#a56a3c', '#5f371c')) + p.ring(18, 0, 0, p.circle(0, -78, 6, '#d99a55')) + p.face(0, -6, 32, 12, stage === 5 ? 'asleep' : 'happy', { ink: '#2b160a', drop: 2.4 }));
    }
    return s;
  });
  P.picture('hole', 340, 130, function (o) {
    var d = o.depth || 0;
    return p.ellipse(170, 74, 160, 48, p.down('#a87048', '#8a5836')) + (d ? p.ellipse(170, 72, 40 + d * 26, 10 + d * 8, p.down('#3d2415', '#6b4228')) : p.line('M90 70 h40 M160 88 h50 M210 60 h40', '#6b4228', 7, 'opacity="0.5"')) + (d ? p.ellipse(306, 70, 20 + d * 10, 10 + d * 9, p.ball('#b98258', '#7b4f30')) : '');
  });
  P.picture('roots', 420, 420, function (o) {
    var n = o.grown || 0, s = '';
    if (n >= 1) s += p.line('M210 60 Q204 160 214 240', '#fff1d6', 13);
    if (n >= 2) s += p.line('M210 130 Q150 170 120 240 M212 150 Q270 190 300 250', '#fff1d6', 9);
    if (n >= 3) s += p.line('M214 240 Q206 310 216 380 M120 240 Q96 280 100 330 M300 250 Q330 290 322 340 M160 178 Q120 180 84 172 M262 190 Q310 186 344 200', '#fff1d6', 7);
    return s + p.group('translate(' + (0) + ' ' + (0) + ')', p.path('M210 6 Q262 40 236 84 Q206 104 184 78 Q170 36 210 6z', p.down('#7d6454', '#33261f')) + p.line('M206 24 Q190 48 194 74', '#f6ead6', 7)) + (n >= 3 ? p.line('M212 10 Q206 -20 210 -50', '#6fb850', 14) : '');
  });
  P.picture('apple', 140, 150, function (o) {
    var c = o.green ? ['#c8ec74', '#6db32e'] : ['#ff8a7a', '#d3213c'];
    return p.path('M70 42 Q22 18 10 72 Q10 128 50 142 Q70 134 90 142 Q130 128 130 72 Q118 18 70 42z', p.ball(c[0], c[1])) + p.line('M70 44 Q68 22 78 8', '#7a4d2c', 7) + p.path('M76 26 Q100 2 122 14 Q108 38 76 26z', '#6dbd4a') + p.shine(38, 66, 10, 18, 18);
  });
  P.picture('heart', 120, 110, function () { return p.path('M60 104 Q4 64 8 34 Q14 6 38 8 Q54 10 60 28 Q66 10 82 8 Q106 6 112 34 Q116 64 60 104z', p.ball('#ff9fb4', '#e8375a')) + p.shine(34, 32, 9, 14, 24); });
  P.picture('soil', 400, 120, function () { return p.path('M0 120 Q30 40 110 46 Q190 6 270 40 Q360 34 400 120z', p.down('#b07a50', '#7b4f30')) + [[90, 80], [170, 60], [250, 84], [310, 70]].map(function (d) { return p.circle(d[0], d[1], 7, '#5f3a22', 'opacity="0.4"'); }).join(''); });
})(globalThis.P);
