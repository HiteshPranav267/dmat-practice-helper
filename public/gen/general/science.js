// Natural sciences and engineering.
import {
  UNDERSTAND as U, FORMULA as F, FIGURE as G, CHANGE as C, TRANSFER as T,
  choice, number, plain, percent, unit, frac, sub, sup, math, formula, paragraphs, table, drawing, plot,
} from './markup.js';

const decay = {
  id: 'decay', area: 'Natural sciences', title: 'Radioactive Decay and Half-Life',
  text: paragraphs(
    'It is impossible to predict when a particular unstable atomic nucleus will decay. For a large number of nuclei, however, the behaviour is very regular: in equal periods of time, the same share of the remaining nuclei decays. The time in which half of the nuclei decay is called the half-life T. If there are '
      + `${math(sub('N', '0'))} nuclei at the beginning, the number left after the time t is`,
    formula(`N = ${sub('N', '0')} ⋅ ${sup(`( ${frac('1', '2')} )`, 't / T')}`),
    'The half-life is a fixed property of the type of nucleus. It does not depend on the amount, the temperature or the chemical compound. The activity of a sample is the number of decays per second. It is proportional to the number of nuclei present and, for the same number of nuclei, it is higher the shorter the half-life is.',
    plot('Figure 1. Share of nuclei left in two substances', 'Two falling curves starting at 100 percent. Curve A reaches 50 percent at 2 hours, curve B at 6 hours.', {
      x: { max: 12, label: 'Time in hours', ticks: [0, 2, 4, 6, 8, 10, 12] }, y: { max: 100, label: 'Nuclei left in %', ticks: [0, 25, 50, 75, 100] },
      guides: [25, 50, 75], lines: [{ name: 'A', of: (x) => 100 * 0.5 ** (x / 2) }, { name: 'B', of: (x) => 100 * 0.5 ** (x / 6), dash: '6 4' }],
    }),
    'One application is the dating of organic material. Living organisms constantly take in carbon, including a small share of radioactive carbon-14. After death, the intake stops and the carbon-14 decays with a half-life of about 5,700 years. The lower the remaining share, the older the sample.',
    `In medicine, a radioactive substance disappears from the body in two ways, by decay (half-life ${math(sub('T', 'p'))}) and by excretion (half-life ${math(sub('T', 'b'))}). The effective half-life is`,
    formula(`${sub('T', 'eff')} = ${frac(`${sub('T', 'p')} ⋅ ${sub('T', 'b')}`, `${sub('T', 'p')} + ${sub('T', 'b')}`)}`),
  ),
  questions: [
    (rng) => {
      const n0 = rng.pick([160, 320, 800, 640]), k = rng.pick([3, 4]), T0 = rng.pick([3, 5, 8]), v = n0 / 2 ** k;
      return number(F, `A sample contains ${n0} mg of a substance with a half-life of ${T0} days. How much of it is left after ${k * T0} days?`,
        v, [2 * v, v / 2, n0 - v], unit('mg'), `${k * T0} days are ${k} half-lives. Halve ${k} times: ${Array.from({ length: k + 1 }, (_, i) => n0 / 2 ** i).join(' → ')} mg.`, { check: 'left', n0, T: T0, t: k * T0 });
    },
    (rng) => {
      const T0 = rng.pick([6, 8, 12, 30]), k = rng.pick([3, 4, 5]), share = 100 / 2 ** k;
      return number(F, `The half-life of a substance is ${T0} hours. After what time is only ${share}% of it left?`,
        k * T0, [(k - 1) * T0, (k + 1) * T0, 2 ** k * T0], unit('h'), `100% has to be halved ${k} times to reach ${share}%. ${k} × ${T0} h = ${k * T0} h.`, { check: 'time', T: T0, share });
    },
    number(G, 'What is the half-life of substance B in Figure 1?', 6, [2, 3, 12], unit('h'), 'Curve B crosses the 50% line at 6 hours. At 12 hours it has reached 25%, which confirms the result.', { check: 'reading' }),
    choice(U, 'Why has a sample not disappeared completely after two half-lives?',
      'In the second half-life, only half of the remaining nuclei decay.',
      ['The half-life becomes longer when fewer nuclei are left.', 'The decay slows down because the sample cools.', 'Half of the nuclei of any substance are stable.'],
      'The share that decays is always the same, but it refers to what is still there. After two half-lives, a quarter is left.'),
    choice(C, 'Twice the amount of the same substance is used. What changes?',
      'The activity at the beginning doubles, but the half-life stays the same.',
      ['The half-life doubles, but the activity at the beginning stays the same.', 'The activity at the beginning and the half-life both double.', 'The activity at the beginning doubles and the half-life is halved.'],
      'Activity is proportional to the number of nuclei. The half-life is a property of the type of nucleus and does not depend on the amount.'),
    (rng) => {
      const [p, b] = rng.pick([[6, 3], [12, 4], [20, 5], [12, 6], [24, 8]]);
      return number(F, `A radioactive substance used in medicine has a physical half-life of ${p} hours. By excretion alone, half of it would leave the body in ${b} hours. What is the effective half-life?`,
        (p * b) / (p + b), [p + b, (p + b) / 2, p - b, b], unit('h'),
        `${p} × ${b} / (${p} + ${b}) = ${p * b} / ${p + b} = ${(p * b) / (p + b)} h. As a check: two processes together must be faster than either of them alone.`, { check: 'effective', p, b });
    },
    choice(T, 'An old bone has been contaminated with fresh plant material. What effect does this have on carbon-14 dating?',
      'The bone appears younger than it is.',
      ['The bone appears older than it is.', 'The result is correct, because the half-life does not change.', 'The result is correct, because plants contain no carbon-14.'],
      'Fresh material brings in new carbon-14. The remaining share looks higher, and a higher share is read as a lower age.'),
    choice(T, 'Two samples contain the same number of nuclei. Substance X has a half-life of 1 day, substance Y of 1 year. Which sample has the higher activity at the beginning?',
      'X, because a larger share of its nuclei decays per second',
      ['Y, because its nuclei remain radioactive for a longer time', 'Both, because they contain the same number of nuclei', 'This cannot be said without knowing the temperature'],
      'For the same number of nuclei, a shorter half-life means more decays per second. Y stays active for longer, but at a lower level.'),
  ],
};

