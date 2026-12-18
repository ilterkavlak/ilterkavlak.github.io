// Things that happen across districts: fires, ambulance and police trips, children running to the ice-cream van.
(function (M) {
  'use strict';

  function stop(x, wait, o) { return new M.VehicleAgent.Stop(x, wait, o); }

  Object.assign(M.TownScene.prototype, {
    vehicle: function (kind) {
      return this.town.traffic.vehicles.find(function (v) { return v.kind === kind; }) || null;
    },

    /** Smoke rises from a chimney and the fire truck races there, sprays, and drives home. */
    callFireTruck: function () {
      var truck = this.vehicle('fireTruck');
      if (this.activeFire || !truck || !truck.isFree) return;
      this.startFire();
      this.dispatchFireTruck();
    },

    /** Smoke rises from a chimney and keeps rising until the fire is put out. */
    startFire: function () {
      if (this.activeFire) return;
      var chimney = this.town.random.randomElement(this.chimneys);
      if (!chimney) return;
      this.activeFire = { point: chimney, smoke: this.effects.smoke(chimney, 3600, { color: M.Palette.rgb(0x8A8F99) }) };
    },

    /** The town's fire truck goes to the fire, if there is one and nobody else is on the way. */
    dispatchFireTruck: function () {
      var truck = this.vehicle('fireTruck');
      if (!this.activeFire || !truck || !truck.isFree) return;
      var chimney = this.activeFire.point, home = M.WorldLayout.fireStationX;
      truck.send([
        stop(chimney.x, 7, { tag: 'fire' }),
        stop(home, 0, { park: true, tag: 'fire-home', direction: home >= chimney.x ? 1 : -1 })
      ], chimney.x >= truck.x ? 1 : -1);
    },

    /** A fire truck's hose at `nozzle` sprays the fire for `seconds`, and it goes out; `then` runs then. sprayFire(nozzle, seconds, {then}). */
    sprayFire: function (nozzle, seconds, o) {
      var self = this, done = (o && o.then) || function () {};
      var fire = this.activeFire;
      if (!fire) return;
      this.effects.spray(nozzle, fire.point, seconds);
      this.play('spray');
      this.after(seconds + 0.2, function () {
        self.putOutFire();
        done();
      });
    },

    /** The smoke dies away and hearts rise over the fire crew. */
    putOutFire: function () {
      var fire = this.activeFire;
      if (!fire) return;
      this.effects.stop(fire.smoke);
      this.activeFire = null;
      var truck = this.vehicle('fireTruck');
      var crew = truck && Math.abs(truck.x - fire.point.x) < 300 ? M.pt(truck.x, truck.y + 70) : fire.point;
      this.effects.hearts(crew);
      this.play('up');
    },

    callAmbulance: function () {
      var ambulance = this.vehicle('ambulance');
      if (!ambulance || !ambulance.isFree) return;
      var chimney = this.town.random.randomElement(this.chimneys);
      var target = chimney ? chimney.x : M.WorldLayout.hospitalX - 1200, home = M.WorldLayout.hospitalX;
      ambulance.send([
        stop(target, 4, { tag: 'patient' }),
        stop(home, 0, { park: true, tag: 'ambulance-home', direction: home >= target ? 1 : -1 })
      ], target >= ambulance.x ? 1 : -1);
    },

    callPolice: function () {
      var police = this.vehicle('policeCar');
      if (!police || !police.isFree) return;
      police.send([stop(M.WorldLayout.policeStationX - 1, 0, { park: true, tag: 'patrol-home' })], 1);
    },

    /** Children nearby run to `point` (the ice-cream van, a balloon seller) and stay a moment. callChildren(point, {radius = 900}). */
    callChildren: function (point, o) {
      var radius = o && o.radius != null ? o.radius : 900;
      this.town.summon(['child'], point, radius, 8);
    }
  });
})(globalThis.M);
