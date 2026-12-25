// The cover, turning pages, sound, and the storyteller's note. The book always opens on the cover, so a tap comes
// before the first page: browsers, iOS above all, let a page make sound only after one.
(function (P) {
  'use strict';

  /** Settings kept in the browser where it allows that, and in memory where it does not. */
  function Memory(win) {
    var storage = null, values = {};
    try { storage = win.localStorage; } catch (e) {}
    return {
      get: function (name, fallback) {
        if (name in values) return values[name];
        try { return JSON.parse(storage.getItem('pamuk.' + name)) || fallback; } catch (e) { return fallback; }
      },
      set: function (name, value) {
        values[name] = value;
        try { storage.setItem('pamuk.' + name, JSON.stringify(value)); } catch (e) {}
      }
    };
  }

  /** Effects and spoken names. Neither runs while the sound is off or the page is hidden. */
  function Sound(doc, memory) {
    var M = globalThis.M, synth = M.Synth.live(), speaker = new M.Speaker({ mode: 'off' });
    var self = {
      get isOn() { return memory.get('sound', 'on') === 'on'; },
      set isOn(on) { memory.set('sound', on ? 'on' : 'off'); self.apply(); },
      get language() {
        var mode = memory.get('language', 'turkishThenEnglish');
        return M.LanguageMode.allCases.indexOf(mode) < 0 ? 'turkishThenEnglish' : mode;
      },
      set language(mode) { memory.set('language', mode); self.apply(); },

      play: function (effect) { M.SoundEffect.play(effect, synth); },
      /** Says a name now, instead of anything being said. */
      say: function (id) { speak('say', id); },
      /** Says a name after the one being said. */
      then: function (id) { speak('add', id); },

      apply: function () {
        var active = self.isOn && !doc.hidden;
        speaker.mode = active ? self.language : 'off';
        synth.isMuted = !active;
        if (!active) synth.suspend();
      },
      /** From a finished tap, click or key: starts the audio, or resumes it after iOS stopped it. */
      wake: function () {
        if (!self.isOn || doc.hidden) return;
        speaker.unlock();
        try { synth.start(); } catch (e) { synth = M.Synth.silent(); }
      },
      /** Drops everything still sounding or waiting, for a turned page. */
      hush: function () {
        speaker.stop();
        synth.isMuted = true;
        self.apply();
      },
      /** Also stops the audio itself, which costs battery even when silent; the next tap wakes it. */
      rest: function () {
        self.hush();
        synth.suspend();
      }
    };
    function speak(how, id) {
      var name = P.nameOf(id);
      speaker.base = name.base;
      speaker[how](name);
    }
    self.apply();
    return self;
  }

  function start(win, doc) {
    var memory = Memory(win), sound = Sound(doc, memory), stage = null, place = null;
    var cover = doc.getElementById('cover'), pageView = doc.getElementById('page'), note = doc.getElementById('note');
    var next = doc.getElementById('next'), previous = doc.getElementById('previous'), steps = doc.getElementById('steps');
    P.useGradients(doc);

    function isPlace(p) { return Array.isArray(p) && !!P.chapters[p[0]] && !!P.chapters[p[0]].pages[p[1]]; }

    /** The page after (1) or before (-1) this one, across chapters; null at the ends of the book. */
    function beside(by) {
      var c = place[0], p = place[1] + by;
      if (p < 0) { c -= 1; p = P.chapters[c] ? P.chapters[c].pages.length - 1 : 0; }
      else if (p >= P.chapters[c].pages.length) { c += 1; p = 0; }
      return isPlace([c, p]) ? [c, p] : null;
    }

    function open(chapter, page) {
      if (stage) stage.close();
      sound.hush();
      sound.wake();
      place = [chapter, page];
      memory.set('place', place);
      var data = P.chapters[chapter].pages[page];
      cover.hidden = true;
      pageView.hidden = false;
      next.classList.remove('is-ready');
      previous.hidden = !beside(-1);
      steps.innerHTML = new Array(data.goal + 1).join('<i></i>');
      stage = new P.Stage(doc.getElementById('stage'), data, {
        play: sound.play,
        say: sound.say,
        then: sound.then,
        onStep: function (done, goal) {
          for (var i = 0; i < done; i++) steps.children[i].classList.add('is-done');
          if (done === goal) next.classList.add('is-ready');
        }
      });
      writeNote();
      note.scrollTop = 0;
      doc.title = data.note.en[0] + ' — Pamuk and the Little Seed';
    }

    function showCover() {
      if (stage) stage.close();
      stage = null;
      sound.rest();
      pageView.hidden = true;
      cover.hidden = false;
      var last = memory.get('place', null), button = doc.getElementById('continue');
      button.textContent = isPlace(last) && (last[0] || last[1]) ? '▶ Continue' : '▶ Start the story';
      doc.title = 'Pamuk and the Little Seed — a picture book by İlter Kavlak';
    }

    function turn(by) {
      if (!stage) return;
      var to = beside(by);
      if (to) open(to[0], to[1]);
      else if (by > 0) { memory.set('place', null); showCover(); }
    }

    function writeNote() {
      if (!place) return;
      var turkish = sound.language === 'turkish', text = P.chapters[place[0]].pages[place[1]].note[turkish ? 'tr' : 'en'];
      note.lang = turkish ? 'tr' : 'en';
      note.querySelector('h2').textContent = text[0];
      note.querySelector('.tale').textContent = text[1];
      note.querySelector('ul').innerHTML = text.slice(2, 6).map(function (question) { return '<li>' + question + '</li>'; }).join('');
      note.querySelector('.together').textContent = (turkish ? 'Birlikte: ' : 'Together: ') + text[6];
    }

    function showNote(on) {
      note.hidden = !on;
      doc.getElementById('note-button').setAttribute('aria-expanded', String(on));
    }

    function refresh() {
      var button = doc.getElementById('sound'), language = doc.getElementById('language'), label = globalThis.M.LanguageMode.label(sound.language);
      button.setAttribute('aria-pressed', String(sound.isOn));
      language.textContent = label === 'TR+EN' ? 'TR EN' : label;
      language.setAttribute('aria-label', 'Spoken names: ' + (label === '—' ? 'off' : label));
      writeNote();
    }

    cover.insertAdjacentHTML('afterbegin', P.scenerySvg('cover'));
    doc.querySelector('.title').insertAdjacentHTML('afterbegin', P.svg('pamuk', { shirt: true, hat: true }));
    doc.querySelector('.title').insertAdjacentHTML('beforeend', P.svg('plant', { stage: 6 }));
    doc.querySelector('.chapters').innerHTML = P.chapters.map(function (chapter, i) {
      return '<li><button type="button" data-chapter="' + i + '" style="--colour:' + chapter.colour + '">' + P.svg(chapter.cover[0], chapter.cover[1]) +
        '<strong>' + chapter.title.en + '<small lang="tr">' + chapter.title.tr + '</small></strong></button></li>';
    }).join('');

    doc.querySelector('.chapters').addEventListener('click', function (e) {
      var button = e.target.closest('button');
      if (button) open(Number(button.dataset.chapter), 0);
    });
    doc.getElementById('continue').addEventListener('click', function () {
      var last = memory.get('place', null);
      if (isPlace(last)) open(last[0], last[1]); else open(0, 0);
    });
    doc.getElementById('home').addEventListener('click', showCover);
    next.addEventListener('click', function () { turn(1); });
    previous.addEventListener('click', function () { turn(-1); });
    doc.getElementById('sound').addEventListener('click', function () { sound.isOn = !sound.isOn; sound.wake(); refresh(); });
    doc.getElementById('language').addEventListener('click', function () { sound.language = globalThis.M.LanguageMode.next(sound.language); refresh(); });
    doc.getElementById('note-button').addEventListener('click', function () { showNote(note.hidden); });
    note.querySelector('.close').addEventListener('click', function () { showNote(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'ArrowRight') turn(1);
      if (e.code === 'ArrowLeft') turn(-1);
      if (e.code === 'Escape') showNote(false);
    });
    ['pointerup', 'click', 'keydown'].forEach(function (type) { doc.addEventListener(type, function () { if (stage) sound.wake(); }, true); });
    doc.addEventListener('visibilitychange', function () {
      sound.apply();
      if (doc.hidden) sound.hush();
    });
    doc.addEventListener('contextmenu', function (e) { if (stage) e.preventDefault(); });

    refresh();
    showCover();
    P.book = { open: open, turn: turn, sound: sound, get stage() { return stage; }, get place() { return place; } };
  }

  P.Memory = Memory;
  P.Sound = Sound;
  if (typeof document !== 'undefined') start(window, document);
})(globalThis.P);
