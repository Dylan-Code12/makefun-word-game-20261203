// The screenshot scenes behind ?shot=start|play|end. Each one drives the real
// state machine from a fresh game with a fixed seed, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { advanceRound, failRound, fillVowel, startGame } from './state.js';

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the state for the renderer to draw.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    // Title screen, with a best score to show.
    game.best = 1230;
    return game;
  }

  startGame(game);
  if (name === 'play') {
    // Round one solved, round two half-filled: the shot shows the player's
    // vowel in the tiles, one blank still open, and a good-news feedback line.
    solveRound(game);
    advanceRound(game);
    game.secondsLeft = 31;
    fillVowel(game, game.word.vowels[0]);
    game.feedback = 'One vowel home — keep going!';
    game.feedbackKind = 'good';
    return game;
  }

  // End: five words restored, one lost, so the game-over screen shows a real
  // finished game with its score, streak and grade.
  for (let round = 0; round < 6; round += 1) {
    if (round === 3) failRound(game);
    else solveRound(game);
    advanceRound(game);
  }
  return game;
}

/** Fill every blank of the current word with its true vowel, in order. */
function solveRound(game) {
  const vowels = game.word.vowels.slice();
  for (const letter of vowels) fillVowel(game, letter);
}
