// Mathematics and computing.
import {
  UNDERSTAND as U, FORMULA as F, FIGURE as G, CHANGE as C, TRANSFER as T,
  choice, number, plain, percent, unit, frac, sub, sup, matrix2, math, formula, paragraphs, table, drawing, plot,
} from './markup.js';

const vector = (x, y) => `(${plain(x)}, ${plain(y)})`;

const screening = {
  id: 'screening', area: 'Mathematics', title: 'Screening Tests and Conditional Probability',
  text: paragraphs(
    'A medical test can be wrong in two ways. It can miss a disease that is present (a false negative), or it can report a disease that is not there (a false positive). Two numbers describe how good a test is. The sensitivity is the probability that a person who has the disease tests positive. The specificity is the probability that a person who does not have the disease tests negative.',
    'Neither number answers the question that matters to a patient with a positive result: how likely is it that I have the disease? This probability is called the positive predictive value (PPV):',
    formula(`PPV = ${frac('true positives', 'true positives + false positives')}`),
    'The PPV also depends on the prevalence, which is the share of people in the tested group who have the disease. The easiest way to see this is to imagine a group of a certain size and to count. Table 1 does this for 1,000 people, a prevalence of 2%, a sensitivity of 90% and a specificity of 95%.',
    table('Table 1. Expected results for 1,000 tested people', ['', 'Test positive', 'Test negative', 'Total'],
      [['Disease', '18', '2', '20'], ['No disease', '49', '931', '980'], ['Total', '67', '933', '1,000']]),
    'Although the test is right in most cases, the healthy group is so large that even a small error rate produces many false positives.',
  ),
  questions: [
    choice(U, 'What does a sensitivity of 90% mean?',
      'Of 100 people who have the disease, about 90 test positive.',
      ['Of 100 people who test positive, about 90 have the disease.', 'Of 100 people who are tested, about 90 get a correct result.', 'Of 100 people who do not have the disease, about 90 test negative.'],
      'Sensitivity looks only at people who have the disease and asks how many of them test positive. The first wrong idea to avoid is turning the condition around: that would be the PPV.'),
    choice(G, 'According to Table 1, roughly what share of the people with a positive result do not have the disease?',
      '73%', ['5%', '27%', '95%'],
      '67 people test positive and 49 of them are healthy. 49 out of 67 is a little under three quarters, so 73%.'),
    (rng) => {
      const prevalence = rng.pick([10, 20, 40]), sens = rng.pick([80, 90]), spec = rng.pick([90, 95]);
      const sick = prevalence * 10, tp = (sick * sens) / 100, fp = ((1000 - sick) * (100 - spec)) / 100;
      return number(F, `1,000 people are tested. The prevalence is ${prevalence}%, the sensitivity ${sens}% and the specificity ${spec}%. How many positive results should be expected in total?`,
        tp + fp, [tp, fp, sick, sick + fp, tp + 1000 - sick], plain,
        `${sick} people have the disease, and ${sens}% of them test positive: ${tp}. ${1000 - sick} are healthy, and ${100 - spec}% of them test positive by mistake: ${fp}. Together ${tp + fp}.`,
        { check: 'positives', prevalence, sens, spec });
    },
    (rng) => {
      const [prevalence, sens, spec, ppv] = rng.pick([[10, 90, 90, 50], [20, 80, 95, 80], [25, 90, 90, 75], [20, 80, 80, 50], [50, 80, 80, 80]]);
      const tp = prevalence * sens / 10, fp = (100 - prevalence) * (100 - spec) / 10;
      return number(F, `In a group, ${prevalence}% of the people have a disease. The test has a sensitivity of ${sens}% and a specificity of ${spec}%. How likely is it that a person with a positive result has the disease?`,
        ppv, [sens, spec, prevalence, 100 - ppv, sens - prevalence], percent,
        `Count for 1,000 people: ${tp} true positives and ${fp} false positives. The PPV is ${tp} out of ${tp + fp}, which is ${ppv}%.`,
        { check: 'ppv', prevalence, sens, spec });
    },
    choice(C, 'The same test is now used in a group in which the disease is much rarer. What happens?',
      'The PPV falls, while the sensitivity stays the same.',
      ['The PPV rises, because there are fewer sick people to miss.', 'The PPV and the sensitivity both fall.', 'Nothing changes, because both values are properties of the test.'],
      'Sensitivity is defined only for people with the disease, so prevalence does not touch it. With fewer sick people there are fewer true positives, but still many false positives, so the PPV falls.'),
    choice(C, 'A clinic wants to reduce the number of false positives in the same group of patients. Which change does this directly?',
      'A test with a higher specificity',
      ['A test with a higher sensitivity', 'A larger number of tested patients', 'A second reading of all negative results'],
      'False positives come from healthy people. The share of healthy people who test positive is 100% minus the specificity.'),
    choice(T, 'A spam filter marks 99% of all spam messages, and it also marks 1% of all normal messages. An email account receives almost no spam. What follows?',
      'A marked message may well be a normal message.',
      ['A marked message is spam with a probability of 99%.', 'About 1% of the marked messages are normal messages.', 'Most of the spam that arrives is not marked.'],
      'Spam takes the place of the disease. When it is very rare, the few marked spam messages can be outnumbered by marked normal ones, just like the false positives in Table 1.'),
    choice(T, 'Everyone is tested twice with two independent tests. A person counts as positive only if both tests are positive. How does this rule compare with using just one of the tests?',
      'Its specificity is higher and its sensitivity is lower.',
      ['Its specificity and its sensitivity are both higher.', 'Its specificity is lower and its sensitivity is higher.', 'Its specificity and its sensitivity are both lower.'],
      'A healthy person must now be misjudged twice, which is rarer: specificity rises. A sick person must be recognised twice, which is also rarer: sensitivity falls.'),
  ],
};

