// Branch 6 · Markets, trading and backtests (optional lab)
import './deep6.js';
import { h, money, B, quest, calcStep, sortStep, tfStep, orderStep, bossQuiz, bars, flow, table, emblem, award, ask, lineChart, legend, segmented } from './kit.js';
import { rng, normal } from './b5.js';

const SQ = 'https://github.com/haywirebanana/plutus/blob/main/side-quests/';
const pct = (x, d = 1) => (x >= 0 ? '' : '−') + Math.abs(Math.round(x * 100 * 10 ** d) / 10 ** d) + '%';

// Weekly synthetic prices with volatility clustering and a crash or two. Same seed = same chart.
export function prices(seed = 3, weeks = 520, drift = 0.0013) {
  const r = rng(seed); let p = 100, vol = 0.02; const out = [p];
  for (let i = 1; i < weeks; i++) { vol = Math.max(0.008, Math.min(0.07, 0.9 * vol + 0.1 * 0.02 + (r() < 0.02 ? 0.03 : 0))); p *= Math.exp(drift + normal(r) * vol); out.push(p); }
  return out;
}
const sma = (a, n, i) => { if (i < n - 1) return null; let s = 0; for (let k = i - n + 1; k <= i; k++) s += a[k]; return s / n; };
// Run a strategy: signal(i) returns true (invested) or false (cash). Trades on next bar (no look-ahead). cost = % per trade.
export function backtest(px, signal, cost = 0, cashRate = 0.03) {
  let v = 1, inv = false, trades = 0; const eq = [1];
  for (let i = 1; i < px.length; i++) {
    if (inv) v *= px[i] / px[i - 1]; else v *= 1 + cashRate / 52;
    const want = signal(i);
    if (want !== inv) { inv = want; trades++; v *= 1 - cost / 100; }
    eq.push(v);
  }
  return { eq, trades, ...metrics(eq) };
}
export function metrics(eq) {
  const yrs = (eq.length - 1) / 52, cagr = (eq[eq.length - 1] / eq[0]) ** (1 / yrs) - 1;
  const rets = eq.slice(1).map((x, i) => x / eq[i] - 1), m = rets.reduce((a, b) => a + b, 0) / rets.length;
  const vol = Math.sqrt(rets.reduce((a, b) => a + (b - m) ** 2, 0) / rets.length) * Math.sqrt(52);
  let peak = eq[0], dd = 0; eq.forEach((x) => { peak = Math.max(peak, x); dd = Math.min(dd, x / peak - 1); });
  return { cagr, vol, sharpe: vol ? (cagr - 0.03) / vol : 0, maxdd: dd };
}
const thin = (a, k = 4) => a.filter((_, i) => i % k === 0);
const mtable = (rows) => table(['Strategy', 'CAGR', 'Volatility', 'Sharpe', 'Max drawdown', 'Trades'], rows.map(([n, r]) => [n, pct(r.cagr), pct(r.vol), r.sharpe.toFixed(2), pct(r.maxdd), r.trades ?? '–']));

// ===================================================================
// 6.1 How markets work
// ===================================================================
const exchanges = quest({
  id: '6.1.1', title: 'Exchanges, brokers and market makers', format: 'Order-flow animation', minutes: 4,
  takeaway: 'You send orders to a broker, who routes them to an exchange (TSX, NYSE, Nasdaq). Market makers stand ready to buy and sell, earning the spread.',
  lead: ['When you tap “Buy” in your app, your order passes through a few hands in under a second.'],
  visual: () => flow([['You', 'tap Buy'], ['Broker', 'e.g. Wealthsimple'], ['Exchange', 'TSX, NYSE, Nasdaq'], ['Matched', 'with a seller or market maker']]),
  analogy: ['An exchange is the auction house.', 'Buyers post bids, sellers post asks, and the auction house matches them. Market makers are traders who always keep both a buy and sell listing up.'],
  words: [['Exchange', 'A marketplace where stocks and ETFs are bought and sold, like the TSX.'], ['Market maker', 'A firm that always quotes both a buy and a sell price, earning the small gap between them.']],
  check: [{ q: 'Canada’s main stock exchange is the…', options: ['NYSE', 'TSX', 'Nasdaq'], answer: 1, explain: 'The Toronto Stock Exchange.' }],
});

const orderBook = quest({
  id: '6.1.2', title: 'The order book: bid, ask, spread', kind: 'game', format: 'Order book visual', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Bid = best price buyers offer. Ask = best price sellers want. The spread is the gap, a hidden cost every time you trade.',
  lead: ['The ', B('order book'), ' lists everyone waiting to buy (bids) and sell (asks).'],
  visual: () => h('div', { class: 'obook' },
    h('div', {}, h('strong', { style: { color: '#15803d' } }, 'Bids (buyers)'), [['$34.98', 1200], ['$34.97', 800], ['$34.95', 2500]].map(([p, q]) => h('div', { class: 'orow bid', style: { '--w': q / 25 + '%' } }, h('span', {}, p), h('span', {}, q)))),
    h('div', {}, h('strong', { style: { color: '#c2410c' } }, 'Asks (sellers)'), [['$35.00', 900], ['$35.02', 1500], ['$35.05', 2100]].map(([p, q]) => h('div', { class: 'orow ask', style: { '--w': q / 25 + '%' } }, h('span', {}, p), h('span', {}, q))))),
  points: [['Spread here: $35.00 − $34.98 = 2 cents. Big ETFs like XEQT have tiny spreads; small stocks can have huge ones.'], [B('Depth'), ' = how many shares wait at each price. Thin depth means big orders move the price.']],
  words: [['Bid', 'The highest price a buyer is currently offering.'], ['Ask', 'The lowest price a seller is currently accepting.'], ['Spread', 'The gap between the bid and the ask. A hidden trading cost.']],
  play: [ask({ q: 'You place a market order to buy 100 shares in the book above. Roughly what do you pay per share?', options: ['$34.98', '$35.00', '$35.05'], answer: 1, explain: 'A market buy takes the lowest ask: $35.00 (900 shares are there).' }),
    ask({ q: 'You market-buy 3,000 shares. What happens?', options: ['All at $35.00', 'You eat through $35.00, $35.02 and $35.05', 'The order fails'], answer: 1, explain: 'Only 900 shares sit at $35.00, so a big order “walks the book” to worse prices.' })],
});

