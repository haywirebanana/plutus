// Module 2.5 · Getting out of debt
import { h, money, B, quest, calcStep, sortStep, bossQuiz, bars, lineChart, legend, emblem, award } from './kit.js';

// Pay several debts with a fixed total budget. order: 'avalanche' (highest rate first) or 'snowball' (smallest balance first).
export function race(debts, budget, order) {
  const ds = debts.map((d) => ({ ...d }));
  let m = 0, interest = 0; const path = [ds.reduce((s, d) => s + d.bal, 0)]; const firstWin = {};
  while (ds.some((d) => d.bal > 0.5) && m < 600) {
    m++;
    ds.forEach((d) => { if (d.bal > 0) { const i = d.bal * d.apr / 1200; d.bal += i; interest += i; } });
    let left = budget;
    ds.forEach((d) => { if (d.bal > 0) { const p = Math.min(d.bal, d.min); d.bal -= p; left -= p; } });
    const live = ds.filter((d) => d.bal > 0.5).sort(order === 'avalanche' ? (a, b) => b.apr - a.apr : (a, b) => a.bal - b.bal);
    for (const d of live) { const p = Math.min(d.bal, left); d.bal -= p; left -= p; if (left <= 0) break; }
    ds.forEach((d) => { if (d.bal <= 0.5 && !firstWin[d.name]) firstWin[d.name] = m; });
    path.push(ds.reduce((s, d) => s + Math.max(0, d.bal), 0));
  }
  const first = Object.entries(firstWin).sort((a, b) => a[1] - b[1])[0];
  return { months: m, interest, path, first };
}
const DEBTS = [
  { name: 'Credit card', bal: 4200, apr: 20.99, min: 120 },
  { name: 'Car loan', bal: 9000, apr: 7.9, min: 220 },
  { name: 'Store card', bal: 900, apr: 29.99, min: 30 },
  { name: 'Line of credit', bal: 2500, apr: 9.5, min: 40 },
];

const methods = quest({
  id: '2.5.1', title: 'Avalanche vs snowball', format: 'Race animation', level: 'Intermediate', minutes: 6,
  takeaway: 'Avalanche (highest rate first) saves the most money. Snowball (smallest balance first) gives quick wins. The best plan is the one you actually stick to.',
  lead: ['Got several debts? Pay the minimum on all of them, then throw every extra dollar at ', B('one'), ' target. When it’s gone, roll its payment into the next. Two ways to pick the target:'],
  analogy: ['Avalanche is focusing the boss with the most damage. Snowball is clearing the small mobs first.', 'Focusing the big hitter is mathematically best. Clearing mobs gives you momentum and confidence. Both win the fight.'],
  points: [[B('Avalanche'), ': highest interest rate first. Least interest paid.'], [B('Snowball'), ': smallest balance first. Fastest first win, which keeps people motivated.']],
  words: [['Debt avalanche', 'Paying off debts from highest interest rate to lowest, while paying minimums on the rest.'], ['Debt snowball', 'Paying off debts from smallest balance to largest, for quick wins.']],
  play: calcStep({
    title: 'Race them: same debts, same budget', help: 'Debts: credit card $4,200 at 20.99%, car loan $9,000 at 7.9%, store card $900 at 29.99%, LOC $2,500 at 9.5%. Minimums total $410.',
    controls: [{ key: 'budget', label: 'Total monthly debt budget', min: 450, max: 1500, step: 25, value: 700 }],
    view: (v) => {
      const a = race(DEBTS, v.budget, 'avalanche'), s = race(DEBTS, v.budget, 'snowball');
      const ser = [{ label: 'Avalanche', color: '#1d4ed8', values: a.path }, { label: 'Snowball', color: '#d4a017', values: s.path }];
      return [legend(ser), lineChart(ser, { xLabel: (i) => 'mo ' + i, h: 200 }),
        bars([{ label: 'Avalanche interest', value: a.interest, color: '#1d4ed8', note: `${a.months} mo` }, { label: 'Snowball interest', value: s.interest, color: '#d4a017', note: `${s.months} mo` }]),
        h('p', { class: 'mini' }, `First debt gone: avalanche in month ${a.first[1]} (${a.first[0]}), snowball in month ${s.first[1]} (${s.first[0]}).`)];
    },
  }),
  check: [{ q: 'Which method always pays the least total interest?', options: ['Snowball', 'Avalanche', 'They’re identical'], answer: 1, explain: 'Hitting the highest rate first stops the most expensive interest soonest.' }],
});

