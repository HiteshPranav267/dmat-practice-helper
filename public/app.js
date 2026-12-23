import { SECTIONS, makeSection } from './gen/index.js';
import { question, solution } from './render.js';
import { mark, weakRules } from './score.js';
import { LEVEL_NAMES, load, store, header } from './ui.js';
import { openEndless, closeEndless, endlessSummary } from './endless.js';
import { listAttempts, getAttempt, saveAttempt, whereSaved } from './store.js';

const app = document.getElementById('app');
const SESSION = 'dmat-session', PENDING = 'dmat-unsaved', SETTINGS = 'dmat-settings';
const CORE_LEVELS = ['low', 'medium', 'high', 'extreme', 'progressive'];
const GENERAL_INSTRUCTIONS = [
  'Each text is followed by six or seven questions. Every question has four options, and exactly one is right.',
  'Everything you need is in the text, its tables and its figures. Many questions ask you to apply the text to a new case.',
  'As in the exam: no notes and no calculator, so do the sums in your head.',
  'Keys: A–D or 1–4 choose an option, the arrow keys change the question.',
];

const INSTRUCTIONS = {
  figures: [
    'Four matrices follow a rule. Choose matrix 5 and matrix 6, one of three options each. Both must be right for the mark.',
    'Symbols can move, turn or change colour, also by x + 1. They never disappear, overlap or leave the matrix. At an edge they bounce or follow the border.',
    'Keys: 1–3 choose matrix 5, 4–6 choose matrix 6.',
  ],
  equations: [
    'Find the number for every letter. Each letter is a whole number from 1 to 20 and there is exactly one solution.',
    'All letters must be right for the mark.',
    'Keys: Enter jumps to the next box, then to the next task.',
  ],
  latin: [
    'Each of the letters A to E appears once in every row and every column. Find the letter that belongs at the question mark.',
    'You may need to work out other fields first.',
    'Keys: A–E choose the answer.',
  ],
  generalShort: GENERAL_INSTRUCTIONS,
  general: GENERAL_INSTRUCTIONS,
};

const today = () => new Date().toLocaleDateString('en-CA'); // yyyy-mm-dd, local time
const clock = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const settings = { level: 'extreme', ...load(SETTINGS, {}), date: today() };
let session = null; // the running section
let ticker = null;

const levelOf = (section) => (SECTIONS[section].module === 'general' ? 'mixed' : settings.level);
const longName = (section) => (SECTIONS[section].module === 'general' ? `General, ${SECTIONS[section].title.toLowerCase()}` : SECTIONS[section].title);
const sectionName = (section) => (SECTIONS[section].module === 'general' ? 'General Module' : SECTIONS[section].title);

