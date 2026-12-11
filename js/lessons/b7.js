// Branch 7 · Growing wealth (the roadmap)
import './deep7.js';
import { h, money, B, quest, calcStep, sortStep, tfStep, orderStep, bossQuiz, bars, stackBar, flow, table, emblem, award, ask, lineChart, legend } from './kit.js';
import { rng, normal } from './b5.js';
import { incomeTax } from './tax.js';

const pct = (x) => Math.round(x * 1000) / 10 + '%';
// Years until savings can cover spending at a 4% withdrawal rate, 5% real return.
function yearsToFI(rate, start = 0) {
  const save = rate, spend = 1 - rate, target = spend * 25; let v = start, y = 0;
  while (v < target && y < 80) { v = v * 1.05 + save; y++; }
  return y;
}

// ===================================================================
// 7.1 Goals and planning
// ===================================================================
const goals = quest({
  id: '7.1.1', title: 'Setting money goals: short, medium, long', kind: 'game', format: 'Goal-builder game', minutes: 5, xp: 35,
  takeaway: 'Short goals (under 3 years) stay safe in cash. Medium goals (3–10 years) can take some risk. Long goals (10+ years) belong in investments.',
  lead: ['A goal with a ', B('dollar amount'), ' and a ', B('date'), ' tells you exactly how much to save and where to keep it.'],
  analogy: ['Goals are your quest log.', 'Side quests (a trip), main quests (a home), and the final boss (retirement) each need different gear.'],
  words: [['Time horizon', 'How long until you need the money. It decides how much risk you can take.']],
  play: sortStep({ title: 'Sort the goals', prompt: 'Which time frame?', cards: [
    { what: 'Japan trip next spring', a: 's', why: 'Under 3 years: keep it in a HISA or GIC.' }, { what: 'Condo down payment in 5 years', a: 'm', why: 'Medium: FHSA, mostly conservative investments.' },
    { what: 'Retirement', a: 'l', why: 'Long: invested, mostly stocks.' }, { what: 'New gaming PC in 8 months', a: 's', why: 'Short: cash.' },
    { what: 'Kids’ education (someday)', a: 'l', why: 'Long: RESP when it’s real.' }, { what: 'Car replacement in 6 years', a: 'm', why: 'Medium: sinking fund, some balanced investing.' },
  ], bins: [{ k: 's', name: 'Short', hint: '< 3 yrs', color: '#15803d', hl: '#effaf3' }, { k: 'm', name: 'Medium', hint: '3–10 yrs', color: '#d4a017', hl: '#fffbeb' }, { k: 'l', name: 'Long', hint: '10+ yrs', color: '#1d4ed8', hl: '#eef3ff' }] }),
});

const order = quest({
  id: '7.1.2', title: 'The order of operations', format: 'Flowchart', minutes: 5,
  takeaway: 'Starter emergency fund → kill high-interest debt → grab any employer match → full emergency fund → FHSA/TFSA/RRSP → taxable investing.',
  lead: ['Every new dollar has a best next job. This order (popular in Canadian personal finance) handles most situations.'],
  visual: () => flow([['1', '$1k starter fund'], ['2', 'Kill 10%+ debt'], ['3', 'Employer match'], ['4', '3–6 mo fund'], ['5', 'FHSA / TFSA / RRSP'], ['6', 'Taxable account']]),
  analogy: ['It’s a skill tree.', 'You learn the basics before the advanced skills, because each one protects the next.'],
  words: [['Order of operations', 'A priority list for where each extra dollar should go.']],
  play: orderStep({ title: 'Put the money moves in order', items: ['Starter emergency fund', 'Pay off high-interest debt', 'Take the employer match', 'Full emergency fund', 'Fill FHSA / TFSA / RRSP', 'Invest in a taxable account'] }),
});

const savingsRate = quest({
  id: '7.1.3', title: 'Savings rate: the number that matters most', format: 'Savings-rate slider', level: 'Intermediate', minutes: 5,
  takeaway: 'Your savings rate decides how fast you can reach financial independence far more than your investment returns. 10% → ~50 years; 50% → ~17 years.',
  lead: ['Early on, the % of income you save matters much more than squeezing an extra 1% of return.'],
  words: [['Financial independence', 'Having enough invested that returns can cover your spending without a job.']],
  play: calcStep({
    title: 'Savings rate vs years to independence', help: 'From $0, 5% real return, retire when savings = 25× spending (4% rule).',
    controls: [{ key: 'r', label: 'Savings rate', min: 5, max: 75, step: 5, value: 20, fmt: (v) => v + '%' }],
    view: (v) => { const pts = [5, 10, 15, 20, 30, 40, 50, 60, 70].map((r) => ({ label: r + '%', value: yearsToFI(r / 100), color: r === v.r ? '#c2410c' : '#93c5fd' })); return [h('div', { class: 'big-num small' }, `${yearsToFI(v.r / 100)} years`), bars(pts, { fmt: (x) => x + ' yrs', max: 66 })]; },
  }),
});

