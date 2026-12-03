// Boot and the one loop: the game moves between three screens (title, play, end). The
// clock ticks once a second while a round runs; every action repaints the screen.
// ?seed=N fixes the start word and the first category. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it once and sets
// window.__shotReady for a screenshot.
import { createGame, createRandom, startRound, tick } from './game.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { renderApp } from './ui.js';

const BEST_KEY = 'letterlink-best';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');
const status = document.getElementById('status');

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

let best = readBest();
let game = createGame(createRandom(seed));
game.bestScore = best;

let clock = null;
function stopClock() {
  if (clock !== null) {
    clearInterval(clock);
    clock = null;
  }
}

function repaint() {
  renderApp(root, game);
  bindInput(root, game, repaint, restart, start);
  status.textContent = game.screen === 'play'
    ? `Score ${game.score}, ${game.secondsLeft} seconds left, category ${game.category}.`
    : '';
}

/** Start a round from the title screen: the rules, the clock and the first paint. */
function start() {
  startRound(game);
  startClock();
  repaint();
}

/** A fresh round after the results screen, keeping the best score. */
function restart() {
  stopClock();
  game = createGame(createRandom(Math.floor(Math.random() * 4294967296)));
  game.bestScore = best;
  startRound(game);
  startClock();
  repaint();
}

function startClock() {
  stopClock();
  clock = setInterval(() => {
    if (tick(game)) {
      stopClock();
      if (game.score > best) {
        best = game.score;
        saveBest(best);
      }
      game.bestScore = best;
    }
    repaint();
  }, 1000);
}

// Enter starts a round from the title or results screen (buttons handle their own clicks).
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  if (event.target && event.target.closest && event.target.closest('button, input')) return;
  if (game.screen === 'title') {
    start();
  } else if (game.screen === 'end') {
    restart();
  }
});

if (shot) {
  stageShot(shot, game);
  if (game.screen === 'end') game.bestScore = Math.max(best, game.score);
  repaint();
  window.__shotReady = true;
} else {
  repaint();
}

// A handle for automated play-testing only: lets a test read the round and hurry the
// clock. It changes nothing about how the game plays.
window.__letterlink = {
  get game() { return game; },
  hurry(secondsLeft) { game.secondsLeft = secondsLeft; },
};
