'use strict';
// LightingTests, EffectsTests, CameraRigTests and the toddler keys of InputTests.
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');
const { frameClock } = require('./frame-clock');

const M = load();
const { WorldLayout, NightShade, Effects, CameraRig, TownScene } = M;

function fakeSpeaker() {
  return { said: [], mode: 'turkishThenEnglish', say(name) { this.said.push(name); }, stop() {} };
}

function town(o = {}) {
  const speaker = o.speaker || fakeSpeaker();
  const scene = new M.TownScene(M.size(1280, 800), { synth: M.Synth.silent(), speaker },
    { seed: o.seed != null ? o.seed : 2026, time: o.time != null ? o.time : 0.38 });
  if (o.hour != null) {
    scene.town.clock.dayLength = Number.MAX_VALUE;
    scene.town.clock.set(o.hour / 24);
  }
  return scene;
}

// Lighting

test('the night tint is neutral by day and dark at night', () => {
  const day = NightShade.tint(1), night = NightShade.tint(0);
  assert.ok(Math.abs(day[0] - 0.5) < 0.01 && Math.abs(day[2] - 0.5) < 0.01);
  assert.ok(night[0] < 0.3 && night[2] < 0.6);
});

test('the scene\'s night tint follows the clock', () => {
  const scene = town({ hour: 12 });
  scene.refreshLighting();
  assert.ok(Math.abs(scene.nightTint[0] - 0.5) < 0.01);
  scene.town.clock.set(0.02);
  scene.refreshLighting();
  assert.ok(scene.nightTint[0] < 0.3);
});

test('a lit window sorts between its house and someone in front', () => {
  const base = M.HillTownDistrict.laneA;
  const house = WorldLayout.zPosition(base + 4);
  const window = house + WorldLayout.lightLift;
  const walker = WorldLayout.zPosition(base);
  assert.ok(house < window);
  assert.ok(window < walker);
});

test('lights are marked so the night shade leaves them alone, and they are on at night only', () => {
  const scene = town({ hour: 12 });
  assert.ok(scene.lights.length > 20);
  assert.ok(scene.lights.every((light) => NightShade.isLight(light.node)));
  scene.refreshLighting();
  const day = scene.lights.filter((l) => l.node.alpha === 1).length;
  scene.town.clock.set(21 / 24);
  scene.refreshLighting();
  const night = scene.lights.filter((l) => l.node.alpha === 1).length;
  assert.ok(night > day, `${day} by day, ${night} at night`);
});

test('a tapped street lamp switches by hand, and back', () => {
  const scene = town({ hour: 12 });
  const glow = M.Effects.halo(30);
  scene.addLamp(M.Sprite.color(M.Palette.darkGrey, M.size(6, 80)), glow, M.pt(0, 80), M.pt(2000, 300));
  const lamp = scene.things[scene.things.length - 1];
  assert.strictEqual(lamp.kind, 'streetLamp');
  assert.strictEqual(glow.alpha, 0);
  scene.activate(lamp);
  assert.strictEqual(glow.alpha, 1);
  scene.simulate(1);
  scene.activate(lamp);
  assert.strictEqual(glow.alpha, 0);
});

// Effects

const effectNames = ['ripple', 'hearts', 'splash', 'spray', 'smoke', 'bubbles', 'crumbs', 'scatter', 'peek'];

function fire(name, effects, point) {
  switch (name) {
    case 'ripple': return effects.ripple(point);
    case 'hearts': return effects.hearts(point);
    case 'splash': return effects.splash(point);
    case 'spray': return effects.spray(point, M.pt(point.x + 120, point.y + 40), 1);
    case 'smoke': return effects.smoke(point, 1);
    case 'bubbles': return effects.bubbles(point, { count: 6 });
    case 'crumbs': return effects.crumbs(point, M.Palette.yellow, point.y - 20);
    case 'scatter': return effects.scatter(point, M.pt(point.x + 40, point.y - 20), M.Palette.yellow);
    case 'peek': return effects.peek(M.rect(point.x, point.y, 14, 18), 10);
  }
  throw new Error('unknown effect ' + name);
}

/** An Effects drawing into its own node, so nothing else the town does is counted. */
function isolated(scene) {
  const holder = new M.Node();
  scene.addChild(holder);
  return { effects: new Effects(scene, { parent: holder }), holder };
}

function run(effects, seconds) {
  for (let i = 0; i < Math.round(seconds / TownScene.fixedStep); i++) effects.step(TownScene.fixedStep);
}

for (const name of effectNames) {
  test(`the ${name} effect is gone after its life`, () => {
    const scene = town({ hour: 11 });
    const before = new Set(scene.children);
    fire(name, scene.effects, M.pt(2400, 300));
    // Some start a moment later (a second ring), so look over the first second.
    const added = scene.children.filter((c) => !before.has(c));
    for (let i = 0; i < 60; i++) {
      scene.simulate(TownScene.fixedStep);
      for (const c of scene.children) if (!before.has(c) && !added.includes(c)) added.push(c);
    }
    assert.ok(added.length > 0);
    scene.simulate(12);
    assert.ok(added.every((node) => node.parent === null));
  });
}