const creep = quest({
  id: '7.1.4', title: 'Lifestyle creep', kind: 'game', format: 'Raise game', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'When income rises, save at least half of every raise. Lifestyle creep turns raises into higher bills instead of freedom.',
  lead: [B('Lifestyle creep'), ' = spending rises as income rises, so you never feel richer.'],
  analogy: ['It’s power creep.', 'Every patch buffs your gear, but the mobs scale up too, so the game never actually gets easier.'],
  words: [['Lifestyle creep', 'Spending more as you earn more, so savings don’t grow.']],
  play: calcStep({
    title: 'You get a $10,000 raise (after tax ≈ $6,700)', controls: [{ key: 'keep', label: 'Share of the raise you save', min: 0, max: 100, step: 10, value: 50, fmt: (v) => v + '%' }],
    view: (v) => { const yearly = 6700 * v.keep / 100; let tot = 0; for (let y = 0; y < 20; y++) tot = tot * 1.06 + yearly; return [h('div', { class: 'big-num small' }, money(tot)), h('p', { class: 'mini' }, `Saving ${money(yearly)}/yr of the raise for 20 years at 6%.`)]; },
  }),
});

const boss71 = bossQuiz({ id: '7.1.5', title: 'Boss: Goal Getter', badgeName: 'Goal Getter', questions: [
  { q: 'Money for a trip in 10 months goes…', options: ['In stocks', 'In a HISA or GIC', 'In crypto'], answer: 1, explain: 'Short-term = safe.' },
  { q: 'Which comes first?', options: ['Taxable investing', 'Paying off a 21% credit card', 'RRSP'], answer: 1, explain: 'Debt at 21% is a guaranteed 21% “return” to pay off.' },
  { q: 'Your employer matches 50% of RRSP contributions up to 4%. You…', options: ['Ignore it', 'Grab the full match early', 'Wait until 40'], answer: 1, explain: 'Instant 50% return.' },
  { q: 'Biggest lever early in your career?', options: ['Savings rate', 'Picking the perfect fund', 'Timing the market'], answer: 0, explain: 'How much you save beats how you invest at the start.' },
  { q: 'Lifestyle creep means…', options: ['Spending rises with income', 'Rent goes up', 'Inflation'], answer: 0, explain: 'You earn more, spend more, save the same.' },
  { q: 'A 50% savings rate reaches independence in about…', options: ['17 years', '40 years', '5 years'], answer: 0, explain: 'Roughly 17 years from zero at 5% real.' },
], takeaway: 'Name your goals, follow the order of operations, and protect your savings rate.' });

// ===================================================================
// 7.2 Growing income
// ===================================================================
const human = quest({
  id: '7.2.1', title: 'Your career is your biggest asset', format: 'Human-capital visual', level: 'Intermediate', minutes: 4,
  takeaway: 'At 23, your future earnings (human capital) are worth far more than any portfolio. Investing in skills and raises can beat any investment return.',
  lead: ['Add up 40 years of future paycheques and you’re probably sitting on a ', B('multi-million-dollar asset'), ': you.'],
  visual: () => bars([{ label: 'Future earnings (human capital)', value: 2800000, color: '#1d4ed8' }, { label: 'Typical 23-year-old’s investments', value: 12000, color: '#15803d' }]),
  points: [['A 10% raise on $75k is $7,500 a year, every year. Getting that from investments would need $187,500 invested at 4%.']],
  words: [['Human capital', 'The present value of everything you’ll earn from working. Usually your biggest asset when young.']],
  check: [{ q: 'A $5,000 raise is like owning how much invested at 4%?', options: ['$5,000', '$125,000', '$20,000'], answer: 1, explain: '$5,000 ÷ 4% = $125,000.' }],
});

const offers = quest({
  id: '7.2.2', title: 'Comparing job offers: total compensation', kind: 'game', format: 'Offer-comparison game', level: 'Intermediate', minutes: 6, xp: 40,
  takeaway: 'Compare total comp: salary + bonus + RSUs + ESPP discount + pension/RRSP match + benefits. A lower salary can be the better offer.',
  lead: ['Tech offers come in pieces. Learn to add them up.'],
  points: [[B('RSUs'), ': company shares that vest over time. Taxed as income when they vest.'], [B('ESPP'), ': buy company stock at a discount (often 10%–15%).'], [B('Pension / RRSP match'), ': free money, often 3%–6% of salary.']],
  words: [['RSU', 'Restricted stock units: company shares granted to you that vest over time.'], ['ESPP', 'Employee stock purchase plan: buy company shares at a discount through payroll.'], ['Total compensation', 'Everything you get paid: salary, bonus, equity, matches and benefits.']],
  play: calcStep({
    title: 'Offer A vs Offer B (yearly)', need: 2,
    controls: [
      { key: 'sa', label: 'A: salary', min: 60000, max: 160000, step: 1000, value: 95000 },
      { key: 'ra', label: 'A: RSUs per year', min: 0, max: 60000, step: 1000, value: 0 },
      { key: 'sb', label: 'B: salary', min: 60000, max: 160000, step: 1000, value: 88000 },
      { key: 'rb', label: 'B: RSUs per year', min: 0, max: 60000, step: 1000, value: 15000 },
    ],
    view: (v) => {
      const A = v.sa + v.ra + v.sa * 0.02, Bt = v.sb + v.rb + v.sb * 0.05 + v.sb * 0.1 * 0.15;
      if (Math.abs(A - Bt) > 0) award('negotiator', 'Negotiator');
      return [bars([{ label: 'Offer A total', value: A, color: '#1d4ed8', note: '2% RRSP match' }, { label: 'Offer B total', value: Bt, color: '#15803d', note: '5% match + ESPP' }]),
        h('p', { class: 'lead' }, [B(A > Bt ? 'Offer A' : 'Offer B'), ` wins by ${money(Math.abs(A - Bt))} a year.`]), h('p', { class: 'mini' }, 'B’s ESPP: 15% discount on 10% of salary. RSUs carry stock risk, so value them a bit lower than cash.')];
    },
  }),
});

