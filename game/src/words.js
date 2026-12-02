// words.js — the market's menu: every clue category and the words a
// customer will accept for it. All words are 3-7 letters, common English,
// and each round's tiles are dealt from one of these words, so an answer
// is always spellable. Original word lists written for this game.

export const CATEGORIES = [
  {
    id: "fruit",
    label: "FRUIT",
    emoji: "🍎",
    clue: "Something sweet that grows on a plant or tree",
    words: [
      "APPLE", "PEAR", "PLUM", "MELON", "LEMON", "GRAPE", "MANGO",
      "BERRY", "PEACH", "CHERRY", "BANANA", "ORANGE", "KIWI", "FIG",
      "DATE", "LIME", "PAPAYA", "GUAVA",
    ],
  },
  {
    id: "animal",
    label: "ANIMAL",
    emoji: "🦁",
    clue: "A creature with fur, feathers, fins or scales",
    words: [
      "LION", "TIGER", "BEAR", "WOLF", "FOX", "HORSE", "MOUSE",
      "RABBIT", "MONKEY", "PANDA", "ZEBRA", "EAGLE", "SHARK",
      "SNAKE", "FROG", "DUCK", "GOAT", "SHEEP", "CAMEL", "OTTER",
    ],
  },
  {
    id: "kitchen",
    label: "IN THE KITCHEN",
    emoji: "🍳",
    clue: "Something you cook with, eat from, or find in a kitchen",
    words: [
      "KNIFE", "SPOON", "FORK", "PLATE", "POT", "PAN", "OVEN",
      "KETTLE", "MIXER", "TOASTER", "BLENDER", "APRON", "NAPKIN",
      "LADLE", "STOVE", "SINK", "BOWL", "CUP", "MUG", "TRAY",
    ],
  },
  {
    id: "sport",
    label: "SPORT",
    emoji: "⚽",
    clue: "A game or sport people play or watch",
    words: [
      "SOCCER", "TENNIS", "GOLF", "BOXING", "SKIING", "SURFING",
      "CYCLING", "ROWING", "ARCHERY", "FENCING", "HOCKEY", "RUGBY",
      "CRICKET", "KARATE", "SWIM", "RUN", "JUMP", "DARTS",
    ],
  },
  {
    id: "weather",
    label: "WEATHER",
    emoji: "🌦️",
    clue: "Something the sky does, or how the air feels",
    words: [
      "RAIN", "SNOW", "WIND", "STORM", "CLOUD", "SUNNY", "FOGGY",
      "HUMID", "FROST", "HAIL", "THUNDER", "BREEZE", "MONSOON",
      "DRIZZLE", "SLEET", "HEAT", "COLD", "WARM", "DRY",
    ],
  },
  {
    id: "music",
    label: "MUSIC",
    emoji: "🎵",
    clue: "An instrument, a sound, or something from a song",
    words: [
      "PIANO", "GUITAR", "VIOLIN", "DRUM", "FLUTE", "TRUMPET",
      "BANJO", "CELLO", "HARP", "SONG", "MELODY", "RHYTHM",
      "CHORUS", "VERSE", "ALBUM", "CONCERT", "STAGE", "BEAT",
      "TUNE", "JAZZ", "ROCK", "OPERA", "CHOIR",
    ],
  },
  {
    id: "vehicle",
    label: "VEHICLE",
    emoji: "🚗",
    clue: "Something that carries people from place to place",
    words: [
      "CAR", "BUS", "TRAIN", "PLANE", "BOAT", "SHIP", "TRUCK",
      "BIKE", "SCOOTER", "TAXI", "ROCKET", "SUBWAY", "FERRY",
      "VAN", "JEEP", "MOPED", "TRAM", "YACHT", "CANOE", "KAYAK",
    ],
  },
  {
    id: "food",
    label: "FOOD",
    emoji: "🍕",
    clue: "Something tasty you can eat or drink",
    words: [
      "PIZZA", "PASTA", "BREAD", "RICE", "SOUP", "SALAD", "CHEESE",
      "BUTTER", "EGG", "BACON", "PANCAKE", "NOODLE", "BURGER",
      "STEAK", "TACOS", "CURRY", "SUSHI", "DONUT", "MUFFIN",
      "COOKIE", "HONEY", "SUGAR", "SALT",
    ],
  },
];

// All words across every category, for quick membership checks.
export const ALL_WORDS = new Set(CATEGORIES.flatMap((c) => c.words));

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

// Pick a category the player has not seen yet this game if possible.
export function pickCategory(rng, usedIds) {
  const fresh = CATEGORIES.filter((c) => !usedIds.includes(c.id));
  const pool = fresh.length > 0 ? fresh : CATEGORIES;
  return pool[Math.floor(rng() * pool.length)];
}

// Pick the round's hidden target word: the word the tiles are built from,
// so at least one correct answer is always spellable.
export function pickTargetWord(category, rng) {
  return category.words[Math.floor(rng() * category.words.length)];
}
