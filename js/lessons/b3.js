// Branch 3 · Accounting basics (the data model)
import './deep3.js';
import { h, money, B, quest, calcStep, sortStep, tfStep, orderStep, bossQuiz, bars, stackBar, flow, table, emblem, award, ask } from './kit.js';

// ---------- shared visuals ----------
function scale(left, right, lLabel = 'Assets', rLabel = 'Liabilities + Equity') {
  const tilt = Math.max(-12, Math.min(12, (right - left) / Math.max(1, left + right) * 40));
  return h('svg', { viewBox: '0 0 300 170', width: '100%', style: { maxWidth: '360px', display: 'block', margin: '0 auto' }, role: 'img', 'aria-label': `${lLabel} ${money(left)}, ${rLabel} ${money(right)}` },
    h('path', { d: 'M150 40 L150 150 M110 150 H190', stroke: '#5c5c58', 'stroke-width': 5, 'stroke-linecap': 'round' }),
    h('g', { style: { transform: `rotate(${tilt}deg)`, transformOrigin: '150px 40px', transition: 'transform .5s ease' } },
      h('path', { d: 'M40 40 H260', stroke: '#1c1c1a', 'stroke-width': 5, 'stroke-linecap': 'round' }),
      h('path', { d: 'M40 40 L15 95 H65 Z', fill: '#dbe7ff', stroke: '#1d4ed8', 'stroke-width': 2 }),
      h('path', { d: 'M260 40 L235 95 H285 Z', fill: '#fde7d9', stroke: '#c2410c', 'stroke-width': 2 }),
      h('text', { x: 40, y: 115, 'text-anchor': 'middle', 'font-size': 12, fill: '#1d4ed8', 'font-weight': 700 }, money(left)),
      h('text', { x: 260, y: 115, 'text-anchor': 'middle', 'font-size': 12, fill: '#c2410c', 'font-weight': 700 }, money(right))),
    h('circle', { cx: 150, cy: 40, r: 7, fill: '#1c1c1a' }),
    h('text', { x: 40, y: 166, 'text-anchor': 'middle', 'font-size': 11, fill: '#5c5c58' }, lLabel),
    h('text', { x: 260, y: 166, 'text-anchor': 'middle', 'font-size': 11, fill: '#5c5c58' }, rLabel));
}
const tAccount = (name, dr = [], cr = []) => h('div', { class: 'taccount' }, h('strong', {}, name),
  h('div', { class: 'tcols' }, h('div', {}, h('small', {}, 'Debit'), dr.map((x) => h('div', {}, money(x)))), h('div', {}, h('small', {}, 'Credit'), cr.map((x) => h('div', {}, money(x))))));

// Journal-entry puzzle: pick the debit account and the credit account.
function journalStep({ title, accounts, events, badge }) {
  return (api) => {
    api.gate(`Record all ${events.length} entries`);
    let i = 0, right = 0, dr = null, cr = null;
    const box = h('div', { class: 'stack' }), log = h('div', { class: 'history' });
    const pick = (side, a, btns) => { if (side === 'dr') dr = a; else cr = a; btns.forEach((b) => b.classList.toggle('sel', b.dataset.a === a)); go.disabled = !(dr && cr); };
    const go = h('button', { class: 'btn', type: 'button', disabled: true, onclick: () => grade() }, 'Post entry');
    let drBtns = [], crBtns = [];
    function draw() {
      dr = cr = null; go.disabled = true;
      if (i >= events.length) {
        box.replaceChildren(h('div', { class: 'big-num small' }, `${right} / ${events.length} balanced entries`));
        go.style.display = 'none'; api.setScore(Math.max(0.4, right / events.length));
        if (badge && right === events.length) award(...badge);
        api.open(); return;
      }
      const e = events[i];
      drBtns = accounts.map((a) => h('button', { class: 'chip', type: 'button', 'data-a': a, onclick: () => pick('dr', a, drBtns) }, a));
      crBtns = accounts.map((a) => h('button', { class: 'chip', type: 'button', 'data-a': a, onclick: () => pick('cr', a, crBtns) }, a));
      box.replaceChildren(h('div', { class: 'sort-card' }, h('span', { class: 'eyebrow' }, `Entry ${i + 1} of ${events.length}`), h('div', { class: 'what', style: { fontSize: '20px' } }, e.what)),
        h('div', { class: 'two-col', style: { alignItems: 'start' } },
          h('div', { class: 'stack', style: { gap: '6px' } }, h('strong', {}, 'Debit (left side)'), h('div', { class: 'chips' }, drBtns)),
          h('div', { class: 'stack', style: { gap: '6px' } }, h('strong', {}, 'Credit (right side)'), h('div', { class: 'chips' }, crBtns))));
    }
    function grade() {
      const e = events[i], ok = dr === e.dr && cr === e.cr;
      if (ok) right++;
      log.prepend(h('div', { class: 'hist-item ' + (ok ? 'ok' : 'no') }, h('span', { class: 'mark' }, ok ? '✓' : '✗'),
        h('span', {}, `${e.what}: Dr ${e.dr} ${money(e.amt)} / Cr ${e.cr} ${money(e.amt)}. ${ok ? '' : e.why}`)));
      i++; draw();
    }
    draw();
    return [h('span', { class: 'eyebrow' }, 'Journal entry puzzle'), h('h2', {}, title), h('p', { class: 'muted' }, 'Pick which account gets debited and which gets credited. Every entry must balance.'),
      box, h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, go), h('span', { class: 'eyebrow' }, 'Your journal'), log];
  };
}