const negotiate = quest({
  id: '7.2.3', title: 'Negotiating, and side income', kind: 'game', format: 'True/false round', level: 'Intermediate', minutes: 4, xp: 35,
  takeaway: 'Always negotiate (politely, with data). Raises compound for your whole career. Side income is great, but report it (Branch 4.5).',
  lead: ['One 10-minute conversation can be worth more than years of coupon clipping.'],
  play: tfStep({ cards: [
    ['Negotiating an offer often gets withdrawn.', false, 'Rare when done politely. Most employers expect it.'],
    ['A $5k higher starting salary can be worth $200k+ over a career.', true, 'Future raises are percentages of a bigger base.'],
    ['You should share your current salary first.', false, 'Let them make the first number when possible, and research ranges.'],
    ['Side income doesn’t need to be reported if it’s small.', false, 'All income is reportable (T2125).'],
    ['RSUs are taxed as employment income when they vest.', true, 'Then later growth is a capital gain.'],
  ] }),
});

const boss72 = bossQuiz({ id: '7.2.4', title: 'Boss: Income Builder', badgeName: 'Income Builder', questions: [
  { q: 'Human capital is…', options: ['Your future earning power', 'Your TFSA', 'Your car'], answer: 0, explain: 'Usually your biggest asset young.' },
  { q: 'Offer: $90k + 6% RRSP match vs $93k + no match. Better on paper?', options: ['$90k + match (~$95.4k)', '$93k', 'Same'], answer: 0, explain: '6% of $90k = $5,400.' },
  { q: 'RSUs are taxed…', options: ['As income when they vest', 'Never', 'Only when sold'], answer: 0, explain: 'Vesting = income.' },
  { q: 'An ESPP with a 15% discount gives you…', options: ['Stock at 85% of price', 'Free stock', 'A bond'], answer: 0, explain: 'Built-in gain, plus stock risk.' },
  { q: 'Best negotiating move?', options: ['Research ranges and ask politely', 'Accept immediately', 'Threaten to quit'], answer: 0, explain: 'Data + manners.' },
  { q: 'Why do early raises matter so much?', options: ['Future raises build on a bigger base', 'They don’t', 'Tax-free'], answer: 0, explain: 'Compounding, again.' },
], takeaway: 'Grow your earning power and count every piece of an offer.' });

// ===================================================================
// 7.3 Big life decisions
// ===================================================================
const carChoice = quest({
  id: '7.3.1', title: 'Buying a car: new, used or lease', kind: 'game', format: 'Scenario game', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'A reliable 2–4-year-old car, paid off and kept long, is usually cheapest. Leasing suits people who want a new car every few years and accept paying for it.',
  lead: ['Cars are the biggest money leak for most young Canadians. (Revisit 2.3.4 for the calculator.)'],
  play: sortStep({ title: 'Best choice?', prompt: 'Which fits best?', cards: [
    { what: 'Drives 25,000 km/year, keeps cars 10 years', a: 'u', why: 'High km and long ownership: buy (used or new) and keep it. Leases punish high km.' },
    { what: 'Wants the newest model every 3 years, low km', a: 'l', why: 'Leasing fits this lifestyle, as long as they know it’s the priciest way to drive.' },
    { what: 'Tight budget, needs reliable transport', a: 'u', why: 'A reliable used car, cash or short loan.' },
    { what: 'Has $40k cash, wants a car for 12+ years, loves new-car warranty', a: 'n', why: 'Buying new and keeping it a long time is reasonable.' },
  ], bins: [{ k: 'u', name: 'Buy used', hint: '', color: '#15803d', hl: '#effaf3' }, { k: 'n', name: 'Buy new', hint: '', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'l', name: 'Lease', hint: '', color: '#c2410c', hl: '#fff4ed' }] }),
});

const homeAgain = quest({
  id: '7.3.2', title: 'Buying a home vs renting (the roadmap view)', format: 'Decision checklist', level: 'Intermediate', minutes: 4,
  takeaway: 'Buy when you’ll stay 5+ years, have the down payment plus a fund for repairs and closing costs, and the monthly cost fits. Otherwise rent and invest the difference.',
  lead: ['Module 2.4 had the math. Here’s the readiness checklist.'],
  play: orderStep({ title: 'Home-buying readiness, in order', items: ['Emergency fund in place', 'High-interest debt gone', 'Down payment saved (FHSA!)', 'Extra 1.5%–4% for closing costs', 'Pre-approval with the stress test', 'Plan to stay 5+ years'] }),
});

