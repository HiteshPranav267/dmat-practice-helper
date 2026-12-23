// Draws the four task types. Returns HTML strings.
import { showEquation } from './gen/equations.js';
import { LETTERS } from './gen/solve-latin.js';
import { explainLatin } from './gen/explain-latin.js';

const FILL = { black: '#111', white: '#fff', yellow: '#f0e442', pink: '#cc79a7', orange: '#d55e00', green: '#009e73' };

// Shapes are centred on 0,0 inside a 40 x 40 field.
const PATHS = {
  square: 'M-10-10H10V10H-10Z',
  hexagon: 'M-5.5-10H5.5L11 0L5.5 10H-5.5L-11 0Z',
  diamond: 'M0-12L12 0L0 12L-12 0Z',
  triangle: 'M0-11L12 10H-12Z',
  arrow: 'M-13 0L-1-11V-5H11V5H-1V11Z',
  flag: 'M-11-11H11V11L4 4V-4H-4Z',
  arc: 'M-12 6A12 12 0 0 1 12 6H5A5 5 0 0 0-5 6Z',
  trapezoid: 'M-6-10H6L11 10H-11Z',
};

const symbol = (s, x, y) =>
  `<path d="${PATHS[s.shape]}" transform="translate(${x} ${y}) rotate(${s.rot * 90})" fill="${FILL[s.color]}" stroke="#111" stroke-width="2" stroke-linejoin="round"/>`;

const describeFrame = (frame) =>
  frame.map((s) => `${s.color} ${s.shape} in row ${Math.floor(s.pos / 4) + 1} column ${(s.pos % 4) + 1}`).join(', ');

export function matrix(frame) {
  const lines = [40, 80, 120].map((v) => `M${v} 0V160M0 ${v}H160`).join('');
  return `<svg class="matrix" viewBox="-1 -1 162 162" role="img" aria-label="${describeFrame(frame)}">
    <path d="${lines}" stroke="#111" stroke-width="1"/>
    <rect width="160" height="160" fill="none" stroke="#111" stroke-width="2"/>
    ${frame.map((s) => symbol(s, (s.pos % 4) * 40 + 20, Math.floor(s.pos / 4) * 40 + 20)).join('')}
  </svg>`;
}

export const icon = (s) => `<svg class="icon" viewBox="-15 -15 30 30" aria-label="${s.color} ${s.shape}">${symbol(s, 0, 0)}</svg>`;

// `review` (the question itself) marks the right option and the one that was picked.
function optionBox(frame, column, i, picked, review) {
  const classes = ['option'];
  let note = '';
  if (picked === i) classes.push('picked');
  if (review) {
    if (review.answer[column] === i) { classes.push('right'); note = picked === i ? 'your pick, correct' : 'correct'; }
    else if (picked === i) { classes.push('wrong'); note = 'your pick'; }
  }
  const tag = review ? 'div' : 'button';
  return `<${tag} class="${classes.join(' ')}" ${review ? '' : `data-pick="${column}:${i}" aria-pressed="${picked === i}"`}>
    ${matrix(frame)}${note ? `<span>${note}</span>` : ''}</${tag}>`;
}

function figures(q, response, review) {
  const picks = response ?? [null, null];
  return `<div class="figures">
    ${q.frames.map((f, i) => `<figure style="grid-column:${i + 1}">${matrix(f)}<figcaption>${i + 1}</figcaption></figure>`).join('')}
    ${[0, 1].map((c) => `<div class="answers" style="grid-column:${c + 5}">
      <div class="unknown">?</div><p>${c + 5}</p>
      ${q.options[c].map((f, i) => optionBox(f, c, i, picks[c], review && q)).join('')}
    </div>`).join('')}
  </div>`;
}

function equations(q, response, review) {
  const values = response ?? {};
  return `<div class="equations">
    <ul>${q.equations.map((e) => `<li>${showEquation(e)}</li>`).join('')}</ul>
    <div class="entries">${q.letters.map((l) => {
      if (!review) {
        return `<label>${l} = <input data-letter="${l}" value="${values[l] ?? ''}" inputmode="numeric" maxlength="2" autocomplete="off"></label>`;
      }
      const ok = Number(values[l]) === q.answer[l];
      return `<div class="${ok ? 'right' : 'wrong'}">${l} = ${q.answer[l]} <span>${ok ? 'correct' : `you: ${values[l] || 'blank'}`}</span></div>`;
    }).join('')}</div>
  </div>`;
}

function latin(q, response, review) {
  const cells = q.grid.map((v, i) => {
    if (i !== q.target) return `<div>${v ? LETTERS[v - 1] : ''}</div>`;
    const shown = review ? LETTERS[q.answer] : response != null ? LETTERS[response] : '?';
    return `<div class="target">${shown}</div>`;
  });
  const choices = [...LETTERS].map((letter, i) => {
    const classes = [response === i ? 'picked' : ''];
    if (review && q.answer === i) classes.push('right');
    else if (review && response === i) classes.push('wrong');
    return review
      ? `<div class="${classes.join(' ')}">${letter}</div>`
      : `<button class="${classes.join(' ')}" data-pick="${i}" aria-pressed="${response === i}">${letter}</button>`;
  });
  return `<div class="latin"><div class="grid">${cells.join('')}</div><div class="choices">${choices.join('')}</div></div>`;
}

