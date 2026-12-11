// Module 2.3 · Loans and debt types
import { h, money, B, quest, calcStep, sortStep, bossQuiz, bars, lineChart, legend, emblem, payment, flow } from './kit.js';

const goodBad = quest({
  id: '2.3.1', title: 'Good debt vs bad debt', kind: 'game', format: 'Sort-the-debt game', minutes: 5, xp: 35,
  takeaway: 'Debt is “good” when it buys something that grows your income or net worth, at a rate lower than what it earns you. High-rate debt for stuff that loses value is bad.',
  lead: ['Not all debt is evil. Ask two questions: ', B('What does it buy?'), ' and ', B('What rate does it cost?')],
  analogy: ['Debt is borrowed XP boost.', 'Borrowing to unlock a skill that pays forever (education, a home) can pay off for years. Borrowing at 25% for skins that vanish next patch just costs you.'],
  points: [['Usually OK: low-rate debt for things that grow value or income (school, a reasonable home).'], ['Usually bad: high-rate debt for things that lose value fast (gadgets, vacations, a car you can’t afford).']],
  words: [['Good debt', 'Borrowing at a reasonable rate for something likely to raise your income or net worth.'], ['Bad debt', 'High-interest borrowing for things that lose value or don’t pay you back.']],
  play: sortStep({
    title: 'Sort the debt', prompt: 'Good, bad, or depends?',
    cards: [
      { what: 'Federal student loan for an engineering degree', a: 'g', why: 'The federal part is interest-free in Canada, and it boosts your earning power.' },
      { what: '$3,000 vacation on a 21% credit card, paying it off over a year', a: 'b', why: 'High rate, and the trip doesn’t pay you back.' },
      { what: 'A mortgage at 4.5% on a home you can afford', a: 'g', why: 'Low rate, you need housing anyway, and you build equity.' },
      { what: 'Payday loan to cover rent', a: 'b', why: 'Around $14 per $100 for two weeks. That’s hundreds of percent a year.' },
      { what: '7-year loan on a $55,000 truck when you earn $50k', a: 'b', why: 'The truck loses value fast and the payment eats your budget for years.' },
      { what: 'Line of credit at prime + 1% to start a side business', a: 'd', why: 'Could be great or terrible. Depends on the plan and how much you risk.' },
      { what: 'Buy now, pay later for new sneakers', a: 'b', why: 'Easy to stack, easy to miss a payment, and the sneakers don’t grow in value.' },
      { what: 'Borrowing to invest in stocks', a: 'd', why: 'Possible, but leverage amplifies losses too. Not for beginners.' },
    ],
    bins: [{ k: 'g', name: 'Good', hint: 'Builds value', color: '#15803d', hl: '#effaf3' }, { k: 'd', name: 'Depends', hint: 'Risky either way', color: '#d4a017', hl: '#fffbeb' }, { k: 'b', name: 'Bad', hint: 'Costs you', color: '#c2410c', hl: '#fff4ed' }],
  }),
  check: [{ q: 'Which matters more for judging a debt: what it buys or the rate?', options: ['Only what it buys', 'Only the rate', 'Both'], answer: 2, explain: 'A great thing at a terrible rate can still be bad, and a low rate on junk is still junk.' }],
});

