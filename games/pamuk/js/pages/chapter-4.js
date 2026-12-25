// The Rainy Day: wind, puddles, somebody lost, room for everybody, and a rainbow.
(function (P) {
  'use strict';
  var forRain = { shirt: true, boots: true, scarf: true };

  P.chapter({
    title: { en: 'The Rainy Day', tr: 'Yağmurlu Gün' }, cover: ['umbrella', { open: true }], colour: '#5aa9e6',
    pages: [
      {
        place: 'windy', goal: 5,
        note: {
          en: ['Whoosh, says the wind', 'The wind blows: whoosh! Tap the tree and its leaves fly, tap the kite and it dances. Then tap the three white clouds and they turn grey. Is rain coming?',
            'What colour are the clouds now?', 'What does the wind sound like?', 'What flies high in the sky?', 'Is Pamuk warm in the scarf?', 'Blow like the wind on each other’s hands: softly, then strongly.'],
          tr: ['Vuuu diyor rüzgâr', 'Rüzgâr esiyor: vuuu! Ağaca dokunun, yapraklar uçuşsun; uçurtmaya dokunun, dans etsin. Sonra üç beyaz buluta dokunun, grileşsinler. Yağmur mu geliyor?',
            'Bulutlar şimdi ne renk?', 'Rüzgâr nasıl ses çıkarır?', 'Gökyüzünde yüksekte ne uçuyor?', 'Pamuk’u atkısı sıcak tutuyor mu?', 'Rüzgâr gibi birbirinizin eline üfleyin: önce yavaş, sonra güçlü.']
        },
        actors: [
          greyCloud(1, [16, 26, 270], [22, 14, 320]), greyCloud(2, [44, 20, 250], [70, 20, 320]), greyCloud(3, [74, 26, 280], [30, 30, 330]),
          { id: 'kite', pic: 'kite', at: [90, 54, 170], p: [84, 41, 230], idle: 'sway', sound: 'whoosh', move: 'fly', tap: function (s) { s.step('kite'); } },
          { id: 'tree', pic: 'tree', at: [22, 80, 360], p: [24, 62, 420], with: { colours: ['#ffd070', '#e08a35'] }, idle: 'sway', sound: 'whoosh', move: 'wiggle', tap: function (s, me) {
            me.burst('leaf', 10, { fall: true, spread: 200, with: { colours: ['#ffcf6b', '#e8803a'] } });
            s.step('tree');
            s.then('wind');
          } },
          { id: 'pamuk', pic: 'pamuk', at: [56, 90, 350], p: [60, 82, 460], with: forRain, sound: 'giggle', move: 'wiggle' },
          { id: 'house', pic: 'house', at: [80, 74, 290], p: [82, 55, 320], sound: 'door', move: 'nod', tap: P.toggleOpen },
          { id: 'leaf', pic: 'leaf', at: [40, 96, 100], p: [22, 78, 140], with: { colours: ['#ffcf6b', '#e8803a'] }, sound: 'crunch', move: 'fly' },
          { id: 'leaf2', pic: 'leaf', name: 'leaf', at: [72, 97, 100], p: [84, 92, 140], with: { colours: ['#ff9f7a', '#cf4d35'] }, sound: 'crunch', move: 'fly' },
          { id: 'hedgehog', pic: 'hedgehog', at: [90, 95, 170], p: [28, 94, 230], sound: 'giggle', move: 'spin' }
        ],
        finish: function (s) { s.play('rain'); s.shade(0.18); s.then('darkCloud'); }
      },
      {
        place: 'rainy', goal: 5, rain: true,
        note: {
          en: ['Splish, splash!', 'Drip, drop, it is raining! Open the umbrella. Then jump in every puddle: splish, splash!',
            'What keeps us dry in the rain?', 'What do we wear on our feet?', 'Who loves the rain? Ribbit!', 'Is the puddle wet or dry?', 'Jump like Pamuk: one, two, three, splash!'],
          tr: ['Şap şup!', 'Şıp şıp, yağmur yağıyor! Şemsiyeyi açın. Sonra her su birikintisine zıplayın: şap şup!',
            'Yağmurda bizi ne kuru tutar?', 'Ayağımıza ne giyeriz?', 'Yağmuru kim sever? Vrak!', 'Su birikintisi ıslak mı, kuru mu?', 'Pamuk gibi zıplayın: bir, iki, üç, şap!']
        },
        actors: [
          { id: 'cloud', pic: 'cloud', name: 'darkCloud', at: [28, 26, 340], p: [28, 17, 400], with: { dark: true }, idle: 'float', sound: 'rain', move: 'shake', tap: function (s, me) { me.burst('raindrop', 10, { fall: true, spread: 220 }); } },
          { id: 'cloud2', pic: 'cloud', name: 'darkCloud', at: [76, 24, 300], p: [76, 22, 340], with: { dark: true }, idle: 'float', sound: 'rain', move: 'shake', tap: function (s, me) { me.burst('raindrop', 10, { fall: true, spread: 220 }); } },
          { id: 'umbrella', pic: 'umbrella', at: [90, 82, 170], p: [84, 53, 280], sound: 'whoosh', move: 'pop', tap: function (s, me) { me.set({ open: !me.options.open }); s.step('umbrella'); } },
          puddle(1, [20, 84, 250], [22, 62, 330]), puddle(2, [44, 95, 270], [54, 74, 340]), puddle(3, [64, 82, 250], [24, 84, 330]), puddle(4, [76, 97, 260], [74, 93, 340]),
          { id: 'pamuk', pic: 'pamuk', at: [42, 72, 280], p: [46, 52, 350], with: forRain, z: 98, sound: 'giggle', move: 'jump' },
          { id: 'frog', pic: 'frog', at: [10, 97, 190], p: [28, 97, 220], z: 97, sound: 'ribbit', move: 'jump' },
          { id: 'snail', pic: 'snail', at: [92, 97, 150], p: [84, 78, 190], sound: 'bloop', move: 'nod' },
          { id: 'duck', pic: 'duck', at: [10, 66, 160], p: [16, 46, 210], sound: 'quack', move: 'wiggle' }
        ],
        finish: P.cheer
      },
      {
        place: 'rainy', goal: 3,
        note: {
          en: ['Where is Mummy?', 'A little duckling is crying: “I lost my mummy!” Let’s help. Look behind the bush, the log and the big stone.',
            'How does the duckling feel? Happy or sad?', 'What can we do when a friend is sad?', 'Is Mummy behind the log? No…', 'How does the duckling feel now?', 'Make a sad face, make a happy face, and give a big hug.'],
          tr: ['Annem nerede?', 'Küçük bir ördek yavrusu ağlıyor: “Annemi kaybettim!” Haydi yardım edelim. Çalının, kütüğün ve büyük taşın arkasına bakın.',
            'Ördek yavrusu nasıl hissediyor? Mutlu mu, üzgün mü?', 'Bir arkadaşımız üzgünse ne yaparız?', 'Annesi kütüğün arkasında mı? Hayır…', 'Şimdi nasıl hissediyor?', 'Üzgün yüz yapın, mutlu yüz yapın, sonra kocaman sarılın.']
        },
        actors: [
          { id: 'cloud', pic: 'cloud', name: 'darkCloud', at: [22, 24, 280], p: [26, 15, 340], with: { dark: true }, idle: 'float', sound: 'rain', move: 'shake', bits: 'raindrop' },
          { id: 'pine', pic: 'pine', name: 'tree', at: [92, 62, 190], p: [88, 38, 230], sound: 'chirp', move: 'wiggle', bits: 'leaf' },
          { id: 'pamuk', pic: 'pamuk', at: [56, 72, 290], p: [66, 52, 370], with: forRain, sound: 'giggle', move: 'nod' },
          { id: 'duckling', pic: 'duckling', name: 'sad', at: [44, 78, 160], p: [36, 53, 230], with: { mood: 'sad' }, sound: 'tweet', move: 'shake', tap: function (s, me) {
            if (me.options.mood === 'sad') s.play('down'); else me.burst('heart', 4);
          } },
          { id: 'worm', pic: 'worm', on: 'stone', at: [20, 58, 140], p: [20, 57, 190], z: 60, hidden: true, sound: 'boing', move: 'wiggle' },
          { id: 'frog', pic: 'frog', on: 'log', at: [42, 88, 160], p: [74, 65, 220], z: 85, hidden: true, sound: 'ribbit', move: 'jump' },
          { id: 'duck', pic: 'duck', on: 'bush', at: [80, 74, 230], p: [30, 78, 320], z: 75, hidden: true, sound: 'quack', move: 'jump', bits: 'heart' },
          search('stone', 'worm', [20, 70, 270], [22, 65, 340], 70), search('log', 'frog', [40, 98, 380], [74, 74, 470], 98), search('bush', 'duck', [78, 92, 350], [30, 92, 560], 92),
          { id: 'mushroom', pic: 'mushroom', at: [10, 96, 180], p: [82, 92, 240], sound: 'boing', move: 'bounce' }
        ],
        finish: P.cheer
      },
      {
        place: 'forest', goal: 4, rain: true,
        note: {
          en: ['Room for everybody', 'It is raining hard! Pamuk finds a big, big mushroom. Tap the friends and they come under it. There is room for everyone!',
            'Who is the smallest? Who is the biggest?', 'Who has spikes?', 'Is it wet or dry under the mushroom?', 'How many friends are there now?', 'Hide together under a blanket: is there room for everybody?'],
          tr: ['Herkese yer var', 'Çok yağmur yağıyor! Pamuk kocaman bir mantar buluyor. Arkadaşlarına dokunun, altına gelsinler. Herkese yer var!',
            'En küçük kim? En büyük kim?', 'Kimin dikenleri var?', 'Mantarın altı ıslak mı, kuru mu?', 'Şimdi kaç arkadaş var?', 'Birlikte bir battaniyenin altına saklanın: herkese yer var mı?']
        },
        actors: [
          { id: 'cloud', pic: 'cloud', name: 'darkCloud', at: [12, 24, 260], p: [22, 12, 320], with: { dark: true }, idle: 'float', sound: 'rain', move: 'shake', bits: 'raindrop' },
          { id: 'mushroom', pic: 'mushroom', at: [50, 86, 800], p: [50, 66, 1000], z: 20, sound: 'boing', move: 'nod' },
          { id: 'pamuk', pic: 'pamuk', on: 'mushroom', at: [41, 88, 230], p: [32, 67, 280], with: forRain, z: 88, sound: 'giggle', move: 'jump' },
          comes(1, 'mouse', [10, 90, 160], [16, 80, 220], [54, 90, 140], [54, 69, 170], 'giggle'), comes(2, 'hedgehog', [91, 91, 190], [82, 82, 250], [63, 88, 180], [73, 66, 220], 'hello'),
          comes(3, 'frog', [22, 97, 180], [22, 94, 240], [47, 97, 170], [44, 76, 210], 'ribbit'), comes(4, 'cat', [78, 98, 190], [62, 97, 260], [31, 92, 200], [15, 71, 230], 'meow'),
          { id: 'mushroom2', pic: 'mushroom', name: 'mushroom', at: [91, 70, 120], p: [90, 92, 170], with: { colours: ['#ffc46b', '#e88830'] }, sound: 'boing', move: 'bounce' },
          { id: 'snail', pic: 'snail', at: [66, 99, 120], p: [42, 88, 170], sound: 'bloop', move: 'nod' },
          { id: 'ladybug', pic: 'ladybug', on: 'mushroom', at: [57, 47, 90], p: [64, 33, 130], z: 30, sound: 'twinkle', move: 'jump' }
        ],
        finish: function (s) { ['pamuk', 'mouse', 'hedgehog', 'frog', 'cat'].forEach(function (id) { s.get(id).act('jump'); s.get(id).burst('heart', 2); }); s.play('giggle'); }
      },
      {
        place: 'afterRain', goal: 6,
        note: {
          en: ['The rainbow', 'The rain stops, the sun comes out. Tap the sleepy rainbow six times and say its colours: red, orange, yellow, green, blue, purple.',
            'What colour comes next?', 'Which colour do you like best?', 'Look at our plant! What is on top of it?', 'Is the bud open or closed?', 'Draw a big rainbow in the air with your arm.'],
          tr: ['Gökkuşağı', 'Yağmur durdu, güneş çıktı. Uykulu gökkuşağına altı kere dokunun ve renklerini söyleyin: kırmızı, turuncu, sarı, yeşil, mavi, mor.',
            'Şimdi hangi renk gelecek?', 'En çok hangi rengi seviyorsun?', 'Bitkimize bak! Tepesinde ne var?', 'Tomurcuk açık mı, kapalı mı?', 'Kolunuzla havaya kocaman bir gökkuşağı çizin.']
        },
        actors: [
          { id: 'rainbow', pic: 'rainbow', says: 'red', at: [50, 56, 1000], p: [50, 38, 920], z: 5, with: { shown: 0 }, sound: 'ding', move: 'nod', tap: function (s, me, n) {
            if (n > 6) { s.play('chime'); return; }
            me.set({ shown: n });
            s.step('colour' + n);
            me.says = ['orange', 'yellow', 'green', 'blue', 'purple'][n - 1];
          } },
          { id: 'sun', pic: 'sun', at: [88, 28, 200], p: [84, 14, 220], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'cloud', pic: 'cloud', at: [13, 30, 250], p: [20, 14, 280], idle: 'float', sound: 'bloop', move: 'nod' },
          { id: 'plant', pic: 'plant', name: 'sunflower', at: [50, 92, 320], p: [48, 80, 440], with: { stage: 4 }, sound: 'twinkle', move: 'wiggle', bits: 'heart' },
          { id: 'pamuk', pic: 'pamuk', at: [31, 94, 330], p: [20, 82, 390], with: { shirt: true, boots: true }, sound: 'giggle', move: 'jump' },
          { id: 'duck', pic: 'duck', at: [74, 88, 210], p: [80, 66, 270], flip: true, sound: 'quack', move: 'jump' },
          { id: 'duckling', pic: 'duckling', at: [87, 92, 140], p: [82, 77, 190], flip: true, sound: 'tweet', move: 'jump' },
          { id: 'puddle', pic: 'puddle', at: [66, 99, 240], p: [70, 92, 340], sound: 'splash', move: 'pop', bits: 'raindrop' },
          { id: 'butterfly', pic: 'butterfly', at: [12, 60, 130], p: [18, 50, 170], idle: 'float', sound: 'twinkle', move: 'fly' }
        ],
        finish: function (s) { s.get('pamuk').act('jump'); s.play('chime'); }
      }
    ]
  });

  function greyCloud(n, at, portrait) {
    return { id: 'cloud' + n, pic: 'cloud', name: 'cloud', at: at, p: portrait, idle: 'float', sound: 'whoosh', move: 'shake', tap: function (s, me) {
      if (me.options.dark) me.burst('raindrop', 5, { fall: true });
      me.set({ dark: true });
      s.step('cloud' + n);
    } };
  }

  function puddle(n, at, portrait) {
    return { id: 'puddle' + n, pic: 'puddle', name: 'puddle', at: at, p: portrait, z: 60 + n, sound: 'splash', move: 'pop', tap: function (s, me) {
      s.get('pamuk').moveTo([at[0], at[1] - 3], [portrait[0], portrait[1] - 2], 420, function () {
        me.burst('raindrop', 10);
        s.play('splash');
      }).act('jump');
      s.step('puddle' + n);
    } };
  }

  /** A hiding place in the search for the duckling's mummy. */
  function search(pic, who, at, portrait, z) {
    return { id: pic, pic: pic, at: at, p: portrait, z: z, sound: 'whoosh', move: 'wiggle', tap: function (s) {
      var friend = s.get(who);
      if (!friend.isGone) return;
      friend.show('jump');
      s.then(who);
      s.after(400, function () { s.play(friend.spec.sound); });
      s.step(who);
      if (who === 'duck') reunite(s);
    } };
  }

  /** The lost duckling runs to its mummy. */
  function reunite(s) {
    var little = s.get('duckling').set({ mood: 'happy' }).rename('happy');
    little.on = 'bush';
    little.spec = Object.assign({}, little.spec, { z: 96 });
    s.after(700, function () {
      little.moveTo([68, 80], [50, 80], 1300, function () {
        s.then('hug');
        s.play('kiss');
        little.burst('heart', 9);
        s.get('duck').act('bounce');
      });
    });
  }

  function comes(n, id, at, portrait, home, portraitHome, sound) {
    return { id: id, pic: id, at: at, p: portrait, z: 90 + n, with: { mood: id === 'frog' ? 'happy' : 'sad' }, sound: sound, move: 'jump', tap: function (s, me, taps) {
      if (taps > 1) return;
      me.on = 'mushroom';
      me.moveTo(home, portraitHome, 1200, function () { me.set({ mood: 'happy' }); s.play('pop'); });
      P.count(s, id);
    } };
  }
})(globalThis.P);
