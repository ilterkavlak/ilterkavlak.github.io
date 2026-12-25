// Where Is Duckling?: the littlest duckling is lost, and Pamuk asks everybody until she is found.
(function (P) {
  'use strict';
  var a = P.actor, dressed = { shirt: true, hat: true };

  P.chapter({
    title: { en: 'Where Is Duckling?', tr: 'Yavru Ördek Nerede?' }, about: { en: 'Looking for someone, and helping', tr: 'Aramak ve yardım etmek' }, cover: ['duckling', { ribbon: true }], colour: '#f0705c',
    pages: [
      {
        place: 'pond', title: { en: 'Four little ducklings', tr: 'Dört ördek yavrusu' },
        tale: [
          { en: 'While the plant grows, Pamuk goes to the pond.', tr: 'Bitki büyürken Pamuk gölete gidiyor.' },
          { tap: ['duckling1', 'duckling2', 'duckling3', 'little'], words: P.numbers, en: 'One, two, three… and four! The littlest duckling has a blue ribbon.', tr: 'Bir, iki, üç… ve dört! En küçük yavrunun mavi bir kurdelesi var.' },
          { tap: 'butterfly', needs: true, takes: 2600, en: 'Oh, a butterfly! The littlest duckling runs after it… and is gone.', tr: 'Aa, bir kelebek! En küçük yavru peşinden koşuyor… ve kayboluyor.', does: function (s, me) {
            me.moveTo([112, 30, 150], [118, 24, 190], 2600);
            s.get('little').moveTo([112, 82, 130], [120, 94, 170], 2600, function () { me.hide(); s.get('little').hide(); });
          } },
          { tap: 'duck', needs: true, en: '“Quack! Where is my baby?” “I will find her!” says Pamuk.', tr: '“Vak! Yavrum nerede?” “Onu ben bulurum!” diyor Pamuk.', does: function (s) { s.get('pamuk').act('jump'); } }
        ],
        ask: {
          en: ['Which duckling has a blue ribbon?', 'Where did she go?', 'Walk like ducks around the room. Quack, quack!'],
          tr: ['Hangi yavrunun mavi kurdelesi var?', 'O nereye gitti?', 'Odada ördek gibi yürüyün. Vak vak!']
        },
        actors: [
          a('sun', [12, 26, 180], [18, 15, 230], { idle: 'sway', move: 'spin' }),
          a('pamuk', [24, 53, 250], [26, 50, 330], { with: dressed, move: 'jump' }),
          a('duck', [53, 70, 270], [58, 66, 360], { z: 71, with: { swims: true }, idle: 'bob', move: 'jump' }),
          duckling(1, [33, 84, 145], [20, 77, 200]), duckling(2, [48, 90, 145], [42, 83, 200]), duckling(3, [63, 87, 145], [65, 80, 200]),
          a('little', [80, 88, 125], [83, 91, 175], { pic: 'duckling', name: 'duckling', z: 89, with: { ribbon: true, swims: true }, idle: 'bob', move: 'jump' }),
          a('butterfly', [82, 48, 150], [78, 34, 200], { idle: 'float', move: 'fly' }),
          a('reeds', [7, 70, 160], [92, 61, 170], { move: 'wiggle' })
        ]
      },
      {
        place: 'farm', title: { en: 'Knock, knock!', tr: 'Tık tık!' },
        tale: [
          { tap: 'barn', sound: 'knock', en: 'Knock, knock! “Duckling, Duckling, where are you?”', tr: 'Tık tık! “Yavru ördek, yavru ördek, neredesin?”', does: function (s, me) {
            me.set({ open: true });
            s.get('cow').show('jump');
          } },
          { tap: 'cow', needs: true, en: '“Moo!” It is not Duckling. It is Cow! She is very big.', tr: '“Möö!” Bu yavru ördek değil. Bu inek! Kocaman.' },
          { tap: 'hay', needs: true, sound: 'crunch', en: '“I didn’t see her,” says Cow. “I was eating my hay.” Munch, munch!', tr: '“Onu görmedim,” diyor inek. “Saman yiyordum.” Hart hurt!', does: function (s) { eats(s, 'cow'); } }
        ],
        ask: {
          en: ['What does Cow say?', 'Is Cow bigger than Duckling?', 'Call together: “Duckling, Duckling, where are you?”'],
          tr: ['İnek nasıl ses çıkarır?', 'İnek yavru ördekten büyük mü?', 'Birlikte seslenin: “Yavru ördek, yavru ördek, neredesin?”']
        },
        actors: [
          a('sun', [90, 28, 200], [84, 15, 240], { idle: 'sway', move: 'spin' }),
          a('barn', [35, 82, 760], [42, 58, 860], { z: 40, move: 'nod', badge: 45 }),
          a('cow', [35, 84, 330], [42, 60, 380], { on: 'barn', z: 41, hidden: true }),
          a('hay', [69, 95, 230], [22, 88, 330], { give: 'cow', z: 97 }),
          a('pamuk', [84, 92, 360], [74, 89, 430], { with: dressed, move: 'jump' }),
          a('bird', [66, 30, 130], [88, 29, 130], { pic: 'bluebird', move: 'fly' })
        ]
      },
      {
        place: 'farm', title: { en: 'Who is in the bush?', tr: 'Çalıda kim var?' },
        tale: [
          { tap: 'bush', takes: 700, en: 'The bush is shaking! “Duckling, Duckling, where are you?”', tr: 'Çalı kıpır kıpır! “Yavru ördek, yavru ördek, neredesin?”', move: 'shake', does: function (s) {
            var dog = s.get('dog');
            dog.spec.z = 96;
            dog.show('jump').moveTo([46, 92, 300], [44, 80, 380], 700);
          } },
          { tap: 'dog', needs: true, takes: 700, en: '“Woof!” It is not Duckling. It is Dog, with a waggy tail.', tr: '“Hav hav!” Bu yavru ördek değil. Bu köpek, kuyruğunu sallıyor.', does: function (s) { s.after(700, function () { s.get('ribbon').show('pop'); }); } },
          { tap: 'ribbon', needs: true, en: 'Sniff, sniff… Dog finds a blue ribbon. It is Duckling’s! Pamuk takes it along.', tr: 'Kokluyor, kokluyor… Köpek mavi bir kurdele buluyor. Yavru ördeğin kurdelesi bu! Pamuk onu yanına alıyor.', does: function (s) { s.get('pamuk').act('jump'); } }
        ],
        ask: {
          en: ['What did Dog find? What colour is it?', 'Whose ribbon is it?', 'Sniff like Dog. What can you smell?'],
          tr: ['Köpek ne buldu? Ne renk?', 'Bu kurdele kimin?', 'Köpek gibi koklayın. Ne kokusu alıyorsunuz?']
        },
        actors: [
          a('sun', [10, 28, 200], [18, 15, 240], { idle: 'sway', move: 'spin' }),
          a('tree', [89, 74, 360], [82, 50, 420], { move: 'wiggle' }),
          a('fence', [20, 60, 440], [30, 46, 520], { move: 'shake' }),
          a('dog', [40, 78, 260], [40, 64, 330], { z: 70, hidden: true, move: 'wiggle' }),
          a('bush', [38, 88, 520], [40, 73, 640], { z: 85, with: { berries: true }, move: 'wiggle', idle: 'sway' }),
          a('ribbon', [61, 95, 120], [66, 92, 170], { hidden: true, z: 98, give: 'pamuk' }),
          a('pamuk', [78, 94, 370], [80, 80, 400], { with: dressed, move: 'jump' })
        ]
      },
      {
        place: 'farm', title: { en: 'Crack, crack!', tr: 'Çıt çıt!' },
        tale: [
          { tap: 'hen', en: '“Cluck, cluck!” says Hen. “Shh! My babies are waking up.”', tr: '“Gıt gıt!” diyor tavuk. “Şşş! Bebeklerim uyanıyor.”' },
          { tap: ['egg1', 'egg2', 'egg3'], en: 'Crack… crack… crack! Who is inside?', tr: 'Çıt… çıt… çıt! İçinde kim var?', words: ['chick', 'chick', 'chick'], does: function (s, me) { me.become('chick').rename('chick').act('jump'); } },
          { en: 'Three yellow chicks! Cheep, cheep, cheep! But wait… who is peeping over there, in the reeds?', tr: 'Üç sarı civciv! Cik, cik, cik! Dur… Sazların arasından bir ses daha geliyor!' }
        ],
        ask: {
          en: ['What came out of the eggs?', 'Who is the chicks’ mummy?', 'Be an egg: curl up… and crack! Out you come.'],
          tr: ['Yumurtalardan ne çıktı?', 'Civcivlerin annesi kim?', 'Yumurta olun: kıvrılın… ve çıt! Dışarı çıkın.']
        },
        actors: [
          a('sun', [90, 28, 200], [84, 15, 240], { idle: 'sway', move: 'spin' }),
          a('nest', [40, 90, 820], [50, 70, 940], { move: 'nod' }),
          a('hen', [40, 62, 320], [50, 50, 440], { on: 'nest', move: 'jump' }),
          egg(1, [25, 83, 165], [24, 66.5, 200], '#fffaf0', '#eed9bd'), egg(2, [40, 87, 165], [50, 69, 200], '#dff3ff', '#a9d4ee'), egg(3, [55, 83, 165], [76, 66.5, 200], '#ffe3ea', '#f0b0c0'),
          a('pamuk', [83, 93, 370], [76, 98, 360], { with: dressed, move: 'jump' }),
          a('grain', [68, 97, 150], [26, 91, 220], { move: 'shake' })
        ]
      },
      {
        place: 'pond', title: { en: 'In the tall reeds', tr: 'Sazların arasında' },
        tale: [
          { tap: 'frog', free: true, en: '“Ribbit! Listen,” says Frog. “Somebody is crying.”', tr: '“Vrak! Dinle,” diyor kurbağa. “Biri ağlıyor.”' },
          { tap: ['reeds', 'reeds2'], any: true, takes: 1000, en: 'Softly, softly, push the reeds apart…', tr: 'Yavaşça, yavaşça sazları arala…', does: function (s) {
            s.get('reeds').moveTo([48, 80, 300], [38, 74, 340], 1000);
            s.get('reeds2').moveTo([88, 80, 300], [92, 74, 340], 1000);
            s.get('duckling').show('grow');
          } },
          { tap: 'duckling', needs: true, en: '“Peep, peep!” It is Duckling! She is sad. She wants her mummy.', tr: '“Cik cik!” İşte yavru ördek! Çok üzgün. Annesini istiyor.', move: 'shake' },
          { tap: 'pamuk', needs: true, en: '“I am here,” says Pamuk, and ties the blue ribbon back on Duckling. “Let’s find your mummy.”', tr: '“Ben buradayım,” diyor Pamuk. Mavi kurdeleyi yavru ördeğe yeniden bağlıyor. “Haydi, annene gidelim.”', does: function (s) {
            s.get('duckling').set({ mood: 'happy', ribbon: true }).act('jump').burst('heart', 3);
          } }
        ],
        ask: {
          en: ['How does Duckling feel? How can you tell?', 'What helps you when you are sad?', 'Give each other a soft, slow hug.'],
          tr: ['Yavru ördek nasıl hissediyor? Nereden anladın?', 'Üzgün olunca sana ne iyi gelir?', 'Birbirinize yumuşacık, yavaşça sarılın.']
        },
        actors: [
          a('sun', [90, 26, 180], [84, 15, 230], { idle: 'sway', move: 'spin' }),
          a('frog', [36, 95, 210], [24, 93, 270], { z: 96, move: 'jump' }),
          a('lilypad', [36, 98, 270], [24, 95, 330], { z: 95, still: true }),
          a('duckling', [68, 80, 250], [65, 73, 300], { z: 70, hidden: true, with: { mood: 'sad', swims: true }, idle: 'bob' }),
          a('reeds', [60, 82, 330], [48, 76, 400], { z: 84, idle: 'sway', move: 'wiggle' }),
          a('reeds2', [76, 82, 330], [74, 76, 400], { pic: 'reeds', name: 'reeds', z: 83, flip: true, idle: 'sway', move: 'wiggle' }),
          a('pamuk', [16, 54, 290], [15, 52, 330], { with: dressed, move: 'jump' }),
          a('fish', [88, 95, 160], [78, 90, 220], { idle: 'bob', move: 'swim' })
        ]
      },
      {
        place: 'pond', title: { en: 'Home again', tr: 'Eve dönüş' },
        tale: [
          { tap: 'little', sound: 'splash', takes: 1500, en: 'There is Mummy! Duckling swims as fast as she can.', tr: 'İşte annesi! Yavru ördek bütün gücüyle yüzüyor.', does: function (s, me) { me.moveTo([49, 77, 135], [46, 68, 190], 1500, function () { me.act('jump'); }); } },
          { tap: 'duck', needs: true, en: '“My baby!” says Mummy Duck, and hugs her tight.', tr: '“Yavrum!” Anne ördek yavrusuna sımsıkı sarılıyor.', does: function (s, me) { me.burst('heart', 7); s.get('little').act('bounce'); } },
          { tap: ['duckling1', 'duckling2', 'duckling3', 'little'], needs: true, words: P.numbers, en: 'One, two, three, four. Everybody is home.', tr: 'Bir, iki, üç, dört. Herkes evinde.' },
          { tap: 'pamuk', needs: true, en: '“Thank you, Pamuk!” says Mummy Duck. And look, here comes Pamuk’s mummy, too!', tr: '“Teşekkürler Pamuk!” diyor anne ördek. Bak, Pamuk’un annesi de geldi!', does: function (s) { s.get('mama').show('grow').burst('heart', 4); } }
        ],
        ask: {
          en: ['How does Duckling feel now?', 'Who helped Pamuk look for her?', 'Hide a toy and look for it together.'],
          tr: ['Yavru ördek şimdi nasıl hissediyor?', 'Aramada Pamuk’a kimler yardım etti?', 'Bir oyuncak saklayın, birlikte arayın.']
        },
        actors: [
          a('sun', [12, 26, 180], [18, 15, 230], { idle: 'sway', move: 'spin' }),
          a('duck', [59, 77, 310], [66, 69, 400], { z: 72, with: { swims: true }, idle: 'bob', move: 'jump' }),
          duckling(1, [73, 90, 145], [36, 82, 200]), duckling(2, [85, 85, 145], [60, 85, 200]), duckling(3, [80, 70, 145], [84, 81, 200]),
          a('little', [17, 90, 135], [16, 92, 185], { pic: 'duckling', name: 'duckling', z: 91, with: { ribbon: true, swims: true }, idle: 'bob', move: 'jump' }),
          a('pamuk', [30, 53, 250], [22, 50, 330], { with: dressed, move: 'jump' }),
          a('mama', [42, 52, 270], [49, 50, 350], { hidden: true })
        ]
      }
    ]
  });

  function duckling(n, at, portrait) {
    return a('duckling' + n, at, portrait, { pic: 'duckling', name: 'duckling', with: { swims: true }, idle: 'bob', move: 'jump' });
  }

  function egg(n, at, portrait, colour, shade) {
    return a('egg' + n, at, portrait, { pic: 'egg', name: 'egg', on: 'nest', z: 91, with: { colour: colour, shade: shade, crack: true }, move: 'shake' });
  }

  function eats(s, id) {
    var animal = s.get(id).set({ mood: 'eat' });
    s.after(1100, function () { animal.set({ mood: 'happy' }); });
  }
})(globalThis.P);