const orderTypes = quest({
  id: '6.1.3', title: 'Order types: market, limit, stop, stop-limit', kind: 'game', format: 'Order-type scenario game', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Market = now at any price. Limit = only at your price or better. Stop = becomes a market order when a price is hit. Stop-limit = becomes a limit order.',
  lead: ['Four order types cover almost everything.'],
  words: [['Stop order', 'An order that turns into a market order once the price hits your stop price.'], ['Stop-limit order', 'An order that turns into a limit order once the stop price is hit.']],
  play: sortStep({ title: 'Which order type?', prompt: 'Best order type?', cards: [
    { what: 'Buy XEQT now, it trades millions a day', a: 'm', why: 'Market is fine for a liquid ETF mid-day (limit is still a safe habit).' },
    { what: 'Buy a small stock but never pay over $12', a: 'l', why: 'Limit caps your price.' },
    { what: 'Sell automatically if it falls to $40, whatever it takes', a: 's', why: 'Stop (loss): becomes a market sell at $40.' },
    { what: 'Sell if it falls to $40, but not below $38', a: 'sl', why: 'Stop-limit: triggers at $40, sells only at $38 or better (might not fill).' },
  ], bins: [{ k: 'm', name: 'Market', hint: 'Now', color: '#1d4ed8', hl: '#eef3ff' }, { k: 'l', name: 'Limit', hint: 'My price', color: '#15803d', hl: '#effaf3' }, { k: 's', name: 'Stop', hint: 'Trigger → market', color: '#c2410c', hl: '#fff4ed' }, { k: 'sl', name: 'Stop-limit', hint: 'Trigger → limit', color: '#7c3aed', hl: '#f5f3ff' }] }),
});

const leverage = quest({
  id: '6.1.4', title: 'Shorting, margin, leverage and options', format: 'Payoff diagrams', level: 'Advanced', minutes: 6,
  takeaway: 'Leverage multiplies gains and losses. Shorting has unlimited loss potential. Most retail options buyers lose money because time decay works against them.',
  lead: [B('Margin'), ' = borrowing from your broker to buy more. ', B('Shorting'), ' = borrowing shares to sell, hoping to buy back cheaper. ', B('Options'), ' = contracts giving the right to buy (call) or sell (put) at a set price before a date.'],
  analogy: ['Leverage is a glass-cannon build.', 'Huge damage when it works, one-shot when it doesn’t.'],
  words: [['Margin', 'Money borrowed from your broker to invest. Amplifies gains and losses.'], ['Short selling', 'Selling borrowed shares, hoping to buy them back cheaper. Losses are unlimited if the price rises.'], ['Call option', 'The right (not obligation) to buy at a set price before a date.'], ['Put option', 'The right to sell at a set price before a date.']],
  play: calcStep({
    title: 'Leverage: same move, different damage', controls: [
      { key: 'lev', label: 'Leverage', options: [[1, '1×'], [2, '2×'], [3, '3×'], [5, '5×']], value: 1 },
      { key: 'mv', label: 'Market move', min: -40, max: 40, step: 5, value: -20, fmt: (v) => v + '%' },
    ],
    view: (v) => { const r = Math.max(-1, v.lev * v.mv / 100); return [h('div', { class: 'big-num small', style: { color: r < 0 ? '#b91c1c' : '#15803d' } }, `Your $10,000 → ${money(10000 * (1 + r))}`), h('p', { class: 'mini' }, r <= -1 ? 'Wiped out (and a margin call before that).' : `${v.lev}× leverage turns a ${v.mv}% move into ${Math.round(r * 100)}% (before interest costs).`)]; },
  }),
  check: [{ q: 'You short a stock at $20. It rises to $60. Your loss per share?', options: ['$20 max', '$40', '$60'], answer: 1, explain: 'You must buy back at $60: $40 loss. And there’s no ceiling on how high it can go.' }],
});

const boss61 = bossQuiz({ id: '6.1.5', title: 'Boss: Floor Trader', badgeName: 'Floor Trader', questions: [
  { q: 'Bid $10.00, ask $10.05. Spread?', options: ['5 cents', '$10', '0.5 cents'], answer: 0, explain: 'Ask − bid.' },
  { q: 'Guarantees your price but not a fill?', options: ['Market', 'Limit', 'Stop'], answer: 1, explain: 'Limit orders might not execute.' },
  { q: '3× leverage and the market drops 20%. You…', options: ['Lose 20%', 'Lose 60%', 'Lose 3%'], answer: 1, explain: '3 × 20%.' },
  { q: 'Max loss when shorting?', options: ['What you put in', 'Unlimited', 'Zero'], answer: 1, explain: 'Prices can keep rising.' },
  { q: 'A put option gives the right to…', options: ['Buy', 'Sell', 'Vote'], answer: 1, explain: 'Calls buy, puts sell.' },
  { q: 'Who earns the spread?', options: ['Market makers', 'The CRA', 'You'], answer: 0, explain: 'That’s their business model.' },
], takeaway: 'Know the book, pick the right order, and respect leverage.' });

