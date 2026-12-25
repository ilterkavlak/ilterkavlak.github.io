// What the narrator can say, in Turkish and English. Names Mahalle already has are read and played from there; the
// others are recorded by tools/record-names.sh into sounds/tr|en/<key>.m4a.
(function (P) {
  'use strict';

  var words = {
    pamuk: ['Pamuk!', 'Pamuk!'], mama: ['Anne!', 'Mummy!'], teddy: ['Oyuncak ayı!', 'Teddy bear!'], clock: ['Saat!', 'Clock!'], lamp: ['Lamba!', 'Lamp!'],
    blocks: ['Küpler!', 'Blocks!'], picture: ['Resim!', 'Picture!'], bed: ['Yatak!', 'Bed!'], table: ['Masa!', 'Table!'], rug: ['Piknik örtüsü!', 'Picnic rug!'], nest: ['Yuva!', 'Nest!'],
    sink: ['Su!', 'Water!'], soap: ['Sabun!', 'Soap!'], bubble: ['Baloncuk!', 'Bubble!'], toothbrush: ['Diş fırçası!', 'Toothbrush!'], towel: ['Havlu!', 'Towel!'],
    mirror: ['Ayna!', 'Mirror!'], rubberDuck: ['Lastik ördek!', 'Rubber duck!'], mud: ['Çamur!', 'Mud!'],
    wardrobe: ['Dolap!', 'Wardrobe!'], hat: ['Sarı şapka!', 'Yellow hat!'], scarf: ['Turuncu atkı!', 'Orange scarf!'], shirt: ['Mavi kazak!', 'Blue jumper!'], boots: ['Kırmızı çizmeler!', 'Red boots!'],
    apple: ['Elma!', 'Apple!'], banana: ['Muz!', 'Banana!'], carrot: ['Havuç!', 'Carrot!'], milk: ['Süt!', 'Milk!'], strawberry: ['Çilek!', 'Strawberry!'],
    gift: ['Hediye!', 'A present!'], seed: ['Tohum!', 'Seed!'], snail: ['Salyangoz!', 'Snail!'], bird: ['Kuş!', 'Bird!'],
    shovel: ['Kürek!', 'Shovel!'], hole: ['Kaz, kaz, kaz!', 'Dig, dig, dig!'], wateringCan: ['Sulama kabı!', 'Watering can!'], worm: ['Solucan!', 'Worm!'], ladybug: ['Uğur böceği!', 'Ladybird!'],
    mole: ['Köstebek!', 'Mole!'], roots: ['Kökler!', 'Roots!'], stone: ['Taş!', 'Stone!'], sprout: ['Filiz!', 'Sprout!'], sunflower: ['Ayçiçeği!', 'Sunflower!'], bush: ['Çalı!', 'Bush!'],
    red: ['Kırmızı!', 'Red!'], yellow: ['Sarı!', 'Yellow!'], blue: ['Mavi!', 'Blue!'], purple: ['Mor!', 'Purple!'], orange: ['Turuncu!', 'Orange!'], green: ['Yeşil!', 'Green!'],
    caterpillar: ['Tırtıl!', 'Caterpillar!'], leaf: ['Yaprak!', 'Leaf!'], cocoon: ['Koza!', 'Cocoon!'],
    barn: ['Ahır!', 'Barn!'], hay: ['Saman!', 'Hay!'], grain: ['Yem!', 'Grain!'], bone: ['Kemik!', 'Bone!'], peekaboo: ['Ce-ee!', 'Peekaboo!'],
    egg: ['Yumurta!', 'Egg!'], chick: ['Civciv!', 'Chick!'], duckling: ['Ördek yavrusu!', 'Duckling!'], lilypad: ['Nilüfer!', 'Lily pad!'], reeds: ['Sazlar!', 'Reeds!'],
    basket: ['Sepet!', 'Basket!'], bigApple: ['Büyük elma!', 'Big apple!'], smallApple: ['Küçük elma!', 'Small apple!'], fence: ['Çit!', 'Fence!'],
    darkCloud: ['Yağmur bulutu!', 'Rain cloud!'], wind: ['Rüzgâr!', 'Wind!'], umbrella: ['Şemsiye!', 'Umbrella!'], puddle: ['Şap şup!', 'Splish splash!'],
    mushroom: ['Mantar!', 'Mushroom!'], log: ['Kütük!', 'Log!'], sad: ['Üzgün.', 'Sad.'], happy: ['Mutlu!', 'Happy!'], mouse: ['Fare!', 'Mouse!'], hedgehog: ['Kirpi!', 'Hedgehog!'],
    cake: ['Pasta!', 'Cake!'], thanks: ['Teşekkürler!', 'Thank you!'], owl: ['Baykuş!', 'Owl!'], lantern: ['Fener!', 'Lantern!'], firefly: ['Ateş böceği!', 'Firefly!'],
    tub: ['Küvet!', 'Bathtub!'], toyBoat: ['Oyuncak gemi!', 'Toy boat!'], foam: ['Köpük!', 'Foam!'], blanket: ['Battaniye!', 'Blanket!'], sleep: ['İyi uykular!', 'Sleep tight!'],
    n1: ['Bir!', 'One!'], n2: ['İki!', 'Two!'], n3: ['Üç!', 'Three!'], n4: ['Dört!', 'Four!'], n5: ['Beş!', 'Five!'], n6: ['Altı!', 'Six!'],
    hug: ['Kocaman kucak!', 'A big hug!'], goodMorning: ['Günaydın!', 'Good morning!']
  };

  /** `{ key, tr, en, base }`: what is said, and the folder its clips are in. */
  function nameOf(id) {
    if (words[id]) return { key: id, tr: words[id][0], en: words[id][1], base: 'sounds/' };
    var name = globalThis.M.ThingKind.name(id === 'hen' ? 'chicken' : id);
    return { key: name.key, tr: name.tr, en: name.en, base: '../mahalle/sounds/' };
  }

  P.words = words;
  P.nameOf = nameOf;
  P.label = function (id) { return nameOf(id).en.replace(/[!.]/g, ''); };
})(globalThis.P = globalThis.P || {});