const growth = {
  id: 'growth', area: 'Computing', title: 'Running Time of Algorithms',
  text: paragraphs(
    'The running time of a program depends on the computer it runs on. To compare algorithms independently of the hardware, one counts the number of basic steps as a function of the input size n. What matters most is how this number grows when n becomes large.',
    'Suppose an item has to be found in a list of n entries. Linear search looks at one entry after the other and needs up to n comparisons. Binary search is much faster, but it requires a sorted list. It compares the item with the entry in the middle. If the item is smaller, only the left half can contain it, otherwise only the right half. Each comparison therefore halves the part of the list that is still in question, which leads to about '
      + `${math(`${sub('log', '2')} n`)} comparisons. Good sorting methods need about ${math(`n ⋅ ${sub('log', '2')} n`)} steps.`,
    `Some tasks require comparing every entry with every other entry. There are ${math(`${frac('n (n − 1)', '2')}`)} different pairs, so the number of steps grows with the square of n.`,
    table('Table 1. Number of steps for different kinds of growth', ['n', 'log₂ n', 'n · log₂ n', 'n²'],
      [['8', '3', '24', '64'], ['64', '6', '384', '4,096'], ['1,024', '10', '10,240', '1,048,576']]),
    'Constant factors are often ignored in such comparisons, since they do not change the kind of growth. For small inputs, however, they can decide which algorithm is faster.',
  ),
  questions: [
    choice(U, 'Why does binary search require a sorted list?',
      'One comparison has to show which half cannot contain the item.',
      ['The item being searched for has to be in the middle of the list.', 'Sorted lists take up less memory than unsorted lists do.', 'Only a sorted list can be divided into two halves of equal size.'],
      'Any list can be cut in half. Only in a sorted list does the middle entry tell you that everything on one side is too small or too large.'),
    (rng) => {
      const k = rng.pick([5, 7, 8, 9, 11, 12]), n = 2 ** k;
      return number(F, `A sorted list has ${plain(n)} entries. How many times does it have to be halved until a single entry is left?`,
        k, [k - 2, k + 3, 2 * k, n / 2], plain,
        `Count the doublings from 1 up to ${plain(n)}: 2 to the power of ${k} is ${plain(n)}, so ${k} halvings are needed.`, { check: 'halvings', n });
    },
    (rng) => {
      const n = rng.pick([10, 12, 20, 30, 40]);
      return number(F, `A program compares each of ${n} files with every other file exactly once. How many comparisons does it make?`,
        (n * (n - 1)) / 2, [n * (n - 1), (n * n) / 2, n * n, n - 1], plain,
        `Each of the ${n} files has ${n - 1} partners, which gives ${plain(n * (n - 1))}. Every pair was counted twice, so divide by 2: ${plain((n * (n - 1)) / 2)}.`, { check: 'pairs', n });
    },
    (rng) => {
      const t = rng.pick([2, 3, 5]), f = rng.pick([3, 4, 5, 10]);
      return number(C, `The running time of a program grows with the square of the input size. For a certain input it takes ${t} seconds. How long does it take for an input that is ${f} times as large?`,
        t * f * f, [t * f, 2 * t * f, t + f * f, t * f ** 3], unit('s'),
        `${f} times the input means ${f}² = ${f * f} times the running time: ${f * f} × ${t} s = ${t * f * f} s.`, { check: 'square', t, f });
    },
    choice(C, 'The length of a sorted list doubles. How does the largest number of comparisons needed by binary search change?',
      'It increases by about one.', ['It doubles.', 'It increases by about half.', 'It stays exactly the same.'],
      'The first comparison already halves the doubled list back to its old length. So only one extra comparison is needed.'),
    (rng) => {
      const c = rng.pick([50, 100, 200]);
      return choice(T, `Algorithm X needs ${c} · n steps, algorithm Y needs n² steps. When is Y the faster one?`,
        `Only for n below ${c}`,
        [`Only for n above ${c}`, 'For every n, because Y has no constant factor', 'For no n, because quadratic growth is always slower'],
        `Y is faster when n² is smaller than ${c} · n, which means n is smaller than ${c}. This is the case mentioned in the last paragraph: for small inputs, the constant factor decides.`, { check: 'crossover', c });
    },
    choice(T, 'An unsorted list with one million entries is searched only once. Which procedure is best?',
      'Linear search, because sorting would take longer than one pass through the list',
      ['Binary search without sorting, because about 20 comparisons are enough', 'Sorting followed by binary search, because the two together need fewer than n steps', 'Comparing all pairs of entries, because the list has not been sorted yet'],
      'Sorting costs about n · log₂ n steps, roughly 20 million here. Looking at every entry once costs at most one million. Sorting pays off only when the list is searched many times.'),
    choice(G, 'From the first to the last row of Table 1, n becomes 128 times as large. Which column grows by a factor of about 430?',
      'n · log₂ n', ['log₂ n', 'n²', 'None of the columns'],
      '10,240 divided by 24 is about 427. For comparison, log₂ n only grows from 3 to 10, and n² grows by 128² = 16,384.'),
  ],
};