// ===================================================================
// 6.2 Analysis styles
// ===================================================================
function candles(seed = 4, n = 30) {
  const r = rng(seed); let p = 50; const cs = [];
  for (let i = 0; i < n; i++) { const o = p, c = o * (1 + normal(r) * 0.02), hi = Math.max(o, c) * (1 + r() * 0.012), lo = Math.min(o, c) * (1 - r() * 0.012); cs.push({ o, c, hi, lo }); p = c; }
  const mx = Math.max(...cs.map((x) => x.hi)), mn = Math.min(...cs.map((x) => x.lo)), y = (v) => 10 + (mx - v) / (mx - mn) * 160;
  return h('svg', { viewBox: `0 0 ${n * 14 + 10} 180`, width: '100%', role: 'img', 'aria-label': 'Candlestick chart' }, cs.map((k, i) => {
    const x = 10 + i * 14, col = k.c >= k.o ? '#15803d' : '#c2410c';
    return h('g', {}, h('line', { x1: x + 4, x2: x + 4, y1: y(k.hi), y2: y(k.lo), stroke: col, 'stroke-width': 1.5 }), h('rect', { x, y: y(Math.max(k.o, k.c)), width: 8, height: Math.max(1.5, Math.abs(y(k.o) - y(k.c))), fill: col }));
  }));
}
const fundTech = quest({
  id: '6.2.1', title: 'Fundamental vs technical analysis, and candlesticks', format: 'Read-the-chart', minutes: 5,
  takeaway: 'Fundamental analysis studies the business. Technical analysis studies price charts. Each candle shows open, high, low and close for a period.',
  lead: [B('Fundamental'), ': what is the business worth (Branch 3 skills)? ', B('Technical'), ': what are price and volume doing? Here’s a ', B('candlestick'), ' chart:'],
  visual: () => candles(),
  points: [['Green candle: closed higher than it opened. Red: closed lower.'], ['The thin wicks show the high and low for that period.']],
  words: [['Candlestick', 'A chart bar showing open, high, low and close for a period.'], ['Technical analysis', 'Studying price and volume charts to guess future moves.'], ['Fundamental analysis', 'Valuing a company from its business and financials.']],
  check: [{ q: 'A red candle means…', options: ['Close was below open', 'Volume was low', 'The stock is bad'], answer: 0, explain: 'Red = down for that period.' }],
});

const indicators = quest({
  id: '6.2.2', title: 'Moving averages, RSI and MACD', format: 'Indicator chart', level: 'Intermediate', minutes: 5,
  takeaway: 'Indicators are math on past prices. A moving average smooths noise. They describe the past; whether they predict the future is the real question (6.5).',
  lead: ['A ', B('moving average'), ' (MA) is the average of the last N prices. Traders watch when a fast MA crosses a slow one. ', B('RSI'), ' and ', B('MACD'), ' are other momentum measures.'],
  words: [['Moving average', 'The average price over the last N periods, recalculated every period.'], ['RSI', 'Relative strength index: a 0–100 momentum gauge; above 70 is called “overbought”.']],
  play: calcStep({
    title: 'Smooth the noise', controls: [{ key: 'n', label: 'Moving average length (weeks)', min: 4, max: 60, step: 2, value: 20, fmt: (v) => v + ' wks' }],
    view: (v) => { const px = prices(3, 260); const ma = px.map((_, i) => sma(px, v.n, i) ?? px[i]); const s = [{ label: 'Price', color: '#9a9a95', values: px }, { label: `${v.n}-week MA`, color: '#1d4ed8', values: ma }]; return [legend(s), lineChart(s, { yFmt: (x) => '$' + Math.round(x), xLabel: (i) => 'wk ' + i, h: 200 })]; },
  }),
  after: null,
});

const randomWalk = quest({
  id: '6.2.3', title: 'Efficient markets and random walks', kind: 'game', format: '“Pattern or noise?” game', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Pure random numbers produce charts with “trends”, “support levels” and “head and shoulders”. Our brains find patterns in noise, which is why chart reading is so convincing and so unreliable.',
  lead: ['The ', B('efficient market hypothesis'), ' says prices already reflect known info, so short-term moves are close to random. Test your pattern-spotting brain.'],
  words: [['Efficient market hypothesis', 'The idea that prices quickly reflect all available information, making it hard to beat the market.'], ['Random walk', 'A path where each step is random, so past moves don’t predict the next one.']],
  play: (api) => {
    api.gate('Make your calls');
    const out = h('div', { class: 'stack' }); let n = 0;
    const draw = () => {
      const seed = 20 + n; const r = rng(seed); let p = 100; const pts = [p]; for (let i = 0; i < 80; i++) { p *= 1 + normal(r) * 0.02; pts.push(p); }
      out.replaceChildren(lineChart([{ label: 'Chart ' + (n + 1), color: '#1d4ed8', values: pts }], { yFmt: (x) => '$' + Math.round(x), xLabel: (i) => 'day ' + i, h: 180 }),
        h('p', { class: 'lead' }, 'Will the next 20 days go up or down?'),
        h('div', { class: 'row', style: { justifyContent: 'center' } }, ['Up 📈', 'Down 📉'].map((t) => h('button', { class: 'btn ghost', type: 'button', onclick: () => {
          n++; if (n < 3) draw(); else { out.replaceChildren(h('div', { class: 'feedback good' }, B('All three charts were random. '), 'They were made by a coin-flip-style formula. Any “trend” you saw was your brain finding patterns in noise.')); api.open(); }
        } }, t))));
    };
    draw();
    return [h('span', { class: 'eyebrow' }, 'Pattern or noise?'), h('h2', {}, 'Call the next move'), out];
  },
  check: [{ q: 'Why might chart patterns feel reliable even when they aren’t?', options: ['Humans are wired to see patterns, even in randomness', 'Charts are always right', 'Patterns are illegal to fake'], answer: 0, explain: 'Pattern-seeking is a feature of our brains, not proof of signal.' }],
});