const rate = (vmax, km) => (s) => (vmax * s) / (km + s);
const enzymes = {
  id: 'enzymes', area: 'Natural sciences', title: 'Enzyme Kinetics',
  text: paragraphs(
    'Enzymes are proteins that speed up chemical reactions in living cells. The substance that is converted, the substrate, binds to a certain place on the enzyme, the active site. After the reaction, the product is released and the enzyme can be used again.',
    'If there is little substrate, many active sites are empty, and the reaction rate v increases almost in proportion to the substrate concentration [S]. If there is a lot of substrate, nearly all active sites are occupied. The rate then approaches a maximum, '
      + `${math(sub('v', 'max'))}. The Michaelis–Menten equation describes this behaviour:`,
    formula(`v = ${frac(`${sub('v', 'max')} ⋅ [ S ]`, `${sub('K', 'm')} + [ S ]`)}`),
    `The constant ${math(sub('K', 'm'))} is the substrate concentration at which half of the maximum rate is reached. A small value means that the enzyme works well even with little substrate. The maximum rate is proportional to the amount of enzyme.`,
    `Some substances, called inhibitors, slow the reaction down. A competitive inhibitor resembles the substrate and occupies the active site. It can be displaced by a large amount of substrate, so ${math(sub('v', 'max'))} stays the same while ${math(sub('K', 'm'))} appears larger. A non-competitive inhibitor binds elsewhere and puts part of the enzyme out of action, no matter how much substrate there is: ${math(sub('v', 'max'))} falls and ${math(sub('K', 'm'))} remains unchanged.`,
    plot('Figure 1. The same enzyme without an inhibitor and with two different inhibitors. The upper dotted line marks the maximum rate without an inhibitor.',
      'Three saturation curves. Curves 1 and 2 approach 100, curve 2 more slowly. Curve 3 levels off near 50.', {
        x: { max: 40, label: 'Substrate concentration', ticks: [0, 10, 20, 30, 40] }, y: { max: 108, label: 'Reaction rate', ticks: [0, 50, 100] }, guides: [100, 50],
        lines: [{ name: '1', of: rate(100, 2) }, { name: '2', of: rate(100, 7), dash: '7 4' }, { name: '3', of: rate(50, 2), dash: '2 3' }],
      }),
  ),
  questions: [
    choice(U, `What does the constant ${math(sub('K', 'm'))} describe?`,
      'The substrate concentration at which half of the maximum rate is reached',
      ['Half of the substrate concentration at which the maximum rate is reached', 'The reaction rate at which half of the substrate has been converted', 'The share of the active sites that are occupied at the maximum rate'],
      'This is the definition in the text. It is a concentration, not a rate. The first wrong option is not the same thing, because the rate does not grow in proportion to [S].'),
    (rng) => {
      const [r, vmaxes] = rng.pick([[1, [60, 100, 200]], [3, [60, 100, 200]], [4, [60, 100, 200]], [9, [60, 100, 200]]]);
      const vmax = rng.pick(vmaxes), km = rng.pick([2, 3, 5]), v = (vmax * r) / (1 + r);
      return number(F, `An enzyme has a maximum rate of ${vmax} units and a ${math(sub('K', 'm'))} of ${km} mmol/l. What is the rate at a substrate concentration of ${r * km} mmol/l?`,
        v, [vmax, vmax / (1 + r), vmax / 4, vmax * 0.6], unit('units'),
        `v = ${vmax} × ${r * km} / (${km} + ${r * km}) = ${vmax} × ${r}/${r + 1} = ${v}.`, { check: 'rate', vmax, km, s: r * km });
    },
    choice(G, 'Which curve in Figure 1 shows the reaction with a competitive inhibitor?',
      'Curve 2, because it approaches the same maximum but needs more substrate',
      ['Curve 2, because its maximum rate is lower than that of curve 1', 'Curve 3, because it approaches a lower maximum rate than curve 1', 'Curve 3, because it reaches half of its maximum at the same concentration as curve 1'],
      'With a competitive inhibitor, the maximum stays the same and the constant appears larger. Curve 3 has a lower maximum and the same constant, so it shows the non-competitive inhibitor.'),
    choice(C, 'The substrate concentration is already very high and is doubled again. What happens to the reaction rate?',
      'It hardly changes, because nearly all active sites are already occupied.',
      ['It roughly doubles, because twice as much substrate is available.', 'It falls by half, because the substrate molecules block one another.', 'It rises until all of the substrate is bound to the enzyme.'],
      'The rate is limited by the number of enzyme molecules here, not by the substrate.'),
    choice(C, 'Twice the amount of enzyme is added to the same solution. What changes?',
      `${math(sub('v', 'max'))} doubles and ${math(sub('K', 'm'))} stays the same.`,
      [`${math(sub('v', 'max'))} stays the same and ${math(sub('K', 'm'))} doubles.`, `${math(sub('v', 'max'))} and ${math(sub('K', 'm'))} both double.`, `${math(sub('v', 'max'))} doubles and ${math(sub('K', 'm'))} is halved.`],
      'The maximum rate is proportional to the amount of enzyme. The constant describes how well a single enzyme molecule works with little substrate, and this does not change.'),
    choice(T, 'Methanol is dangerous mainly because an enzyme in the liver turns it into toxic products. The same enzyme also converts ethanol. Why can ethanol be used to treat methanol poisoning?',
      'It occupies the active site, so less methanol is converted at a time.',
      ['It raises the maximum rate, so methanol is broken down sooner.', 'It reacts with the toxic products and makes them harmless.', 'It destroys the enzyme, so no methanol can be converted again.'],
      'Ethanol behaves like a competitive inhibitor here. The methanol is converted more slowly, and the body has time to excrete it.'),
    choice(C, `The substrate concentration is far below ${math(sub('K', 'm'))}. It is then doubled, but remains far below ${math(sub('K', 'm'))}. How does the rate change?`,
      'It roughly doubles.', ['It hardly changes.', 'It roughly quadruples.', 'It rises to half of the maximum rate.'],
      'If [S] is very small, the denominator is almost equal to the constant. The rate is then nearly proportional to [S].'),
    (rng) => {
      const km = rng.pick([2, 4, 8]), steps = [1, 2, 4, 8, 16];
      return number(G, `The maximum rate of an enzyme is 100 units. The following rates were measured. What is ${math(sub('K', 'm'))}?${table('Measured values', ['Concentration in mmol/l', ...steps.map(String)], [['Rate in units', ...steps.map((s) => String(Math.round(rate(100, km)(s))))]])}`,
        km, steps.filter((s) => s !== km), unit('mmol/l'), `Look for half of the maximum rate, 50 units. It is reached at ${km} mmol/l.`, { check: 'km', km });
    },
  ],
};

