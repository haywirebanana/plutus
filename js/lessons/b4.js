// Branch 4 · Taxes and registered accounts (the yearly batch job)
import './deep4.js';
import { h, money, B, quest, calcStep, sortStep, tfStep, orderStep, bossQuiz, bars, stackBar, flow, table, emblem, award, ask, lineChart, legend } from './kit.js';
import { FED, AB, bracketTax, marginal, incomeTax, cppEi, LIMITS, FED_BPA, AB_BPA } from './tax.js';

const pc = (x) => (Math.round(x * 1000) / 10) + '%';
const SQ = 'https://github.com/haywirebanana/plutus/blob/main/side-quests/';

// Bucket-filling bracket visual: each bracket is a bucket; your income pours in from the left.
function buckets(income, br, label) {
  const { parts } = bracketTax(income, br);
  const shown = br.slice(0, Math.max(3, parts.length + 1)).slice(0, 5);
  let lo = 0;
  return h('div', { class: 'stack', style: { gap: '6px' } }, h('strong', {}, label),
    h('div', { class: 'buckets-row' }, shown.map(([hi, r]) => {
      const size = (hi === Infinity ? lo * 0.4 : hi - lo); const fill = Math.max(0, Math.min(income, hi) - lo) / size;
      const el = h('div', { class: 'tbucket' }, h('div', { class: 'tfill', style: { height: Math.min(100, fill * 100) + '%' } }),
        h('span', { class: 'trate' }, Math.round(r * 1000) / 10 + '%'), h('small', {}, hi === Infinity ? `${money(lo / 1000)}k+` : `to ${money(hi / 1000)}k`));
      lo = hi; return el;
    })));
}

// ===================================================================
// 4.1 How Canadian income tax works
// ===================================================================
const layers = quest({
  id: '4.1.1', title: 'Federal + Alberta: two layers of tax', format: 'Layer-cake animation', minutes: 5,
  takeaway: 'You pay federal tax and Alberta tax on the same income, calculated separately, on one return.',
  lead: ['Income tax in Canada is a two-layer cake: ', B('federal'), ' tax (same everywhere) plus ', B('provincial'), ' tax (Alberta for you). You file one return and the CRA collects both.'],
  visual: () => { const t = incomeTax(60000); return stackBar([{ label: 'Federal tax', value: t.fed, color: '#c2410c' }, { label: 'Alberta tax', value: t.ab, color: '#d4a017' }, { label: 'CPP + EI', value: t.cpp + t.ei, color: '#7c3aed' }, { label: 'You keep', value: t.take, color: '#15803d' }]); },
  analogy: ['Taxes are a batch job that runs every spring.', 'Your employer runs a rough estimate every paycheque (withholding). Your April return reconciles the real numbers, and you get a refund or a bill for the difference.'],
  points: [['Above: a rough split of a $60,000 Alberta salary in 2026.'], ['Alberta’s rates (8% to 15%) are some of the lowest in Canada, and there’s no provincial sales tax.']],
  words: [['Withholding', 'Tax your employer takes off each paycheque and sends to the CRA for you.'], ['Provincial tax', 'Income tax charged by your province on top of federal tax. Alberta’s starts at 8%.']],
  check: [{ q: 'Who collects Alberta income tax from you?', options: ['Alberta, with a separate return', 'The CRA, on your one federal return', 'Your city'], answer: 1, explain: 'One return, CRA collects both and passes Alberta its share.' }],
});

const brackets = quest({
  id: '4.1.2', title: 'Brackets: marginal vs average rate (the raise myth)', kind: 'game', format: 'Bucket-filling animation', minutes: 6, xp: 35,
  takeaway: 'Only the dollars inside each bracket get that bracket’s rate. A raise can never lower your take-home pay.',
  lead: ['Myth: “If I get a raise into a higher bracket, ALL my income gets taxed more.” ', B('False.'), ' Each bracket is a bucket. Only the dollars that spill into the next bucket pay its rate.'],
  analogy: ['Brackets are like rank tiers with separate XP bars.', 'Hitting Gold doesn’t reset or re-tax your Silver XP. Only the new XP earned in Gold counts at the Gold rate.'],
  points: [[B('Marginal rate'), ': the rate on your next dollar.'], [B('Average rate'), ': total tax ÷ total income. Always lower than your marginal rate.']],
  words: [['Marginal tax rate', 'The tax rate on your next dollar of income.'], ['Average tax rate', 'Total income tax divided by total income.'], ['Tax bracket', 'A range of income taxed at one rate.']],
  play: calcStep({
    title: 'Fill the buckets (2026 rates)',
    controls: [{ key: 'inc', label: 'Taxable income', min: 20000, max: 250000, step: 1000, value: 65000 }],
    view: (v) => {
      const f = bracketTax(v.inc, FED).tax, a = bracketTax(v.inc, AB).tax;
      const t = incomeTax(v.inc);
      const mr = marginal(v.inc, FED) + marginal(v.inc, AB);
      return [buckets(v.inc, FED, 'Federal'), buckets(v.inc, AB, 'Alberta'),
        h('div', { class: 'two-col' }, h('div', {}, h('small', { class: 'mini' }, 'Marginal rate'), h('div', { class: 'big-num small' }, pc(mr))),
          h('div', {}, h('small', { class: 'mini' }, 'Average rate (after basic credits)'), h('div', { class: 'big-num small' }, pc(t.total / v.inc)))),
        h('p', { class: 'mini' }, `Bracket tax before credits: federal ${money(f)}, Alberta ${money(a)}. A $1,000 raise adds about ${money(1000 * mr)} of tax.`)];
    },
  }),
  check: [{ q: 'You earn $58,000 and get a raise to $62,000, crossing a federal bracket. What happens?', options: ['All $62,000 is taxed at the higher rate', 'Only the dollars above $58,523 get the higher federal rate', 'You pay less tax'], answer: 1, explain: 'Only the slice in the new bracket gets the higher rate. You always keep more after a raise.' }],
});