const couples = quest({
  id: '7.3.3', title: 'Money and relationships', kind: 'game', format: 'Scenario game', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Talk numbers early: income, debt, goals. Many couples use “yours, mine and ours” accounts. Split shared costs fairly, which can mean by income, not 50/50.',
  lead: ['Money is one of the top things couples fight about. A few habits prevent most of it.'],
  points: [[B('Yours, mine, ours'), ': a joint account for shared bills, plus personal accounts for guilt-free spending.'], [B('Proportional split'), ': if one earns 60% of household income, they cover 60% of shared costs.'], ['In Alberta, living together for 3+ years (or with a child) can create an ', B('adult interdependent relationship'), ' with legal money rights.']],
  words: [['Adult interdependent partner', 'Alberta’s term for a common-law-style partner, with property and support rights.'], ['Joint account', 'A bank account owned by two people, often used for shared bills.']],
  play: [ask({ q: 'Alex earns $90k, Sam earns $60k. Shared costs are $3,000/month. A proportional split means Alex pays…', options: ['$1,500', '$1,800', '$2,000'], answer: 1, explain: 'Alex earns 60% of $150k, so pays 60% × $3,000 = $1,800.' })],
});

const boss73 = bossQuiz({ id: '7.3.4', title: 'Boss: Life Planner', badgeName: 'Life Planner', questions: [
  { q: 'Usually the cheapest way to drive?', options: ['Lease a new car every 3 years', 'Buy reliable used, keep it long', 'Finance a new truck for 8 years'], answer: 1, explain: 'Depreciation is the biggest cost.' },
  { q: 'Before buying a home, you should plan to stay at least…', options: ['1 year', '5 years', 'Forever'], answer: 1, explain: 'Buying and selling costs need time to pay off.' },
  { q: 'Closing costs in Alberta are typically…', options: ['~1.5%–4% of price', '15%', '$0'], answer: 0, explain: 'Legal, inspection, title, moving. No land transfer tax in Alberta.' },
  { q: '“Yours, mine, ours” means…', options: ['Joint account for shared stuff plus personal accounts', 'No joint money', 'Only one account'], answer: 0, explain: 'Shared bills + personal freedom.' },
  { q: 'Earn $70k vs partner’s $30k. Proportional share of $2,000 rent?', options: ['$1,000', '$1,400', '$1,700'], answer: 1, explain: '70% × $2,000.' },
  { q: 'Leasing suits someone who…', options: ['Drives a lot and keeps cars forever', 'Wants a new car often and drives little', 'Is on a tight budget'], answer: 1, explain: 'And accepts paying a premium.' },
], takeaway: 'Big decisions: run the numbers, then the checklist.' });

// ===================================================================
// 7.4 Financial independence and retirement
// ===================================================================
const fire = quest({
  id: '7.4.1', title: 'FIRE and the 4% rule (Canadian caveats)', format: 'Calculator', level: 'Intermediate', minutes: 6,
  takeaway: 'The 4% rule: you can likely withdraw 4% of your portfolio in year one (then adjust for inflation) for ~30 years. Your number ≈ 25× yearly spending. Early retirees should plan lower, around 3.25%–3.5%.',
  lead: [B('FIRE'), ' = financial independence, retire early. The famous shortcut: you need about ', B('25×'), ' your yearly spending invested.'],
  points: [['Based on US history over 30-year retirements. Longer retirements, higher fees, or lower future returns mean a lower safe rate.'], ['Canadian caveats: RRSP withdrawals are taxed, and CPP/OAS reduce what you need later.']],
  words: [['4% rule', 'A guideline: withdraw 4% of your portfolio in year one, adjusting for inflation after, for a ~30-year retirement.'], ['FIRE', 'Financial independence, retire early.']],
  play: calcStep({
    title: 'What’s your number?', controls: [{ key: 'sp', label: 'Yearly spending in retirement', min: 20000, max: 120000, step: 1000, value: 45000 }, { key: 'wr', label: 'Withdrawal rate', options: [[4, '4%'], [3.5, '3.5%'], [3.25, '3.25%']], value: 4 }],
    view: (v) => [h('div', { class: 'big-num small' }, money(v.sp / (v.wr / 100))), h('p', { class: 'mini' }, `${money(v.sp)} ÷ ${v.wr}%. Before CPP/OAS and taxes.`)],
  }),
});

const cppOas = quest({
  id: '7.4.2', title: 'CPP, OAS and pensions', format: 'Stacked-income visual', level: 'Intermediate', minutes: 5,
  takeaway: 'Retirement income stacks: CPP (based on your work history), OAS (based on years in Canada), workplace pensions, and your own savings. Delaying CPP to 70 raises it 42%.',
  lead: ['You won’t fund retirement alone. Canada has two public layers.'],
  visual: () => stackBar([{ label: 'CPP (avg-ish)', value: 950, color: '#7c3aed' }, { label: 'OAS', value: 740, color: '#1d4ed8' }, { label: 'Workplace pension', value: 600, color: '#d4a017' }, { label: 'Your savings', value: 2000, color: '#15803d' }]),
  points: [['Monthly example. CPP max at 65 is roughly $1,500/month in 2026, but most people get less.'], [B('CPP'), ': start at 60 (−36%) up to 70 (+42%).'], [B('OAS'), ': from 65, about $740/month, clawed back above ~$95k of income.']],
  words: [['OAS', 'Old Age Security: a monthly payment from 65 based on years lived in Canada.'], ['OAS clawback', 'OAS is reduced by 15% of income above a threshold (about $95k in 2026).']],
  check: [{ q: 'Delaying CPP from 65 to 70 increases it by about…', options: ['10%', '42%', '100%'], answer: 1, explain: '0.7% per month × 60 months = 42%.' }],
});