// ===================================================================
// Module 3.1 · The accounting equation
// ===================================================================
const equation = quest({
  id: '3.1.1', title: 'Assets = Liabilities + Equity', format: 'Balance-scale animation', minutes: 5,
  takeaway: 'Everything you own (assets) was paid for either with borrowed money (liabilities) or your own money (equity). The two sides always balance.',
  lead: ['The whole of accounting sits on one line: ', B('Assets = Liabilities + Equity'), '. It’s the same net worth idea from 1.1, rearranged.'],
  analogy: ['It’s a database transaction that must always balance.', 'Every commit touches at least two tables. If the totals ever drift, something is broken.'],
  words: [['Equity', 'What’s left for the owner after subtracting liabilities from assets. For you, it’s net worth.'], ['Accounting equation', 'Assets = Liabilities + Equity. Always true, after every transaction.']],
  play: (api) => {
    api.gate('Try all four events');
    let A = 5000, L = 1000; const E = () => A - L; let done = new Set();
    const viz = h('div'), note = h('p', { class: 'lead', style: { textAlign: 'center' } });
    const draw = (msg) => { viz.replaceChildren(scale(A, L + E()), h('p', { class: 'mini', style: { textAlign: 'center' } }, `Assets ${money(A)} = Liabilities ${money(L)} + Equity ${money(E())}`)); if (msg) note.textContent = msg; };
    const ev = [
      ['Get paid $2,000', () => { A += 2000; return 'Cash (asset) +$2,000, equity +$2,000. Balanced.'; }],
      ['Buy a $1,200 laptop on credit card', () => { A += 1200; L += 1200; return 'Laptop (asset) +$1,200, card (liability) +$1,200. Balanced.'; }],
      ['Pay $500 off the card', () => { A -= 500; L -= 500; return 'Cash −$500, card −$500. Both sides drop. Balanced.'; }],
      ['Spend $300 on a night out', () => { A -= 300; return 'Cash −$300, equity −$300 (an expense). Balanced.'; }],
    ];
    draw('Tap an event and watch both sides move.');
    return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, 'Tip the scale (you can’t)'), viz, note,
      h('div', { class: 'chips', style: { justifyContent: 'center' } }, ev.map(([t, f], k) => h('button', { class: 'chip', type: 'button', onclick: () => { draw(f()); done.add(k); if (done.size === ev.length) api.open(); } }, t)))];
  },
  check: [{ q: 'A company has $50,000 of assets and $20,000 of liabilities. Equity?', options: ['$70,000', '$30,000', '$20,000'], answer: 1, explain: 'Equity = Assets − Liabilities = $30,000.' }],
});

const fiveTypes = quest({
  id: '3.1.2', title: 'The five account types', kind: 'game', format: 'Sort-the-account game', minutes: 5, xp: 35,
  takeaway: 'Every account is one of five types: assets, liabilities, equity, revenue, or expenses. Revenue and expenses roll into equity.',
  lead: ['Every line in a set of books belongs to one of ', B('five types'), '. Learn them and the rest of accounting clicks.'],
  points: [[B('Assets'), ': what you own (cash, laptop, car).'], [B('Liabilities'), ': what you owe (card balance, loans).'], [B('Equity'), ': what’s left for the owner.'], [B('Revenue'), ': money earned (salary, sales).'], [B('Expenses'), ': money used up (rent, food).']],
  words: [['Revenue', 'Money earned from work or sales. It increases equity.'], ['Expense', 'Money used up to run your life or business. It decreases equity.']],
  play: sortStep({
    title: 'Sort the accounts', prompt: 'Which type?',
    cards: [
      { what: 'Chequing account balance', a: 'a', why: 'Cash you own: asset.' },
      { what: 'Student loan', a: 'l', why: 'Money you owe: liability.' },
      { what: 'Salary from your job', a: 'r', why: 'Money earned: revenue.' },
      { what: 'Rent', a: 'e', why: 'Used up each month: expense.' },
      { what: 'Your TFSA investments', a: 'a', why: 'Something you own: asset.' },
      { what: 'Credit card balance', a: 'l', why: 'Owed to the bank: liability.' },
      { what: 'Interest earned on your HISA', a: 'r', why: 'Money earned: revenue.' },
      { what: 'Owner’s starting money in a business', a: 'q', why: 'The owner’s stake: equity.' },
      { what: 'Phone bill', a: 'e', why: 'Used up: expense.' },
    ],
    bins: [{ k: 'a', name: 'Asset', hint: 'Own', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'l', name: 'Liability', hint: 'Owe', color: '#c2410c', hl: '#fff4ed' }, { k: 'q', name: 'Equity', hint: 'Owner’s', color: '#7c3aed', hl: '#f5f3ff' }, { k: 'r', name: 'Revenue', hint: 'Earned', color: '#15803d', hl: '#effaf3' }, { k: 'e', name: 'Expense', hint: 'Used up', color: '#a16207', hl: '#fffbeb' }],
  }),
  check: [],
});

const mirror = quest({
  id: '3.1.3', title: 'Why your bank calls a deposit a “credit”', format: 'Mirror-view animation', level: 'Intermediate', minutes: 4,
  takeaway: 'Your bank statement is written from the bank’s point of view. Your deposit is the bank’s liability (it owes you), so it “credits” your account.',
  lead: ['Ever wondered why depositing money is a “credit” on your bank statement, but “credit” on a card means you owe? It’s a ', B('mirror'), '.'],
  visual: () => h('div', { class: 'two-col' },
    h('div', { class: 'card', style: { padding: '14px' } }, h('strong', {}, 'Your books'), h('p', {}, 'Deposit $500 → your cash (asset) goes ', B('up'), '. Assets go up with a ', B('debit'), '.')),
    h('div', { class: 'card', style: { padding: '14px' } }, h('strong', {}, 'The bank’s books'), h('p', {}, 'They now owe you $500 → a ', B('liability'), ' for them. Liabilities go up with a ', B('credit'), '.'))),
  analogy: ['It’s like the scoreboard in a 1v1.', 'Your +1 is their −1. Same event, opposite sides, depending on whose screen you’re looking at.'],
  words: [['Debit', 'The left side of an entry. Increases assets and expenses.'], ['Credit (accounting)', 'The right side of an entry. Increases liabilities, equity and revenue.']],
  check: [{ q: 'Your bank statement says “credit $2,100” on payday. From YOUR books, that’s…', options: ['A debit to your cash', 'A credit to your cash', 'A liability'], answer: 0, explain: 'The bank credits what it owes you. On your own books, your cash (asset) is debited.' }],
});