const maps = {
  id: 'maps', area: 'Mathematics', title: 'Linear Maps of the Plane',
  text: paragraphs(
    'A 2 × 2 matrix describes a linear map of the plane. It sends every point (x, y) to a new point, called its image:',
    formula(`${matrix2('a', 'b', 'c', 'd')} : ( x , y ) → ( a x + b y , c x + d y )`),
    'The columns of the matrix have a simple meaning. The first column (a, c) is the image of the point (1, 0), and the second column (b, d) is the image of the point (0, 1). The origin always stays where it is.',
    'An important number is the determinant:',
    formula('det = a d − b c'),
    'Its absolute value is the factor by which the map changes areas. If the determinant is negative, the map also reverses the orientation, as a mirror does. If it is zero, the whole plane is pressed onto a line or a point, and the map cannot be undone.',
    table('Table 1. Some linear maps', ['Map', 'Matrix', 'Determinant'], [
      ['Rotation by 90° (counter-clockwise)', math(matrix2('0', '−1', '1', '0')), '1'],
      ['Reflection in the x-axis', math(matrix2('1', '0', '0', '−1')), '−1'],
      ['Scaling by the factor k', math(matrix2('k', '0', '0', 'k')), math(sup('k', '2'))],
      ['Shear', math(matrix2('1', 's', '0', '1')), '1'],
    ]),
    'Maps can be carried out one after the other. The determinant of the combined map is the product of the individual determinants. The order usually matters: rotating first and then reflecting does not give the same result as reflecting first and then rotating.',
  ),
  questions: [
    (rng) => {
      for (;;) {
        const [a, b, c, d] = [rng.int(1, 4), rng.int(-2, 3), rng.int(-2, 3), rng.int(1, 4)], x = rng.int(1, 4), y = rng.int(1, 4);
        const all = [[a * x + b * y, c * x + d * y], [a * x + c * y, b * x + d * y], [a * x, d * y], [c * x + d * y, a * x + b * y]].map((v) => vector(...v));
        if (new Set(all).size < 4 || !b || !c) continue;
        return choice(F, `What is the image of the point ${vector(x, y)} under the map ${math(matrix2(...[a, b, c, d].map(plain)))}?`,
          all[0], all.slice(1),
          `Multiply row by row: ${plain(a)} · ${x} + ${b < 0 ? `(${plain(b)})` : b} · ${y} = ${plain(a * x + b * y)} and ${plain(c)} · ${x} + ${d} · ${y} = ${plain(c * x + d * y)}.`,
          { check: 'image', m: [a, b, c, d], x, y, right: all[0] });
      }
    },
    (rng) => {
      const [a, b, c, d] = rng.pick([[1, 3, 2, 2], [2, 3, 4, 1], [3, 1, 2, 4], [1, 2, 3, 1], [4, 1, 2, 2]]), s = rng.pick([2, 3, 5]);
      const det = a * d - b * c;
      return number(F, `A triangle has an area of ${s}. What is the area of its image under the map ${math(matrix2(a, b, c, d))}?`,
        s * Math.abs(det), [s * (a * d + b * c), s + Math.abs(det), Math.abs(det), s * det * det], plain,
        `The determinant is ${a} · ${d} − ${b} · ${c} = ${plain(det)}. Areas change by its absolute value: ${s} × ${Math.abs(det)} = ${s * Math.abs(det)}.${det < 0 ? ' The minus sign only says that the orientation is reversed.' : ''}`,
        { check: 'area', m: [a, b, c, d], s });
    },
    choice(U, 'What can be read directly from the first column of the matrix?',
      'The image of the point (1, 0)', ['The image of the point (0, 1)', 'The factor by which areas change', 'The angle by which the plane is rotated'],
      'Put x = 1 and y = 0 into the rule: the result is (a, c), the first column.'),
    choice(U, 'The determinant of a map is 0. Which statement is correct?',
      'Different points can have the same image.', ['Every point stays where it is.', 'The orientation is reversed, but areas stay the same.', 'Carrying out the map twice undoes it.'],
      'The whole plane is pressed onto a line or a point, so many points must land in the same place. That is also why the map cannot be undone.'),
    choice(T, 'After a linear map, a text drawn in the plane appears in mirror writing. What is certain about the determinant?',
      'It is negative.', ['It is zero.', 'It is exactly −1.', 'It is greater than 1.'],
      'Mirror writing means that the orientation is reversed, so the determinant is negative. It is −1 only if areas also stay the same, which is not stated.'),
    (rng) => {
      const k = rng.pick([2, 3, 4, 5]);
      return number(C, `All four entries of a matrix are multiplied by ${k}. By which factor does the determinant change?`,
        k * k, [k, k + 1, k ** 3, k ** 4], plain,
        `Both products a · d and b · c contain two entries, so each becomes ${k} · ${k} = ${k * k} times as large. This matches the scaling map in Table 1.`, { check: 'entries', k });
    },
    (rng) => {
      const x = rng.int(1, 5), y = rng.pick([1, 2, 3, 4, 5].filter((v) => v !== x));
      return choice(F, `The point ${vector(x, y)} is first rotated by 90° counter-clockwise and then reflected in the x-axis. Where does it end up?`,
        vector(-y, -x), [vector(y, x), vector(-y, x), vector(x, -y)],
        `The rotation gives ${vector(-y, x)}. The reflection changes the sign of the second coordinate: ${vector(-y, -x)}. The other order would give ${vector(y, x)}.`,
        { check: 'order', x, y, right: vector(-y, -x) });
    },
    (rng) => {
      const d = rng.pick([2, 4, 5]);
      return choice(T, `A map has the determinant ${d}. Which determinant does the map have that undoes it?`,
        `1/${d}`, [`−${d}`, `−1/${d}`, `${d}`],
        `Carrying out both maps changes nothing, so the combined determinant is 1. The two determinants are multiplied, so the second one is 1/${d}.`);
    },
  ],
};

