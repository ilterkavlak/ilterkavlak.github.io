// One page of the book: puts its background and actors on the stage and moves the story on as they are tapped. Actors stand at a
// point in per cent of the stage (bottom centre), sized in units the style sheet derives from the stage, so a
// rotated or resized screen needs no script.
(function (P) {
  'use strict';

  /** How far a finger may wander on a draggable thing before it is a drag, in CSS pixels. */
  var slop = 12;
  var maxBits = 70;
  /** Drawings narrower or lower than this need their touch pad to be hit, in CSS pixels. */
  var smallSide = 80;

  var moves = {
    bounce: [{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.04,0.98)' }, { transform: 'translateY(0) scale(1.07,0.92)' }, { transform: 'translateY(-5%)' }, { transform: 'none' }],
    jump: [{ transform: 'scale(1.08,0.88)' }, { transform: 'translateY(-38%) scale(0.96,1.06)' }, { transform: 'translateY(0) scale(1.1,0.86)' }, { transform: 'none' }],
    wiggle: [{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }],
    shake: [{ transform: 'none' }, { transform: 'translateX(-5%)' }, { transform: 'translateX(5%)' }, { transform: 'translateX(-4%)' }, { transform: 'translateX(3%)' }, { transform: 'none' }],
    spin: [{ transform: 'none' }, { transform: 'rotate(360deg)' }],
    pop: [{ transform: 'scale(0.75)' }, { transform: 'scale(1.14)' }, { transform: 'none' }],
    grow: [{ transform: 'scale(0.6,0.2)' }, { transform: 'scale(0.94,1.08)' }, { transform: 'none' }],
    /** A pull that does not work: up a little, and back. */
    tug: [{ transform: 'none' }, { transform: 'translateY(-5%) rotate(2deg)' }, { transform: 'translateY(-6%) rotate(-2deg)' }, { transform: 'none' }],
    /** Leaning back to pull. */
    lean: [{ transform: 'none' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(12deg)' }, { transform: 'none' }],
    tumble: [{ transform: 'none' }, { transform: 'translate(8%,-22%) rotate(70deg)' }, { transform: 'translate(10%,6%) rotate(82deg)', offset: 0.45 }, { transform: 'translate(10%,6%) rotate(80deg)', offset: 0.75 }, { transform: 'none' }],
    set: [{ transform: 'none', opacity: 1 }, { transform: 'translateY(60%)', opacity: 0 }],
    nod: [{ transform: 'none' }, { transform: 'translateY(3%) rotate(4deg)' }, { transform: 'none' }, { transform: 'translateY(3%) rotate(4deg)' }, { transform: 'none' }],
    swim: [{ transform: 'none' }, { transform: 'translate(22%,-7%) rotate(-7deg)' }, { transform: 'translate(34%,2%) rotate(5deg)' }, { transform: 'none' }],
    fly: [{ transform: 'none' }, { transform: 'translate(-34%,-55%) rotate(-12deg)' }, { transform: 'translate(38%,-85%) rotate(12deg)' }, { transform: 'none' }]
  };
  var lengths = { tug: 900, lean: 900, tumble: 1800, set: 1500, spin: 800, swim: 1500, fly: 1900, grow: 700, jump: 620 };

  // An actor: a drawing on the page that can be tapped.

  function Actor(stage, spec) {
    this.stage = stage;
    this.spec = Object.assign({}, spec);
    this.id = spec.id || spec.pic;
    /** The id of the actor this one sits on, lies in or hangs from. */
    this.on = spec.on || null;
    this.options = Object.assign({}, spec.with);
    this.isGone = false;
    var node = this.node = stage.doc.createElement('div');
    node.className = 'actor' + (spec.still ? ' is-still' : '') + (spec.idle ? ' idle-' + spec.idle : '') + (spec.light ? ' is-light' : '');
    node.dataset.id = this.id;
    node.innerHTML = '<span class="touch"></span><span class="idle"><span class="art"></span></span>';
    this.art = node.querySelector('.art');
    /** The number that points at it while the story waits for it: a twin in front of everything. */
    this.mark = stage.doc.createElement('div');
    this.mark.className = 'actor mark is-gone';
    this.mark.innerHTML = '<span class="badge"></span>';
    if (spec.badge) this.mark.style.setProperty('--badge', spec.badge + '%');
    this.place(spec.at, spec.p);
    if (spec.flip) this.flip(true);
    if (spec.pad) node.style.setProperty('--pad', spec.pad + '%');
    node.style.setProperty('--delay', -(stage.actors.length % 7) * 0.61 + 's');
    this.draw();
    if (spec.hidden) this.hide();
    if (!spec.still) {
      node.setAttribute('role', 'button');
      this.rename(spec.name || this.id);
      node.tabIndex = 0;
    }
  }

  Actor.prototype = {
    /**
     * Stands the actor at [x, y, width] in landscape and `portrait`, or the same per cents, in portrait. An actor
     * that is `on` another keeps its distance to it in units, so the two stay together on a screen of any shape.
     */
    place: function (at, portrait) {
      var p = portrait || at, on = this.on && this.stage.specOf(this.on);
      var base = on ? on.at : at, portraitBase = on ? on.p || on.at : p;
      var w = at[2] || this.width || this.spec.w || 200, pw = p[2] || this.portraitWidth || this.spec.w || w;
      this.width = w;
      this.portraitWidth = pw;
      var values = {
        lx: base[0], ly: base[1], lw: w, ldx: (at[0] - base[0]) * 16, ldy: (at[1] - base[1]) * 10,
        px: portraitBase[0], py: portraitBase[1], pw: pw, pdx: (p[0] - portraitBase[0]) * 10, pdy: (p[1] - portraitBase[1]) * 16
      };
      values.lz = this.spec.z != null ? this.spec.z : Math.round(at[1]);
      values.pz = this.spec.z != null ? this.spec.z : Math.round(p[1]);
      [this.node, this.mark].forEach(function (node) {
        for (var name in values) node.style.setProperty('--' + name, values[name]);
      });
    },

    draw: function () {
      var picture = P.pictures[this.spec.pic];
      this.node.style.setProperty('--ratio', picture.width / picture.height);
      this.mark.style.setProperty('--ratio', picture.width / picture.height);
      this.art.innerHTML = P.svg(this.spec.pic, this.options);
    },

    /** Draws the actor again with some options changed, e.g. set({ mood: 'asleep' }). */
    set: function (options) {
      Object.assign(this.options, options);
      this.draw();
      return this;
    },

    /** Changes the picture itself, e.g. an egg into a chick. */
    become: function (pic, options) {
      this.spec = Object.assign({}, this.spec, { pic: pic });
      this.options = Object.assign({}, options);
      this.draw();
      return this;
    },

    /** Changes what it is, e.g. from "egg" to "chick". */
    rename: function (name) {
      this.name = name;
      this.node.setAttribute('aria-label', P.label(name));
      return this;
    },

    /** Plays one of `moves` once. */
    act: function (move, milliseconds) {
      this.art.animate(moves[move], { duration: milliseconds || lengths[move] || 560, easing: 'ease-in-out' });
      return this;
    },

    flip: function (on) { this.art.parentNode.style.setProperty('scale', on ? '-1 1' : 'none'); },

    hide: function () {
      this.isGone = true;
      this.node.classList.add('is-gone');
      this.node.setAttribute('aria-hidden', 'true');
      this.node.tabIndex = -1;
      this.stage.point();
      return this;
    },

    show: function (move) {
      this.isGone = false;
      this.node.classList.remove('is-gone');
      this.node.removeAttribute('aria-hidden');
      if (!this.spec.still) this.node.tabIndex = 0;
      this.act(move || 'pop');
      this.stage.point();
      return this;
    },

    get isSmall() {
      var box = this.art.getBoundingClientRect();
      return Math.min(box.width, box.height) < smallSide;
    },

    /** The middle of the drawing, in CSS pixels from the stage's corner. */
    centre: function () {
      var box = this.art.getBoundingClientRect(), stage = this.stage.layer.getBoundingClientRect();
      return { x: box.left + box.width / 2 - stage.left, y: box.top + box.height / 2 - stage.top, width: box.width, height: box.height };
    },

    /** Walks, floats or swims to a new place and stays there, then calls `after`. */
    moveTo: function (at, portrait, milliseconds, after) {
      var from = this.node.getBoundingClientRect();
      if (this.walk) this.walk.cancel();
      this.place(at, portrait);
      var to = this.node.getBoundingClientRect(), time = milliseconds || 900, self = this;
      var walk = this.walk = this.node.animate([{ transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px)' }, { transform: 'none' }], { duration: time, easing: 'ease-in-out' });
      if (after) this.stage.after(time, function () { if (self.walk === walk) after(); });
      return this;
    },

    /** Flies to the middle of another actor, shrinking, and is gone. */
    flyInto: function (target, after) {
      var a = this.centre(), b = target.centre(), dx = b.x - a.x, dy = b.y - a.y, self = this;
      var start = this.dragged ? 'translate(' + this.dragged.x + 'px,' + this.dragged.y + 'px)' : 'none';
      if (this.dragged) { dx += this.dragged.x; dy += this.dragged.y; }
      this.dragged = null;
      this.node.style.transform = '';
      this.node.animate([{ transform: start, opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.45)', opacity: 0.9 }], { duration: 520, easing: 'ease-in-out', fill: 'forwards' });
      this.isGone = true;
      this.stage.after(520, function () { self.hide(); after(); });
    },

    burst: function (pic, count, options) {
      var c = this.centre();
      this.stage.burst(c.x, c.y, pic, count, options);
      return this;
    }
  };

  // The stage

  function targets(line) { return [].concat(line.tap || []); }

  /** How many taps a line takes. */
  function tapsOf(line) { return line.times || (line.any ? 1 : targets(line).length); }

  /** Whether a tap on this actor is one the line still waits for. */
  function isOpenTo(state, actor) {
    return state.taps < tapsOf(state.line) && targets(state.line).indexOf(actor.id) >= 0 && (state.line.times || state.by.indexOf(actor.id) < 0);
  }

  /** `services` are `{ say(sound, word), onTale() }`. */
  function Stage(root, page, services) {
    this.doc = root.ownerDocument;
    this.win = this.doc.defaultView;
    this.root = root;
    this.page = page;
    this.services = services;
    this.actors = [];
    this.timers = [];
    this.bits = 0;
    /** How far the story is: each line of the page, the taps it has had and by whom, and whether it has happened. */
    var number = 0;
    this.lines = page.tale.map(function (line) { return { line: line, number: line.tap ? number += 1 : null, taps: 0, by: [], isDone: !line.tap }; });
    this.isClosed = false;
    root.innerHTML = P.scenerySvg(page.place) +
      (page.rain ? '<div class="rain"></div>' : '') + '<div class="actors"><div class="shade"></div></div>';
    this.shadeNode = root.querySelector('.shade');
    this.layer = root.querySelector('.actors');
    var self = this;
    page.actors.forEach(function (spec) { self.add(spec); });
    if (page.open) page.open(this);
    this.point();
    this.blink();
  }

  Stage.prototype = {
    add: function (spec) {
      var actor = new Actor(this, spec);
      this.actors.push(actor);
      this.layer.appendChild(actor.node);
      this.layer.appendChild(actor.mark);
      if (!spec.still) this.listen(actor);
      return actor;
    },

    specOf: function (id) {
      return this.page.actors.find(function (spec) { return (spec.id || spec.pic) === id; });
    },

    /** The actor with this id. */
    get: function (id) {
      return this.actors.find(function (actor) { return actor.id === id; });
    },

    /** Runs `work` later, unless the page has been turned. */
    after: function (milliseconds, work) {
      var self = this;
      this.timers.push(this.win.setTimeout(function () {
        if (self.isClosed) return;
        work();
      }, milliseconds));
    },

    /** Darkens the page: 0 is day, 1 is deep night. Lights stay bright. */
    shade: function (amount) { this.shadeNode.style.opacity = amount; },

    /** The lines still to be told. A free one is passed over once a later one has happened. */
    get waiting() {
      return this.lines.filter(function (state, i, lines) {
        return !state.isDone && !(state.line.free && lines.slice(i + 1).some(function (later) { return later.line.tap && later.taps; }));
      });
    },

    /** The line the story waits for, or null at its end. */
    get current() { return this.waiting[0] || null; },

    /** The line a tap on this actor carries on: any that is still open, unless it needs the ones before it. */
    lineFor: function (actor) {
      var waiting = this.waiting;
      var i = waiting.findIndex(function (state) { return isOpenTo(state, actor); });
      if (i < 0) return null;
      var isEarly = waiting[i].line.needs && waiting.slice(0, i).some(function (state) { return !state.line.free; });
      return isEarly ? null : waiting[i];
    },

    /** Puts the current line's number on what it is about; no number where the child counts, only the mark. */
    point: function () {
      var state = this.current;
      this.actors.forEach(function (actor) {
        var isIt = !!state && !actor.isGone && isOpenTo(state, actor);
        actor.mark.classList.toggle('is-gone', !isIt);
        if (isIt) actor.mark.firstChild.textContent = state.line.words === P.numbers ? '' : state.number;
      });
    },

    listen: function (actor) {
      var self = this, node = actor.node, press = null;
      function release(cancelled) {
        var last = press;
        press = null;
        node.classList.remove('is-held');
        if (!last || !actor.spec.give || actor.isGone) return;
        if (!last.dragging) {
          if (!cancelled) self.tap(actor); else if (actor.dragged) self.sendBack(actor);
          return;
        }
        var target = self.get(actor.spec.give), a = actor.centre(), b = target.centre();
        if (!cancelled && Math.abs(a.x - b.x) < b.width / 2 + a.width / 2 && Math.abs(a.y - b.y) < b.height / 2 + a.height / 2) self.tap(actor);
        else self.sendBack(actor);
      }
      actor.press = function (e) {
        if (press) return;
        if (!actor.spec.give) { self.tap(actor); return; }
        // Caught on its way back from a missed drag: go on from where it is now.
        var from = node.getBoundingClientRect();
        if (actor.back) actor.back.cancel();
        var home = node.getBoundingClientRect(), x = from.left - home.left, y = from.top - home.top;
        press = { id: e.pointerId, x: e.clientX, y: e.clientY, fromX: x, fromY: y, dragging: false };
        if (x || y) carry(x, y);
        node.classList.add('is-held');
        try { node.setPointerCapture(e.pointerId); } catch (err) {}
      };
      function carry(x, y) {
        actor.dragged = { x: x, y: y };
        actor.mark.style.transform = node.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      }
      function drag(e) {
        var x = e.clientX - press.x, y = e.clientY - press.y;
        if (!press.dragging && Math.hypot(x, y) < slop) return;
        press.dragging = true;
        carry(press.fromX + x, press.fromY + y);
      }
      actor.mark.firstChild.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        actor.press(e);
      });
      node.addEventListener('pointerdown', function (e) {
        if (actor.isGone || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.preventDefault();
        (e.target.className === 'touch' && actor.isSmall ? self.nearest(e.clientX, e.clientY) : actor).press(e);
      });
      node.addEventListener('pointermove', function (e) { if (press && e.pointerId === press.id) drag(e); });
      node.addEventListener('pointerup', function (e) {
        if (!press || e.pointerId !== press.id) return;
        drag(e);
        release(false);
      });
      node.addEventListener('pointercancel', function (e) { if (press && e.pointerId === press.id) release(true); });
      node.addEventListener('lostpointercapture', function (e) { if (press && e.pointerId === press.id) release(true); });
      node.addEventListener('keydown', function (e) {
        if ((e.code !== 'Enter' && e.code !== 'Space') || e.repeat || actor.isGone) return;
        e.preventDefault();
        self.tap(actor);
      });
      // Screen readers click without a pointer.
      node.addEventListener('click', function (e) { if (e.detail === 0 && !actor.isGone) self.tap(actor); });
    },

    /** The small actor whose touch pad has its middle closest to a point, for things so close that their pads overlap. */
    nearest: function (x, y) {
      var best = null, distance = Infinity;
      this.actors.forEach(function (actor) {
        if (actor.isGone || actor.spec.still || !actor.isSmall) return;
        var box = actor.node.querySelector('.touch').getBoundingClientRect();
        var d = Math.hypot(box.left + box.width / 2 - x, box.top + box.height / 2 - y);
        if (d < distance) { best = actor; distance = d; }
      });
      return best;
    },

    sendBack: function (actor) {
      var from = actor.node.style.transform;
      actor.dragged = null;
      actor.mark.style.transform = actor.node.style.transform = '';
      actor.back = actor.node.animate([{ transform: from }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    },

    /** What a tap does: the thing's real sound and its name, a movement, and what the story has for it. */
    tap: function (actor) {
      var spec = actor.spec, self = this, state = this.lineFor(actor), line = state && state.line, n = 0;
      if (state) {
        state.by.push(actor.id);
        n = state.taps += 1;
      }
      if (line && line.words) this.services.say(line.sound || null, line.words[n - 1]);
      else this.services.say(line && line.sound || P.soundOf(actor), actor.name);
      if (spec.give) {
        if (!state) {
          if (actor.dragged) this.sendBack(actor); else actor.act('wiggle');
          return;
        }
        var target = this.get(spec.give);
        actor.flyInto(target, function () {
          target.act('bounce');
          if (line.does) line.does(self, actor, n);
          settle();
        });
        refresh();
      } else {
        actor.act(line && line.move || spec.move || 'bounce');
        if (line && line.does) line.does(this, actor, n);
        else if (!line && spec.tap) spec.tap(this, actor);
        if (line && line.takes && n >= tapsOf(line)) { this.after(line.takes, settle); refresh(); } else settle();
      }

      /** What the tap started can be seen; after the last one the line has happened. */
      function settle() {
        if (state && n >= tapsOf(line)) state.isDone = true;
        refresh();
      }
      function refresh() {
        self.point();
        if (state) self.services.onTale();
      }
    },

    /** Little pictures flying out from a point (CSS pixels on the stage). Options: spread, fall, size. */
    burst: function (x, y, pic, count, options) {
      var o = options || {}, wide = this.layer.clientWidth, high = this.layer.clientHeight;
      var unit = wide > high ? Math.min(wide / 1600, high / 1000) : Math.min(wide / 1000, high / 1600);
      var self = this;
      for (var i = 0; i < count && this.bits < maxBits; i++) {
        var bit = this.doc.createElement('span');
        var size = (o.size || 54) * (0.7 + Math.random() * 0.6) * unit, turn = Math.PI * 2 * (i + Math.random() * 0.6) / count, far = (o.spread || 130) * (0.6 + Math.random() * 0.7) * unit;
        bit.className = 'bit';
        bit.style.cssText = 'left:' + (x - size / 2) + 'px;top:' + (y - size / 2) + 'px;width:' + size + 'px';
        bit.innerHTML = P.svg(pic, o.with);
        this.layer.appendChild(bit);
        this.bits += 1;
        var dx = o.fall ? (Math.random() - 0.5) * far * 2 : Math.cos(turn) * far, dy = o.fall ? far * 2.2 : Math.sin(turn) * far - far * 0.4;
        bit.animate([{ transform: 'scale(0.3)', opacity: 0 }, { transform: 'translate(' + dx * 0.6 + 'px,' + dy * 0.6 + 'px) scale(1)', opacity: 1, offset: 0.35 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (Math.random() * 80 - 40) + 'deg) scale(0.8)', opacity: 0 }],
          { duration: 900 + Math.random() * 500, easing: 'ease-out' }).onfinish = (function (node) { return function () { node.remove(); self.bits -= 1; }; })(bit);
      }
    },

    /** Now and then somebody blinks. */
    blink: function () {
      var self = this;
      this.after(1400 + Math.random() * 2200, function () {
        var eyes = self.layer.querySelectorAll('.actor:not(.is-gone) .eye');
        var svg = eyes.length && eyes[Math.floor(Math.random() * eyes.length)].closest('svg');
        if (svg) {
          svg.classList.add('is-blinking');
          self.after(150, function () { svg.classList.remove('is-blinking'); });
        }
        self.blink();
      });
    },

    close: function () {
      var win = this.win;
      this.isClosed = true;
      this.timers.forEach(function (timer) { win.clearTimeout(timer); });
      this.root.innerHTML = '';
    }
  };

  P.moves = moves;
  P.Stage = Stage;
})(globalThis.P);
