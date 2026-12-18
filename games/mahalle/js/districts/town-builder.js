// TownBuilder.swift
(function (M) {
  'use strict';

  /** Builds the town in drawing order: ground and sky first, then each district, then the people. */
  M.TownBuilder = {
    build: function (scene) {
      M.Terrain.build(scene);
      M.Sky.build(scene);
      M.Streets.build(scene);
      M.SeaDistrict.build(scene);
      M.HillTownDistrict.build(scene);
      M.ParkDistrict.build(scene);
      M.CityBlockDistrict.build(scene);
      M.ConstructionDistrict.build(scene);
      M.SkyTraffic.build(scene);
      M.Population.build(scene);
    }
  };
})(globalThis.M);
