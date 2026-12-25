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
    /** Seconds between drawn frames while playing: at most 60 fps, also on 120 Hz screens. */
    frameInterval: 1 / 60,
    /**
     * Behind the start card and in the sleeping town after the goodnight, fewer frames save battery. 1/20 s is
     * three simulation steps, inside TownScene.update's four, so town time keeps pace.
     */
    idleFrameInterval: 1 / 20,
    /** A screen whose short side is under this many CSS pixels is a phone's: smaller drawings, for its memory. */
    phoneSide: 600,
    phoneTextureScale: 1.25,
    /** Milliseconds without the drawing context before the page says so and offers to start over. */
    lostPatience: 4000,

    /** `wake()` leaves `saidGoodnight` set, so the next game counts as playing again through `isAsleep`. */
    frameIntervalFor: function (started, session) {
      return started && !(session.isAsleep && session.saidGoodnight) ? Main.frameInterval : Main.idleFrameInterval;
    },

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

      if (win.screen && Math.min(win.screen.width, win.screen.height) < Main.phoneSide) {
        M.TextureCache.scale = Main.phoneTextureScale;
      }
      var synth = M.Synth.live();
      var speaker = new M.Speaker({ base: 'sounds/' });
      var renderer, scene;
      function showCannotDraw() {
        doc.getElementById('start').hidden = true;
        doc.getElementById('no-webgl').hidden = false;
        // Without frames the goodnight cannot end by itself, and a parent needs its hold to get out.
        if (session) session.finish();
      }
      var lostTimer = null, session = null;
      // No WebGL, or no memory left for the drawings.
      try {
        renderer = new M.Renderer(canvas);
        scene = new M.TownScene(sizeOf(canvas, win), { synth: synth, speaker: speaker }, { seed: Main.seed, time: Main.startTime });
      } catch (error) {
        console.error(error);
        showCannotDraw();
        return null;
      }
      scene.town.clock.dayLength = settings.dayMinutes * 60;
      var music = new M.Music(synth);
      var started = false;
      /** False while the browser has taken the drawing context away (memory, another app). */
      var canDraw = true;
      var controls = null;
      var again = doc.getElementById('again');
      var frames = null;

      /** The goodnight screen's Play again, shown only after a parent's hold so a toddler cannot restart. */
      function revealPlayAgain() {
        again.querySelector('[data-again-hint]').hidden = true;
        again.querySelector('[data-again-actions]').hidden = false;
        again.classList.add('is-revealed');
        again.querySelector('[data-again]').focus();
      }

      /** Back to the hint for grown-ups, for the next goodnight. */
      function resetPlayAgain() {
        again.querySelector('[data-again-hint]').hidden = false;
        again.querySelector('[data-again-actions]').hidden = true;
        again.classList.remove('is-revealed');
      }

      session = new M.Session(scene, settings, {
        speaker: speaker,
        onSleep: function () {
          body.classList.add('is-asleep');
          controls.closePanel();
        },
        onGoodnight: function () { body.classList.add('is-bye'); },
        onOver: function () {
          body.classList.add('is-over');
          // Nothing shows through the screen: no frames and no audio until Play again.
          frames.pause();
          applySettings();
        },
        onWake: function () {
          body.classList.remove('is-asleep', 'is-bye', 'is-over');
          resetPlayAgain();
          applySettings();
          runFrames();
        }
      });
      var lock = new M.Lock(settings, { doc: doc, win: win }, {
        isAsleep: function () { return session.isAsleep; },
        onProgress: function (progress) { controls.showHold(progress); },
        onChange: function () { if (controls) controls.refresh(); },
        onExit: function () {
          if (!session.isAsleep) return;
          session.finish();
          revealPlayAgain();
        }
      });
      controls = new M.Controls(doc, settings, {
        toggleFullScreen: function () { lock.toggleFullScreen(); },
        isLocked: function () { return lock.isLocked; },
        canFullScreen: function () { return lock.canFullScreen; }
      });
      var input = new M.Input(canvas, scene, {
        win: win,
        doc: doc,
        isEnabled: function () { return started && canDraw; },
        claims: function (pointerId) { return lock.claims(pointerId); }
      });

      function isVisible() {
        return !doc.hidden;
      }

      function isPlaying() {
        return started && canDraw && !session.isOver;
      }

      /** A turned phone may never report the release of a finger that was down. */
      function releaseFingers() {
        input.releaseAll();
        lock.releaseAll();
      }

      function runFrames() {
        if (isVisible() && canDraw && !session.isOver) frames.run();
      }

      /** The pressed card button is gone; Space must honk the bus, not press something hidden. */
      function releaseFocus() {
        if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
      }

      function applySettings() {
        speaker.mode = settings.soundOn ? settings.language : 'off';
        var playing = isPlaying();
        synth.isMuted = !settings.soundOn || session.isOver || !canDraw;
        // A running audio context keeps iOS's audio awake even when silent. start() resumes only from a tap or
        // after one, which every caller here is.
        if (playing && settings.soundOn && isVisible()) synth.start(); else synth.suspend();
        if (playing && isVisible() && settings.musicOn && settings.soundOn) music.start(); else music.stop();
        if (!settings.soundOn) speaker.stop();
        scene.town.clock.dayLength = settings.dayMinutes * 60;
        lock.apply();
      }
      settings.onChange(applySettings);
      applySettings();

      var play = doc.querySelector('[data-start]');
      play.addEventListener('click', function () {
        started = true;
        body.classList.add('is-started');
        speaker.unlock();
        applySettings();
        if (settings.kioskLock) lock.enterFullScreen();
        releaseFocus();
      });
      again.querySelector('[data-again]').addEventListener('click', function () {
        // Nothing to go back to without the drawing context: start afresh.
        if (!canDraw) {
          win.location.reload();
          return;
        }
        session.wake();
        if (settings.kioskLock) lock.enterFullScreen();
        releaseFocus();
      });

      keepMusicAhead(win, music, scene, session, function () { return started && isVisible(); });

      frames = frameLoop(win, function () { return Main.frameIntervalFor(started, session); }, function (now, elapsed) {
        fitToCanvas(win, canvas, renderer, scene);
        scene.update(now);
        scene.updateActions(Math.min(0.25, elapsed));
        // The parent's session counts real visible time, even through slow frames.
        if (started) session.tick(elapsed);
        renderer.render(scene);
      });
      // iOS suspends audio after an interruption; start() resumes it, and only from a gesture.
      canvas.addEventListener('pointerdown', function () { if (isPlaying() && settings.soundOn) synth.start(); });
      doc.addEventListener('visibilitychange', function () {
        if (isVisible()) {
          runFrames();
        } else {
          frames.pause();
          speaker.stop();
        }
        applySettings();
      });

      win.addEventListener('orientationchange', releaseFingers);
      if (win.ResizeObserver) {
        var wasWide = null;
        new win.ResizeObserver(function () {
          var size = sizeOf(canvas, win), isWide = size.width > size.height;
          if (isWide !== wasWide) releaseFingers();
          wasWide = isWide;
        }).observe(canvas);
      }
      canvas.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
        canDraw = false;
        play.disabled = true;
        frames.pause();
        releaseFingers();
        speaker.stop();
        applySettings();
        lostTimer = win.setTimeout(showCannotDraw, Main.lostPatience);
      });
      canvas.addEventListener('webglcontextrestored', function () {
        win.clearTimeout(lostTimer);
        try {
          renderer.restore();
        } catch (error) {
          console.error(error);
          showCannotDraw();
          return;
        }
        canDraw = true;
        play.disabled = false;
        doc.getElementById('start').hidden = false;
        doc.getElementById('no-webgl').hidden = true;
        applySettings();
        runFrames();
      });
      runFrames();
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

  /**
   * Calls `frame(now, elapsed)` (seconds) on animation frames while running, at most once per `interval()`
   * seconds on average, whatever the screen's refresh rate; a pause forgets the last frame.
   */
  function frameLoop(win, interval, frame) {
    var request = null, last = null, due = null;
    function loop(t) {
      request = win.requestAnimationFrame(loop);
      var now = t / 1000;
      // Each frame is due one interval after the previous due time (not the previous frame), with a little
      // tolerance for timestamp jitter; after falling a whole interval behind, the schedule starts over.
      if (due != null && now < due - 0.002) return;
      var step = interval();
      due = due == null || now - due > step ? now + step : due + step;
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
        due = null;
      }
    };
  }

  /**
   * Gives the drawing buffer and the scene the canvas's size. Checked before each drawn frame, not on `resize`:
   * iOS may still report the old size there, and a buffer resized between frames shows blank.
   */
  function fitToCanvas(win, canvas, renderer, scene) {
    var next = sizeOf(canvas, win);
    renderer.resize(next.width, next.height, win.devicePixelRatio);
    if (next.width !== scene.size.width || next.height !== scene.size.height) scene.didChangeSize(next);
  }

  /** The canvas's size in CSS pixels (it fills the window). */
  function sizeOf(canvas, win) {
    var box = canvas.getBoundingClientRect();
    return M.size(Math.max(1, Math.round(box.width || win.innerWidth)), Math.max(1, Math.round(box.height || win.innerHeight)));
  }

  Main.frameLoop = frameLoop;
  Main.fitToCanvas = fitToCanvas;
  M.Main = Main;

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    // The scripts are added by load.js, so the document may already be parsed by the time this one runs.
    var begin = function () { Main.start(window, document); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
  }
})(globalThis.M);
