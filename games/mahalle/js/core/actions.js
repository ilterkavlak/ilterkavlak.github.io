// SKAction: looks only. Anything the simulation depends on is timed with scene.after / onTick instead,
// because actions run only in the render loop (never in tests or snapshots).
(function (M) {
  'use strict';

  var easing = {
    linear: function (t) { return t; },
    easeIn: function (t) { return t * t; },
    easeOut: function (t) { return 1 - (1 - t) * (1 - t); },
    easeInEaseOut: function (t) { return (1 - Math.cos(Math.PI * t)) / 2; }
  };

  /**
   * An action is a recipe: `duration`, `timingMode` and `_start(node)`, which returns a runner whose
   * `step(dt)` returns the time left over once it has finished, or -1 while it is still running.
   */
  function Action(duration, start) {
    this.duration = duration;
    this.timingMode = 'linear';
    this._make = start;
  }
  Action.prototype._start = function (node) {
    var ease = easing[this.timingMode] || easing.linear;
    var runner = this._make(node, ease);
    if (!this._composite || ease === easing.linear || !isFinite(this.duration) || this.duration <= 0) return runner;
    // A sequence, group or repeat eases as a whole, as in SpriteKit: its children run on warped time.
    var duration = this.duration, elapsed = 0, warped = 0;
    return {
      step: function (dt) {
        elapsed += dt;
        var target = ease(Math.min(1, elapsed / duration)) * duration;
        var rest = runner.step(target - warped);
        warped = target;
        if (elapsed < duration) return -1;
        if (rest < 0) runner.step(1e-9);
        return elapsed - duration;
      }
    };
  };
  function composite(action) { action._composite = true; return action; }

  /** A timed action that sets the node from eased progress p (0…1) each step; `begin` runs once at the start. */
  function timed(duration, begin, apply) {
    return new Action(duration, function (node, ease) {
      var elapsed = 0, state = null;
      return {
        step: function (dt) {
          if (state === null) state = begin ? begin(node) : {};
          elapsed += dt;
          var t = duration > 0 ? Math.min(1, elapsed / duration) : 1;
          apply(node, ease(t), state);
          return elapsed >= duration ? elapsed - duration : -1;
        }
      };
    });
  }

  /** A relative action: applies the change in eased progress since the last step, so several add up. */
  function relative(duration, apply) {
    return timed(duration, function () { return { last: 0 }; }, function (node, p, state) {
      apply(node, p - state.last);
      state.last = p;
    });
  }

  function instant(work) {
    return new Action(0, function (node) {
      return { step: function (dt) { work(node); return dt; } };
    });
  }

  var A = {
    wait: function (duration, range) {
      return new Action(duration, function () {
        var d = range ? Math.max(0, duration + (Math.random() - 0.5) * range) : duration, elapsed = 0;
        return { step: function (dt) { elapsed += dt; return elapsed >= d ? elapsed - d : -1; } };
      });
    },
    run: function (block) { return instant(function () { block(); }); },
    sequence: function (actions) {
      var total = actions.reduce(function (s, a) { return s + a.duration; }, 0);
      return composite(new Action(total, function (node) {
        var index = 0, current = null;
        return {
          step: function (dt) {
            var left = dt;
            while (index < actions.length) {
              if (!current) current = actions[index]._start(node);
              var rest = current.step(left);
              if (rest < 0) return -1;
              left = rest; current = null; index += 1;
            }
            return left;
          }
        };
      }));
    },
    group: function (actions) {
      var total = actions.reduce(function (m, a) { return Math.max(m, a.duration); }, 0);
      return composite(new Action(total, function (node) {
        var runners = null, done = [], elapsed = 0;
        return {
          step: function (dt) {
            if (!runners) runners = actions.map(function (a) { return a._start(node); });
            elapsed += dt;
            var all = true;
            for (var i = 0; i < runners.length; i++) {
              if (done[i]) continue;
              if (runners[i].step(dt) >= 0) done[i] = true; else all = false;
            }
            return all ? Math.max(0, elapsed - total) : -1;
          }
        };
      }));
    },
    repeat: function (action, count) {
      return composite(new Action(action.duration * count, function (node) {
        var n = 0, current = null;
        return {
          step: function (dt) {
            var left = dt;
            while (n < count) {
              if (!current) current = action._start(node);
              var rest = current.step(left);
              if (rest < 0) return -1;
              left = rest; current = null; n += 1;
              if (action.duration === 0 && n < count) continue;
            }
            return left;
          }
        };
      }));
    },
    repeatForever: function (action) {
      return new Action(Infinity, function (node) {
        var current = null;
        return {
          step: function (dt) {
            var left = dt, guard = 0;
            while (guard++ < 1000) {
              if (!current) current = action._start(node);
              var rest = current.step(left);
              current = rest < 0 ? current : null;
              if (rest < 0 || action.duration === 0) return -1;
              left = rest;
              if (left <= 0) return -1;
            }
            return -1;
          }
        };
      });
    },

    moveBy: function (x, y, duration) {
      return relative(duration, function (node, dp) { node.position = { x: node.position.x + x * dp, y: node.position.y + y * dp }; });
    },
    moveTo: function (point, duration) {
      return timed(duration, function (node) { return { from: node.position }; }, function (node, p, s) {
        node.position = { x: s.from.x + (point.x - s.from.x) * p, y: s.from.y + (point.y - s.from.y) * p };
      });
    },
    moveToX: function (x, duration) {
      return timed(duration, function (node) { return { from: node.position.x }; }, function (node, p, s) {
        node.position = { x: s.from + (x - s.from) * p, y: node.position.y };
      });
    },
    moveToY: function (y, duration) {
      return timed(duration, function (node) { return { from: node.position.y }; }, function (node, p, s) {
        node.position = { x: node.position.x, y: s.from + (y - s.from) * p };
      });
    },
    rotateBy: function (angle, duration) {
      return relative(duration, function (node, dp) { node.zRotation += angle * dp; });
    },
    rotateTo: function (angle, duration, shortestUnitArc) {
      return timed(duration, function (node) {
        var from = node.zRotation, to = angle;
        if (shortestUnitArc) {
          var d = ((to - from) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
          to = from + d;
        }
        return { from: from, to: to };
      }, function (node, p, s) { node.zRotation = s.from + (s.to - s.from) * p; });
    },
    scaleTo: function (scale, duration) { return A.scaleXYTo(scale, scale, duration); },
    scaleXYTo: function (x, y, duration) {
      return timed(duration, function (node) { return { x: node.xScale, y: node.yScale }; }, function (node, p, s) {
        node.xScale = s.x + (x - s.x) * p;
        node.yScale = s.y + (y - s.y) * p;
      });
    },
    scaleXTo: function (x, duration) {
      return timed(duration, function (node) { return { x: node.xScale }; }, function (node, p, s) { node.xScale = s.x + (x - s.x) * p; });
    },
    scaleYTo: function (y, duration) {
      return timed(duration, function (node) { return { y: node.yScale }; }, function (node, p, s) { node.yScale = s.y + (y - s.y) * p; });
    },
    scaleBy: function (factor, duration) {
      return timed(duration, function (node) { return { x: node.xScale, y: node.yScale }; }, function (node, p, s) {
        var k = 1 + (factor - 1) * p;
        node.xScale = s.x * k;
        node.yScale = s.y * k;
      });
    },
    fadeAlphaTo: function (alpha, duration) {
      return timed(duration, function (node) { return { from: node.alpha }; }, function (node, p, s) { node.alpha = s.from + (alpha - s.from) * p; });
    },
    fadeAlphaBy: function (delta, duration) {
      return relative(duration, function (node, dp) { node.alpha += delta * dp; });
    },
    fadeIn: function (duration) { return A.fadeAlphaTo(1, duration); },
    fadeOut: function (duration) { return A.fadeAlphaTo(0, duration); },
    resizeTo: function (width, height, duration) {
      return timed(duration, function (node) { return { w: node.size.width, h: node.size.height }; }, function (node, p, s) {
        node.size = { width: s.w + (width - s.w) * p, height: s.h + (height - s.h) * p };
      });
    },
    removeFromParent: function () { return instant(function (node) { node.removeFromParent(); }); },
    hide: function () { return instant(function (node) { node.isHidden = true; }); },
    unhide: function () { return instant(function (node) { node.isHidden = false; }); },
    /** SKAction.animate(with:timePerFrame:resize:restore:) (resize is ignored: sizes are explicit). */
    animate: function (textures, timePerFrame, resize, restore) {
      var duration = textures.length * timePerFrame;
      return new Action(duration, function (node) {
        var elapsed = 0, original = node.texture;
        return {
          step: function (dt) {
            elapsed += dt;
            var i = Math.min(textures.length - 1, Math.floor(elapsed / timePerFrame));
            node.texture = textures[i];
            if (elapsed >= duration) {
              if (restore) node.texture = original;
              return elapsed - duration;
            }
            return -1;
          }
        };
      });
    },
    /** SKAction.follow(_:asOffset:orientToPath:duration:): constant speed along the path. */
    follow: function (path, asOffset, orientToPath, duration) {
      var points = [];
      path.flatten(24).forEach(function (line) { line.forEach(function (p) { points.push(p); }); });
      var lengths = [0];
      for (var i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + M.distance(points[i - 1], points[i]));
      var total = lengths[lengths.length - 1] || 1;
      function at(d) {
        var j = 1;
        while (j < lengths.length - 1 && lengths[j] < d) j++;
        var span = lengths[j] - lengths[j - 1] || 1, t = (d - lengths[j - 1]) / span;
        var a = points[j - 1], b = points[j] || a;
        return { p: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, angle: Math.atan2(b.y - a.y, b.x - a.x) };
      }
      return timed(duration, function (node) { return { origin: node.position }; }, function (node, p, s) {
        if (!points.length) return;
        var here = at(p * total);
        node.position = asOffset ? { x: s.origin.x + here.p.x - points[0].x, y: s.origin.y + here.p.y - points[0].y } : here.p;
        if (orientToPath) node.zRotation = here.angle;
      });
    },
    /** SKAction.customAction(withDuration:actionBlock:): block(node, elapsedTime). */
    custom: function (duration, block) {
      return new Action(duration, function (node) {
        var elapsed = 0;
        return {
          step: function (dt) {
            elapsed = Math.min(duration, elapsed + dt);
            block(node, elapsed);
            return elapsed >= duration ? 0 : -1;
          }
        };
      });
    }
  };

  /** Sets the timing mode and returns the action, for chaining: `M.A.moveBy(0, 10, 1).timed('easeOut')`. */
  Action.prototype.timed = function (mode) { this.timingMode = mode; return this; };

  M.Action = Action;
  M.A = A;
})(globalThis.M);
