// WorldLayout.swift: the town's fixed geography, and Surface.
(function (M) {
  'use strict';

  /** ClosedRange<CGFloat>: `lowerBound...upperBound`. */
  function ClosedRange(lowerBound, upperBound) {
    this.lowerBound = lowerBound;
    this.upperBound = upperBound;
  }
  ClosedRange.prototype = {
    contains: function (x) { return x >= this.lowerBound && x <= this.upperBound; },
    overlaps: function (other) { return this.lowerBound <= other.upperBound && other.lowerBound <= this.upperBound; }
  };
  M.ClosedRange = ClosedRange;
  M.closedRange = function (lowerBound, upperBound) { return new ClosedRange(lowerBound, upperBound); };

  /** What the ground is made of at a point (`WorldLayout.surface(at:)`). `'none'` is off the ground: sky, or
   *  beyond the world's edges. */
  M.Surface = {
    allCases: ['grass', 'sand', 'paving', 'road', 'rails', 'dirt', 'sea', 'pond', 'none'],

    /** How strongly the ground holds back something rolling or sliding on it, relative to grass. */
    grip: function (surface) {
      switch (surface) {
        case 'sand': return 2.2;
        case 'grass': case 'none': return 1;
        case 'dirt': return 1.4;
        case 'paving': return 0.6;
        case 'road': return 0.5;
        case 'rails': return 1.2;
        case 'sea': case 'pond': return 3;
      }
      return 1;
    }
  };

  /** Fixed geography of the town, in world points (origin bottom-left). Districts left to right:
   *  sea and beach, promenade, hill town above the main road with the park below it, city block,
   *  construction site. */
  var W = {};
  W.size = M.size(5600, 1200);
  W.horizon = 760;

  W.seaRight = 1480;
  W.promenade = M.closedRange(880, 1460);
  W.hillTown = M.closedRange(1460, 3400);
  W.park = M.closedRange(1460, 3400);
  W.cityBlock = M.closedRange(3400, 4520);
  W.construction = M.closedRange(4520, 5600);

  W.roadStart = 1460;
  W.roadBottom = 400;
  W.roadTop = 470;
  W.laneEastY = 418;
  W.laneWestY = 452;
  W.sidewalkBottomY = 388;
  W.sidewalkTopY = 482;
  W.crosswalks = [2420, 3640];
  W.busStopX = 4300;
  /** Where the bus halts: just past the shelter, by the people waiting at the curb. */
  W.busHaltX = 4390;
  /** The bus door's distance ahead of the bus's centre; `VehicleArt.bus` draws it there. */
  W.busDoorOffset = 72;
  W.fireStationX = 3120;
  W.policeStationX = 3580;
  W.hospitalX = 3920;
  /** Vehicles parked at a building above the road stand here; below the road, at `parkedBelowY`. */
  W.parkedAboveY = 500;
  W.parkedBelowY = 330;

  W.trackY = 520;
  /** Where the train runs: anyone whose footprint overlaps it is in the train's way. */
  W.trackBand = M.closedRange(W.trackY - 8, W.trackY + 8);
  W.tunnelX = 3420;
  W.stationX = 3900;

  /** The park's curved footpath, a cubic Bézier from the promenade end to the city block; the
   *  terrain draws it and people walk along it. */
  W.parkPath = [M.pt(1460, 190), M.pt(2060, 260), M.pt(2800, 110), M.pt(3400, 170)];

  /** A point on the park path for t in 0…1. */
  W.parkPathPoint = function (t) {
    var p0 = W.parkPath[0], p1 = W.parkPath[1], p2 = W.parkPath[2], p3 = W.parkPath[3];
    var u = 1 - t;
    var a = u * u * u;
    var b = 3 * u * u * t;
    var c = 3 * u * t * t;
    var d = t * t * t;
    return M.pt(a * p0.x + b * p1.x + c * p2.x + d * p3.x, a * p0.y + b * p1.y + c * p2.y + d * p3.y);
  };

  /** The beach's waterline: sea above it, sand below. Runs from the bottom-left corner up to the quay. */
  W.shoreline = function (x) {
    if (x >= W.promenade.lowerBound) return 380;
    return 300 + 80 * (x / W.promenade.lowerBound);
  };

  /** Top of the quay wall along the promenade; the sidewalk on it is dry land. */
  W.quayTop = 392;

  /** The wooden pier reaching into the sea from the quay; people walk on it, not swim. */
  W.pier = M.rect(1125, 380, 50, 180);

  /** Where the green headland behind the quay meets the sea at height `y`: land lies to the right.
   *  `Terrain` draws the headland along this line. */
  W.coastX = function (y) {
    return 1280 + (y - 388) / 2.5;
  };

  W.isInSea = function (point) {
    var waterline = point.x >= W.promenade.lowerBound ? W.quayTop : W.shoreline(point.x);
    return point.x < Math.min(W.seaRight, W.coastX(point.y)) && point.y > waterline && point.y < W.horizon &&
      !W.pier.contains(point);
  };

  /** Height of the green hill behind the main street. */
  W.hillTop = function (x) {
    var t = (x - 1440) / (W.construction.lowerBound - 1440);
    return 560 + 290 * Math.sin(Math.min(Math.max(t, 0), 1) * Math.PI) + 18 * Math.sin(x / 140);
  };

  /** The building site's dirt rises from its left edge to the right as a quadratic curve. */
  W.siteTop = { start: 640, control: 730, end: 700 };

  /** The top edge of the ground (sky above) right of the promenade: the hill, then the building site. */
  W.landTop = function (x) {
    if (x >= W.construction.lowerBound) {
      var t = Math.min(1, (x - W.construction.lowerBound) / (W.size.width - W.construction.lowerBound));
      var u = 1 - t;
      return u * u * W.siteTop.start + 2 * u * t * W.siteTop.control + t * t * W.siteTop.end;
    }
    return Math.min(W.hillTop(x), 470 + Math.max(0, x - 1440) * 1.2);
  };

  /** Height of the distant hills; their left end slopes down to the quay as the bay's coast. */
  W.farRidge = function (x) {
    var headland = 70 * Math.exp(-Math.pow((x - 1480) / 170, 2));
    return Math.min(760 + 50 * Math.sin(x / 260) + 30 * Math.sin(x / 97) + headland, 388 + (x - W.coastX(388)) * 2.5);
  };

  /** Above this the sky shows; below it the hills or the sea are in front. */
  W.skyline = function (x) {
    return Math.max(W.farRidge(x), x < W.seaRight ? W.horizon : W.landTop(x));
  };

  /** The road east of the tunnel mouth: the fence for the cars parked along it. */
  W.drivableRoad = M.rect(W.roadStart, 0, W.size.width - W.roadStart, W.size.height);

  /** The farm on the hilltop, which the tractor never leaves. */
  W.farm = M.rect(3020, 760, 400, 80);

  /** The building site, which its machines never leave. */
  W.site = M.rect(W.construction.lowerBound + 20, W.roadTop + 50, 1050, 180);

  /** The park pond's water: an ellipse. */
  W.pond = { center: M.pt(1800, 290), radii: M.size(160, 56) };

  /** What the ground is at `point`: what may walk, roll or drive there. */
  W.surface = function (point) {
    var x = point.x, y = point.y;
    if (!(x >= 0 && x <= W.size.width && y >= 0)) return 'none';
    if (W.isInSea(point)) return 'sea';
    if (W.pier.contains(point)) return 'paving';
    if (x < W.promenade.lowerBound) return y <= W.shoreline(x) ? 'sand' : 'none';
    if (x < W.roadStart) {
      if (y <= W.quayTop) return 'paving';
      // The green headland behind the quay, up to the top sidewalk.
      return y <= W.sidewalkTopY + 14 && x >= W.coastX(y) ? 'grass' : 'none';
    }
    if (y > W.landTop(x)) return 'none';
    var ox = (x - W.pond.center.x) / W.pond.radii.width, oy = (y - W.pond.center.y) / W.pond.radii.height;
    if (ox * ox + oy * oy < 1) return 'pond';
    if (y > W.roadBottom && y < W.roadTop) return 'road';
    if (y >= W.roadBottom - 25 && y <= W.roadTop + 26) return 'paving';
    // The fire station's forecourt, where the fire truck stands.
    if (Math.abs(x - W.fireStationX) <= 120 && y > W.roadTop && y <= W.parkedAboveY + 20) return 'paving';
    if (x >= W.tunnelX && y >= W.trackY - 10 && y <= W.trackY + 12) return 'rails';
    if (x >= W.construction.lowerBound && y > W.roadTop) return 'dirt';
    if (x >= W.park.upperBound && y < W.roadBottom) return 'paving';
    if (x >= W.park.upperBound && x < W.construction.lowerBound && y > W.roadTop && y <= 556) return 'paving';
    return 'grass';
  };

  /** The sand between the sea and the bottom of the world, left of the promenade. */
  W.isBeach = function (point) {
    return point.x < W.promenade.lowerBound && point.y <= W.shoreline(point.x);
  };

  /** How far a light sorts in front of its owner: under the 0.1 between neighbouring points of depth. */
  W.lightLift = 0.05;
  /** The same for lights on the sea, whose depth band is much thinner (`SeaDistrict.seaZ`). */
  W.seaLightLift = 0.0005;

  W.Layer = {
    sky: -1000,
    skyObjects: -900,
    farBackground: -800,
    ground: -600,
    groundDetail: -500,
    objects: 0,
    effects: 500
  };

  /** Depth sorting: things lower on screen are closer, so they draw on top. */
  W.zPosition = function (y) {
    return W.Layer.objects + (W.size.height - y) * 0.1;
  };

  M.WorldLayout = W;
})(globalThis.M);
