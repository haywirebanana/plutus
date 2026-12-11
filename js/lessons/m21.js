// Module 2.1 · How credit cards actually work
import { h, money, B, quest, calcStep, sortStep, tfStep, orderStep, bossQuiz, flow, bars, lineChart, legend, emblem, award, pct } from './kit.js';

// Pay a card down month by month. pay(bal, interest) returns the payment.
export function payoff(bal, apr, pay, cap = 600) {
  let m = 0, interest = 0; const path = [bal];
  while (bal > 0.5 && m < cap) {
    const i = bal * apr / 1200; interest += i; bal += i;
    bal -= Math.min(bal, pay(bal, i)); m++; path.push(bal);
  }
  return { months: m, interest, path, stuck: m >= cap };
}
const yrs = (m) => (m >= 24 ? `${Math.round(m / 12 * 10) / 10} years` : `${m} months`);

const debitCredit = quest({
  id: '2.1.1', title: 'Debit vs credit: whose money is it?', format: 'Money-flow animation', minutes: 4,
  takeaway: 'Debit spends your money right now. Credit spends the bank’s money, and it’s only free if you pay the full statement balance on time.',
  lead: ['Both cards look the same and both get tapped. The difference is ', B('whose money moves'), '.'],
  visual: () => h('div', { class: 'stack' },
    h('strong', {}, 'Debit'), flow([['Tap', 'coffee $6'], ['Your chequing', '−$6 instantly'], ['Coffee shop']]),
    h('strong', {}, 'Credit'), flow([['Tap', 'coffee $6'], ['Bank pays', 'you owe $6'], ['Statement', 'a few weeks later'], ['You pay the bank']])),
  analogy: ['Credit is borrowed memory.', 'Used well, it lets your program do more. Leak it (carry a balance) and interest eats your RAM until the whole thing crashes.'],
  points: [
    [B('Debit'), ': money leaves your chequing account right away. Can’t spend what you don’t have.'],
    [B('Credit'), ': the bank fronts the money. You get a bill (a statement) and pay it later.'],
    ['Paid in full every month, a credit card costs ', B('$0 in interest'), ' and builds your credit score. Carry a balance and it’s usually ~20%+ a year.'],
  ],
  words: [['Credit limit', 'The most the bank will let you owe on a card at once.'], ['Revolving credit', 'Credit you can borrow, repay and borrow again, like a credit card or line of credit.']],
  play: sortStep({
    title: 'Debit or credit?', prompt: 'Which card fits best?',
    cards: [
      { what: 'You want purchase protection on a $1,200 laptop', a: 'c', why: 'Credit cards often add extended warranty and fraud protection, and disputes are easier because it’s the bank’s money on the line.' },
      { what: 'You keep forgetting to pay bills on time', a: 'd', why: 'Until autopay is set up, debit stops you from building a balance you might forget.' },
      { what: 'Booking a hotel or renting a car', a: 'c', why: 'Hotels and rentals put holds on your card. On debit, that hold freezes your actual cash.' },
      { what: 'You want to build a credit score', a: 'c', why: 'Only credit gets reported to Equifax and TransUnion. Debit doesn’t build history.' },
      { what: 'You’re tempted to overspend and would carry a balance', a: 'd', why: 'If you’ll carry a balance, the ~20% interest wipes out any rewards. Debit is the safer tool for now.' },
      { what: 'Buying groceries you’ll pay off in full anyway', a: 'c', why: 'Same money either way, but credit gives rewards and builds history. Just pay the full statement balance.' },
    ],
    bins: [{ k: 'd', name: 'Debit', hint: 'Your money', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'c', name: 'Credit', hint: 'Bank’s money', color: '#c2410c', hl: '#fff4ed' }],
  }),
  check: [{ q: 'You pay your full credit card statement balance every month. How much interest do you pay?', options: ['About 20% a year', '$0', 'Only interest on purchases over $100'], answer: 1, explain: 'Pay the full statement balance by the due date and the grace period means no interest at all on purchases.' }],
});

