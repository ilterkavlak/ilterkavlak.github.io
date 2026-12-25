// Room for Everyone: rain, one big mushroom, and one more friend after another. After the folk tale of the mitten.
(function (P) {
  'use strict';
  var a = P.actor, forRain = { shirt: true, boots: true, scarf: true };
  /** Where everybody sits under the mushroom. */
  var seats = { mouse: [[53, 91, 170], [56, 68.5, 210]], hedgehog: [[63, 90, 210], [74, 67, 250]], frog: [[46, 97, 190], [42, 78, 240]], cat: [[30.5, 94, 230], [17, 73, 270]] };
  var asks = { en: 'Is there room for me?', tr: 'Bana da yer var mı?' };

  P.chapter({
    title: { en: 'Room for Everyone', tr: 'Herkese Yer Var' }, about: { en: 'Rain, sharing, and squeezing up', tr: 'Yağmur, paylaşmak, sıkışmak' }, cover: ['mushroom', {}], colour: '#5aa9e6',
    pages: [
      {
        place: 'windy', title: { en: 'The thirsty plant', tr: 'Susamış bitki' },
        tale: [
          { en: 'The little plant is thirsty. Its leaves hang down.', tr: 'Minik bitki susamış. Yaprakları sarkmış.' },
          { tap: 'tree', free: true, en: 'Whoosh! The wind shakes the big tree.', tr: 'Vuuu! Rüzgâr koca ağacı sallıyor.', does: function (s, me) {
            me.burst('leaf', 12, { fall: true, spread: 220, with: { colours: ['#ffcf6b', '#e8803a'] } });
          } },
          { tap: ['cloud1', 'cloud2'], en: 'Big grey clouds are coming. One… and another one.', tr: 'Kocaman gri bulutlar geliyor. Bir tane… bir tane daha.', does: function (s, me, n) { me.set({ dark: true }); s.shade(0.1 * n); } },
          { tap: 'plant', needs: true, sound: 'rain', en: 'Plop! A drop lands on our little plant. “Hooray, rain!” says Pamuk.', tr: 'Şıp! Minik bitkiye bir damla düştü. “Yaşasın, yağmur!” diyor Pamuk.', move: 'grow', does: function (s, me) {
            me.set({ droop: false });
            ['cloud1', 'cloud2'].forEach(function (id) { s.get(id).burst('raindrop', 9, { fall: true, spread: 230 }); });
            s.get('pamuk').act('jump');
          } }
        ],
        ask: {
          en: ['What colour are the clouds now?', 'What do you do when you are thirsty?', 'Blow like the wind: softly… then a big whoosh!'],
          tr: ['Bulutlar şimdi ne renk?', 'Susayınca sen ne yaparsın?', 'Rüzgâr gibi üfleyin: önce yavaşça… sonra kocaman bir vuuu!']
        },
        actors: [
          a('cloud1', [36, 30, 330], [28, 18, 370], { pic: 'cloud', name: 'cloud', idle: 'float', move: 'nod' }),
          a('cloud2', [72, 26, 330], [74, 24, 370], { pic: 'cloud', name: 'cloud', idle: 'float', move: 'nod' }),
          a('tree', [14, 82, 420], [22, 62, 480], { with: { colours: ['#ffd070', '#e08a35'] }, idle: 'sway', move: 'wiggle' }),
          a('plant', [53, 97, 400], [48, 90, 540], { name: 'sprout', with: { stage: 2, droop: true }, pad: 84, badge: 62 }),
          a('pamuk', [76, 93, 370], [78, 86, 430], { with: forRain, move: 'jump' }),
          a('snail', [93, 97, 160], [18, 95, 220], { move: 'nod' })
        ]
      },
      {
        place: 'rainy', rain: true, title: { en: 'Splish, splash!', tr: 'Şap şup!' },
        tale: [
          { tap: 'cloud', sound: 'rain', en: 'Drip, drop, drip, drop! It rains more and more.', tr: 'Şıp şıp, şıp şıp! Yağmur hızlanıyor.', move: 'shake', does: function (s, me) { me.burst('raindrop', 12, { fall: true, spread: 240 }); } },
          { tap: ['puddle1', 'puddle2', 'puddle3'], free: true, sound: 'splash', en: 'Splish, splash! Pamuk jumps in every puddle.', tr: 'Şap şup! Pamuk bütün su birikintilerine zıplıyor.', does: function (s, me) {
            var at = me.spec.at, p = me.spec.p;
            me.burst('raindrop', 9);
            s.get('pamuk').moveTo([at[0], at[1] - 2], [p[0], p[1] - 1.5], 420).act('jump');
          } },
          { tap: 'mushroom', needs: true, en: '“Brr, I am wet!” Look, a big mushroom! Run, Pamuk, run!', tr: '“Brr, ıslandım!” Bak, kocaman bir mantar! Koş Pamuk, koş!', does: function (s) {
            s.get('pamuk').moveTo([84, 80, 180], [78, 51, 210], 1300, function () { s.get('pamuk').set({ mood: 'happy' }).act('jump'); });
          } }
        ],
        ask: {
          en: ['What keeps your feet dry?', 'Where can you go when it rains?', 'Make rain with your fingers on the table. Pitter-patter!'],
          tr: ['Ayaklarını ne kuru tutar?', 'Yağmur yağınca nereye gidersin?', 'Parmaklarınızla masaya yağmur yağdırın. Tıpır tıpır!']
        },
        actors: [
          a('cloud', [26, 30, 380], [30, 20, 440], { with: { dark: true }, name: 'darkCloud', idle: 'float' }),
          a('mushroom', [84, 80, 420], [78, 52, 480], { z: 30 }),
          a('puddle1', [18, 86, 290], [22, 66, 350], { pic: 'puddle', name: 'puddle', z: 60 }),
          a('puddle2', [42, 96, 310], [56, 80, 370], { pic: 'puddle', name: 'puddle', z: 61 }),
          a('puddle3', [64, 86, 280], [26, 94, 370], { pic: 'puddle', name: 'puddle', z: 62 }),
          a('pamuk', [34, 74, 320], [38, 54, 370], { with: forRain, z: 98, move: 'jump' }),
          a('frog', [90, 97, 190], [82, 96, 250], { move: 'jump' })
        ]
      },
      {
        place: 'forest', rain: true, title: { en: 'Come in, come in!', tr: 'Gel, gel!' },
        tale: [
          { en: 'It is dry and cosy under the mushroom.', tr: 'Mantarın altı kupkuru, sıcacık.' },
          { tap: 'mouse', en: 'Here comes Mouse, dripping wet. “' + asks.en + '”', tr: 'Fare geliyor, sırılsıklam. “' + asks.tr + '”' },
          yes('mouse', 'Pamuk says, ', 'Pamuk diyor ki: '),
          { tap: 'hedgehog', needs: true, en: 'Here comes Hedgehog. “I am prickly. ' + asks.en + '”', tr: 'Kirpi geliyor. “Ben dikenliyim. ' + asks.tr + '”' },
          yes('hedgehog', '', '')
        ],
        ask: {
          en: ['Who is prickly?', 'Is it wet or dry under the mushroom?', 'Say it together: “Yes! Come in, come in!”'],
          tr: ['Kimin dikenleri var?', 'Mantarın altı ıslak mı, kuru mu?', 'Birlikte söyleyin: “Var, var! Gel, gel!”']
        },
        actors: shelter([
          comes('mouse', [10, 92, 210], [18, 87, 270]),
          comes('hedgehog', [91, 93, 240], [82, 88, 310])
        ])
      },
      {
        place: 'forest', rain: true, title: { en: 'Squeeze, squeeze!', tr: 'Sıkışalım!' },
        tale: [
          { tap: 'frog', en: '“Ribbit! ' + asks.en + '” asks Frog.', tr: '“Vrak! ' + asks.tr + '” diye soruyor kurbağa.' },
          yes('frog', '', ''),
          { tap: 'cat', needs: true, en: 'Here comes Cat, and Cat is big. “Meow! ' + asks.en + '”', tr: 'Kedi geliyor, hem de kocaman. “Miyav! ' + asks.tr + '”' },
          yes('cat', '“Hmm… squeeze, squeeze!” ', '“Hımm… sıkışalım, sıkışalım!” ', ['pamuk', 'mouse', 'hedgehog', 'frog'])
        ],
        ask: {
          en: ['How many friends are under the mushroom?', 'Who is the biggest? Who is the smallest?', 'Squeeze together on one cushion. Is there room?'],
          tr: ['Mantarın altında kaç arkadaş var?', 'En büyük kim? En küçük kim?', 'Bir mindere birlikte sıkışın. Yer var mı?']
        },
        actors: shelter([
          home('mouse'), home('hedgehog'),
          comes('frog', [8, 96, 230], [20, 93, 280]),
          comes('cat', [92, 97, 290], [80, 95, 340])
        ])
      },
      {
        place: 'forest', rain: true, title: { en: 'One more!', tr: 'Bir kişi daha!' },
        tale: [
          { en: 'Now it is full, full, full!', tr: 'Şimdi dolu, dolu, dopdolu!' },
          { tap: 'ladybug', en: 'Then a tiny, tiny ladybird asks, “' + asks.en + '”', tr: 'Derken minicik bir uğur böceği soruyor: “' + asks.tr + '”' },
          { tap: 'pamuk', needs: true, takes: 1500, en: '“Yes! Come and sit on my nose!” says Pamuk. Everybody laughs.', tr: '“Var! Gel, burnuma kon!” diyor Pamuk. Herkes gülüyor.', move: 'nod', does: function (s) {
            s.get('ladybug').moveTo([41, 72.5, 90], [35, 57.6, 105], 1500, function () { P.together(s, ['pamuk', 'mouse', 'hedgehog', 'frog', 'cat'], 'jump'); });
          } },
          { tap: 'mushroom', needs: true, sound: 'rain', en: 'Pitter-patter goes the rain. But everyone is warm and dry.', tr: 'Yağmur tıpır tıpır. Ama herkes sıcacık ve kupkuru.' }
        ],
        ask: {
          en: ['Where is the ladybird sitting?', 'Who would you let in?', 'Listen: what can you hear right now?'],
          tr: ['Uğur böceği nereye kondu?', 'Sen kimleri içeri alırdın?', 'Dinleyin: şu anda ne duyuyorsunuz?']
        },
        actors: shelter([
          home('mouse'), home('hedgehog'), home('frog'), home('cat'),
          a('ladybug', [84, 92, 130], [74, 90, 180], { on: 'mushroom', z: 99, idle: 'float', move: 'jump' })
        ])
      },
      {
        place: 'afterRain', title: { en: 'The rainbow', tr: 'Gökkuşağı' },
        tale: [
          { tap: 'sun', en: 'The rain stops. Hello again, sun!', tr: 'Yağmur duruyor. Tekrar merhaba güneş!', does: function (s) { s.shade(0); } },
          { tap: 'rainbow', times: 6, words: ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], en: 'And a rainbow! Red, orange, yellow, green, blue, purple.', tr: 'Bir de gökkuşağı! Kırmızı, turuncu, sarı, yeşil, mavi, mor.', does: function (s, me, n) { me.set({ shown: n }); } },
          { tap: 'plant', en: 'And look at our plant! It drank the rain. Now it is taller than Pamuk.', tr: 'Bitkimize de bak! Yağmuru içmiş. Artık Pamuk’tan uzun.', move: 'grow', does: function (s, me) { me.set({ stage: 3 }); s.get('pamuk').act('jump'); } }
        ],
        ask: {
          en: ['Which colour do you like best?', 'Can you find something red in the room?', 'Draw a big rainbow in the air with your arm.'],
          tr: ['En çok hangi rengi seviyorsun?', 'Odada kırmızı bir şey bulabilir misin?', 'Kolunuzla havaya kocaman bir gökkuşağı çizin.']
        },
        open: function (s) { s.shade(0.22); },
        actors: [
          a('rainbow', [52, 58, 1000], [50, 40, 920], { z: 5, with: { shown: 0 }, move: 'nod', badge: 2 }),
          a('sun', [90, 30, 220], [84, 19, 230], { idle: 'sway', move: 'spin' }),
          a('plant', [52, 97, 700], [50, 86, 860], { name: 'sprout', with: { stage: 2 }, pad: 84, badge: 55 }),
          a('pamuk', [30, 95, 350], [20, 84, 400], { with: forRain, move: 'jump' }),
          a('mouse', [70, 95, 200], [82, 68, 240], { move: 'jump' }), a('hedgehog', [84, 92, 230], [80, 91, 280], { move: 'jump' }),
          a('frog', [10, 95, 200], [24, 96, 260], { move: 'jump' })
        ]
      }
    ]
  });

  /** Pamuk says yes, and the friend comes in under the mushroom. `before` is said first; `squeeze`: who moves up. */
  function yes(id, before, beforeTr, squeeze) {
    return { tap: 'pamuk', needs: true, takes: 1300, en: before + '“Yes! Come in, come in!”', tr: beforeTr + '“Var, var! Gel, gel!”', move: 'nod', does: function (s) {
      if (squeeze) P.together(s, squeeze, 'shake');
      var friend = s.get(id), seat = home(id);
      friend.on = seat.on;
      friend.spec.z = seat.z;
      friend.moveTo(seat.at, seat.p, 1300, function () { friend.set({ mood: 'happy' }).act('jump'); });
    } };
  }

  function comes(id, at, portrait) {
    return a(id, at, portrait, { z: 96, with: id === 'frog' ? {} : { mood: 'sad' }, move: 'shake' });
  }

  function home(id) {
    return a(id, seats[id][0], seats[id][1], { on: 'mushroom', z: Math.round(seats[id][0][1]), move: 'jump' });
  }

  function shelter(friends) {
    return [
      a('mushroom', [50, 88, 860], [50, 66, 1000], { z: 20, move: 'nod', badge: 8 }),
      a('pamuk', [41, 89, 250], [35, 67, 290], { on: 'mushroom', with: forRain, z: 89, move: 'jump' })
    ].concat(friends);
  }
})(globalThis.P);
