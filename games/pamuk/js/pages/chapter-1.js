// The Little Seed: Pamuk wants a flower at once, looks after a seed, and learns to wait.
(function (P) {
  'use strict';
  var a = P.actor;

  P.chapter({
    title: { en: 'The Little Seed', tr: 'Minik Tohum' }, about: { en: 'Looking after something, and waiting', tr: 'Bakmak ve beklemek' }, cover: ['seed', {}], colour: '#7cc65c',
    pages: [
      {
        place: 'bedroom', title: { en: 'Wake up, Pamuk!', tr: 'Uyan Pamuk!' },
        tale: [
          { en: 'Shh! Pamuk the little rabbit is asleep. The room is dark.', tr: 'Şşş! Küçük tavşan Pamuk uyuyor. Oda karanlık.' },
          { tap: 'window', en: 'Open the curtains… Good morning, sun!', tr: 'Perdeleri aç… Günaydın güneş!', does: function (s, me) { me.set({ open: true }); s.shade(0); } },
          { tap: 'pamuk', en: 'Wake up, Pamuk! One long ear, two long ears… hop!', tr: 'Uyan Pamuk! Bir uzun kulak, iki uzun kulak… hop!', does: function (s, me) {
            me.become('pamuk');
            me.on = null;
            me.spec.z = 95;
            me.moveTo([42, 95, 300], [34, 95, 360], 700);
            s.get('blanket').hide();
          } },
          { tap: 'gift', en: 'There is a little box by the bed. What is inside? A tiny brown seed!', tr: 'Yatağın yanında küçük bir kutu var. İçinde ne var? Minicik, kahverengi bir tohum!', does: function (s, me) {
            me.set({ open: true });
            s.get('seed').show('jump');
          } }
        ],
        ask: {
          en: ['Where are Pamuk’s long ears? Where are your ears?', 'Is it dark now, or light?', 'Stretch up high together, like Pamuk in the morning.'],
          tr: ['Pamuk’un uzun kulakları nerede? Senin kulakların nerede?', 'Şimdi karanlık mı, aydınlık mı?', 'Sabah kalkan Pamuk gibi birlikte yukarı doğru gerinin.']
        },
        open: function (s) { s.shade(0.45); },
        actors: [
          a('window', [22, 56, 340], [27, 37, 370], { move: 'nod' }),
          a('bed', [66, 82, 740], [52, 74, 800], { z: 50, with: { blanket: false }, move: 'nod' }),
          a('pamuk', [53.5, 66, 215], [34, 63.5, 235], { pic: 'pamukHead', on: 'bed', z: 51, with: { mood: 'asleep' }, idle: 'breathe', move: 'wiggle' }),
          a('blanket', [66, 82, 740], [52, 74, 800], { on: 'bed', z: 52, with: { tucked: true }, move: 'nod' }),
          a('gift', [80, 97, 210], [72, 95, 260], { move: 'shake' }),
          a('seed', [80, 79, 100], [72, 83.5, 130], { on: 'gift', z: 98, hidden: true, idle: 'float', move: 'spin' }),
          a('teddy', [22, 92, 210], [88, 81, 190], { move: 'jump' }),
          a('picture', [54, 30, 190], [74, 22, 230], { move: 'wiggle' })
        ]
      },
      {
        place: 'kitchen', title: { en: 'What is it?', tr: 'Bu ne?' },
        tale: [
          { en: '“Mummy, what is this? Can I eat it?” asks Pamuk.', tr: '“Anne, bu ne? Yiyebilir miyim?” diye soruyor Pamuk.' },
          { tap: 'mama', en: '“No!” laughs Mummy. “It is a seed. A big yellow flower is asleep inside.”', tr: '“Hayır!” diye gülüyor annesi. “Bu bir tohum. İçinde kocaman, sarı bir çiçek uyuyor.”' },
          { tap: 'hat', en: '“Let’s plant it!” The yellow hat goes on Pamuk’s head.', tr: '“Haydi ekelim!” Sarı şapka Pamuk’un başına.', does: wear },
          { tap: 'boots', en: 'And the red boots? On Pamuk’s feet!', tr: 'Ya kırmızı çizmeler? Pamuk’un ayaklarına!', does: wear }
        ],
        ask: {
          en: ['What do we put on our head? On our feet?', 'What did you put on today?', 'Get dressed for the garden together: hat, boots, off we go!'],
          tr: ['Başımıza ne takarız? Ayağımıza ne giyeriz?', 'Sen bugün ne giydin?', 'Bahçe için birlikte giyiniyormuş gibi yapın: şapka, çizme, haydi!']
        },
        actors: [
          a('window', [15, 46, 270], [24, 26, 300], { with: { open: true }, move: 'nod' }),
          a('mama', [29, 92, 390], [27, 76, 440], { }),
          a('pamuk', [54, 94, 370], [66, 77, 420], { with: { shirt: true }, move: 'jump' }),
          a('seed', [42, 72, 90], [47, 60, 110], { z: 97, idle: 'float', move: 'spin' }),
          a('hat', [81, 58, 210], [30, 91, 260], { give: 'pamuk', z: 98 }),
          a('boots', [83, 93, 220], [72, 96, 260], { give: 'pamuk', z: 98 }),
          a('clock', [54, 32, 140], [70, 20, 180], { move: 'shake' })
        ]
      },
      {
        place: 'garden', title: { en: 'Dig, dig, dig!', tr: 'Kaz, kaz, kaz!' },
        tale: [
          { en: 'The soil in the garden is soft and brown.', tr: 'Bahçede toprak yumuşacık, kahverengi.' },
          { tap: 'hole', times: 3, en: 'Dig, dig, dig! Pamuk makes a little hole.', tr: 'Kaz, kaz, kaz! Pamuk küçük bir çukur açıyor.', does: function (s, me, n) {
            me.set({ depth: n }).burst('stone', 5, { size: 30 });
            s.get('shovel').act('jump');
            s.get('pamuk').act('nod');
          } },
          { tap: 'seed', needs: true, en: 'In goes the seed. Sleep tight, little seed.', tr: 'Tohum çukura giriyor. İyi uykular minik tohum.' },
          { tap: 'hole', needs: true, words: ['soil'], en: 'Cover it with a warm blanket of soil. “Grow, little seed, grow!”', tr: 'Üstünü topraktan sıcacık bir battaniyeyle ört. “Büyü minik tohum, büyü!”', does: function (s, me) {
            me.become('soil').rename('soil');
            s.get('pamuk').act('jump');
          } }
        ],
        ask: {
          en: ['Is the hole big or small?', 'Where is the seed now?', 'Dig with your hands in the air. Dig, dig, dig!'],
          tr: ['Çukur büyük mü, küçük mü?', 'Tohum şimdi nerede?', 'Ellerinizle havada kazın. Kaz, kaz, kaz!']
        },
        actors: [
          a('sun', [12, 32, 220], [18, 18, 260], { idle: 'sway', move: 'spin' }),
          a('fence', [84, 58, 420], [74, 47, 460], { move: 'shake' }),
          a('pamuk', [27, 90, 370], [24, 78, 420], { with: { shirt: true, hat: true, boots: true }, move: 'jump' }),
          a('hole', [55, 96, 400], [52, 92, 520], { move: 'nod', badge: 20 }),
          a('shovel', [41, 88, 130], [44, 77, 150], { move: 'jump' }),
          a('seed', [76, 80, 120], [80, 77, 150], { z: 97, give: 'hole', idle: 'float' }),
          a('wheelbarrow', [89, 78, 260], [78, 62, 300], { move: 'shake' })
        ]
      },
      {
        place: 'garden', title: { en: 'Pamuk waits', tr: 'Pamuk bekliyor' },
        tale: [
          { en: 'Pamuk waits… and waits. Nothing! “Flower, where are you?”', tr: 'Pamuk bekliyor… bekliyor. Hiçbir şey yok! “Çiçek, neredesin?”' },
          { tap: 'wateringCan', en: '“The seed is thirsty,” says Mummy. Drip, drop, water!', tr: '“Tohum susamış,” diyor annesi. Şıp şıp, su!', does: function (s) { s.get('soil').burst('raindrop', 9); } },
          { tap: 'sun', en: '“And it is cold.” Sun, will you keep it warm?', tr: '“Hem de üşümüş.” Güneş, onu ısıtır mısın?', does: function (s) { s.get('soil').act('grow'); } },
          { tap: 'pamuk', en: 'Pamuk whispers, “Grow, little seed, grow!”', tr: 'Pamuk fısıldıyor: “Büyü minik tohum, büyü!”', move: 'nod', does: function (s, me) { me.burst('heart', 3); } }
        ],
        ask: {
          en: ['What does the seed drink? What do you drink?', 'Is it easy to wait?', 'Whisper it together: “Grow, little seed, grow!”'],
          tr: ['Tohum ne içer? Sen ne içersin?', 'Beklemek kolay mı?', 'Birlikte fısıldayın: “Büyü minik tohum, büyü!”']
        },
        actors: [
          a('sun', [14, 34, 240], [20, 22, 280], { idle: 'sway', move: 'spin' }),
          a('cloud', [70, 24, 270], [72, 15, 320], { idle: 'float', move: 'nod' }),
          a('fence', [84, 58, 420], [70, 45, 500], { move: 'shake' }),
          a('mama', [84, 90, 380], [77, 73, 430], { }),
          a('soil', [51, 97, 360], [50, 90, 460], { move: 'nod' }),
          a('pamuk', [29, 92, 370], [26, 79, 420], { with: { shirt: true, hat: true, boots: true, mood: 'sad' }, move: 'jump' }),
          a('wateringCan', [64, 86, 240], [80, 92, 290], { z: 96, move: 'wiggle' })
        ],
        open: function (s) { s.after(2500, function () { s.get('pamuk').set({ mood: 'happy' }); }); }
      },
      {
        place: 'underground', title: { en: 'Under the ground', tr: 'Toprağın altında' },
        tale: [
          { en: 'Pamuk can’t see it. But look what is happening under the ground!', tr: 'Pamuk göremiyor. Ama bak, toprağın altında neler oluyor!' },
          { tap: 'seed', times: 3, en: 'The seed wakes up. Its roots go down, down, down.', tr: 'Tohum uyanıyor. Kökleri aşağı, aşağı, aşağı uzanıyor.', move: 'grow', does: function (s, me, n) { me.set({ grown: n }); } },
          { tap: 'worm', free: true, en: 'Worm wiggles by. “Hello, little seed!”', tr: 'Solucan kıvrıla kıvrıla geçiyor. “Merhaba minik tohum!”', does: function (s, me) { me.moveTo([66, 80, 210], [70, 78, 250], 1600); } },
          { tap: 'seed', needs: true, en: '“Grow, little seed, grow!” Something green goes up, up, up…', tr: '“Büyü minik tohum, büyü!” Yeşil bir şey yukarı, yukarı, yukarı çıkıyor…', does: function (s, me) { me.set({ grown: 4 }); s.get('pamuk').act('jump'); } }
        ],
        ask: {
          en: ['Do the roots go up or down?', 'Who else lives under the ground?', 'Curl up small like a seed. Then grow up, up, up!'],
          tr: ['Kökler yukarı mı gider, aşağı mı?', 'Toprağın altında başka kim yaşıyor?', 'Tohum gibi küçücük kıvrılın. Sonra büyüyün, büyüyün, büyüyün!']
        },
        actors: [
          a('sun', [88, 23, 160], [84, 15, 210], { idle: 'sway', move: 'spin' }),
          a('pamuk', [20, 27, 170], [22, 26.5, 230], { with: { shirt: true, hat: true }, move: 'jump' }),
          a('seed', [50, 72, 400], [50, 65, 560], { pic: 'roots', with: { grown: 0 }, pad: 12 }),
          a('worm', [84, 62, 210], [82, 46, 250], { move: 'wiggle' }),
          a('mole', [18, 74, 280], [22, 80, 330], { with: { hat: true }, move: 'wiggle' }),
          P.still('stone', [90, 92, 150], [82, 92, 190]), P.still('stone', [36, 95, 110], [52, 95, 140])
        ]
      },
      {
        place: 'garden', title: { en: 'Pop!', tr: 'Pıt!' },
        tale: [
          { en: 'In the morning, Pamuk runs to the garden.', tr: 'Sabah olunca Pamuk bahçeye koşuyor.' },
          { tap: 'plant', en: 'Look! Pop! Two tiny green leaves!', tr: 'Aa, bak! Pıt! İki minicik yeşil yaprak!', move: 'grow', does: function (s, me) { me.set({ stage: 1 }); s.get('pamuk').act('jump'); } },
          { tap: 'mama', en: '“Is it a flower?” “Not yet,” says Mummy. “Look, it is a tiny sprout!”', tr: '“Çiçek mi bu?” “Daha değil,” diyor annesi. “Bak, minicik bir filiz!”' },
          { tap: 'pamuk', needs: true, en: 'Pamuk gives it a kiss. “Hello, little sprout! I will look after you.”', tr: 'Pamuk onu öpüyor. “Merhaba minik filiz! Sana ben bakacağım.”', move: 'nod', does: function (s, me) { me.moveTo([38, 95, 370], [30, 84, 420], 700, function () { s.get('plant').burst('heart', 4); }); } }
        ],
        ask: {
          en: ['How many leaves can you see?', 'Who looks after you?', 'Blow a gentle kiss to the little sprout.'],
          tr: ['Kaç yaprak görüyorsun?', 'Sana kim bakıyor?', 'Minik filize bir öpücük gönderin.']
        },
        actors: [
          a('sun', [14, 34, 240], [20, 19, 280], { idle: 'sway', move: 'spin' }),
          a('bird', [74, 32, 140], [70, 24, 180], { pic: 'bluebird', move: 'fly' }),
          a('fence', [84, 58, 420], [70, 45, 500], { move: 'shake' }),
          a('mama', [80, 92, 390], [77, 76, 430], { }),
          a('plant', [53, 98, 420], [52, 92, 560], { name: 'sprout', with: { stage: 0 }, pad: 88, badge: 74 }),
          a('pamuk', [25, 92, 370], [22, 78, 420], { with: { shirt: true, hat: true, boots: true }, move: 'jump' }),
          a('snail', [93, 98, 150], [84, 96, 200], { move: 'nod' })
        ]
      }
    ]
  });

  /** Whatever has just been given is worn. */
  function wear(s, me) {
    var worn = {};
    worn[me.id] = true;
    s.get('pamuk').set(worn);
  }
})(globalThis.P);