function general(q, response, review) {
  const passage = `<h2>${q.title}</h2>${q.text}`;
  const options = q.options.map((option, i) => {
    const classes = ['choice'];
    let note = '';
    if (response === i) classes.push('picked');
    if (review && q.answer === i) { classes.push('right'); note = response === i ? 'your pick, correct' : 'correct'; }
    else if (review && response === i) { classes.push('wrong'); note = 'your pick'; }
    const tag = review ? 'div' : 'button';
    return `<${tag} class="${classes.join(' ')}" ${review ? '' : `data-pick="${i}" aria-pressed="${response === i}"`}>
      <b>${'abcd'[i]})</b><span>${option}</span>${note ? `<em>${note}</em>` : ''}</${tag}>`;
  }).join('');
  const task = `<div class="ask">${q.ask}</div><div class="options">${options}</div>`;
  return review
    ? `<details class="passage"><summary>Text: ${q.title}</summary>${q.text}</details>${task}`
    : `<div class="general"><section class="passage" data-topic="${q.topic}" tabindex="0" aria-label="Text">${passage}</section><section>${task}</section></div>`;
}

const VIEWS = { figures, equations, latin, general };
export const question = (q, response, review = false) => VIEWS[q.type](q, response, review);

// Small grid for one step: the new letter, the letters that decide it, and the fields that are ruled out.
function stepGrid(q, s) {
  const cells = s.grid.map((v, i) => {
    const classes = [i === s.cell && 'new', s.used.includes(i) && 'used', s.found.includes(i) && 'found'].filter(Boolean).join(' ');
    return `<div class="${classes}">${v ? LETTERS[v - 1] : s.blocked.includes(i) ? '<span class="out">×</span>' : i === q.target ? '?' : ''}</div>`;
  });
  const numbers = [1, 2, 3, 4, 5].map((n) => `<b>${n}</b>`);
  return `<div class="mini" aria-hidden="true"><b></b>${numbers.join('')}${numbers.map((n, r) => n + cells.slice(r * 5, r * 5 + 5).join('')).join('')}</div>`;
}

function latinSolution(q, response) {
  const { intro, steps, wrong } = explainLatin(q, response);
  return `<p>${intro}</p>
    <p class="note key"><span><i class="new"></i>field filled in this step</span><span><i class="used"></i>letters that decide it</span><span><i class="found">A</i>worked out earlier</span><span><i class="out">×</i>the letter can't go here</span></p>
    <ol class="walk">${steps.map((s, n) => `<li>${stepGrid(q, s)}<div><h4>${steps.length > 1 ? `Step ${n + 1}: ` : ''}${s.title}</h4>${s.lines.map((l) => `<p>${l}</p>`).join('')}</div></li>`).join('')}</ol>
    ${wrong ? `<p>${wrong}</p>` : ''}`;
}

// Hints from vague to concrete. None of them gives the final answer away.
export function hints(q) {
  if (q.type === 'equations') return q.solution.slice(0, -1).map((line) => `<p>${line}</p>`);
  if (q.type === 'latin') {
    const { intro, steps } = explainLatin(q);
    const place = (i) => [Math.floor(i / 5) + 1, (i % 5) + 1];
    const look = (n) => {
      const { cell, how } = q.chain[n], [r, c] = place(cell);
      const spot = cell === q.target ? `the question mark (row ${r}, column ${c})` : `row ${r}, column ${c}`;
      if (how === 'only') return `<p>Look at ${spot}. Which letters are already in its row and in its column?</p>`;
      return `<p>Look at ${cell === q.target ? `${how} ${how === 'row' ? r : c}, where the question mark is` : `${how} ${how === 'row' ? r : c}`}. Take the letters it still needs one by one: one of them fits into only one field.</p>`;
    };
    return steps.map((_, n) => {
      if (!n) return `<p>${intro}</p>${look(0)}`;
      const s = steps[n - 1];
      return `<div class="walk"><div class="row">${stepGrid(q, s)}<div><h4>${s.title}</h4>${s.lines.map((l) => `<p>${l}</p>`).join('')}</div></div></div>${look(n)}`;
    });
  }
  // Figures: which symbols the options disagree on, then one rule at a time, those symbols first.
  const differ = q.solution.map((_, i) => q.options.some((column) =>
    column.some((f) => ['pos', 'rot', 'color'].some((k) => f[i][k] !== column[0][i][k]))));
  const order = q.solution.map((s, i) => ({ s, i })).sort((a, b) => differ[b.i] - differ[a.i]);
  const rules = order.map(({ s }) => `<div class="step">${icon(s.symbol)}<p>${s.lines.slice(0, -1).join(' ')}</p></div>`);
  if (order.length === 1 || !differ.includes(false)) return rules;
  return [`<p>Compare the options before you follow anything. They only disagree about these symbols, so you can ignore the rest:</p><div class="step">${order.filter(({ i }) => differ[i]).map(({ s }) => icon(s.symbol)).join('')}</div>`, ...rules];
}

export function solution(q, response) {
  if (q.type === 'latin') return latinSolution(q, response);
  if (q.type === 'figures') {
    return q.solution.map((s) => `<div class="step">${icon(s.symbol)}<p>${s.lines.join(' ')}</p></div>`).join('');
  }
  if (q.type === 'general') return `<p>${q.solution[0]}</p>`;
  return `<ol>${q.solution.map((line) => `<li>${line}</li>`).join('')}</ol>`;
}
