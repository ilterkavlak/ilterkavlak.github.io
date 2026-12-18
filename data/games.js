/* Games — single source of truth for the Games listing.
   To add a game: (1) copy /templates/game.html to
   /games/<slug>/index.html and build it, then (2) prepend an
   entry here. Newest first. See README.md. */
window.GAMES = [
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