const genes = {
  id: 'genes', area: 'Natural sciences', title: 'The Hardy–Weinberg Principle',
  text: paragraphs(
    'Many genes exist in different versions, called alleles. Every person carries two alleles of each gene, one from each parent. Suppose that there are two alleles, A and a. The possible genotypes are then AA, Aa and aa. If A is dominant and a is recessive, the trait belonging to a is visible only in people with the genotype aa. People with the genotype Aa are called carriers.',
    'Let p be the frequency of the allele A in a population and q the frequency of a. Since there are only two alleles, p + q = 1. If parents find each other by chance, the alleles are combined at random, and the genotypes have the following frequencies:',
    formula(`${sup('p', '2')} + 2 p q + ${sup('q', '2')} = 1`),
    `Here, ${math(sup('p', '2'))} is the share of AA, ${math('2 p q')} the share of Aa and ${math(sup('q', '2'))} the share of aa.`,
    plot('Figure 1. Genotype frequencies as a function of the allele frequency p', 'Curve 1 rises from 0 to 1, curve 2 is an arch with its peak of 0.5 at p = 0.5, curve 3 falls from 1 to 0.', {
      x: { max: 1, label: 'Allele frequency p', ticks: [0, 0.25, 0.5, 0.75, 1] }, y: { max: 1.02, label: 'Share of the population', ticks: [0, 0.25, 0.5, 0.75, 1] },
      lines: [{ name: '1', of: (p) => p * p, label: [0.87, 0.72] }, { name: '2', of: (p) => 2 * p * (1 - p), dash: '7 4', label: [0.48, 0.56] }, { name: '3', of: (p) => (1 - p) ** 2, dash: '2 3', label: [0.11, 0.84] }],
    }),
    'According to the Hardy–Weinberg principle, these frequencies remain the same from generation to generation as long as certain conditions are met: the population is very large, partners are chosen independently of the genotype, nobody moves in or out, no mutations occur, and all genotypes have the same chances of survival and reproduction. Real populations never meet these conditions completely. The principle is used as a standard of comparison: if the observed frequencies differ from the expected ones, at least one condition has been violated.',
  ),
  questions: [
    (rng) => {
      const q = rng.pick([1, 2, 3, 4]), p = 10 - q;
      return number(F, `In a population in Hardy–Weinberg equilibrium, ${q * q}% of the people show a recessive trait. What share of the population are carriers?`,
        2 * p * q, [p * q, 100 - q * q, p * p, 10 * q], percent,
        `The share of aa is ${(q * q) / 100}, so q = ${q / 10} and p = ${p / 10}. Carriers: 2 × ${p / 10} × ${q / 10} = ${(2 * p * q) / 100}, which is ${2 * p * q}%.`, { check: 'carriers', q });
    },
    (rng) => {
      const [aa, ab, bb] = rng.pick([[50, 20, 30], [60, 20, 20], [10, 60, 30], [30, 60, 10]]), p = aa + ab / 2;
      return number(F, `Among 100 people, ${aa} have the genotype AA, ${ab} have Aa and ${bb} have aa. What is the frequency of the allele A?`,
        p, [aa, aa + ab, 100 - p, ab], percent,
        `The 100 people have 200 alleles. AA contributes 2 × ${aa} and Aa contributes ${ab} times A: ${2 * aa + ab} of 200, which is ${p}%.`, { check: 'allele', aa, ab, bb });
    },
    choice(U, 'Why can a rare recessive allele survive in a population although hardly anyone shows the trait?',
      'Most copies are found in carriers, in whom the trait is not visible.',
      ['Recessive alleles change into dominant alleles after a few generations.', 'Recessive alleles are passed on more often than dominant alleles.', 'Most copies are found in people who have two recessive alleles.'],
      `If q is small, ${math('2 p q')} is much larger than ${math(sup('q', '2'))}. With q = 0.01, for example, there are about 200 carriers for each person with the trait.`),
    choice(U, 'Which event violates a condition of the Hardy–Weinberg principle?',
      'Many people with different allele frequencies move into the region.',
      ['The population grows from one million to two million people.', 'Partners find each other without regard to their genotype.', 'People of all genotypes have the same number of children.'],
      'The principle assumes that nobody moves in or out. The other statements agree with the conditions: a large population that grows is still large.'),
    (rng) => {
      const f = rng.pick([2, 3, 5, 10]);
      return number(C, `In population X, a recessive allele is ${f} times as frequent as in population Y. Both are in equilibrium. How many times as many people per 1,000 show the recessive trait in X?`,
        f * f, [f, 2 * f, f ** 3, f ** 4], (n) => `${plain(n)} times`, `The share of people with the trait is q². If q is ${f} times as large, q² is ${f}² = ${f * f} times as large.`, { check: 'rarer', f });
    },
    choice(T, 'In an isolated valley, there are far fewer Aa genotypes than expected, but more AA and aa. Which explanation fits best?',
      'People often have children with relatives, who tend to have the same genotype.',
      ['The population is so large that chance no longer plays a role.', 'Carriers have better chances of survival than people with other genotypes.', 'Partners are chosen entirely by chance, regardless of their genotype.'],
      'If similar genotypes come together more often than by chance, more children receive two equal alleles. An advantage for carriers would have the opposite effect.'),
    choice(G, 'Which statement about Figure 1 is correct?',
      'Curve 2 shows the carriers, who make up at most half of the population.',
      ['Curve 2 shows the carriers, who are most frequent when p is close to 1.', 'Curve 1 shows the genotype aa, which is most frequent when p is close to 1.', 'Curve 3 shows the genotype AA, which is most frequent when p is close to 0.'],
      'Carriers need one allele of each kind. They are missing if p is 0 or 1, and most frequent at p = 0.5 with 2 × 0.5 × 0.5 = 0.5. Curve 1 is AA and curve 3 is aa.'),
    (rng) => {
      const q = rng.pick([2, 3, 4]), p = 10 - q;
      return number(F, `The frequency of a recessive allele is ${q / 10}. In equilibrium, what share of the population shows the dominant trait?`,
        100 - q * q, [p * p, 10 * p, 2 * p * q], percent,
        `Everyone except the genotype aa shows the dominant trait: 1 − ${q / 10}² = ${(100 - q * q) / 100}, which is ${100 - q * q}%. It is not enough to count only AA.`, { check: 'dominant', q });
    },
  ],
};

