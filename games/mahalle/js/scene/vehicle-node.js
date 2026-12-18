// Draws a road vehicle where its agent is; wheels spin with its speed. The drawing is clipped at the tunnel
// mouth at the west end of the road, so a vehicle drives into the hill rather than fading.
(function (M) {
  'use strict';

  /** `new M.VehicleNode(agent, art, wheels)`. */
  function VehicleNode(agent, art, wheels) {
    M.Node.call(this);
    this.agent = agent;
    this.art = art;
    this.wheels = wheels || [];
    this.clip = new M.CropNode();
    this.headlight = M.Effects.glow(5, M.Palette.rgb(0xFFF1B8, 0.95));
    /** Roof beacons of the police car, ambulance and fire truck: they flash while it is on a call. */
    this.beacons = [];
    this.flash = 0;
    this.clip.addChild(art);
    this.addChild(this.clip);
    this.headlight.position = M.pt(agent.length / 2 - 2, 16);
    this.headlight.zPosition = M.WorldLayout.lightLift;
    this.headlight.alpha = 0;
    art.addChild(this.headlight);
    this.addBeacons();
  }

  VehicleNode.prototype = Object.create(M.Node.prototype);
  VehicleNode.prototype.constructor = VehicleNode;

  Object.assign(VehicleNode.prototype, {
    addBeacons: function () {
      var self = this;
      M.VehicleArt.beacons(this.agent.kind).forEach(function (b) {
        var beacon = M.Effects.glow(4, b.color);
        beacon.position = b.point;
        beacon.zPosition = M.WorldLayout.lightLift;
        beacon.alpha = 0;
        self.art.addChild(beacon);
        self.beacons.push(beacon);
      });
    },

    sync: function (dt, daylight) {
      var agent = this.agent;
      this.headlight.alpha = agent.isParked ? 0 : Math.max(0, 1 - daylight * 2);
      this.position = M.pt(agent.x, agent.y);
      // The mask: a strip 8000 wide and 400 high starting at the tunnel mouth, in this node's space.
      this.clip.maskRect = M.rect(M.WorldLayout.roadStart - agent.x, -200, 8000, 400);
      this.zPosition = M.WorldLayout.zPosition(agent.y);
      this.art.xScale = agent.direction;
      var spin = -agent.speed * dt / 6;
      this.wheels.forEach(function (wheel) { wheel.zRotation += spin; });
      this.flashBeacons(dt);
    },

    flashBeacons: function (dt) {
      if (!this.beacons.length) return;
      var on = this.agent.isOnDuty;
      this.flash += dt;
      var flash = this.flash;
      this.beacons.forEach(function (beacon, index) {
        var phase = Math.floor(flash * 5) % 2 === index;
        beacon.alpha = on && phase ? 1 : 0;
      });
    }
  });

  M.VehicleNode = VehicleNode;
})(globalThis.M);
