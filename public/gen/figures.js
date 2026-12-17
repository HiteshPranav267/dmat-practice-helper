import { positions, rotations, colours, rowOf, colOf, lineThrough } from './figure-rules.js';
import { solveFigures, sameFrame } from './solve-figures.js';

// Shapes that look different after every quarter turn, and shapes that are never rotated.
export const ROTATABLE = ['arrow', 'flag', 'arc', 'trapezoid'];
const PLAIN = ['square', 'hexagon', 'diamond', 'triangle'];
export const COLOURS = ['black', 'white', 'yellow', 'pink', 'orange', 'green'];

// score = total reasoning steps over all symbols.
export const LEVELS = {
  low: { symbols: [1, 1], score: [1, 2], needX: 0 },
  medium: { symbols: [3, 3], score: [4, 6], needX: 0 },
  high: { symbols: [4, 4], score: [9, 12], needX: 1 },
  // Five symbols, two of them identical, so you have to work out which is which.
  extreme: { symbols: [5, 5], score: [13, 18], needX: 2, twins: true },
};

const moveCost = (m) => (m.type === 'static' ? 0 : m.type === 'cycle' || m.step === 'x+1' ? 2 : 1);
const rotCost = (r) => (r.step === 0 ? 0 : r.step === 'x+1' ? 2 : 1);
const colCost = (p) => p.length - 1;

function randomMove(rng, level) {
  const roll = rng.next();
  if (level === 'low') {
    return roll < 0.6
      ? { type: 'line', axis: rng.pick(['row', 'col', 'diag', 'anti']), dir: rng.pick([1, -1]), step: 1 }
      : { type: 'border', dir: rng.pick([1, -1]), step: rng.pick([1, 2]) };
  }
  if (roll < 0.12) return { type: 'static' };
  const hard = level === 'high' || level === 'extreme';
  const step = hard && rng.next() < 0.3 ? 'x+1' : rng.pick([1, 1, 1, 2]);
  if (roll < 0.5) return { type: 'line', axis: rng.pick(['row', 'col', 'diag', 'anti']), dir: rng.pick([1, -1]), step };
  if (roll < 0.82) return { type: 'border', dir: rng.pick([1, -1]), step };
  return { type: 'cycle', first: rng.int(0, 3), turn: rng.pick([1, -1]) };
}

function randomSymbol(rng, level, shape) {
  const move = randomMove(rng, level);
  let rot = { dir: 1, step: 0 };
  if (ROTATABLE.includes(shape) && level !== 'low' && rng.next() < 0.75) {
    rot = { dir: rng.pick([1, -1]), step: (level === 'high' || level === 'extreme') && rng.next() < 0.3 ? 'x+1' : 1 };
  }
  const roll = level === 'low' ? 1 : rng.next();
  const size = roll < 0.25 ? 2 : roll < (level === 'medium' ? 0.3 : 0.45) ? 3 : 1;
  const palette = rng.shuffle(COLOURS).slice(0, size);
  return { shape, move, rot, palette };
}

const moveTags = (m) => {
  const tags = [];
  if (m.type === 'line') tags.push(m.axis === 'row' || m.axis === 'col' ? 'Straight line with bounce' : 'Diagonal with bounce');
  if (m.type === 'border') tags.push('Along the outer border');
  if (m.type === 'cycle') tags.push('Direction cycle');
  if (m.step === 'x+1') tags.push('x+1 movement');
  return tags;
};
const rotTags = (r) => (r.step === 'x+1' ? ['x+1 rotation'] : r.step ? ['Rotation'] : []);
const colTags = (p) => (p.length === 2 ? ['Two alternating colours'] : p.length === 3 ? ['Three-colour cycle'] : []);
const twinTags = (s) => (s.twin ? ['Identical symbols'] : []);
const ruleTags = (s) => [...moveTags(s.move), ...rotTags(s.rot), ...colTags(s.palette), ...twinTags(s)];
const tagsFor = (s, attr) => [
  ...(attr === 'pos' ? moveTags(s.move) : attr === 'rot' ? rotTags(s.rot) : colTags(s.palette)),
  ...twinTags(s),
];

