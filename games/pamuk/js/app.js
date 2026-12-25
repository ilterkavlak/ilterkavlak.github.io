// The cover, turning pages, the parent's text, and sound. The book always opens on the cover, so a tap comes before the
// first page: browsers, iOS above all, let a page make sound only after one.
(function (P) {
  'use strict';

  var labels = {
    en: { book: 'Pamuk and the Little Seed', start: '▶ Start the book', go: '▶ Continue', home: 'All stories', again: 'This page again', note: 'Things to talk about', close: 'Close', previous: 'Previous page', next: 'Next page', end: 'The end', together: 'Together: ',
      language: 'Türkçe oku', levels: { words: 'Sound: sounds and names', sounds: 'Sound: sounds only', off: 'Sound: off' },
      parents: '<strong>For the storyteller.</strong> Read the text aloud. A number in the text is also on the picture: that is where your child can tap to make the story happen. There is nothing to win and nothing to get wrong, so stop, talk and go back as often as you like. Yellow dots without a number are for counting: one tap each. The speech bubble has questions to talk about.',
      credits: 'Sound credits', games: '← All games' },
    tr: { book: 'Pamuk ile Minik Tohum', start: '▶ Kitaba başla', go: '▶ Devam et', home: 'Bütün masallar', again: 'Bu sayfa yeniden', note: 'Konuşalım', close: 'Kapat', previous: 'Önceki sayfa', next: 'Sonraki sayfa', end: 'Son', together: 'Birlikte: ',
      language: 'Read in English', levels: { words: 'Ses: sesler ve adlar', sounds: 'Ses: yalnız sesler', off: 'Ses: kapalı' },
      parents: '<strong>Masalı anlatana.</strong> Metni yüksek sesle okuyun. Metindeki numara resimde de var: çocuğunuz oraya dokununca masal ilerler. Kazanmak da yanlış yapmak da yok; istediğiniz kadar durun, konuşun, geri dönün. Numarasız sarı noktalar saymak için: her birine bir kez dokunulur. Konuşma balonunda birlikte konuşacak sorular var.',
      credits: 'Seslerin kaynakları', games: '← Bütün oyunlar' }
  };
  var levels = ['words', 'sounds', 'off'];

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

  /** What was chosen, or what the first version of the book had stored, or what the browser speaks. */
  function firstLanguage(memory, browser) {
    var old = { turkish: 'tr', english: 'en' }[memory.get('language', '')];
    return memory.get('reading', old || (/^tr/i.test(browser || '') ? 'tr' : 'en'));
  }
  function firstLevel(memory) {
    var old = memory.get('sound', 'on') === 'off' ? 'off' : memory.get('language', '') === 'off' ? 'sounds' : 'words';
    var level = memory.get('level', old);
    return levels.indexOf(level) < 0 ? 'words' : level;
  }

  /** Real sounds and spoken names, one after the other. Nothing plays while it is off or the page is hidden. */
  function Sound(doc, memory) {
    var Speaker = globalThis.M && globalThis.M.Speaker, level = firstLevel(memory);
    // Without its script the book is silent, but opens.
    var speaker = Speaker ? new Speaker({}) : { playAll: function () {}, unlock: function () {}, stop: function () {} };
    return {
      isMissing: !Speaker,
      get level() { return level; },
      next: function () {
        level = levels[(levels.indexOf(level) + 1) % levels.length];
        memory.set('level', level);
        speaker.stop();
      },
      /** The real sound, if there is one, and then the name; whatever was playing stops. */
      say: function (sound, word) {
        if (level === 'off' || doc.hidden) return;
        var urls = sound ? ['sounds/real/' + sound + '.m4a'] : [], name = P.nameOf(word);
        if (level === 'words') urls.push(name.base + P.language + '/' + name.key + '.m4a' + (P.words[word] ? '?v=2' : ''));
        speaker.playAll(urls);
      },
      /** From a finished tap, click or key: iOS lets the speaker play from then on. */
      wake: function () { if (level !== 'off' && !doc.hidden) speaker.unlock(); },
      hush: function () { speaker.stop(); }
    };
  }

  /** The text of the page; the line the story waits for stands out. */
  function taleHtml(stage) {
    var current = stage.current;
    return stage.lines.map(function (state) {
      var line = state.line, badge = line.tap ? '<b class="badge">' + state.number + '</b> ' : '';
      return '<p class="' + (state === current ? 'is-now' : current && state.isDone && line.tap ? 'is-told' : '') + '">' + badge + line[P.language] + '</p>';
    }).join('');
  }

  function start(win, doc) {
    var memory = Memory(win), sound = Sound(doc, memory), stage = null, place = null;
    function $(id) { return doc.getElementById(id); }
    var cover = $('cover'), pageView = $('page'), note = $('note'), tale = $('tale');
    P.language = firstLanguage(memory, win.navigator.language);
    P.useGradients(doc);
    $('sound').hidden = sound.isMissing;
    $('continue').hidden = $('cover-language').hidden = false;

    function isPlace(p) { return Array.isArray(p) && !!P.chapters[p[0]] && !!P.chapters[p[0]].pages[p[1]]; }
    function data() { return P.chapters[place[0]].pages[place[1]]; }

    function open(chapter, page) {
      if (stage) stage.close();
      sound.hush();
      sound.wake();
      place = [chapter, page];
      memory.set('page', place);
      cover.hidden = true;
      pageView.hidden = false;
      showNote(false);
      stage = new P.Stage($('stage'), data(), { say: sound.say, onTale: writeTale });
      write();
      tale.scrollTop = 0;
    }

    function showCover() {
      if (stage) stage.close();
      stage = null;
      place = null;
      sound.hush();
      showNote(false);
      pageView.hidden = true;
      cover.hidden = false;
      write();
    }

    /** One page on or back. A story ends on the cover: a good place to stop. */
    function turn(by) {
      if (!stage) return;
      var page = place[1] + by;
      if (page < 0) return;
      if (isPlace([place[0], page])) open(place[0], page);
      else { memory.set('page', null); showCover(); }
    }

    function writeTale() {
      tale.innerHTML = taleHtml(stage);
      // At the end, the last sentence.
      var now = tale.querySelector('.is-now') || tale.lastChild;
      if (now.offsetTop + now.offsetHeight > tale.scrollTop + tale.clientHeight) tale.scrollTop = now.offsetTop + now.offsetHeight - tale.clientHeight;
    }

    function label(id, text) {
      $(id).setAttribute('aria-label', text);
      $(id).title = text;
    }

    /** Everything written on the screen, in the chosen language. */
    function write() {
      var text = labels[P.language], last = memory.get('page', null);
      doc.documentElement.lang = P.language;
      doc.title = (place ? data().title[P.language] + ' — ' : '') + text.book;
      ['home', 'again', 'previous'].forEach(function (id) { label(id, text[id]); });
      label('note-button', text.note);
      writeSound();
      [$('language'), $('cover-language')].forEach(function (button) {
        button.textContent = P.language === 'tr' ? 'EN' : 'TR';
        button.setAttribute('aria-label', text.language);
        button.lang = P.language === 'tr' ? 'en' : 'tr';
      });
      if (place) writePage(text); else writeCover(text, last);
    }

    function writeSound() {
      label('sound', labels[P.language].levels[sound.level]);
      $('sound').dataset.level = sound.level;
    }

    function writeCover(text, last) {
      cover.querySelector('h1').textContent = text.book;
      cover.querySelector('.parents').innerHTML = '<p>' + text.parents + '</p><p><a href="../index.html">' + text.games + '</a> · <a href="sounds/credits.html">' + text.credits + '</a></p>';
      $('continue').textContent = isPlace(last) && (last[0] || last[1]) ? text.go : text.start;
      doc.querySelector('.chapters').innerHTML = P.chapters.map(function (chapter, i) {
        return '<li><button type="button" data-chapter="' + i + '" style="--colour:' + chapter.colour + '">' + P.svg(chapter.cover[0], chapter.cover[1]) +
          '<strong>' + chapter.title[P.language] + '</strong><small>' + chapter.about[P.language] + '</small></button></li>';
      }).join('');
    }

    function writePage(text) {
      var page = data(), pages = P.chapters[place[0]].pages.length, isLast = place[1] === pages - 1;
      $('title').innerHTML = page.title[P.language] + ' <small>' + (place[1] + 1) + '/' + pages + '</small>';
      $('previous').disabled = place[1] === 0;
      $('next').classList.toggle('is-end', isLast);
      $('next').querySelector('span').textContent = text.end;
      label('next', isLast ? text.end : text.next);
      stage.actors.forEach(function (actor) { if (!actor.spec.still) actor.rename(actor.name); });
      writeTale();
      var ask = page.ask[P.language];
      note.setAttribute('aria-label', text.note);
      note.querySelector('.close').setAttribute('aria-label', text.close);
      note.querySelector('h2').textContent = text.note;
      note.querySelector('ul').innerHTML = ask.slice(0, -1).map(function (question) { return '<li>' + question + '</li>'; }).join('');
      note.querySelector('.together').textContent = text.together + ask[ask.length - 1];
    }

    function showNote(on) {
      note.hidden = !on;
      $('note-button').setAttribute('aria-expanded', String(on));
    }

    function changeLanguage() {
      P.language = P.language === 'tr' ? 'en' : 'tr';
      memory.set('reading', P.language);
      sound.hush();
      write();
    }

    cover.insertAdjacentHTML('afterbegin', P.scenerySvg('cover'));
    doc.querySelector('.title').insertAdjacentHTML('afterbegin', P.svg('pamuk', { shirt: true, hat: true }));
    doc.querySelector('.title').insertAdjacentHTML('beforeend', P.svg('plant', { stage: 6 }));

    doc.querySelector('.chapters').addEventListener('click', function (e) {
      var button = e.target.closest('button');
      if (button) open(Number(button.dataset.chapter), 0);
    });
    $('continue').addEventListener('click', function () {
      var last = memory.get('page', null);
      if (isPlace(last)) open(last[0], last[1]); else open(0, 0);
    });
    $('home').addEventListener('click', showCover);
    $('again').addEventListener('click', function () { open(place[0], place[1]); });
    $('next').addEventListener('click', function () { turn(1); });
    $('previous').addEventListener('click', function () { turn(-1); });
    $('sound').addEventListener('click', function () { sound.next(); sound.wake(); writeSound(); });
    $('language').addEventListener('click', changeLanguage);
    $('cover-language').addEventListener('click', changeLanguage);
    $('note-button').addEventListener('click', function () { showNote(note.hidden); });
    note.querySelector('.close').addEventListener('click', function () { showNote(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'ArrowRight') turn(1);
      if (e.code === 'ArrowLeft') turn(-1);
      if (e.code === 'Escape') showNote(false);
    });
    ['pointerup', 'click', 'keydown'].forEach(function (type) { doc.addEventListener(type, function () { if (stage) sound.wake(); }, true); });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) sound.hush(); });
    doc.addEventListener('contextmenu', function (e) { if (stage) e.preventDefault(); });

    showCover();
    P.book = { open: open, turn: turn, sound: sound, get stage() { return stage; }, get place() { return place; } };
  }

  P.Memory = Memory;
  P.Sound = Sound;
  P.firstLanguage = firstLanguage;
  P.taleHtml = taleHtml;
  // Without Mahalle's names no page can open: the cover then keeps its title and the way back.
  if (typeof document !== 'undefined' && globalThis.M && globalThis.M.ThingKind) start(window, document);
})(globalThis.P);
