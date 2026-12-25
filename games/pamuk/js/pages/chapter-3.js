// Farm Friends: who is hiding, who eats what, eggs, ducklings and apples.
(function (P) {
  'use strict';
  var dressed = { shirt: true, hat: true };

  P.chapter({
    title: { en: 'Farm Friends', tr: 'Çiftlik Arkadaşları' }, cover: ['cow', {}], colour: '#f0705c',
    pages: [
      {
        place: 'farm', goal: 5,
        note: {
          en: ['Peekaboo!', 'Pamuk visits the farm, but where is everybody? Somebody is hiding behind the barn door, the hay, the bush, the tree and the fence. Tap and find them!',
            'Who says moo?', 'Who says woof? Who says meow?', 'Is the cow big or small?', 'Who is behind the hay?', 'Play peekaboo with your hands.'],
          tr: ['Ce-ee!', 'Pamuk çiftliğe gelmiş ama herkes nerede? Ahırın kapısında, samanın, çalının, ağacın ve çitin arkasında biri saklanıyor. Dokunun, bulun!',
            'Kim möö der?', 'Kim hav hav der? Kim miyav der?', 'İnek büyük mü, küçük mü?', 'Samanın arkasında kim var?', 'Ellerinizle ce-ee oynayın.']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [90, 26, 190], p: [84, 15, 240], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'barn', pic: 'barn', says: 'peekaboo', at: [24, 72, 500], p: [30, 46, 580], z: 40, sound: 'door', move: 'nod', tap: function (s, me) { me.set({ open: true }); me.says = null; found(s, 'cow'); } },
          friend('cow', [24, 74, 210], [30, 47, 240], 41, 'moo'),
          friend('cat', [52, 58, 160], [70, 38, 210], 44, 'meow'), hides('tree', 'cat', [55, 66, 290], [80, 44, 330], 45, {}),
          friend('sheep', [77, 58, 190], [50, 62, 230], 50, 'baa'), hides('fence', 'sheep', [79, 72, 380], [32, 66, 540], 60, {}),
          friend('dog', [85, 82, 180], [80, 62, 240], 70, 'bark'), hides('bush', 'dog', [87, 95, 290], [80, 70, 380], 80, { berries: true }),
          friend('hen', [46, 80, 180], [22, 80, 230], 70, 'cluck'), hides('hay', 'hen', [46, 94, 270], [24, 90, 360], 80, {}),
          { id: 'pamuk', pic: 'pamuk', at: [66, 97, 290], p: [66, 95, 370], with: dressed, z: 97, sound: 'giggle', move: 'jump' },
          { id: 'cloud', pic: 'cloud', at: [58, 20, 220], p: [44, 12, 260], idle: 'float', sound: 'bloop', move: 'nod' }
        ],
        finish: function (s) { ['cow', 'cat', 'sheep', 'dog', 'hen'].forEach(function (id) { s.get(id).act('jump'); }); s.play('giggle'); }
      },
      {
        place: 'farm', goal: 4,
        note: {
          en: ['Who eats what?', 'The animals are hungry. Give each one its food: hay for the cow, grain for the hen, a bone for the dog, milk for the cat.',
            'What does the cow like?', 'Who wants the bone?', 'What sound does the hen make?', 'Who drinks milk? Do you?', 'Feed each other a pretend snack and say thank you.'],
          tr: ['Kim ne yer?', 'Hayvanlar acıkmış. Herkese kendi yemeğini verin: ineğe saman, tavuğa yem, köpeğe kemik, kediye süt.',
            'İnek ne sever?', 'Kemiği kim istiyor?', 'Tavuk nasıl ses çıkarır?', 'Kim süt içer? Sen içer misin?', 'Birbirinize hayali bir yiyecek verin, teşekkür edin.']
        },
        actors: [
          { id: 'barn', pic: 'barn', at: [84, 48, 270], p: [82, 32, 330], sound: 'door', move: 'nod', tap: P.toggleOpen },
          eater('cow', [15, 72, 280], [25, 50, 380], 'moo'), eater('hen', [38, 70, 200], [76, 48, 270], 'cluck'), eater('dog', [60, 72, 230], [24, 71, 310], 'bark'), eater('cat', [82, 73, 220], [74, 70, 300], 'meow'),
          food('hay', 'cow', [58, 96, 190], [15, 81, 220]), food('grain', 'hen', [76, 95, 140], [39, 81, 170]), food('bone', 'dog', [20, 94, 150], [63, 80.5, 190]), food('milk', 'cat', [38, 96, 90], [88, 81, 110]),
          { id: 'pamuk', pic: 'pamuk', at: [93, 98, 220], p: [50, 99, 190], with: dressed, sound: 'giggle', move: 'jump' },
          { id: 'sun', pic: 'sun', at: [10, 24, 180], p: [18, 14, 230], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'bird', pic: 'bluebird', at: [48, 24, 120], p: [48, 18, 150], sound: 'tweet', move: 'fly' }
        ],
        finish: function (s) { ['cow', 'hen', 'dog', 'cat'].forEach(function (id) { s.get(id).act('jump').burst('heart', 4); }); }
      },
      {
        place: 'farm', goal: 5,
        note: {
          en: ['Crack, crack, cheep!', 'Mother hen has five eggs. Tap an egg: crack! Tap again: a chick! Count them all.',
            'How many eggs are left?', 'What colour are the chicks?', 'What sound does a chick make?', 'Who is their mummy?', 'Count the chicks on your fingers: one, two, three, four, five.'],
          tr: ['Çıt çıt, cik cik!', 'Anne tavuğun beş yumurtası var. Yumurtaya dokunun: çıt! Bir daha: civciv! Hepsini sayın.',
            'Kaç yumurta kaldı?', 'Civcivler ne renk?', 'Civciv nasıl ses çıkarır?', 'Anneleri kim?', 'Civcivleri parmaklarınızla sayın: bir, iki, üç, dört, beş.']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [88, 26, 200], p: [82, 16, 250], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'barn', pic: 'barn', at: [12, 52, 300], p: [22, 34, 380], sound: 'door', move: 'nod', tap: P.toggleOpen },
          { id: 'nest', pic: 'nest', at: [50, 82, 760], p: [50, 66, 900], sound: 'crunch', move: 'nod' },
          { id: 'hen', pic: 'hen', on: 'nest', at: [50, 58, 300], p: [50, 49, 420], sound: 'cluck', move: 'jump', bits: 'heart' },
          egg(1, [31, 74, 130], [16, 63, 160], '#fffaf0', '#eed9bd'), egg(2, [40.5, 78, 130], [33, 66, 160], '#dff3ff', '#a9d4ee'), egg(3, [50, 80, 130], [50, 67, 160], '#ffe3ea', '#f0b0c0'), egg(4, [59.5, 78, 130], [67, 66, 160], '#e6f8d8', '#b3dc98'), egg(5, [69, 74, 130], [84, 63, 160], '#fff3c4', '#ecc978'),
          { id: 'pamuk', pic: 'pamuk', at: [86, 94, 310], p: [76, 93, 390], with: dressed, sound: 'giggle', move: 'jump' },
          { id: 'grain', pic: 'grain', at: [14, 94, 170], p: [22, 90, 230], sound: 'crunch', move: 'shake' },
          { id: 'dog', pic: 'dog', at: [16, 80, 190], p: [48, 90, 220], sound: 'bark', move: 'wiggle' }
        ],
        finish: function (s) { for (var i = 1; i <= 5; i++) s.get('egg' + i).act('jump'); s.play('tweet'); }
      },
      {
        place: 'pond', goal: 4,
        note: {
          en: ['Follow Mummy!', 'Mother duck is swimming. Tap the ducklings one by one, and they line up behind her. Then tap Mummy: off they go!',
            'How many ducklings are there?', 'Who jumps from leaf to leaf?', 'Who lives under the water?', 'Can you swim like a fish?', 'Walk in a line like ducklings: quack, quack!'],
          tr: ['Anneyi izle!', 'Anne ördek yüzüyor. Ördek yavrularına tek tek dokunun, arkasında sıraya girerler. Sonra anneye dokunun: haydi!',
            'Kaç ördek yavrusu var?', 'Yapraktan yaprağa kim zıplıyor?', 'Suyun altında kim yaşar?', 'Balık gibi yüzebilir misin?', 'Ördek yavruları gibi sıra olup yürüyün: vak vak!']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [12, 24, 180], p: [18, 15, 230], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'reeds', pic: 'reeds', at: [92, 66, 190], p: [90, 62, 220], sound: 'whoosh', move: 'wiggle' },
          { id: 'tree', pic: 'tree', at: [30, 48, 220], p: [74, 46, 330], sound: 'chirp', move: 'wiggle', bits: 'leaf' },
          { id: 'duck', pic: 'duck', at: [72, 70, 250], p: [72, 69, 320], z: 71, idle: 'bob', sound: 'quack', move: 'jump', tap: function (s) {
            if (s.done.length < 3 || s.done.indexOf('swim') >= 0) return;
            s.step('swim');
            s.play('splash');
            ['duck', 'duckling1', 'duckling2', 'duckling3'].forEach(function (id, i) {
              s.get(id).moveTo([82 - i * 13, 64], [80 - i * 21, 73], 1600 + i * 120);
              s.after(300 + i * 160, function () { s.get(id).burst('raindrop', 3); });
            });
          } },
          duckling(1, [16, 86, 130], [18, 97, 180], [57, 70], [50, 75]), duckling(2, [40, 90, 130], [46, 97, 180], [46, 70], [31, 75]), duckling(3, [84, 88, 130], [80, 94, 180], [35, 70], [13, 75]),
          { id: 'lilypad', pic: 'lilypad', at: [22, 66, 200], p: [20, 62, 260], with: { flower: true }, sound: 'bloop', move: 'nod' },
          { id: 'lilypad2', pic: 'lilypad', name: 'lilypad', at: [55, 86, 210], p: [54, 81, 260], sound: 'bloop', move: 'nod' },
          { id: 'frog', pic: 'frog', at: [22, 63, 150], p: [20, 60, 190], z: 88, sound: 'ribbit', move: 'jump', tap: function (s, me) {
            me.away = !me.away;
            if (me.away) me.moveTo([55, 83], [54, 79], 700); else me.moveTo([22, 63], [20, 60], 700);
          } },
          { id: 'fish', pic: 'fish', at: [70, 86, 150], p: [22, 86, 200], idle: 'bob', sound: 'bubbles', move: 'swim', bits: 'bubble' },
          { id: 'pamuk', pic: 'pamuk', at: [55, 48, 200], p: [34, 48, 300], with: dressed, sound: 'giggle', move: 'jump' }
        ],
        finish: function (s) { s.get('duck').burst('heart', 6); s.play('quack'); }
      },
      {
        place: 'farm', goal: 5,
        note: {
          en: ['Apples, big and small', 'The tree is full of apples. Tap them and they drop into the basket. Count to five! Some are big, some are small.',
            'Which apple is big? Which is small?', 'Where do the apples go?', 'What colour are they?', 'Is the basket heavy now?', 'Reach up high to pick an apple, reach down low to put it in the basket.'],
          tr: ['Büyük elma, küçük elma', 'Ağaç elma dolu. Dokunun, elmalar sepete düşsün. Beşe kadar sayın! Kimi büyük, kimi küçük.',
            'Hangi elma büyük? Hangisi küçük?', 'Elmalar nereye gidiyor?', 'Ne renkler?', 'Sepet ağırlaştı mı?', 'Yukarı uzanıp elma koparın, aşağı eğilip sepete koyun.']
        },
        actors: [
          { id: 'tree', pic: 'tree', at: [38, 84, 620], p: [50, 62, 760], z: 30, sound: 'chirp', move: 'nod', bits: 'leaf' },
          apple(1, [27, 32, 110], [28, 28, 140]), apple(2, [40, 24, 70], [48, 18, 95]), apple(3, [49, 38, 115], [70, 29, 150]), apple(4, [34, 48, 70], [36, 38, 95]), apple(5, [46, 54, 100], [59, 41, 130]),
          { id: 'basket', pic: 'basket', at: [58, 94, 270], p: [40, 88, 380], with: { apples: 0 }, z: 94, sound: 'clunk', move: 'nod' },
          { id: 'pamuk', pic: 'pamuk', at: [78, 92, 340], p: [79, 91, 370], with: dressed, sound: 'giggle', move: 'jump' },
          { id: 'cow', pic: 'cow', at: [93, 66, 190], p: [14, 80, 230], sound: 'moo', move: 'wiggle' },
          { id: 'sheep', pic: 'sheep', at: [10, 72, 190], p: [26, 62, 190], sound: 'baa', move: 'jump' },
          { id: 'hedgehog', pic: 'hedgehog', at: [20, 95, 170], p: [14, 97, 190], sound: 'giggle', move: 'spin' },
          { id: 'sun', pic: 'sun', at: [84, 28, 200], p: [90, 11, 180], idle: 'sway', sound: 'sunrise', move: 'spin' }
        ],
        finish: P.cheer
      }
    ]
  });

  function friend(id, at, portrait, z, sound) {
    var behind = { cow: 'barn', cat: 'tree', sheep: 'fence', dog: 'bush', hen: 'hay' }[id];
    return { id: id, pic: id, on: behind, at: at, p: portrait, z: z, hidden: true, sound: sound, move: 'jump' };
  }

  function hides(pic, who, at, portrait, z, options) {
    return { id: pic, pic: pic, says: 'peekaboo', at: at, p: portrait, z: z, with: options, sound: 'whoosh', move: 'wiggle', tap: function (s, me) { me.says = null; found(s, who); } };
  }

  /** The friend jumps out of its hiding place, up where it can be seen and tapped. */
  function found(s, who) {
    var friend = s.get(who);
    if (!friend.isGone) return;
    var at = friend.spec.at, p = friend.spec.p, up = { cow: 0, cat: 0, sheep: 13, dog: 13, hen: 13 }[who];
    // In front of its hiding place now; the cow only shows in the open door.
    if (who !== 'cow') friend.spec = Object.assign({}, friend.spec, { z: 90 });
    friend.show('jump');
    if (who === 'cat') friend.moveTo([at[0] + 9, at[1] + 2], [p[0] - 17, p[1] + 4], 500);
    else if (up) friend.moveTo([at[0], at[1] - up], [p[0], p[1] - up * 0.6], 500);
    s.after(450, function () { s.play(friend.spec.sound); });
    s.then(who);
    s.step(who);
  }

  function eater(id, at, portrait, sound) {
    return { id: id, pic: id, at: at, p: portrait, sound: sound, move: 'bounce' };
  }

  function food(pic, who, at, portrait) {
    return { id: pic, pic: pic, at: at, p: portrait, z: 95, give: who, sound: pic === 'milk' ? 'bloop' : 'crunch', given: function (s, me, animal) {
      if (P.pictures[who] && who !== 'hen') animal.set({ mood: 'eat' });
      animal.burst('heart', 5);
      s.after(600, function () { s.play(animal.spec.sound); });
      s.after(1100, function () { animal.set({ mood: 'happy' }); });
    } };
  }

  function egg(n, at, portrait, colour, shade) {
    return { id: 'egg' + n, pic: 'egg', name: 'egg', on: 'nest', at: at, p: portrait, z: 85, with: { colour: colour, shade: shade }, sound: 'tick', move: 'shake', tap: function (s, me, taps) {
      if (taps === 1) { me.set({ crack: true }).says = 'chick'; return; }
      s.play('tweet');
      if (taps > 2) return;
      me.become('chick').rename('chick');
      me.act('jump');
      me.burst('star', 5);
      P.count(s, 'egg' + n);
    } };
  }

  function duckling(n, at, portrait, home, portraitHome) {
    return { id: 'duckling' + n, pic: 'duckling', name: 'duckling', at: at, p: portrait, z: 70 + n, idle: 'bob', sound: 'tweet', move: 'jump', tap: function (s, me, taps) {
      if (taps > 1) return;
      me.moveTo(home, portraitHome, 1300, function () { s.play('splash'); me.burst('raindrop', 4); });
      P.count(s, 'duckling' + n);
    } };
  }

  function apple(n, at, portrait) {
    return { id: 'apple' + n, pic: 'apple', name: at[2] > 90 ? 'bigApple' : 'smallApple', on: 'tree', at: at, p: portrait, z: 60, idle: 'sway', give: 'basket', counts: true, sound: 'boing', given: function (s, me, basket) {
      basket.set({ apples: basket.options.apples + 1 });
    } };
  }
})(globalThis.P);
