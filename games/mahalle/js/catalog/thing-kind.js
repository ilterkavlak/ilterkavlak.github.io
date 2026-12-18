// ThingKind.swift, and the bilingual Name it speaks (Swift's `Name` lives in Speaker.swift; it is defined here
// because the catalog loads before the audio group).
(function (M) {
  'use strict';

  /** The bilingual name of a thing, as it is spoken when tapped. `key` names its recorded clips. */
  function Name(tr, en, key) {
    if (!(this instanceof Name)) return new Name(tr, en, key);
    this.tr = tr;
    this.en = en;
    this.key = key != null ? key : null;
  }
  M.Name = Name;

  var names = {
    sun: ["Güneş", "Sun"],
    moon: ["Ay", "Moon"],
    star: ["Yıldız", "Star"],
    cloud: ["Bulut", "Cloud"],
    rainbow: ["Gökkuşağı", "Rainbow"],
    plane: ["Uçak", "Plane"],
    helicopter: ["Helikopter", "Helicopter"],
    hotAirBalloon: ["Sıcak hava balonu", "Hot air balloon"],
    kite: ["Uçurtma", "Kite"],
    birds: ["Kuşlar", "Birds"],
    seagull: ["Martı", "Seagull"],
    rocket: ["Roket", "Rocket"],
    sea: ["Deniz", "Sea"],
    lighthouse: ["Deniz feneri", "Lighthouse"],
    containerShip: ["Konteyner gemisi", "Container ship"],
    ferry: ["Vapur", "Ferry"],
    tugboat: ["Römorkör", "Tugboat"],
    sailboat: ["Yelkenli", "Sailboat"],
    motorboat: ["Sürat teknesi", "Motorboat"],
    rowingBoat: ["Sandal", "Rowing boat"],
    whale: ["Balina", "Whale"],
    dolphin: ["Yunus", "Dolphin"],
    fish: ["Balık", "Fish"],
    buoy: ["Şamandıra", "Buoy"],
    pier: ["İskele", "Pier"],
    crab: ["Yengeç", "Crab"],
    sandcastle: ["Kumdan kale", "Sandcastle"],
    parasol: ["Şemsiye", "Beach umbrella"],
    beachBall: ["Deniz topu", "Beach ball"],
    lifeguardTower: ["Cankurtaran kulesi", "Lifeguard tower"],
    beachHut: ["Plaj kabini", "Beach hut"],
    shell: ["Deniz kabuğu", "Seashell"],
    iceCreamCart: ["Dondurma arabası", "Ice cream cart"],
    simitCart: ["Simit arabası", "Simit cart"],
    bench: ["Bank", "Bench"],
    streetLamp: ["Sokak lambası", "Street lamp"],
    pram: ["Bebek arabası", "Pram"],
    house: ["Ev", "House"],
    window: ["Pencere", "Window"],
    windmill: ["Yel değirmeni", "Windmill"],
    sheep: ["Koyun", "Sheep"],
    cat: ["Kedi", "Cat"],
    dog: ["Köpek", "Dog"],
    clockTower: ["Saat kulesi", "Clock tower"],
    tree: ["Ağaç", "Tree"],
    flowers: ["Çiçekler", "Flowers"],
    tractor: ["Traktör", "Tractor"],
    cow: ["İnek", "Cow"],
    chicken: ["Tavuk", "Chicken"],
    bakery: ["Fırın", "Bakery"],
    cafe: ["Kafe", "Café"],
    greengrocer: ["Manav", "Greengrocer"],
    florist: ["Çiçekçi", "Florist"],
    pharmacy: ["Eczane", "Pharmacy"],
    school: ["Okul", "School"],
    library: ["Kütüphane", "Library"],
    fireStation: ["İtfaiye", "Fire station"],
    policeStation: ["Polis merkezi", "Police station"],
    hospital: ["Hastane", "Hospital"],
    postOffice: ["Postane", "Post office"],
    mailbox: ["Posta kutusu", "Mailbox"],
    fountain: ["Çeşme", "Fountain"],
    bread: ["Ekmek", "Bread"],
    fruit: ["Meyve", "Fruit"],
    book: ["Kitap", "Book"],
    letter: ["Mektup", "Letter"],
    pond: ["Gölet", "Pond"],
    duck: ["Ördek", "Duck"],
    swan: ["Kuğu", "Swan"],
    frog: ["Kurbağa", "Frog"],
    slide: ["Kaydırak", "Slide"],
    swing: ["Salıncak", "Swing"],
    seesaw: ["Tahterevalli", "Seesaw"],
    sandbox: ["Kum havuzu", "Sandbox"],
    merryGoRound: ["Atlıkarınca", "Merry-go-round"],
    balloons: ["Balonlar", "Balloons"],
    ball: ["Top", "Ball"],
    butterfly: ["Kelebek", "Butterfly"],
    bee: ["Arı", "Bee"],
    picnic: ["Piknik", "Picnic"],
    trafficLight: ["Trafik ışığı", "Traffic light"],
    busStop: ["Otobüs durağı", "Bus stop"],
    garage: ["Oto tamirci", "Garage"],
    carWash: ["Oto yıkama", "Car wash"],
    chargingStation: ["Şarj istasyonu", "Charging station"],
    iceCreamVan: ["Dondurmacı", "Ice cream van"],
    car: ["Araba", "Car"],
    taxi: ["Taksi", "Taxi"],
    bus: ["Otobüs", "Bus"],
    motorcycle: ["Motosiklet", "Motorcycle"],
    scooter: ["Skuter", "Scooter"],
    garbageTruck: ["Çöp kamyonu", "Garbage truck"],
    fireTruck: ["İtfaiye aracı", "Fire truck"],
    ambulance: ["Ambulans", "Ambulance"],
    policeCar: ["Polis arabası", "Police car"],
    bicycle: ["Bisiklet", "Bicycle"],
    trashBin: ["Çöp kutusu", "Trash bin"],
    apartment: ["Apartman", "Apartment building"],
    train: ["Tren", "Train"],
    trainStation: ["Tren istasyonu", "Train station"],
    tunnel: ["Tünel", "Tunnel"],
    crane: ["Vinç", "Crane"],
    excavator: ["Kepçe", "Excavator"],
    dumpTruck: ["Damperli kamyon", "Dump truck"],
    cementMixer: ["Beton mikseri", "Cement mixer"],
    bulldozer: ["Buldozer", "Bulldozer"],
    scissorLift: ["Makaslı platform", "Scissor lift"],
    forklift: ["Forklift", "Forklift"],
    wheelbarrow: ["El arabası", "Wheelbarrow"],
    trafficCone: ["Trafik konisi", "Traffic cone"],
    building: ["Bina", "Building"],
    siteCabin: ["Şantiye kulübesi", "Site cabin"]
  };
  var cache = {};

  /** Every kind of tappable thing in the town. The names are what the town says when it is tapped. */
  M.ThingKind = {
    allCases: [
      // Sky
      'sun', 'moon', 'star', 'cloud', 'rainbow', 'plane', 'helicopter', 'hotAirBalloon', 'kite', 'birds', 'seagull',
      'rocket',
      // Sea and beach
      'sea', 'lighthouse', 'containerShip', 'ferry', 'tugboat', 'sailboat', 'motorboat', 'rowingBoat', 'whale',
      'dolphin', 'fish', 'buoy', 'pier',
      'crab', 'sandcastle', 'parasol', 'beachBall', 'lifeguardTower', 'shell', 'beachHut',
      // Promenade
      'iceCreamCart', 'simitCart', 'bench', 'streetLamp', 'pram',
      // Hill town
      'house', 'window', 'windmill', 'sheep', 'cat', 'dog', 'clockTower', 'tree', 'flowers', 'tractor', 'cow',
      'chicken',
      // Shops and services
      'bakery', 'cafe', 'greengrocer', 'florist', 'pharmacy', 'school', 'library', 'fireStation', 'policeStation',
      'hospital', 'postOffice', 'mailbox', 'fountain',
      // Goods that pop out of the shops and lie about
      'bread', 'fruit', 'book', 'letter',
      // Park
      'pond', 'duck', 'swan', 'frog', 'slide', 'swing', 'seesaw', 'sandbox', 'merryGoRound', 'balloons', 'ball',
      'butterfly', 'bee', 'picnic',
      // City block
      'trafficLight', 'busStop', 'garage', 'carWash', 'chargingStation', 'iceCreamVan', 'car', 'taxi', 'bus',
      'motorcycle', 'scooter', 'garbageTruck', 'fireTruck', 'ambulance', 'policeCar', 'bicycle', 'trashBin',
      'apartment',
      // Train
      'train', 'trainStation', 'tunnel',
      // Construction site
      'crane', 'excavator', 'dumpTruck', 'cementMixer', 'bulldozer', 'scissorLift', 'forklift', 'wheelbarrow',
      'trafficCone', 'building', 'siteCabin'
    ],

    /** `kind.name`: the same object every time for a kind; its clips are keyed by the kind. */
    name: function (kind) {
      var cached = cache[kind];
      if (cached) return cached;
      var pair = names[kind];
      if (!pair) throw new Error('Mahalle: no ThingKind ' + kind);
      return (cache[kind] = new Name(pair[0], pair[1], kind));
    }
  };
})(globalThis.M);