const cycle = quest({
  id: '2.1.2', title: 'The billing cycle: statement date, due date, grace period', format: 'Animated calendar', minutes: 5,
  takeaway: 'Purchases during the cycle land on the statement. Pay the full statement balance by the due date (at least 21 days later in Canada) and you pay no interest.',
  lead: ['Your card runs on a loop, about a month long. Two dates matter: the ', B('statement date'), ' and the ', B('due date'), '.'],
  visual: () => {
    const days = Array.from({ length: 56 }, (_, i) => i + 1);
    return h('div', { class: 'cal' }, days.map((d) => h('div', { class: 'cal-d' + (d <= 30 ? ' cyc' : '') + (d === 30 ? ' stmt' : '') + (d > 30 && d <= 51 ? ' grace' : '') + (d === 51 ? ' due' : ''), style: { animationDelay: d * 12 + 'ms' } }, d === 30 ? 'S' : d === 51 ? 'D' : '')),
      h('div', { class: 'pills', style: { gridColumn: '1 / -1', marginTop: '8px' } },
        h('span', { class: 'legend' }, h('i', { style: { background: '#dbe7ff' } }), 'Billing cycle (you spend)'),
        h('span', { class: 'legend' }, h('i', { style: { background: '#1d4ed8' } }), 'S = statement date'),
        h('span', { class: 'legend' }, h('i', { style: { background: '#dcfce7' } }), 'Grace period (21+ days)'),
        h('span', { class: 'legend' }, h('i', { style: { background: '#15803d' } }), 'D = due date')));
  },
  analogy: ['It’s like a season pass with a reset.', 'Everything you do during the season gets tallied on the statement date. Then you get a grace window to settle up before the penalties kick in.'],
  points: [
    [B('Statement date'), ': the cycle closes. Everything you bought gets added up into the statement balance.'],
    [B('Due date'), ': pay by here. In Canada the grace period must be at least ', B('21 days'), '.'],
    ['Pay the ', B('full statement balance'), ' by the due date and the grace period means zero interest on purchases.'],
  ],
  words: [['Statement date', 'The day your credit card’s billing cycle closes and your bill is calculated.'], ['Grace period', 'The interest-free gap between the statement date and the due date. At least 21 days in Canada.']],
  play: orderStep({ title: 'Put one card cycle in order', items: ['Buy stuff during the cycle', 'Statement date: bill is made', 'Grace period: at least 21 days', 'Due date: pay the full statement balance', 'New cycle already running'], why: 'The next cycle starts right after the statement date, so you’re always spending in one cycle while paying the last one.' }),
  check: [{ q: 'You buy a $300 jacket two days after your statement date. When is it first due?', options: ['On this month’s due date', 'On next cycle’s due date, almost two months away', 'Immediately'], answer: 1, explain: 'It lands on the next statement, so you get the rest of this cycle plus the next grace period. That’s why big buys right after the statement date get the longest float.' }],
});

const whichNumber = quest({
  id: '2.1.3', title: 'Statement vs current balance vs minimum payment', kind: 'game', format: '“Which number do I pay?” quiz', minutes: 5, xp: 35,
  takeaway: 'Pay the statement balance in full. The minimum keeps you out of late fees, but you still pay interest on everything.',
  lead: ['Open your card app and you’ll see three numbers. Only one is the “no interest” number.'],
  visual: () => h('div', { class: 'card', style: { padding: '16px', maxWidth: '420px', margin: '0 auto' } },
    h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', {}, 'Current balance'), h('strong', {}, '$1,240.18')),
    h('div', { class: 'row', style: { justifyContent: 'space-between', color: 'var(--green)' } }, h('span', {}, 'Statement balance ✓'), h('strong', {}, '$980.40')),
    h('div', { class: 'row', style: { justifyContent: 'space-between', color: 'var(--orange)' } }, h('span', {}, 'Minimum payment'), h('strong', {}, '$29.41')),
    h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: 'muted' }, 'Due date'), h('span', { class: 'muted' }, 'Jan 21'))),
  points: [
    [B('Current balance'), ': everything right now, including purchases after the statement. Not due yet.'],
    [B('Statement balance'), ': what you owed on the statement date. Pay this in full = no interest.'],
    [B('Minimum payment'), ': the smallest payment that avoids a late fee. You still get charged interest on the rest.'],
  ],
  words: [['Statement balance', 'What you owed when the billing cycle closed. Paying it in full by the due date avoids interest.'], ['Minimum payment', 'The smallest payment that keeps your account in good standing. Interest still applies to what’s left.']],
  play: tfStep({ cards: [
    ['Paying the minimum on time avoids interest.', false, 'It only avoids the late fee. Interest is charged on the unpaid part, usually from the purchase date.'],
    ['Paying the statement balance in full avoids interest on purchases.', true, 'That’s what the grace period is for.'],
    ['You need to pay the current balance to avoid interest.', false, 'You can, but you don’t have to. The newer purchases belong to the next statement.'],
    ['Missing a payment by 30+ days can hurt your credit score.', true, 'Lenders report late payments to the credit bureaus, and payment history is the biggest part of your score.'],
    ['Autopay for the statement balance is the easiest way to never pay interest.', true, 'Set it once, forget it. Just keep enough in chequing.'],
  ] }),
  check: [{ q: 'Statement balance $640, current balance $910, minimum $19. You want zero interest. Pay at least…', options: ['$19', '$640', '$910'], answer: 1, explain: '$640, the statement balance. Paying $910 is fine too, but the extra $270 isn’t due yet.' }],
});

