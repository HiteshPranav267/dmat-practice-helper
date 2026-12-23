// Business, economics, social sciences and humanities.
import {
  UNDERSTAND as U, FORMULA as F, FIGURE as G, CHANGE as C, TRANSFER as T,
  choice, number, plain, percent, unit, frac, sup, sub, math, formula, paragraphs, table, plot,
} from './markup.js';

const euros = (n) => `${plain(n)} euros`;

const breakEven = {
  id: 'break-even', area: 'Business', title: 'Break-Even Analysis',
  text: paragraphs(
    'Break-even analysis shows how many units a company has to sell in order to cover its costs. Costs are divided into two groups. Fixed costs F do not depend on the quantity produced, for example rent or insurance. Variable costs arise for each unit, for example material. The variable cost per unit is called v, the selling price p.',
    'Each unit sold contributes the amount p − v towards covering the fixed costs. This amount is called the contribution margin. The profit for a quantity Q is',
    formula('Profit = ( p − v ) ⋅ Q − F'),
    'At the break-even quantity, the profit is exactly zero:',
    formula(`${sub('Q', 'BE')} = ${frac('F', 'p − v')}`),
    'Below this quantity the company makes a loss, above it a profit. The margin of safety states by what percentage the planned sales could fall before a loss occurs.',
    plot('Figure 1. Costs and revenue of a company', 'Line A starts at zero and rises steeply. Line B starts above zero and rises less steeply. Line C is horizontal. A and B cross at 400 units.', {
      x: { max: 800, label: 'Quantity', ticks: [0, 200, 400, 600, 800] }, y: { max: 40, label: 'Thousand euros', ticks: [0, 10, 20, 30, 40] },
      lines: [{ name: 'A', of: (q) => q * 0.05 }, { name: 'B', of: (q) => 12 + q * 0.02, dash: '7 4' }, { name: 'C', of: () => 12, dash: '2 3' }],
    }),
    'The model assumes that price and variable cost per unit are the same for every quantity and that all units produced are sold. For short-term decisions, only the costs that change because of the decision are relevant. Fixed costs that arise anyway should not play a role.',
  ),
  questions: [
    (rng) => {
      const [f, p, v] = rng.pick([[12000, 50, 20], [20000, 30, 20], [9000, 25, 10], [24000, 100, 40], [15000, 40, 15]]), q = f / (p - v);
      return number(F, `A company has fixed costs of ${plain(f)} euros. It sells its product for ${p} euros, and the variable cost per unit is ${v} euros. How many units does it have to sell to break even?`,
        q, [Math.round(f / p), Math.round(f / v), Math.round(f / (p + v)), 2 * q], unit('units'), `Contribution margin: ${p} − ${v} = ${p - v} euros. ${plain(f)} / ${p - v} = ${plain(q)} units.`, { check: 'breakEven', f, p, v });
    },
    (rng) => {
      const [f, p, v, q] = rng.pick([[12000, 50, 20, 600], [12000, 50, 20, 500], [9000, 25, 10, 1000], [20000, 30, 20, 3500], [24000, 100, 40, 700]]), m = (p - v) * q - f;
      return number(F, `Fixed costs are ${plain(f)} euros, the price is ${p} euros and the variable cost per unit is ${v} euros. How large is the profit if ${plain(q)} units are sold?`,
        m, [(p - v) * q, p * q - f, 2 * m, m / 2], euros, `${p - v} × ${plain(q)} − ${plain(f)} = ${plain((p - v) * q)} − ${plain(f)} = ${plain(m)} euros.`, { check: 'profit', f, p, v, q });
    },
    choice(G, 'Which line in Figure 1 shows the total costs?',
      'Line B, because it starts at the fixed costs and rises with the quantity',
      ['Line A, because it starts at zero and rises with the quantity', 'Line A, because it reaches the highest value of all three lines', 'Line C, because it already includes all costs at the quantity 0'],
      'Even without production, fixed costs arise, so total costs start above zero. Each unit then adds its variable cost. A is the revenue, C shows the fixed costs alone.'),
    choice(C, 'The fixed costs and the contribution margin per unit both double. What happens to the break-even quantity?',
      'It stays the same.', ['It doubles.', 'It is halved.', 'It becomes four times as large.'],
      'The break-even quantity is the fixed costs divided by the contribution margin. If both double, the ratio does not change.'),
    choice(U, 'Which cost of a bakery is a fixed cost in the sense of the text?',
      'The monthly rent for the shop',
      ['The flour for the bread', 'The paper bag handed out with each loaf', 'The fee for each card payment'],
      'The rent is the same no matter how many loaves are sold. The other three costs arise for each loaf or each sale.'),
    (rng) => {
      const [q, b] = rng.pick([[1000, 800], [500, 400], [2000, 1500], [1200, 900], [1000, 600], [800, 400]]), v = (100 * (q - b)) / q;
      return number(F, `A company plans to sell ${plain(q)} units. Its break-even quantity is ${plain(b)} units. How large is the margin of safety?`,
        v, [(100 * b) / q, (100 * (q - b)) / b, v / 2, v + 15], percent, `Sales could fall by ${q - b} of ${plain(q)} planned units, which is ${v}%. The reference is the planned quantity, not the break-even quantity.`, { check: 'safety', q, b });
    },
    choice(T, 'A factory has free capacity. A customer offers 24 euros per unit for an additional order. The variable cost is 20 euros per unit, and the total cost including a share of the fixed costs is 30 euros. Should the factory accept from a purely short-term view?',
      'Yes, because each unit contributes 4 euros and the fixed costs arise anyway',
      ['Yes, because the fixed costs no longer exist once capacity is free', 'No, because the factory loses 6 euros on each additional unit', 'No, because the price has to be at least twice the variable cost'],
      'Only the costs that change because of the decision count. These are the variable costs of 20 euros. Without the order, the profit would be lower.'),
    choice(T, 'Method X has fixed costs of 10,000 euros and variable costs of 10 euros per unit. Method Y has fixed costs of 30,000 euros and variable costs of 5 euros per unit. Which method is cheaper for 6,000 units?',
      'Y, because it is cheaper for all quantities above 4,000 units',
      ['Y, because it has lower variable costs and is cheaper for every quantity', 'X, because the method with the lower fixed costs is always cheaper', 'X, because it is cheaper for all quantities below 8,000 units'],
      'Y costs 20,000 euros more at the start and saves 5 euros per unit, so it catches up at 4,000 units. For 6,000 units: X costs 70,000 euros, Y 60,000 euros.'),
  ],
};

