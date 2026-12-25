// Good Morning: waking up, washing, dressing, breakfast, and a present.
(function (P) {
  'use strict';
  var still = P.still;

  P.chapter({
    title: { en: 'Good Morning', tr: 'Günaydın' }, cover: ['pamuk', { hat: true, shirt: true }], colour: '#ffb84d',
    pages: [
      {
        place: 'bedroom', goal: 4,
        note: {
          en: ['Wake up, Pamuk!', 'It is morning, but the little rabbit Pamuk is still asleep. Tap the curtains to let the sun in, then tap Pamuk three times: a wiggle, a big yawn, and up!',
            'Where are Pamuk’s long ears? Where are yours?', 'Is it dark or light outside now?', 'What does the clock say? Ring, ring!', 'Which block is yellow? Which one is blue?', 'Stretch your arms up high, like Pamuk.'],
          tr: ['Uyan Pamuk!', 'Sabah oldu ama küçük tavşan Pamuk hâlâ uyuyor. Perdelere dokunun, güneş girsin; sonra Pamuk’a üç kere dokunun: bir kıpırdanma, kocaman bir esneme ve hop!',
            'Pamuk’un uzun kulakları nerede? Seninkiler nerede?', 'Dışarısı karanlık mı, aydınlık mı?', 'Saat ne diyor? Zırrr!', 'Hangi küp sarı? Hangisi mavi?', 'Pamuk gibi kollarınızı yukarı uzatıp gerinin.']
        },
        open: function (s) { s.shade(0.45); },
        actors: [
          { id: 'window', pic: 'window', at: [24, 56, 330], p: [27, 37, 370], sound: 'sunrise', move: 'nod', tap: function (s, me) {
            me.set({ open: !me.options.open });
            s.shade(me.options.open ? 0 : 0.45);
            s.step('window');
          } },
          { id: 'picture', pic: 'picture', at: [58, 32, 200], p: [72, 22, 230], sound: 'magic', move: 'wiggle', bits: 'heart' },
          { id: 'bed', pic: 'bed', at: [66, 84, 740], p: [50, 76, 800], z: 50, with: { blanket: false }, sound: 'boing', move: 'nod' },
          { id: 'pamuk', pic: 'pamukHead', on: 'bed', at: [53.5, 68, 215], p: [32, 65.5, 235], z: 51, with: { mood: 'asleep' }, idle: 'breathe', sound: 'purr', move: 'wiggle', tap: function (s, me, n) {
            if (n > 3) { s.play('giggle'); return; }
            s.step('wake' + n);
            if (n === 2) { me.set({ mood: 'wow' }); s.play('hello'); }
            if (n === 3) {
              s.get('blanket').hide();
              me.become('pamuk');
              me.on = null;
              me.place([46, 92, 290], [30, 92, 340]);
              me.node.style.setProperty('--lz', 95);
              me.node.style.setProperty('--pz', 95);
              me.act('jump');
              s.play('up');
              s.then('goodMorning');
            }
          } },
          { id: 'blanket', pic: 'blanket', on: 'bed', at: [66, 84, 740], p: [50, 76, 800], z: 52, with: { tucked: true }, sound: 'whoosh', move: 'nod' },
          { id: 'clock', pic: 'clock', at: [90, 45, 150], p: [88, 45, 180], sound: 'bicycleBell', move: 'shake' },
          { id: 'lamp', pic: 'lamp', at: [92, 84, 180], p: [90, 96, 200], light: true, sound: 'tick', move: 'nod', tap: function (s, me) { me.set({ on: !me.options.on }); } },
          { id: 'teddy', pic: 'teddy', at: [29, 88, 220], p: [60, 90, 230], sound: 'giggle', move: 'jump', bits: 'heart' },
          { id: 'blocks', pic: 'blocks', at: [10, 92, 200], p: [73, 99, 200], sound: 'clunk', move: 'shake' },
          { id: 'book', pic: 'book', at: [70, 96, 210], p: [30, 99, 190], sound: 'magic', move: 'pop', bits: 'star' }
        ],
        finish: P.cheer
      },
      {
        place: 'bathroom', goal: 5,
        note: {
          en: ['Splash, splash, clean!', 'Pamuk has mud on the forehead, the cheek, the tummy and the hand. Turn the water on, then tap the mud to wash it away.',
            'Where is the mud? On the cheek? On the tummy?', 'Is the water warm or cold? Drip, drop!', 'What do we wash our hands with?', 'What colour is the towel?', 'Pretend to wash together: hands, face, ears, tummy.'],
          tr: ['Şıp şıp, tertemiz!', 'Pamuk’un alnında, yanağında, karnında ve elinde çamur var. Suyu açın, sonra çamurlara dokunup yıkayın.',
            'Çamur nerede? Yanağında mı? Karnında mı?', 'Su sıcak mı, soğuk mu? Şıp şıp!', 'Ellerimizi neyle yıkarız?', 'Havlu ne renk?', 'Birlikte yıkanıyormuş gibi yapın: eller, yüz, kulaklar, karın.']
        },
        actors: [
          { id: 'mirror', pic: 'mirror', at: [28, 42, 260], p: [27, 28, 300], sound: 'twinkle', move: 'nod', bits: 'star' },
          { id: 'towel', pic: 'towel', at: [90, 56, 200], p: [84, 34, 230], sound: 'whoosh', move: 'wiggle' },
          { id: 'sink', pic: 'sink', at: [28, 90, 370], p: [28, 64, 420], sound: 'splash', move: 'nod', tap: function (s, me) {
            me.set({ on: !me.options.on });
            s.step('water');
            if (me.options.on) me.burst('raindrop', 6);
          } },
          { id: 'pamuk', pic: 'pamuk', at: [58, 93, 370], p: [54, 92, 520], with: { mud: [0, 1, 2, 3], mood: 'sad' }, sound: 'giggle', move: 'wiggle' },
          mud(0, [54.5, 64.2], [46, 66.7]), mud(1, [61.5, 71.6], [62, 73.2]), mud(2, [58, 86.4], [54, 86.1]), mud(3, [62.8, 86.4], [64.7, 86.1]),
          { id: 'toothbrush', pic: 'toothbrush', at: [47, 24, 200], p: [58, 20, 240], sound: 'crunch', move: 'shake', bits: 'bubble', tap: function (s) { s.get('pamuk').act('nod'); } },
          { id: 'soap', pic: 'soap', at: [78, 94, 160], p: [86, 97, 180], sound: 'bubbles', move: 'jump', bits: 'bubble', count: 8 },
          { id: 'rubberDuck', pic: 'rubberDuck', at: [90, 92, 180], p: [14, 97, 200], sound: 'quack', move: 'jump' },
          { id: 'bubble', pic: 'bubble', at: [73, 30, 120], p: [56, 34, 130], idle: 'float', sound: 'pop', move: 'pop', bits: 'bubble' }
        ],
        finish: function (s) { s.get('pamuk').set({ mood: 'happy' }).act('jump'); s.play('giggle'); }
      },
      {
        place: 'dressing', goal: 5,
        note: {
          en: ['What shall we wear?', 'Open the wardrobe. Give Pamuk the clothes: tap each one, or drag it over. First the jumper, then the boots…',
            'What do we put on our feet?', 'Which one is yellow? Which one is red?', 'Where does the hat go?', 'What are you wearing today?', 'Name your own clothes from head to toe.'],
          tr: ['Ne giysek?', 'Dolabı açın. Giysileri Pamuk’a verin: dokunun ya da üstüne sürükleyin. Önce kazak, sonra çizmeler…',
            'Ayaklarımıza ne giyeriz?', 'Hangisi sarı? Hangisi kırmızı?', 'Şapka nereye takılır?', 'Sen bugün ne giydin?', 'Kendi giysilerinizi baştan ayağa sayın.']
        },
        actors: [
          { id: 'wardrobe', pic: 'wardrobe', at: [22, 86, 430], p: [31, 58, 520], sound: 'door', move: 'nod', tap: function (s, me) {
            if (me.options.open) return;
            me.set({ open: true });
            s.step('open');
            ['hat', 'scarf', 'shirt', 'boots'].forEach(function (id, i) { s.after(200 + i * 160, function () { s.get(id).show(); s.play('pop'); }); });
          } },
          wear('hat', [22, 34, 170], [31, 20.5, 210]), wear('shirt', [22, 54, 170], [31, 34, 210]), wear('scarf', [22, 65, 150], [31, 44, 190]), wear('boots', [22, 81, 170], [31, 54.5, 200]),
          { id: 'mirror', pic: 'mirror', at: [88, 56, 230], p: [82, 32, 270], sound: 'twinkle', move: 'nod', bits: 'star' },
          { id: 'pamuk', pic: 'pamuk', at: [61, 94, 390], p: [50, 93, 500], sound: 'giggle', move: 'jump' },
          { id: 'teddy', pic: 'teddy', at: [87, 90, 210], p: [85, 88, 230], sound: 'hello', move: 'jump' },
          { id: 'ball', pic: 'ball', at: [42, 96, 140], p: [14, 92, 170], sound: 'boing', move: 'spin' },
          { id: 'clock', pic: 'clock', at: [44, 30, 140], p: [80, 47, 170], sound: 'bicycleBell', move: 'shake' }
        ],
        finish: function (s) { s.get('pamuk').act('spin'); s.play('giggle'); }
      },
      {
        place: 'kitchen', goal: 6,
        note: {
          en: ['Yummy breakfast', 'Mummy made breakfast. Pamuk is hungry! Give Pamuk the food, one by one, and count: one, two, three, four, five, six.',
            'What is orange and crunchy?', 'Which food is long and yellow?', 'What do you like for breakfast?', 'How many did Pamuk eat?', 'Make eating sounds together: crunch, crunch, gulp!'],
          tr: ['Nefis kahvaltı', 'Annesi kahvaltı hazırlamış. Pamuk acıkmış! Yiyecekleri tek tek verin ve sayın: bir, iki, üç, dört, beş, altı.',
            'Turuncu ve kıtır kıtır olan ne?', 'Hangisi uzun ve sarı?', 'Sen kahvaltıda ne seversin?', 'Pamuk kaç tane yedi?', 'Birlikte yemek sesleri çıkarın: hart, hurt, lıkır lıkır!']
        },
        actors: [
          { id: 'window', pic: 'window', at: [14, 46, 250], p: [22, 24, 290], with: { open: true }, sound: 'chirp', move: 'nod', bits: 'leaf' },
          { id: 'mama', pic: 'mama', on: 'table', at: [85, 80, 350], p: [74, 72, 430], sound: 'kiss', move: 'bounce', bits: 'heart' },
          { id: 'pamuk', pic: 'pamuk', on: 'table', at: [46, 66, 340], p: [30, 72, 410], with: { shirt: true }, sound: 'giggle', move: 'jump' },
          { id: 'table', pic: 'table', at: [50, 99, 1050], p: [50, 88, 980], z: 80, sound: 'clunk', move: 'nod' },
          feed('apple', [24, 61, 105], [13, 65.5, 120]), feed('banana', [34, 61.5, 140], [28, 66, 150]), feed('carrot', [46, 62, 85], [44, 66.5, 100]),
          feed('bread', [57, 61.5, 130], [60, 66, 150]), feed('strawberry', [67, 61.5, 90], [75, 66, 100]), feed('milk', [75, 61.5, 90], [88, 66, 100]),
          { id: 'cat', pic: 'cat', at: [8, 96, 200], p: [18, 98, 240], z: 97, sound: 'meow', move: 'wiggle' },
          { id: 'clock', pic: 'clock', at: [64, 30, 130], p: [55, 20, 160], sound: 'bicycleBell', move: 'shake' }
        ],
        finish: function (s) { s.get('pamuk').set({ mood: 'happy' }).act('jump'); s.play('giggle'); }
      },
      {
        place: 'meadow', goal: 3,
        note: {
          en: ['A present!', 'Outside, Mummy has a present for Pamuk. What could it be? Tap the box three times to open it. A little seed!',
            'What do you think is in the box?', 'Is the seed big or small?', 'Who is slow: the snail or the butterfly?', 'What will grow from a seed?', 'Close your eyes, hold out your hands and give each other a pretend present.'],
          tr: ['Bir hediye!', 'Dışarıda annesinin Pamuk’a bir hediyesi var. Ne olabilir? Kutuya üç kere dokunup açın. Küçücük bir tohum!',
            'Sence kutuda ne var?', 'Tohum büyük mü, küçük mü?', 'Hangisi yavaş: salyangoz mu, kelebek mi?', 'Tohumdan ne büyür?', 'Gözlerinizi kapatıp ellerinizi uzatın, birbirinize hayali bir hediye verin.']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [88, 30, 230], p: [82, 17, 260], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'house', pic: 'house', at: [17, 68, 460], p: [30, 47, 520], sound: 'door', move: 'nod', tap: P.toggleOpen },
          { id: 'tree', pic: 'tree', at: [71, 60, 290], p: [82, 48, 330], sound: 'chirp', move: 'wiggle', bits: 'leaf' },
          { id: 'bird', pic: 'bluebird', at: [50, 28, 120], p: [40, 13, 150], sound: 'tweet', move: 'fly' },
          { id: 'mama', pic: 'mama', at: [36, 88, 310], p: [23, 76, 380], sound: 'kiss', move: 'bounce', bits: 'heart' },
          { id: 'gift', pic: 'gift', at: [53, 90, 220], p: [52, 80, 260], idle: 'breathe', sound: 'jingle', move: 'shake', tap: function (s, me, n) {
            if (n > 3) return;
            s.step('gift' + n);
            if (n < 3) return;
            me.set({ open: true });
            s.play('magic');
            me.burst('star', 9);
            s.get('seed').show('jump');
          } },
          { id: 'seed', pic: 'seed', on: 'gift', at: [53, 72, 90], p: [52, 67, 120], hidden: true, idle: 'float', sound: 'twinkle', move: 'spin', bits: 'star' },
          { id: 'pamuk', pic: 'pamuk', at: [70, 92, 320], p: [80, 84, 390], with: { shirt: true, hat: true }, sound: 'giggle', move: 'jump' },
          { id: 'mailbox', pic: 'mailbox', at: [90, 80, 140], p: [90, 62, 160], sound: 'clunk', move: 'nod', tap: P.toggleOpen },
          { id: 'snail', pic: 'snail', at: [20, 96, 160], p: [22, 94, 200], sound: 'bloop', move: 'nod' },
          { id: 'butterfly', pic: 'butterfly', at: [30, 26, 130], p: [55, 28, 150], idle: 'float', sound: 'twinkle', move: 'fly' }
        ],
        finish: P.cheer
      }
    ]
  });

  /** A spot of mud on Pamuk (`i` as in the picture's `mud` list): one tap washes it away. */
  function mud(i, at, portrait) {
    return { id: 'mud' + i, pic: 'bubble', name: 'mud', on: 'pamuk', at: [at[0], at[1], 90], p: [portrait[0], portrait[1], 125], z: 99, sound: 'splash', tap: function (s, me) {
      var pamuk = s.get('pamuk');
      pamuk.set({ mud: pamuk.options.mud.filter(function (m) { return m !== i; }) });
      pamuk.act('wiggle');
      if (!pamuk.options.mud.length) pamuk.set({ mood: 'happy' });
      me.burst('bubble', 7);
      me.hide();
      s.step('mud' + i);
    } };
  }

  function wear(what, at, portrait) {
    return { id: what, pic: what, on: 'wardrobe', at: at, p: portrait, z: 90, hidden: true, give: 'pamuk', sound: 'pop', given: function (s, me, pamuk) {
      var worn = {};
      worn[what] = true;
      pamuk.set(worn);
      pamuk.burst('star', 5);
    } };
  }

  function feed(what, at, portrait) {
    return { id: what, pic: what, on: 'table', at: at, p: portrait, z: 90, give: 'pamuk', counts: true, sound: what === 'milk' ? 'bloop' : 'crunch', given: function (s, me, pamuk) {
      pamuk.set({ mood: 'eat' });
      pamuk.burst('heart', 3);
      s.after(700, function () { pamuk.set({ mood: 'happy' }); });
    } };
  }
})(globalThis.P);
