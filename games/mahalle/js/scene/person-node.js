// Draws one `PersonAgent` as jointed parts (thighs, shins, arms, torso, head) and animates the pose: a natural
// gait whose stride follows the walking speed, sitting with bent knees, waving, chatting, swimming, holding a
// child's hand, a hug, a high five or a salute for a tap, carrying what was bought and an umbrella in the rain.
(function (M) {
  'use strict';

  var PA = function () { return M.PeopleArt; };
  function isInWater(pose) { return M.Pose.isInWater(pose); }

  var smiling = ['wave', 'play', 'talk', 'hug', 'highFive', 'salute'];
  /** The arm already moves for these: a carried item goes with the hand. */
  var gestured = ['reach', 'hug', 'highFive', 'salute'];
  /** How far forward the arm holds each carried item. */
  var held = { iceCream: 1.0, simit: 0.6, balloon: 0.3 };

  function PersonNode(agent) {
    M.Node.call(this);
    this.agent = agent;
    var look = agent.look;
    var outfit = PA().outfit(agent.role, look);
    var skin = M.Palette.skin[look.skin];
    var thigh = PA().thigh(outfit, skin);
    var shin = PA().shin(outfit, skin);
    var arm = PA().arm(outfit, skin);
    this.body = new M.Node();
    this.shadow = M.Effects.groundShadow(20);
    this.backThigh = new M.Sprite(thigh, PA().thighSize);
    this.frontThigh = new M.Sprite(thigh, PA().thighSize);
    this.backShin = new M.Sprite(shin, PA().shinSize);
    this.frontShin = new M.Sprite(shin, PA().shinSize);
    this.backArm = new M.Sprite(arm, PA().armSize);
    this.frontArm = new M.Sprite(arm, PA().armSize);
    this.torso = new M.Sprite(PA().torso(outfit, agent.role, skin), PA().torsoSize);
    this.calmFace = PA().head(look, agent.role, outfit, false);
    this.happyFace = PA().head(look, agent.role, outfit, true);
    this.head = new M.Sprite(this.calmFace, PA().headSize);
    this.ripple = M.TextureCache.sprite('person-swim-ripple', M.size(32, 10), function (p) {
      p.ellipse(M.rect(1, 1, 30, 8), M.Palette.rgb(0x7FC8F0, 0.65), { outline: M.Palette.rgb(0xFFFFFF, 0.8), width: 1.2 });
    }, { anchor: M.pt(0.5, 0.5) });
    this.umbrella = PA().umbrella(M.Palette.clothes[(look.shirt + 3) % M.Palette.clothes.length]);
    this.isElderly = agent.role === 'grandma' || agent.role === 'grandpa';
    this.cane = agent.role === 'grandpa' && look.build === 1
      ? M.TextureCache.sprite('person-cane', M.size(4, 31), function (p) {
        p.line([M.pt(2, 0.5), M.pt(2, 29)], M.Palette.darkBrown, { width: 1.2 });
        p.arc(M.pt(3.2, 29), 1.2, 0, Math.PI, M.Palette.darkBrown, { width: 1.2 });
      })
      : null;
    this.item = null;
    this.time = M.rand(0, 10);
    this.stridePhase = 0;
    this.glance = M.rand(4, 12);
    this.shownPose = null;
    this.tapHop = 0;
    /** Seconds since the pose began. */
    this.poseTime = 0;
    /** The joint angles and body height a pose change eases from, and how far it has got (0–1). */
    this.blendFrom = [];
    this.blend = 1;
    this.partDepths = [];
    this.assemble();
    if (M.PersonRole.isChild(agent.role)) {
      this.setScale(0.62);
      this.head.setScale(1.25);
    } else {
      this.setScale(0.96 + look.height * 0.02);
    }
  }

  PersonNode.prototype = Object.create(M.Node.prototype);
  PersonNode.prototype.constructor = PersonNode;

  Object.defineProperties(PersonNode, {
    hip: { get: function () { return PA().legLength; } },
    shoulder: { get: function () { return PA().legLength + PA().torsoHeight - 2; } },
    armReach: { get: function () { return PA().armSize.height - 2.5; } }
  });

  Object.defineProperties(PersonNode.prototype, Object.getOwnPropertyDescriptors({
    assemble: function () {
      var self = this;
      var thighLength = PA().thighSize.height - 1;
      [[this.backThigh, this.backShin, -2.2, -0.2], [this.frontThigh, this.frontShin, 2.2, -0.05]].forEach(function (leg) {
        var thigh = leg[0], shin = leg[1];
        thigh.anchorPoint = M.pt(0.5, 1);
        thigh.position = M.pt(leg[2], PersonNode.hip);
        thigh.zPosition = leg[3];
        shin.anchorPoint = M.pt(3.3 / PA().shinSize.width, 1);
        shin.position = M.pt(0, -thighLength);
        shin.zPosition = -0.01;
        thigh.addChild(shin);
        self.body.addChild(thigh);
      });
      this.torso.anchorPoint = M.pt(0.5, PA().torsoHip / PA().torsoSize.height);
      this.torso.position = M.pt(0, PersonNode.hip);
      this.body.addChild(this.torso);
      [[this.backArm, -6.0, -0.15], [this.frontArm, 6.0, 0.2]].forEach(function (a) {
        a[0].anchorPoint = M.pt(0.5, 0.94);
        a[0].position = M.pt(a[1], PersonNode.shoulder);
        a[0].zPosition = a[2];
        self.body.addChild(a[0]);
      });
      var chin = PA().headCenter.y - PA().headRadius + 0.8;
      this.head.anchorPoint = M.pt(0.5, chin / PA().headSize.height);
      this.head.position = M.pt(this.isElderly ? 1.6 : 0.6, PersonNode.hip + PA().torsoHeight - 0.5);
      this.head.zPosition = 0.1;
      this.body.addChild(this.head);

      this.umbrella.anchorPoint = M.pt(0.5, 0.03);
      this.umbrella.position = M.pt(15, 31);
      this.umbrella.zRotation = 0.35;
      this.umbrella.zPosition = 0.3;
      this.umbrella.isHidden = true;
      this.body.addChild(this.umbrella);
      if (this.cane) {
        this.cane.position = M.pt(11, 0);
        this.cane.zPosition = 0.25;
        this.body.addChild(this.cane);
      }

      this.shadow.zPosition = -0.3;
      this.addChild(this.shadow);
      this.ripple.position = M.pt(0, 6);
      this.ripple.zPosition = 0.15;
      this.ripple.isHidden = true;
      this.addChild(this.ripple);
      this.addChild(this.body);
      this.partDepths = this.layered(this);
    },

    /** Every part and its depth within the figure. */
    layered: function (node) {
      var self = this, out = [];
      node.children.forEach(function (child) {
        out.push([child, child.zPosition]);
        out = out.concat(self.layered(child));
      });
      return out;
    },

    /**
     * At sea depths are packed tightly (`SeaDistrict.seaZ`), so a swimmer's parts are layered as tightly, or
     * they would poke through a boat just beyond them.
     */
    layerParts: function (depthScale) {
      this.partDepths.forEach(function (pd) { pd[0].zPosition = pd[1] * depthScale; });
    },

    /** A little bounce of joy, for taps. */
    hop: function () {
      this.tapHop = 0.4;
    },

    /** Whether the umbrella is up (rain, and outdoors on land). */
    get holdsUmbrella() { return !this.umbrella.isHidden; },

    /**
     * sync(dt, {raining, seat}): `seat` puts someone riding playground equipment on its moving seat instead of
     * where they stand. A rider who waves keeps the seat's place and legs and waves the arm.
     */
    sync: function (dt, o) {
      var raining = !!(o && o.raining), seat = (o && o.seat) || null;
      var agent = this.agent;
      this.time += dt;
      var waving = !!seat && agent.pose === 'wave';
      var pose = seat ? seat.pose : agent.pose;
      this.position = seat ? seat.point : agent.position;
      // Seated people sit on something drawn at the same spot; keep them in front of it. Swimmers are among
      // the boats.
      this.zPosition = seat ? seat.z
        : (isInWater(pose) ? M.SeaDistrict.seaZ(agent.position.y) : M.WorldLayout.zPosition(agent.position.y) + (pose === 'sit' ? 1 : 0));
      if (pose !== this.shownPose) this.show(pose);
      this.body.xScale = pose === 'wave' || waving ? 1 : (seat ? seat.facing : agent.facing);
      this.umbrella.isHidden = !(raining && ['walk', 'stand', 'talk', 'wave', 'sit'].indexOf(pose) >= 0);
      var handsFree = isInWater(pose) || pose === 'lie' || !this.umbrella.isHidden;
      this.showItem(handsFree ? null : agent.carrying);
      this.animate(pose, dt);
      if (waving) this.waveArm();
      this.head.texture = smiling.indexOf(pose) >= 0 || waving ? this.happyFace : this.calmFace;
    },

    show: function (pose) {
      var shown = this.shownPose;
      var snaps = [shown, pose].some(function (p) { return p === null || p === 'hidden' || p === 'lie' || isInWater(p); });
      this.blendFrom = this.joints.map(function (j) { return j.zRotation; }).concat([this.body.position.y]);
      this.blend = snaps ? 1 : 0;
      this.poseTime = 0;
      if (isInWater(pose) !== (shown !== null && isInWater(shown))) this.layerParts(isInWater(pose) ? 0.001 : 1);
      this.shownPose = pose;
      // People go out of sight behind the building or bus they step into, so there is nothing to fade.
      this.alpha = pose === 'hidden' ? 0 : 1;
      var swimming = isInWater(pose);
      [this.backThigh, this.frontThigh, this.torso].forEach(function (part) { part.isHidden = swimming; });
      if (this.cane) this.cane.isHidden = swimming || pose === 'lie' || pose === 'sit';
      this.ripple.isHidden = !swimming;
      this.shadow.isHidden = swimming || pose === 'hidden';
      this.shadow.xScale = pose === 'lie' ? 3 : 1;
      this.head.xScale = Math.abs(this.head.xScale);
      // Lying down, the head goes the way they face (onto the pillow).
      var headRight = this.agent.facing > 0;
      this.body.zRotation = pose === 'lie' ? (headRight ? -Math.PI / 2 : Math.PI / 2) : 0;
      this.body.position = pose === 'lie' ? M.pt(headRight ? -30 : 30, 3) : M.pt(0, 0);
    },

    /** The parts a pose bends, in the order `blendFrom` keeps their angles. */
    get joints() {
      return [this.backThigh, this.frontThigh, this.backShin, this.frontShin, this.backArm, this.frontArm, this.torso, this.head];
    },

    setBodyY: function (y) { this.body.position = M.pt(this.body.position.x, y); },

    /** Every joint straight and the body at its height, before a pose bends what it needs; a grandparent stoops a little. */
    rest: function (pose) {
      this.joints.forEach(function (part) { part.zRotation = 0; });
      if (this.isElderly) this.torso.zRotation = -0.07;
      this.setBodyY(pose === 'lie' ? 3 : 0);
    },

    /** For a moment after a pose change the joints ease from where they were, so nobody snaps into a pose. */
    easeIn: function (dt) {
      if (this.blend >= 1) return;
      this.blend = Math.min(1, this.blend + dt / 0.25);
      var b = this.blend, e = b * b * (3 - 2 * b), from = this.blendFrom;
      this.joints.forEach(function (part, i) { part.zRotation = from[i] + (part.zRotation - from[i]) * e; });
      if (from.length) {
        var y0 = from[from.length - 1];
        this.setBodyY(y0 + (this.body.position.y - y0) * e);
      }
      if (this.item) this.item.node.position = this.hand(this.frontArm.zRotation);
    },

    showItem: function (kind) {
      var current = this.item ? this.item.kind : null;
      if (current === (kind || null)) return;
      if (this.item) this.item.node.removeFromParent();
      this.item = null;
      if (!kind) return;
      var node = PA().carried(kind);
      node.zPosition = 0.25;
      this.body.addChild(node);
      this.item = { kind: kind, node: node };
    },

    /** The front hand as drawn, in the scene's coordinates: where a held thing leaves from or arrives. */
    get worldHand() {
      var scene = this.scene;
      if (!scene) return M.pt(this.position.x, this.position.y);
      return scene.convert(this.hand(this.frontArm.zRotation), this.body);
    },

    /** The top of the head as drawn, in the scene's coordinates: where hearts appear over someone. */
    get worldHead() {
      var scene = this.scene;
      if (!scene) return M.pt(this.position.x, this.position.y);
      var top = (1 - this.head.anchorPoint.y) * PA().headSize.height;
      return scene.convert(M.pt(this.head.position.x, this.head.position.y + top), this.body);
    },

    /** Where the front hand is for an arm turned `angle` forward from hanging down. */
    hand: function (angle) {
      return M.pt(this.frontArm.position.x + Math.sin(angle) * PersonNode.armReach, PersonNode.shoulder - Math.cos(angle) * PersonNode.armReach);
    },

    waveArm: function () {
      this.backArm.zRotation = 0.12;
      this.frontArm.zRotation = Math.PI * 0.85 + Math.sin(this.time * 8) * 0.3;
    },

    animate: function (pose, dt) {
      this.poseTime += dt;
      this.rest(pose);
      var lift = 0;
      if (this.tapHop > 0) {
        this.tapHop -= dt;
        lift = Math.sin((0.4 - this.tapHop) / 0.4 * Math.PI) * 5;
      }
      var t = this.time, k = this.poseTime;
      var fT = this.frontThigh, bT = this.backThigh, fS = this.frontShin, bS = this.backShin, fA = this.frontArm, bA = this.backArm;
      switch (pose) {
        case 'walk':
          this.stridePhase += dt * this.agent.speed * 0.19;
          var s = this.stridePhase;
          fT.zRotation = Math.sin(s) * 0.42;
          bT.zRotation = -Math.sin(s) * 0.42;
          fS.zRotation = -Math.max(0, Math.cos(s)) * 0.75;
          bS.zRotation = -Math.max(0, -Math.cos(s)) * 0.75;
          fA.zRotation = -Math.sin(s) * 0.38;
          bA.zRotation = Math.sin(s) * 0.38;
          this.setBodyY(Math.abs(Math.cos(s)) * 1.1 + lift);
          break;
        case 'stand':
          fA.zRotation = Math.sin(t * 1.3) * 0.03;
          bA.zRotation = -Math.sin(t * 1.3) * 0.03;
          this.torso.yScale = 1 + Math.sin(t * 1.5) * 0.006;
          this.setBodyY(lift);
          this.lookAround(dt);
          break;
        case 'talk':
          fA.zRotation = 0.45 + Math.sin(t * 1.6) * 0.28;
          bA.zRotation = 0.05;
          this.head.zRotation = Math.sin(t * 1.1) * 0.05;
          this.setBodyY(lift);
          break;
        case 'wave':
          this.waveArm();
          this.setBodyY(lift);
          break;
        case 'play':
          this.setBodyY(Math.abs(Math.sin(t * 3)) * 5 + lift);
          fA.zRotation = Math.PI * 0.75;
          bA.zRotation = -Math.PI * 0.75;
          break;
        case 'swim':
          this.setBodyY(-40 + Math.sin(t * 2.5) * 1.2);
          fA.zRotation = Math.sin(t * 2.8) * 1.5;
          bA.zRotation = Math.sin(t * 2.8 + Math.PI) * 1.5;
          this.ripple.setScale(1 + Math.sin(t * 2.5) * 0.05);
          break;
        case 'sit':
          fT.zRotation = 1.45;
          bT.zRotation = 1.45;
          fS.zRotation = -1.45;
          bS.zRotation = -1.45;
          fA.zRotation = 0.4;
          bA.zRotation = 0.3;
          this.setBodyY(-15 + lift);
          this.lookAround(dt);
          break;
        case 'reach':
          fA.zRotation = 1.5 + Math.sin(t * 4) * 0.08;
          bA.zRotation = 0.15;
          this.torso.zRotation = -0.05;
          this.setBodyY(lift);
          break;
        case 'hug':
          fA.zRotation = 1.35;
          bA.zRotation = 1.55;
          this.torso.zRotation = -0.07;
          this.head.zRotation = 0.05;
          this.setBodyY(lift + Math.abs(Math.sin(t * 3)) * 0.6);
          break;
        case 'highFive':
          // Up high, and a clap at 0.4 s.
          fA.zRotation = 2.5 + 0.3 * Math.exp(-Math.pow((k - 0.4) / 0.08, 2));
          bA.zRotation = 0.1;
          this.setBodyY(lift);
          break;
        case 'salute':
          fA.zRotation = 2.75;
          bA.zRotation = 0;
          this.head.zRotation = 0.04;
          this.setBodyY(lift);
          break;
        default:
          break;
      }
      this.holdHands(pose);
      this.holdThings();
      this.easeIn(dt);
    },

    /** Now and then a standing or seated person glances behind them for a moment. */
    lookAround: function (dt) {
      this.glance -= dt;
      if (this.glance <= 0) {
        this.head.xScale = -this.head.xScale;
        this.glance = this.head.xScale < 0 ? M.rand(1, 2) : M.rand(6, 14);
      }
    },

    /** A grown-up reaches back to the child walking behind; the child reaches forward and up. */
    holdHands: function (pose) {
      if (pose !== 'walk' && pose !== 'stand') return;
      var companion = this.agent.companion;
      if (companion && companion.isVisible) this.backArm.zRotation = -0.55;
      if (this.agent.guardian) this.frontArm.zRotation = 0.85;
    },

    holdThings: function () {
      if (!this.umbrella.isHidden) this.frontArm.zRotation = 0.5;
      if (this.cane && !this.cane.isHidden && this.umbrella.isHidden) this.frontArm.zRotation = 0.25;
      if (!this.item) return;
      var angle = gestured.indexOf(this.shownPose) >= 0 ? this.frontArm.zRotation
        : (held[this.item.kind] != null ? held[this.item.kind] : 0.8);
      this.frontArm.zRotation = angle;
      this.item.node.position = this.hand(angle);
    }
  }));

  M.PersonNode = PersonNode;
})(globalThis.M);
