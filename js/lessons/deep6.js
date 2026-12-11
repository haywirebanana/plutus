// Branch 6 deep dives: worked examples and the details that matter.
import { deep } from './kit.js';

deep({
  '6.1.1': [{
    title: 'The trip your order takes',
    body: [
      { title: 'Buying 20 units of an ETF', ex: [['You tap Buy in your app', '0 ms'], ['Broker checks you have the cash', 'a few ms'], ['Order is sent to a marketplace (TSX or another)', 'a few ms'], ['Matched with a seller in the order book', 'under a second'], ['Shares and cash actually swap (settlement)', 'next business day (T+1)']] },
      'Canada has several marketplaces, not just the TSX. Your broker has to send your order wherever the best price is, a rule called “best execution”.',
      'Market makers are firms that always post both a price to buy and a price to sell. If you want to sell at 3 p.m. and no regular investor is around, the market maker buys from you. They earn the small gap between their two prices, thousands of times a day.',
      { tip: 'The TSX trades 9:30 a.m. to 4:00 p.m. Eastern, which is 7:30 a.m. to 2:00 p.m. in Alberta. Orders placed outside those hours wait for the next open.' },
    ],
  }],
  '6.1.2': [{
    title: 'Reading a real-looking book',
    body: [
      { title: 'Order book for one ETF', ex: [['Ask: 800 units at', '$35.13'], ['Ask: 300 units at', '$35.12'], ['— spread: $0.02 —', ''], ['Bid: 500 units at', '$35.10'], ['Bid: 1,200 units at', '$35.09']] },
      'You place a market order to buy 1,000 units. The first 300 fill at $35.12. There aren’t any more at that price, so the next 700 fill at $35.13. Total: $35,127, an average of $35.127.',
      'That extra cost from eating through the book is called slippage. For small orders in popular ETFs it’s close to nothing. For big orders or thinly traded stocks it adds up.',
      { title: 'Spread cost on a $10,000 round trip', ex: [['Popular ETF, 0.06% spread', '≈ $6', 'good'], ['Small-cap stock, 2% spread', '≈ $200', 'bad']] },
    ],
  }],
  '6.1.3': [{
    title: 'When a stop-loss doesn’t protect you',
    body: [
      'Lee owns a stock at $50 and sets a stop-loss at $45, expecting to lose at most 10%.',
      'Overnight, the company reports bad news. The stock opens the next morning at $38. It never traded at $45, so the stop triggers at the open as a market order.',
      { title: 'Two kinds of stop, same morning', ex: [['Stop (becomes market order)', 'sold at about $38: −24%', 'bad'], ['Stop-limit at $45, limit $44', 'doesn’t fill: still holds at $38', 'bad']] },
      'Neither one saved him. A stop guarantees an exit, not a price. A stop-limit guarantees a price, not an exit.',
      { tip: 'For long-term index investing, stops mostly cause harm: they sell you out in quick dips that recover. They make more sense for short-term traders with a clear exit plan.' },
    ],
  }],
  '6.1.4': [{
    title: 'Leverage, shorts and options in numbers',
    body: [
      { title: 'Margin: $10,000 of your own + $10,000 borrowed', ex: [['Stock +30%: $26,000 − $10,000 loan', '+60% on your money', 'good'], ['Stock −30%: $14,000 − $10,000 loan', '−60% on your money', 'bad'], ['Plus margin interest', 'often 6–8% a year', 'bad']] },
      'If the drop goes far enough, your broker issues a margin call and can sell your shares for you, at the worst moment.',
      { title: 'Shorting 100 shares at $20', ex: [['You receive', '$2,000'], ['Stock falls to $10', '+$1,000 profit', 'good'], ['Stock rises to $60', '−$4,000 loss', 'bad']] },
      'A stock can only fall to $0, but it can rise without limit. In January 2021, GameStop went from about $20 to over $400 in a few weeks, and short sellers lost billions.',
      { title: 'Buying a call: stock at $100, strike $105, costs $2 a share ($200)', ex: [['Stock at $110 at expiry', 'worth $500: +$300', 'good'], ['Stock at $104 at expiry', 'worth $0: −$200', 'bad']] },
      'The stock rose 4% in the second case and the option still went to zero. The option has to beat the strike, and do it before the date. That clock is why most option buyers lose.',
    ],
  }],
  '6.2.1': [{
    title: 'Reading one candle',
    body: [
      'A daily candle packs four prices into one shape. Say a stock did this today:',
      { title: 'One day', ex: [['Open', '$50'], ['High', '$53'], ['Low', '$49'], ['Close', '$52'], ['Candle', 'green body from $50 to $52, thin lines up to $53 and down to $49', 'good']] },
      'Green (or hollow) means it closed above where it opened. Red means it closed lower. The thin lines (“wicks”) show how far it wandered during the day.',
      'Fundamental analysts ignore candles and ask what the company earns. If it earns $4 a share, $52 is a P/E of 13. Technical analysts look at the shapes and volume and ask what traders are likely to do next. Long-term investors mostly need the first kind.',
    ],
  }],
  '6.2.2': [{
    title: 'Computing a moving average',
    body: [
      'Five closing prices: $10, $11, $12, $11, $13. The 5-day moving average is (10 + 11 + 12 + 11 + 13) ÷ 5 = $11.40. Tomorrow, drop the $10, add the new price, and divide again.',
      'Popular signals:',
      { list: ['Golden cross: the 50-day average crosses above the 200-day. Read as bullish.', 'Death cross: the reverse. Read as bearish.', 'RSI above 70 is called “overbought”, below 30 “oversold”.', 'MACD compares a fast and a slow average to measure momentum.'] },
      'Every one of these is built from past prices, so they lag. By the time a 200-day average turns, a lot of the move has already happened. Whether that lag still leaves any edge after costs is what the backtest lab in 6.4 tests.',
    ],
  }],
  '6.2.3': [{
    title: 'Streaks in pure chance',
    body: [
      'Flip a fair coin 100 times. How often do you get a streak of 6 or more heads (or tails) in a row? About 80% of the time.',
      'On a price chart, a six-day streak looks like a trend. A trader sees “momentum”, draws a line, and finds a “breakout”. But the coin had no memory. Neither, mostly, do short-term price moves.',
      { list: ['Weak efficiency: past prices can’t predict future prices. This is what technical analysis bets against.', 'Semi-strong: all public news is already in the price. This is what stock pickers bet against.', 'Strong: even private info is priced in. Almost nobody believes this one, which is why insider trading is illegal.'] },
      'Markets aren’t perfectly efficient. But they’re efficient enough that finding a pattern that survives costs is very hard, and the ones that do get copied away quickly.',
    ],
  }],
  '6.2.4': [{
    title: 'Why good news can drop a stock',
    body: [
      'Analysts expect a company to earn $2.00 a share this quarter. It reports $2.10, a beat. The stock falls 8%. What happened?',
      'In the same report, the company said next year’s sales would be lower than people expected. Prices are about the future, and the forecast mattered more than the past quarter.',
      { title: 'Rate decision days', ex: [['Everyone expects a 0.25% hike, it happens', 'small move'], ['Surprise 0.50% hike', 'stocks and bonds fall', 'bad'], ['Surprise hold', 'stocks and bonds rise', 'good']] },
      'Higher rates make future profits worth less today (the discounting from 5.6.1), make borrowing costlier for companies, and make safe GICs more appealing compared with stocks. That’s why rate surprises move everything at once.',
    ],
  }],
  '6.3.1': [{
    title: 'The toll on 1,000 round trips',
    body: [
      'Taylor day trades a $10,000 account, about 4 round trips a day for a year: 1,000 round trips.',
      { title: 'Cost per round trip (on $10,000)', ex: [['Spread and slippage (≈ 0.1%)', '$10'], ['Commissions on a free app', '$0'], ['A year of trading', '$10,000', 'bad']] },
      'Just to break even, Taylor has to make back the whole account in trading gains each year. Trading US stocks without a USD account adds about 1.5% each way in currency conversion on top.',
      'Taxes are worse too. If the CRA decides you’re trading as a business (lots of trades, short holding periods, using your knowledge to profit), gains are 100% taxable instead of 50%. Day trading inside a TFSA can make the TFSA itself owe tax on that business income.',
    ],
  }],
  '6.3.2': [{
    title: 'The big studies',
    body: [
      { title: 'What researchers found', ex: [['Brazil: everyone who day traded futures 300+ days (2013–2015)', '97% lost money; about 1% earned more than minimum wage', 'bad'], ['Taiwan: 15 years of day-trading records', 'fewer than 1% were reliably profitable', 'bad'], ['EU regulators: retail CFD accounts', '74–89% lose money', 'bad']] },
      'These aren’t surveys. They’re every trade from every account, so nobody can leave out their losses.',
      'The few who win are often the ones with speed, scale and cheap execution: professional firms. When you trade against them, you’re the one paying the spread.',
      { tip: 'If you want to try trading, set a small fixed amount you’d be fine losing, keep it separate from your real investments, and track every result honestly.' },
    ],
  }],
  '6.3.3': [{
    title: 'Why random trading slowly bleeds',
    body: [
      'Suppose your calls are a coin flip: right half the time, wrong half the time. Wins and losses cancel out. Costs don’t.',
      { title: '250 trades at 0.1% each', ex: [['Skill', 'none (50/50)'], ['Average gain from calls', '≈ $0'], ['Costs: 0.999 × itself 250 times', '≈ 0.78'], ['$10,000 becomes', '≈ $7,800', 'bad']] },
      'Meanwhile, buy-and-hold on a broad index has historically gained around 7–10% a year over long periods. To beat it, a trader needs real skill big enough to cover costs and the market’s own return. Very few have that.',
      'The game below uses random daily moves, so any streak you hit is luck. Pay attention to how convincing it feels anyway.',
    ],
  }],
  '6.4.1': [{
    title: 'Two ways bad data lies',
    body: [
      { title: 'Ignoring dividends: $10,000 over 20 years', ex: [['Price only (≈ 5% a year)', '$26,533', 'bad'], ['With dividends reinvested (≈ 8% a year)', '$46,610', 'good']] },
      'Most free charts show price only. Backtest on them and buy-and-hold looks much worse than it really was, which makes any timing strategy look better by comparison.',
      'Splits cause the other bug. In a 4-for-1 split, one $400 share becomes four $100 shares. Unadjusted data shows a 75% crash overnight. A naive backtest panics and sells.',
      { tip: 'In Python, yfinance’s auto_adjust=True gives prices adjusted for both. The backtester.py side quest uses it.' },
    ],
  }],
  '6.4.2': [{
    title: 'How a timing rule loses on a round trip',
    body: [
      'A stock drops from $100 to $70, then climbs back to $100. Buy-and-hold ends flat.',
      { title: 'Moving-average rule', ex: [['Signal says sell on the way down', 'sold at $85'], ['Signal says buy on the way up', 'bought at $92'], ['Ends with', '$85 ÷ $92 × $100 = $92.40', 'bad'], ['Buy-and-hold', '$100']] },
      'Moving averages lag, so they sell after part of the drop and buy after part of the recovery. In a choppy market this happens again and again (“whipsaw”).',
      'Where timing rules can help is in long, deep bear markets like 2008. They may cut the worst drawdown in half. You pay for that with lower returns most other years. Use the lab to see the trade-off for yourself.',
    ],
  }],
  '6.4.3': [{
    title: 'Comparing two strategies',
    body: [
      'CAGR is the steady yearly rate that gets you from start to finish. $10,000 to $20,000 in 9 years is a CAGR of 8%, because 1.08 multiplied by itself 9 times ≈ 2.',
      { title: 'A vs B (cash pays 3%)', ex: [['CAGR', 'A: 8% · B: 6%'], ['Volatility', 'A: 16% · B: 8%'], ['Max drawdown', 'A: −35% · B: −15%'], ['Sharpe = (CAGR − 3%) ÷ volatility', 'A: 0.31 · B: 0.38']] },
      'A grows more. B gives more return per unit of bumpiness. Which is better depends on whether you’d actually stick with A through a 35% drop.',
      'Drawdowns are harder to recover from than they look. A 50% loss needs a 100% gain just to get back to even.',
    ],
  }],
  '6.5.1': [{
    title: 'Hyperparameter search on the test set',
    body: [
      'Say you try every fast moving average from 5 to 100 days and every slow one from 20 to 300 days. That’s hundreds of combinations.',
      'Even if none of them has a real edge, some will beat buy-and-hold on your data by luck. If each combo has a 5% chance of looking good by accident, 400 combos give you about 20 “winners”.',
      'It’s the same mistake as tuning hyperparameters on your test set in ML. The fix is the same too:',
      { list: ['Split the data: tune on the first part (train), then run the best settings once on data you never touched (test).', 'Count how many things you tried. The more you tried, the more skeptical you should be of the best result.', 'Prefer simple rules with few knobs. They have fewer ways to memorize noise.'] },
    ],
  }],
  '6.5.2': [{
    title: 'Both bugs in code',
    body: [
      'Look-ahead bias often hides in one line. This pandas code uses today’s close to decide whether you were holding today:',
      { title: 'Buggy vs fixed', ex: [['signal = close > close.rolling(50).mean()', ''], ['ret = signal * close.pct_change()', 'uses today’s close to trade at today’s close', 'bad'], ['ret = signal.shift(1) * close.pct_change()', 'decide today, hold tomorrow', 'good']] },
      'That one-day shift can turn an impressive backtest into an ordinary one.',
      'Survivorship bias hides in the data you pick. Test a strategy on today’s TSX 60 back to 2005 and you’ve quietly left out every company that shrank or went bust since then, like Nortel. Fund databases have the same problem: fewer than half of US stock funds from 20 years ago still exist, and the closed ones were mostly the losers.',
    ],
  }],
  '6.5.3': [{
    title: 'A walk-forward schedule',
    body: [
      { title: 'Rolling windows', ex: [['Round 1', 'train 2005–2014 → test 2015'], ['Round 2', 'train 2006–2015 → test 2016'], ['Round 3', 'train 2007–2016 → test 2017'], ['…and so on', 'join all the test years together']] },
      'Every test year uses only data from before it, just like real life. If the joined test results still beat buy-and-hold after costs, you might have something.',
      'Regimes make this hard. A rule tuned on 2010–2019 (low rates, steady growth) met 2020’s crash and 2022’s rate shock, which looked nothing like the training data.',
      'ML on price data has the same issues, only more so. Prices are mostly noise, the signal is tiny and keeps changing, and a flexible model will fit the noise unless you’re very strict. Honest results rarely beat a cheap index fund after costs.',
    ],
  }],
});