const rates = quest({
  id: '2.3.2', title: 'Fixed vs variable rates and the Bank of Canada', format: 'Rate-path animation', level: 'Intermediate', minutes: 6,
  takeaway: 'Variable rates move with prime, which follows the Bank of Canada’s policy rate. Fixed rates stay put for the term. You trade certainty for possible savings.',
  lead: ['The ', B('Bank of Canada'), ' sets a policy rate (2.75% after its December 9, 2026 hike). Banks set their ', B('prime rate'), ' about 2.2 points above it, so around 4.95% now. Variable loans move with prime.'],
  visual: () => flow([['Bank of Canada', 'policy rate 2.75%'], ['Banks’ prime', '≈ 4.95%'], ['Your variable rate', 'prime ± something']]),
  analogy: ['Fixed is a locked loadout. Variable is a meta that shifts every patch.', 'Fixed means no surprises. Variable can be cheaper when rates fall, and hurt when they rise.'],
  points: [['A ', B('fixed rate'), ' stays the same for your term, no matter what the Bank of Canada does.'], ['A ', B('variable rate'), ' = prime ± a discount or premium. When prime moves, your rate moves.']],
  words: [['Prime rate', 'The base rate banks use for variable loans, usually about 2.2 points above the Bank of Canada policy rate.'], ['Policy rate', 'The Bank of Canada’s key interest rate. It ripples into prime, savings and loan rates.']],
  play: calcStep({
    title: '$20,000 over 5 years: fixed or variable?', help: 'Pick what the Bank of Canada does next. Variable starts lower.',
    controls: [
      { key: 'fix', label: 'Fixed rate', min: 4, max: 9, step: 0.25, value: 6.5, fmt: (v) => v + '%' },
      { key: 'path', label: 'Rates over the next 5 years', options: [['down', 'Fall 1.5%'], ['flat', 'Stay flat'], ['up', 'Rise 2%']], value: 'flat' },
    ],
    view: (v) => {
      const start = 5.95, delta = { down: -1.5, flat: 0, up: 2 }[v.path];
      const vr = Array.from({ length: 60 }, (_, m) => start + delta * Math.min(1, m / 24));
      let bal = 20000, intV = 0; const pmt0 = payment(20000, start, 60);
      vr.forEach((r, m) => { const p = payment(bal, r, 60 - m); const i = bal * r / 1200; intV += i; bal -= p - i; });
      const intF = payment(20000, v.fix, 60) * 60 - 20000;
      const s = [{ label: 'Variable rate', color: '#c2410c', values: vr.filter((_, i) => i % 6 === 0) }, { label: 'Fixed rate', color: '#1d4ed8', values: Array(10).fill(v.fix) }];
      return [legend(s), lineChart(s, { yFmt: (x) => x.toFixed(1) + '%', xLabel: (i) => Math.round(i / 2) + 'y', h: 180 }),
        bars([{ label: 'Variable interest', value: intV, color: '#c2410c' }, { label: 'Fixed interest', value: intF, color: '#1d4ed8' }]),
        h('p', { class: 'mini' }, `Variable payment starts at ${money(pmt0)}/mo and changes as rates move.`)];
    },
  }),
  check: [{ q: 'The Bank of Canada raises its policy rate by 0.25%. What happens to a variable-rate loan?', options: ['Nothing until renewal', 'Prime usually rises 0.25%, so the loan rate rises too', 'It switches to fixed'], answer: 1, explain: 'Banks move prime right after the decision, and variable rates follow.' }],
});

const loc = quest({
  id: '2.3.3', title: 'Lines of credit, HELOCs and student loans', format: 'Explainer + check', level: 'Intermediate', minutes: 5,
  takeaway: 'A LOC is flexible, cheaper-than-card borrowing you repay at your own pace, which is exactly why it’s easy to never pay off. The federal part of Canadian student loans is interest-free.',
  lead: ['A ', B('line of credit (LOC)'), ' is a pool you can borrow from and repay anytime, usually at prime + something. A ', B('HELOC'), ' is the same idea, secured by your home, so the rate is lower.'],
  points: [
    ['LOCs often only require interest payments. That flexibility is the trap: the balance can sit there for years.'],
    [B('Canada Student Loans'), ' (the federal part) have been ', B('interest-free'), ' since April 2023. Alberta’s portion has its own interest rate, so check Alberta Student Aid for the current number.'],
    ['Struggling with student loan payments? The federal ', B('Repayment Assistance Plan'), ' can lower or pause them based on income.'],
  ],
  words: [['Line of credit (LOC)', 'A borrowing limit you can draw on and repay anytime, usually at a variable rate.'], ['HELOC', 'Home equity line of credit: a line of credit secured by your home, at a lower rate.'], ['Repayment Assistance Plan', 'A federal program that reduces or pauses student loan payments if your income is low.']],
  play: sortStep({
    title: 'Which tool fits?', prompt: 'Best fit for this situation?',
    cards: [
      { what: 'Paying for university tuition', a: 's', why: 'Government student loans first: the federal part costs no interest.' },
      { what: 'Covering a $2,000 gap you’ll repay in 4 months', a: 'l', why: 'A LOC at ~prime + 2% beats a 21% card. Then pay it off fast.' },
      { what: 'Funding a $60,000 renovation as a homeowner', a: 'h', why: 'A HELOC is cheaper because your home secures it. Risky if you can’t pay, though.' },
      { what: 'Struggling with loan payments after graduating', a: 's', why: 'Apply for the Repayment Assistance Plan before you miss payments.' },
    ],
    bins: [{ k: 's', name: 'Student loan', hint: 'Government', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'l', name: 'Line of credit', hint: 'Flexible', color: '#7c3aed', hl: '#f5f3ff' }, { k: 'h', name: 'HELOC', hint: 'Home-secured', color: '#15803d', hl: '#effaf3' }],
  }),
  check: [{ q: 'Why can a line of credit be dangerous even at a lower rate than a credit card?', options: ['It’s illegal in Alberta', 'Interest-only payments let the balance sit forever', 'It always has a $500 fee'], answer: 1, explain: 'Without a payoff plan, a LOC becomes permanent debt.' }],
});

