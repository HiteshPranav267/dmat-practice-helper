import { POSITION_RULES, ROTATION_RULES, positions, rotations, colours } from './figure-rules.js';

const fits = (seq, seen) => seq && seen.every((v, i) => seq[i] === v);

// Distinct (matrix 5, matrix 6) pairs among all rules that explain what was seen.
function predictions(sequences, seen) {
  const found = new Map();
  for (const seq of sequences) {
    if (fits(seq, seen)) found.set(`${seq[4]},${seq[5]}`, [seq[4], seq[5]]);
  }
  return [...found.values()];
}

function colourSequences(seen) {
  const out = [];
  for (let period = 1; period <= 3; period++) {
    const palette = seen.slice(0, period);
    if (new Set(palette).size === period) out.push(colours(palette));
  }
  return out;
}

// Every way one symbol, seen in these four states, can continue: [state5, state6] pairs.
function continuations(seen) {
  const pos = predictions(POSITION_RULES.map((r) => positions(r, seen[0].pos)), seen.map((x) => x.pos));
  const rot = predictions(ROTATION_RULES.map((r) => rotations(r, seen[0].rot)), seen.map((x) => x.rot));
  const col = predictions(colourSequences(seen.map((x) => x.color)), seen.map((x) => x.color));
  const out = [];
  for (const p of pos) for (const r of rot) for (const c of col) {
    out.push([0, 1].map((t) => ({ shape: seen[0].shape, pos: p[t], rot: r[t], color: c[t] })));
  }
  return out;
}

// Identical shapes can be matched up between matrices in more than one way, so try them all.
function groupOutcomes(frames, shape) {
  const seen = frames.map((f) => f.filter((s) => s.shape === shape));
  if (seen[0].length === 1) return continuations(seen.map((s) => s[0])).map((c) => [[c[0]], [c[1]]]);
  const out = [];
  for (let mask = 0; mask < 8; mask++) {
    const track = (which) => seen.map((s, t) => s[t === 0 ? which : which ^ ((mask >> (t - 1)) & 1)]);
    const second = continuations(track(1));
    for (const a of continuations(track(0))) {
      for (const b of second) out.push([[a[0], b[0]], [a[1], b[1]]]);
    }
  }
  return out;
}

const frameKey = (frame) => frame.map((s) => `${s.shape}:${s.pos}:${s.rot}:${s.color}`).sort().join(' ');

// Sees only the four shown matrices. Returns matrices 5 and 6 if every rule that
// explains the four matrices agrees on them, otherwise null.
export function solveFigures(frames) {
  let five = [], six = [];
  for (const shape of new Set(frames[0].map((s) => s.shape))) {
    const distinct = new Map();
    for (const [a, b] of groupOutcomes(frames, shape)) {
      if ([a, b].every((f) => new Set(f.map((s) => s.pos)).size === f.length)) {
        distinct.set(`${frameKey(a)}|${frameKey(b)}`, [a, b]);
      }
    }
    if (distinct.size !== 1) return null;
    const [a, b] = distinct.values().next().value;
    five = [...five, ...a];
    six = [...six, ...b];
  }
  for (const frame of [five, six]) {
    if (new Set(frame.map((x) => x.pos)).size !== frame.length) return null;
  }
  return [five, six];
}

export const sameFrame = (a, b) =>
  a.length === b.length &&
  a.every((x) => b.some((y) => y.shape === x.shape && y.pos === x.pos && y.rot === x.rot && y.color === x.color));