const sequence = quest({
  id: '7.4.3', title: 'Sequence-of-returns risk', kind: 'game', format: 'Monte Carlo simulator', level: 'Advanced', minutes: 6, xp: 40,
  takeaway: 'The same average return can succeed or fail depending on when the bad years hit. A crash right after you retire is the most dangerous. Flexible spending and a cash buffer help.',
  lead: ['Two retirees get the same average return. One gets the crash in year 1, the other in year 20. Guess who runs out.'],
  words: [['Sequence-of-returns risk', 'The risk that bad returns early in retirement drain a portfolio even if long-run averages are fine.'], ['Monte Carlo simulation', 'Running thousands of random scenarios to estimate the odds of an outcome.']],
  play: calcStep({
    title: '200 random 30-year retirements', help: '$1M, 70/30 portfolio, withdrawals rise with inflation.',
    controls: [{ key: 'wr', label: 'Starting withdrawal', min: 2.5, max: 6, step: 0.25, value: 4, fmt: (v) => v + '%' }],
    view: (v) => {
      const r = rng(42); let ok = 0; const show = [];
      for (let k = 0; k < 200; k++) { let b = 1e6; const w = 1e6 * v.wr / 100; const path = [b]; for (let y = 0; y < 30; y++) { b = Math.max(0, (b - w) * (1 + 0.045 + normal(r) * 0.12)); path.push(Math.min(b, 2.5e6)); } if (b > 0) ok++; if (k < 8) show.push(path); }
      const cols = ['#1d4ed8', '#c2410c', '#15803d', '#7c3aed', '#d4a017', '#0f766e', '#be123c', '#5c5c58'];
      return [h('div', { class: 'big-num small', style: { color: ok / 200 > 0.85 ? '#15803d' : '#c2410c' } }, `${Math.round(ok / 2)}% succeed`), lineChart(show.map((p, i) => ({ label: 'run', color: cols[i], values: p })), { xLabel: (i) => 'yr ' + i, h: 200 })];
    },
  }),
});

const withdrawOrder = quest({
  id: '7.4.4', title: 'Withdrawal order in retirement', format: 'Order game', level: 'Advanced', minutes: 4,
  takeaway: 'A common approach: draw down RRSP/RRIF in lower-income years (before CPP/OAS), use taxable accounts, and save the TFSA for last or for big one-off costs. It depends on your situation.',
  lead: ['Which account you pull from first changes your lifetime tax bill and OAS clawback.'],
  points: [['RRSP withdrawals are taxable and count for OAS clawback; TFSA withdrawals don’t.'], ['Many plans “melt down” the RRSP in early retirement while income is low.']],
  play: orderStep({ title: 'A common withdrawal order', items: ['RRSP/RRIF early, while income is low', 'Non-registered (taxable) accounts', 'TFSA last (tax-free, flexible)'], why: 'Not a law, just a common starting point. Real plans are personal.' }),
});

const boss74 = bossQuiz({ id: '7.4.5', title: 'Boss: Freedom Planner', badgeName: 'Freedom Planner', questions: [
  { q: 'Spending $40k a year. 4% rule number?', options: ['$400k', '$1M', '$160k'], answer: 1, explain: '25 × $40k.' },
  { q: 'For a 45-year early retirement, a safer rate is about…', options: ['3.25%–3.5%', '6%', '8%'], answer: 0, explain: 'Longer retirements need lower rates.' },
  { q: 'Start CPP at 60 means…', options: ['36% less', '42% more', 'The same'], answer: 0, explain: '0.6% less per month early.' },
  { q: 'OAS depends on…', options: ['Years living in Canada', 'Your salary', 'Your RRSP'], answer: 0, explain: 'Residency, with an income clawback.' },
  { q: 'Most dangerous time for a crash?', options: ['Right after retiring', 'At age 25', 'Doesn’t matter'], answer: 0, explain: 'Sequence-of-returns risk.' },
  { q: 'Withdrawals from which account don’t affect OAS clawback?', options: ['TFSA', 'RRIF', 'Pension'], answer: 0, explain: 'TFSA withdrawals aren’t income.' },
], takeaway: 'Know your number, stack CPP and OAS, and plan for bad timing.' });

