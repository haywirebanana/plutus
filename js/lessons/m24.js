// Module 2.4 · Mortgages (Canadian edition)
import { h, money, B, quest, calcStep, sortStep, orderStep, bossQuiz, bars, stackBar, lineChart, legend, emblem, payment, flow } from './kit.js';

// Yearly principal/interest split for a mortgage.
function schedule(P, rate, years) {
  const n = years * 12, pm = payment(P, rate, n); let bal = P; const rows = [];
  for (let y = 0; y < years; y++) {
    let pi = 0, ii = 0;
    for (let m = 0; m < 12; m++) { const i = bal * rate / 1200; ii += i; pi += pm - i; bal -= pm - i; }
    rows.push({ y: y + 1, p: pi, i: ii, bal: Math.max(0, bal) });
  }
  return { pm, rows };
}
const houseSvg = () => h('svg', { viewBox: '0 0 200 120', width: '100%', style: { maxWidth: '240px' } },
  h('path', { d: 'M40 60 L100 20 L160 60 V110 H40 Z', fill: '#dbe7ff', stroke: '#1d4ed8', 'stroke-width': 3 }),
  h('rect', { x: 88, y: 78, width: 24, height: 32, fill: '#1d4ed8' }), h('rect', { x: 55, y: 70, width: 20, height: 18, fill: '#fff', stroke: '#1d4ed8' }), h('rect', { x: 125, y: 70, width: 20, height: 18, fill: '#fff', stroke: '#1d4ed8' }));

const basics = quest({
  id: '2.4.1', title: 'How a mortgage works: principal, interest, amortization', format: 'Amortization chart', level: 'Intermediate', minutes: 6,
  takeaway: 'Early payments are mostly interest; later ones are mostly principal. A lower rate or shorter amortization saves a huge amount of interest.',
  lead: ['A mortgage is a big loan for a home, paid back over the ', B('amortization'), ' (often 25 years). Every payment is part ', B('interest'), ' (the bank’s fee) and part ', B('principal'), ' (your actual debt going down).'],
  analogy: ['It’s a long grind where early levels give almost no loot.', 'In year one, most of your payment is interest. By the end, almost all of it is principal. The grind gets more rewarding the longer you stick with it.'],
  words: [['Principal', 'The amount you actually borrowed (and still owe), not counting interest.'], ['Amortization', 'The total time to pay off a loan completely, like 25 years for a mortgage.']],
  play: calcStep({
    title: 'Watch interest vs principal over time',
    controls: [
      { key: 'P', label: 'Mortgage amount', min: 150000, max: 800000, step: 10000, value: 380000 },
      { key: 'rate', label: 'Interest rate', min: 2, max: 8, step: 0.1, value: 4.4, fmt: (v) => v.toFixed(1) + '%' },
      { key: 'yrs', label: 'Amortization', options: [[20, '20 yrs'], [25, '25 yrs'], [30, '30 yrs']], value: 25 },
    ],
    view: (v) => {
      const { pm, rows } = schedule(v.P, v.rate, v.yrs);
      const tot = rows.reduce((s, r) => s + r.i, 0);
      const s = [{ label: 'Interest each year', color: '#c2410c', values: rows.map((r) => r.i) }, { label: 'Principal each year', color: '#15803d', values: rows.map((r) => r.p) }];
      return [h('div', { class: 'big-num small' }, `${money(pm)}/month`), legend(s), lineChart(s, { xLabel: (i) => 'yr ' + (i + 1), h: 200 }),
        stackBar([{ label: 'You borrowed', value: v.P, color: '#15803d' }, { label: 'Total interest', value: tot, color: '#c2410c' }])];
    },
  }),
  check: [{ q: 'In the first year of a 25-year mortgage, most of each payment goes to…', options: ['Principal', 'Interest', 'Property tax'], answer: 1, explain: 'The balance is biggest at the start, so interest takes the biggest bite.' }],
});