const boss31 = bossQuiz({
  id: '3.1.4', title: 'Boss: Balance Keeper', badgeName: 'Balance Keeper', questions: [
    { q: 'Assets $80,000, equity $35,000. Liabilities?', options: ['$45,000', '$115,000', '$35,000'], answer: 0, explain: 'L = A − E = $45,000.' },
    { q: 'You buy a $900 bike with cash. What happens to total assets?', options: ['Up $900', 'Down $900', 'No change'], answer: 2, explain: 'Cash down $900, bike up $900. Same total.' },
    { q: 'A car loan is a…', options: ['Asset', 'Liability', 'Revenue'], answer: 1, explain: 'Money you owe.' },
    { q: 'Freelance income is a…', options: ['Revenue', 'Expense', 'Liability'], answer: 0, explain: 'Earned money = revenue, which grows equity.' },
    { q: 'Your bank “credits” your account when you get paid because…', options: ['The bank owes you more', 'You owe the bank', 'It’s a mistake'], answer: 0, explain: 'From the bank’s view your deposit is their liability.' },
    { q: 'Expenses affect which part of the equation?', options: ['They reduce equity', 'They increase liabilities only', 'None'], answer: 0, explain: 'Expenses use up resources and reduce equity.' },
  ], takeaway: 'Assets = Liabilities + Equity, always. Five account types, and revenue and expenses flow into equity.',
});

// ===================================================================
// Module 3.2 · Debits and credits
// ===================================================================
const tacc = quest({
  id: '3.2.1', title: 'Debit = left, credit = right: T-accounts', format: 'T-account visual', minutes: 5,
  takeaway: 'Debit just means left, credit just means right. Every transaction has equal debits and credits.',
  lead: ['Forget “good” and “bad”. In accounting, ', B('debit = left'), ' and ', B('credit = right'), '. A ', B('T-account'), ' is just a T with debits on the left and credits on the right.'],
  visual: () => h('div', { class: 'row', style: { justifyContent: 'center', gap: '18px', flexWrap: 'wrap' } }, tAccount('Cash', [2000], [1450, 120]), tAccount('Rent expense', [1450], []), tAccount('Salary revenue', [], [2000])),
  analogy: ['Debits and credits are like git diffs.', 'Every commit has additions and deletions, and they always net out across the files touched. No commit changes one file in isolation.'],
  points: [['Cash got $2,000 from salary (debit, left) and paid $1,450 rent and $120 phone (credits, right).'], ['Every debit has a matching credit somewhere else. Total debits = total credits. Always.']],
  words: [['T-account', 'A simple T drawing of one account: debits on the left, credits on the right.'], ['Double-entry', 'Recording every transaction in at least two accounts so debits equal credits.']],
  check: [{ q: 'In a T-account, debits go on the…', options: ['Left', 'Right', 'Bottom'], answer: 0, explain: 'Debit means the left side. Nothing more.' }],
});

const dealer = quest({
  id: '3.2.2', title: 'Which side increases what: DEALER', kind: 'game', format: 'Speed round', minutes: 5, xp: 35,
  takeaway: 'DEALER: Dividends, Expenses, Assets go up with Debits. Liabilities, Equity, Revenue go up with Credits.',
  lead: ['One mnemonic does it all: ', B('DEA-LER'), '.'],
  visual: () => h('div', { class: 'two-col' },
    h('div', { class: 'card', style: { padding: '14px', borderColor: '#1d4ed8' } }, h('strong', { style: { color: '#1d4ed8' } }, 'DEA: up with a DEBIT'), h('p', {}, 'Dividends (owner draws) · Expenses · Assets')),
    h('div', { class: 'card', style: { padding: '14px', borderColor: '#c2410c' } }, h('strong', { style: { color: '#c2410c' } }, 'LER: up with a CREDIT'), h('p', {}, 'Liabilities · Equity · Revenue'))),
  words: [['DEALER', 'Mnemonic: Dividends, Expenses, Assets increase with debits; Liabilities, Equity, Revenue increase with credits.']],
  play: sortStep({
    title: 'Debit or credit to INCREASE it?', prompt: 'To increase this account…', badge: ['dealer-pro', 'DEALER Pro'],
    cards: [
      { what: 'Cash', a: 'd', why: 'Asset → debit.' }, { what: 'Loan payable', a: 'c', why: 'Liability → credit.' },
      { what: 'Sales revenue', a: 'c', why: 'Revenue → credit.' }, { what: 'Rent expense', a: 'd', why: 'Expense → debit.' },
      { what: 'Owner’s equity', a: 'c', why: 'Equity → credit.' }, { what: 'Equipment', a: 'd', why: 'Asset → debit.' },
      { what: 'Credit card payable', a: 'c', why: 'Liability → credit.' }, { what: 'Owner withdrawals (draws)', a: 'd', why: 'The D in DEALER → debit.' },
    ],
    bins: [{ k: 'd', name: 'Debit', hint: 'Left', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'c', name: 'Credit', hint: 'Right', color: '#c2410c', hl: '#fff4ed' }],
  }),
});

