import { solveEquations } from './solve-equations.js';
import { extremeAttempt } from './equations-extreme.js';

const num = (n, sign = 1) => ({ sign, coef: n });
const tm = (letter, coef = 1, sign = 1, div = false) => ({ sign, coef, letter, div });

const showTerm = (t) => {
  if (!t.letter) return `${t.coef}`;
  if (t.div) return `${t.letter} ÷ ${t.coef}`;
  const body = t.letter2 ? `${t.letter} × ${t.letter2}` : t.letter;
  return t.coef === 1 ? body : `${t.coef} × ${body}`;
};
export const showSide = (side) =>
  side.map((t, i) => (i === 0 ? (t.sign < 0 ? '−' : '') : t.sign < 0 ? ' − ' : ' + ') + showTerm(t)).join('');
export const showEquation = (eq) => `${showSide(eq.left)} = ${showSide(eq.right)}`;

const minus = (s) => String(s).replace('-', '−');
// "a·x + b" written the way a person would.
function linear(a, b, x) {
  if (a === 0) return minus(b);
  const head = minus(`${a === 1 ? '' : a === -1 ? '-' : a}${x}`);
  if (b === 0) return head;
  if (a < 0 && b > 0) return `${b} − ${a === -1 ? '' : -a}${x}`;
  return `${head} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
}

// child = a * parent + b, shown in one of the styles used in the official exercises.
function randomDefinition(rng, child, parent, level) {
  const kinds = ['times', 'divide', 'plus', 'minus'];
  if (level !== 'low') kinds.push('from');
  if (level === 'high') kinds.push('timesMinus', 'timesMinus', 'from');
  const kind = rng.pick(kinds);
  const k = rng.int(2, level === 'high' ? 5 : 3);
  const n = rng.int(1, 9);
  const def = (a, b, tag, left, right) => ({ child, parent, a, b, tag, eq: { left, right } });
  if (kind === 'times') return def(k, 0, 'Multiples', [tm(parent, k)], [tm(child)]);
  if (kind === 'divide') return def(k, 0, 'Division', [tm(child, k, 1, true)], [tm(parent)]);
  if (kind === 'plus') return def(1, n, 'Added constant', [num(n), tm(parent)], [tm(child)]);
  if (kind === 'minus') return def(1, -n, 'Added constant', [tm(parent), num(n, -1)], [tm(child)]);
  if (kind === 'from') {
    const m = rng.int(10, 20);
    return def(-1, m, 'Subtract from a number', [num(m), tm(parent, 1, -1)], [tm(child)]);
  }
  return def(k, -n, 'Multiple with offset', [tm(parent, k), num(n, -1)], [tm(child)]);
}

const LETTER_COUNT = { low: 2, medium: 3, high: 4 };

function attempt(rng, level) {
  const count = LETTER_COUNT[level];
  const letters = 'ABCD'.slice(0, count).split('');
  const order = rng.shuffle(letters);
  const base = order[0];
  const values = { [base]: rng.int(1, level === 'low' ? 12 : 8) };
  const forms = { [base]: { a: 1, b: 0 } };
  const defs = [];

  // Low questions may start with one equation that pins a letter directly (7 + A = 14).
  if (level === 'low' && rng.next() < 0.45) {
    const n = rng.int(2, 12);
    const first = { left: [num(n), tm(base)], right: [num(n + values[base])] };
    const d = randomDefinition(rng, order[1], base, level);
    values[order[1]] = d.a * values[base] + d.b;
    return { kind: 'direct', letters, base, n, values, defs: [d], equations: rng.shuffle([first, d.eq]) };
  }

  for (let i = 1; i < count; i++) {
    // High always has at least one definition that goes through a second letter.
    let parent = base;
    if (level === 'high' && i === 2) parent = order[1];
    if (level === 'high' && i === 3) parent = rng.pick(order.slice(0, 3));
    const d = randomDefinition(rng, order[i], parent, level);
    values[d.child] = d.a * values[parent] + d.b;
    forms[d.child] = { a: d.a * forms[parent].a, b: d.a * forms[parent].b + d.b };
    defs.push(d);
  }
  if (Object.values(values).some((v) => v < 1 || v > 20)) return null;

  // The equation that combines all letters.
  const signs = letters.map(() => (level === 'low' ? rng.pick([1, -1]) : rng.pick([1, 1, -1])));
  if (!signs.includes(1)) signs[0] = 1;
  if (level === 'high' && !signs.includes(-1)) signs[rng.int(1, count - 1)] = -1;
  const coefs = letters.map(() => (level !== 'low' && rng.next() < 0.2 ? 2 : 1));
  const terms = rng.shuffle(letters.map((l, i) => tm(l, coefs[i], signs[i])));
  terms.sort((x, y) => y.sign - x.sign);
  const total = terms.reduce((s, t) => s + t.sign * t.coef * values[t.letter], 0);
  if (total < 1 || total > 40) return null;
  const main = { left: terms, right: [num(total)] };
  if (terms.reduce((s, t) => s + t.sign * t.coef * forms[t.letter].a, 0) === 0) return null;
  return { kind: 'combine', letters, base, values, forms, defs, main, total, equations: rng.shuffle([main, ...defs.map((d) => d.eq)]) };
}

function workedSolution(q) {
  const { base, values, defs } = q;
  if (q.kind === 'direct') {
    const d = defs[0];
    return [
      `Start with the equation that has one letter: ${q.n} + ${base} = ${q.n + values[base]}, so ${base} = ${values[base]}.`,
      `Then ${showEquation(d.eq)} gives ${d.child} = ${values[d.child]}.`,
    ];
  }
  const { forms, main, total } = q;
  const lines = [`Write every letter in terms of ${base}.`];
  for (const d of defs) {
    const f = forms[d.child];
    const via = d.parent === base ? '' : ` = ${linear(d.a, d.b, `(${linear(forms[d.parent].a, forms[d.parent].b, base)})`)}`;
    lines.push(`From ${showEquation(d.eq)}: ${d.child}${via} = ${linear(f.a, f.b, base)}.`);
  }
  const substituted = main.left
    .map((t, i) => {
      const inner = linear(forms[t.letter].a, forms[t.letter].b, base);
      const body = t.letter === base && t.coef === 1 ? base : `${t.coef === 1 ? '' : t.coef}(${inner})`;
      return `${i === 0 ? (t.sign < 0 ? '−' : '') : t.sign < 0 ? ' − ' : ' + '}${body}`;
    })
    .join('');
  lines.push(`Substitute into ${showEquation(main)}: ${substituted} = ${total}.`);
  const a = main.left.reduce((s, t) => s + t.sign * t.coef * forms[t.letter].a, 0);
  const b = main.left.reduce((s, t) => s + t.sign * t.coef * forms[t.letter].b, 0);
  lines.push(`Collect terms: ${linear(a, b, base)} = ${total}, so ${linear(a, 0, base)} = ${minus(total - b)} and ${base} = ${values[base]}.`);
  lines.push(`Back-substitute: ${defs.map((d) => `${d.child} = ${values[d.child]}`).join(', ')}.`);
  return lines;
}

function makeExtreme(rng) {
  for (;;) {
    const q = extremeAttempt(rng);
    if (!q) continue;
    const solutions = solveEquations(q.equations);
    if (solutions.length !== 1) continue;
    return {
      type: 'equations',
      equations: q.equations,
      letters: q.letters,
      answer: solutions[0],
      tags: [...new Set(q.tags)],
      steps: q.steps,
      solution: q.solution,
    };
  }
}

export function makeEquations(rng, level) {
  if (level === 'extreme') return makeExtreme(rng);
  for (;;) {
    const q = attempt(rng, level);
    if (!q || Object.values(q.values).some((v) => v < 1 || v > 20)) continue;
    const solutions = solveEquations(q.equations);
    if (solutions.length !== 1) continue;
    const tags = q.defs.map((d) => d.tag);
    const chained = q.defs.filter((d) => d.parent !== q.base).length;
    if (q.kind === 'direct') tags.push('Direct value first');
    else {
      tags.push('Combining equation');
      if (chained) tags.push('Chained substitution');
      if (q.main.left.some((t) => t.sign < 0 && t.letter !== q.base && (q.forms[t.letter].b !== 0 || q.forms[t.letter].a < 0))) {
        tags.push('Minus before a bracket');
      }
    }
    return {
      type: 'equations',
      equations: q.equations,
      letters: q.letters,
      answer: solutions[0],
      tags: [...new Set(tags)],
      steps: q.kind === 'direct' ? 2 : q.defs.length + 2 + chained,
      solution: workedSolution(q),
    };
  }
}
