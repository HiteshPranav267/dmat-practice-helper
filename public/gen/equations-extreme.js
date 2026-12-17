// Above the official "high" level: five letters, five equations, products and squares,
// and no equation that hands you a value. You have to find the right pair to start with.

const num = (n) => ({ sign: n < 0 ? -1 : 1, coef: Math.abs(n) });
const tm = (letter, coef = 1) => ({ sign: coef < 0 ? -1 : 1, coef: Math.abs(coef), letter });
const prod = (letter, letter2, sign = 1) => ({ sign, coef: 1, letter, letter2 });
const eq = (left, right) => ({ left, right });
// right-hand side "X + 3", "X - 3" or "X"
const plus = (term, n) => (n === 0 ? [term] : [term, num(n)]);

// ----- openings: two or three equations that only work together -----
const OPENINGS = {
  sumDifference(rng, [p, q]) {
    const b = rng.int(2, 12), a = b + rng.int(1, 20 - b);
    return {
      values: { [p]: a, [q]: b },
      equations: [eq([tm(p), tm(q)], [num(a + b)]), eq([tm(p), tm(q, -1)], [num(a - b)])],
      tag: 'Sum and difference',
      text: [`Add the sum and the difference of ${p} and ${q}: 2 × ${p} = ${2 * a}, so ${p} = ${a} and ${q} = ${b}.`],
    };
  },
  productDifference(rng, [p, q]) {
    const b = rng.int(2, 9), a = b + rng.int(1, 9);
    if (a * b > 150) return null;
    return {
      values: { [p]: a, [q]: b },
      equations: [eq([prod(p, q)], [num(a * b)]), eq([tm(p), tm(q, -1)], [num(a - b)])],
      tag: 'Product of two letters',
      text: [`Find two numbers that differ by ${a - b} and multiply to ${a * b}: ${p} = ${a}, ${q} = ${b}.`],
    };
  },
  ratioProduct(rng, [p, q]) {
    const k = rng.int(2, 4), a = rng.int(2, 7), b = k * a;
    if (b > 20) return null;
    return {
      values: { [p]: a, [q]: b },
      equations: [eq([tm(q)], [tm(p, k)]), eq([prod(p, q)], [num(a * b)])],
      tag: 'Square',
      text: [`Put ${q} = ${k} × ${p} into the product: ${k} × ${p} × ${p} = ${a * b}, so ${p} × ${p} = ${a * a}, ${p} = ${a} and ${q} = ${b}.`],
    };
  },
  threeSums(rng, [p, q, r]) {
    const a = rng.int(2, 18), b = rng.int(2, 18), c = rng.int(2, 18);
    return {
      values: { [p]: a, [q]: b, [r]: c },
      equations: [
        eq([tm(p), tm(q)], [num(a + b)]),
        eq([tm(q), tm(r)], [num(b + c)]),
        eq([tm(p), tm(r)], [num(a + c)]),
      ],
      tag: 'Three-way elimination',
      text: [
        `Add all three sums: 2 × (${p} + ${q} + ${r}) = ${2 * (a + b + c)}, so ${p} + ${q} + ${r} = ${a + b + c}.`,
        `Subtract each sum from that: ${p} = ${a}, ${q} = ${b}, ${r} = ${c}.`,
      ],
    };
  },
};

