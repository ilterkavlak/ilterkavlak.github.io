// Things that move only by physics (balls, popped-out bread): the drawing follows the body, lifted by its
// height above the ground, rolling as it goes, with its shadow staying on the ground.
(function (M) {
  'use strict';

  function LooseBinding(node, art, body, shadow) {
    this.node = node;
    this.art = art;
    this.body = body;
    this.shadow = shadow;
    this.last = M.pt(body.position.x, body.position.y);
  }

  LooseBinding.prototype.sync = function () {
    var body = this.body, p = body.position;
    this.node.position = M.pt(p.x, p.y + body.height);
    this.node.zPosition = M.TownScene.depth(p);
    this.shadow.position = p;
    this.shadow.zPosition = this.node.zPosition - 0.01;
    this.shadow.setScale(Math.max(0.4, 1 - body.height / 120));
    if (body.shape && body.shape.type === 'circle') this.art.zRotation -= (p.x - this.last.x) / body.shape.radius;
    this.last = M.pt(p.x, p.y);
  };

  M.LooseBinding = LooseBinding;

  var TownScene = M.TownScene;
  /** How deep something standing at `point` is drawn: among the boats on the sea, by depth on land. */
  TownScene.depth = function (point) {
    return M.WorldLayout.surface(point) === 'sea' ? M.SeaDistrict.seaZ(point.y) : M.WorldLayout.zPosition(point.y);
  };

  /** A kick: off along the ground in `direction` and up, as hard as `strength`. kick(body, direction, strength). */
  TownScene.kick = function (body, direction, strength) {
    var length = Math.max(0.001, Math.sqrt(direction.dx * direction.dx + direction.dy * direction.dy));
    body.push({ dx: direction.dx / length * strength * body.mass, dy: direction.dy / length * strength * 0.5 * body.mass },
      { up: strength * 0.8 * body.mass });
  };

  Object.assign(TownScene.prototype, {
    depth: function (point) { return TownScene.depth(point); },

    /**
     * Adds a loose physical thing: `art` is drawn centred on the body, which starts resting at `point`.
     * Walking into it pushes it. It is a light, bouncy ball on open land; set the body's mass, restitution
     * and surfaces for anything else. Returns `[thing, body]` (also as `.thing` and `.body`).
     * addLoose(kind, art, point, radius, action) with action(body) → action.
     */
    addLoose: function (kind, art, point, radius, action) {
      var body = this.town.physics.add({ type: 'circle', radius: radius }, 'dynamic', point, radius * 2);
      body.surfaces = new Set(['grass', 'sand', 'paving', 'dirt']);
      body.restitution = 0.55;
      body.friction = 1.6;
      body.drag = 0.2;
      var node = new M.Node();
      art.anchorPoint = M.pt(0.5, 0.5);
      art.position = M.pt(0, radius);
      node.addChild(art);
      var shadow = M.Effects.groundShadow(radius * 2.4);
      this.addChild(shadow);
      var thing = this.addThing(kind, node, point, function () { return action(body); }, { hitPadding: 12 });
      var binding = new LooseBinding(node, art, body, shadow);
      this.looseBindings.push(binding);
      binding.sync();
      var result = [thing, body];
      result.thing = thing;
      result.body = body;
      return result;
    },

    /**
     * Throws a loose `kind` out from `height` above `ground` (goods out of a shop): it flies, lands, bounces
     * and slides to a stop. It is cleared away after a minute. throwOut(kind, art, ground, height).
     */
    throwOut: function (kind, art, ground, height) {
      var self = this;
      var loose = this.addLoose(kind, art, ground, 7, function (body) {
        TownScene.kick(body, { dx: 0, dy: -1 }, 40);
        return M.A.sequence([self.sound('pop'), M.A.wait(0.5)]);
      });
      var thing = loose[0], body = loose[1];
      body.mass = 0.3;
      body.restitution = 0.3;
      // Bread, fruit and books slide to a stop rather than roll.
      body.friction = 4;
      body.height = height;
      body.velocity = { dx: this.town.random.double(-60, 60), dy: -this.town.random.double(20, 50) };
      body.verticalSpeed = 110;
      this.clearAway(thing, 60);
      return body;
    },

    /** Clears a loose thing away after `seconds`, once nobody can see it. clearAway(thing, seconds). */
    clearAway: function (thing, seconds) {
      var self = this;
      this.after(seconds, function () {
        var binding = self.looseBindings.find(function (b) { return b.node === thing.node; });
        if (!binding) return;
        if (self.rig.visibleRect.contains(binding.body.position)) return self.clearAway(thing, 10);
        self.removeLoose(thing);
      });
    },

    /** Takes a loose thing out of the town (cleared away). */
    removeLoose: function (thing) {
      var index = this.looseBindings.findIndex(function (b) { return b.node === thing.node; });
      if (index < 0) return;
      var binding = this.looseBindings.splice(index, 1)[0];
      this.town.physics.remove(binding.body);
      binding.node.removeFromParent();
      binding.shadow.removeFromParent();
      this.unregister(thing);
    }
  });
})(globalThis.M);