const creditsGame = quest({
  id: '4.1.3', title: 'Deductions vs non-refundable vs refundable credits', kind: 'game', format: 'Classify-it game', level: 'Intermediate', minutes: 6, xp: 35,
  takeaway: 'Deductions lower your taxable income (worth your marginal rate). Non-refundable credits lower your tax but not below zero. Refundable credits pay you even if you owe nothing.',
  lead: ['Three ways to cut your tax bill, and they’re worth different amounts.'],
  points: [[B('Deduction'), ' (RRSP, FHSA, union dues): subtract from income first. Saves your marginal rate.'], [B('Non-refundable credit'), ' (basic personal amount, tuition, medical): cuts tax owed, usually at 14% federal. Can’t go below $0.'], [B('Refundable credit / benefit'), ' (Canada Workers Benefit, the Canada Groceries and Essentials Benefit): paid to you even with $0 tax.']],
  words: [['Tax deduction', 'An amount subtracted from income before tax is calculated, like RRSP contributions.'], ['Non-refundable tax credit', 'Reduces tax owed but can’t create a refund on its own.'], ['Refundable tax credit', 'Paid to you even if you owe no tax.'], ['Basic personal amount', 'Income you can earn tax-free each year: $16,452 federally and $22,769 in Alberta for 2026.']],
  play: sortStep({
    title: 'Deduction or credit?', prompt: 'Which type?',
    cards: [
      { what: 'RRSP contribution', a: 'd', why: 'Comes off your income: a deduction.' },
      { what: 'Basic personal amount', a: 'n', why: 'Non-refundable credit everyone gets.' },
      { what: 'Tuition amount', a: 'n', why: 'Non-refundable credit (unused amounts can carry forward).' },
      { what: 'FHSA contribution', a: 'd', why: 'Deduction, like an RRSP.' },
      { what: 'Canada Workers Benefit', a: 'r', why: 'Refundable: paid to lower-income workers even with no tax owing.' },
      { what: 'Union dues', a: 'd', why: 'Deductible from income.' },
      { what: 'Canada Groceries and Essentials Benefit (replaced the GST credit)', a: 'r', why: 'Paid out to you based on income, even if you owe nothing.' },
      { what: 'Medical expenses over the threshold', a: 'n', why: 'Non-refundable credit.' },
    ],
    bins: [{ k: 'd', name: 'Deduction', hint: 'Lowers income', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'n', name: 'Non-refundable', hint: 'Lowers tax to $0', color: '#7c3aed', hl: '#f5f3ff' }, { k: 'r', name: 'Refundable', hint: 'Paid to you', color: '#15803d', hl: '#effaf3' }],
  }),
  check: [{ q: 'Your marginal rate is 30.5%. A $1,000 RRSP deduction saves about…', options: ['$140', '$305', '$1,000'], answer: 1, explain: 'Deductions save your marginal rate: 30.5% × $1,000 = $305.' }],
});

const cppEiQ = quest({
  id: '4.1.4', title: 'CPP and EI: not exactly tax', format: 'Paycheque breakdown', level: 'Intermediate', minutes: 4,
  takeaway: 'CPP (5.95% up to $74,600, plus 4% on the next band) builds your future pension. EI (1.63% up to $68,900) insures your job. Both stop once you hit the yearly max.',
  lead: ['Two other deductions come off your pay: ', B('CPP'), ' (Canada Pension Plan) and ', B('EI'), ' (Employment Insurance). They’re contributions, not tax: you get something back.'],
  points: [['2026 CPP: 5.95% of earnings between $3,500 and $74,600, plus CPP2 at 4% up to $85,000. Your employer matches it.'], ['2026 EI: 1.63% up to $68,900 of earnings. Pays you if you lose your job or take parental leave.'], ['Hit the yearly max and the deductions stop, so late-year paycheques can get bigger.']],
  words: [['CPP', 'Canada Pension Plan: mandatory contributions from your pay that fund a retirement pension.'], ['EI', 'Employment Insurance: pays benefits if you lose your job or go on parental or sick leave.']],
  play: calcStep({
    title: 'Your CPP and EI for 2026', controls: [{ key: 'g', label: 'Gross salary', min: 20000, max: 150000, step: 1000, value: 60000 }],
    view: (v) => { const { cpp, ei } = cppEi(v.g); return [bars([{ label: 'CPP (you)', value: cpp, color: '#7c3aed' }, { label: 'EI', value: ei, color: '#1d4ed8' }]), h('p', { class: 'mini' }, `Your employer also adds ${money(cpp)} CPP and ${money(ei * 1.4)} EI on top. Max employee CPP+CPP2 in 2026: $4,646.`)]; },
  }),
  check: [{ q: 'You earn $100,000. Do you pay EI on all of it?', options: ['Yes', 'No, only up to $68,900', 'No EI above $50k'], answer: 1, explain: 'EI stops at the maximum insurable earnings, $68,900 in 2026.' }],
});

const incomeTypes = quest({
  id: '4.1.5', title: 'Not all income is taxed the same', kind: 'game', format: '“Who pays more?” quiz', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Salary and interest are fully taxed. Only half of a capital gain is taxed. Canadian dividends get a tax credit. Inside a TFSA, none of it is taxed.',
  lead: ['$1,000 of different kinds of income can mean very different tax bills.'],
  visual: () => bars([{ label: 'Salary / interest', value: 1000, color: '#c2410c', note: '100% taxable' }, { label: 'Capital gain', value: 500, color: '#1d4ed8', note: '50% taxable' }, { label: 'Canadian eligible dividend', value: 1380, color: '#7c3aed', note: 'grossed up, then a big credit' }, { label: 'Anything in a TFSA', value: 0, color: '#15803d', note: 'tax-free' }], { max: 1400 }),
  points: [['Capital gain: only ', B('50%'), ' is added to income (the inclusion rate).'], ['Eligible Canadian dividends are “grossed up” 38%, then the dividend tax credit cancels much of the tax.']],
  words: [['Capital gain', 'Profit from selling something (like a stock) for more than you paid.'], ['Inclusion rate', 'The share of a capital gain that counts as taxable income. 50% in Canada.']],
  play: [
    ask({ q: 'Who pays more tax: Kai earns $2,000 of HISA interest, Mira makes a $2,000 capital gain. Same income otherwise.', options: ['Kai', 'Mira', 'Same'], answer: 0, explain: 'Interest is 100% taxable. Only $1,000 of Mira’s gain is taxable.' }),
    ask({ q: 'Zoe earns $3,000 of interest inside her TFSA. Tax?', options: ['$0', 'At her marginal rate', 'Half of it'], answer: 0, explain: 'TFSA growth and withdrawals are tax-free.' }),
  ],
});

