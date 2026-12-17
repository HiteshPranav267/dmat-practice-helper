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

export const makeQuestion = (date, section, level, index) =>
  SECTIONS[section].make(makeRng(`${date}|${section}|${level}|${index}`), level);

export const makeSection = (date, section, level) =>
  Array.from({ length: PER_SECTION }, (_, i) => makeQuestion(date, section, level, i));
