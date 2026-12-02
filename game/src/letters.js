// letters.js — letter values and tile dealing. A round's 7 tiles are the
// letters of its target word plus filler letters, shuffled, so the target
// (and often other words) can always be spelled from the rack.

// Scrabble-style values: rare letters pay more.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
  L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
  W: 4, X: 8, Y: 4, Z: 10,
};

export function letterValue(letter) {
  return LETTER_VALUES[letter] || 1;
}

// Filler letters weighted toward common English, so racks stay playable.
const FILLER_BAG = "AAAAAEEEEIIIOOOUUUULLNNSSSTRRDDBBCCGGPPMMFFHHVVWWYYKJXQZ";

export function dealTiles(targetWord, rng) {
  const letters = targetWord.split("");
  while (letters.length < 7) {
    letters.push(FILLER_BAG[Math.floor(rng() * FILLER_BAG.length)]);
  }
  // Shuffle with the caller's rng so the deal is reproducible per seed.
  const tiles = letters.slice();
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = tiles[i];
    tiles[i] = tiles[j];
    tiles[j] = tmp;
  }
  return tiles.map((letter, index) => ({ id: index, letter, used: false }));
}

export function countLetters(letters) {
  const counts = {};
  for (const letter of letters) counts[letter] = (counts[letter] || 0) + 1;
  return counts;
}

// True when the word can be spelled from the given tile letters.
export function canSpell(word, tileLetters) {
  const have = countLetters(tileLetters);
  for (const letter of word) {
    if (!have[letter]) return false;
    have[letter]--;
  }
  return true;
}

// Every word of a category that the current rack can spell.
export function spellableWords(category, tileLetters) {
  return category.words.filter((word) => canSpell(word, tileLetters));
}
