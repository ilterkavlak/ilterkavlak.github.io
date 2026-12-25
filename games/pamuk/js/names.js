// What a tap can be heard to say: the thing's real sound, where it has one, and its name in Turkish or English. The names
// are recorded by tools/record-names.sh into sounds/tr|en/<key>.m4a. The real sounds are in sounds/real/<key>.m4a;
// sounds/credits.html says whose they are.
(function (P) {
  'use strict';

  var words = {
    pamuk: ['Pamuk!', 'Pamuk!'], mama: ['Anne!', 'Mummy!'], teddy: ['Oyuncak ayı!', 'Teddy bear!'], clock: ['Saat!', 'Clock!'], lamp: ['Lamba!', 'Lamp!'],
    picture: ['Resim!', 'Picture!'], bed: ['Yatak!', 'Bed!'], blanket: ['Battaniye!', 'Blanket!'], rug: ['Örtü!', 'Rug!'], nest: ['Yuva!', 'Nest!'],
    hat: ['Şapka!', 'Hat!'], boots: ['Çizmeler!', 'Boots!'], gift: ['Kutu!', 'Box!'], seed: ['Tohum!', 'Seed!'], sprout: ['Bitki!', 'Plant!'], sunflower: ['Ayçiçeği!', 'Sunflower!'],
    shovel: ['Kürek!', 'Shovel!'], hole: ['Çukur!', 'Hole!'], soil: ['Toprak!', 'Soil!'], wateringCan: ['Sulama kabı!', 'Watering can!'], fence: ['Çit!', 'Fence!'],
    worm: ['Solucan!', 'Worm!'], ladybug: ['Uğur böceği!', 'Ladybird!'], mole: ['Köstebek!', 'Mole!'], snail: ['Salyangoz!', 'Snail!'], bird: ['Kuş!', 'Bird!'],
    mouse: ['Fare!', 'Mouse!'], hedgehog: ['Kirpi!', 'Hedgehog!'], owl: ['Baykuş!', 'Owl!'], egg: ['Yumurta!', 'Egg!'], chick: ['Civciv!', 'Chick!'], duckling: ['Yavru ördek!', 'Duckling!'],
    barn: ['Ahır!', 'Barn!'], hay: ['Saman!', 'Hay!'], grain: ['Yem!', 'Grain!'], bush: ['Çalı!', 'Bush!'], reeds: ['Sazlar!', 'Reeds!'], ribbon: ['Kurdele!', 'Ribbon!'],
    darkCloud: ['Yağmur bulutu!', 'Rain cloud!'], puddle: ['Su birikintisi!', 'Puddle!'], mushroom: ['Mantar!', 'Mushroom!'], carrot: ['Havuç!', 'Carrot!'], lantern: ['Fener!', 'Lantern!'],
    tub: ['Küvet!', 'Bathtub!'], foam: ['Köpük!', 'Foam!'], bubble: ['Baloncuk!', 'Bubble!'], towel: ['Havlu!', 'Towel!'], mirror: ['Ayna!', 'Mirror!'], rubberDuck: ['Lastik ördek!', 'Rubber duck!'],
    red: ['Kırmızı!', 'Red!'], orange: ['Turuncu!', 'Orange!'], yellow: ['Sarı!', 'Yellow!'], green: ['Yeşil!', 'Green!'], blue: ['Mavi!', 'Blue!'], purple: ['Mor!', 'Purple!'],
    n1: ['Bir!', 'One!'], n2: ['İki!', 'Two!'], n3: ['Üç!', 'Three!'], n4: ['Dört!', 'Four!'],
    window: ['Pencere!', 'Window!'], sun: ['Güneş!', 'Sun!'], moon: ['Ay!', 'Moon!'], star: ['Yıldız!', 'Star!'], cloud: ['Bulut!', 'Cloud!'], rainbow: ['Gökkuşağı!', 'Rainbow!'],
    wheelbarrow: ['El arabası!', 'Wheelbarrow!'], tree: ['Ağaç!', 'Tree!'], house: ['Ev!', 'House!'], book: ['Kitap!', 'Book!'], butterfly: ['Kelebek!', 'Butterfly!'], bee: ['Arı!', 'Bee!'],
    cow: ['İnek!', 'Cow!'], dog: ['Köpek!', 'Dog!'], cat: ['Kedi!', 'Cat!'], hen: ['Tavuk!', 'Hen!'], duck: ['Ördek!', 'Duck!'], frog: ['Kurbağa!', 'Frog!'], fish: ['Balık!', 'Fish!']
  };

  /** Only what makes a sound in real life has one: name → recording. */
  var sounds = { cow: 'cow', dog: 'dog', cat: 'cat', hen: 'hen', duck: 'duck', frog: 'frog', owl: 'owl', bee: 'bee', bird: 'bird', wateringCan: 'pour' };

  P.words = words;
  P.sounds = sounds;
  P.soundOf = function (actor) { return sounds[actor.name] || null; };
  /** The language of the text and the names: 'tr' or 'en'. */
  P.language = 'en';
  P.label = function (id) { return words[id][P.language === 'tr' ? 0 : 1].replace('!', ''); };
})(globalThis.P = globalThis.P || {});
