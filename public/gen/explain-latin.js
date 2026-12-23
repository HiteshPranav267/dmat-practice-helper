// Turns the chain of forced fields into steps that name the letters behind each conclusion.
import { LETTERS, candidates } from './solve-latin.js';

const rowOf = (i) => Math.floor(i / 5) + 1;
const colOf = (i) => (i % 5) + 1;
const field = (i) => `row ${rowOf(i)}, column ${colOf(i)}`;
const letter = (v) => LETTERS[v - 1];
const a = (v) => `${'AE'.includes(letter(v)) ? 'an' : 'a'} ${letter(v)}`;
const list = (items, word = 'and') => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${word} ${items.at(-1)}`);
const letters = (cells, grid, word) => list(cells.map((i) => grid[i]).sort().map(letter), word);
const all = [...Array(25).keys()];

// Four letters are ruled out, one is left.
function onlyLetter(grid, { cell, value }) {
  const inRow = all.filter((i) => grid[i] && rowOf(i) === rowOf(cell));
  const inCol = all.filter((i) => grid[i] && colOf(i) === colOf(cell) && !inRow.some((j) => grid[j] === grid[i]));
  const lines = [];
  if (inRow.length) lines.push(`Row ${rowOf(cell)} already has ${letters(inRow, grid)}.`);
  if (inCol.length) lines.push(`Column ${colOf(cell)} ${inRow.length ? 'also rules out' : 'already has'} ${letters(inCol, grid)}.`);
  lines.push(`The only letter left for this field is ${letter(value)}.`);
  return { lines, used: [...inRow, ...inCol], blocked: [] };
}

// One letter is still missing in a row or column, and only one field can take it.
function onlyField(grid, { cell, value, how }) {
  const [unit, cross] = how === 'row' ? [rowOf, colOf] : [colOf, rowOf];
  const other = how === 'row' ? 'column' : 'row';
  const blocked = all.filter((i) => i !== cell && !grid[i] && unit(i) === unit(cell));
  const used = blocked.map((i) => all.find((j) => grid[j] === value && cross(j) === cross(i)));
  const empty = [...blocked, cell].map(cross).sort();
  const lines = [
    `${how === 'row' ? 'Row' : 'Column'} ${unit(cell)} still needs ${a(value)}. Its empty fields are in ${other}s ${list(empty)}.`,
    `${other === 'row' ? 'Row' : 'Column'}${blocked.length > 1 ? 's' : ''} ${list(blocked.map(cross))} already ${blocked.length > 1 ? 'have' : 'has'} ${a(value)}, so ${blocked.length > 1 ? 'those fields are' : 'that field is'} out.`,
    `The only place left is ${other} ${cross(cell)}.`,
  ];
  return { lines, used, blocked };
}

// Why the letter the user picked does not work. `grid` has every helper field filled in.
function whyNot(grid, last, picked) {
  const clash = all.find((i) => grid[i] === picked && (rowOf(i) === rowOf(last.cell) || colOf(i) === colOf(last.cell)));
  if (clash !== undefined) {
    const [line, place] = rowOf(clash) === rowOf(last.cell)
      ? [`row ${rowOf(clash)}`, `column ${colOf(clash)}`] : [`column ${colOf(clash)}`, `row ${rowOf(clash)}`];
    return `Your answer ${letter(picked)} can't be right, because ${line} already has ${a(picked)} (in ${place}).`;
  }
  const line = last.how === 'row' ? `row ${rowOf(last.cell)}` : `column ${colOf(last.cell)}`;
  return `Your answer ${letter(picked)} doesn't clash with a letter in its row or column, but then ${line} would have no place left for ${a(last.value)}.`;
}

// `response` is the picked letter, 0 to 4, or null.
export function explainLatin({ grid: start, target, chain }, response = null) {
  const grid = [...start], found = [];
  const open = candidates(start, target);
  const helpers = chain.length - 1;
  const intro = helpers
    ? `At the start, ${list(open.map(letter), 'or')} could still go at the question mark. Work out ${helpers === 1 ? 'one other field' : `${helpers} other fields`} first.`
    : 'You can answer this one directly, without filling in other fields first.';
  let wrong = '';
  const steps = chain.map((s) => {
    const last = s.cell === target;
    if (last && response != null && response + 1 !== s.value) wrong = whyNot(grid, s, response + 1);
    const { lines, used, blocked } = (s.how === 'only' ? onlyLetter : onlyField)(grid, s);
    grid[s.cell] = s.value;
    const step = { cell: s.cell, value: s.value, title: `${last ? `Question mark (${field(s.cell)})` : field(s.cell).replace('r', 'R')} is ${letter(s.value)}`, lines, used, blocked, found: [...found], grid: [...grid] };
    found.push(s.cell);
    return step;
  });
  return { intro, steps, wrong };
}