const calcQ = quest({
  id: '4.1.6', title: 'Your own tax calculator (federal + Alberta)', kind: 'game', format: 'Calculator + Python side quest', level: 'Advanced', minutes: 6, xp: 35,
  takeaway: 'Gross pay − CPP/EI − federal tax − Alberta tax = take-home. RRSP and FHSA deductions shrink the tax part.',
  lead: ['Put it all together. This estimates 2026 tax for an Alberta employee (basic credits only).'],
  play: calcStep({
    title: 'Paycheque to take-home',
    controls: [
      { key: 'g', label: 'Salary', min: 20000, max: 250000, step: 1000, value: 75000 },
      { key: 'd', label: 'RRSP / FHSA deductions', min: 0, max: 30000, step: 500, value: 0 },
    ],
    view: (v) => {
      const t = incomeTax(v.g, v.d), t0 = incomeTax(v.g, 0);
      return [stackBar([{ label: 'Federal', value: t.fed, color: '#c2410c' }, { label: 'Alberta', value: t.ab, color: '#d4a017' }, { label: 'CPP+EI', value: t.cpp + t.ei, color: '#7c3aed' }, { label: 'Take-home', value: t.take, color: '#15803d' }]),
        h('p', { class: 'lead' }, ['Take-home ≈ ', B(money(t.take)), ` a year (${money(t.take / 26)} every two weeks). Average income tax ${pc(t.total / v.g)}.`]),
        v.d ? h('p', { class: 'mini' }, `Your deductions cut tax by ${money(t0.total - t.total)}.`) : null];
    },
    after: h('p', { class: 'mini' }, 'Side quest: build this yourself in Python with ', h('a', { href: SQ + 'tax_calculator.py', target: '_blank', rel: 'noopener' }, 'tax_calculator.py'), ', then plot your effective rate vs income.'),
  }),
});

const boss41 = bossQuiz({
  id: '4.1.7', title: 'Boss: Bracket Breaker', badgeName: 'Bracket Breaker', questions: [
    { q: 'First federal bracket rate in 2026?', options: ['15%', '14%', '20.5%'], answer: 1, explain: 'The lowest rate dropped to 14%.' },
    { q: 'First Alberta bracket rate (up to $61,200)?', options: ['8%', '10%', '5%'], answer: 0, explain: 'Alberta added an 8% bracket.' },
    { q: 'Marginal rate is 30.5%, average rate 18%. Raise of $5,000 adds about…', options: ['$900 tax', '$1,525 tax', '$5,000 tax'], answer: 1, explain: 'New dollars pay the marginal rate: 30.5% × $5,000.' },
    { q: 'Which lowers your taxable income?', options: ['Tuition credit', 'RRSP contribution', 'Basic personal amount'], answer: 1, explain: 'RRSP is a deduction. The others are credits.' },
    { q: 'Only half of this is taxable:', options: ['Salary', 'Interest', 'Capital gains'], answer: 2, explain: '50% inclusion rate.' },
    { q: 'EI premiums stop when earnings pass…', options: ['$68,900', '$74,600', '$100,000'], answer: 0, explain: 'Max insurable earnings in 2026.' },
    { q: 'A refundable credit…', options: ['Can pay you even if you owe $0', 'Only cuts tax to $0', 'Raises your income'], answer: 0, explain: 'That’s what refundable means.' },
    { q: 'Alberta’s 2026 basic personal amount is about…', options: ['$16,452', '$22,769', '$12,000'], answer: 1, explain: 'Alberta has one of the highest basic personal amounts in Canada.' },
  ], takeaway: 'Two layers, bracket buckets, deductions vs credits, and different income types.',
});

// ===================================================================
// 4.2 Filing your return
// ===================================================================
const dates = quest({
  id: '4.2.1', title: 'Key dates for the tax year', format: 'Year calendar', minutes: 4,
  takeaway: 'For the 2026 tax year: RRSP deadline March 1, 2027; file and pay by April 30, 2027 (June 15 to file if self-employed, but pay by April 30).',
  lead: ['The tax year is the calendar year. You file the next spring.'],
  visual: () => table(['Date', 'What'], [['Dec 31, 2026', 'Tax year ends. FHSA contributions must be in by now to count for 2026.'], ['Late Feb 2027', 'Slips (T4, T5…) should be out'], ['Mar 1, 2027', 'RRSP contribution deadline for 2026'], ['Apr 30, 2027', 'File and pay (employees)'], ['Jun 15, 2027', 'Filing deadline if self-employed (payment still due Apr 30)']]),
  points: [['File late when you owe = 5% penalty + 1% a month. File on time even if you can’t pay.'], ['Owe more than $3,000 two years in a row? The CRA may ask for quarterly ', B('instalments'), '.']],
  words: [['Tax year', 'January 1 to December 31. You file for it the following spring.'], ['Instalments', 'Quarterly tax prepayments the CRA asks for if too little tax is withheld.']],
  play: orderStep({ title: 'Your tax spring, in order', items: ['Dec 31: tax year ends', 'Slips arrive', 'RRSP deadline (Mar 1)', 'File by Apr 30', 'Notice of Assessment arrives'] }),
});

const slips = quest({
  id: '4.2.2', title: 'Match the slip', kind: 'game', format: 'Match-the-slip game', minutes: 5, xp: 35,
  takeaway: 'T4 = job income. T5 = interest and dividends. T3 = trust/ETF income. T5008 = securities sold. Plus receipts for RRSP and FHSA contributions.',
  lead: ['Slips are info reports sent to you and the CRA. Your job is to make sure every slip ends up on your return.'],
  words: [['T4', 'Slip showing employment income and the tax, CPP and EI withheld.'], ['T5', 'Slip showing investment income like interest and dividends.'], ['T5008', 'Slip showing securities you sold, for calculating capital gains.']],
  play: sortStep({
    title: 'Which slip?', prompt: 'Which slip reports this?',
    cards: [
      { what: 'Your salary from your engineering job', a: 't4', why: 'T4: employment income.' },
      { what: 'Interest from a non-registered savings account', a: 't5', why: 'T5: investment income.' },
      { what: 'Distributions from an ETF held in a taxable account', a: 't3', why: 'T3: trust units like ETFs and mutual funds.' },
      { what: 'You sold shares in your non-registered account', a: 't58', why: 'T5008: securities sold. You still calculate the gain with your ACB.' },
      { what: 'Interest earned inside your TFSA', a: 'none', why: 'No slip. TFSA income isn’t reported.' },
    ],
    bins: [{ k: 't4', name: 'T4', hint: 'Job', color: '#1d4ed8', hl: '#eef3ff' }, { k: 't5', name: 'T5', hint: 'Interest', color: '#15803d', hl: '#effaf3' }, { k: 't3', name: 'T3', hint: 'Funds/ETFs', color: '#7c3aed', hl: '#f5f3ff' }, { k: 't58', name: 'T5008', hint: 'Sold', color: '#c2410c', hl: '#fff4ed' }, { k: 'none', name: 'None', hint: 'Tax-free', color: '#5c5c58', hl: '#f3f2ee' }],
  }),
});