const help = quest({
  id: '2.5.2', title: 'Consolidation, credit counselling and consumer proposals', kind: 'game', format: 'Pick-the-option game', level: 'Advanced', minutes: 6, xp: 35,
  takeaway: 'Lower your rate with consolidation if you can qualify. If not, a non-profit credit counsellor or a Licensed Insolvency Trustee can help. Avoid “debt relief” companies that charge big upfront fees.',
  lead: ['When debt gets heavy, there are real tools. From lightest to heaviest:'],
  points: [
    [B('Consolidation loan'), ': one new lower-rate loan pays off the high-rate debts. Only works if you stop re-using the cards.'],
    [B('Credit counselling / debt management plan'), ': a non-profit counsellor negotiates lower or zero interest, and you make one payment.'],
    [B('Consumer proposal'), ': through a ', B('Licensed Insolvency Trustee'), ', you legally settle for part of what you owe. Hits your credit for years, but avoids bankruptcy.'],
    [B('Bankruptcy'), ': the last resort, also through a trustee.'],
  ],
  words: [['Consolidation loan', 'One new loan, ideally at a lower rate, that pays off several other debts.'], ['Consumer proposal', 'A legal deal, arranged by a Licensed Insolvency Trustee, to repay part of your unsecured debt.'], ['Licensed Insolvency Trustee', 'A federally regulated professional who handles consumer proposals and bankruptcies.']],
  play: sortStep({
    title: 'What fits best?', prompt: 'Best next step?',
    cards: [
      { what: '$8k on cards at 21%, good credit, steady job', a: 'c', why: 'A lower-rate consolidation loan or balance transfer could cut the interest a lot.' },
      { what: '$25k of card debt, can’t qualify for a loan, missing payments', a: 'd', why: 'A non-profit credit counsellor can set up a debt management plan and lower the interest.' },
      { what: '$60k unsecured debt, income dropped, collectors calling daily', a: 'p', why: 'Talk to a Licensed Insolvency Trustee about a consumer proposal. The first meeting is free.' },
      { what: 'Ad: “Erase your debt! Pay us $2,000 upfront”', a: 'x', why: 'Big upfront fees are a red flag. Real non-profits and trustees don’t work like that.' },
      { what: '$3k on a card, decent cash flow', a: 'a', why: 'Just avalanche it with a budget. No special program needed.' },
    ],
    bins: [{ k: 'a', name: 'DIY plan', hint: 'Budget + avalanche', color: '#15803d', hl: '#effaf3' }, { k: 'c', name: 'Consolidate', hint: 'Lower rate', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'd', name: 'Counselling', hint: 'Non-profit', color: '#7c3aed', hl: '#f5f3ff' }, { k: 'p', name: 'Proposal', hint: 'Trustee', color: '#c2410c', hl: '#fff4ed' }, { k: 'x', name: 'Scam', hint: 'Run', color: '#b91c1c', hl: '#fef2f2' }],
  }),
  check: [{ q: 'Who can legally file a consumer proposal for you in Canada?', options: ['Any debt relief company', 'A Licensed Insolvency Trustee', 'Your bank'], answer: 1, explain: 'Only Licensed Insolvency Trustees can administer proposals and bankruptcies.' }],
});