const ACCTS = ['Cash', 'Credit card', 'Salary revenue', 'Rent expense', 'Food expense', 'Laptop', 'Student loan'];
const journal = quest({
  id: '3.2.3', title: 'Journal entries for everyday life', kind: 'game', format: 'Journal-entry puzzle', level: 'Intermediate', minutes: 7, xp: 40,
  takeaway: 'Every event = one debit + one credit for the same amount. Paycheque: Dr Cash, Cr Salary. Card purchase: Dr Expense, Cr Credit card. Paying the card: Dr Credit card, Cr Cash.',
  lead: ['Time to write real entries. For each event, pick the account that gets the ', B('debit'), ' and the one that gets the ', B('credit'), '.'],
  points: [['Ask: which account goes up or down? Then use DEALER to find the side.']],
  words: [['Journal entry', 'A record of one transaction: which accounts are debited and credited, and by how much.']],
  play: journalStep({
    title: 'A month in your books', accounts: ACCTS, badge: ['bookkeeper', 'Bookkeeper'],
    events: [
      { what: 'Paycheque lands: $2,400', dr: 'Cash', cr: 'Salary revenue', amt: 2400, why: 'Cash (asset) up = debit. Revenue up = credit.' },
      { what: 'Pay rent: $1,300', dr: 'Rent expense', cr: 'Cash', amt: 1300, why: 'Expense up = debit. Cash down = credit.' },
      { what: 'Groceries on credit card: $140', dr: 'Food expense', cr: 'Credit card', amt: 140, why: 'Expense up = debit. Card balance (liability) up = credit.' },
      { what: 'Buy a laptop on credit card: $1,100', dr: 'Laptop', cr: 'Credit card', amt: 1100, why: 'Laptop (asset) up = debit. Card (liability) up = credit.' },
      { what: 'Pay off the card: $1,240', dr: 'Credit card', cr: 'Cash', amt: 1240, why: 'Card (liability) down = debit. Cash down = credit.' },
      { what: 'Student loan payment: $200 (ignore interest)', dr: 'Student loan', cr: 'Cash', amt: 200, why: 'Loan (liability) down = debit. Cash down = credit.' },
    ],
  }),
});

const ledger = quest({
  id: '3.2.4', title: 'The ledger, trial balance, and accrual vs cash', format: 'Timeline visual', level: 'Intermediate', minutes: 6,
  takeaway: 'Entries go into the journal, get posted to the ledger, and a trial balance checks debits = credits. Accrual accounting records things when they happen, not when cash moves.',
  lead: ['The pipeline: ', B('journal'), ' (every entry in order) → ', B('general ledger'), ' (grouped by account) → ', B('trial balance'), ' (check that debits = credits).'],
  visual: () => flow([['Journal', 'by date'], ['General ledger', 'by account'], ['Trial balance', 'Dr = Cr?'], ['Statements', 'the report']]),
  points: [
    [B('Cash accounting'), ': record income and costs when money moves. Simple, like your bank app.'],
    [B('Accrual accounting'), ': record them when they’re ', B('earned or used'), '. A December invoice paid in January is December revenue.'],
    ['Adjusting entries fix timing: prepaid insurance gets used up monthly, a laptop ', B('depreciates'), ' over a few years.'],
  ],
  words: [['General ledger', 'All of an organization’s accounts with every entry posted to them.'], ['Trial balance', 'A list of every account balance, used to check total debits equal total credits.'], ['Accrual accounting', 'Recording revenue when earned and expenses when used, no matter when cash moves.'], ['Depreciation', 'Spreading the cost of a long-lasting asset over the years you use it.']],
  play: sortStep({
    title: 'Which month does it count in (accrual)?', prompt: 'Accrual: which month?',
    cards: [
      { what: 'You do freelance work in March, client pays in April', a: '1', why: 'Earned in March, so March revenue. April just collects the cash.' },
      { what: 'You pay a year of insurance in March', a: '3', why: 'Spread it: 1/12 is an expense each month, starting March.' },
      { what: 'March electricity bill arrives and is paid in April', a: '1', why: 'Used in March, so March expense.' },
      { what: 'Customer pays in March for work you’ll do in May', a: '2', why: 'Not earned yet. It’s a liability (unearned revenue) until May.' },
    ],
    bins: [{ k: '1', name: 'March', hint: 'When it happened', color: '#1d4ed8', hl: '#eef3ff' }, { k: '2', name: 'May', hint: 'When earned later', color: '#7c3aed', hl: '#f5f3ff' }, { k: '3', name: 'Spread', hint: 'Over months', color: '#15803d', hl: '#effaf3' }],
  }),
  check: [],
});

const boss32 = bossQuiz({
  id: '3.2.5', title: 'Boss: Double-Entry Duelist', badgeName: 'Double-Entry Duelist', questions: [
    { q: 'Aisha’s paycheque of $2,600 lands. Entry?', options: ['Dr Cash, Cr Salary revenue', 'Dr Salary revenue, Cr Cash', 'Dr Cash, Cr Credit card'], answer: 0, explain: 'Cash up (debit), revenue up (credit).' },
    { q: 'She buys $90 of gas on her credit card.', options: ['Dr Credit card, Cr Gas expense', 'Dr Gas expense, Cr Credit card', 'Dr Cash, Cr Gas expense'], answer: 1, explain: 'Expense up (debit), liability up (credit).' },
    { q: 'She pays $500 toward the card.', options: ['Dr Credit card, Cr Cash', 'Dr Cash, Cr Credit card', 'Dr Expense, Cr Cash'], answer: 0, explain: 'Liability down (debit), cash down (credit).' },
    { q: 'Which increases with a credit?', options: ['Rent expense', 'Revenue', 'Equipment'], answer: 1, explain: 'LER: liabilities, equity, revenue.' },
    { q: 'The trial balance shows debits $14,200 and credits $14,050. What does that mean?', options: ['All good', 'There’s an error somewhere', 'You made a profit'], answer: 1, explain: 'Debits must equal credits. A $150 gap means a mistake.' },
    { q: 'Accrual: work done in November, paid in December. Revenue month?', options: ['November', 'December', 'Split'], answer: 0, explain: 'Revenue counts when earned.' },
    { q: 'A $2,400 laptop used for 3 years. Straight-line depreciation per year?', options: ['$2,400', '$800', '$600'], answer: 1, explain: '$2,400 ÷ 3 = $800 a year.' },
    { q: '“Debit” literally means…', options: ['Bad', 'Left side', 'Money out'], answer: 1, explain: 'Just the left side. Whether it’s up or down depends on the account type.' },
  ], takeaway: 'Debit = left, credit = right, DEALER tells you which way is up, and every entry balances.',
});

