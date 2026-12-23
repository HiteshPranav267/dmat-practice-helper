import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeQuestion, makeSection, levelFor, PER_SECTION } from '../public/gen/index.js';
import { solveFigures, sameFrame } from '../public/gen/solve-figures.js';
import { solveEquations } from '../public/gen/solve-equations.js';
import { forced, possibleLetters } from '../public/gen/solve-latin.js';
import { HELPERS } from '../public/gen/latin.js';
import { explainLatin } from '../public/gen/explain-latin.js';
import { LEVELS } from '../public/gen/figures.js';

// 1,000 per section at the default level, plus 200 for each other level.
const COUNTS = { extreme: 1000, high: 200, medium: 200, low: 200 };

function eachQuestion(section, check) {
  for (const [level, count] of Object.entries(COUNTS)) {
    for (let i = 0; i < count; i++) {
      const q = makeQuestion('test-seed', section, level, i);
      try {
        check(q, level);
      } catch (error) {
        error.message = `${section} ${level} #${i}: ${error.message}`;
        throw error;
      }
    }
  }
}

test('figure sequences: one correct option in each column', () => {
  eachQuestion('figures', (q, level) => {
    const solved = solveFigures(q.frames);
    assert.ok(solved, 'the four matrices allow more than one continuation');
    q.options.forEach((column, c) => {
      assert.equal(column.length, 3);
      const matches = column.map((f, i) => (sameFrame(f, solved[c]) ? i : -1)).filter((i) => i >= 0);
      assert.deepEqual(matches, [q.answer[c]]);
      column.forEach((f, i) => {
        assert.equal(new Set(f.map((s) => s.pos)).size, f.length, 'overlap in an option');
        column.forEach((g, j) => assert.ok(i === j || !sameFrame(f, g), 'duplicate options'));
      });
    });
    for (const f of q.frames) assert.equal(new Set(f.map((s) => s.pos)).size, f.length, 'overlap');
    const [lo, hi] = LEVELS[level].score;
    assert.ok(q.steps >= lo && q.steps <= hi);
  });
});

// Independent brute force: nested loops over 1..20, built straight from the equations.
function bruteForce(equations, letters) {
  const term = (t) => {
    const body = !t.letter ? t.coef : t.div ? `${t.letter}/${t.coef}` : `${t.coef}*${t.letter}${t.letter2 ? `*${t.letter2}` : ''}`;
    return `${t.sign < 0 ? '-' : '+'}(${body})`;
  };
  const checks = equations.map((eq) => ({
    last: Math.max(...[...eq.left, ...eq.right].flatMap((t) => [t.letter, t.letter2]).filter(Boolean).map((l) => letters.indexOf(l))),
    code: `if (Math.abs((${eq.left.map(term).join('')}) - (${eq.right.map(term).join('')})) > 1e-9) continue;`,
  }));
  let code = `found.push([${letters}]);`;
  for (let i = letters.length - 1; i >= 0; i--) {
    const l = letters[i];
    code = `for (let ${l} = 1; ${l} <= 20; ${l}++) { ${checks.filter((c) => c.last === i).map((c) => c.code).join('')} ${code} }`;
  }
  return new Function(`const found = []; ${code} return found;`)();
}

test('equations: exactly one solution, integers from 1 to 20', () => {
  eachQuestion('equations', (q, level) => {
    assert.deepEqual(bruteForce(q.equations, q.letters), [q.letters.map((l) => q.answer[l])]);
    assert.deepEqual(solveEquations(q.equations), [q.answer]);
    if (level === 'extreme') {
      assert.equal(q.letters.length, 5);
      assert.equal(q.equations.length, 5);
      assert.ok(q.equations.every((eq) => [...eq.left, ...eq.right].some((t) => t.letter)));
    }
  });
});

// Every 5x5 Latin square there is (161,280 of them).
function allSquares() {
  const perms = [];
  const permute = (head, rest) => {
    if (!rest.length) perms.push(head);
    rest.forEach((v, i) => permute([...head, v], [...rest.slice(0, i), ...rest.slice(i + 1)]));
  };
  permute([], [1, 2, 3, 4, 5]);
  const squares = [];
  const build = (rows) => {
    if (rows.length === 5) return squares.push(Uint8Array.from(rows.flat()));
    for (const p of perms) {
      if (rows.every((r) => r.every((v, c) => v !== p[c]))) build([...rows, p]);
    }
  };
  build([]);
  return squares;
}