test('effects with a parent draw there and clear away', () => {
  const scene = town({ hour: 11 });
  const { effects, holder } = isolated(scene);
  const sceneChildren = scene.children.length;
  effects.splash(M.pt(100, 100));
  effects.hearts(M.pt(100, 100));
  assert.ok(holder.children.length > 36);
  assert.strictEqual(scene.children.length, sceneChildren);
  assert.strictEqual(effects.liveParticles, holder.children.length);
  run(effects, 8);
  assert.strictEqual(holder.children.length, 0);
  assert.strictEqual(effects.liveParticles, 0);
});

test('the particle cap holds', () => {
  const scene = town({ hour: 11 });
  const { effects, holder } = isolated(scene);
  for (let i = 0; i < 30; i++) effects.splash(M.pt(100, 100));
  assert.ok(effects.liveParticles > Effects.maxParticles);
  effects.step(TownScene.fixedStep);
  assert.ok(effects.liveParticles <= Effects.maxParticles);
  assert.strictEqual(holder.children.length, effects.liveParticles);
});

test('smoke stops after its duration', () => {
  const scene = town({ hour: 11 });
  const { effects, holder } = isolated(scene);
  const source = effects.smoke(M.pt(100, 100), 1);
  run(effects, 1.2);
  const puffs = new Set(holder.children);
  assert.ok(puffs.size > 5);
  run(effects, 1);
  assert.ok(holder.children.every((c) => puffs.has(c)));
  run(effects, 5);
  assert.strictEqual(source.parent, null);
  assert.strictEqual(holder.children.length, 0);
});

test('stopped smoke clears away', () => {
  const scene = town({ hour: 11 });
  const { effects, holder } = isolated(scene);
  const source = effects.smoke(M.pt(100, 100), 3600);
  run(effects, 2);
  effects.stop(source);
  run(effects, 6);
  assert.strictEqual(source.parent, null);
  assert.strictEqual(holder.children.length, 0);
});

test('putting out the fire ends the smoke, with hearts instead of confetti', () => {
  const scene = town({ hour: 11 });
  scene.startFire();
  const smoke = scene.activeFire.smoke;
  scene.simulate(2);
  const before = scene.effects.liveParticles;
  scene.putOutFire();
  assert.strictEqual(scene.effects.liveParticles, before + 3);
  scene.simulate(6);
  assert.strictEqual(smoke.parent, null);
  assert.ok(!('confetti' in scene.effects) && !('fireworks' in scene.effects) && !('sparkle' in scene.effects));
});

// Camera

test('at normal zoom the whole height is visible', () => {
  const rig = new CameraRig(M.size(1600, 1000), M.pt(2000, 100));
  assert.strictEqual(rig.visibleRect.height, WorldLayout.size.height);
  assert.strictEqual(rig.center.y, WorldLayout.size.height / 2);
});

test('panning stops at the world edges', () => {
  const rig = new CameraRig(M.size(1600, 1000), M.pt(2000, 600));
  rig.pan({ dx: -100000, dy: 0 });
  assert.strictEqual(rig.visibleRect.minX, 0);
  rig.pan({ dx: 100000, dy: 0 });
  assert.strictEqual(rig.visibleRect.maxX, WorldLayout.size.width);
});

test('zoomed in pans vertically within bounds', () => {
  const rig = new CameraRig(M.size(1600, 1000), M.pt(2000, 600));
  rig.setZoom(2);
  rig.pan({ dx: 0, dy: 10000 });
  assert.strictEqual(rig.visibleRect.maxY, WorldLayout.size.height);
  rig.setZoom(9);
  assert.strictEqual(rig.zoom, CameraRig.maxZoom);
});

test('a view point maps to the world point under it, and zooming keeps it there', () => {
  const scene = town();
  const corner = scene.worldPoint(M.pt(0, 0));
  const view = scene.rig.visibleRect;
  assert.ok(Math.abs(corner.x - view.minX) < 1e-6 && Math.abs(corner.y - view.maxY) < 1e-6);
  const centre = scene.worldPoint(M.pt(640, 400));
  assert.ok(Math.abs(centre.x - view.midX) < 1e-6 && Math.abs(centre.y - view.midY) < 1e-6);
  const under = M.pt(300, 500);
  const before = scene.worldPoint(under);
  scene.zoom(2, before);
  const after = scene.worldPoint(under);
  assert.ok(M.distance(before, after) < 1e-6);
  assert.strictEqual(scene.cameraNode.xScale, scene.rig.cameraScale);
});