const elasticity = {
  id: 'elasticity', area: 'Economics', title: 'Price Elasticity of Demand',
  text: paragraphs(
    'If the price of a product rises, people usually buy less of it. The price elasticity of demand shows how strongly they react:',
    formula(`E = ${frac('percentage change in quantity', 'percentage change in price')}`),
    'Since price and quantity normally move in opposite directions, E is negative. For comparisons, the absolute value is used. If it is greater than 1, demand is called elastic: the quantity changes by a larger percentage than the price. If it is less than 1, demand is inelastic.',
    'Elasticity determines how the revenue (price times quantity) reacts. If demand is inelastic, a price increase raises the revenue, because the small loss in quantity is more than balanced by the higher price. If demand is elastic, the revenue falls when the price goes up.',
    plot('Figure 1. Two demand curves', 'Two falling straight lines that cross at a quantity of 50 and a price of 5. Curve A is steep, curve B is almost flat.', {
      x: { max: 100, label: 'Quantity', ticks: [0, 25, 50, 75, 100] }, y: { max: 10, label: 'Price', ticks: [0, 5, 10] },
      lines: [{ name: 'A', of: [[36, 9.2], [64, 0.8]], label: [64, 1] }, { name: 'B', of: [[8, 6.2], [92, 3.8]], dash: '7 4' }],
    }),
    'Several factors influence elasticity. Demand is more elastic if there are close substitutes, if the product takes up a large part of the budget, or if people have a lot of time to adapt. It is rather inelastic for necessities that are hard to replace.',
    'In a similar way, the cross-price elasticity describes how the quantity of one product reacts to the price of another. It is positive for substitutes, such as butter and margarine, and negative for complements, such as printers and ink.',
  ),
  questions: [
    (rng) => {
      const [dp, dq] = rng.pick([[10, 20], [20, 10], [5, 15], [8, 12], [10, 25]]), v = -dq / dp;
      return number(F, `The price of a product rises by ${dp}%. The quantity sold then falls by ${dq}%. What is the price elasticity of demand?`,
        v, [-dp / dq, -v, -Math.abs(dq - dp), dp / dq], plain, `E = −${dq}% / ${dp}% = ${plain(v)}. The change in quantity belongs in the numerator.`, { check: 'elasticity', dp, dq });
    },
    (rng) => {
      const [e, dp] = rng.pick([[0.4, 10], [1.5, 10], [2, 5], [0.5, 20], [0.2, 25]]), v = Math.round(e * dp * 10) / 10;
      return number(F, `The price elasticity of demand is −${e}. By how much does the quantity sold fall if the price rises by ${dp}%?`,
        v, [dp / e, 2 * v, dp, v / 2], percent, `${e} × ${dp}% = ${v}%.`, { check: 'quantity', e, dp });
    },
    choice(U, 'Demand for a medicine is inelastic. Its price is raised. What happens?',
      'The quantity falls slightly and the revenue rises.',
      ['The quantity falls slightly and the revenue falls.', 'The quantity stays the same and the revenue falls.', 'The quantity falls sharply and the revenue rises.'],
      'Inelastic does not mean that there is no reaction. The quantity falls by a smaller percentage than the price rises, so price times quantity increases.'),
    choice(G, 'The two curves in Figure 1 cross at one point. Which demand is more elastic there?',
      'B, because the same change in price leads to a larger change in quantity',
      ['A, because the curve falls more steeply than the other one', 'A, because the same change in quantity leads to a larger change in price', 'Neither, because price and quantity are the same at this point'],
      'Price and quantity are equal at the crossing point, so the percentages can be compared directly. On the flat curve, a small change in price moves the quantity a lot.'),
    choice(T, 'A government wants to tax a product without strongly reducing the quantity bought. Which product is most suitable?',
      'Table salt', ['A certain brand of chocolate', 'Holiday trips abroad', 'Meals in restaurants'],
      'Salt is a necessity without close substitutes and takes up only a tiny part of the budget, so its demand is inelastic. All the others can easily be replaced or given up.'),
    choice(C, 'The price of petrol rises permanently. How does the reaction after several years compare with the reaction in the first weeks?',
      'It is stronger, because people can change their car or their way to work.',
      ['It is weaker, because people get used to the higher price over time.', 'It is weaker, because petrol becomes a necessity in the long run.', 'It is equally strong, because the elasticity of a product is fixed.'],
      'According to the text, demand is more elastic if there is a lot of time to adapt.'),
    choice(T, 'The price of coffee brand X rises, and more of coffee brand Y is sold as a result. What does this say about the two brands?',
      'Their cross-price elasticity is positive, so they are substitutes.',
      ['Their cross-price elasticity is negative, so they are substitutes.', 'Their cross-price elasticity is positive, so they are complements.', 'Their cross-price elasticity is negative, so they are complements.'],
      'The price of X and the quantity of Y move in the same direction, so the value is positive. Customers replace X with Y.'),
    (rng) => {
      const [e, dp] = rng.pick([[2, 10], [3, 10], [2, 20], [3, 20]]), v = Math.round(((1 - dp / 100) * (1 + (e * dp) / 100) - 1) * 1000) / 10;
      return number(T, `A theatre lowers its ticket price by ${dp}%. The price elasticity of demand is −${e}. By how much does the revenue rise?`,
        v, [e * dp - dp, e * dp, e * dp + dp], percent, `${e * dp}% more tickets are sold at ${100 - dp}% of the old price: ${1 + (e * dp) / 100} × ${(100 - dp) / 100} = ${1 + v / 100}. The revenue rises by ${v}%. Simply subtracting the two percentages gives a slightly wrong result.`, { check: 'revenue', e, dp });
    },
  ],
};

