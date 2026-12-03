// The word list for The Vowel Thief: plain English words a player can guess from
// their consonant skeleton plus a one-word hint. Three tiers by length; a game
// draws two words from each tier, so the words get longer as the rounds go on.
// Every entry is an original pick for this game, written for it.
export const VOWELS = 'AEIOU';

const SHORT = [
  ['APPLE', 'food'], ['BANANA', 'food'], ['TIGER', 'animal'], ['EAGLE', 'animal'],
  ['OCEAN', 'nature'], ['RIVER', 'nature'], ['PIANO', 'music'], ['GUITAR', 'music'],
  ['BREAD', 'food'], ['CHEESE', 'food'], ['CLOUD', 'nature'], ['LEMON', 'food'],
  ['MANGO', 'food'], ['ZEBRA', 'animal'], ['KOALA', 'animal'], ['PANDA', 'animal'],
  ['ROBIN', 'animal'], ['SNAKE', 'animal'], ['HORSE', 'animal'], ['SHEEP', 'animal'],
  ['PIZZA', 'food'], ['PASTA', 'food'], ['HONEY', 'food'], ['MOUSE', 'animal'],
];

const MEDIUM = [
  ['GIRAFFE', 'animal'], ['OCTOPUS', 'animal'], ['DOLPHIN', 'animal'], ['PENGUIN', 'animal'],
  ['POPCORN', 'food'], ['CARROT', 'food'], ['POTATO', 'food'], ['TOMATO', 'food'],
  ['ORANGE', 'food'], ['GRAPES', 'food'], ['TURTLE', 'animal'], ['MONKEY', 'animal'],
  ['SPIDER', 'animal'], ['RABBIT', 'animal'], ['CAMERA', 'object'], ['ROCKET', 'object'],
  ['BRIDGE', 'place'], ['CASTLE', 'place'], ['FOREST', 'nature'], ['DESERT', 'nature'],
  ['ISLAND', 'nature'], ['VOLCANO', 'nature'], ['VIOLIN', 'music'], ['TRUMPET', 'music'],
  ['JUNGLE', 'nature'], ['DRAGON', 'mythical creature'],
];

const LONG = [
  ['ELEPHANT', 'animal'], ['CROCODILE', 'animal'], ['ALLIGATOR', 'animal'], ['BUTTERFLY', 'animal'],
  ['STRAWBERRY', 'food'], ['WATERMELON', 'food'], ['CHOCOLATE', 'food'], ['MOUNTAIN', 'nature'],
  ['AVALANCHE', 'nature'], ['KANGAROO', 'animal'], ['SQUIRREL', 'animal'], ['PORCUPINE', 'animal'],
  ['FIREWORKS', 'object'], ['TELESCOPE', 'object'], ['HELICOPTER', 'object'], ['SANDWICH', 'food'],
  ['SPAGHETTI', 'food'], ['PINEAPPLE', 'food'], ['BLUEBERRY', 'food'], ['LIGHTHOUSE', 'place'],
  ['WATERFALL', 'nature'], ['SNOWFLAKE', 'nature'], ['BLACKBERRY', 'food'], ['ASTRONAUT', 'person'],
];

/** The vowels of a word, in the order they appear: the answer the player rebuilds. */
export function vowelsOf(text) {
  const found = [];
  for (const ch of text) if (VOWELS.includes(ch)) found.push(ch);
  return found;
}

/** The word with its vowels blanked: each entry is a consonant letter or null. */
export function skeletonOf(text) {
  return [...text].map((ch) => (VOWELS.includes(ch) ? null : ch));
}

/** Pick two words from a tier without repeating, using the game's seeded random. */
function pickTwo(tier, random) {
  const pool = tier.slice();
  const picked = [];
  for (let n = 0; n < 2; n += 1) {
    const at = Math.floor(random() * pool.length);
    picked.push(pool.splice(at, 1)[0]);
  }
  return picked;
}

/** The six words of one game: two short, two medium, two long, in that order. */
export function pickGameWords(random) {
  const chosen = [...pickTwo(SHORT, random), ...pickTwo(MEDIUM, random), ...pickTwo(LONG, random)];
  return chosen.map(([text, hint]) => ({ text, hint, vowels: vowelsOf(text), skeleton: skeletonOf(text) }));
}