// One wrong value for one attribute of one symbol, chosen to look like a plausible slip.
function mutation(rng, frame, syms, truth) {
  const s = rng.int(0, frame.length - 1);
  const sym = syms[s];
  const attrs = ['pos', 'pos'];
  if (sym.rot.step) attrs.push('rot', 'rot');
  if (sym.palette.length > 1) attrs.push('color', 'color');
  const attr = rng.pick(attrs);
  let value;
  if (attr === 'rot') value = (frame[s].rot + rng.pick([1, 2, 3])) % 4;
  else if (attr === 'color') value = rng.pick(sym.palette.filter((c) => c !== frame[s].color));
  else {
    const here = frame[s].pos;
    const nearby = [];
    for (let p = 0; p < 16; p++) {
      if (Math.max(Math.abs(rowOf(p) - rowOf(here)), Math.abs(colOf(p) - colOf(here))) === 1) nearby.push(p);
    }
    value = rng.pick([...nearby, ...truth.map((f) => f[s].pos)]);
    if (value === here || frame.some((x) => x.pos === value)) return null;
  }
  return { s, attr, value };
}

function apply(frame, muts) {
  const out = frame.map((x) => ({ ...x }));
  for (const m of muts) out[m.s][m.attr] = m.value;
  return out;
}

function makeOptions(rng, correct, syms, truth) {
  for (let tries = 0; tries < 200; tries++) {
    const a = mutation(rng, correct, syms, truth);
    const b = mutation(rng, correct, syms, truth);
    if (!a || !b) continue;
    const sameSlot = a.s === b.s && a.attr === b.attr;
    // A one-symbol question has a single thing to get wrong; otherwise the two slips must differ.
    if (sameSlot && (a.value === b.value || correct.length > 1)) continue;
    // Vary which option sits "in the middle" so majority-voting the options does not work.
    const sets = sameSlot ? [[a], [b]] : [[[a], [b]], [[a], [a, b]], [[b], [a, b]]][rng.int(0, 2)];
    const options = [
      { frame: correct, wrong: [] },
      ...sets.map((muts) => ({
        frame: apply(correct, muts),
        wrong: [...new Set(muts.flatMap((m) => tagsFor(syms[m.s], m.attr)))],
      })),
    ];
    const valid = options.every(
      (o, i) =>
        new Set(o.frame.map((x) => x.pos)).size === o.frame.length &&
        options.every((p, j) => i === j || !sameFrame(o.frame, p.frame)),
    );
    if (valid) return rng.shuffle(options.map((o, i) => ({ ...o, right: i === 0 })));
  }
  return null;
}

const COMPASS = ['left', 'up', 'right', 'down'];
const AXIS_TEXT = {
  row: ['to the right', 'to the left'],
  col: ['downwards', 'upwards'],
  diag: ['diagonally down-right', 'diagonally up-left'],
  anti: ['diagonally up-right', 'diagonally down-left'],
};
const fields = (n) => (n === 'x+1' ? '1 field, then 2, 3, 4, 5 (x+1)' : n === 1 ? '1 field' : `${n} fields`);
export const where = (p) => `row ${rowOf(p) + 1}, column ${colOf(p) + 1}`;

