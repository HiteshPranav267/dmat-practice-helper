// Endless practice: Core Module tasks without a clock, with hints and a level that follows the player.
import { SECTIONS, makeQuestion } from './gen/index.js';
import { question, solution, hints } from './render.js';
import { mark } from './score.js';
import { LADDER, climb } from './ladder.js';
import { LEVEL_NAMES, load, store, header } from './ui.js';

const app = document.getElementById('app');
const GAME = 'dmat-endless';
const TYPES = ['figures', 'equations', 'latin'];
const CHOICES = { mix: 'Mix of all three', ...Object.fromEntries(TYPES.map((t) => [t, SECTIONS[t].title])) };
const HOW = {
  figures: 'Four matrices follow a rule. Choose matrix 5 and matrix 6.',
  equations: 'Find the number for every letter, from 1 to 20.',
  latin: 'Every row and every column has each letter from A to E once. Which letter belongs at the question mark?',
};

let game = null; // what is being played, saved after every change
let ready = null; // the next question, built while the solution is being read
let playing = false;

const save = () => store(GAME, game);
const fresh = () => ({ types: 'mix', start: 'low', ladder: {}, streak: 0, best: 0, solved: 0, right: 0, task: null });
export const closeEndless = () => { playing = false; };
export const endlessSummary = () => {
  const g = load(GAME, null);
  return g?.task ? { best: g.best, solved: g.solved } : null;
};