const trade = {
  id: 'trade', area: 'Economics', title: 'Comparative Advantage',
  text: paragraphs(
    'Why do countries trade, even if one of them can produce everything more efficiently than the other? The economist David Ricardo gave an answer to this question at the beginning of the 19th century.',
    'A country has an absolute advantage in a product if it needs fewer working hours per unit than the other country. What matters for trade, however, is the comparative advantage. It is based on opportunity cost, in other words on what has to be given up in order to produce one more unit of a product.',
    table('Table 1. Working hours needed per unit', ['', '1 unit of cloth', '1 unit of wine'], [['Northland', '2', '4'], ['Southland', '6', '6']]),
    'In Table 1, Northland needs fewer hours for both products. In order to produce one unit of wine, Northland uses 4 hours, in which it could have made 2 units of cloth. The opportunity cost of one unit of wine is therefore 2 units of cloth. In Southland, it is only 1 unit of cloth. A country has a comparative advantage in the product for which its opportunity cost is lower than that of the other country.',
    'If each country specialises in the product in which it has a comparative advantage and trades it for the other, both can consume more than before. For this to happen, the exchange rate has to lie between the two opportunity costs.',
    'The model assumes that workers can move freely between the sectors within a country and that there are no transport costs. It makes a statement about the countries as a whole, but not about how the gains are distributed within them.',
  ),
  questions: [
    choice(U, 'What does it mean if a country has a comparative advantage in a product?',
      'It gives up less of other products than the other country does.',
      ['It needs fewer working hours for it than the other country does.', 'It produces a larger quantity of it than the other country does.', 'It can sell it at a higher price than the other country can.'],
      'Comparative advantage is based on opportunity cost. Fewer working hours would be an absolute advantage.'),
    choice(G, 'Which country should specialise in wine according to Table 1?',
      'Southland, because it gives up only 1 unit of cloth for it',
      ['Southland, because it needs the same time for both products', 'Northland, because it needs only 4 hours for it', 'Neither, because Northland is better at both products'],
      'The opportunity cost of wine is 1 cloth in Southland and 2 cloth in Northland. The fewer hours in Northland are only an absolute advantage.'),
    (rng) => {
      const [a, b] = rng.pick([[6, 3], [8, 2], [9, 3], [10, 4], [12, 8]]);
      return number(F, `A country needs ${a} hours for one unit of steel and ${b} hours for one unit of wheat. What is the opportunity cost of one unit of steel?`,
        a / b, [b / a, a - b, a, a + b], unit('units of wheat'), `In the ${a} hours needed for steel, ${a} / ${b} = ${plain(a / b)} units of wheat could have been produced.`, { check: 'opportunity', a, b });
    },
    choice(F, 'At which exchange rate do both countries in Table 1 gain from trade?',
      '1.5 units of cloth for 1 unit of wine',
      ['0.5 units of cloth for 1 unit of wine', '2.5 units of cloth for 1 unit of wine', '3 units of cloth for 1 unit of wine'],
      'The rate has to lie between the opportunity costs of 1 and 2 units of cloth. At 2.5 or 3, Northland would rather make its own wine. At 0.5, Southland would rather make its own cloth.'),
    number(F, 'Southland produces wine and exchanges it at a rate of 1.5 units of cloth for 1 unit of wine. How many working hours does it need in this way to obtain 3 units of cloth?',
      12, [6, 9, 18], unit('hours'), '3 units of cloth cost 3 / 1.5 = 2 units of wine, and these take 2 × 6 = 12 hours. Producing the cloth itself would take 18 hours.', { check: 'imports' }),
    choice(C, 'New machines halve the hours that Northland needs for both products. What happens to the comparative advantages?',
      'They stay the same, because the opportunity costs do not change.',
      ['Northland now has the comparative advantage in both products.', 'They are reversed, because Northland now needs only 2 hours for wine.', 'They disappear, because the difference between the countries is too great.'],
      'Northland now needs 1 hour for cloth and 2 hours for wine. One unit of wine still costs 2 units of cloth. A country can never have the comparative advantage in both products.'),
    choice(C, 'In which case does trade bring no gain in this model?',
      'The opportunity costs are the same in both countries.',
      ['One country needs fewer hours for both products.', 'One country has many more workers than the other.', 'Both countries need different numbers of hours for wine.'],
      'If the opportunity costs are equal, there is no exchange rate between them, and no country gives up less than the other.'),
    choice(T, 'A lawyer types faster than her assistant. Why is it still sensible to let the assistant do the typing?',
      'An hour of typing costs the lawyer more in lost legal work.',
      ['The assistant has an absolute advantage in typing.', 'The lawyer has no absolute advantage in legal work.', 'The assistant makes fewer mistakes because he types more slowly.'],
      'The lawyer has the absolute advantage in both activities. But her opportunity cost of typing is high, so the comparative advantage in typing lies with the assistant.'),
    choice(T, 'The countries in Table 1 begin to trade. Who could be worse off as a result, although both countries gain as a whole?',
      'Wine producers in Northland who cannot easily change to another sector',
      ['Wine producers in Southland who now also sell their wine abroad', 'Buyers of cloth in Southland who now obtain it from abroad', 'Cloth producers in Northland who now also sell their cloth abroad'],
      'Northland specialises in cloth, so its wine sector shrinks. The model assumes that workers can change sectors freely. In reality, this is often difficult.'),
  ],
};

