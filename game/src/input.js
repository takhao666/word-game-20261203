// Input: the physical keyboard and the on-screen keys, plus the buttons. One job: turn
// what the player does into game calls, then ask the UI to repaint. Enter submits a word;
// Escape clears the word being typed. The title and results screens are started from
// main.js, which owns the one document-level Enter key.
import { startRound, submitWord, useLifeline } from './game.js';

/**
 * Wire the buttons and keys of the freshly painted screen. `onChange` runs after every
 * action that changes the game, so the caller can repaint and restart the clock.
 * `onRestart` runs when the player asks for a new round from the results screen, and
 * `onStart` when the player starts a round from the title screen.
 */
export function bindInput(root, game, onChange, onRestart, onStart) {
  const input = root.querySelector('#word-input');

  const start = root.querySelector('#start-btn');
  if (start) start.addEventListener('click', onStart);

  const submit = () => {
    if (!input || game.screen !== 'play') return;
    const value = input.value;
    if (value.trim() === '') return;
    submitWord(game, value);
    input.value = '';
    onChange();
  };

  const play = root.querySelector('#submit-btn');
  if (play) play.addEventListener('click', submit);

  const again = root.querySelector('#play-again-btn');
  if (again) again.addEventListener('click', onRestart);

  const lifeline = root.querySelector('#lifeline-btn');
  if (lifeline) {
    lifeline.addEventListener('click', () => {
      if (useLifeline(game)) onChange();
    });
  }

  const keyboard = root.querySelector('#keyboard');
  if (keyboard) {
    keyboard.addEventListener('click', (event) => {
      const key = event.target.closest('[data-letter], [data-key]');
      if (!key || !input) return;
      if (key.dataset.letter) {
        input.value = (input.value + key.dataset.letter).slice(0, 20);
        input.focus();
      } else if (key.dataset.key === 'backspace') {
        input.value = input.value.slice(0, -1);
        input.focus();
      } else if (key.dataset.key === 'enter') {
        submit();
      }
    });
  }

  if (input) {
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        submit();
      } else if (event.key === 'Escape') {
        input.value = '';
      }
    });
  }
}
