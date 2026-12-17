// Movement, rotation and colour rules of Figure Sequences. Cells are 0..15 (row * 4 + col).
export const N = 4;
export const cellOf = (r, c) => r * N + c;
export const rowOf = (p) => Math.floor(p / N);
export const colOf = (p) => p % N;
const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;

// Outer boundary, clockwise from the top-left corner.
export const BORDER = [0, 1, 2, 3, 7, 11, 15, 14, 13, 12, 8, 4];
// Direction cycles, listed in clockwise order: left, up, right, down.
export const DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]];
export const AXES = { row: [0, 1], col: [1, 0], diag: [1, 1], anti: [-1, 1] };

export function lineThrough(p, axis) {
  const [dr, dc] = AXES[axis];
  let r = rowOf(p), c = colOf(p);
  while (inside(r - dr, c - dc)) { r -= dr; c -= dc; }
  const cells = [];
  while (inside(r, c)) { cells.push(cellOf(r, c)); r += dr; c += dc; }
  return cells;
}

// Step sizes for the five transitions between matrices 1..6.
const stepSizes = (step) => [1, 2, 3, 4, 5].map((k) => (step === 'x+1' ? k : step));

// Returns six positions, or null if the rule cannot be applied from this start.
export function positions(rule, start) {
  if (rule.type === 'static') return Array(6).fill(start);
  const out = [start];
  if (rule.type === 'line') {
    // Bounce = retrace the same line. A diagonal mover never switches diagonal.
    const cells = lineThrough(start, rule.axis);
    if (cells.length < 2) return null;
    let i = cells.indexOf(start), dir = rule.dir;
    for (const k of stepSizes(rule.step)) {
      for (let s = 0; s < k; s++) {
        if (i + dir < 0 || i + dir >= cells.length) dir = -dir;
        i += dir;
      }
      out.push(cells[i]);
    }
    return out;
  }
  if (rule.type === 'border') {
    let i = BORDER.indexOf(start);
    if (i < 0) return null;
    for (const k of stepSizes(rule.step)) {
      i = (((i + rule.dir * k) % 12) + 12) % 12;
      out.push(BORDER[i]);
    }
    return out;
  }
  // cycle: one field per matrix, direction turns by a quarter each time
  let r = rowOf(start), c = colOf(start);
  for (let t = 0; t < 5; t++) {
    const [dr, dc] = DIRS[(((rule.first + rule.turn * t) % 4) + 4) % 4];
    r += dr; c += dc;
    if (!inside(r, c)) return null;
    out.push(cellOf(r, c));
  }
  return out;
}

// Orientation in quarter turns clockwise.
export function rotations(rule, start) {
  const out = [start];
  let r = start;
  for (let k = 1; k <= 5; k++) {
    r = (((r + rule.dir * (rule.step === 'x+1' ? k : rule.step)) % 4) + 4) % 4;
    out.push(r);
  }
  return out;
}

export const colours = (palette) => [0, 1, 2, 3, 4, 5].map((t) => palette[t % palette.length]);

// Every rule the solver is allowed to consider.
export const POSITION_RULES = (() => {
  const rules = [{ type: 'static' }];
  for (const step of [1, 2, 3, 'x+1']) {
    for (const axis of Object.keys(AXES)) for (const dir of [1, -1]) rules.push({ type: 'line', axis, dir, step });
    for (const dir of [1, -1]) rules.push({ type: 'border', dir, step });
  }
  for (let first = 0; first < 4; first++) for (const turn of [1, -1]) rules.push({ type: 'cycle', first, turn });
  return rules;
})();

export const ROTATION_RULES = [
  { dir: 1, step: 0 }, { dir: 1, step: 1 }, { dir: 1, step: 2 }, { dir: -1, step: 1 },
  { dir: 1, step: 'x+1' }, { dir: -1, step: 'x+1' },
];
