/*
  FLOWERS FOR YOU, DARLING — flower data

  How to add a new flower:
  1. Put the image file in assets/flowers/ (use .webp if you can — small file size).
  2. Add a new object to the FLOWERS array below, copying the shape of the ones already there.
  3. Save. That's it — the garden automatically knows about it and can include it in the
     shuffled deck from that point on.

  Fields:
    id      - unique short lowercase id, no spaces (e.g. "red-rose")
    name    - display name shown on the wooden sign and detail card
    meaning - the flower's meaning, shown on the detail card
    image   - path to the image, relative to the site root
*/

const FLOWERS = [
  {
    id: "red-rose",
    name: "Red Rose",
    meaning: "The ultimate classic symbol of deep romantic love, passion, and desire.",
    image: "assets/flowers/red-rose.webp"
  },
  {
    id: "pink-rose",
    name: "Pink Rose",
    meaning: "Represents gratitude, grace, elegance, and sweet, gentle joy.",
    image: "assets/flowers/pink-rose.webp"
  }
];