const car = quest({
  id: '2.3.4', title: 'Car loans and leasing: the real cost', kind: 'game', format: 'Lease vs buy calculator', level: 'Intermediate', minutes: 6, xp: 35,
  takeaway: 'Look at total cost, not the monthly payment. Long loans and leases hide how much you really pay. Buying reliable used and keeping it long is usually cheapest.',
  lead: ['Dealers sell the ', B('monthly payment'), ', not the price. A longer loan lowers the payment and raises what you pay overall.'],
  analogy: ['It’s like a “just $4.99” bundle.', 'Small number, so it feels cheap. Add up every $4.99 over 7 years and you’ve paid for the game three times.'],
  points: [['A ', B('lease'), ' is renting: lower payments, but you own nothing after, and there are km limits and wear fees.'], ['A ', B('loan'), ' means you own it. Shorter loans cost less interest. Cars lose roughly 15% to 20% of value a year early on.'], ['Alberta has no PST, so you pay 5% GST on the car.']],
  words: [['Depreciation', 'How much value something loses over time. New cars lose a lot in the first few years.'], ['Lease', 'Renting a car for a set term. Lower payments, but you own nothing at the end.']],
  play: calcStep({
    title: 'Same car, three ways', help: 'Total cost after 6 years (payments + what you’d still own).',
    controls: [
      { key: 'price', label: 'Car price (before 5% GST)', min: 15000, max: 70000, step: 1000, value: 38000 },
      { key: 'rate', label: 'Loan rate', min: 0, max: 12, step: 0.25, value: 6.99, fmt: (v) => v + '%' },
      { key: 'term', label: 'Loan term', options: [[48, '4 yrs'], [72, '6 yrs'], [96, '8 yrs']], value: 72 },
    ],
    view: (v) => {
      const P = v.price * 1.05, pm = payment(P, v.rate, v.term);
      const paid6 = pm * Math.min(72, v.term), owed6 = v.term > 72 ? pm * (v.term - 72) : 0;
      const value6 = v.price * 0.85 ** 6;
      const buyCost = paid6 + owed6 - value6;
      const lease = P * 0.016 * 72 - 0; // rough: ~1.6% of price per month, no car at the end
      const used = v.price * 0.55 * 1.05 * 1.12 - v.price * 0.55 * 0.85 ** 6;
      return [h('div', { class: 'big-num small' }, `${money(pm)}/month for ${v.term / 12} years`),
        bars([{ label: 'Buy new (net)', value: buyCost, color: '#1d4ed8' }, { label: 'Lease new 6 yrs', value: lease, color: '#c2410c' }, { label: 'Buy 3-yr-old used', value: used, color: '#15803d' }]),
        h('p', { class: 'mini' }, `Interest alone: ${money(pm * v.term - P)}. Rough model: 15%/yr depreciation; lease ≈ 1.6% of price a month.`)];
    },
  }),
  check: [{ q: 'A dealer says “I can get your payment down to $450 if we go 96 months.” What’s happening?', options: ['You’re saving money', 'Same car, longer loan, more total interest', 'The car got cheaper'], answer: 1, explain: 'Stretching the term lowers the payment but raises the total cost, and you’ll likely owe more than the car is worth for years.' }],
});