const term = quest({
  id: '2.4.2', title: 'Term vs amortization, renewals and the stress test', format: 'Timeline + game', level: 'Intermediate', minutes: 5,
  takeaway: 'In Canada you sign for a term (often 5 years) inside a longer amortization (often 25). At each renewal your rate resets. Lenders stress-test you at a higher rate first.',
  lead: ['Canadian mortgages have two clocks. The ', B('amortization'), ' is the whole payoff (say 25 years). The ', B('term'), ' is how long your current rate and contract last (often 5 years). Then you ', B('renew'), ' at whatever rates are then.'],
  visual: () => flow([['Term 1', 'yrs 1–5'], ['Renew', 'new rate'], ['Term 2', 'yrs 6–10'], ['Renew'], ['…', 'until yr 25']]),
  points: [
    [B('Stress test'), ': to qualify, you must be able to afford payments at the higher of ', B('5.25%'), ' or your rate + 2%. It’s a buffer in case rates rise at renewal.'],
    ['At renewal, shop around. Your bank’s first offer is rarely its best.'],
  ],
  words: [['Mortgage term', 'How long your mortgage contract and rate last, often 5 years, before you renew.'], ['Stress test', 'A rule that you must qualify at a higher rate than you’ll actually pay, as a safety buffer.']],
  play: orderStep({ title: 'A Canadian mortgage, start to finish', items: ['Get pre-approved (stress test)', 'Buy the home with a down payment', 'Pay through a 5-year term', 'Renew at a new rate (shop around!)', 'Repeat terms until the amortization ends'] }),
  check: [{ q: 'Your mortgage rate is 4.2%. What rate are you stress-tested at?', options: ['4.2%', '5.25%', '6.2%'], answer: 2, explain: 'The higher of 5.25% or 4.2% + 2% = 6.2%.' }],
});

const down = quest({
  id: '2.4.3', title: 'Down payments and CMHC insurance', kind: 'game', format: 'Down-payment calculator', level: 'Intermediate', minutes: 6, xp: 35,
  takeaway: 'Minimum down: 5% of the first $500k and 10% of the rest (up to $1.5M). Under 20% down, you pay mortgage default insurance, added to your loan.',
  lead: ['You need a ', B('down payment'), '. Put down less than 20% and you need ', B('mortgage default insurance'), ' (from CMHC or a private insurer). It protects the lender, not you, and you pay for it.'],
  points: [
    ['Minimum: ', B('5%'), ' of the first $500,000, plus ', B('10%'), ' of the part between $500,000 and $1.5M. Homes $1.5M+ need 20%.'],
    ['Insurance premium (added to the mortgage): 4.00% of the loan at 5%–9.99% down, 3.10% at 10%–14.99%, 2.80% at 15%–19.99%.'],
    ['First-time buyers can get up to a ', B('30-year'), ' amortization on an insured mortgage.'],
    ['Alberta perk: ', B('no land transfer tax'), ', just small land title registration fees. Buyers in Ontario or BC pay thousands more.'],
  ],
  words: [['Down payment', 'The part of a home’s price you pay upfront in cash. The rest is the mortgage.'], ['Mortgage default insurance', 'Insurance required when you put down less than 20%. Protects the lender; the premium is added to your loan.']],
  play: calcStep({
    title: 'Build your down payment',
    controls: [
      { key: 'price', label: 'Home price', min: 200000, max: 1400000, step: 10000, value: 420000 },
      { key: 'dp', label: 'Your down payment', min: 10000, max: 300000, step: 5000, value: 40000 },
    ],
    view: (v) => {
      const min = Math.min(v.price, 500000) * 0.05 + Math.max(0, v.price - 500000) * 0.1;
      const pc = v.dp / v.price;
      if (v.dp < min) return [h('div', { class: 'feedback bad' }, B('Not enough. '), `Minimum down on ${money(v.price)} is ${money(min)}.`)];
      const prem = pc >= 0.2 ? 0 : pc >= 0.15 ? 0.028 : pc >= 0.1 ? 0.031 : 0.04;
      const loan = (v.price - v.dp) * (1 + prem);
      return [h('div', { class: 'big-num small' }, `${(pc * 100).toFixed(1)}% down`),
        bars([{ label: 'Minimum down', value: min, color: '#9a9a95' }, { label: 'Your down', value: v.dp, color: '#15803d' }, { label: 'Insurance premium', value: (v.price - v.dp) * prem, color: '#c2410c', note: prem ? `(${(prem * 100).toFixed(2)}%)` : '(none, 20%+)' }]),
        h('p', { class: 'lead' }, ['Mortgage: ', B(money(loan)), ` → about ${money(payment(loan, 4.4, 300))}/month at 4.4% over 25 years.`])];
    },
  }),
  check: [{ q: 'Minimum down payment on a $700,000 home?', options: ['$35,000', '$45,000', '$70,000'], answer: 1, explain: '5% of $500,000 = $25,000, plus 10% of $200,000 = $20,000. Total $45,000.' }],
});

