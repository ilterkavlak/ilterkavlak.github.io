// Pamuk, mama and the animals.
(function (P) {
  'use strict';
  var p = P.pen;

  /** A rabbit, sitting up. Options: mood, coat, inner (ears), hat, scarf, shirt, boots, apron, mud [0…3], hold. */
  function rabbit(o) {
    var coat = o.coat || ['#ffffff', '#e4e2f3'], fur = p.ball(coat[0], coat[1]), inner = o.inner || '#ffb7c8';
    var mud = o.mud || [], s = p.shadow(150, 408, 92);
    function ear(side) {
      var tilt = o.mood === 'sad' || o.mood === 'asleep' ? 34 : 9;
      return p.group('rotate(' + side * tilt + ' ' + (150 + side * 34) + ' 120)',
        p.ellipse(150 + side * 38, 66, 25, 66, fur) + p.ellipse(150 + side * 38, 72, 12, 46, inner, 'opacity="0.85"'), 'ear');
    }
    s += p.circle(222, 356, 24, p.ball('#ffffff', coat[1]));
    s += ear(-1) + ear(1);
    // Feet, then the body.
    [-1, 1].forEach(function (side) {
      if (o.boots) s += p.path('M' + (150 + side * 44 - 30) + ' 352 h60 v28 q0 26 -30 26 h-8 q-26 0 -26 -22 z', p.down('#ff6b6b', '#d8434f')) +
        p.rect(150 + side * 44 - 33, 344, 66, 16, 8, '#ffd0d0');
      else s += p.ellipse(150 + side * 46, 390, 38, 19, fur) + p.ellipse(150 + side * 50, 393, 14, 8, inner, 'opacity="0.6"');
    });
    s += p.ellipse(150, 306, 78, 88, fur);
    if (o.shirt) s += p.path('M80 268 q70 -46 140 0 q16 52 2 84 q-72 26 -144 0 q-14 -36 2 -84z', p.down('#58b7f0', '#2f8fd6')) +
      p.path('M76 318 q74 22 148 0 v16 q-74 22 -148 0z', '#ffffff', 'opacity="0.85"');
    else s += p.ellipse(150, 322, 48, 60, '#ffffff', 'opacity="0.75"');
    if (o.apron) s += p.path('M100 262 h100 l18 88 q-68 26 -136 0z', p.down('#ffd76e', '#f5b83d')) + p.rect(122, 312, 56, 32, 10, '#fff3cf') +
      p.circle(150, 328, 6, '#ff6b6b');
    [-1, 1].forEach(function (side) {
      s += p.ellipse(150 + side * 66, 300, 19, 40, o.shirt ? p.down('#58b7f0', '#2f8fd6') : fur, 'transform="rotate(' + side * -24 + ' ' + (150 + side * 66) + ' 300)"') +
        p.circle(150 + side * 80, 332, 17, fur);
    });
    s += p.ellipse(150, 184, 94, 82, fur) + p.shine(112, 138, 26, 13, -28);
    if (o.scarf) s += p.path('M82 246 q68 38 136 0 l6 24 q-74 40 -148 0z', p.down('#ffb52e', '#f08c1d')) +
      p.path('M186 262 l34 8 l-6 66 l-32 -4z', p.down('#ffb52e', '#e67f15')) + p.line('M186 318 l28 4', '#fff', 6);
    s += p.path('M139 199 q11 -8 22 0 q-3 13 -11 14 q-8 -1 -11 -14z', '#f77f95');
    s += p.face(150, 178, 42, 13, o.mood || 'happy', { drop: 3 });
    if (o.mood !== 'eat' && o.mood !== 'asleep' && o.mood !== 'sad') s += p.rect(143, 226, 14, 12, 4, '#ffffff', 'stroke="#e4e2f3" stroke-width="1.5"');
    if (o.hat) s += p.path('M66 132 q84 -40 168 0 q14 6 6 16 q-90 -28 -180 0 q-8 -10 6 -16z', p.down('#ffe08a', '#f3b63a')) +
      p.path('M94 126 q4 -66 56 -66 q52 0 56 66 q-56 -20 -112 0z', p.down('#fff0b8', '#ffd05c')) + p.line('M94 122 q56 -20 112 0', '#ff6b6b', 13);
    [[104, 150], [196, 210], [150, 330], [212, 330]].forEach(function (at, i) {
      if (mud.indexOf(i) >= 0) s += p.path('M' + (at[0] - 22) + ' ' + at[1] + ' q2 -20 20 -17 q22 -6 24 12 q10 16 -10 20 q-16 10 -26 0 q-14 -2 -8 -15z', p.ball('#a9744a', '#7b4f30'), 'opacity="0.92"');
    });
    return s;
  }
  P.picture('pamuk', 300, 420, rabbit);
  P.picture('mama', 300, 420, function (o) {
    return rabbit(Object.assign({ coat: ['#f3d9bd', '#d3a67f'], inner: '#ffc4b5', apron: true }, o));
  });
  /** Pamuk's head on the pillow, for the bed. */
  P.picture('pamukHead', 300, 270, function (o) {
    var fur = p.ball('#ffffff', '#e4e2f3');
    return [-1, 1].map(function (side) {
      return p.group('rotate(' + side * (o.mood === 'asleep' ? 40 : 10) + ' ' + (150 + side * 34) + ' 120)',
        p.ellipse(150 + side * 38, 66, 25, 62, fur) + p.ellipse(150 + side * 38, 72, 12, 44, '#ffb7c8'));
    }).join('') + p.ellipse(150, 184, 94, 80, fur) + p.shine(112, 138, 26, 13, -28) + p.path('M139 199 q11 -8 22 0 q-3 13 -11 14 q-8 -1 -11 -14z', '#f77f95') +
      p.face(150, 178, 42, 13, o.mood || 'happy', { drop: 3 });
  });

  /** A small round animal sitting and facing us; the ears, marks and tail make it a cat, a dog, a cow… */
  function critter(o) {
    var fur = p.ball(o.fur[0], o.fur[1]);
    var s = p.shadow(150, 326, 88) + (o.behind || '');
    [-1, 1].forEach(function (side) { s += p.ellipse(150 + side * 48, 312, 34, 17, o.feet || fur); });
    s += p.ellipse(150, 256, o.wide || 72, 66, fur) + p.ellipse(150, 270, 42, 44, o.belly || '#ffffff', 'opacity="0.8"') + (o.body || '');
    [-1, 1].forEach(function (side) { s += p.ellipse(150 + side * 30, 296, 16, 24, fur) + p.ellipse(150 + side * 30, 312, 17, 10, o.feet || fur); });
    s += (o.ears || '') + p.ellipse(150, 140, 90, 78, fur) + (o.marks || '') + p.shine(110, 94, 24, 12, -28) + (o.muzzle || '');
    return s + p.face(150, 134, 40, 13, o.mood || 'happy', { drop: o.drop || 2.9 }) + (o.nose || '') + (o.over || '');
  }

  P.picture('cat', 300, 340, function (o) {
    return critter({ fur: ['#ffc27a', '#ee8f3c'], mood: o.mood,
      behind: p.line('M212 290 q62 4 50 -58 q-6 -26 14 -34', '#f09a48', 22),
      ears: [-1, 1].map(function (d) { return p.path('M' + (150 + d * 84) + ' 122 L' + (150 + d * 78) + ' 32 L' + (150 + d * 20) + ' 74z', p.down('#ffb869', '#ee8f3c'), 'stroke="#f7a552" stroke-width="10" stroke-linejoin="round"') +
        p.path('M' + (150 + d * 72) + ' 98 L' + (150 + d * 70) + ' 52 L' + (150 + d * 38) + ' 76z', '#ffb7c0'); }).join(''),
      marks: p.line('M150 66 v24 M126 70 l5 20 M174 70 l-5 20', '#dd7a28', 8),
      nose: p.path('M141 158 h18 l-9 10z', '#e8647c', 'stroke="#e8647c" stroke-width="4" stroke-linejoin="round"') +
        p.line('M92 164 l-42 -8 M92 176 l-40 6 M208 164 l42 -8 M208 176 l40 6', '#ffffff', 4, 'opacity="0.9"') });
  });
  P.picture('dog', 300, 340, function (o) {
    return critter({ fur: ['#d9a878', '#a9744a'], mood: o.mood,
      behind: p.line('M214 280 q42 -10 42 -52', '#b98154', 22, 'class="tail"'),
      muzzle: p.ellipse(150, 172, 44, 32, '#fff3e2') + p.ellipse(190, 134, 30, 32, '#f7e3cc', 'opacity="0.9"'), drop: 3.2,
      nose: p.ellipse(150, 157, 14, 10, '#33263b') + p.circle(146, 154, 3, '#fff', 'opacity="0.7"'),
      over: [-1, 1].map(function (d) { return p.path('M' + (150 + d * 62) + ' 76 q' + d * 52 + ' -8 ' + d * 50 + ' 62 q' + d * -4 + ' 36 ' + d * -26 + ' 28 q' + d * -26 + ' -20 ' + d * -24 + ' -90z', p.down('#94623c', '#754a2b')); }).join('') +
        p.line('M94 216 q56 30 112 0', '#e8455a', 15) + p.circle(150, 236, 13, p.ball('#ffe28a', '#f0a92b')) });
  });
  P.picture('cow', 300, 340, function (o) {
    return critter({ fur: ['#ffffff', '#dfe2ee'], mood: o.mood, wide: 78, feet: '#5b4a5e', belly: '#ffe3e6',
      behind: p.line('M218 276 q46 -2 44 48', '#e9e9f2', 11) + p.ellipse(262, 322, 12, 16, '#4b3c50'),
      body: p.path('M80 236 q30 -26 42 2 q4 34 -26 40 q-28 -6 -16 -42z', '#4b3c50'),
      ears: [-1, 1].map(function (d) { return p.path('M' + (150 + d * 40) + ' 76 q' + d * 2 + ' -44 ' + d * 30 + ' -52 q' + d * 10 + ' 34 ' + d * -4 + ' 64z', p.down('#fff2cf', '#e2c38c')) +
        p.ellipse(150 + d * 98, 104, 34, 19, '#4b3c50', 'transform="rotate(' + d * 18 + ' ' + (150 + d * 98) + ' 104)"') + p.ellipse(150 + d * 98, 107, 19, 9, '#ffb7c0', 'transform="rotate(' + d * 18 + ' ' + (150 + d * 98) + ' 104)"'); }).join(''),
      marks: p.path('M166 64 q74 2 72 78 q-28 22 -56 0 q-22 -40 -16 -78z', '#4b3c50', 'opacity="0.93"') + p.ellipse(190, 134, 17, 18, '#fff'),
      muzzle: p.ellipse(150, 184, 58, 33, p.down('#ffc9cf', '#f7a3b0')), drop: 4,
      nose: p.ellipse(130, 176, 6, 8, '#c86a7c') + p.ellipse(170, 176, 6, 8, '#c86a7c'),
      over: p.line('M112 222 q38 22 76 0', '#3aa0d8', 12) + p.path('M136 232 h28 l6 28 h-40z', p.down('#ffe28a', '#eaa52c')) + p.circle(150, 263, 6, '#a86f14') });
  });
  P.picture('sheep', 300, 340, function (o) {
    var wool = p.ball('#ffffff', '#d9dcec');
    return p.shadow(150, 326, 88) + [-1, 1].map(function (d) { return p.rect(150 + d * 36 - 13, 276, 26, 48, 12, '#5d5166'); }).join('') +
      p.ring(11, 150, 236, p.circle(150, 182, 34, wool)) + p.circle(150, 236, 62, wool) +
      [-1, 1].map(function (d) { return p.ellipse(150 + d * 82, 128, 30, 15, '#75677f', 'transform="rotate(' + d * 24 + ' ' + (150 + d * 82) + ' 128)"'); }).join('') +
      p.ellipse(150, 138, 64, 66, p.ball('#8a7b94', '#5d5166')) + [[108, 84], [150, 66], [192, 84], [128, 94], [172, 94]].map(function (c) { return p.circle(c[0], c[1], 27, wool); }).join('') +
      p.circle(118, 138, 17, '#fff') + p.circle(182, 138, 17, '#fff') + p.face(150, 138, 32, 11, o.mood || 'happy', { drop: 3, cheeks: '#ffb0bd' });
  });
  P.picture('mouse', 300, 340, function (o) {
    return critter({ fur: ['#c9cfe2', '#98a1be'], mood: o.mood, behind: p.line('M206 306 q66 14 70 -40 q0 -26 20 -22', '#f2a5b4', 9),
      ears: [-1, 1].map(function (d) { return p.circle(150 + d * 78, 74, 46, p.ball('#c9cfe2', '#98a1be')) + p.circle(150 + d * 78, 76, 29, '#ffc3cd'); }).join(''),
      nose: p.circle(150, 160, 9, '#f0708a') });
  });
  P.picture('hedgehog', 300, 340, function (o) {
    return p.ring(22, 150, 190, p.path('M136 82 L150 34 L164 82z', p.down('#8a5f45', '#6a452f'))) + p.circle(150, 190, 126, p.ball('#94684b', '#6a452f')) +
      p.shadow(150, 328, 86) + p.ellipse(150, 224, 86, 92, p.ball('#ffe6c8', '#f0c395')) + [-1, 1].map(function (d) { return p.ellipse(150 + d * 40, 314, 26, 13, '#e0a876') + p.circle(150 + d * 74, 148, 20, '#e0a876'); }).join('') +
      p.face(150, 196, 36, 13, o.mood || 'happy', { drop: 3 }) + p.circle(150, 220, 11, '#33263b') + p.circle(146, 216, 3.5, '#fff');
  });
  P.picture('mole', 300, 260, function (o) {
    return p.ellipse(150, 170, 94, 90, p.ball('#7a6a86', '#4d4159')) + p.ellipse(150, 214, 54, 46, '#a596b0', 'opacity="0.7"') +
      [-1, 1].map(function (d) { return p.ellipse(150 + d * 84, 206, 30, 21, p.ball('#ffc6c6', '#ef9aa0')) + p.line('M' + (150 + d * 98) + ' 196 l' + d * 14 + ' -7 M' + (150 + d * 104) + ' 206 l' + d * 15 + ' 0', '#fff', 5); }).join('') +
      p.face(150, 140, 34, 11, o.mood || 'happy', { drop: 3.4 }) + p.ellipse(150, 160, 19, 13, p.ball('#ffb3bd', '#ee7f90')) +
      (o.hat ? p.path('M84 104 q66 -92 132 0z', p.down('#ffd34d', '#f0a01f')) + p.rect(72, 96, 156, 14, 7, '#ffde79') + p.circle(150, 66, 17, '#fffbe0') : '');
  });

  function bird(o) {
    var b = p.ball(o.fur[0], o.fur[1]);
    return p.shadow(120, 226, 62) + p.line('M100 200 v22 M136 200 v22 M88 224 h24 M126 224 h24', '#f08c1d', 7) + (o.tail || '') +
      p.ellipse(118, 146, 84, 68, b) + p.ellipse(120, 166, 50, 38, o.belly || '#fff', 'opacity="0.6"') + p.circle(150, 84, 54, b) + (o.comb || '') +
      p.path('M190 78 l38 12 l-38 16 q-8 -14 0 -28z', p.down('#ffc04a', '#f08c1d')) + p.group('', p.path('M54 136 q46 -26 78 6 q-8 48 -50 44 q-30 -12 -28 -50z', o.wing), 'wing') + p.shine(130, 50, 16, 8, -24) +
      (o.asleep ? p.line('M150 80 q9 8 18 0', '#33263b', 5) : p.circle(160, 78, 11, '#33263b', 'class="eye"') + p.circle(164, 74, 4, '#fff')) + p.ellipse(148, 104, 12, 8, '#ff8fa3', 'opacity="0.6"') +
      (o.sad ? p.path('M166 94 q10 14 0 20 q-10 -6 0 -20', '#6cc5f5') + p.line('M148 64 l18 -9', '#33263b', 5) : '');
  }
  P.picture('duck', 240, 236, function (o) {
    return bird({ fur: ['#ffffff', '#dfe5f2'], belly: '#eef3ff', wing: p.down('#eef2fb', '#c3cde2'), asleep: o.mood === 'asleep', tail: p.path('M44 132 q-34 -10 -38 -36 q30 0 56 20z', '#e8edf7'),
      comb: p.path('M100 128 q44 26 96 2 l2 14 q-50 24 -100 0z', '#5cb8ee') });
  });
  P.picture('duckling', 240, 236, function (o) {
    return bird({ fur: ['#ffe98a', '#fbc02d'], belly: '#fff6cc', wing: p.down('#ffdc62', '#f0ab1c'), sad: o.mood === 'sad', asleep: o.mood === 'asleep', tail: p.path('M44 132 q-22 -6 -28 -22 q24 -4 44 10z', '#fbc02d'),
      comb: p.line('M146 32 q-4 -18 10 -24 M156 32 q4 -14 18 -14', '#f0ab1c', 6) });
  });
  P.picture('hen', 240, 236, function () {
    return bird({ fur: ['#ffb38a', '#d9653b'], belly: '#ffe0cc', wing: p.down('#e57a4b', '#b84d28'), tail: p.path('M52 140 q-46 -24 -40 -80 q26 6 36 30 q4 -20 22 -24 q12 30 6 62z', p.down('#c9552e', '#93391b')),
      comb: p.path('M116 40 q4 -28 20 -14 q8 -22 22 -4 q18 -8 16 16 q-4 14 -30 12 q-22 2 -28 -10z', '#e8364f') + p.path('M190 108 q14 20 2 30 q-16 -4 -10 -28z', '#e8364f') });
  });
  P.picture('chick', 200, 190, function () {
    return p.shadow(100, 182, 44) + p.line('M84 160 v18 M116 160 v18 M74 180 h20 M106 180 h20', '#f08c1d', 6) + p.circle(100, 102, 66, p.ball('#fff2a0', '#fcc531')) +
      p.line('M100 38 q-8 -18 4 -24 M104 38 q6 -14 16 -12', '#f0ab1c', 6) + [-1, 1].map(function (d) { return p.ellipse(100 + d * 64, 112, 14, 26, '#fbb91f', 'transform="rotate(' + d * -20 + ' ' + (100 + d * 64) + ' 112)"'); }).join('') +
      p.shine(76, 64, 16, 8, -30) + p.circle(78, 96, 9, '#33263b') + p.circle(122, 96, 9, '#33263b') + p.circle(81, 93, 3, '#fff') + p.circle(125, 93, 3, '#fff') + p.path('M88 108 h24 l-12 16z', '#f08c1d', 'stroke="#f08c1d" stroke-width="4" stroke-linejoin="round"') +
      p.ellipse(62, 114, 10, 6, '#ff8fa3', 'opacity="0.6"') + p.ellipse(138, 114, 10, 6, '#ff8fa3', 'opacity="0.6"');
  });
  P.picture('egg', 160, 190, function (o) {
    return p.shadow(80, 180, 48) + p.path('M80 14 C122 14 146 82 146 116 C146 156 116 178 80 178 C44 178 14 156 14 116 C14 82 38 14 80 14z', p.ball(o.colour || '#fffaf0', o.shade || '#eed9bd')) +
      p.shine(56, 64, 12, 22, 18) + (o.crack ? p.line('M20 100 l22 -16 l18 20 l22 -22 l20 20 l20 -18 l18 14', '#8d6b4d', 5) : '') +
      [[104, 130], [60, 140], [96, 60]].map(function (d) { return p.circle(d[0], d[1], 6, '#d9b98f', 'opacity="0.6"'); }).join('');
  });
  P.picture('frog', 280, 220, function (o) {
    var g = p.ball('#a5e06a', '#4fa53a');
    return p.shadow(140, 208, 88) + [-1, 1].map(function (d) { return p.ellipse(140 + d * 86, 172, 38, 30, g) + p.ellipse(140 + d * 90, 202, 34, 11, '#4fa53a'); }).join('') +
      p.ellipse(140, 150, 92, 62, g) + p.ellipse(140, 170, 58, 38, '#e6f8c0') + [-1, 1].map(function (d) {
        return p.circle(140 + d * 48, 66, 34, g) + p.circle(140 + d * 48, 64, 23, '#fff') + '<g class="eye">' + p.circle(140 + d * 46, 66, 13, '#33263b') + p.circle(140 + d * 46 + 5, 60, 5, '#fff') + '</g>' + p.ellipse(140 + d * 74, 126, 13, 8, '#ff8fa3', 'opacity="0.6"'); }).join('') +
      (o.mood === 'wow' ? p.ellipse(140, 134, 30, 20, '#8c2f45') + p.ellipse(140, 146, 18, 8, '#ff8fa3') : p.line('M96 118 q44 42 88 0', '#2f6b25', 7));
  });
  P.picture('fish', 240, 160, function (o) {
    var c = o.colours || ['#ffb05c', '#f2702a'];
    return p.group('', p.path('M64 80 L14 32 Q30 80 14 128z', p.down(c[0], c[1])), 'tail') + p.path('M96 34 q34 -34 66 0z', c[1]) + p.ellipse(136, 80, 86, 54, p.ball(c[0], c[1])) +
      p.line('M120 40 q-22 40 0 80 M152 34 q-18 46 0 92', '#fff', 9, 'opacity="0.65"') + p.circle(186, 68, 17, '#fff') + p.circle(190, 69, 10, '#33263b') + p.circle(193, 65, 3.5, '#fff') + p.line('M196 100 q10 8 18 -4', '#8c2f45', 5) + p.shine(130, 46, 28, 7);
  });
  P.picture('snail', 260, 200, function () {
    return p.shadow(130, 190, 104) + p.path('M20 186 q-6 -28 40 -26 h110 q18 -10 18 -50 q4 -34 34 -30 q34 8 26 60 q-10 48 -66 46z', p.down('#ffe3b0', '#eebc78')) +
      p.line('M210 84 l-8 -46 M234 86 l14 -42', '#eebc78', 8) + p.circle(202, 34, 10, '#33263b') + p.circle(248, 40, 10, '#33263b') + p.circle(205, 31, 3.5, '#fff') + p.circle(251, 37, 3.5, '#fff') +
      p.line('M212 120 q12 12 24 2', '#8c4a45', 6) + p.ellipse(206, 112, 9, 6, '#ff8fa3', 'opacity="0.6"') + p.circle(104, 98, 74, p.ball('#ff9fb4', '#cf5480')) + p.line('M104 98 q14 -18 28 0 q4 32 -28 34 q-44 -4 -42 -40 q8 -46 54 -42 q40 8 42 46', '#ffe0ea', 11) + p.shine(72, 52, 16, 9, -36);
  });
  P.picture('ladybug', 200, 160, function () {
    return p.shadow(100, 150, 70) + p.line('M150 62 q14 -26 28 -28 M138 54 q4 -26 16 -34', '#33263b', 6) + p.circle(152, 92, 38, '#33263b') + p.path('M18 128 q-4 -100 86 -102 q54 6 52 102 q-70 22 -138 0z', p.ball('#ff7d72', '#d5263a')) +
      p.line('M92 28 q12 50 2 108', '#7d1423', 5) + [[56, 66], [52, 108], [118, 62], [124, 106], [84, 88]].map(function (d) { return p.circle(d[0], d[1], 12, '#33263b'); }).join('') + p.shine(62, 44, 18, 8, -30) +
      p.circle(166, 84, 10, '#fff') + p.circle(169, 85, 5.5, '#33263b') + p.line('M44 136 v14 M86 142 v12 M126 138 v14', '#33263b', 7);
  });
  P.picture('bee', 220, 190, function () {
    return p.group('', p.ellipse(92, 48, 34, 46, '#e3f5ff', 'opacity="0.85" transform="rotate(-22 92 48)"') + p.ellipse(134, 46, 30, 42, '#e3f5ff', 'opacity="0.85" transform="rotate(16 134 46)"'), 'wings') +
      p.path('M24 118 l-20 6 l22 10z', '#33263b') + p.ellipse(106, 118, 86, 58, p.ball('#ffe272', '#f9b41c')) + p.path('M72 66 q-14 52 0 104 l22 5 q-14 -56 0 -114z M112 60 q-10 58 0 116 l22 -4 q-10 -54 0 -106z', '#3d2d3f') +
      p.circle(164, 108, 9, '#33263b') + p.circle(167, 105, 3.5, '#fff') + p.line('M154 130 q12 12 24 0', '#33263b', 5) + p.ellipse(146, 126, 9, 6, '#ff8fa3', 'opacity="0.7"') + p.line('M158 66 q6 -26 22 -28 M174 74 q10 -20 26 -18', '#33263b', 5);
  });
  P.picture('butterfly', 240, 200, function (o) {
    var c = o.colours || ['#c79bff', '#7b4fd6'], d = o.dots || '#ffe272';
    function wing(side) {
      return p.group(side < 0 ? '' : 'translate(240 0) scale(-1 1)', p.path('M116 96 C90 10 12 6 14 62 C16 104 70 114 116 104z', p.down(c[0], c[1])) + p.path('M116 106 C70 108 28 126 42 164 C62 196 110 160 118 118z', p.down(c[1], c[0])) +
        p.circle(58, 60, 17, d, 'opacity="0.9"') + p.circle(74, 146, 11, d, 'opacity="0.9"'), side < 0 ? 'wing-left' : 'wing-right');
    }
    return wing(-1) + wing(1) + p.line('M116 58 q-10 -30 -26 -34 M124 58 q10 -30 26 -34', '#4b3355', 5) + p.ellipse(120, 112, 11, 52, '#4b3355') + p.circle(120, 62, 16, '#5d4168') + p.circle(114, 60, 3.5, '#fff') + p.circle(126, 60, 3.5, '#fff');
  });
  P.picture('caterpillar', 320, 160, function (o) {
    var n = 3 + (o.fed || 0), s = p.shadow(160, 150, 40 + n * 18);
    for (var i = n; i >= 1; i--) s += p.line('M' + (250 - i * 36) + ' 128 v18', '#e88b2e', 8) + p.circle(250 - i * 36, 108 - (i % 2) * 10, 32, p.ball(i % 2 ? '#c4ec76' : '#a0dc58', i % 2 ? '#7cbf3a' : '#5aa62c'));
    return s + p.line('M236 52 q-6 -26 -20 -30 M262 52 q8 -26 22 -28', '#4d7a22', 6) + p.circle(216, 20, 7, '#ff6b6b') + p.circle(286, 22, 7, '#ff6b6b') + p.circle(250, 92, 46, p.ball('#d4f28c', '#7cbf3a')) + p.face(250, 88, 18, 8, o.mood || 'happy', { drop: 2.4 });
  });
  P.picture('cocoon', 120, 220, function () {
    return p.line('M60 0 v34', '#7a5a3a', 7) + p.path('M60 24 C112 40 112 170 60 212 C8 170 8 40 60 24z', p.ball('#f1e2b4', '#bb9a5c')) + p.line('M24 80 q36 24 72 0 M18 118 q42 26 84 0 M28 156 q32 22 64 0', '#a5824a', 6, 'opacity="0.7"') + p.shine(42, 70, 9, 24, 12);
  });
  P.picture('worm', 220, 160, function () {
    return p.line('M24 136 q44 -70 84 -20 q36 40 66 -46', '#d9707f', 38) + p.line('M24 130 q44 -70 84 -20 q36 40 66 -46', '#ffa6ae', 28) + p.circle(176, 58, 28, p.ball('#ffc0c4', '#ec8593')) + p.face(178, 54, 11, 6, 'happy', { drop: 2 });
  });
  P.picture('bluebird', 240, 236, function (o) {
    return bird({ fur: ['#8fd4ff', '#3c93dc'], belly: '#ffe9c9', wing: p.down('#4ea6ea', '#2a71b8'), asleep: o.mood === 'asleep', tail: p.path('M46 140 l-44 -14 l10 34 l40 8z', '#2f7fca') });
  });
  P.picture('owl', 240, 270, function (o) {
    return p.ellipse(120, 156, 84, 98, p.ball('#b98d68', '#76513a')) + p.path('M48 82 l-10 -56 l52 28z M192 82 l10 -56 l-52 28z', '#8b6246') + p.ellipse(120, 188, 52, 58, '#f2dcbc') + p.line('M96 172 q8 8 16 0 M128 172 q8 8 16 0 M112 194 q8 8 16 0 M96 214 q8 8 16 0 M128 214 q8 8 16 0', '#b98d68', 5) +
      p.path('M36 140 q-10 74 34 96 q-6 -54 -12 -100z M204 140 q10 74 -34 96 q6 -54 12 -100z', '#684530') + [-1, 1].map(function (d) {
        return p.circle(120 + d * 38, 104, 38, '#fff1d8') + (o.mood === 'asleep' ? p.line('M' + (120 + d * 38 - 18) + ' 104 q18 16 36 0', '#33263b', 7) : p.circle(120 + d * 38, 104, 26, '#ffcf4a') + p.circle(120 + d * 36, 104, 16, '#33263b', 'class="eye"') + p.circle(120 + d * 36 + 6, 97, 5.5, '#fff')); }).join('') +
      p.path('M108 124 h24 l-12 24z', '#f08c1d', 'stroke="#f08c1d" stroke-width="5" stroke-linejoin="round"') + p.line('M92 254 v10 M106 256 v10 M134 256 v10 M148 254 v10', '#f08c1d', 8);
  });
  P.picture('teddy', 260, 290, function (o) {
    var f = p.ball('#dca878', '#a87043');
    return p.shadow(130, 280, 84) + [-1, 1].map(function (d) { return p.circle(130 + d * 62, 44, 30, f) + p.circle(130 + d * 62, 46, 16, '#f7d4ae') + p.ellipse(130 + d * 76, 188, 24, 40, f, 'transform="rotate(' + d * -28 + ' ' + (130 + d * 76) + ' 188)"') + p.ellipse(130 + d * 58, 256, 36, 28, f) + p.circle(130 + d * 62, 256, 15, '#f7d4ae'); }).join('') +
      p.ellipse(130, 210, 66, 62, f) + p.ellipse(130, 216, 38, 38, '#f7d4ae') + p.circle(130, 92, 74, f) + p.ellipse(130, 118, 34, 26, '#f7d4ae') + p.face(130, 88, 30, 9, o.mood || 'happy', { drop: 4 }) + p.ellipse(130, 108, 11, 8, '#33263b') +
      p.path('M130 164 l-34 -16 v32z M130 164 l34 -16 v32z', '#ff6b6b') + p.circle(130, 164, 9, '#d8434f');
  });
})(globalThis.P);
