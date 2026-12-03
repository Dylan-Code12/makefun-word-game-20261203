// Every tuning number and colour in one place. The play area is a fixed-width
// column that centres itself, so no rule below depends on the screen size.
export const ROUNDS_PER_GAME = 6;
export const ROUND_SECONDS = 45;
export const MAX_STRIKES = 3;
export const POINTS_SOLVED = 100;
export const POINTS_PER_SECOND_LEFT = 5;
export const POINTS_PER_STREAK = 10;
export const POINTS_WRONG = 25;
/** How long the round result shows before the next round begins, in ms. */
export const ROUND_PAUSE_MS = 1900;

export const PALETTE = {
  backdrop: '#0e2a25',
  panel: '#f4ead5',
  panelEdge: '#d9c9a3',
  ink: '#22312c',
  muted: '#6b7a72',
  tile: '#22312c',
  tileText: '#f4ead5',
  blank: '#d9a441',
  blankText: '#22312c',
  good: '#2e7d4f',
  bad: '#b3402f',
  accent: '#d9a441',
  timer: '#d9a441',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'vowel-thief.best';
