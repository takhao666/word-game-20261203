// Everything the player sees: the title screen with its how-to-play panel, the round in
// progress (category card, word chain, input, feedback, on-screen keyboard) and the
// end-of-round screen. The page is plain DOM, no canvas, so every word, rule and score
// reads at a glance in a screenshot. All text is built from the game state; nothing here
// invents a word or a score.
import {
  CATEGORY_EVERY,
  MAX_COMBO,
  ROUND_SECONDS,
  REJECT_TOO_SHORT,
  REJECT_USED,
  REJECT_WRONG_CATEGORY,
  REJECT_WRONG_LETTER,
  SCREEN_END,
  SCREEN_PLAY,
  SCREEN_TITLE,
  requiredLetter,
  roundSummary,
} from './game.js';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** The words the feedback line shows for each kind of result. */
export function feedbackText(game) {
  const result = game.lastResult;
  if (!result) return 'Type your first word — it must start with the last letter of the start word.';
  if (result.lifeline) return `Fresh start: ${result.word.toUpperCase()} — build from here.`;
  if (result.ok) {
    let line = `✓ ${result.word.toUpperCase()} fits ${result.category} — +${result.points} pts (combo ×${Math.min(result.combo, MAX_COMBO)})`;
    if (result.shifted) line += ` · Category shifts to ${result.category}!`;
    return line;
  }
  switch (result.reason) {
    case REJECT_TOO_SHORT:
      return '✗ Too short — words need 3 letters or more.';
    case REJECT_WRONG_LETTER: {
      const prev = game.chain[game.chain.length - 1].toUpperCase();
      return `✗ Must start with “${result.letter.toUpperCase()}” — the last letter of ${prev}.`;
    }
    case REJECT_USED:
      return `✗ ${result.word.toUpperCase()} is already in your chain.`;
    case REJECT_WRONG_CATEGORY:
      return `✗ ${result.word.toUpperCase()} is not a ${result.category} word — try another ${result.letter.toUpperCase()}… word.`;
    default:
      return '✗ That word did not count — try another.';
  }
}

/** How many words of a long chain the chain box shows; older words collapse to a count. */
export const MAX_CHAIN_SHOWN = 8;

export function chainHtml(game) {
  const chain = game.chain;
  const shown = chain.length > MAX_CHAIN_SHOWN
    ? chain.slice(chain.length - MAX_CHAIN_SHOWN)
    : chain;
  const prefix = chain.length > MAX_CHAIN_SHOWN
    ? `<span class="chip chip-early">… ${chain.length - MAX_CHAIN_SHOWN} earlier</span><span class="chain-arrow">→</span>`
    : '';
  return prefix + shown
    .map((word, index) => {
      const last = index === shown.length - 1;
      return `<span class="chip${last ? ' chip-last' : ''}">${word.toUpperCase()}</span>`;
    })
    .join('<span class="chain-arrow">→</span>');
}

function dotsHtml(game) {
  let dots = '';
  for (let i = 0; i < CATEGORY_EVERY; i += 1) {
    dots += `<span class="dot${i < game.wordsInCategory ? ' dot-on' : ''}"></span>`;
  }
  return dots;
}

function keyboardHtml() {
  return KEY_ROWS.map((row) => `<div class="key-row">${[...row]
    .map((letter) => `<button type="button" class="key" data-letter="${letter}">${letter}</button>`)
    .join('')}</div>`).join('')
    + '<div class="key-row"><button type="button" class="key key-wide" data-key="backspace">⌫</button>'
    + '<button type="button" class="key key-wide key-enter" data-key="enter">ENTER ↵</button></div>';
}

function titleHtml(game) {
  return `
  <section class="panel title-panel">
    <h1 class="game-title">LETTERLINK</h1>
    <p class="tagline">The word-chain game where every word has to earn its place.</p>
    <div class="howto">
      <h2>HOW TO PLAY</h2>
      <ol>
        <li><b>Chain it.</b> Each word must start with the <b>last letter</b> of the word before it. <span class="example">TIGER → RABBIT → TULIP</span></li>
        <li><b>Fit the category.</b> Every word must belong to the category on show — <b>ANIMALS, FOOD, PLACES, THINGS, NATURE</b> or <b>JOBS</b>. The category shifts every <b>3 good words</b>, so the same letter keeps asking for something new.</li>
        <li><b>Beat the clock.</b> You have <b>90 seconds</b>. Longer words score more: 10 points per letter.</li>
        <li><b>Build a combo.</b> Good words in a row raise your multiplier up to <b>×5</b>. One bad word breaks it — and tells you exactly why.</li>
        <li><b>Stuck?</b> The <b>fresh start</b> lifeline hands you a new word once per round.</li>
      </ol>
      <p class="controls"><b>Controls:</b> type letters on your keyboard and press <b>Enter</b> to play a word — or tap the on-screen keys with your mouse. <b>Enter</b> starts the round.</p>
    </div>
    <button type="button" class="big-btn" id="start-btn">▶ &nbsp;START A ROUND</button>
    <p class="best-line">Best score this visit: <b id="best-value">${game.bestScore ?? 0}</b></p>
  </section>`;
}