const myAccount = quest({
  id: '4.2.3', title: 'CRA My Account, auto-fill, software and your NOA', format: 'Walkthrough', minutes: 5,
  takeaway: 'Sign up for CRA My Account, use NETFILE-certified software with Auto-fill my return, and keep your Notice of Assessment. It shows your RRSP room for next year.',
  lead: [B('CRA My Account'), ' is your tax dashboard: slips, RRSP and TFSA room, benefits, past returns. ', B('Auto-fill my return'), ' pulls your slips straight into your tax software.'],
  points: [['Use ', B('NETFILE-certified'), ' software. Several are free, including Wealthsimple Tax (pay what you want).'], ['After filing you get a ', B('Notice of Assessment (NOA)'), '. Check it matches, and note next year’s RRSP room.'], ['TFSA room shown in My Account can lag a few weeks behind recent contributions. Track your own.']],
  words: [['CRA My Account', 'The CRA’s secure online portal for your tax info, slips, room and benefits.'], ['Notice of Assessment', 'The CRA’s summary after processing your return, including any refund or balance and your RRSP room.'], ['NETFILE', 'The CRA system that lets certified software file your return online.']],
  play: orderStep({ title: 'Filing with software', items: ['Log in to CRA My Account', 'Open NETFILE-certified software', 'Use Auto-fill my return', 'Add anything missing (RRSP receipts, tuition)', 'Review and NETFILE', 'Read your Notice of Assessment'] }),
});

const benefits = quest({
  id: '4.2.4', title: 'Common credits, benefits, and why a big refund isn’t a win', kind: 'game', format: 'Refund game', level: 'Intermediate', minutes: 6, xp: 35,
  takeaway: 'File every year (even with low income) to get benefits like the Canada Groceries and Essentials Benefit. A big refund just means you overpaid all year.',
  lead: ['Filing gets you more than a refund: it’s how you get ', B('benefits'), '. And a giant refund isn’t free money, it’s your own money returned without interest.'],
  points: [['The GST/HST credit became the ', B('Canada Groceries and Essentials Benefit'), ' in 2026. You get it by filing.'], ['The ', B('Canada Workers Benefit'), ' tops up low-income workers.'], ['The Canada Carbon Rebate ended in 2025.'], ['Common credits: tuition, medical, donations, the Canada employment amount.']],
  words: [['Canada Groceries and Essentials Benefit', 'A tax-free quarterly payment for low- and modest-income Canadians. It replaced the GST/HST credit in 2026.'], ['Tax refund', 'Money returned when more tax was withheld than you owed.']],
  play: tfStep({ cards: [
    ['A $3,000 refund means you earned $3,000 extra.', false, 'It was your money all along, held by the CRA at 0% interest.'],
    ['Students with tiny incomes should still file.', true, 'To get benefits and build RRSP room and tuition carryforwards.'],
    ['Owing $200 at tax time is a disaster.', false, 'It just means withholding was a bit low. Pay by April 30 and you’re fine.'],
    ['Donations can earn you a tax credit.', true, 'Registered charity donations give a non-refundable credit.'],
    ['You can ask your employer to withhold less if you make big RRSP contributions.', true, 'Form T1213 lets you get the tax savings during the year instead of as a refund.'],
  ] }),
});

const boss42 = bossQuiz({
  id: '4.2.5', title: 'Boss: Mock Return', badgeName: 'Return Filer', questions: [
    { q: 'Sam, an Edmonton engineer, gets a T4 and a T5. What’s on the T5?', options: ['Salary', 'Investment income like interest', 'RRSP room'], answer: 1, explain: 'T5 = investment income.' },
    { q: 'Sam put $5,000 in his RRSP on February 20, 2027. Which year can he deduct it?', options: ['2026', 'Only 2027', 'Never'], answer: 0, explain: 'Contributions by the deadline (March 1, 2027) can be deducted on the 2026 return.' },
    { q: 'Deadline to file and pay for 2026?', options: ['March 1, 2027', 'April 30, 2027', 'June 15, 2027'], answer: 1, explain: 'April 30 for employees.' },
    { q: 'Sam’s refund is $2,800. What does that tell him?', options: ['He’s great at taxes', 'Too much was withheld during the year', 'The CRA made a mistake'], answer: 1, explain: 'He overpaid. He could adjust withholding instead.' },
    { q: 'Where does Sam find his RRSP room for next year?', options: ['His Notice of Assessment / My Account', 'His T4', 'His bank statement'], answer: 0, explain: 'The NOA and My Account show it.' },
    { q: 'Sam earned $400 of interest inside his TFSA. Where does it go on his return?', options: ['Line for interest income', 'Nowhere', 'As a capital gain'], answer: 1, explain: 'TFSA income isn’t reported.' },
    { q: 'Which software can Sam use to file online?', options: ['Any NETFILE-certified software', 'Only paper', 'Only an accountant'], answer: 0, explain: 'NETFILE-certified software, several free.' },
    { q: 'Sam files 2 months late and owes $1,000. Penalty?', options: ['$0', 'About $70 (5% + 1% a month)', '$1,000'], answer: 1, explain: '5% + 2 × 1% = 7% of $1,000 = $70, plus interest.' },
  ], takeaway: 'Gather slips, use My Account and auto-fill, file by April 30, and check your NOA.',
});

// ===================================================================
// 4.3 Registered accounts
// ===================================================================
const container = quest({
  id: '4.3.1', title: 'A TFSA is a container, not an investment', format: 'Box-inside-box animation', minutes: 4,
  takeaway: 'TFSA, RRSP and FHSA are tax wrappers. Inside them you pick what to hold: cash, GICs, ETFs, stocks.',
  lead: ['“I opened a TFSA, so I’m investing!” Not quite. A ', B('TFSA'), ' is a ', B('container'), '. What you put inside it (cash, a GIC, an ETF) is the investment.'],
  visual: () => h('div', { class: 'boxes' }, h('div', { class: 'outer' }, h('span', { class: 'tag' }, 'TFSA (the wrapper)'), h('div', { class: 'row', style: { gap: '8px', justifyContent: 'center', flexWrap: 'wrap' } },
    ['Cash', 'GIC', 'All-in-one ETF', 'Stocks'].map((x, i) => h('div', { class: 'inner', style: { animationDelay: i * 150 + 'ms' } }, x))))),
  analogy: ['A TFSA is an inventory bag with a tax-free enchantment.', 'The bag doesn’t do damage. The items inside do. The enchantment just means you never pay tax on what they earn.'],
  words: [['TFSA', 'Tax-Free Savings Account: a registered account where growth and withdrawals are tax-free.'], ['Registered account', 'A government-approved account with special tax rules, like a TFSA, RRSP or FHSA.']],
  check: [{ q: 'Your TFSA has $5,000 sitting in cash for 3 years. What did it earn?', options: ['Stock-market returns automatically', 'Only whatever that cash earns, maybe nothing', 'A government bonus'], answer: 1, explain: 'If you never buy anything inside it, it’s just a tax-free cash pile.' }],
});

