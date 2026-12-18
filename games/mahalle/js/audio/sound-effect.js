// Every sound the town makes, synthesized in layers on Synth (no audio files). Each play varies a little,
// like the real thing. Effects are strings: M.SoundEffect.play('bark', synth).
(function (M) {
  'use strict';

  var allCases = [
    'horn', 'engine', 'vroom', 'rotor', 'whoosh', 'up', 'down', 'clunk', 'sunrise', 'lullaby', 'twinkle', 'chirp',
    'burner', 'rain', 'bell', 'splash', 'bloop', 'whale', 'clicks', 'boing', 'ding', 'siren', 'ambulance',
    'whistle', 'trainWhistle', 'chugga', 'bark', 'meow', 'baa', 'quack', 'ribbit', 'tweet', 'gull', 'pop', 'jingle',
    'chime', 'bubbles', 'spray', 'hammer', 'beep', 'kiss', 'hello', 'giggle', 'rocket', 'honkHonk', 'bicycleBell',
    'tick', 'crunch', 'magic', 'door', 'moo', 'cluck', 'purr', 'heartbeat', 'clap'
  ];

  var warned = {};

  function play(effect, synth) {
    var s = synth;
    switch (effect) {
      case 'bark': return M.AnimalSounds.bark(s);
      case 'meow': return M.AnimalSounds.meow(s);
      case 'baa': return M.AnimalSounds.baa(s);
      case 'quack': return M.AnimalSounds.quack(s);
      case 'ribbit': return M.AnimalSounds.ribbit(s);
      case 'tweet': return M.AnimalSounds.tweet(s);
      case 'chirp': return M.AnimalSounds.chirp(s);
      case 'gull': return M.AnimalSounds.gull(s);
      case 'whale': return M.AnimalSounds.whale(s);
      case 'clicks': return M.AnimalSounds.clicks(s);
      case 'moo': return M.AnimalSounds.moo(s);
      case 'cluck': return M.AnimalSounds.cluck(s);
      case 'purr': return M.AnimalSounds.purr(s);

      case 'horn': return M.VehicleSounds.horn(s, [0, 0.26]);
      case 'honkHonk': return M.VehicleSounds.horn(s, [0, 0.2], { pitch: 1.12 });
      case 'engine': return M.VehicleSounds.engine(s);
      case 'vroom': return M.VehicleSounds.vroom(s);
      case 'rotor': return M.VehicleSounds.rotor(s);
      case 'whoosh': return M.VehicleSounds.whoosh(s);
      case 'siren': return M.VehicleSounds.wail(s, 4);
      case 'ambulance': return M.VehicleSounds.twoTone(s, 3);
      case 'trainWhistle': return M.VehicleSounds.trainWhistle(s);
      case 'chugga': return M.VehicleSounds.chugga(s);
      case 'rocket': return M.VehicleSounds.rocket(s);
      case 'bicycleBell': return M.VehicleSounds.bicycleBell(s);
      case 'burner': return M.VehicleSounds.burner(s);
      case 'whistle': return M.VehicleSounds.whistle(s);

      case 'splash': return M.WaterSounds.splash(s);
      case 'bloop': return M.WaterSounds.bloop(s);
      case 'bubbles': return M.WaterSounds.bubbles(s);
      case 'spray': return M.WaterSounds.spray(s, 3);
      case 'rain': return M.WaterSounds.rain(s);

      case 'up': return M.TuneSounds.scale(s, [262, 294, 330, 392]);
      case 'down': return M.TuneSounds.scale(s, [392, 330, 294, 262]);
      case 'sunrise': return M.TuneSounds.sunrise(s);
      case 'lullaby': return M.TuneSounds.lullaby(s);
      case 'twinkle': return M.TuneSounds.twinkle(s);
      case 'bell': return M.TuneSounds.bell(s);
      case 'ding': return M.TuneSounds.ding(s);
      case 'jingle': return M.TuneSounds.jingle(s);
      case 'chime': return M.TuneSounds.chime(s);
      case 'magic': return M.TuneSounds.magic(s);
      case 'boing': return M.TuneSounds.boing(s);

      case 'clunk': return M.ThingSounds.clunk(s);
      case 'pop': return M.ThingSounds.pop(s);
      case 'hammer': return M.ThingSounds.hammer(s);
      case 'beep': return M.ThingSounds.beep(s);
      case 'tick': return M.ThingSounds.tick(s);
      case 'crunch': return M.ThingSounds.crunch(s);
      case 'door': return M.ThingSounds.door(s);
      case 'clap': return M.ThingSounds.clap(s);

      case 'kiss': return M.PeopleSounds.kiss(s);
      case 'hello': return M.PeopleSounds.hello(s);
      case 'giggle': return M.PeopleSounds.giggle(s);
      case 'heartbeat': return M.PeopleSounds.heartbeat(s);
      default:
        if (!warned[effect]) {
          warned[effect] = true;
          console.warn('Mahalle: no sound effect named ' + effect);
        }
    }
  }

  M.SoundEffect = { allCases: allCases, play: play };
})(globalThis.M);
