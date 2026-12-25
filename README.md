# ilterkavlak.github.io

Personal site of İlter Kavlak — SRE / Cloud Engineer. Plain static HTML, no build
step, deployed by GitHub Pages straight from `main`.

## Principles

- **Minimal complexity.** No framework, no bundler, no `package.json`. Just HTML, one
  CSS file, and one small JS file.
- **Minimal dependencies.** The only third-party resource is **Google Fonts**
  (Space Grotesk + Manrope + JetBrains Mono), `@import`ed once at the top of
  `assets/styles.css` so pages only link that one stylesheet. The Splash game also loads
  the Fredoka family on its own page; the Mahalle game loads nothing from outside (it uses
  the system's rounded font). Icons are inline SVG or emoji — no icon library.
  There is no npm supply chain to audit.
- **Relative links everywhere.** Pages reference assets and each other with relative
  paths (and link to explicit `index.html` files), so the site renders both by
  double-clicking a file (`file://`) and when served — no build or dev server required.
- **Light theme that follows the OS.** `assets/styles.css` defines light tokens by
  default and dark overrides under `@media (prefers-color-scheme: dark)`. Nothing to
  toggle — it tracks the system setting.

## Layout

```
index.html            Home — hero + contact at top, About, Experience, links out
assets/styles.css     The entire theme (light + dark), incl. shared .lp-* landing-page
                      components. Every site page links this.
assets/app.js         renderCards() for listing pages, the year, code-block copy buttons,
                      scroll reveal.
data/projects.js      window.PROJECTS — drives the Projects listing and home "Featured projects"
data/posts.js         window.POSTS — drives the Blog listing (empty => "under construction")
data/games.js         window.GAMES — drives the Games listing
projects/index.html   Projects listing (reads data/projects.js)
projects/<slug>/      One folder per project (see projects/nitpick/, projects/blobshelf/)
blog/index.html       Blog listing (reads data/posts.js)
blog/<slug>/          One folder per post
games/index.html      Games listing (reads data/games.js)
games/<slug>/         One folder per game (games/splash/ = index.html + splash.js)
games/mahalle/        Mahalle: index.html, js/<group>/*.js (classic scripts loaded in order by
                      js/load.js), sounds/ (recorded names), tools/ (record-names.sh,
                      snapshot.sh), test/ (node --test), PORTING.md (the Swift → JS contract)
games/pamuk/          Pamuk: index.html, book.css, js/art/ (the drawings), js/pages/ (the stories),
                      js/stage.js, js/app.js, sounds/, tools/, test/. It also loads Mahalle's
                      speaker and recorded names from games/mahalle/
templates/            Copy-me starting points: project.html, post.html, game.html
```

## Adding content (the pattern)

Every category works the same way — **two steps, no listing markup to edit:**

### A blog post
1. Copy `templates/post.html` → `blog/<slug>/index.html`, replace the `{{PLACEHOLDER}}`s,
   write the body.
2. Prepend an entry to `data/posts.js` (newest first). The `href` is relative to the
   listing page, so it's just `<slug>/index.html`:
   ```js
   { title: 'My post', href: 'my-post/index.html',
     meta: '2026-07-07 · 5 min read', tagline: 'One-line summary.', foot: 'Read →' }
   ```

### A project
1. Copy `templates/project.html` → `projects/<slug>/index.html` and fill it in.
   (`projects/nitpick/` and `projects/blobshelf/` are richer worked examples.)
2. Prepend an entry to `data/projects.js`.

### A game
1. Copy `templates/game.html` → `games/<slug>/index.html` and build the game (keep it
   dependency-free). (`games/splash/` is a worked example.)
2. Prepend an entry to `data/games.js`.

Card fields: `title`, `href`, `meta` (optional), `tagline` (optional), `foot` (optional,
defaults to "Open →"), `icon` (optional emoji) and `accent` (optional `#hex` colour). If a
data array is empty, its listing shows a friendly "under construction" state instead of cards.

## Splash

A calm seaside building-site toy for toddlers. Everything in the scene does something when
tapped and says its name: vehicles, the sun, moon and stars, clouds (rain, then a rainbow),
the boat, fish, whale and crab, the dirt pile, cones, the street light, and a building the
crane adds a floor to each time. Keys are read by physical position (`KeyboardEvent.code`):
the left half of the keyboard plays the left half of the scene and the right half the right,
and the key row picks the height (digits = sky … bottom letter row = road; Space = bus).
**Left Ctrl + Enter** toggles full screen.
Names are spoken in English from recorded clips in `games/splash/sounds/<actor>.m4a` (toggle
in the top bar), so every device says them the same way. To re-record one (macOS):

```sh
say -v Samantha -r 150 -o /tmp/x.aiff "Excavator!" && afconvert -f m4af -d aac -b 48000 -c 1 /tmp/x.aiff games/splash/sounds/excavator.m4a
```

## Mahalle

A calm, living neighbourhood for toddlers: houses and shops on a hill, a park with a pond
and a playground, a city block with a train, a building site and a beach by the sea.
People go about their day, buses, boats, trains and planes come and go, and the day turns
to night with lit windows and street lamps. Everything is tappable: it does something and
says its name in Turkish and English. It is a port of the Mahalle Mac app (Swift +
SpriteKit), toddler mode only: everything is drawn in code and every sound is synthesized
in the page, so it needs no image or sound files besides the recorded names, and it sends
nothing anywhere.

Controls for parents:

- **Tap** anything; tapping empty space starts something nearby. **Drag** (or scroll) to
  look around, **pinch** (or Ctrl + scroll) to zoom in up to 2.5×.
- **Keys** are read by physical position (`KeyboardEvent.code`), as in Splash: the left
  half of the keyboard plays the left half of the view, the rows pick the height (number
  row = sky); **Space** honks the bus and the **arrows** look around.
- The corner buttons (top right) switch sound, music and the spoken language (TR+EN, TR,
  EN, none); the gear opens the settings (session length, toddler lock). Settings are kept
  in `localStorage` under `mahalle.*` keys.

**Goodnight.** After 5, 10, 15 or 20 minutes of play (10 by default; only time with the
page on screen counts), the town goes to sleep: the evening comes, people go home, the
music turns to its night style, the corner buttons go away and the narrator says
"İyi geceler! Goodnight!". The town then stays asleep; a parent holds **Esc** or the
**top-left corner** for 2 seconds to get a "Play again" card.

**Toddler lock.** With the lock on (default), Play goes full screen and, in Chromium
browsers, holds the keyboard (Keyboard Lock API), so a single Esc or most shortcuts do
nothing; the only way out is holding Esc or the top-left corner for 2 seconds. A browser
cannot block everything: Cmd+Tab, Cmd+Q, the Windows key and the iPad home gesture still
work, and Safari leaves full screen on a single Esc. An iPhone's browser has no full screen
for pages, so the lock and its settings are not there. On an iPad or iPhone use Guided Access
(Settings → Accessibility → Guided Access).

Spoken names are recorded clips in `games/mahalle/sounds/tr/<key>.m4a` and
`games/mahalle/sounds/en/<key>.m4a`, made on a Mac with
`games/mahalle/tools/record-names.sh` (`say -o` and `afconvert`; it writes files and
plays nothing).

Checks (no packages; Node 18+ and Google Chrome):

```sh
node --test games/mahalle/test/*.test.js
games/mahalle/tools/snapshot.sh /tmp/day.png "time=0.45&x=1700"     # one muted headless frame
games/mahalle/tools/snapshot.sh /tmp/town.png "time=0.8&full"       # the whole town at dusk
```

## Pamuk and the Little Seed

An interactive picture book for a parent to read to a two-year-old, in Turkish or English. Five
stories of six pages; a plant grows through all of them, from seed to sunflower:

| Story | What happens |
|---|---|
| The Little Seed | Pamuk the rabbit plants a seed and learns to wait |
| Where Is Duckling? | a lost duckling, and everybody who helps to look for her |
| Room for Everyone | rain, one mushroom, one more friend and one more (after the tale of the mitten) |
| The Enormous Carrot | it will not come out until the smallest helps (after the tale of the turnip) |
| Goodnight, Sunflower | the flower opens, bath, one more story, goodnight to everything |

The text is for the parent, on a small part of the screen. A number in the text is also on the
thing in the picture that makes that line happen; while the child counts, the marks have no
number. The number is only the next suggestion: everything else moves and says its name too,
whenever the child likes. There are no points, stars or prizes: what happens in the story is the
reason to tap. The speech bubble has questions to talk about. A story ends on the cover.

Sound: a thing is heard only if it makes that sound in real life, from a real recording
(`sounds/real`, whose they are is in `sounds/credits.html`), and then its name. The settings and the
page you were on are kept in `localStorage` (`pamuk.*` keys).

A page is data in `js/pages/chapter-N.js`; `js/pages/book.js` says what a line of the text can do.
Each actor has its picture and its place in landscape (`at`) and in portrait (`p`). Names that
Mahalle lacks are in `js/names.js`; after adding one run `games/pamuk/tools/record-names.sh` (macOS;
it plays nothing). `tools/make-sounds.py` cuts the recordings and writes the credits.

```sh
node --test games/pamuk/test/*.test.js
```

## Preview locally

Just **open `index.html` in a browser** (double-click it). Because everything uses
relative paths and the data files load as `<script src=...>`, subpages, styles, and card
lists all render over `file://` — no server needed.

If you prefer a server (closer to production, clean URLs without `index.html`):

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

> Note: internal links point at explicit `index.html` files so `file://` navigation works.
> `<link rel="canonical">` tags still use clean URLs (e.g. `/projects/`) for search engines.