const tfsa = quest({
  id: '4.3.2', title: 'TFSA room: contributions, withdrawals, re-contribution', kind: 'game', format: 'Room-tracker game', minutes: 6, xp: 40,
  takeaway: 'Room builds each year from 18 ($7,000 for 2026). Withdrawals come back as room on January 1 of the next year. Over-contributing costs 1% a month.',
  lead: ['Your TFSA ', B('room'), ' starts at 18 and grows every year ($7,000 for 2026), even if you don’t open an account. Unused room carries forward.'],
  points: [['Withdraw any time, tax-free. The amount comes back as new room on ', B('January 1'), ' next year, not right away.'], ['Over-contribute and the penalty is ', B('1% per month'), ' on the excess.']],
  words: [['TFSA contribution room', 'How much you’re allowed to put in your TFSA. Builds every year from age 18 and carries forward.'], ['Over-contribution', 'Putting more in a registered account than your room allows. Penalized monthly.']],
  play: (api) => {
    api.gate('Play through the year');
    let room = 7000, bal = 0, over = 0, step = 0;
    const evs = [
      ['Jan: contribute $5,000', () => { room -= 5000; bal += 5000; }],
      ['Mar: withdraw $3,000 for a car repair', () => { bal -= 3000; }],
      ['Jun: put the $3,000 back', () => { room -= 3000; bal += 3000; }],
      ['Next Jan 1: new year begins', () => { room += 7000 + 3000; }],
    ];
    const out = h('div', { class: 'stack' });
    const draw = (msg) => {
      over = Math.max(0, -room);
      out.replaceChildren(bars([{ label: 'Room left', value: Math.max(0, room), color: '#15803d' }, { label: 'Over-contributed', value: over, color: '#b91c1c' }, { label: 'Balance', value: bal, color: '#1d4ed8' }], { max: 12000 }),
        msg ? h('div', { class: 'feedback ' + (over ? 'bad' : 'good') }, msg) : null);
    };
    const msgs = ['Room left: $2,000.', 'Withdrawal is fine and tax-free, but the $3,000 room doesn’t come back until January 1.', 'Oops: you only had $2,000 of room. You’re $1,000 over. Penalty 1% a month ($10/month) until you take it out.', 'Jan 1: you get $7,000 new room plus the $3,000 you withdrew last year. The over-contribution is absorbed.'];
    const btn = h('button', { class: 'btn', type: 'button', onclick: () => { evs[step][1](); draw(msgs[step]); step++; if (step >= evs.length) { btn.style.display = 'none'; api.open(); } else btn.textContent = evs[step][0]; } }, evs[0][0]);
    draw();
    return [h('span', { class: 'eyebrow' }, 'Room tracker'), h('h2', {}, 'A year in your TFSA'), h('p', { class: 'muted' }, 'Start: $7,000 of room, $0 in the account.'), out, h('div', { class: 'row', style: { justifyContent: 'center' } }, btn)];
  },
  check: [{ q: 'You withdraw $4,000 from your TFSA in May. When can you put it back without using new room?', options: ['Right away', 'January 1 next year', 'Never'], answer: 1, explain: 'Withdrawals are added back to your room on January 1 of the next year.' }],
});

const rrspFhsa = quest({
  id: '4.3.3', title: 'RRSP and FHSA', format: 'Explainer + calculator', level: 'Intermediate', minutes: 6,
  takeaway: 'RRSP: deduction now, taxed when you take it out. FHSA: deduction now AND tax-free out for a first home. $8,000 a year, $40,000 lifetime.',
  lead: [B('RRSP'), ': contributions are a ', B('deduction'), ' (tax back now), growth is sheltered, and withdrawals are taxed as income later. ', B('FHSA'), ': the best of both for a first home, deductible going in and tax-free coming out.'],
  points: [['RRSP room: 18% of last year’s earned income, up to $33,810 for 2026, plus unused room.'], ['FHSA: $8,000 a year, $40,000 lifetime. Up to $8,000 of unused room carries forward. Must be a first-time buyer.'], ['An FHSA you don’t use for a home can move to your RRSP without using RRSP room.']],
  words: [['RRSP', 'Registered Retirement Savings Plan: contributions are deductible, withdrawals are taxed.'], ['FHSA', 'First Home Savings Account: deductible contributions and tax-free withdrawals for a first home.']],
  play: calcStep({
    title: 'What’s your refund from contributing?', controls: [
      { key: 'g', label: 'Salary', min: 30000, max: 200000, step: 1000, value: 75000 },
      { key: 'c', label: 'RRSP or FHSA contribution', min: 0, max: 16000, step: 500, value: 8000 },
    ],
    view: (v) => { const s = incomeTax(v.g).total - incomeTax(v.g, v.c).total; return [h('div', { class: 'big-num small' }, `≈ ${money(s)} tax saved`), h('p', { class: 'mini' }, `That’s ${pc(s / Math.max(1, v.c))} back on each dollar, roughly your marginal rate.`)]; },
  }),
  check: [{ q: 'Which account gives a deduction going in AND tax-free money coming out for a first home?', options: ['TFSA', 'RRSP', 'FHSA'], answer: 2, explain: 'FHSA: the two-way tax break.' }],
});

