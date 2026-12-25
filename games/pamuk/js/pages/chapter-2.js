// The Little Seed: digging, roots, water and sun, colours, and a caterpillar that changes too.
(function (P) {
  'use strict';

  P.chapter({
    title: { en: 'The Little Seed', tr: 'Minik Tohum' }, cover: ['seed', {}], colour: '#7cc65c',
    pages: [
      {
        place: 'garden', goal: 4,
        note: {
          en: ['Dig, dig, dig!', 'The seed needs a home in the soil. Tap the ground three times to dig, then drop the seed in the hole.',
            'What do we dig with?', 'Is the hole deep now? Deeper?', 'Who lives in the soil? Look for the worm!', 'What is in the wheelbarrow?', 'Dig in the air with your hands: dig, dig, dig!'],
          tr: ['Kaz, kaz, kaz!', 'Tohumun toprakta bir evi olmalı. Üç kere toprağa dokunup kazın, sonra tohumu çukura bırakın.',
            'Neyle kazarız?', 'Çukur derin oldu mu? Daha derin?', 'Toprakta kim yaşar? Solucanı bul!', 'El arabasında ne var?', 'Ellerinizle havada kazın: kaz, kaz, kaz!']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [12, 30, 220], p: [18, 18, 260], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'cloud', pic: 'cloud', at: [62, 24, 250], p: [66, 16, 300], idle: 'float', sound: 'bloop', move: 'nod', bits: 'raindrop' },
          { id: 'fence', pic: 'fence', at: [80, 58, 480], p: [64, 47, 560], sound: 'clunk', move: 'shake' },
          { id: 'bush', pic: 'bush', at: [14, 66, 260], p: [16, 50, 300], with: { berries: true }, sound: 'chirp', move: 'wiggle', bits: 'leaf' },
          { id: 'pamuk', pic: 'pamuk', at: [29, 86, 330], p: [24, 81, 410], with: { shirt: true, hat: true }, sound: 'giggle', move: 'jump' },
          { id: 'hole', pic: 'hole', at: [53, 94, 330], p: [52, 91, 430], sound: 'crunch', move: 'nod', tap: function (s, me, n) {
            if (n > 3) return;
            me.set({ depth: n });
            me.burst('stone', 5, { size: 30 });
            s.get('shovel').act('shake');
            s.step('dig' + n);
            if (n === 3) { s.get('seed').show('jump'); s.play('up'); }
          } },
          { id: 'shovel', pic: 'shovel', at: [42, 86, 120], p: [52, 79, 150], sound: 'clunk', move: 'jump', name: 'shovel' },
          { id: 'seed', pic: 'seed', at: [64, 72, 100], p: [70, 82, 130], hidden: true, idle: 'float', give: 'hole', sound: 'pop', given: function (s) { s.get('hole').burst('heart', 5); } },
          { id: 'wheelbarrow', pic: 'wheelbarrow', at: [79, 86, 330], p: [80, 67, 360], sound: 'engine', move: 'shake' },
          { id: 'worm', pic: 'worm', at: [73, 98, 150], p: [84, 99, 200], sound: 'boing', move: 'wiggle' },
          { id: 'ladybug', pic: 'ladybug', at: [92, 96, 110], p: [16, 95, 150], sound: 'twinkle', move: 'jump' },
          { id: 'bird', pic: 'bluebird', at: [80, 34, 130], p: [46, 34, 150], sound: 'tweet', move: 'fly' }
        ],
        finish: P.cheer
      },
      {
        place: 'underground', goal: 3,
        note: {
          en: ['Under the ground', 'Shh… we are under the ground. It is dark and cosy. Tap the seed three times: little roots grow down to drink water.',
            'Do roots grow up or down?', 'Who is digging with big pink hands?', 'Is it light or dark down here?', 'Count the stones!', 'Curl up very small like a seed, then slowly stretch out your roots.'],
          tr: ['Toprağın altında', 'Şşş… toprağın altındayız. Karanlık ve sıcacık. Tohuma üç kere dokunun: minik kökler su içmek için aşağı uzanır.',
            'Kökler yukarı mı büyür, aşağı mı?', 'Kocaman pembe elleriyle kim kazıyor?', 'Burası aydınlık mı, karanlık mı?', 'Taşları sayalım!', 'Tohum gibi küçücük kıvrılın, sonra yavaşça köklerinizi uzatın.']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [88, 24, 170], p: [82, 15, 220], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'pamuk', pic: 'pamuk', at: [18, 27, 170], p: [22, 26.5, 230], with: { shirt: true, hat: true }, sound: 'giggle', move: 'jump' },
          { id: 'seed', pic: 'roots', on: 'sprout', at: [50, 72, 400], p: [50, 65, 560], with: { grown: 0 }, pad: 12, sound: 'up', move: 'grow', tap: function (s, me, n) {
            if (n > 3) return;
            me.set({ grown: n });
            s.step('root' + n);
            if (n > 1) s.then('roots');
            if (n === 3) s.get('sprout').show('grow');
          } },
          { id: 'sprout', pic: 'plant', at: [50, 28, 170], p: [50, 27, 230], hidden: true, with: { stage: 1 }, pad: 88, sound: 'twinkle', move: 'wiggle', bits: 'star' },
          { id: 'mole', pic: 'mole', at: [18, 72, 270], p: [22, 78, 330], with: { hat: true }, sound: 'giggle', move: 'wiggle', bits: 'stone' },
          { id: 'worm', pic: 'worm', at: [78, 58, 210], p: [80, 46, 250], sound: 'boing', move: 'wiggle' },
          { id: 'worm2', pic: 'worm', name: 'worm', flip: true, at: [30, 95, 170], p: [18, 50, 200], sound: 'boing', move: 'wiggle' },
          { id: 'ladybug', pic: 'ladybug', at: [66, 27, 90], p: [68, 26, 120], sound: 'twinkle', move: 'jump' },
          stone('stone1', [70, 90, 150], [78, 80, 190]), stone('stone2', [85, 82, 110], [50, 88, 140]), stone('stone3', [8, 92, 130], [22, 92, 170]),
          { id: 'snail', pic: 'snail', at: [92, 97, 150], p: [80, 95, 200], sound: 'bloop', move: 'nod' }
        ],
        finish: P.cheer
      },
      {
        place: 'garden', goal: 6,
        note: {
          en: ['Water and sun', 'A plant drinks water and loves the sun. Tap the watering can, the cloud and the sun, two times each. Watch it grow, and grow!',
            'What does the plant drink? What do you drink?', 'First tiny, then taller… is it taller than the snail?', 'How many leaves can you see?', 'What does the sun give us?', 'Grow together: crouch down small, then up on your tiptoes!'],
          tr: ['Su ve güneş', 'Bitki su içer, güneşi sever. Sulama kabına, buluta ve güneşe ikişer kere dokunun. Bakın, büyüyor, büyüyor!',
            'Bitki ne içer? Sen ne içersin?', 'Önce minicik, sonra uzun… Salyangozdan uzun mu?', 'Kaç yaprak görüyorsun?', 'Güneş bize ne verir?', 'Birlikte büyüyün: küçücük çömelin, sonra parmak uçlarınıza kalkın!']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [14, 32, 240], p: [20, 18, 280], idle: 'sway', sound: 'sunrise', move: 'spin', tap: function (s) { help(s, 'sun', 'star'); } },
          { id: 'cloud', pic: 'cloud', at: [73, 26, 290], p: [70, 17, 340], with: { dark: true }, idle: 'float', sound: 'rain', move: 'shake', tap: function (s, me) { me.burst('raindrop', 9, { fall: true }); help(s, 'cloud', 'raindrop'); } },
          { id: 'wateringCan', pic: 'wateringCan', at: [66, 92, 260], p: [74, 70, 330], sound: 'spray', move: 'wiggle', tap: function (s) { help(s, 'can', 'raindrop'); } },
          { id: 'plant', pic: 'plant', name: 'sprout', at: [48, 93, 300], p: [48, 84, 430], with: { stage: 1 }, pad: 88, sound: 'twinkle', move: 'wiggle', bits: 'heart' },
          { id: 'pamuk', pic: 'pamuk', at: [26, 92, 330], p: [20, 78, 370], with: { shirt: true, hat: true }, sound: 'giggle', move: 'jump' },
          { id: 'fence', pic: 'fence', at: [86, 58, 400], p: [80, 47, 400], sound: 'clunk', move: 'shake' },
          { id: 'snail', pic: 'snail', at: [84, 96, 170], p: [78, 92, 220], sound: 'bloop', move: 'nod' },
          { id: 'bee', pic: 'bee', at: [36, 34, 120], p: [46, 32, 150], idle: 'float', sound: 'burner', move: 'fly' },
          { id: 'ladybug', pic: 'ladybug', at: [8, 95, 110], p: [16, 94, 150], sound: 'twinkle', move: 'jump' }
        ],
        finish: P.cheer
      },
      {
        place: 'meadow', goal: 5,
        note: {
          en: ['Five colours', 'The little plant has friends: five sleepy flowers. Tap each bud and say its colour as it opens.',
            'Which flower is red, like an apple?', 'Which is blue, like the sky?', 'Can you find something yellow in the room?', 'What do flowers smell like? Sniff, sniff!', 'Make a fist, then open your fingers slowly: your hand is a flower.'],
          tr: ['Beş renk', 'Minik bitkinin arkadaşları var: uykulu beş çiçek. Her tomurcuğa dokunun ve açılırken rengini söyleyin.',
            'Hangi çiçek elma gibi kırmızı?', 'Hangisi gökyüzü gibi mavi?', 'Odada sarı bir şey bulabilir misin?', 'Çiçekler nasıl kokar? Hımmm!', 'Yumruk yapın, sonra parmaklarınızı yavaşça açın: eliniz bir çiçek.']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [90, 28, 210], p: [82, 16, 250], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'cloud', pic: 'cloud', at: [20, 26, 260], p: [26, 15, 300], idle: 'float', sound: 'bloop', move: 'nod' },
          bloom('red', [15, 78, 200], [18, 57, 260]), bloom('yellow', [31, 88, 200], [50, 60, 260]), bloom('blue', [47, 78, 200], [82, 58, 260]), bloom('purple', [62, 88, 200], [20, 82, 260]), bloom('orange', [76, 78, 200], [50, 86, 260]),
          { id: 'pamuk', pic: 'pamuk', at: [90, 95, 270], p: [82, 90, 340], with: { shirt: true, hat: true }, sound: 'giggle', move: 'jump' },
          { id: 'bee', pic: 'bee', at: [40, 34, 130], p: [30, 26, 160], idle: 'float', sound: 'burner', move: 'fly' },
          { id: 'butterfly', pic: 'butterfly', at: [66, 34, 140], p: [66, 27, 160], idle: 'float', sound: 'twinkle', move: 'fly' },
          { id: 'ladybug', pic: 'ladybug', at: [6, 96, 110], p: [16, 95, 150], sound: 'twinkle', move: 'jump' },
          P.still('grass', [22, 98, 130], [35, 93, 130]), P.still('grass', [54, 99, 140], [62, 98, 150])
        ],
        finish: function (s) { s.get('bee').act('fly'); s.get('butterfly').act('fly'); }
      },
      {
        place: 'garden', goal: 5,
        note: {
          en: ['The hungry caterpillar friend', 'A little green caterpillar is hungry. Give it three leaves. It gets longer, goes to sleep in its cocoon… tap the cocoon, and what comes out?',
            'Is the caterpillar long or short now?', 'What does it eat? Munch, munch!', 'What colour is the butterfly?', 'What was it before?', 'Be a caterpillar on the floor, then a butterfly with big wings.'],
          tr: ['Acıkmış tırtıl', 'Küçük yeşil tırtıl çok aç. Ona üç yaprak verin. Uzar, kozasında uykuya dalar… Kozaya dokunun, içinden ne çıkacak?',
            'Tırtıl şimdi uzun mu, kısa mı?', 'Ne yiyor? Hart hurt!', 'Kelebek ne renk?', 'Daha önce neydi?', 'Yerde tırtıl olun, sonra kocaman kanatlı bir kelebek.']
        },
        actors: [
          { id: 'tree', pic: 'tree', at: [80, 84, 480], p: [70, 58, 600], sound: 'chirp', move: 'wiggle', bits: 'leaf' },
          { id: 'cocoon', pic: 'cocoon', on: 'tree', at: [66, 62, 110], p: [44, 49, 160], z: 90, hidden: true, idle: 'sway', sound: 'heartbeat', move: 'shake', tap: function (s, me) {
            me.burst('star', 9);
            me.hide();
            s.step('butterfly');
            s.get('butterfly').show('pop');
            s.play('magic');
            s.then('butterfly');
          } },
          { id: 'butterfly', pic: 'butterfly', on: 'tree', at: [58, 48, 230], p: [44, 44, 330], z: 91, hidden: true, idle: 'float', sound: 'twinkle', move: 'fly', bits: 'star' },
          { id: 'caterpillar', pic: 'caterpillar', at: [46, 95, 340], p: [44, 84, 480], with: { fed: 0 }, sound: 'boing', move: 'nod' },
          leaf('leaf1', [36, 60, 110], [16, 63, 150]), leaf('leaf2', [47, 56, 110], [40, 64, 150]), leaf('leaf3', [57, 68, 110], [62, 66, 150]),
          { id: 'pamuk', pic: 'pamuk', at: [16, 90, 320], p: [82, 90, 330], with: { shirt: true, hat: true }, sound: 'giggle', move: 'jump' },
          { id: 'sun', pic: 'sun', at: [12, 28, 200], p: [18, 17, 250], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'plant', pic: 'plant', name: 'sprout', at: [30, 84, 190], p: [14, 86, 220], with: { stage: 3 }, pad: 88, sound: 'twinkle', move: 'wiggle' },
          { id: 'snail', pic: 'snail', at: [72, 98, 150], p: [30, 95, 180], sound: 'bloop', move: 'nod' },
          { id: 'bird', pic: 'bluebird', at: [42, 32, 130], p: [44, 20, 150], sound: 'tweet', move: 'fly' }
        ],
        finish: P.cheer
      }
    ]
  });

  function stone(id, at, portrait) {
    return { id: id, pic: 'stone', name: 'stone', at: at, p: portrait, sound: 'clunk', move: 'shake' };
  }

  /** Each helper may water or warm the plant twice; six times make it tall. */
  function help(s, who, bits) {
    var plant = s.get('plant');
    s.step(s.done.indexOf(who + '1') < 0 ? who + '1' : who + '2');
    plant.burst(bits, 6);
    plant.set({ stage: s.done.length >= 6 ? 3 : s.done.length >= 3 ? 2 : 1 });
    plant.act('grow');
  }

  function bloom(colour, at, portrait) {
    return { id: colour, pic: 'flower', at: at, p: portrait, with: { colour: colour }, sound: 'up', move: 'pop', tap: function (s, me) {
      me.set({ open: true });
      s.step(colour);
      me.burst('star', 4);
    } };
  }

  function leaf(id, at, portrait) {
    return { id: id, pic: 'leaf', name: 'leaf', at: at, p: portrait, z: 92, idle: 'sway', give: 'caterpillar', counts: true, given: function (s, me, caterpillar) {
      caterpillar.set({ fed: (caterpillar.options.fed || 0) + 1, mood: 'eat' });
      s.after(700, function () { caterpillar.set({ mood: 'happy' }); });
      if (caterpillar.options.fed < 3) return;
      s.after(1500, function () {
        caterpillar.set({ mood: 'asleep' });
        s.play('lullaby');
        s.after(1400, function () {
          caterpillar.hide();
          s.get('cocoon').show('pop');
          s.step('cocoon');
          s.then('cocoon');
        });
      });
    } };
  }
})(globalThis.P);