const games = {
  id: 'games', area: 'Economics', title: 'Game Theory: The Prisoner’s Dilemma',
  text: paragraphs(
    'Game theory examines situations in which the result for each participant also depends on the decisions of the others. A simple example is the competition between two companies. Each of them can set a high or a low price, and they decide at the same time without making an agreement.',
    table('Table 1. Profits in million euros (first number: company A, second number: company B)', ['', 'B: high price', 'B: low price'], [['A: high price', '10 / 10', '2 / 14'], ['A: low price', '14 / 2', '5 / 5']]),
    'If only one company lowers its price, it wins customers from the other one and makes a profit of 14 million. If both do so, both earn little.',
    'A strategy is called dominant if it brings a participant a better result than any other strategy, whatever the others do. A Nash equilibrium is a combination of strategies in which no participant can improve their own result by changing only their own strategy. A game can have one, several or no such equilibria in this simple form.',
    'An equilibrium does not have to be a good result for the group. In the so-called prisoner’s dilemma, every participant has a dominant strategy, but if everyone follows it, all are worse off than if they had cooperated.',
    'The situation can change if the game is repeated again and again without a known end. A participant who does not cooperate today then has to expect that the others will not cooperate tomorrow. If future profits are important enough, cooperation can be worthwhile even for selfish participants.',
  ),
  questions: [
    choice(G, 'What is the dominant strategy of company A in Table 1?',
      'The low price, because 14 is more than 10 and 5 is more than 2',
      ['The low price, because it guarantees a profit of 14 million', 'The high price, because 10 / 10 is the best result for both', 'There is none, because the best choice depends on company B'],
      'Compare column by column. If B chooses the high price, A earns 14 instead of 10. If B chooses the low price, A earns 5 instead of 2. The low price is better in both cases.'),
    choice(G, 'Which combination in Table 1 is a Nash equilibrium?',
      'Both companies choose the low price.',
      ['Both companies choose the high price.', 'A chooses the low price and B the high price.', 'There is no Nash equilibrium.'],
      'At 5 / 5, a company that alone changes to the high price falls to 2. In every other combination, at least one company can gain by changing its price.'),
    choice(U, 'What is characteristic of a Nash equilibrium?',
      'Nobody can improve their own result by changing only their own strategy.',
      ['The sum of all results is higher than in any other combination.', 'All participants receive the same result, whatever they choose.', 'The participants have agreed on their strategies beforehand.'],
      'This is the definition in the text. The equilibrium in Table 1 even has the lowest sum of all combinations.'),
    choice(C, 'The two companies compete with each other every month, and there is no known end. Under what condition can both keep the high price?',
      'If the profits they would lose later are important enough to them',
      ['If the low price has a higher profit in every single month', 'If each of them believes that the other one will always be cheaper', 'If they know exactly which month will be the last one'],
      'A price cut brings a gain of 4 million once, but can lead to lower profits in all later months. With a known last month, the reason to cooperate would disappear at the end.'),
    number(C, 'A company that chooses the low price in Table 1 must now pay a fine. The fine is a whole number of million euros. How high must it be at least so that the high price becomes the dominant strategy?',
      5, [2, 3, 4, 10], unit('million euros'), 'The low price brings 14 − 10 = 4 million more in one case and 5 − 2 = 3 million more in the other. The fine has to be larger than both. At exactly 4 million, the two strategies would be equally good in the first case.', { check: 'fine' }),
    choice(G, `Two companies each choose the technical standard X or Y. ${table('Profits in million euros (A / B)', ['', 'B: X', 'B: Y'], [['A: X', '8 / 8', '0 / 0'], ['A: Y', '0 / 0', '5 / 5']])} How many Nash equilibria are there in the table?`,
      'Two: both choose X, or both choose Y', ['One: both choose X', 'One: both choose Y', 'None, because neither has a dominant strategy'],
      'If both have chosen Y, a company that alone changes to X falls from 5 to 0. So Y / Y is an equilibrium as well, although X / X would be better for both.'),
    choice(T, 'Which situation has the structure of a prisoner’s dilemma?',
      'Each fishing boat gains by catching more, but if all do so, the fish stock collapses.',
      ['All drivers gain by driving on the same side of the road, no matter which side it is.', 'Two chess players sit opposite each other, and only one of them can win the game.', 'A farmer gains by watering the fields more, whatever the neighbouring farmers do.'],
      'Catching more is the dominant strategy for every boat, but the common result is bad for all. In traffic, nobody has a reason to break the rule. In chess, there is no common gain. The farmer’s choice harms nobody.'),
    (rng) => {
      const p = rng.pick([20, 50, 60, 80]), v = (14 * p + 5 * (100 - p)) / 100;
      return number(F, `Company A in Table 1 expects company B to choose the high price with a probability of ${p}%. What average profit can A expect with the low price?`,
        v, [(10 * p + 2 * (100 - p)) / 100, (14 * p) / 100, (5 * (100 - p)) / 100], unit('million euros'),
        `14 × ${p / 100} + 5 × ${(100 - p) / 100} = ${plain((14 * p) / 100)} + ${plain((5 * (100 - p)) / 100)} = ${plain(v)}.`, { check: 'expected', p });
    },
  ],
};