const macro = quest({
  id: '6.2.4', title: 'Macro drivers: rates, inflation, earnings', format: 'Cause-and-effect sort', level: 'Intermediate', minutes: 4,
  takeaway: 'Rates, inflation and earnings move markets, but surprises matter more than the news itself, because expected news is already priced in.',
  lead: ['Big-picture forces push whole markets around. But markets react to ', B('surprises'), ', not to news everyone already expected.'],
  words: [['Priced in', 'When expected news is already reflected in the price, so it barely moves when the news arrives.']],
  play: sortStep({ title: 'Usually good or bad for stocks (short term)?', prompt: 'Typical reaction?', cards: [
    { what: 'Surprise rate hike by the Bank of Canada', a: 'b', why: 'Higher rates make borrowing costly and bonds more attractive.' },
    { what: 'Inflation comes in lower than expected', a: 'g', why: 'Raises hopes of rate cuts.' },
    { what: 'A company beats earnings estimates', a: 'g', why: 'Surprise to the upside.' },
    { what: 'Exactly the rate decision everyone expected', a: 'n', why: 'Priced in already.' },
  ], bins: [{ k: 'g', name: 'Usually up', hint: '', color: '#15803d', hl: '#effaf3' }, { k: 'b', name: 'Usually down', hint: '', color: '#c2410c', hl: '#fff4ed' }, { k: 'n', name: 'Shrug', hint: 'Priced in', color: '#5c5c58', hl: '#f3f2ee' }] }),
});

const boss62 = bossQuiz({ id: '6.2.5', title: 'Boss: Chart Skeptic', badgeName: 'Chart Skeptic', questions: [
  { q: 'Technical analysis studies…', options: ['Price and volume', 'Annual reports', 'Tax law'], answer: 0, explain: 'Charts.' },
  { q: 'A 20-week moving average is…', options: ['The average of the last 20 weeks of prices', 'A forecast', 'The highest price'], answer: 0, explain: 'Backward-looking.' },
  { q: 'Random numbers can produce charts with…', options: ['No patterns ever', 'Convincing “patterns”', 'Only straight lines'], answer: 1, explain: 'That was the 6.2.3 trick.' },
  { q: 'Expected news usually…', options: ['Moves prices a lot', 'Is already priced in', 'Is illegal to trade on'], answer: 1, explain: 'Surprises move markets.' },
  { q: 'RSI above 70 is often called…', options: ['Overbought', 'Oversold', 'Bankrupt'], answer: 0, explain: 'Though “overbought” can stay that way a long time.' },
  { q: 'Candle wicks show…', options: ['High and low', 'Volume', 'Dividends'], answer: 0, explain: 'Range of the period.' },
], takeaway: 'Charts describe the past. Be skeptical of patterns that promise the future.' });

// ===================================================================
// 6.3 Day trading reality check
// ===================================================================
const dayCosts = quest({
  id: '6.3.1', title: 'What day traders do, and what it costs', format: 'Cost stack', level: 'Intermediate', minutes: 5,
  takeaway: 'Spreads, fees, FX and taxes stack up fast. In Canada, frequent trading can be taxed as business income: 100% taxable, not 50%, and losses can’t hide in a TFSA.',
  lead: ['Day traders buy and sell within the same day, many times. Every trade pays a small toll.'],
  points: [['Spread + slippage on every round trip.'], ['FX fees (often ~1.5%) if trading US stocks from a CAD account.'], ['CRA can treat frequent trading as a ', B('business'), ': gains fully taxable as income, and day trading inside a TFSA can make the TFSA taxable.']],
  words: [['Day trading', 'Buying and selling within the same day, trying to profit from small moves.'], ['Slippage', 'Getting a worse price than expected because the market moved or the book was thin.']],
  play: calcStep({
    title: 'The toll on 1,000 trades a year', controls: [{ key: 'size', label: 'Average trade size', min: 1000, max: 20000, step: 500, value: 5000 }, { key: 'cost', label: 'Spread + slippage per trade', min: 0.02, max: 0.5, step: 0.02, value: 0.1, fmt: (v) => v.toFixed(2) + '%' }],
    view: (v) => { const c = v.size * v.cost / 100 * 1000; return [h('div', { class: 'big-num small' }, `${money(c)} a year in costs`), h('p', { class: 'mini' }, 'You need to beat that just to break even, before any tax.')]; },
  }),
});

const studies = quest({
  id: '6.3.2', title: 'What the studies show', format: 'Evidence', level: 'Intermediate', minutes: 4,
  takeaway: 'Large studies of real day traders find the vast majority lose money, and only a tiny fraction earn more than minimum wage over time.',
  lead: ['Researchers have studied millions of real trading accounts.'],
  visual: () => bars([{ label: 'Lost money', value: 97, color: '#b91c1c' }, { label: 'Earned more than min. wage', value: 1, color: '#15803d' }], { fmt: (v) => v + '%', max: 100 }),
  points: [['A well-known study of Brazilian day traders who kept at it for 300+ days found about ', B('97% lost money'), ' and only around 1% earned more than the minimum wage.'], ['Studies in Taiwan and the US found similar patterns.']],
  check: [{ q: 'Best summary of the research on day trading?', options: ['Most people profit with practice', 'The vast majority lose money', 'It’s a reliable side income'], answer: 1, explain: 'The odds are heavily against it.' }],
});

