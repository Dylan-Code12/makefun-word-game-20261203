// The game state: one small state machine with three screens (title, play, over)
// and two phases inside a round (playing, roundDone). Nothing here touches the
// DOM; render.js reads this state and paints it.
import {
  MAX_STRIKES,
  POINTS_PER_SECOND_LEFT,
  POINTS_PER_STREAK,
  POINTS_SOLVED,
  POINTS_WRONG,
  ROUNDS_PER_GAME,
  ROUND_SECONDS,
} from './config.js';
import { pickGameWords } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const PHASE_PLAYING = 'playing';
export const PHASE_ROUND_DONE = 'roundDone';

/** A fresh game, on the title screen, waiting for the player to start. */
export function createGame(random) {
  return {
    random,
    screen: SCREEN_TITLE,
    phase: PHASE_PLAYING,
    words: [],
    roundIndex: 0,
    word: null,
    /** The vowels the player has typed into the blank slots, in order. */
    entry: [],
    strikes: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    secondsLeft: ROUND_SECONDS,
    /** The one-line message under the tiles, and whether it is good, bad or plain. */
    feedback: '',
    feedbackKind: 'info',
    /** Points won or lost on the last guess, shown beside the feedback. */
    lastGain: 0,
    /** True once a round is lost: the answer is shown instead of the blanks. */
    revealed: false,
    /** True when the round just ended; main.js advances after a short pause. */
    roundDone: false,
    best: 0,
    grade: '',
  };
}

/** Start (or restart) a game: fresh words, fresh score, first round loaded. */
export function startGame(state) {
  state.words = pickGameWords(state.random);
  state.roundIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.solved = 0;
  state.screen = SCREEN_PLAY;
  loadRound(state);
}

function loadRound(state) {
  state.word = state.words[state.roundIndex];
  state.entry = [];
  state.strikes = 0;
  state.secondsLeft = ROUND_SECONDS;
  state.phase = PHASE_PLAYING;
  state.revealed = false;
  state.roundDone = false;
  state.lastGain = 0;
  state.feedback = `Hint: ${state.word.hint} — ${state.word.vowels.length} vowels missing.`;
  state.feedbackKind = 'info';
}

/** How many blank vowel slots the current word has. */
export function blankCount(state) {
  return state.word === null ? 0 : state.word.vowels.length;
}

/** Type one vowel into the next blank slot; a full entry is checked at once. */
export function fillVowel(state, letter) {
  if (state.screen !== SCREEN_PLAY || state.phase !== PHASE_PLAYING || state.revealed) return;
  if (state.entry.length >= blankCount(state)) return;
  state.entry.push(letter);
  if (state.entry.length === blankCount(state)) checkEntry(state);
}

/** Erase the last vowel typed. */
export function eraseVowel(state) {
  if (state.screen !== SCREEN_PLAY || state.phase !== PHASE_PLAYING || state.revealed) return;
  state.entry.pop();
}

function checkEntry(state) {
  const correct = state.entry.every((letter, index) => letter === state.word.vowels[index]);
  if (correct) {
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gain = POINTS_SOLVED
      + POINTS_PER_SECOND_LEFT * Math.ceil(state.secondsLeft)
      + POINTS_PER_STREAK * state.streak;
    state.score += gain;
    state.lastGain = gain;
    state.solved += 1;
    state.feedback = `Word restored! "${state.word.text}" — +${gain} points.`;
    state.feedbackKind = 'good';
    endRound(state);
  } else {
    state.strikes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - POINTS_WRONG);
    state.lastGain = -POINTS_WRONG;
    state.entry = [];
    if (state.strikes >= MAX_STRIKES) {
      state.feedback = `Three wrong guesses — the word was "${state.word.text}".`;
      state.feedbackKind = 'bad';
      failRound(state);
    } else {
      state.feedback = `Not that one — ${MAX_STRIKES - state.strikes} ${MAX_STRIKES - state.strikes === 1 ? 'guess' : 'guesses'} left. Try again!`;
      state.feedbackKind = 'bad';
    }
  }
}

/** The round is lost: reveal the answer and end the round. */
export function failRound(state) {
  state.revealed = true;
  endRound(state);
}

/** The clock ran out on this round. */
export function timeOut(state) {
  if (state.phase !== PHASE_PLAYING) return;
  state.feedback = `Time's up — the word was "${state.word.text}".`;
  state.feedbackKind = 'bad';
  failRound(state);
}

function endRound(state) {
  state.phase = PHASE_ROUND_DONE;
  state.roundDone = true;
}

/** Move to the next round, or to the game-over screen after the last one. */
export function advanceRound(state) {
  state.roundIndex += 1;
  if (state.roundIndex >= ROUNDS_PER_GAME) {
    state.screen = SCREEN_OVER;
    state.grade = gradeFor(state.solved);
    state.best = Math.max(state.best, state.score);
  } else {
    loadRound(state);
  }
}

/** The clock ticks only while a round is being played. */
export function tick(state, dtSeconds) {
  if (state.screen !== SCREEN_PLAY || state.phase !== PHASE_PLAYING) return;
  state.secondsLeft -= dtSeconds;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    timeOut(state);
  }
}

function gradeFor(solved) {
  if (solved >= 6) return 'S';
  if (solved === 5) return 'A';
  if (solved === 4) return 'B';
  if (solved === 3) return 'C';
  return 'D';
}