const whichFirst = quest({
  id: '4.3.4', title: 'TFSA vs RRSP vs FHSA: where does this dollar go?', kind: 'game', format: '“Where does this dollar go?” game', level: 'Intermediate', minutes: 6, xp: 40,
  takeaway: 'Buying a first home? FHSA first. Low income now? TFSA. High income now, lower later? RRSP. Employer match? Always take it.',
  lead: ['Rule of thumb: compare your tax rate ', B('now'), ' vs when you’ll ', B('withdraw'), '. RRSP wins if your rate is higher now. TFSA wins if it’s lower now or about equal and you want flexibility.'],
  words: [['Employer match', 'Free money your employer adds when you contribute to a workplace plan.']],
  play: sortStep({
    title: 'Where does this dollar go?', prompt: 'Best first home for this dollar?', badge: ['account-ace', 'Account Ace'],
    cards: [
      { what: '23, $70k salary, wants to buy a condo in 4 years', a: 'f', why: 'FHSA first: deduction now, tax-free for the home.' },
      { what: 'Student earning $15k, saving for “whatever”', a: 't', why: 'Low income = tiny deduction now. TFSA keeps it flexible; save RRSP room for later.' },
      { what: '$140k income, already owns a home, retirement saving', a: 'r', why: 'High bracket now, likely lower in retirement: RRSP.' },
      { what: 'Emergency fund', a: 't', why: 'TFSA (in a HISA or similar): tax-free and withdrawable any time.' },
      { what: 'Employer matches 50% of RRSP contributions', a: 'r', why: 'Instant 50% return. Take the match first, always.' },
      { what: 'Saving for a car in 2 years', a: 't', why: 'Short-term and flexible: TFSA.' },
    ],
    bins: [{ k: 't', name: 'TFSA', hint: 'Flexible, tax-free', color: '#15803d', hl: '#effaf3' }, { k: 'r', name: 'RRSP', hint: 'Deduct now', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'f', name: 'FHSA', hint: 'First home', color: '#c2410c', hl: '#fff4ed' }],
  }),
});

const later = quest({
  id: '4.3.5', title: 'HBP, LLP, RRIFs, spousal RRSPs and RESPs', format: 'Quick tour', level: 'Advanced', minutes: 5,
  takeaway: 'The HBP and LLP let you borrow from your RRSP for a home or school. RRSPs become RRIFs by 71. RESPs get a 20% government grant for a kid’s education.',
  lead: ['A few more tools you’ll meet later in life:'],
  visual: () => table(['Tool', 'What it does'], [['Home Buyers’ Plan', 'Borrow up to $60,000 from your RRSP for a first home, repay over 15 years'], ['Lifelong Learning Plan', 'Borrow from your RRSP for full-time school, repay later'], ['Spousal RRSP', 'You contribute and deduct, your partner withdraws later, to split income'], ['RRIF', 'What your RRSP turns into by the end of the year you turn 71, with minimum withdrawals'], ['RESP', 'Education savings for a child; the Canada Education Savings Grant adds 20% on the first $2,500 a year']]),
  words: [['Home Buyers’ Plan', 'Lets first-time buyers withdraw up to $60,000 from an RRSP tax-free, to be repaid over 15 years.'], ['RRIF', 'Registered Retirement Income Fund: what an RRSP becomes, with yearly minimum withdrawals.'], ['RESP', 'Registered Education Savings Plan, with government grants for a child’s education.']],
  check: [{ q: 'Last year you can hold an RRSP before converting it?', options: ['The year you turn 65', 'The year you turn 71', 'Never'], answer: 1, explain: 'By the end of the year you turn 71, it must become a RRIF or annuity (or be cashed out).' }],
});

const boss43 = bossQuiz({
  id: '4.3.6', title: 'Boss: Account Architect', badgeName: 'Account Architect', questions: [
    { q: 'TFSA limit for 2026?', options: ['$6,500', '$7,000', '$8,000'], answer: 1, explain: '$7,000 for 2026.' },
    { q: 'Leah withdraws $6,000 from her TFSA in August. When does the room come back?', options: ['Immediately', 'January 1 next year', 'Never'], answer: 1, explain: 'Jan 1 of the following year.' },
    { q: 'Jay is 23, earns $72k and wants a first condo in 4 years. Best first account?', options: ['FHSA', 'RRSP', 'Non-registered'], answer: 0, explain: 'FHSA gives a deduction and tax-free withdrawal for the home.' },
    { q: 'FHSA lifetime limit?', options: ['$40,000', '$60,000', '$8,000'], answer: 0, explain: '$8,000 a year, $40,000 lifetime.' },
    { q: 'RRSP room is based on…', options: ['18% of last year’s earned income (to a max)', 'Your age', 'Your TFSA balance'], answer: 0, explain: '18% of prior-year earned income, capped ($33,810 for 2026).' },
    { q: 'Over-contribute $2,000 to a TFSA for 3 months. Penalty?', options: ['$0', '$60', '$2,000'], answer: 1, explain: '1% × $2,000 × 3 = $60.' },
    { q: 'Money coming out of an RRSP is…', options: ['Tax-free', 'Taxed as income', 'Taxed as a capital gain'], answer: 1, explain: 'RRSP withdrawals are fully taxable income.' },
    { q: 'A TFSA is best described as…', options: ['An investment', 'A tax-free container you fill with investments', 'A savings account only'], answer: 1, explain: 'It’s a wrapper.' },
  ], takeaway: 'Know your room, pick the right container for each goal, and fill it with real investments.',
});

// ===================================================================
// 4.4 Investment taxes
// ===================================================================
const acb = quest({
  id: '4.4.1', title: 'Capital gains and adjusted cost base (ACB)', format: 'ACB calculator', level: 'Intermediate', minutes: 6,
  takeaway: 'Gain = sale price − ACB. Half the gain is taxable. ACB is the average cost of all your shares, including commissions.',
  lead: ['In a ', B('non-registered'), ' account, selling at a profit creates a capital gain. To know the gain you need your ', B('ACB'), ': the average price you paid per share, including fees.'],
  points: [['Buy 10 at $20, then 10 at $30 → ACB = $25 per share.'], ['Sell 5 at $40 → gain = 5 × ($40 − $25) = $75. Taxable: $37.50.'], ['Inside a TFSA or RRSP, you don’t track any of this.']],
  words: [['Adjusted cost base (ACB)', 'Your average cost per share, including fees, used to calculate capital gains.'], ['Non-registered account', 'A regular, taxable investment account (not a TFSA, RRSP or FHSA).']],
  play: calcStep({
    title: 'Two buys, one sale', controls: [
      { key: 'p1', label: 'First buy: 10 shares at', min: 10, max: 60, step: 1, value: 20, fmt: (v) => '$' + v },
      { key: 'p2', label: 'Second buy: 10 shares at', min: 10, max: 60, step: 1, value: 30, fmt: (v) => '$' + v },
      { key: 's', label: 'Sell 5 shares at', min: 5, max: 80, step: 1, value: 40, fmt: (v) => '$' + v },
    ],
    view: (v) => { const a = (v.p1 + v.p2) / 2, g = 5 * (v.s - a); return [table(['', ''], [['ACB per share', money(a, true)], ['Gain (or loss)', money(g, true)], ['Taxable (50%)', money(g / 2, true)], ['Tax at 30.5% marginal', money(Math.max(0, g / 2 * 0.305), true)]])]; },
  }),
});