// ===================================================================
// Module 3.3 · The three financial statements
// ===================================================================
const income = quest({
  id: '3.3.1', title: 'Income statement: did we make money?', format: 'Waterfall chart', minutes: 5,
  takeaway: 'Income statement = revenue − expenses over a period. It answers “did we make a profit?”',
  lead: ['The ', B('income statement'), ' (or P&L) covers a period, like a year. Revenue at the top, expenses subtracted, ', B('net income'), ' at the bottom.'],
  analogy: ['It’s your season stats.', 'Kills, deaths, and the final KDA for the whole season. Not a snapshot of one moment.'],
  words: [['Income statement', 'Shows revenue, expenses and profit over a period. Also called a P&L.'], ['Net income', 'Revenue minus all expenses. The bottom line.']],
  play: calcStep({
    title: 'Run a tiny coffee cart for a year',
    controls: [
      { key: 'rev', label: 'Sales', min: 20000, max: 150000, step: 1000, value: 80000 },
      { key: 'cogs', label: 'Beans, milk, cups (cost of goods)', min: 5000, max: 60000, step: 1000, value: 26000 },
      { key: 'ops', label: 'Rent, permits, wages', min: 5000, max: 80000, step: 1000, value: 35000 },
    ],
    view: (v) => {
      const gp = v.rev - v.cogs, op = gp - v.ops, tax = Math.max(0, op * 0.11), ni = op - tax;
      return [bars([{ label: 'Revenue', value: v.rev, color: '#1d4ed8' }, { label: '− Cost of goods', value: -v.cogs, color: '#c2410c' }, { label: '= Gross profit', value: gp, color: '#7c3aed' }, { label: '− Operating costs', value: -v.ops, color: '#c2410c' }, { label: '− Tax (~11%)', value: -tax, color: '#a16207' }, { label: '= Net income', value: ni, color: ni >= 0 ? '#15803d' : '#b91c1c' }], { max: v.rev }),
        h('p', { class: 'mini' }, `Gross margin ${Math.round(gp / v.rev * 100)}% · Net margin ${Math.round(ni / v.rev * 100)}%`)];
    },
  }),
  check: [{ q: 'Revenue $200k, expenses $170k. Net income?', options: ['$370k', '$30k', '$170k'], answer: 1, explain: '$200k − $170k = $30k.' }],
});

const balance = quest({
  id: '3.3.2', title: 'Balance sheet and cash flow statement', format: 'Statement visuals', level: 'Intermediate', minutes: 6,
  takeaway: 'Balance sheet = a snapshot of what you own and owe on one date. Cash flow statement = where cash actually moved: operating, investing, financing.',
  lead: ['The ', B('balance sheet'), ' is a photo on one date: assets on one side, liabilities and equity on the other. The ', B('cash flow statement'), ' tracks actual cash in three buckets.'],
  visual: () => h('div', { class: 'stack' },
    table(['Balance sheet (Dec 31)', ''], [['Cash', '$12,000'], ['Equipment', '$18,000'], [B('Total assets'), B('$30,000')], ['Loan', '$10,000'], ['Owner’s equity', '$20,000'], [B('Total L + E'), B('$30,000')]]),
    flow([['Operating', 'running the business'], ['Investing', 'buying equipment'], ['Financing', 'loans, owner money']])),
  analogy: ['Balance sheet is your inventory screen. Cash flow is the gold log.', 'Inventory shows what you have right now. The gold log shows every coin in and out, grouped by why.'],
  words: [['Balance sheet', 'A snapshot of assets, liabilities and equity on a specific date.'], ['Cash flow statement', 'Shows cash moving in and out, split into operating, investing and financing.']],
  play: sortStep({
    title: 'Which cash flow bucket?', prompt: 'Operating, investing or financing?',
    cards: [
      { what: 'Cash from customers', a: 'o', why: 'Day-to-day business: operating.' }, { what: 'Buying a new espresso machine', a: 'i', why: 'Long-term asset: investing.' },
      { what: 'Taking out a bank loan', a: 'f', why: 'Borrowing: financing.' }, { what: 'Paying staff wages', a: 'o', why: 'Running the business: operating.' },
      { what: 'Owner puts in $10,000', a: 'f', why: 'Owner money: financing.' }, { what: 'Selling an old delivery van', a: 'i', why: 'Long-term asset sold: investing.' },
    ],
    bins: [{ k: 'o', name: 'Operating', hint: 'Day to day', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'i', name: 'Investing', hint: 'Long-term assets', color: '#15803d', hl: '#effaf3' }, { k: 'f', name: 'Financing', hint: 'Loans, owners', color: '#7c3aed', hl: '#f5f3ff' }],
  }),
});

const linked = quest({
  id: '3.3.3', title: 'How the three link, and profit vs cash', kind: 'game', format: 'Case-study quiz', level: 'Advanced', minutes: 6, xp: 35,
  takeaway: 'Net income flows into equity on the balance sheet and starts the cash flow statement. A profitable business can still run out of cash if customers pay slowly or it grows too fast.',
  lead: ['The three statements are wired together: ', B('net income'), ' from the income statement adds to ', B('equity'), ' on the balance sheet, and it’s the starting line of the ', B('cash flow statement'), '.'],
  visual: () => flow([['Income statement', 'net income'], ['Balance sheet', 'equity grows'], ['Cash flow', 'starts from net income']]),
  points: [['Profit isn’t cash. Sell $100k on 90-day terms and you’re “profitable” but can’t make payroll.'], ['That’s why “cash is king”: more businesses die from running out of cash than from being unprofitable.']],
  words: [['Working capital', 'Current assets minus current liabilities. The cash cushion for day-to-day operations.']],
  play: [
    ask({ q: 'Northside Bikes made $80k profit, but its bank account dropped. Most likely why?', options: ['It made a math error', 'Customers haven’t paid yet and it bought lots of inventory', 'Profit is always negative'], answer: 1, explain: 'Profit counts sales when earned. Cash waits for customers to actually pay, and inventory eats cash first.' }),
    ask({ q: 'A startup loses money but has $5M in the bank after raising money. Which statement shows the raise?', options: ['Income statement', 'Cash flow statement (financing)', 'Neither'], answer: 1, explain: 'Raising money isn’t revenue. It shows under financing on the cash flow statement.' }),
  ],
});