// ===================================================================
// 7.5 Protecting what you build
// ===================================================================
const scams = quest({
  id: '7.5.1', title: 'Scams and fraud', kind: 'game', format: 'Spot-the-scam game', minutes: 5, xp: 35,
  takeaway: 'The CRA never demands gift cards or crypto. Guaranteed high returns don’t exist. Urgency + secrecy + unusual payment = scam.',
  lead: ['Scammers love young investors and new taxpayers. Three red flags cover most of them: ', B('urgency'), ', ', B('secrecy'), ', and ', B('weird payment methods'), '.'],
  words: [['Pump and dump', 'Hyping a small stock to push up the price, then selling on the buyers.'], ['Phishing', 'Fake messages that trick you into giving passwords or money.']],
  play: sortStep({ title: 'Scam or legit?', prompt: 'Scam or legit?', badge: ['scam-spotter', 'Scam Spotter'], cards: [
    { what: 'Call: “CRA here, pay your tax debt in gift cards or you’ll be arrested today”', a: 's', why: 'The CRA never asks for gift cards, crypto or threatens arrest.' },
    { what: 'Text: “Your Wealthsimple account is locked, log in here: wea1thsimple-help.co”', a: 's', why: 'Fake domain. Open the app yourself instead of tapping links.' },
    { what: 'Discord: “This penny stock will 10× by Friday, buy now!”', a: 's', why: 'Classic pump and dump.' },
    { what: 'Your Notice of Assessment appears in CRA My Account', a: 'l', why: 'Legit, in the official portal you logged into yourself.' },
    { what: '“Guaranteed 3% per week” crypto trading bot', a: 's', why: 'That works out to over 300% a year. No real investment can promise that.' },
    { what: 'Your bank calls and asks you to read back the 2FA code', a: 's', why: 'Real banks never ask for your codes.' },
  ], bins: [{ k: 's', name: 'Scam', hint: 'Hang up', color: '#b91c1c', hl: '#fef2f2' }, { k: 'l', name: 'Legit', hint: 'OK', color: '#15803d', hl: '#effaf3' }] }),
});

const advisors = quest({
  id: '7.5.2', title: 'Advisors: fee-only planners vs salespeople', kind: 'game', format: 'Who-to-trust game', level: 'Intermediate', minutes: 4, xp: 35,
  takeaway: 'Ask how they’re paid. Fee-only planners charge you directly and don’t earn commissions. “Free” advice is often paid through high product fees.',
  lead: ['“Financial advisor” isn’t one job. The key question: ', B('How do you get paid?')],
  points: [[B('Fee-only planner'), ': you pay hourly or flat. No product commissions.'], [B('Commission-based'), ': paid by the products they sell, which can bias advice.'], ['Look for credentials like CFP or QAFP, and check registration on the CSA’s National Registration Search.']],
  words: [['Fee-only planner', 'A financial planner paid directly by you, not through product commissions.'], ['CFP', 'Certified Financial Planner: a recognized planning credential.']],
  play: tfStep({ cards: [
    ['“My advice is free” usually means it’s paid some other way.', true, 'Often through fund fees or commissions.'],
    ['Anyone can call themselves a “financial advisor” in some provinces.', true, 'Titles are only partly regulated; check credentials and registration.'],
    ['A fee-only planner earns commissions on what they sell you.', false, 'That’s the point of fee-only.'],
    ['It’s rude to ask an advisor how they’re paid.', false, 'It’s the first question you should ask.'],
  ] }),
});

const estate = quest({
  id: '7.5.3', title: 'Estate basics: wills, beneficiaries, power of attorney', format: 'Checklist', level: 'Advanced', minutes: 4,
  takeaway: 'A will, named beneficiaries (or TFSA successor holder), an enduring power of attorney and a personal directive cover most people in Alberta.',
  lead: ['Module 1.3 introduced wills. As you build wealth, add the other two Alberta documents.'],
  points: [[B('Will'), ': who gets what, and who’s in charge (executor).'], [B('Enduring power of attorney'), ': who handles your money if you can’t.'], [B('Personal directive'), ': who makes health decisions if you can’t (Alberta’s term).'], ['Name beneficiaries on RRSPs and a successor holder on your TFSA where allowed.']],
  words: [['Enduring power of attorney', 'A legal document letting someone manage your finances if you’re unable to.'], ['Personal directive', 'Alberta’s document naming who makes personal and health decisions for you if you can’t.']],
  check: [{ q: 'Which Alberta document covers money decisions if you’re incapacitated?', options: ['Personal directive', 'Enduring power of attorney', 'Will'], answer: 1, explain: 'A will only applies after death.' }],
});

const boss75 = bossQuiz({ id: '7.5.4', title: 'Boss: Guardian', badgeName: 'Wealth Guardian', questions: [
  { q: 'The CRA asks you to pay in Bitcoin. This is…', options: ['Normal', 'A scam', 'A new rule'], answer: 1, explain: 'Never legit.' },
  { q: '“Guaranteed 20% a month” is…', options: ['A great deal', 'A red flag', 'Normal for crypto'], answer: 1, explain: 'Guaranteed + huge = scam.' },
  { q: 'First question for an advisor?', options: ['How are you paid?', 'What’s your favourite stock?', 'Where’s your office?'], answer: 0, explain: 'Incentives drive advice.' },
  { q: 'Fee-only planners earn…', options: ['Commissions', 'Fees paid by you', 'Nothing'], answer: 1, explain: 'Directly from clients.' },
  { q: 'Alberta’s health-decisions document is a…', options: ['Personal directive', 'Will', 'T4'], answer: 0, explain: 'Personal directive.' },
  { q: 'Bank calls asking for your 2FA code. You…', options: ['Read it out', 'Hang up and call the number on your card', 'Text it'], answer: 1, explain: 'Never share codes.' },
], takeaway: 'Spot scams, know how advisors are paid, and get your three documents done.' });