const prepay = quest({
  id: '2.4.4', title: 'Prepayments, penalties and breaking a mortgage', format: 'Prepayment savings model', level: 'Advanced', minutes: 6,
  takeaway: 'Small extra payments early save big interest and years. Breaking a fixed mortgage early can cost a big penalty, so check the rules first.',
  lead: ['Most mortgages let you prepay some each year (often 10% to 20% of the original amount) with no penalty. Extra money goes 100% to principal.'],
  points: [['Break a ', B('variable'), ' mortgage early: usually ', B('3 months of interest'), '.'], ['Break a ', B('fixed'), ' mortgage: the greater of 3 months’ interest or the ', B('IRD'), ' (interest rate differential), which can be thousands.']],
  words: [['Prepayment privilege', 'How much extra you can pay on your mortgage each year without a penalty.'], ['IRD', 'Interest rate differential: a penalty for breaking a fixed mortgage, based on the bank’s lost interest.']],
  play: calcStep({
    title: 'What does $200 extra a month do?',
    controls: [
      { key: 'P', label: 'Mortgage', min: 200000, max: 700000, step: 10000, value: 380000 },
      { key: 'extra', label: 'Extra per month', min: 0, max: 1000, step: 25, value: 200 },
    ],
    view: (v) => {
      const pm = payment(v.P, 4.4, 300);
      const run = (x) => { let b = v.P, m = 0, int = 0; while (b > 0 && m < 400) { const i = b * 4.4 / 1200; int += i; b -= pm + x - i; m++; } return { m, int }; };
      const a = run(0), b = run(v.extra);
      return [bars([{ label: 'Regular: interest', value: a.int, color: '#c2410c', note: `${(a.m / 12).toFixed(1)} yrs` }, { label: 'With extra', value: b.int, color: '#15803d', note: `${(b.m / 12).toFixed(1)} yrs` }]),
        h('p', { class: 'lead' }, ['You save ', B(money(a.int - b.int)), ' and finish ', B(((a.m - b.m) / 12).toFixed(1) + ' years'), ' early.'])];
    },
  }),
  check: [{ q: 'You want to break a fixed mortgage 2 years into a 5-year term. What should you check first?', options: ['The IRD penalty', 'Your credit card limit', 'Nothing, it’s free'], answer: 0, explain: 'Fixed-rate penalties can be large. Ask your lender for the exact number.' }],
});

const rentBuy = quest({
  id: '2.4.5', title: 'Rent vs buy in Edmonton', kind: 'game', format: 'Rent-vs-buy simulator', level: 'Advanced', minutes: 7, xp: 40,
  takeaway: 'Buying isn’t automatically better than renting. Compare the unrecoverable costs: interest, property tax and upkeep vs rent, and invest the difference if you rent.',
  lead: ['“Rent is throwing money away” is half true. Owners throw money away too: ', B('interest'), ', ', B('property tax'), ', ', B('maintenance'), ' and fees. The real question: which unrecoverable costs are lower?'],
  visual: houseSvg,
  analogy: ['Renting vs buying is like subscribing vs buying a console.', 'Buying can be cheaper long-term, but you’re on the hook for repairs, and you need the cash up front. Subscribing is flexible and someone else fixes it.'],
  points: [['Rough rule (the “5% rule”): owning costs about 5% of the home’s value a year (≈1% property tax + 1% upkeep + ~3% cost of money). If rent is less than that, renting can win.'], ['Edmonton is one of the more affordable big cities in Canada, which makes buying more doable than in Toronto or Vancouver.']],
  words: [['Unrecoverable costs', 'Money you spend and never get back: rent, mortgage interest, property tax, maintenance.']],
  play: calcStep({
    title: '10-year showdown', help: 'Buyer vs a renter who invests the down payment and any monthly savings at 6%.',
    controls: [
      { key: 'price', label: 'Home price', min: 250000, max: 700000, step: 10000, value: 420000 },
      { key: 'rent', label: 'Rent for a similar place', min: 1000, max: 3500, step: 50, value: 1800 },
      { key: 'grow', label: 'Home price growth per year', min: 0, max: 6, step: 0.5, value: 3, fmt: (v) => v + '%' },
    ],
    view: (v) => {
      const dp = v.price * 0.1, loan = (v.price - dp) * 1.031, pm = payment(loan, 4.4, 300);
      let bal = loan, port = dp, rent = v.rent, home = v.price;
      for (let m = 0; m < 120; m++) {
        const i = bal * 4.4 / 1200; bal -= pm - i;
        const own = pm + home * 0.02 / 12; // tax + upkeep
        port = port * (1 + 0.06 / 12) + Math.max(0, own - rent);
        if (m % 12 === 11) { rent *= 1.03; }
        home *= 1 + v.grow / 1200;
      }
      const buyer = home * 0.95 - bal, renter = port;
      return [bars([{ label: 'Buyer’s equity', value: buyer, color: '#1d4ed8', note: '(after 5% selling costs)' }, { label: 'Renter’s portfolio', value: renter, color: '#15803d' }]),
        h('p', { class: 'lead' }, buyer > renter ? ['Buying wins by ', B(money(buyer - renter)), ' here.'] : ['Renting and investing wins by ', B(money(renter - buyer)), ' here.']),
        h('p', { class: 'mini' }, `Owner monthly: ${money(pm + v.price * 0.02 / 12)} (mortgage + 2% for tax and upkeep). Rent rises 3%/yr.`)];
    },
  }),
  check: [{ q: 'What makes renting competitive with buying?', options: ['Renters never pay for anything', 'Renting is cheaper AND the renter invests the difference', 'Rent always goes down'], answer: 1, explain: 'Renting only wins if the renter actually invests the savings instead of spending them.' }],
});

