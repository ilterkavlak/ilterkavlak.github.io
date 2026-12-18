// Wires the page together (AppDelegate.swift): the scene on the canvas, sound and music from the settings, the
// corner buttons, input, the toddler lock and the goodnight session, and the frame loop. With `?snapshot` in the
// address it renders one silent frame instead.
(function (M) {
  'use strict';

  var Main = {
    seed: 2026,
    startTime: 0.36,
    /** How often the music is kept a couple of bars ahead, in milliseconds. */
    musicInterval: 250,

    start: function (win, doc) {
      var canvas = doc.getElementById('town');
      if (M.Snapshot.isRequested(win.location.search)) {
        M.Snapshot.run(new M.Snapshot.Options(win.location.search), canvas, doc);
        return null;
      }
      var body = doc.body;
      var storage = null;
      try { storage = win.localStorage; } catch (e) {}
      var settings = new M.Settings(storage);

      var renderer;
      try {
        renderer = new M.Renderer(canvas);
      } catch (error) {
        doc.getElementById('start').hidden = true;
        doc.getElementById('no-webgl').hidden = false;
        return null;
      }
      var size = sizeOf(canvas, win);
      renderer.resize(size.width, size.height, win.devicePixelRatio);

      var synth = M.Synth.live();
      var speaker = new M.Speaker({ base: 'sounds/' });
      var scene = new M.TownScene(size, { synth: synth, speaker: speaker }, { seed: Main.seed, time: Main.startTime });
      scene.town.clock.dayLength = settings.dayMinutes * 60;
      var music = new M.Music(synth);
      var started = false;
      var controls = null;
      var again = doc.getElementById('again');

      var session = new M.Session(scene, settings, {
        speaker: speaker,
        onSleep: function () {
          body.classList.add('is-asleep');
          controls.closePanel();
        },
        onWake: function () {
          body.classList.remove('is-asleep');
          again.hidden = true;
        }
      });
      var lock = new M.Lock(settings, { doc: doc, win: win }, {
        isAsleep: function () { return session.isAsleep; },
        onProgress: function (progress) { controls.showHold(progress); },
        onChange: function () { if (controls) controls.refresh(); },
        onExit: function () {
          if (!session.isAsleep) return;
          again.hidden = false;
          var button = again.querySelector('[data-again]');
          if (button) button.focus();
        }
      });
      controls = new M.Controls(doc, settings, {
        toggleFullScreen: function () { lock.toggleFullScreen(); },
        isLocked: function () { return lock.isLocked; }
      });
      var input = new M.Input(canvas, scene, {
        win: win,
        doc: doc,
        isEnabled: function () { return started; },
        claims: function (pointerId) { return lock.claims(pointerId); }
      });

      function isVisible() {
        return !doc.hidden;
      }

      /** The pressed card button is gone; Space must honk the bus, not press something hidden. */
      function releaseFocus() {
        if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
      }

      function applySettings() {
        speaker.mode = settings.soundOn ? settings.language : 'off';
        synth.isMuted = !settings.soundOn;
        if (started && isVisible() && settings.musicOn && settings.soundOn) music.start(); else music.stop();
        if (!settings.soundOn) speaker.stop();
        scene.town.clock.dayLength = settings.dayMinutes * 60;
        lock.apply();
      }
      settings.onChange(applySettings);
      applySettings();

      doc.querySelector('[data-start]').addEventListener('click', function () {
        started = true;
        body.classList.add('is-started');
        // Browsers only let sound start from a tap.
        synth.start();
        speaker.unlock();
        applySettings();
        if (settings.kioskLock) lock.enterFullScreen();
        releaseFocus();
      });
      again.querySelector('[data-again]').addEventListener('click', function () {
        session.wake();
        if (settings.kioskLock) lock.enterFullScreen();
        releaseFocus();
      });

      keepMusicAhead(win, music, scene, session, function () { return started && isVisible(); });

      var frames = frameLoop(win, function (now, elapsed) {
        scene.update(now);
        scene.updateActions(Math.min(0.25, elapsed));
        // The parent's session counts real visible time, even through slow frames.
        if (started) session.tick(elapsed);
        renderer.render(scene);
      });
      // iOS suspends audio after an interruption; start() resumes it, and only from a gesture.
      canvas.addEventListener('pointerdown', function () { if (started) synth.start(); });
      doc.addEventListener('visibilitychange', function () {
        if (isVisible()) {
          frames.run();
          if (started) synth.start();
        } else {
          frames.pause();
          speaker.stop();
        }
        applySettings();
      });

      followSize(win, canvas, renderer, scene);
      if (isVisible()) frames.run();
      M.app = {
        scene: scene, settings: settings, synth: synth, speaker: speaker, music: music, renderer: renderer,
        session: session, lock: lock, controls: controls, input: input
      };
      return M.app;
    }
  };

  /** The background music, kept a couple of bars ahead and following day and night (and the goodnight). */
  function keepMusicAhead(win, music, scene, session, isActive) {
    win.setInterval(function () {
      if (!isActive()) return;
      music.isNight = session.isAsleep || M.Session.isNight(scene.town.clock);
      music.tick();
    }, Main.musicInterval);
  }

  /** Calls `frame(now, elapsed)` (seconds) on every animation frame while running; a pause forgets the last frame. */
  function frameLoop(win, frame) {
    var request = null, last = null;
    function loop(t) {
      request = win.requestAnimationFrame(loop);
      var now = t / 1000;
      var elapsed = last == null ? 0 : Math.max(0, now - last);
      last = now;
      frame(now, elapsed);
    }
    return {
      run: function () { if (request == null) request = win.requestAnimationFrame(loop); },
      pause: function () {
        if (request != null) win.cancelAnimationFrame(request);
        request = null;
        last = null;
      }
    };
  }

  /** Keeps the drawing buffer and the scene the size of the canvas. */
  function followSize(win, canvas, renderer, scene) {
    function resize() {
      var next = sizeOf(canvas, win);
      renderer.resize(next.width, next.height, win.devicePixelRatio);
      if (next.width === scene.size.width && next.height === scene.size.height) return;
      scene.size = next;
      scene.didChangeSize(next);
    }
    win.addEventListener('resize', resize);
    win.addEventListener('orientationchange', resize);
  }

  /** The canvas's size in CSS pixels (it fills the window). */
  function sizeOf(canvas, win) {
    var box = canvas.getBoundingClientRect();
    return M.size(Math.max(1, Math.round(box.width || win.innerWidth)), Math.max(1, Math.round(box.height || win.innerHeight)));
  }

  M.Main = Main;

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    // The scripts are added by load.js, so the document may already be parsed by the time this one runs.
    var begin = function () { Main.start(window, document); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
  }
})(globalThis.M);