// ===================================================================
// 7.6 Capstone
// ===================================================================
const plan = quest({
  id: '7.6.1', title: 'Your one-page financial plan', kind: 'game', format: 'Plan builder', level: 'Advanced', minutes: 8, xp: 50,
  takeaway: 'One page, reviewed once a year: goals, savings rate, account order, investment mix, protection, and the next three moves.',
  lead: ['Everything from all seven branches, on one page. Fill it in for real or for a made-up character.'],
  play: (api) => {
    api.gate('Fill in every line');
    const fields = [['Top 3 goals (with dates)', 'e.g. Condo 2030, $25k emergency fund 2027, retire 55'], ['Monthly take-home pay', 'e.g. $4,600'], ['Savings rate target', 'e.g. 25%'], ['Account order', 'e.g. FHSA → TFSA → RRSP'], ['Investment mix', 'e.g. 100% all-equity ETF'], ['Debt plan', 'e.g. avalanche the car loan'], ['Protection', 'e.g. 4-month fund, tenant insurance, will'], ['Next 3 moves', 'e.g. open FHSA, autopay card, ask for raise']];
    const vals = {}; const out = h('div', { class: 'card plan', style: { padding: '16px' } });
    const draw = () => { out.replaceChildren(h('strong', {}, 'My one-page plan · ' + new Date().getFullYear()), table(['', ''], fields.map(([k]) => [k, vals[k] || '…']))); if (fields.every(([k]) => (vals[k] || '').trim())) { api.open(); award('planner', 'Master Planner'); } };
    draw();
    return [h('span', { class: 'eyebrow' }, 'Capstone'), h('h2', {}, 'Build your plan'), h('p', { class: 'muted' }, 'Stays in your browser only. Screenshot it when you’re done.'),
      h('div', { class: 'stack', style: { gap: '10px' } }, fields.map(([k, ph]) => h('label', { class: 'control' }, h('span', { style: { fontWeight: 600, fontSize: '14px' } }, k), h('input', { type: 'text', class: 'txt', placeholder: ph, oninput: (e) => { vals[k] = e.target.value; draw(); } })))), out];
  },
});

const projection = quest({
  id: '7.6.2', title: 'Net worth projection: everything together', kind: 'game', format: 'Full personal finance model', level: 'Advanced', minutes: 7, xp: 50,
  takeaway: 'Income growth, savings rate, low fees and time drive almost all of the result. You now have the tools to plan each one.',
  lead: ['One model pulling in taxes (Branch 4), savings (1), investing (5) and goals (7). Alberta 2026 tax rates, salary in today’s dollars.'],
  play: calcStep({
    title: 'Your next 35 years', need: 2,
    controls: [
      { key: 'sal', label: 'Starting salary', min: 40000, max: 200000, step: 1000, value: 75000 },
      { key: 'raise', label: 'Real raise per year', min: 0, max: 5, step: 0.5, value: 2, fmt: (v) => v + '%' },
      { key: 'sr', label: 'Savings rate (of take-home)', min: 5, max: 60, step: 5, value: 20, fmt: (v) => v + '%' },
      { key: 'ret', label: 'Real return after fees', min: 1, max: 7, step: 0.5, value: 4.5, fmt: (v) => v + '%' },
    ],
    view: (v) => {
      let nw = 10000, sal = v.sal; const path = [nw], spends = [];
      for (let y = 0; y < 35; y++) { const take = incomeTax(sal).take; nw = nw * (1 + v.ret / 100) + take * v.sr / 100; spends.push(take * (1 - v.sr / 100)); sal *= 1 + v.raise / 100; path.push(nw); }
      const fiYear = path.findIndex((x, i) => i > 0 && x * 0.04 >= spends[Math.min(i - 1, spends.length - 1)]);
      return [lineChart([{ label: 'Net worth', color: '#15803d', values: path }], { xLabel: (i) => 'age ' + (23 + i), h: 210 }),
        h('p', { class: 'lead' }, ['At 58: ', B(money(path[35])), ' (today’s dollars). ', fiYear > 0 ? ['Financially independent around ', B('age ' + (23 + fiYear)), '.'] : 'Not independent by 58 at these settings.'])];
    },
  }),
});