const causes = {
  id: 'causes', area: 'Social sciences', title: 'Correlation, Causes and Experiments',
  text: paragraphs(
    'Two variables are correlated if they tend to occur together, for example if people with a higher income live longer on average. A correlation does not yet show that one variable is the cause of the other. There are several other explanations. The direction may be reversed: perhaps healthy people are able to earn more. Or there may be a third variable that influences both, such as education. Such a variable is called a confounder.',
    'The most reliable way to identify a causal effect is an experiment with random assignment. Chance decides who receives a treatment and who belongs to the control group. As a result, the two groups are similar on average in all characteristics, including those that nobody has thought of or measured. If the results differ clearly afterwards, the treatment is the most plausible reason.',
    'Experiments are not always possible, for practical or ethical reasons. In observational studies, researchers therefore try to take confounders into account by comparing people who are similar in the relevant characteristics. This works only for characteristics that have been measured. Another method compares changes over time: the change in the treated group is reduced by the change that also took place in an untreated group.',
    'Two kinds of validity are distinguished. A study has high internal validity if its conclusion about cause and effect is correct for the people examined. It has high external validity if the result can be transferred to other people and situations. A laboratory experiment often has high internal but limited external validity.',
  ),
  questions: [
    choice(U, 'What is a confounder?',
      'A variable that influences both the supposed cause and the supposed effect',
      ['A variable that is changed by the researchers during the experiment', 'A variable that lies between the cause and the effect and passes it on', 'A variable that has no connection with either of the two others'],
      'The confounder makes two variables occur together, even if neither is the cause of the other.'),
    choice(T, 'The more fire engines are sent to a fire, the greater the damage usually is. What is the best explanation?',
      'The size of the fire affects both the number of engines and the damage.',
      ['The fire engines cause much of the damage through the water they use.', 'Greater damage afterwards causes more fire engines to be sent out.', 'The connection must be a coincidence, since fire engines reduce damage.'],
      'The size of the fire is a typical confounder. A connection that appears regularly is not a coincidence, but it does not have to be causal either.'),
    choice(U, 'What is the main advantage of random assignment?',
      'The groups are also similar on average in characteristics nobody has measured.',
      ['The people examined are a precise picture of the whole population.', 'The two groups always have exactly the same number of members.', 'The people examined cannot find out that they are in an experiment.'],
      'This is what makes it superior to comparing similar people, which works only for measured characteristics. Whether the participants represent the population depends on how they were selected, not on how they were assigned.'),
    choice(T, 'A survey shows that people who drink diet lemonade weigh more on average. Which statement describes a reversed direction?',
      'People who weigh more choose diet lemonade in order to lose weight.',
      ['Diet lemonade increases the appetite, so people gain weight.', 'People with little time drink more lemonade and also do less sport.', 'The people in the survey did not state their weight correctly.'],
      'Here, weight is the cause and the drink is the effect. The first wrong option is the original direction, the second one describes a confounder.'),
    choice(G, `A treatment is tested at two hospitals. ${table('Patients cured', ['', 'Mild cases', 'Severe cases', 'All cases'], [['Treatment A', '18 of 20 (90%)', '48 of 80 (60%)', '66 of 100 (66%)'], ['Treatment B', '64 of 80 (80%)', '10 of 20 (50%)', '74 of 100 (74%)']])} Which conclusion is correct?`,
      'A is better in both groups, but it was mostly used for severe cases.',
      ['B is better, because it cured more patients in total than treatment A.', 'B is better for mild cases, and A is better for severe cases.', 'No comparison is possible, because the table must contain a mistake.'],
      'In each group, A has a cure rate that is 10 percentage points higher. The severity of the illness is a confounder: A received 80 severe cases, B only 20.'),
    choice(T, 'In a laboratory experiment with random assignment, psychology students learn vocabulary better with background music. A company wants to use the result for training its older employees. Which question is the most important?',
      'Is the external validity high enough?',
      ['Is the internal validity high enough?', 'Is there a confounder in the assignment?', 'Is the direction of the effect reversed?'],
      'Random assignment supports the conclusion for the students. It is not clear whether it can be transferred to other people and to everyday working life.'),
    choice(C, 'An observational study is repeated with 100,000 people instead of 1,000. The method stays the same. What improves?',
      'Random variation becomes smaller, but unmeasured confounders remain.',
      ['Unmeasured confounders disappear, but random variation remains.', 'Both random variation and unmeasured confounders disappear.', 'The study becomes an experiment with random assignment.'],
      'A large sample gives a more precise result. If the comparison itself is distorted, the result is then precise, but still distorted.'),
    choice(T, 'A new teaching method is to be tested. Which procedure shows its effect most reliably?',
      'A draw decides which classes use the new method and which the old one.',
      ['Teachers who are interested use the method, and the others do not.', 'All classes use the method, and the results are compared with last year.', 'All classes use the method, and the teachers are asked for their opinion.'],
      'Interested teachers may be better or more motivated, which would be a confounder. Without a control group, other changes since last year cannot be ruled out.'),
    (rng) => {
      const a = rng.int(50, 65), da = rng.pick([12, 15, 18]), b = rng.int(50, 65), db = rng.pick([4, 5, 7]);
      return number(F, `Reading support was introduced at school X, but not at school Y. The average score at X rose from ${a} to ${a + da} points. In the same period, it rose from ${b} to ${b + db} points at Y. How large is the effect of the support if the changes are compared as described in the text?`,
        da - db, [da, db, da + db], unit('points'), `Change at X: ${da} points. Change at Y without support: ${db} points. The difference of ${da - db} points can be attributed to the support.`, { check: 'changes', a, a2: a + da, b, b2: b + db });
    },
  ],
};