const CODE = ['00000', '00111', '11100', '11011'];
const codes = {
  id: 'codes', area: 'Computing', title: 'Error-Detecting and Error-Correcting Codes',
  text: paragraphs(
    'When data are transmitted, individual bits can be flipped: a 0 arrives as a 1 or the other way round. Codes add extra bits so that the receiver can notice such errors or even repair them.',
    'The basic idea is distance. The Hamming distance between two words of the same length is the number of positions in which they differ. For example, 1010 and 1001 have the distance 2. The minimum distance d of a code is the smallest distance between any two of its codewords. The larger it is, the more errors are needed to turn one codeword into another.',
    'A code with the minimum distance d can reliably detect up to d − 1 errors in a word. If the receiver replaces a faulty word with the nearest codeword, up to '
      + `${math(frac('d − 1', '2'))} errors (rounded down) can be corrected.`,
    'A simple method is the parity bit. One bit is added so that the total number of ones is even. If a word arrives with an odd number of ones, something must have gone wrong. Another method is repetition, in which every bit is sent several times.',
    table('Table 1. Two codes with words of three bits', ['', 'Codewords', 'Minimum distance', 'Code rate'],
      [['Code P (parity)', '000, 011, 101, 110', '2', '2/3'], ['Code R (repetition)', '000, 111', '3', '1/3']]),
    'Protection has its price. The code rate is the share of the transmitted bits that carry information. The lower the rate, the more bits have to be sent for the same message.',
  ),
  questions: [
    (rng) => {
      const distance = rng.int(2, 5), first = Array.from({ length: 7 }, () => rng.int(0, 1));
      const flips = rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, distance);
      const second = first.map((b, i) => (flips.includes(i) ? 1 - b : b));
      return number(F, `What is the Hamming distance between ${first.join('')} and ${second.join('')}?`,
        distance, [7 - distance, distance + 1, distance - 1, distance + 2], plain,
        `Compare position by position. The words differ in position${distance > 1 ? 's' : ''} ${flips.map((i) => i + 1).sort().join(', ')}.`,
        { check: 'distance', a: first.join(''), b: second.join('') });
    },
    (rng) => {
      const words = new Set();
      while (words.size < 4) {
        const bits = Array.from({ length: 7 }, () => rng.int(0, 1));
        const ones = bits.reduce((s, b) => s + b, 0);
        if (ones < 2) continue;
        // The first word gets a wrong parity bit, the others a correct one.
        words.add([...bits, (ones + (words.size ? 0 : 1)) % 2].join(''));
      }
      const [bad, ...good] = [...words];
      return choice(F, 'Words of 8 bits are sent with a parity bit as described in the text. Which received word certainly contains an error?',
        bad, good, `Count the ones. ${bad} has ${[...bad].filter((b) => b === '1').length} ones, which is odd. The other three have an even number.`, { check: 'parity', bad, good });
    },
    (rng) => {
      const d = rng.pick([5, 6, 7, 8, 9]), v = Math.floor((d - 1) / 2);
      return number(F, `A code has a minimum distance of ${d}. How many errors in a word can always be corrected?`,
        v, [d - 1, d, v + 1], plain, `(${d} − 1) / 2 = ${(d - 1) / 2}${d % 2 ? '' : `, rounded down to ${v}`}. The number ${d - 1} would be the number of errors that can be detected.`, { check: 'correct', d });
    },
    (rng) => {
      const word = rng.pick(CODE), i = rng.int(0, 4);
      const got = [...word].map((b, n) => (n === i ? String(1 - b) : b)).join('');
      return choice(F, `A code consists of the words ${CODE.join(', ')}. The word ${got} is received. Which codeword does the receiver choose?`,
        word, CODE.filter((w) => w !== word), `${word} differs from ${got} only in position ${i + 1}. All other codewords differ in at least two positions.`, { check: 'nearest', got, word });
    },
    choice(U, 'Why can an error not be corrected with a single parity bit?',
      'The bit shows that something is wrong, but not where.',
      ['The bit can itself be flipped during transmission.', 'The bit only reacts when a 0 has become a 1.', 'The bit is checked by the sender, not by the receiver.'],
      'A single flipped bit in any position makes the number of ones odd. The result looks the same for all positions, so the faulty one cannot be identified.'),
    choice(T, 'Exactly two bits of a word protected by one parity bit are flipped. What happens at the receiver?',
      'The error is not noticed.',
      ['The error is noticed, but it cannot be located.', 'The error is noticed and corrected.', 'The error is noticed only if the two bits are next to each other.'],
      'Two flips change the number of ones by 2, 0 or −2. It stays even, so the word looks fine. This fits d = 2: only d − 1 = 1 error is reliably detected.'),
    choice(G, 'Which comparison of the two codes in Table 1 is correct?',
      'Code R can correct one error, but it sends more bits per information bit.',
      ['Code P can correct one error, and it sends fewer bits per information bit.', 'Both codes can detect two errors, but only code R can correct one.', 'Code R has the higher rate, because it has fewer codewords.'],
      'Code R has d = 3: it detects two errors and corrects one. Its rate is 1/3, so three bits are sent for each information bit. Code P has d = 2 and detects only one error.'),
    choice(C, 'In a repetition code, every bit is sent five times instead of three times. What changes?',
      'Two errors instead of one can be corrected, and the rate falls to 1/5.',
      ['Four errors instead of two can be corrected, and the rate falls to 1/5.', 'Two errors instead of one can be corrected, and the rate stays at 1/3.', 'One error can still be corrected, and the rate falls to 1/5.'],
      'The codewords 00000 and 11111 have the distance 5. (5 − 1) / 2 = 2 errors can be corrected. Four is the number that can be detected.'),
    choice(T, 'In which situation is it most useful that errors can be corrected and not just detected?',
      'A space probe sends images that take an hour to arrive.',
      ['Two computers on one desk exchange files by cable.', 'A server can ask at once for a message to be sent again.', 'A program can read a file again from the local disk.'],
      'If errors are only detected, the data must be sent again. This is cheap in the other three cases, but takes hours for the probe.'),
  ],
};