const interest = quest({
  id: '2.1.4', title: 'How interest is charged, and the minimum-payment trap', kind: 'game', format: 'Balance-growth simulator', level: 'Intermediate', minutes: 6, xp: 35,
  takeaway: 'At ~21% interest, paying only the minimum can take decades. A fixed payment you can afford kills the balance in a couple of years.',
  lead: ['Carry a balance and the bank charges interest ', B('daily'), ', usually ~20% to 23% a year. And once you carry a balance, you lose the grace period on new purchases too.'],
  analogy: ['Interest on a balance is poison damage.', 'It ticks every single day. The minimum payment is a tiny heal that barely beats the tick, so the fight drags on for years.'],
  points: [
    ['Typical Canadian card rate: about ', B('20.99%'), ' on purchases, often higher on cash advances.'],
    ['Minimums are usually a small slice of the balance (often around 2% to 3%, or a flat ~$10). Rules vary by card.'],
    ['Interest is usually charged from the ', B('purchase date'), ' once you don’t pay in full.'],
  ],
  words: [['APR', 'Annual percentage rate: the yearly interest rate on a loan or card balance.'], ['Minimum-payment trap', 'Paying only the minimum, so most of each payment goes to interest and the balance barely shrinks.']],
  play: [calcStep({
    title: 'Minimum vs a fixed payment', help: 'Example minimum: 3% of the balance or $10, whichever is more.',
    controls: [
      { key: 'bal', label: 'Card balance', min: 500, max: 10000, step: 100, value: 3000 },
      { key: 'apr', label: 'Interest rate', min: 10, max: 30, step: 0.5, value: 21, fmt: (v) => v + '%' },
      { key: 'fix', label: 'Your fixed payment', min: 50, max: 600, step: 10, value: 150 },
    ],
    view: (v) => {
      const mn = payoff(v.bal, v.apr, (b) => Math.max(10, b * 0.03));
      const fx = payoff(v.bal, v.apr, () => v.fix);
      const s = [{ label: 'Minimum only', color: '#c2410c', values: mn.path.filter((_, i) => i % 3 === 0) }, { label: `${money(v.fix)} a month`, color: '#15803d', values: fx.path.filter((_, i) => i % 3 === 0).concat(Array(Math.max(0, Math.ceil(mn.path.length / 3) - Math.ceil(fx.path.length / 3))).fill(0)) }];
      if (fx.months > mn.months) s.reverse();
      return [legend(s), lineChart(s, { xLabel: (i) => Math.round(i / 4) + 'y' }),
        bars([{ label: 'Minimum: interest', value: mn.interest, color: '#c2410c', note: `· ${yrs(mn.months)}` }, { label: 'Fixed: interest', value: fx.interest, color: '#15803d', note: fx.stuck ? '· never pays off!' : `· ${yrs(fx.months)}` }])];
    },
  })],
  check: [{ q: 'Why does paying only the minimum take so long?', options: ['The bank adds fees every month', 'Most of each minimum payment goes to interest, so the balance barely drops', 'Minimum payments don’t count toward the balance'], answer: 1, explain: 'At 21%, a $3,000 balance builds about $52 of interest a month. A $90 minimum only knocks ~$38 off the actual balance.' }],
});