const traps = quest({
  id: '2.3.5', title: 'Buy now pay later and payday loans', kind: 'game', format: 'Spot-the-trap quiz', minutes: 5, xp: 35,
  takeaway: 'Payday loans cost up to $14 per $100 for about two weeks, which is hundreds of percent a year. BNPL is fine only if it’s 0% and you’d pay cash anyway.',
  lead: ['Some debt is built to trap you. The two big ones: ', B('payday loans'), ' and stacked ', B('buy now, pay later'), ' plans.'],
  analogy: ['Pay-to-win loot boxes.', 'Tiny cost each time, designed so you keep coming back, and the house always wins.'],
  points: [
    ['Payday loans: the federal cap is ', B('$14 per $100'), ' borrowed. For a two-week loan, that’s roughly ', B('365% a year'), '.'],
    ['BNPL (Afterpay, Klarna, PayBright and others): splits a purchase into payments. Often 0%, but late fees add up and it makes overspending easy.'],
    ['Better options: emergency fund, a credit union small loan, talking to your landlord, or a non-profit credit counsellor.'],
  ],
  words: [['Payday loan', 'A short, very expensive loan meant to be repaid on your next payday.'], ['Buy now, pay later (BNPL)', 'Splitting a purchase into instalments, often interest-free, with fees if you miss one.']],
  play: sortStep({
    title: 'Trap or fine?', prompt: 'Is this a trap?',
    cards: [
      { what: 'Borrow $500 until payday, pay back $570 in 2 weeks', a: 't', why: '$70 on $500 is $14 per $100. Repeat that all year and it’s over 300% annual.' },
      { what: '4 interest-free payments for a $200 jacket you already budgeted for', a: 'f', why: 'If it’s truly 0% and already in the budget, it’s basically paying cash in slices.' },
      { what: 'Five different BNPL plans running at once', a: 't', why: 'Stacking is how people lose track and get hit with late fees.' },
      { what: 'Rent-to-own TV for $25 a week for 2 years', a: 't', why: 'You’d pay $2,600 for a TV that costs $700 in a store.' },
      { what: 'Using your emergency fund for a surprise bill', a: 'f', why: 'That’s exactly what it’s for. Then rebuild it.' },
      { what: '“No credit check, instant cash, low weekly payments!”', a: 't', why: 'No credit check usually means very high rates. Red flag.' },
    ],
    bins: [{ k: 't', name: 'Trap', hint: 'Walk away', color: '#c2410c', hl: '#fff4ed' }, { k: 'f', name: 'Fine', hint: 'OK if planned', color: '#15803d', hl: '#effaf3' }],
  }),
  check: [{ q: 'A payday loan charges $14 on $100 for 14 days. About what yearly rate is that?', options: ['14%', '36%', '365%'], answer: 2, explain: '$14 every two weeks, 26 times a year ≈ 364%. Way above any credit card.' }],
});

const boss = bossQuiz({
  id: '2.3.6', title: 'Boss: Debt Detective', badgeName: 'Debt Detective',
  takeaway: 'Judge debt by what it buys and what it costs, watch total cost not the monthly payment, and stay away from payday loans.',
  questions: [
    { q: 'Prime is 4.95%. Sam’s variable loan is prime + 1%. The Bank of Canada cuts its rate by 0.5%. Sam’s new rate?', options: ['5.95%', '5.45%', '4.95%'], answer: 1, explain: 'Prime usually drops by the same 0.5% to 4.45%, plus 1% = 5.45%.' },
    { q: 'Which is usually the best tool for university tuition?', options: ['A credit card', 'Government student loans', 'A payday loan'], answer: 1, explain: 'The federal part is interest-free, and repayment help exists.' },
    { q: 'Lina borrows $300 at $14 per $100 for two weeks. How much does she repay?', options: ['$314', '$342', '$400'], answer: 1, explain: '$14 × 3 = $42 in fees. $342 total, for two weeks.' },
    { q: 'Same $30,000 car loan at 7%. 4 years or 8 years: which costs more interest?', options: ['4 years', '8 years', 'Same'], answer: 1, explain: 'Longer term = lower payment, but you pay interest for twice as long (~$4.5k vs ~$9.3k).' },
    { q: 'What’s the main risk of a line of credit?', options: ['It has the highest rate of any debt', 'Interest-only payments mean it can stay forever', 'It can’t be repaid early'], answer: 1, explain: 'Flexible is great until you never pay it down.' },
    { q: 'Which is most like “good debt”?', options: ['A 4.5% mortgage on an affordable home', 'A 25% store card for a TV', 'BNPL for concert tickets'], answer: 0, explain: 'Low rate, needed asset, builds equity.' },
    { q: 'Fixed or variable: which gives payment certainty?', options: ['Fixed', 'Variable', 'Neither'], answer: 0, explain: 'Fixed locks your rate for the term.' },
    { q: 'Alberta car purchase: what sales tax do you pay?', options: ['5% GST only', '13% HST', '5% GST + 7% PST'], answer: 0, explain: 'Alberta has no PST, so just the 5% GST.' },
  ],
});

export const module = {
  id: '2.3', name: 'Loans and debt types', blurb: 'Good vs bad debt, rates, cars, traps', badge: 'Debt Detective', badgeId: 'debt-detective', icon: 'chain',
  about: 'Learn which debt is a tool and which is a trap, how rates move, and how to see the real cost of a loan.',
  preview: emblem('⛓', 'Loans and rates', '#7c3aed'), lessons: [goodBad, rates, loc, car, traps, boss],
};
