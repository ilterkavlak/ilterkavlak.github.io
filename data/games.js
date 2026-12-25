/* Games — single source of truth for the Games listing.
   To add a game: (1) copy /templates/game.html to
   /games/<slug>/index.html and build it, then (2) prepend an
   entry here. Newest first. See README.md. */
window.GAMES = [
  {
    title: 'Pamuk and the Little Seed',
    href: 'pamuk/index.html',
    meta: 'Picture book · 5 stories · touch · mouse',
    tagline: 'A picture book to read to a two-year-old, in Turkish or English. Five stories of a little rabbit: a seed that needs time, a lost duckling, a mushroom with room for everyone, an enormous carrot, and goodnight. A number in the text shows what to tap to make the story happen.',
    foot: 'Read →',
    icon: '🐰',
    accent: '#ff9f2e'
  },
  {
    title: 'Mahalle',
    href: 'mahalle/index.html',
    meta: 'Toddler toy · touch · keyboard',
    tagline: 'A calm, living neighbourhood by the sea, from morning till night. Tap anything and it does something and says its name in Turkish and English.',
    foot: 'Play →',
    icon: '🏘️',
    accent: '#1bb58c'
  },
  {
    title: 'Splash',
    href: 'splash/index.html',
    meta: 'Toddler toy · keyboard · touch',
    tagline: 'Trucks, diggers, cranes, boats, a whale and a crab. Tap anything and it moves and says its name; keys on the left play the left side, keys on the right the right side.',
    foot: 'Play →',
    icon: '🚜',
    accent: '#f59e0b'
  }
];
