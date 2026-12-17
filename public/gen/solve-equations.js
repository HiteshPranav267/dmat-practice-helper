// A term is {sign, coef, letter?, letter2?, div?}: a number, coef x letter,
// coef x letter x letter2, or letter / coef.
export const termValue = (t, v) =>
  t.sign * (!t.letter ? t.coef : t.div ? v[t.letter] / t.coef : t.coef * v[t.letter] * (t.letter2 ? v[t.letter2] : 1));
export const sideValue = (side, v) => side.reduce((sum, t) => sum + termValue(t, v), 0);
export const holds = (eq, v) => Math.abs(sideValue(eq.left, v) - sideValue(eq.right, v)) < 1e-9;
export const lettersIn = (eq) =>
  [...new Set([...eq.left, ...eq.right].flatMap((t) => [t.letter, t.letter2]).filter(Boolean))];

// Tries every value 1..20, pruning as soon as an equation has one letter left.
// Returns up to `limit` solutions.
export function solveEquations(equations, limit = 2) {
  const used = equations.map(lettersIn);
  const letters = [...new Set(used.flat())].sort();
  const all = Array.from({ length: 20 }, (_, i) => i + 1);
  const found = [], values = {};

  const walk = (domains) => {
    if (found.length >= limit) return;
    const open = letters.filter((l) => values[l] === undefined);
    if (!open.length) {
      if (equations.every((eq) => holds(eq, values))) found.push(Object.fromEntries(letters.map((l) => [l, values[l]])));
      return;
    }
    const next = { ...domains };
    for (let e = 0; e < equations.length; e++) {
      const missing = used[e].filter((l) => values[l] === undefined);
      if (missing.length !== 1) continue;
      const [l] = missing;
      next[l] = next[l].filter((n) => {
        values[l] = n;
        const ok = holds(equations[e], values);
        values[l] = undefined;
        return ok;
      });
      if (!next[l].length) return;
    }
    const pick = open.reduce((a, b) => (next[b].length < next[a].length ? b : a));
    for (const n of next[pick]) {
      values[pick] = n;
      if (equations.every((eq, e) => used[e].some((l) => values[l] === undefined) || holds(eq, values))) walk(next);
      values[pick] = undefined;
    }
  };
  walk(Object.fromEntries(letters.map((l) => [l, all])));
  return found;
}