const strain = {
  id: 'strain', area: 'Engineering', title: 'Stress and Strain in Materials',
  text: paragraphs(
    'In a tensile test, a rod is pulled apart with an increasing force. To compare rods of different sizes, the force F is divided by the cross-sectional area A, and the elongation ΔL is divided by the original length L:',
    formula(`σ = ${frac('F', 'A')}`), formula(`ε = ${frac('Δ L', 'L')}`),
    'The stress σ is usually given in megapascals (1 MPa = 1 N/mm²). The strain ε has no unit and is often given in percent.',
    'At first, stress and strain are proportional. The ratio E = σ / ε is called the elastic modulus. It describes the stiffness of the material and does not depend on the shape of the rod. In this elastic range, the rod returns to its original length when the force is removed. Beyond the yield strength, the material is also deformed plastically: when the force is removed, only the elastic part of the elongation disappears. Finally, the rod breaks.',
    plot('Figure 1. Stress–strain curves of three materials. A cross marks the fracture.', 'Material A rises steeply and breaks at 2 percent strain and 500 MPa. Material B rises less steeply, bends at about 260 MPa and breaks at 16 percent. Material C rises slowly to 130 MPa and breaks at 18 percent.', {
      x: { max: 20, label: 'Strain in %', ticks: [0, 5, 10, 15, 20] }, y: { max: 560, label: 'Stress in MPa', ticks: [0, 100, 200, 300, 400, 500] },
      lines: [
        { name: 'A', of: [[0, 0], [2, 500]], ends: true },
        { name: 'B', of: [[0, 0], [2, 260], [2.6, 285], [4, 312], [6, 338], [8, 357], [10, 370], [12, 376], [14, 374], [16, 362]], dash: '7 4', ends: true },
        { name: 'C', of: [[0, 0], [10, 90], [14, 115], [18, 130]], dash: '2 3', ends: true },
      ],
    }),
    'Materials that break without noticeable plastic deformation are called brittle, whereas those that can be deformed strongly are called ductile. The area under the curve is a measure of the energy that the material absorbs before it breaks.',
  ),
  questions: [
    (rng) => {
      const f = rng.pick([10, 20, 30]), a = rng.pick([50, 100, 200]), v = (f * 1000) / a;
      return number(F, `A rod with a cross-sectional area of ${a} mm² is pulled with a force of ${f} kN. How large is the stress?`,
        v, [v * 10, v / 10, v * 2, v / 2], unit('MPa'), `${f} kN = ${plain(f * 1000)} N. ${plain(f * 1000)} N / ${a} mm² = ${plain(v)} N/mm² = ${plain(v)} MPa.`, { check: 'stress', f, a });
    },
    (rng) => {
      const e = rng.pick([70, 100, 200]), s = rng.pick([0.1, 0.2]), v = Math.round(e * s * 10);
      return number(F, `A metal has an elastic modulus of ${e} GPa (1 GPa = 1,000 MPa). It is stretched elastically by ${s}%. How large is the stress?`,
        v, [v * 10, v / 10, v * 2, v / 2], unit('MPa'), `σ = E · ε = ${plain(e * 1000)} MPa × ${s / 100} = ${v} MPa.`, { check: 'modulus', e, s });
    },
    (rng) => {
      const s = rng.pick([100, 200]), l = rng.pick([2, 4]), e = rng.pick([100, 200]), v = (s * l) / e;
      return number(F, `A cable is ${l} m long and has an elastic modulus of ${e},000 MPa. By how much does it become longer under a stress of ${s} MPa?`,
        v, [v * 10, v / 10, v * 2, v / 2], unit('mm'), `ε = ${s} / ${e},000 = ${s / e / 1000}. ΔL = ${s / e / 1000} × ${l},000 mm = ${v} mm.`, { check: 'longer', s, l, e });
    },
    choice(G, 'Which material in Figure 1 is brittle?',
      'Material A, because it breaks without a plastic range',
      ['Material A, because it withstands the highest stress', 'Material C, because it breaks at the lowest stress', 'Material C, because it reaches the largest strain'],
      'Brittle means that there is no noticeable plastic deformation before fracture. The line of A is straight up to the fracture. Whether the strength is high or low plays no role.'),
    choice(G, 'Which material in Figure 1 absorbs the most energy before it breaks?',
      'Material B, because the area under its curve is the largest',
      ['Material A, because its curve reaches the highest stress', 'Material C, because its curve extends to the largest strain', 'Material A, because its curve has the steepest slope'],
      'The energy corresponds to the area under the curve. B combines fairly high stress with large strain. A is only a narrow triangle, and C is long but low.'),
    choice(C, 'A rod is replaced by a rod of the same material with twice the diameter. The force stays the same. What happens?',
      'The stress falls to a quarter and the elastic modulus stays the same.',
      ['The stress falls to a half and the elastic modulus stays the same.', 'The stress falls to a quarter and the elastic modulus becomes four times as large.', 'The stress stays the same and the elastic modulus is doubled.'],
      'Twice the diameter means four times the area, so the stress is a quarter. The modulus is a property of the material.'),
    choice(T, 'A ductile rod is stretched beyond its yield strength. Before it breaks, the force is removed. What is the length of the rod now?',
      'Longer than at the start, but shorter than under the force',
      ['The same as at the start', 'The same as under the force', 'Slightly shorter than at the start'],
      'The elastic part of the elongation disappears, while the plastic part remains.'),
    choice(T, 'The front of a car is meant to protect the passengers in a collision by deforming. Which material property is needed most?',
      'A large area under the stress–strain curve',
      ['A steep slope at the beginning of the curve', 'A straight curve up to the point of fracture', 'An elastic range that is as long as possible'],
      'The front has to absorb energy. If the deformation were elastic, the energy would be given back and the car would bounce off.'),
  ],
};