// ---------- start screen ----------
export function openEndless() {
  playing = false;
  game = { ...fresh(), ...load(GAME, {}) };
  const radios = (name, options, chosen) => `<div class="pick" role="radiogroup">${Object.entries(options).map(([key, label]) =>
    `<label><input type="radio" name="${name}" value="${key}" ${key === chosen ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div>`;
  app.innerHTML = `${header('Endless practice', 'No clock, no end')}
    <div class="page narrow">
      ${game.task ? `<p class="warning">You have a game open: ${CHOICES[game.types]}, ${game.solved} solved, best streak ${game.best}. <button class="primary" id="continue">Continue</button></p>` : ''}
      <h2>What do you want to practise?</h2>${radios('types', CHOICES, game.types)}
      <h2>Where do you want to start?</h2>${radios('start', Object.fromEntries(LADDER.map((l) => [l, LEVEL_NAMES[l]])), game.start)}
      <ul class="rules">
        <li>Two right answers in a row move you up a level. A wrong one moves you down.</li>
        <li>Hints are free. An answer with a hint keeps your level where it is.</li>
        <li>Opening the solution before you answer counts as a wrong one.</li>
        <li>In the mix, each kind of task has its own level.</li>
      </ul>
      <p><button class="primary big" id="start">${game.task ? 'Start a new game' : 'Start'}</button> <a class="button" href="#">Back</a></p>
    </div>`;
  app.querySelector('#continue')?.addEventListener('click', play);
  app.querySelector('#start').onclick = () => {
    const value = (name) => app.querySelector(`input[name=${name}]:checked`).value;
    game = { ...fresh(), types: value('types'), start: value('start'), best: game.best };
    for (const t of TYPES) game.ladder[t] = { level: game.start, run: 0 };
    ready = null;
    next();
  };
  window.scrollTo(0, 0);
}

// ---------- game ----------
function build() {
  const last = game.task?.type;
  const pool = game.types === 'mix' ? TYPES.filter((t) => t !== last) : [game.types];
  const type = pool[Math.floor(Math.random() * pool.length)], { level } = game.ladder[type];
  return { type, level, q: makeQuestion(`endless-${Date.now()}-${Math.random()}`, type, level, 0), response: null, hints: 0, result: null };
}

function next() {
  game.task = ready ?? build();
  ready = null;
  save();
  play();
}

function play() {
  playing = true;
  draw();
  window.scrollTo(0, 0);
  if (game.task.result) prepare();
}

// Building a hard Latin square can take a moment on a phone, so do it before it is needed.
function prepare() {
  const { task } = game;
  setTimeout(() => { if (game.task === task && !ready) ready = build(); }, 400);
}

const steps = ({ level }) => `<span class="ladder" aria-hidden="true">${LADDER.map((l) => `<i class="${LADDER.indexOf(l) <= LADDER.indexOf(level) ? 'on' : ''}"></i>`).join('')}</span>`;

function draw() {
  const { type, q, response, level, result } = game.task;
  const list = hints(q), shown = list.slice(0, game.task.hints);
  app.innerHTML = `${header('Endless practice', `${steps(game.task)}${LEVEL_NAMES[level]}: ${SECTIONS[type].title}`, `Streak ${game.streak}`)}
    <div class="page play">
      ${result ? `<p class="verdict ${result.outcome === 'wrong' ? 'wrong' : 'right'}" role="status"><strong>${result.title}</strong> ${result.text}</p>` : `<p class="how">${HOW[type]}</p>`}
      ${question(q, response, Boolean(result))}
      ${shown.length && !result ? `<section class="hints" aria-live="polite">${shown.map((h, i) => `<div><h3>Hint ${i + 1}</h3>${h}</div>`).join('')}</section>` : ''}
      ${result ? `<h3>Worked solution</h3>${solution(q, response)}` : ''}
    </div>
    <footer class="play"><a class="button" href="#play" id="leave">Menu</a>${result
    ? '<button class="primary" id="next">Next question</button>'
    : `<button id="show">Solution</button>
      <button id="hint" ${shown.length < list.length ? '' : 'disabled'}>Hint (${list.length - shown.length})</button>
      <button class="primary" id="check">Check</button>`}</footer>`;

  app.querySelector('#leave').onclick = (e) => { e.preventDefault(); openEndless(); };
  if (result) {
    app.querySelector('#next').onclick = next;
    return;
  }
  app.querySelector('#show').onclick = () => finish(true);
  app.querySelector('#check').onclick = () => finish(false);
  app.querySelector('#hint').onclick = hint;
  app.querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => pick(b.dataset.pick)));
  const inputs = [...app.querySelectorAll('input[data-letter]')];
  inputs.forEach((input, n) => {
    input.oninput = () => {
      input.value = input.value.replace(/\D/g, '');
      game.task.response = { ...game.task.response, [input.dataset.letter]: input.value };
      save();
      allowCheck();
    };
    input.onkeydown = (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      if (inputs[n + 1]) inputs[n + 1].focus();
      else finish(false);
    };
  });
  // On a phone this would open the keyboard over the equations.
  if (matchMedia('(hover: hover)').matches) (inputs.find((i) => !i.value) ?? inputs[0])?.focus({ preventScroll: true });
  allowCheck();
}

function allowCheck() {
  app.querySelector('#check').disabled = !mark(game.task.q, game.task.response).answered;
}

function pick(value) {
  const { task } = game;
  if (task.type === 'figures') {
    const [column, option] = value.split(':').map(Number);
    task.response = [...(task.response ?? [null, null])];
    task.response[column] = option;
  } else task.response = Number(value);
  save();
  draw();
}

function hint() {
  if (game.task.hints >= hints(game.task.q).length) return;
  game.task.hints++;
  save();
  draw();
  app.querySelector('.hints > :last-child').scrollIntoView({ block: 'nearest' });
}

function finish(gaveUp) {
  const { task } = game, marked = mark(task.q, task.response);
  if (!gaveUp && !marked.answered) return;
  const outcome = gaveUp || !marked.correct ? 'wrong' : task.hints ? 'hinted' : 'right';
  const { level, run, move } = climb(game.ladder[task.type], outcome);
  game.ladder[task.type] = { level, run };
  game.solved++;
  if (outcome === 'wrong') game.streak = 0;
  else {
    game.right++;
    game.streak++;
    game.best = Math.max(game.best, game.streak);
  }
  const name = LEVEL_NAMES[level];
  const text = move > 0 ? `Up to ${name}.`
    : move < 0 ? `Down to ${name}.`
    : outcome === 'hinted' ? `You used a hint, so you stay at ${name}.`
    : outcome === 'wrong' ? `You stay at ${name}.`
    : level === LADDER.at(-1) ? 'You are at the top level.'
    : 'One more in a row and you move up.';
  task.result = { outcome, title: gaveUp ? 'Here is the solution.' : outcome === 'wrong' ? 'Not right.' : 'Correct!', text };
  save();
  play();
}

document.addEventListener('keydown', (e) => {
  if (!playing || !game?.task || e.ctrlKey || e.metaKey || e.altKey) return;
  const { type, result } = game.task;
  if (e.key === 'Enter') {
    if (e.target.matches('button, a')) return;
    if (result) next();
    else finish(false);
  } else if (result) return;
  else if (/^h$/i.test(e.key)) { e.preventDefault(); hint(); }
  else if (e.target.matches('input')) return;
  else if (type === 'figures' && /^[1-6]$/.test(e.key)) pick(`${Math.floor((e.key - 1) / 3)}:${(e.key - 1) % 3}`);
  else if (type === 'latin' && /^[a-e]$/i.test(e.key)) pick('abcde'.indexOf(e.key.toLowerCase()));
});
