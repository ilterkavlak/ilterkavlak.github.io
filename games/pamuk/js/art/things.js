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
  P.picture('book', 260, 180, function () {
    return p.shadow(130, 170, 112) + p.path('M130 40 Q70 10 14 34 V152 Q70 130 130 158 Q190 130 246 152 V34 Q190 10 130 40z', p.down('#ff8a80', '#c93a50')) + p.path('M130 46 Q76 18 26 38 V140 Q76 120 130 146z', '#fffaf0') + p.path('M130 46 Q184 18 234 38 V140 Q184 120 130 146z', '#fff3dc') +
      p.circle(76, 74, 20, '#ffc93c') + p.path('M40 124 Q76 96 116 126z', '#7cc25a') + p.ring(6, 182, 76, p.ellipse(182, 58, 8, 14, '#f56fa4')) + p.circle(182, 76, 9, '#ffd860') + p.line('M182 88 v36', '#55a344', 6) + p.line('M130 46 V146', '#d9b98f', 4);
  });

  P.picture('mirror', 320, 360, function () {
    return p.ellipse(160, 180, 152, 172, wood()) + p.ellipse(160, 180, 126, 146, p.down('#dff5ff', '#a5d8f2')) + p.path('M84 130 L170 56 L200 66 L74 184z M80 220 L220 86 L236 104 L92 248z', '#ffffff', 'opacity="0.5"');
  });
  P.picture('towel', 240, 320, function (o) { return (o.off ? '' : p.rect(6, 14, 228, 18, 9, wood())) + p.path('M34 26 h172 v250 q-86 18 -172 0z', p.down('#ffe08a', '#f6b83c')) + p.line('M36 226 q84 18 168 0 M36 250 q84 18 168 0', '#fff', 9) + p.line('M80 40 v170 M150 40 v170', '#e09a22', 5, 'opacity="0.35"'); });
  P.picture('bubble', 120, 120, function () { return p.circle(60, 60, 56, p.glow('#ffffff/0.05', '#d8f2ff/0.35', '#a9dcff/0.75')) + p.circle(60, 60, 55, 'none', 'stroke="#fff" stroke-width="3" opacity="0.85"') + p.shine(38, 34, 16, 8, -36) + p.circle(82, 84, 5, '#fff', 'opacity="0.7"'); });
  P.picture('rubberDuck', 220, 190, function () {
    return p.path('M20 104 Q8 176 100 180 Q200 178 200 116 Q160 128 146 104 Q90 78 20 104z', p.ball('#fff08a', '#f8b81d')) + p.circle(140, 72, 50, p.ball('#fff4a0', '#fbc02d')) + p.path('M182 66 l34 6 q-2 22 -36 18z', '#f5822a') + p.circle(152, 62, 8, '#33263b') + p.circle(155, 59, 3, '#fff') + p.path('M56 122 q36 -20 62 8 q-14 32 -44 24z', '#f0a51c') + p.shine(118, 42, 14, 7, -30);
  });
  P.picture('tub', 820, 420, function () {
    return p.shadow(410, 404, 330) + p.line('M150 356 v36 M670 356 v36', '#e0a63c', 34) + p.path('M40 130 H780 Q776 370 600 372 H220 Q44 370 40 130z', p.down('#ffffff', '#cddced')) + p.rect(16, 106, 788, 42, 21, '#ffffff') + p.path('M80 180 Q92 320 220 336', 'none', 'stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="0.8"');
  });
  P.picture('foam', 760, 150, function () { return [[60, 90, 50], [130, 66, 58], [214, 88, 54], [300, 62, 60], [390, 86, 56], [474, 62, 60], [560, 88, 54], [640, 66, 56], [704, 92, 46]].map(function (c) { return p.circle(c[0], c[1], c[2], p.ball('#ffffff', '#d5ebfa')); }).join(''); });

  P.picture('hat', 240, 150, function () { return p.path('M8 116 Q120 64 232 116 Q242 128 226 136 Q120 100 14 136 Q-2 128 8 116z', p.down('#ffe08a', '#f3b63a')) + p.path('M50 106 Q54 20 120 18 Q186 20 190 106 Q120 80 50 106z', p.down('#fff0b8', '#ffd05c')) + p.line('M50 100 Q120 74 190 100', '#ff6b6b', 17); });
  P.picture('boots', 250, 170, function () { function boot(x) { return p.path('M' + x + ' 26 h62 v74 q44 4 46 44 q0 16 -16 16 h-92z', p.down('#ff7f7f', '#d8434f')) + p.rect(x - 6, 12, 74, 24, 11, '#ffd0d0') + p.rect(x - 4, 150, 114, 14, 7, '#a92f3e') + p.shine(x + 16, 72, 6, 24); } return p.shadow(125, 164, 116) + boot(12) + boot(130); });

  /** `buried`: only what shows above the soil. */
  P.picture('carrot', 120, 200, function (o) { return p.path('M60 58 Q36 20 14 18 Q40 6 58 34 Q58 6 74 2 Q80 26 70 40 Q90 16 108 24 Q92 36 74 58z', p.down('#8ed15e', '#46983a')) + p.path(o.buried ? 'M24 74 Q60 34 96 74 Q95 100 88 130 H32 Q25 100 24 74z' : 'M24 74 Q60 34 96 74 Q92 150 60 196 Q28 150 24 74z', p.ball('#ffb36b', '#ee7420')) + p.line('M34 92 h22 M84 112 h-20' + (o.buried ? '' : ' M42 136 h16'), '#d95f14', 5) + p.shine(44, 84, 7, 18, 14); });
  P.picture('carrotPiece', 130, 110, function () { return p.path('M10 44 V72 Q64 118 120 72 V44z', p.down('#f58a35', '#d9641a')) + p.ellipse(65, 44, 55, 30, p.ball('#ffc07c', '#f58a35')) + p.ring(8, 65, 44, p.line('M65 36 V26', '#ffd9a8', 5)) + p.ellipse(65, 44, 13, 8, '#ffd9a8'); });

  P.picture('house', 620, 640, function (o) {
    return p.shadow(310, 628, 280) + p.rect(430, 60, 60, 120, 10, '#c4705a') + p.rect(70, 270, 480, 350, 24, p.down('#fff6e2', '#f4d9ae')) + p.path('M14 296 Q300 -40 606 296 Q610 330 572 326 Q310 90 48 326 Q8 330 14 296z M60 300 Q310 60 560 300z', p.down('#ff8a72', '#c9434a')) +
      p.path('M244 616 V438 a66 66 0 0 1 132 0 V616z', o.open ? '#5b3b2a' : p.down('#6cc3a0', '#35896c')) + (o.open ? p.path('M244 616 V438 a66 66 0 0 1 20 -47 l-60 40 v206z', p.down('#6cc3a0', '#35896c')) : p.circle(352, 520, 9, '#ffd860') + p.path('M286 440 a24 24 0 0 1 48 0 v14 h-48z', '#d9f3ff')) +
      [120, 420].map(function (x) { return p.rect(x, 400, 84, 90, 16, '#fff') + p.rect(x + 9, 409, 66, 72, 10, o.night ? '#ffe28a' : p.down('#a7e1ff', '#e0f6ff')) + p.line('M' + (x + 42) + ' 409 v72 M' + (x + 9) + ' 445 h66', '#fff', 6) + p.rect(x - 8, 490, 100, 22, 8, '#c98d57') + p.circle(x + 14, 486, 11, '#ff6b6b') + p.circle(x + 42, 482, 11, '#ffd860') + p.circle(x + 70, 486, 11, '#c79bff'); }).join('') + p.circle(310, 270, 34, '#fff') + p.circle(310, 270, 25, o.night ? '#ffe28a' : '#a7e1ff');
  });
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
  P.picture('grain', 180, 130, function () { return p.shadow(90, 122, 74) + p.path('M30 60 Q90 -14 150 60z', p.ball('#ffe272', '#eaa01c')) + [[66, 44], [90, 34], [114, 46], [80, 54], [104, 56]].map(function (d) { return p.circle(d[0], d[1], 6, '#fff3b0'); }).join('') + p.path('M12 58 H168 Q160 122 90 122 Q20 122 12 58z', p.down('#8fc7f7', '#3a7fc9')); });

  P.picture('rug', 900, 260, function (o) { var c = o.colours || ['#ffffff', '#ff8a80']; var s = p.path('M120 20 H780 L880 240 H20z', c[0]); for (var i = 0; i < 6; i++) { var a = 120 + i * 110, b = 20 + i * 143.3; if (i % 2 === 0) s += p.path('M' + a + ' 20 h110 L' + (b + 143.3) + ' 240 h-143.3z', c[1], 'opacity="0.75"'); } return s + p.path('M100 64 H800 L826 122 H74z M50 176 H850 L880 240 H20z', c[1], 'opacity="0.35"'); });
  P.picture('lantern', 160, 260, function (o) {
    return (o.lit ? p.circle(80, 150, 80, p.glow('#ffe88a/1', '#ffd45a/0.45', '#ffd45a/0')) : '') + p.line('M80 0 V60', '#4b3c50', 7) + p.path('M40 84 L80 52 L120 84z', '#5d4a63') + p.rect(38, 84, 84, 126, 18, o.lit ? p.down('#fff6c4', '#ffc63d') : p.down('#8b93b8', '#646c94')) + p.line('M62 86 V208 M98 86 V208', '#5d4a63', 6) + p.rect(32, 204, 96, 20, 9, '#5d4a63') + (o.lit ? p.path('M80 122 Q104 156 80 186 Q56 156 80 122z', '#ff8a3a') : p.rect(74, 158, 12, 34, 4, '#e9e4d6'));
  });
  P.picture('picture', 240, 200, function () { return p.rect(6, 6, 228, 188, 18, wood()) + p.rect(26, 26, 188, 148, 8, p.down('#bfe8ff', '#eefaff')) + p.path('M26 150 Q80 90 140 136 Q180 106 214 130 V174 H26z', '#8fd267') + p.circle(172, 66, 20, '#ffc93c') + p.path('M70 118 q14 -20 0 -34 q-14 14 0 34 M70 118 q18 -8 30 -26 q-22 0 -30 26', '#f56fa4'); });
})(globalThis.P);
