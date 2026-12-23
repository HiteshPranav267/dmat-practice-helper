// Building blocks for the texts and questions of the General Academic Module.

// What a question asks you to do. Shown in the weak-area table.
export const UNDERSTAND = 'Understanding the text';
export const FORMULA = 'Using a formula';
export const FIGURE = 'Reading a figure or table';
export const CHANGE = 'What happens if one thing changes';
export const TRANSFER = 'Applying it to a new case';

// A question with fixed wording: the right option first, then three wrong ones.
export const choice = (skill, ask, right, wrong, why, data) => ({ skill, ask, right, wrong, why, data });

// A calculation. `slips` are results of typical mistakes; three of them become wrong options.
export const number = (skill, ask, value, slips, show, why, data) =>
  ({ skill, ask, value, slips, show, why, data: { ...data, value } });

export const plain = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US').replace('-', '−');
export const unit = (u) => (n) => `${plain(n)} ${u}`;
export const percent = (n) => `${plain(n)}%`;

// ---------- formulas (MathML) ----------
const OPEN = '\uE000', CLOSE = '\uE001'; // mark parts that already are MathML
const tagged = (html) => OPEN + html + CLOSE;
const row = (text) =>
  `<mrow>${String(text).replace(/\uE000([^\uE001]*)\uE001|[A-Za-z]{2,}(?: [A-Za-z]{2,})+|\s+|\d+(?:[.,]\d+)*|[A-Za-zα-ωΔ]+|./g, (m, done, at, all) => {
    if (done !== undefined) return done;
    if (/ [A-Za-z]/.test(m)) return `<mtext>${m}</mtext>`; // several words
    // A gap next to a word such as sin or mod; elsewhere the browser sets the spacing.
    if (/^\s/.test(m)) return /[A-Za-z]{2}$/.test(all.slice(0, at)) && /^\s+[A-Za-zα-ω]/.test(all.slice(at)) || /[A-Za-z]$/.test(all.slice(0, at)) && /^\s+[A-Za-z]{2}/.test(all.slice(at)) ? '<mspace width="0.25em"></mspace>' : '';
    if (m === '|') return '<mo stretchy="false" lspace="0.1em" rspace="0.1em">|</mo>';
    if (/^\d/.test(m)) return `<mn>${m}</mn>`;
    if (/^[A-Za-zα-ωΔ]/.test(m)) return `<mi>${m}</mi>`;
    return `<mo>${m}</mo>`;
  })}</mrow>`;
export const frac = (a, b) => tagged(`<mfrac>${row(a)}${row(b)}</mfrac>`);
export const sub = (a, b) => tagged(`<msub>${row(a)}${row(b)}</msub>`);
export const sup = (a, b) => tagged(`<msup>${row(a)}${row(b)}</msup>`);
export const matrix2 = (a, b, c, d) =>
  tagged(`<mrow><mo>(</mo><mtable><mtr><mtd>${row(a)}</mtd><mtd>${row(b)}</mtd></mtr><mtr><mtd>${row(c)}</mtd><mtd>${row(d)}</mtd></mtr></mtable><mo>)</mo></mrow>`);
export const math = (text) => `<math>${row(text)}</math>`;
export const formula = (text) => `<p class="formula">${math(text)}</p>`;

// ---------- text, tables, figures ----------
export const paragraphs = (...parts) => parts.map((p) => (p.startsWith('<') ? p : `<p>${p}</p>`)).join('');

export const table = (caption, head, rows) =>
  `<table class="data"><caption>${caption}</caption><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`).join('')}</table>`;

export const drawing = (caption, alt, width, height, body) =>
  `<div class="drawing"><svg viewBox="0 0 ${width} ${height}" style="max-width:${width}px" role="img" aria-label="${alt}">${body}</svg><p>${caption}</p></div>`;

// Black-and-white line chart, every line labelled directly. A line is a list of points or a function of x.
export function plot(caption, alt, { x, y, lines, guides = [] }) {
  const W = 400, H = 260, left = 52, right = 34, top = 14, bottom = 42;
  const px = (v) => left + (v / x.max) * (W - left - right);
  const py = (v) => H - bottom - (v / y.max) * (H - top - bottom);
  const at = ([a, b]) => `${px(a).toFixed(1)} ${py(b).toFixed(1)}`;
  const parts = [`<path d="M${left} ${top}V${H - bottom}H${W - right}" class="axis"/>`];
  for (const t of x.ticks ?? []) parts.push(`<path d="M${px(t)} ${H - bottom}v4" class="axis"/><text x="${px(t)}" y="${H - bottom + 16}" text-anchor="middle">${t}</text>`);
  for (const t of y.ticks ?? []) parts.push(`<path d="M${left} ${py(t)}h-4" class="axis"/><text x="${left - 7}" y="${py(t) + 4}" text-anchor="end">${t}</text>`);
  for (const g of guides) parts.push(`<path d="M${at([0, g])}L${at([x.max, g])}" class="guide"/>`);
  for (const line of lines) {
    const points = typeof line.of === 'function'
      ? Array.from({ length: 81 }, (_, i) => [(i / 80) * x.max, line.of((i / 80) * x.max)]) : line.of;
    parts.push(`<path d="M${points.map(at).join('L')}" class="line" ${line.dash ? `stroke-dasharray="${line.dash}"` : ''}/>`);
    if (line.ends) parts.push(`<path d="M-4-4L4 4M4-4L-4 4" transform="translate(${at(points.at(-1))})" class="line"/>`);
    const [lx, ly] = line.label ?? points.at(-1);
    parts.push(`<text x="${px(lx) + 6}" y="${py(ly) + 4}" class="name">${line.name}</text>`);
  }
  parts.push(`<text x="${(left + W - right) / 2}" y="${H - 6}" text-anchor="middle">${x.label}</text>`);
  parts.push(`<text transform="translate(13 ${(top + H - bottom) / 2}) rotate(-90)" text-anchor="middle">${y.label}</text>`);
  return drawing(caption, alt, W, H, parts.join(''));
}

// ---------- short forms for whole texts ----------
export const topic = (id, area, title, parts, questions) => ({ id, area, title, text: paragraphs(...parts), questions });

// Numbers that need more than one decimal place.
export const exact = (n) => String(+n.toFixed(4)).replace('-', '−');

// A calculation with a list of possible values. `make` returns [question, result, typical slips, explanation, format].
export const calc = (id, skill, cases, make) => {
  const one = (values) => {
    const [ask, value, slips, why, show = plain] = make(...values);
    return number(skill, ask, value, slips, show, why, { check: id, values });
  };
  return Object.assign((rng) => one(rng.pick(cases)), { all: () => cases.map(one) });
};
