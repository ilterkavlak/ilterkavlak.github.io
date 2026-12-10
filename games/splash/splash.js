/* Splash — a calm seaside building-site toy for toddlers.
   Everything in the scene is an actor that does one thing when tapped and says its name.
   Keys on the left half of the keyboard play the left half of the scene, keys on the right
   half play the right half; the key row picks the height (digits = sky … bottom row = road).
   Each actor does one thing at a time, so mashing keys never stacks effects. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function part(id, name) {
    return document.querySelector('#v-' + id + (name ? ' [data-part="' + name + '"]' : ''));
  }

  function parts(id, name) {
    return Array.prototype.slice.call(document.querySelectorAll('#v-' + id + ' [data-part="' + name + '"]'));
  }

  // A delayed animation holds its first frame while it waits.
  function anim(el, frames, duration, easing, iterations, delay) {
    if (!el || !el.animate) return Promise.resolve();
    return el.animate(frames, {
      duration: duration,
      easing: easing || 'ease-in-out',
      iterations: iterations || 1,
      delay: delay || 0,
      fill: delay ? 'backwards' : 'none'
    }).finished.catch(function () {});
  }

  function all(promises) { return Promise.all(promises); }

  // Drive dx forward, turn around, drive back, turn to face forward again.
  function outAndBack(el, dx, duration) {
    return anim(el, [
      { transform: 'translate(0px, 0px) scaleX(1)', offset: 0 },
      { transform: 'translate(' + dx + 'px, 0px) scaleX(1)', offset: 0.44 },
      { transform: 'translate(' + dx + 'px, 0px) scaleX(-1)', offset: 0.52 },
      { transform: 'translate(0px, 0px) scaleX(-1)', offset: 0.94 },
      { transform: 'translate(0px, 0px) scaleX(1)', offset: 1 }
    ], duration);
  }

  function spinWheels(id, ms) {
    parts(id, 'wheel').forEach(function (w) {
      anim(w, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], 600, 'linear', ms / 600);
    });
  }

  function blink(id, ms) {
    anim(part(id, 'beacon'), [{ opacity: 0 }, { opacity: 0.85 }, { opacity: 0 }], 600, 'ease-in-out', ms / 600);
  }

  // Fade in, stay, fade out (headlight beams, contrails).
  function showFor(el, ms, peak) {
    return anim(el, [
      { opacity: 0, offset: 0 }, { opacity: peak, offset: 0.1 },
      { opacity: peak, offset: 0.9 }, { opacity: 0, offset: 1 }
    ], ms, 'linear');
  }

  /* ---------- Sound (Web Audio, quiet, synthesized) ---------- */
  var ctx = null, master = null, noiseBuffer = null;
  var soundOn = true;

  function audio() {
    if (!soundOn) return null;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    return ctx;
  }

  function envelope(g, t, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.05);
    g.gain.setValueAtTime(vol, t + Math.max(0.06, dur - 0.15));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  function tone(type, f0, f1, at, dur, vol, lowpass) {
    var c = audio();
    if (!c) return;
    var t = c.currentTime + at;
    var o = c.createOscillator(), g = c.createGain(), out = o;
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (lowpass) {
      var f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lowpass;
      o.connect(f);
      out = f;
    }
    out.connect(g);
    g.connect(master);
    envelope(g, t, dur, vol);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noise(dur, vol, freq, wobbleHz, at) {
    var c = audio();
    if (!c) return;
    if (!noiseBuffer) {
      noiseBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
      var d = noiseBuffer.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var t = c.currentTime + (at || 0);
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noiseBuffer;
    src.loop = true;
    f.type = 'lowpass';
    f.frequency.value = freq;
    src.connect(f);
    f.connect(g);
    envelope(g, t, dur, vol);
    var out = g;
    if (wobbleHz) {
      // Chop the noise with a low-frequency oscillator: a rotor's "wop-wop".
      var lfo = c.createOscillator(), depth = c.createGain(), chop = c.createGain();
      lfo.frequency.value = wobbleHz;
      depth.gain.value = 0.5;
      chop.gain.value = 0.5;
      lfo.connect(depth);
      depth.connect(chop.gain);
      g.connect(chop);
      out = chop;
      lfo.start(t);
      lfo.stop(t + dur + 0.05);
    }
    out.connect(master);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  // A little tune: one sine note every `step` seconds.
  function seq(freqs, at, step, vol) {
    freqs.forEach(function (f, i) { tone('sine', f, f, at + i * step, Math.max(0.25, step + 0.05), vol); });
  }

  var sfx = {
    horn: function () { tone('square', 392, 392, 0, 0.18, 0.05, 1200); tone('square', 330, 330, 0.24, 0.24, 0.05, 1200); },
    engine: function (dur) { tone('sawtooth', 55, 85, 0, dur, 0.1, 300); },
    vroom: function () { tone('sawtooth', 80, 220, 0, 0.9, 0.07, 650); tone('sawtooth', 220, 90, 0.9, 0.9, 0.06, 650); },
    rotor: function (dur) { noise(dur, 0.25, 450, 11); },
    whoosh: function (dur) { noise(dur, 0.12, 900, 0); },
    up: function () { seq([262, 294, 330, 392], 0, 0.2, 0.09); },
    down: function (at) { seq([392, 330, 294, 262], at, 0.2, 0.09); },
    clunk: function (at) { tone('sine', 120, 50, at || 0, 0.3, 0.2); },
    sun: function () { seq([523, 659, 784, 1047], 0, 0.12, 0.07); },
    lullaby: function () { seq([784, 659, 523, 392], 0, 0.4, 0.06); },
    twinkle: function () { seq([1568, 2093, 1760, 2349], 0, 0.14, 0.035); },
    chirp: function () {
      for (var i = 0; i < 4; i++) {
        tone('sine', 1800, 2700, i * 0.34, 0.12, 0.04);
        tone('sine', 2000, 2900, i * 0.34 + 0.13, 0.12, 0.035);
      }
    },
    burner: function () { noise(1.4, 0.14, 600, 0); },
    rain: function () { noise(2.6, 0.06, 2500, 0); },
    bell: function () { tone('sine', 880, 880, 0, 1.2, 0.07); tone('sine', 1320, 1320, 0, 0.8, 0.03); },
    splash: function (at) { noise(0.35, 0.12, 1800, 0, at); },
    bloop: function () { tone('sine', 700, 250, 0, 0.3, 0.1); },
    whale: function () { tone('sine', 110, 170, 0, 1, 0.12); tone('sine', 170, 95, 1, 1.1, 0.1); noise(1.2, 0.07, 2500, 0, 0.6); },
    clicks: function () { for (var i = 0; i < 6; i++) tone('square', 1100, 1100, i * 0.22, 0.1, 0.025, 2500); },
    boing: function () { tone('sine', 260, 640, 0, 0.25, 0.1); tone('sine', 640, 260, 0.25, 0.3, 0.08); },
    ding: function () { tone('sine', 1047, 1047, 0, 0.5, 0.05); },
    windows: function () { seq([392, 523, 659, 784, 1047], 0, 0.2, 0.06); }
  };

  /* ---------- Spoken names ---------- */
  // Recorded English clips (sounds/<actor>.m4a), so every device says them the same way.
  var namesOn = true, clips = {}, speaking = null;

  function stopName() {
    if (speaking) speaking.pause();
    speaking = null;
  }

  function clip(id) {
    return clips[id] || (clips[id] = new Audio('sounds/' + id + '.m4a'));
  }

  // iOS only lets a media element play from script once it has played during a tap,
  // and touch "pointerdown" doesn't count; so play every clip silently on the start tap.
  function unlockClips() {
    Object.keys(ACTORS).forEach(function (id) {
      var a = clip(id);
      a.muted = true;
      var p = a.play();
      if (p && p.then) {
        p.then(function () {
          if (speaking !== a) { a.pause(); a.currentTime = 0; } // keep a name requested meanwhile
          a.muted = false;
        }).catch(function () { a.muted = false; });
      } else {
        a.muted = false;
      }
    });
  }

  function sayName(id) {
    if (!namesOn || !soundOn) return;
    stopName();
    var a = clip(id);
    a.muted = false;
    a.currentTime = 0;
    speaking = a;
    var p = a.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* ---------- Actors ---------- */
  var BUILDING_BASE_Y = 650, FLOOR_H = 34, BLOCK_REST_BOTTOM_Y = 478; // scene coordinates
  var nextCloud = 0, lampOn = false;

  function rise(floor, delay) {
    floor.classList.remove('off');
    anim(floor, [
      { opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0px)' }
    ], 250, 'ease-out', 1, delay);
  }

  function builtFloors() {
    return parts('building', 'floor').filter(function (f) { return !f.classList.contains('off'); });
  }

  function fadeAway(el) {
    el.classList.add('off');
    anim(el, [{ opacity: 1 }, { opacity: 0 }], 500);
  }

  var ACTORS = {
    plane: {
      play: function () {
        sfx.whoosh(3.4);
        showFor(part('plane', 'trail'), 3600, 0.8);
        return anim(part('plane', 'move'), [
          { transform: 'translate(0px, 0px) rotate(0deg) scaleX(1)', offset: 0 },
          { transform: 'translate(170px, -60px) rotate(-6deg) scaleX(1)', offset: 0.22 },
          { transform: 'translate(340px, -20px) rotate(0deg) scaleX(1)', offset: 0.44 },
          { transform: 'translate(340px, -20px) rotate(0deg) scaleX(-1)', offset: 0.52 },
          { transform: 'translate(170px, 40px) rotate(-4deg) scaleX(-1)', offset: 0.74 },
          { transform: 'translate(0px, 0px) rotate(0deg) scaleX(-1)', offset: 0.94 },
          { transform: 'translate(0px, 0px) rotate(0deg) scaleX(1)', offset: 1 }
        ], 3600);
      }
    },
    helicopter: {
      play: function () {
        sfx.rotor(3.6);
        blink('helicopter', 3600);
        anim(part('helicopter', 'rotor'), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.12)' }, { transform: 'scaleX(1)' }], 200, 'linear', 18);
        anim(part('helicopter', 'tail'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], 300, 'linear', 12);
        return anim(part('helicopter', 'move'), [
          { transform: 'translate(0px, 0px) rotate(0deg)', offset: 0 },
          { transform: 'translate(0px, -70px) rotate(0deg)', offset: 0.25 },
          { transform: 'translate(150px, -80px) rotate(5deg)', offset: 0.5 },
          { transform: 'translate(0px, -70px) rotate(-4deg)', offset: 0.75 },
          { transform: 'translate(0px, 0px) rotate(0deg)', offset: 1 }
        ], 3600);
      }
    },
    sun: {
      play: function () {
        sfx.sun();
        anim(part('sun', 'rays'), [
          { transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(90deg) scale(1.15)' }, { transform: 'rotate(180deg) scale(1)' }
        ], 2400);
        anim(part('sun', 'wink'), [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.1)' }, { transform: 'scaleY(1)' }], 400, 'ease-in-out', 1, 900);
        return anim(part('sun', 'body'), [
          { transform: 'scale(1)', offset: 0 }, { transform: 'scale(1.12)', offset: 0.3 },
          { transform: 'scale(0.96)', offset: 0.6 }, { transform: 'scale(1)', offset: 1 }
        ], 2400);
      }
    },
    birds: {
      play: function () {
        sfx.chirp();
        parts('birds', 'wing').forEach(function (w) {
          anim(w, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.6)' }, { transform: 'scaleY(1)' }], 360, 'ease-in-out', 11);
        });
        return anim(part('birds', 'move'), [
          { transform: 'translate(0px, 0px)' }, { transform: 'translate(-170px, -40px)' },
          { transform: 'translate(-300px, 10px)' }, { transform: 'translate(-170px, 50px)' },
          { transform: 'translate(0px, 0px)' }
        ], 4000);
      }
    },
    moon: {
      play: function () {
        sfx.lullaby();
        parts('moon', 'z').forEach(function (z, i) {
          anim(z, [
            { opacity: 0, transform: 'translate(0px, 0px)', offset: 0 },
            { opacity: 1, transform: 'translate(4px, -9px)', offset: 0.3 },
            { opacity: 0, transform: 'translate(14px, -30px)', offset: 1 }
          ], 1600, 'ease-out', 1, i * 400);
        });
        return anim(part('moon', 'body'), [
          { transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(-12deg)', offset: 0.25 },
          { transform: 'rotate(10deg)', offset: 0.6 }, { transform: 'rotate(0deg)', offset: 1 }
        ], 2800);
      }
    },
    stars: {
      play: function (index) {
        sfx.twinkle();
        var stars = parts('stars', 'star');
        var list = index == null ? stars : [stars[index]];
        var done = list.map(function (s, i) {
          return anim(s, [
            { transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(1.7) rotate(36deg)' }, { transform: 'scale(1) rotate(72deg)' }
          ], 1200, 'ease-in-out', 1, i * 120);
        });
        done.push(anim(part('stars', 'shooting'), [
          { opacity: 0, transform: 'translate(0px, 0px)', offset: 0 },
          { opacity: 1, transform: 'translate(90px, 30px)', offset: 0.2 },
          { opacity: 1, transform: 'translate(270px, 90px)', offset: 0.75 },
          { opacity: 0, transform: 'translate(360px, 120px)', offset: 1 }
        ], 2000, 'linear'));
        return all(done);
      }
    },
    lift: {
      play: function () {
        sfx.up();
        sfx.down(2.2);
        var frames = function (k) {
          return [
            { transform: k(0), offset: 0 }, { transform: k(1), offset: 0.35 },
            { transform: k(1), offset: 0.65 }, { transform: k(0), offset: 1 }
          ];
        };
        anim(part('lift', 'arm'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-35deg)' }, { transform: 'rotate(0deg)' }], 300, 'ease-in-out', 3, 1150);
        anim(part('lift', 'scissor'), frames(function (on) { return 'scaleY(' + (on ? 2 : 1) + ')'; }), 3200);
        return anim(part('lift', 'platform'), frames(function (on) { return 'translateY(' + (on ? -180 : 0) + 'px)'; }), 3200);
      }
    },
    clouds: {
      play: function (index) {
        var clouds = parts('clouds', 'cloud');
        if (index == null) {
          index = nextCloud;
          nextCloud = (nextCloud + 1) % clouds.length;
        }
        var cloud = clouds[index];
        sfx.rain();
        anim(cloud.querySelector('[data-part="rain"]'), [
          { opacity: 0, transform: 'translateY(0px)', offset: 0 },
          { opacity: 1, transform: 'translateY(14px)', offset: 0.3 },
          { opacity: 0, transform: 'translateY(36px)', offset: 1 }
        ], 500, 'linear', 5);
        anim(part('clouds', 'rainbow'), [
          { opacity: 0, offset: 0 }, { opacity: 0.85, offset: 0.25 }, { opacity: 0.85, offset: 0.75 }, { opacity: 0, offset: 1 }
        ], 2800, 'ease-in-out', 1, 2300);
        return anim(cloud, [
          { transform: 'translate(0px, 0px)' }, { transform: 'translate(26px, 4px)' }, { transform: 'translate(0px, 0px)' }
        ], 5100);
      }
    },
    balloon: {
      play: function () {
        sfx.burner();
        anim(part('balloon', 'flame'), [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }, { opacity: 0 }], 1400);
        return anim(part('balloon', 'move'), [
          { transform: 'translate(0px, 0px) rotate(0deg)', offset: 0 },
          { transform: 'translate(-20px, -80px) rotate(-4deg)', offset: 0.35 },
          { transform: 'translate(25px, -120px) rotate(4deg)', offset: 0.65 },
          { transform: 'translate(0px, 0px) rotate(0deg)', offset: 1 }
        ], 4600);
      }
    },
    // Takes a block to the building and leaves it on top as a new floor. A finished
    // building gets a flag; the next run starts it again from the ground floor.
    crane: {
      play: function () {
        var d = 4200;
        var floors = parts('building', 'floor');
        var built = builtFloors().length;
        if (built === floors.length) {
          fadeAway(part('building', 'flag'));
          floors.slice(1).forEach(fadeAway);
          built = 1;
        }
        var floor = floors[built];
        var drop = BUILDING_BASE_Y - FLOOR_H * built - BLOCK_REST_BOTTOM_Y;
        var block = part('crane', 'block');
        block.setAttribute('fill', floor.querySelector('rect').getAttribute('fill'));
        rise(floor, d * 0.5);
        if (built + 1 === floors.length) {
          var flag = part('building', 'flag');
          flag.classList.remove('off');
          anim(flag, [
            { opacity: 0, transform: 'scale(0)', offset: 0 }, { opacity: 1, transform: 'scale(1.2)', offset: 0.6 },
            { opacity: 1, transform: 'scale(1)', offset: 1 }
          ], 500, 'ease-out', 1, d * 0.5 + 300);
        }

        sfx.up();
        sfx.clunk(d * 0.5 / 1000);
        sfx.down(2.4);
        blink('crane', d);
        anim(block, [
          { opacity: 1, offset: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 },
          { opacity: 0, offset: 0.92 }, { opacity: 1, offset: 1 }
        ], d, 'linear');
        anim(part('crane', 'trolley'), [
          { transform: 'translateX(0px)', offset: 0 }, { transform: 'translateX(150px)', offset: 0.25 },
          { transform: 'translateX(150px)', offset: 0.75 }, { transform: 'translateX(0px)', offset: 1 }
        ], d);
        var down = 'scaleY(' + ((92 + drop) / 92) + ')';
        anim(part('crane', 'cable'), [
          { transform: 'scaleY(1)', offset: 0 }, { transform: 'scaleY(1)', offset: 0.25 },
          { transform: down, offset: 0.45 }, { transform: down, offset: 0.55 },
          { transform: 'scaleY(1)', offset: 0.75 }, { transform: 'scaleY(1)', offset: 1 }
        ], d);
        return anim(part('crane', 'hook'), [
          { transform: 'translateY(0px)', offset: 0 }, { transform: 'translateY(0px)', offset: 0.25 },
          { transform: 'translateY(' + drop + 'px)', offset: 0.45 }, { transform: 'translateY(' + drop + 'px)', offset: 0.55 },
          { transform: 'translateY(0px)', offset: 0.75 }, { transform: 'translateY(0px)', offset: 1 }
        ], d);
      }
    },
    building: {
      play: function () {
        sfx.windows();
        return all(builtFloors().map(function (floor, i) {
          return all(Array.prototype.map.call(floor.querySelectorAll('[data-part="window"]'), function (w) {
            return anim(w, [
              { fill: '#3E4556', offset: 0 }, { fill: '#FFE27A', offset: 0.15 },
              { fill: '#FFE27A', offset: 0.8 }, { fill: '#3E4556', offset: 1 }
            ], 2000, 'ease-in-out', 1, i * 250);
          }));
        }));
      }
    },
    dump: {
      play: function () {
        sfx.engine(1.2);
        sfx.clunk(1.3);
        var d = 3400;
        blink('dump', d);
        anim(part('dump', 'load'), [
          { transform: 'translate(0px, 0px)', opacity: 1, offset: 0 },
          { transform: 'translate(0px, 0px)', opacity: 1, offset: 0.3 },
          { transform: 'translate(-110px, 10px)', opacity: 0, offset: 0.5 },
          { transform: 'translate(0px, 0px)', opacity: 0, offset: 0.85 },
          { transform: 'translate(0px, 0px)', opacity: 1, offset: 1 }
        ], d);
        return anim(part('dump', 'bed'), [
          { transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(-38deg)', offset: 0.3 },
          { transform: 'rotate(-38deg)', offset: 0.55 }, { transform: 'rotate(0deg)', offset: 0.85 },
          { transform: 'rotate(0deg)', offset: 1 }
        ], d);
      }
    },
    forklift: {
      play: function () {
        sfx.up();
        sfx.down(1.8);
        blink('forklift', 3000);
        return anim(part('forklift', 'forks'), [
          { transform: 'translateY(0px)', offset: 0 }, { transform: 'translateY(-110px)', offset: 0.35 },
          { transform: 'translateY(-110px)', offset: 0.6 }, { transform: 'translateY(0px)', offset: 1 }
        ], 3000);
      }
    },
    boat: {
      play: function () {
        sfx.bell();
        sfx.whoosh(3);
        anim(part('boat', 'bob'), [
          { transform: 'rotate(0deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0deg)' }
        ], 1200, 'ease-in-out', 5);
        return outAndBack(part('boat', 'move'), -520, 6000);
      }
    },
    fish: {
      play: function () {
        sfx.bloop();
        sfx.splash(0);
        sfx.splash(1);
        var ring = [{ opacity: 1, transform: 'scale(0.3)' }, { opacity: 0, transform: 'scale(1.6)' }];
        var splashes = parts('fish', 'splash');
        var done = [anim(splashes[0], ring, 700, 'ease-out'), anim(splashes[1], ring, 700, 'ease-out', 1, 1000)];
        done.push(anim(part('fish', 'bubbles'), [
          { opacity: 1, offset: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 0, offset: 0.8 }, { opacity: 1, offset: 1 }
        ], 1900));
        var arc = [0, -70, -108, -120, -108, -70, 0].map(function (y, i) {
          return {
            transform: 'translate(' + (i * 130 / 6) + 'px, ' + y + 'px) rotate(' + (i * 80 / 6 - 40) + 'deg)',
            opacity: i === 0 || i === 6 ? 0 : 1
          };
        });
        done.push(anim(part('fish', 'jump'), arc, 1100, 'linear'));
        return all(done);
      }
    },
    crab: {
      play: function () {
        sfx.clicks();
        parts('crab', 'claw').forEach(function (c) {
          anim(c, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-25deg)' }, { transform: 'rotate(0deg)' }], 300, 'ease-in-out', 8);
        });
        return anim(part('crab', 'move'), [
          { transform: 'translateX(0px)', offset: 0 }, { transform: 'translateX(-44px)', offset: 0.35 },
          { transform: 'translateX(24px)', offset: 0.75 }, { transform: 'translateX(0px)', offset: 1 }
        ], 2600);
      }
    },
    excavator: {
      play: function () {
        sfx.engine(2.4);
        sfx.clunk(1.2);
        var d = 3600;
        blink('excavator', d);
        anim(part('excavator', 'dirt'), [
          { opacity: 0, offset: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1, offset: 0.32 },
          { opacity: 1, offset: 0.52 }, { opacity: 0, offset: 0.6 }, { opacity: 0, offset: 1 }
        ], d);
        anim(part('excavator', 'clods'), [
          { opacity: 0, transform: 'translateY(0px)', offset: 0 },
          { opacity: 1, transform: 'translateY(0px)', offset: 0.1 },
          { opacity: 1, transform: 'translateY(70px)', offset: 0.8 },
          { opacity: 0, transform: 'translateY(84px)', offset: 1 }
        ], 900, 'ease-in', 1, d * 0.55);
        anim(part('excavator', 'stick'), [
          { transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(18deg)', offset: 0.3 },
          { transform: 'rotate(-22deg)', offset: 0.55 }, { transform: 'rotate(-22deg)', offset: 0.8 },
          { transform: 'rotate(0deg)', offset: 1 }
        ], d);
        anim(part('excavator', 'bucket'), [
          { transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(30deg)', offset: 0.3 },
          { transform: 'rotate(-55deg)', offset: 0.55 }, { transform: 'rotate(-55deg)', offset: 0.8 },
          { transform: 'rotate(0deg)', offset: 1 }
        ], d);
        return anim(part('excavator', 'boom'), [
          { transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(-16deg)', offset: 0.3 },
          { transform: 'rotate(-16deg)', offset: 0.55 }, { transform: 'rotate(10deg)', offset: 0.8 },
          { transform: 'rotate(0deg)', offset: 1 }
        ], d);
      }
    },
    whale: {
      play: function () {
        sfx.whale();
        anim(part('whale', 'tail'), [
          { transform: 'rotate(0deg)' }, { transform: 'rotate(-25deg)' }, { transform: 'rotate(15deg)' }, { transform: 'rotate(0deg)' }
        ], 900, 'ease-in-out', 2);
        anim(part('whale', 'spout'), [
          { opacity: 0, transform: 'scaleY(0.1)', offset: 0 }, { opacity: 1, transform: 'scaleY(1.1)', offset: 0.3 },
          { opacity: 1, transform: 'scaleY(1)', offset: 0.7 }, { opacity: 0, transform: 'scaleY(0.6)', offset: 1 }
        ], 1600, 'ease-out', 1, 600);
        return anim(part('whale', 'body'), [
          { transform: 'translateY(0px)', offset: 0 }, { transform: 'translateY(-10px)', offset: 0.3 },
          { transform: 'translateY(4px)', offset: 0.7 }, { transform: 'translateY(0px)', offset: 1 }
        ], 2400);
      }
    },
    pile: {
      play: function () {
        sfx.clunk(0);
        sfx.clunk(0.4);
        var done = parts('pile', 'rock').map(function (r, i) {
          var dx = (i - 1) * 30;
          return anim(r, [
            { transform: 'translate(0px, 0px)', offset: 0 }, { transform: 'translate(' + dx / 2 + 'px, -40px)', offset: 0.4 },
            { transform: 'translate(' + dx + 'px, 0px)', offset: 0.7 }, { transform: 'translate(0px, 0px)', offset: 1 }
          ], 1600, 'ease-in-out', 1, i * 150);
        });
        done.push(anim(part('pile', 'body'), [
          { transform: 'scale(1, 1)', offset: 0 }, { transform: 'scale(1.08, 0.86)', offset: 0.25 },
          { transform: 'scale(0.96, 1.06)', offset: 0.5 }, { transform: 'scale(1, 1)', offset: 1 }
        ], 1200));
        return all(done);
      }
    },
    cones: {
      play: function () {
        sfx.boing();
        return all(parts('cones', 'cone').map(function (c, i) {
          return anim(c, [
            { transform: 'translateY(0px) rotate(0deg)', offset: 0 },
            { transform: 'translateY(-26px) rotate(-12deg)', offset: 0.35 },
            { transform: 'translateY(0px) rotate(8deg)', offset: 0.65 },
            { transform: 'translateY(0px) rotate(-4deg)', offset: 0.82 },
            { transform: 'translateY(0px) rotate(0deg)', offset: 1 }
          ], 1000, 'ease-in-out', 1, i * 180);
        }));
      }
    },
    // Switches the street light on or off; it stays that way.
    lamp: {
      play: function () {
        lampOn = !lampOn;
        sfx.ding();
        var light = part('lamp', 'light');
        part('lamp', 'bulb').setAttribute('fill', lampOn ? '#FFE27A' : '#8A93A6');
        light.style.opacity = lampOn ? '0.35' : '0';
        if (!lampOn) return anim(light, [{ opacity: 0.35 }, { opacity: 0 }], 300);
        return anim(light, [{ opacity: 0 }, { opacity: 0.35 }, { opacity: 0.05 }, { opacity: 0.35 }], 600, 'linear');
      }
    },
    car: {
      play: function () { sfx.horn(); sfx.engine(2.8); spinWheels('car', 3400); return outAndBack(part('car', 'move'), 420, 3400); }
    },
    motorcycle: {
      play: function () { sfx.vroom(); spinWheels('motorcycle', 2800); return outAndBack(part('motorcycle', 'move'), 230, 2800); }
    },
    mixer: {
      play: function () {
        sfx.engine(3.2);
        spinWheels('mixer', 3600);
        showFor(part('mixer', 'beam'), 3600, 0.35);
        anim(part('mixer', 'stripes'), [{ transform: 'translateX(0px)' }, { transform: 'translateX(60px)' }], 500, 'linear', 7);
        return outAndBack(part('mixer', 'move'), 320, 3600);
      }
    },
    truck: {
      play: function () {
        sfx.horn();
        sfx.engine(3);
        spinWheels('truck', 3400);
        showFor(part('truck', 'beam'), 3400, 0.35);
        return outAndBack(part('truck', 'move'), 260, 3400);
      }
    },
    bus: {
      play: function () {
        sfx.horn();
        sfx.engine(5);
        spinWheels('bus', 6000);
        showFor(part('bus', 'beam'), 6000, 0.35);
        return anim(part('bus', 'move'), [
          { transform: 'translateX(0px)' }, { transform: 'translateX(2100px)' }
        ], 6000, 'linear');
      }
    }
  };

  var ZONES = {
    L0: ['plane', 'sun', 'birds'], R0: ['helicopter', 'moon', 'stars'],
    L1: ['lift', 'clouds', 'balloon'], R1: ['crane', 'building'],
    L2: ['dump', 'forklift', 'boat', 'fish', 'crab'], R2: ['excavator', 'whale', 'pile', 'cones', 'lamp'],
    L3: ['car', 'motorcycle'], R3: ['mixer', 'truck']
  };
  var busy = {};
  var nextInZone = {};

  function glow(zone) {
    if (reduceMotion) return;
    var el = document.querySelector('.glow[data-zone="' + zone + '"]');
    anim(el, [{ opacity: 0 }, { opacity: 0.16 }, { opacity: 0 }], 800, 'ease-out');
  }

  function play(id, zones, index) {
    if (busy[id]) return;
    busy[id] = true;
    zones.forEach(glow);
    sayName(id);
    ACTORS[id].play(index).then(function () { busy[id] = false; });
  }

  // Taps on empty space take turns between the actors of a zone, skipping busy ones.
  function playZone(zone) {
    var list = ZONES[zone];
    for (var i = 0; i < list.length; i++) {
      var n = ((nextInZone[zone] || 0) + i) % list.length;
      if (!busy[list[n]]) {
        nextInZone[zone] = n + 1;
        play(list[n], [zone]);
        return;
      }
    }
  }

  /* ---------- Keyboard ---------- */
  // Physical key positions (KeyboardEvent.code), so every layout splits the same way.
  var ROWS = [
    [['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
     ['Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal']],
    [['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT'],
     ['KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash']],
    [['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG'],
     ['KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote']],
    [['IntlBackslash', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB'],
     ['KeyN', 'KeyM', 'Comma', 'Period', 'Slash']]
  ];
  var KEYS = {};
  ROWS.forEach(function (row, r) {
    row.forEach(function (codes, side) {
      codes.forEach(function (code, col) { KEYS[code] = { zone: (side ? 'R' : 'L') + r, col: col }; });
    });
  });

  var started = false;
  var held = {};

  function isEnter(code) { return code === 'Enter' || code === 'NumpadEnter'; }

  document.addEventListener('keydown', function (e) {
    var combo = (e.code === 'ControlLeft' && (held.Enter || held.NumpadEnter)) ||
                (isEnter(e.code) && held.ControlLeft);
    held[e.code] = true;
    if (combo && !e.repeat) {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
    if (!started || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    // Space/Enter on a focused control activate it; every other key still plays.
    var t = e.target;
    if ((e.code === 'Space' || isEnter(e.code)) && t && t.closest && t.closest('button, a')) return;

    if (e.code === 'Space') {
      e.preventDefault();
      play('bus', ['L3', 'R3']);
      return;
    }
    var k = KEYS[e.code];
    if (!k) return;
    e.preventDefault();
    var list = ZONES[k.zone];
    play(list[k.col % list.length], [k.zone]);
  });
  document.addEventListener('keyup', function (e) { delete held[e.code]; });
  window.addEventListener('blur', function () { held = {}; });

  /* ---------- Touch / mouse ---------- */
  var scene = document.getElementById('scene');
  var ripples = document.getElementById('ripples');
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // A soft ring where the finger landed, so every tap shows it was felt.
  function ripple(e) {
    var m = scene.getScreenCTM();
    if (reduceMotion || !m) return;
    var p = scene.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    p = p.matrixTransform(m.inverse());
    var g = document.createElementNS(SVG_NS, 'g');
    var c = document.createElementNS(SVG_NS, 'circle');
    g.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
    c.setAttribute('r', '34');
    c.setAttribute('fill', 'none');
    c.setAttribute('stroke', '#FFFFFF');
    c.setAttribute('stroke-width', '5');
    g.appendChild(c);
    ripples.appendChild(g);
    anim(c, [{ opacity: 0.8, transform: 'scale(0.2)' }, { opacity: 0, transform: 'scale(1)' }], 600, 'ease-out')
      .then(function () { g.remove(); });
  }

  scene.addEventListener('pointerdown', function (e) {
    if (!started) return;
    var actor = e.target.closest('[data-actor]');
    var zone = (actor || e.target).getAttribute('data-zone');
    if (!actor && !zone) return;
    e.preventDefault();
    ripple(e);
    if (!actor) return playZone(zone);
    var index = actor.getAttribute('data-index');
    play(actor.getAttribute('data-actor'), zone ? [zone] : [], index == null ? null : Number(index));
  });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---------- Fullscreen ---------- */
  function fullscreenElement() { return document.fullscreenElement || document.webkitFullscreenElement; }

  function enterFullscreen() {
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) return;
    var p = req.call(el);
    if (p && p.catch) p.catch(function () {});
  }

  function toggleFullscreen() {
    if (!fullscreenElement()) return enterFullscreen();
    var exit = document.exitFullscreen || document.webkitExitFullscreen;
    var p = exit && exit.call(document);
    if (p && p.catch) p.catch(function () {});
  }

  function onFullscreenChange() {
    var on = !!fullscreenElement();
    document.body.classList.toggle('is-fs', on);
    var kb = navigator.keyboard;
    if (!kb) return;
    // Chromium: a single Esc tap no longer leaves fullscreen (holding Esc still does).
    if (on && kb.lock) kb.lock(['Escape']).catch(function () {});
    if (!on && kb.unlock) kb.unlock();
  }
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);

  /* ---------- Controls ---------- */
  function setPressed(action, on) {
    var b = document.querySelector('[data-action="' + action + '"]');
    if (b) b.setAttribute('aria-pressed', String(on));
  }

  document.querySelector('[data-start]').addEventListener('click', function () {
    started = true;
    audio();
    unlockClips();
    enterFullscreen();
    document.body.classList.add('is-started');
  });

  document.querySelector('.bar').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var action = b.getAttribute('data-action');
    if (action === 'sound') {
      soundOn = !soundOn;
      setPressed('sound', soundOn);
      if (master) master.gain.value = soundOn ? 0.6 : 0;
      if (!soundOn) stopName();
    } else if (action === 'names') {
      namesOn = !namesOn;
      setPressed('names', namesOn);
      if (!namesOn) stopName();
    } else if (action === 'fullscreen') {
      enterFullscreen();
    }
    // A mouse click leaves focus on the button, which would swallow the child's key presses.
    if (e.detail > 0) b.blur();
  });
})();
