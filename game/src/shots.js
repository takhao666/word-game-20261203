// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh round, steered by a simple autopilot that always picks a legal word from the
// current category, so the frame is what a short game really looks like and the same seed
// always gives the same frame. The timer is frozen in a scene: the clock only runs when a
// person is playing.
import { SCREEN_END, SCREEN_PLAY, submitWord, useLifeline } from './game.js';
import { wordsStartingWith } from './words.js';

const PLAY_WORDS = 7;
const END_WORDS = 13;
const PLAY_SECONDS_LEFT = 47;

/** One legal word for the chain's current letter and category, or null when stuck. */
function nextWord(game) {
  const last = game.chain[game.chain.length - 1];
  const letter = last[last.length - 1];
  const options = wordsStartingWith(game.category, letter, game.used);
  if (options.length === 0) return null;
  return options[Math.floor(game.random() * options.length)];
}

/** Play `count` legal words into the game, using the lifeline once if the chain sticks. */
function playWords(game, count) {
  let played = 0;
  let guard = 0;
  while (played < count && guard < 200) {
    guard += 1;
    const word = nextWord(game);
    if (word === null) {
      if (useLifeline(game) === null) break;
      continue;
    }
    submitWord(game, word);
    played += 1;
  }
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    playWords(game, PLAY_WORDS);
    game.screen = SCREEN_PLAY;
    game.secondsLeft = PLAY_SECONDS_LEFT;
    return SCREEN_PLAY;
  }
  if (name === 'end') {
    playWords(game, END_WORDS);
    game.secondsLeft = 0;
    game.over = true;
    game.screen = SCREEN_END;
    return SCREEN_END;
  }
  return game.screen;
}