const paper = quest({
  id: '6.3.3', title: 'Paper-trading week', kind: 'game', format: 'Paper-trading game', level: 'Intermediate', minutes: 6, xp: 40,
  takeaway: 'Even when it feels like skill, short-term trading on random moves mostly just pays fees. Buy-and-hold quietly wins.',
  lead: ['Five days, $10,000 of pretend money. Each day pick long, short, or sit out. Each trade costs 0.1%.'],
  play: (api) => {
    api.gate('Trade all 5 days');
    const r = rng(77), moves = Array.from({ length: 5 }, () => normal(r) * 0.02 + 0.0005);
    let d = 0, v = 10000; const log = h('div', { class: 'history' }), box = h('div', { class: 'stack' });
    const act = (k) => { const m = moves[d]; const before = v; if (k === 'long') v *= (1 + m) * 0.999; if (k === 'short') v *= (1 - m) * 0.999; log.prepend(h('div', { class: 'hist-item ' + (v >= before ? 'ok' : 'no') }, h('span', { class: 'mark' }, pct(m)), h('span', {}, `Day ${d + 1}: ${k} → ${money(v)}`))); d++; draw(); };
    function draw() {
      if (d >= 5) { const bh = 10000 * moves.reduce((a, m) => a * (1 + m), 1); box.replaceChildren(h('div', { class: 'big-num small' }, `You: ${money(v)} · Buy-and-hold: ${money(bh)}`), h('p', { class: 'muted' }, 'The daily moves were random. Wins and losses were mostly luck, and fees nibbled at every trade.')); api.open(); return; }
      box.replaceChildren(h('div', { class: 'big-num small' }, `Day ${d + 1}: ${money(v)}`), h('div', { class: 'row', style: { justifyContent: 'center' } }, h('button', { class: 'btn', type: 'button', onclick: () => act('long') }, 'Go long'), h('button', { class: 'btn ghost', type: 'button', onclick: () => act('short') }, 'Short'), h('button', { class: 'btn ghost', type: 'button', onclick: () => act('out') }, 'Sit out')));
    }
    draw();
    return [h('span', { class: 'eyebrow' }, 'Paper trading'), h('h2', {}, 'One week as a day trader'), box, log];
  },
});

const boss63 = bossQuiz({ id: '6.3.4', title: 'Boss: Reality Check', badgeName: 'Reality Checked', questions: [
  { q: 'Roughly what share of persistent day traders lost money in the Brazil study?', options: ['~50%', '~75%', '~97%'], answer: 2, explain: 'About 97%.' },
  { q: 'CRA may tax frequent trading as…', options: ['Business income (fully taxable)', 'Tax-free', 'Half-taxed always'], answer: 0, explain: 'Business income, not capital gains.' },
  { q: 'Day trading in a TFSA can…', options: ['Make the TFSA’s income taxable', 'Double your room', 'Nothing'], answer: 0, explain: 'CRA has taxed TFSAs used to carry on a trading business.' },
  { q: '1,000 trades of $5,000 at 0.1% cost each?', options: ['$500', '$5,000', '$50'], answer: 1, explain: '$5 × 1,000.' },
  { q: 'Main reason most day traders lose?', options: ['Costs + randomness + overconfidence', 'Bad apps', 'Taxes only'], answer: 0, explain: 'The math is stacked against them.' },
  { q: 'Paper trading is useful for…', options: ['Learning mechanics without risking money', 'Guaranteeing profits', 'Avoiding tax'], answer: 0, explain: 'Practice, not proof.' },
], takeaway: 'Day trading is a costly, mostly losing game. Know it before you play it.' });

// ===================================================================
// 6.4 Backtesting
// ===================================================================
const PX = prices(3, 520);
const btIntro = quest({
  id: '6.4.1', title: 'Price data and the buy-and-hold baseline', format: 'Baseline chart', level: 'Intermediate', minutes: 5,
  takeaway: 'Always use adjusted prices (dividends and splits included) and always compare to buy-and-hold. If a strategy can’t beat the boring baseline after costs, it’s not worth it.',
  lead: ['A ', B('backtest'), ' runs a strategy on past prices to see how it would have done. Step one: get clean data, and set a ', B('baseline'), ' to beat.'],
  visual: () => { const bh = backtest(PX, () => true); return h('div', { class: 'stack' }, lineChart([{ label: 'Buy and hold', color: '#1d4ed8', values: thin(bh.eq.map((x) => x * 10000)) }], { xLabel: (i) => 'yr ' + Math.round(i * 4 / 52), h: 200 }), mtable([['Buy and hold', bh]])); },
  points: [['This lab uses ', B('simulated'), ' weekly prices (10 years) shaped like a stock index, so it works offline. The Python side quest pulls real ETF data.'], ['Use ', B('adjusted close'), ' prices so dividends and splits don’t look like crashes.']],
  words: [['Backtest', 'Testing a trading strategy on historical data.'], ['Adjusted close', 'Historical prices corrected for dividends and splits.'], ['Baseline', 'The simple strategy you must beat, usually buy-and-hold.']],
  check: [{ q: 'Why use adjusted prices?', options: ['Splits and dividends otherwise look like fake drops', 'They’re cheaper', 'Required by law'], answer: 0, explain: 'A 2-for-1 split halves the raw price overnight.' }],
});

