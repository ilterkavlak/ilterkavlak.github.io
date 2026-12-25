// Goodnight, Sunflower: the flower opens at last, the day ends, and Pamuk says goodnight to everything.
(function (P) {
  'use strict';
  var a = P.actor;

  P.chapter({
    title: { en: 'Goodnight, Sunflower', tr: 'İyi Geceler Ayçiçeği' }, about: { en: 'The flower at last, and going to bed', tr: 'Sonunda çiçek, sonra uyku' }, cover: ['moon', {}], colour: '#7d7bd0',
    pages: [
      {
        place: 'garden', title: { en: 'The flower wakes up', tr: 'Çiçek uyanıyor' },
        tale: [
          { en: 'One warm morning, Pamuk runs to the plant. Something is moving!', tr: 'Ilık bir sabah Pamuk bitkiye koşuyor. Bir şey kıpırdıyor!' },
          { tap: 'sunflower', times: 3, words: ['sprout', 'sprout', 'sunflower'], en: 'The bud opens… slowly… slowly… A big yellow sunflower!', tr: 'Tomurcuk açılıyor… yavaş… yavaş… Kocaman, sarı bir ayçiçeği!', move: 'grow', does: function (s, me, n) {
            if (n > 1) me.set({ stage: n + 3 });
            if (n === 3) { me.rename('sunflower'); s.get('pamuk').act('jump'); }
          } },
          { tap: 'mama', needs: true, en: '“She was asleep in the little seed,” says Mummy. “You looked after her so well.”', tr: '“Minik tohumun içinde uyuyordu,” diyor annesi. “Ona çok iyi baktın.”' },
          { tap: 'bee', en: 'Buzz! Bee comes to say hello.', tr: 'Vızz! Arı merhaba demeye geliyor.', does: function (s, me) { me.moveTo([60, 36, 140], [66, 31, 190], 1500); } }
        ],
        ask: {
          en: ['Do you remember the little seed?', 'Who is taller, Pamuk or the sunflower?', 'Make a fist. Open it slowly: your hand is a flower!'],
          tr: ['Minik tohumu hatırlıyor musun?', 'Kim daha uzun: Pamuk mu, ayçiçeği mi?', 'Yumruk yapın. Yavaşça açın: eliniz bir çiçek!']
        },
        actors: [
          a('sun', [13, 32, 220], [18, 16, 240], { idle: 'sway', move: 'spin' }),
          a('sunflower', [50, 97, 500], [50, 84, 740], { pic: 'plant', name: 'sprout', z: 60, with: { stage: 4 }, badge: 14 }),
          a('pamuk', [26, 95, 360], [20, 88, 390], { with: { shirt: true, hat: true }, move: 'jump' }),
          a('mama', [76, 94, 380], [81, 87, 410], { }),
          a('bee', [90, 40, 140], [84, 22, 190], { z: 99, idle: 'float', move: 'wiggle' })
        ]
      },
      {
        place: 'sunset', title: { en: 'Goodnight, sun', tr: 'İyi geceler güneş' },
        tale: [
          { en: 'They play all day long. Now the sky is pink.', tr: 'Bütün gün oynuyorlar. Şimdi gökyüzü pembe.' },
          { tap: 'sun', en: 'Goodnight, sun. Down, down, down it goes.', tr: 'İyi geceler güneş. Aşağı, aşağı, aşağı iniyor.', move: 'set', takes: 1500, does: function (s, me) { s.shade(0.3); s.after(1500, function () { me.hide(); s.get('moon').show('grow'); }); } },
          { tap: ['lantern1', 'lantern2', 'lantern3'], words: P.numbers, en: 'It is getting dark. Light the lanterns: one, two, three.', tr: 'Hava kararıyor. Fenerleri yak: bir, iki, üç.', does: function (s, me) { me.set({ lit: true }); } },
          { tap: 'owl', en: '“Hoo, hoo!” Owl is just waking up.', tr: '“Hu, huu!” Baykuş ise yeni uyanıyor.', does: function (s, me) { me.set({ mood: 'happy' }); } }
        ],
        ask: {
          en: ['Where did the sun go?', 'Who is awake at night?', 'Walk home on tiptoes, very quietly. Shh…'],
          tr: ['Güneş nereye gitti?', 'Geceleri kim uyanık?', 'Parmak uçlarınızda, sessizce eve yürüyün. Şşş…']
        },
        actors: [
          a('sun', [80, 42, 260], [78, 28, 300], { idle: 'sway' }),
          a('moon', [88, 28, 190], [84, 17, 230], { light: true, hidden: true, idle: 'float', move: 'nod' }),
          a('house', [52, 59, 330], [50, 43, 400], { with: { night: true }, move: 'nod', tap: P.toggleOpen }),
          a('tree', [15, 84, 440], [18, 60, 460], { with: { colours: ['#7fa678', '#3f6b56'] }, move: 'wiggle' }),
          a('owl', [16, 54, 170], [20, 42, 200], { on: 'tree', z: 85, with: { mood: 'asleep' }, move: 'nod' }),
          lantern(1, [34, 74, 125], [22, 76, 165]), lantern(2, [71, 76, 130], [80, 67, 165]), lantern(3, [82, 97, 160], [80, 92, 200]),
          a('pamuk', [44, 95, 300], [34, 90, 360], { with: { shirt: true, scarf: true }, move: 'jump' }),
          a('mama', [60, 93, 330], [57, 87, 390], { })
        ]
      },
      {
        place: 'bathroom', title: { en: 'Splash!', tr: 'Şap!' },
        tale: [
          { tap: 'tub', sound: 'splash', en: 'Splash! Into the warm bath goes Pamuk.', tr: 'Şap! Pamuk sıcacık banyoya giriyor.', move: 'nod', does: function (s) { s.get('foam').show('grow').burst('bubble', 9); s.get('pamuk').set({ mood: 'happy' }).act('jump'); } },
          { tap: ['bubble1', 'bubble2', 'bubble3', 'bubble4'], free: true, en: 'Big bubbles, little bubbles… pop them, softly.', tr: 'Büyük baloncuk, küçük baloncuk… yavaşça patlat.', does: function (s, me) { me.burst('bubble', 6, { size: 34 }); me.hide(); } },
          { tap: 'towel', needs: true, en: 'Dry your ears, dry your nose, dry your ten little toes. All dry!', tr: 'Havluyla kulaklarını, burnunu, bir de ayak parmaklarını kurula. İşte, kupkuru!', does: function (s, me) {
            s.get('foam').hide();
            me.on = 'tub';
            me.spec.z = 60;
            me.set({ off: true }).moveTo([50, 91, 270], [50, 72, 300], 900, function () { s.get('pamuk').act('wiggle'); });
          } }
        ],
        ask: {
          en: ['What do you wash first?', 'Which toy is in your bath?', 'Pretend to dry off together, from your ears to your toes.'],
          tr: ['İlk önce nereni yıkarsın?', 'Senin banyonda hangi oyuncak var?', 'Birlikte kurulanıyormuş gibi yapın: kulaklardan ayak parmaklarına kadar.']
        },
        actors: [
          a('mirror', [11, 48, 220], [20, 27, 270], { move: 'nod' }),
          a('towel', [88, 52, 220], [82, 30, 260], { move: 'wiggle' }),
          a('pamuk', [50, 76, 360], [50, 66, 450], { on: 'tub', z: 50, move: 'wiggle' }),
          a('foam', [50, 71, 800], [50, 60, 800], { on: 'tub', z: 60, hidden: true, move: 'nod' }),
          a('tub', [50, 97, 900], [50, 76, 900], { z: 70, move: 'nod', badge: 40 }),
          a('rubberDuck', [31, 65, 160], [20, 55, 190], { on: 'tub', z: 59, idle: 'bob', move: 'jump' }),
          bubble(1, [26, 34, 150], [16, 43, 180]), bubble(2, [37, 26, 110], [42, 20, 130]), bubble(3, [64, 30, 160], [63, 25, 170]), bubble(4, [74, 44, 110], [80, 44, 150]),
          a('teddy', [10, 96, 220], [22, 92, 270], { move: 'jump' })
        ]
      },
      {
        place: 'nightRoom', title: { en: 'Not sleepy!', tr: 'Uykum yok!' },
        tale: [
          { en: '“But I am not sleepy,” says Pamuk.', tr: '“Ama benim hiç uykum yok,” diyor Pamuk.' },
          { tap: 'book', en: '“One more story?” Mummy reads about a little seed.', tr: '“Bir masal daha?” Annesi minik bir tohumun masalını okuyor.', does: function (s) { s.get('mama').act('nod'); } },
          { tap: 'teddy', en: '“Where is Teddy?” Here is Teddy!', tr: '“Ayıcık nerede?” İşte ayıcık!', does: function (s, me) { me.moveTo([78, 77, 170], [68, 68, 190], 900); me.spec.z = 60; } },
          { tap: 'mama', needs: true, en: '“And a kiss?” One kiss on the nose. Pamuk yawns…', tr: '“Bir de öpücük?” Burnuna bir öpücük. Pamuk esniyor…', does: function (s) { s.get('pamuk').burst('heart', 3).set({ mood: 'wow' }); s.after(1500, function () { s.get('pamuk').set({ mood: 'happy' }); }); } }
        ],
        ask: {
          en: ['What do you do before you go to bed?', 'Who sleeps next to you?', 'Do a big, slow yawn together.'],
          tr: ['Yatmadan önce neler yaparsın?', 'Senin yanında kim uyuyor?', 'Ağzınızı kocaman açıp birlikte yavaşça esneyin.']
        },
        open: function (s) { s.shade(0.08); },
        actors: [
          a('lamp', [92, 80, 210], [88, 58, 240], { light: true, with: { on: true }, move: 'nod' }),
          a('bed', [62, 88, 800], [52, 78, 880], { z: 50, with: { blanket: false }, move: 'nod' }),
          a('pamuk', [49, 71, 240], [33, 66.5, 270], { pic: 'pamukHead', on: 'bed', z: 51, with: { cap: true }, idle: 'breathe', move: 'nod' }),
          a('blanket', [62, 88, 800], [52, 78, 880], { on: 'bed', z: 52, with: { tucked: false }, move: 'nod' }),
          a('mama', [22, 96, 400], [22, 95, 430], { z: 96 }),
          a('book', [38, 95, 230], [52, 96, 260], { z: 97, move: 'pop' }),
          a('teddy', [79, 98, 200], [82, 95, 240], { z: 97, move: 'jump' })
        ]
      },
      {
        place: 'nightWindow', title: { en: 'Goodnight, everyone', tr: 'Herkese iyi geceler' },
        tale: [
          { en: 'Pamuk looks out of the window and whispers.', tr: 'Pamuk pencereden bakıyor ve fısıldıyor.' },
          { tap: 'moon', en: '“Goodnight, moon.”', tr: '“İyi geceler ay.”', does: function (s, me) { me.set({ mood: 'asleep' }); } },
          { tap: ['star1', 'star2', 'star3'], en: '“Goodnight, stars.”', tr: '“İyi geceler yıldızlar.”', does: function (s, me) { me.set({ lit: true }); } },
          { tap: 'sunflower', en: '“Goodnight, sunflower. See you tomorrow.”', tr: '“İyi geceler ayçiçeği. Yarın görüşürüz.”', does: function (s, me) { me.set({ stage: 6, mood: 'asleep' }); } },
          { tap: 'teddy', en: '“Goodnight, Teddy.”', tr: '“İyi geceler ayıcık.”', does: function (s, me) { me.set({ mood: 'asleep' }); } }
        ],
        ask: {
          en: ['What can you see out of your window at night?', 'Who do you want to say goodnight to?', 'Whisper goodnight to everything in your room.'],
          tr: ['Geceleri pencerenden ne görüyorsun?', 'Kime iyi geceler demek istersin?', 'Odadaki her şeye fısıldayarak iyi geceler deyin.']
        },
        actors: [
          a('moon', [74, 36, 260], [72, 23, 250], { with: { mood: 'happy' }, idle: 'float', move: 'nod' }),
          star(1, [24, 26, 130], [22, 15, 170]), star(2, [43, 20, 130], [42, 24, 170]), star(3, [55, 38, 130], [24, 34, 170]),
          a('sunflower', [34, 78, 290], [70, 70, 350], { pic: 'plant', with: { stage: 6 }, idle: 'sway', move: 'nod', badge: 14 }),
          a('pamuk', [54, 99, 350], [34, 91, 440], { with: { cap: true }, z: 97, move: 'nod' }),
          a('teddy', [74, 98, 230], [74, 91, 280], { z: 97, move: 'nod' })
        ]
      },
      {
        place: 'nightRoom', title: { en: 'Goodnight, Pamuk', tr: 'İyi geceler Pamuk' },
        tale: [
          { tap: 'blanket', en: 'Pull up the blanket, soft and warm.', tr: 'Battaniyeyi çek, yumuşacık, sıcacık.', does: function (s, me) { me.set({ tucked: true }); } },
          { tap: 'lamp', en: 'Turn off the lamp. It is quiet now.', tr: 'Lambayı söndür. Artık her yer sessiz.', does: function (s, me) { me.set({ on: false }); s.shade(0.45); } },
          { tap: 'pamuk', needs: true, en: 'Pamuk’s eyes close… slowly… slowly…', tr: 'Pamuk gözlerini kapatıyor… yavaş… yavaş…', does: function (s, me) { me.set({ mood: 'asleep' }); s.shade(0.55); } },
          { en: 'Goodnight, Pamuk. Goodnight, little one.', tr: 'İyi geceler Pamuk. İyi geceler minik kuşum.' }
        ],
        ask: {
          en: ['What did we do today?', 'What was the nicest thing?', 'Turn off your lamp, and close your eyes…'],
          tr: ['Bugün neler yaptık?', 'En güzeli neydi?', 'Lambanızı söndürün ve gözlerinizi kapatın…']
        },
        open: function (s) { s.shade(0.1); },
        actors: [
          a('window', [22, 58, 340], [30, 36, 380], { with: { open: false }, move: 'nod' }),
          a('bed', [60, 90, 840], [52, 76, 900], { z: 50, with: { blanket: false }, move: 'nod' }),
          a('pamuk', [46.5, 72, 250], [32.5, 64, 275], { pic: 'pamukHead', on: 'bed', z: 51, with: { cap: true }, idle: 'breathe', move: 'nod' }),
          a('teddy', [58, 73.5, 170], [51, 64.5, 185], { on: 'bed', z: 51, with: { mood: 'asleep' }, move: 'nod' }),
          a('blanket', [60, 90, 840], [52, 76, 900], { on: 'bed', z: 52, with: { tucked: false }, move: 'nod', badge: 52 }),
          a('lamp', [92, 84, 220], [86, 95, 270], { light: true, with: { on: true }, move: 'nod' })
        ]
      }
    ]
  });

  function lantern(n, at, portrait) {
    return a('lantern' + n, at, portrait, { pic: 'lantern', name: 'lantern', light: true, move: 'pop' });
  }

  function bubble(n, at, portrait) {
    return a('bubble' + n, at, portrait, { pic: 'bubble', name: 'bubble', z: 90, idle: 'float' });
  }

  function star(n, at, portrait) {
    return a('star' + n, at, portrait, { pic: 'star', name: 'star', with: { lit: false }, idle: 'twinkle', move: 'pop' });
  }
})(globalThis.P);
