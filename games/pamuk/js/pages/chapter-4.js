// The Enormous Carrot: it will not come out until the smallest helps, too. After the folk tale of the turnip.
(function (P) {
  'use strict';
  var a = P.actor, dressed = { shirt: true, hat: true, boots: true };
  /** Where everybody stands in the pulling line, from the carrot backwards; they keep their distance to its soil. */
  var line = {
    pamuk: [[61, 92, 300], [55, 82, 330]], mama: [[49.5, 91, 310], [36, 80, 350]], dog: [[38.5, 92, 260], [19, 81, 300]],
    cat: [[29, 93, 230], [40, 95, 270]], mouse: [[20.5, 95, 170], [19, 95, 210]]
  };

  P.chapter({
    title: { en: 'The Enormous Carrot', tr: 'Dev Havuç' }, about: { en: 'Pulling together', tr: 'Hep birlikte çekmek' }, cover: ['carrot', {}], colour: '#ff9f43',
    pages: [
      {
        place: 'garden', title: { en: 'What is that?', tr: 'O da ne?' },
        tale: [
          { en: 'Our plant has a big, fat bud now. But what is growing beside it?', tr: 'Bitkimizin artık kocaman bir tomurcuğu var. Peki yanında ne büyüyor?' },
          { tap: 'carrot', en: 'Big green leaves, and something orange. An enormous carrot!', tr: 'Kocaman yeşil yapraklar, bir de turuncu bir şey. Dev gibi bir havuç!', move: 'nod' },
          pull(['pamuk'], 'Pamuk pulls. ', 'Pamuk çekiyor. ')
        ],
        ask: {
          en: ['What colour is a carrot?', 'Is the carrot big or small?', 'Hold hands and pull: pull, pull, pull!'],
          tr: ['Havuç ne renk?', 'Havuç büyük mü, küçük mü?', 'El ele tutuşup çekin: çek, çek, çek!']
        },
        actors: patch([
          a('plant', [14, 92, 380], [18, 66, 470], { name: 'sprout', with: { stage: 4 }, pad: 70, move: 'wiggle' }),
          standing('pamuk')
        ])
      },
      {
        place: 'garden', title: { en: 'Mummy, help!', tr: 'Anne, yardım et!' },
        tale: [
          joins('mama', '“Mummy, help me!” Mummy holds on to Pamuk.', '“Anne, yardım et!” Annesi Pamuk’a tutunuyor.'),
          pull(['pamuk', 'mama'], 'They pull. ', 'Birlikte çekiyorlar. ')
        ],
        ask: {
          en: ['Who is helping Pamuk?', 'Who helps you?', 'Say it together: “It will not come out!”'],
          tr: ['Pamuk’a kim yardım ediyor?', 'Sana kim yardım eder?', 'Birlikte söyleyin: “Çıkmıyor!”']
        },
        actors: patch([
          standing('pamuk'),
          waiting('mama', [14, 82, 330], [20, 62, 380]),
          a('bird', [40, 30, 140], [30, 20, 170], { pic: 'bluebird', move: 'fly' })
        ])
      },
      {
        place: 'garden', title: { en: 'Dog and Cat', tr: 'Köpek ile kedi' },
        tale: [
          joins('dog', '“Woof! I will help!” Dog holds on to Mummy.', '“Hav! Ben de yardım ederim!” Köpek anneye tutunuyor.'),
          joins('cat', '“Meow! Me, too!” Cat holds on to Dog.', '“Miyav! Ben de!” Kedi köpeğe tutunuyor.'),
          pull(['pamuk', 'mama', 'dog', 'cat'], 'Everybody pulls. ', 'Herkes çekiyor. ')
        ],
        ask: {
          en: ['Who came to help?', 'Who is holding on to Dog?', 'Make a long line of toys. Who comes last?'],
          tr: ['Yardıma kimler geldi?', 'Köpeğe kim tutunuyor?', 'Oyuncakları uzun bir sıraya dizin. En sonda kim var?']
        },
        actors: patch([
          standing('pamuk'), standing('mama'),
          waiting('dog', [12, 74, 250], [20, 55, 290]), waiting('cat', [28, 60, 200], [54, 51, 230])
        ])
      },
      {
        place: 'garden', title: { en: 'Little Mouse', tr: 'Minik fare' },
        tale: [
          { en: 'Everybody is tired. Everybody sits down. Phew!', tr: 'Herkes yoruldu. Herkes oturuyor. Öff!' },
          { tap: 'mouse', en: 'Then along comes tiny Mouse. “I can help!”', tr: 'Derken minicik fare geliyor. “Ben yardım edebilirim!”' },
          { tap: 'pamuk', needs: true, en: '“But you are so little!” says Pamuk. “Yes, please! Let’s pull together!”', tr: '“Ama sen çok küçüksün!” diyor Pamuk. “Tabii, gel! Birlikte çekelim!”', move: 'nod', does: function (s) {
            join(s, 'mouse');
            ['pamuk', 'mama', 'dog', 'cat'].forEach(function (id) { s.get(id).set({ mood: 'happy' }); });
          } }
        ],
        ask: {
          en: ['Is Mouse big or small?', 'Can little ones help, too?', 'What can you do to help? Try it together now.'],
          tr: ['Fare büyük mü, küçük mü?', 'Küçükler de yardım edebilir mi?', 'Sen nasıl yardım edebilirsin? Şimdi birlikte deneyin.']
        },
        actors: patch([
          tired('pamuk'), tired('mama'), tired('dog'), tired('cat'),
          a('mouse', [28, 62, 170], [54, 51, 190], { z: 60, idle: 'breathe', move: 'jump' })
        ])
      },
      {
        place: 'garden', title: { en: 'POP!', tr: 'Hop!' },
        tale: [
          { en: 'Mouse holds Cat, Cat holds Dog, Dog holds Mummy, Mummy holds Pamuk, and Pamuk holds the carrot!', tr: 'Fare kediye, kedi köpeğe, köpek anneye, anne Pamuk’a, Pamuk da havuca tutunuyor!' },
          { tap: 'carrot', times: 3, takes: 2100, en: 'Pull, pull, PULL… POP! Out it comes! Everybody tumbles over.', tr: 'Çek, çek, ÇEK… Hop! Çıktı! Herkes yere yuvarlanıyor.', move: 'tug', does: function (s, me, n) {
            var all = ['pamuk', 'mama', 'dog', 'cat', 'mouse'];
            if (n < 3) { P.together(s, all, 'lean'); return; }
            me.set({ buried: false }).moveTo([79, 95], [74, 76], 700);
            me.burst('stone', 12, { size: 40, spread: 260 });
            P.together(s, all, 'tumble');
          } },
          { tap: 'mouse', needs: true, en: '“Hooray for Mouse!” Little Mouse did it. Everybody did it!', tr: '“Yaşasın fare!” Minik fare başardı. Herkes başardı!', does: function (s) { P.together(s, ['mouse', 'cat', 'dog', 'mama', 'pamuk'], 'jump'); } }
        ],
        ask: {
          en: ['What happened to the carrot?', 'Why did it come out now?', 'Pull, pull, pull… and tumble onto the cushions!'],
          tr: ['Havuca ne oldu?', 'Şimdi neden çıktı?', 'Çekin, çekin, çekin… ve minderlere yuvarlanın!']
        },
        actors: patch([standing('pamuk'), standing('mama'), standing('dog'), standing('cat'), standing('mouse')])
      },
      {
        place: 'meadow', title: { en: 'Carrot for everyone', tr: 'Herkese havuç' },
        tale: [
          { en: 'Now there is carrot for everyone.', tr: 'Şimdi herkese havuç var.' },
          { tap: ['mama', 'dog', 'cat'], sound: 'crunch', en: 'Crunch, crunch! A piece for Mummy, a piece for Dog, a piece for Cat.', tr: 'Hart, hurt! Bir parça anneye, bir parça köpeğe, bir parça kediye.', does: givePiece },
          { tap: 'mouse', needs: true, sound: 'crunch', en: 'And the biggest piece is for the littlest friend.', tr: 'En büyük parça da en küçük arkadaşa.', does: givePiece },
          { tap: 'pamuk', needs: true, sound: 'crunch', en: '“Half for you, Pamuk!” says Mouse. “Together we are strong!”', tr: '“Yarısı senin, Pamuk!” diyor fare. “Birlikte çok güçlüyüz!”', does: function (s, me) { s.get('piece-mouse').moveTo([64, 97, 120], [58, 97, 130], 500); givePiece(s, me); P.together(s, ['mama', 'dog', 'cat', 'mouse'], 'jump'); } }
        ],
        ask: {
          en: ['Who got the biggest piece?', 'What do you like to share?', 'Share a snack: one for you, one for me.'],
          tr: ['En büyük parçayı kim aldı?', 'Sen neyi paylaşmayı seversin?', 'Bir şeyler atıştırın: biri sana, biri bana.']
        },
        actors: [
          a('sun', [90, 28, 200], [84, 14, 230], { idle: 'sway', move: 'spin' }),
          a('rug', [50, 99, 1300], [50, 97, 1300], { z: 10, move: 'nod' }),
          a('pamuk', [50, 68, 280], [50, 62, 330], { with: { shirt: true, hat: true }, move: 'jump' }),
          a('mama', [27, 72, 320], [20, 71, 370], { }), a('dog', [73, 72, 270], [80, 71, 310], { move: 'jump' }),
          a('cat', [22, 97, 260], [20, 95, 300], { z: 97, move: 'jump' }), a('mouse', [75, 97, 190], [79, 95, 240], { z: 97, move: 'jump' }),
          a('carrot', [48, 91, 230], [50, 88, 260], { z: 88, move: 'nod' }),
          piece('mama', [34.5, 78, 90], [35, 75, 110]), piece('dog', [66, 78, 90], [66, 75, 110]), piece('cat', [31, 96, 90], [36, 96, 110]), piece('mouse', [64, 97, 170], [58, 97, 190]), piece('pamuk', [57, 74, 120], [63, 65, 130])
        ]
      }
    ]
  });

  /** The carrot in the ground, with the soil in front of it. */
  function patch(friends) {
    return [
      a('sun', [90, 28, 190], [84, 14, 230], { idle: 'sway', move: 'spin' }),
      a('carrot', [76, 126, 430], [76, 101, 460], { on: 'soil', z: 70, with: { buried: true }, badge: 6, move: 'nod' }),
      a('soil', [76, 104, 640], [76, 93, 560], { still: true })
    ].concat(friends);
  }

  function standing(id) {
    return a(id, line[id][0], line[id][1], { on: 'soil', z: Math.round(line[id][0][1]), with: id === 'pamuk' ? dressed : {}, move: 'jump' });
  }

  function tired(id) {
    var actor = standing(id);
    actor.with = Object.assign({ mood: 'asleep' }, actor.with);
    return actor;
  }

  function waiting(id, at, portrait) {
    return a(id, at, portrait, { move: 'jump' });
  }

  function join(s, id) {
    var friend = s.get(id), spot = standing(id);
    friend.on = spot.on;
    friend.spec.z = spot.z;
    friend.moveTo(spot.at, spot.p, 1100);
  }

  function joins(id, en, tr) {
    return { tap: id, needs: true, takes: 1100, en: en, tr: tr, does: function (s) { join(s, id); } };
  }

  /** Three pulls that do not work: the line everybody says together. */
  function pull(who, en, tr) {
    return { tap: 'carrot', times: 3, needs: true, en: en + 'Pull, pull, pull! It will not come out!', tr: tr + 'Çek, çek, çek! Çıkmıyor!', move: 'tug', does: function (s) { P.together(s, who, 'lean'); } };
  }

  function piece(who, at, portrait) {
    return a('piece-' + who, at, portrait, { pic: 'carrotPiece', name: 'carrot', z: 98, hidden: true });
  }

  /** A piece of carrot for whoever is tapped, and a bite of it. */
  function givePiece(s, me) {
    s.get('piece-' + me.id).show('jump');
    me.set({ mood: 'eat' });
    s.after(1300, function () { me.set({ mood: 'happy' }); });
  }
})(globalThis.P);