const layers = [['Inside', 20], ['Layer 1', 18], ['Layer 2', 3], ['Layer 3', 0]];
const wallFigure = (() => {
  const y = (t) => 190 - t * 7.5, xs = [90, 170, 250, 330];
  const body = [
    '<path d="M50 20V190H375" class="axis"/>',
    ...[0, 5, 10, 15, 20].map((t) => `<path d="M50 ${y(t)}h-4" class="axis"/><text x="43" y="${y(t) + 4}" text-anchor="end">${t}</text>`),
    ...xs.map((x) => `<path d="M${x} 20V190" class="axis"/>`),
    `<path d="M50 ${y(20)}H90${layers.slice(1).map(([, t], i) => `L${xs[i + 1]} ${y(t)}`).join('')}H375" class="line"/>`,
    ...['Layer 1', 'Layer 2', 'Layer 3'].map((n, i) => `<text x="${130 + i * 80}" y="208" text-anchor="middle">${n}</text>`),
    '<text x="68" y="208" text-anchor="middle">Inside</text><text x="355" y="208" text-anchor="middle">Outside</text>',
    '<text transform="translate(14 105) rotate(-90)" text-anchor="middle">Temperature in °C</text>',
  ];
  return drawing('Figure 1. Temperature inside a wall with three layers of equal thickness',
    'The temperature is 20 degrees inside. It falls to 18 degrees across layer 1, to 3 degrees across layer 2 and to 0 degrees across layer 3.', 390, 215, body.join(''));
})();

