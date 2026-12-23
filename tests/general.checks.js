// The calculations of the newer texts once more, with the numbers used in each question. Wherever possible
// by counting, simulating or trying out values instead of using the formula from the text.
const upTo = (n) => Array.from({ length: n }, (_, i) => i);
const total = (list) => list.reduce((a, b) => a + b, 0);
const times = (n, f, start) => { let v = start; for (let i = 0; i < n; i++) v = f(v); return v; };
const first = (test, step = 1, from = 0) => { for (let i = 0; i < 1e7; i++) if (test(from + i * step)) return from + i * step; throw new Error('nothing found'); };
// Finds where a function changes its sign.
const root = (f, lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
const area = (f, a, b, n = 20000) => (total(upTo(n).map((i) => f(a + ((i + 0.5) * (b - a)) / n))) * (b - a)) / n;
const subsets = (n, k) => upTo(2 ** n).filter((m) => m.toString(2).replaceAll('0', '').length === k).length;
const height = (t) => 20 * t - 5 * t * t;

export const CASES = {
  // functions
  decibel: (k) => 10 * Math.log10(10 ** k),
  'two-machines': (l) => Math.round(10 * Math.log10(2 * 10 ** (l / 10))),
  ph: (k) => 10 ** -4 / 10 ** (-4 - k),
  'average-rate': (a, b) => area((t) => 20 - 10 * t, a, b) / (b - a),
  velocity: (t) => (height(t + 1e-4) - height(t - 1e-4)) / 2e-4,
  tank: (t) => area((x) => (x < 2 ? 3 * x : x < 5 ? 6 : Math.max(0, 6 - 3 * (x - 5))), 0, t),
  braking: (v, t) => area((x) => v - (v / t) * x, 0, t),
  doubling: (p) => 70 / p,
  doublings: (k, d) => { let n = 1; for (let year = d; year <= k * d; year += d) n += n; return n; },
  'up-down': (p) => 100 - total([100, p, -((100 + p) * p) / 100]),
  geometric: (a, m, n) => total(upTo(400).map((i) => a * (m / n) ** i)),
  'first-n': (n) => total(upTo(n + 1)),
  dose: (d, m, n) => times(400, (left) => (left * m) / n + d, 0),
  'absolute-value': (a, b) => first((c) => c * c === a * a + b * b),
  product: (a, b, c, d) => { // multiply as rotations with scaling
    const r = Math.hypot(a, b) * Math.hypot(c, d);
    return r * Math.cos(Math.atan2(b, a) + Math.atan2(d, c));
  },
  tickets: (a, b, n, s) => first((x) => a * x + b * (n - x) === s),
  elimination: (s, d) => first((x) => x - (s - x) === d, 0.5),
  cooling: (a, e, k) => times(k, (t) => (t + e) / 2, a),
  'cooling-rate': (a, b, e) => (a - e) / (b - e),
  koch: (n) => times(n, (word) => [...word].flatMap(() => [1, 1, 1, 1]), [1]).length,
  'self-similar': (s, d) => Math.log(s ** d) / Math.log(s),
  'plan-profit': (x, y) => total(Array(x).fill(20)) + total(Array(y).fill(30)),
  remainder: (a, n) => { while (a >= n) a -= n; return a; },
  'check-digit': (s) => first((d) => total([...`${s}${d}`].map(Number)) % 10 === 0),
  'last-digit': (b, e) => Number(String(BigInt(b) ** BigInt(e)).at(-1)),
  // probability
  union: (a, b, c) => new Set([...upTo(a), ...upTo(b).map((i) => i + a - c)]).size,
  overlap: (n, a, b, none) => { const A = new Set(upTo(a)); return upTo(n - none).slice(-b).filter((i) => A.has(i)).length; },
  team: subsets,
  row: (n) => { const walk = (left) => (left.length ? total(left.map((x) => walk(left.filter((y) => y !== x)))) : 1); return walk(upTo(n)); },
  menu: (a, b, c) => { let k = 0; for (const _ of upTo(a)) for (const __ of upTo(b)) for (const ___ of upTo(c)) k++; return k; },
  lottery: (n, a, x, w) => total(upTo(n).map((i) => (i < w ? x : i < w + a ? x / 10 : 0))) / n,
  claims: (p, d) => total(upTo(100).map((i) => (i < p ? d : 0))) / 100,
  'at-least-one': (a, b, n) => { // all equally likely outcomes
    const all = b ** n;
    return (100 * upTo(all).filter((x) => { for (let i = 0; i < n; i++, x = Math.floor(x / b)) if (x % b < a) return true; return false; }).length) / all;
  },
  'expected-successes': (n, p) => upTo(n * 100).filter((i) => i % 100 < p).length / 100,
  rent: (x) => 200 + ((1200 - 200) / 100) * x,
  residual: (x, y) => y - (200 + 10 * x),
  'standard-error': (s, n) => s / first((r) => r * r === n),
  'sample-factor': (k) => first((n) => Math.abs(Math.sqrt(n) - k) < 1e-9),
  'false-alarms': (n, a) => upTo(n * 100).filter((i) => i % 100 < a).length / 100,
  'two-steps': (a, b) => {
    const next = { sun: { sun: 0.8, rain: 0.2 }, rain: { sun: 0.4, rain: 0.6 } };
    return total(['sun', 'rain'].map((mid) => next[a][mid] * next[mid][b]));
  },
  stationary: (f, r) => 100 * times(1000, (s) => s * (1 - f) + (1 - s) * r, 1),
  precision: (tp, alarms) => (100 * tp) / (tp + (alarms - tp)),
  recall: (tp, alarms, real) => (100 * tp) / (tp + (real - tp)),
  // computers
  'to-decimal': (b) => parseInt(b, 2),
  twos: (b) => new Int8Array([parseInt(b.padStart(8, b[0]), 2)])[0],
  bits: (n) => (n - 1).toString(2).length,
  significant: (n, d) => Number(n.toPrecision(d)),
  slot: (k, m) => { while (k >= m) k -= m; return k; },
  load: (n, m) => n / m,
  hanoi: (n) => { let moves = 0; const move = (k, a, b, c) => { if (!k) return; move(k - 1, a, c, b); moves++; move(k - 1, c, b, a); }; move(n, 'a', 'b', 'c'); return moves; },
  recursive: (a, n) => { const f = (k) => (k === 1 ? a : 2 * f(k - 1) + 3); return f(n); },
  'pair-keys': (n) => { let k = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) k++; return k; },
  'key-pairs': (n) => upTo(n).flatMap((i) => [`public ${i}`, `private ${i}`]).length,
  'code-length': (a, b, c) => ('0'.repeat(a) + '10'.repeat(b) + '11'.repeat(c)).length / 100,
  'access-time': (c, m, h) => total(upTo(100).map((i) => (i < h ? c : c + m))) / 100,
  'amdahl-limit': (p) => 100 / (100 - p + p / 1e12),
  'amdahl-time': (t, d, n) => t - d + d / n,
  // physics
  'pendulum-length': (k) => { const T = (l) => 2 * Math.PI * Math.sqrt(l / 9.81); return T(k) / T(1); },
  frequency: (t) => 1 / t,
  wavelength: (v, f) => v * (1 / f),
  echo: (t, v) => first((d) => (2 * d) / v >= t - 1e-9),
  'light-speed': (n) => first((c) => c * n >= 300000 - 1e-6, 100),
  lens: (f, g) => root((b) => 1 / f - 1 / g - 1 / b, f, 1e4),
  dioptres: (f) => 1 / (f / 100),
  centripetal: (m, v, r) => m * (v / r) ** 2 * r,
  bend: (k) => (k * 7) ** 2 / 7 ** 2,
  stick: (a, v, b) => root((u) => a * v - (a + b) * u, 0, v),
  impulse: (m, v, t) => m * (v / t),
  'lift-power': (m, h, t) => m * 10 * (h / t),
  'braking-distance': (s, k) => { const a = 100 / (2 * s); return (10 * k) ** 2 / (2 * a); }, // 10 m/s as the first speed
  'electron-energy': (e, w) => e - w,
  orbit: (a) => first((t) => t * t === a ** 3),
  gravity: (k) => (6 / (5 * k) ** 2) / (6 / 5 ** 2),
  boyle: (p, v, w) => root((x) => x * w - p * v, 0, 100),
  'gay-lussac': (p, a, b) => p + (p / (a + 273)) * (b - a),
  carnot: (h, c) => (100 * (h - c)) / h,
  'heat-pump': (c, w) => total(Array(c).fill(w)) - w,
  // nature
  'ph-value': (p) => -Math.log10(10 ** -p),
  dilution: (p, d) => -Math.log10(10 ** -p / d),
  'temperature-rule': (a, b) => { let v = 1; for (let t = a; t < b; t += 10) v *= 2; return v; },
  diffusion: (k) => (k * 3) ** 2 / 3 ** 2,
  generations: (n0, minutes, h) => { let n = n0; for (let t = minutes; t <= h * 60; t += minutes) n *= 2; return n; },
  logistic: (r, n, k) => r * n - (r * n * n) / k,
  'energy-level': (e, k) => times(k, (x) => x / 10, e),
  'nerve-time': (d, v) => (d / v) * 1000,
  threshold: (r) => first((p) => r * (1 - p / 100) <= 1 + 1e-9),
  'effective-r': (r, i) => (r * upTo(100).filter((n) => n >= i).length) / 100,
  spreading: (v, d) => (d * 1000 * 100) / v / 1e6,
  albedo: (s, a) => s - (s * a) / 100,
  // technology
  continuity: (a, b, v) => root((w) => b * w - a * v, 0, 1000),
  'pipe-diameter': (k) => { const speed = (d) => 1 / (Math.PI * (d / 2) ** 2); return speed(1 / k) / speed(1); },
  lever: (l, a, b) => root((f) => f * b - l * a, 0, 1e5),
  seesaw: (m, d, k) => root((x) => k * x - m * d, 0, 100),
  'gear-speed': (a, b, n) => (n * a) / b,
  'gear-stages': (a, b) => 1 / ((1 / a) * (1 / b)),
  'p-control': (s, a, k) => k * s - k * a,
  'data-rate': (f, b, c) => (f * b * c) / 1000,
  'min-rate': (f) => f + f,
  'wind-speed': (k) => (0.5 * 1.2 * (4 * k) ** 3) / (0.5 * 1.2 * 4 ** 3),
  rotor: (k) => (Math.PI * (30 * k) ** 2) / (Math.PI * 30 ** 2),
  'parallel-r': (a, b) => 1 / (1 / a + 1 / b),
  'series-voltage': (u, a, b) => u - (u / (a + b)) * b,
  'time-constant': (r, c) => r * 1e3 * c * 1e-6,
  'fully-charged': (r, c) => 5 * r * 1e6 * c * 1e-9,
  // business
  'present-value': (c, r, t) => root((v) => times(t, (x) => x * (1 + r / 100), v) - c, 0, c),
  'npv-one': (i, c, r) => root((v) => (i + v) * (1 + r / 100) - c, -i, c),
  equity: (a, d) => first((e) => e + d === a, 1000),
  roe: (a, e, r, i) => (100 * (a * r - (a - e) * i)) / 100 / e,
  'two-paths': (a, b, c, d) => first((t) => t >= a + b + d && t >= a + c + d),
  little: (a, w) => { // one arrival every 60/a minutes; count who is there, minute by minute, after the start
    let sum = 0;
    const hours = 20;
    for (let k = 0; k < a * (hours + 5); k++) { const from = (60 * k) / a; sum += Math.max(0, Math.min(from + w, 60 * (hours + 2)) - Math.max(from, 120)); }
    return sum / (60 * hours);
  },
  'little-time': (l, a) => first((t) => t * a >= l),
  'line-output': (a, b, c, d, h) => { let out = 0; for (let i = 0; i < h; i++) out += [a, b, c, d].sort((x, y) => x - y)[0]; return out; },
  'unit-cost': (f, n, v) => (f + n * v) / n,
  learning: (h, n) => { let t = h; for (let k = 1; k < n; k *= 2) t -= t / 5; return t; },
  'two-groups': (a, pa, b, pb) => {
    const income = (p) => p * ((pa >= p ? a : 0) + (pb >= p ? b : 0));
    return a * pa + b * pb - Math.max(...upTo(pa + 1).map(income));
  },
  'portfolio-return': (w, a, b) => total(upTo(100).map((i) => (i < w ? a : b))) / 100,
  // economics
  equilibrium: (a, b, c) => root((p) => a - b * p - (c + b * p), 0, 1000),
  'index-inflation': (a, b) => 100 * (b / a - 1),
  'real-wage': (w, i) => w - i,
  multiplier: (c) => total(upTo(3000).map((n) => (c / 100) ** n)),
  'income-effect': (g, c) => { let sum = 0; for (let x = g, n = 0; n < 3000; n++, x *= c / 100) sum += x; return sum; },
  pigou: (c, d, p) => total(Array(p).fill(c)) + total(Array(p).fill(d)),
  'lemon-price': (g, a, b) => total(upTo(100).map((i) => (i < g ? a : b))) / 100,
  gini: (a) => (0.5 - a) / 0.5,
  convert: (d, r) => root((e) => e * r - d, 0, 1000),
  'price-parity': (e, d) => root((r) => e * r - d, 0, 10),
  'unemployment-rate': (e, u) => (100 * u) / (e + u),
  tax: (i) => { let t = 0; for (let x = 0; x < i; x += 1000) t += 1000 * (x < 10000 ? 0 : x < 30000 ? 0.2 : 0.4); return t; },
  deposits: (c, r) => { let sum = 0; for (let x = c, n = 0; n < 3000; n++, x *= 1 - r / 100) sum += x; return sum; },
  'second-loan': (c, r) => times(2, (x) => x - (x * r) / 100, c),
  // social sciences
  response: (n, p) => upTo(n).filter((i) => i % 100 >= p).length,
  'natural-growth': (b, d) => (100 * (1000 + b - d)) / 1000 - 100,
  ties: (n) => subsets(n, 2),
  bet: (w, l) => (w - l) / 2,
};
