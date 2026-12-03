// The rules and the round: Letterlink is a word chain. The game hands the player a start
// word; every word the player types must (1) start with the last letter of the word before
// it and (2) belong to the category on show. The category shifts every three good words, so
// the same letter keeps asking for a different kind of word. A round lasts 90 seconds.
// Consecutive good words build a combo multiplier (x1 up to x5); a bad word breaks the combo
// and says exactly why. Once a round the player may call for a fresh start word.
import { CATEGORIES, WORD_LISTS, WORD_SETS, wordsStartingWith } from './words.js';

export const ROUND_SECONDS = 90;
export const CATEGORY_EVERY = 3;
export const MAX_COMBO = 5;
export const MIN_WORD = 3;

/** The screens the game moves between. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** Why a submitted word was refused, as a short code the UI turns into words. */
export const REJECT_TOO_SHORT = 'too-short';
export const REJECT_WRONG_LETTER = 'wrong-letter';
export const REJECT_WRONG_CATEGORY = 'wrong-category';
export const REJECT_USED = 'used';
export const REJECT_UNKNOWN = 'unknown';

/** A tiny seeded random source, so a screenshot scene replays the same round. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}

/** A fresh round state: the game picks a start word and the first category. */
export function createGame(random) {
  const categoryIndex = Math.floor(random() * CATEGORIES.length);
  const category = CATEGORIES[categoryIndex];
  const startWord = pick(random, WORD_LISTS[category]);
  return {
    screen: SCREEN_TITLE,
    random,
    categoryIndex,
    category,
    wordsInCategory: 0,
    chain: [startWord],
    used: new Set([startWord]),
    startWord,
    score: 0,
    combo: 0,
    bestCombo: 0,
    secondsLeft: ROUND_SECONDS,
    lifelineUsed: false,
    submitted: 0,
    accepted: 0,
    bestWord: startWord,
    lastResult: null,
    over: false,
  };
}

/** The letter the next word must start with: the last letter of the chain's last word. */
export function requiredLetter(game) {
  const last = game.chain[game.chain.length - 1];
  return last[last.length - 1];
}

/** Points for a word at the current combo: 10 per letter, times the multiplier. */
export function pointsFor(word, combo) {
  return word.length * 10 * Math.min(combo, MAX_COMBO);
}

/**
 * Check a word against the two rules. Returns { ok: true } or { ok: false, reason, ... }.
 * The checks run in the order a player reads them: short, wrong letter, already used,
 * then the category list.
 */
export function checkWord(game, raw) {
  const word = raw.trim().toLowerCase();
  if (word.length < MIN_WORD) return { ok: false, reason: REJECT_TOO_SHORT, word };
  const letter = requiredLetter(game);
  if (word[0] !== letter) return { ok: false, reason: REJECT_WRONG_LETTER, word, letter };
  if (game.used.has(word)) return { ok: false, reason: REJECT_USED, word };
  if (!WORD_SETS[game.category].has(word)) {
    return { ok: false, reason: REJECT_WRONG_CATEGORY, word, category: game.category };
  }
  return { ok: true, word };
}

/**
 * Submit a word: on success it joins the chain, scores, and may shift the category;
 * on failure the combo breaks and the reason is kept for the feedback line.
 * Returns the result object the UI shows.
 */
export function submitWord(game, raw) {
  game.submitted += 1;
  const checked = checkWord(game, raw);
  if (!checked.ok) {
    game.combo = 0;
    game.lastResult = { ...checked, points: 0 };
    return game.lastResult;
  }
  const word = checked.word;
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  const points = pointsFor(word, game.combo);
  game.score += points;
  game.accepted += 1;
  game.chain.push(word);
  game.used.add(word);
  if (word.length > game.bestWord.length) game.bestWord = word;
  game.wordsInCategory += 1;
  let shifted = false;
  if (game.wordsInCategory >= CATEGORY_EVERY) {
    game.wordsInCategory = 0;
    game.categoryIndex = (game.categoryIndex + 1) % CATEGORIES.length;
    game.category = CATEGORIES[game.categoryIndex];
    shifted = true;
  }
  game.lastResult = { ok: true, word, points, combo: game.combo, shifted, category: game.category };
  return game.lastResult;
}

/**
 * The once-a-round lifeline: when the chain is stuck on a letter with no word in the
 * category, the game hands over a fresh start word in the same category. The chain
 * restarts from it; the score stays, the combo resets.
 */
export function useLifeline(game) {
  if (game.lifelineUsed || game.over) return null;
  const options = wordsStartingWith(game.category, requiredLetter(game), game.used);
  const fresh = options.length > 0
    ? pick(game.random, options)
    : pick(game.random, WORD_LISTS[game.category]);
  game.lifelineUsed = true;
  game.combo = 0;
  game.chain = [fresh];
  game.used.add(fresh);
  game.startWord = fresh;
  game.lastResult = { ok: true, word: fresh, points: 0, combo: 0, lifeline: true, category: game.category };
  return game.lastResult;
}

/** One second of the clock. Returns true the moment the round runs out. */
export function tick(game) {
  if (game.over || game.screen !== SCREEN_PLAY) return false;
  game.secondsLeft -= 1;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    game.over = true;
    game.screen = SCREEN_END;
    return true;
  }
  return false;
}

/** Start a round from the title screen. */
export function startRound(game) {
  game.screen = SCREEN_PLAY;
  game.secondsLeft = ROUND_SECONDS;
}

/** The end-of-round summary the results screen shows. */
export function roundSummary(game) {
  const played = game.chain.length - 1;
  return {
    score: game.score,
    wordsPlayed: played,
    longestChain: game.chain.length,
    bestWord: game.bestWord,
    bestCombo: game.bestCombo,
    accuracy: game.submitted === 0 ? 100 : Math.round((game.accepted / game.submitted) * 100),
  };
}