// ---------- home ----------
async function home() {
  stopTicker();
  session = null;
  await flush();
  let history = [], failed = '';
  try { history = await listAttempts(); } catch { failed = 'Saved attempts could not be read, so history is unavailable.'; }
  const running = load(SESSION, null);
  const takenSet = (section) =>
    history.filter((a) => a.section === section && a.date === settings.date && a.level === levelOf(section));
  const rows = (module) => Object.entries(SECTIONS).filter(([, s]) => s.module === module).map(([key, section]) => {
    const first = takenSet(key).at(-1);
    return `<tr><th>${section.title}${section.which ? `<br><small>${section.which(settings.date)}</small>` : ''}</th><td>${section.tasks}</td><td>${section.minutes} min</td>
      <td>${first ? `${first.score}/${first.total}` : '–'}</td>
      <td class="actions">${first ? `<button data-review="${first.id}">Solutions</button>` : ''}
      <button class="primary" data-start="${key}">${first ? 'Retake' : 'Start'}</button></td></tr>`;
  }).join('');

  const played = endlessSummary();
  const weak = weakRules(history);
  const weakTable = weak.length
    ? `<table><tr><th>Area</th><th>Section</th><th>Missed</th><th>Miss rate</th><th>Avg. time</th></tr>${weak.map((r) => `
        <tr><th>${r.tag}</th><td>${sectionName(r.section)}</td><td>${r.missed} of ${r.asked}</td>
        <td><span class="meter"><span style="width:${Math.round(r.rate * 100)}%"></span></span> ${Math.round(r.rate * 100)}%</td>
        <td>${Math.round(r.average)} s</td></tr>`).join('')}</table>`
    : '<p>Nothing yet. Finish a section and the areas you miss most show up here.</p>';

  const past = history.length
    ? `<table><tr><th>Taken</th><th>Set</th><th>Level</th><th>Section</th><th>Score</th><th>Time</th><th></th></tr>${history.map((a) => `
        <tr><td>${new Date(a.finishedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</td>
        <td>${a.date}${a.retake ? ' (retake)' : ''}</td><td>${LEVEL_NAMES[a.level]}</td><td>${longName(a.section)}</td>
        <td>${a.score}/${a.total}</td><td>${clock(a.seconds)}</td><td><button data-review="${a.id}">Solutions</button></td></tr>`).join('')}</table>`
    : '<p>No attempts saved yet.</p>';

  app.innerHTML = `${header('Core Module and General Academic Module', 'Daily set')}
    <div class="page">
      ${failed ? `<p class="warning">${failed}</p>` : ''}
      ${load(PENDING, []).length ? '<p class="warning">Some results are not saved yet. The app will try again the next time this page opens.</p>' : ''}
      ${running ? `<p class="warning">A section is still running: ${longName(running.section)}. <button data-resume>Resume</button></p>` : ''}
      <h2>Endless practice</h2>
      <p class="note">Core Module tasks without a clock, with hints. Two right in a row and they get harder, one wrong and they get easier.</p>
      <p><a class="button primary big" href="#play">${played ? 'Open the game' : 'Play'}</a>${played ? ` <span class="aside">${played.solved} solved, best streak ${played.best}</span>` : ''}</p>
      <h2>Timed sets</h2>
      <div class="controls">
        <label>Set of <input type="date" id="date" value="${settings.date}" max="${today()}"></label>
        <span>No calculator. No notes.</span>
      </div>
      <h2>Core Module</h2>
      <div class="controls">
        <label>Difficulty <select id="level">${CORE_LEVELS.map((k) => `<option value="${k}" ${k === settings.level ? 'selected' : ''}>${LEVEL_NAMES[k]}</option>`).join('')}</select></label>
      </div>
      <p class="note">Low, Medium and High follow the official sample exercises. Extreme goes beyond them. Progressive climbs from Low to Extreme over the 20 tasks.</p>
      <table class="sections"><tr><th>Section</th><th>Tasks</th><th>Time</th><th>First score</th><th></th></tr>${rows('core')}</table>
      <h2>General Academic Module</h2>
      <p class="note">Texts from mathematics, science, engineering, business, economics and the humanities, with questions on each. The exam has about 60 questions in 90 minutes. There are 24 different short sets and 5 different full modules, and no text appears in two of them. The date decides which one you get, so pick an earlier date to do another one today.</p>
      <table class="sections"><tr><th>Section</th><th>Tasks</th><th>Time</th><th>First score</th><th></th></tr>${rows('general')}</table>
      <h2>Weak areas</h2><div class="scroll">${weakTable}</div>
      <h2>Past attempts</h2><div class="scroll">${past}</div>
      <p class="note">Attempts are saved ${whereSaved}. Unofficial practice tool, not affiliated with g.a.s.t.</p>
      ${matchMedia('(display-mode: standalone)').matches ? '' : '<p class="note">To keep this on your phone, open the browser menu and choose “Add to Home screen”. It then works without a connection too.</p>'}
    </div>`;

  app.querySelector('#date').onchange = (e) => { settings.date = e.target.value || today(); home(); };
  app.querySelector('#level').onchange = (e) => { settings.level = e.target.value; store(SETTINGS, { level: settings.level }); home(); };
  app.querySelector('[data-resume]')?.addEventListener('click', resume);
  app.querySelectorAll('[data-review]').forEach((b) => (b.onclick = () => review(b.dataset.review)));
  app.querySelectorAll('[data-start]').forEach((b) => (b.onclick = () => intro(b.dataset.start, takenSet(b.dataset.start).length > 0)));
  window.scrollTo(0, 0);
}

// ---------- instructions ----------
function intro(section, retake) {
  const { tasks, minutes } = SECTIONS[section], level = levelOf(section);
  app.innerHTML = `${header(longName(section), 'Instructions')}
    <div class="page narrow">
      ${load(SESSION, null) ? '<p class="warning">Starting this discards the section that is still running.</p>' : ''}
      ${INSTRUCTIONS[section].map((p) => `<p>${p}</p>`).join('')}
      <p>${tasks} tasks, ${minutes} minutes, ${LEVEL_NAMES[level].toLowerCase()} difficulty. No negative marking, so answer everything.</p>
      <p><button class="primary" id="go">Start the clock</button> <button id="back">Back</button></p>
    </div>`;
  app.querySelector('#back').onclick = home;
  app.querySelector('#go').onclick = (e) => {
    e.target.disabled = true;
    e.target.textContent = 'Building today’s tasks…';
    // Let the button repaint before the generators run.
    setTimeout(() => {
      const questions = makeSection(settings.date, section, level);
      session = {
        section, retake, date: settings.date, level, questions,
        startedAt: Date.now(), deadline: Date.now() + minutes * 60000,
        index: 0, flags: [],
        responses: Array(tasks).fill(null), times: Array(tasks).fill(0),
      };
      run();
    }, 30);
  };
}

// ---------- running section ----------
function resume() {
  session = load(SESSION, null);
  if (!session) return home();
  run();
}

function run() {
  session.shownAt = Date.now();
  save();
  draw();
  stopTicker();
  ticker = setInterval(tick, 250);
  tick();
}

function stopTicker() {
  clearInterval(ticker);
  ticker = null;
}

function countTime() {
  const now = Math.min(Date.now(), session.deadline);
  session.times[session.index] += Math.max(0, now - session.shownAt) / 1000;
  session.shownAt = now;
}

function save() {
  countTime();
  store(SESSION, session);
}

function tick() {
  if (!session) return;
  const left = Math.max(0, (session.deadline - Date.now()) / 1000);
  const el = app.querySelector('#clock');
  if (el) {
    el.textContent = clock(Math.ceil(left));
    el.classList.toggle('low', left < 180);
  }
  if (left <= 0) finish();
}

const answered = (i) => mark(session.questions[i], session.responses[i]).answered;
const navClass = (i) =>
  [i === session.index && 'current', answered(i) && 'done', session.flags.includes(i) && 'flagged'].filter(Boolean).join(' ');

function draw() {
  const { index, section } = session;
  const q = session.questions[index], total = session.questions.length;
  // Stay at the same place in the text while answering its questions.
  const before = app.querySelector('.passage'), scrolled = before?.dataset.topic === q.topic ? before?.scrollTop : 0;
  const place = q.place ? `Text ${q.place[0]} of ${q.place[1]}, question` : 'Task';
  app.innerHTML = `${header(longName(section), `${place} ${index + 1} of ${total}`, '<span id="clock"></span>')}
    <div class="page task ${q.type === 'general' ? 'wide' : ''}">${question(q, session.responses[index])}</div>
    <footer>
      <nav>${session.questions.map((_, i) => `<button class="${navClass(i)}" data-go="${i}">${i + 1}</button>`).join('')}</nav>
      <div class="moves">
        <button id="flag" aria-pressed="${session.flags.includes(index)}">${session.flags.includes(index) ? 'Unflag' : 'Flag'}</button>
        <button id="prev" ${index === 0 ? 'disabled' : ''}>Previous</button>
        <button id="next" ${index === total - 1 ? 'disabled' : ''}>Next</button>
        <button class="primary" id="finish">Finish section</button>
      </div>
    </footer>
    <dialog><p></p><form method="dialog"><button value="yes" class="primary">Finish</button> <button value="no">Keep working</button></form></dialog>`;

  if (scrolled) app.querySelector('.passage').scrollTop = scrolled;
  // On a phone the numbers are one scrolling row; keep the current one in sight.
  const nav = app.querySelector('footer nav'), here = nav.children[index];
  nav.scrollLeft = here.offsetLeft - nav.offsetLeft - nav.clientWidth / 2;
  app.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(Number(b.dataset.go))));
  app.querySelector('#prev').onclick = () => go(index - 1);
  app.querySelector('#next').onclick = () => go(index + 1);
  app.querySelector('#finish').onclick = askFinish;
  app.querySelector('#flag').onclick = () => {
    session.flags = session.flags.includes(index) ? session.flags.filter((i) => i !== index) : [...session.flags, index];
    save();
    draw();
  };
  app.querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => pick(b.dataset.pick)));
  const inputs = [...app.querySelectorAll('input[data-letter]')];
  inputs.forEach((input, n) => {
    input.oninput = () => {
      input.value = input.value.replace(/\D/g, '');
      session.responses[index] = { ...session.responses[index], [input.dataset.letter]: input.value };
      save();
      app.querySelector(`[data-go="${index}"]`).className = navClass(index);
    };
    input.onkeydown = (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (inputs[n + 1]) inputs[n + 1].focus();
      else go(index + 1);
    };
  });
  inputs[0]?.focus();
  tick();
}

