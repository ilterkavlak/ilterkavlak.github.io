// CityBlockDistrict.swift
(function (M) {
  'use strict';

  /**
   * The city block east of the park: public services, shops for cars, apartments and the bus stop
   * below the road; the railway, tunnel and station above it.
   */
  M.CityBlockDistrict = {
    build: function (scene) {
      M.CityStreet.build(scene);
      // The railway first: the hill apartment's door joins the path above the rails it lays.
      M.TrainLine.build(scene);
      M.CityBuildings.build(scene);
    }
  };
})(globalThis.M);
