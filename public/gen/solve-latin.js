// Grid = array of 25 entries, 0 for empty, 1..5 for A..E.
export const LETTERS = 'ABCDE';
const rowCells = (r) => [0, 1, 2, 3, 4].map((c) => r * 5 + c);
const colCells = (c) => [0, 1, 2, 3, 4].map((r) => r * 5 + c);
const PEERS = [...Array(25).keys()].map((i) =>
  [...rowCells(Math.floor(i / 5)), ...colCells(i % 5)].filter((j) => j !== i),
);

export function candidates(grid, i) {
  if (grid[i]) return [];
  const used = new Set(PEERS[i].map((j) => grid[j]));
  return [1, 2, 3, 4, 5].filter((v) => !used.has(v));
}

// Why field i can be filled right now, or null.
export function forced(grid, i) {
  const c = candidates(grid, i);
  if (c.length === 1) return { cell: i, value: c[0], how: 'only' };
  for (const [unit, cells] of [['row', rowCells(Math.floor(i / 5))], ['column', colCells(i % 5)]]) {
    for (const v of c) {
      if (cells.every((j) => j === i || grid[j] === v || !candidates(grid, j).includes(v))) {
        return { cell: i, value: v, how: unit };
      }
    }
  }
  return null;
}

// Shortest chain of forced fields ending at the target (iterative deepening).
export function shortestChain(grid, target, maxHelpers) {
  for (let depth = 0; depth <= maxHelpers; depth++) {
    const dead = new Map();
    const work = [...grid];
    const walk = (left, mask) => {
      const hit = forced(work, target);
      if (hit) return [hit];
      if (!left || (dead.get(mask) ?? -1) >= left) return null;
      for (let i = 0; i < 25; i++) {
        if (work[i] || i === target) continue;
        const step = forced(work, i);
        if (!step) continue;
        work[i] = step.value;
        const rest = walk(left - 1, mask | (1 << i));
        work[i] = 0;
        if (rest) return [step, ...rest];
      }
      dead.set(mask, left);
      return null;
    };
    const chain = walk(depth, 0);
    if (chain) return chain;
  }
  return null;
}

// Every letter the target can take across all completions of the grid.
export function possibleLetters(grid, target) {
  if (grid.some((v, i) => v && PEERS[i].some((j) => grid[j] === v))) return [];
  const work = [...grid];
  const complete = () => {
    let best = -1, options = null;
    for (let i = 0; i < 25; i++) {
      if (work[i]) continue;
      const c = candidates(work, i);
      if (!options || c.length < options.length) { best = i; options = c; }
    }
    if (best < 0) return true;
    for (const v of options) {
      work[best] = v;
      const ok = complete();
      work[best] = 0;
      if (ok) return true;
    }
    return false;
  };
  return candidates(grid, target).filter((v) => {
    work[target] = v;
    const ok = complete();
    work[target] = 0;
    return ok;
  });
}