const heat = {
  id: 'heat', area: 'Engineering', title: 'Heat Flow through Walls',
  text: paragraphs(
    'Heat flows through a wall from the warm side to the cold side. How much flows depends on the material and the thickness. The thermal conductivity λ describes how well a material conducts heat. Metals have high values, whereas insulating materials such as foam have very low ones. A layer with the thickness d has the thermal resistance',
    formula(`R = ${frac('d', 'λ')}`),
    'If a wall consists of several layers, their resistances are added. The heat flow P (in watts) through a wall with the area A and the temperature difference ΔT is then',
    formula(`P = ${frac('A ⋅ Δ T', `${sub('R', 'total')}`)}`),
    'In this text, R is given in m²K/W. Its reciprocal, 1/R, is known as the U-value and is often used to compare building components: the lower the U-value, the better the insulation.',
    'If the temperatures inside and outside stay constant for a long time, a steady state is reached. No layer becomes warmer or colder any more, so the same heat flows through every layer. The total temperature difference is divided among the layers in proportion to their resistances. A layer with a high resistance has a large temperature drop.',
    wallFigure,
  ),
  questions: [
    (rng) => {
      const v = rng.pick([1, 2, 3, 5]);
      return number(F, `An insulating material has a thermal conductivity of 0.04 W/(m·K). What is the thermal resistance of a layer that is ${v * 4} cm thick?`,
        v, [v * 10, v / 10, v * 2, v * 100], unit('m²K/W'), `Convert the thickness first: ${v * 4} cm = ${(v * 4) / 100} m. R = ${(v * 4) / 100} / 0.04 = ${v}.`, { check: 'resistance', cm: v * 4 });
    },
    (rng) => {
      const [a, dt, r] = rng.pick([[20, 30, 3], [10, 20, 4], [50, 20, 5], [12, 25, 3], [40, 30, 4]]), v = (a * dt) / r;
      return number(F, `A wall has an area of ${a} m² and a total resistance of ${r} m²K/W. It is ${dt} °C warmer inside than outside. How large is the heat flow?`,
        v, [a * dt, v * 2, v / 2, a * r], unit('W'), `${a} × ${dt} / ${r} = ${plain(a * dt)} / ${r} = ${v} W.`, { check: 'flow', a, dt, r });
    },
    choice(G, 'All three layers in Figure 1 have the same thickness. Which layer has the lowest thermal conductivity?',
      'Layer 2, because the temperature falls the most there',
      ['Layer 1, because it is the warmest', 'Layer 3, because it is the coldest', 'All three, because the same heat flows through each of them'],
      'A large temperature drop means a high resistance. With equal thickness, a high resistance means a low conductivity.'),
    choice(C, 'A wall consists of bricks with R = 1 and insulation with R = 2. The thickness of the insulation is doubled. How does the heat flow change?',
      'It falls, but by less than half.', ['It falls to exactly half.', 'It falls to a quarter.', 'It stays the same, because the bricks do not change.'],
      'The total resistance rises from 1 + 2 = 3 to 1 + 4 = 5. The heat flow falls to 3/5, which is 60%.'),
    choice(U, 'What is true for every layer of a wall in the steady state?',
      'The same heat flows through it as through the other layers.',
      ['The same temperature difference exists across it as across the other layers.', 'It has the same thermal resistance as the other layers.', 'It slowly takes up heat until it is as warm as the room.'],
      'If more heat flowed into a layer than out of it, the layer would become warmer, and this would not be a steady state.'),
    choice(T, 'A metal railing and a wooden handrail have both been in a room at 20 °C for hours. Why does the metal feel colder?',
      'It conducts heat away from the hand more quickly.',
      ['It has a lower temperature than the wood.', 'It has a higher thermal resistance than the wood.', 'It gives off cold, whereas wood gives off heat.'],
      'Both have the same temperature. The hand feels how quickly it loses heat, and this depends on the conductivity.'),
    choice(T, 'A foam panel is covered with a thin sheet of copper. How does this affect the heat flow through the panel?',
      'Hardly at all, because the sheet adds almost no resistance',
      ['It rises strongly, because copper conducts heat very well', 'It falls strongly, because an additional layer has been added', 'It falls to half, because the panel now has two layers'],
      'Resistances are added. The copper layer is thin and has a high conductivity, so its resistance d/λ is tiny. The foam still determines the result.'),
    (rng) => {
      const [r1, r2, dt] = rng.pick([[1, 3, 20], [1, 4, 30], [2, 3, 25], [1, 2, 24]]), v = (dt * r2) / (r1 + r2);
      return number(F, `Two layers have the resistances ${r1} and ${r2} m²K/W. The temperature difference across both layers together is ${dt} °C. How large is the temperature difference across the second layer?`,
        v, [dt - v, dt / 2, dt, v - 2], unit('°C'), `The second layer has ${r2} of the ${r1 + r2} parts of the total resistance: ${dt} × ${r2}/${r1 + r2} = ${v} °C.`, { check: 'drop', r1, r2, dt });
    },
  ],
};