const boss = bossQuiz({
  id: '2.4.6', title: 'Boss: Home Base', badgeName: 'Home Base',
  takeaway: 'Know your minimum down, the stress test, the term vs amortization split, and that prepaying early saves the most.',
  questions: [
    { q: 'Minimum down payment on a $450,000 home in Edmonton?', options: ['$22,500', '$45,000', '$90,000'], answer: 0, explain: '5% of $450,000 = $22,500 (all under $500k).' },
    { q: 'Jess puts 10% down on a $400,000 home. Insurance premium rate?', options: ['4.00%', '3.10%', '2.80%'], answer: 1, explain: '10%–14.99% down → 3.10% of the loan.' },
    { q: 'Contract rate 3.9%. Stress-test rate?', options: ['5.25%', '5.9%', '3.9%'], answer: 1, explain: 'Higher of 5.25% or 3.9% + 2% = 5.9%.' },
    { q: 'A 5-year term on a 25-year amortization means…', options: ['The mortgage is paid off in 5 years', 'Rate and contract last 5 years, then you renew', 'You can’t prepay for 5 years'], answer: 1, explain: 'Term = contract length. Amortization = full payoff time.' },
    { q: 'Which costs nothing in Alberta but thousands in Ontario?', options: ['Property tax', 'Land transfer tax', 'GST on resale homes'], answer: 1, explain: 'Alberta has no land transfer tax, only small title registration fees.' },
    { q: 'When do extra mortgage payments save the most interest?', options: ['Early in the mortgage', 'In the final year', 'It doesn’t matter'], answer: 0, explain: 'Early on the balance is largest, so cutting principal saves the most future interest.' },
    { q: 'Breaking a variable mortgage early usually costs…', options: ['3 months of interest', 'Nothing', 'The IRD'], answer: 0, explain: 'Variable is usually 3 months’ interest. Fixed is the greater of that or the IRD.' },
    { q: 'Renting beats buying when…', options: ['Rent is lower than owners’ unrecoverable costs and you invest the difference', 'Always', 'Never'], answer: 0, explain: 'Compare unrecoverable costs, and invest the savings.' },
  ],
});

export const module = {
  id: '2.4', name: 'Mortgages (Canadian edition)', blurb: 'Amortization, stress test, CMHC, rent vs buy', badge: 'Home Base', badgeId: 'home-base', icon: 'house',
  about: 'How Canadian mortgages really work, what you need to qualify, and an honest rent-vs-buy showdown for Edmonton.',
  preview: () => h('div', { class: 'emblem' }, houseSvg(), h('small', {}, 'Mortgages')), lessons: [basics, term, down, prepay, rentBuy, boss],
};