const btLab = quest({
  id: '6.4.2', title: 'The backtest lab: DCA, MA crossover, buy the dip', kind: 'game', format: 'Interactive backtester', level: 'Intermediate', minutes: 8, xp: 45,
  takeaway: 'Most simple timing rules lower returns vs buy-and-hold, especially after costs. Some lower drawdowns, which can be worth it for nervous investors.',
  lead: ['Pick a strategy, tweak it, and compare to buy-and-hold. Cash earns 3% when you’re out of the market.'],
  words: [['Moving-average crossover', 'A rule that buys when a short MA rises above a long MA and sells when it falls below.'], ['Buy the dip', 'A rule that waits for a drop from recent highs before buying.']],
  play: calcStep({
    title: 'Run a strategy', need: 3,
    controls: [
      { key: 'strat', label: 'Strategy', options: [['ma', 'MA crossover'], ['dip', 'Buy the dip']], value: 'ma' },
      { key: 'fast', label: 'Fast MA / dip size', min: 2, max: 40, step: 1, value: 10, fmt: (v) => v + '' },
      { key: 'slow', label: 'Slow MA (weeks)', min: 10, max: 80, step: 2, value: 40, fmt: (v) => v + ' wks' },
      { key: 'cost', label: 'Cost per trade', min: 0, max: 1, step: 0.05, value: 0.1, fmt: (v) => v.toFixed(2) + '%' },
    ],
    view: (v) => {
      const bh = backtest(PX, () => true);
      let sig;
      if (v.strat === 'ma') sig = (i) => { const f = sma(PX, v.fast, i - 1), s = sma(PX, v.slow, i - 1); return f != null && s != null ? f > s : false; };
      else { let inv = false; sig = (i) => { const hi = Math.max(...PX.slice(Math.max(0, i - 26), i)); if (!inv && PX[i - 1] <= hi * (1 - v.fast / 100)) inv = true; return inv; }; }
      const st = backtest(PX, sig, v.cost);
      const s = [{ label: 'Buy and hold', color: '#1d4ed8', values: thin(bh.eq.map((x) => x * 10000)) }, { label: v.strat === 'ma' ? `MA ${v.fast}/${v.slow}` : `Buy after ${v.fast}% dip`, color: '#c2410c', values: thin(st.eq.map((x) => x * 10000)) }];
      return [legend(s), lineChart(s, { xLabel: (i) => 'yr ' + Math.round(i * 4 / 52), h: 200 }), mtable([['Buy and hold', bh], [s[1].label, st]]),
        h('p', { class: 'mini' }, v.strat === 'dip' ? 'Fast slider = dip size (%). The dip buyer sits in cash until the first dip, then holds.' : 'Signals use last week’s data and trade the next week: no peeking.')];
    },
    after: h('p', { class: 'mini' }, 'Side quest: run it on real Canadian ETF data with ', h('a', { href: SQ + 'backtester.py', target: '_blank', rel: 'noopener' }, 'backtester.py'), ' (uses yfinance).'),
  }),
});

const metricsQ = quest({
  id: '6.4.3', title: 'Metrics: CAGR, volatility, Sharpe, max drawdown', kind: 'game', format: 'Metrics quiz', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'CAGR = growth rate. Volatility = bumpiness. Sharpe = return per unit of bumpiness. Max drawdown = worst peak-to-trough fall. Look at all four.',
  lead: ['One number never tells the story. Pros look at four.'],
  visual: () => table(['Metric', 'Meaning'], [['CAGR', 'Compound annual growth rate'], ['Volatility', 'Yearly standard deviation of returns'], ['Sharpe ratio', '(Return − cash rate) ÷ volatility'], ['Max drawdown', 'Worst drop from a peak']]),
  words: [['CAGR', 'Compound annual growth rate: the steady yearly rate that gets you from start to end value.'], ['Sharpe ratio', 'Excess return divided by volatility. Higher means more return per unit of risk.'], ['Max drawdown', 'The largest peak-to-trough drop over a period.']],
  play: [ask({ q: 'Strategy A: CAGR 8%, max drawdown −50%. Strategy B: CAGR 7%, max drawdown −20%. Which suits a nervous investor?', options: ['A', 'B', 'Same'], answer: 1, explain: 'A slightly lower return you can actually stick with beats one you’ll bail on.' }),
    ask({ q: 'Return 9%, cash 3%, volatility 15%. Sharpe?', options: ['0.4', '0.6', '3'], answer: 0, explain: '(9 − 3) ÷ 15 = 0.4.' })],
});

const boss64 = bossQuiz({ id: '6.4.4', title: 'Boss: Backtester', badgeName: 'Backtester', questions: [
  { q: 'Every backtest should compare against…', options: ['Buy-and-hold', 'Nothing', 'Your friend'], answer: 0, explain: 'The baseline.' },
  { q: '$10k → $20k in 10 years. CAGR?', options: ['~7.2%', '10%', '20%'], answer: 0, explain: '2^(1/10) − 1 ≈ 7.2% (Rule of 72!).' },
  { q: 'Adding trading costs to a high-turnover strategy usually…', options: ['Lowers results a lot', 'Raises them', 'Does nothing'], answer: 0, explain: 'Costs scale with trades.' },
  { q: 'Max drawdown measures…', options: ['Worst peak-to-trough fall', 'Average return', 'Fees'], answer: 0, explain: 'Pain metric.' },
  { q: 'A signal must use only data available…', options: ['Before the trade', 'From the future', 'From next year'], answer: 0, explain: 'Otherwise it’s look-ahead bias (6.5).' },
  { q: 'Higher Sharpe means…', options: ['More return per unit of risk', 'Higher fees', 'More trades'], answer: 0, explain: 'Risk-adjusted return.' },
], takeaway: 'Clean data, a baseline, realistic costs, and honest metrics.' });

