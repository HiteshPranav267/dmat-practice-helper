import { LETTERS, shortestChain, possibleLetters } from './solve-latin.js';

// helpers = number of other fields that must be filled in your head first.
export const HELPERS = { low: [0, 0], medium: [1, 2], high: [3, 6], extreme: [4, 8] };
const GIVENS = { low: [9, 13], medium: [9, 12], high: [8, 12], extreme: [8, 11] };

const cellName = (i) => `row ${Math.floor(i / 5) + 1}, column ${(i % 5) + 1}`;
const reason = (s) =>
  s.how === 'only'
    ? 'the other four letters are already in its row or column'
    : `no other empty field in its ${s.how} can take it`;

function attempt(rng, level) {
  const order = [0, 1, 2, 3, 4];
  const rows = rng.shuffle(order), cols = rng.shuffle(order), names = rng.shuffle([1, 2, 3, 4, 5]);
  const full = [];
  for (const r of rows) for (const c of cols) full.push(names[(r + c) % 5]);
  const target = rng.int(0, 24);
  const [minH, maxH] = HELPERS[level], [minG, maxG] = GIVENS[level];
  const grid = [...full];
  grid[target] = 0;
  let count = 24;
  // Remove clues one at a time while the target stays deducible within the level.
  for (const i of rng.shuffle([...Array(25).keys()])) {
    if (i === target || count <= minG) continue;
    const keep = grid[i];
    grid[i] = 0;
    const chain = shortestChain(grid, target, maxH);
    if (!chain) { grid[i] = keep; continue; }
    count--;
    if (count <= maxG && chain.length - 1 >= minH) return { grid, target, chain, value: full[target] };
  }
  return null;
}

export function makeLatin(rng, level) {
  for (;;) {
    const q = attempt(rng, level);
    if (!q) continue;
    const possible = possibleLetters(q.grid, q.target);
    if (possible.length !== 1 || possible[0] !== q.value) continue;
    const helpers = q.chain.length - 1;
    const tags = [helpers === 0 ? 'Direct answer' : helpers < 3 ? '1–2 helper fields' : '3+ helper fields'];
    if (q.chain.some((s) => s.how === 'only')) tags.push('Only letter left for a field');
    if (q.chain.some((s) => s.how !== 'only')) tags.push('Only field left for a letter');
    return {
      type: 'latin',
      grid: q.grid,
      target: q.target,
      answer: q.value - 1,
      tags,
      steps: helpers + 1,
      chain: q.chain,
      solution: q.chain.map((s, n) =>
        `${n === q.chain.length - 1 ? 'Question mark' : `Fill ${cellName(s.cell)}`}: ${LETTERS[s.value - 1]}, because ${reason(s)}.`),
    };
  }
}
