import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../public/gen/rng.js';
import { makeSection, SECTIONS } from '../public/gen/index.js';
import { TOPICS, STRANDS, MODULES, SHORT_SETS, build, pickTopics, setNumber } from '../public/gen/general/index.js';
import { mark } from '../public/score.js';
import { CASES } from './general.checks.js';

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} is not ${b}`);
const upTo = (n) => Array.from({ length: n }, (_, i) => i);
const vec = (x, y) => `(${x}, ${y})`.replaceAll('-', '−');
const distance = (a, b) => [...a].filter((c, i) => c !== b[i]).length;

// Each calculation again, by counting, simulating or trying out values instead of using the text's formula.
const CHECKS = {
  positives: (d) => {
    const people = upTo(1000), sick = people.filter((i) => i < d.prevalence * 10), healthy = people.filter((i) => i >= d.prevalence * 10);
    return sick.filter((i) => i % 10 < d.sens / 10).length + healthy.filter((_, i) => i % 20 < (100 - d.spec) / 5).length;
  },
  ppv: (d) => {
    let sick = 0, all = 0;
    for (let a = 0; a < 100; a++) for (let b = 0; b < 100; b++) {
      const ill = a < d.prevalence;
      if (ill ? b < d.sens : b >= d.spec) { all++; sick += ill; }
    }
    return (100 * sick) / all;
  },
  halvings: (d) => { let n = d.n, k = 0; while (n > 1) { n /= 2; k++; } return k; },
  pairs: (d) => { let k = 0; for (let i = 0; i < d.n; i++) for (let j = i + 1; j < d.n; j++) k++; return k; },
  square: (d) => { const n = 7; return (d.t / n ** 2) * (d.f * n) ** 2; },
  area: (d) => {
    // Shoelace formula for the image of a triangle with the wanted area.
    const [a, b, c, e] = d.m, pts = [[0, 0], [2 * d.s, 0], [0, 1]].map(([x, y]) => [a * x + b * y, c * x + e * y]);
    return Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % 3]; return s + x * v - u * y; }, 0)) / 2;
  },
  entries: (d) => { const det = (m) => m[0] * m[3] - m[1] * m[2], m = [3, 1, 2, 5]; return det(m.map((v) => v * d.k)) / det(m); },
  distance: (d) => distance(d.a, d.b),
  correct: (d) => { let e = 0; while (2 * (e + 1) < d.d) e++; return e; }, // balls around codewords must not meet
  mean: (d) => { const all = [...Array(d.n).fill(d.m), d.x]; return all.reduce((s, v) => s + v) / all.length; },
  z: (d) => { let z = 0; while (d.mu + z * d.sigma < d.x) z += 0.5; return z; },
  path: (d) => {
    const edges = TOPICS.find((t) => t.id === 'paths').edges.filter(([a, b]) => a + b !== d.without);
    let best = Infinity;
    const walk = (at, seen, len) => {
      if (at === d.to) { best = Math.min(best, len); return; }
      for (const [a, b, w] of edges) {
        const next = a === at ? b : b === at ? a : null;
        if (next && !seen.includes(next)) walk(next, [...seen, next], len + w);
      }
    };
    walk(d.from, [d.from], 0);
    return best;
  },
  edges: (d) => { // build a ring lattice with this degree and count
    const set = new Set();
    for (let i = 0; i < d.n; i++) {
      for (let s = 1; s <= Math.floor(d.k / 2); s++) set.add([i, (i + s) % d.n].sort((a, b) => a - b).join());
      if (d.k % 2) set.add([i, (i + d.n / 2) % d.n].sort((a, b) => a - b).join());
    }
    return set.size;
  },
  tree: (d) => { let roads = 0; for (let joined = 1; joined < d.n; joined++) roads++; return roads; },
  left: (d) => d.n0 * Math.exp((-Math.LN2 * d.t) / d.T),
  time: (d) => -Math.log(d.share / 100) * (d.T / Math.LN2),
  reading: () => 12 / Math.log2(100 / 25), // the curve is at 25% after 12 hours
  effective: (d) => 1 / (1 / d.p + 1 / d.b),
  rate: (d) => d.vmax / (1 + d.km / d.s),
  km: (d) => d.km,
  carriers: (d) => { let k = 0; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) k += (i < d.q) !== (j < d.q); return k; },
  dominant: (d) => { let k = 0; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) k += !(i < d.q && j < d.q); return k; },
  allele: (d) => { const pool = 'AA'.repeat(d.aa) + 'Aa'.repeat(d.ab) + 'aa'.repeat(d.bb); return (100 * [...pool].filter((c) => c === 'A').length) / pool.length; },
  rarer: (d) => { const q = 0.03; return (q * d.f) ** 2 / q ** 2; },
  stress: (d) => (d.f * 1e3) / (d.a * 1e-6) / 1e6,
  modulus: (d) => (d.e * 1e9 * (d.s / 100)) / 1e6,
  longer: (d) => ((d.s * 1e6 * d.l) / (d.e * 1e9)) * 1e3,
  resistance: (d) => d.cm / 100 / 0.04,
  flow: (d) => d.a * d.dt * (1 / d.r),
  drop: (d) => { const flow = d.dt / (d.r1 + d.r2); return flow * d.r2; },
  series: (d) => 100 * works([d.a, d.b], ([a, b]) => a && b),
  parallel: (d) => 100 * works([d.a, d.b], ([a, b]) => a || b),
  bridge: (d) => 100 * works([d.a, d.b, d.b], ([a, b, c]) => a && (b || c)),
  copies: (d) => { let n = 1; while (100 * works(Array(n).fill(d.r), (s) => s.some(Boolean)) < d.target - 1e-9) n++; return n; },
  breakEven: (d) => { let q = 0; while (d.p * q < d.f + d.v * q) q++; return q; },
  profit: (d) => d.p * d.q - (d.f + d.v * d.q),
  safety: (d) => { let s = 0; while (d.q * (1 - (s + 1) / 100) >= d.b - 1e-9) s++; return s; },
  elasticity: (d) => -d.dq / d.dp,
  quantity: (d) => d.e * d.dp,
  revenue: (d) => { const p = 20, q = 100; return 100 * ((p * (1 - d.dp / 100) * q * (1 + (d.e * d.dp) / 100)) / (p * q) - 1); },
  opportunity: (d) => { const hours = 720; return hours / d.b / (hours / d.a); },
  imports: () => (3 / 1.5) * 6,
  fine: () => { const pay = { HH: 10, HL: 2, LH: 14, LL: 5 }; let f = 0; while (!(pay.HH > pay.LH - f && pay.HL > pay.LL - f)) f++; return f; },
  expected: (d) => upTo(100).reduce((s, i) => s + (i < d.p ? 14 : 5), 0) / 100,
  changes: (d) => d.a2 - (d.a + (d.b2 - d.b)),
};

// Adds up the probabilities of all combinations of working and failed components.
function works(reliabilities, rule) {
  let sum = 0;
  for (let mask = 0; mask < 2 ** reliabilities.length; mask++) {
    const state = reliabilities.map((_, i) => Boolean(mask & (1 << i)));
    if (rule(state)) sum += reliabilities.reduce((p, r, i) => p * (state[i] ? r / 100 : 1 - r / 100), 1);
  }
  return sum;
}

const WORDS = {
  image: (d) => assert.equal(d.right, vec(d.m[0] * d.x + d.m[1] * d.y, d.m[2] * d.x + d.m[3] * d.y)),
  order: (d) => { const turn = ([x, y]) => [-y, x], flip = ([x, y]) => [x, -y]; assert.equal(d.right, vec(...flip(turn([d.x, d.y])))); },
  parity: (d) => { const odd = (w) => w.replaceAll('0', '').length % 2; assert.ok(odd(d.bad)); assert.ok(d.good.every((w) => !odd(w))); },
  nearest: (d) => {
    const words = ['00000', '00111', '11100', '11011'];
    assert.deepEqual(words.filter((w) => distance(w, d.got) === Math.min(...words.map((v) => distance(v, d.got)))), [d.word]);
  },
  crossover: (d) => { for (let n = 1; n < 1000; n++) assert.equal(n * n < d.c * n, n < d.c); },
};

test('general: every question has four different options and a verified answer', () => {
  const used = new Set();
  for (const topic of TOPICS) {
    topic.questions.forEach((template, n) => {
      // Questions with a list of possible numbers are tried with every one of them.
      const all = template.all?.();
      const rounds = all ? all.length * 5 : typeof template === 'function' ? 400 : 3;
      for (let i = 0; i < rounds; i++) {
        const q = build(makeRng(`${topic.id}|${n}|${i}`), all ? all[i % all.length] : template);
        const where = `${topic.id} question ${n + 1}: ${q.options.join(' | ')}`;
        assert.equal(q.options.length, 4, where);
        assert.equal(new Set(q.options).size, 4, where);
        assert.ok(q.answer >= 0 && q.answer < 4, where);
        assert.ok(q.why && q.skill, where);
        assert.ok(!/undefined|NaN|\[object|Infinity|\d\.\d{7}/.test(`${q.ask} ${q.options} ${q.why}`), `${where} ${q.ask} ${q.why}`);
        if (q.data?.check) {
          used.add(q.data.check);
          if (all) {
            assert.ok(CASES[q.data.check], `${where} has no check`);
            const again = CASES[q.data.check](...q.data.values);
            assert.ok(Math.abs(again - q.data.value) <= 1e-6 * Math.max(1, Math.abs(again)), `${where} ${q.ask} gives ${again}, not ${q.data.value}`);
          } else if (WORDS[q.data.check]) WORDS[q.data.check](q.data);
          else close(CHECKS[q.data.check](q.data), q.data.value);
        } else assert.equal(q.data?.value, undefined, `${where} has no check`);
      }
    });
  }
  assert.deepEqual([...used].sort(), [...Object.keys(CHECKS), ...Object.keys(WORDS), ...Object.keys(CASES)].sort());
});

test('general: sets have the right size and mix, and are the same every time', () => {
  for (const [section, texts] of [['generalShort', 3], ['general', 9]]) {
    for (const date of ['2026-12-23', '2026-12-24', '2027-01-16']) {
      const set = makeSection(date, section, 'mixed');
      assert.equal(set.length, SECTIONS[section].tasks);
      assert.equal(new Set(set.map((q) => q.topic)).size, texts);
      assert.deepEqual(set, makeSection(date, section, 'mixed'));
      set.forEach((q) => { assert.ok(mark(q, q.answer).correct); assert.ok(!mark(q, (q.answer + 1) % 4).correct); });
    }
    assert.notDeepEqual(makeSection('2026-12-23', section, 'mixed'), makeSection('2026-12-24', section, 'mixed'));
  }
});

test('general: all texts are different and every strand has the same number', () => {
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length);
  assert.equal(new Set(TOPICS.map((t) => t.title)).size, TOPICS.length);
  assert.ok(STRANDS.every((s) => s.length === STRANDS[0].length));
  for (const t of TOPICS) {
    assert.ok(t.questions.length >= 7, t.id);
    assert.ok(t.area && t.title && !/undefined|NaN|\[object/.test(t.text), t.id);
  }
});

test('general: no text comes back until all sets of a kind have been used', () => {
  const seen = {};
  for (const [perStrand, count] of [[1, SHORT_SETS], [3, MODULES]]) {
    for (const start of ['2026-12-01', '2026-12-24', '2027-03-05']) {
      const dates = Array.from({ length: count }, (_, i) => new Date(Date.parse(`${start}T00:00:00Z`) + i * 864e5).toISOString().slice(0, 10));
      const ids = dates.flatMap((d) => pickTopics(d, perStrand).map((t) => t.id));
      assert.equal(new Set(ids).size, count * perStrand * 3);
      assert.deepEqual(dates.map((d) => setNumber(d, perStrand)).sort((a, b) => a - b), Array.from({ length: count }, (_, i) => i));
      seen[perStrand] = ids;
    }
  }
  assert.equal(new Set([...seen[1], ...seen[3]]).size, TOPICS.length); // the two kinds share no text
  assert.equal(setNumber('2026-12-24', 1), 0);
});

test('general: a full module covers at least six areas', () => {
  for (let i = 0; i < MODULES; i++) {
    const areas = new Set(pickTopics(`2026-12-${24 + i}`, 3).map((t) => t.area));
    assert.ok(areas.size >= 6, `module ${i + 1}: ${[...areas]}`);
  }
});

test('general: right answers are spread over a to d and are not given away by their length', () => {
  const places = [0, 0, 0, 0];
  let longest = 0, worded = 0;
  for (const topic of TOPICS) {
    topic.questions.forEach((template, n) => {
      for (let i = 0; i < 40; i++) places[build(makeRng(`place|${topic.id}|${n}|${i}`), template).answer]++;
      if (template.wrong) {
        const size = (s) => s.replace(/<[^>]*>/g, '').length;
        worded++;
        longest += template.wrong.every((w) => size(w) < size(template.right));
      }
    });
  }
  const all = places.reduce((a, b) => a + b);
  assert.ok(places.every((p) => p / all > 0.18 && p / all < 0.32), `places ${places}`);
  assert.ok(longest / worded < 0.35, `${longest} of ${worded}`);
});