function playHtml(game) {
  const letter = requiredLetter(game).toUpperCase();
  const minutes = Math.floor(game.secondsLeft / 60);
  const seconds = String(game.secondsLeft % 60).padStart(2, '0');
  const timerPct = Math.round((game.secondsLeft / ROUND_SECONDS) * 100);
  const lowTime = game.secondsLeft <= 15;
  return `
  <section class="panel play-panel">
    <header class="hud">
      <div class="hud-box"><span class="hud-label">SCORE</span><span class="hud-value" id="score-value">${game.score}</span></div>
      <div class="hud-box"><span class="hud-label">COMBO</span><span class="hud-value" id="combo-value">×${Math.max(1, Math.min(game.combo, MAX_COMBO))}</span></div>
      <div class="hud-box hud-time${lowTime ? ' hud-time-low' : ''}"><span class="hud-label">TIME</span><span class="hud-value" id="timer-value">${minutes}:${seconds}</span></div>
    </header>
    <div class="timer-track"><div class="timer-fill${lowTime ? ' timer-fill-low' : ''}" id="timer-bar" style="width:${timerPct}%"></div></div>
    <div class="category-card">
      <span class="category-label">CATEGORY</span>
      <span class="category-name" id="category-name">${game.category}</span>
      <span class="category-dots" title="Words until the category shifts">${dotsHtml(game)}</span>
      <span class="category-note">shifts after ${CATEGORY_EVERY - game.wordsInCategory} more word${CATEGORY_EVERY - game.wordsInCategory === 1 ? '' : 's'}</span>
    </div>
    <div class="chain-box">
      <span class="chain-label">YOUR CHAIN</span>
      <div class="chain" id="chain">${chainHtml(game)}</div>
      <p class="next-letter">Next word starts with <span class="big-letter" id="required-letter">${letter}</span></p>
    </div>
    <div class="input-row">
      <input id="word-input" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false"
        placeholder="Type a ${game.category.toLowerCase()} word starting with ${letter}…" aria-label="Your word">
      <button type="button" class="big-btn play-btn" id="submit-btn">PLAY ↵</button>
    </div>
    <p class="feedback${game.lastResult && !game.lastResult.ok ? ' feedback-bad' : ''}" id="feedback" role="status">${feedbackText(game)}</p>
    <div class="keyboard" id="keyboard">${keyboardHtml()}</div>
    <button type="button" class="link-btn" id="lifeline-btn" ${game.lifelineUsed ? 'disabled' : ''}>${game.lifelineUsed ? 'Fresh start used ✓' : '↻ Stuck? Fresh start word (once per round)'}</button>
  </section>`;
}

function endHtml(game) {
  const summary = roundSummary(game);
  return `
  <section class="panel end-panel">
    <h1 class="game-title">TIME&rsquo;S UP!</h1>
    <p class="tagline">Your chain ran out of clock — here is how it ended.</p>
    <div class="final-score"><span class="final-label">FINAL SCORE</span><span class="final-value" id="final-score">${summary.score}</span></div>
    <div class="stats">
      <div class="stat"><span class="stat-value">${summary.wordsPlayed}</span><span class="stat-label">words played</span></div>
      <div class="stat"><span class="stat-value">${summary.longestChain}</span><span class="stat-label">longest chain</span></div>
      <div class="stat"><span class="stat-value">${summary.bestWord.toUpperCase()}</span><span class="stat-label">best word</span></div>
      <div class="stat"><span class="stat-value">×${summary.bestCombo}</span><span class="stat-label">best streak</span></div>
      <div class="stat"><span class="stat-value">${summary.accuracy}%</span><span class="stat-label">words accepted</span></div>
    </div>
    <div class="chain-box">
      <span class="chain-label">YOUR FINAL CHAIN</span>
      <div class="chain">${chainHtml(game)}</div>
    </div>
    <button type="button" class="big-btn" id="play-again-btn">▶ &nbsp;PLAY AGAIN</button>
    <p class="best-line">Best score this visit: <b id="best-value">${game.bestScore ?? 0}</b></p>
  </section>`;
}

/** Paint the whole app for the game's current screen. */
export function renderApp(root, game) {
  if (game.screen === SCREEN_TITLE) root.innerHTML = titleHtml(game);
  else if (game.screen === SCREEN_PLAY) root.innerHTML = playHtml(game);
  else if (game.screen === SCREEN_END) root.innerHTML = endHtml(game);
  const input = root.querySelector('#word-input');
  if (input) input.focus();
}
