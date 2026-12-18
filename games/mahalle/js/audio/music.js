// Original background music, sequenced on the fly: sunny 80s synth-pop by day (drum machine, synth bass,
// detuned pads, a gated arpeggio and a lead singing generated phrases), and slow warm pads with soft keys at
// night. Sections and chord progressions are picked from a seeded generator, so it never loops audibly.
// App-level only: the simulation never touches it.
(function (M) {
  'use strict';

  /** `Music(synth:seed:)` → `new M.Music(synth, {seed})`. */
  function Music(synth, options) {
    var o = options || {};
    var seed = o.seed != null ? o.seed : Math.floor(Math.random() * 4294967295) + 1;
    this._isPlaying = false;
    /** Switches to the night style at the next bar. */
    this.isNight = false;
    this.synth = synth;
    /** The music's own generator, never the simulation's. */
    this.random = new M.SeededRandom(seed);
    /** Semitones above C of the current song's key. */
    this.key = 0;
    this.plan = [];
    this.section = new Section('intro', 4, [0, 4, 5, 3]);
    this.bar = 0;
    this.nightStyle = false;
    this.nextBarTime = 0;
    this.chorusMelody = [];
  }

  Music.dayTempo = 100.0;
  Music.nightTempo = 72.0;
  /** How far ahead notes are scheduled, in bars. */
  Music.lookahead = 2.0;

  // MARK: Form

  /** Parts: 'intro', 'verse', 'chorus', 'breakdown', 'nightA', 'nightB'. */
  function Section(part, bars, progression) {
    this.part = part;
    this.bars = bars;
    /** Scale degrees (0 = I) of the chords, one per bar, repeating. */
    this.progression = progression;
  }

  /** Position and length in sixteenths of the bar; degree counted from the tonic, across octaves. */
  function Note(position, length, degree) {
    this.position = position;
    this.length = length;
    this.degree = degree;
  }

  Music.Section = Section;
  Music.Note = Note;

  Music.dayProgressions = [
    [0, 4, 5, 3], [5, 3, 0, 4], [0, 2, 3, 4], [3, 0, 4, 5], [0, 5, 1, 4], [1, 3, 0, 4], [3, 4, 2, 5], [0, 3, 5, 4]
  ];
  Music.nightProgressions = [[0, 5, 3, 4], [3, 2, 1, 4], [0, 2, 3, 3], [5, 1, 3, 0], [0, 3, 0, 4]];

  Music.scale = [0, 2, 4, 5, 7, 9, 11];

  /** Rhythms as [position, length] in sixteenths. */
  Music.rhythms = [
    [[0, 2], [2, 2], [4, 4], [10, 2], [12, 4]], [[0, 3], [3, 3], [6, 2], [8, 4], [14, 2]],
    [[2, 2], [4, 2], [6, 2], [8, 6], [14, 2]], [[0, 4], [4, 2], [6, 2], [8, 2], [10, 2], [12, 4]],
    [[0, 2], [2, 4], [6, 2], [8, 4], [12, 2], [14, 2]]
  ];

  Music.endings = [
    [[0, 6], [6, 2], [8, 8]], [[0, 4], [4, 4], [8, 8]], [[0, 2], [2, 2], [4, 12]]
  ];

  Music.prototype = {
    get isPlaying() { return this._isPlaying; },

    start: function () {
      if (this._isPlaying) return;
      this._isPlaying = true;
      this.nightStyle = this.isNight;
      this.newSong();
      this.nextBarTime = this.synth.time + 0.15;
    },

    stop: function () {
      if (!this._isPlaying) return;
      this._isPlaying = false;
      this.synth.cancel('music');
    },

    /** Keeps about two bars scheduled ahead. Call it a few times a second. */
    tick: function () {
      if (!this._isPlaying) return;
      var now = this.synth.time;
      if (this.nextBarTime < now + 0.05) this.nextBarTime = now + 0.1;
      while (this.nextBarTime < now + Music.lookahead * this.barLength + 0.3) {
        if (this.isNight !== this.nightStyle) {
          this.nightStyle = this.isNight;
          this.newSong();
        }
        this.playBar(this.nextBarTime);
        this.nextBarTime += this.barLength;
        this.advance();
      }
    },

    get beat() { return 60 / (this.nightStyle ? Music.nightTempo : Music.dayTempo); },
    get barLength() { return this.beat * 4; },

    newSong: function () {
      var random = this.random;
      this.key = random.pick([0, 2, 3, 5, 7, 8, 10]);
      this.bar = 0;
      if (this.nightStyle) {
        var a = random.pick(Music.nightProgressions);
        var b = random.pick(Music.nightProgressions);
        this.plan = [
          new Section('nightA', 8, a), new Section('nightB', 8, b),
          new Section('nightA', 8, a), new Section('nightB', 8, b)
        ];
      } else {
        var verse = random.pick(Music.dayProgressions);
        var chorus = random.pick(Music.dayProgressions);
        if (chorus === verse) chorus = random.pick(Music.dayProgressions);
        this.chorusMelody = this.makeMelody(chorus);
        this.plan = [
          new Section('intro', 4, verse), new Section('verse', 8, verse),
          new Section('chorus', 8, chorus),
          new Section('verse', 8, verse),
          new Section('chorus', 8, chorus),
          new Section('breakdown', 4, chorus),
          new Section('chorus', 8, chorus)
        ];
      }
      this.section = this.plan.shift();
    },

    advance: function () {
      this.bar += 1;
      if (this.bar < this.section.bars) return;
      this.bar = 0;
      if (this.plan.length === 0) {
        this.newSong();
      } else {
        this.section = this.plan.shift();
      }
    },

    playBar: function (time) {
      var section = this.section, bar = this.bar, beat = this.beat;
      var chord = section.progression[bar % section.progression.length];
      var lastBar = bar === section.bars - 1;
      switch (section.part) {
        case 'intro':
          this.pad(chord, time, 0.6);
          this.arpeggio(chord, time, 'eighths', 0.6);
          if (bar >= 2) this.hats(time, 'eighths', 0.6);
          if (lastBar) { this.fill(time); } else { this.bass(chord, time, 'held'); }
          break;
        case 'verse':
          this.pad(chord, time, 0.8);
          this.arpeggio(chord, time, 'eighths', 0.8);
          this.bass(chord, time, 'octaves');
          this.drums(time, 'verse', lastBar ? 'fill' : 'onward');
          break;
        case 'chorus':
          this.pad(chord, time, 1);
          this.arpeggio(chord, time, 'sixteenths', 0.8);
          this.bass(chord, time, 'driving', { next: section.progression[(bar + 1) % section.progression.length] });
          this.drums(time, 'chorus', lastBar ? 'fill' : 'onward');
          if (this.chorusMelody.length) this.lead(this.chorusMelody[bar % this.chorusMelody.length], time);
          if (bar % 2 === 0) this.sparkle(chord, time);
          break;
        case 'breakdown':
          this.pad(chord, time, 0.5);
          this.arpeggio(chord, time, 'sixteenths', 0.5);
          this.hats(time, 'eighths', 0.4);
          this.clap(time + beat * 3);
          if (lastBar) this.fill(time);
          break;
        case 'nightA':
        case 'nightB':
          this.nightPad(chord, time);
          this.nightBass(chord, time);
          this.keys(chord, time);
          if (section.part === 'nightB') this.nightTune(time);
          break;
      }
    },

    // MARK: Generators

    /** The MIDI note of a scale degree (degree 0 is the tonic in the octave starting at `base`). `midi(degree:base:)`. */
    midi: function (degree, base) {
      var octave = Math.floor(degree / 7);
      var step = degree - octave * 7;
      return base + this.key + octave * 12 + Music.scale[step];
    },

    /** `pitch` moved by octaves into [low, low + 12), keeping its pitch class. */
    place: function (pitch, low) {
      return low + ((pitch - low) % 12 + 12) % 12;
    },

    /** The chord on scale degree `root`, as pitch classes placed in [low, low + 12); shape 'triad' or 'seventh' (default). */
    chordNotes: function (root, low, shape) {
      var tones = (shape || 'seventh') === 'seventh' ? [0, 2, 4, 6] : [0, 2, 4];
      var self = this;
      return tones.map(function (t) { return self.place(self.midi(root + t, 0), low); }).sort(function (a, b) { return a - b; });
    },

    /**
     * An eight-bar chorus melody: a two-bar idea, a variation on its rhythm, the idea again, and an ending
     * that comes home to the tonic. Each bar climbs ('rising') or falls ('falling'); strong beats land on chord
     * tones, the rest moves by step in the major pentatonic.
     */
    makeMelody: function (progression) {
      var random = this.random;
      var idea = [random.pick(Music.rhythms), random.pick(Music.rhythms)];
      var ending = [random.pick(Music.rhythms), random.pick(Music.endings)];
      var lower = 4, upper = 12;
      var range = [];
      for (var d = lower; d <= upper; d++) range.push(d);
      var last = random.pick([7, 8, 9]);
      function phrase(bar, rhythm, contour, cadence) {
        var root = progression[bar % progression.length];
        var direction = contour === 'rising' ? 1 : -1;
        return rhythm.map(function (slot, index) {
          var position = slot[0], length = slot[1];
          if (last >= upper - 1) direction = -1;
          if (last <= lower + 1) direction = 1;
          var degree;
          if (cadence === 'home' && index === rhythm.length - 1) {
            degree = Math.abs(last - 7) <= Math.abs(last - 9) ? 7 : 9;
          } else if (position % 8 === 0 || length >= 6) {
            var tones = range.filter(function (t) { return [0, 2, 4].indexOf(((t - root) % 7 + 7) % 7) >= 0; });
            var ahead = tones.filter(function (t) { return direction > 0 ? t > last : t < last; });
            var pool = ahead.length ? ahead : tones;
            degree = 7;
            for (var i = 0; i < pool.length; i++) {
              if (i === 0 || Math.abs(pool[i] - last) < Math.abs(degree - last)) degree = pool[i];
            }
          } else {
            var step = random.chance(0.2) ? -direction : direction * random.pick([1, 1, 2]);
            degree = last + step;
            if ([3, 6].indexOf((degree % 7 + 7) % 7) >= 0) degree += step > 0 ? 1 : -1;
            degree = Math.min(upper, Math.max(lower, degree));
          }
          last = degree;
          return new Note(position, length, degree);
        });
      }
      var a1 = phrase(0, idea[0], 'rising');
      var a2 = phrase(1, idea[1], 'falling');
      var b1 = phrase(2, idea[0], 'rising');
      var b2 = phrase(3, idea[1], 'falling');
      var c1 = phrase(6, ending[0], 'rising');
      var c2 = phrase(7, ending[1], 'falling', 'home');
      return [a1, a2, b1, b2, a1, a2, c1, c2];
    }
  };

  M.Music = Music;
})(globalThis.M);