const sources = {
  id: 'sources', area: 'Humanities', title: 'How Historians Work with Sources',
  text: paragraphs(
    'Historians cannot observe the past. They have to work with what has been left behind. Sources that date from the period under investigation are called primary sources, whereas later accounts by researchers are called secondary literature. The distinction depends on the question. A history book from 1900 is secondary literature on the Middle Ages, but it is a primary source for anyone who wants to know how people thought about the Middle Ages in 1900.',
    'Another distinction concerns the purpose of a source. Some were created deliberately in order to inform later generations, for example memoirs, chronicles and inscriptions on monuments. They are called tradition. Others have survived without this intention, for example bills, tools and everyday letters. They are called remains. Remains are often less coloured by the wish to create a certain image, but they rarely explain themselves.',
    'Source criticism is carried out in two steps. External criticism asks whether the source is genuine: when, where and by whom was it made? Has it been changed? Internal criticism examines the content: what could the author know? For whom was the text written, and with what aim?',
    'A biased source is not worthless. It can say a lot about the views and interests of its author, even if its description of events is unreliable. Statements become more credible if several sources confirm them. However, this is true only if the sources are independent of each other and have not copied from one another. Finally, historians have to pay attention to what a source does not mention. Silence can be due to the purpose of a document and does not prove that something did not exist.',
  ),
  questions: [
    choice(U, 'Which of the following is part of external criticism?',
      'Checking whether the paper of a letter already existed at the stated time',
      ['Asking which readers the author of a letter wanted to convince', 'Comparing the opinion in a letter with the opinions of other people', 'Asking whether the author of a letter could have seen the event'],
      'External criticism asks whether a source is genuine and when it was made. The other three questions concern the content and the author’s view, so they belong to internal criticism.'),
    choice(U, 'Which source belongs to the remains in the sense of the text?',
      'A shopping list found between the pages of an old book',
      ['The memoirs of a minister written after his retirement', 'An inscription on a monument that praises a victory', 'A chronicle that a monastery kept for later generations'],
      'Nobody wrote the shopping list to inform later generations. The other three were created in order to preserve a certain picture.'),
    choice(T, 'A school geography book from 1950 is examined. For which question is it a primary source?',
      'Which image of foreign countries were pupils taught in 1950?',
      ['How did the borders in Europe change in the 19th century?', 'Which rivers of the world have the largest amount of water?', 'How did people in the Middle Ages imagine the earth?'],
      'The book dates from the period that this question is about. For the other topics, it only reports what others have found out.'),
    choice(T, 'Three newspapers describe an event in almost the same words. All of them used the report of the same news agency. How should this be judged?',
      'As one source, because the reports are not independent of each other',
      ['As three sources, because three editorial offices published the event', 'As three sources, because the matching words confirm each other', 'As no source, because newspapers always write for a certain audience'],
      'Agreement makes a statement more credible only if the sources are independent. Here, there is only one original report.'),
    choice(T, 'Twenty years after a lost battle, a general publishes his memoirs and blames the bad weather. For which purpose is the text most reliable?',
      'To find out how the general wanted to be seen',
      ['To find out what the weather was like during the battle', 'To find out why the battle was actually lost', 'To find out what the soldiers thought of the general'],
      'The general has a strong interest in explaining his defeat. The text shows this interest directly, whereas his statements about the events have to be checked with other sources.'),
    choice(U, 'What is the attitude of the text towards biased sources?',
      'They remain useful, because they show the interests of their authors.',
      ['They should be left out, because they distort the events.', 'They are as reliable as others once they have proved to be genuine.', 'They are useful only if the author has admitted to being biased.'],
      'See the last paragraph: a biased source is not worthless. That it is genuine says nothing yet about whether its content is true.'),
    choice(T, 'A tax register from 1500 lists only the heads of households. Not a single servant is mentioned. What can be concluded?',
      'The register does not show whether there were servants.',
      ['There were no servants in the town at that time.', 'The servants kept their income secret from the town.', 'The register must have been changed at a later date.'],
      'The register was made in order to collect taxes from households. Servants are missing because of this purpose, and the silence proves nothing about their existence.'),
    choice(C, 'A document that was thought to date from the year 800 turns out to be a forgery from the year 1150. What does this mean for its value as a source?',
      'It can now serve as a source on the aims of people around 1150.',
      ['It no longer has any value for historical research at all.', 'It keeps its value for the year 800, provided the content is plausible.', 'It becomes secondary literature on the methods of modern historians.'],
      'The forger had an aim, for example to prove an old right to a piece of land. The document says something about the time in which it was really made.'),
    choice(C, 'Two reports describe the same peace talks. They were written independently by opponents. Both state that the king was absent. How does this affect the credibility of the statement?',
      'It rises, because opponents have no common reason to invent it.',
      ['It falls, because opponents always contradict each other on purpose.', 'It is unchanged, because both of the authors were biased.', 'It is unchanged, because only neutral reports can confirm a statement.'],
      'The sources are independent and have opposite interests. If they still agree, a shared distortion is unlikely.'),
  ],
};

export default [breakEven, elasticity, trade, games, causes, sources];
