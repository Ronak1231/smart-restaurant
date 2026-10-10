/**
 * All photography used by the redesigned UI lives here, so you can swap any
 * image in one place. These are hot-linked Unsplash photos (free licence).
 * For an offline/desktop build, download them into /public/images and change
 * the URLs below to "/images/<file>.jpg".
 *
 * Every <img> that uses these has a gradient fallback underneath, so a missing
 * photo never leaves a blank hole.
 */
const u = (id: string, w = 1800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

export const IMG = {
  // Hero slideshow — luxury dining room, plated fine-dining dish, working kitchen
  hero: [
    u("photo-1517248135467-4c7edcad34c4", 2200), // elegant restaurant interior
    u("photo-1414235077428-338989a2e8c0", 2200), // fine-dining plated dish
    u("photo-1556910103-1c02745aae4d", 2200), // professional kitchen
  ],
  kitchen: u("photo-1577219491135-ce391730fb2c", 1800), // chef at work
  interior: u("photo-1550966871-3ed3cdb5ed0c", 1600), // warm dining room
  dining: u("photo-1555396273-367ea4eb4db5", 1600), // restaurant tables
  banquet: u("photo-1519167758481-83f550bb49b3", 1800), // banquet hall
  // Cuisine tiles
  cuisines: {
    north: u("photo-1585937421612-70a008356fbe", 1000),
    south: u("photo-1668236543090-82eba5ee5976", 1000),
    indochinese: u("photo-1512058564366-18510be2db19", 1000),
    thali: u("photo-1567188040759-fb8a883dc6d8", 1000),
    dessert: u("photo-1571877227200-a0d98ea607e9", 1000),
  },
};