// ===================================================================
// 6.5 Why backtests lie
// ===================================================================
const TRAIN = prices(25, 300), TEST = prices(27, 300); // seeds picked: some MA settings win on TRAIN, none win on TEST
const overfit = quest({
  id: '6.5.1', title: 'Overfitting: tune it until it “works”', kind: 'game', format: 'Train/test game', level: 'Advanced', minutes: 7, xp: 45,
  takeaway: 'Tune enough knobs and you’ll find settings that crush the past. On new data they usually fall apart. Always hold out test data you never tuned on.',
  lead: ['You know this from ML: fit the training set too well and the model memorizes noise. Trading strategies overfit the exact same way.'],
  analogy: ['It’s memorizing last season’s patch notes.', 'Your build was perfect for the old meta. New patch drops and it’s useless.'],
  words: [['Overfitting', 'Tuning a model or strategy so closely to past data that it fails on new data.'], ['Out-of-sample', 'Data that was never used to build or tune the strategy.']],
  play: (api) => {
    api.gate('Tune it, then test it');
    let f = 6, s = 30; const out = h('div', { class: 'stack' }), res = h('div');
    const run = (px) => backtest(px, (i) => { const a = sma(px, f, i - 1), b = sma(px, s, i - 1); return a != null && b != null ? a > b : false; }, 0.1);
    const draw = () => { const tr = run(TRAIN), bh = backtest(TRAIN, () => true); out.replaceChildren(mtable([['Buy and hold (train)', bh], [`MA ${f}/${s} (train)`, tr]])); };
    const ctl = (lab, min, max, val, on) => { const o = h('span', {}, val); return h('div', { class: 'control' }, h('label', {}, lab, o), h('input', { type: 'range', min, max, value: val, 'aria-label': lab, oninput: (e) => { o.textContent = e.target.value; on(+e.target.value); draw(); } })); };
    const test = h('button', { class: 'btn', type: 'button', onclick: () => {
      const tr = run(TRAIN), te = run(TEST), bh = backtest(TEST, () => true);
      res.replaceChildren(mtable([['Buy and hold (test)', bh], [`MA ${f}/${s} (test)`, te]]),
        h('div', { class: 'feedback ' + (te.cagr < bh.cagr ? 'bad' : 'good') }, te.cagr < bh.cagr ? [B('Overfit! '), `Train CAGR ${pct(tr.cagr)} → test ${pct(te.cagr)}, below buy-and-hold. The “perfect” settings were tuned to noise.`] : [B('Survived this time. '), 'Rare! Even so, one test set is weak evidence. Try walk-forward (next quest).']));
      award('honest-quant', 'Honest Quant'); api.open();
    } }, 'Run on unseen test data');
    draw();
    return [h('span', { class: 'eyebrow' }, 'Step 1: tune on training data'), h('h2', {}, 'Find settings that beat buy-and-hold… on the past'), ctl('Fast MA', 2, 30, f, (x) => { f = x; }), ctl('Slow MA', 10, 80, s, (x) => { s = x; }), out,
      h('span', { class: 'eyebrow' }, 'Step 2: the moment of truth'), test, res];
  },
});

const bugs = quest({
  id: '6.5.2', title: 'Look-ahead and survivorship bias', kind: 'game', format: 'Find-the-bug game', level: 'Advanced', minutes: 5, xp: 35,
  takeaway: 'Look-ahead bias = using data you wouldn’t have had yet. Survivorship bias = testing only on companies that survived. Both make backtests look far better than reality.',
  lead: ['Two classic bugs make backtests lie.'],
  points: [[B('Look-ahead bias'), ': the signal uses today’s close to trade at today’s open, or uses revised data released later.'], [B('Survivorship bias'), ': testing on today’s index members ignores the companies that went bust and got removed.']],
  words: [['Look-ahead bias', 'Accidentally using information in a backtest that wasn’t available at the time.'], ['Survivorship bias', 'Only studying winners that survived, ignoring the ones that disappeared.']],
  play: sortStep({ title: 'Find the bug', prompt: 'Which bug is this?', cards: [
    { what: 'Signal computed from Friday’s close, trade executed Friday at the open', a: 'l', why: 'You couldn’t know Friday’s close at Friday’s open.' },
    { what: 'Backtest uses only today’s S&P/TSX 60 members, going back 20 years', a: 's', why: 'Companies that dropped out (or went bust) are missing.' },
    { what: 'Uses earnings numbers that were revised and published months later', a: 'l', why: 'Point-in-time data matters.' },
    { what: 'Studies only hedge funds still operating today', a: 's', why: 'The failed funds vanished from the database.' },
    { what: 'Signal uses last week’s close, trades this week', a: 'ok', why: 'That’s the correct way.' },
  ], bins: [{ k: 'l', name: 'Look-ahead', hint: 'Peeking', color: '#c2410c', hl: '#fff4ed' }, { k: 's', name: 'Survivorship', hint: 'Only winners', color: '#7c3aed', hl: '#f5f3ff' }, { k: 'ok', name: 'No bug', hint: 'Clean', color: '#15803d', hl: '#effaf3' }] }),
});

