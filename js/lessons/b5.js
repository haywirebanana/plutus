// Branch 5 · Investing (the long-running service)
import './deep5.js';
import { h, money, B, quest, calcStep, sortStep, tfStep, orderStep, bossQuiz, bars, stackBar, flow, table, emblem, award, ask, lineChart, legend } from './kit.js';

// Seeded random so charts look the same on every visit.
export function rng(seed = 7) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
export function normal(r) { const u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const grow = (start, rate, yrs, monthly = 0) => { let v = start; const out = [v]; for (let y = 0; y < yrs; y++) { v = v * (1 + rate) + monthly * 12; out.push(v); } return out; };
const pct = (x) => (Math.round(x * 1000) / 10) + '%';

// ===================================================================
// 5.1 The building blocks
// ===================================================================
const stocks = quest({
  id: '5.1.1', title: 'Stocks and bonds: owning vs lending', format: 'Pizza-slice animation', minutes: 5,
  takeaway: 'A stock is a slice of ownership in a company. A bond is a loan to a company or government that pays interest. Stocks grow more; bonds bounce less.',
  lead: ['Two main ways to invest: ', B('own'), ' a piece of something (stocks) or ', B('lend'), ' to someone (bonds).'],
  visual: () => h('div', { class: 'row', style: { justifyContent: 'center', gap: '24px', flexWrap: 'wrap' } },
    h('svg', { viewBox: '0 0 120 120', width: 140, class: 'pizza' }, Array.from({ length: 8 }, (_, i) => { const a1 = i * Math.PI / 4, a2 = (i + 1) * Math.PI / 4; return h('path', { d: `M60 60 L${60 + 50 * Math.cos(a1)} ${60 + 50 * Math.sin(a1)} A50 50 0 0 1 ${60 + 50 * Math.cos(a2)} ${60 + 50 * Math.sin(a2)} Z`, fill: i === 0 ? '#c2410c' : '#fbbf24', stroke: '#fff', 'stroke-width': 2, class: i === 0 ? 'slice' : '' }); })),
    h('div', { class: 'stack', style: { gap: '4px', maxWidth: '260px' } }, h('strong', {}, 'Stock = one slice'), h('span', { class: 'muted' }, 'You own part of the company. If it grows, your slice is worth more. If it fails, your slice can go to $0.'),
      h('strong', {}, 'Bond = an IOU'), h('span', { class: 'muted' }, 'You lend money, get interest, and your money back at the end (if they don’t default).'))),
  analogy: ['Stocks are owning a share of a guild. Bonds are lending the guild gold.', 'Owners share the loot when the guild wins big. Lenders just get their fixed repayment plus interest, win or lose (unless the guild goes under).'],
  words: [['Stock', 'A share of ownership in a company. Also called equity.'], ['Bond', 'A loan to a government or company that pays interest and returns your money at maturity.']],
  play: sortStep({
    title: 'Stock or bond?', prompt: 'Owning or lending?',
    cards: [
      { what: 'You buy 10 shares of a bank', a: 's', why: 'Shares = ownership.' }, { what: 'Government of Canada 5-year bond', a: 'b', why: 'You’re lending to the government.' },
      { what: 'You get paid fixed interest twice a year', a: 'b', why: 'Fixed interest is classic bond income.' }, { what: 'Your value can double if the company takes off', a: 's', why: 'Only owners get that upside.' },
      { what: 'A GIC from your bank', a: 'b', why: 'Close cousin of a bond: you lend the bank money for a fixed rate.' },
    ],
    bins: [{ k: 's', name: 'Stock', hint: 'Own', color: '#c2410c', hl: '#fff4ed' }, { k: 'b', name: 'Bond', hint: 'Lend', color: '#1d4ed8', hl: '#eef3ff' }],
  }),
});

const cashEq = quest({
  id: '5.1.2', title: 'Cash equivalents: HISA ETFs, GICs, money market', kind: 'game', format: 'Pick-the-tool game', minutes: 4, xp: 35,
  takeaway: 'For money you need within ~3 years: HISA, GIC, HISA ETF or money market fund. Safe-ish, low return, no big drops.',
  lead: ['Not every dollar should be in stocks. For short-term money, use the “parking lot” tools.'],
  points: [[B('GIC'), ': lock money for a set time at a fixed rate. CDIC-covered at a member institution.'], [B('HISA ETF / money market ETF'), ': trade like a stock, pay interest-like returns, very stable.']],
  words: [['GIC', 'Guaranteed Investment Certificate: lock money for a term at a guaranteed rate.'], ['Money market fund', 'A fund holding very short-term, safe debt. Stable value, modest interest.']],
  play: sortStep({ title: 'Stock market or parking lot?', prompt: 'Where should this money go?', cards: [
    { what: 'House down payment in 18 months', a: 'p', why: 'Too soon to risk a 30% drop. Parking lot.' }, { what: 'Retirement money, 35 years away', a: 'm', why: 'Long horizon: invest in the market.' },
    { what: 'Emergency fund', a: 'p', why: 'Must be there when you need it.' }, { what: 'Saving for a trip next summer', a: 'p', why: 'Short-term.' }, { what: 'TFSA money you won’t touch for 20 years', a: 'm', why: 'Long-term: market.' },
  ], bins: [{ k: 'p', name: 'Parking lot', hint: 'GIC, HISA', color: '#15803d', hl: '#effaf3' }, { k: 'm', name: 'Market', hint: 'Stocks/ETFs', color: '#c2410c', hl: '#fff4ed' }] }),
});

const funds = quest({
  id: '5.1.3', title: 'Mutual funds vs ETFs vs index funds', kind: 'game', format: 'Spot-the-difference game', minutes: 6, xp: 35,
  takeaway: 'A fund is a basket of investments. An index fund copies a market cheaply. An ETF is a fund that trades on an exchange. For most people, a low-cost index ETF is the right place to start.',
  lead: ['A ', B('fund'), ' pools money from lots of people to buy a basket. Three words get mixed up all the time:'],
  visual: () => table(['', 'What it is', 'Typical cost'], [['Mutual fund', 'A basket bought from a fund company, priced once a day', 'Often ~1.5%–2.5% a year in Canada'], ['Index fund', 'A basket that copies a market index (like the S&P/TSX)', 'Very low'], ['ETF', 'A fund that trades on a stock exchange all day', 'Index ETFs ~0.05%–0.25%']]),
  points: [['An ETF can be an index fund, and an index fund can be an ETF or a mutual fund. Index = strategy, ETF = wrapper.']],
  analogy: ['A fund is a bundle pack.', 'Instead of buying 3,000 skins one by one, you buy one bundle that holds them all. An index ETF is the cheap bundle that includes everything.'],
  words: [['ETF', 'Exchange-traded fund: a basket of investments that trades on a stock exchange like a single stock.'], ['Index fund', 'A fund that tracks a market index instead of picking stocks.'], ['Mutual fund', 'A pooled fund bought from a fund company, usually priced once a day.']],
  play: tfStep({ cards: [
    ['An ETF is always an index fund.', false, 'Most are, but some ETFs are actively managed.'],
    ['Index funds try to copy the market, not beat it.', true, 'That’s why they’re cheap.'],
    ['You can buy ETFs on Wealthsimple like a stock.', true, 'They trade on exchanges.'],
    ['Mutual funds trade all day long.', false, 'They’re priced once a day after the close.'],
    ['A fund holding 9,000 stocks is more diversified than one stock.', true, 'One company failing barely moves a basket of 9,000.'],
  ] }),
});

const etfDiv = quest({
  id: '5.1.4', title: 'How ETFs work, dividends and DRIPs', format: 'Basket visual', level: 'Intermediate', minutes: 5,
  takeaway: 'An ETF holds a basket and its price tracks the basket. Dividends from the holdings get paid out as distributions. A DRIP reinvests them automatically.',
  lead: ['Each ETF unit is a tiny slice of a big basket. Market makers create and redeem units so the ETF price stays close to the basket’s real value.'],
  visual: () => flow([['Companies', 'pay dividends'], ['ETF basket', 'collects them'], ['Distribution', 'paid to you'], ['DRIP', 'buys more units']]),
  points: [['A ', B('DRIP'), ' (dividend reinvestment plan) automatically buys more units with your payouts: compounding on autopilot.'], ['Dividends aren’t free money: the price drops by about the payout on the ex-dividend date.']],
  words: [['Distribution', 'Money an ETF or fund pays out from its holdings’ dividends and interest.'], ['DRIP', 'Dividend reinvestment plan: automatically uses payouts to buy more shares.'], ['Ticker', 'The short code for a stock or ETF, like XEQT.']],
  check: [{ q: 'An ETF pays a $1 distribution. What happens to its price that day, roughly?', options: ['Goes up $1', 'Drops about $1', 'Nothing'], answer: 1, explain: 'The cash leaves the basket, so the price drops by about the payout. Total value is the same.' }],
});

const boss51 = bossQuiz({ id: '5.1.5', title: 'Boss: Asset Apprentice', badgeName: 'Asset Apprentice', questions: [
  { q: 'Buying a share of a company makes you a…', options: ['Lender', 'Part-owner', 'Customer'], answer: 1, explain: 'Stocks = ownership.' },
  { q: 'A bond pays you…', options: ['A share of profits', 'Interest, then your money back', 'Nothing until you sell'], answer: 1, explain: 'It’s a loan.' },
  { q: 'Best home for a down payment you need in 1 year?', options: ['All-equity ETF', 'GIC or HISA', 'Crypto'], answer: 1, explain: 'Short-term money stays safe.' },
  { q: 'Index fund goal?', options: ['Beat the market', 'Copy the market cheaply', 'Avoid stocks'], answer: 1, explain: 'Match, not beat.' },
  { q: 'A DRIP…', options: ['Reinvests payouts automatically', 'Is a type of bond', 'Avoids all tax'], answer: 0, explain: 'Compounding on autopilot.' },
  { q: 'Typical Canadian mutual fund fee vs index ETF?', options: ['Similar', 'Mutual ~2% vs ETF ~0.2%', 'ETFs cost more'], answer: 1, explain: 'Big gap, and it compounds.' },
], takeaway: 'Stocks own, bonds lend, funds bundle, and cheap index ETFs are where most people should start.' });

// ===================================================================
// 5.2 Fees
// ===================================================================
const mer = quest({
  id: '5.2.1', title: 'MER: the silent leak', kind: 'game', format: 'Two-portfolio race', minutes: 6, xp: 35,
  takeaway: 'A 2% fee vs a 0.2% fee can eat a third or more of your money over 30 years, without you ever seeing a bill.',
  lead: ['The ', B('MER'), ' (management expense ratio) is a yearly fee taken from inside the fund. You never get a bill; your returns are just lower.'],
  analogy: ['Fees are a slow mana drain.', '2% a year feels tiny, but it ticks every year for decades, and it compounds against you.'],
  words: [['MER', 'Management expense ratio: a fund’s yearly cost as a % of your money, taken automatically.']],
  play: calcStep({
    title: 'Same market, different fees', help: '$300/month for 30 years, 7% before fees.',
    controls: [{ key: 'a', label: 'Cheap ETF fee', min: 0.05, max: 0.5, step: 0.05, value: 0.2, fmt: (v) => v.toFixed(2) + '%' }, { key: 'b', label: 'Mutual fund fee', min: 0.5, max: 3, step: 0.1, value: 2.0, fmt: (v) => v.toFixed(1) + '%' }],
    view: (v) => {
      const A = grow(0, 0.07 - v.a / 100, 30, 300), Bv = grow(0, 0.07 - v.b / 100, 30, 300);
      const s = [{ label: `ETF ${v.a.toFixed(2)}%`, color: '#15803d', values: A }, { label: `Mutual fund ${v.b.toFixed(1)}%`, color: '#c2410c', values: Bv }];
      return [legend(s), lineChart(s, { xLabel: (i) => 'yr ' + i, h: 200 }), h('p', { class: 'lead' }, ['Fees cost you ', B(money(A[30] - Bv[30])), ` (${pct((A[30] - Bv[30]) / A[30])} of what you could have had).`])];
    },
  }),
});

const brokers = quest({
  id: '5.2.2', title: 'Hidden fees and picking a platform', kind: 'game', format: 'Pick-the-platform quiz', level: 'Intermediate', minutes: 6, xp: 35,
  takeaway: 'Self-directed (DIY, cheapest), robo-advisor (automatic, ~0.4%–0.5% + fund fees), or advisor (most help, often the most fees). Know what you pay.',
  lead: ['Three ways to invest:'],
  visual: () => table(['Option', 'You do', 'Cost'], [['Self-directed (e.g. Wealthsimple self-directed)', 'Pick and buy ETFs yourself', 'Commission-free stock/ETF trades at many brokers + the ETF’s MER'], ['Robo-advisor (e.g. Wealthsimple managed)', 'Answer a quiz; it invests and rebalances', 'About 0.4%–0.5% a year + ETF MERs'], ['Bank advisor / mutual funds', 'Talk to someone', 'Often 1.5%–2.5% a year, sometimes more']]),
  points: [['Watch for: trailing commissions, deferred sales charges, account fees, FX conversion fees (around 1.5% on many platforms when buying US stocks).']],
  words: [['Robo-advisor', 'An online service that builds and manages a portfolio for you for a lower fee.'], ['Self-directed investing', 'Choosing and buying your own investments through a brokerage account.']],
  play: sortStep({ title: 'Which platform fits?', prompt: 'Best fit?', cards: [
    { what: 'Wants the lowest cost and is happy buying one ETF a month', a: 's', why: 'Self-directed + one all-in-one ETF is the cheapest setup.' },
    { what: 'Wants it 100% hands-off and will never log in', a: 'r', why: 'A robo-advisor handles everything for a modest fee.' },
    { what: 'Has a complex situation (business, inheritance, estate)', a: 'a', why: 'A fee-only planner or advisor can be worth it here.' },
    { what: 'Gets nervous and might panic-sell without guidance', a: 'r', why: 'Automation (and not seeing it daily) helps many people stay the course.' },
  ], bins: [{ k: 's', name: 'Self-directed', hint: 'DIY', color: '#15803d', hl: '#effaf3' }, { k: 'r', name: 'Robo', hint: 'Automatic', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'a', name: 'Advisor', hint: 'Human help', color: '#7c3aed', hl: '#f5f3ff' }] }),
});

const boss52 = bossQuiz({ id: '5.2.3', title: 'Boss: Fee Slayer', badgeName: 'Fee Slayer', questions: [
  { q: 'MER means…', options: ['A yearly fund fee', 'A trading fee', 'A tax'], answer: 0, explain: 'Management expense ratio.' },
  { q: '$100,000 in a 2% fund. Yearly fee?', options: ['$200', '$2,000', '$20'], answer: 1, explain: '2% × $100k.' },
  { q: 'Same $100,000 in a 0.2% ETF?', options: ['$200', '$2,000', '$20'], answer: 0, explain: '0.2% × $100k.' },
  { q: 'Robo-advisor fees are roughly…', options: ['0.4%–0.5% + ETF fees', '5%', 'Free forever'], answer: 0, explain: 'Plus the MER of the ETFs inside.' },
  { q: 'Cheapest simple setup for a DIY beginner?', options: ['Bank mutual funds', 'One all-in-one ETF in a self-directed account', 'Day trading'], answer: 1, explain: 'Low MER, no commissions on many platforms.' },
  { q: 'Why do fees matter so much over 30 years?', options: ['They compound against you', 'They’re tax deductible', 'They don’t'], answer: 0, explain: 'Every dollar lost to fees also loses its future growth.' },
], takeaway: 'Fees are the one return you control. Keep them low.' });

// ===================================================================
// 5.3 Risk, return, diversification
// ===================================================================
const ladder = quest({
  id: '5.3.1', title: 'Risk vs return, and what a crash feels like', format: 'Risk ladder + crash replay', minutes: 6,
  takeaway: 'Higher expected return comes with bigger, scarier drops. Stocks fell about 50% in 2008–09 and about 34% in a month in 2020, then recovered.',
  lead: ['The investments that grow the most also drop the hardest along the way.'],
  visual: () => bars([{ label: 'Cash / HISA', value: 2.5, color: '#15803d', note: 'tiny swings' }, { label: 'Bonds', value: 4, color: '#1d4ed8', note: 'small swings' }, { label: 'Balanced 60/40', value: 5.5, color: '#7c3aed', note: 'medium' }, { label: 'All stocks', value: 7.5, color: '#c2410c', note: 'big swings' }], { fmt: (v) => '~' + v + '%/yr', max: 8 }),
  points: [['Rough long-run return expectations, not promises.'], [B('Drawdown'), ' = drop from a peak. 2008–09: the US market fell ~50% and took years to recover. Early 2020: −34% in about a month, recovered within months.']],
  analogy: ['Volatility is the boss’s random big hits.', 'The fight is winnable, but only if you don’t rage-quit when your HP drops to half.'],
  words: [['Volatility', 'How much and how fast an investment’s price swings.'], ['Drawdown', 'The drop from a peak to a low, usually in %.']],
  play: (api) => {
    api.gate('Watch the replay');
    const r = rng(11); const path = [100]; let v = 100;
    for (let m = 1; m <= 72; m++) { const drift = m < 6 ? 0.005 : m < 22 ? -0.04 : 0.019; v *= 1 + drift + normal(r) * 0.03; path.push(Math.max(20, v)); }
    const box = h('div');
    const btn = h('button', { class: 'btn', type: 'button', onclick: () => {
      btn.disabled = true; let k = 2;
      const t = setInterval(() => { k += 2; box.replaceChildren(lineChart([{ label: 'Stocks', color: '#c2410c', values: path.slice(0, k) }], { yFmt: (x) => '$' + Math.round(x), xLabel: (i) => 'mo ' + i, h: 200 })); if (k >= path.length) { clearInterval(t); api.open(); } }, 40);
    } }, '▶ Replay a 2008-style crash');
    return [h('span', { class: 'eyebrow' }, 'Crash replay'), h('h2', {}, 'What −50% feels like'), h('p', { class: 'muted' }, 'A made-up path shaped like 2008–09, starting at $100.'), box, h('div', { class: 'row', style: { justifyContent: 'center' } }, btn)];
  },
});

const divers = quest({
  id: '5.3.2', title: 'Diversification and home-country bias', kind: 'game', format: 'Correlation animation', level: 'Intermediate', minutes: 6, xp: 35,
  takeaway: 'Holding thousands of companies across many countries smooths the ride. Canada is only about 3% of the world market, so don’t go all-in on Canada.',
  lead: [B('Diversification'), ' = don’t bet everything on one company, sector or country. When some fall, others hold up.'],
  points: [['Canada is roughly ', B('3%'), ' of global stock markets and is heavy in banks and energy. Many Canadians still hold mostly Canadian stocks (home-country bias).'], ['All-in-one ETFs typically hold ~25%–30% Canada, the rest US and international.']],
  words: [['Diversification', 'Spreading money across many investments so one bad one can’t sink you.'], ['Home-country bias', 'Holding far more of your own country’s stocks than its share of the world market.']],
  play: calcStep({
    title: 'One stock vs a basket', help: 'Each line is a simulated 10 years. More holdings = tighter range.',
    controls: [{ key: 'n', label: 'Number of holdings', options: [[1, '1'], [5, '5'], [30, '30'], [3000, '3,000']], value: 1 }],
    view: (v) => {
      const r = rng(5), runs = [];
      for (let k = 0; k < 6; k++) { let x = 100; const p = [x]; const vol = 0.35 / Math.sqrt(Math.min(v.n, 40)) + 0.15 * (v.n > 1 ? 1 : 0); for (let y = 0; y < 10; y++) { x *= Math.max(0.2, 1 + 0.07 + normal(r) * Math.max(0.16, vol)); p.push(x); } runs.push(p); }
      const cols = ['#c2410c', '#1d4ed8', '#15803d', '#7c3aed', '#d4a017', '#0f766e'];
      const fin = runs.map((p) => p[10]);
      return [lineChart(runs.map((p, i) => ({ label: 'run ' + (i + 1), color: cols[i], values: p })), { yFmt: (x) => '$' + Math.round(x), xLabel: (i) => 'yr ' + i, h: 200 }),
        h('p', { class: 'mini' }, `Ending range: $${Math.round(Math.min(...fin))} to $${Math.round(Math.max(...fin))} (started at $100).`)];
    },
  }),
  check: [{ q: 'About what share of the world’s stock market is Canada?', options: ['~3%', '~25%', '~50%'], answer: 0, explain: 'Roughly 3%. The US is around 60%.' }],
});

const tolerance = quest({
  id: '5.3.3', title: 'Risk tolerance vs risk capacity', kind: 'game', format: 'Self-assessment quiz', level: 'Intermediate', minutes: 5, xp: 30,
  takeaway: 'Risk tolerance is how much drop you can stomach. Risk capacity is how much your plans can handle. Your mix should respect both.',
  lead: [B('Risk tolerance'), ' = your gut: can you watch −30% without selling? ', B('Risk capacity'), ' = your situation: if it drops, does your life plan break?'],
  words: [['Risk tolerance', 'How comfortable you are with investment swings.'], ['Risk capacity', 'How much loss your finances and timeline can actually absorb.']],
  play: (api) => {
    api.gate('Answer all four');
    const qs = [['Time until you need most of this money?', [['Under 3 years', 0], ['3–10 years', 1], ['10+ years', 2]]], ['Stocks drop 30%. You…', [['Sell everything', 0], ['Hold, nervously', 1], ['Buy more', 2]]], ['Emergency fund in place?', [['No', 0], ['Some', 1], ['Yes, 3+ months', 2]]], ['Income stability?', [['Shaky', 0], ['OK', 1], ['Very stable', 2]]]];
    const ans = []; const out = h('div');
    const rows = qs.map(([q, opts], i) => h('div', { class: 'stack', style: { gap: '6px' } }, h('strong', {}, q), h('div', { class: 'seg' }, opts.map(([t, s]) => h('button', { type: 'button', onclick: (e) => { ans[i] = s; [...e.target.parentNode.children].forEach((b) => b.classList.toggle('on', b === e.target)); upd(); } }, t)))));
    function upd() {
      if (ans.filter((x) => x != null).length < qs.length) return;
      const sc = ans.reduce((a, b) => a + b, 0), eq = [20, 40, 60, 80, 100][Math.min(4, Math.floor(sc / 2))];
      out.replaceChildren(h('div', { class: 'feedback good' }, B(`Suggested mix: about ${eq}% stocks / ${100 - eq}% bonds. `), eq >= 80 ? 'Think XEQT/VEQT-style (100%) or XGRO/VGRO-style (80%).' : eq >= 60 ? 'A balanced-growth one-ticket ETF fits.' : 'Lean conservative, and keep short-term money out of stocks.'));
      api.open();
    }
    return [h('span', { class: 'eyebrow' }, 'Self-check'), h('h2', {}, 'How much risk fits you?'), ...rows, out, h('p', { class: 'mini' }, 'A learning tool, not personal advice.')];
  },
});

const boss53 = bossQuiz({ id: '5.3.4', title: 'Boss: Risk Wrangler', badgeName: 'Risk Wrangler', questions: [
  { q: 'Which usually has the highest long-run return AND the biggest drops?', options: ['HISA', 'Bonds', 'Stocks'], answer: 2, explain: 'Return and risk travel together.' },
  { q: 'A portfolio goes from $50k to $35k. Drawdown?', options: ['15%', '30%', '43%'], answer: 1, explain: '$15k ÷ $50k = 30%.' },
  { q: 'Canada’s share of world stocks?', options: ['~3%', '~20%', '~60%'], answer: 0, explain: 'About 3%.' },
  { q: 'Money needed in 2 years belongs in…', options: ['100% stocks', 'Safe, short-term tools', 'Crypto'], answer: 1, explain: 'Low capacity for loss.' },
  { q: 'Diversification mainly reduces…', options: ['Fees', 'The damage from any single bad investment', 'Taxes'], answer: 1, explain: 'One company failing barely matters in a basket of thousands.' },
  { q: 'Risk tolerance is about…', options: ['Your stomach for swings', 'Your income', 'Your age only'], answer: 0, explain: 'Capacity is about your situation.' },
], takeaway: 'More return means more bumps. Diversify globally and match risk to your timeline.' });

// ===================================================================
// 5.4 Building a simple portfolio
// ===================================================================
const allocation = quest({
  id: '5.4.1', title: 'Asset allocation and one-ticket ETFs', format: 'Allocation visual', minutes: 6,
  takeaway: 'Your stock/bond mix drives most of your results. All-in-one ETFs bundle a whole global portfolio into one ticker and rebalance themselves.',
  lead: [B('Asset allocation'), ' = your mix of stocks vs bonds. It matters more than which exact funds you pick. And Canada has ', B('all-in-one ETFs'), ' that do the whole thing in one ticker.'],
  visual: () => table(['Style', 'Stocks / bonds', 'Examples'], [['All equity', '100 / 0', 'XEQT, VEQT, ZEQT'], ['Growth', '80 / 20', 'XGRO, VGRO, ZGRO'], ['Balanced', '60 / 40', 'XBAL, VBAL, ZBAL'], ['Conservative', '40 / 60', 'XCNS, VCNS']]),
  points: [['Typical fees ~0.20%–0.25% a year. They hold thousands of stocks in Canada, the US and abroad, and rebalance automatically.'], ['Examples, not recommendations. Compare them yourself.']],
  analogy: ['An all-in-one ETF is a pre-built deck.', 'Instead of crafting each card, you grab a meta deck that’s already balanced and auto-updates.'],
  words: [['Asset allocation', 'How your money is split between stocks, bonds and cash.'], ['All-in-one ETF', 'A single ETF holding a full, globally diversified portfolio that rebalances itself.']],
  play: sortStep({ title: 'Match the person to a mix', prompt: 'Which allocation fits?', cards: [
    { what: '23, investing for retirement, sleeps fine in crashes', a: 'e', why: 'Long horizon + high tolerance: 100% or 80% stocks.' },
    { what: '58, retiring in 5 years', a: 'b', why: 'Shorter horizon: a balanced mix.' },
    { what: '30, long horizon, panicked and sold in 2020', a: 'g', why: 'Growth (80/20) can help them stay invested.' },
  ], bins: [{ k: 'e', name: '100 / 0', hint: 'All equity', color: '#c2410c', hl: '#fff4ed' }, { k: 'g', name: '80 / 20', hint: 'Growth', color: '#7c3aed', hl: '#f5f3ff' }, { k: 'b', name: '60 / 40', hint: 'Balanced', color: '#1d4ed8', hl: '#eef3ff' }] }),
});

const buildP = quest({
  id: '5.4.2', title: 'Build a three-fund portfolio', kind: 'game', format: 'Build-a-portfolio game', level: 'Intermediate', minutes: 6, xp: 40,
  takeaway: 'A DIY “couch potato” uses 3 funds: Canada, the rest of the world, and bonds. All-in-one ETFs do the same thing for you.',
  lead: ['The classic Canadian ', B('couch potato'), ': three index ETFs. Try to land near a sensible global mix.'],
  words: [['Couch potato portfolio', 'A simple, low-cost portfolio of a few index funds that you rebalance once in a while.'], ['Rebalancing', 'Selling a bit of what grew and buying what lagged to get back to your target mix.']],
  play: calcStep({
    title: 'Set your three funds', help: 'The bond fund gets whatever is left.',
    controls: [{ key: 'ca', label: 'Canadian stocks', min: 0, max: 100, step: 5, value: 50, fmt: (v) => v + '%' }, { key: 'w', label: 'US + international stocks', min: 0, max: 100, step: 5, value: 30, fmt: (v) => v + '%' }],
    view: (v) => {
      const b = Math.max(0, 100 - v.ca - v.w), over = v.ca + v.w > 100, eq = v.ca + v.w, caShare = eq ? v.ca / eq : 0;
      const tips = [];
      if (over) tips.push('Over 100%: lower one slider.');
      if (caShare > 0.4) tips.push(`Canada is ${Math.round(caShare * 100)}% of your stocks. Most all-in-ones use ~25%–30%.`);
      if (!over && caShare <= 0.4 && caShare >= 0.15) tips.push('Nice global balance.');
      const good = !over && caShare <= 0.4 && caShare >= 0.15;
      if (good) award('portfolio-builder', 'Portfolio Builder');
      return [stackBar([{ label: 'Canada', value: v.ca, color: '#c2410c' }, { label: 'World', value: v.w, color: '#1d4ed8' }, { label: 'Bonds', value: b, color: '#15803d' }], { fmt: (x) => x + '%' }),
        h('div', { class: 'feedback ' + (good ? 'good' : 'bad') }, tips.join(' ')), h('p', { class: 'mini' }, `That’s ${eq}/${b} stocks/bonds.`)];
    },
  }),
});

const trade = quest({
  id: '5.4.3', title: 'Placing your first trade', format: 'Walkthrough', level: 'Intermediate', minutes: 5,
  takeaway: 'Use a limit order near the current price during market hours. Trades settle in one business day (T+1). Buy, then mostly leave it.',
  lead: ['Buying an ETF on Wealthsimple or any broker comes down to a few choices.'],
  points: [[B('Market order'), ': buy now at whatever price. Fine for big ETFs mid-day, risky at the open or for thin stocks.'], [B('Limit order'), ': buy only at your price or better. Safer default.'], ['Trades in Canada and the US settle ', B('T+1'), ' (next business day).']],
  words: [['Market order', 'Buy or sell immediately at the best available price.'], ['Limit order', 'Buy or sell only at a set price or better.'], ['Settlement', 'When a trade is officially final and cash and shares swap. T+1 in Canada and the US.']],
  play: orderStep({ title: 'Your first ETF buy', items: ['Fund your TFSA (or other account)', 'Search the ticker (e.g. XEQT)', 'Choose a limit order near the current price', 'Enter the number of units', 'Review and submit', 'Set up a recurring buy'] }),
});

const boss54 = bossQuiz({ id: '5.4.4', title: 'Boss: Portfolio Builder', badgeName: 'Portfolio Architect', questions: [
  { q: 'What drives most of a portfolio’s ups and downs?', options: ['Asset allocation', 'The day you buy', 'The broker’s app'], answer: 0, explain: 'Stock/bond mix.' },
  { q: 'An 80/20 all-in-one ETF holds…', options: ['80% stocks, 20% bonds', '80% Canada', '80% cash'], answer: 0, explain: 'Stocks/bonds.' },
  { q: 'A couch potato portfolio usually has…', options: ['50 stocks', 'A few broad index funds', 'Only bonds'], answer: 1, explain: 'Simple and cheap.' },
  { q: 'A limit order means…', options: ['Buy at any price', 'Buy only at your price or better', 'Buy tomorrow'], answer: 1, explain: 'You set the max price.' },
  { q: 'Settlement for Canadian ETFs?', options: ['T+1', 'T+3', 'Instant'], answer: 0, explain: 'One business day.' },
  { q: 'Why rebalance?', options: ['To get back to your target mix', 'To time the market', 'To pay more fees'], answer: 0, explain: 'It keeps your risk where you chose it.' },
], takeaway: 'Pick an allocation, use one ETF or a few, buy with limit orders, and let it run.' });

// ===================================================================
// 5.5 Strategy and timing
// ===================================================================
const bestDays = quest({
  id: '5.5.1', title: 'Time in the market vs timing the market', format: '“Missing the best days” animation', minutes: 5,
  takeaway: 'The best days often come right after the worst ones. Miss a handful by being out of the market and your long-run return can drop by about half.',
  lead: ['Trying to jump out before drops and back in before rallies sounds smart. The problem: the biggest up days cluster right next to the scariest down days.'],
  visual: () => bars([{ label: 'Stayed invested', value: 100, color: '#15803d' }, { label: 'Missed 10 best days', value: 52, color: '#d4a017' }, { label: 'Missed 20 best days', value: 31, color: '#c2410c' }, { label: 'Missed 30 best days', value: 19, color: '#b91c1c' }], { fmt: (v) => v + '%', max: 100 }),
  points: [['Ending value vs staying invested, roughly, from US market studies over ~20 years. Exact numbers vary by period, but the pattern is consistent.']],
  analogy: ['It’s like AFK-ing during a raid to avoid the wipes.', 'You also miss the loot drops, and they happen right after the wipes.'],
  words: [['Market timing', 'Trying to move in and out of investments based on predicting short-term moves.']],
  check: [{ q: 'Why is market timing so hard?', options: ['Best and worst days happen close together', 'It’s illegal', 'Markets only go up'], answer: 0, explain: 'You need to be right twice: when to leave and when to return.' }],
});

const dca = quest({
  id: '5.5.2', title: 'Dollar-cost averaging vs lump sum', format: 'Historical-style comparison', level: 'Intermediate', minutes: 5,
  takeaway: 'Lump sum wins about two-thirds of the time because markets usually rise. DCA feels better and limits regret. Investing every payday is DCA by default, and that’s great.',
  lead: ['Got $12,000 at once? Invest it all now (', B('lump sum'), ') or $1,000 a month for a year (', B('DCA'), ')?'],
  words: [['Dollar-cost averaging', 'Investing a fixed amount on a schedule, no matter the price.'], ['Lump sum investing', 'Investing all available money at once.']],
  play: calcStep({
    title: '$12,000: all now vs $1,000/month', controls: [{ key: 'path', label: 'What the market does this year', options: [['up', 'Rises 10%'], ['flat', 'Flat'], ['crash', 'Drops then recovers']], value: 'up' }],
    view: (v) => {
      const pr = Array.from({ length: 13 }, (_, m) => v.path === 'up' ? 100 * (1 + 0.1 * m / 12) : v.path === 'flat' ? 100 : 100 * (1 - 0.3 * Math.sin(Math.PI * m / 12)));
      const lump = 12000 / pr[0] * pr[12]; let units = 0; for (let m = 0; m < 12; m++) units += 1000 / pr[m]; const d = units * pr[12];
      return [bars([{ label: 'Lump sum', value: lump, color: '#1d4ed8' }, { label: 'DCA', value: d, color: '#15803d' }], { max: Math.max(lump, d) * 1.05 }), h('p', { class: 'mini' }, lump > d ? 'Rising market: lump sum wins.' : lump < d ? 'Dip mid-year: DCA bought cheap units and wins.' : 'Tie.')];
    },
  }),
});

const rebalanceSell = quest({
  id: '5.5.3', title: 'Rebalancing and when selling makes sense', kind: 'game', format: 'Scenario quiz', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Sell for a reason: you need the money for a goal, to rebalance, or for a tax move. Not because of a scary headline.',
  lead: ['Good reasons to sell are boring. Bad reasons are emotional.'],
  points: [[B('Calendar rebalancing'), ': once a year, reset to target. ', B('Threshold'), ': when a piece drifts 5+ points off target.']],
  play: sortStep({ title: 'Good reason to sell?', prompt: 'Sell or hold?', cards: [
    { what: 'You need the down payment next month', a: 's', why: 'Goal is here. Move it to safety (ideally earlier!).' },
    { what: 'Headline: “Recession coming!”', a: 'h', why: 'Headlines aren’t a plan.' },
    { what: 'Stocks grew to 90% of your 80/20 portfolio', a: 's', why: 'Rebalance: trim stocks back to 80%.' },
    { what: 'A friend doubled his money on a meme coin', a: 'h', why: 'FOMO is not a reason to dump your plan.' },
    { what: 'Your ETF is down 15% in a correction', a: 'h', why: 'Drops are the price of admission. Hold (or buy).' },
  ], bins: [{ k: 's', name: 'Sell / trim', hint: 'Has a reason', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'h', name: 'Hold', hint: 'Emotion', color: '#15803d', hl: '#effaf3' }] }),
});

const crashGame = quest({
  id: '5.5.4', title: 'Market-crash survival game', kind: 'game', format: 'Crash survival game', level: 'Intermediate', minutes: 6, xp: 40,
  takeaway: 'Panic selling locks in losses. Holding (and buying) through a crash is how long-term investors win. SPIVA data shows most active funds trail the index anyway.',
  lead: ['You have $20,000 invested. A crash is coming. Each quarter, decide what to do. Your behaviour is the real test.'],
  words: [['Panic selling', 'Selling investments in fear during a drop, often near the bottom.'], ['SPIVA', 'S&P’s reports comparing active funds to their index. Most active funds underperform over the long run.']],
  play: (api) => {
    api.gate('Survive 8 quarters');
    const moves = [-0.08, -0.15, -0.2, 0.05, 0.12, 0.1, 0.15, 0.08];
    let q = 0, inv = 20000, cash = 0, sold = false; const log = h('div', { class: 'history' }), box = h('div', { class: 'stack' });
    function act(k) {
      if (k === 'sell') { cash += inv; inv = 0; sold = true; } if (k === 'buy' && cash + 2000 > 0) { inv += 2000; }
      if (k === 'back') { inv += cash; cash = 0; }
      inv *= 1 + moves[q];
      log.prepend(h('div', { class: 'hist-item ' + (moves[q] < 0 ? 'no' : 'ok') }, h('span', { class: 'mark' }, (moves[q] > 0 ? '+' : '') + Math.round(moves[q] * 100) + '%'), h('span', {}, `Q${q + 1}: ${{ hold: 'held', sell: 'sold everything', buy: 'added $2,000', back: 'bought back in' }[k]}`)));
      q++; draw();
    }
    function draw() {
      const total = inv + cash;
      if (q >= moves.length) {
        const ref = 20000 * moves.reduce((a, m) => a * (1 + m), 1);
        box.replaceChildren(h('div', { class: 'big-num small' }, money(total)), h('p', { class: 'lead' }, total >= ref ? 'You held through the crash and came out ahead.' : `Holding would have left you with about ${money(ref)}. Selling during the drop cost you.`));
        if (!sold) award('diamond-hands', 'Diamond Hands');
        api.setScore(sold ? 0.5 : 1); api.open(); return;
      }
      box.replaceChildren(h('div', { class: 'big-num small' }, `Quarter ${q + 1}: ${money(total)}`), h('p', { class: 'muted' }, q < 3 ? 'Markets are sliding. The news is scary.' : 'Things look like they might be recovering… or is it a trap?'),
        h('div', { class: 'options' }, inv > 0 ? [h('button', { class: 'opt', type: 'button', onclick: () => act('hold') }, 'Hold'), h('button', { class: 'opt', type: 'button', onclick: () => act('buy') }, 'Add $2,000 from savings'), h('button', { class: 'opt', type: 'button', onclick: () => act('sell') }, 'Sell everything')]
          : [h('button', { class: 'opt', type: 'button', onclick: () => act('hold') }, 'Stay in cash'), h('button', { class: 'opt', type: 'button', onclick: () => act('back') }, 'Buy back in')]));
    }
    draw();
    return [h('span', { class: 'eyebrow' }, 'Survival game'), h('h2', {}, 'Can you hold through a crash?'), box, h('span', { class: 'eyebrow' }, 'Your quarters'), log];
  },
  check: [{ q: 'SPIVA reports mostly show that…', options: ['Most active funds beat the index', 'Most active funds trail their index over 10–15 years', 'Indexes always lose'], answer: 1, explain: 'Roughly 85%–90%+ of active funds underperform over long periods.' }],
});

const boss55 = bossQuiz({ id: '5.5.5', title: 'Boss: Steady Hands', badgeName: 'Steady Hands', questions: [
  { q: 'Missing the 10 best days over ~20 years roughly…', options: ['Halves your result', 'Doesn’t matter', 'Doubles it'], answer: 0, explain: 'The best days do a lot of the work.' },
  { q: 'Lump sum beats DCA about…', options: ['Two-thirds of the time', 'Never', 'Always'], answer: 0, explain: 'Markets rise more often than not.' },
  { q: 'Good reason to sell?', options: ['Scary headline', 'Rebalancing back to target', 'Friend’s crypto win'], answer: 1, explain: 'Rebalancing has a plan behind it.' },
  { q: 'Your stocks drop 25%. Long horizon. Best move?', options: ['Sell', 'Hold or keep buying', 'Switch to day trading'], answer: 1, explain: 'Stay the course.' },
  { q: 'Threshold rebalancing means…', options: ['Rebalancing when a piece drifts past a set gap', 'Rebalancing daily', 'Never rebalancing'], answer: 0, explain: 'E.g. 5 points off target.' },
  { q: 'Recency bias is…', options: ['Assuming what just happened will keep happening', 'Buying recent IPOs', 'A tax rule'], answer: 0, explain: 'Last year’s winner isn’t guaranteed next year.' },
], takeaway: 'Time in the market, automatic buys, rebalance on a rule, and ignore the noise.' });

// ===================================================================
// 5.6 Beyond the basics
// ===================================================================
const valuation = quest({
  id: '5.6.1', title: 'How stock valuation works: P/E and DCF', format: 'Mini DCF model', level: 'Advanced', minutes: 6,
  takeaway: 'A stock is worth the cash it will make in the future, discounted back to today. Small changes in assumptions swing the answer a lot, which is why valuing single stocks is hard.',
  lead: ['A ', B('DCF'), ' (discounted cash flow) values a company by adding up its future cash, discounted back to today (remember time value of money from 1.4).'],
  words: [['DCF', 'Discounted cash flow: valuing something as the present value of its future cash.'], ['Discount rate', 'The yearly return you require, used to shrink future cash into today’s dollars.']],
  play: calcStep({
    title: 'Value a company making $1M cash this year', controls: [
      { key: 'g', label: 'Cash growth per year (10 yrs)', min: 0, max: 20, step: 1, value: 8, fmt: (v) => v + '%' },
      { key: 'd', label: 'Discount rate', min: 6, max: 14, step: 0.5, value: 9, fmt: (v) => v + '%' },
    ],
    view: (v) => {
      let pv = 0, cf = 1e6; for (let y = 1; y <= 10; y++) { cf *= 1 + v.g / 100; pv += cf / (1 + v.d / 100) ** y; }
      const term = cf * 1.025 / (v.d / 100 - 0.025) / (1 + v.d / 100) ** 10;
      return [h('div', { class: 'big-num small' }, money(pv + term)), h('p', { class: 'mini' }, `Next 10 years: ${money(pv)} · everything after: ${money(term)} (assuming 2.5% growth forever). Nudge a slider and watch the value swing.`)];
    },
  }),
});

const factorsAlts = quest({
  id: '5.6.2', title: 'Factors, REITs, gold and crypto', kind: 'game', format: 'Where-does-it-fit game', level: 'Advanced', minutes: 6, xp: 35,
  takeaway: 'Factors (value, size, momentum) are tilts with long dry spells. REITs are real estate stocks. Gold and crypto are speculative extras: if any, keep them small.',
  lead: ['Once your core is set, people pitch extras. Here’s where they fit (or don’t).'],
  points: [[B('Factors'), ': tilting toward cheap (value), small, or rising (momentum) stocks. Evidence is mixed and they can lag for a decade.'], [B('REITs'), ': companies that own real estate; already inside broad index ETFs.'], [B('Gold'), ': no cash flow, swings a lot, sometimes hedges crises.'], [B('Crypto'), ': highly volatile, no cash flows. If you buy any, size it so a −80% drop wouldn’t hurt your plan.']],
  words: [['REIT', 'Real estate investment trust: a company that owns income-producing property and trades like a stock.'], ['Factor investing', 'Tilting a portfolio toward traits like value, size or momentum.']],
  play: sortStep({ title: 'Core or satellite?', prompt: 'Where does it belong?', cards: [
    { what: 'Global all-in-one ETF', a: 'c', why: 'That’s the core.' }, { what: 'Bitcoin', a: 's', why: 'Speculative satellite, small if at all.' },
    { what: 'A gold ETF', a: 's', why: 'Satellite. No cash flow.' }, { what: 'A broad bond index ETF', a: 'c', why: 'Core diversifier.' }, { what: 'A single hot tech stock', a: 's', why: 'Satellite, and keep it small.' },
  ], bins: [{ k: 'c', name: 'Core', hint: '90%+', color: '#15803d', hl: '#effaf3' }, { k: 's', name: 'Satellite', hint: 'Small, optional', color: '#c2410c', hl: '#fff4ed' }] }),
});

const ips = quest({
  id: '5.6.3', title: 'Write your investment policy statement', kind: 'game', format: 'Build-your-rules game', level: 'Advanced', minutes: 6, xp: 35,
  takeaway: 'Write your rules down before the next crash: goal, mix, accounts, how often you buy, when you rebalance, and what you’ll do in a 30% drop.',
  lead: ['An ', B('IPS'), ' is a one-page rulebook you write when calm, so future-you doesn’t improvise when scared.'],
  words: [['Investment policy statement', 'Your written investing rules: goals, mix, accounts, and what you do in different situations.']],
  play: (api) => {
    api.gate('Pick an answer in every row');
    const rows = [['Goal', ['Retirement', 'First home', 'General wealth']], ['Mix', ['100/0', '80/20', '60/40']], ['Account order', ['FHSA → TFSA → RRSP', 'TFSA → RRSP', 'RRSP → TFSA']], ['Buy schedule', ['Every payday', 'Monthly', 'Quarterly']], ['Rebalance', ['Yearly', 'At 5% drift', 'All-in-one does it']], ['If stocks drop 30%', ['Keep buying as planned', 'Add extra if I can', 'Re-read this page, then keep buying']]];
    const pick = {}; const out = h('div', { class: 'card', style: { padding: '14px' } });
    const draw = () => { out.replaceChildren(h('strong', {}, 'My investing rules'), h('ul', { class: 'keypoints' }, rows.map(([k]) => h('li', {}, `${k}: `, B(pick[k] || '…'))))); if (Object.keys(pick).length === rows.length) api.open(); };
    draw();
    return [h('span', { class: 'eyebrow' }, 'Your IPS'), h('h2', {}, 'Write your rules'), ...rows.map(([k, opts]) => h('div', { class: 'stack', style: { gap: '4px' } }, h('strong', {}, k), h('div', { class: 'chips' }, opts.map((o) => h('button', { class: 'chip', type: 'button', onclick: (e) => { pick[k] = o; [...e.target.parentNode.children].forEach((b) => b.classList.toggle('sel', b === e.target)); draw(); } }, o))))), out,
      h('p', { class: 'mini' }, 'Screenshot it or copy it into your notes.')];
  },
});

const boss56 = bossQuiz({ id: '5.6.4', title: 'Boss: Investing Policy', badgeName: 'Market Sage', questions: [
  { q: 'A DCF values a company by…', options: ['Its logo', 'Future cash, discounted to today', 'Last year’s price'], answer: 1, explain: 'Present value of future cash.' },
  { q: 'Raising the discount rate does what to a DCF value?', options: ['Raises it', 'Lowers it', 'Nothing'], answer: 1, explain: 'Future cash is worth less today.' },
  { q: 'Crypto in a beginner portfolio should be…', options: ['The core', 'Small, if any', 'Mandatory'], answer: 1, explain: 'Size it so a crash doesn’t matter.' },
  { q: 'Factor tilts can…', options: ['Lag for a decade', 'Never underperform', 'Remove all risk'], answer: 0, explain: 'Long dry spells are normal.' },
  { q: 'Main point of an IPS?', options: ['Rules decided while calm', 'Picking hot stocks', 'Avoiding tax forever'], answer: 0, explain: 'Pre-commit so fear doesn’t drive.' },
  { q: 'REITs are…', options: ['Real estate companies that trade like stocks', 'Bonds', 'Crypto'], answer: 0, explain: 'Already in most broad ETFs.' },
], takeaway: 'Valuation is hard, extras stay small, and your written rules keep you on track.' });

const P = (g, c) => emblem(g, c, '#1d4ed8');
export const branch = {
  blurb: 'Investing is deploying a service you don’t restart: configure it well once, then mostly leave it running.',
  c1: '#93c5fd', c2: '#1d4ed8',
  badge: { id: 'investing-cleared', name: 'Investing Legend', icon: 'crown' },
  extras: [
    { id: 'diamond-hands', name: 'Diamond Hands', how: 'Never sell in the 5.5.4 crash survival game.', icon: 'gem', c1: '#a5f3fc', c2: '#0e7490' },
    { id: 'portfolio-builder', name: 'Portfolio Builder', how: 'Build a globally balanced three-fund portfolio in 5.4.2.', icon: 'pie', c1: '#fdba74', c2: '#c2410c' },
  ],
  modules: [
    { id: '5.1', name: 'The building blocks', blurb: 'Stocks, bonds, GICs, ETFs', badge: 'Asset Apprentice', badgeId: 'asset-apprentice', icon: 'pizza', preview: P('🍕', 'Stocks and bonds'), about: 'What you can actually buy: stocks, bonds, cash tools, funds and ETFs.', lessons: [stocks, cashEq, funds, etfDiv, boss51] },
    { id: '5.2', name: 'Fees: the silent leak', blurb: 'MERs, robo vs DIY vs advisor', badge: 'Fee Slayer', badgeId: 'fee-slayer', icon: 'drop', preview: P('💧', 'Fees'), about: 'See how small fees eat big money, and pick a platform that fits.', lessons: [mer, brokers, boss52] },
    { id: '5.3', name: 'Risk, return, diversification', blurb: 'Crashes, baskets, your risk level', badge: 'Risk Wrangler', badgeId: 'risk-wrangler', icon: 'dice', preview: P('🎲', 'Risk and return'), about: 'Why more return means bigger drops, how diversification helps, and what mix suits you.', lessons: [ladder, divers, tolerance, boss53] },
    { id: '5.4', name: 'Building a simple portfolio', blurb: 'Allocation, one-ticket ETFs, first trade', badge: 'Portfolio Architect', badgeId: 'portfolio-architect', icon: 'pie', preview: P('🧱', 'Your portfolio'), about: 'Pick a mix, build it with one ETF or three, and place your first trade.', lessons: [allocation, buildP, trade, boss54] },
    { id: '5.5', name: 'Strategy and timing', blurb: 'Time in market, DCA, crash survival', badge: 'Steady Hands', badgeId: 'steady-hands', icon: 'hourglass', preview: P('⏳', 'Strategy and timing'), about: 'When to buy, when (not) to sell, and a crash you have to survive.', lessons: [bestDays, dca, rebalanceSell, crashGame, boss55] },
    { id: '5.6', name: 'Beyond the basics', blurb: 'DCF, factors, crypto, your IPS', badge: 'Market Sage', badgeId: 'market-sage', icon: 'compass', preview: P('🧭', 'Beyond the basics'), about: 'Valuation, extras like crypto and gold, and your own written investing rules.', lessons: [valuation, factorsAlts, ips, boss56] },
  ],
};
