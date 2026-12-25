// Goodnight: the sunflower opens, friends share a cake, lanterns, a bath and bed.
(function (P) {
  'use strict';

  P.chapter({
    title: { en: 'Goodnight', tr: 'İyi Geceler' }, cover: ['moon', {}], colour: '#7d7bd0',
    pages: [
      {
        place: 'afterRain', goal: 3,
        note: {
          en: ['The sunflower opens', 'Remember the little seed? Look how tall it is! Tap the bud three times… hello, sunflower!',
            'What was the sunflower at the beginning?', 'Who is taller, Pamuk or the flower?', 'What did it need to grow?', 'What colour are the petals?', 'Tell the story again with your hands: seed, roots, leaves, flower!'],
          tr: ['Ayçiçeği açıyor', 'Minik tohumu hatırlıyor musun? Bak, ne kadar uzadı! Tomurcuğa üç kere dokunun… merhaba ayçiçeği!',
            'Ayçiçeği en başta neydi?', 'Kim daha uzun: Pamuk mu, çiçek mi?', 'Büyümek için neye ihtiyacı vardı?', 'Yaprakları ne renk?', 'Hikâyeyi ellerinizle yeniden anlatın: tohum, kök, yaprak, çiçek!']
        },
        actors: [
          { id: 'sun', pic: 'sun', at: [14, 30, 220], p: [18, 16, 240], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'cloud', pic: 'cloud', at: [84, 24, 250], p: [82, 13, 270], idle: 'float', sound: 'bloop', move: 'nod' },
          { id: 'sunflower', pic: 'plant', at: [50, 95, 490], p: [50, 80, 700], z: 60, with: { stage: 4 }, sound: 'up', move: 'grow', tap: function (s, me, n) {
            if (n > 3) { s.play('giggle'); me.burst('heart', 5); return; }
            s.step('open' + n);
            if (n === 2) me.set({ stage: 5 });
            if (n === 3) { me.set({ stage: 6 }); s.play('magic'); me.burst('star', 12, { spread: 240 }); }
          } },
          { id: 'pamuk', pic: 'pamuk', at: [26, 94, 330], p: [20, 84, 360], with: { shirt: true, hat: true }, sound: 'giggle', move: 'jump' },
          { id: 'mama', pic: 'mama', at: [73, 92, 330], p: [80, 83, 380], sound: 'kiss', move: 'bounce', bits: 'heart' },
          { id: 'bee', pic: 'bee', at: [35, 34, 120], p: [20, 36, 160], idle: 'float', sound: 'burner', move: 'fly' },
          { id: 'butterfly', pic: 'butterfly', at: [66, 34, 140], p: [82, 34, 180], idle: 'float', sound: 'twinkle', move: 'fly' },
          { id: 'mole', pic: 'mole', at: [90, 97, 180], p: [80, 95, 220], sound: 'giggle', move: 'jump' },
          { id: 'snail', pic: 'snail', at: [9, 97, 150], p: [22, 95, 200], sound: 'bloop', move: 'nod' }
        ],
        finish: function (s) { s.get('pamuk').act('jump'); s.get('mama').act('jump'); s.play('giggle'); }
      },
      {
        place: 'meadow', goal: 4,
        note: {
          en: ['A piece for you', 'A picnic under the sunflower! Everybody wants cake. Tap each friend to share a piece. “Thank you!”',
            'Who gets the next piece?', 'How many pieces are left?', 'What do we say when we get something?', 'What do you like to share?', 'Share something real now: one for you, one for me.'],
          tr: ['Bir dilim sana', 'Ayçiçeğinin altında piknik! Herkes pasta istiyor. Her arkadaşa dokunup bir dilim verin. “Teşekkürler!”',
            'Sıradaki dilim kimin?', 'Kaç dilim kaldı?', 'Bize bir şey verilince ne deriz?', 'Sen neyi paylaşmayı seversin?', 'Şimdi gerçekten paylaşın: biri sana, biri bana.']
        },
        actors: [
          { id: 'sunflower', pic: 'plant', at: [9, 74, 330], p: [18, 47, 400], with: { stage: 6 }, sound: 'twinkle', move: 'wiggle', bits: 'heart' },
          { id: 'sun', pic: 'sun', at: [90, 26, 190], p: [82, 14, 230], idle: 'sway', sound: 'sunrise', move: 'spin' },
          { id: 'rug', pic: 'rug', at: [50, 97, 1150], p: [50, 88, 980], z: 10, sound: 'whoosh', move: 'nod' },
          { id: 'cake', pic: 'cake', on: 'rug', at: [50, 86, 260], p: [50, 73, 340], z: 87, with: { slices: 4 }, sound: 'ding', move: 'nod' },
          guest('mouse', [28, 76, 180], [26, 63, 250], 'giggle'), guest('hedgehog', [70, 74, 210], [74, 61, 280], 'hello'), guest('cat', [31, 97, 230], [20, 88, 290], 'meow'), guest('dog', [69, 97, 230], [80, 88, 290], 'bark'),
          { id: 'pamuk', pic: 'pamuk', on: 'rug', at: [50, 62, 240], p: [50, 51, 320], with: { shirt: true, hat: true }, sound: 'giggle', move: 'jump' },
          { id: 'strawberry', pic: 'strawberry', at: [89, 90, 90], p: [40, 85, 110], z: 90, sound: 'crunch', move: 'jump' },
          { id: 'bird', pic: 'bluebird', at: [66, 28, 130], p: [44, 17, 160], sound: 'tweet', move: 'fly' }
        ],
        finish: function (s) { s.get('pamuk').set({ mood: 'eat' }).act('jump'); s.play('clap'); }
      },
      {
        place: 'sunset', goal: 4,
        note: {
          en: ['Little lights', 'The sun goes to bed. It is getting dark on the way home. Tap the four lanterns to light the path.',
            'Where did the sun go?', 'Who is awake at night? Hoo, hoo!', 'Is it getting dark or light?', 'How many lanterns shine?', 'Walk home on tiptoes, very quietly. Shh!'],
          tr: ['Küçük ışıklar', 'Güneş yatmaya gidiyor. Eve giden yol kararıyor. Dört fenere dokunup yolu aydınlatın.',
            'Güneş nereye gitti?', 'Geceleri kim uyanık? Hu huu!', 'Hava kararıyor mu, aydınlanıyor mu?', 'Kaç fener yanıyor?', 'Parmak uçlarınızda, sessizce eve yürüyün. Şşş!']
        },
        open: function (s) { s.shade(0.2); },
        actors: [
          { id: 'moon', pic: 'moon', at: [84, 30, 200], p: [80, 18, 250], light: true, with: { mood: 'happy' }, idle: 'float', sound: 'lullaby', move: 'nod' },
          { id: 'house', pic: 'house', at: [52, 58, 300], p: [50, 42, 380], with: { night: true }, sound: 'door', move: 'nod', tap: P.toggleOpen },
          { id: 'tree', pic: 'tree', at: [17, 82, 390], p: [18, 58, 440], with: { colours: ['#7fa678', '#3f6b56'] }, sound: 'whoosh', move: 'wiggle', bits: 'leaf' },
          { id: 'owl', pic: 'owl', on: 'tree', at: [18, 52, 130], p: [20, 40, 170], z: 83, sound: 'hello', move: 'bounce' },
          lantern(1, [33, 70, 100], [28, 70, 140]), lantern(2, [68, 72, 105], [72, 62, 140]), lantern(3, [28, 95, 125], [16, 89, 170]), lantern(4, [76, 97, 130], [82, 85, 170]),
          { id: 'pamuk', pic: 'pamuk', at: [45, 94, 260], p: [40, 88, 330], with: { shirt: true, scarf: true }, sound: 'giggle', move: 'jump' },
          { id: 'mama', pic: 'mama', at: [59, 92, 290], p: [62, 85, 360], sound: 'kiss', move: 'bounce', bits: 'heart' },
          firefly(1, [40, 34], [36, 24]), firefly(2, [91, 60], [84, 50]), firefly(3, [30, 22], [54, 14])
        ],
        finish: function (s) { s.play('lullaby'); s.get('owl').act('nod'); }
      },
      {
        place: 'bathroom', goal: 6,
        note: {
          en: ['Bubble bath', 'Splash! Pamuk is in the bath. Pop, pop, pop the six bubbles and count them. Then all clean and warm.',
            'Which toy floats on the water?', 'What do we wash first?', 'Are the bubbles big or small?', 'Where does the towel hang?', 'Blow pretend bubbles and pop them with a clap.'],
          tr: ['Köpüklü banyo', 'Şap! Pamuk banyoda. Altı baloncuğu pat pat patlatıp sayın. Sonra tertemiz ve sıcacık.',
            'Suyun üstünde hangi oyuncak yüzüyor?', 'Önce neremizi yıkarız?', 'Baloncuklar büyük mü, küçük mü?', 'Havlu nerede asılı?', 'Hayali baloncuklar üfleyip el çırparak patlatın.']
        },
        actors: [
          { id: 'towel', pic: 'towel', at: [91, 48, 180], p: [84, 27, 220], sound: 'whoosh', move: 'wiggle' },
          { id: 'mirror', pic: 'mirror', at: [10, 48, 200], p: [18, 27, 250], sound: 'twinkle', move: 'nod', bits: 'star' },
          { id: 'pamuk', pic: 'pamuk', on: 'tub', at: [50, 78, 340], p: [50, 68, 440], z: 50, sound: 'giggle', move: 'wiggle' },
          { id: 'foam', pic: 'foam', on: 'tub', at: [50, 71, 800], p: [50, 60, 800], z: 60, sound: 'bubbles', move: 'nod', bits: 'bubble', count: 8 },
          { id: 'tub', pic: 'tub', at: [50, 97, 900], p: [50, 76, 900], z: 70, sound: 'splash', move: 'nod', bits: 'raindrop' },
          { id: 'rubberDuck', pic: 'rubberDuck', on: 'tub', at: [33, 64, 150], p: [20, 55, 180], z: 59, idle: 'bob', sound: 'quack', move: 'jump' },
          { id: 'toyBoat', pic: 'toyBoat', on: 'tub', at: [69, 65, 160], p: [80, 56, 200], z: 59, idle: 'bob', sound: 'horn', move: 'swim' },
          bubble(1, [23, 34, 130], [18, 37, 170]), bubble(2, [35, 26, 100], [38, 24, 130]), bubble(3, [50, 24, 140], [56, 34, 170]), bubble(4, [63, 34, 110], [82, 40, 150]), bubble(5, [77, 30, 140], [54, 18, 130]), bubble(6, [82, 56, 100], [36, 42, 120]),
          { id: 'soap', pic: 'soap', at: [91, 95, 150], p: [80, 88, 200], sound: 'bubbles', move: 'jump', bits: 'bubble' },
          { id: 'teddy', pic: 'teddy', at: [9, 95, 200], p: [22, 92, 260], sound: 'hello', move: 'jump' }
        ],
        finish: P.cheer
      },
      {
        place: 'nightRoom', goal: 7,
        note: {
          en: ['Goodnight, Pamuk', 'What a day! Tap the five stars to light them. Pull up the blanket. Turn off the lamp. Goodnight, Pamuk. Goodnight, sunflower.',
            'What did Pamuk do today?', 'What did you like best?', 'Who do we say goodnight to?', 'Are your eyes getting sleepy?', 'Whisper goodnight to everything on the page: goodnight moon, goodnight teddy…'],
          tr: ['İyi geceler Pamuk', 'Ne gündü ama! Beş yıldıza dokunup yakın. Battaniyeyi örtün. Lambayı söndürün. İyi geceler Pamuk. İyi geceler ayçiçeği.',
            'Pamuk bugün neler yaptı?', 'En çok neyi sevdin?', 'Kime iyi geceler deriz?', 'Gözlerin uykulu mu?', 'Sayfadaki her şeye fısıldayarak iyi geceler deyin: iyi geceler ay, iyi geceler ayıcık…']
        },
        open: function (s) { s.shade(0.12); },
        actors: [
          { id: 'window', pic: 'window', at: [21, 58, 320], p: [27, 38, 370], with: { open: false }, sound: 'whoosh', move: 'nod' },
          { id: 'moon', pic: 'moon', at: [90, 32, 210], p: [82, 17, 260], light: true, idle: 'float', sound: 'lullaby', move: 'nod' },
          star(1, [38, 20, 110], [22, 12, 150]), star(2, [49, 32, 110], [44, 10, 150]), star(3, [60, 18, 110], [60, 20, 150]), star(4, [70, 34, 110], [64, 32, 150]), star(5, [78, 16, 110], [86, 36, 150]),
          { id: 'bed', pic: 'bed', at: [60, 88, 780], p: [50, 74, 860], z: 50, with: { blanket: false }, sound: 'boing', move: 'nod' },
          { id: 'pamuk', pic: 'pamukHead', on: 'bed', at: [46.5, 71.5, 220], p: [30, 63, 250], z: 51, idle: 'breathe', sound: 'giggle', move: 'nod' },
          { id: 'blanket', pic: 'blanket', on: 'bed', at: [60, 88, 780], p: [50, 74, 860], z: 52, with: { tucked: false }, sound: 'whoosh', move: 'nod', tap: function (s, me) {
            me.set({ tucked: true });
            s.step('blanket');
            asleep(s);
          } },
          { id: 'lamp', pic: 'lamp', at: [91, 86, 190], p: [88, 95, 230], light: true, with: { on: true }, sound: 'tick', move: 'nod', tap: function (s, me) {
            me.set({ on: !me.options.on });
            s.shade(me.options.on ? 0.12 : 0.5);
            s.step('lamp');
            asleep(s);
          } },
          { id: 'teddy', pic: 'teddy', at: [27, 94, 210], p: [64, 94, 240], sound: 'purr', move: 'nod', tap: function (s, me) { me.set({ mood: 'asleep' }); } },
          { id: 'sunflower', pic: 'plant', at: [9, 92, 220], p: [14, 95, 230], with: { stage: 6 }, sound: 'twinkle', move: 'wiggle' },
          { id: 'book', pic: 'book', at: [74, 98, 180], p: [38, 97, 200], sound: 'magic', move: 'pop' }
        ],
        finish: function (s) {
          asleep(s);
          s.get('teddy').set({ mood: 'asleep' });
          s.get('lamp').set({ on: false });
          s.shade(0.5);
          s.then('sleep');
          s.after(1200, function () { s.play('lullaby'); });
        }
      }
    ]
  });

  function asleep(s) {
    if (s.done.indexOf('blanket') >= 0 && s.done.indexOf('lamp') >= 0) s.get('pamuk').set({ mood: 'asleep' });
  }

  function guest(id, at, portrait, sound) {
    return { id: id, pic: id, on: 'rug', at: at, p: portrait, z: Math.min(at[1], portrait[1]) > 80 ? 95 : 70, sound: sound, move: 'jump', tap: function (s, me, taps) {
      if (taps > 1) return;
      var cake = s.get('cake');
      cake.set({ slices: cake.options.slices - 1 }).act('nod');
      me.set({ mood: 'eat' }).burst('heart', 5);
      s.step(id);
      s.then('thanks');
      s.after(700, function () { s.play('crunch'); });
      s.after(1700, function () { me.set({ mood: 'happy' }); });
    } };
  }

  function lantern(n, at, portrait) {
    return { id: 'lantern' + n, pic: 'lantern', name: 'lantern', at: at, p: portrait, light: true, sound: 'ding', move: 'pop', tap: function (s, me) {
      me.set({ lit: true });
      if (s.done.indexOf('lantern' + n) < 0) P.count(s, 'lantern' + n);
    } };
  }

  function firefly(n, at, portrait) {
    return { id: 'firefly' + n, pic: 'firefly', name: 'firefly', at: [at[0], at[1], 90], p: [portrait[0], portrait[1], 120], light: true, idle: 'float', sound: 'twinkle', move: 'fly' };
  }

  function bubble(n, at, portrait) {
    return { id: 'bubble' + n, pic: 'bubble', name: 'bubble', at: at, p: portrait, z: 90, idle: 'float', sound: 'pop', tap: function (s, me) {
      me.burst('bubble', 6, { size: 34 });
      me.hide();
      P.count(s, 'bubble' + n);
    } };
  }

  function star(n, at, portrait) {
    return { id: 'star' + n, pic: 'star', name: 'star', at: at, p: portrait, light: true, with: { lit: false }, idle: 'twinkle', sound: 'chime', move: 'pop', tap: function (s, me) {
      me.set({ lit: true });
      s.step('star' + n);
    } };
  }
})(globalThis.P);