const bell = (mean, sd, height) => (x) => height * Math.exp(-((x - mean) ** 2) / (2 * sd * sd));
const spread = {
  id: 'spread', area: 'Mathematics', title: 'Describing Data: Centre and Spread',
  text: paragraphs(
    'A data set is often summarised by two numbers, one for its centre and one for its spread. The mean is the sum of all values divided by their number. The median is the value in the middle once the data have been sorted: half of the values lie below it and half above it. The median reacts only to the order of the values, whereas the mean takes the size of every single value into account. In a symmetrical distribution, the two are equal.',
    'The standard deviation σ describes how far the values typically lie from the mean μ. It is 0 or positive. To judge an individual value x, one can state how many standard deviations it lies above or below the mean:',
    formula(`z = ${frac('x − μ', 'σ')}`),
    'Many measured quantities roughly follow a normal distribution, the well-known bell curve. In this case, about 68% of the values lie within one standard deviation of the mean and about 95% within two standard deviations. The curve is symmetrical, so the remaining values are divided equally between the two ends.',
    plot('Figure 1. Two normal distributions', 'Two bell curves with the same centre. Curve A is narrow and high, curve B is wide and low.', {
      x: { max: 100, label: 'Value', ticks: [0, 25, 50, 75, 100] }, y: { max: 1.05, label: 'Frequency' },
      lines: [{ name: 'A', of: bell(50, 8, 1), label: [55, 0.95] }, { name: 'B', of: bell(50, 18, 0.45), dash: '6 4', label: [72, 0.26] }],
    }),
  ),
  questions: [
    (rng) => {
      const n = rng.pick([4, 9]), m = rng.pick([10, 20, 30]), k = rng.pick([1, 2, 3]), x = m + (n + 1) * k;
      return number(F, `${n === 4 ? 'Four' : 'Nine'} values have a mean of ${m}. The value ${x} is added. What is the new mean?`,
        m + k, [(m + x) / 2, m, m + k + 1, m + 2 * k], plain,
        `${x} is ${x - m} above the old mean. This surplus is now shared by ${n + 1} values: ${x - m} / ${n + 1} = ${k}. The new mean is ${m} + ${k} = ${m + k}.`, { check: 'mean', n, m, x });
    },
    choice(U, 'In a company with 101 employees, only the highest salary is raised, and by a large amount. What happens to the salary statistics?',
      'The mean rises and the median stays the same.',
      ['The mean and the median both rise.', 'The mean stays the same and the median rises.', 'The mean and the median both stay the same.'],
      'The sum of the salaries grows, so the mean grows. The order does not change, so the 51st salary is still the one in the middle.'),
    choice(G, 'Which statement about the distributions in Figure 1 is correct?',
      'They have the same mean, but B has the larger standard deviation.',
      ['They have the same mean, but A has the larger standard deviation.', 'They have the same standard deviation, but A has the larger mean.', 'A has both the larger mean and the larger standard deviation.'],
      'Both curves have their centre at 50. B is wider, so its values typically lie further from the mean. The height of A only shows that its values are packed closely together.'),
    (rng) => {
      const mu = rng.pick([50, 100, 500]), sigma = rng.pick([10, 20]), z = rng.pick([0.5, 1, 1.5, 2, 2.5]);
      return number(F, `The results of a test have a mean of ${mu} and a standard deviation of ${sigma}. How many standard deviations above the mean is a result of ${mu + z * sigma}?`,
        z, [z + 1, z / 2, z * 2, z + 0.5], (v) => String(v),
        `The result is ${z * sigma} above the mean. ${z * sigma} / ${sigma} = ${z}.`, { check: 'z', mu, sigma, x: mu + z * sigma });
    },
    (rng) => {
      const two = rng.next() < 0.5, options = ['2.5%', '5%', '16%', '32%'];
      const right = two ? '2.5%' : '16%';
      return choice(F, `The height of a plant species is normally distributed with a mean of 60 cm and a standard deviation of 5 cm. About what share of the plants is taller than ${two ? 70 : 65} cm?`,
        right, options.filter((o) => o !== right),
        two ? '70 cm is two standard deviations above the mean. 5% lie outside this range, half of them at the upper end: 2.5%.'
          : '65 cm is one standard deviation above the mean. 32% lie outside this range, half of them at the upper end: 16%.');
    },
    choice(C, 'All temperatures in a data set are converted from °C to kelvin by adding 273. What happens to the mean and the standard deviation?',
      'The mean rises by 273 and the standard deviation stays the same.',
      ['The mean and the standard deviation both rise by 273.', 'The mean stays the same and the standard deviation rises by 273.', 'The mean and the standard deviation both stay the same.'],
      'All values move together, so their distances from the mean do not change.'),
    choice(T, 'In a town, the mean household income is clearly higher than the median. What is the most likely reason?',
      'A few households have very high incomes.',
      ['Most households earn more than the mean.', 'Incomes are spread symmetrically around the mean.', 'More than half of the households earn more than the median.'],
      'A few very large values pull the mean upwards, but do not move the median. The last option is impossible by definition: half of the households are above the median.'),
    choice(T, 'A student scores 70 points in exam A (mean 60, standard deviation 10) and 65 points in exam B (mean 55, standard deviation 4). In which exam is the result better compared with the other students?',
      'Exam B, because the result lies more standard deviations above the mean',
      ['Exam A, because the student reached a higher number of points there', 'Both, because the result lies 10 points above the mean in each exam', 'Exam A, because the results there are spread more widely'],
      'In exam A, z = 10 / 10 = 1. In exam B, z = 10 / 4 = 2.5. Where results lie close together, 10 points are a much bigger lead.'),
    choice(U, 'The standard deviation of a data set is 0. What does this mean?',
      'All values are equal.', ['The mean is 0.', 'The mean and the median differ.', 'The values are spread symmetrically around the mean.'],
      'A typical distance of 0 from the mean is possible only if no value differs from the mean.'),
  ],
};