// The highlighted letters of every step must really prove it.
function checkExplanation(q) {
  const row = (i) => Math.floor(i / 5), col = (i) => i % 5;
  const meets = (i, j) => i !== j && (row(i) === row(j) || col(i) === col(j));
  for (let pick = 0; pick < 5; pick++) {
    const { steps, wrong } = explainLatin(q, pick);
    assert.equal(wrong === '', pick === q.answer);
    assert.equal(steps.length, q.chain.length);
    const text = steps.flatMap((s) => [s.title, ...s.lines]).join(' ') + wrong;
    assert.ok(!/undefined|NaN| {2}/.test(text), text);
  }
  const before = [...q.grid];
  explainLatin(q).steps.forEach((s, n) => {
    const { cell, value, how } = q.chain[n];
    assert.ok(s.used.every((i) => before[i]), 'a highlighted field is still empty');
    if (how === 'only') {
      assert.ok(s.used.every((i) => meets(i, cell)));
      assert.deepEqual(s.used.map((i) => before[i]).sort(), [1, 2, 3, 4, 5].filter((v) => v !== value));
    } else {
      const line = how === 'row' ? row : col;
      const rivals = before.flatMap((v, i) => (!v && i !== cell && line(i) === line(cell) ? [i] : []));
      assert.deepEqual(s.blocked, rivals);
      assert.ok(rivals.every((i) => s.used.some((j) => before[j] === value && meets(i, j))));
      assert.ok(s.used.every((j) => before[j] === value));
    }
    before[cell] = value;
    assert.deepEqual(s.grid, before);
  });
}

test('latin squares: one possible letter, reachable step by step', () => {
  const squares = allSquares();
  assert.equal(squares.length, 161280);
  eachQuestion('latin', (q, level) => {
    const clues = [];
    q.grid.forEach((v, i) => v && clues.push([i, v]));
    const seen = new Set();
    for (const s of squares) {
      if (clues.every(([i, v]) => s[i] === v)) seen.add(s[q.target]);
    }
    assert.deepEqual([...seen], [q.answer + 1]);
    assert.deepEqual(possibleLetters(q.grid, q.target), [q.answer + 1]);
    // Replaying the worked solution must only ever fill forced fields.
    const grid = [...q.grid];
    for (const step of q.chain) {
      assert.equal(forced(grid, step.cell)?.value, step.value);
      grid[step.cell] = step.value;
    }
    assert.equal(grid[q.target], q.answer + 1);
    checkExplanation(q);
    const helpers = q.chain.length - 1;
    assert.ok(helpers >= HELPERS[level][0] && helpers <= HELPERS[level][1]);
  });
});

test('the same date gives the same set, another date a different one', () => {
  for (const section of ['figures', 'equations', 'latin']) {
    const a = makeSection('2027-01-01', section, 'extreme');
    assert.equal(a.length, PER_SECTION);
    assert.deepEqual(a, makeSection('2027-01-01', section, 'extreme'));
    assert.notDeepEqual(a, makeSection('2027-01-02', section, 'extreme'));
  }
});

test('progressive sets climb from low to extreme', () => {
  const ramp = [...Array(4).fill('low'), ...Array(5).fill('medium'), ...Array(6).fill('high'), ...Array(5).fill('extreme')];
  assert.deepEqual(ramp.map((_, i) => levelFor('progressive', i)), ramp);
  for (const date of ['2027-01-01', '2027-01-02', '2027-01-03']) {
    const figures = makeSection(date, 'figures', 'progressive');
    assert.deepEqual(figures.map((q) => q.level), ramp);
    for (const q of figures) {
      const solved = solveFigures(q.frames);
      q.options.forEach((column, c) => assert.ok(sameFrame(column[q.answer[c]], solved[c])));
    }
    for (const q of makeSection(date, 'equations', 'progressive')) {
      assert.deepEqual(solveEquations(q.equations), [q.answer]);
    }
    for (const q of makeSection(date, 'latin', 'progressive')) {
      assert.deepEqual(possibleLetters(q.grid, q.target), [q.answer + 1]);
    }
  }
});