const planner = {
  id: '2.5.3', title: 'Debt payoff planner', kind: 'game', format: 'Build-your-own planner', level: 'Advanced', minutes: 7, xp: 40,
  takeaway: 'List your debts, pick a method, set a budget you can keep, and watch the debt-free date move closer every time you add a little more.',
  steps: [
    (api) => {
      api.gate('Make a plan');
      const ds = [{ name: 'Debt A', bal: 3000, apr: 21, min: 90 }, { name: 'Debt B', bal: 6000, apr: 8, min: 150 }, { name: 'Debt C', bal: 800, apr: 25, min: 25 }];
      let budget = 500, method = 'avalanche', touched = 0;
      const out = h('div', { class: 'stack' });
      const rows = ds.map((d) => h('div', { class: 'card', style: { padding: '12px' } }, h('strong', {}, d.name),
        rangeRow('Balance', 0, 20000, 100, d.bal, money, (x) => { d.bal = x; upd(); }),
        rangeRow('Rate', 0, 30, 0.5, d.apr, (x) => x + '%', (x) => { d.apr = x; upd(); }),
        rangeRow('Minimum', 0, 500, 5, d.min, money, (x) => { d.min = x; upd(); })));
      function upd() {
        const mins = ds.reduce((s, d) => s + (d.bal > 0 ? d.min : 0), 0);
        if (budget < mins) { out.replaceChildren(h('div', { class: 'feedback bad' }, `Budget must cover the minimums (${money(mins)}).`)); return; }
        const r = race(ds.filter((d) => d.bal > 0), budget, method);
        const when = new Date(); when.setMonth(when.getMonth() + r.months);
        out.replaceChildren(h('div', { class: 'big-num small' }, r.months >= 600 ? 'Never at this rate' : 'Debt-free: ' + when.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' })),
          h('p', { class: 'lead' }, [`${r.months} months · `, B(money(r.interest)), ' in interest']), lineChart([{ label: 'Total debt', color: '#1d4ed8', values: r.path }], { h: 170, xLabel: (i) => 'mo ' + i }));
        if (++touched > 2) { api.open(); if (r.months <= 24) award('debt-slayer', 'Debt Slayer'); }
      }
      const seg = h('div', { class: 'seg' }, ['avalanche', 'snowball'].map((k) => h('button', { type: 'button', class: k === method ? 'on' : '', onclick: (e) => { method = k; [...seg.children].forEach((b) => b.classList.toggle('on', b === e.target)); upd(); } }, k[0].toUpperCase() + k.slice(1))));
      setTimeout(upd);
      return [h('span', { class: 'eyebrow' }, 'Your plan'), h('h2', {}, 'Plug in your own debts'), h('p', { class: 'muted' }, 'Use real numbers if you like. Nothing leaves your browser.'),
        h('div', { class: 'two-col', style: { alignItems: 'start' } },
          h('div', { class: 'stack' }, rows, rangeRow('Monthly debt budget', 50, 3000, 25, budget, money, (x) => { budget = x; upd(); }), seg), out)];
    },
  ],
};
function rangeRow(label, min, max, step, value, fmt, on) {
  const out = h('span', {}, fmt(value));
  return h('div', { class: 'control' }, h('label', {}, label, out), h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: (e) => { out.textContent = fmt(+e.target.value); on(+e.target.value); } }));
}

const boss = bossQuiz({
  id: '2.5.4', title: 'Boss: Debt Slayer', badgeName: 'Debt Free Hero',
  takeaway: 'Minimums on everything, extra on one target, roll payments forward, and get real help early if it’s too much.',
  questions: [
    { q: 'Debts: card $2,000 at 21%, car $8,000 at 6%, store card $500 at 28%. Avalanche target first?', options: ['Car', 'Card', 'Store card'], answer: 2, explain: 'Highest rate first: the 28% store card.' },
    { q: 'Same debts. Snowball target first?', options: ['Store card ($500)', 'Card ($2,000)', 'Car ($8,000)'], answer: 0, explain: 'Smallest balance first: $500 store card. Here both methods agree on the first target.' },
    { q: 'You finish off a $90/month card. What do you do with that $90?', options: ['Spend it, you earned it', 'Roll it into the next debt', 'Stop paying the others'], answer: 1, explain: 'Rolling the freed payment forward is what makes the avalanche or snowball speed up.' },
    { q: 'A consolidation loan only helps if…', options: ['The new rate is lower and you stop re-using the cards', 'It has a longer term', 'It’s from a new bank'], answer: 0, explain: 'Otherwise you end up with the loan AND new card debt.' },
    { q: 'Who runs consumer proposals?', options: ['Licensed Insolvency Trustees', 'The CRA', 'Credit bureaus'], answer: 0, explain: 'They’re federally regulated and the first consultation is free.' },
    { q: 'Which is a red flag?', options: ['A non-profit credit counsellor', 'A company asking for big fees upfront to “erase” debt', 'Your bank offering a lower rate'], answer: 1, explain: 'Upfront fees and big promises are classic debt-relief scams.' },
    { q: 'Why might someone choose snowball even though it costs more?', options: ['It’s required by law', 'Quick wins keep them motivated', 'It always finishes sooner'], answer: 1, explain: 'Motivation matters. A plan you quit costs way more than a slightly worse plan you stick to.' },
    { q: 'Total minimums are $400. Your budget is $350. What first?', options: ['Pick avalanche', 'Find more money or get help, since you can’t cover the minimums', 'Pay only the biggest debt'], answer: 1, explain: 'Missing minimums means fees and credit damage. Cut costs, raise income, or talk to a credit counsellor.' },
  ],
});

export const module = {
  id: '2.5', name: 'Getting out of debt', blurb: 'Avalanche vs snowball, help options, your planner', badge: 'Debt Free Hero', badgeId: 'debt-free-hero', icon: 'flag',
  about: 'The game plan for crushing debt: pick a method, get help if you need it, and build your own payoff plan.',
  preview: emblem('🏁', 'Debt payoff race', '#15803d'), lessons: [methods, help, planner, boss],
};
