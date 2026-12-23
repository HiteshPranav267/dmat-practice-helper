// Builds a set for the General Academic Module: texts, each followed by several questions.
import { makeRng } from '../rng.js';
import maths from './maths.js';
import science from './science.js';
import society from './society.js';

export const STRANDS = [maths, science, society];
export const TOPICS = STRANDS.flat();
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

// `perStrand` texts from each of the three strands. No text comes back until all have been used.
export function pickTopics(date, perStrand) {
  const day = dayNumber(date), days = STRANDS[0].length / perStrand;
  const cycle = Math.floor(day / days), start = (((day % days) + days) % days) * perStrand;
  const rng = makeRng(`general|${perStrand}|${cycle}`);
  return makeRng(`order|${perStrand}|${date}`).shuffle(STRANDS.flatMap((s) => rng.shuffle(s).slice(start, start + perStrand)));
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