const fees = quest({
  id: '2.1.5', title: 'Spot the fee: cash advances, transfers, foreign spending', kind: 'game', format: 'Spot-the-fee hunt', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Never use a credit card for cash. Watch for the ~2.5% foreign fee abroad, and read the fee on any balance transfer.',
  lead: ['Most card fees come from three places: taking cash, moving a balance, and spending in another currency.'],
  points: [
    [B('Cash advance'), ': taking cash (or cash-like stuff, like some e-transfers or gambling) on a credit card. Fee + higher interest from day one, no grace period.'],
    [B('Balance transfer'), ': moving debt to a new card at a promo rate (like 0% to 3.99%). Usually a 1% to 3% fee, and the rate jumps when the promo ends.'],
    [B('Foreign transaction fee'), ': about ', B('2.5%'), ' on purchases in other currencies, including many US websites. Some cards waive it.'],
  ],
  words: [['Cash advance', 'Borrowing cash on a credit card. Fees plus interest from day one, with no grace period.'], ['Foreign transaction fee', 'A charge, often about 2.5%, on purchases made in a foreign currency.']],
  play: sortStep({
    title: 'Fee or no fee?', prompt: 'Does this trigger an extra fee or interest?',
    cards: [
      { what: 'Withdrawing $200 from an ATM with your credit card', a: 'y', why: 'Classic cash advance: a flat fee (often ~$4 to $5 or a %) plus interest from day one.' },
      { what: 'Buying a $60 Steam game in USD on a regular card', a: 'y', why: 'USD purchase = foreign transaction fee, around 2.5% (about $1.50 here). A no-FX-fee card avoids it.' },
      { what: 'Buying groceries in Edmonton and paying in full', a: 'n', why: 'Regular CAD purchase paid in full. No fee, no interest.' },
      { what: 'Moving $4,000 to a 0% balance-transfer card', a: 'y', why: 'Usually a 1% to 3% transfer fee up front ($40 to $120 here). Still can be worth it if it beats 21%.' },
      { what: 'Buying casino chips or lottery tickets on credit', a: 'y', why: 'Many banks treat these as cash advances. Fees and instant interest.' },
      { what: 'Paying your Alberta phone bill by card in full', a: 'n', why: 'Normal purchase. No extra fees if you pay the statement in full.' },
      { what: 'Using “convenience cheques” the bank mailed you', a: 'y', why: 'Those cheques are treated like cash advances. Read the fine print.' },
    ],
    bins: [{ k: 'y', name: 'Fee trap', hint: 'Extra cost', color: '#c2410c', hl: '#fff4ed' }, { k: 'n', name: 'All clear', hint: 'Normal purchase', color: '#15803d', hl: '#effaf3' }],
    badge: ['fee-hunter', 'Fee Hunter'],
  }),
  check: [{ q: 'You spend $2,000 in USD on a trip with a card that has a 2.5% foreign fee. Roughly how much is the fee?', options: ['$5', '$50', '$250'], answer: 1, explain: '2.5% × $2,000 = $50. A no-foreign-fee card would save all of it.' }],
});

const rewards = quest({
  id: '2.1.6', title: 'Rewards cards and who pays for them', format: 'Rewards break-even calculator', level: 'Advanced', minutes: 5,
  takeaway: 'A rewards card is only worth it if you pay in full, and the rewards beat the annual fee. Merchants pay for the rewards through interchange fees.',
  lead: ['Cash back or points sound like free money. They’re only free if you never carry a balance, and if the rewards beat the annual fee.'],
  analogy: ['Rewards are a battle pass.', 'If you play enough (spend you’d do anyway), the premium pass pays for itself. If not, the free tier wins. And if you start spending more just to “level up”, the pass is playing you.'],
  points: [
    ['Merchants pay a ', B('swipe fee'), ' (interchange) of roughly 1% to 2.5% on each credit purchase. That pays for your rewards, and everyone pays slightly higher prices for it.'],
    ['Carrying a balance at 21% erases a 2% reward instantly.'],
  ],
  words: [['Interchange fee', 'The fee a merchant pays the card network and bank each time you pay by credit card.'], ['Annual fee', 'A yearly charge for holding some credit cards, usually the ones with richer rewards.']],
  play: calcStep({
    title: 'Is the fee card worth it?', help: 'Compare a no-fee card (1% back) with a fee card.',
    controls: [
      { key: 'spend', label: 'Monthly spending on the card', min: 200, max: 4000, step: 50, value: 1200 },
      { key: 'rate', label: 'Fee card’s average return', min: 1, max: 5, step: 0.25, value: 2.5, fmt: (v) => v + '%' },
      { key: 'fee', label: 'Fee card’s annual fee', min: 0, max: 600, step: 10, value: 139 },
    ],
    view: (v) => {
      const free = v.spend * 12 * 0.01, prem = v.spend * 12 * v.rate / 100 - v.fee;
      return [bars([{ label: 'No-fee card (1%)', value: free, color: '#1d4ed8' }, { label: 'Fee card, after fee', value: prem, color: prem > free ? '#15803d' : '#c2410c' }]),
        h('p', { class: 'lead' }, prem > free ? ['Fee card wins by ', B(money(prem - free)), ' a year.'] : ['No-fee card wins by ', B(money(free - prem)), ' a year.']),
        h('p', { class: 'mini' }, `Break-even spending: ${money(v.fee / ((v.rate - 1) / 100) / 12)}/month.`)];
    },
  }),
  check: [{ q: 'You carry a $2,000 balance at 21% on a 2% cash-back card. Over a year, roughly what happens?', options: ['You come out ahead thanks to cash back', 'Interest (~$420) crushes the cash back', 'It breaks even'], answer: 1, explain: 'Interest on $2,000 at 21% is about $420 a year. You’d need to spend $21,000 at 2% just to match it.' }],
});