function go(i) {
  if (i < 0 || i >= session.questions.length) return;
  save();
  session.index = i;
  session.shownAt = Date.now();
  store(SESSION, session);
  draw();
}

function pick(value) {
  const q = session.questions[session.index];
  if (q.type === 'figures') {
    const [column, option] = value.split(':').map(Number);
    const picks = [...(session.responses[session.index] ?? [null, null])];
    picks[column] = option;
    session.responses[session.index] = picks;
  } else {
    session.responses[session.index] = Number(value);
  }
  save();
  draw();
}

function askFinish() {
  const open = session.questions.length - session.questions.filter((_, i) => answered(i)).length;
  const dialog = app.querySelector('dialog');
  dialog.querySelector('p').textContent = open
    ? `${open} task${open > 1 ? 's are' : ' is'} unanswered. There is no penalty for guessing. Finish anyway?`
    : 'Finish this section?';
  dialog.returnValue = 'no';
  dialog.onclose = () => dialog.returnValue === 'yes' && finish();
  dialog.showModal();
}

async function finish() {
  if (!session) return;
  stopTicker();
  countTime();
  const done = session;
  session = null;
  const results = done.questions.map((q, i) => {
    const { correct, answered: has, missed } = mark(q, done.responses[i]);
    return { correct, answered: has, missed, tags: q.tags, seconds: Math.round(done.times[i] * 10) / 10 };
  });
  const finishedAt = Math.min(Date.now(), done.deadline);
  const attempt = {
    id: `${done.startedAt}-${done.section}`,
    date: done.date, level: done.level, section: done.section, retake: done.retake,
    finishedAt, seconds: Math.round((finishedAt - done.startedAt) / 1000),
    score: results.filter((r) => r.correct).length, total: done.questions.length,
    results, responses: done.responses, questions: done.questions,
  };
  store(PENDING, [...load(PENDING, []), attempt]);
  localStorage.removeItem(SESSION);
  showResults(attempt);
  await flush();
}

