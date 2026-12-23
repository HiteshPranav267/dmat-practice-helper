// Marking and weak-rule statistics. No DOM, so the tests can import it.

// One mark per task, all or nothing, no negative marking.
export function mark(q, response) {
  if (q.type === 'figures') {
    const picks = response ?? [null, null];
    const correct = q.answer.every((a, c) => picks[c] === a);
    // Blame only the rules the chosen wrong option actually broke.
    const missed = q.answer.flatMap((a, c) => (picks[c] === a ? [] : picks[c] == null ? q.tags : q.wrong[c][picks[c]]));
    return { correct, answered: picks.every((p) => p != null), missed: [...new Set(missed)] };
  }
  if (q.type === 'equations') {
    const values = response ?? {};
    const correct = q.letters.every((l) => Number(values[l]) === q.answer[l]);
    return { correct, answered: q.letters.every((l) => values[l]), missed: correct ? [] : q.tags };
  }
  const correct = response === q.answer;
  return { correct, answered: response != null, missed: correct ? [] : q.tags };
}

// Retakes of a set you have already seen are left out.
export function weakRules(attempts) {
  const rules = new Map();
  for (const attempt of attempts.filter((a) => !a.retake)) {
    const section = attempt.section === 'generalShort' ? 'general' : attempt.section;
    for (const r of attempt.results) {
      for (const tag of r.tags) {
        const key = `${section}|${tag}`;
        const row = rules.get(key) ?? { section, tag, asked: 0, missed: 0, seconds: 0 };
        row.asked++;
        row.seconds += r.seconds;
        if (r.missed.includes(tag)) row.missed++;
        rules.set(key, row);
      }
    }
  }
  return [...rules.values()]
    .map((r) => ({ ...r, rate: r.missed / r.asked, average: r.seconds / r.asked }))
    .sort((a, b) => b.rate - a.rate || b.average - a.average);
}