const box = (x, y, name) => `<rect x="${x}" y="${y}" width="64" height="40" fill="#fff" class="axis"/><text x="${x + 32}" y="${y + 25}" text-anchor="middle" class="name">${name}</text>`;
const system = drawing('Figure 1. Block diagram of a system with three components',
  'Component A is followed by a parallel arrangement of the components B and C.', 380, 150,
  `<path d="M10 75H60M124 75H180M180 35V115M180 35H220M180 115H220M284 35H324M284 115H324M324 35V115M324 75H370" class="line"/>${box(60, 55, 'A')}${box(220, 15, 'B')}${box(220, 95, 'C')}`);

const reliability = {
  id: 'reliability', area: 'Engineering', title: 'Reliability of Technical Systems',
  text: paragraphs(
    'The reliability of a component is the probability that it works without failure during a certain period. For a whole system, it is important how the components depend on each other. This is shown in a block diagram: the system works as long as there is at least one path from the left to the right that consists only of working components.',
    'In a series arrangement, all components have to work. If failures are independent of each other, the reliabilities are multiplied:',
    formula(`R = ${sub('R', '1')} ⋅ ${sub('R', '2')}`),
    'In a parallel arrangement, one working component is enough. The system fails only if all components fail, so the failure probabilities are multiplied:',
    formula(`R = 1 − ( 1 − ${sub('R', '1')} ) ⋅ ( 1 − ${sub('R', '2')} )`),
    'Adding components in parallel in order to make a system safer is called redundancy.',
    system,
    'The block diagram describes the logic of the system and not its physical layout. Two components that are mounted one behind the other can be parallel in the diagram, and the other way round. It must also be noted that the formulas are valid only for independent failures. If a single event can put several components out of action at once, this is called a common cause failure, and redundancy helps much less than calculated.',
  ),
  questions: [
    (rng) => {
      const [a, b] = rng.pick([[90, 80], [90, 90], [80, 70], [90, 70], [95, 80]]), v = (a * b) / 100;
      return number(F, `A system works only if both of its components work. Their reliabilities are ${a}% and ${b}%. What is the reliability of the system?`,
        v, [Math.min(a, b), (a + b) / 2, 100 - ((100 - a) * (100 - b)) / 100, a + b - 100], percent, `Series arrangement: ${a / 100} × ${b / 100} = ${v / 100}, which is ${plain(v)}%.`, { check: 'series', a, b });
    },
    (rng) => {
      const [a, b] = rng.pick([[80, 90], [80, 80], [70, 90], [90, 90], [60, 80], [50, 80]]), v = 100 - ((100 - a) * (100 - b)) / 100;
      return number(F, `Two independent pumps have reliabilities of ${a}% and ${b}%. One working pump is enough. What is the reliability of the system?`,
        v, [Math.max(a, b), (a * b) / 100, (a + b) / 2, 100], percent,
        `Both fail with a probability of ${(100 - a) / 100} × ${(100 - b) / 100} = ${plain((100 - v))}%. So the system works in ${plain(v)}% of cases.`, { check: 'parallel', a, b });
    },
    (rng) => {
      const [a, b] = rng.pick([[90, 80], [90, 90], [80, 90], [90, 50], [80, 50]]), pair = 100 - ((100 - b) ** 2) / 100, v = (a * pair) / 100;
      return number(G, `In the system in Figure 1, A has a reliability of ${a}%, and B and C have ${b}% each. What is the reliability of the system?`,
        v, [(a * b * b) / 10000, pair, a, (a * b) / 100], percent,
        `First the parallel part: 1 − ${(100 - b) / 100}² = ${pair}%. Then in series with A: ${a / 100} × ${pair / 100} = ${plain(v)}%.`, { check: 'bridge', a, b });
    },
    choice(U, 'Another component is added in series to a system. It is very reliable, but not perfect. What happens to the reliability of the system?',
      'It falls slightly.', ['It rises slightly.', 'It stays the same.', 'It becomes equal to that of the weakest component.'],
      'The reliability is multiplied by a number below 1, so it must become smaller. In a series arrangement, each additional component is another possible cause of failure.'),
    choice(C, 'All three components in Figure 1 have a reliability of 80%. One of them can be replaced by a component with 95%. Which choice improves the system the most?',
      'A, because no other component can replace it if it fails',
      ['B, because it is part of the parallel arrangement', 'B or C, because two components are more important than one', 'It makes no difference, because all three have the same reliability'],
      'The parallel part already reaches 96%. A limits the system: with 80%, it gives 76.8%. Improving A leads to about 91%, improving B only to about 79%.'),
    choice(T, 'A hospital has two emergency generators, one of which would be enough. Both get their fuel from the same tank. Why is the reliability lower than calculated for a parallel arrangement?',
      'An empty tank makes both generators fail at the same time.',
      ['Two generators use more fuel than one, which wears them out.', 'Generators with one tank have to be multiplied like a series arrangement.', 'The formula for parallel arrangements is valid only for three or more components.'],
      'This is a common cause failure: the failures are not independent. In the block diagram, the tank would be a further block in series with the two generators.'),
    (rng) => {
      const [r, target, n] = rng.pick([[90, 99.9, 3], [90, 99.99, 4], [80, 99, 3], [50, 90, 4], [50, 99, 7]]);
      return number(F, `A component has a reliability of ${r}%. How many of them have to be used in parallel at least so that the system reaches ${target}%?`,
        n, [n - 1, n + 1, n + 2, n * 3], (v) => String(v),
        `All components fail with a probability of ${(100 - r) / 100} to the power of n. For n = ${n} this is ${+(((100 - r) / 100) ** n).toFixed(6)}, which is small enough. For n = ${n - 1} it is ${+(((100 - r) / 100) ** (n - 1)).toFixed(6)}, which is too much.`, { check: 'copies', r, target });
    },
    choice(T, 'Two valves are mounted one behind the other in a gas pipe. In an emergency, the gas must be stopped. How are the valves arranged in the block diagram for this task?',
      'In parallel, because it is enough if one valve closes',
      ['In parallel, because the gas can choose between two ways', 'In series, because the gas flows through one after the other', 'In series, because both valves have to close at the same time'],
      'What counts is the logic of the task. One closed valve stops the gas, so the system fails only if both valves fail to close.'),
  ],
};

export default [decay, enzymes, genes, strain, heat, reliability];
