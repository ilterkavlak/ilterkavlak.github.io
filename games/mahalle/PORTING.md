# Porting Mahalle from Swift to JavaScript

The web game is a port of the Mac app at `~/github/mahalle` (Swift, SpriteKit), toddler mode only. The Swift
code stays the reference: port each needed file line for line, with the same names, so the two stay easy to
compare. This file is the contract every ported file follows.

## Files and loading

- Plain classic scripts, no modules, no build, no dependencies. Every file is wrapped as
  `(function (M) { 'use strict'; … })(globalThis.M);` and puts what it defines on `M`.
- `js/load.js` loads the groups in this order: `core, world, catalog, sim, art, scene, districts, audio, app`.
  Each group has `js/<group>/files.js` with `M.files.<group> = ['a.js', 'b.js', …]` in load order.
- Load order only matters for code that runs at load time. Read other files' values inside functions (or
  lazily), not in top-level constants, unless the other file is in an earlier group or earlier in the list.
- File names are the Swift file names in kebab case: `HillTownShops.swift` → `hill-town-shops.js`.
  A Swift `extension X` in another file becomes `Object.assign(M.X, { … })` (or `M.X.prototype`) there.

## Names and calls

- Same names as Swift. `enum X { static func f… }` → `M.X = { f: function … }`; `class`/`struct X` → `M.X`
  (a constructor function or class) with instance methods on the prototype; nested types as `M.Spot.Options`.
- Parameters keep Swift's order. **Unlabeled (`_`) parameters and labeled parameters without a default are
  positional. Labeled parameters with a default go into one trailing options object keyed by their label.**
  - `scene.addThing(.duck, holder, at: center, z: z, hitPadding: 6) { thing in … }` →
    `scene.addThing('duck', holder, center, function (thing) { … }, { z: z, hitPadding: 6 })`
  - `p.rect(r, Palette.red, radius: 3, outline: nil)` → `p.rect(r, M.Palette.red, { radius: 3, outline: null })`
  - `scene.addSpot(p, .chat, Spot.Options(capacity: 2, facing: -1))` →
    `scene.addSpot(p, 'chat', new M.Spot.Options({ capacity: 2, facing: -1 }))` (`_ options` is unlabeled)
  - Initializers follow the same rule: `new M.PersonAgent(role, …, { … })`.
- Overloads (same base name, different labels) in one type: the most used keeps the name, the others get the
  first distinguishing label appended: `glow(_:radius:stops:)` → `glowStops`. Say so in a comment there.
- Argument labels that only read well in Swift drop out: `zPosition(forY:)` → `zPosition(y)`.
- Enum cases are strings: `.duck` → `'duck'`, `.sit` → `'sit'`, `SoundEffect.bloop` → `'bloop'`. An enum's
  computed members become functions taking the value first: `kind.name` → `M.ThingKind.name(kind)`,
  `kind.footprint` → `M.ThingKind.footprint(kind)`. `allCases` → `M.ThingKind.allCases` (an array).
  Enums with associated values become objects `{ type: 'lap', … }`.
- `nil` → `null`. `a ?? b` → `a != null ? a : b` (never `||` for numbers). `scene?.x` with `[weak scene]` →
  just `scene.x`. `guard let` → early return. Tuples → objects with the labels.
- Swift `struct`s are values: copy them when Swift would (`{ x: p.x, y: p.y }`, `Object.assign({}, o)`).

## Geometry, colours, drawing (js/core)