test('a resize refits the camera', () => {
  const scene = town();
  scene.didChangeSize(M.size(800, 600));
  assert.deepStrictEqual(scene.size, M.size(800, 600));
  assert.strictEqual(scene.rig.visibleRect.height, WorldLayout.size.height);
});

test('a phone held sideways shows part of the height, larger, and pans up and down', () => {
  const rig = new CameraRig(M.size(844, 390), M.pt(2000, 600));
  assert.strictEqual(rig.visibleRect.height, 780);
  rig.pan({ dx: 0, dy: -10000 });
  assert.strictEqual(rig.visibleRect.minY, 0);
});

test('turning the phone and back returns to the same place', () => {
  const scene = town();
  scene.didChangeSize(M.size(390, 844));
  scene.look(M.pt(300, 600));
  scene.didChangeSize(M.size(844, 390));
  assert.ok(scene.rig.center.x > 800);
  scene.didChangeSize(M.size(390, 844));
  assert.deepStrictEqual(scene.rig.center, M.pt(300, 600));
});

test('the sky fits a new view size at once', () => {
  const scene = town();
  scene.didChangeSize(M.size(844, 390));
  const layers = scene.cameraNode.children.filter((c) => c.texture && /^sky-/.test(c.texture.key));
  assert.strictEqual(layers.length, 3);
  assert.ok(layers.every((layer) => layer.size.width === 844 && layer.size.height === 390));
});

test('the sun and the rainbow take a tap where they show, not where the hills hide them', () => {
  const scene = town({ time: 0.36 });
  scene.didChangeSize(M.size(844, 390));
  const sun = scene.things.find((t) => t.kind === 'sun');
  scene.look(M.pt(1900, 0));
  const behind = scene.worldPoint(M.pt(220, 40));
  assert.ok(sun.hitFrame(scene).contains(behind), 'the sun is there, behind the far hills');
  assert.notStrictEqual(scene.thingAt(behind), sun);
  assert.strictEqual(sun.isPickable, false);
  scene.look(M.pt(1900, 1200));
  assert.strictEqual(scene.thingAt(sun.worldPosition), sun);

  scene.didChangeSize(M.size(390, 844));
  const rainbow = scene.things.find((t) => t.kind === 'rainbow');
  rainbow.node.alpha = 0.85;
  assert.strictEqual(scene.thingAt(scene.worldPoint(M.pt(254, 68))), rainbow);
  assert.strictEqual(rainbow.isPickable, true);
  scene.look(M.pt(0, 0));
  assert.strictEqual(scene.things.find((t) => t.kind === 'sea').isPickable, true);
});

// Keys (toddler mode)

test('arrow keys pan the view', () => {
  const scene = town();
  const x = scene.rig.center.x;
  scene.keyCodeDown(M.KeyMap.arrowRight);
  assert.ok(Math.abs(scene.rig.center.x - x - 220) < 1e-6);
  scene.keyCodeDown(M.KeyMap.arrowLeft);
  assert.ok(Math.abs(scene.rig.center.x - x) < 1e-6);
});

test('space honks the bus', () => {
  const speaker = fakeSpeaker();
  const scene = town({ speaker });
  scene.keyCodeDown(M.KeyMap.spaceKey);
  const bus = scene.things.find((t) => t.kind === 'bus');
  assert.ok(bus.isBusy);
  assert.strictEqual(speaker.said[0], bus.name);
});

test('a letter key starts something in view', () => {
  const speaker = fakeSpeaker();
  const scene = town({ speaker, hour: 11 });
  scene.keyCodeDown('KeyA');
  assert.strictEqual(speaker.said.length, 1);
});

test('while asleep, keys only look round', () => {
  const speaker = fakeSpeaker();
  const scene = town({ speaker, hour: 11 });
  scene.sleep();
  const x = scene.rig.center.x;
  scene.keyCodeDown(M.KeyMap.spaceKey);
  scene.keyCodeDown('KeyA');
  assert.deepStrictEqual(speaker.said, []);
  scene.keyCodeDown(M.KeyMap.arrowRight);
  assert.ok(scene.rig.center.x > x);
});

// Frame rate

test('town time keeps pace with real time at the playing and the idle frame rates', () => {
  // 30 Hz: Safari's animation frames in Low Power Mode.
  for (const hz of [30, 60, 120]) {
    for (const interval of [M.Main.frameInterval, M.Main.idleFrameInterval]) {
      const scene = town();
      const win = frameClock(hz);
      M.Main.frameLoop(win, () => interval, (now) => scene.update(now)).run();
      const start = scene.elapsed, seconds = 60;
      win.advance(seconds);
      const simulated = scene.elapsed - start;
      assert.ok(Math.abs(simulated - seconds) / seconds < 0.01, `${hz} Hz at ${interval}: ${simulated} s of town time`);
    }
  }
});
