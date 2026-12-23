// Builds a set for the General Academic Module: texts, each followed by several questions.
import { makeRng } from '../rng.js';
import maths from './maths.js';
import functions from './functions.js';
import probability from './probability.js';
import computers from './computers.js';
import science from './science.js';
import physics from './physics.js';
import nature from './nature.js';
import technology from './technology.js';
import society from './society.js';
import business from './business.js';
import economics from './economics.js';
import people from './people.js';

export const STRANDS = [
  [...maths, ...functions, ...probability, ...computers],
  [...science, ...physics, ...nature, ...technology],
  [...society, ...business, ...economics, ...people],
];
export const TOPICS = STRANDS.flat();
export const MODULES = 5; // full modules without a shared text
export const SHORT_SETS = STRANDS[0].length - 3 * MODULES; // short sets without a shared text
const SIZES = [7, 7, 6]; // questions per text, repeated: 20 for three texts, 60 for nine

// Turns a template into a finished question with four options.
export function build(rng, template) {
  const t = typeof template === 'function' ? template(rng) : template;
  let options, right;
  if (t.wrong) {
    right = t.right;
    options = rng.shuffle([right, ...t.wrong]);
  } else {
    // Numbers are listed in ascending order, as in the official exercises.
    right = t.show(t.value);
    const values = new Map([[right, t.value]]);
    for (const slip of rng.shuffle(t.slips)) if (values.size < 4 && !values.has(t.show(slip))) values.set(t.show(slip), slip);
    options = [...values].sort((a, b) => a[1] - b[1]).map(([label]) => label);
  }
  return { ask: t.ask, options, answer: options.indexOf(right), skill: t.skill, why: t.why, data: t.data };
}

const dayNumber = (date) => Math.round(Date.parse(`${date}T00:00:00Z`) / 864e5);

// Mixes a strand so that every stretch of it has its fair share of each area.
// The number in the seed was picked because it gives every full module at least six areas.
function mix(strand, n) {
  const rng = makeRng(`mix 2872|${n}`);
  const areas = new Map();
  for (const t of rng.shuffle(strand)) areas.set(t.area, [...(areas.get(t.area) ?? []), t]);
  return [...areas.values()]
    .flatMap((list) => list.map((t, i) => ({ t, at: (i + rng.next()) / list.length })))
    .sort((a, b) => a.at - b.at).map(({ t }) => t);
}

// Each text belongs either to the full modules or to the short sets, so the two never share one.
const POOLS = STRANDS.map((strand, n) => {
  const mixed = mix(strand, n), size = 3 * MODULES;
  const forFull = (i) => Math.floor(((i + 1) * size) / mixed.length) > Math.floor((i * size) / mixed.length);
  return { full: mixed.filter((_, i) => forFull(i)), short: mixed.filter((_, i) => !forFull(i)) };
});

// Which set a date gets, counted from 0. Both series start on 24 December 2026.
export function setNumber(date, perStrand) {
  const count = perStrand === 3 ? MODULES : SHORT_SETS;
  return (((dayNumber(date) - dayNumber('2026-12-24')) % count) + count) % count;
}

// `perStrand` texts from each of the three strands.
export function pickTopics(date, perStrand) {
  const start = setNumber(date, perStrand) * perStrand;
  return makeRng(`order|${perStrand}|${date}`)
    .shuffle(POOLS.flatMap((pool) => pool[perStrand === 3 ? 'full' : 'short'].slice(start, start + perStrand)));
}

export function makeGeneral(date, perStrand) {
  const topics = pickTopics(date, perStrand);
  return topics.flatMap((topic, n) => {
    const rng = makeRng(`general|${perStrand}|${date}|${topic.id}`);
    const chosen = new Set(rng.shuffle([...topic.questions.keys()]).slice(0, SIZES[n % SIZES.length]));
    return topic.questions.filter((_, i) => chosen.has(i)).map((template) => {
      const { ask, options, answer, skill, why } = build(rng, template);
      return {
        type: 'general', topic: topic.id, title: topic.title, place: [n + 1, topics.length], text: topic.text,
        ask, options, answer, tags: [topic.area, skill], solution: [why],
      };
    });
  });
}
