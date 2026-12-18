// Keeps a free vehicle's drawing on its body: lifted by its height, facing its heading, sorted at its depth,
// with its wheels turning as it moves.
(function (M) {
  'use strict';

  /** `new M.FreeVehicleBinding(node, vehicle, wheels, depth)`; `depth(point)` gives the z to draw at. */
  function FreeVehicleBinding(node, vehicle, wheels, depth) {
    this.node = node;
    this.vehicle = vehicle;
    this.wheels = wheels || [];
    this.depth = depth;
    this.last = M.pt(vehicle.body.position.x, vehicle.body.position.y);
  }

  FreeVehicleBinding.prototype.sync = function () {
    var body = this.vehicle.body, heading = this.vehicle.heading;
    this.node.position = M.pt(body.position.x, body.position.y + body.height);
    this.node.zPosition = this.depth(body.position);
    this.node.xScale = heading * Math.abs(this.node.xScale === 0 ? 1 : this.node.xScale);
    var travelled = body.position.x - this.last.x;
    // The drawing is mirrored when it faces left: turn the wheels by the distance driven forward.
    this.wheels.forEach(function (wheel) { wheel.zRotation -= travelled * heading / 8; });
    this.last = M.pt(body.position.x, body.position.y);
  };

  M.FreeVehicleBinding = FreeVehicleBinding;

  var TownScene = M.TownScene;
  Object.assign(TownScene.prototype, {
    /** Makes a placed thing's drawing follow `vehicle`'s body from now on. makeDrivable(thing, vehicle, {wheels, depth}). */
    makeDrivable: function (thing, vehicle, o) {
      var depth = (o && o.depth) || TownScene.depth;
      if (!(thing.node instanceof M.Sprite)) {
        var look = new M.Node();
        thing.node.children.slice().forEach(function (child) { look.addChild(child); });
        thing.node.addChild(look);
        thing.actionNode = look;
      }
      var binding = new FreeVehicleBinding(thing.node, vehicle, (o && o.wheels) || [], depth);
      this.freeBindings.push(binding);
      binding.sync();
    },

    /** Adds a free vehicle standing where `thing` was placed. addFreeVehicle(kind, thing, spec, {wheels, depth}). */
    addFreeVehicle: function (kind, thing, spec, o) {
      var vehicle = this.town.addFreeVehicle(kind, spec, thing.node.position);
      this.makeDrivable(thing, vehicle, o);
      return vehicle;
    },

    /** The free vehicle a thing stands for, if it is one. */
    freeVehicle: function (thing) {
      var binding = this.freeBindings.find(function (b) { return b.node === thing.node; });
      return binding ? binding.vehicle : null;
    }
  });
})(globalThis.M);