// Save anything that has not been stored yet.
async function flush() {
  const left = [];
  for (const attempt of load(PENDING, [])) {
    try {
      await saveAttempt(attempt);
    } catch {
      left.push(attempt);
    }
  }
  store(PENDING, left);
}

// ---------- results ----------
async function review(id) {
  showResults(await getAttempt(id));
}

function showResults(a) {
  const verdict = (r) => (r.correct ? 'Correct' : r.answered ? 'Wrong' : 'Not answered');
  const pace = (SECTIONS[a.section].minutes * 60) / SECTIONS[a.section].tasks;
  app.innerHTML = `${header(longName(a.section), 'Results and worked solutions')}
    <div class="page">
      <p class="score">${a.score} of ${a.total}</p>
      <p>${clock(a.seconds)} used. Set of ${a.date}, ${LEVEL_NAMES[a.level].toLowerCase()} difficulty. The exam pace is ${pace} s per task${pace > 75 ? ', including reading the text' : ''}.</p>
      <p><button class="primary" id="home">Back to sections</button></p>
      <table><tr><th>Task</th><th>Level</th><th>Result</th><th>Time</th><th>Type</th></tr>${a.results.map((r, i) => `
        <tr class="${r.correct ? '' : 'miss'}"><td><button class="link" data-jump="t${i + 1}">${i + 1}</button></td><td>${LEVEL_NAMES[a.questions[i].level ?? a.level]}</td><td>${verdict(r)}</td>
        <td class="${r.seconds > pace ? 'slow' : ''}">${Math.round(r.seconds)} s</td><td>${r.tags.join(', ')}</td></tr>`).join('')}</table>
      ${a.questions.map((q, i) => `
        <article id="t${i + 1}">
          <h2>Task ${i + 1}${a.level === 'progressive' ? ` (${LEVEL_NAMES[q.level].toLowerCase()})` : ''} <span class="${a.results[i].correct ? 'right' : 'wrong'}">${verdict(a.results[i])}</span></h2>
          ${question(q, a.responses[i], true)}
          <h3>Worked solution</h3>${solution(q, a.responses[i])}
        </article>`).join('')}
    </div>`;
  app.querySelector('#home').onclick = home;
  app.querySelectorAll('[data-jump]').forEach((b) => (b.onclick = () => app.querySelector(`#${b.dataset.jump}`).scrollIntoView()));
  window.scrollTo(0, 0);
}

document.addEventListener('keydown', (e) => {
  if (!session || e.ctrlKey || e.metaKey || e.altKey || app.querySelector('dialog[open]') || e.target.matches('input')) return;
  const q = session.questions[session.index];
  if (e.key === 'ArrowRight') go(session.index + 1);
  else if (e.key === 'ArrowLeft') go(session.index - 1);
  else if (q.type === 'figures' && /^[1-6]$/.test(e.key)) pick(`${Math.floor((e.key - 1) / 3)}:${(e.key - 1) % 3}`);
  else if (q.type === 'general' && /^[a-d1-4]$/i.test(e.key)) pick('abcd1234'.indexOf(e.key.toLowerCase()) % 4);
  else if (q.type === 'latin' && /^[a-e]$/i.test(e.key)) pick('abcde'.indexOf(e.key.toLowerCase()));
});
window.addEventListener('pagehide', () => session && save());

// #play is the endless game, everything else the home page. A running timed section is never interrupted.
function route() {
  if (session) return;
  if (location.hash === '#play') { stopTicker(); openEndless(); } else { closeEndless(); home(); }
}
window.addEventListener('hashchange', route);
route();

navigator.serviceWorker?.register('sw.js').catch(() => {}); // without it the app still works online
