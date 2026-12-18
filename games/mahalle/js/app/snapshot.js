// Renders one frame of the town without sound, for docs and visual checks (App/Snapshot.swift, town options only):
// `index.html?snapshot&time=0.45&x=1700&y=600&zoom=1&warmup=40&full&width=1920&height=1200`. When the frame is
// drawn the page title becomes "snapshot-ready" (tools/snapshot.sh takes the screenshot).
(function (M) {
  'use strict';

  function Options(search) {
    var query = new URLSearchParams(search || '');
    function value(name) {
      if (!query.has(name)) return null;
      var v = parseFloat(query.get(name));
      return isFinite(v) ? v : null;
    }
    function or(v, fallback) { return v != null ? v : fallback; }
    this.time = or(value('time'), 0.45);
    this.full = query.has('full');
    this.centerX = value('x');
    this.centerY = value('y');
    this.zoom = or(value('zoom'), 1);
    this.size = M.size(or(value('width'), 1920), or(value('height'), 1200));
    this.warmup = or(value('warmup'), 40);
  }

  var silentSpeaker = {
    mode: 'off',
    say: function () {},
    stop: function () {},
    unlock: function () {}
  };

  var Snapshot = {
    Options: Options,

    isRequested: function (search) {
      return new URLSearchParams(search || '').has('snapshot');
    },

    /** The town at the requested moment, warmed up, with the camera where the options put it. */
    makeScene: function (options) {
      var size = options.full ? M.WorldLayout.size : options.size;
      var scene = new M.TownScene(size, { synth: M.Synth.silent(), speaker: silentSpeaker });
      var clock = scene.town.clock;
      var dayLength = clock.dayLength;
      clock.dayLength = Number.MAX_VALUE;
      clock.set(options.time);
      scene.town.reconsiderOutdoorPeople();
      scene.simulate(options.warmup);
      scene.simulate(0.1);
      clock.dayLength = dayLength;
      // The camera last, so nothing moves it before the frame is taken.
      scene.zoom(options.zoom / scene.rig.zoom);
      var center = scene.rig.center;
      scene.look(M.pt(options.centerX != null ? options.centerX : center.x,
        options.centerY != null ? options.centerY : center.y));
      scene.refreshLighting();
      return scene;
    },

    /** Draws the frame on `canvas` at one pixel per point and marks the page ready. */
    run: function (options, canvas, doc) {
      doc.body.classList.add('is-snapshot');
      try {
        var scene = Snapshot.makeScene(options);
        var size = scene.size;
        canvas.style.width = size.width + 'px';
        canvas.style.height = size.height + 'px';
        var renderer = new M.Renderer(canvas);
        renderer.resize(size.width, size.height, 1);
        renderer.render(scene);
        // Drawn again on the next frame too, so the screenshot never catches a canvas cleared by compositing.
        doc.defaultView.requestAnimationFrame(function () {
          renderer.render(scene);
          doc.title = 'snapshot-ready';
        });
        return scene;
      } catch (error) {
        doc.title = 'snapshot-failed: ' + (error && error.message);
        throw error;
      }
    }
  };

  M.Snapshot = Snapshot;
})(globalThis.M);