const walk = quest({
  id: '6.5.3', title: 'Walk-forward validation, regimes, and ML', format: 'Concepts', level: 'Advanced', minutes: 6,
  takeaway: 'Use walk-forward testing (train on the past, test on the next chunk, roll forward). Markets change regimes. ML on prices mostly finds noise; honest results rarely beat buy-and-hold after costs.',
  lead: ['For time series, you can’t shuffle data like a normal ML split. You ', B('walk forward'), '.'],
  visual: () => h('div', { class: 'stack', style: { gap: '6px' } }, [0, 1, 2, 3].map((k) => h('div', { class: 'wf' }, Array.from({ length: 8 }, (_, i) => h('span', { class: i < 3 + k ? 'tr' : i === 3 + k ? 'te' : '' })))),
    h('div', { class: 'pills' }, h('span', { class: 'legend' }, h('i', { style: { background: '#93c5fd' } }), 'Train'), h('span', { class: 'legend' }, h('i', { style: { background: '#f97316' } }), 'Test'))),
  points: [[B('Regime change'), ': 2010–2020 had low rates and a long bull market. Strategies tuned on it may fail when rates and inflation change.'], [B('ML on prices'), ': signal-to-noise is tiny. A model that “predicts” daily returns at 52% accuracy often loses money after costs. Always compare to a naive baseline.']],
  words: [['Walk-forward validation', 'Repeatedly training on past data and testing on the next unseen period, rolling forward in time.'], ['Regime change', 'A lasting shift in market conditions, like rates going from low to high.']],
  check: [{ q: 'Why not randomly shuffle time-series data into train/test sets?', options: ['It leaks future info into training', 'It’s slower', 'No reason'], answer: 0, explain: 'The model would learn from the future to predict the past.' }],
});

const boss65 = bossQuiz({ id: '6.5.4', title: 'Capstone: The Honest Backtest', badgeName: 'Honest Quant Lord', questions: [
  { q: 'Tuning 50 parameter combos and reporting the best one is…', options: ['Data snooping / overfitting', 'Best practice', 'Required'], answer: 0, explain: 'Report the out-of-sample result.' },
  { q: 'Using today’s index members for a 20-year test causes…', options: ['Survivorship bias', 'Look-ahead bias', 'Nothing'], answer: 0, explain: 'Dead companies are missing.' },
  { q: 'Signal from today’s close, trade at today’s open:', options: ['Look-ahead bias', 'Fine', 'Survivorship bias'], answer: 0, explain: 'Peeking.' },
  { q: 'Best validation for time series?', options: ['Walk-forward', 'Random shuffle', 'Test on training data'], answer: 0, explain: 'Respect time order.' },
  { q: 'A model is 52% accurate on daily direction. Profitable?', options: ['Not necessarily, after costs and with small edges', 'Definitely', 'Never'], answer: 0, explain: 'Costs and payoff sizes matter.' },
  { q: 'An honest backtest report includes…', options: ['Costs, out-of-sample results and a baseline', 'Only the best chart', 'Only CAGR'], answer: 0, explain: 'Full picture.' },
  { q: 'What usually wins after costs over the long run?', options: ['Buy-and-hold a diversified index', 'MA crossover', 'Buy the dip'], answer: 0, explain: 'The boring baseline.' },
  { q: 'Main lesson of this lab?', options: ['Fitting the past is easy; generalizing is hard', 'Day trading is easy', 'Charts never lie'], answer: 0, explain: 'Same lesson as ML.' },
], takeaway: 'Fitting the past is easy. Generalizing is hard. Stay skeptical, and let your core portfolio stay boring.' });

const P = (g, c) => emblem(g, c, '#0f766e');
export const branch = {
  blurb: 'The lab where you stress-test ideas against history. Like ML, the danger isn’t fitting the past; it’s believing the fit will generalize.',
  c1: '#5eead4', c2: '#0f766e',
  badge: { id: 'lab-cleared', name: 'Lab Director', icon: 'crown' },
  extras: [{ id: 'honest-quant', name: 'Honest Quant', how: 'Test a tuned strategy on unseen data in 6.5.1.', icon: 'flask', c1: '#fde68a', c2: '#b45309' }],
  modules: [
    { id: '6.1', name: 'How markets work', blurb: 'Order book, order types, leverage', badge: 'Floor Trader', badgeId: 'floor-trader', icon: 'chartup', preview: P('🏛', 'Markets'), about: 'What happens after you tap Buy: exchanges, the order book, order types, and leverage.', lessons: [exchanges, orderBook, orderTypes, leverage, boss61] },
    { id: '6.2', name: 'Analysis styles', blurb: 'Candles, indicators, random walks', badge: 'Chart Skeptic', badgeId: 'chart-skeptic', icon: 'candle', preview: () => h('div', { class: 'emblem' }, candles(4, 18)), about: 'Fundamental vs technical analysis, indicators, and why your brain sees patterns in noise.', lessons: [fundTech, indicators, randomWalk, macro, boss62] },
    { id: '6.3', name: 'Day trading reality check', blurb: 'Costs, studies, paper trading', badge: 'Reality Checked', badgeId: 'reality-check', icon: 'dice', preview: P('🎰', 'Day trading'), about: 'What day trading costs, what the research says, and a week of paper trading.', lessons: [dayCosts, studies, paper, boss63] },
    { id: '6.4', name: 'Backtesting', blurb: 'Baseline, strategies, metrics', badge: 'Backtester', badgeId: 'backtester', icon: 'flask', preview: P('🧪', 'Backtest lab'), about: 'Run real-style backtests in your browser: buy-and-hold vs MA crossovers vs buying the dip.', lessons: [btIntro, btLab, metricsQ, boss64] },
    { id: '6.5', name: 'Why backtests lie', blurb: 'Overfitting, bias, walk-forward', badge: 'Honest Quant Lord', badgeId: 'honest-lord', icon: 'bug', preview: P('🐛', 'Backtest bugs'), about: 'Your ML instincts applied to trading: overfitting, look-ahead bias, walk-forward tests, and the capstone.', lessons: [overfit, bugs, walk, boss65] },
  ],
};
