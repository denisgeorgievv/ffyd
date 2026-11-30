// 45 flowers. ratio = height / width of the image.
const FLOWERS = [
 {
  "id": "red-rose",
  "name": "Red Rose",
  "meaning": "The ultimate classic symbol of deep romantic love, passion, and desire.",
  "image": "assets/flowers/red-rose.webp",
  "ratio": 2.6625,
  "group": "red",
  "kind": "rose"
 },
 {
  "id": "pink-rose",
  "name": "Pink Rose",
  "meaning": "Represents gratitude, grace, elegance, and sweet, gentle joy.",
  "image": "assets/flowers/pink-rose.webp",
  "ratio": 2.3984,
  "group": "pink",
  "kind": "rose"
 },
 {
  "id": "white-rose",
  "name": "White Rose",
  "meaning": "Symbolizes purity, innocence, loyalty, and new beginnings.",
  "image": "assets/flowers/white-rose.webp",
  "ratio": 1.9453,
  "group": "white",
  "kind": "rose"
 },
 {
  "id": "peony",
  "name": "Peony",
  "meaning": "Represents prosperity, good fortune, a happy marriage, and honor.",
  "image": "assets/flowers/peony.webp",
  "ratio": 1.6781,
  "group": "pink",
  "kind": "bloom"
 },
 {
  "id": "ranunculus",
  "name": "Ranunculus",
  "meaning": "Symbolizes radiant charm, physical attraction, and telling someone \"you are radiant\".",
  "image": "assets/flowers/ranunculus.webp",
  "ratio": 1.8219,
  "group": "orange",
  "kind": "bloom"
 },
 {
  "id": "anemone",
  "name": "Anemone",
  "meaning": "Symbolizes anticipation, excitement for the future, and protection against bad vibes.",
  "image": "assets/flowers/anemone.webp",
  "ratio": 1.9563,
  "group": "purple",
  "kind": "bloom"
 },
 {
  "id": "phalaenopsis-orchid",
  "name": "Phalaenopsis Orchid",
  "meaning": "Represents refined beauty, luxury, elegance, and mature love.",
  "image": "assets/flowers/phalaenopsis-orchid.webp",
  "ratio": 1.5953,
  "group": "pink",
  "kind": "orchid"
 },
 {
  "id": "cymbidium-orchid",
  "name": "Cymbidium Orchid",
  "meaning": "Symbolizes virtue, deep respect, and prized friendship.",
  "image": "assets/flowers/cymbidium-orchid.webp",
  "ratio": 1.5547,
  "group": "pink",
  "kind": "orchid"
 },
 {
  "id": "stargazer-lily",
  "name": "Stargazer Lily",
  "meaning": "Represents abundance, prosperity, ambition, and bold, romantic passion.",
  "image": "assets/flowers/stargazer-lily.webp",
  "ratio": 1.6422,
  "group": "pink",
  "kind": "lily"
 },
 {
  "id": "calla-lily",
  "name": "Calla Lily",
  "meaning": "Symbolizes magnificent beauty, purity, and faithfulness.",
  "image": "assets/flowers/calla-lily.webp",
  "ratio": 1.6641,
  "group": "white",
  "kind": "lily"
 },
 {
  "id": "oriental-white-lily",
  "name": "Oriental White Lily",
  "meaning": "Represents rebirth, high morals, and unconditional purity.",
  "image": "assets/flowers/oriental-white-lily.webp",
  "ratio": 1.6313,
  "group": "white",
  "kind": "lily"
 },
 {
  "id": "hydrangea",
  "name": "Hydrangea",
  "meaning": "Symbolizes heartfelt emotions, gratitude, and deep understanding.",
  "image": "assets/flowers/hydrangea.webp",
  "ratio": 1.5734,
  "group": "blue",
  "kind": "cluster"
 },
 {
  "id": "gardenia",
  "name": "Gardenia",
  "meaning": "Represents secret love, joy, purity, and deep emotional connection.",
  "image": "assets/flowers/gardenia.webp",
  "ratio": 1.5469,
  "group": "white",
  "kind": "bloom"
 },
 {
  "id": "camellia",
  "name": "Camellia",
  "meaning": "Symbolizes admiration, devotion, and longing for someone.",
  "image": "assets/flowers/camellia.webp",
  "ratio": 1.6297,
  "group": "red",
  "kind": "bloom"
 },
 {
  "id": "dahlia",
  "name": "Dahlia",
  "meaning": "Symbolizes inner strength, staying true to yourself, and eternal commitment.",
  "image": "assets/flowers/dahlia.webp",
  "ratio": 1.7359,
  "group": "red",
  "kind": "bloom"
 },
 {
  "id": "red-tulip",
  "name": "Red Tulip",
  "meaning": "Represents a declaration of true, perfect love and passion.",
  "image": "assets/flowers/red-tulip.webp",
  "ratio": 2.1328,
  "group": "red",
  "kind": "tulip"
 },
 {
  "id": "pink-tulip",
  "name": "Pink Tulip",
  "meaning": "Symbolizes affection, caring, happiness, and well wishes.",
  "image": "assets/flowers/pink-tulip.webp",
  "ratio": 1.9094,
  "group": "pink",
  "kind": "tulip"
 },
 {
  "id": "sunflower",
  "name": "Sunflower",
  "meaning": "Represents adoration, loyalty, warmth, and lifelong happiness.",
  "image": "assets/flowers/sunflower.webp",
  "ratio": 1.825,
  "group": "yellow",
  "kind": "daisy"
 },
 {
  "id": "gerbera-daisy",
  "name": "Gerbera Daisy",
  "meaning": "Symbolizes cheerfulness, vibrant energy, and celebration.",
  "image": "assets/flowers/gerbera-daisy.webp",
  "ratio": 1.7469,
  "group": "orange",
  "kind": "daisy"
 },
 {
  "id": "shasta-daisy",
  "name": "Shasta Daisy",
  "meaning": "Represents innocence, loyal love, simplicity, and pure joy.",
  "image": "assets/flowers/shasta-daisy.webp",
  "ratio": 1.9578,
  "group": "white",
  "kind": "daisy"
 },
 {
  "id": "daffodil",
  "name": "Daffodil",
  "meaning": "Symbolizes rebirth, new beginnings, optimism, and respect.",
  "image": "assets/flowers/daffodil.webp",
  "ratio": 1.9312,
  "group": "yellow",
  "kind": "bloom"
 },
 {
  "id": "sweet-pea",
  "name": "Sweet Pea",
  "meaning": "Represents blissful pleasure, delicate happiness, and saying \"thank you for a lovely time\".",
  "image": "assets/flowers/sweet-pea.webp",
  "ratio": 1.8922,
  "group": "purple",
  "kind": "spray"
 },
 {
  "id": "iris",
  "name": "Iris",
  "meaning": "Symbolizes wisdom, hope, trust, and cherished compliments.",
  "image": "assets/flowers/iris.webp",
  "ratio": 1.8781,
  "group": "purple",
  "kind": "bloom"
 },
 {
  "id": "hyacinth",
  "name": "Hyacinth",
  "meaning": "Represents playfulness, constancy in love, and sometimes a request for forgiveness.",
  "image": "assets/flowers/hyacinth.webp",
  "ratio": 2.1297,
  "group": "purple",
  "kind": "spike"
 },
 {
  "id": "delphinium",
  "name": "Delphinium",
  "meaning": "Symbolizes reaching your goals, big dreams, and a lighthearted, joyful spirit.",
  "image": "assets/flowers/delphinium.webp",
  "ratio": 2.0562,
  "group": "blue",
  "kind": "spike"
 },
 {
  "id": "gladiolus",
  "name": "Gladiolus",
  "meaning": "Symbolizes strength of character, moral integrity, and infatuation.",
  "image": "assets/flowers/gladiolus.webp",
  "ratio": 2.6953,
  "group": "red",
  "kind": "spike"
 },
 {
  "id": "snapdragon",
  "name": "Snapdragon",
  "meaning": "Represents grace under pressure, inner strength, and fascinating mystery.",
  "image": "assets/flowers/snapdragon.webp",
  "ratio": 2.6031,
  "group": "pink",
  "kind": "spike"
 },
 {
  "id": "larkspur",
  "name": "Larkspur",
  "meaning": "Symbolizes an open heart, strong romantic bonds, and lightness.",
  "image": "assets/flowers/larkspur.webp",
  "ratio": 2.5516,
  "group": "blue",
  "kind": "spike"
 },
 {
  "id": "poppy",
  "name": "Poppy",
  "meaning": "Represents peace, remembrance, imagination, and extravagant luxury.",
  "image": "assets/flowers/poppy.webp",
  "ratio": 2.1672,
  "group": "red",
  "kind": "bloom"
 },
 {
  "id": "marigold",
  "name": "Marigold",
  "meaning": "Symbolizes warmth, creativity, determination, and standardizing positive energy.",
  "image": "assets/flowers/marigold.webp",
  "ratio": 1.8156,
  "group": "orange",
  "kind": "bloom"
 },
 {
  "id": "carnation",
  "name": "Carnation",
  "meaning": "Represents fascination, distinction, and deep, lasting affection.",
  "image": "assets/flowers/carnation.webp",
  "ratio": 2.0406,
  "group": "red",
  "kind": "bloom"
 },
 {
  "id": "freesia",
  "name": "Freesia",
  "meaning": "Symbolizes trust, thoughtfulness, friendship, and innocence.",
  "image": "assets/flowers/freesia.webp",
  "ratio": 1.5437,
  "group": "white",
  "kind": "spray"
 },
 {
  "id": "alstroemeria",
  "name": "Alstroemeria",
  "meaning": "Represents strong devotion, supportive friendship, and prosperity.",
  "image": "assets/flowers/alstroemeria.webp",
  "ratio": 1.5172,
  "group": "pink",
  "kind": "lily"
 },
 {
  "id": "lisianthus",
  "name": "Lisianthus",
  "meaning": "Symbolizes appreciation, lifelong bonds, and charismatic charm.",
  "image": "assets/flowers/lisianthus.webp",
  "ratio": 1.6359,
  "group": "purple",
  "kind": "bloom"
 },
 {
  "id": "chrysanthemum",
  "name": "Chrysanthemum",
  "meaning": "Represents longevity, optimism, joy, and long life.",
  "image": "assets/flowers/chrysanthemum.webp",
  "ratio": 1.7141,
  "group": "yellow",
  "kind": "bloom"
 },
 {
  "id": "aster",
  "name": "Aster",
  "meaning": "Symbolizes love, daintiness, wisdom, and faith.",
  "image": "assets/flowers/aster.webp",
  "ratio": 2.0359,
  "group": "purple",
  "kind": "daisy"
 },
 {
  "id": "lavender",
  "name": "Lavender",
  "meaning": "Represents calmness, serenity, grace, and devotion.",
  "image": "assets/flowers/lavender.webp",
  "ratio": 1.8438,
  "group": "purple",
  "kind": "spike"
 },
 {
  "id": "statice",
  "name": "Statice",
  "meaning": "Symbolizes remembrance, sympathy, and success over a long period.",
  "image": "assets/flowers/statice.webp",
  "ratio": 1.7047,
  "group": "purple",
  "kind": "filler"
 },
 {
  "id": "stock",
  "name": "Stock",
  "meaning": "Symbolizes a happy life, lasting beauty, and bonds of affection.",
  "image": "assets/flowers/stock.webp",
  "ratio": 1.8844,
  "group": "purple",
  "kind": "spike"
 },
 {
  "id": "waxflower",
  "name": "Waxflower",
  "meaning": "Symbolizes lasting success, enduring wealth, and happiness in love.",
  "image": "assets/flowers/waxflower.webp",
  "ratio": 1.6234,
  "group": "pink",
  "kind": "filler"
 },
 {
  "id": "babys-breath",
  "name": "Baby’s Breath",
  "meaning": "Symbolizes everlasting love, pure innocence, and the Holy Spirit.",
  "image": "assets/flowers/babys-breath.webp",
  "ratio": 1.5312,
  "group": "white",
  "kind": "filler"
 },
 {
  "id": "bouvardia",
  "name": "Bouvardia",
  "meaning": "Represents enthusiasm, excitement, and a zest for life.",
  "image": "assets/flowers/bouvardia.webp",
  "ratio": 2.1734,
  "group": "pink",
  "kind": "cluster"
 },
 {
  "id": "scabiosa",
  "name": "Scabiosa",
  "meaning": "Symbolizes pure magnetism, love's embrace, and peace.",
  "image": "assets/flowers/scabiosa.webp",
  "ratio": 1.7094,
  "group": "purple",
  "kind": "bloom"
 },
 {
  "id": "hypericum-berries",
  "name": "Hypericum Berries",
  "meaning": "Represents protection, good luck, and cheerful energy.",
  "image": "assets/flowers/hypericum-berries.webp",
  "ratio": 1.6516,
  "group": "red",
  "kind": "filler"
 },
 {
  "id": "limonium",
  "name": "Limonium",
  "meaning": "Symbolizes beauty, remembrance, and a soft, timeless elegance.",
  "image": "assets/flowers/limonium.webp",
  "ratio": 1.525,
  "group": "purple",
  "kind": "filler"
 }
];