const boss = bossQuiz({
  id: '2.1.7', title: 'Boss: Card Shark', badgeName: 'Card Shark',
  takeaway: 'Pay the statement balance in full, autopay it, avoid cash advances, and pick a card whose rewards beat its fee.',
  questions: [
    { q: 'Maya’s statement closed on March 5 with $812 owing. Today the app shows $1,030. What should she pay by the due date to avoid interest?', options: ['$1,030', '$812', 'The minimum, $24'], answer: 1, explain: 'The statement balance, $812. The rest is from the new cycle.' },
    { q: 'What’s the minimum grace period on credit cards in Canada?', options: ['7 days', '14 days', '21 days'], answer: 2, explain: 'Federal rules require at least 21 days between the statement date and the due date.' },
    { q: 'Leo pays only the minimum on a $4,000 balance at 20.99%. What’s the main problem?', options: ['His score drops right away', 'Most of each payment is interest, so payoff takes many years', 'The bank can cancel his card'], answer: 1, explain: 'About $70 of interest builds each month, so a small minimum barely dents the balance.' },
    { q: 'Which costs interest from day one, with no grace period?', options: ['A grocery purchase paid in full', 'A cash advance', 'A purchase right after the statement date'], answer: 1, explain: 'Cash advances skip the grace period and usually come with a fee too.' },
    { q: 'A card has a 2.5% foreign fee. You buy US$400 of gear (C$550). Fee?', options: ['About $10', 'About $14', 'About $55'], answer: 1, explain: '2.5% × $550 = $13.75. Fees are on the Canadian-dollar amount.' },
    { q: 'Priya spends $800 a month. A card gives 3% back with a $150 fee. A no-fee card gives 1%. Which wins?', options: ['The 3% card, by about $42 a year', 'The no-fee card, by about $42 a year', 'They tie'], answer: 0, explain: '3% × $9,600 = $288 − $150 = $138. 1% × $9,600 = $96. Fee card wins by $42.' },
    { q: 'Who mainly pays for credit card rewards?', options: ['The government', 'Merchants, through interchange fees (and prices)', 'Nobody, banks just give it away'], answer: 1, explain: 'Merchants pay swipe fees on every credit purchase. Interest from people who carry balances helps too.' },
    { q: 'Easiest way to never pay credit card interest?', options: ['Pay the minimum on autopay', 'Autopay the full statement balance', 'Only use the card for big purchases'], answer: 1, explain: 'Autopay the statement balance and keep enough in chequing. Done.' },
  ],
});

export const module = {
  id: '2.1', name: 'How credit cards work', blurb: 'Billing cycles, interest, fees, rewards', badge: 'Card Shark', badgeId: 'card-shark', icon: 'card',
  about: 'Learn the dates, numbers and fees on a credit card so it works for you, not against you.',
  preview: emblem('💳', 'Credit cards'), lessons: [debitCredit, cycle, whichNumber, interest, fees, rewards, boss],
};