const final = bossQuiz({ id: '7.6.3', title: 'Final Boss: Plutus', badgeName: 'Plutus Hero', minutes: 10, xp: 100, questions: [
  { q: 'Jordan (Edmonton, 24) has $3k on a 21% card, no emergency fund, and an employer RRSP match. First move?', options: ['Max TFSA', 'Starter emergency fund, then kill the card (take the match too)', 'Buy crypto'], answer: 1, explain: 'Order of operations: buffer, high-interest debt, match.' },
  { q: 'Jordan’s statement balance is $900 and the current balance is $1,300. To avoid interest, pay…', options: ['The minimum', '$900', '$1,300'], answer: 1, explain: 'Statement balance (2.1).' },
  { q: 'Jordan buys a $1,500 laptop on credit. Journal entry?', options: ['Dr Laptop, Cr Credit card', 'Dr Credit card, Cr Laptop', 'Dr Cash, Cr Laptop'], answer: 0, explain: 'Asset up, liability up (3.2).' },
  { q: 'Jordan earns $70k and plans a condo in 4 years. Best account?', options: ['FHSA', 'Non-registered', 'RRIF'], answer: 0, explain: 'Deduct now, tax-free out (4.3).' },
  { q: 'Jordan’s marginal rate is 30.5%. An $8,000 FHSA contribution saves about…', options: ['$1,120', '$2,440', '$8,000'], answer: 1, explain: '30.5% × $8,000 (4.1).' },
  { q: 'For long-term TFSA money, Jordan picks…', options: ['A 2.2% MER mutual fund', 'A ~0.2% all-in-one ETF', 'A single meme stock'], answer: 1, explain: 'Low fees, diversified (5.2, 5.4).' },
  { q: 'Markets drop 30% a year later. Jordan…', options: ['Sells everything', 'Follows the IPS and keeps buying', 'Starts day trading'], answer: 1, explain: 'Steady hands (5.5).' },
  { q: 'A backtest shows a strategy beating the market by 8% a year, tuned on the same data. Jordan thinks…', options: ['Free money', 'Probably overfit; test out-of-sample', 'Borrow to invest in it'], answer: 1, explain: 'Branch 6.' },
  { q: 'Jordan spends $50k a year. 4% rule number?', options: ['$500k', '$1.25M', '$2M'], answer: 1, explain: '25 × $50k (7.4).' },
  { q: 'A caller says they’re the CRA and wants gift cards. Jordan…', options: ['Pays', 'Hangs up', 'Negotiates'], answer: 1, explain: 'Scam (7.5).' },
], takeaway: 'You made it through the whole tree. Review your one-page plan every year, and keep it boring.' });

const P = (g, c) => emblem(g, c, '#be123c');
export const branch = {
  blurb: 'The product roadmap: the other branches are features; this one decides what you’re building toward.',
  c1: '#fda4af', c2: '#be123c',
  badge: { id: 'wealth-cleared', name: 'Wealth Architect', icon: 'crown' },
  extras: [
    { id: 'negotiator', name: 'Negotiator', how: 'Compare two job offers in 7.2.2.', icon: 'key', c1: '#fde68a', c2: '#b45309' },
    { id: 'scam-spotter', name: 'Scam Spotter', how: 'Catch every scam in 7.5.1.', icon: 'shield', c1: '#fca5a5', c2: '#991b1b' },
    { id: 'planner', name: 'Master Planner', how: 'Fill in your one-page plan in 7.6.1.', icon: 'map', c1: '#a5b4fc', c2: '#3730a3' },
    { id: 'plutus-legend', name: 'Plutus Legend', how: 'Earn all seven branch badges. The whole tree.', icon: 'rocket', c1: '#fde047', c2: '#7c2d12' },
  ],
  modules: [
    { id: '7.1', name: 'Goals and planning', blurb: 'Goals, order of operations, savings rate', badge: 'Goal Getter', badgeId: 'goal-getter', icon: 'target', preview: P('🎯', 'Goals'), about: 'Name your goals, learn the order of money moves, and see why savings rate rules.', lessons: [goals, order, savingsRate, creep, boss71] },
    { id: '7.2', name: 'Growing income', blurb: 'Human capital, offers, negotiating', badge: 'Income Builder', badgeId: 'income-builder', icon: 'chartup', preview: P('📈', 'Income'), about: 'Your career is your biggest asset: compare offers, negotiate, and grow it.', lessons: [human, offers, negotiate, boss72] },
    { id: '7.3', name: 'Big life decisions', blurb: 'Cars, homes, relationships', badge: 'Life Planner', badgeId: 'life-planner', icon: 'house', preview: P('🧩', 'Big decisions'), about: 'The big-ticket choices: cars, homes, and money with a partner.', lessons: [carChoice, homeAgain, couples, boss73] },
    { id: '7.4', name: 'Independence and retirement', blurb: '4% rule, CPP/OAS, sequence risk', badge: 'Freedom Planner', badgeId: 'freedom-planner', icon: 'hourglass', preview: P('🏖', 'Retirement'), about: 'FIRE math, CPP and OAS, the sequence-of-returns trap, and withdrawal order.', lessons: [fire, cppOas, sequence, withdrawOrder, boss74] },
    { id: '7.5', name: 'Protecting what you build', blurb: 'Scams, advisors, estate', badge: 'Wealth Guardian', badgeId: 'wealth-guardian', icon: 'shield', preview: P('🛡', 'Protection'), about: 'Spot scams, pick advice wisely, and get your Alberta estate documents sorted.', lessons: [scams, advisors, estate, boss75] },
    { id: '7.6', name: 'Capstone', blurb: 'Your plan + the final boss', badge: 'Plutus Hero', badgeId: 'plutus-hero', icon: 'star', preview: P('👑', 'Capstone'), about: 'Build your one-page plan, project your net worth, and beat the final boss.', lessons: [plan, projection, final] },
  ],
};