- `CGPoint` → `{x, y}` via `M.pt(x, y)`; `a + b` (Streets.swift's operator) → `M.add(a, b)`; `M.sub`, `M.mul`,
  `M.distance(a, b)`. `CGSize` → `M.size(w, h)`. `CGVector` → `{dx, dy}`. `CGRect` → `M.rect(x, y, w, h)` (an
  `M.Rect` with `minX…maxY`, `midX`, `midY`, `width`, `height`, `insetBy`, `offsetBy`, `contains`, `intersects`,
  `intersection`, `union`, `M.Rect.null`). `CGPath`/`CGMutablePath` → `new M.Path()` with `move(to)`,
  `addLine(to)`, `addLines(points)`, `addQuadCurve(to, control)`, `addCurve(to, c1, c2)`,
  `addArc(center, radius, start, end, clockwise)`, `addEllipse(rect)`, `addRect`, `addRoundedRect(rect, cw, ch)`,
  `addPath`, `closeSubpath`, `copy`, `boundingBox`; `CGPath(ellipseIn:)` → `M.Path.ellipse(rect)`,
  `CGPath(rect:)` → `M.Path.rect`, `CGPath(roundedRect:…)` → `M.Path.roundedRect(rect, cw, ch)`.
- **Never change a point in place** (`node.position.y = 3`): assign a new one,
  `node.position = M.pt(node.position.x, 3)`. Setting `position`, `size` and `anchorPoint` copies.
- Colours are `[r, g, b, a]` (0…1). `M.Palette` is ported (`rgb(hex, alpha)`, `mix`, `darker`, `lighter`,
  `withAlpha(c, a)` for `copy(alpha:)`, `alpha(c)` for `.alpha`, every named colour and list).
- `M.Painter` has every Swift method with the rule above: `path(path, fill, {outline, width})`,
  `rect(rect, fill, {radius, outline, width})`, `circle(center, r, fill, {…})`, `ellipse(rect, fill, {…})`,
  `polygon(points, fill, {…})`, `line(points, color?, {width})`, `arc(center, radius, from, to, color?, {width})`,
  `bite(center, radius)`, `glow(center, radius, color)`, `glowStops(center, radius, [[color, location]…])`,
  `face(center, r, {skin, bigSmile})`, `gradient(rect, colors, {vertical})`, `text(string, center, size,
  {color, weight})`, `sign(string, center, width, height, color)`, `foliage(rect, color, seed)`,
  `trunk(x, base, top, width)`, `clipped(path, body)`, `bounds`, `size`; statics `M.Painter.textSize(string,
  size, {weight})`, `M.Painter.starPoints(center, outer, inner, points)`. `pt(x, y)` → `M.pt`.
  `p.context` is a CGContext stand-in: `saveGState`, `restoreGState`, `translateBy`, `rotate(angle)`,
  `scaleBy`, `addPath`, `clip`, `clipTo(rect)`, `setFillColor`, `setStrokeColor`, `setLineWidth`,
  `setLineJoin`, `setLineCap`, `setBlendMode('clear'|'normal'|…)`, `fillPath`, `strokePath`, `fill(rect)`,
  `fillEllipse(rect)`, `drawLinearGradient([[color, loc]…], start, end)`, `drawRadialGradient(stops, center,
  r0, r1)`. A `CGGradient` is just its `[[color, location]…]` list. With no DOM (tests) nothing is drawn.
- `M.TextureCache.texture(key, size, draw, {scale})` and `.sprite(key, size, draw, {anchor})` (anchor
  defaults to bottom centre). Keys unique to what is drawn, prefixed by district as in Swift.
- Random: simulation randomness only through the seeded `M.SeededRandom` (`double(lo, hi)` for
  `Double/CGFloat.random(in:using:)` on either range kind, `int(lo, hi)` for `lo..<hi`, `intIn(lo, hi)` for
  `lo...hi`, `chance(p)`, `pick(items)`, `randomElement(items)` (undefined when empty), `bool()`,
  `shuffled(items)`). Unseeded decoration (`CGFloat.random(in:)` without `using:`) → `M.rand(lo, hi)`,
  `M.randInt(lo, hi)` (inclusive), `M.randomElement(items)`.

## Nodes and actions (SpriteKit stand-in)

- `M.Node` (SKNode): `position`, `zPosition`, `xScale`, `yScale`, `setScale`, `zRotation`, `alpha`, `isHidden`,
  `speed`, `isPaused`, `name`, `userData` (a plain object or null), `children`, `parent`, `scene`,
  `addChild`, `insertChild(child, index)`, `removeFromParent`, `removeAllChildren`, `childNode(name)`,
  `frame`, `calculateAccumulatedFrame()`, `convert(point, fromNode)`, `convertTo(point, toNode)`,
  `inParentHierarchy(node)`, `run(action, key?)`, `removeAction(key)`, `removeAllActions()`, `action(key)`,
  `hasActions`.
- `M.Sprite` (SKSpriteNode): `new M.Sprite(texture, size)` (always give `size`), `M.Sprite.color(color,
  size)`, `texture`, `size`, `anchorPoint` (default centre, as SpriteKit), `color`, `colorBlendFactor`,
  `blendMode` (`'alpha'` or `'add'`). `M.CropNode` with `maskRect` (a rect in the crop node's space) instead of
  a mask sprite. `M.Scene` (SKScene): `size`, `camera`, `backgroundColor`, and `nightTint` ([r, g, b], read by
  the renderer). There is no SKShapeNode, SKLabelNode or SKEmitterNode: draw a texture, or use `Effects`.
- Night shading is in the renderer: every sprite is shaded unless it or an ancestor has
  `userData.light === true` (that is what `NightShade.markLight` sets). No per-sprite shader assignment.
- `M.A` (SKAction): `wait(d, range?)`, `run(fn)`, `sequence([…])`, `group([…])`, `repeat(a, n)`,
  `repeatForever(a)`, `moveBy(x, y, d)`, `moveTo(point, d)`, `moveToX(x, d)`, `moveToY(y, d)`,
  `rotateBy(angle, d)` (`rotate(byAngle:)`), `rotateTo(angle, d, shortestUnitArc?)`, `scaleTo(s, d)`,
  `scaleXYTo(x, y, d)`, `scaleXTo(x, d)`, `scaleYTo(y, d)`, `scaleBy(s, d)`, `fadeAlphaTo(a, d)`,
  `fadeAlphaBy(da, d)`, `fadeIn(d)`, `fadeOut(d)`, `resizeTo(w, h, d)`, `removeFromParent()`, `hide()`,
  `unhide()`, `animate(textures, timePerFrame, resize?, restore?)`, `follow(path, asOffset, orientToPath,
  duration)`, `custom(duration, function (node, elapsed) {…})`. Each has `.duration`; `timingMode` is a
  property (`'linear'`, `'easeIn'`, `'easeOut'`, `'easeInEaseOut'`) or set with `.timed('easeOut')`.
  `SKAction.wait(forDuration: 0)` placeholders → `M.A.wait(0)`.
- Actions run only in the render loop (`scene.updateActions(dt)`), never in tests or snapshots: anything the
  simulation depends on uses `scene.after(delay, fn)` / `scene.onTick(fn)`, as in Swift.

## What is dropped (toddler mode only)

Character mode and everything only it uses: the player child and `Player`, driving and steering, `Thing.use`,
the hose and `WaterJet`, car care, the home (`Scene/Home`, `HomeLayout`, `HomeWalker`, `HomeArt*`), acts
(`Acts*.swift`, `Act`), quests, stories, stickers, needs, progress, coins, levels, talk, HUD, hints, photos,
icons, confetti and fireworks, the sparkle on every tap. Remove fields and branches that only serve them
(the notes in each task list them); keep everything the town does by itself and every tap.

## What differs from the Mac app for phones

- `CameraRig.maxBaseScale`: a view lower than 600 points shows part of the world's height instead of a tiny town,
  and `CameraRig.target` brings the view back when the phone is turned back.
- The sun, moon, stars and rainbow only take taps above `WorldLayout.skyline`.
- `TextureCache.scale` is 1.25 on phones, and the terrain's 1.5 is capped by it.
- The scene takes the canvas's size before each drawn frame, and the renderer uploads its drawings again after a
  lost WebGL context.

## Tests

`node --test games/mahalle/test/*.test.js` (Node's own runner, no packages). `test/load.js` loads the
scripts with no DOM. Tests are deterministic (seeded, fixed steps) and test one behaviour each.

## Never

Personal data, network calls, analytics, new dependencies, audio playback from a check, scary content.
