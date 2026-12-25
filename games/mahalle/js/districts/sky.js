// Sky.swift
(function (M) {
  'use strict';

  var pt = M.pt;

  /**
   * The sky follows the camera: gradients for day, dusk and night, the sun and moon on their arcs,
   * stars, rain and the rainbow. Clouds, planes and birds fly in the world itself.
   * Each add… returns an update(scene, viewport, dt) for one part of the sky, for the current viewport
   * size and the town's clock and weather.
   */
  var Sky = {
    build: function (scene) {
      var camera = scene.camera;
      if (!camera) return;
      var updates = [
        addGradients(camera), addStars(scene, camera), addSun(scene, camera),
        addMoon(scene, camera), addRainAndRainbow(scene, camera)
      ];
      function update(dt) {
        for (var i = 0; i < updates.length; i++) updates[i](scene, scene.size, dt);
      }
      scene.onTick(update);
      /** Fits the sky to a new view size at once, not only at the next step. */
      scene.fitSky = function () { update(0); };
    }
  };

  /** Registers something in the sky. It follows the camera, so it can be behind the hills or the sea: no taps there. */
  function register(scene, thing) {
    thing.accepts = function (point) { return point.y >= M.WorldLayout.skyline(point.x); };
    // The rainbow's feet are always behind the hills while its arc shows.
    if (thing.kind !== 'rainbow') thing.isCovered = function () { return !thing.accepts(thing.worldPosition); };
    scene.register(thing);
  }

  function addGradients(camera) {
    var P = M.Palette;
    var day = gradient('sky-day', [P.rgb(0x6EC6F0), P.rgb(0xA9DFF7), P.rgb(0xD6F1FC)]);
    var dusk = gradient('sky-dusk', [P.rgb(0x6C5BB8), P.rgb(0xE98AA0), P.rgb(0xFFD29A)]);
    var night = gradient('sky-night', [P.rgb(0x2A3478), P.rgb(0x4A4FA0), P.rgb(0x7176C4)]);
    [night, dusk, day].forEach(function (layer, index) {
      layer.zPosition = M.WorldLayout.Layer.sky + index;
      camera.addChild(layer);
    });
    return function (scene, viewport) {
      [day, dusk, night].forEach(function (layer) { layer.size = viewport; });
      day.alpha = scene.town.clock.daylight;
      dusk.alpha = scene.town.clock.phase === 'night' ? 0 : 1;
    };
  }

  function addStars(scene, camera) {
    var stars = new M.Node();
    M.NightShade.markLight(stars);
    stars.zPosition = M.WorldLayout.Layer.skyObjects + 1;
    camera.addChild(stars);
    var random = new M.SeededRandom(77);
    var placed = [];
    for (var i = 0; i < 40; i++) {
      var star = starSprite(i);
      var spot = pt(random.double(-0.5, 0.5), random.double(0.3, 0.5));
      star.run(M.A.repeatForever(M.A.sequence([
        M.A.wait(random.double(0, 3)),
        M.A.fadeAlphaTo(0.4, 0.8), M.A.fadeAlphaTo(1, 0.8)
      ])));
      stars.addChild(star);
      placed.push({ star: star, spot: spot });
      // A tapped star twinkles with a chime (the Mac app's fireworks are not for toddlers).
      register(scene, new M.Thing('star', star, function () {
        return M.A.sequence([scene.sound('chime'), M.A.scaleTo(2, 0.2), M.A.scaleTo(1, 0.4)]);
      }, { hitPadding: 12 }));
    }
    return function (scene, viewport) {
      placed.forEach(function (each) {
        each.star.position = pt(each.spot.x * viewport.width, each.spot.y * viewport.height);
      });
      stars.alpha = 1 - scene.town.clock.daylight;
    };
  }

  function addSun(scene, camera) {
    var P = M.Palette;
    var sun = M.TextureCache.sprite('sun', M.size(150, 150), function (p) {
      var c = pt(75, 75);
      p.glow(c, 75, P.rgb(0xFFE38A, 0.55));
      p.glow(c, 44, P.rgb(0xFFEFB0, 0.9));
      p.circle(c, 30, P.rgb(0xFFF3BE), { outline: null });
    }, { anchor: pt(0.5, 0.5) });
    sun.zPosition = M.WorldLayout.Layer.skyObjects;
    camera.addChild(sun);
    register(scene, new M.Thing('sun', sun, function () {
      scene.town.clock.hurry(M.WorldClock.nightStart + 0.02);
      return M.A.sequence([
        scene.sound('lullaby'), M.A.scaleTo(1.2, 0.3),
        M.A.scaleTo(1, 0.3), M.A.wait(2)
      ]);
    }, { hitPadding: 0 }));
    return function (scene, viewport) {
      place(sun, scene.town.clock.time, viewport);
    };
  }

  function addMoon(scene, camera) {
    var P = M.Palette;
    var moon = M.TextureCache.sprite('moon', M.size(110, 110), function (p) {
      var c = pt(55, 55);
      p.glow(c, 55, P.rgb(0xFFF6D8, 0.45));
      p.circle(c, 36, P.rgb(0xF4EFDC), { outline: null });
      [[42, 64, 7], [68, 44, 9], [64, 70, 4], [48, 40, 5], [36, 50, 3]].forEach(function (d) {
        p.circle(pt(d[0], d[1]), d[2], P.rgb(0xDCD4BC), { outline: null });
      });
    }, { anchor: pt(0.5, 0.5) });
    moon.zPosition = M.WorldLayout.Layer.skyObjects + 2;
    M.NightShade.markLight(moon);
    camera.addChild(moon);
    register(scene, new M.Thing('moon', moon, function () {
      scene.town.clock.hurry(M.WorldClock.dayStart + 0.02);
      return M.A.sequence([
        scene.sound('sunrise'), M.A.rotateBy(0.3, 0.2),
        M.A.rotateBy(-0.3, 0.2), M.A.wait(2)
      ]);
    }, { hitPadding: 0 }));
    return function (scene, viewport) {
      place(moon, (scene.town.clock.time + 0.5) % 1, viewport);
    };
  }

  function addRainAndRainbow(scene, camera) {
    var P = M.Palette;
    var rainbow = M.TextureCache.sprite('rainbow', M.size(900, 450), function (p) {
      var colors = [P.red, P.orange, P.yellow, P.teal, P.blue, P.purple];
      colors.forEach(function (color, i) {
        p.arc(pt(450, 0), 440 - i * 22, 0, Math.PI, color, { width: 22 });
      });
    });
    rainbow.zPosition = M.WorldLayout.Layer.skyObjects - 1;
    rainbow.alpha = 0;
    camera.addChild(rainbow);
    register(scene, new M.Thing('rainbow', rainbow, function () {
      return M.A.sequence([scene.sound('magic'), M.A.wait(1)]);
    }));
    var rain = new Rain();
    rain.node.zPosition = M.WorldLayout.Layer.effects - 10;
    camera.addChild(rain.node);
    return function (scene, viewport, dt) {
      rain.particlePositionRange = { dx: viewport.width * 1.2, dy: 0 };
      rain.node.position = pt(0, viewport.height / 2 + 20);
      rain.particleBirthRate = scene.town.weather.isRaining ? 260 : 0;
      rain.step(dt);
      rainbow.position = pt(viewport.width * 0.15, -viewport.height * 0.05);
      var target = scene.town.weather.hasRainbow ? 0.85 : 0;
      if (dt > 0) rainbow.alpha += (target - rainbow.alpha) * 0.03;
    };
  }

  /** Moves a body along an arc across the screen between its rise and set times. */
  function place(node, time, viewport) {
    var progress = (time - M.WorldClock.dawnStart) / (M.WorldClock.nightStart - M.WorldClock.dawnStart);
    if (!(progress >= 0 && progress <= 1)) {
      node.isHidden = true;
      return;
    }
    node.isHidden = false;
    node.position = pt(
      viewport.width * (progress - 0.5) * 0.9,
      -viewport.height * 0.12 + viewport.height * 0.52 * Math.sin(progress * Math.PI));
  }

  function gradient(key, colors) {
    var texture = M.TextureCache.texture(key, M.size(4, 256), function (p) {
      p.gradient(p.bounds, colors);
    }, { scale: 1 });
    return new M.Sprite(texture, M.size(100, 100));
  }

  function starSprite(index) {
    var P = M.Palette;
    var colors = [P.paleYellow, P.white, P.pink, P.rgb(0x9FE7FF)];
    var color = colors[index % colors.length];
    var size = index % 5 === 0 ? 26 : 16;
    return M.TextureCache.sprite('star-' + (index % colors.length) + '-' + Math.trunc(size), M.size(size, size), function (p) {
      var c = pt(size / 2, size / 2);
      var points = [];
      for (var i = 0; i < 10; i++) {
        var r = i % 2 === 0 ? size / 2 - 1 : size / 5;
        var a = i / 10 * 2 * Math.PI + Math.PI / 2;
        points.push(pt(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r));
      }
      p.polygon(points, color, { width: 1 });
    }, { anchor: pt(0.5, 0.5) });
  }

  /**
   * The Mac app's rain SKEmitterNode, as sprites the town's tick moves, so it also falls in snapshots and
   * tests (no render loop). Same settings: drops are born along a line `particlePositionRange.dx` wide
   * through the node's origin and fall in its space for `particleLifetime` seconds.
   */
  function Rain() {
    this.node = new M.Node();
    this.texture = M.TextureCache.texture('raindrop', M.size(3, 14), function (p) {
      p.rect(p.bounds, M.Palette.rgb(0xCDEBFF, 0.9), { radius: 1.5, outline: null });
    });
    this.particleBirthRate = 0;
    this.particleLifetime = 2.2;
    this.particleSpeed = 700;
    this.particleSpeedRange = 120;
    this.emissionAngle = -Math.PI / 2 - 0.12;
    this.particleAlpha = 0.8;
    this.particleSize = M.size(3, 16);
    this.particleRotation = -0.12;
    this.particlePositionRange = { dx: 0, dy: 0 };
    this.drops = [];
    this.spare = [];
    this.owed = 0;
  }
  Rain.prototype.step = function (dt) {
    if (!(dt > 0)) return;
    var live = [];
    for (var i = 0; i < this.drops.length; i++) {
      var d = this.drops[i];
      d.age += dt;
      if (d.age >= this.particleLifetime) {
        d.sprite.removeFromParent();
        this.spare.push(d);
        continue;
      }
      d.sprite.position = pt(d.sprite.position.x + d.vx * dt, d.sprite.position.y + d.vy * dt);
      live.push(d);
    }
    this.drops = live;
    this.owed += this.particleBirthRate * dt;
    while (this.owed >= 1) {
      this.owed -= 1;
      // Born through the step just gone, so a steady rain does not fall in bands.
      this.birth(M.rand(0, dt));
    }
    if (this.particleBirthRate === 0) this.owed = 0;
  };
  Rain.prototype.birth = function (age) {
    var d = this.spare.pop();
    if (!d) {
      var sprite = new M.Sprite(this.texture, this.particleSize);
      sprite.alpha = this.particleAlpha;
      sprite.zRotation = this.particleRotation;
      d = { sprite: sprite, vx: 0, vy: 0, age: 0 };
    }
    var speed = this.particleSpeed + M.rand(-0.5, 0.5) * this.particleSpeedRange;
    d.vx = Math.cos(this.emissionAngle) * speed;
    d.vy = Math.sin(this.emissionAngle) * speed;
    d.age = age;
    d.sprite.position = pt(
      M.rand(-0.5, 0.5) * this.particlePositionRange.dx + d.vx * age,
      M.rand(-0.5, 0.5) * this.particlePositionRange.dy + d.vy * age);
    this.node.addChild(d.sprite);
    this.drops.push(d);
  };

  Sky.Rain = Rain;
  M.Sky = Sky;
})(globalThis.M);
