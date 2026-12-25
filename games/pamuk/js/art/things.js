// Things in the house, the garden, the farm and the evening.
(function (P) {
  'use strict';
  var p = P.pen;
  var wood = function () { return p.down('#d9a46c', '#a9703f'); }, darkWood = function () { return p.down('#b27a4b', '#7d4e2d'); };

  P.picture('window', 360, 400, function (o) {
    return p.rect(20, 20, 320, 340, 26, '#fff7ea') + p.rect(42, 42, 276, 296, 14, o.open ? p.down('#8fdcff', '#d9f5ff') : p.down('#46558c', '#8a8fc0')) +
      (o.open ? p.circle(250, 110, 40, p.ball('#fff0a0', '#ffb92e')) + p.path('M42 290 Q120 230 200 280 Q260 250 318 276 V338 H42z', '#8fd267') : p.circle(240, 110, 22, '#f7edc0') + [[90, 90], [150, 140], [100, 200]].map(function (s) { return p.circle(s[0], s[1], 4, '#fff'); }).join('')) +
      p.rect(172, 42, 16, 296, 4, '#fff7ea') + p.rect(42, 180, 276, 16, 4, '#fff7ea') +
      (o.open ? p.path('M24 34 h60 q-6 150 -50 230 h-10z M336 34 h-60 q6 150 50 230 h10z', p.down('#ff9fb0', '#f2708a')) : p.path('M24 34 h154 q4 160 -8 300 h-146z M336 34 h-154 q-4 160 8 300 h146z', p.down('#ff9fb0', '#e8637f')) + p.line('M70 50 v270 M120 50 v270 M240 50 v270 M290 50 v270', '#c94c68', 6, 'opacity="0.35"')) +
      p.rect(4, 16, 352, 24, 12, wood()) + p.rect(6, 350, 348, 28, 12, '#ffeed6');
  });
  P.picture('bed', 760, 420, function (o) {
    return p.shadow(380, 408, 350) + p.rect(24, 40, 60, 360, 26, wood()) + p.rect(680, 170, 56, 230, 24, wood()) + p.circle(54, 38, 30, p.ball('#f0c08a', '#a9703f')) + p.circle(708, 166, 26, p.ball('#f0c08a', '#a9703f')) + p.rect(60, 270, 640, 90, 20, darkWood()) +
      p.rect(76, 206, 610, 96, 30, '#fffaf2') + p.rect(100, 150, 220, 100, 44, p.down('#ffffff', '#dfe8fa')) + (o.blanket === false ? '' : blanket(o.tucked));
  });
  function blanket(tucked) {
    var x = tucked ? 220 : 340;
    return p.path('M' + x + ' 214 Q' + (x + 60) + ' 168 ' + (x + 160) + ' 184 Q600 168 690 206 V316 Q600 340 ' + x + ' 318z', p.down('#8d9bf0', '#5a66cc')) + p.path('M' + x + ' 214 Q' + (x + 60) + ' 168 ' + (x + 160) + ' 184 l-6 36 Q' + (x + 70) + ' 210 ' + (x + 2) + ' 250z', '#c9d2ff') +
      [[470, 250], [560, 220], [630, 276], [520, 296]].map(function (s) { return p.path('M' + s[0] + ' ' + (s[1] - 14) + ' l4 10 l11 1 l-8 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8 -7 l11 -1z', '#ffe272'); }).join('');
  }
  /** The blanket alone, to lie over somebody in the bed. */
  P.picture('blanket', 760, 420, function (o) { return blanket(o.tucked); });
  P.picture('lamp', 200, 360, function (o) {
    return (o.on ? p.circle(100, 100, 100, p.glow('#fff2a8/0.95', '#fff2a8/0')) : '') + p.shadow(100, 350, 56) + p.rect(92, 150, 16, 180, 8, wood()) + p.ellipse(100, 336, 54, 16, darkWood()) + p.path('M58 40 h84 l34 118 h-152z', o.on ? p.down('#fff6c4', '#ffd45a') : p.down('#ffd3a0', '#e39a5a')) + p.line('M176 158 h-152', '#d8874a', 8);
  });
  P.picture('clock', 220, 240, function () {
    return p.shadow(110, 232, 66) + p.circle(58, 46, 30, p.ball('#ffd860', '#ee9d1c')) + p.circle(162, 46, 30, p.ball('#ffd860', '#ee9d1c')) + p.line('M56 206 l-16 22 M164 206 l16 22', '#d8434f', 13) + p.circle(110, 132, 90, p.ball('#ff8a80', '#d8434f')) + p.circle(110, 132, 68, '#fffaf0') +
      p.ring(12, 110, 132, p.rect(107, 72, 6, 12, 3, '#c9b8a0')) + p.line('M110 132 V92', '#33263b', 9) + p.line('M110 132 H140', '#d8434f', 7) + p.circle(110, 132, 8, '#33263b');
  });
  P.picture('blocks', 260, 250, function () {
    function block(x, y, a, b, mark) { return p.rect(x, y, 104, 104, 16, p.down(a, b)) + p.rect(x + 14, y + 14, 76, 76, 10, '#ffffff', 'opacity="0.28"') + mark; }
    return p.shadow(130, 242, 116) + block(14, 136, '#ffd860', '#f0a01f', p.circle(66, 188, 24, '#fff')) + block(136, 136, '#7fd1ff', '#3189d6', p.path('M188 162 l26 48 h-52z', '#fff', 'stroke="#fff" stroke-width="5" stroke-linejoin="round"')) + block(76, 28, '#ff9a90', '#dd4152', p.rect(106, 58, 44, 44, 6, '#fff'));
  });
  P.picture('book', 260, 180, function () {
    return p.shadow(130, 170, 112) + p.path('M130 40 Q70 10 14 34 V152 Q70 130 130 158 Q190 130 246 152 V34 Q190 10 130 40z', p.down('#ff8a80', '#c93a50')) + p.path('M130 46 Q76 18 26 38 V140 Q76 120 130 146z', '#fffaf0') + p.path('M130 46 Q184 18 234 38 V140 Q184 120 130 146z', '#fff3dc') +
      p.circle(76, 74, 20, '#ffc93c') + p.path('M40 124 Q76 96 116 126z', '#7cc25a') + p.ring(6, 182, 76, p.ellipse(182, 58, 8, 14, '#f56fa4')) + p.circle(182, 76, 9, '#ffd860') + p.line('M182 88 v36', '#55a344', 6) + p.line('M130 46 V146', '#d9b98f', 4);
  });
  P.picture('ball', 180, 190, function () {
    return p.shadow(90, 180, 60) + p.circle(90, 96, 80, p.ball('#ffffff', '#dfe5f2')) + p.path('M90 16 Q30 96 90 176 Q10 170 10 96 Q14 22 90 16z', '#ff6b6b') + p.path('M90 16 Q150 96 90 176 Q170 170 170 96 Q166 22 90 16z', '#45a8f0') + p.circle(90, 20, 11, '#ffd860') + p.shine(60, 50, 20, 10, -32);
  });

  P.picture('sink', 460, 560, function (o) {
    return p.shadow(230, 548, 150) + p.path('M176 330 h108 l22 214 h-152z', p.down('#ffffff', '#cfdbea')) + p.path('M20 262 h420 q-4 122 -150 122 h-120 q-146 0 -150 -122z', p.down('#ffffff', '#d3e0ef')) + p.rect(6, 246, 448, 34, 17, '#ffffff') + p.line('M230 246 V160 Q230 116 186 120 Q160 124 164 156', '#9fb3c9', 24) + p.line('M224 240 V160 Q224 124 188 128', '#e9f2fb', 7) + p.circle(296, 226, 20, p.ball('#ff9a90', '#dd4152')) +
      (o.on ? p.path('M150 160 h30 q10 50 4 100 h-38 q-4 -50 4 -100z', p.down('#c7ecff/0.95', '#6cc0f2/0.8')) : '');
  });
  P.picture('mirror', 320, 360, function () {
    return p.ellipse(160, 180, 152, 172, wood()) + p.ellipse(160, 180, 126, 146, p.down('#dff5ff', '#a5d8f2')) + p.path('M84 130 L170 56 L200 66 L74 184z M80 220 L220 86 L236 104 L92 248z', '#ffffff', 'opacity="0.5"');
  });
  P.picture('toothbrush', 260, 120, function () {
    return p.group('rotate(-14 130 60)', p.rect(10, 50, 236, 24, 12, p.down('#6ed0ff', '#2a86d1')) + p.rect(184, 26, 54, 28, 6, '#ffffff', 'stroke="#d3e0ef" stroke-width="3"') + p.path('M182 26 q8 -20 20 -8 q8 -16 20 -2 q16 -8 18 12z', '#7fe3c8'));
  });
  P.picture('towel', 240, 320, function () { return p.rect(6, 14, 228, 18, 9, wood()) + p.path('M34 26 h172 v250 q-86 18 -172 0z', p.down('#ffe08a', '#f6b83c')) + p.line('M36 226 q84 18 168 0 M36 250 q84 18 168 0', '#fff', 9) + p.line('M80 40 v170 M150 40 v170', '#e09a22', 5, 'opacity="0.35"'); });
  P.picture('soap', 180, 130, function () { return p.shadow(90, 120, 74) + p.rect(12, 34, 156, 84, 38, p.ball('#ffd0e6', '#f286b7')) + p.shine(66, 56, 34, 9, -8) + p.circle(130, 26, 18, '#e9f8ff', 'opacity="0.9"') + p.circle(154, 48, 11, '#e9f8ff', 'opacity="0.9"') + p.circle(108, 14, 9, '#e9f8ff', 'opacity="0.9"'); });
  P.picture('bubble', 120, 120, function () { return p.circle(60, 60, 56, p.glow('#ffffff/0.05', '#d8f2ff/0.35', '#a9dcff/0.75')) + p.circle(60, 60, 55, 'none', 'stroke="#fff" stroke-width="3" opacity="0.85"') + p.shine(38, 34, 16, 8, -36) + p.circle(82, 84, 5, '#fff', 'opacity="0.7"'); });
  P.picture('rubberDuck', 220, 190, function () {
    return p.path('M20 104 Q8 176 100 180 Q200 178 200 116 Q160 128 146 104 Q90 78 20 104z', p.ball('#fff08a', '#f8b81d')) + p.circle(140, 72, 50, p.ball('#fff4a0', '#fbc02d')) + p.path('M182 66 l34 6 q-2 22 -36 18z', '#f5822a') + p.circle(152, 62, 8, '#33263b') + p.circle(155, 59, 3, '#fff') + p.path('M56 122 q36 -20 62 8 q-14 32 -44 24z', '#f0a51c') + p.shine(118, 42, 14, 7, -30);
  });
  P.picture('tub', 820, 420, function () {
    return p.shadow(410, 404, 330) + p.line('M150 356 v36 M670 356 v36', '#e0a63c', 34) + p.path('M40 130 H780 Q776 370 600 372 H220 Q44 370 40 130z', p.down('#ffffff', '#cddced')) + p.rect(16, 106, 788, 42, 21, '#ffffff') + p.path('M80 180 Q92 320 220 336', 'none', 'stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="0.8"');
  });
  P.picture('foam', 760, 150, function () { return [[60, 90, 50], [130, 66, 58], [214, 88, 54], [300, 62, 60], [390, 86, 56], [474, 62, 60], [560, 88, 54], [640, 66, 56], [704, 92, 46]].map(function (c) { return p.circle(c[0], c[1], c[2], p.ball('#ffffff', '#d5ebfa')); }).join(''); });
  P.picture('toyBoat', 240, 220, function () { return p.path('M126 20 L206 126 H126z', p.down('#ff9a90', '#dd4152')) + p.path('M112 40 L50 126 H112z', '#fff7ea') + p.rect(114, 10, 11, 130, 5, '#9a6440') + p.path('M16 138 H226 Q206 206 160 208 H78 Q34 204 16 138z', p.down('#6ec6ff', '#2a7fca')) + p.line('M36 162 H206', '#fff', 8); });

  P.picture('wardrobe', 420, 620, function (o) {
    var s = p.shadow(210, 608, 200) + p.rect(20, 20, 380, 576, 26, darkWood()) + p.rect(44, 52, 332, 520, 12, '#5f3a24');
    if (o.open) return s + p.rect(44, 96, 332, 12, 6, '#d9a46c') + p.rect(44, 420, 332, 14, 6, '#d9a46c') + p.path('M44 52 L-6 84 V600 L44 572z M376 52 L426 84 V600 L376 572z', wood());
    return s + p.rect(44, 52, 162, 520, 12, wood()) + p.rect(214, 52, 162, 520, 12, wood()) + p.rect(66, 78, 118, 200, 12, '#c48c55', 'opacity="0.55"') + p.rect(236, 78, 118, 200, 12, '#c48c55', 'opacity="0.55"') + p.rect(66, 304, 118, 240, 12, '#c48c55', 'opacity="0.55"') + p.rect(236, 304, 118, 240, 12, '#c48c55', 'opacity="0.55"') + p.circle(190, 320, 13, '#ffd860') + p.circle(230, 320, 13, '#ffd860');
  });
  P.picture('hat', 240, 150, function () { return p.path('M8 116 Q120 64 232 116 Q242 128 226 136 Q120 100 14 136 Q-2 128 8 116z', p.down('#ffe08a', '#f3b63a')) + p.path('M50 106 Q54 20 120 18 Q186 20 190 106 Q120 80 50 106z', p.down('#fff0b8', '#ffd05c')) + p.line('M50 100 Q120 74 190 100', '#ff6b6b', 17); });
  P.picture('scarf', 230, 180, function () { return p.path('M10 34 Q114 84 220 30 L226 66 Q116 122 6 70z', p.down('#ffb52e', '#f08c1d')) + p.path('M150 74 l50 -8 l12 104 l-50 6z', p.down('#ffb52e', '#e67f15')) + p.line('M160 142 l48 -6 M156 118 l48 -6 M56 56 l-8 34 M96 66 l-4 34', '#fff', 9); });
  P.picture('boots', 250, 170, function () { function boot(x) { return p.path('M' + x + ' 26 h62 v74 q44 4 46 44 q0 16 -16 16 h-92z', p.down('#ff7f7f', '#d8434f')) + p.rect(x - 6, 12, 74, 24, 11, '#ffd0d0') + p.rect(x - 4, 150, 114, 14, 7, '#a92f3e') + p.shine(x + 16, 72, 6, 24); } return p.shadow(125, 164, 116) + boot(12) + boot(130); });
  P.picture('shirt', 240, 200, function () { return p.path('M70 18 Q120 50 170 18 L232 62 L200 102 L182 88 V188 H58 V88 L40 102 L8 62z', p.down('#6ec6ff', '#2f8fd6'), 'stroke="#4aa9e8" stroke-width="8" stroke-linejoin="round"') + p.rect(56, 128, 128, 20, 4, '#fff'); });

  P.picture('table', 900, 420, function () { return p.shadow(450, 408, 380) + p.path('M120 110 h60 l-14 294 h-40z M720 110 h60 l-6 294 h-40z', darkWood()) + p.rect(20, 60, 860, 60, 28, wood()) + p.path('M60 60 H840 L800 170 Q740 140 690 172 Q630 140 580 172 Q520 140 470 172 Q410 140 360 172 Q300 140 250 172 Q190 140 110 168z', p.down('#ffffff', '#e2efff')) + p.line('M96 126 Q450 150 806 126', '#ff9fb0', 10, 'stroke-dasharray="2 26"'); });
  P.picture('carrot', 120, 200, function () { return p.path('M60 58 Q36 20 14 18 Q40 6 58 34 Q58 6 74 2 Q80 26 70 40 Q90 16 108 24 Q92 36 74 58z', p.down('#8ed15e', '#46983a')) + p.path('M24 74 Q60 34 96 74 Q92 150 60 196 Q28 150 24 74z', p.ball('#ffb36b', '#ee7420')) + p.line('M34 92 h22 M84 112 h-20 M42 136 h16', '#d95f14', 5) + p.shine(44, 84, 7, 18, 14); });
  P.picture('banana', 190, 150, function () { return p.path('M20 20 Q34 100 170 104 Q184 112 176 126 Q60 158 12 60 Q2 32 20 20z', p.down('#ffeb7a', '#f5bb1e')) + p.path('M10 18 l16 -8 l6 22 l-16 6z M168 104 l16 4 l-4 18 l-10 2z', '#8a6230') + p.line('M34 60 Q70 116 156 118', '#e0a010', 5, 'opacity="0.6"'); });
  P.picture('milk', 130, 180, function (o) { return p.shadow(65, 172, 46) + p.path('M18 14 H112 L102 164 Q65 178 28 164z', '#e8f6ff', 'opacity="0.95"') + (o.empty ? '' : p.path('M23 50 H107 L99 158 Q65 170 31 158z', p.down('#ffffff', '#e8edf8')) + p.ellipse(65, 50, 42, 8, '#ffffff')) + p.line('M34 28 L40 140', '#fff', 7) + p.path('M18 14 H112 L110 40 H20z', '#bfe3f7', 'opacity="0.4"'); });
  P.picture('bread', 200, 150, function () { return p.path('M20 140 V72 Q-6 20 60 16 H146 Q206 20 180 72 V140 Q100 152 20 140z', p.down('#d9995a', '#a9662f')) + p.path('M34 128 V74 Q16 34 62 30 H142 Q184 34 166 74 V128 Q100 138 34 128z', p.down('#fff0cf', '#f3d49c')) + p.path('M56 58 Q100 40 146 60 Q150 104 100 110 Q50 106 56 58z', p.ball('#ff9a90', '#e0364c'), 'opacity="0.85"'); });
  P.picture('strawberry', 130, 150, function () { return p.path('M65 144 Q8 104 14 56 Q24 28 65 34 Q106 28 116 56 Q122 104 65 144z', p.ball('#ff8a80', '#d3213c')) + p.path('M65 40 Q38 48 24 34 Q44 30 48 18 Q58 26 65 8 Q72 26 82 18 Q86 30 106 34 Q92 48 65 40z', '#59ab42') + [[42, 66], [66, 76], [90, 66], [52, 94], [80, 96], [66, 114]].map(function (s) { return p.ellipse(s[0], s[1], 3.5, 5, '#ffe69a'); }).join(''); });
  P.picture('cake', 240, 220, function (o) {
    var n = o.slices == null ? 4 : o.slices;
    var s = p.shadow(120, 212, 110) + p.ellipse(120, 192, 116, 22, p.down('#ffffff', '#cfd9ea'));
    if (!n) return s + p.circle(96, 188, 4, '#d9995a') + p.circle(140, 192, 5, '#d9995a') + p.circle(120, 184, 3, '#ff8fa3');
    var w = 44 * n;
    return s + p.rect(32, 96, w, 92, 12, p.down('#ffe2ad', '#e9b06a')) + p.rect(32, 132, w, 14, 0, '#ff9fb4') + p.path('M32 104 q0 -30 24 -30 h' + (w - 48) + ' q24 0 24 30 v14 q-11 18 -22 0 q-11 18 -22 0' + Array(n).join(' q-11 18 -22 0 q-11 18 -22 0') + 'z', p.down('#ffffff', '#ffe3ee')) +
      Array.apply(null, Array(n)).map(function (_, i) { return p.circle(54 + i * 44, 66, 13, p.ball('#ff8a80', '#d3213c')); }).join('');
  });

  P.picture('house', 620, 640, function (o) {
    return p.shadow(310, 628, 280) + p.rect(430, 60, 60, 120, 10, '#c4705a') + p.rect(70, 270, 480, 350, 24, p.down('#fff6e2', '#f4d9ae')) + p.path('M14 296 Q300 -40 606 296 Q610 330 572 326 Q310 90 48 326 Q8 330 14 296z M60 300 Q310 60 560 300z', p.down('#ff8a72', '#c9434a')) +
      p.path('M244 616 V438 a66 66 0 0 1 132 0 V616z', o.open ? '#5b3b2a' : p.down('#6cc3a0', '#35896c')) + (o.open ? p.path('M244 616 V438 a66 66 0 0 1 20 -47 l-60 40 v206z', p.down('#6cc3a0', '#35896c')) : p.circle(352, 520, 9, '#ffd860') + p.path('M286 440 a24 24 0 0 1 48 0 v14 h-48z', '#d9f3ff')) +
      [120, 420].map(function (x) { return p.rect(x, 400, 84, 90, 16, '#fff') + p.rect(x + 9, 409, 66, 72, 10, o.night ? '#ffe28a' : p.down('#a7e1ff', '#e0f6ff')) + p.line('M' + (x + 42) + ' 409 v72 M' + (x + 9) + ' 445 h66', '#fff', 6) + p.rect(x - 8, 490, 100, 22, 8, '#c98d57') + p.circle(x + 14, 486, 11, '#ff6b6b') + p.circle(x + 42, 482, 11, '#ffd860') + p.circle(x + 70, 486, 11, '#c79bff'); }).join('') + p.circle(310, 270, 34, '#fff') + p.circle(310, 270, 25, o.night ? '#ffe28a' : '#a7e1ff');
  });
  P.picture('mailbox', 180, 320, function (o) { return p.shadow(90, 312, 50) + p.rect(78, 150, 24, 160, 8, darkWood()) + p.path('M20 160 V84 a50 50 0 0 1 50 -50 h50 a50 50 0 0 1 44 50 V160z', p.down('#6ebdf5', '#2a77c2')) + (o.open ? p.path('M20 160 V84 a44 44 0 0 1 88 0 V160z', '#1d4f86') + p.rect(30, 98, 72, 50, 6, '#fffaf0') + p.path('M30 100 l36 28 l36 -28', 'none', 'stroke="#ff6b6b" stroke-width="5"') : p.path('M20 160 V84 a44 44 0 0 1 88 0 V160z', '#8bcdfa') + p.circle(64, 110, 7, '#ffd860')) + p.line('M150 96 V40', '#ff6b6b', 9) + p.rect(124, 22, 30, 26, 5, '#ff6b6b'); });
  P.picture('gift', 240, 250, function (o) {
    return p.shadow(120, 240, 106) + p.rect(26, 104, 188, 128, 16, p.down('#8fd4ff', '#3c93dc')) + p.rect(104, 104, 32, 128, 0, '#ffd860') + (o.open ? p.ellipse(120, 106, 88, 14, '#1f5c96') + p.group('rotate(-24 20 90) translate(-14 -24)', p.rect(14, 66, 212, 44, 14, p.down('#a8dfff', '#4aa1e6')) + p.rect(104, 66, 32, 44, 0, '#ffd860')) :
      p.rect(14, 74, 212, 44, 14, p.down('#a8dfff', '#4aa1e6')) + p.rect(104, 74, 32, 44, 0, '#ffd860') + p.path('M120 74 Q50 70 56 30 Q84 4 120 74z M120 74 Q190 70 184 30 Q156 4 120 74z', p.down('#ffe58a', '#f3aa22')) + p.circle(120, 70, 14, '#f3aa22'));
  });
  P.picture('seed', 120, 160, function () { return p.path('M60 8 Q116 70 96 122 Q60 166 24 122 Q4 70 60 8z', p.ball('#8a7060', '#33261f')) + p.line('M46 40 Q26 84 38 126 M74 40 Q94 84 82 126', '#f6ead6', 8) + p.face(60, 88, 15, 6, 'happy', { ink: '#fff7ea', cheeks: '#ff8fa3', drop: 2.2 }); });

  P.picture('shovel', 130, 340, function () { return p.rect(56, 50, 18, 190, 8, wood()) + p.line('M38 24 h54 l-10 34 h-34z', '#b27a4b', 13) + p.path('M24 220 h82 v60 q-6 40 -41 56 q-35 -16 -41 -56z', p.down('#c9d5e6', '#7f91ab')) + p.line('M65 236 v70', '#fff', 6, 'opacity="0.5"'); });
  P.picture('wateringCan', 320, 260, function (o) {
    var c = o.colours || ['#7fe0c0', '#2fa583'];
    return p.shadow(170, 250, 96) + p.path('M94 112 L30 62 L16 76 L92 176z', p.down(c[0], c[1])) + p.path('M4 74 L40 36 L48 50 L22 92z', c[1]) + p.line('M240 120 Q318 118 296 190 Q280 218 244 214 M120 92 Q170 10 224 92', c[1], 18) + p.path('M92 92 H248 L256 236 Q170 254 84 236z', p.down(c[0], c[1])) + p.ellipse(170, 92, 78, 15, '#1f7a60') + p.ring(6, 170, 168, p.ellipse(170, 146, 10, 16, '#fff')) + p.circle(170, 168, 12, '#ffd860');
  });
  P.picture('wheelbarrow', 400, 260, function () { return p.shadow(200, 250, 160) + p.line('M250 140 L386 96 M130 190 L250 140', '#9a6440', 16) + p.line('M250 160 L270 232', '#7d4e2d', 15) + p.path('M40 70 H290 L236 178 H96z', p.down('#ff9a72', '#d9502f')) + p.path('M56 72 Q110 10 170 44 Q230 14 276 72z', p.down('#a87048', '#7b4f30')) + p.circle(108, 200, 46, '#4b4256') + p.circle(108, 200, 24, '#d5dae6') + p.ring(6, 108, 200, p.rect(105, 180, 6, 20, 2, '#8d97ac')); });
  P.picture('fence', 520, 200, function () { var s = p.rect(0, 70, 520, 26, 10, '#f2e3cd') + p.rect(0, 134, 520, 26, 10, '#f2e3cd'); for (var x = 12; x < 500; x += 72) s += p.path('M' + x + ' 196 V40 l24 -28 l24 28 V196z', p.down('#ffffff', '#e2cfb4')); return s; });
  P.picture('basket', 300, 240, function (o) {
    var n = o.apples || 0, s = p.shadow(150, 230, 120) + p.line('M40 112 Q150 -60 260 112', '#a9703f', 18) + p.ellipse(150, 112, 128, 26, '#6b4228');
    [[92, 100], [150, 92], [208, 100], [120, 70], [178, 70]].slice(0, n).forEach(function (a) { s += p.circle(a[0], a[1], 32, p.ball('#ff8a7a', '#d3213c')) + p.shine(a[0] - 12, a[1] - 12, 6, 9, 20); });
    return s + p.path('M20 112 Q150 156 280 112 L252 220 Q150 244 48 220z', p.down('#e0ad72', '#a9703f')) + p.line('M34 150 Q150 188 266 150 M42 186 Q150 220 258 186 M90 134 L104 228 M150 140 V234 M210 134 L196 228', '#8a5630', 6, 'opacity="0.5"');
  });
  P.picture('barn', 760, 680, function (o) {
    return p.shadow(380, 668, 360) + p.path('M60 660 V290 L200 110 L380 30 L560 110 L700 290 V660z', p.down('#f06a5a', '#b5343c')) + p.path('M36 304 L186 98 L380 10 L574 98 L724 304 L690 318 L548 130 L380 52 L212 130 L70 318z', '#fff3e2') + p.line('M130 330 V650 M200 250 V650 M560 250 V650 M630 330 V650', '#8d2630', 5, 'opacity="0.4"') +
      p.circle(380, 178, 50, '#fff3e2') + p.circle(380, 178, 38, '#6b3a33') + p.rect(228, 330, 304, 330, 12, '#fff3e2') + p.rect(248, 350, 264, 310, 6, o.open ? '#4b2b28' : p.down('#d64b4b', '#a22d38')) + (o.open ? p.path('M248 350 l-90 26 v300 l90 -16z M512 350 l90 26 v300 l-90 -16z', p.down('#d64b4b', '#a22d38')) + p.path('M262 660 q60 -50 236 0z', '#e8bd55') : p.line('M380 350 V660 M254 356 L374 654 M374 356 L254 654 M386 356 L506 654 M506 356 L386 654', '#fff3e2', 12));
  });
  P.picture('hay', 340, 260, function () { return p.shadow(170, 250, 150) + p.rect(16, 50, 308, 196, 46, p.down('#ffe08a', '#dba32f')) + p.line('M50 90 h70 M150 74 h90 M70 130 h120 M210 116 h70 M50 172 h90 M170 184 h110 M90 214 h140', '#b97f1c', 6, 'opacity="0.45"') + p.line('M110 52 V246 M230 52 V246', '#c4705a', 12) + p.line('M60 48 l-14 -24 M120 46 l4 -28 M200 46 l10 -26 M270 50 l16 -22', '#e9b843', 7); });
  P.picture('nest', 700, 320, function () {
    var s = p.shadow(350, 306, 320) + p.path('M20 300 Q0 210 90 170 Q120 80 250 70 Q350 10 460 70 Q590 80 614 172 Q704 214 680 300 Q350 330 20 300z', p.down('#ffe08a', '#d79b2b'));
    for (var i = 0; i < 26; i++) { var x = 60 + i * 23, y = 130 + (i * 67) % 150; s += p.line('M' + x + ' ' + y + ' q26 ' + (i % 2 ? -16 : 14) + ' 58 ' + (i % 3 * 6 - 6), i % 2 ? '#fff0b0' : '#b97f1c', 6, 'opacity="0.55"'); }
    return s + p.line('M96 168 l-34 -26 M150 110 l-20 -34 M560 104 l26 -30 M618 172 l36 -20 M330 48 l-8 -30 M420 56 l18 -28', '#e9b843', 8);
  });
  P.picture('firefly', 120, 120, function () {
    return p.circle(60, 60, 60, p.glow('#fdf6a0/1', '#e6f25a/0.4', '#e6f25a/0')) + p.ellipse(48, 42, 10, 20, '#e8f6ff', 'opacity="0.85" transform="rotate(-30 48 42)"') + p.ellipse(70, 42, 10, 20, '#e8f6ff', 'opacity="0.85" transform="rotate(30 70 42)"') +
      p.ellipse(60, 72, 15, 20, p.down('#6b5a4a', '#f6ec5e')) + p.circle(60, 52, 12, '#4b3c50') + p.circle(56, 50, 3, '#fff') + p.circle(64, 50, 3, '#fff');
  });
  P.picture('grain', 180, 130, function () { return p.shadow(90, 122, 74) + p.path('M30 60 Q90 -14 150 60z', p.ball('#ffe272', '#eaa01c')) + [[66, 44], [90, 34], [114, 46], [80, 54], [104, 56]].map(function (d) { return p.circle(d[0], d[1], 6, '#fff3b0'); }).join('') + p.path('M12 58 H168 Q160 122 90 122 Q20 122 12 58z', p.down('#8fc7f7', '#3a7fc9')); });
  P.picture('bone', 210, 110, function () { return p.group('rotate(-10 105 55)', p.circle(34, 36, 23, '#fff7ea') + p.circle(34, 74, 23, '#f0e2cc') + p.circle(176, 36, 23, '#fff7ea') + p.circle(176, 74, 23, '#f0e2cc') + p.rect(34, 36, 142, 38, 12, p.down('#fffaf0', '#ecdcc2'))); });

  P.picture('umbrella', 420, 460, function (o) {
    if (!o.open) return p.line('M210 60 V400 Q210 440 176 436', '#9a6440', 14) + p.path('M210 40 Q262 200 236 340 Q210 356 184 340 Q158 200 210 40z', p.down('#ff8a80', '#d8434f'));
    return p.line('M210 40 V400 Q210 444 166 440 Q144 436 146 414', '#9a6440', 14) + p.path('M10 214 Q24 34 210 28 Q396 34 410 214 Q376 180 343 214 Q310 180 276 214 Q243 180 210 214 Q177 180 144 214 Q110 180 77 214 Q44 180 10 214z', p.ball('#ff9a90', '#d8434f')) + p.path('M144 214 Q140 90 210 28 Q280 90 276 214 Q243 180 210 214 Q177 180 144 214z', '#ffe08a', 'opacity="0.85"') + p.circle(210, 24, 11, '#ffd860');
  });
  P.picture('kite', 260, 420, function () { return p.line('M130 210 Q90 270 140 310 Q180 350 130 416', '#fff', 5) + p.path('M130 8 L236 110 L130 224 L24 110z', p.down('#ffd860', '#ff9f3a')) + p.path('M130 8 L236 110 H130z M130 224 L24 110 H130z', '#ff6b6b', 'opacity="0.85"') + p.path('M124 280 l-30 -14 v30z M124 280 l30 -14 v30z M160 350 l-28 -14 v28z M160 350 l28 -14 v28z', '#45a8f0') + p.circle(100, 92, 7, '#33263b') + p.circle(160, 92, 7, '#33263b') + p.line('M114 118 q16 16 32 0', '#33263b', 6); });
  P.picture('rug', 900, 260, function (o) { var c = o.colours || ['#ffffff', '#ff8a80']; var s = p.path('M120 20 H780 L880 240 H20z', c[0]); for (var i = 0; i < 6; i++) { var a = 120 + i * 110, b = 20 + i * 143.3; if (i % 2 === 0) s += p.path('M' + a + ' 20 h110 L' + (b + 143.3) + ' 240 h-143.3z', c[1], 'opacity="0.75"'); } return s + p.path('M100 64 H800 L826 122 H74z M50 176 H850 L880 240 H20z', c[1], 'opacity="0.35"'); });
  P.picture('lantern', 160, 260, function (o) {
    return (o.lit ? p.circle(80, 150, 80, p.glow('#ffe88a/1', '#ffd45a/0.45', '#ffd45a/0')) : '') + p.line('M80 0 V60', '#4b3c50', 7) + p.path('M40 84 L80 52 L120 84z', '#5d4a63') + p.rect(38, 84, 84, 126, 18, o.lit ? p.down('#fff6c4', '#ffc63d') : p.down('#8b93b8', '#646c94')) + p.line('M62 86 V208 M98 86 V208', '#5d4a63', 6) + p.rect(32, 204, 96, 20, 9, '#5d4a63') + (o.lit ? p.path('M80 122 Q104 156 80 186 Q56 156 80 122z', '#ff8a3a') : p.rect(74, 158, 12, 34, 4, '#e9e4d6'));
  });
  P.picture('shelf', 420, 60, function () { return p.rect(0, 6, 420, 28, 12, wood()) + p.path('M50 34 h26 v22 q-20 0 -26 -22z M344 34 h26 q-6 22 -26 22z', darkWood()); });
  P.picture('picture', 240, 200, function () { return p.rect(6, 6, 228, 188, 18, wood()) + p.rect(26, 26, 188, 148, 8, p.down('#bfe8ff', '#eefaff')) + p.path('M26 150 Q80 90 140 136 Q180 106 214 130 V174 H26z', '#8fd267') + p.circle(172, 66, 20, '#ffc93c') + p.path('M70 118 q14 -20 0 -34 q-14 14 0 34 M70 118 q18 -8 30 -26 q-22 0 -30 26', '#f56fa4'); });
})(globalThis.P);