const boss33 = bossQuiz({
  id: '3.3.4', title: 'Boss: Statement Reader', badgeName: 'Statement Reader', questions: [
    { q: 'Which statement is a snapshot on one date?', options: ['Income statement', 'Balance sheet', 'Cash flow statement'], answer: 1, explain: 'The balance sheet is a point in time.' },
    { q: 'Revenue $500k, cost of goods $300k, operating costs $150k. Operating profit?', options: ['$50k', '$200k', '$350k'], answer: 0, explain: 'Gross $200k − $150k = $50k.' },
    { q: 'Buying a building shows up under…', options: ['Operating', 'Investing', 'Financing'], answer: 1, explain: 'Long-term asset purchase.' },
    { q: 'Repaying a bank loan shows up under…', options: ['Operating', 'Investing', 'Financing'], answer: 2, explain: 'Debt repayment is financing.' },
    { q: 'Net income flows into which balance sheet line?', options: ['Cash only', 'Equity (retained earnings)', 'Liabilities'], answer: 1, explain: 'Profits kept in the business build retained earnings.' },
    { q: 'Why can a profitable company go bust?', options: ['It runs out of cash', 'Profits are illegal', 'It has too much equity'], answer: 0, explain: 'Bills are paid with cash, not profit.' },
  ], takeaway: 'Income statement = the season, balance sheet = the snapshot, cash flow = where cash really went.',
});

// ===================================================================
// Module 3.4 · Reading real companies
// ===================================================================
const reports = quest({
  id: '3.4.1', title: 'Finding annual reports: SEDAR+ and EDGAR', format: 'Walkthrough', level: 'Intermediate', minutes: 4,
  takeaway: 'Canadian public companies file on SEDAR+; US ones on EDGAR. The annual report has the three statements plus management’s explanation (MD&A).',
  lead: ['Every public company has to publish its numbers. In Canada they file on ', B('SEDAR+'), '; in the US, on ', B('EDGAR'), '. Most companies also post them on their “Investor relations” page.'],
  points: [['Look for the ', B('annual report'), ' or annual financial statements, and the ', B('MD&A'), ' (management discussion and analysis): management explaining the numbers in plain-ish words.'], ['Quarterly reports come out four times a year. Earnings season = when everyone reports at once.']],
  words: [['SEDAR+', 'Canada’s official site for public company filings.'], ['MD&A', 'Management’s discussion and analysis: the plain-language section explaining a company’s results.']],
  play: orderStep({ title: 'Find a company’s profit', items: ['Search the company on SEDAR+ (or its investor page)', 'Open the latest annual financial statements', 'Find the income statement', 'Read net income', 'Check the MD&A for the why'] }),
});

const ratios = quest({
  id: '3.4.2', title: 'Key ratios: margins, ROE, debt-to-equity, P/E', kind: 'game', format: 'Guess-the-company game', level: 'Intermediate', minutes: 7, xp: 40,
  takeaway: 'Ratios turn big numbers into comparable ones: margins (how profitable), ROE (return on owners’ money), debt-to-equity (how leveraged), current ratio (can it pay bills), P/E (how pricey).',
  lead: ['Raw numbers are hard to compare. Ratios fix that.'],
  visual: () => table(['Ratio', 'Formula', 'Tells you'], [['Net margin', 'Net income ÷ revenue', 'Profit per $1 of sales'], ['ROE', 'Net income ÷ equity', 'Return on owners’ money'], ['Debt-to-equity', 'Liabilities ÷ equity', 'How much is borrowed'], ['Current ratio', 'Current assets ÷ current liabilities', 'Can it pay short-term bills'], ['P/E', 'Share price ÷ earnings per share', 'How much investors pay per $1 of profit']]),
  words: [['Net margin', 'Net income divided by revenue.'], ['ROE', 'Return on equity: net income divided by shareholders’ equity.'], ['P/E ratio', 'Share price divided by earnings per share. A rough “how expensive” number.']],
  play: sortStep({
    title: 'Guess the business from its ratios', prompt: 'Which kind of company is this?',
    cards: [
      { what: 'Net margin 2%, huge revenue, inventory turns fast', a: 'g', why: 'Grocery stores run on thin margins and high volume.' },
      { what: 'Net margin 30%+, few physical assets', a: 's', why: 'Software companies have high margins once built.' },
      { what: 'Debt-to-equity very high, steady income, regulated', a: 'u', why: 'Utilities borrow heavily to build power plants and lines, with steady regulated returns.' },
      { what: 'P/E of 60, small profit, fast growth', a: 's', why: 'Investors pay up for growth, typical of hot tech.' },
      { what: 'Low P/E, big dividend, slow growth', a: 'u', why: 'Classic utility profile.' },
    ],
    bins: [{ k: 'g', name: 'Grocery chain', hint: 'Thin margins', color: '#15803d', hl: '#effaf3' }, { k: 's', name: 'Software', hint: 'Fat margins', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'u', name: 'Utility', hint: 'Heavy debt', color: '#a16207', hl: '#fffbeb' }],
  }),
  check: [{ q: 'Net income $5M, equity $25M. ROE?', options: ['5%', '20%', '25%'], answer: 1, explain: '$5M ÷ $25M = 20%.' }],
});