// ----- one more letter from two you already know -----
const LINKS = [
  function productMinus(rng, v, [x, y], n) {
    const value = rng.int(2, 20), c = v[x] * v[y] - value;
    if (c < 1 || c > 150) return null;
    return {
      value,
      equation: eq([prod(x, y), tm(n, -1)], [num(c)]),
      tag: 'Product of two letters',
      text: `${x} × ${y} = ${v[x] * v[y]}, so ${n} = ${v[x] * v[y]} − ${c} = ${value}.`,
    };
  },
  function squareMinus(rng, v, [x, y], n) {
    const value = v[x] * v[x] - v[y];
    if (value < 1 || value > 20) return null;
    return {
      value,
      equation: eq([prod(x, x), tm(y, -1)], [tm(n)]),
      tag: 'Square',
      text: `${n} = ${v[x]} × ${v[x]} − ${v[y]} = ${value}.`,
    };
  },
  function hidden(rng, v, [x, y], n) {
    const value = rng.int(2, 20), k = rng.int(2, 3), c = k * value + v[x] - v[y];
    if (c === 0 || Math.abs(c) > 40) return null;
    return {
      value,
      equation: eq([tm(n, k), tm(x)], plus(tm(y), c)),
      tag: 'Unknown inside a combination',
      text: `Put in ${x} = ${v[x]} and ${y} = ${v[y]}: ${k} × ${n} + ${v[x]} = ${v[y] + c}, so ${n} = ${value}.`,
    };
  },
];

// ----- the last two letters together -----
const CLOSINGS = [
  function weighted(rng, v, [x, y], [m, n]) {
    const a = rng.int(2, 19), b = rng.int(1, 19), k = rng.int(2, 3);
    const c = a + b - v[x], d = k * a - b - v[y];
    if (a === b || Math.abs(c) > 30 || Math.abs(d) > 40) return null;
    return {
      values: { [m]: a, [n]: b },
      equations: [eq([tm(m), tm(n)], plus(tm(x), c)), eq([tm(m, k), tm(n, -1)], plus(tm(y), d))],
      tag: 'Two unknowns together',
      text: [
        `With ${x} = ${v[x]} and ${y} = ${v[y]}: ${m} + ${n} = ${a + b} and ${k} × ${m} − ${n} = ${k * a - b}.`,
        `Add them: ${k + 1} × ${m} = ${(k + 1) * a}, so ${m} = ${a} and ${n} = ${b}.`,
      ],
    };
  },
  function productGap(rng, v, [x, y], [m, n]) {
    const b = rng.int(2, 10), a = b + rng.int(1, 8);
    const c = a - b - v[x], d = a * b - v[y];
    if (a > 20 || a * b > 150 || Math.abs(c) > 20 || Math.abs(d) > 130) return null;
    return {
      values: { [m]: a, [n]: b },
      equations: [eq([tm(m), tm(n, -1)], plus(tm(x), c)), eq([prod(m, n)], plus(tm(y), d))],
      tag: 'Product of two letters',
      text: [
        `With ${x} = ${v[x]} and ${y} = ${v[y]}: ${m} − ${n} = ${a - b} and ${m} × ${n} = ${a * b}.`,
        `The only such pair from 1 to 20 is ${m} = ${a}, ${n} = ${b}.`,
      ],
    };
  },
];

export function extremeAttempt(rng) {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const order = rng.shuffle(letters);
  const name = rng.pick(Object.keys(OPENINGS));
  const size = name === 'threeSums' ? 3 : 2;
  const opening = OPENINGS[name](rng, order.slice(0, size));
  if (!opening) return null;

  const values = { ...opening.values };
  const equations = [...opening.equations];
  const solution = ['No single equation gives a value. Start with the equations that share the same letters.', ...opening.text];
  const tags = [opening.tag];

  if (size === 2) {
    const n = order[2];
    const link = rng.pick(LINKS)(rng, values, rng.shuffle(order.slice(0, 2)), n);
    if (!link) return null;
    values[n] = link.value;
    equations.push(link.equation);
    solution.push(link.text);
    tags.push(link.tag);
  }

  const known = rng.shuffle(order.slice(0, 3));
  const close = rng.pick(CLOSINGS)(rng, values, known.slice(0, 2), order.slice(3));
  if (!close) return null;
  Object.assign(values, close.values);
  equations.push(...close.equations);
  solution.push(...close.text);
  tags.push(close.tag);

  if (!equations.some((e) => [...e.left, ...e.right].some((t) => t.letter2))) return null;
  if (Object.values(values).some((v) => v < 1 || v > 20)) return null;
  return { letters, equations: rng.shuffle(equations), values, solution, tags, steps: size === 2 ? 8 : 9 };
}
