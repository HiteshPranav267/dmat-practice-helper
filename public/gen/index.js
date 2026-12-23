import { makeRng } from './rng.js';
import { makeFigures } from './figures.js';
import { makeEquations } from './equations.js';
import { makeLatin } from './latin.js';
import { makeGeneral, setNumber, MODULES, SHORT_SETS } from './general/index.js';

export const PER_SECTION = 20;
export const MINUTES = 25;
const core = { module: 'core', tasks: PER_SECTION, minutes: MINUTES };

// The general module has one mixed level. `set` builds all its tasks at once, because they share texts,
// and `which` says which of the different sets a date gets.
export const SECTIONS = {
  figures: { ...core, title: 'Figure Sequences', make: makeFigures },
  equations: { ...core, title: 'Mathematical Equations', make: makeEquations },
  latin: { ...core, title: 'Latin Squares', make: makeLatin },
  generalShort: { module: 'general', tasks: 20, minutes: 30, title: 'Short set (3 texts)', set: (date) => makeGeneral(date, 1), which: (date) => `No. ${setNumber(date, 1) + 1} of ${SHORT_SETS}` },
  general: { module: 'general', tasks: 60, minutes: 90, title: 'Full module (9 texts)', set: (date) => makeGeneral(date, 3), which: (date) => `No. ${setNumber(date, 3) + 1} of ${MODULES}` },
};

// Progressive: tasks 1-4 low, 5-9 medium, 10-15 high, 16-20 extreme.
export const levelFor = (level, index) =>
  level !== 'progressive' ? level : index < 4 ? 'low' : index < 9 ? 'medium' : index < 15 ? 'high' : 'extreme';

// The seed keeps the chosen level, so a progressive set never repeats tasks from a fixed-level one.
export function makeQuestion(date, section, level, index) {
  const actual = levelFor(level, index);
  return { ...SECTIONS[section].make(makeRng(`${date}|${section}|${level}|${index}`), actual), level: actual };
}

export const makeSection = (date, section, level) =>
  SECTIONS[section].set?.(date) ?? Array.from({ length: PER_SECTION }, (_, i) => makeQuestion(date, section, level, i));