function describe(sym, five, six) {
  const lines = [];
  const m = sym.move;
  if (m.type === 'static') lines.push('Stays in the same field.');
  if (m.type === 'line') {
    lines.push(`Moves ${AXIS_TEXT[m.axis][m.dir === 1 ? 0 : 1]} by ${fields(m.step)}. At the edge it bounces and retraces the same line.`);
  }
  if (m.type === 'border') lines.push(`Moves ${m.dir === 1 ? 'clockwise' : 'counter-clockwise'} along the outer border by ${fields(m.step)}.`);
  if (m.type === 'cycle') {
    const order = [0, 1, 2, 3].map((t) => COMPASS[(m.first + m.turn * t + 8) % 4]);
    lines.push(`Moves 1 field at a time in the repeating order ${order.join(', ')}.`);
  }
  const side = sym.rot.dir === 1 ? 'right' : 'left';
  if (sym.rot.step === 'x+1') lines.push(`Turns ${side} by 90° once, then twice, three times and so on (x+1).`);
  else if (sym.rot.step) lines.push(`Turns 90° to the ${side} each matrix.`);
  if (sym.palette.length > 1) lines.push(`Colour repeats ${sym.palette.join(' → ')}.`);
  const state = (x) => `${where(x.pos)}${sym.palette.length > 1 ? `, ${x.color}` : ''}`;
  lines.push(`Matrix 5: ${state(five)}. Matrix 6: ${state(six)}.`);
  return lines;
}

export function makeFigures(rng, level) {
  const cfg = LEVELS[level];
  for (;;) {
    const count = rng.int(...cfg.symbols);
    const shapes = rng.shuffle([...ROTATABLE, ...PLAIN]).slice(0, count);
    if (cfg.twins) shapes[1] = shapes[0];
    const syms = shapes.map((shape) => randomSymbol(rng, level, shape));
    if (cfg.twins) {
      const colour = rng.pick(COLOURS);
      for (const s of syms.slice(0, 2)) Object.assign(s, { palette: [colour], twin: true });
    }
    const costs = syms.map((s) => moveCost(s.move) + rotCost(s.rot) + colCost(s.palette));
    const score = costs.reduce((a, b) => a + b, 0);
    if (costs.includes(0) || score < cfg.score[0] || score > cfg.score[1]) continue;
    if (syms.filter((s) => s.move.step === 'x+1' || s.rot.step === 'x+1').length < cfg.needX) continue;

    // Place each symbol so that nothing overlaps in any of the six matrices.
    const tracks = [];
    for (const sym of syms) {
      let found = null;
      for (const p of rng.shuffle([...Array(16).keys()])) {
        if (sym.move.type === 'line' && lineThrough(p, sym.move.axis).length < 3) continue;
        const t = positions(sym.move, p);
        if (t && tracks.every((o) => o.every((q, i) => q !== t[i]))) { found = t; break; }
      }
      if (!found) break;
      tracks.push(found);
    }
    if (tracks.length !== syms.length) continue;

    const rots = syms.map((s) => rotations(s.rot, ROTATABLE.includes(s.shape) ? rng.int(0, 3) : 0));
    const cols = syms.map((s) => colours(s.palette));
    const truth = [0, 1, 2, 3, 4, 5].map((t) =>
      syms.map((s, i) => ({ shape: s.shape, pos: tracks[i][t], rot: rots[i][t], color: cols[i][t] })),
    );
    const frames = truth.slice(0, 4);
    const solved = solveFigures(frames);
    if (!solved || !sameFrame(solved[0], truth[4]) || !sameFrame(solved[1], truth[5])) continue;

    const columns = [makeOptions(rng, truth[4], syms, truth), makeOptions(rng, truth[5], syms, truth)];
    if (!columns[0] || !columns[1]) continue;
    return {
      type: 'figures',
      frames,
      options: columns.map((col) => col.map((o) => o.frame)),
      wrong: columns.map((col) => col.map((o) => o.wrong)),
      answer: columns.map((col) => col.findIndex((o) => o.right)),
      tags: [...new Set(syms.flatMap(ruleTags))],
      steps: score,
      solution: syms.map((s, i) => ({
        symbol: frames[0][i],
        lines: [
          ...(s.twin ? [`The identical one that starts in ${where(frames[0][i].pos)}.`] : []),
          ...describe(s, truth[4][i], truth[5][i]),
        ],
      })),
    };
  }
}
