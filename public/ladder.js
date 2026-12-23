// How the level moves in endless practice. No DOM, so the tests can import it.
export const LADDER = ['low', 'medium', 'high', 'extreme'];
export const TO_CLIMB = 2; // right answers in a row, without hints

// outcome: 'right', 'hinted' (right, but with a hint) or 'wrong' (also when the solution was opened).
export function climb({ level, run }, outcome) {
  const at = LADDER.indexOf(level);
  if (outcome === 'hinted') return { level, run, move: 0 };
  if (outcome === 'wrong') return { level: LADDER[Math.max(0, at - 1)], run: 0, move: at > 0 ? -1 : 0 };
  if (run + 1 < TO_CLIMB) return { level, run: run + 1, move: 0 };
  return { level: LADDER[Math.min(LADDER.length - 1, at + 1)], run: 0, move: at < LADDER.length - 1 ? 1 : 0 };
}
