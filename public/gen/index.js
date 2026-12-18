import { makeRng } from './rng.js';
import { makeFigures } from './figures.js';
import { makeEquations } from './equations.js';
import { makeLatin } from './latin.js';

export const SECTIONS = {
  figures: { title: 'Figure Sequences', make: makeFigures },
  equations: { title: 'Mathematical Equations', make: makeEquations },
  latin: { title: 'Latin Squares', make: makeLatin },
};
export const PER_SECTION = 20;
export const MINUTES = 25;

// Progressive: tasks 1-4 low, 5-9 medium, 10-15 high, 16-20 extreme.
export const levelFor = (level, index) =>
  level !== 'progressive' ? level : index < 4 ? 'low' : index < 9 ? 'medium' : index < 15 ? 'high' : 'extreme';

// The seed keeps the chosen level, so a progressive set never repeats tasks from a fixed-level one.
export function makeQuestion(date, section, level, index) {
  const actual = levelFor(level, index);
  return { ...SECTIONS[section].make(makeRng(`${date}|${section}|${level}|${index}`), actual), level: actual };
}

export const makeSection = (date, section, level) =>
  Array.from({ length: PER_SECTION }, (_, i) => makeQuestion(date, section, level, i));