const redFlags = quest({
  id: '3.4.3', title: 'Red flags in financial statements', kind: 'game', format: 'True/false round', level: 'Advanced', minutes: 5, xp: 35,
  takeaway: 'Watch for profit rising while cash falls, debt piling up, receivables growing faster than sales, and constant “one-time” charges.',
  lead: ['Numbers can be technically correct and still misleading. A few patterns should make you look closer.'],
  points: [['Profits up, operating cash flow down, year after year.'], ['Receivables (money owed by customers) growing much faster than sales.'], ['“One-time” restructuring charges every single year.'], ['Auditor changes or delayed filings.']],
  words: [['Accounts receivable', 'Money customers owe a business for things already sold.']],
  play: tfStep({ cards: [
    ['Rising profit with falling operating cash flow for 3 years is worth investigating.', true, 'Profit you can’t collect isn’t worth much.'],
    ['A company calling the same charge “one-time” every year is a red flag.', true, 'If it happens every year, it’s a normal cost.'],
    ['High debt is always a red flag.', false, 'Depends on the business. Utilities and banks normally carry lots of debt.'],
    ['Receivables growing 40% while sales grow 5% is fine.', false, 'Could mean customers aren’t paying, or sales are being booked too early.'],
    ['A late filing with a new auditor deserves a closer look.', true, 'Not proof of anything, but a classic warning sign.'],
  ] }),
});

const boss34 = bossQuiz({
  id: '3.4.4', title: 'Boss: Ratio Ranger', badgeName: 'Ratio Ranger', questions: [
    { q: 'Where do Canadian public companies file reports?', options: ['SEDAR+', 'EDGAR', 'CRA My Account'], answer: 0, explain: 'SEDAR+ in Canada, EDGAR in the US.' },
    { q: 'Revenue $40M, net income $2M. Net margin?', options: ['2%', '5%', '20%'], answer: 1, explain: '$2M ÷ $40M = 5%.' },
    { q: 'Current assets $3M, current liabilities $2M. Current ratio?', options: ['0.67', '1.5', '5'], answer: 1, explain: '$3M ÷ $2M = 1.5. Above 1 means it can cover short-term bills.' },
    { q: 'Share price $50, earnings per share $2.50. P/E?', options: ['20', '125', '2.5'], answer: 0, explain: '$50 ÷ $2.50 = 20.' },
    { q: 'Which is the biggest red flag?', options: ['Steady margins', 'Profit up, cash flow down for years', 'Paying a dividend'], answer: 1, explain: 'Profit should turn into cash eventually.' },
    { q: 'Liabilities $60M, equity $20M. Debt-to-equity?', options: ['0.33', '3', '80'], answer: 1, explain: '$60M ÷ $20M = 3.' },
  ], takeaway: 'Find the filings, compute a few ratios, and know the red flags.',
});

// ===================================================================
// Module 3.5 · You, Inc.
// ===================================================================
const youInc = quest({
  id: '3.5.1', title: 'Your personal income statement and balance sheet', kind: 'game', format: 'Build-your-own statements', level: 'Intermediate', minutes: 6, xp: 35,
  takeaway: 'Treat yourself like a company: a yearly income statement (income vs spending) and a balance sheet (net worth). Savings rate is your net margin.',
  lead: ['You are a company. Revenue = your income. Expenses = your spending. Net income = what you save. Your balance sheet = your net worth.'],
  analogy: ['You, Inc. is your main character’s stat sheet.', 'Income is XP gained, expenses are XP spent, and net worth is your level.'],
  words: [['Savings rate', 'The share of your after-tax income that you save. Your personal net margin.']],
  play: calcStep({
    title: 'You, Inc. for one year',
    controls: [
      { key: 'inc', label: 'After-tax income', min: 25000, max: 120000, step: 1000, value: 52000 },
      { key: 'spend', label: 'Spending', min: 15000, max: 110000, step: 1000, value: 42000 },
      { key: 'assets', label: 'Assets (cash, TFSA, car)', min: 0, max: 150000, step: 1000, value: 24000 },
      { key: 'debt', label: 'Debts', min: 0, max: 80000, step: 1000, value: 9000 },
    ],
    view: (v) => {
      const ni = v.inc - v.spend, nw = v.assets - v.debt;
      return [h('div', { class: 'two-col' },
        h('div', { class: 'stack', style: { gap: '4px' } }, h('strong', {}, 'Income statement'), table(['', ''], [['Revenue', money(v.inc)], ['Expenses', money(-v.spend)], [B('Net income'), B(money(ni))]])),
        h('div', { class: 'stack', style: { gap: '4px' } }, h('strong', {}, 'Balance sheet'), table(['', ''], [['Assets', money(v.assets)], ['Liabilities', money(v.debt)], [B('Equity (net worth)'), B(money(nw))]]))),
        h('p', { class: 'lead' }, ['Savings rate (net margin): ', B(Math.round(ni / v.inc * 100) + '%'), '. Next year’s net worth if you save it all: ', B(money(nw + ni)), '.'])];
    },
  }),
});

const close = quest({
  id: '3.5.2', title: 'The monthly close: a 20-minute routine', format: 'Checklist', level: 'Intermediate', minutes: 4,
  takeaway: 'Once a month: check accounts, categorize spending, update net worth, compare to budget, set one action. Twenty minutes keeps your books clean.',
  lead: ['Companies “close the books” every month. You can too, in about ', B('20 minutes'), '.'],
  words: [['Monthly close', 'A routine of reviewing and wrapping up a month’s finances before starting the next.']],
  play: orderStep({ title: 'Your 20-minute monthly close', items: ['Download or open last month’s transactions', 'Categorize spending', 'Compare to your budget', 'Update your net worth', 'Pick one thing to change next month'], why: 'Same steps companies use, just smaller.' }),
});

