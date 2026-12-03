// The renderer: reads the game state and paints it into the page's three screens.
// It never changes the state; main.js owns the loop and input owns the events.
import { MAX_STRIKES, ROUNDS_PER_GAME, ROUND_SECONDS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './state.js';

export function createRenderer() {
  const els = {
    title: document.getElementById('screen-title'),
    play: document.getElementById('screen-play'),
    over: document.getElementById('screen-over'),
    score: document.getElementById('hud-score'),
    round: document.getElementById('hud-round'),
    streak: document.getElementById('hud-streak'),
    best: document.getElementById('hud-best'),
    timerFill: document.getElementById('timer-fill'),
    titleBest: document.getElementById('title-best'),
    hint: document.getElementById('hint-line'),
    tiles: document.getElementById('tiles'),
    feedback: document.getElementById('feedback'),
    strikes: document.getElementById('strikes'),
    vowels: document.getElementById('vowels'),
    finalScore: document.getElementById('final-score'),
    finalSolved: document.getElementById('final-solved'),
    finalStreak: document.getElementById('final-streak'),
    finalGrade: document.getElementById('final-grade'),
    overBest: document.getElementById('over-best'),
    status: document.getElementById('status'),
  };

  /** Rebuild the letter tiles for the current round's word. */
  function paintTiles(state) {
    const word = state.word;
    els.tiles.innerHTML = '';
    if (word === null) return;
    word.skeleton.forEach((ch, index) => {
      const tile = document.createElement('span');
      if (ch === null) {
        const filledAt = blankIndex(word, index);
        const letter = state.revealed
          ? word.vowels[filledAt]
          : state.entry[filledAt] ?? '';
        tile.className = `tile blank${letter ? ' filled' : ''}${state.revealed ? ' revealed' : ''}`;
        tile.textContent = letter || '·';
      } else {
        tile.className = 'tile';
        tile.textContent = ch;
      }
      els.tiles.appendChild(tile);
    });
  }

  /** Which blank slot (0th, 1st, ...) a skeleton position is. */
  function blankIndex(word, position) {
    let seen = -1;
    for (let i = 0; i <= position; i += 1) if (word.skeleton[i] === null) seen += 1;
    return seen;
  }

  function paintStrikes(state) {
    const left = MAX_STRIKES - state.strikes;
    els.strikes.textContent = `Guesses left: ${'● '.repeat(left).trim()}${'○ '.repeat(state.strikes).trim()}`;
  }

  function draw(state) {
    els.title.hidden = state.screen !== SCREEN_TITLE;
    els.play.hidden = state.screen !== SCREEN_PLAY;
    els.over.hidden = state.screen !== SCREEN_OVER;

    els.score.textContent = String(state.score);
    els.round.textContent = `${Math.min(state.roundIndex + 1, ROUNDS_PER_GAME)}/${ROUNDS_PER_GAME}`;
    els.streak.textContent = String(state.streak);
    els.best.textContent = String(state.best);
    els.timerFill.style.width = `${Math.max(0, (state.secondsLeft / ROUND_SECONDS) * 100)}%`;

    if (state.screen === SCREEN_TITLE) {
      els.titleBest.textContent = String(state.best);
    } else if (state.screen === SCREEN_PLAY) {
      els.hint.innerHTML = `Hint: <span class="hint-word">${state.word.hint}</span> — round ${state.roundIndex + 1} of ${ROUNDS_PER_GAME}`;
      paintTiles(state);
      els.feedback.textContent = state.feedback;
      els.feedback.className = `feedback ${state.feedbackKind}`;
      paintStrikes(state);
      const locked = state.phase !== 'playing' || state.revealed;
      for (const button of els.vowels.querySelectorAll('button')) button.disabled = locked;
      els.status.textContent = state.feedback;
    } else if (state.screen === SCREEN_OVER) {
      els.finalScore.textContent = String(state.score);
      els.finalSolved.textContent = `${state.solved}/${ROUNDS_PER_GAME}`;
      els.finalStreak.textContent = String(state.bestStreak);
      els.finalGrade.textContent = state.grade;
      els.overBest.textContent = String(state.best);
      els.status.textContent = `Game over. Score ${state.score}, ${state.solved} of ${ROUNDS_PER_GAME} words restored, grade ${state.grade}.`;
    }
  }

  /** A wrong guess shakes the tiles once, so the mistake is visible. */
  function shakeTiles() {
    els.tiles.classList.remove('shake');
    void els.tiles.offsetWidth;
    els.tiles.classList.add('shake');
  }

  return { draw, shakeTiles };
}