const divTlh = quest({
  id: '4.4.2', title: 'Dividend tax credit, tax-loss harvesting and superficial losses', kind: 'game', format: 'Scenario game', level: 'Advanced', minutes: 6, xp: 35,
  takeaway: 'Canadian dividends get a credit, so they’re taxed lightly at lower incomes. Selling at a loss can offset gains, but rebuying within 30 days (a superficial loss) cancels the loss.',
  lead: ['Two advanced moves for taxable accounts.'],
  points: [[B('Dividend tax credit'), ': eligible Canadian dividends are grossed up 38%, then a big credit applies. Low earners can pay little or no tax on them.'], [B('Tax-loss harvesting'), ': sell a loser to lock in a capital loss that offsets gains.'], [B('Superficial loss rule'), ': if you (or your spouse, or your TFSA/RRSP) buy the same thing back within 30 days before or after, the loss is denied.']],
  words: [['Dividend tax credit', 'A credit that lowers tax on dividends from Canadian companies.'], ['Superficial loss', 'A capital loss denied because the same security was bought back within 30 days.'], ['Tax-loss harvesting', 'Selling investments at a loss to offset capital gains.']],
  play: sortStep({
    title: 'Does the loss count?', prompt: 'Is the capital loss allowed?',
    cards: [
      { what: 'Sell XEQT at a loss, buy it back 10 days later', a: 'n', why: 'Same security within 30 days: superficial loss.' },
      { what: 'Sell XEQT at a loss, buy a different but similar ETF (e.g. VEQT) the same day', a: 'y', why: 'Generally treated as a different security, so the loss usually counts. Not identical holdings.' },
      { what: 'Sell at a loss, buy the same ETF in your TFSA a week later', a: 'n', why: 'Your TFSA counts as you. Superficial loss.' },
      { what: 'Sell at a loss, wait 31 days, buy back', a: 'y', why: 'Outside the 30-day window.' },
    ],
    bins: [{ k: 'y', name: 'Loss counts', hint: 'Claimable', color: '#15803d', hl: '#effaf3' }, { k: 'n', name: 'Denied', hint: 'Superficial', color: '#c2410c', hl: '#fff4ed' }],
  }),
});

const location = quest({
  id: '4.4.3', title: 'Foreign withholding tax: which account for US ETFs?', kind: 'game', format: 'Asset-location puzzle', level: 'Advanced', minutes: 6, xp: 35,
  takeaway: 'US dividends lose 15% to US withholding tax. In an RRSP, US-listed ETFs are exempt by treaty. In a TFSA the 15% is lost for good.',
  lead: ['The US takes ', B('15%'), ' of dividends paid to Canadians. Where you hold the fund changes whether you can avoid or recover it.'],
  visual: () => table(['Account', 'US-listed ETF (e.g. VTI)', 'Canadian-listed US ETF (e.g. VFV)'], [['RRSP', 'No withholding (treaty)', '15% lost inside the fund'], ['TFSA', '15% lost', '15% lost'], ['Taxable', '15%, but you get a foreign tax credit', '15%, foreign tax credit usually available']]),
  points: [['For most beginners, the drag is small (~0.2% a year). Simplicity beats optimization at first.']],
  words: [['Foreign withholding tax', 'Tax a foreign country keeps from dividends paid to you, like the US 15%.'], ['Asset location', 'Choosing which account holds which investment to reduce tax.']],
  play: sortStep({
    title: 'Best home for it?', prompt: 'Which account fits best?',
    cards: [
      { what: 'US-listed S&P 500 ETF (in USD)', a: 'r', why: 'RRSP: the US treaty skips withholding tax.' },
      { what: 'Canadian dividend stocks', a: 'x', why: 'Taxable account gets the dividend tax credit (also fine in a TFSA).' },
      { what: 'High-growth investments you’ll hold for decades', a: 't', why: 'TFSA: the growth is never taxed, even decades later.' },
      { what: 'Bonds paying fully taxed interest', a: 'r', why: 'RRSP shelters fully taxed interest.' },
    ],
    bins: [{ k: 't', name: 'TFSA', hint: 'Growth', color: '#15803d', hl: '#effaf3' }, { k: 'r', name: 'RRSP', hint: 'US + interest', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'x', name: 'Taxable', hint: 'CDN dividends', color: '#7c3aed', hl: '#f5f3ff' }],
  }),
});

const boss44 = bossQuiz({
  id: '4.4.4', title: 'Boss: Tax-Smart Investor', badgeName: 'Tax-Smart Investor', questions: [
    { q: 'Buy 20 shares at $10 and 20 at $14. ACB?', options: ['$10', '$12', '$14'], answer: 1, explain: 'Average: $12.' },
    { q: 'Sell 10 of those at $20. Capital gain?', options: ['$80', '$100', '$200'], answer: 0, explain: '10 × ($20 − $12) = $80. Taxable half: $40.' },
    { q: 'You sell at a loss and rebuy in 2 weeks. Result?', options: ['Loss counts', 'Superficial loss, denied', 'Double loss'], answer: 1, explain: 'Within 30 days = superficial.' },
    { q: 'Best account for a US-listed ETF to avoid US withholding?', options: ['TFSA', 'RRSP', 'Taxable'], answer: 1, explain: 'Treaty exemption applies to RRSPs.' },
    { q: 'Canadian eligible dividends get…', options: ['A dividend tax credit', 'No tax ever', 'Double tax'], answer: 0, explain: 'Gross-up then a credit.' },
    { q: 'Do you track ACB inside a TFSA?', options: ['Yes', 'No, gains there aren’t taxed', 'Only for ETFs'], answer: 1, explain: 'No tax, no tracking needed.' },
  ], takeaway: 'ACB for gains, avoid superficial losses, and put the right funds in the right accounts.',
});