const EDGES = [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'D', 8], ['C', 'E', 10], ['D', 'E', 2]];
const SPOTS = { A: [30, 110], B: [130, 35], C: [130, 185], D: [270, 35], E: [370, 185] };
const network = drawing('Figure 1. A graph with weighted edges', `Graph with the edges ${EDGES.map(([a, b, w]) => `${a}–${b} weight ${w}`).join(', ')}.`, 400, 220,
  EDGES.map(([a, b, w]) => {
    const [x1, y1] = SPOTS[a], [x2, y2] = SPOTS[b], x = (x1 + x2) / 2, y = (y1 + y2) / 2;
    return `<path d="M${x1} ${y1}L${x2} ${y2}" class="line"/><rect x="${x - 11}" y="${y - 10}" width="22" height="20" fill="#fff"/><text x="${x}" y="${y + 5}" text-anchor="middle">${w}</text>`;
  }).join('') + Object.entries(SPOTS).map(([n, [x, y]]) =>
    `<circle cx="${x}" cy="${y}" r="16" fill="#fff" class="axis"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="name">${n}</text>`).join(''));

const paths = {
  id: 'paths', area: 'Computing', title: 'Graphs and Shortest Paths',
  text: paragraphs(
    'Road maps, computer networks and friendships can all be described as graphs. A graph consists of vertices (points) and edges (connections between two vertices). The degree of a vertex is the number of edges that end there. Since every edge has two ends, the sum of all degrees is twice the number of edges. A connected graph without closed loops is called a tree. A tree with n vertices always has exactly n − 1 edges.',
    'The edges can have weights, for instance distances or travel times. The length of a path is then the sum of the weights along it.',
    network,
    'Dijkstra’s algorithm finds the shortest paths from a starting vertex to all others. Every vertex has a provisional distance. At the beginning, this is 0 for the start and infinite for all others. Two steps are repeated: first, among the vertices that are not finished yet, the one with the smallest provisional distance is selected and declared finished. Second, for each of its neighbours, the algorithm checks whether the way through the newly finished vertex is shorter than the distance known so far. If so, the provisional distance is reduced.',
    'The method assumes that no weight is negative. Once a vertex is finished, its distance is never changed again.',
  ),
  edges: EDGES,
  questions: [
    number(G, 'How long is the shortest path from A to E in Figure 1?', 10, [11, 12, 14], plain,
      'A–C–B–D–E has the length 2 + 1 + 5 + 2 = 10. A–B–D–E has 11, and both A–C–E and A–C–D–E have 12.', { check: 'path', from: 'A', to: 'E' }),
    choice(G, 'Which is the shortest path from A to B in Figure 1?',
      'A–C–B with length 3', ['A–B with length 4', 'A–C–B with length 4', 'A–C–D–B with length 15'],
      'The direct edge costs 4. The detour through C costs only 2 + 1 = 3. Fewer edges do not have to mean a shorter path.'),
    (rng) => {
      const [n, k] = rng.pick([[10, 3], [8, 5], [12, 4], [20, 3], [6, 4]]);
      return number(F, `In a network of ${n} computers, each computer is directly connected to exactly ${k} others. How many connections are there?`,
        (n * k) / 2, [n * k, n + k, n - 1, (n * (n - 1)) / 2], plain,
        `The degrees add up to ${n} × ${k} = ${n * k}. This is twice the number of edges, so there are ${(n * k) / 2}.`, { check: 'edges', n, k });
    },
    (rng) => {
      const n = rng.int(15, 40);
      return number(F, `${n} villages are to be connected by roads so that every village can be reached from every other one. Each road joins two villages. What is the smallest number of roads needed?`,
        n - 1, [n, n + 1, 2 * n, 2 * (n - 1)], plain, `The cheapest solution has no closed loops, so it is a tree: ${n} − 1 = ${n - 1} roads.`, { check: 'tree', n });
    },
    choice(G, 'Dijkstra’s algorithm is applied to Figure 1 with A as the start. In which order are the vertices finished?',
      'A, C, B, D, E', ['A, B, C, D, E', 'A, C, D, B, E', 'A, C, B, E, D'],
      'The final distances are A 0, C 2, B 3, D 8 and E 10. Vertices are always finished in the order of their distance.'),
    choice(U, 'Why does the algorithm assume that no weight is negative?',
      'Otherwise a later detour could still shorten a finished distance.',
      ['Otherwise the sum of the degrees would no longer be even.', 'Otherwise the starting vertex could not get the distance 0.', 'Otherwise there could be several paths of the same length.'],
      'Finished distances are never changed again. This is correct only if every further edge makes a path longer or leaves it the same.'),
    choice(C, 'The weight of every edge in a graph is increased by the same amount. What can happen to the shortest path between two vertices?',
      'It can change, because paths with many edges become longer by a larger amount.',
      ['It cannot change, because all edges are treated in the same way.', 'It cannot change, because all paths become longer by the same amount.', 'It can change, because the algorithm no longer works with larger weights.'],
      'A path with four edges is increased four times, a direct edge only once. (Multiplying all weights by the same factor would leave the shortest path unchanged.)'),
    number(C, 'The connection between B and C in Figure 1 is closed. How long is the shortest path from A to E now?', 11, [10, 12, 13], plain,
      'Remaining options: A–B–D–E with 4 + 5 + 2 = 11, A–C–E with 12 and A–C–D–E with 12.', { check: 'path', from: 'A', to: 'E', without: 'BC' }),
    choice(T, 'Which task is not a search for a shortest path?',
      'Connecting all houses in a street to water with as little pipe as possible',
      ['Finding the cheapest sequence of flights between two cities', 'Finding the fastest underground connection between two stations', 'Getting from one web page to another with as few clicks as possible'],
      'The other three look for the best way between two vertices. The water pipes have to reach all vertices at once, so the task is to find the cheapest tree.'),
  ],
};

export default [screening, growth, maps, codes, spread, paths];