const sideBiz = quest({
  id: '3.5.3', title: 'Side income: sole-proprietor bookkeeping', format: 'Explainer + sort', level: 'Advanced', minutes: 5,
  takeaway: 'A side hustle is a sole proprietorship. Keep its money separate, track income and expenses, save receipts, and report it on form T2125 at tax time (Branch 4).',
  lead: ['Freelancing, reselling, streaming income? That’s a ', B('sole proprietorship'), '. You report the profit on your personal tax return using ', B('form T2125'), '.'],
  points: [['Use a separate account so business and personal don’t mix.'], ['Keep receipts for expenses (generally 6 years in Canada).'], ['Set aside tax: there’s no employer withholding on side income.']],
  words: [['Sole proprietorship', 'A business owned by one person that isn’t a separate company. Profits go on your personal return.'], ['T2125', 'The CRA form for reporting business or professional income and expenses.']],
  play: sortStep({
    title: 'Business expense or not?', prompt: 'Deductible business expense?',
    cards: [
      { what: 'A new mic used only for your paid streaming', a: 'y', why: 'Used to earn the income: deductible (big equipment may be depreciated over years).' },
      { what: 'Your personal Netflix', a: 'n', why: 'Personal, not business.' },
      { what: 'Software subscription for client work', a: 'y', why: 'A cost of earning business income.' },
      { what: 'Lunch with your friend (not a client)', a: 'n', why: 'Personal meal.' },
      { what: 'Part of your phone bill, used for the business', a: 'y', why: 'The business-use portion can be claimed.' },
    ],
    bins: [{ k: 'y', name: 'Business', hint: 'Deductible', color: '#15803d', hl: '#effaf3' }, { k: 'n', name: 'Personal', hint: 'Not deductible', color: '#c2410c', hl: '#fff4ed' }],
  }),
});

const boss35 = bossQuiz({
  id: '3.5.4', title: 'Boss: You, Inc. CEO', badgeName: 'You, Inc. CEO', questions: [
    { q: 'Income $60k after tax, spending $48k. Savings rate?', options: ['12%', '20%', '80%'], answer: 1, explain: '$12k ÷ $60k = 20%.' },
    { q: 'Assets $30k, debts $12k. Net worth?', options: ['$42k', '$18k', '$12k'], answer: 1, explain: '$30k − $12k = $18k.' },
    { q: 'Which form reports sole-proprietor income?', options: ['T4', 'T2125', 'T5'], answer: 1, explain: 'T2125: business and professional activities.' },
    { q: 'Best way to keep side-hustle books clean?', options: ['Mix it all in one account', 'Use a separate account and keep receipts', 'Only track income'], answer: 1, explain: 'Separate money and saved receipts make tax time easy.' },
    { q: 'Your personal “net margin” is your…', options: ['Savings rate', 'Credit score', 'Tax bracket'], answer: 0, explain: 'What you keep out of each dollar you earn.' },
    { q: 'What’s the first step of a monthly close?', options: ['Gather last month’s transactions', 'Buy stocks', 'File taxes'], answer: 0, explain: 'You can’t review what you haven’t gathered.' },
  ], takeaway: 'Run your money like a small company: statements, a monthly close, and clean books for side income.',
});

const P = (g, c) => emblem(g, c, '#7c3aed');
export const branch = {
  blurb: 'Double-entry bookkeeping is a database transaction that must always balance. Every commit touches two tables.',
  c1: '#c4b5fd', c2: '#6d28d9',
  badge: { id: 'accounting-cleared', name: 'Chief Accountant', icon: 'crown' },
  extras: [
    { id: 'dealer-pro', name: 'DEALER Pro', how: 'Ace the DEALER speed round in 3.2.2.', icon: 'bolt', c1: '#fde047', c2: '#a16207' },
    { id: 'bookkeeper', name: 'Bookkeeper', how: 'Post all 6 journal entries correctly in 3.2.3.', icon: 'ledger', c1: '#99f6e4', c2: '#0f766e' },
  ],
  modules: [
    { id: '3.1', name: 'The accounting equation', blurb: 'A = L + E, five account types', badge: 'Balance Keeper', badgeId: 'balance-keeper', icon: 'scale', preview: () => h('div', { class: 'emblem' }, scale(6000, 6000)), about: 'The one equation behind all of accounting, the five account types, and why your bank’s “credit” is your debit.', lessons: [equation, fiveTypes, mirror, boss31] },
    { id: '3.2', name: 'Debits and credits', blurb: 'T-accounts, DEALER, journal entries', badge: 'Double-Entry Duelist', badgeId: 'double-entry', icon: 'ledger', preview: P('⇄', 'Debits and credits'), about: 'Learn the left/right rules and write real journal entries for a month of your life.', lessons: [tacc, dealer, journal, ledger, boss32] },
    { id: '3.3', name: 'The three financial statements', blurb: 'Income statement, balance sheet, cash flow', badge: 'Statement Reader', badgeId: 'statement-reader', icon: 'sheet', preview: P('📊', 'Financial statements'), about: 'The three reports every business makes, how they connect, and why profit isn’t cash.', lessons: [income, balance, linked, boss33] },
    { id: '3.4', name: 'Reading real companies', blurb: 'SEDAR+, ratios, red flags', badge: 'Ratio Ranger', badgeId: 'ratio-ranger', icon: 'chartup', preview: P('🔎', 'Reading companies'), about: 'Find real company reports, size them up with ratios, and spot the warning signs.', lessons: [reports, ratios, redFlags, boss34] },
    { id: '3.5', name: 'You, Inc.', blurb: 'Personal statements, monthly close, side income', badge: 'You, Inc. CEO', badgeId: 'you-inc', icon: 'receipt', preview: P('🧾', 'You, Inc.'), about: 'Run your own money like a company: your statements, a 20-minute monthly close, and side-hustle books.', lessons: [youInc, close, sideBiz, boss35] },
  ],
};
