// Input: keyboard and mouse, one place. It translates keys and clicks into the
// few actions the state understands, and tells main.js when a wrong guess
// should shake the tiles.
import { eraseVowel, fillVowel, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './state.js';

const VOWEL_KEYS = new Set(['A', 'E', 'I', 'O', 'U']);

/**
 * Wire up the page's buttons and the keyboard.
 * `actions` is what main.js does for each event: start, restart and shake.
 */
export function createInput(state, actions) {
  const startBtn = document.getElementById('start-btn');
  const againBtn = document.getElementById('again-btn');
  const eraseBtn = document.getElementById('erase-btn');
  const vowelBox = document.getElementById('vowels');

  startBtn.addEventListener('click', () => actions.start());
  againBtn.addEventListener('click', () => actions.restart());

  vowelBox.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button === null || button.disabled) return;
    if (button === eraseBtn) {
      eraseVowel(state);
      actions.redraw();
      return;
    }
    const letter = button.getAttribute('data-vowel');
    if (letter !== null) typeVowel(letter);
  });

  function typeVowel(letter) {
    const before = state.strikes;
    fillVowel(state, letter);
    if (state.strikes > before) actions.shake();
    actions.redraw();
  }

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toUpperCase();
    if (state.screen === SCREEN_TITLE && (key === 'ENTER' || key === ' ')) {
      event.preventDefault();
      actions.start();
      return;
    }
    if (state.screen === SCREEN_OVER && key === 'ENTER') {
      event.preventDefault();
      actions.restart();
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (VOWEL_KEYS.has(key) && key.length === 1) {
      typeVowel(key);
    } else if (key === 'BACKSPACE') {
      event.preventDefault();
      eraseVowel(state);
      actions.redraw();
    }
  });
}