// ===================================================================
// 4.5 Side income
// ===================================================================
const t2125 = quest({
  id: '4.5.1', title: 'Self-employment basics and form T2125', format: 'Explainer + calculator', level: 'Advanced', minutes: 6,
  takeaway: 'Side business profit goes on T2125 and is taxed at your marginal rate, plus both halves of CPP. Nobody withholds tax, so set aside about 30% to 40%.',
  lead: ['Side income from freelancing, streaming or reselling is ', B('business income'), '. You report revenue minus expenses on ', B('form T2125'), '.'],
  points: [['You pay ', B('both halves of CPP'), ' on self-employment profit (11.9% in the base range).'], ['No withholding: set aside 30% to 40% of profit in a separate savings account.']],
  words: [['Self-employment income', 'Profit from a business you run yourself. Reported on T2125.']],
  play: calcStep({
    title: 'Side-gig profit on top of your job', controls: [
      { key: 'job', label: 'Job salary', min: 30000, max: 150000, step: 1000, value: 70000 },
      { key: 'rev', label: 'Side revenue', min: 0, max: 40000, step: 500, value: 8000 },
      { key: 'exp', label: 'Side expenses', min: 0, max: 15000, step: 250, value: 1500 },
    ],
    view: (v) => {
      const profit = Math.max(0, v.rev - v.exp), base = incomeTax(v.job), both = incomeTax(v.job + profit);
      const extraTax = both.total - base.total, cpp = Math.max(0, Math.min(v.job + profit, 74600) - Math.max(v.job, 3500)) * 0.119;
      return [bars([{ label: 'Profit', value: profit, color: '#1d4ed8' }, { label: 'Extra income tax', value: extraTax, color: '#c2410c' }, { label: 'CPP (both halves)', value: cpp, color: '#7c3aed' }, { label: 'You keep', value: profit - extraTax - cpp, color: '#15803d' }]),
        h('p', { class: 'mini' }, `Set aside about ${pc((extraTax + cpp) / Math.max(1, profit))} of profit.`)];
    },
  }),
});

const gst = quest({
  id: '4.5.2', title: 'GST registration and instalments', format: 'Threshold tracker', level: 'Advanced', minutes: 4,
  takeaway: 'Once your business revenue passes $30,000 over four calendar quarters, you must register for GST (5% in Alberta). Owe over $3,000 two years running and the CRA asks for instalments.',
  lead: ['Small suppliers under ', B('$30,000'), ' of revenue (over four consecutive quarters) don’t have to charge GST. Cross it and you must register, charge 5% GST in Alberta, and file GST returns.'],
  points: [['You can register early, which lets you claim back GST you paid on business costs.'], [B('Instalments'), ': if you owe more than $3,000 in tax in the current year and either of the two before, the CRA sends instalment reminders.']],
  words: [['Small supplier', 'A business with $30,000 or less in taxable sales over four quarters. GST registration is optional.']],
  check: [{ q: 'Your design side gig made $9,000, $8,000, $7,500 and $6,000 over four quarters. Must you register for GST?', options: ['Yes, it’s over $30,000', 'No, it’s $30,500 but rounded', 'No, it’s under'], answer: 0, explain: 'Total = $30,500 > $30,000, so you must register.' }],
});

const boss45 = bossQuiz({
  id: '4.5.3', title: 'Boss: Side Hustle Pro', badgeName: 'Side Hustle Pro', questions: [
    { q: 'Which form reports business income?', options: ['T4', 'T2125', 'T5008'], answer: 1, explain: 'T2125.' },
    { q: 'GST small-supplier threshold?', options: ['$10,000', '$30,000', '$100,000'], answer: 1, explain: '$30,000 over four quarters.' },
    { q: 'GST rate charged in Alberta?', options: ['5%', '13%', '0%'], answer: 0, explain: 'Alberta has only the 5% GST.' },
    { q: 'Self-employed CPP rate in the base range?', options: ['5.95%', '11.9%', '0%'], answer: 1, explain: 'You pay both the employee and employer halves.' },
    { q: 'Why set money aside from side income?', options: ['No tax is withheld', 'It’s a law', 'For GST only'], answer: 0, explain: 'Nobody withholds for you.' },
    { q: 'Self-employed filing deadline (for the return)?', options: ['April 30', 'June 15', 'March 1'], answer: 1, explain: 'June 15, but any balance is still due April 30.' },
  ], takeaway: 'Report on T2125, set aside tax and CPP, and watch the $30k GST line.',
});

const P = (g, c) => emblem(g, c, '#15803d');
export const branch = {
  blurb: 'Taxes are a batch job that runs every spring: withholding estimates all year, the return reconciles in April.',
  c1: '#86efac', c2: '#15803d',
  badge: { id: 'tax-cleared', name: 'Tax Master', icon: 'crown' },
  extras: [{ id: 'account-ace', name: 'Account Ace', how: 'Route every dollar right in 4.3.4.', icon: 'box', c1: '#fdba74', c2: '#c2410c' }],
  modules: [
    { id: '4.1', name: 'How Canadian income tax works', blurb: 'Brackets, credits, CPP/EI, your calculator', badge: 'Bracket Breaker', badgeId: 'bracket-breaker', icon: 'leaf', preview: P('🍰', 'Federal + Alberta'), about: 'Two layers of tax, bracket buckets, deductions vs credits, and a 2026 Alberta calculator.', lessons: [layers, brackets, creditsGame, cppEiQ, incomeTypes, calcQ, boss41] },
    { id: '4.2', name: 'Filing your return', blurb: 'Dates, slips, My Account, refunds', badge: 'Return Filer', badgeId: 'return-filer', icon: 'calendar', preview: P('📅', 'Tax season'), about: 'Everything for tax season: key dates, slips, software, benefits, and a mock return boss.', lessons: [dates, slips, myAccount, benefits, boss42] },
    { id: '4.3', name: 'Registered accounts', blurb: 'TFSA, RRSP, FHSA and which first', badge: 'Account Architect', badgeId: 'account-architect', icon: 'box', preview: P('📦', 'TFSA · RRSP · FHSA'), about: 'The tax-shelter toolkit: how each account works and which one gets your next dollar.', lessons: [container, tfsa, rrspFhsa, whichFirst, later, boss43] },
    { id: '4.4', name: 'Investment taxes', blurb: 'ACB, dividends, tax-loss harvesting, US ETFs', badge: 'Tax-Smart Investor', badgeId: 'tax-smart', icon: 'chartup', preview: P('🧮', 'Investment taxes'), about: 'Capital gains, ACB, dividends, superficial losses, and where to hold US funds.', lessons: [acb, divTlh, location, boss44] },
    { id: '4.5', name: 'Side income', blurb: 'T2125, GST, instalments', badge: 'Side Hustle Pro', badgeId: 'side-hustle', icon: 'receipt', preview: P('💼', 'Side income'), about: 'How side-hustle income gets taxed, when GST kicks in, and how to not get surprised in April.', lessons: [t2125, gst, boss45] },
  ],
};
