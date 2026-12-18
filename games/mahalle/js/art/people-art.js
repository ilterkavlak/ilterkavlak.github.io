// Port of Art/PeopleArt.swift.
(function (M) {
  'use strict';

  var P = M.Palette;

  /** A texture-key fragment unique to a colour (Swift keys use `CGColor.hashValue`). */
  function sameColor(a, b) {
    if (a == null || b == null) return a == b;
    return M.Palette.key(a) === M.Palette.key(b);
  }

  var thighSize = M.size(6.5, 16);
  /** The shin with its shoe, which sticks out forward. */
  var shinSize = M.size(9.5, 15);
  var torsoSize = M.size(18, 32);
  /** Height of the hips above the bottom of the torso texture; a skirt or a coat hangs below them. */
  var torsoHip = 9;
  var armSize = M.size(5.5, 21);
  var headSize = M.size(22, 26);
  var headCenter = M.pt(11, 10);
  var headRadius = 5.8;
  /** Hip to sole. */
  var legLength = 29;
  /** Hip to shoulder. */
  var torsoHeight = 21;

  /** Outfit(shirt, trousers, {hat, detail, skirt, shoes}). */
  function Outfit(shirt, trousers, o) {
    o = o || {};
    this.shirt = shirt;
    this.trousers = trousers;
    this.hat = o.hat != null ? o.hat : null;
    this.detail = o.detail != null ? o.detail : null;
    this.skirt = o.skirt != null ? o.skirt : null;
    this.shoes = o.shoes != null ? o.shoes : P.rgb(0x3B302B);
  }

  /** Hat cases: plain ones are constants, ones with a colour are functions; each is `{type, color?}`. */
  var Hat = {
    chef: { type: 'chef' }, hardHat: { type: 'hardHat' }, sunHat: { type: 'sunHat' }, flatCap: { type: 'flatCap' },
    nurseCap: { type: 'nurseCap' },
    helmet: function (color) { return { type: 'helmet', color: color }; },
    cap: function (color) { return { type: 'cap', color: color }; },
    swimCap: function (color) { return { type: 'swimCap', color: color }; },
    headscarf: function (color) { return { type: 'headscarf', color: color }; }
  };

  var Detail = {
    coat: { type: 'coat' }, bowTie: { type: 'bowTie' }, bag: { type: 'bag' }, stethoscope: { type: 'stethoscope' },
    apron: function (color) { return { type: 'apron', color: color }; },
    vest: function (color) { return { type: 'vest', color: color }; },
    swimsuit: function (color) { return { type: 'swimsuit', color: color }; }
  };

  var trouserColors = [
    P.rgb(0x3D5A80), P.rgb(0x5B4636), P.darkGrey, P.rgb(0x2F6F8F), P.rgb(0x6B6F7A),
    P.rgb(0x4A5A3A), P.rgb(0x2E3548), P.rgb(0x7A5C48), P.rgb(0x3F4A63),
    P.rgb(0x8A7F70)
  ];
  var shoeColors = [
    P.rgb(0x3B302B), P.rgb(0x2A2A30), P.rgb(0xF2F2F2), P.rgb(0x7A4E32)
  ];

  function outfit(role, look) {
    var shirt = P.clothes[look.shirt];
    var trousers = trouserColors[look.trousers % trouserColors.length];
    var result;
    switch (role) {
      case 'baker':
        result = new Outfit(P.white, P.lightGrey, { hat: Hat.chef, detail: Detail.apron(P.paper) });
        break;
      case 'fisherman': result = new Outfit(P.yellow, trousers, { hat: Hat.sunHat }); break;
      case 'firefighter':
        result = new Outfit(P.red, P.darkGrey, { hat: Hat.helmet(P.yellow), detail: Detail.vest(P.yellow) });
        break;
      case 'policeOfficer':
        result = new Outfit(P.rgb(0x2B4C8C), P.rgb(0x1F2A44), { hat: Hat.cap(P.rgb(0x1F2A44)) });
        break;
      case 'doctor': result = new Outfit(P.blue, trousers, { detail: Detail.stethoscope }); break;
      case 'nurse': result = new Outfit(P.teal, P.teal, { hat: Hat.nurseCap }); break;
      case 'builder':
        result = new Outfit(shirt, P.rgb(0x3D5A80), { hat: Hat.hardHat, detail: Detail.vest(P.orange) });
        break;
      case 'postman':
        result = new Outfit(P.rgb(0x2F8FC9), P.rgb(0x1F2A44), { hat: Hat.cap(P.yellow), detail: Detail.bag });
        break;
      case 'lifeguard': result = new Outfit(P.red, P.yellow, { hat: Hat.sunHat }); break;
      case 'swimmer':
        result = new Outfit(shirt, shirt, { hat: Hat.swimCap(shirt), detail: Detail.swimsuit(shirt) });
        break;
      case 'cyclist': result = new Outfit(shirt, P.rgb(0x2A2A30), { hat: Hat.helmet(P.teal) }); break;
      case 'iceCreamSeller':
        result = new Outfit(P.white, trousers, { hat: Hat.cap(P.pink), detail: Detail.apron(P.pink) });
        break;
      case 'simitSeller':
        result = new Outfit(P.white, trousers, { hat: Hat.flatCap, detail: Detail.vest(P.red) });
        break;
      case 'balloonSeller': result = new Outfit(P.purple, trousers, { hat: Hat.cap(P.yellow) }); break;
      case 'mechanic': result = new Outfit(P.blue, P.blue, { hat: Hat.cap(P.red) }); break;
      case 'gardener': case 'farmer':
        result = new Outfit(P.green, P.rgb(0x3D5A80), { hat: Hat.sunHat });
        break;
      case 'driver':
        result = new Outfit(P.white, P.rgb(0x1F2A44), { hat: Hat.cap(P.rgb(0x1F2A44)) });
        break;
      case 'waiter': result = new Outfit(P.white, P.rgb(0x2A2A30), { detail: Detail.bowTie }); break;
      case 'grandma':
        result = new Outfit(P.clothes[(look.shirt + 6) % 10], P.purple, {
          hat: look.hairStyle < 2 ? Hat.headscarf(P.clothes[look.trousers]) : null,
          skirt: P.darker(P.clothes[(look.trousers + 3) % 10], 0.25)
        });
        break;
      case 'grandpa':
        result = new Outfit(shirt, P.darkGrey, { hat: look.hairStyle < 2 ? Hat.flatCap : null });
        break;
      case 'florist': case 'greengrocer': result = new Outfit(shirt, trousers, { detail: Detail.apron(P.green) }); break;
      case 'sailor': result = new Outfit(P.white, P.rgb(0x1F2A44), { hat: Hat.cap(P.white) }); break;
      case 'pharmacist': result = new Outfit(P.white, trousers, { detail: Detail.coat }); break;
      case 'youngWoman': case 'child':
        result = new Outfit(shirt, trousers);
        if (role === 'youngWoman' || look.hairStyle >= 2) {
          if (look.build === 1) result.skirt = P.clothes[(look.trousers + 4) % 10];
          if (look.build === 2) result.skirt = shirt;
        }
        break;
      default: result = new Outfit(shirt, trousers);
    }
    if (result.detail && result.detail.type === 'swimsuit') {
      result.shoes = P.skin[look.skin];
    } else {
      result.shoes = shoeColors[(look.trousers + look.shirt) % shoeColors.length];
    }
    return result;
  }

  function isBare(outfit) {
    return !!(outfit.detail && outfit.detail.type === 'swimsuit');
  }

  /** Bare legs under a swimsuit or a skirt, trouser legs otherwise. */
  function legColor(outfit, skin) {
    return isBare(outfit) || outfit.skirt != null ? skin : outfit.trousers;
  }

  // Parts

  function thigh(outfit, skin) {
    var color = legColor(outfit, skin);
    return M.TextureCache.texture('person-thigh-' + M.Palette.key(color), thighSize, function (p) {
      p.rect(M.rect(0.4, 0, thighSize.width - 0.8, thighSize.height - 0.3), color, { radius: 3 });
    });
  }

  function shin(outfit, skin) {
    var color = legColor(outfit, skin);
    var key = 'person-shin-' + M.Palette.key(color) + '-' + M.Palette.key(outfit.shoes) + '-' + isBare(outfit);
    return M.TextureCache.texture(key, shinSize, function (p) {
      p.rect(M.rect(0.6, 2.5, 5.4, shinSize.height - 2.5), color, { radius: 2.4 });
      if (isBare(outfit)) {
        p.ellipse(M.rect(0.4, 0.3, 7.5, 3.4), skin);
      } else {
        var shoe = new M.Path();
        shoe.move(M.pt(0.3, 0.3));
        shoe.addLine(M.pt(8.6, 0.3));
        shoe.addQuadCurve(M.pt(6, 4.2), M.pt(9.4, 3.6));
        shoe.addLine(M.pt(0.6, 4.2));
        shoe.closeSubpath();
        p.path(shoe, outfit.shoes);
      }
    });
  }

  function arm(outfit, skin) {
    var bare = isBare(outfit);
    var sleeve = outfit.detail && outfit.detail.type === 'coat' ? P.white : outfit.shirt;
    return M.TextureCache.texture('person-arm-' + M.Palette.key(sleeve) + '-' + M.Palette.key(skin) + '-' + bare, armSize, function (p) {
      if (!bare) {
        p.rect(M.rect(0.3, 5, armSize.width - 0.6, armSize.height - 5.2), sleeve, { radius: 2.4 });
      } else {
        p.rect(M.rect(0.6, 3, armSize.width - 1.2, armSize.height - 3.3), skin, { radius: 2.2 });
      }
      p.ellipse(M.rect(0.6, 0.2, armSize.width - 1.2, 5.4), skin);
    });
  }

  function torso(outfit, role, skin) {
    var key =
      'person-torso-' + role + '-' + M.Palette.key(outfit.shirt) + '-' + M.Palette.key(outfit.trousers) + '-' + M.Palette.key(skin) + '-' +
      (outfit.skirt != null ? M.Palette.key(outfit.skirt) : 0);
    return M.TextureCache.texture(key, torsoSize, function (p) {
      var hip = torsoHip;
      if (outfit.skirt != null) {
        p.polygon([M.pt(3, hip + 4), M.pt(15, hip + 4), M.pt(17.4, 0.4), M.pt(0.6, 0.4)], outfit.skirt);
      }
      p.rect(M.rect(7, hip + torsoHeight - 2, 4, 4), skin, { radius: 1.5 });
      var body = new M.Path();
      body.move(M.pt(2.6, hip - 1));
      body.addLine(M.pt(15.4, hip - 1));
      body.addQuadCurve(M.pt(15.2, hip + 9), M.pt(14.6, hip + 5));
      body.addQuadCurve(M.pt(16.6, hip + torsoHeight - 1), M.pt(16.8, hip + 15));
      body.addQuadCurve(M.pt(1.4, hip + torsoHeight - 1), M.pt(9, hip + torsoHeight + 1.4));
      body.addQuadCurve(M.pt(2.8, hip + 9), M.pt(1.2, hip + 15));
      body.addQuadCurve(M.pt(2.6, hip - 1), M.pt(3.4, hip + 5));
      body.closeSubpath();
      if (outfit.detail && outfit.detail.type === 'swimsuit') {
        var color = outfit.detail.color;
        p.path(body, skin);
        p.clipped(body, function () {
          var suitTop = role === 'swimmer' && outfit.hat != null ? hip + 13 : hip + 4;
          p.rect(M.rect(0, hip - 2, torsoSize.width, suitTop - hip + 2), color, { outline: null });
        });
      } else {
        p.path(body, outfit.shirt);
        if (outfit.skirt == null || !sameColor(outfit.skirt, outfit.shirt)) {
          p.rect(M.rect(2.6, hip - 1, 12.8, 3), outfit.skirt != null ? outfit.skirt : outfit.trousers, { radius: 1 });
        }
        p.line([M.pt(9, hip + torsoHeight - 2), M.pt(9, hip + 3)], P.darker(outfit.shirt, 0.18), { width: 0.5 });
      }
      detail(outfit, p, hip);
    });
  }

  function detail(outfit, p, hip) {
    var top = hip + torsoHeight;
    var d = outfit.detail;
    if (!d) return;
    switch (d.type) {
      case 'apron':
        p.rect(M.rect(5, hip - 6, 9, 17), d.color, { radius: 1.5 });
        p.line([M.pt(6, hip + 11), M.pt(7.5, top - 1)], d.color, { width: 0.9 });
        p.line([M.pt(13, hip + 11), M.pt(11.5, top - 1)], d.color, { width: 0.9 });
        break;
      case 'vest':
        p.rect(M.rect(2.4, hip - 0.5, 5.6, torsoHeight - 1.5), d.color, { radius: 1.5 });
        p.rect(M.rect(10, hip - 0.5, 5.6, torsoHeight - 1.5), d.color, { radius: 1.5 });
        p.line([M.pt(2.6, hip + 6), M.pt(15.4, hip + 6)], P.rgb(0xE8E8E0), { width: 1.3 });
        break;
      case 'coat':
        p.rect(M.rect(1.4, 0.5, 15.2, top - 1.5), P.white, { radius: 3 });
        p.line([M.pt(9.6, 1), M.pt(9.6, top - 4)], P.lightGrey, { width: 0.7 });
        p.rect(M.rect(11, hip + 10, 3.5, 3), P.paper, { radius: 0.6 });
        break;
      case 'bowTie':
        p.polygon([M.pt(6.6, top - 1), M.pt(11.4, top - 3), M.pt(11.4, top - 1), M.pt(6.6, top - 3)], P.rgb(0x2A2A30), { outline: null });
        break;
      case 'bag':
        p.line([M.pt(3, top - 1), M.pt(15, hip + 1)], P.darkBrown, { width: 1.1 });
        p.rect(M.rect(11.5, hip - 4, 6, 6.5), P.brown, { radius: 1.2 });
        break;
      case 'stethoscope':
        p.arc(M.pt(9, top - 3), 4, Math.PI, Math.PI * 2, P.darkGrey, { width: 0.8 });
        p.circle(M.pt(9, top - 9), 1.2, P.lightGrey, { width: 0.6 });
        break;
      default:
        break;
    }
  }

  /** head(look, role, outfit, smiling). */
  function head(look, role, outfit, smiling) {
    var key =
      'person-head-' + role + '-' + look.skin + '-' + look.hair + '-' + look.hairStyle + '-' + look.shirt + '-' + look.trousers + '-' +
      look.beard + '-' + smiling;
    return M.TextureCache.texture(key, headSize, function (p) {
      var c = headCenter;
      var r = headRadius;
      var skin = P.skin[look.skin];
      var hair = hairColor(look, role);
      var style = HairStyle.from(role, look, outfit.hat);
      if (outfit.hat && outfit.hat.type === 'headscarf') {
        var face = headscarf(p, c, r, outfit.hat.color);
        p.ellipse(face, skin, { width: 0.6 });
        p.face(M.pt(face.midX - r * 0.08, face.midY), r * 0.82, { skin: skin, bigSmile: smiling });
        return;
      }
      drawBackHair(style, p, c, r, hair);
      p.rect(M.rect(c.x - 1.8, c.y - r - 1.5, 3.6, 3.5), P.darker(skin, 0.08), { outline: null });
      p.circle(c, r, skin);
      p.face(c, r, { skin: skin, bigSmile: smiling });
      p.ellipse(M.rect(c.x - r * 0.72, c.y - r * 0.28, r * 0.36, r * 0.6), skin);
      if (look.beard && (role === 'youngMan' || role === 'grandpa')) {
        beard(role === 'grandpa' ? 'full' : 'stubble', p, c, r, hair);
      }
      drawFrontHair(style, p, c, r, hair);
      if (outfit.hat != null) drawHat(outfit.hat, p, c, r);
    });
  }

  function hairColor(look, role) {
    switch (role) {
      case 'grandma': case 'grandpa': return [P.rgb(0xDADADA), P.rgb(0xBFBFBF), P.rgb(0xEDEDED)][look.hair % 3];
      default: return P.hair[look.hair === 4 ? 1 : look.hair];
    }
  }

  var HairStyle = {
    /** HairStyle(role:look:hat:). Under a hat, long hair and a bun are tucked away. */
    from: function (role, look, hat) {
      var styles;
      switch (role) {
        case 'youngWoman': styles = ['long', 'bun', 'ponytail', 'curly']; break;
        case 'youngMan': styles = ['short', 'curly', 'buzz', 'short']; break;
        case 'grandma': styles = ['bun', 'curly', 'bun', 'short']; break;
        case 'grandpa': styles = ['short', 'bald', 'buzz', 'bald']; break;
        case 'child': styles = ['short', 'bun', 'long', 'curly']; break;
        default: styles = ['short', 'curly', 'long', 'buzz'];
      }
      var style = styles[look.hairStyle % styles.length];
      return hat != null && (style === 'long' || style === 'bun') ? 'short' : style;
    }
  };

  function drawBackHair(style, p, c, r, hair) {
    switch (style) {
      case 'long':
        p.rect(M.rect(c.x - r - 1.2, c.y - r - 4, r * 1.5, r * 1.9 + 2), hair, { radius: 3 });
        break;
      case 'ponytail':
        p.ellipse(M.rect(c.x - r - 3.6, c.y - r * 0.9, 4, 8.5), hair);
        break;
      case 'bun':
        p.circle(M.pt(c.x - r * 0.45, c.y + r * 0.95), 2.6, hair);
        break;
      default:
        break;
    }
  }

  function drawFrontHair(style, p, c, r, hair) {
    var cap = new M.Path();
    switch (style) {
      case 'bald':
        cap.addArc(c, r + 0.4, Math.PI * 0.8, Math.PI * 1.15, false);
        cap.addArc(c, r - 1.6, Math.PI * 1.15, Math.PI * 0.8, true);
        cap.closeSubpath();
        p.path(cap, hair, { width: 0.7 });
        return;
      case 'buzz':
        cap.addArc(c, r + 0.3, Math.PI * 0.1, Math.PI * 1.1, false);
        cap.addQuadCurve(M.pt(c.x + r * 0.7, c.y + r * 0.5), M.pt(c.x, c.y + r * 0.5));
        break;
      default:
        cap.addArc(c, r + 0.7, Math.PI * 0.08, Math.PI * 1.18, false);
        cap.addQuadCurve(M.pt(c.x - r * 0.25, c.y + r * 0.42), M.pt(c.x - r * 0.75, c.y + r * 0.1));
        cap.addQuadCurve(M.pt(c.x + r * 0.8, c.y + r * 0.45), M.pt(c.x + r * 0.3, c.y + r * 0.62));
    }
    cap.closeSubpath();
    p.path(cap, hair, { width: 0.7 });
    if (style === 'curly') {
      for (var i = 0; i <= 5; i++) {
        var a = (0.15 + i * 0.18) * Math.PI;
        p.circle(M.pt(c.x + Math.cos(a) * (r + 0.6), c.y + Math.sin(a) * (r + 0.6)), 1.6, hair, { width: 0.5 });
      }
    }
    p.arc(c, r - 0.6, Math.PI * 0.35, Math.PI * 0.7, P.lighter(hair, 0.35), { width: 0.6 });
  }

  /** Beard: 'stubble' or 'full'. */
  function beard(kind, p, c, r, hair) {
    var band = new M.Path();
    band.addArc(c, r + 0.2, -Math.PI * 0.02, -Math.PI * 0.78, true);
    band.addArc(c, r * 0.62, -Math.PI * 0.78, -Math.PI * 0.02, false);
    band.closeSubpath();
    p.path(band, P.mix(hair, P.skin[1], kind === 'full' ? 0.1 : 0.35), { width: 0.5 });
    if (kind === 'full') {
      p.rect(M.rect(c.x - r * 0.05, c.y - r * 0.38, r * 0.55, r * 0.16), hair, { radius: 0.6, outline: null });
    }
  }

  /** Draws a headscarf round the head and returns the opening left for the face. */
  function headscarf(p, c, r, color) {
    var scarf = new M.Path();
    scarf.addArc(c, r + 1.4, -Math.PI * 0.2, Math.PI * 1.25, false);
    scarf.addLine(M.pt(c.x - r * 0.6, c.y - r - 2.5));
    scarf.closeSubpath();
    p.path(scarf, color, { width: 0.8 });
    return M.rect(c.x - r * 0.55, c.y - r * 0.95, r * 1.55, r * 1.8);
  }

  function drawHat(hat, p, c, r) {
    switch (hat.type) {
      case 'chef':
        p.rect(M.rect(c.x - r * 0.75, c.y + r * 0.55, r * 1.5, r * 0.95), P.white, { radius: 1 });
        p.circle(M.pt(c.x - r * 0.35, c.y + r * 1.7), r * 0.55, P.white);
        p.circle(M.pt(c.x + r * 0.35, c.y + r * 1.7), r * 0.55, P.white);
        break;
      case 'hardHat':
        dome(p, c, r + 0.6, P.yellow);
        p.rect(M.rect(c.x - r - 1.5, c.y + r * 0.2, r * 2 + 3.5, 1.6), P.yellow, { radius: 0.8 });
        break;
      case 'helmet':
        dome(p, c, r + 0.8, hat.color);
        break;
      case 'cap':
        dome(p, c, r + 0.5, hat.color);
        p.rect(M.rect(c.x + r * 0.2, c.y + r * 0.3, r + 2.2, 1.5), hat.color, { radius: 0.7 });
        break;
      case 'sunHat':
        p.ellipse(M.rect(c.x - r - 3, c.y + r * 0.3, r * 2 + 6, 2.6), P.rgb(0xE8D49A));
        dome(p, M.pt(c.x, c.y + r * 0.45), r * 0.8, P.rgb(0xE8D49A));
        break;
      case 'swimCap':
        dome(p, M.pt(c.x, c.y - r * 0.1), r + 0.5, hat.color);
        break;
      case 'flatCap':
        dome(p, M.pt(c.x, c.y + r * 0.1), r * 0.95, P.rgb(0x5A5A60));
        p.rect(M.rect(c.x + r * 0.1, c.y + r * 0.35, r * 1.1, 1.4), P.rgb(0x5A5A60), { radius: 0.6 });
        break;
      case 'nurseCap':
        p.rect(M.rect(c.x - r * 0.6, c.y + r * 0.75, r * 1.2, r * 0.5), P.white, { radius: 0.8 });
        p.line([M.pt(c.x, c.y + r * 0.82), M.pt(c.x, c.y + r * 1.18)], P.red, { width: 0.7 });
        break;
      case 'headscarf':
        break;
    }
  }

  function dome(p, c, r, color) {
    var path = new M.Path();
    path.addArc(c, r, 0, Math.PI, false);
    path.closeSubpath();
    p.path(path, color, { width: 0.8 });
  }

  // Things people carry

  function umbrella(color) {
    return M.TextureCache.sprite('person-umbrella-' + M.Palette.key(color), M.size(34, 40), function (p) {
      p.line([M.pt(17, 1), M.pt(17, 30)], P.darkGrey, { width: 1 });
      p.arc(M.pt(15.5, 2), 1.5, Math.PI, Math.PI * 2, P.darkGrey, { width: 1 });
      var canopy = new M.Path();
      canopy.move(M.pt(1, 27));
      canopy.addQuadCurve(M.pt(33, 27), M.pt(17, 47));
      canopy.addQuadCurve(M.pt(1, 27), M.pt(17, 31));
      canopy.closeSubpath();
      p.path(canopy, color);
    });
  }

  /** What a person holds, with `bites` taken out of it (the bites come out of the top right). Options: bites. */
  function carried(item, o) {
    var bites = o && o.bites !== undefined ? o.bites : 0;
    var frame = carriedFrame(item);
    var size = frame.size;
    return M.TextureCache.sprite('person-' + item + '-' + bites, size, function (p) {
      drawCarried(item, p);
      for (var n = 0; n < bites; n++) {
        p.bite(M.pt(size.width * (0.85 - n * 0.22), size.height * (0.92 - n * 0.05)), Math.min(size.width, size.height) * 0.28);
      }
    }, { anchor: frame.anchor });
  }

  function carriedFrame(item) {
    switch (item) {
      case 'iceCream': return { size: M.size(7, 12), anchor: M.pt(0.5, 0.25) };
      case 'simit': return { size: M.size(11, 11), anchor: M.pt(0.5, 0.6) };
      case 'balloon': return { size: M.size(14, 52), anchor: M.pt(0.5, 0) };
      default: throw new Error('PeopleArt.carried: no art for ' + item);
    }
  }

  function drawCarried(item, p) {
    switch (item) {
      case 'iceCream':
        p.polygon([M.pt(1, 6), M.pt(6, 6), M.pt(3.5, 0.3)], P.rgb(0xD9A05B));
        p.circle(M.pt(3.5, 8), 3, P.rgb(0xF7C6D9));
        break;
      case 'simit':
        p.circle(M.pt(5.5, 5.5), 5, P.rgb(0xC47A3A), { width: 0.7 });
        p.circle(M.pt(5.5, 5.5), 2, P.withAlpha(P.white, 0), { outline: P.rgb(0x8A5226), width: 0.6 });
        for (var angle = 0; angle < 2 * Math.PI; angle += 0.7) {
          p.circle(M.pt(5.5 + Math.cos(angle) * 3.6, 5.5 + Math.sin(angle) * 3.6), 0.35, P.rgb(0xF4E6C8), { outline: null });
        }
        break;
      case 'balloon':
        p.line([M.pt(7, 0), M.pt(6, 20), M.pt(7, 36)], P.darkGrey, { width: 0.5 });
        p.ellipse(M.rect(1, 35, 12, 15), P.red);
        p.polygon([M.pt(6, 35.5), M.pt(8, 35.5), M.pt(7, 33.5)], P.red);
        break;
    }
  }

  M.PeopleArt = {
    thighSize: thighSize,
    shinSize: shinSize,
    torsoSize: torsoSize,
    torsoHip: torsoHip,
    armSize: armSize,
    headSize: headSize,
    headCenter: headCenter,
    headRadius: headRadius,
    legLength: legLength,
    torsoHeight: torsoHeight,
    Outfit: Outfit,
    Hat: Hat,
    Detail: Detail,
    HairStyle: HairStyle,
    trouserColors: trouserColors,
    shoeColors: shoeColors,
    outfit: outfit,
    isBare: isBare,
    legColor: legColor,
    thigh: thigh,
    shin: shin,
    arm: arm,
    torso: torso,
    head: head,
    umbrella: umbrella,
    carried: carried,
  };
})(globalThis.M);
